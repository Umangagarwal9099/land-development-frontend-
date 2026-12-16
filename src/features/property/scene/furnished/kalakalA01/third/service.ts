import { rectPts } from '../../kalakalHotel/lobby/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { box3, cabinetDoor, card, doorway, onWall, switchBy, toggle, visitorChair } from '../../kalakalHospital/ground/parts'
import { artwork, downlight, floorOf, pendant, tree } from '../ground/parts'
import { dryer, tap, vanity, wc } from '../ground/rooms'
import { PI, blind, facade, paint, slot, type FA } from '../first/parts'
import { CEIL, REAR, WT, X5, XG, XP, ZO, ZR1 } from '../first/plan'
import { buildElectricalRoom, buildHousekeeping } from '../first/service'
import { stool } from '../second/front'
import { DOORS3, GENTS3, LADIES3, PANTRY3, PASSAGE3, XH, XK, XLW, ZE3, ZH } from './plan'

/*
 * The third floor's back of house, behind the corridor:
 *
 *   gents       off the corridor: three walnut cubicles on the wall to HR, two urinals behind a
 *               screen, a two-basin vanity under a backlit mirror, marble to the ceiling;
 *   passage     beside the gents to the ladies' and the pantry: water, notices, recycling;
 *   ladies      behind the lift shafts: two cubicles on the north wall, a vanity facing the door;
 *   pantry      the company's own kitchen and dining room on the rear glass, in a green lacquer
 *               and travertine kitchen of its own (not the tenants' walnut below): coffee, a
 *               fridge, a larder, a dishwasher; two tables for four, a counter on the glass;
 *   electrical  and housekeeping in the north strip off the pantry, as on the floors below.
 */

const T = 0.01

/** Marble to the ceiling on a washroom's walls, the door's opening left. */
function marble(a: FA, x0: number, x1: number, z0: number, z1: number, C: number, door: { side: 'x0' | 'x1' | 'z0' | 'z1'; at: [number, number] }) {
  const { h, g, f } = a
  const y = a.fl
  const walls: ['x0' | 'x1' | 'z0' | 'z1', number, number][] = [['x0', z0, z1], ['x1', z0, z1], ['z0', x0, x1], ['z1', x0, x1]]
  for (const [side, u0, u1] of walls) {
    const spans: [number, number, number][] = door.side === side ? [[u0, door.at[0] - 0.06, 0], [door.at[1] + 0.06, u1, 0], [door.at[0] - 0.06, door.at[1] + 0.06, 2.3]] : [[u0, u1, 0]]
    for (const [a0, a1, b] of spans) {
      if (a1 - a0 < 0.01) continue
      if (side === 'x0') h.span(g, f.stone, x0, x0 + T, y + b, y + C, a0, a1)
      else if (side === 'x1') h.span(g, f.stone, x1 - T, x1, y + b, y + C, a0, a1)
      else if (side === 'z0') h.span(g, f.stone, a0, a1, y + b, y + C, z0, z0 + T)
      else h.span(g, f.stone, a0, a1, y + b, y + C, z1 - T, z1)
    }
  }
}

/** A cubicle's door: walnut on brass hinges, an engaged indicator; local +z is the room side, it swings away from it. */
function cubicleDoor(a: FA, x: number, z: number, ry: number, dw: number, name: string) {
  const g = a.h.at(x, z, ry, a.fl + 0.1)
  a.g.add(g)
  const leaf = a.h.at(0, 0, 0, 0)
  leaf.name = `door_${name}`
  leaf.userData.label = 'Cubicle'
  leaf.userData.openAngle = 1.45
  g.add(leaf)
  a.h.box(leaf, dw, 2.04, 0.03, a.f.walnut, dw / 2, 1.02, 0)
  a.h.box(leaf, 0.12, 0.02, 0.02, a.f.brass, dw - 0.1, 1.0, 0.03).userData.front = true
  a.h.box(leaf, 0.04, 0.04, 0.01, a.x.indicator, dw - 0.1, 1.12, 0.02)
}

