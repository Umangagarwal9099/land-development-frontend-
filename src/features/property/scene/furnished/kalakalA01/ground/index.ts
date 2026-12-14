import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { Lighting, LightPool } from '../../shared'
import { groundFinishes } from '../../kalakalHotel/ground/finishes'
import { makeArea } from '../../kalakalHotel/ground/interact'
import { LIVE_FIRST } from '../../kalakalHotel/first/parts'
import { lobbyFinishes } from '../../kalakalHotel/lobby/finishes'
import { schoolFinishes } from '../../kalakalHospital/ground/finishes'
import { onCircuit } from '../../kalakalHospital/ground/parts'
import { buildCafe } from './cafe'
import { a01GroundFinishes } from './finishes'
import { buildLobby } from './lobby'
import { buildGates, buildLiftLobby, buildLounge, buildSecurity } from './lounge'
import { buildPartitions, type GA } from './parts'
import {
  ACCESSIBLE, AHU, BMO, BOARDROOM, CAFE, CONNECTOR, ELECTRICAL, FL, GENTS, GOODS, IT, JANITOR, LADIES, LIFT_LOBBY, LOUNGE, MEETING, PANTRY, PARKING, REAR_CORR, SEC,
  SERVICE_LOBBY, STORE, WASTE, type R,
} from './plan'
import { buildAccessible, buildBMO, buildBoardroom, buildCorridors, buildMeeting, buildPantry, buildWashroom } from './rooms'
import { buildCaps, buildElectrical, buildGoods, buildIT, buildParking, buildPlant, buildStoreAndWaste } from './service'

/*
 * Terranova Square — the ground floor's interior: a grade-A office building's arrival level,
 * fitted out within the existing structure and walkable.
 *
 *   the grand lobby in the drum (reception, two lounges, the ring chandelier), Café Brew behind
 *   the south shopfront, the visitor lounge along the north glass with the building directory and
 *   a phone booth, the security room watching the speed gates, the office lift lobby with its two
 *   lifts and the stair, the washrooms, the business centre's meeting room and boardroom, the
 *   building management office, the staff pantry, and the back of house: AHU, janitor, electrical,
 *   IT, goods-in and the mail room, the facility store, the waste room, the car park's control room.
 *
 * Built like the school's ground floor (kalakalHospital/ground): when the browser next falls idle,
 * or the moment the floor, one of its rooms or a walk is wanted; merged a mesh a material with its
 * doors, drawers, switches, gates, lifts and cards kept whole; its lamps join the light pool a room
 * at a time.
 */

export const GROUND_LEVEL = 0
export const ROOM_PREFIX = 'room_a01_0_'

interface AreaDef {
  key: string
  zone: string
  place: string
  rects: R[]
  height: number
  eye?: { from: number[]; to: number[] }
}

const room = (key: string, id: string, name: string, rects: R[], from: number[], to: number[], height = 3.0): AreaDef => ({
  key,
  zone: `${ROOM_PREFIX}${key}`,
  place: `Ground Floor · ${name} (${id})`,
  rects,
  height,
  eye: { from: [from[0], FL + from[1], from[2]], to: [to[0], FL + to[1], to[2]] },
})

/** The drum's front half, as three rectangles inside its glass (the overlay and the walk's zone). */
const LOBBY_RECTS: R[] = [
  { x0: -12.4, x1: 1.2, z0: 4.95, z1: 9.6 },
  { x0: -11.0, x1: -0.2, z0: 9.6, z1: 12.4 },
  { x0: -8.8, x1: -2.4, z0: 12.4, z1: 13.85 },
]

const AREAS: AreaDef[] = [
  { key: 'corridors', zone: 'a01_ground_corridors', place: 'Ground Floor · Corridors', rects: [CONNECTOR, REAR_CORR, SERVICE_LOBBY], height: 2.8 },
  room('lobby', 'G-01', 'Grand Lobby & Reception', LOBBY_RECTS, [-5.6, 1.65, 13.2], [-5.6, 1.25, 6.2], 3.6),
  room('cafe', 'G-02', 'Café Brew', [CAFE], [-12.4, 1.7, 3.7], [-16.6, 0.95, 0.2], 3.1),
  room('lounge', 'G-03', 'Visitor Lounge', [{ ...LOUNGE, x1: SEC.x0 }, { x0: SEC.x0, x1: LOUNGE.x1, z0: LOUNGE.z0, z1: SEC.z0 }], [1.4, 1.7, 0.2], [8.0, 1.0, 3.0], 3.1),
  room('security', 'G-SEC', 'Security Control', [{ ...SEC, z1: 4.47 }], [9.95, 1.7, 4.2], [12.1, 1.2, 2.4], 2.9),
  room('lift_lobby', 'G-LL', 'Office Lift Lobby', [LIFT_LOBBY], [13.0, 1.65, 3.9], [15.2, 1.3, -1.45], 3.1),
  room('ladies', 'G-WL', 'Ladies', [LADIES], [6.3, 1.65, -1.85], [8.4, 1.0, -3.6], 2.75),
  room('gents', 'G-WG', 'Gents', [GENTS], [9.5, 1.65, -1.85], [11.8, 1.0, -3.9], 2.75),
  room('accessible', 'G-WA', 'Accessible WC', [ACCESSIBLE], [6.3, 1.6, -5.4], [7.5, 0.7, -7.8], 2.75),
  room('meeting', 'G-MR', 'Meeting Room', [MEETING], [11.9, 1.65, -8.0], [9.0, 1.0, -5.6], 2.9),
  room('boardroom', 'G-BR', 'Boardroom', [BOARDROOM], [12.8, 1.65, -8.0], [16.2, 1.0, -5.4], 2.95),
  room('bmo', 'G-BMO', 'Building Management Office', [BMO], [19.5, 1.65, -7.9], [17.2, 1.0, -3.0], 2.9),
  room('pantry', 'G-PN', 'Staff Pantry', [PANTRY], [17.4, 1.6, -10.2], [18.6, 1.0, -12.0], 2.8),
  room('plant', 'G-AHU · G-JR', 'AHU & Janitor', [AHU, JANITOR, SERVICE_LOBBY], [8.7, 1.65, -10.2], [7.0, 1.0, -12.0], 3.2),
  room('electrical', 'G-ER', 'Electrical Room', [ELECTRICAL], [13.7, 1.65, -10.2], [11.6, 1.1, -12.0], 3.3),
  room('it', 'G-IT', 'IT & Comms Room', [IT], [16.4, 1.65, -10.2], [14.7, 1.1, -12.0], 3.3),
  room('goods', 'G-GI', 'Goods-in & Mail Room', [GOODS], [3.7, 1.65, -11.9], [0.0, 1.1, -9.9], 3.3),
  room('store', 'G-FS · G-WR', 'Facility Store & Waste', [STORE, WASTE], [-3.8, 1.65, -10.7], [-9.0, 1.0, -11.2], 3.3),
  room('parking', 'G-PC', 'Parking Control', [PARKING], [-11.8, 1.65, -10.4], [-15.0, 1.0, -11.9], 3.3),
]

