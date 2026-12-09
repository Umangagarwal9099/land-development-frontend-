import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import { groundFinishes } from '../../kalakalHotel/ground/finishes'
import { makeArea } from '../../kalakalHotel/ground/interact'
import { LIVE_FIRST } from '../../kalakalHotel/first/parts'
import { lobbyFinishes } from '../../kalakalHotel/lobby/finishes'
import type { HospitalCtx } from '../building'
import { buildCanteen, buildKitchen } from './canteen'
import { schoolFinishes } from './finishes'
import { buildAdmissions, buildCorridors, buildDropOff, buildJuniorEntrance, buildLifts, buildLobby } from './front'
import { buildHall } from './hall'
import { buildJuniorWC, buildLKG, buildNursery, buildUKG } from './junior'
import { buildAccounts, buildMedical, buildPrincipal, buildVP } from './offices'
import { buildPartitions, onCircuit, type SA } from './parts'
import {
  ACCOUNTS, ADMISSIONS, BOYS_WC, CANTEEN, DROPOFF, ELECTRICAL, FEE, FL, FRONT_CORR, GIRLS_WC, HALL, JUNIOR_CORR, JUNIOR_ENTRY, JUNIOR_WC, KITCHEN, LIFT_LOBBY, LINK, LKG,
  CORE_FACE, LOBBY, MEDICAL, NURSERY, PRINCIPAL, SOUTH_CORR, STAFF_ENTRY, STAFF_WC, STAIR1, STAIR2, STAIRS, UKG, VP, WATER, XA, XB, type R,
} from './plan'
import { buildElectrical, buildStair, buildWashrooms, buildWater } from './services'

/*
 * Terranova International School — the ground floor's interior, fitted out to the approved space
 * plan (../program.ts, level G; the geometry in ./plan.ts) and walkable: the entrance lobby and
 * reception, admissions, the principal's, vice-principal's and accounts offices, the medical room,
 * the student drop-off and junior entrances, Nursery, LKG and UKG with their washrooms, the
 * multipurpose hall, the canteen and its kitchen, the electrical room, the washrooms and water
 * point, the lifts and both stairs.
 *
 * Built like the hotel's first floor (kalakalHotel/first): not with the model but when the browser
 * next falls idle, or the moment the ground floor, one of its rooms or a walk is wanted. It is
 * merged a mesh a material with its doors, drawers, switches, taps and cards kept whole, its
 * raycast trees are prepared in idle time, and its lamps join the model's light pool a room each.
 */

export const GROUND_LEVEL = 0
export const ROOM_PREFIX = 'room_school_0_'

interface AreaDef {
  key: string
  zone: string
  place: string
  rects: R[]
  height: number
  eye?: { from: number[]; to: number[] }
}

const room = (key: string, id: string, name: string, rects: R[], from: number[], to: number[], height = 3.2): AreaDef => ({
  key,
  zone: `${ROOM_PREFIX}${key}`,
  place: `Ground Floor · ${name} (${id})`,
  rects,
  height,
  eye: { from: [from[0], FL + from[1], from[2]], to: [to[0], FL + to[1], to[2]] },
})

const AREAS: AreaDef[] = [
  { key: 'corridors', zone: 'school_ground_corridors', place: 'Ground Floor · Corridors', rects: [SOUTH_CORR, FRONT_CORR, LIFT_LOBBY, JUNIOR_CORR, STAFF_ENTRY, STAIR1, STAIR2], height: 3.0 },
  room('lobby', 'G-01', 'Entrance Lobby & Reception', [LOBBY, LINK, FEE], [4.2, 1.65, 12.5], [6.6, 1.2, 9.2], 3.6),
  room('admissions', 'G-02', 'Admissions Office', [ADMISSIONS], [8.8, 1.65, 12.4], [11.2, 0.95, 10.6], 3.0),
  room('principal', 'G-03', "Principal's Office", [PRINCIPAL], [13.0, 1.65, 8.3], [10.4, 0.95, 3.2], 3.0),
  room('accounts', 'G-04', 'Administration & Accounts', [ACCOUNTS], [4.3, 1.65, 4.5], [9.1, 0.95, 1.9], 3.0),
  room('vp', 'G-05', "Vice-Principal's Office", [VP], [9.2, 1.65, -3.05], [7.1, 0.95, 1.0], 3.0),
  room('medical', 'G-06', 'Medical & First-Aid Room', [MEDICAL], [4.3, 1.65, -3.1], [6.3, 0.85, 0.9], 3.0),
  room('dropoff', 'G-07', 'Student Drop-off Entrance', [DROPOFF], [10.2, 1.65, -3.05], [13.4, 1.0, 1.6], 3.0),
  room('junior_entrance', 'G-08', 'Junior School Entrance', [JUNIOR_ENTRY], [-2.7, 1.65, 9.2], [-10.6, 1.0, 10.9], 3.0),
  room('nursery', 'G-09', 'Nursery', [NURSERY], [-5.25, 1.55, 3.05], [-10.5, 0.65, 7.6]),
  room('lkg', 'G-10', 'LKG', [LKG], [-5.25, 1.55, -3.05], [-10.2, 0.7, 1.9]),
  room('ukg', 'G-11', 'UKG', [UKG], [-8.3, 1.55, -4.1], [-8.9, 0.7, -12.6]),
  room('junior_wc', 'G-12', 'Pre-Primary Washrooms', [JUNIOR_WC], [-7.2, 1.5, -13.7], [-10.6, 0.55, -17.1], 2.85),
  room('hall', 'G-13', 'Multipurpose Hall', [HALL], [6.9, 2.0, -9.8], [0.6, 1.1, -18.6], 4.1),
  room('canteen', 'G-14', 'Canteen', [CANTEEN], [8.3, 1.7, -6.4], [11.6, 0.85, -19.2], 3.3),
  room('kitchen', 'G-15', 'Kitchen & Store', [KITCHEN], [13.0, 1.65, -21.0], [6.0, 1.0, -24.6], 3.0),
  room('electrical', 'G-16', 'Electrical Room', [ELECTRICAL], [2.5, 1.65, -20.95], [4.5, 1.2, -24.6], 3.0),
  room('washrooms', 'G-WS · WB · WG', 'Washrooms & Drinking Water', [STAFF_WC, BOYS_WC, WATER, GIRLS_WC], [1.9, 1.6, -6.2], [-1.2, 0.9, -8.6], 2.85),
]

