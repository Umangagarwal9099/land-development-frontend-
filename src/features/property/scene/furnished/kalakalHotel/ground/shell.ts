import type { Material } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { rect, slab } from '../../kalakalMall/solids'
import { rectPts } from '../lobby/parts'
import { door, doublePair, lightSwitch, lamp, type Area } from './interact'
import {
  ADMIN, BRIDAL, CANTEEN, MAIN_STAIR, CORE_B, CORRIDOR_CEIL, CROSS, RESTAURANT, SERVICES_DOORS, STAFF_G, STAFF_L, WINE, FL, GALLERY, GENTS, GM, HALL, KDOORS, KITCHEN, LADIES, NORTH, PASSAGE, SERVICE, SOFFIT, SOUTH, STORE, WC_CEIL, WT,
} from './plan'

/*
 * The ground floor's architecture: every floor, partition, ceiling and door of the six areas and
 * of the corridors that join them to the lobby. The areas' own files (./offices.ts and the rest)
 * dress the rooms; this one stands them up.
 *
 * Partitions run full height, from the slab to the slab over it, 150 mm thick on the plan's lines;
 * the false ceilings hang under them. A doorway is a gap with a lintel over it and an architrave
 * round it on both faces; its leaf is a `door_*` the viewer swings.
 */

const TOP = SOFFIT - FL
type Op = [from: number, to: number, head: number]

/** A wall running along z at x, from z0 to z1, with doorways cut in it. */
export function wallZ(a: Area, mat: Material, x: number, z0: number, z1: number, ops: Op[] = [], t = WT, y1 = TOP) {
  const { h, g } = a
  let at = z0
  for (const [o0, o1, head] of [...ops].sort((p, q) => p[0] - q[0])) {
    if (o0 > at) h.span(g, mat, x - t / 2, x + t / 2, a.fl - 0.06, a.fl + y1, at, o0)
    h.span(g, mat, x - t / 2, x + t / 2, a.fl + head, a.fl + y1, o0, o1)
    at = o1
  }
  if (z1 > at) h.span(g, mat, x - t / 2, x + t / 2, a.fl - 0.06, a.fl + y1, at, z1)
}

/** A wall running along x at z, from x0 to x1, with doorways cut in it. */
export function wallX(a: Area, mat: Material, z: number, x0: number, x1: number, ops: Op[] = [], t = WT, y1 = TOP) {
  const { h, g } = a
  let at = x0
  for (const [o0, o1, head] of [...ops].sort((p, q) => p[0] - q[0])) {
    if (o0 > at) h.span(g, mat, at, o0, a.fl - 0.06, a.fl + y1, z - t / 2, z + t / 2)
    h.span(g, mat, o0, o1, a.fl + head, a.fl + y1, z - t / 2, z + t / 2)
    at = o1
  }
  if (x1 > at) h.span(g, mat, at, x1, a.fl - 0.06, a.fl + y1, z - t / 2, z + t / 2)
}

/** An architrave round a doorway, on both faces of its wall. */
export function architrave(a: Area, mat: Material, axis: 'x' | 'z', at: number, from: number, to: number, head: number, t: number = WT) {
  const { h, g } = a
  const w = 0.07
  const d = t / 2 + 0.018
  if (axis === 'z') {
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? at - d : at + d - 0.018
      h.span(g, mat, x0, x0 + 0.018, a.fl, a.fl + head + w, from - w, from)
      h.span(g, mat, x0, x0 + 0.018, a.fl, a.fl + head + w, to, to + w)
      h.span(g, mat, x0, x0 + 0.018, a.fl + head, a.fl + head + w, from, to)
    }
    h.span(g, mat, at - t / 2, at + t / 2, a.fl + head - 0.02, a.fl + head, from, to)
  } else {
    for (const s of [-1, 1]) {
      const z0 = s < 0 ? at - d : at + d - 0.018
      h.span(g, mat, from - w, from, a.fl, a.fl + head + w, z0, z0 + 0.018)
      h.span(g, mat, to, to + w, a.fl, a.fl + head + w, z0, z0 + 0.018)
      h.span(g, mat, from, to, a.fl + head, a.fl + head + w, z0, z0 + 0.018)
    }
    h.span(g, mat, from, to, a.fl + head - 0.02, a.fl + head, at - t / 2, at + t / 2)
  }
}

