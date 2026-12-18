import {
  BoxGeometry, BufferGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PointLight, Vector3,
  type Material, type Object3D, type Texture,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import type { DeluxeRooms } from './index'
import { Room } from './parts'
import { premiumFinishes } from './premiumFinishes'
import { FLOOR_LIFT, PREMIUM_ROOMS, PREMIUM_SPACES, premiumMeshName, type PremiumLayout } from './premiumPlan'
import { buildPremiumRoom } from './premiumRoom'

/*
 * The Premium Rooms (without Jacuzzi), fitted out — all four, one design. As with the deluxe band:
 * each room shape is built once into a template and merged to a mesh a material; every template
 * mesh is then laid once per room of that shape (a matrix each), and all the copies on a level
 * sharing a material are merged — so the level's premium rooms cost the draw calls of one room,
 * however many there are and whatever their shapes. Built lazily, the first time their level is
 * looked at or when the browser falls idle.
 */

export const PREMIUM_SPACE_IDS = new Set<string>(PREMIUM_ROOMS.map((r) => r.id))

/** The levels with fitted premium rooms on them. */
export const PREMIUM_LEVELS = new Set(PREMIUM_SPACES.filter((s) => PREMIUM_SPACE_IDS.has(s.id)).map((s) => s.level))

/** Local frame → plan: the room's corridor corner, turned π for the rooms whose glass faces south. */
function placement(id: string) {
  const room = PREMIUM_ROOMS.find((r) => r.id === id)!
  const sp = PREMIUM_SPACES.find((s) => s.id === id)!
  const [x0, x1, z0, z1] = sp.rect
  const L = room.layout
  if (Math.abs(x1 - x0 - L.depth) > 0.01 || Math.abs(z1 - z0 - L.width) > 0.01)
    throw new Error(`premium room ${id} is not an ${L.depth} × ${L.width} bay`)
  const y = sp.y + FLOOR_LIFT
  const m = room.facing === 'south'
    ? new Matrix4().makeTranslation(x1, y, z1).multiply(new Matrix4().makeRotationY(Math.PI))
    : new Matrix4().makeTranslation(x0, y, z0)
  return { sp, L, m }
}

/** A room's real lights, in its own frame: few, warm, and pooled per room by the light pool. */
function lampsOf(L: PremiumLayout): [u: number, y: number, v: number, intensity: number, distance: number, colour: string][] {
  const { S, uc } = L
  return [
    [uc, 2.45, S.v1 - 1.30, 5.5, 6.0, '#ffdcb0'],                                  // the pendants over the bed
    [uc - 0.25, 2.70, Math.max(S.v0 + 0.8, S.v1 - 3.4), 4.0, 6.0, '#fff0dc'],      // the room, from the foot of the bed
    [S.u1 - 0.9, 2.60, (S.v0 + S.v1) / 2, 4.5, 5.5, '#fff4e4'],                    // the window
    [(L.pass.u0 + L.pass.u1) / 2, 2.30, (L.pass.v0 + L.pass.v1) / 2, 2.4, 3.8, '#ffe4c0'], // the entry
    [(L.bath.u0 + L.bath.u1) / 2, 2.30, (L.bath.v0 + L.bath.v1) / 2, 3.0, 3.8, '#fff0dc'], // the bathroom
  ]
}

function buildTemplate(ctx: HotelCtx, L: PremiumLayout) {
  const template = new Group()
  template.name = `premium_template_${L.key}`
  const k = new Kit(template, ctx.k, L.S.ceiling)
  const f = premiumFinishes(ctx.k, ctx.lighting)
  f.screen.userData.mergeable = true
  const r = new Room(k, f.d, template)
  buildPremiumRoom(r, f, template, L)
  mergeStatic(template, /(?!)/)
  return template
}

const keyOf = (mat: Material, geo: BufferGeometry) => `${mat.uuid}|${geo.index ? 'i' : 'n'}|${Object.keys(geo.attributes).sort().join(',')}`

/** Reverses each triangle's winding (after a reflection), so its front faces the right way again. */
function flipWinding(geo: BufferGeometry) {
  if (geo.index) {
    const ix = geo.index.array
    for (let i = 0; i < ix.length; i += 3) {
      const t = ix[i + 1]
      ix[i + 1] = ix[i + 2]
      ix[i + 2] = t
    }
    geo.index.needsUpdate = true
    return
  }
  for (const attr of Object.values(geo.attributes)) {
    const n = attr.itemSize
    const arr = attr.array
    for (let i = 0; i < attr.count; i += 3) {
      for (let k = 0; k < n; k++) {
        const a = (i + 1) * n + k
        const b = (i + 2) * n + k
        const t = arr[a]
        arr[a] = arr[b]
        arr[b] = t
      }
    }
    attr.needsUpdate = true
  }
}

export function layOut(sets: { template: Group; matrices: Matrix4[] }[], parent: Group) {
  const buckets = new Map<string, { mat: Material; geos: BufferGeometry[] }>()
  for (const { template, matrices } of sets) {
  template.updateMatrixWorld(true)
  const inv = template.matrixWorld.clone().invert()
  template.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh || Array.isArray(m.material)) return
    const mat = m.material as Material
    const local = inv.clone().multiply(m.matrixWorld)
    const key = keyOf(mat, m.geometry)
    let b = buckets.get(key)
    if (!b) buckets.set(key, (b = { mat, geos: [] }))
    for (const at of matrices) {
      const mm = at.clone().multiply(local)
      const geo = m.geometry.clone().applyMatrix4(mm)
      // A mirrored placement turns every face inside out: wind them back.
      if (mm.determinant() < 0) flipWinding(geo)
      b.geos.push(geo)
    }
  })
  }
  let meshes = 0
  let triangles = 0
  const materials: MeshStandardMaterial[] = []
  for (const { mat, geos } of buckets.values()) {
    if (mat instanceof MeshStandardMaterial && !materials.includes(mat)) materials.push(mat)
    const geo = geos.length === 1 ? geos[0] : mergeGeometries(geos, false)
    for (const g of geos) if (g !== geo) g.dispose()
    if (!geo) continue
    const mesh = new Mesh(geo, mat)
    mesh.castShadow = false
    mesh.receiveShadow = true
    mesh.name = 'premium_band'
    if ((mat as Material & { transparent: boolean }).transparent) mesh.renderOrder = 1
    parent.add(mesh)
    meshes++
    triangles += (geo.index ? geo.index.count : geo.attributes.position.count) / 3
  }
  return { meshes, triangles: Math.round(triangles), materials }
}

