import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { SLAB } from '../plan'
import type { HotelCtx } from '../ctx'
import { lobbyFinishes } from '../lobby/finishes'
import { buildBanquet } from './banquet'
import { buildCafe, buildTerrace, cafeOutline } from './cafe'
import { buildCoreB } from './coreb'
import { buildMainStair } from './stair'
import { buildRestaurant } from './restaurant'
import { buildCanteen, buildServices } from './services'
import type { Lift } from '../../basement/access'
import { groundFinishes } from './finishes'
import { makeArea, type Area } from './interact'
import { buildKitchen } from './kitchen'
import { buildAdmin, buildGM } from './offices'
import { MAIN_STAIR, CAFE, CANTEEN, CORE_B, RESTAURANT, SERVICES, TERRACE, ADMIN, BRIDAL, STAFF_G, STAFF_L, WINE, CROSS, FL, GALLERY, SOFFIT, GENTS, GM, HALL, KITCHEN, LADIES, NORTH, PASSAGE, SERVICE, SOUTH, STORE } from './plan'
import { buildCabinShells, buildCorridors, buildKitchenShell, buildStoreShell, buildWashroomShells } from './shell'
import { buildStore } from './store'
import { buildBridal, buildWine } from './suites'
import { buildBandShell, buildStaffGents, buildStaffLadies } from './staff'
import { buildWashrooms } from './washrooms'

export { GROUND_SPACE_IDS } from './plan'

/*
 * Terranova Hotel — Phase 4: the ground floor's back of house and events, fitted out and walkable.
 * See ./plan.ts for the layout and the client's revision (the pre-function foyer into the hall;
 * receiving, waste and the service entry into the kitchen block).
 *
 * Like the Grand Lobby it is built with the model rather than when its floor is first looked at:
 * a visitor walks into it from the lobby, and walking finds what it can operate when the walk
 * begins. Each area is a light zone of its own (its hotspot's name), so the light pool only ever
 * evaluates the lamps of the room the visitor is in or looking at.
 */

type R = { x0: number; x1: number; z0: number; z1: number }

/** The café's floor as strips under its curved front (for its hotspot and light zone). */
const CAFE_STRIPS: R[] = (() => {
  const out: R[] = []
  const pts = cafeOutline().slice(1, -1)
  for (let x0 = CAFE.x0; x0 < CAFE.x1 - 1e-6; x0 += 0.5) {
    const x1 = Math.min(CAFE.x1, x0 + 0.5)
    const z1 = Math.min(...pts.filter(([px]) => px >= x0 - 0.16 && px <= x1 + 0.16).map(([, pz]) => pz))
    out.push({ x0, x1, z0: CAFE.z0, z1 })
  }
  return out
})()

