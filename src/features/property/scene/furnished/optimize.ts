import { BufferAttribute, BufferGeometry, Color, Group, Mesh, type Euler, type Material, type Object3D, type Texture, type Vector2 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { acceleratedRaycast, computeBoundsTree } from 'three-mesh-bvh'
import { whenIdle } from '../../../../lib/idle'

/*
 * Real-time cost control for furnished design models. Built in code, a model is thousands of
 * small meshes (every panel, batten and handle), and each mesh is a draw call, and another per
 * shadow pass. Everything that never moves is merged into one mesh per material; anything the
 * viewer operates or picks by name (doors, drawers, switches, the fan, room hotspots) stays as
 * it is, so interactions are untouched.
 */

/** Nodes the viewer finds by name: kept whole, with everything beneath them. */
const LIVE = /^(door_|drawer_|switch_|spin_|room_|amenity_|floor_|roof$|void_|autoleaf_|liftcar_|liftdoor_|button_|info_|goto_)/

const KEEP = ['position', 'normal', 'uv', 'color'] as const

/**
 * A copy of the attributes a merge keeps (KEEP), with the index, draw range and name.
 *
 * Not `geometry.clone()`: that is `new this.constructor().copy(this)`, and for a parametric
 * geometry the constructor first generates its default shape — a 32 × 16 sphere, a 64-segment
 * tube, an extruded square — only for `copy` to throw it away. Over a mall's tens of thousands of
 * parts that was about two seconds of its build. An interleaved geometry (none is built in code)
 * keeps the old path, so it is de-interleaved exactly as before.
 */
function keptCopy(src: BufferGeometry): BufferGeometry {
  if (Object.values(src.attributes).some((a) => (a as { isInterleavedBufferAttribute?: boolean }).isInterleavedBufferAttribute)) {
    const g = src.clone()
    for (const name of Object.keys(g.attributes)) if (!(KEEP as readonly string[]).includes(name)) g.deleteAttribute(name)
    return g
  }
  const g = new BufferGeometry()
  g.name = src.name
  for (const name of KEEP) {
    const a = src.getAttribute(name)
    if (a) g.setAttribute(name, (a as BufferAttribute).clone())
  }
  if (src.index) g.setIndex(src.index.clone())
  g.setDrawRange(src.drawRange.start, src.drawRange.count)
  return g
}

/** No tint, for a pooled part whose material had no colour of its own. */
const WHITE = new Color(1, 1, 1)

/**
 * What a material looks like, so that identical ones built separately (a fresh material for each
 * panel or handle is the norm in the build code) merge into one draw call. Textures count by their
 * image and placement. Glowing materials are left keyed by identity: the day/night switch drives
 * their brightness one by one, and two that match tonight may not by day.
 */
function look(m: Material, withColour = true): string {
  const e = (m as Material & { emissive?: Color; emissiveIntensity?: number }).emissive
  if (e && e.getHex() !== 0 && ((m as Material & { emissiveIntensity?: number }).emissiveIntensity ?? 0) > 0) return m.uuid
  const parts: string[] = [m.type]
  for (const [k, v] of Object.entries(m)) {
    if (k === 'uuid' || k === 'id' || k === 'name' || k === 'version' || k.startsWith('_')) continue
    // Tint is the one difference that need not cost a draw call: it is baked per vertex instead
    // (see mergeStatic). Dropping it from the key is what lets two finishes of one paint merge.
    if (!withColour && (k === 'color' || k === 'vertexColors')) continue
    if (v === null || v === undefined) continue
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') parts.push(`${k}=${v}`)
    else if ((v as Color).isColor) parts.push(`${k}=${(v as Color).getHexString()}`)
    else if ((v as Texture).isTexture) {
      const t = v as Texture
      parts.push(`${k}=${t.source.uuid}|${t.repeat.x},${t.repeat.y}|${t.offset.x},${t.offset.y}|${t.rotation}|${t.channel}|${t.wrapS},${t.wrapT}|${t.mapping}|${t.colorSpace}|${t.flipY}`)
    } else if ((v as Vector2).isVector2 || (v as Euler).isEuler) parts.push(`${k}=${(v as Vector2 | Euler).toArray().join()}`)
    else if (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype) parts.push(`${k}=${JSON.stringify(v)}`)
    else return m.uuid
  }
  return parts.join(';')
}

/**
 * Which attributes a geometry brings, so only compatible ones are merged. Colour is left out:
 * every part of a bucket is given one at the end if any of them needs it.
 */
function signature(g: BufferGeometry) {
  return `${g.index ? 'i' : 'n'}|${KEEP.filter((a) => a !== 'color' && g.attributes[a]).join(',')}`
}

/**
 * Multiplies `colour` into the geometry's vertex colours, adding the attribute if it has none, so
 * a part keeps the tint its own material gave it once it shares a material with others.
 * three.js multiplies diffuse by the material colour, then by the vertex colour, then by the map,
 * so moving the tint from one to the other leaves the shading identical.
 */
function bakeColour(g: BufferGeometry, colour: Color) {
  const n = g.attributes.position.count
  const existing = g.attributes.color
  if (!existing) {
    const data = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      data[i * 3] = colour.r
      data[i * 3 + 1] = colour.g
      data[i * 3 + 2] = colour.b
    }
    g.setAttribute('color', new BufferAttribute(data, 3))
    return
  }
  // An existing colour attribute is the part's own shading; the material's tint multiplies it.
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    data[i * 3] = existing.getX(i) * colour.r
    data[i * 3 + 1] = existing.getY(i) * colour.g
    data[i * 3 + 2] = existing.getZ(i) * colour.b
  }
  g.setAttribute('color', new BufferAttribute(data, 3))
}