/** A floor: 60 mm of finish over the slab, over a plan rectangle (or several). */
export function floor(a: Area, mat: Material, ...rects: { x0: number; x1: number; z0: number; z1: number }[]) {
  for (const r of rects) slab(a.g, rect(r.x0, r.x1, r.z0, r.z1) as Point2[], a.fl - 0.06, a.fl, [mat, a.f.travertine], [], false)
}

/** A recessed downlight in a ceiling. */
export function downlight(a: Area, x: number, z: number, y: number) {
  a.h.cyl(a.g, 0.05, 0.05, 0.012, a.lit.downlight, x, y - 0.018, z, 14)
  a.h.cyl(a.g, 0.062, 0.06, 0.02, a.f.bronze, x, y - 0.008, z, 14)
}

/** A flat ceiling over a rectangle at `height` over the floor, a grid of downlights in it. */
export function ceiling(a: Area, r: { x0: number; x1: number; z0: number; z1: number }, height: number, mat: Material, spacing = 1.8) {
  const y = a.fl + height
  a.h.plate(a.g, rectPts(r.x0, r.x1, r.z0, r.z1), [], y, mat)
  const nx = Math.max(1, Math.round((r.x1 - r.x0) / spacing))
  const nz = Math.max(1, Math.round((r.z1 - r.z0) / spacing))
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) downlight(a, r.x0 + ((i + 0.5) * (r.x1 - r.x0)) / nx, r.z0 + ((j + 0.5) * (r.z1 - r.z0)) / nz, y)
}

/* ---------- the guest route: passage, corridors, gallery ---------- */

/**
 * The corridors guests walk from the lobby to the offices, the washrooms and the hall: marble
 * underfoot like the lobby's, warm plaster walls on a dark stone skirting, a plaster ceiling at
 * 2.95 m with downlights, and bronze-framed doorways.
 */
