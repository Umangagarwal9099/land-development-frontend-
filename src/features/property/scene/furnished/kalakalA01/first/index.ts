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
import { a01GroundFinishes } from '../ground/finishes'
import { buildGallery, buildLiftLobby, buildWalls } from './common'
import { a01FirstFinishes } from './finishes'
import { buildConference, buildDiscussion, buildMeeting, buildReception, buildWashrooms } from './front'
import type { FA } from './parts'
import {
  ALCOVE, CEIL, CONFERENCE, DISCUSSION, ELECTRICAL, FL, GENTS, HOUSEKEEPING, LADIES, LARGE, LIFT_LOBBY, MEDIUM_W, MEETING, PANTRY, PASSAGE, RECEPTION, REAR, SMALL,
  X3, X4, XP, ZN, ZO, galleryOutline, type R,
} from './plan'
import { buildElectricalRoom, buildHousekeeping, buildPantry } from './service'
import { buildLarge, buildMediumE, buildMediumW, buildSmall } from './suites'

/*
 * Terranova Square — the first floor's interior: the multi-tenant office floor, fitted within
 * the planning already made for it and walkable.
 *
 *   the gallery (the corridor, the drum's two crescents, the hall to the lifts) in honed
 *   limestone and walnut; the lift lobby with the floor directory; the shared reception and its
 *   meeting room, the discussion room and the conference room on the front; the Gents and the
 *   Ladies; four tenant suites behind the corridor (101 Halden & Rao, 102 Studio Verde,
 *   103 Meridian Capital, 104 Kinetic Labs); the pantry and break-out; the electrical and data
 *   room and the housekeeping store in the north strip.
 *
 * Built like the ground floor: when the browser next falls idle, or the moment the floor, one of
 * its rooms or a walk is wanted; merged a mesh a material with its doors, drawers, chairs,
 * switches, blinds, lifts and cards kept whole; its lamps join the light pool a room at a time.
 */

export const FIRST_LEVEL = 1
export const ROOM_PREFIX = 'room_a01_1_'

interface AreaDef {
  key: string
  zone: string
  place: string
  rects: R[]
  height: number
  eye?: { from: number[]; to: number[] }
}

const room = (key: string, id: string, name: string, rects: R[], from: number[], to: number[], height: number): AreaDef => ({
  key,
  zone: `${ROOM_PREFIX}${key}`,
  place: `First Floor · ${name} (${id})`,
  rects,
  height,
  eye: { from: [from[0], FL + from[1], from[2]], to: [to[0], FL + to[1], to[2]] },
})

/** Suite 104 without the corner it gives the pantry passage. */
const MEDIUM_E_RECTS: R[] = [
  { x0: X3, x1: XP, z0: REAR, z1: ZO },
  { x0: XP, x1: X4, z0: REAR, z1: ZN },
]

const AREAS: AreaDef[] = [
  { key: 'gallery', zone: 'a01_first_gallery', place: 'First Floor · Gallery', rects: [], height: CEIL.gallery },
  room('lift_lobby', '1-LL', 'Lift Lobby', [LIFT_LOBBY], [12.75, 1.65, 1.35], [16.0, 1.15, -1.3], CEIL.coffer),
  room('reception', '1-RC', 'Reception & Waiting', [RECEPTION], [-13.75, 1.65, -0.45], [-17.4, 1.1, 0.9], CEIL.room),
  room('meeting', '1-MR', 'Meeting Room', [MEETING], [-13.75, 1.65, 2.0], [-17.6, 1.0, 4.0], CEIL.room),
  room('discussion', '1-DR', 'Discussion Room', [DISCUSSION], [5.4, 1.65, 1.95], [2.3, 1.0, 4.0], CEIL.room),
  room('conference', '1-CR', 'Conference Room', [CONFERENCE], [9.2, 1.65, 1.95], [6.0, 1.0, 4.0], CEIL.room),
  room('gents', '1-WG', 'Gents', [GENTS], [12.6, 1.65, 1.95], [9.9, 1.0, 4.2], CEIL.wet),
  room('ladies', '1-WL', 'Ladies', [LADIES], [16.0, 1.65, 1.95], [13.2, 1.0, 4.2], CEIL.wet),
  room('small', '101', 'Suite 101 · Halden & Rao', [SMALL], [-13.65, 1.65, -3.35], [-17.8, 1.0, -11.4], CEIL.suite),
  room('medium_w', '102', 'Suite 102 · Studio Verde', [MEDIUM_W], [-5.95, 1.65, -3.35], [-12.6, 1.0, -11.4], CEIL.suite),
  room('large', '103', 'Suite 103 · Meridian Capital', [LARGE], [4.45, 1.65, -3.35], [-4.6, 1.0, -11.4], CEIL.suite),
  room('medium_e', '104', 'Suite 104 · Kinetic Labs', MEDIUM_E_RECTS, [8.35, 1.65, -3.35], [6.6, 1.0, -11.4], CEIL.suite),
  room('pantry', '1-PN', 'Pantry & Break-out', [PANTRY, PASSAGE, ALCOVE], [16.0, 1.65, -11.7], [12.7, 1.0, -5.8], CEIL.room),
  room('electrical', '1-ED', 'Electrical & Data Room', ELECTRICAL, [19.55, 1.65, -2.2], [17.6, 1.0, -6.5], CEIL.service),
  room('housekeeping', '1-HK', 'Housekeeping', [HOUSEKEEPING], [19.6, 1.65, -11.75], [17.0, 1.0, -7.6], CEIL.service),
]