function reverseWinding(g: BufferGeometry) {
  if (g.index) {
    const index = g.index
    for (let i = 0; i + 2 < index.count; i += 3) {
      const a = index.getX(i)
      index.setX(i, index.getX(i + 2))
      index.setX(i + 2, a)
    }
    return
  }
  for (const attr of Object.values(g.attributes)) {
    const { itemSize, array } = attr
    for (let i = 0; i + 2 < attr.count; i += 3)
      for (let c = 0; c < itemSize; c++) {
        const p = i * itemSize + c
        const q = (i + 2) * itemSize + c
        const t = array[p]
        ;(array as Float32Array)[p] = array[q]
        ;(array as Float32Array)[q] = t
      }
  }
}

/**
 * On the master plan, pieces smaller than this radius are fine detail (interior fittings,
 * garments, tableware): most of a model's triangles, over half of a furnished villa's. They are
 * left undrawn only while they would cover less than a pixel on screen (see DesignUnit).
 */
export const DETAIL_RADIUS = 0.4

/** On the master plan nothing is operated, so only the hotspots need to stay whole. */
export const LIVE_ON_PLAN = /^(room_|amenity_)/

/**
 * Merges the static meshes under `root` by material (and shadow flags), in `root`'s frame.
 * Transparent meshes and anything with a custom render order stay separate, so sorting and
 * overlays behave as before; so do the nodes matching `live`. With `detail`, pieces smaller than
 * that radius (handles, tableware, garments, nozzles) merge into meshes of their own, flagged
 * `userData.detail`, for a viewer that is far off to leave undrawn. Returns how many meshes went
 * in and how many came out.
 */
export function mergeStatic(root: Group, live: RegExp = LIVE, detail = 0) {
  root.updateMatrixWorld(true)
  const toRoot = root.matrixWorld.clone().invert()
  const buckets = new Map<string, Bucket>()
  const looks = new Map<Material, string>()
  const groupLooks = new Map<Material, string>()
  const merged: Mesh[] = []

  const visit = (o: Object3D) => {
    if (live.test(o.name)) return
    for (const child of o.children) visit(child)
    if (!(o instanceof Mesh) || Array.isArray(o.material) || !o.visible) return
    const material = o.material as Material
    // Transparent pieces normally stay separate so they sort; small ones that never overlap (glassware
    // standing on shelves and tables) opt in with `userData.mergeable` and merge like the rest.
    if ((material.transparent && !material.userData.mergeable) || o.renderOrder !== 0 || o.geometry.morphAttributes.position) return
    // Refracting glass stays a part of its own, culled and switched near or far on its own (see
    // transmission.ts): merged, one bottle's worth of it spread across the building kept the
    // second, transmission pass running from everywhere.
    if ((material as Material & { transmission?: number }).transmission! > 0) return
    const g = keptCopy(o.geometry)
    if (!g.attributes.normal) g.computeVertexNormals()
    const matrix = toRoot.clone().multiply(o.matrixWorld)
    g.applyMatrix4(matrix)
    // A mirrored parent turns the triangles inside out once baked; the renderer can't tell any more.
    if (matrix.determinant() < 0) reverseWinding(g)
    g.clearGroups()
    let id = looks.get(material)
    if (id === undefined) looks.set(material, (id = look(material)))
    // Two materials that differ only in tint share a bucket; the tint is baked per vertex below.
    // A material keyed by identity (a glowing one, see `look`) keys its group the same way, so it
    // is never pooled with another.
    let group = groupLooks.get(material)
    if (group === undefined) groupLooks.set(material, (group = id === material.uuid ? id : look(material, false)))
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
    const small = detail > 0 && o.geometry.boundingSphere!.radius * o.matrixWorld.getMaxScaleOnAxis() < detail
    const key = `${group}|${small ? 's' : ''}${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}|${signature(g)}`
    let b = buckets.get(key)
    if (!b) buckets.set(key, (b = { material, cast: o.castShadow, receive: o.receiveShadow, small, parts: [], looks: new Set() }))
    b.parts.push(g)
    b.materials ??= []
    b.materials.push(material)
    b.looks.add(id)
    merged.push(o)
  }
  visit(root)

  const before = merged.length
  for (const m of merged) m.removeFromParent()
  const statics = new Group()
  statics.name = 'static'
  for (const bucket of buckets.values()) {
    const { cast, receive, small, parts, looks: kinds, materials } = bucket
    let material = bucket.material
    // A bucket holding more than one tint takes a shared material with the tint moved into the
    // geometry. The material is cloned so the originals — which the model's own code still holds,
    // for its lights and its day-to-night switch — are left exactly as they were.
    if (kinds.size > 1 && materials) {
      const shared = material.clone()
      const tinted = shared as Material & { color?: Color; vertexColors: boolean }
      // Every part of a pooled bucket gets the attribute, whether or not its material had a tint:
      // mergeGeometries needs them all to carry the same ones.
      for (let i = 0; i < parts.length; i++) bakeColour(parts[i], (materials[i] as Material & { color?: Color }).color ?? WHITE)
      tinted.color?.setRGB(1, 1, 1)
      tinted.vertexColors = true
      material = shared
    }
    const geometry = parts.length === 1 ? parts[0] : mergeGeometries(parts, false)
    for (const p of parts) if (p !== geometry) p.dispose()
    if (!geometry) continue
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = cast
    mesh.receiveShadow = receive
    if (small) mesh.userData.detail = true
    // Baked into the root's space, a merged mesh never moves on its own: its local matrix stays
    // the identity, so three.js needn't compose it again every frame (it still follows its parents).
    mesh.matrixAutoUpdate = false
    statics.add(mesh)
  }
  statics.matrixAutoUpdate = false
  root.add(statics)
  return { before, after: statics.children.length }
}

