import { Group, type Material } from 'three'
import { CANTEEN, CEIL, KITCHEN, WT, XC, XN, ZB, ZP, ZR } from './plan'
import { PI, box3, cabinetDoor, card, clock, doorway, floorOf, light, onWall, shellChair, switchBy, table, tileCeiling, toggle, type SA } from './parts'

/*
 * The canteen (G-14) and its kitchen (G-15) on the north side.
 *
 * The canteen: terrazzo underfoot, washable porcelain to 1.2 m, a warm clay wall over it, a tile
 * ceiling at 3.3 m and linear pendants over the tables. A stainless servery at the kitchen hatch
 * with a hot-well run, sneeze guard and tray slide, the week's menu over it, a dish-return
 * station; eight long tables for six in oak laminate on steel, a hand-wash trough by the door,
 * where a class washes before it eats.
 *
 * The kitchen behind: a commercial line in stainless steel — Indian bulk ranges and a griddle under
 * an extraction canopy on the west wall, a prep island, the pass at the hatch, a three-bowl sink
 * and a hood dishwasher on the north wall, two upright fridges whose doors open, racks; the
 * deliveries' bay kept clear in front of the two roller shutters.
 */

const STEEL = (a: SA) => a.x.steel

/** A stainless counter between (x0, z0) and (x1, z1), top at `ht`, an undershelf, on legs. */
function counter(a: SA, x0: number, x1: number, z0: number, z1: number, ht = 0.9, closed = false) {
  const { h, g } = a
  const st = STEEL(a)
  h.span(g, st, x0, x1, a.fl + ht - 0.04, a.fl + ht, z0, z1)
  if (closed) h.span(g, st, x0 + 0.02, x1 - 0.02, a.fl + 0.1, a.fl + ht - 0.04, z0 + 0.02, z1 - 0.02)
  else {
    h.span(g, st, x0 + 0.03, x1 - 0.03, a.fl + 0.18, a.fl + 0.2, z0 + 0.03, z1 - 0.03)
    for (const lx of [x0 + 0.04, x1 - 0.04]) for (const lz of [z0 + 0.04, z1 - 0.04]) h.cyl(g, 0.02, 0.02, ht - 0.04, st, lx, a.fl + (ht - 0.04) / 2, lz, 8)
  }
}

/** A wall tap over a basin that runs when touched. */
function tap(a: SA, name: string, x: number, y: number, z: number, ry: number) {
  const t = toggle(a.g, name, 'Tap', false, () => {})
  t.position.set(x, y, z)
  t.rotation.y = ry
  a.h.box(t, 0.03, 0.03, 0.16, a.x.chrome, 0, 0, 0.08).userData.front = true
  const stream = a.h.cyl(t, 0.005, 0.007, 0.18, a.x.water, 0, -0.1, 0.15, 10)
  stream.visible = false
  t.userData.toggle = (on: boolean) => (stream.visible = on)
}

