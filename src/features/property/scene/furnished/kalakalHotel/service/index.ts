import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import { groundFinishes } from '../ground/finishes'
import { makeArea } from '../ground/interact'
import { lobbyFinishes } from '../lobby/finishes'
import { firstFinishes } from '../first/finishes'
import { Animator, bake, LIVE_FIRST } from '../first/parts'
import { serviceFinishes, type SA } from './kit'
import { FL2, FL3, FL3R, FL3T, L2R, L3R } from './plan'
import { buildCross2, buildElecIT, buildHKPantry, buildHKStair, buildLounge2, buildLuggage, buildNorthF2, buildNorthR, buildPlant2, buildRisers2, buildSouth2, buildSpineWalls, buildSvcLobby } from './second'
import { buildDrum, buildLiftLobby3, buildPlantDeck, buildSkyWing, buildTerrace, buildTower } from './third'

/*
 * Terranova Hotel — the second floor's service core, corridors and floor lounge, and the third
 * level's sky wing, drum restaurant, tower corridor, roof terrace and plant deck (see ./plan.ts).
 *
 * Built as the first floor is: not with the model, but when the browser next falls idle or the
 * moment one of these levels (or rooms) is chosen or a walk starts; merged a mesh a material with
 * its operable and moving parts kept whole, and joined to the light pool a zone a room. The
 * corridors' room-side faces (`walk`) are shown only on a walk, when the rooms are not drawn.
 */

type R = { x0: number; x1: number; z0: number; z1: number }

const AREAS: { key: string; level: 2 | 3; fl: number; place: string; rects: R[]; height: number; eye?: { from: number[]; to: number[] } }[] = [
  { key: 'hk_pantry', level: 2, fl: FL2, place: 'Second Floor · Housekeeping Pantry & Linen (2-13)', rects: [L2R.hkPantry], height: 3.0, eye: { from: [0.6, FL2 + 1.7, -9.4], to: [-4.5, FL2 + 1.0, -13.4] } },
  { key: 'luggage', level: 2, fl: FL2, place: 'Second Floor · Luggage & Floor Store (2-14)', rects: [L2R.luggage], height: 3.0, eye: { from: [2.3, FL2 + 1.7, -5.5], to: [-4.8, FL2 + 0.9, -8.0] } },
  { key: 'elec', level: 2, fl: FL2, place: 'Second Floor · Electrical, IT & Riser Rooms (2-15)', rects: [L2R.elec], height: 3.5, eye: { from: [2.2, FL2 + 1.7, -3.3], to: [-4.6, FL2 + 1.0, -4.4] } },
  { key: 'svc_lobby', level: 2, fl: FL2, place: 'Second Floor · Service Lift Lobby & Staff WC (2-16)', rects: [L2R.svcLobby], height: 3.0, eye: { from: [2.3, FL2 + 1.7, 0.6], to: [-5.0, FL2 + 1.0, 1.6] } },
  { key: 'plant', level: 2, fl: FL2, place: 'Second Floor · AHU & Plant Room (2-17)', rects: [L2R.plant], height: 3.5, eye: { from: [2.3, FL2 + 1.8, 5.2], to: [-4.5, FL2 + 1.0, 3.4] } },
  { key: 'north_r', level: 2, fl: FL2, place: 'Second Floor · North Corridor (2-18)', rects: [L2R.northR], height: 3.0, eye: { from: [4.1, FL2 + 1.65, 7.4], to: [4.1, FL2 + 1.2, -6.0] } },
  { key: 'cross', level: 2, fl: FL2, place: 'Second Floor · Cross Corridor (2-25)', rects: [{ ...L2R.cross, x1: 9.4 }], height: 3.0 },
  { key: 'south', level: 2, fl: FL2, place: 'Second Floor · South Corridor (2-28)', rects: [L2R.south], height: 3.0, eye: { from: [-1.8, FL2 + 1.65, 10.8], to: [-1.8, FL2 + 1.2, 19.0] } },
  { key: 'risers', level: 2, fl: FL2, place: 'Second Floor · Risers, Floor Pantry & Staff WC (2-29)', rects: [L2R.risers], height: 3.0, eye: { from: [2.4, FL2 + 1.7, 15.3], to: [-0.2, FL2 + 1.0, 13.2] } },
  { key: 'north_f', level: 2, fl: FL2, place: 'Second Floor · North Corridor (2-30)', rects: [L2R.northF], height: 3.0, eye: { from: [4.1, FL2 + 1.65, 10.8], to: [4.6, FL2 + 1.2, 19.6] } },
  { key: 'hk_stair', level: 2, fl: FL2, place: 'Second Floor · Housekeeping, Risers & Stair Lobby (2-31)', rects: [L2R.hkStair], height: 3.0, eye: { from: [7.9, FL2 + 1.7, 14.3], to: [6.0, FL2 + 1.0, 10.8] } },
  { key: 'lounge', level: 2, fl: FL2, place: 'Second Floor · Floor Lounge & Lift Lobby (2-35)', rects: [L2R.lounge], height: 3.1, eye: { from: [4.0, FL2 + 1.65, 19.8], to: [7.0, FL2 + 1.0, 23.8] } },
  { key: 'sky', level: 3, fl: FL3, place: 'Third Level · Sky Wing Corridor (3-01)', rects: [L3R.sky], height: 3.0, eye: { from: [6.0, FL3 + 1.65, 6.5], to: [6.0, FL3 + 1.2, 20.0] } },
  { key: 'lift_lobby', level: 3, fl: FL3, place: 'Third Level · Lift Lobby (3-03)', rects: [L3R.liftLobby], height: 3.1, eye: { from: [7.3, FL3 + 1.65, 10.8], to: [9.0, FL3 + 1.1, 14.4] } },
  { key: 'drum', level: 3, fl: FL3T, place: 'Third Level · The Drum Restaurant & Bar (3-07)', rects: [L3R.drum], height: 2.7, eye: { from: [-3.6, FL3T + 1.7, 25.4], to: [-3.6, FL3T + 0.9, 32.5] } },
  { key: 'tower', level: 3, fl: FL3T, place: 'Third Level · Tower Corridor (3-09)', rects: [L3R.tower], height: 2.7, eye: { from: [-4.0, FL3T + 1.65, 19.0], to: [-4.0, FL3T + 1.2, 8.6] } },
  { key: 'terrace', level: 3, fl: FL3R, place: 'Third Level · Roof Terrace & Sky Garden (3-12)', rects: [L3R.terrace], height: 3.4, eye: { from: [-5.0, FL3R + 1.7, 7.2], to: [-12.0, FL3R + 0.6, -4.0] } },
  { key: 'plant_deck', level: 3, fl: FL3R, place: 'Third Level · Roof Plant Deck (3-13)', rects: [L3R.plantDeck], height: 4.0, eye: { from: [-6.0, FL3R + 2.2, -14.8], to: [-12.0, FL3R + 0.8, -22.0] } },
]

