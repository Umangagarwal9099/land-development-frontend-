import { Group, Vector3, type Material } from 'three'
import { cabinetDoor, drawer, info, lightSwitch, toggle } from '../ground/interact'
import { button, mover } from '../first/parts'
import { ceiling, panelWall } from '../ground/shell'
import {
  ahu, bag, battens, cableTray, doorway, duct, exitSign, hazardFrame, hkTrolley, itRack, lay, ledPanels, lid, light, line, linen, lockers, luggageCart, pantryRun, pipe, place,
  shelving, sign, staffWC, switchboard, totes, valve, wx, wz, type SA,
} from './kit'
import { L2R, XB, XE } from './plan'

/*
 * The second floor's service core (the interior spine between the standard rooms and the deluxe
 * rooms) and its guest corridors, the riser and pantry block, the housekeeping and stair lobby,
 * and the floor lounge at core A. Service rooms are fitted as a hotel's operations team would have
 * them; the corridors carry the guest finish of the floors below, in carpet.
 *
 * The guest rooms off the corridors build their own corridor walls and doors, but they are drawn
 * only when their floor is chosen; on a walk they are not there. So each corridor also has a
 * `w` side (shown only on a walk): its wall faces and the rooms' doors, shut, numbered.
 */

const PI = Math.PI
const Y = (a: SA, y: number) => a.fl + y
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const CEIL = 2.95

/** The service rooms' doors in the north corridor's west wall (x = XE). */
const SVC_DOORS = { hk: [-12.2, -11.2], luggage: [-7.6, -6.4], elec: [-3.8, -2.8], lobby: [0.8, 2.0], plant: [4.6, 5.6] } as const

/* ---------- the guest corridor kit ---------- */

/** A guest room's door seen from the corridor: walnut leaf, bronze frame, number, lock, bell. */
export function roomDoor(w: SA, axis: 'x' | 'z', at: number, from: number, face: 1 | -1, no: string, wide = 1.0) {
  const { h, f, g } = w
  const to = from + wide
  const o = at + face * 0.088
  const sp = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, m: Material) => {
    const [p0, p1] = [Math.min(at + face * d0, at + face * d1), Math.max(at + face * d0, at + face * d1)]
    if (axis === 'z') h.span(g, m, p0, p1, Y(w, y0), Y(w, y1), u0, u1)
    else h.span(g, m, u0, u1, Y(w, y0), Y(w, y1), p0, p1)
  }
  sp(from - 0.08, to + 0.08, 0, 2.48, 0.075, 0.095, f.bronze)
  sp(from, to, 0, 2.4, 0.08, 0.1, f.walnut)
  sp(from + 0.12, to - 0.12, 0.25, 2.15, 0.1, 0.104, f.walnut)
  const ux = to - 0.12
  sp(ux - 0.07, ux + 0.07, 1.02, 1.05, 0.1, 0.14, f.bronze)
  sp(ux - 0.035, ux + 0.035, 1.12, 1.28, 0.1, 0.115, w.x.blackGlass)
  sp(ux - 0.01, ux + 0.01, 1.25, 1.26, 0.115, 0.118, w.x.indicatorRed as Material)
  const plate = w.x.plate(no, 'Do not disturb · Make up room')
  if (axis === 'z') h.box(g, 0.006, 0.14, 0.26, plate, o + face * 0.01, Y(w, 1.62), to + 0.3)
  else h.box(g, 0.26, 0.14, 0.006, plate, to + 0.3, Y(w, 1.62), o + face * 0.01)
}

/** A walk-only wall face: full height, its corridor side panelled (`face` points into the corridor). */
export function walkWall(w: SA, axis: 'x' | 'z', at: number, from: number, to: number, face: 1 | -1, doors: [number, string, number?][] = [], ceil = CEIL) {
  if (axis === 'z') w.h.span(w.g, w.f.plaster, at - 0.075, at + 0.075, Y(w, -0.02), Y(w, 3.5), from, to)
  else w.h.span(w.g, w.f.plaster, from, to, Y(w, -0.02), Y(w, 3.5), at - 0.075, at + 0.075)
  panelWall(w, axis, at + face * 0.075, from + 0.05, to - 0.05, face, doors.map(([d0, , wd]) => [d0 - 0.25, d0 + (wd ?? 1) + 0.25] as [number, number]), ceil - 0.05)
  for (const [d0, no, wd] of doors) roomDoor(w, axis, at, d0, face, no, wd)
}

/** A guest corridor's floor, ceiling, coves and lights. */
export function corridorShell(a: SA, R: { x0: number; x1: number; z0: number; z1: number }, lamps: [number, number][], CEIL = 2.95) {
  const { h, g, f, p } = a
  const alongZ = R.z1 - R.z0 > R.x1 - R.x0
  lay(a, p.carpetWarm, alongZ ? { ...R, x0: R.x0 + 0.3, x1: R.x1 - 0.3 } : { ...R, z0: R.z0 + 0.3, z1: R.z1 - 0.3 })
  if (alongZ) for (const [x0, x1] of [[R.x0, R.x0 + 0.3], [R.x1 - 0.3, R.x1]]) h.span(g, f.stoneDark, x0, x1, Y(a, -0.02), Y(a, 0.002), R.z0, R.z1)
  else for (const [z0, z1] of [[R.z0, R.z0 + 0.3], [R.z1 - 0.3, R.z1]]) h.span(g, f.stoneDark, R.x0, R.x1, Y(a, -0.02), Y(a, 0.002), z0, z1)
  ceiling(a, R, CEIL, f.soffit, 2.2)
  for (const s of [0, 1]) {
    if (alongZ) {
      const xx = s ? R.x1 - 0.16 : R.x0 + 0.11
      h.span(g, a.lit.led, xx, xx + 0.05, Y(a, CEIL - 0.012), Y(a, CEIL - 0.004), R.z0 + 0.1, R.z1 - 0.1)
    } else {
      const zz = s ? R.z1 - 0.16 : R.z0 + 0.11
      h.span(g, a.lit.led, R.x0 + 0.1, R.x1 - 0.1, Y(a, CEIL - 0.012), Y(a, CEIL - 0.004), zz, zz + 0.05)
    }
  }
  for (const [x, z] of lamps) light(a, x, CEIL - 0.4, z, 3.2, 7.5, '#ffe3c0')
}

/** A slim console with a lamp and an arrangement, against a corridor wall. */
function console_(a: SA, x: number, z: number, ry: number) {
  const { h, f } = a
  const c = place(a, x, z, ry)
  h.box(c, 1.2, 0.04, 0.34, f.stoneTop, 0, 0.8, 0)
  h.box(c, 1.1, 0.78, 0.03, f.bronze, 0, 0.39, -0.14)
  for (const sx of [-0.55, 0.55]) h.box(c, 0.03, 0.78, 0.3, f.bronze, sx, 0.39, 0)
  h.orchid(c, -0.3, 0, 0.82, 0.8)
  h.cyl(c, 0.07, 0.1, 0.32, f.ceramicDark, 0.35, 0.98, 0, 18)
  h.cyl(c, 0.15, 0.2, 0.2, f.linen, 0.35, 1.26, 0, 20)
  h.box(c, 0.9, 0.6, 0.03, f.bronze, 0, 1.65, -0.16)
  h.box(c, 0.84, 0.54, 0.01, f.mirror, 0, 1.65, -0.14)
}