export function buildCorridors(a: Area) {
  const { f, x } = a
  const P = PASSAGE
  floor(a, f.floor, P.leg, P.link, SOUTH, NORTH, CROSS, GALLERY)
  floor(a, x.quarry, SERVICE)
  // The passage through core A: its walls, and the lounge door at its head.
  // Its west wall has the main stair's door (stair.ts).
  wallZ(a, f.plaster, P.leg.x0, P.link.z1, P.leg.z1, [[MAIN_STAIR.door.z0, MAIN_STAIR.door.z1, 2.29]])
  wallZ(a, f.plaster, P.leg.x1, P.link.z1, P.leg.z1)
  wallZ(a, f.plaster, P.link.x0, P.link.z0, P.link.z1)
  wallX(a, f.plaster, P.link.z1, P.leg.x1, P.link.x1)
  wallZ(a, f.plaster, P.link.x1, P.link.z0, P.link.z1)
  // The south corridor's end, where the link comes in: wall over its east part only.
  wallX(a, f.plaster, SOUTH.z1, P.link.x1, SOUTH.x1)
  // Its east wall: the risers' access doors and the staff WC's (G-19, services.ts).
  wallZ(a, f.plaster, SOUTH.x1, SOUTH.z0, SOUTH.z1, SERVICES_DOORS.south)
  // The north corridor: its west wall and its end; its east wall is the washrooms'.
  // Its west wall has the floor pantry's door; its end opens into the restaurant.
  wallZ(a, f.plaster, NORTH.x0, NORTH.z0, NORTH.z1, SERVICES_DOORS.north)
  wallX(a, f.plaster, NORTH.z1, NORTH.x0, NORTH.x1, [[RESTAURANT.main.x0 + 0.1, NORTH.x1 - 0.1, 2.6]])
  // The cross corridor: its walls between the corridors and rooms that open off it.
  wallX(a, f.plaster, CROSS.z1, SOUTH.x1, NORTH.x0)
  // Beyond the washrooms, core B: its lift doors (coreb.ts builds its portal and the cars).
  wallX(a, f.plaster, CROSS.z1, NORTH.x1, CROSS.x1, CORE_B.lifts.map((lx) => [lx - 0.6, lx + 0.6, 2.29] as Op))
  wallZ(a, f.plaster, CROSS.x0 + 0.08, CROSS.z0, CROSS.z1)
  wallZ(a, f.plaster, CROSS.x1 - 0.08, CROSS.z0, CROSS.z1)
  wallX(a, f.plaster, CROSS.z0, CROSS.x0, SERVICE.x0)
  // The gallery and the service corridor share a wall; the service corridor's outer wall has the
  // store's doors and the back-of-house rooms' (which are not fitted, and stay shut).
  wallZ(a, f.plaster, GALLERY.x0, GALLERY.z0, GALLERY.z1)
  wallZ(a, f.plaster, SERVICE.x0, SERVICE.z0, SERVICE.z1, [
    [STORE.door.z0, STORE.door.z1, 2.4], [BRIDAL.door.z0, BRIDAL.door.z1, 2.5], [WINE.door.z0, WINE.door.z1, 2.4],
    [STAFF_L.door.z0, STAFF_L.door.z1, 2.3], [STAFF_G.door.z0, STAFF_G.door.z1, 2.3], [CANTEEN.door.z0, CANTEEN.door.z1, 2.3],
  ])
  wallX(a, f.plaster, SERVICE.z0 + 0.08, SERVICE.x0, SERVICE.x1)
  // Their ceilings, lit along their length.
  for (const r of [P.leg, P.link, SOUTH, NORTH, CROSS, GALLERY]) ceiling(a, r, CORRIDOR_CEIL, f.soffit, 2.2)
  ceiling(a, SERVICE, CORRIDOR_CEIL, f.ceiling, 3.0)
  // The guests' walls, finished as the lobby's are: silk panels in bronze reveals over dark stone,
  // sconces between them, so the route reads as one with the rooms it joins.
  panelWall(a, 'z', P.leg.x0 + WT / 2, P.link.z1, P.leg.z1, 1, [[MAIN_STAIR.door.z0 - 0.4, P.leg.z1]])
  panelWall(a, 'z', P.leg.x1 - WT / 2, P.link.z1, P.leg.z1, -1)
  panelWall(a, 'x', P.link.z1 - WT / 2, P.leg.x1, P.link.x1, -1)
  panelWall(a, 'x', P.link.z0 + WT / 2, P.link.x0, ADMIN.x1, 1)
  panelWall(a, 'z', P.link.x0 + WT / 2, P.link.z0, P.link.z1, 1)
  panelWall(a, 'z', SOUTH.x1 - WT / 2, SOUTH.z0, SOUTH.z1, -1, [[SOUTH.z0, 12.4], [17.1, SOUTH.z1]])
  panelWall(a, 'z', NORTH.x0 + WT / 2, NORTH.z0, NORTH.z1, 1, [[12.6, 14.9]])
  panelWall(a, 'z', NORTH.x1 - WT / 2, NORTH.z0, NORTH.z1, -1, [[10.4, 11.7], [18.1, 19.4]])
  panelWall(a, 'x', CROSS.z1 - WT / 2, SOUTH.x1, NORTH.x0, -1)
  panelWall(a, 'x', CROSS.z1 - WT / 2, NORTH.x1, CROSS.x1 - 0.2, -1, [[CORE_B.lobby.x0, CROSS.x1]])
  panelWall(a, 'x', CROSS.z1 - WT / 2, CROSS.x0 + 0.2, ADMIN.x1, -1)
  panelWall(a, 'x', CROSS.z0 + WT / 2 + 0.012, KITCHEN.main.x0, CROSS.x1 - 0.2, 1, [[KDOORS.staff.x0 - 0.1, KDOORS.staff.x1 + 0.1]])
  // A warm cove along both sides of every guest corridor's ceiling, the length of it.
  for (const r of [P.leg, P.link, SOUTH, NORTH, CROSS, GALLERY]) {
    const y = FL + CORRIDOR_CEIL
    const alongZ = r.z1 - r.z0 > r.x1 - r.x0
    for (const s of [0, 1]) {
      if (alongZ) {
        const xx = s ? r.x1 - WT / 2 - 0.08 : r.x0 + WT / 2 + 0.03
        a.h.span(a.g, a.lit.led, xx, xx + 0.05, y - 0.012, y - 0.004, r.z0 + 0.1, r.z1 - 0.1)
      } else {
        const zz = s ? r.z1 - WT / 2 - 0.08 : r.z0 + WT / 2 + 0.03
        a.h.span(a.g, a.lit.led, r.x0 + 0.1, r.x1 - 0.1, y - 0.012, y - 0.004, zz, zz + 0.05)
      }
    }
  }
  lightSwitch(a, SOUTH.x1 - WT / 2 - 0.01, SOUTH.z1 - 0.6, FL + 1.2, -1, 0, 'Corridor lights')
  for (const [lx, lz] of [[-5.35, 23.4], [-3.4, 20.5], [-1.8, 15.0], [-1.8, 11.2], [0, 9.1], [4.1, 14.8], [-4.8, 3.0], [-7.4, -12.0]]) lamp(a, lx, FL + 2.5, lz, 4.2, 7.5, '#ffe3c0')
}