export const UPPER_ZONE = (level: number, key: string) => `room_hotel_${level}_${key}`

export interface UpperFloors {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  zoneAt: (x: number, y: number, z: number) => string | null
  tick: (dt: number) => boolean
  /** On a walk the rooms are not drawn, so the corridors show their own room-side faces. */
  setWalking: (on: boolean) => void
}

export function buildUpperFloors(ctx: HotelCtx, parent: Object3D): UpperFloors {
  const group = new Group()
  group.name = 'upper_service_floors'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const p = firstFinishes(k, ctx.lighting)
  const s = serviceFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water, p.glassClear, s.steam]) m.userData.mergeable = true
  const anim = new Animator()
  const walk = new Group()
  walk.name = 'anim_walk_faces'
  walk.visible = false
  group.add(walk)
  const areas = new Map<string, SA>()
  const walkAreas = new Map<string, SA>()
  for (const d of AREAS) {
    const zone = UPPER_ZONE(d.level, d.key)
    const a = { ...makeArea(k, f, x, group, zone, d.place, ctx.lighting, () => {}, d.fl), p, anim, s } as SA
    areas.set(d.key, a)
    const wg = new Group()
    walk.add(wg)
    walkAreas.set(d.key, { ...a, g: wg })
  }
  const A = (key: string) => areas.get(key)!
  const W = (key: string) => walkAreas.get(key)!

  buildSpineWalls(A('hk_pantry'))
  buildHKPantry(A('hk_pantry'))
  buildLuggage(A('luggage'))
  buildElecIT(A('elec'))
  buildSvcLobby(A('svc_lobby'))
  buildPlant2(A('plant'))
  buildNorthR(A('north_r'), W('north_r'))
  buildCross2(A('cross'), W('cross'))
  buildSouth2(A('south'), W('south'))
  buildRisers2(A('risers'))
  buildNorthF2(A('north_f'), W('north_f'))
  buildHKStair(A('hk_stair'))
  buildLounge2(A('lounge'), W('lounge'))
  buildSkyWing(A('sky'), W('sky'))
  buildLiftLobby3(A('lift_lobby'), W('lift_lobby'))
  buildDrum(A('drum'))
  buildTower(A('tower'), W('tower'))
  buildTerrace(A('terrace'))
  buildPlantDeck(A('plant_deck'))

  const highlights = new Map<string, MeshBasicMaterial>()
  for (const d of AREAS) {
    if (!d.eye) continue
    const zone = UPPER_ZONE(d.level, d.key)
    const g = new Group()
    g.name = zone
    g.userData.height = d.height
    g.userData.eye = d.eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const q of d.rects) {
      const m = new Mesh(new BoxGeometry(q.x1 - q.x0, 0.01, q.z1 - q.z0), mat)
      m.position.set((q.x0 + q.x1) / 2, d.fl + 0.006, (q.z0 + q.z1) / 2)
      m.renderOrder = 2
      g.add(m)
    }
    group.add(g)
    highlights.set(zone, mat)
  }

  bake(walk)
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
  const inside = (q: R, px: number, pz: number) => px > q.x0 && px < q.x1 && pz > q.z0 && pz < q.z1
  return {
    group,
    highlights,
    setSky: (env, day) => materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    }),
    lamps: [...areas.values()].map((a) => ({ zone: a.zone, part: a.lamps })),
    stats: { meshes, triangles: Math.round(triangles) },
    zoneAt: (px, py, pz) => {
      for (const d of AREAS) if (py > d.fl - 1 && py < d.fl + 3.4 && d.rects.some((q) => inside(q, px, pz))) return UPPER_ZONE(d.level, d.key)
      return null
    },
    tick: (dt) => anim.tick(dt),
    setWalking: (on) => (walk.visible = on),
  }
}

export { SERVICE_SPACE_IDS } from './plan'