/* ======================================================================================
 * The service spine: 2-13 … 2-17
 * ==================================================================================== */

export function buildSpineWalls(a: SA) {
  const { f } = a
  const D = SVC_DOORS
  // The spine's two long walls: the guest corridor's side with the five staff doors, the service
  // corridor's side with the lobby's door; the cross walls between the rooms.
  wz(a, a.s.block, XE, L2R.hkPantry.z0, L2R.plant.z1, Object.values(D).map(([z0, z1]) => [z0, z1, 2.2] as [number, number, number]))
  wz(a, a.s.block, XB, L2R.hkPantry.z0, L2R.plant.z1, [[0.8, 2.0, 2.2]])
  wx(a, a.s.block, L2R.hkPantry.z0, XB, XE)
  wx(a, a.s.block, L2R.plant.z1, XB, XE)
  for (const z of [-9.0, -5.0, -1.5, 2.4]) wx(a, a.s.block, z, XB, XE)
  void f
}

export function buildHKPantry(a: SA) {
  const { h, s, g } = a
  const R = L2R.hkPantry
  lay(a, s.vinyl, R)
  lid(a, s.paintWall, R, CEIL)
  ledPanels(a, R, CEIL, 2.4, true)
  for (const [ax, at, f0, f1, fc] of [['x', R.z0, R.x0, R.x1, 1], ['x', R.z1, R.x0, R.x1, -1], ['z', R.x0, R.z0, R.z1, 1], ['z', R.x1, R.z0, R.z1, -1]] as const) line(a, s.paintWall, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, CEIL)
  doorway(a, 'z', XE, SVC_DOORS.hk[0], SVC_DOORS.hk[1], -1, { name: 'hk_pantry_2', label: 'Housekeeping pantry door', leaf: a.f.walnut, head: 2.2, kick: true, word: 'HOUSEKEEPING', sub: 'Staff only' })
  // Linen on both long walls: sheets and duvet covers, pillowcases, bath linen, bathrobes.
  const bed = [s.white, s.white, s.cream]
  shelving(a, 'x', R.z0, R.x0 + 0.2, R.x1 - 1.5, 1, { depth: 0.6, h: 2.2, levels: 6, fill: (b, w, d, y, bay, lv) => lv > 0 && linen(a, b, w, d, y, lv > 4 ? [s.taupe, s.white] : bed, 3, 0.26, bay * 11 + lv) })
  shelving(a, 'x', R.z1, R.x0 + 0.2, -2.0, -1, { depth: 0.45, h: 2.0, levels: 5, fill: (b, w, d, y, bay, lv) => lv > 0 && (lv < 3 ? totes(a, b, w, d, y, lv === 1 ? s.hdpe : a.p.plasticGrey, 3) : linen(a, b, w, d, y, [s.white], 4, 0.18, bay + lv)) })
  // The pantry run on the service-corridor wall: sink, ice, fridge for minibar restock, boiler.
  pantryRun(a, 'z', XB, R.z0 + 0.3, -9.4, 1, 1, { fridge: true })
  // The supervisor's desk by the door: key-card encoder, PC, the room status board.
  const desk = place(a, R.x1 - 0.5, -9.9, -PI / 2)
  h.box(desk, 1.4, 0.04, 0.65, a.f.walnut, 0, 0.75, 0)
  for (const sx of [-0.66, 0.66]) h.box(desk, 0.04, 0.75, 0.6, a.x.steelDark, sx, 0.375, 0)
  h.box(desk, 0.52, 0.32, 0.02, a.x.blackGlass, -0.2, 1.05, -0.2)
  h.box(desk, 0.48, 0.28, 0.004, a.x.screenPms, -0.2, 1.05, -0.188)
  h.box(desk, 0.14, 0.05, 0.1, a.p.plastic, 0.4, 0.8, 0.0)
  h.box(desk, 0.4, 0.02, 0.14, a.p.plastic, -0.2, 0.77, 0.05)
  drawer(a, desk, 'hk_desk', 'Key-card drawer', [0.4, 0.65, 0.0], [0.45, 0.12, 0.55], a.f.walnut, [0, 1], 0.35)
  h.box(g, 0.012, 0.9, 1.6, a.x.screenSheet, R.x1 - 0.085, Y(a, 1.55), -11.7 + 1.7)
  info(a, desk, {
    title: 'Housekeeping Pantry & Linen Store', kind: 'Back of house · 2-13',
    body: 'The floor\'s housekeeping office and linen room: par stock of bed and bath linen for 21 keys on 600 mm stainless shelving, guest amenities and minibar restock in labelled totes, a pantry run with sink, fridge and boiler, three trolleys made up for the shift, and the supervisor\'s desk with the property system, key-card encoder and the room-status board.',
    specs: ['8.9 × 5.4 m', 'Par 3 sets a key', 'Room status board, key-card encoder'],
  }, 'hk_desk')
  hkTrolley(a, -2.2, -11.3, 0)
  hkTrolley(a, -0.5, -10.5, PI)
  hkTrolley(a, -2.2, -9.8, 0)
  const ch = place(a, 1.2, -9.9, PI / 2)
  h.cyl(ch, 0.26, 0.26, 0.05, a.p.plastic, 0, 0.05, 0, 5)
  h.cyl(ch, 0.025, 0.025, 0.4, a.x.chrome, 0, 0.26, 0, 10)
  h.soft(ch, 0.46, 0.08, 0.44, 0.04, a.p.plastic, 0, 0.48, 0)
  h.soft(ch, 0.44, 0.45, 0.06, 0.04, a.p.plastic, 0, 0.76, -0.2)
  lightSwitch(a, R.x1 - 0.085, SVC_DOORS.hk[0] - 0.25, Y(a, 1.2), -1, 0, 'Pantry lights')
  light(a, -2.0, 2.5, -11.7, 2.6, 7, '#f4f1ea')
}