interface Bucket {
  material: Material
  cast: boolean
  receive: boolean
  small: boolean
  parts: BufferGeometry[]
  /** The material each part came with, for baking its tint when the bucket pools several. */
  materials?: Material[]
  /** How many distinct materials went in: one means the bucket keeps that material untouched. */
  looks: Set<string>
}

/** Builds raycast acceleration trees ahead of time, so the first hover or tap isn't a stall. */
export function prepareRaycast(root: Object3D) {
  for (const g of raycastWork(root)) build(g)
}

const build = (g: BufferGeometry) => {
  g.computeBoundsTree = computeBoundsTree
  g.computeBoundsTree()
}

/**
 * The geometries under `root` still wanting a raycast tree, the largest (and costliest to miss)
 * first, with each mesh set to raycast through its tree.
 *
 * The trees were being built and then not used: three.js only reads one through
 * `acceleratedRaycast`, and drei's <Bvh> installs that on the meshes it finds when it mounts —
 * which is before a model built in code exists. Every hover was testing triangles one by one
 * instead (measured: 15 ms a move on the mall, on every move of a drag).
 */
function raycastWork(root: Object3D): BufferGeometry[] {
  const out: { g: BufferGeometry; size: number }[] = []
  const seen = new Set<BufferGeometry>()
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    // oxlint-disable-next-line react/immutability -- three.js meshes are configured imperatively
    if (o.raycast === Mesh.prototype.raycast) o.raycast = acceleratedRaycast
    if (o.geometry.boundsTree || seen.has(o.geometry)) return
    seen.add(o.geometry)
    const g = o.geometry
    out.push({ g, size: g.index ? g.index.count : (g.attributes.position?.count ?? 0) })
  })
  // Smallest first: a tree for a small part takes a fraction of a millisecond, while the handful
  // of big merged meshes take about 14 ms each — those are left to the end, where the queue has
  // the best chance of a real pause to build them in.
  out.sort((a, b) => a.size - b.size)
  return out.map((x) => x.g)
}

/**
 * The same trees, built a slice at a time out of the way of the frames.
 *
 * Built all at once this is seconds of work on a large model (measured: 2.8 s for a mall's twelve
 * thousand geometries), and it held the loading screen for all of it although nothing can be
 * hovered or walked into until the model is on screen. The big meshes — the merged shell and
 * floors, which every ray meets first — are built first, so picking is fast from the start and
 * the long tail of small parts catches up behind it.
 */
export function prepareRaycastGradually(root: Object3D) {
  const queue = raycastWork(root)
  let at = 0
  const job = {
    finish: () => {
      pending.delete(job)
      while (at < queue.length) build(queue[at++])
    },
  }
  pending.add(job)
  const slice = () => {
    if (!pending.has(job)) return
    const end = performance.now() + RAYCAST_SLICE_MS
    while (at < queue.length && performance.now() < end) build(queue[at++])
    if (at < queue.length) whenIdle(slice)
    else pending.delete(job)
  }
  whenIdle(slice)
}

/** Raycast-tree building still queued for idle time. */
const pending = new Set<{ finish: () => void }>()

/**
 * Builds every raycast tree still waiting, at once. Called where the trees must all be there
 * before the next step: a walker's collider meets the house through them, and a mesh without one
 * would not stop them.
 */
export function finishRaycast() {
  for (const job of [...pending]) job.finish()
}

/** How long each slice of raycast-tree building may hold the main thread. */
const RAYCAST_SLICE_MS = 4