/* ---------- the rooms' shells ---------- */

/** The cabins: carpeted, plastered, glazed to the south, each with its door off the south corridor. */
export function buildCabinShells(admin: Area, gm: Area) {
  for (const [a, r, dz] of [[admin, ADMIN, [13.75, 14.75]], [gm, GM, [18.2, 19.2]]] as const) {
    floor(a, a.x.carpet, r)
    // The corridor front: glass to 2.6 m in walnut frames, a frosted band at eye level for the
    // desks' privacy, so the corridor is open to the offices and the offices to it.
    glazedFront(a, r.x1, r.z0, r.z1, dz)
    architrave(a, a.f.walnut, 'z', r.x1, dz[0], dz[1], 2.35, 0.1)
    door(a, a.g, { name: `${a.zone}_door`, label: r === ADMIN ? 'Administration & Accounts' : "General Manager's Office", hinge: [r.x1, dz[0]], dir: [0, 1], swing: [-1, 0], width: dz[1] - dz[0], height: 2.34, y: FL, leaf: a.f.walnut, plate: a.x.plate(r === ADMIN ? 'ADMINISTRATION' : 'GENERAL MANAGER', r === ADMIN ? 'Accounts' : '') })
    lightSwitch(a, r.x1 - 0.06, dz[0] - 0.12, FL + 1.2, -1, 0)
  }
  wallX(admin, admin.f.plaster, ADMIN.z1, ADMIN.x0 + 0.06, ADMIN.x1)
  // Their back walls: the cross corridor's (admin) and the passage's link (the GM).
  wallX(admin, admin.f.plaster, ADMIN.z0, ADMIN.x0 + 0.06, ADMIN.x1)
  wallX(gm, gm.f.plaster, GM.z1, GM.x0 + 0.06, GM.x1)
}

/**
 * A glazed office front along z at x: a walnut sill, panes between walnut mullions every 1.2 m or
 * so, a frosted band at eye level, a solid head over 2.6 m to the slab; the door's opening left.
 */
