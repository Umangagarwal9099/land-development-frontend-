import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import { SLAB } from '../plan'
import type { HotelCtx } from '../ctx'
import { groundFinishes } from '../ground/finishes'
import { makeArea } from '../ground/interact'
import { lobbyFinishes } from '../lobby/finishes'
import { buildChanging } from './changing'
import { buildDining } from './dining'
import { firstFinishes } from './finishes'
import { buildGames } from './games'
import { buildGym } from './gym'
import { buildKids } from './kids'
import { buildMeeting1, buildMeeting2 } from './meeting'
import { Animator, LIVE_FIRST, type L1 } from './parts'
import {
  CHANGE_G, CHANGE_L, CORE_C_SLAB, CROSS1, FL1, FOYER, GAMES, GENTS1, GYM, KIDS, LADIES1, MR1, MR2, NORTH_F, NORTH_R, PDR, SOFFIT1, SOUTH1, SPA_CORR, SUITE, SUITES,
} from './plan'
import { buildFirstCorridors } from './shell'
import { buildSuite } from './spa'
import { buildWashrooms1 } from './washrooms'
import { serviceFinishes, type SA } from '../service/kit'
import { L1R } from '../service/plan'
import { buildEscapeStair, buildLinenHK, buildPlant1, buildRearCorridor, buildRelax, buildSalon, buildSauna, buildSpaLinen, buildSpaReception, buildYoga } from '../service/first'

export { FIRST_LEVEL, FIRST_SPACE_IDS } from './plan'

/*
 * Terranova Hotel — Phase 6: the first floor's gym, games room, kids' club, private dining room,
 * washrooms, meeting rooms and spa, fitted out and walkable (see ./plan.ts for the layout).
 *
 * Unlike the ground floor it is not built with the model: nothing of it shows from outside but
 * through the dark curtain glass, and it costs about as much again as the ground floor. It goes up
 * when the browser next falls idle, or the moment the first floor (or one of its rooms) is chosen
 * — always before a walk can reach it, since a walk starts from the road. Once built it is merged
 * a mesh a material (its operable and moving parts kept whole), its raycast trees are prepared in
 * idle time, and it joins the model's light pool a zone a room, like the guest rooms do.
 */

type R = { x0: number; x1: number; z0: number; z1: number }
const r = (o: { x0: number; x1: number; z0: number; z1: number }): R => ({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1 })