export interface FirstFloor {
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

export function buildFirstFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D): FirstFloor {
  const group = new Group()
  group.name = 'a01_first_floor'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const s = schoolFinishes(k, ctx.lighting)
  const p = a01GroundFinishes(k, ctx.lighting)
  const q = a01FirstFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water, p.facadeGlass, p.tinted, q.frosted]) m.userData.mergeable = true
  const shade = () => {}
  const areas = new Map<string, FA>()
  for (const d of AREAS) {
    const a = { ...makeArea(k, f, x, group, d.zone, d.place, ctx.lighting, shade, FL), s, p, q } as FA
    a.panel = onCircuit(a, s.ledPanel)
    areas.set(d.key, a)
  }
  const A = (key: string) => areas.get(key)!

  const c = A('gallery')
  buildWalls(c)
  buildGallery(c)
  buildLiftLobby(A('lift_lobby'))
  buildReception(A('reception'))
  buildMeeting(A('meeting'))
  buildDiscussion(A('discussion'))
  buildConference(A('conference'))
  buildWashrooms(A('gents'), 'gents')
  buildWashrooms(A('ladies'), 'ladies')
  buildSmall(A('small'))
  buildMediumW(A('medium_w'))
  buildLarge(A('large'))
  buildMediumE(A('medium_e'))
  buildPantry(A('pantry'))
  buildElectricalRoom(A('electrical'))
  buildHousekeeping(A('housekeeping'))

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
  const gallery = galleryOutline()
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
    return inGallery(px, pz) ? 'a01_first_gallery' : null
  }
  const Z = (key: string) => `${ROOM_PREFIX}${key}`
  const link = (pool: LightPool) => {
    // The glass fronts let the gallery's light into the rooms and theirs out.
    for (const r of ['reception', 'discussion', 'conference', 'small', 'medium_w', 'large', 'medium_e']) pool.link(Z(r), 'a01_first_gallery', new Vector3(0, FL + 2.3, -1.5), 1)
    for (const r of ['meeting', 'gents', 'ladies', 'pantry']) pool.link(Z(r), 'a01_first_gallery', new Vector3(9, FL + 2.3, 0.4), 1)
    pool.link(Z('lift_lobby'), 'a01_first_gallery', new Vector3(10, FL + 2.3, 0.4), 2)
    pool.link('a01_first_gallery', Z('lift_lobby'), new Vector3(14, FL + 2.3, 0), 1)
    pool.link(Z('meeting'), Z('reception'), new Vector3(-15, FL + 2.3, 0.4), 1)
    for (const r of ['electrical', 'housekeeping']) pool.link(Z(r), Z('pantry'), new Vector3(15, FL + 2.3, -8), 1)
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
export const FIRST_ROOMS = AREAS.filter((d) => d.eye).map((d) => ({ zone: d.zone, place: d.place }))