function glazedFront(a: Area, x: number, z0: number, z1: number, door: readonly [number, number]) {
  const { h, g, f } = a
  const t = 0.1
  h.span(g, f.plaster, x - t / 2, x + t / 2, FL + 2.6, FL + TOP, z0, z1)
  for (const [a0, a1] of [[z0 + 0.075, door[0]], [door[1], z1 - 0.075]]) {
    if (a1 - a0 < 0.1) continue
    h.span(g, f.walnut, x - t / 2, x + t / 2, FL - 0.06, FL + 0.12, a0, a1)
    h.span(g, f.walnut, x - t / 2, x + t / 2, FL + 2.52, FL + 2.6, a0, a1)
    h.panel(g, a.x.glassPartition, x - 0.006, x + 0.006, FL + 0.12, FL + 2.52, a0, a1)
    h.span(g, a.x.frosted, x - 0.008, x + 0.008, FL + 1.0, FL + 1.65, a0, a1)
    const n = Math.max(1, Math.round((a1 - a0) / 1.2))
    for (let i = 0; i <= n; i++) {
      const zz = a0 + (i * (a1 - a0)) / n
      h.span(g, f.walnut, x - t / 2, x + t / 2, FL, FL + 2.6, Math.max(a0, zz - 0.03), Math.min(a1, zz + 0.03))
    }
  }
}

/**
 * Panels down a wall: silk in bronze reveals over a dark stone skirting, a crystal-less sconce on
 * every other reveal, from `from` to `to` along the wall at `at`, facing along +/− the other axis.
 * `skip` leaves stretches bare (where doors open).
 */
export function panelWall(a: Area, axis: 'x' | 'z', at: number, from: number, to: number, facing: 1 | -1, skip: [number, number][] = [], height = CORRIDOR_CEIL - 0.05) {
  const { h, f, x, g } = a
  const n = Math.max(1, Math.round((to - from) / 1.2))
  const w = (to - from) / n
  const p = (o: number) => at + facing * o
  const sp = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Parameters<typeof h.span>[1]) => {
    const [a0, a1] = [Math.min(p(o0), p(o1)), Math.max(p(o0), p(o1))]
    if (axis === 'z') h.span(g, m, a0, a1, y0, y1, u0, u1)
    else h.span(g, m, u0, u1, y0, y1, a0, a1)
  }
  for (let i = 0; i < n; i++) {
    const u0 = from + i * w
    const u1 = u0 + w
    const mid = (u0 + u1) / 2
    if (skip.some(([s0, s1]) => mid > s0 && mid < s1)) continue
    sp(u0, u1, a.fl, a.fl + 0.15, 0, 0.05, f.stoneDark)
    sp(u0 + 0.03, u1 - 0.03, a.fl + 0.2, a.fl + height - 0.1, 0, 0.035, x.silk)
    for (const [ua, ub] of [[u0, u0 + 0.03], [u1 - 0.03, u1]]) sp(ua, ub, a.fl + 0.15, a.fl + height - 0.05, 0, 0.045, f.bronze)
    sp(u0, u1, a.fl + 0.15, a.fl + 0.2, 0, 0.045, f.bronze)
    sp(u0, u1, a.fl + height - 0.1, a.fl + height - 0.05, 0, 0.045, f.bronze)
    if (i % 2 === 1) {
      sp(u0 - 0.05, u0 + 0.05, a.fl + 1.85, a.fl + 2.15, 0.04, 0.07, x.gilt)
      const c = axis === 'z' ? [p(0.12), u0] : [u0, p(0.12)]
      h.sphere(g, 0.035, a.lit.lamp, c[0], a.fl + 2.02, c[1])
    }
  }
}

/** The washrooms: two rooms off the north corridor, a wall between them. */
export function buildWashroomShells(w: Area) {
  const { f } = w
  floor(w, f.stone, LADIES, GENTS)
  wallZ(w, f.plaster, LADIES.x0, LADIES.z0, GENTS.z1, [[10.6, 11.5, 2.3], [18.3, 19.2, 2.3]])
  wallZ(w, f.plaster, LADIES.x1, LADIES.z0, GENTS.z1)
  wallX(w, f.plaster, LADIES.z1, LADIES.x0, LADIES.x1)
  wallX(w, f.plaster, GENTS.z1, GENTS.x0, GENTS.x1)
  for (const [z0, z1] of [[10.6, 11.5], [18.3, 19.2]]) architrave(w, f.bronze, 'z', LADIES.x0, z0, z1, 2.3)
  door(w, w.g, { name: 'ladies', label: 'Ladies', hinge: [LADIES.x0, 10.6], dir: [0, 1], swing: [1, 0], width: 0.9, height: 2.29, y: FL, leaf: f.walnut })
  door(w, w.g, { name: 'gents', label: 'Gents', hinge: [GENTS.x0, 19.2], dir: [0, -1], swing: [1, 0], width: 0.9, height: 2.29, y: FL, leaf: f.walnut })
  ceiling(w, LADIES, WC_CEIL, f.soffit, 1.5)
  ceiling(w, GENTS, WC_CEIL, f.soffit, 1.5)
}