/** The areas: hotspot, card place, the rectangles it covers, how tall, and the view it opens on. */
const AREAS: { key: string; zone: string; place: string; rects: R[]; height: number; eye?: { from: number[]; to: number[] } }[] = [
  { key: 'corridors', zone: 'hotel_first_corridors', place: 'First Floor · Corridors', rects: [CROSS1, SPA_CORR, NORTH_R, SOUTH1, NORTH_F, FOYER], height: 3.1 },
  { key: 'gym', zone: 'room_hotel_1_gym', place: 'First Floor · Luxury Gym (1-14)', rects: [r(GYM)], height: 3.4, eye: { from: [6.2, FL1 + 1.75, -13.0], to: [12.0, FL1 + 1.0, -23.5] } },
  { key: 'games', zone: 'room_hotel_1_games', place: 'First Floor · Indoor Games Area (1-16)', rects: [r(GAMES)], height: 3.3, eye: { from: [6.1, FL1 + 1.75, 0.3], to: [12.6, FL1 + 0.9, -3.8] } },
  { key: 'kids', zone: 'room_hotel_1_kids', place: "First Floor · Kids' Activity Area (1-17)", rects: [r(KIDS)], height: 3.1, eye: { from: [5.9, FL1 + 1.6, 7.3], to: [13.0, FL1 + 0.7, 4.0] } },
  { key: 'dining', zone: 'room_hotel_1_private_dining', place: 'First Floor · Private Dining Room (1-26)', rects: [r(PDR)], height: 3.3, eye: { from: [10.3, FL1 + 1.65, 19.0], to: [13.4, FL1 + 0.95, 15.6] } },
  { key: 'washrooms', zone: 'room_hotel_1_washrooms', place: 'First Floor · Guest Washrooms (1-24)', rects: [LADIES1, GENTS1], height: 3.1, eye: { from: [5.75, FL1 + 1.65, 11.4], to: [8.3, FL1 + 1.1, 13.9] } },
  { key: 'meeting_1', zone: 'room_hotel_1_meeting_1', place: 'First Floor · Meeting Room 1 (1-19)', rects: [r(MR1)], height: 3.1, eye: { from: [-3.6, FL1 + 1.7, 14.1], to: [-10.6, FL1 + 1.0, 12.2] } },
  { key: 'meeting_2', zone: 'room_hotel_1_meeting_2', place: 'First Floor · Meeting Room 2 (1-20)', rects: [r(MR2)], height: 3.1, eye: { from: [-11.2, FL1 + 1.7, 18.8], to: [-4.0, FL1 + 1.1, 16.4] } },
  ...SUITES.map((s) => ({
    key: s.key, zone: `room_hotel_1_${s.key}`, place: `First Floor · ${s.name} (${s.id})`, rects: [{ x0: SUITE.x0, x1: SUITE.x1, z0: s.z0, z1: s.z1 }], height: 3.1,
    eye: { from: [-9.5, FL1 + 1.65, (s.z0 + s.z1) / 2 - 0.2], to: [-16.2, FL1 + 0.8, (s.z0 + s.z1) / 2] },
  })),
  { key: 'spa_ladies', zone: 'room_hotel_1_spa_ladies', place: 'First Floor · Spa Changing · Ladies (1-04)', rects: [r(CHANGE_L)], height: 3.1, eye: { from: [-9.5, FL1 + 1.65, 2.5], to: [-15.6, FL1 + 1.0, -0.6] } },
  { key: 'spa_gents', zone: 'room_hotel_1_spa_gents', place: 'First Floor · Spa Changing · Gents (1-05)', rects: [r(CHANGE_G)], height: 3.1, eye: { from: [-9.5, FL1 + 1.65, 3.5], to: [-15.6, FL1 + 1.0, 6.6] } },
  /* --- the spa's remaining rooms, its back of house and the rear escape stair (service/) --- */
  { key: 'escape_stair', zone: 'room_hotel_1_escape_stair', place: 'First Floor · Rear Escape Stair (1-01)', rects: [L1R.stair], height: 3.4, eye: { from: [-13.5, FL1 + 1.7, -22.2], to: [-16.2, FL1 + 2.2, -24.8] } },
  { key: 'spa_linen', zone: 'room_hotel_1_spa_linen', place: 'First Floor · Spa Linen Store (1-02)', rects: [L1R.linenStore, L1R.vestibule], height: 3.0, eye: { from: [-9.2, FL1 + 1.7, -22.3], to: [-12.4, FL1 + 1.0, -25.2] } },
  { key: 'sauna', zone: 'room_hotel_1_sauna', place: 'First Floor · Sauna, Steam & Vitality (1-03)', rects: [L1R.sauna], height: 3.0, eye: { from: [-9.2, FL1 + 1.7, -2.6], to: [-14.6, FL1 + 1.0, -6.2] } },
  { key: 'relax', zone: 'room_hotel_1_relax', place: 'First Floor · Relaxation Lounge & Tea Room (1-07)', rects: [L1R.relax], height: 3.1, eye: { from: [4.6, FL1 + 1.7, -17.6], to: [-3.0, FL1 + 0.8, -24.2] } },
  { key: 'rear_corridor', zone: 'room_hotel_1_rear_corridor', place: 'First Floor · Rear Cross Corridor (1-08)', rects: [L1R.rearCross], height: 3.0, eye: { from: [4.6, FL1 + 1.7, -15.6], to: [-5.6, FL1 + 1.2, -15.8] } },
  { key: 'spa_reception', zone: 'room_hotel_1_spa_reception', place: 'First Floor · Spa Reception & Retail (1-09)', rects: [L1R.reception], height: 3.1, eye: { from: [-5.6, FL1 + 1.7, -8.6], to: [1.0, FL1 + 1.0, -12.6] } },
  { key: 'salon', zone: 'room_hotel_1_salon', place: 'First Floor · Salon & Beauty (1-10)', rects: [L1R.salon], height: 3.0, eye: { from: [1.6, FL1 + 1.7, -2.4], to: [-5.0, FL1 + 1.0, -6.8] } },
  { key: 'linen_hk', zone: 'room_hotel_1_linen_hk', place: 'First Floor · Linen, Housekeeping & Risers (1-11)', rects: [L1R.linenHK], height: 3.0, eye: { from: [2.4, FL1 + 1.7, 0.8], to: [-4.0, FL1 + 0.9, -1.2] } },
  { key: 'plant', zone: 'room_hotel_1_plant', place: 'First Floor · AHU & Plant Room (1-12)', rects: [L1R.plant], height: 3.5, eye: { from: [2.3, FL1 + 1.8, 5.0], to: [-4.5, FL1 + 1.0, 3.2] } },
  { key: 'yoga', zone: 'room_hotel_1_yoga', place: 'First Floor · Yoga, Pilates & Meditation (1-15)', rects: [L1R.yoga], height: 3.1, eye: { from: [6.0, FL1 + 1.7, -7.3], to: [12.8, FL1 + 0.8, -10.4] } },
]

