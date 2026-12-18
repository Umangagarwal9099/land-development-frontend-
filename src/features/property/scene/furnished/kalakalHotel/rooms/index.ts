import {
  BoxGeometry, BufferGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PointLight,
  type Material, type Object3D, type Texture,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import { buildBath } from './bath'
import { deluxeFinishes } from './finishes'
import { buildBed, buildDressing, buildLounge, buildMediaWall } from './furniture'
import { BAY, DELUXE_BAYS, deluxeMeshName as meshName, DELUXE_Y, ENTRY_VIEW, S } from './plan'
import { Room } from './parts'
import { buildCeiling, buildFloor, buildWalls, buildWindow } from './shell'

/*
 * The Deluxe Rooms, fitted out — the second floor's rear north band, six of them (2-19 … 2-24).
 *
 * All six are the same room, so the model is built once and laid six times:
 *
 *   1. one room is built into a template group, in the bay's own (u, y, v) frame;
 *   2. the template is merged to a single mesh a material (./parts.ts keeps every piece out of
 *      the shadow pass and on the shared palette, so there are about thirty of them);
 *   3. each of those meshes is laid six times, once a bay, and the six copies merged into one
 *      geometry — so the whole band of six fitted rooms costs the same thirty draw calls that
 *      one room does, with no instancing (which three-mesh-bvh's accelerated raycast ignores,
 *      and picking a room in the viewer depends on it).
 *
 * The work is deferred: nothing here is built until the second floor is first looked at, or until
 * the browser is idle after the hotel has loaded, whichever comes first.
 */

/** The programme spaces this fit-out stands in for: the blocking model leaves them to it. */
export const DELUXE_SPACE_IDS = new Set(DELUXE_BAYS.map((b) => b.id))

export interface DeluxeRooms {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  /**
   * Hands the rooms the building's own reflections. The model gathers its reflective materials
   * when it is built, and the rooms are built long after, so they take the environment here
   * instead — each keeping the strength its finish was given (a mirror reflects, plaster hardly
   * does), which the model's one-size setting would otherwise flatten.
   */
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  /** Each room's lamps, for the model's light pool to take as a zone of its own. */
  lamps: { zone: string; part: Object3D }[]
  /** Triangles and draw calls the band costs, for the record. */
  stats: { meshes: number; triangles: number }
  /** Advances whatever runs in the rooms (a whirlpool, a shower); returns whether anything does. */
  tick?: (dt: number) => boolean
}

/**
 * The real lights in a room, in its own frame: enough to model what the coves, the pendants, the
 * joinery strips and the downlights actually do, and no more. They never all burn at once — they
 * go into the model's light pool as a zone of their own, so the renderer only ever evaluates the
 * six belonging to the room being looked at (see ../../shared.ts, LightPool).
 */
const LAMPS: [u: number, y: number, v: number, intensity: number, distance: number, colour: string][] = [
  [5.05, 2.60, 1.35, 7.0, 7.0, '#ffe0b6'],   // the cove over the bed
  [7.55, 2.55, 1.85, 5.5, 6.5, '#ffdcae'],   // the lounge, under the tray
  [4.80, 2.30, 4.70, 3.2, 4.5, '#ffd09a'],   // the media wall washing down the stone
  [1.80, 2.35, 4.60, 2.6, 4.0, '#ffd6a6'],   // the dressing passage
  [1.70, 2.45, 1.60, 3.4, 4.5, '#ffeace'],   // the bathroom
  [8.20, 2.40, 4.40, 2.2, 3.6, '#ffd3a0'],   // the writing console at the glass
]

/* ---------- one room ---------- */

function buildTemplate(ctx: HotelCtx): Group {
  const template = new Group()
  template.name = 'deluxe_template'
  // A Kit of its own rooted in the template, sharing the hotel's textures, geometry and palette.
  const k = new Kit(template, ctx.k, S.ceiling)
  const f = deluxeFinishes(ctx.k, ctx.lighting)
  // The shower screens and the drinking glasses are small and never overlap one another, so they
  // merge like everything else instead of costing a draw call apiece.
  f.screen.userData.mergeable = true
  const r = new Room(k, f, template)

  buildFloor(r, template)
  buildWalls(r, template)
  buildCeiling(r, template)
  buildWindow(r, template)
  buildBed(r, template)
  buildMediaWall(r, template)
  buildLounge(r, template)
  buildDressing(r, template)
  buildBath(r, template)

  mergeStatic(template, /(?!)/)
  return template
}

/* ---------- laying it out across the band ---------- */

/** What a geometry can be merged with: its material, whether it is indexed, and its attributes. */
function bucketKey(mat: Material, geo: BufferGeometry) {
  return `${mat.uuid}|${geo.index ? 'i' : 'n'}|${Object.keys(geo.attributes).sort().join(',')}`
}

/**
 * Lays the template once in every bay and merges the copies, so one mesh a material carries the
 * whole band. The bays are all the same way round, so each copy is a translation.
 */
function layOut(template: Group, parent: Group) {
  template.updateMatrixWorld(true)
  const inv = template.matrixWorld.clone().invert()
  const sources: Mesh[] = []
  template.traverse((o) => {
    if ((o as Mesh).isMesh) sources.push(o as Mesh)
  })

  const buckets = new Map<string, { mat: Material; geos: BufferGeometry[] }>()
  const place = new Matrix4()
  for (const m of sources) {
    const mat = m.material as Material
    if (Array.isArray(m.material)) continue
    const local = inv.clone().multiply(m.matrixWorld)
    const key = bucketKey(mat, m.geometry)
    let b = buckets.get(key)
    if (!b) buckets.set(key, (b = { mat, geos: [] }))
    for (const bay of DELUXE_BAYS) {
      const g = m.geometry.clone()
      place.makeTranslation(bay.rect[0], DELUXE_Y, bay.rect[2]).multiply(local)
      g.applyMatrix4(place)
      b.geos.push(g)
    }
  }

  let triangles = 0
  let meshes = 0
  const materials: MeshStandardMaterial[] = []
  for (const { mat, geos } of buckets.values()) {
    if (mat instanceof MeshStandardMaterial && !materials.includes(mat)) materials.push(mat)
    const geo = geos.length === 1 ? geos[0] : mergeGeometries(geos, false)
    for (const g of geos) if (g !== geo) g.dispose()
    if (!geo) continue
    const mesh = new Mesh(geo, mat)
    mesh.castShadow = false
    mesh.receiveShadow = true
    mesh.name = 'deluxe_band'
    parent.add(mesh)
    meshes++
    triangles += (geo.index ? geo.index.count : geo.attributes.position.count) / 3
  }
  return { meshes, triangles: Math.round(triangles), materials }
}

/* ---------- hotspots ---------- */

/**
 * One tappable floor a room, so a visitor can open a deluxe room in the room viewer — where there
 * is no section cut and the whole ceiling, the reference's best feature, is seen.
 */
function hotspots(parent: Group, highlights: Map<string, MeshBasicMaterial>) {
  for (const bay of DELUXE_BAYS) {
    const [x0, , z0] = bay.rect
    const g = new Group()
    g.name = meshName(bay.id)
    g.userData.height = S.ceiling + 0.12
    g.userData.eye = {
      from: [x0 + ENTRY_VIEW.from[0], DELUXE_Y + ENTRY_VIEW.from[1], z0 + ENTRY_VIEW.from[2]],
      to: [x0 + ENTRY_VIEW.to[0], DELUXE_Y + ENTRY_VIEW.to[1], z0 + ENTRY_VIEW.to[2]],
    }
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    const s = new Mesh(new BoxGeometry(BAY.depth, 0.01, BAY.width), mat)
    s.position.set(x0 + BAY.depth / 2, DELUXE_Y + 0.03, z0 + BAY.width / 2)
    s.renderOrder = 2
    g.add(s)
    parent.add(g)
    highlights.set(g.name, mat)
  }
}

/* ---------- the band ---------- */

/**
 * Builds the six fitted deluxe rooms into `parent`. Called once, the first time the second floor
 * is looked at (or when the browser next falls idle after the hotel has loaded). The caller takes
 * the result's lamps into the light pool and hands the rooms the building's reflections.
 */
export function buildDeluxeRooms(ctx: HotelCtx, parent: Object3D): DeluxeRooms {
  const group = new Group()
  group.name = 'deluxe_rooms'
  parent.add(group)
  const highlights = new Map<string, MeshBasicMaterial>()

  const template = buildTemplate(ctx)
  const { materials, ...stats } = layOut(template, group)
  const strength = materials.map((m) => m.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }
  // The template was only ever a pattern: its geometry has been copied into the band.
  template.traverse((o) => {
    if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose()
  })
  hotspots(group, highlights)

  // Each room's lamps, gathered under the room's own name for the light pool.
  const lamps: DeluxeRooms['lamps'] = []
  for (const bay of DELUXE_BAYS) {
    const part = new Group()
    part.name = `lamps_${meshName(bay.id)}`
    for (const [u, y, v, intensity, distance, colour] of LAMPS) {
      const l = new PointLight(colour, intensity, distance, 2)
      l.position.set(bay.rect[0] + u, DELUXE_Y + y, bay.rect[2] + v)
      ctx.lighting.light(l, 1)
      part.add(l)
    }
    group.add(part)
    lamps.push({ zone: meshName(bay.id), part })
  }

  return { group, highlights, setSky, lamps, stats }
}