export interface GroundFloor {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  /** The light zone of the area a walker at (x, y, z) stands in, if any. */
  zoneAt: (x: number, y: number, z: number) => string | null
}

export function buildGroundFloor(ctx: HospitalCtx, parent: Object3D): GroundFloor {
  const group = new Group()
  group.name = 'school_ground_floor'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const s = schoolFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water]) m.userData.mergeable = true
  // Contact shadows are built once, with the model: a floor built later lays none.
  const shade = () => {}
  const areas = new Map<string, SA>()
  for (const d of AREAS) {
    const a = { ...makeArea(k, f, x, group, d.zone, d.place, ctx.lighting, shade, FL), s } as SA
    a.panel = onCircuit(a, s.ledPanel)
    areas.set(d.key, a)
  }
  const A = (key: string) => areas.get(key)!

  const c = A('corridors')
  buildPartitions(c)
  buildCorridors(c)
  buildLifts(c)
  buildStair(c, STAIRS[0], { at: XA, from: -19.95, to: -18.95, into: -1 }, 'G-ST1')
  buildStair(c, STAIRS[1], { at: XB, from: -22.7, to: -21.7, into: 1 }, 'G-ST2')
  buildStair(c, STAIRS[2], {
    axis: 'z',
    at: CORE_FACE.z,
    from: CORE_FACE.stair.x - CORE_FACE.stair.w / 2,
    to: CORE_FACE.stair.x + CORE_FACE.stair.w / 2,
    into: 1,
  }, 'G-MST')
  buildLobby(A('lobby'))
  buildAdmissions(A('admissions'))
  buildPrincipal(A('principal'))
  buildAccounts(A('accounts'))
  buildVP(A('vp'))
  buildMedical(A('medical'))
  buildDropOff(A('dropoff'))
  buildJuniorEntrance(A('junior_entrance'))
  buildNursery(A('nursery'))
  buildLKG(A('lkg'))
  buildUKG(A('ukg'))
  buildJuniorWC(A('junior_wc'))
  buildHall(A('hall'))
  buildCanteen(A('canteen'))
  buildKitchen(A('kitchen'))
  buildElectrical(A('electrical'))
  buildWashrooms(A('washrooms'))
  buildWater(A('washrooms'))

  // The hotspots: a floor overlay a room, to open it in the room viewer.
  const highlights = new Map<string, MeshBasicMaterial>()
  for (const d of AREAS) {
    if (!d.eye) continue
    const g = new Group()
    g.name = d.zone
    g.userData.height = d.height
    g.userData.eye = d.eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const q of d.rects) {
      const m = new Mesh(new BoxGeometry(q.x1 - q.x0, 0.01, q.z1 - q.z0), mat)
      m.position.set((q.x0 + q.x1) / 2, FL + 0.006, (q.z0 + q.z1) / 2)
      m.renderOrder = 2
      g.add(m)
    }
    group.add(g)
    highlights.set(d.zone, mat)
  }

  // One mesh a material, the operable and moving parts kept whole.
  mergeStatic(group, LIVE_FIRST)

  const materials: MeshStandardMaterial[] = []
  let triangles = 0
  let meshes = 0
  group.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    meshes++
    triangles += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if (mat instanceof MeshStandardMaterial && !materials.includes(mat)) materials.push(mat)
  })
  const strength = materials.map((m) => m.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }
  const inside = (q: R, px: number, pz: number) => px > q.x0 && px < q.x1 && pz > q.z0 && pz < q.z1
  const zoneAt = (px: number, py: number, pz: number) => {
    if (py < FL - 1 || py > FL + 4.2) return null
    for (const d of AREAS) if (d.rects.some((q) => inside(q, px, pz))) return d.zone
    return null
  }
  return {
    group,
    highlights,
    setSky,
    lamps: [...areas.values()].map((a) => ({ zone: a.zone, part: a.lamps })),
    stats: { meshes, triangles: Math.round(triangles) },
    zoneAt,
  }
}

/** The rooms, for the property's room list (zone, name, the space-plan id). */
export const GROUND_ROOMS = AREAS.filter((d) => d.eye).map((d) => ({ zone: d.zone, place: d.place }))