export function buildLuggage(a: SA) {
  const { h, s } = a
  const R = L2R.luggage
  lay(a, s.vinyl, R)
  lid(a, s.paintWall, R, CEIL)
  ledPanels(a, R, CEIL, 2.4, true)
  for (const [ax, at, f0, f1, fc] of [['x', R.z0, R.x0, R.x1, 1], ['x', R.z1, R.x0, R.x1, -1], ['z', R.x0, R.z0, R.z1, 1]] as const) line(a, s.paintWall, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, CEIL)
  doorway(a, 'z', XE, SVC_DOORS.luggage[0], SVC_DOORS.luggage[1], -1, { name: 'luggage_2', label: 'Luggage store doors', leaf: a.f.walnut, head: 2.3, kick: true, double: true, word: 'LUGGAGE · FLOOR STORE', sub: 'Staff only' })
  // Luggage hold: two-tier heavy racks on the south wall, cases tagged by room; carts parked.
  const cases = [a.f.leather, s.rack, a.p.cognac, s.taupe, a.p.oxblood]
  shelving(a, 'x', R.z0, R.x0 + 0.2, -0.6, 1, {
    depth: 0.75, h: 1.7, levels: 3, mat: s.rack,
    fill: (b, w, _d, y, bay, lv) => {
      if (lv === 2 && bay % 2) return
      bag(a, b, -w / 4, y, 0, 0.42, lv ? 0.55 : 0.7, 0.26, cases[(bay + lv) % 5], 0)
      bag(a, b, w / 4, y, 0, 0.36, lv ? 0.48 : 0.62, 0.24, cases[(bay * 3 + lv + 1) % 5], 0.1)
      b.add(tagMesh(a, w / 4, y + 0.3, 0.13))
    },
  })
  hazardFrame(a, { x0: R.x0 + 0.1, x1: -0.4, z0: R.z0 + 0.1, z1: R.z0 + 1.05 })
  sign(a, 'x', R.z0, -3.0, 2.05, 1, 'LUGGAGE HOLD', 'Tag · log · store', 0.4)
  luggageCart(a, 0.9, -8.2, 0)
  luggageCart(a, 0.9, -6.9, 0)
  // Floor store on the north wall: spare pillows and duvets, a folded rollaway, cots, minibar stock.
  shelving(a, 'x', R.z1, R.x0 + 0.2, -2.0, -1, { depth: 0.55, h: 2.2, levels: 5, fill: (b, w, d, y, bay, lv) => lv > 0 && (lv < 3 ? totes(a, b, w, d, y, a.x.cardboard, 2) : linen(a, b, w, d, y, [s.white], 2, 0.3, bay + lv + 90)) })
  const rollaway = place(a, -1.4, R.z1 - 0.3, PI)
  h.box(rollaway, 0.95, 1.2, 0.35, s.white, 0, 0.7, 0)
  for (const sx of [-0.45, 0.45]) h.cyl(rollaway, 0.05, 0.05, 0.03, a.p.rubberBlack, sx, 0.05, 0, 12).rotation.x = PI / 2
  h.box(rollaway, 0.98, 0.04, 0.38, a.x.steelDark, 0, 0.12, 0)
  const cot = place(a, -0.2, R.z1 - 0.45, PI)
  for (let i = 0; i < 9; i++) h.box(cot, 0.02, 0.6, 0.02, a.p.oakLight, -0.4 + i * 0.1, 0.55, 0.3)
  h.box(cot, 0.86, 0.04, 0.6, a.p.oakLight, 0, 0.3, 0)
  h.box(cot, 0.86, 0.04, 0.04, a.p.oakLight, 0, 0.85, 0.3)
  sign(a, 'x', R.z1, -3.6, 2.3, -1, 'FLOOR STORE', 'Rollaways · cots · spares', 0.4)
  lightSwitch(a, R.x1 - 0.085, SVC_DOORS.luggage[0] - 0.25, Y(a, 1.2), -1, 0, 'Store lights')
  light(a, -2.0, 2.5, -7.0, 2.3, 7, '#f4f1ea')
  info(a, { min: v(R.x0, a.fl, R.z0), max: v(-0.6, a.fl + 1.8, R.z0 + 1.0) }, {
    title: 'Luggage & Floor Store', kind: 'Back of house · 2-14',
    body: 'Guests\' bags held on the floor for early arrivals and late departures, tagged and logged, on heavy two-tier racks in a marked hold; two brass bellman\'s carts parked by the doors. Opposite, the floor store: spare pillows and duvets, rollaway beds, baby cots and boxed minibar stock.',
    specs: ['8.9 × 4.0 m', 'Hold for ≈ 30 bags', '1.2 m double doors for carts'],
  }, 'luggage')
}

function tagMesh(a: SA, x: number, y: number, z: number) {
  const m = a.h.box(new Group(), 0.05, 0.08, 0.004, a.s.yellow, x, y, z)
  m.parent?.remove(m)
  return m
}

export function buildElecIT(a: SA) {
  const { h, s, g } = a
  const R = L2R.elec
  lay(a, s.epoxy, R)
  for (const [ax, at, f0, f1, fc] of [['x', R.z0, R.x0, R.x1, 1], ['x', R.z1, R.x0, R.x1, -1], ['z', R.x0, R.z0, R.z1, 1]] as const) line(a, s.block, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, 3.5)
  doorway(a, 'z', XE, SVC_DOORS.elec[0], SVC_DOORS.elec[1], -1, { name: 'elec_2', label: 'Electrical & IT room door', leaf: a.x.steelDark, head: 2.2, kick: true, frame: s.rack, word: 'ELECTRICAL · IT', sub: 'Danger · authorised only' })
  // The floor's LV switchboard on the south wall, a clear 1 m before it.
  switchboard(a, 'x', R.z0, -5.6, 1, 4, { label: 'L2 LV distribution board', word: 'DB-L2' })
  hazardFrame(a, { x0: -5.7, x1: -2.3, z0: R.z0 + 0.65, z1: R.z0 + 1.7 })
  h.span(g, s.rack, -5.7, -2.3, Y(a, 0), Y(a, 0.012), R.z0 + 0.7, R.z0 + 1.65)
  // Two network racks and a UPS on the north side, a hot aisle behind them.
  itRack(a, -1.2, -2.1, PI, 1)
  itRack(a, -0.5, -2.1, PI, 2)
  const ups = place(a, 0.4, -2.1, PI)
  h.box(ups, 0.6, 1.9, 0.9, s.panelGrey, 0, 0.95, 0)
  h.box(ups, 0.2, 0.12, 0.01, s.blueLed, 0, 1.5, 0.455)
  h.box(ups, 0.34, 0.08, 0.004, a.x.plate('UPS 20 kVA', 'On line'), 0, 1.7, 0.455)
  // The risers at the west end: cable ladders up the wall, conduits, the bus-duct.
  for (const z of [-4.6, -3.9]) h.span(g, s.galv, R.x0 + 0.1, R.x0 + 0.14, Y(a, 0), Y(a, 3.5), z - 0.2, z + 0.2)
  for (let y = 0.3; y < 3.5; y += 0.3) for (const z of [-4.6, -3.9]) h.span(g, s.galv, R.x0 + 0.1, R.x0 + 0.14, Y(a, y), Y(a, y + 0.02), z - 0.2, z + 0.2)
  h.span(g, s.panelGrey, R.x0 + 0.1, R.x0 + 0.35, Y(a, 0), Y(a, 3.5), -3.2, -2.9)
  for (let k = 0; k < 4; k++) pipe(a, [R.x0 + 0.2, 0, -2.5 + k * 0.08], [R.x0 + 0.2, 3.5, -2.5 + k * 0.08], 0.016, s.galv)
  cableTray(a, 'x', -4.6, R.x0 + 0.2, R.x1 - 0.2, 2.95, 0.4)
  cableTray(a, 'z', -1.0, R.z0 + 0.2, R.z1 - 0.2, 2.75, 0.3)
  // Clean-agent fire suppression: two cylinders, a nozzle, the panel.
  for (const z of [-4.62, -4.25]) h.cyl(g, 0.17, 0.17, 1.4, s.red, 2.35, Y(a, 0.7), z, 18)
  h.box(g, 0.012, 0.3, 0.24, s.red, R.x1 - 0.085, Y(a, 1.5), -4.5)
  h.box(g, 0.006, 0.1, 0.4, a.x.plate('FM-200 PROTECTED', 'Do not enter on alarm'), R.x1 - 0.09, Y(a, 2.0), -3.3)
  battens(a, R, 3.0, true, 3.0)
  lightSwitch(a, R.x1 - 0.085, SVC_DOORS.elec[0] - 0.25, Y(a, 1.2), -1, 0, 'Room lights')
  light(a, -2.0, 2.8, -3.2, 2.4, 6, '#eef2f5')
  info(a, { min: v(R.x0 + 0.3, a.fl, R.z0), max: v(-2.3, a.fl + 2.2, R.z0 + 0.7) }, {
    title: 'Electrical, IT & Riser Rooms', kind: 'Building services · 2-15',
    body: 'The floor\'s electrical and communications hub: a four-section LV distribution board with metering on the south wall behind a marked 1 m working clearance, two 42U network racks (guest Wi-Fi, IPTV, door locks, the building-management system) and a 20 kVA UPS, overhead ladder trays, the cable and bus-duct risers at the west end, and clean-agent (FM-200) fire suppression.',
    specs: ['8.9 × 3.5 m', 'DB-L2: 400 A, 4 sections', '2 × 42U racks, 20 kVA UPS'],
  }, 'elec')
}