/** The kitchen block: its rooms and their doors, tiled and ceilinged for a commercial kitchen. */
export function buildKitchenShell(k: Area) {
  const { x } = k
  const K = KITCHEN
  floor(k, x.quarry, K.main, K.dry, K.passage, K.receiving, K.waste)
  floor(k, x.coldPanel, K.freezer, K.chiller)
  // The kitchen's walls: to the gallery, to the cross corridor (the staff door), to the hall.
  wallZ(k, x.wallTile, K.main.x0, K.main.z0, K.main.z1)
  wallX(k, x.wallTile, K.main.z1, K.main.x0, K.main.x1, [[KDOORS.staff.x0, KDOORS.staff.x1, 2.2]])
  wallX(k, x.wallTile, K.main.z0, K.main.x0, K.freezer.x1, [[HALL.kitchenDoor.x0, HALL.kitchenDoor.x1, 2.25]])
  // Its north wall: the cold rooms' doors and the goods passage's.
  wallZ(k, x.coldPanel, K.main.x1, K.main.z0, K.passage.z1, [[KDOORS.freezer.z0, KDOORS.freezer.z1, 2.05], [KDOORS.chiller.z0, KDOORS.chiller.z1, 2.05], [KDOORS.goods.z0, KDOORS.goods.z1, 2.2]], 0.15)
  wallX(k, x.coldPanel, K.freezer.z1, K.freezer.x0, K.freezer.x1, [], 0.12)
  wallX(k, x.coldPanel, K.chiller.z1, K.chiller.x0, K.chiller.x1, [], 0.12)
  wallX(k, x.wallTile, K.dry.z1, K.dry.x0, K.dry.x1, [[6.0, 6.9, 2.2]])
  wallX(k, x.wallTile, K.passage.z1, K.passage.x0, K.receiving.x1)
  wallZ(k, x.wallTile, K.dry.x1, K.freezer.z0, K.dry.z1)
  wallZ(k, x.wallTile, K.passage.x1, K.passage.z0, K.passage.z1, [[6.4, 7.6, 2.4]])
  wallX(k, x.wallTile, K.waste.z1, K.waste.x0, K.waste.x1, [[10.0, 10.9, 2.2]])
  wallX(k, x.wallTile, K.waste.z0, K.waste.x0, K.waste.x1)
  // The lane wall: the roller shutter and the waste room's door.
  wallZ(k, x.wallTile, K.receiving.x1 - 0.1, K.waste.z0, K.receiving.z1, [[3.0, 4.0, 2.2], [4.95, 7.45, 2.6]])
  for (const r of [K.main, K.dry, K.passage, K.receiving, K.waste]) ceiling(k, r, K.ceiling, x.whiteSheet, 2.4)
  for (const r of [K.freezer, K.chiller]) ceiling(k, r, 2.6, x.coldPanel, 2.0)
  // The doors.
  door(k, k.g, { name: 'kitchen_staff', label: 'Kitchen (staff)', hinge: [KDOORS.staff.x0, K.main.z1], dir: [1, 0], swing: [0, -1], width: KDOORS.staff.x1 - KDOORS.staff.x0, height: 2.19, y: FL, leaf: x.steel, vision: k.f.clearGlass, kick: x.steelDark })
  doublePair(k, k.g, { name: 'kitchen_hall', label: 'Servery doors to the hall', hinge: [HALL.kitchenDoor.x0, K.main.z0], dir: [1, 0], swing: [0, -1], width: HALL.kitchenDoor.x1 - HALL.kitchenDoor.x0, height: 2.24, y: FL, leaf: x.steel, vision: k.f.clearGlass, kick: x.steelDark })
  door(k, k.g, { name: 'freezer', label: 'Walk-in freezer (−20 °C)', hinge: [K.main.x1, KDOORS.freezer.z0], dir: [0, 1], swing: [-1, 0], width: 0.9, height: 2.04, y: FL, leaf: x.coldPanel, t: 0.1, handle: x.steelDark })
  door(k, k.g, { name: 'chiller', label: 'Walk-in chiller (+3 °C)', hinge: [K.main.x1, KDOORS.chiller.z0], dir: [0, 1], swing: [-1, 0], width: 0.9, height: 2.04, y: FL, leaf: x.coldPanel, t: 0.1, handle: x.steelDark })
  door(k, k.g, { name: 'goods', label: 'Goods passage', hinge: [K.main.x1, KDOORS.goods.z0], dir: [0, 1], swing: [1, 0], width: 1.0, height: 2.19, y: FL, leaf: x.steel, vision: k.f.clearGlass, kick: x.steelDark })
  door(k, k.g, { name: 'dry', label: 'Dry store', hinge: [6.0, K.dry.z1], dir: [1, 0], swing: [0, -1], width: 0.9, height: 2.19, y: FL, leaf: x.steel })
  door(k, k.g, { name: 'receiving', label: 'Receiving bay', hinge: [K.passage.x1, 6.4], dir: [0, 1], swing: [1, 0], width: 1.2, height: 2.39, y: FL, leaf: x.steel, vision: k.f.clearGlass, kick: x.steelDark })
  door(k, k.g, { name: 'waste', label: 'Waste & recycling room', hinge: [10.0, K.waste.z1], dir: [1, 0], swing: [0, -1], width: 0.9, height: 2.19, y: FL, leaf: x.steelDark })
  door(k, k.g, { name: 'waste_lane', label: 'Waste room door to the service lane', hinge: [K.waste.x1 - 0.1, 3.0], dir: [0, 1], swing: [-1, 0], width: 1.0, height: 2.19, y: FL, leaf: x.steelDark })
  lightSwitch(k, KDOORS.staff.x1 + 0.3, K.main.z1 - WT / 2 - 0.012, FL + 1.2, 0, -1, 'Kitchen lights')
}