/** The areas: hotspot, card place, the rectangles it covers, how tall, and the view it opens on. */
const AREAS: { key: string; zone: string; place: string; rects: R[]; height: number; outdoor?: boolean; shaft?: boolean; eye?: { from: number[]; to: number[] } }[] = [
  { key: 'corridors', zone: 'hotel_ground_corridors', place: 'Ground Floor · Corridors', rects: [PASSAGE.leg, PASSAGE.link, SOUTH, NORTH, CROSS, SERVICE, GALLERY], height: 3.1 },
  { key: 'admin', zone: 'room_hotel_0_admin', place: 'Ground Floor · Administration & Accounts (G-16)', rects: [ADMIN], height: 3.1, eye: { from: [-4.0, FL + 1.65, 13.9], to: [-10.8, FL + 1.1, 12.0] } },
  { key: 'gm', zone: 'room_hotel_0_gm', place: "Ground Floor · General Manager's Office (G-17)", rects: [GM], height: 3.1, eye: { from: [-4.1, FL + 1.65, 18.7], to: [-10.6, FL + 1.2, 16.8] } },
  { key: 'washrooms', zone: 'room_hotel_0_washrooms', place: 'Ground Floor · Guest Washrooms (G-21)', rects: [LADIES, GENTS], height: 3.1, eye: { from: [7.4, FL + 1.65, 10.9], to: [5.6, FL + 1.35, 14.0] } },
  { key: 'kitchen', zone: 'room_hotel_0_kitchen', place: 'Ground Floor · Main Kitchen (G-11)', rects: [KITCHEN.main, KITCHEN.freezer, KITCHEN.chiller, KITCHEN.dry, KITCHEN.passage, KITCHEN.receiving, KITCHEN.waste], height: 3.3, eye: { from: [-2.3, FL + 1.75, 7.0], to: [2.2, FL + 1.1, 1.2] } },
  { key: 'store', zone: 'room_hotel_0_banquet_store', place: 'Ground Floor · Banquet Store (G-04)', rects: [STORE.a, STORE.b], height: 3.2, eye: { from: [-9.3, FL + 1.75, -18.0], to: [-14.5, FL + 0.9, -20.6] } },
  { key: 'bridal', zone: 'room_hotel_0_bridal', place: 'Ground Floor · Bridal Suite & VIP Green Room (G-05)', rects: [BRIDAL], height: 3.3, eye: { from: [-9.2, FL + 1.7, -12.0], to: [-15.5, FL + 1.25, -15.6] } },
  { key: 'wine', zone: 'room_hotel_0_wine', place: 'Ground Floor · Wine Cellar & Tasting Room (G-06)', rects: [WINE], height: 3.3, eye: { from: [-9.3, FL + 1.7, -5.0], to: [-16.0, FL + 1.3, -7.4] } },
  { key: 'staff_ladies', zone: 'room_hotel_0_staff_ladies', place: 'Ground Floor · Staff Changing · Ladies (G-07)', rects: [STAFF_L], height: 3.1, eye: { from: [-9.4, FL + 1.7, -1.0], to: [-16.5, FL + 1.1, -2.2] } },
  { key: 'staff_gents', zone: 'room_hotel_0_staff_gents', place: 'Ground Floor · Staff Changing · Gents (G-08)', rects: [STAFF_G], height: 3.1, eye: { from: [-9.4, FL + 1.7, 3.0], to: [-16.5, FL + 1.1, 1.8] } },
  { key: 'cafe', zone: 'room_hotel_0_cafe', place: 'Ground Floor · Terranova Café & Pâtisserie (G-27)', rects: CAFE_STRIPS, height: 3.6, eye: { from: [4.6, FL + 1.65, 26.2], to: [12.6, FL + 1.1, 29.6] } },
  { key: 'terrace', zone: 'room_hotel_0_terrace', place: 'Forecourt · Café Terrace (G-27)', rects: [TERRACE], height: 3.4, outdoor: true, eye: { from: [-3.4, FL + 1.75, 40.6], to: [-8.6, FL + 0.5, 36.6] } },
  { key: 'restaurant', zone: 'room_hotel_0_restaurant', place: 'Ground Floor · All-Day Restaurant (G-26)', rects: [RESTAURANT.main, RESTAURANT.annex], height: 3.6, eye: { from: [4.6, FL + 1.7, 24.5], to: [12.4, FL + 0.95, 17.6] } },
  { key: 'coreb', zone: 'room_hotel_0_coreb', place: 'Ground Floor · Core B Guest Lifts (G-22)', rects: [{ x0: CORE_B.lobby.x0, x1: CORE_B.lobby.x1, z0: CORE_B.face, z1: 12.5 }], height: 3.1, shaft: true, eye: { from: [11.85, FL + 1.65, 8.0], to: [11.85, FL + 1.3, 11.2] } },
  { key: 'stair', zone: 'room_hotel_0_main_stair', place: 'Ground Floor · Main Stair (G-23)', rects: [MAIN_STAIR], height: 3.1, shaft: true, eye: { from: [-5.0, FL + 1.7, 23.0], to: [-8.2, FL + 1.6, 21.0] } },
  { key: 'canteen', zone: 'room_hotel_0_staff_cafeteria', place: 'Ground Floor · Staff Cafeteria & Rest Room (G-09)', rects: [CANTEEN], height: 3.1, eye: { from: [-9.3, FL + 1.7, 4.5], to: [-16.2, FL + 0.9, 6.8] } },
  { key: 'services', zone: 'room_hotel_0_services', place: 'Ground Floor · Risers, Pantry & Staff WC (G-19)', rects: [SERVICES.risers[0], SERVICES.risers[1], SERVICES.pantry, SERVICES.wc].map((r) => ({ x0: SERVICES.x0, x1: SERVICES.x1, z0: r.z0, z1: r.z1 })), height: 3.1, eye: { from: [2.35, FL + 1.65, 15.35], to: [-0.3, FL + 0.95, 13.0] } },
  { key: 'banquet', zone: 'room_hotel_0_banquet', place: 'Ground Floor · The Grand Ballroom (G-01)', rects: [{ x0: HALL.x0, x1: HALL.x1, z0: HALL.z0, z1: HALL.z1 }], height: 3.7, eye: { from: [-4.6, FL + 1.65, -3.3], to: [12.2, FL + 1.45, -15.0] } },
]