export function buildCanteen(a: SA) {
  const { h, g, s, x } = a
  const R = CANTEEN
  const x0 = XC + WT / 2
  const x1 = XN - 0.1
  const z0 = ZR + WT / 2
  const z1 = ZP - WT / 2
  floorOf(a, s.terrazzo, R)
  tileCeiling(a, R, CEIL.canteen, 3)
  for (const lz of [-17.5, -13.0, -8.5]) for (const lx of [9.3, 12.1]) light(a, lx, lz, CEIL.canteen - 0.3, 4, 8)
  const door = { axis: 'z' as const, at: ZP, from: 9.8, to: 11.6, into: -1 as const }
  doorway(a, { ...door, name: 'canteen', label: 'Canteen doors', double: true, sign: ['G-14', 'Canteen'] })
  switchBy(a, { ...door, hingeAtEnd: true }, 'Canteen lights')
  // The walls: porcelain to 1.2 m on the inner walls, clay paint over it on the west.
  h.span(g, s.tileWall, x0, x0 + 0.01, a.fl, a.fl + 1.2, z0, z1)
  h.span(g, s.paintClay, x0, x0 + 0.006, a.fl + 1.2, a.fl + CEIL.canteen, z0, z1)
  for (const [u0, u1] of [[x0, 8.3], [11.3, 12.4], [13.35, x1]]) h.span(g, s.tileWall, u0, u1, a.fl, a.fl + 1.2, z0, z0 + 0.01)
  for (const [u0, u1] of [[x0, 9.8], [11.6, x1]]) h.span(g, s.tileWall, u0, u1, a.fl, a.fl + 1.2, z1 - 0.01, z1)

  // The servery at the hatch: a closed stainless counter with a hot-well run, a sneeze guard, a tray slide.
  const sz0 = z0 + 0.01
  const sz1 = z0 + 0.72
  counter(a, 8.1, 11.5, sz0, sz1, 0.9, true)
  for (let i = 0; i < 5; i++) {
    const cx = 8.45 + i * 0.66
    h.span(g, x.iron, cx - 0.26, cx + 0.26, a.fl + 0.88, a.fl + 0.901, sz0 + 0.12, sz0 + 0.5)
    h.span(g, [s.flagSaffron, s.laminateSand, s.flagGreen, s.laminateClay, s.flagWhite][i], cx - 0.24, cx + 0.24, a.fl + 0.885, a.fl + 0.89, sz0 + 0.14, sz0 + 0.48)
  }
  h.span(g, a.f.clearGlass, 8.1, 11.5, a.fl + 1.3, a.fl + 1.31, sz1 - 0.2, sz1 - 0.05).userData.mergeable = true
  for (const px of [8.12, 9.8, 11.48]) h.cyl(g, 0.008, 0.008, 0.42, x.chrome, px, a.fl + 1.1, sz1 - 0.12, 8)
  for (const yy of [0.82, 0.86]) h.span(g, x.chrome, 8.1, 11.5, a.fl + yy, a.fl + yy + 0.015, sz1 + 0.06, sz1 + 0.3)
  for (const px of [8.2, 11.4]) h.span(g, x.chrome, px - 0.015, px + 0.015, a.fl + 0.82, a.fl + 0.88, sz1, sz1 + 0.3)
  // Trays and cutlery at the queue's start.
  for (let i = 0; i < 12; i++) h.span(g, s.laminateNavy, 7.84, 8.3, a.fl + 0.9 + i * 0.018, a.fl + 0.915 + i * 0.018, sz0 + 0.1, sz0 + 0.45)
  onWall(a, s.menu, 'z', ZR, 9.8, 2.55, 2.6, 0.75, 1, 0.012)
  card(a, box3(8.1, a.fl, sz0, 11.5, a.fl + 1.6, sz1 + 0.3), 'Servery', 'Canteen (G-14)', 'A stainless servery at the kitchen hatch: five hot wells for the day\'s thali (dal, sabzi, rice, roti, curd), a sneeze guard, and a tray slide the queue moves along. The week\'s vegetarian menu is on the board above, planned with a nutritionist.', ['5 × GN 1/1 hot wells', 'Tray slide 3.4 m'], 'servery')
  // The dish return beside it.
  counter(a, 11.6, 12.3, sz0, sz0 + 0.65, 0.9)
  for (let i = 0; i < 3; i++) h.span(g, x.plasticLight, 11.65, 12.25, a.fl + 0.3 + i * 0.26, a.fl + 0.42 + i * 0.26, sz0 + 0.06, sz0 + 0.6)
  h.span(g, s.laminateNavy, 11.6, 12.3, a.fl + 1.25, a.fl + 1.5, z0, z0 + 0.012)

  // Eight tables for six, two rows of four, oak laminate on steel, shell chairs.
  const cols = [s.shellNavy, s.shellSage, s.shellSand]
  let n = 0
  for (const tx of [9.3, 12.1])
    for (const tz of [-17.0, -14.3, -11.6, -8.9]) {
      table(a, g, tx, tz, 0.8, 1.8, 0.74, s.oak, s.charcoal)
      for (const side of [-1, 1])
        for (const t of [-0.6, 0, 0.6]) shellChair(a, g, tx + side * 0.62, tz + t, side < 0 ? PI / 2 : -PI / 2, cols[n++ % 3])
      // A linear pendant over each table.
      const py = a.fl + 2.45
      for (const zz of [tz - 0.7, tz + 0.7]) h.cyl(g, 0.003, 0.003, CEIL.canteen - 2.47, x.steel, tx, (py + a.fl + CEIL.canteen) / 2, zz, 4)
      h.box(g, 0.08, 0.05, 1.6, s.charcoal, tx, py, tz)
      h.box(g, 0.06, 0.006, 1.56, a.panel, tx, py - 0.028, tz)
    }
  card(a, box3(8.6, a.fl, -17.95, 9.95, a.fl + 0.85, -16.05), 'Dining Tables', 'Canteen (G-14)', 'Tables for six at 740 mm, an oak laminate top that wipes clean on a powder-coated steel frame, moulded chairs that stack: the canteen seats 48 a sitting, classes eating in three sittings.', ['8 tables × 6 = 48 seats', '1.8 × 0.8 m'], 'tables')

  // The hand-wash trough on the west wall, by the doors.
  const wz0 = -7.75
  const wz1 = -6.15
  h.span(g, s.solid, x0, x0 + 0.48, a.fl + 0.66, a.fl + 0.72, wz0, wz1)
  h.span(g, x.porcelain, x0 + 0.06, x0 + 0.42, a.fl + 0.69, a.fl + 0.721, wz0 + 0.08, wz1 - 0.08)
  h.span(g, s.solid, x0 + 0.46, x0 + 0.48, a.fl + 0.45, a.fl + 0.72, wz0, wz1)
  h.span(g, s.tileAccent, x0, x0 + 0.012, a.fl + 0.72, a.fl + 1.5, wz0, wz1)
  for (let i = 0; i < 3; i++) {
    const tz = wz0 + 0.3 + i * 0.5
    tap(a, `canteen_tap_${i}`, x0 + 0.02, a.fl + 0.9, tz, PI / 2)
    h.box(g, 0.06, 0.16, 0.09, s.white, x0 + 0.04, a.fl + 1.15, tz + 0.22)
  }
  card(a, box3(x0, a.fl + 0.4, wz0, x0 + 0.5, a.fl + 1.5, wz1), 'Hand-Wash Station', 'Canteen (G-14)', 'A solid-surface trough at 720 mm with three sensor taps and soap: every child washes before the meal.', ['3 sensor taps', 'Rim 720 mm'], 'handwash')
  clock(a, 'x', XC, -12.5, 2.5, 1)
  onWall(a, s.notices2, 'x', XC, -15.5, 1.75, 1.2, 0.85, 1, 0.012)
}