export function buildSvcLobby(a: SA) {
  const { h, s, g } = a
  const R = L2R.svcLobby
  lay(a, s.vinyl, { ...R, z0: 0.2 })
  lid(a, s.paintWall, { ...R, z0: 0.2 }, CEIL)
  ledPanels(a, { ...R, z0: 0.2 }, CEIL, 2.2, true)
  line(a, a.x.wallTile, 'x', R.z1, R.x0 + 0.08, R.x1 - 0.08, -1, 0, 1.2)
  line(a, s.paintWall, 'x', R.z1, R.x0 + 0.08, R.x1 - 0.08, -1, 1.2, CEIL)
  doorway(a, 'z', XE, SVC_DOORS.lobby[0], SVC_DOORS.lobby[1], -1, { name: 'svc_lobby_n', label: 'Service lobby doors', leaf: a.f.walnut, head: 2.2, double: true, kick: true, word: 'SERVICE', sub: 'Staff only' })
  doorway(a, 'z', XB, 0.8, 2.0, 1, { name: 'svc_lobby_s', label: 'Service corridor doors', leaf: s.panelGrey, head: 2.2, double: true, kick: true, vision: true })
  // Two staff WCs on its south side, each with its own door.
  wx(a, s.block, 0.2, R.x0, R.x1, [[-4.6, -3.8, 2.1], [-1.9, -1.1, 2.1]])
  wz(a, s.block, -2.6, R.z0, 0.2)
  staffWC(a, { x0: R.x0, x1: -2.6, z0: R.z0, z1: 0.2 }, 'z0', -5.2)
  staffWC(a, { x0: -2.6, x1: 0.9, z0: R.z0, z1: 0.2 }, 'z0', -0.4)
  wz(a, s.block, 0.9, R.z0, 0.2)
  doorway(a, 'x', 0.2, -4.6, -3.8, -1, { name: 'staff_wc_1', label: 'Staff WC (female)', leaf: s.panelGrey, head: 2.1, word: 'STAFF WC', sub: 'Female' })
  doorway(a, 'x', 0.2, -1.9, -1.1, -1, { name: 'staff_wc_2', label: 'Staff WC (male)', leaf: s.panelGrey, head: 2.1, word: 'STAFF WC', sub: 'Male' })
  // The cleaner's cupboard in the corner beyond the WCs.
  lay(a, s.vinyl, { x0: 0.9, x1: R.x1, z0: R.z0, z1: 0.2 })
  lid(a, s.paintWall, { x0: 0.9, x1: R.x1, z0: R.z0, z1: 0.2 }, CEIL)
  wx(a, s.block, 0.2, 0.9, R.x1, [[1.4, 2.2, 2.1]])
  doorway(a, 'x', 0.2, 1.4, 2.2, -1, { name: 'cleaner_2', label: 'Cleaner\'s cupboard', leaf: s.panelGrey, head: 2.1, word: 'CLEANER', sub: '' })
  const mop = place(a, 1.8, -1.1, 0)
  h.box(mop, 0.55, 0.5, 0.45, a.x.steel, 0, 0.25, 0)
  h.cyl(mop, 0.15, 0.13, 0.3, s.yellow, -0.6, 0.15, 0.1, 14)
  tube2(a, mop)
  // The lobby: where room-service trolleys and staff wait for the service lifts in core C.
  const call = place(a, 0.5, R.z1 - 0.09, PI, g, Y(a, 1.15))
  h.box(call, 0.14, 0.26, 0.02, a.x.steel, 0, 0, 0)
  const cb = mover('svc_call')
  call.add(cb)
  const up = h.cyl(cb, 0.022, 0.022, 0.01, a.x.chrome, 0, 0.05, 0.012, 14)
  up.rotation.x = PI / 2
  const dn = h.cyl(cb, 0.022, 0.022, 0.01, a.x.chrome, 0, -0.05, 0.012, 14)
  dn.rotation.x = PI / 2
  for (const [m, dir] of [[up, 'up'], [dn, 'down']] as const) {
    const b = button(call, `svc_call_${dir}`, `Call service lift (${dir})`, () => {
      m.material = s.amber
      setTimeout(() => (m.material = a.x.chrome), 4000)
    })
    b.position.copy(m.position)
  }
  h.box(g, 0.9, 0.12, 0.01, a.x.plate('SERVICE LIFTS', 'Core C · across the corridor →'), -0.4, Y(a, 2.1), R.z1 - 0.09)
  // A room-service trolley waiting, a notice board, a sanitiser.
  const t = place(a, -3.2, 1.4, 0)
  h.box(t, 0.9, 0.03, 0.55, a.f.linen, 0, 0.76, 0)
  h.box(t, 0.92, 0.25, 0.57, a.f.linen, 0, 0.64, 0)
  for (const [x, z] of [[-0.25, 0], [0.2, 0.05]]) {
    h.cyl(t, 0.13, 0.13, 0.02, a.f.ceramic, x, 0.79, z, 20)
    const cl = h.sphere(t, 0.12, a.x.chrome, x, 0.8, z)
    cl.scale.y = 0.6
  }
  for (const sx of [-0.4, 0.4]) for (const sz of [-0.24, 0.24]) h.cyl(t, 0.04, 0.04, 0.03, a.p.rubberBlack, sx, 0.04, sz, 10).rotation.x = PI / 2
  h.box(g, 1.1, 0.75, 0.02, a.x.screenSheet, -4.4, Y(a, 1.5), R.z1 - 0.09)
  h.box(g, 0.1, 0.2, 0.08, a.x.plasticLight, -5.4, Y(a, 1.3), R.z1 - 0.12)
  lightSwitch(a, R.x1 - 0.085, 0.55, Y(a, 1.2), -1, 0, 'Lobby lights')
  light(a, -2.0, 2.5, 1.3, 2.4, 6, '#f4f1ea')
  info(a, call, { title: 'Service Lift Lobby & Staff WC', kind: 'Back of house · 2-16', body: 'The floor\'s staff lobby between the service corridor and the guest corridor, on the line of core C\'s service lifts across the corridor: the call point, room-service trolleys waiting, the notice board; off it, two staff WCs and the cleaner\'s cupboard. Wall tiles to dado height against trolley knocks.', specs: ['8.9 × 3.9 m', '2 staff WCs, cleaner\'s cupboard', 'Doors 1.2 m for trolleys'] }, 'svc_lobby')
}