export interface FirstFloor {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  /** The light zone of the area a walker at (x, y, z) stands in, if any. */
  zoneAt: (x: number, y: number, z: number) => string | null
  /** Steps the floor's moving parts; true while any is moving. */
  tick: (dt: number) => boolean
}

export function buildFirstFloor(ctx: HotelCtx, parent: Object3D): FirstFloor {
  const group = new Group()
  group.name = 'first_floor'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const p = firstFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water, p.glassClear]) m.userData.mergeable = true
  const anim = new Animator()
  // Contact shadows are gathered and built once, with the model: a floor built later lays none.
  const shade = () => {}
  const areas = new Map<string, L1>()
  for (const d of AREAS) areas.set(d.key, { ...makeArea(k, f, x, group, d.zone, d.place, ctx.lighting, shade, FL1), p, anim })
  const A = (key: string) => areas.get(key)!

  buildFirstCorridors(A('corridors'))
  buildGym(A('gym'))
  buildGames(A('games'))
  buildKids(A('kids'))
  buildDining(A('dining'))
  buildWashrooms1(A('washrooms'))
  buildMeeting1(A('meeting_1'))
  buildMeeting2(A('meeting_2'))
  for (const s of SUITES) buildSuite(A(s.key), s)
  buildChanging(A('spa_ladies'), CHANGE_L, 'Ladies')
  buildChanging(A('spa_gents'), CHANGE_G, 'Gents')
  const sv = serviceFinishes(k, ctx.lighting)
  const S = (key: string) => ({ ...A(key), s: sv }) as SA
  buildEscapeStair(S('escape_stair'))
  buildSpaLinen(S('spa_linen'))
  buildSauna(S('sauna'))
  buildRelax(S('relax'))
  buildRearCorridor(S('rear_corridor'))
  buildSpaReception(S('spa_reception'))
  buildSalon(S('salon'))
  buildLinenHK(S('linen_hk'))
  buildPlant1(S('plant'))
  buildYoga(S('yoga'))

  // The slab over the floor, which nothing else builds (the second floor's rooms lay only their
  // finishes): never seen from inside, but it keeps the sun out when the room view cuts the
  // building away. And under the games room's north end, the slab core C's floor plate lacks.
  const c = A('corridors')
  for (const d of AREAS) for (const q of d.rects) c.h.span(c.g, f.travertine, q.x0, q.x1, SOFFIT1, SOFFIT1 + SLAB - 0.03, q.z0, q.z1).castShadow = true
  c.h.span(c.g, f.travertine, CORE_C_SLAB.x0, CORE_C_SLAB.x1, FL1 - 0.02 - SLAB + 0.03, FL1 - 0.06, CORE_C_SLAB.z0, CORE_C_SLAB.z1)

  // The hotspots: a floor overlay an area, to open it in the room viewer.
  const highlights = new Map<string, MeshBasicMaterial>()
  for (const d of AREAS) {
    if (!d.eye) continue
    const g = new Group()
    g.name = d.zone
    g.userData.height = d.height
    g.userData.eye = d.eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const q of d.rects) {
      const s = new Mesh(new BoxGeometry(q.x1 - q.x0, 0.01, q.z1 - q.z0), mat)
      s.position.set((q.x0 + q.x1) / 2, FL1 + 0.006, (q.z0 + q.z1) / 2)
      s.renderOrder = 2
      g.add(s)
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
    if (py < FL1 - 1 || py > FL1 + 3.4) return null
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
    tick: (dt) => anim.tick(dt),
  }
}

export { FL1 }
