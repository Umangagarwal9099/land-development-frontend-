import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3, type Object3D, type Texture } from 'three'
import type { Point2 } from '../../../../../../api/types'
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
import { a01GroundFinishes } from '../ground/finishes'
import { buildGallery, buildLiftLobby, buildWalls } from './common'
import { a01FirstFinishes } from './finishes'
import { buildConference, buildDiscussion, buildMeeting, buildReception, buildWashrooms } from './front'
import type { FA } from './parts'
import {
  ALCOVE, CEIL, CONFERENCE, DISCUSSION, ELECTRICAL, GENTS, HOUSEKEEPING, LADIES, LARGE, LIFT_LOBBY, MEDIUM_W, MEETING, PANTRY, PASSAGE, RECEPTION, REAR, SMALL,
  LEVELS, X3, X4, XP, ZN, ZO, galleryOutline, type Lv, type R, type SuiteKey,
} from './plan'
import { buildElectricalRoom, buildHousekeeping, buildPantry } from './service'
import { buildLarge, buildMediumE, buildMediumW, buildSmall } from './suites'

/*
 * Terranova Square — the office floors' interiors (the first, and the second through ../second):
 * the multi-tenant floors, fitted within the planning already made for them and walkable.
 *
 *   the gallery (the corridor, the drum's two crescents, the hall to the lifts) in honed
 *   limestone and walnut; the lift lobby with the floor directory; the shared reception and its
 *   meeting room, the discussion room and the conference room on the front; the Gents and the
 *   Ladies; four tenant suites behind the corridor; the pantry and break-out; the electrical and
 *   data room and the housekeeping store in the north strip.
 *
 * The two floors are planned alike, so the core (walls, gallery, lift lobby, washrooms, pantry,
 * service rooms) is built by the same code at each floor's height; the front rooms and the
 * suites are each floor's own (`OfficeRooms`), as their tenants and designs differ.
 *
 * Built like the ground floor: when the browser next falls idle, or the moment the floor, one of
 * its rooms or a walk is wanted; merged a mesh a material with its doors, drawers, chairs,
 * switches, blinds, lifts and cards kept whole; its lamps join the light pool a room at a time.
 */

export const FIRST_LEVEL = 1
export const ROOM_PREFIX = 'room_a01_1_'
export const roomPrefix = (lv: Lv) => `room_a01_${lv.n}_`
export const galleryZone = (lv: Lv) => `a01_${lv.ord.toLowerCase()}_gallery`

export interface AreaDef {
  key: string
  zone: string
  place: string
  rects: R[]
  height: number
  eye?: { from: number[]; to: number[] }
}

export type Eye = [from: number[], to: number[]]
type FrontKey = 'reception' | 'meeting' | 'discussion' | 'conference'

/** A floor's own rooms: the four on the front, the four suites, and where each is first seen from. */
export interface OfficeRooms {
  build: Record<FrontKey | SuiteKey, (a: FA) => void>
  eyes: Record<FrontKey | SuiteKey, Eye>
}

/** Suite x04 without the corner it gives the pantry passage. */
const MEDIUM_E_RECTS: R[] = [
  { x0: X3, x1: XP, z0: REAR, z1: ZO },
  { x0: XP, x1: X4, z0: REAR, z1: ZN },
]