export interface GroundFloor {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  /** The light zone of the area a walker at (x, y, z) stands in, if any. */
  zoneAt: (x: number, y: number, z: number) => string | null
  /** Rooms that also borrow their neighbours' nearest lamps. */
  link: (pool: LightPool) => void
}

export function buildGroundFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D): GroundFloor {
  const group = new Group()
  group.name = 'a01_ground_floor'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const s = schoolFinishes(k, ctx.lighting)
  const p = a01GroundFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water, p.facadeGlass, p.tinted]) m.userData.mergeable = true
  const shade = () => {}
  const areas = new Map<string, GA>()
  for (const d of AREAS) {
    const a = { ...makeArea(k, f, x, group, d.zone, d.place, ctx.lighting, shade, FL), s, p } as GA
    a.panel = onCircuit(a, s.ledPanel)
    areas.set(d.key, a)
  }
  const A = (key: string) => areas.get(key)!

  const c = A('corridors')
  buildPartitions(c)
  buildCorridors(c)
  buildCaps(c)
  buildLobby(A('lobby'))
  buildCafe(A('cafe'))
  buildLounge(A('lounge'))
  buildGates(A('lounge'))
  buildSecurity(A('security'))
  buildLiftLobby(A('lift_lobby'))
  buildWashroom(A('ladies'), 'ladies')
  buildWashroom(A('gents'), 'gents')
  buildAccessible(A('accessible'))
  buildMeeting(A('meeting'))
  buildBoardroom(A('boardroom'))
  buildBMO(A('bmo'))
  buildPantry(A('pantry'))
  buildPlant(A('plant'))
  buildElectrical(A('electrical'))
  buildIT(A('it'))
  buildGoods(A('goods'))
  buildStoreAndWaste(A('store'))
  buildParking(A('parking'))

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
    if (py < FL - 1 || py > FL + 3.6) return null
    // The security room before the lounge it is cut from.
    for (const d of [...AREAS].sort((q, w) => Number(w.key === 'security') - Number(q.key === 'security'))) if (d.rects.some((q) => inside(q, px, pz))) return d.zone
    return null
  }
  const Z = (key: string) => `${ROOM_PREFIX}${key}`
  const link = (pool: LightPool) => {
    // From outside, the lobby's chandelier and desk lamps glow through the drum's glass.
    pool.link('exterior', Z('lobby'), new Vector3(-5.6, 3, 9), 2)
    pool.link(Z('lobby'), Z('cafe'), new Vector3(-12, 2.5, 2), 1)
    pool.link(Z('lobby'), Z('lounge'), new Vector3(1, 2.5, 2), 1)
    pool.link(Z('cafe'), Z('lobby'), new Vector3(-10, 3, 7), 1)
    pool.link(Z('lounge'), Z('lift_lobby'), new Vector3(13, 2.5, 1), 1)
    pool.link(Z('lounge'), Z('lobby'), new Vector3(-1, 3, 7), 1)
    pool.link(Z('lift_lobby'), Z('lounge'), new Vector3(9, 2.5, 1), 2)
    pool.link(Z('security'), Z('lounge'), new Vector3(9, 2.5, 1), 1)
    for (const r of ['meeting', 'boardroom', 'bmo', 'pantry', 'plant', 'electrical', 'it', 'accessible']) pool.link(Z(r), 'a01_ground_corridors', new Vector3(12, 2.5, -9.1), 1)
    pool.link('a01_ground_corridors', Z('lounge'), new Vector3(5, 2.5, 0), 1)
  }
  return {
    group,
    highlights,
    setSky,
    lamps: [...areas.values()].map((a) => ({ zone: a.zone, part: a.lamps })),
    stats: { meshes, triangles: Math.round(triangles) },
    zoneAt,
    link,
  }
}

/** The rooms, for the property's room list (zone, name, the plan id). */
export const GROUND_ROOMS = AREAS.filter((d) => d.eye).map((d) => ({ zone: d.zone, place: d.place }))