function tube2(a: SA, p: Group) {
  a.h.cyl(p, 0.012, 0.012, 1.3, a.f.walnut, -0.6, 0.85, 0.1, 8)
}

export function buildPlant2(a: SA) {
  const { h, s, g } = a
  const R = L2R.plant
  lay(a, s.epoxyGreen, R)
  for (const [ax, at, f0, f1, fc] of [['x', R.z0, R.x0, R.x1, 1], ['x', R.z1, R.x0, R.x1, -1], ['z', R.x0, R.z0, R.z1, 1]] as const) line(a, s.block, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, 3.5)
  doorway(a, 'z', XE, SVC_DOORS.plant[0], SVC_DOORS.plant[1], -1, { name: 'plant_2', label: 'Plant room door', leaf: a.x.steelDark, head: 2.2, kick: true, frame: s.rack, word: 'PLANT ROOM', sub: 'Authorised staff' })
  h.span(g, s.concrete, -5.75, -0.9, Y(a, 0), Y(a, 0.1), 2.8, 4.4)
  ahu({ ...a, fl: a.fl + 0.1 } as SA, -3.3, 3.6, 0, 4.6, 1.5, 1.9, 3, 'AHU-2-01 · Guest corridors & rooms fresh air')
  hazardFrame(a, { x0: -5.85, x1: -0.8, z0: 2.7, z1: 4.5 })
  // A heat-recovery wheel unit and two booster pumps on the north side.
  h.span(g, s.concrete, -5.75, -3.0, Y(a, 0), Y(a, 0.1), 6.3, 7.6)
  const hr = place(a, -4.4, 6.95, PI, g, Y(a, 0.1))
  h.box(hr, 2.6, 1.4, 1.1, s.ahu, 0, 0.7, 0)
  h.cyl(hr, 0.55, 0.55, 0.06, s.rack, 0.6, 0.7, 0.56, 28).rotation.x = PI / 2
  h.box(hr, 0.5, 0.06, 0.004, a.x.plate('HRW-2', 'Heat recovery'), -0.6, 1.25, 0.555)
  for (const [k, x] of [[0, -1.6], [1, -0.7]] as const) {
    const p = place(a, x, 6.9, 0, g, Y(a, 0.1))
    h.box(p, 0.6, 0.1, 0.4, s.rack, 0, 0.05, 0)
    h.cyl(p, 0.14, 0.14, 0.34, s.pipeBlue, -0.1, 0.3, 0, 18).rotation.z = PI / 2
    h.cyl(p, 0.12, 0.12, 0.3, s.panelGrey, 0.18, 0.3, 0, 16).rotation.z = PI / 2
    pipe(a, [x - 0.3, 0.4, 6.9], [x - 0.3, 3.2, 6.9], 0.045, s.pipeGreen)
    valve(a, x - 0.3, 1.0, 6.9, 0.045, 'y')
    void k
  }
  h.span(g, s.concrete, -2.1, -0.2, Y(a, 0), Y(a, 0.1), 6.6, 7.2)
  // Ducts, CHW mains, condensate, MCC, extinguisher.
  duct(a, 'x', 3.6, -5.9, -5.75, 2.05, 1.0, 0.5)
  h.span(g, s.galv, -1.0, -0.4, Y(a, 2.0), Y(a, 3.4), 3.1, 4.1)
  duct(a, 'z', -0.7, 4.1, 7.6, 2.9, 0.8, 0.5)
  duct(a, 'x', 5.3, -5.8, 2.4, 3.0, 0.9, 0.42, s.lagging)
  for (const [k, zz] of [[0, 2.65], [1, 2.95]] as const) {
    pipe(a, [-5.9, 0.4, zz], [-5.9, 3.3, zz], 0.055, k ? s.pipeBlue : s.pipeGreen)
    pipe(a, [-5.9, 3.3, zz], [2.6, 3.3, zz], 0.055, k ? s.pipeBlue : s.pipeGreen)
    pipe(a, [-5.9, 1.25, zz], [-5.2, 1.25, zz], 0.04, k ? s.pipeBlue : s.pipeGreen)
    valve(a, -5.55, 1.25, zz, 0.04, 'x')
  }
  switchboard(a, 'z', XE, 2.8, -1, 2, { label: 'AHU motor control panel', word: 'MCC-2' })
  h.cyl(g, 0.08, 0.08, 0.5, s.red, XE - 0.2, Y(a, 0.35), 6.4, 14)
  sign(a, 'z', XE, 7.0, 1.6, -1, 'HEARING PROTECTION', 'Must be worn', 0.32)
  cableTray(a, 'z', 2.2, 2.6, 7.6, 3.05)
  battens(a, R, 3.0, false, 2.6)
  lightSwitch(a, XE - 0.085, 6.0, Y(a, 1.2), -1, 0, 'Plant room lights')
  light(a, -1.5, 2.8, 5.2, 2.4, 7, '#eef2f5')
}

/* ======================================================================================
 * The rear north corridor (2-18) and the cross corridor (2-25)
 * ==================================================================================== */

export function buildNorthR(a: SA, w: SA) {
  const R = L2R.northR
  corridorShell(a, R, [[4.1, -11.5], [4.1, -5.5], [4.1, 0.5], [4.1, 6.0]])
  // The spine's face, panelled, its staff doors flush in it.
  panelWall(a, 'z', XE + 0.075, R.z0 + 0.1, R.z1 - 0.1, 1, Object.values(SVC_DOORS).map(([z0, z1]) => [z0 - 0.25, z1 + 0.25] as [number, number]), CEIL - 0.05)
  // The deluxe rooms' side, and the end of the corridor towards the suite and the rear rooms.
  walkWall(w, 'z', R.x1, R.z0, R.z1, -1, [[-14.25, '2-21'], [-8.65, '2-22'], [-3.0, '2-23'], [2.6, '2-24']])
  w.h.span(w.g, w.f.plaster, R.x0, R.x1, Y(w, -0.02), Y(w, 3.5), R.z0 - 0.075, R.z0 + 0.075)
  roomDoor(w, 'x', R.z0, R.x0 + 0.3, 1, '2-11 · 2-03 – 2-09', 2.0)
  console_(a, R.x0 + 0.25, -4.3, PI / 2)
  sign(a, 'x', R.z1 - 2.6, (R.x0 + R.x1) / 2, 2.45, 1, 'ROOMS 2-19 – 2-24', 'Suite 2-11 ahead', 0.0001)
  exitSign(a, 'x', R.z0, (R.x0 + R.x1) / 2, 1)
}