export interface GroundFloor {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  materials: MeshStandardMaterial[]
  stats: { meshes: number; triangles: number }
  /** The light zone of the area a walker at (x, y, z) stands in, if any. */
  zoneAt: (x: number, y: number, z: number) => string | null
  /** Core B's guest lifts, for the walk to call, ride and operate. */
  lifts: Lift[]
}

export function buildGroundFloor(ctx: HotelCtx, parent: Object3D): GroundFloor {
  const group = new Group()
  group.name = 'ground_floor'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water]) m.userData.mergeable = true
  const shade = (sx: number, sz: number, r: number, alpha: number) => ctx.shade.pool(sx, FL + 0.005, sz, r, r, alpha)
  const areas = new Map<string, Area>()
  for (const d of AREAS) areas.set(d.key, makeArea(k, f, x, group, d.zone, d.place, ctx.lighting, shade))
  const A = (key: string) => areas.get(key)!

  buildCorridors(A('corridors'))
  buildCabinShells(A('admin'), A('gm'))
  buildAdmin(A('admin'))
  buildGM(A('gm'))
  buildWashroomShells(A('washrooms'))
  buildWashrooms(A('washrooms'))
  buildKitchenShell(A('kitchen'))
  buildKitchen(A('kitchen'))
  buildStoreShell(A('store'))
  buildStore(A('store'))
  buildBanquet(A('banquet'))
  buildBandShell(A('corridors'))
  buildBridal(A('bridal'))
  buildWine(A('wine'))
  buildStaffLadies(A('staff_ladies'))
  buildStaffGents(A('staff_gents'))
  buildCafe(A('cafe'))
  buildTerrace(A('terrace'))
  buildRestaurant(A('restaurant'))
  const coreB = buildCoreB(A('coreb'), k)
  buildMainStair(A('stair'), k)
  buildCanteen(A('canteen'))
  buildServices(A('services'))
  // The kitchen's walls are tiled on both faces; where a guest sees them (the gallery, the cross
  // corridor) they are lined in the corridors' plaster.
  const c = A('corridors')
  c.h.span(c.g, f.plaster, GALLERY.x1 - 0.075 - 0.012, GALLERY.x1 - 0.075, FL, FL + 2.95, GALLERY.z0, GALLERY.z1)
  c.h.span(c.g, f.plaster, KITCHEN.main.x0, KITCHEN.receiving.x1, FL, FL + 2.95, CROSS.z0 + 0.075, CROSS.z0 + 0.087)

  // The first floor's slab over it all, which nothing else builds: never seen from inside (the
  // ceilings hang under it), but it keeps the sun out when the room view cuts the building away.
  for (const d of AREAS) for (const r of d.rects) if (!d.outdoor && !d.shaft)
    c.h.span(c.g, f.travertine, r.x0, r.x1, SOFFIT, SOFFIT + SLAB - 0.03, r.z0, r.z1).castShadow = true

  // The hotspots: a floor overlay an area, to open it in the room viewer.
  const highlights = new Map<string, MeshBasicMaterial>()
  for (const d of AREAS) {
    if (!d.eye) continue
    const g = new Group()
    g.name = d.zone
    g.userData.height = d.height
    g.userData.eye = d.eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const r of d.rects) {
      const s = new Mesh(new BoxGeometry(r.x1 - r.x0, 0.01, r.z1 - r.z0), mat)
      s.position.set((r.x0 + r.x1) / 2, FL + 0.006, (r.z0 + r.z1) / 2)
      s.renderOrder = 2
      g.add(s)
    }
    group.add(g)
    highlights.set(d.zone, mat)
  }

  // Everything it is built from, for the record and for the sky.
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
  const zoneAt = (px: number, py: number, pz: number) => {
    if (py < FL - 1 || py > FL + 3.5) return null
    for (const d of AREAS) if (!d.outdoor && d.rects.some((r) => inside(r, px, pz))) return d.zone
    return null
  }
  return {
    group,
    highlights,
    setSky,
    lamps: [...areas.values()].map((a) => ({ zone: a.zone, part: a.lamps })),
    materials,
    stats: { meshes, triangles: Math.round(triangles) },
    zoneAt,
    lifts: coreB.lifts,
  }
}