/** Builds every fitted premium room on `level` into `parent`. */
export function buildPremiumRooms(ctx: HotelCtx, parent: Object3D, level: number): DeluxeRooms | null {
  const ids = PREMIUM_SPACES.filter((s) => s.level === level && PREMIUM_SPACE_IDS.has(s.id)).map((s) => s.id)
  if (!ids.length) return null
  const group = new Group()
  group.name = `premium_rooms_${level}`
  parent.add(group)
  const highlights = new Map<string, MeshBasicMaterial>()
  const placed = ids.map(placement)

  // One template a room shape on this level, laid wherever that shape is.
  const sets = [...new Set(placed.map((p) => p.L))].map((L) => ({
    template: buildTemplate(ctx, L),
    matrices: placed.filter((p) => p.L === L).map((p) => p.m),
  }))
  const { materials, ...stats } = layOut(sets, group)
  for (const { template } of sets)
    template.traverse((o) => {
      if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose()
    })
  const strength = materials.map((m) => m.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }

  const lamps: DeluxeRooms['lamps'] = []
  const at = (m: Matrix4, u: number, y: number, v: number) => new Vector3(u, y, v).applyMatrix4(m)
  for (const { sp, L, m } of placed) {
    const name = premiumMeshName(sp.id)
    // A tappable floor for the room, and the view the room viewer opens on.
    const g = new Group()
    g.name = name
    // Measured from the hotspot's own underside, just below the floor finish: the room viewer
    // clips to this box, and one floating above the floor sliced the floor (and the bath mat) away.
    g.userData.height = L.S.ceiling + 0.2
    g.userData.eye = { from: at(m, ...L.view.from).toArray(), to: at(m, ...L.view.to).toArray() }
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    const s = new Mesh(new BoxGeometry(L.depth, 0.01, L.width), mat)
    s.position.copy(at(m, L.depth / 2, -0.065, L.width / 2))
    s.renderOrder = 2
    g.add(s)
    group.add(g)
    highlights.set(name, mat)

    const part = new Group()
    part.name = `lamps_${name}`
    for (const [u, y, v, intensity, distance, colour] of lampsOf(L)) {
      const l = new PointLight(colour, intensity, distance, 2)
      l.position.copy(at(m, u, y, v))
      ctx.lighting.light(l, 1)
      part.add(l)
    }
    group.add(part)
    lamps.push({ zone: name, part })
  }
  return { group, highlights, setSky, lamps, stats }
}