/* ---------- the kitchen ---------- */

export function buildKitchen(a: SA) {
  const { h, g, s, x } = a
  const R = KITCHEN
  const st = STEEL(a)
  const x0 = R.x0 + WT / 2
  const x1 = XN - 0.1
  const z0 = ZB + 0.1
  const z1 = ZR - WT / 2
  floorOf(a, s.kitchenFloor, R)
  tileCeiling(a, { x0: R.x0, x1: x1 + WT / 2, z0: z0 - WT / 2, z1: ZR }, CEIL.kitchen, 3)
  for (const lx of [6.6, 9.3, 12.0]) for (const lz of [-24.2, -21.8]) light(a, lx, lz, CEIL.kitchen - 0.2, 4, 7)
  const door = { axis: 'z' as const, at: ZR, from: 12.4, to: 13.35, into: -1 as const, hingeAtEnd: true }
  doorway(a, { ...door, name: 'kitchen', label: 'Kitchen door', glass: 'vision', leaf: st, sign: ['G-15', 'Kitchen'] })
  switchBy(a, door, 'Kitchen lights')
  // White porcelain to 2.4 m on the inner walls.
  h.span(g, s.tileWall, x0, x0 + 0.01, a.fl, a.fl + 2.4, z0, z1)
  for (const [u0, u1] of [[x0, 8.3], [11.3, 12.4]]) h.span(g, s.tileWall, u0, u1, a.fl, a.fl + 2.4, z1 - 0.01, z1)

  // The cooking line on the west wall: two Indian bulk ranges and a griddle, under a canopy.
  const lx0 = x0 + 0.01
  const lx1 = x0 + 0.9
  const units: [number, number, string][] = [[-25.0, -23.8, 'range'], [-23.8, -22.6, 'range'], [-22.6, -21.6, 'griddle']]
  for (const [u0, u1, kind] of units) {
    h.span(g, st, lx0, lx1, a.fl + 0.12, a.fl + 0.82, u0 + 0.01, u1 - 0.01)
    h.span(g, x.iron, lx0, lx1, a.fl + 0.82, a.fl + 0.85, u0 + 0.01, u1 - 0.01)
    for (const fx of [lx0 + 0.15, lx1 - 0.15]) for (const fz of [u0 + 0.1, u1 - 0.1]) h.cyl(g, 0.03, 0.03, 0.12, st, fx, a.fl + 0.06, fz, 8)
    if (kind === 'range')
      for (const bz of [u0 + 0.3, u1 - 0.3]) {
        h.cyl(g, 0.2, 0.2, 0.04, x.iron, (lx0 + lx1) / 2, a.fl + 0.87, bz, 24)
        for (let k = 0; k < 4; k++) h.box(g, 0.36, 0.025, 0.03, x.iron, (lx0 + lx1) / 2, a.fl + 0.9, bz).rotation.y = (k * PI) / 4
        h.cyl(g, 0.012, 0.012, 0.04, s.charcoal, lx1 + 0.02, a.fl + 0.6, bz, 10).rotation.z = PI / 2
      }
    else h.span(g, x.iron, lx0 + 0.05, lx1 - 0.05, a.fl + 0.85, a.fl + 0.88, u0 + 0.06, u1 - 0.06)
  }
  // A stockpot, a kadhai and a pressure cooker on the burners.
  h.cyl(g, 0.22, 0.2, 0.4, st, (lx0 + lx1) / 2, a.fl + 1.1, -24.7, 28)
  h.cyl(g, 0.3, 0.12, 0.16, x.iron, (lx0 + lx1) / 2, a.fl + 0.98, -24.1, 28)
  h.cyl(g, 0.17, 0.17, 0.28, x.chrome, (lx0 + lx1) / 2, a.fl + 1.04, -23.5, 24)
  // The canopy: stainless, 1.2 m deep, with its filters and lights.
  h.span(g, st, x0, x0 + 1.2, a.fl + 2.05, a.fl + 2.6, -25.3, -21.3)
  h.span(g, x.iron, x0 + 0.2, x0 + 1.15, a.fl + 2.04, a.fl + 2.05, -25.2, -21.4)
  h.span(g, st, x0, x0 + 0.5, a.fl + 2.6, a.fl + CEIL.kitchen, -23.9, -22.7)
  for (const lz of [-24.4, -22.4]) h.span(g, a.panel, x0 + 0.9, x0 + 1.1, a.fl + 2.035, a.fl + 2.045, lz - 0.3, lz + 0.3)
  card(a, box3(x0, a.fl, -25.0, x0 + 1.2, a.fl + 2.6, -21.6), 'Cooking Line', 'Kitchen (G-15)', 'Two bulk-cooking ranges with high-pressure burners for the dal and rice, and a griddle for 600 rotis a sitting, under a stainless extraction canopy with baffle filters and a fire-suppression system.', ['2 × twin-burner range', 'Griddle 1.0 m', 'Canopy 4.0 × 1.2 m'], 'line')

  // The prep island.
  counter(a, 7.4, 10.2, -23.75, -22.65, 0.9)
  h.span(g, s.laminateSand, 7.8, 8.4, a.fl + 0.9, a.fl + 0.93, -23.5, -23.1)
  for (let i = 0; i < 3; i++) h.cyl(g, 0.15, 0.14, 0.12, st, 8.8 + i * 0.45, a.fl + 0.96, -23.2, 20)
  // Produce crates under it.
  for (let i = 0; i < 3; i++) h.span(g, x.plasticLight, 7.6 + i * 0.85, 8.3 + i * 0.85, a.fl + 0.21, a.fl + 0.45, -23.6, -23.1)
  for (let i = 0; i < 3; i++) h.span(g, x.produceRed, 7.65 + i * 0.85, 8.25 + i * 0.85, a.fl + 0.4, a.fl + 0.46, -23.55, -23.15)
  card(a, box3(7.4, a.fl, -23.75, 10.2, a.fl + 1.0, -22.65), 'Prep Island', 'Kitchen (G-15)', 'A 2.8 m stainless island for chopping and assembly, colour-coded boards, produce crates on the undershelf.', ['2.8 × 1.1 m', 'AISI 304'], 'island')

  // The pass at the hatch: a heated counter, heat lamps over it.
  counter(a, 8.3, 11.3, z1 - 0.7, z1 - 0.01, 0.9, true)
  for (const hx of [8.9, 9.8, 10.7]) {
    h.cyl(g, 0.006, 0.006, CEIL.kitchen - 1.75, x.steel, hx, a.fl + (CEIL.kitchen + 1.75) / 2, z1 - 0.35, 6)
    h.cyl(g, 0.07, 0.11, 0.12, s.charcoal, hx, a.fl + 1.7, z1 - 0.35, 16)
    h.cyl(g, 0.09, 0.09, 0.005, s.redGlow, hx, a.fl + 1.64, z1 - 0.35, 16)
  }

  // Two upright fridges against the south wall, their doors open.
  for (const [i, fx] of [5.6, 6.4].entries()) {
    const fz1 = z1 - 0.01
    const fz0 = fz1 - 0.72
    h.span(g, st, fx, fx + 0.76, a.fl + 0.12, a.fl + 2.05, fz0 + 0.03, fz1)
    for (const lx of [fx + 0.06, fx + 0.7]) h.cyl(g, 0.025, 0.025, 0.12, s.charcoal, lx, a.fl + 0.06, fz0 + 0.2, 10)
    h.span(g, s.charcoal, fx + 0.04, fx + 0.72, a.fl + 0.13, a.fl + 2.03, fz0 + 0.02, fz0 + 0.03)
    for (let k = 0; k < 4; k++) h.span(g, x.plasticLight, fx + 0.06, fx + 0.7, a.fl + 0.45 + k * 0.4, a.fl + 0.47 + k * 0.4, fz0 + 0.06, fz1 - 0.05)
    cabinetDoor(a, g, `kitchen_fridge_${i}`, 'Fridge door', [fx + 0.76, a.fl + 0.13, fz0 + 0.02], [-1, 0], [0, -1], 0.75, 1.9, st)
    h.span(g, s.redGlow, fx + 0.3, fx + 0.46, a.fl + 1.95, a.fl + 1.98, fz0, fz0 + 0.004)
  }
  card(a, box3(5.6, a.fl, z1 - 0.75, 7.16, a.fl + 2.05, z1), 'Upright Fridges', 'Kitchen (G-15)', 'Two 600-litre stainless reach-in fridges for milk, curd, paneer and the day\'s cut vegetables, held at 3 °C and logged twice a day.', ['2 × 600 L', '+1 to +4 °C'], 'fridges')

  // The north wall: a three-bowl sink with a pre-rinse spray, a hood dishwasher, a drying rack.
  const sx0 = x1 - 0.7
  counter(a, sx0, x1, -24.9, -22.85, 0.9, true)
  for (let i = 0; i < 3; i++) {
    const bz = -24.55 + i * 0.66
    h.span(g, x.iron, sx0 + 0.1, x1 - 0.1, a.fl + 0.88, a.fl + 0.901, bz - 0.27, bz + 0.27)
    tap(a, `kitchen_tap_${i}`, x1 - 0.05, a.fl + 1.2, bz, -PI / 2)
  }
  h.cyl(g, 0.01, 0.01, 0.9, x.chrome, x1 - 0.1, a.fl + 1.5, -24.55, 8)
  h.cyl(g, 0.12, 0.12, 0.02, x.chrome, x1 - 0.3, a.fl + 1.95, -24.55, 16)
  counter(a, sx0, x1, -22.85, -21.95, 0.9, true)
  const hood = new Group()
  hood.name = 'anim_school_kitchen_hood'
  hood.position.set((sx0 + x1) / 2, a.fl + 0.9, -22.4)
  g.add(hood)
  h.box(hood, 0.66, 0.75, 0.7, st, 0, 0.42, 0)
  const raised = toggle(g, 'kitchen_dishwasher', 'Dishwasher hood', false, (on) => (hood.position.y = a.fl + 0.9 + (on ? 0.38 : 0)))
  raised.position.set(sx0 - 0.01, a.fl + 1.25, -22.1)
  h.box(raised, 0.02, 0.12, 0.08, s.charcoal, 0, 0, 0).userData.front = true
  card(a, box3(sx0, a.fl, -24.9, x1, a.fl + 2.0, -21.95), 'Wash-Up', 'Kitchen (G-15)', 'A three-bowl sink (wash, rinse, sanitise) with a pre-rinse spray, and a hood dishwasher that turns a rack of 18 plates in 60 seconds: lift the hood to load it.', ['3 bowls, 500 mm', 'Hood dishwasher, 60 racks/h'], 'washup')
  // Racks: a stainless rack in the north-east corner and one by the fridges.
  const rack = (rx0: number, rx1: number, rz0: number, rz1: number) => {
    for (const lx of [rx0 + 0.02, rx1 - 0.02]) for (const lz of [rz0 + 0.02, rz1 - 0.02]) h.cyl(g, 0.014, 0.014, 1.8, st, lx, a.fl + 0.9, lz, 8)
    for (let k = 0; k < 4; k++) h.span(g, st, rx0, rx1, a.fl + 0.2 + k * 0.5, a.fl + 0.22 + k * 0.5, rz0, rz1)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 3; j++) h.cyl(g, 0.12, 0.12, 0.22, [st, x.plasticLight, x.produceRed][(k + j) % 3] as Material, rx0 + 0.18 + j * ((rx1 - rx0 - 0.36) / 2), a.fl + 0.33 + k * 0.5, (rz0 + rz1) / 2, 16)
  }
  rack(x1 - 0.5, x1, z0, z0 + 1.2)
  rack(x0, x0 + 0.5, -21.2, z1 - 0.02)
  // The two delivery shutters in the back wall, seen from inside: galvanised slats down in their
  // guides, the barrel's hood over them, a motor's push-button box beside each.
  for (const c of [6.9, 10.9]) {
    const sz = ZB + 0.2
    h.span(g, s.panelGrey, c - 1.6, c + 1.6, a.fl - 0.02, a.fl + 3.28, sz + 0.005, sz + 0.012)
    for (let y = 0.08; y < 3.25; y += 0.095) h.span(g, x.steel, c - 1.6, c + 1.6, a.fl + y, a.fl + y + 0.018, sz + 0.012, sz + 0.02)
    h.span(g, x.steel, c - 1.6, c + 1.6, a.fl, a.fl + 0.06, sz + 0.012, sz + 0.05)
    for (const e of [c - 1.65, c + 1.65]) h.span(g, s.charcoal, e - 0.05, e + 0.05, a.fl, a.fl + 3.3, sz, sz + 0.09)
    h.span(g, s.panelGrey, c - 1.7, c + 1.7, a.fl + 3.3, a.fl + CEIL.kitchen, sz, sz + 0.45)
    h.box(g, 0.12, 0.2, 0.08, s.panelGrey, c + 1.95, a.fl + 1.4, z0 + 0.04)
    h.box(g, 0.03, 0.03, 0.01, s.greenGlow, c + 1.95, a.fl + 1.44, z0 + 0.085)
    h.box(g, 0.03, 0.03, 0.01, s.redGlow, c + 1.95, a.fl + 1.36, z0 + 0.085)
  }
  card(a, box3(5.3, a.fl, ZB + 0.15, 8.5, a.fl + 3.3, ZB + 0.3), 'Delivery Shutters', 'Kitchen (G-15)', 'Two motorised roller shutters, 3.2 m wide, onto the service court: vegetables, milk, rice and gas cylinders come straight into the kitchen\'s receiving bay, kept clear behind the yellow line.', ['2 × 3.2 × 3.3 m', 'Galvanised steel, motorised'], 'shutters')
  // A wall clock, and the delivery bay's line on the floor before the shutters.
  clock(a, 'z', ZR, 12.0, 2.4, -1)
  for (const [u0, u1] of [[5.2, 8.6], [9.2, 12.6]]) h.span(g, s.flagSaffron, u0, u1, a.fl + 0.001, a.fl + 0.003, z0 + 0.95, z0 + 1.0)
}