export function buildCross2(a: SA, w: SA) {
  const R = L2R.cross
  const C = { ...R, x1: 9.4 }
  corridorShell(a, C, [[-9.5, 9.1], [-4.5, 9.1], [0.5, 9.1], [6.5, 9.1]])
  // The rear side: standard room 2-09 and the service corridor's mouth (walk side), the plant
  // room (its wall built with the spine), the north corridor's mouth, the deluxe room 2-24.
  walkWall(w, 'x', R.z0, R.x0, -8.7, 1)
  w.h.span(w.g, w.f.plaster, -8.7, XB, Y(w, -0.02), Y(w, 3.5), R.z0 - 0.075, R.z0 + 0.075)
  roomDoor(w, 'x', R.z0, -8.4, 1, 'SERVICE CORRIDOR', 2.0)
  panelWall(a, 'x', R.z0 + 0.075, XB + 0.05, XE - 0.05, 1, [], CEIL - 0.05)
  walkWall(w, 'x', R.z0, 5.4, 9.4, 1)
  // The front side: premium room 2-26 (walk side), the risers' wall, 2-31's wall with its door.
  walkWall(w, 'x', R.z1, R.x0, -3.1, -1, [[-4.6, '2-26']])
  panelWall(a, 'x', R.z1 - 0.075, -0.45, 2.75, -1, [], CEIL - 0.05)
  panelWall(a, 'x', R.z1 - 0.075, 5.45, 9.35, -1, [[7.35, 8.85]], CEIL - 0.05)
  // The glass at the corridor's south end, as on the floors below.
  a.h.span(a.g, a.f.innerGlass, R.x0 + 0.02, R.x0 + 0.03, Y(a, 0), Y(a, CEIL), R.z0 + 0.1, R.z1 - 0.1)
  const seat = place(a, R.x0 + 0.4, 9.1, PI / 2)
  a.h.box(seat, 1.7, 0.42, 0.45, a.f.stoneDark, 0, 0.21, 0)
  a.h.soft(seat, 1.7, 0.07, 0.46, 0.03, a.f.boucle, 0, 0.455, 0)
  sign(a, 'x', R.z1, -1.8, 2.45, -1, 'ROOMS 2-26 – 2-27', 'Lounge · lifts ↑', 0.5)
  sign(a, 'x', R.z0, 4.1, 2.45, 1, 'ROOMS 2-19 – 2-24', 'Suite 2-11', 0.5)
  sign(a, 'x', R.z1, 4.1, 2.45, -1, 'ROOMS 2-33 – 2-39', 'Floor lounge', 0.5)
  lightSwitch(a, -8.0, R.z1 - 0.085, Y(a, 1.2), 0, -1, 'Corridor lights')
}

/* ======================================================================================
 * 2-28 south corridor · 2-29 risers, pantry and WC · 2-30 north corridor
 * 2-31 housekeeping, risers and stair lobby · 2-35 floor lounge and lift lobby
 * ==================================================================================== */

export function buildSouth2(a: SA, w: SA) {
  const R = L2R.south
  corridorShell(a, R, [[-1.8, 12.5], [-1.8, 17.5]])
  walkWall(w, 'z', R.x0, R.z0, R.z1, 1, [[13.55, '2-26'], [15.35, '2-27']])
  panelWall(a, 'z', R.x1 - 0.075, R.z0 + 0.1, R.z1 - 0.1, -1, [], CEIL - 0.05)
  console_(a, R.x1 - 0.25, 17.6, -PI / 2)
  const art = a.h.box(a.g, 0.02, 0.9, 1.3, a.f.screen ?? a.x.screenSheet, R.x1 - 0.1, Y(a, 1.65), 12.9)
  void art
  w.h.span(w.g, w.f.plaster, R.x0, R.x1, Y(w, -0.02), Y(w, 3.5), R.z1 - 0.075, R.z1 + 0.075)
  roomDoor(w, 'x', R.z1, R.x0 + 0.3, -1, 'LIFTS · STAIR', 2.0)
}