/* ---------- the gents ---------- */

export function buildGents3(a: FA) {
  const { h, g, f, q } = a
  const y = a.fl
  const C = CEIL.wet
  const x0 = XH + WT / 2
  const x1 = XP - WT / 2
  const z0 = ZH + WT / 2
  const z1 = ZO - WT / 2
  const label = 'Gents'
  const where = `Gents · ${a.lv.word} (${a.lv.num}-WG)`
  lamp(a, 8.4, y + C - 0.3, -6.3, 6, 6, '#fff0dc')
  lamp(a, 7.6, y + C - 0.3, -4.2, 5, 6, '#fff0dc')
  lamp(a, 10.5, y + C - 0.3, -6.0, 4, 5, '#fff0dc')
  floorOf(a, a.p.wetFloor, GENTS3)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + C, a.s.ceilingPlain)
  marble(a, x0, x1, z0, z1, C, { side: 'z1', at: DOORS3.gents })
  const d = { axis: 'z' as const, at: ZO, from: DOORS3.gents[0], to: DOORS3.gents[1], into: -1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_gents`, label, glass: 'none', leaf: f.walnut, sign: [`${a.lv.num}-WG`, label] })
  switchBy(a, d, 'Gents lights')

  // Three cubicles on the wall to HR, walnut to the ceiling, each WC on the duct wall.
  const fz = z0 + 1.55
  const cw = 0.97
  const n = 3
  for (let i = 1; i <= n; i++) h.span(g, f.walnut, x0 + i * cw - 0.015, x0 + i * cw + 0.015, y + 0.1, y + C, z0, fz)
  for (let i = 0; i < n; i++) {
    const cx = x0 + (i + 0.5) * cw
    const dw = 0.64
    const d0 = cx - dw / 2
    h.span(g, f.walnut, x0 + i * cw + 0.015, d0, y + 0.1, y + C, fz - 0.015, fz + 0.015)
    h.span(g, f.walnut, d0 + dw, x0 + (i + 1) * cw - 0.015, y + 0.1, y + C, fz - 0.015, fz + 0.015)
    h.span(g, f.walnut, d0, d0 + dw, y + 2.15, y + C, fz - 0.015, fz + 0.015)
    // Hinged on its west jamb, swinging in (towards −z).
    cubicleDoor(a, d0, fz, 0, dw, `a01_${a.lv.tag}_gents_cub_${i}`)
    wc(a, cx, z0, 0, `${a.lv.tag}_gents_${i}`)
    downlight(a, cx, z0 + 0.8, y + C)
  }
  card(a, box3(x0, y, z0, x0 + n * cw, y + 2.2, fz), 'Cubicles', where, 'Floor-to-ceiling walnut cubicles, each with a wall-hung WC on a concealed cistern, a soft-close seat, a brass flush plate and paper holder, an engaged indicator on the door.', [`${n} cubicles`, 'Full-height for privacy'], `${a.lv.tag}_gents_cubicles`)

  // Two urinals on the wall to the passage behind a walnut screen.
  for (const [i, uz] of [-6.75, -6.05].entries()) {
    h.soft(g, 0.2, 0.62, 0.36, 0.09, a.x.porcelain, x1 - 0.1, y + 0.75, uz)
    h.cyl(g, 0.01, 0.01, 0.3, f.brass, x1 - 0.02, y + 1.22, uz, 8)
    if (i === 1) h.span(g, f.walnut, x1 - 0.5, x1, y + 0.45, y + 1.65, uz + 0.34, uz + 0.37)
  }
  h.span(g, f.walnut, x1 - 0.5, x1, y + 0.45, y + 1.65, -6.43, -6.4)
  card(a, box3(x1 - 0.3, y + 0.4, -7.1, x1, y + 1.3, -5.7), 'Urinals', where, 'Two waterless urinals in white vitreous china on the marble, a walnut privacy screen between them, sensor-flushed rinse.', ['Waterless, odour-sealed', 'Privacy screens'], `${a.lv.tag}_gents_urinals`)

  // The vanity on the wall to the department, the dryer by the door.
  vanity(a, `${a.lv.tag}_gents3`, { axis: 'x', face: x0 + T, n: 1, from: -5.45, to: -3.3, basins: 2 }, where)
  for (const v of [-4.9, -3.8]) downlight(a, x0 + 0.35, v, y + C)
  dryer(a, `${a.lv.tag}_gents3`, 'z', ZO, 8.55, -1)
  slot(a, 'x', x0 + 0.15, x0 + n * cw - 0.15, fz + 0.3, y + C)
  h.span(g, q.frosted, x0 + 0.6, x0 + 1.6, y + 2.2, y + 2.5, z0, z0 + 0.006)
}

/* ---------- the ladies' ---------- */

export function buildLadies3(a: FA) {
  const { h, g, f } = a
  const y = a.fl
  const C = CEIL.wet
  const x0 = XLW + WT / 2
  const x1 = X5 - WT / 2
  const z0 = ZH + WT / 2
  const z1 = ZR1 - WT / 2
  const label = 'Ladies'
  const where = `Ladies · ${a.lv.word} (${a.lv.num}-WL)`
  lamp(a, 13.6, y + C - 0.3, -6.3, 5, 5, '#fff0dc')
  lamp(a, 15.5, y + C - 0.3, -6.1, 5, 5, '#fff0dc')
  floorOf(a, a.p.wetFloor, LADIES3)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + C, a.s.ceilingPlain)
  marble(a, x0, x1, z0, z1, C, { side: 'x0', at: DOORS3.ladies })
  const d = { axis: 'x' as const, at: XLW, from: DOORS3.ladies[0], to: DOORS3.ladies[1], into: 1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_ladies`, label, glass: 'none', leaf: f.walnut, sign: [`${a.lv.num}-WL`, label] })
  switchBy(a, d, 'Ladies lights')

  // Two cubicles on the north wall, their fronts facing the room.
  const fx = x1 - 1.5
  const cw = (z1 - z0) / 2
  h.span(g, f.walnut, fx, x1, y + 0.1, y + C, z0 + cw - 0.015, z0 + cw + 0.015)
  for (let i = 0; i < 2; i++) {
    const c0 = z0 + i * cw
    const cz = c0 + cw / 2
    const dw = 0.66
    const d0 = cz - dw / 2
    h.span(g, f.walnut, fx - 0.015, fx + 0.015, y + 0.1, y + C, c0 + (i === 0 ? 0 : 0.015), d0)
    h.span(g, f.walnut, fx - 0.015, fx + 0.015, y + 0.1, y + C, d0 + dw, c0 + cw - (i === 1 ? 0 : 0.015))
    h.span(g, f.walnut, fx - 0.015, fx + 0.015, y + 2.15, y + C, d0, d0 + dw)
    // Hinged at its −z jamb, swinging in (towards +x).
    cubicleDoor(a, fx, d0, -PI / 2, dw, `a01_${a.lv.tag}_ladies_cub_${i}`)
    wc(a, x1, cz, -PI / 2, `${a.lv.tag}_ladies_${i}`)
    downlight(a, x1 - 0.8, cz, y + C)
    // A sanitary bin by each WC.
    h.soft(g, 0.16, 0.36, 0.26, 0.04, a.x.porcelain, x1 - 0.12, y + 0.18, c0 + 0.2)
  }
  card(a, box3(fx, y, z0, x1, y + 2.2, z1), 'Cubicles', where, 'Two floor-to-ceiling walnut cubicles, each with a wall-hung WC, a soft-close seat, a brass flush plate, a sanitary bin and a hook on the door.', ['2 cubicles', 'Full-height for privacy'], `${a.lv.tag}_ladies_cubicles`)

  // The vanity on the wall to the pantry, a full-length mirror by the door, the dryer.
  vanity(a, `${a.lv.tag}_ladies3`, { axis: 'z', face: z0 + T, n: 1, from: x0 + 0.12, to: fx - 0.08, basins: 2 }, where)
  h.span(g, a.lit.led, x0 + 0.5, x0 + 0.53, y + 0.3, y + 2.0, z1 - 0.03, z1 - T)
  h.span(g, f.mirror, x0 + 0.53, x0 + 1.1, y + 0.3, y + 2.0, z1 - 0.025, z1 - T)
  h.span(g, a.lit.led, x0 + 1.1, x0 + 1.13, y + 0.3, y + 2.0, z1 - 0.03, z1 - T)
  dryer(a, `${a.lv.tag}_ladies3`, 'z', ZR1, x0 + 1.55, -1)
  h.orchid(g, fx - 0.2, z0 + 0.25, y + 0.85, 0.5)
  for (const u of [13.2, 14.1]) downlight(a, u, z0 + 0.35, y + C)
}