/** The banquet store: an L of epoxy floor and plain walls, its double doors off the service corridor. */
export function buildStoreShell(s: Area) {
  const { x, f } = s
  const S = STORE
  floor(s, x.polyGrey, S.a, S.b)
  wallZ(s, f.plaster, S.a.x0, S.a.z0, S.a.z1)
  wallX(s, f.plaster, S.a.z0 + 0.08, S.a.x0, S.a.x1)
  wallZ(s, f.plaster, S.b.x0 + 0.08, S.b.z0, S.b.z1)
  wallX(s, f.plaster, S.b.z0, S.b.x0, S.a.x0)
  wallX(s, f.plaster, S.b.z1, S.b.x0, S.b.x1)
  architrave(s, x.steelDark, 'z', SERVICE.x0, S.door.z0, S.door.z1, 2.4)
  doublePair(s, s.g, { name: 'store', label: 'Banquet store', hinge: [SERVICE.x0, S.door.z0], dir: [0, 1], swing: [-1, 0], width: S.door.z1 - S.door.z0, height: 2.39, y: FL, leaf: x.steelDark, kick: x.steel, plate: x.plate('BANQUET STORE') })
  ceiling(s, S.a, S.ceiling, f.ceiling, 2.4)
  ceiling(s, S.b, S.ceiling, f.ceiling, 2.4)
  lightSwitch(s, SERVICE.x0 - WT / 2 - 0.012, S.door.z1 + 0.25, FL + 1.2, -1, 0, 'Store lights')
}