export function buildRisers2(a: SA) {
  const { h, s, g } = a
  const R = L2R.risers
  // Risers (two cupboards), the floor pantry, the staff WC: off the north corridor.
  wz(a, a.s.block, XE, R.z0, R.z1, [[10.55, 11.3, 2.1], [11.55, 12.3, 2.1], [13.3, 14.2, 2.2], [17.9, 18.8, 2.1]])
  wz(a, a.s.block, R.x0, R.z0, R.z1)
  for (const z of [11.4, 12.4, 15.6]) wx(a, s.block, z, R.x0, R.x1)
  wx(a, s.block, R.z0, R.x0, R.x1)
  wx(a, s.block, R.z1, R.x0, R.x1)
  for (const [z0, z1, n] of [[10.55, 11.3, 'ELECTRICAL RISER'], [11.55, 12.3, 'PLUMBING · HVAC RISER']] as const) {
    doorway(a, 'z', XE, z0, z1, -1, { name: `riser2_${z0}`, label: `${n.toLowerCase()} access`, leaf: a.f.walnut, head: 2.1, word: n, sub: 'Staff only' })
    lay(a, s.concrete, { x0: R.x0, x1: R.x1, z0: z0 - 0.1, z1: z1 + 0.1 })
  }
  cableTray(a, 'z', 0.0, 10.55, 11.3, 0.0, 0.3)
  for (let y = 0.2; y < 3.4; y += 0.4) h.span(g, s.galv, -0.4, -0.3, Y(a, y), Y(a, y + 0.03), 10.6, 11.25)
  h.span(g, s.panelGrey, 1.0, 2.1, Y(a, 0.9), Y(a, 2.0), 10.52, 10.75)
  pipe(a, [-0.2, 0, 11.7], [-0.2, 3.5, 11.7], 0.06, s.pipeGreen)
  pipe(a, [0.1, 0, 11.7], [0.1, 3.5, 11.7], 0.06, s.pipeBlue)
  pipe(a, [0.5, 0, 11.9], [0.5, 3.5, 11.9], 0.075, a.x.iron)
  pipe(a, [0.85, 0, 11.9], [0.85, 3.5, 11.9], 0.035, s.red)
  valve(a, -0.2, 1.1, 11.7, 0.06, 'y')
  valve(a, 0.1, 1.1, 11.7, 0.06, 'y')
  // The floor pantry: room-service staging.
  const P = { x0: R.x0, x1: R.x1, z0: 12.4, z1: 15.6 }
  lay(a, a.x.quarry, P)
  lid(a, s.paintWall, P, CEIL)
  ledPanels(a, P, CEIL, 1.6)
  for (const [ax, at, f0, f1, fc] of [['x', P.z0, P.x0, P.x1, 1], ['x', P.z1, P.x0, P.x1, -1], ['z', P.x0, P.z0, P.z1, 1]] as const) line(a, a.x.wallTile, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, 2.1)
  doorway(a, 'z', XE, 13.3, 14.2, -1, { name: 'pantry_2', label: 'Floor pantry door', leaf: a.f.walnut, head: 2.2, kick: true, vision: true, word: 'FLOOR PANTRY', sub: 'Staff only' })
  pantryRun(a, 'z', R.x0, P.z0 + 0.1, P.z1 - 0.1, 1, 2, { fridge: true })
  const cm = place(a, R.x0 + 0.4, 13.0, PI / 2, g, Y(a, 0.92))
  h.box(cm, 0.4, 0.5, 0.45, s.rack, 0, 0.25, 0)
  h.box(cm, 0.3, 0.12, 0.01, a.x.blackGlass, 0, 0.4, 0.23)
  const cg = mover('coffee_lamp')
  cm.add(cg)
  const coffeeLamp = h.cyl(cg, 0.012, 0.012, 0.01, s.green, 0.12, 0.4, 0.235, 8)
  coffeeLamp.rotation.x = PI / 2
  toggle(cm, 'pantry_coffee', 'Coffee machine', true, (on) => (coffeeLamp.visible = on))
  const ice = place(a, 1.9, P.z1 - 0.4, PI)
  h.box(ice, 0.56, 0.95, 0.6, a.x.steel, 0, 0.48, 0)
  h.box(ice, 0.5, 0.3, 0.02, a.x.steelDark, 0, 0.65, 0.3)
  h.box(ice, 0.3, 0.08, 0.004, a.x.plate('ICE', 'Guest use · bucket'), 0, 0.88, 0.302)
  // Glass rack and trays on a wall shelf.
  shelving(a, 'x', P.z1, 0.0, 1.5, -1, { depth: 0.4, h: 1.8, levels: 4, fill: (b, w, d, y, _bay, lv) => lv > 0 && totes(a, b, w, d, y, lv % 2 ? a.p.plasticGrey : a.x.steel, 2) })
  lightSwitch(a, XE - 0.085, 14.45, Y(a, 1.2), -1, 0, 'Pantry lights')
  light(a, 1.2, 2.5, 14.0, 2.0, 5, '#f4f1ea')
  info(a, cm, { title: 'Floor Pantry', kind: 'Back of house · 2-29', body: 'Where room service is staged and cleared on the floor: a stainless run with a sink, a fridge, a bean-to-cup coffee machine, a microwave and a boiler; an ice machine, glass racks and trays; and next door the electrical and plumbing risers behind their own doors, and a staff WC.', specs: ['3.3 × 3.2 m', 'Ice machine 60 kg/day', 'Risers: LV, data, CHW, water, drainage'] }, 'pantry2')
  // The staff WC at the end.
  staffWC(a, { x0: R.x0, x1: R.x1, z0: 15.6, z1: R.z1 }, 'z1', 0.6)
  doorway(a, 'z', XE, 17.9, 18.8, -1, { name: 'staff_wc_3', label: 'Staff WC door', leaf: a.f.walnut, head: 2.1, word: 'STAFF WC', sub: '' })
  lockers(a, 'z', R.x0, 15.8, 1, 4)
}

export function buildNorthF2(a: SA, w: SA) {
  const R = L2R.northF
  corridorShell(a, R, [[4.1, 12.5], [4.1, 17.5]])
  panelWall(a, 'z', XE + 0.075, R.z0 + 0.1, R.z1 - 0.1, 1, [[10.3, 12.55], [13.05, 14.45], [17.65, 19.05]], CEIL - 0.05)
  // 2-31's face (built by it) and the premium room 2-33 (walk side).
  panelWall(a, 'z', R.x1 - 0.075, R.z0 + 0.1, 14.95, -1, [[11.9, 13.4]], CEIL - 0.05)
  walkWall(w, 'z', R.x1, 15.0, R.z1, -1, [[15.4, '2-33']])
  console_(a, XE + 0.25, 16.3, PI / 2)
}

export function buildHKStair(a: SA) {
  const { h, s, g } = a
  const R = L2R.hkStair
  lay(a, s.vinyl, R)
  lid(a, s.paintWall, R, CEIL)
  ledPanels(a, R, CEIL, 2.0)
  // Its walls: on the north corridor (a door), on the cross corridor, against core B's stair
  // (a fire door), and against the premium room.
  wz(a, s.block, R.x0, R.z0, R.z1, [[12.15, 13.15, 2.2]])
  wx(a, s.block, R.z0, R.x0, R.x1, [[7.6, 8.6, 2.2]])
  line(a, s.block, 'x', R.z1, R.x0 + 0.08, R.x1 - 0.08, -1, 0, CEIL)
  line(a, s.block, 'z', R.x1, R.z0 + 0.08, R.z1 - 0.08, -1, 0, CEIL)
  doorway(a, 'z', R.x0, 12.15, 13.15, 1, { name: 'hk_stair_n', label: 'Housekeeping door', leaf: a.f.walnut, head: 2.2, kick: true, word: 'HOUSEKEEPING', sub: 'Staff only' })
  doorway(a, 'x', R.z0, 7.6, 8.6, 1, { name: 'hk_stair_x', label: 'Stair lobby door', leaf: s.red, head: 2.2, frame: s.rack, vision: true, word: 'FIRE STAIR', sub: 'Core B' })
  // The door into core B's fire stair, and its signs.
  h.span(g, s.red, R.x1 - 0.1, R.x1 - 0.075, Y(a, 0), Y(a, 2.1), 13.0, 14.0)
  h.span(g, s.rack, R.x1 - 0.11, R.x1 - 0.075, Y(a, 2.1), Y(a, 2.16), 12.95, 14.05)
  h.span(g, a.x.steel, R.x1 - 0.17, R.x1 - 0.1, Y(a, 1.0), Y(a, 1.04), 13.1, 13.9)
  exitSign(a, 'z', R.x1, 13.5, -1)
  sign(a, 'z', R.x1, 14.5, 1.6, -1, 'FIRE STAIR', 'Keep closed · level 2', 0.32)
  hazardFrame(a, { x0: 7.6, x1: R.x1 - 0.1, z0: 10.5, z1: 14.9 })
  // The housekeeping side: shelving on the west, two trolleys, the riser cupboard.
  shelving(a, 'z', R.x0, R.z0 + 0.3, 11.9, 1, { depth: 0.5, levels: 5, fill: (b, ww, d, y, bay, lv) => lv > 0 && linen(a, b, ww, d, y, [s.white, s.cream], 3, 0.22, bay + lv + 120) })
  shelving(a, 'x', R.z1, R.x0 + 0.2, 7.2, -1, { depth: 0.45, levels: 5, fill: (b, ww, d, y, _bay, lv) => lv > 0 && totes(a, b, ww, d, y, s.hdpe, 2) })
  hkTrolley(a, 6.6, 12.8, PI / 2)
  const riser = place(a, R.x1 - 0.5, R.z1 - 0.1, PI)
  h.box(riser, 0.8, 2.1, 0.02, s.panelGrey, 0, 1.05, 0.0)
  cabinetDoor(a, riser, 'hk_riser', 'Riser access panel', [-0.39, 0.05, 0.02], [1, 0], [0, 1], 0.78, 2.0, s.panelGrey)
  h.box(riser, 0.3, 0.08, 0.004, a.x.plate('RISER', 'L2'), 0, 1.8, 0.035)
  lightSwitch(a, R.x0 + 0.085, 11.9, Y(a, 1.2), 1, 0, 'Lights')
  light(a, 7.4, 2.5, 12.7, 2.0, 6, '#f4f1ea')
  info(a, riser, { title: 'Housekeeping, Risers & Stair Lobby', kind: 'Back of house · 2-31', body: 'A housekeeping satellite for the front wing\'s rooms — linen and amenities on shelving, a trolley — and the riser serving them, in the lobby before core B\'s fire stair. The route from the cross-corridor door to the stair is marked and kept clear.', specs: ['4.0 × 4.6 m', 'FD60 doors to the stair'] }, 'hk_stair')
}