function areasFor(lv: Lv, eyes: OfficeRooms['eyes']): AreaDef[] {
  const n = lv.num
  const room = (key: string, id: string, name: string, rects: R[], [from, to]: Eye, height: number): AreaDef => ({
    key,
    zone: `${roomPrefix(lv)}${key}`,
    place: `${lv.ord} Floor · ${name} (${id})`,
    rects,
    height,
    eye: { from: [from[0], lv.fl + from[1], from[2]], to: [to[0], lv.fl + to[1], to[2]] },
  })
  const suite = (key: SuiteKey, rects: R[]) => {
    const t = lv.tenants.find((x) => x.key === key)!
    return room(key, t.num, `Suite ${t.num} · ${t.name}`, rects, eyes[key], CEIL.suite)
  }
  return [
    { key: 'gallery', zone: galleryZone(lv), place: `${lv.ord} Floor · Gallery`, rects: [], height: CEIL.gallery },
    room('lift_lobby', `${n}-LL`, 'Lift Lobby', [LIFT_LOBBY], [[12.75, 1.65, 1.35], [16.0, 1.15, -1.3]], CEIL.coffer),
    room('reception', `${n}-RC`, 'Reception & Waiting', [RECEPTION], eyes.reception, CEIL.room),
    room('meeting', `${n}-MR`, 'Meeting Room', [MEETING], eyes.meeting, CEIL.room),
    room('discussion', `${n}-DR`, 'Discussion Room', [DISCUSSION], eyes.discussion, CEIL.room),
    room('conference', `${n}-CR`, 'Conference Room', [CONFERENCE], eyes.conference, CEIL.room),
    room('gents', `${n}-WG`, 'Gents', [GENTS], [[12.6, 1.65, 1.95], [9.9, 1.0, 4.2]], CEIL.wet),
    room('ladies', `${n}-WL`, 'Ladies', [LADIES], [[16.0, 1.65, 1.95], [13.2, 1.0, 4.2]], CEIL.wet),
    suite('small', [SMALL]),
    suite('medium_w', [MEDIUM_W]),
    suite('large', [LARGE]),
    suite('medium_e', MEDIUM_E_RECTS),
    room('pantry', `${n}-PN`, 'Pantry & Break-out', [PANTRY, PASSAGE, ALCOVE], [[16.0, 1.65, -11.7], [12.7, 1.0, -5.8]], CEIL.room),
    room('electrical', `${n}-ED`, 'Electrical & Data Room', ELECTRICAL, [[19.55, 1.65, -2.2], [17.6, 1.0, -6.5]], CEIL.service),
    room('housekeeping', `${n}-HK`, 'Housekeeping', [HOUSEKEEPING], [[19.6, 1.65, -11.75], [17.0, 1.0, -7.6]], CEIL.service),
  ]
}

/** The first floor's own rooms. */
export const FIRST_ROOMS_BUILT: OfficeRooms = {
  build: {
    reception: buildReception, meeting: buildMeeting, discussion: buildDiscussion, conference: buildConference,
    small: buildSmall, medium_w: buildMediumW, large: buildLarge, medium_e: buildMediumE,
  },
  eyes: {
    reception: [[-13.75, 1.65, -0.45], [-17.4, 1.1, 0.9]],
    meeting: [[-13.75, 1.65, 2.0], [-17.6, 1.0, 4.0]],
    discussion: [[5.4, 1.65, 1.95], [2.3, 1.0, 4.0]],
    conference: [[9.2, 1.65, 1.95], [6.0, 1.0, 4.0]],
    small: [[-13.65, 1.65, -3.35], [-17.8, 1.0, -11.4]],
    medium_w: [[-5.95, 1.65, -3.35], [-12.6, 1.0, -11.4]],
    large: [[4.45, 1.65, -3.35], [-4.6, 1.0, -11.4]],
    medium_e: [[8.35, 1.65, -3.35], [6.6, 1.0, -11.4]],
  },
}

export interface OfficeFloor {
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

export type FirstFloor = OfficeFloor

export function buildFirstFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D): OfficeFloor {
  return buildOfficeFloor(ctx, parent, LEVELS[1], FIRST_ROOMS_BUILT)
}

export function buildOfficeFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D, lv: Lv, own: OfficeRooms): OfficeFloor {
  return assembleFloor(ctx, parent, lv, areasFor(lv, own.eyes), galleryOutline(), (A) => {
    const c = A('gallery')
    buildWalls(c)
    buildGallery(c)
    buildLiftLobby(A('lift_lobby'))
    for (const key of ['reception', 'meeting', 'discussion', 'conference'] as const) own.build[key](A(key))
    buildWashrooms(A('gents'), 'gents')
    buildWashrooms(A('ladies'), 'ladies')
    for (const key of ['small', 'medium_w', 'large', 'medium_e'] as const) own.build[key](A(key))
    buildPantry(A('pantry'))
    buildElectricalRoom(A('electrical'))
    buildHousekeeping(A('housekeeping'))
  }, (pool, Z, GALLERY, FL) => {
    // The glass fronts let the gallery's light into the rooms and theirs out.
    for (const r of ['reception', 'discussion', 'conference', 'small', 'medium_w', 'large', 'medium_e']) pool.link(Z(r), GALLERY, new Vector3(0, FL + 2.3, -1.5), 1)
    for (const r of ['meeting', 'gents', 'ladies', 'pantry']) pool.link(Z(r), GALLERY, new Vector3(9, FL + 2.3, 0.4), 1)
    pool.link(Z('lift_lobby'), GALLERY, new Vector3(10, FL + 2.3, 0.4), 2)
    pool.link(GALLERY, Z('lift_lobby'), new Vector3(14, FL + 2.3, 0), 1)
    pool.link(Z('meeting'), Z('reception'), new Vector3(-15, FL + 2.3, 0.4), 1)
    for (const r of ['electrical', 'housekeeping']) pool.link(Z(r), Z('pantry'), new Vector3(15, FL + 2.3, -8), 1)
  })
}