/* ---------- the passage and the pantry ---------- */

export function buildPantry3(a: FA) {
  const { h, g, f, p, q, s, x: m } = a
  const y = a.fl
  const C = CEIL.room
  const x0 = XK + WT / 2
  const x1 = X5 - WT / 2
  const kz = ZH - WT / 2
  const xp = XP + WT / 2
  const xg = XG - WT / 2
  const xl = XLW - WT / 2
  const zo = ZO - WT / 2
  const zr = ZR1 - WT / 2
  const where = `Pantry · ${a.lv.word} (${a.lv.num}-PN)`
  lamp(a, 13.0, y + 2.35, -8.6, 5, 7, '#fff1de')
  lamp(a, 13.6, y + 2.35, -10.0, 5, 8, '#fff1de')
  lamp(a, 15.3, y + 2.35, -11.0, 4, 7, '#fff1de')
  lamp(a, 11.9, y + 2.3, -5.2, 4, 6, '#fff1de')

  // The shell: limestone from the corridor down the passage, travertine-toned oak in the pantry.
  floorOf(a, q.limestone, ...PASSAGE3)
  floorOf(a, q.oak, PANTRY3)
  h.plate(g, [[xg, zo], [xp, zo], [xp, ZH + WT / 2], [xl, ZH + WT / 2], [xl, zr], [xg, zr]], [], y + C, f.ceiling)
  h.plate(g, rectPts(x0, x1, REAR, kz), [], y + C, f.ceiling)
  facade(a, 'z', REAR, x0, x1, C, 1)
  blind(a, `${a.lv.tag}_pantry`, 'z', REAR, x0 + 0.05, x1 - 0.05, C, 1)
  paint(a, 'x', x0, REAR, kz, C, 1, q.paintLinen)
  paint(a, 'z', kz, x0, DOORS3.pantry[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'x', x1, REAR, DOORS3.housekeeping[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'x', x1, DOORS3.housekeeping[1] + 0.06, DOORS3.electrical[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'x', x1, DOORS3.electrical[1] + 0.06, kz, C, -1, q.paintLinen)
  // The passage: linen on its walls, the doors to the pantry and the ladies'.
  paint(a, 'x', xp, ZH + WT / 2, zo, C, 1, q.paintLinen)
  paint(a, 'x', xg, zr, zo, C, -1, q.paintLinen)
  paint(a, 'z', zr, xg, xl, C, -1, q.paintLinen)
  paint(a, 'x', xl, ZH + WT / 2, DOORS3.ladies[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'x', xl, DOORS3.ladies[1] + 0.06, zr, C, -1, q.paintLinen)
  paint(a, 'z', ZH + WT / 2, xp, DOORS3.pantry[0] - 0.06, C, 1, q.paintLinen)
  paint(a, 'z', ZH + WT / 2, DOORS3.pantry[1] + 0.06, xl, C, 1, q.paintLinen)
  const pd = { axis: 'z' as const, at: ZH, from: DOORS3.pantry[0], to: DOORS3.pantry[1], into: -1 as const }
  doorway(a, { ...pd, name: `a01_${a.lv.tag}_pantry`, label: 'Pantry', glass: 'vision', leaf: s.oak, sign: [`${a.lv.num}-PN`, 'Pantry'] })
  switchBy(a, pd, 'Lights')
  for (const [u, v] of [[11.85, -3.9], [11.85, -5.5], [12.0, -6.6]]) downlight(a, u, v, y + C)
  for (const [u, v] of [[12.1, -8.4], [16.0, -9.0], [12.1, -11.6], [16.0, -11.7]]) downlight(a, u, v, y + C)
  slot(a, 'x', 12.85, 15.25, kz - 0.75, y + C)

  // The kitchen on the wall to the washrooms: green lacquer under travertine, a brass rail.
  const kx0 = 12.75
  const kx1 = 14.75
  const front = kz - 0.6
  h.span(g, f.bronze, kx0, kx1, y, y + 0.1, front + 0.06, kz)
  h.span(g, q.lacquerGreen, kx0, kx1, y + 0.1, y + 0.87, front + 0.02, kz)
  h.span(g, f.travertine, kx0 - 0.01, kx1, y + 0.87, y + 0.91, front - 0.02, kz)
  h.span(g, f.travertine, kx0, kx1, y + 0.91, y + 1.5, kz + 0.012 - 0.024, kz)
  const bays = Math.floor((kx1 - kx0) / 0.5)
  const bw = (kx1 - kx0) / bays
  for (let i = 0; i < bays; i++) {
    const left = i % 2 === 0
    const u0 = kx0 + i * bw
    cabinetDoor(a, g, `a01_${a.lv.tag}_pantry_base_${i}`, i === 1 ? 'Dishwasher' : 'Cupboard', [left ? u0 + 0.003 : u0 + bw - 0.003, y + 0.12, front + 0.018], left ? [1, 0] : [-1, 0], [0, -1], bw - 0.006, 0.72, q.lacquerGreen)
    h.span(g, f.brass, u0 + 0.06, u0 + bw - 0.06, y + 0.8, y + 0.815, front + 0.005, front + 0.018)
  }
  // Open oak shelves over the splash instead of wall units: cups, glasses, jars.
  for (const sy of [1.62, 1.98]) {
    h.span(g, s.oak, kx0 + 0.05, kx1 - 0.05, y + sy, y + sy + 0.035, kz - 0.26, kz)
    h.span(g, a.lit.led, kx0 + 0.08, kx1 - 0.08, y + sy - 0.005, y + sy, kz - 0.22, kz - 0.2)
    for (let i = 0; i < 9; i++) {
      const ux = kx0 + 0.2 + i * 0.2
      if (sy < 1.8) h.cyl(g, 0.04, 0.035, 0.09, i % 3 === 1 ? f.ceramicDark : f.ceramic, ux, y + sy + 0.08, kz - 0.13, 14)
      else if (i % 2 === 0) h.cyl(g, 0.045, 0.045, 0.16, m.blackGlass, ux, y + sy + 0.115, kz - 0.13, 14)
    }
  }
  h.span(g, f.travertine, kx0, kx1, y + 2.3, y + C, kz - 0.03, kz)
  // The sink, its tap; the coffee machine and its grinder; the kettle.
  const sx = 14.15
  h.span(g, m.steel, sx - 0.3, sx + 0.3, y + 0.905, y + 0.915, kz - 0.5, kz - 0.12)
  h.span(g, m.steelDark, sx - 0.26, sx + 0.26, y + 0.91, y + 0.916, kz - 0.46, kz - 0.16)
  tap(a, `a01_${a.lv.tag}_pantry3_tap`, sx, kz - 0.06, y + 0.91, 0)
  const cx = 13.15
  h.box(g, 0.4, 0.44, 0.42, m.steel, cx, y + 1.13, kz - 0.28)
  h.box(g, 0.3, 0.1, 0.005, m.blackGlass, cx, y + 1.28, kz - 0.493)
  h.box(g, 0.16, 0.05, 0.12, m.blackGlass, cx, y + 0.94, kz - 0.4)
  h.cyl(g, 0.07, 0.06, 0.3, m.blackGlass, cx + 0.33, y + 1.06, kz - 0.25, 18)
  h.cyl(g, 0.075, 0.085, 0.22, m.steel, 12.88, y + 1.02, kz - 0.38, 18)
  const coffee = card(a, box3(cx - 0.22, y + 0.9, kz - 0.5, cx + 0.45, y + 1.4, kz - 0.06), 'Coffee Bar', where, 'An espresso machine with its own grinder, plumbed in, and a kettle for tea: Halcyon\'s own coffee, a Chikmagalur single estate roasted for the office every fortnight.', ['Dual boiler, plumbed', 'Fresh milk, oat on request'], `${a.lv.tag}_pantry3_coffee`)
  coffee.userData.info.choices = { label: 'Make', options: ['Cortado', 'Flat white', 'Long black', 'Filter kaapi', 'Green tea'] }
  coffee.userData.info.action = { label: 'Make it', run: (c: string | null) => `${c ?? 'Cortado'} coming up — about a minute. Cups on the shelf above.` }
  // The tall unit (fridge, then a larder with the microwave), the electrical room's door clear beside it.
  const tx0 = kx1 + 0.02
  const tx1 = 15.4
  h.span(g, q.lacquerGreen, tx0, tx1, y, y + 2.3, kz - 0.65, kz)
  h.span(g, m.blackGlass, tx0 + 0.05, tx1 - 0.05, y + 1.3, y + 1.62, kz - 0.653, kz - 0.65)
  cabinetDoor(a, g, `a01_${a.lv.tag}_pantry3_fridge`, 'Fridge', [tx0 + 0.005, y + 0.05, kz - 0.653], [1, 0], [0, -1], tx1 - tx0 - 0.01, 1.2, q.lacquerGreen)
  cabinetDoor(a, g, `a01_${a.lv.tag}_pantry3_larder`, 'Larder', [tx1 - 0.005, y + 1.68, kz - 0.653], [-1, 0], [0, -1], tx1 - tx0 - 0.01, 0.58, q.lacquerGreen)
  h.span(g, f.brass, tx0 + 0.05, tx0 + 0.07, y + 0.6, y + 1.05, kz - 0.68, kz - 0.653)
  card(a, box3(kx0, y, front, tx1, y + 2.3, kz), 'Pantry Kitchen', where, 'Halcyon\'s own kitchen: deep green lacquer under a honed travertine top and splash, brass pulls and plinth, open oak shelves of cups and jars lit from beneath, a sink with filtered water and a dishwasher, the coffee bar, a fridge and a larder with the microwave.', ['Filtered hot and cold water', 'Dishwasher, fridge, microwave'], `${a.lv.tag}_pantry3_kitchen`)

  // Two oak tables for four under pendants.
  for (const tx of [12.7, 14.55]) {
    const tz = -9.9
    h.soft(g, 1.3, 0.04, 0.8, 0.01, s.oak, tx, y + 0.74, tz)
    h.span(g, f.bronze, tx - 0.04, tx + 0.04, y + 0.02, y + 0.72, tz - 0.04, tz + 0.04)
    h.cyl(g, 0.3, 0.32, 0.02, f.bronze, tx, y + 0.01, tz, 28)
    for (const ox of [-0.32, 0.32]) {
      visitorChair(a, g, tx + ox, tz - 0.62, 0, q.feltSage)
      visitorChair(a, g, tx + ox, tz + 0.62, PI, q.feltSage)
    }
    pendant(a, tx, tz, C, 1.05, 0.2)
  }
  h.cyl(g, 0.12, 0.1, 0.012, f.ceramic, 12.45, y + 0.766, -9.75, 20)
  for (const [i, [ux, uz]] of [[12.43, -9.72], [12.5, -9.78], [12.46, -9.68]].entries()) h.sphere(g, 0.04, [m.produceRed, p.yellow, m.produceRed][i], ux, y + 0.8, uz)
  h.cyl(g, 0.04, 0.035, 0.09, f.ceramic, 14.8, y + 0.805, -10.05, 14)
  h.books(g, 14.3, -9.8, y + 0.76, 2)

  // The counter on the glass with five stools.
  h.span(g, f.travertine, x0 + 0.15, x1 - 0.15, y + 1.03, y + 1.07, REAR + 0.02, REAR + 0.47)
  for (const ux of [x0 + 0.35, x1 - 0.35]) h.span(g, f.bronze, ux - 0.02, ux + 0.02, y, y + 1.03, REAR + 0.2, REAR + 0.24)
  h.span(g, f.bronze, x0 + 0.15, x1 - 0.15, y + 0.25, y + 0.27, REAR + 0.4, REAR + 0.43)
  for (let i = 0; i < 5; i++) stool(a, g, 12.3 + i * 0.85, REAR + 0.8, p.leatherCognac, 0.76)
  const bo = card(a, box3(x0, y, REAR, x1, y + 1.07, -9.0), 'Dining', where, 'Where Halcyon eats together: two oak tables for four on bronze pedestals under pendants, a travertine counter along the rear glass looking over the hills, five stools.', ['Seats 13', 'Lunch delivered at 13:00'], `${a.lv.tag}_pantry3_dining`)
  bo.userData.info.choices = { label: 'Order lunch', options: ['Thali', 'Salad bowl', 'Sandwich'] }
  bo.userData.info.action = { label: 'Order', run: (v: string | null) => `${v ?? 'Thali'} ordered for 13:00 — it will be on the counter with your name.` }
  artwork(a, p.art[0], 'x', XK, -9.9, 1.65, 1.2, 0.8, 1)
  tree(a, 12.0, -8.3, 1.5, 105)

  // The passage: a water dispenser, recycling, a noticeboard.
  const wd = h.at(xp + 0.2, -5.6, PI / 2, y)
  g.add(wd)
  h.box(wd, 0.34, 1.05, 0.36, a.s.white, 0, 0.525, 0)
  h.box(wd, 0.26, 0.16, 0.005, m.blackGlass, 0, 0.92, 0.181)
  h.box(wd, 0.2, 0.02, 0.12, m.steelDark, 0, 0.55, 0.12)
  const water = toggle(g, `a01_${a.lv.tag}_water3`, 'Water dispenser', false, () => {})
  water.position.set(xp + 0.39, y + 0.75, -5.6)
  h.box(water, 0.02, 0.06, 0.06, m.chrome, 0, 0, 0).userData.front = true
  const stream = h.cyl(water, 0.004, 0.005, 0.16, m.water, 0.03, -0.11, 0, 8)
  stream.visible = false
  water.userData.toggle = (on: boolean) => (stream.visible = on)
  card(a, box3(xp, y, -5.8, xp + 0.4, y + 1.1, -5.4), 'Water Dispenser', where, 'Filtered, chilled and hot water. Tap the spout to fill a glass.', ['RO + UV filtered', 'Hot, cold, ambient'], `${a.lv.tag}_water3`)
  const bins: [number, typeof p.binGreen][] = [[-4.55, p.binGreen], [-4.15, p.binBlue], [-3.75, p.binGrey]]
  for (const [bz, bm] of bins) {
    h.span(g, bm, xp + 0.02, xp + 0.38, y, y + 0.72, bz - 0.18, bz + 0.18)
    h.span(g, s.charcoal, xp + 0.02, xp + 0.38, y + 0.72, y + 0.74, bz - 0.18, bz + 0.18)
  }
  onWall(a, q.cork, 'x', xg + WT / 2, -4.0, 1.55, 1.0, 0.7, -1, 0.02)
}

/* ---------- the north strip ---------- */

const STRIP3 = { ze: ZE3, electrical: DOORS3.electrical, housekeeping: DOORS3.housekeeping, boards: ['Front of house', 'Open offices', 'Executive', 'Pantry & services'] }

export function buildElectrical3(a: FA) {
  buildElectricalRoom(a, STRIP3)
}

export function buildHousekeeping3(a: FA) {
  buildHousekeeping(a, STRIP3)
}