export function buildLounge2(a: SA, w: SA) {
  const { h, g, f, x } = a
  const R = L2R.lounge
  lay(a, f.floor, R)
  h.span(g, f.floorInlay, R.x0 + 0.5, R.x1 - 0.5, Y(a, -0.01), Y(a, 0.0015), R.z0 + 1.5, R.z0 + 1.62)
  h.span(g, f.floorInlay, R.x0 + 0.5, R.x1 - 0.5, Y(a, -0.01), Y(a, 0.0015), R.z1 - 1.62, R.z1 - 1.5)
  // A coffered ceiling with a crystal chandelier.
  lid(a, f.ceiling, R, 3.05)
  h.span(g, f.soffit, R.x0 + 0.6, R.x1 - 0.6, Y(a, 2.95), Y(a, 3.05), R.z0 + 1.2, R.z1 - 1.2)
  h.span(g, a.lit.led, R.x0 + 0.55, R.x1 - 0.55, Y(a, 2.94), Y(a, 2.95), R.z0 + 1.15, R.z0 + 1.2)
  h.span(g, a.lit.led, R.x0 + 0.55, R.x1 - 0.55, Y(a, 2.94), Y(a, 2.95), R.z1 - 1.2, R.z1 - 1.15)
  const cx = (R.x0 + R.x1) / 2
  const cz = (R.z0 + R.z1) / 2
  for (let k = 0; k < 3; k++) h.ring(g, cx, cz, Y(a, 2.55 - k * 0.12), 0.45 - k * 0.12, 0.012, f.brass, 40)
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * PI * 2
    h.bead(g, 0.03, x.crystal, cx + Math.sin(ang) * 0.43, Y(a, 2.45), cz + Math.cos(ang) * 0.43)
  }
  tube(a, [cx, 2.55, cz], [cx, 2.95, cz])
  // Walls: core A's side is open to its lift lobby; the others silk-panelled (the rooms' on a walk).
  panelWall(a, 'x', R.z0 + 0.075, 5.5, R.x1 - 0.05, 1, [], 2.95)
  walkWall(w, 'z', R.x1, R.z0, R.z1, -1, [[23.6, '2-36']])
  walkWall(w, 'x', R.z1, R.x0, R.x1, -1, [[5.2, '2-39 · SUITE', 1.4]])
  for (const zz of [20.2, 24.2]) {
    h.span(g, f.stoneDark, R.x0 - 0.075, R.x0 + 0.075, Y(a, 0), Y(a, 2.9), zz - 0.4, zz + 0.4)
    h.span(g, f.bronze, R.x0 + 0.075, R.x0 + 0.09, Y(a, 0), Y(a, 2.9), zz - 0.4, zz + 0.4)
  }
  h.span(g, f.stoneDark, R.x0 - 0.075, R.x0 + 0.075, Y(a, 2.6), Y(a, 3.4), 20.6, 23.8)
  h.box(g, 0.01, 0.12, 1.4, x.plate('LIFTS · MAIN STAIR', 'Core A'), R.x0 + 0.095, Y(a, 2.75), 22.2)
  // Seating: a sofa against the east wall, two armchairs, a round table; a writing desk.
  const sofa = place(a, R.x1 - 0.55, 22.2, -PI / 2)
  h.soft(sofa, 2.1, 0.42, 0.85, 0.08, f.boucle, 0, 0.21, 0)
  h.soft(sofa, 2.1, 0.45, 0.18, 0.08, f.boucle, 0, 0.56, -0.34)
  for (const sx of [-0.98, 0.98]) h.soft(sofa, 0.16, 0.25, 0.85, 0.06, f.boucle, sx, 0.52, 0)
  for (const sx of [-0.55, 0.0, 0.55]) h.soft(sofa, 0.44, 0.4, 0.14, 0.06, sx ? f.silkBronze : f.linen, sx, 0.62, -0.22)
  h.span(g, f.rugLounge, 4.6, R.x1 - 0.15, Y(a, 0), Y(a, 0.012), 20.6, 23.8)
  h.cyl(g, 0.45, 0.45, 0.04, f.stoneTop, 5.9, Y(a, 0.42), 22.2, 32)
  h.cyl(g, 0.12, 0.3, 0.4, f.bronze, 5.9, Y(a, 0.2), 22.2, 24)
  h.orchid(g, 5.9, 22.2, Y(a, 0.44), 0.7)
  for (const zz of [21.1, 23.3]) {
    const c = place(a, 4.95, zz, PI / 2 + (zz < 22 ? 0.35 : -0.35))
    h.soft(c, 0.74, 0.42, 0.72, 0.08, f.leather, 0, 0.21, 0)
    h.soft(c, 0.74, 0.45, 0.15, 0.07, f.leather, 0, 0.6, -0.3)
    for (const sx of [-0.34, 0.34]) h.soft(c, 0.12, 0.22, 0.66, 0.05, f.leather, sx, 0.52, 0)
  }
  console_(a, 6.4, R.z0 + 0.3, 0)
  for (const xx of [R.x0 + 0.4, R.x1 - 0.4]) {
    h.cyl(g, 0.2, 0.15, 0.7, f.bronze, xx, Y(a, 0.35), R.z1 - 0.4, 24)
    h.tree(place(a, 0, 0, 0, g, Y(a, 0.7)), xx, R.z1 - 0.4, 1.3, 7)
  }
  lightSwitch(a, R.x1 - 0.085, R.z0 + 0.5, Y(a, 1.2), -1, 0, 'Lounge lights')
  light(a, cx, 2.3, cz, 3.4, 7.5, '#ffe2bd')
  info(a, sofa, { title: 'Floor Lounge & Lift Lobby', kind: 'Guest area · 2-35', body: 'Where the second floor\'s front rooms meet core A\'s lifts and main stair: an inlaid marble floor, a coffered ceiling round a brass-and-crystal ring chandelier, silk wall panels in bronze reveals, a bouclé sofa with leather armchairs on a wool rug for guests waiting for a lift or a car, and a stone console with orchids under a mirror.', specs: ['4.5 × 5.6 m, ceiling 3.05 m', 'Seats 4', 'Opens to core A\'s lifts'] }, 'lounge2')
}

const tube = (a: SA, p: [number, number, number], q: [number, number, number]) => pipe(a, p, q, 0.008, a.f.brass)