/**
 * Any of the building's fitted office floors, from its areas: the finishes and an area a room
 * (the first is the gallery, whose outline is given), the rooms built by `build`, the hotspots,
 * one mesh a material, the sky, where a walker stands, and which rooms borrow which lamps.
 */
export function assembleFloor(
  ctx: { k: Kit; lighting: Lighting },
  parent: Object3D,
  lv: Lv,
  AREAS: AreaDef[],
  gallery: Point2[],
  build: (A: (key: string) => FA) => void,
  links: (pool: LightPool, Z: (key: string) => string, gallery: string, FL: number) => void,
): OfficeFloor {
  const FL = lv.fl
  const GALLERY = galleryZone(lv)
  const group = new Group()
  group.name = `a01_${lv.ord.toLowerCase()}_floor`
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const s = schoolFinishes(k, ctx.lighting)
  const p = a01GroundFinishes(k, ctx.lighting)
  const q = a01FirstFinishes(k, ctx.lighting, lv)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water, p.facadeGlass, p.tinted, q.frosted]) m.userData.mergeable = true
  const shade = () => {}
  const areas = new Map<string, FA>()
  for (const d of AREAS) {
    const a = { ...makeArea(k, f, x, group, d.zone, d.place, ctx.lighting, shade, FL), s, p, q, lv } as FA
    a.panel = onCircuit(a, s.ledPanel)
    areas.set(d.key, a)
  }
  build((key: string) => areas.get(key)!)
  // The hotspots: a floor overlay a room, to open it in the room viewer.
  const highlights = new Map<string, MeshBasicMaterial>()
  for (const d of AREAS) {
    if (!d.eye) continue
    const g = new Group()
    g.name = d.zone
    g.userData.height = d.height
    g.userData.eye = d.eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const r of d.rects) {
      const m = new Mesh(new BoxGeometry(r.x1 - r.x0, 0.01, r.z1 - r.z0), mat)
      m.position.set((r.x0 + r.x1) / 2, FL + 0.006, (r.z0 + r.z1) / 2)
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
  const inside = (r: R, px: number, pz: number) => px > r.x0 && px < r.x1 && pz > r.z0 && pz < r.z1
  const inGallery = (px: number, pz: number) => {
    let hit = false
    for (let i = 0, j = gallery.length - 1; i < gallery.length; j = i++) {
      const [xi, zi] = gallery[i]
      const [xj, zj] = gallery[j]
      if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) hit = !hit
    }
    return hit
  }
  const zoneAt = (px: number, py: number, pz: number) => {
    if (py < FL - 0.5 || py > FL + 3) return null
    for (const d of AREAS) if (d.rects.some((r) => inside(r, px, pz))) return d.zone
    return inGallery(px, pz) ? GALLERY : null
  }
  const Z = (key: string) => `${roomPrefix(lv)}${key}`
  const link = (pool: LightPool) => links(pool, Z, GALLERY, FL)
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

/** A floor's rooms, for the property's room list (zone, name, the plan id). */
export const officeRoomList = (lv: Lv, own: OfficeRooms) => areasFor(lv, own.eyes).filter((d) => d.eye).map((d) => ({ zone: d.zone, place: d.place }))
export const FIRST_ROOMS = officeRoomList(LEVELS[1], FIRST_ROOMS_BUILT)
