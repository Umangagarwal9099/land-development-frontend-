import type { Point2 } from '../../../../../../api/types'
import { box3, cabinetDoor, card, doorway, onWall, switchBy, toggle, visitorChair } from '../../kalakalHospital/ground/parts'
import { artwork, downlight, floorOf, pendant, tree } from '../ground/parts'
import { tap } from '../ground/rooms'
import { PI, blind, facade, lamps, paint, slot, type FA } from './parts'
import { STAIR } from '../plan'
import { ALCOVE, CEIL, DOORS, ELECTRICAL, HOUSEKEEPING, NORTH, PANTRY, PASSAGE, REAR, WT, X4, X5, XG, XN, XP, ZE, ZN, ZO, ZR1 } from './plan'

/*
 * The back of the floor, beside the core:
 *
 *   pantry        the tenants' shared pantry and break-out: a passage from the corridor, a walnut
 *                 and quartz kitchen on the shaft wall (fridge, sink, bean-to-cup coffee, a
 *                 microwave, wall cupboards that open), an island with stools under a light slot,
 *                 two dining tables under pendants, a counter along the rear glass;
 *   electrical    the floor's electrical and data room off the pantry: the tenants' distribution
 *                 boards and meters, the floor's network racks on UPS, cable ladder over;
 *   housekeeping  the floor's cleaning store: a mop sink, shelving, the trolley.
 */

/** A service room's linear battens, on its circuit. */
export function battens(a: FA, pts: [number, number][], ceil: number, along: 'x' | 'z' = 'x') {
  const { h, g } = a
  const y = a.fl + ceil
  for (const [lx, lz] of pts) {
    const [u0, u1, v0, v1] = along === 'x' ? [lx - 0.6, lx + 0.6, lz - 0.06, lz + 0.06] : [lx - 0.06, lx + 0.06, lz - 0.6, lz + 0.6]
    h.span(g, a.s.white, u0, u1, y - 0.05, y, v0, v1)
    h.span(g, a.panel, u0 + 0.02, u1 - 0.02, y - 0.054, y - 0.05, v0 + 0.02, v1 - 0.02)
  }
}

/** A bar stool: a bronze ring and column, a round leather seat at 750 mm. */
function stool(a: FA, x: number, z: number) {
  const { h, g, f, p } = a
  h.cyl(g, 0.2, 0.21, 0.015, f.bronze, x, a.fl + 0.008, z, 24)
  h.cyl(g, 0.022, 0.022, 0.72, f.bronze, x, a.fl + 0.37, z, 10)
  h.cyl(g, 0.17, 0.17, 0.014, f.bronze, x, a.fl + 0.3, z, 24)
  h.soft(g, 0.36, 0.06, 0.36, 0.03, p.leatherCognac, x, a.fl + 0.76, z)
}

/* ---------- the pantry ---------- */

export function buildPantry(a: FA) {
  const { h, g, f, p, q, s, x: m } = a
  const y = a.fl
  const C = CEIL.room
  const x0 = X4 + WT / 2
  const x1 = X5 - WT / 2
  const kz = ZR1 - WT / 2
  const xp = XP + WT / 2
  const xg = XG - WT / 2
  const zo = ZO - WT / 2
  const zn = ZN + WT / 2

  // The shell: limestone through the passage into the pantry, one ceiling over both.
  floorOf(a, q.limestone, PANTRY, PASSAGE, ALCOVE)
  const outline: Point2[] = [[x0, REAR], [x1, REAR], [x1, kz], [xg, kz], [xg, zo], [xp, zo], [xp, zn], [x0, zn]]
  h.plate(g, outline, [], y + C, f.ceiling)
  facade(a, 'z', REAR, x0, x1, C, 1)
  blind(a, `a01_${a.lv.tag}_pantry`, 'z', REAR, x0 + 0.05, x1 - 0.05, C, 1)
  paint(a, 'x', x0, REAR, zn, C, 1, q.paintOlive)
  paint(a, 'z', zn, xp, x0, C, 1, q.paintOlive)
  paint(a, 'x', xp, zn, zo, C, 1, q.paintLinen)
  paint(a, 'x', xg, kz, zo, C, -1, q.paintLinen)
  paint(a, 'x', x1, REAR, DOORS.housekeeping[0] - 0.06, C, -1, q.paintOlive)
  paint(a, 'x', x1, DOORS.housekeeping[1] + 0.06, DOORS.electrical[0] - 0.06, C, -1, q.paintOlive)
  paint(a, 'x', x1, DOORS.electrical[1] + 0.06, kz, C, -1, q.paintOlive)
  lamps(a, [[13.4, -6.6], [14.0, -9.8], [14.2, -11.2]], C, 5, 8)
  // The switch after the lamps: it takes their full brightness from them as it is made.
  switchBy(a, { axis: 'z', at: ZO, from: DOORS.pantry[0], to: DOORS.pantry[1], into: -1, hingeAtEnd: true }, 'Lights')
  slot(a, 'x', 12.9, 15.5, -7.15, y + C)
  for (const [u, v] of [[11.8, -4.0], [11.8, -5.4], [13.0, -5.45], [14.4, -5.45], [15.8, -5.45]]) downlight(a, u, v, y + C)

  // The kitchen on the shaft wall: walnut base and wall units, quartz top and splash.
  const kx0 = xg + 0.1
  const kx1 = 14.85
  const front = kz - 0.6
  h.span(g, s.charcoal, kx0, kx1, y, y + 0.1, front + 0.06, kz)
  h.span(g, f.walnut, kx0, kx1, y + 0.1, y + 0.87, front + 0.02, kz)
  h.span(g, p.quartz, kx0 - 0.01, kx1, y + 0.87, y + 0.9, front - 0.02, kz)
  h.span(g, p.quartz, kx0, x1, y + 0.9, y + 1.5, kz - 0.012, kz)
  const bays = Math.floor((kx1 - kx0) / 0.6)
  const bw = (kx1 - kx0) / bays
  for (let i = 0; i < bays; i++) {
    const left = i % 2 === 0
    const u0 = kx0 + i * bw
    cabinetDoor(a, g, `a01_${a.lv.tag}_pantry_base_${i}`, 'Cupboard', [left ? u0 + 0.003 : u0 + bw - 0.003, y + 0.12, front + 0.018], left ? [1, 0] : [-1, 0], [0, -1], bw - 0.006, 0.72, f.walnut)
  }
  // Wall units, lit underneath.
  h.span(g, f.walnut, kx0, kx1, y + 1.5, y + 2.25, kz - 0.35, kz)
  for (let i = 0; i < bays; i++) {
    const left = i % 2 === 0
    const u0 = kx0 + i * bw
    cabinetDoor(a, g, `a01_${a.lv.tag}_pantry_wall_${i}`, 'Wall cupboard', [left ? u0 + 0.003 : u0 + bw - 0.003, y + 1.51, kz - 0.352], left ? [1, 0] : [-1, 0], [0, -1], bw - 0.006, 0.73, f.walnut)
  }
  h.span(g, a.lit.led, kx0 + 0.02, kx1 - 0.02, y + 1.49, y + 1.5, kz - 0.3, kz - 0.28)
  h.span(g, f.walnut, kx0, x1, y + 2.25, y + C, kz - 0.36, kz)
  // The sink and its tap.
  const sx = 13.85
  h.span(g, m.steel, sx - 0.3, sx + 0.3, y + 0.89, y + 0.905, kz - 0.5, kz - 0.12)
  h.span(g, m.steelDark, sx - 0.26, sx + 0.26, y + 0.9, y + 0.906, kz - 0.46, kz - 0.16)
  tap(a, `a01_${a.lv.tag}_pantry_tap`, sx, kz - 0.06, y + 0.9, 0)
  // The coffee machine, a kettle, cups on a tray.
  const cx = 12.95
  h.box(g, 0.36, 0.48, 0.44, m.steel, cx, y + 1.14, kz - 0.28)
  h.box(g, 0.32, 0.12, 0.005, m.blackGlass, cx, y + 1.3, kz - 0.503)
  h.box(g, 0.16, 0.06, 0.12, m.blackGlass, cx, y + 0.94, kz - 0.4)
  h.cyl(g, 0.075, 0.085, 0.22, m.steel, 12.5, y + 1.01, kz - 0.3, 18)
  for (const [i, ux] of [13.3, 13.42, 13.54].entries()) h.cyl(g, 0.04, 0.035, 0.09, i === 1 ? f.ceramicDark : f.ceramic, ux, y + 0.945, kz - 0.35, 14)
  const coffee = card(a, box3(cx - 0.2, y + 0.9, kz - 0.5, cx + 0.2, y + 1.4, kz - 0.06), 'Coffee Machine', `Pantry · ${a.lv.word}`, 'A plumbed-in bean-to-cup machine for the floor: two grinders (a house blend and a single-origin), fresh milk from its own fridge, a hot-water spout for tea. Free for every tenant\'s team and their guests.', ['Two bean hoppers', 'Fresh milk, oat on request', 'Plumbed in'], `${a.lv.tag}_coffee`)
  coffee.userData.info.choices = { label: 'Make', options: ['Flat white', 'Cappuccino', 'Americano', 'Masala chai'] }
  coffee.userData.info.action = { label: 'Make it', run: (c: string | null) => `${c ?? 'Flat white'} on its way — about 40 seconds. Cups are on the tray to the right.` }
  // A tall unit: the microwave and an oven at eye height, larders above and below.
  const tx0 = kx1 + 0.02
  const tx1 = tx0 + 0.62
  h.span(g, f.walnut, tx0, tx1, y, y + 2.25, kz - 0.62, kz)
  h.span(g, m.blackGlass, tx0 + 0.04, tx1 - 0.04, y + 1.05, y + 1.42, kz - 0.623, kz - 0.62)
  h.span(g, m.blackGlass, tx0 + 0.04, tx1 - 0.04, y + 1.46, y + 1.8, kz - 0.623, kz - 0.62)
  h.span(g, m.steel, tx0 + 0.08, tx1 - 0.08, y + 1.4, y + 1.41, kz - 0.64, kz - 0.623)
  cabinetDoor(a, g, `a01_${a.lv.tag}_pantry_larder`, 'Larder', [tx0 + 0.005, y + 0.1, kz - 0.618], [1, 0], [0, -1], 0.61, 0.9, f.walnut)
  // The tall fridge at the end, its door opens.
  const fx0 = tx1 + 0.02
  h.span(g, m.steel, fx0, x1 - 0.02, y, y + 2.0, kz - 0.68, kz)
  cabinetDoor(a, g, `a01_${a.lv.tag}_pantry_fridge`, 'Fridge', [x1 - 0.025, y + 0.05, kz - 0.683], [-1, 0], [0, -1], x1 - 0.045 - fx0, 1.9, m.steel)
  h.span(g, f.walnut, fx0, x1, y + 2.0, y + 2.25, kz - 0.62, kz)
  card(a, box3(kx0, y, front, x1, y + 2.25, kz), 'Pantry Kitchen', `Pantry · ${a.lv.word}`, 'The tenants\' kitchen: walnut units with a white quartz top and splash, an undermount sink with a filtered-water tap, the coffee machine, a microwave and oven in the tall unit, a full-height fridge. Housekeeping clears it twice a day.', ['Filtered hot and cold water', 'Dishwasher under the sink', 'Shared by all four suites'], `${a.lv.tag}_pantry_kitchen`)

  // The island: quartz on walnut, four stools on its far side.
  const iz = -7.15
  h.span(g, s.charcoal, 13.05, 15.35, y, y + 0.08, iz - 0.38, iz + 0.38)
  h.span(g, f.walnut, 13.0, 15.4, y + 0.08, y + 0.9, iz - 0.42, iz + 0.42)
  h.soft(g, 2.6, 0.04, 1.0, 0.01, p.quartz, 14.2, y + 0.92, iz - 0.04)
  for (const ux of [13.3, 13.95, 14.6, 15.25]) stool(a, ux, iz - 0.78)
  h.cyl(g, 0.16, 0.12, 0.07, f.ceramic, 14.0, y + 0.975, iz + 0.15, 24)
  for (const [i, [ux, uz]] of [[13.95, iz + 0.12], [14.05, iz + 0.18], [14.0, iz + 0.08]].entries()) h.sphere(g, 0.04, [m.produceRed, p.yellow, m.produceRed][i], ux, y + 1.0 + i * 0.02, uz)
  h.orchid(g, 14.95, iz + 0.15, y + 0.94, 0.6)

  // Two dining tables under pendants.
  for (const tx of [12.95, 14.75]) {
    const tz = -9.75
    h.soft(g, 1.3, 0.04, 0.8, 0.01, s.oak, tx, y + 0.74, tz)
    for (const sx2 of [-1, 1]) {
      h.span(g, p.blackSteel, tx + sx2 * 0.55 - 0.02, tx + sx2 * 0.55 + 0.02, y, y + 0.72, tz - 0.32, tz - 0.28)
      h.span(g, p.blackSteel, tx + sx2 * 0.55 - 0.02, tx + sx2 * 0.55 + 0.02, y, y + 0.72, tz + 0.28, tz + 0.32)
      h.span(g, p.blackSteel, tx + sx2 * 0.55 - 0.02, tx + sx2 * 0.55 + 0.02, y + 0.68, y + 0.72, tz - 0.32, tz + 0.32)
    }
    for (const ox of [-0.32, 0.32]) {
      visitorChair(a, g, tx + ox, tz - 0.62, 0, p.woolCamel)
      visitorChair(a, g, tx + ox, tz + 0.62, PI, p.woolCamel)
    }
    pendant(a, tx, tz, C, 1.05, 0.2)
  }
  h.cyl(g, 0.12, 0.1, 0.012, f.ceramic, 12.7, y + 0.766, -9.6, 20)
  h.cyl(g, 0.04, 0.035, 0.09, f.ceramic, 12.9, y + 0.805, -9.95, 14)
  h.books(g, 14.95, -9.6, y + 0.76, 2)

  // The counter along the glass, five stools.
  h.span(g, s.oak, x0 + 0.15, x1 - 0.15, y + 1.03, y + 1.07, REAR + 0.02, REAR + 0.47)
  for (const ux of [x0 + 0.35, x1 - 0.35]) h.span(g, p.blackSteel, ux - 0.02, ux + 0.02, y, y + 1.03, REAR + 0.2, REAR + 0.24)
  h.span(g, p.blackSteel, x0 + 0.15, x1 - 0.15, y + 0.25, y + 0.27, REAR + 0.4, REAR + 0.43)
  for (let i = 0; i < 5; i++) stool(a, 12.45 + i * 0.85, REAR + 0.8)
  card(a, box3(12.0, y, REAR, 16.1, y + 1.07, -9.0), 'Break-out', `Pantry · ${a.lv.word}`, 'Where the floor eats and meets: two oak tables for four under pendants, a counter along the rear glass looking over the hills, the island for a quick coffee. Shared by all four suites.', ['Seats 17', 'Wi-Fi, power at the counter'], `${a.lv.tag}_breakout`)

  // The passage: water, notices and the recycling, a plant at the turn.
  const wd = h.at(xp + 0.2, -5.45, PI / 2, y)
  g.add(wd)
  h.box(wd, 0.34, 1.05, 0.36, a.s.white, 0, 0.525, 0)
  h.box(wd, 0.26, 0.16, 0.005, m.blackGlass, 0, 0.92, 0.181)
  h.box(wd, 0.2, 0.02, 0.12, m.steelDark, 0, 0.55, 0.12)
  const water = toggle(g, `a01_${a.lv.tag}_water`, 'Water dispenser', false, () => {})
  water.position.set(xp + 0.2 + 0.19, y + 0.75, -5.45)
  h.box(water, 0.02, 0.06, 0.06, m.chrome, 0, 0, 0).userData.front = true
  const stream = h.cyl(water, 0.004, 0.005, 0.16, m.water, 0.03, -0.11, 0, 8)
  stream.visible = false
  water.userData.toggle = (on: boolean) => (stream.visible = on)
  card(a, box3(xp, y, -5.65, xp + 0.4, y + 1.1, -5.25), 'Water Dispenser', `Pantry · ${a.lv.word}`, 'Filtered, chilled and hot water on the way in. Tap the spout to fill a glass.', ['RO + UV filtered', 'Hot, cold, ambient'], `${a.lv.tag}_water`)
  const bins: [number, typeof p.binGreen][] = [[-4.35, p.binGreen], [-3.95, p.binBlue], [-3.55, p.binGrey]]
  for (const [bz, bm] of bins) {
    h.span(g, bm, xp + 0.02, xp + 0.38, y, y + 0.72, bz - 0.18, bz + 0.18)
    h.span(g, s.charcoal, xp + 0.02, xp + 0.38, y + 0.72, y + 0.74, bz - 0.18, bz + 0.18)
  }
  onWall(a, q.cork, 'x', xg + WT / 2, -4.0, 1.55, 1.0, 0.7, -1, 0.02)
  artwork(a, p.art[2], 'x', X4, -8.4, 1.6, 1.1, 0.8, 1)
  tree(a, 12.15, -11.45, 1.5, 71)
  void ZE
}

/* ---------- the electrical and data room ---------- */

/** Where the north strip is divided and its doors are: the first floor's by default (the third's differ). */
export interface NorthStrip {
  ze: number
  electrical: [number, number]
  housekeeping: [number, number]
  /** Who each of the four distribution boards serves. */
  boards?: string[]
  /** Where the room's ceiling battens go, when the strip's split leaves the defaults outside it. */
  lights?: [number, number][]
}
const STRIP: NorthStrip = { ze: ZE, electrical: DOORS.electrical, housekeeping: DOORS.housekeeping }

export function buildElectricalRoom(a: FA, ns: NorthStrip = STRIP) {
  const { h, g, p, s, x: m } = a
  const y = a.fl
  const C = CEIL.service
  const ex0 = X5 + WT / 2
  const ez0 = ns.ze + WT / 2
  const nx = XN + WT / 2
  const kz = ZR1 - WT / 2
  const ez1 = STAIR.z0 - 0.1
  floorOf(a, p.epoxy, ...(ns === STRIP ? ELECTRICAL : [{ ...ELECTRICAL[0], z0: ns.ze }, ELECTRICAL[1]]))
  h.plate(g, [[ex0, ez0], [NORTH, ez0], [NORTH, ez1], [nx, ez1], [nx, kz], [ex0, kz]], [], y + C, p.concrete)
  const bl: [number, number][] = ns.lights ?? (ns === STRIP ? [[18.2, -6.0], [18.4, -3.3]] : [[18.2, -7.9], [18.2, -5.6], [18.4, -3.3]])
  battens(a, bl, C)
  lamps(a, bl, C, 5, 8)
  facade(a, 'x', NORTH, ez0, ez1, C, -1)
  blind(a, `a01_${a.lv.tag}_electrical`, 'x', NORTH, ez0 + 0.05, ez1 - 0.05, C, -1, true)
  for (const [ax, at, u0, u1, n] of [['z', ez0 - WT / 2, ex0, NORTH, 1], ['x', ex0 - WT / 2, ez0, kz, 1], ['x', nx - WT / 2, kz, ez1, 1], ['z', kz + WT / 2, ex0, nx, -1]] as const) paint(a, ax, at, u0, u1, C, n, p.paintWarm)
  const d = { axis: 'x' as const, at: X5, from: ns.electrical[0], to: ns.electrical[1], into: 1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_electrical`, label: 'Electrical & data room', glass: 'none', leaf: p.gunmetal, sign: [`${a.lv.num}-ED`, 'Electrical · Data'] })
  switchBy(a, d, 'Lights')

  // The tenants' boards on the partition to housekeeping: a meter panel and four DBs.
  const pz = ez0 + 0.3
  for (let i = 0; i < 4; i++) {
    const px0 = 17.45 + i * 0.58
    h.span(g, s.panelGrey, px0, px0 + 0.55, y + 0.5, y + 1.9, ez0, pz)
    h.span(g, s.greenGlow, px0 + 0.06, px0 + 0.12, y + 1.8, y + 1.83, pz, pz + 0.005)
    onWall(a, s.charcoal, 'z', ez0 - WT / 2, px0 + 0.275, 1.98, 0.3, 0.05, 1, 0.31)
    cabinetDoor(a, g, `a01_${a.lv.tag}_db_${i}`, ns.boards ? `Distribution board · ${ns.boards[i]}` : `Distribution board · Suite ${a.lv.tenants[i].num}`, [px0 + 0.005, y + 0.52, pz + 0.003], [1, 0], [0, 1], 0.54, 1.36, s.panelGrey)
  }
  h.span(g, m.rubber, 17.4, 19.8, y, y + 0.012, pz + 0.05, pz + 1.0)
  card(a, box3(17.45, y, ez0, 19.75, y + 2.0, pz), 'Distribution Boards', `Electrical · Data (${a.lv.num}-ED)`, ns.boards ? `${a.lv.word}'s power: a rising-main tap-off, the floor's energy meters, and a board for each part of the floor — ${ns.boards.join(', ')} — each sub-metered. Each board's door opens.` : `${a.lv.word}'s power: a rising-main tap-off, the floor's energy meters, and a board for each suite with its own sub-meter, so each tenant pays for what it uses. Each board's door opens.`, [ns.boards ? 'Four area DBs, one landlord DB' : 'Four tenant DBs, one landlord DB', 'Smart sub-meters on the BMS', 'Locked; engineers only'], `${a.lv.tag}_db`)

  // The floor's network racks on the shaft wall, their doors open; the UPS beside them.
  for (let i = 0; i < 2; i++) {
    const rz0 = -4.55 + i * 0.66
    const rx1 = nx + 1.08
    h.span(g, p.rackBlack, nx + 0.02, rx1, y, y + 2.0, rz0, rz0 + 0.6)
    for (let u = 0; u < 13; u++) {
      const uy = y + 0.15 + u * 0.13
      h.span(g, m.steelDark, rx1 - 0.04, rx1 - 0.01, uy, uy + 0.09, rz0 + 0.04, rz0 + 0.56)
      for (let k = 0; k < 6; k++) h.span(g, (u + k + i) % 5 === 0 ? p.ledAmber : p.ledBlue, rx1 - 0.012, rx1 - 0.006, uy + 0.03, uy + 0.045, rz0 + 0.07 + k * 0.08, rz0 + 0.085 + k * 0.08)
    }
    cabinetDoor(a, g, `a01_${a.lv.tag}_rack_${i}`, 'Rack door', [rx1 + 0.004, y + 0.02, rz0 + 0.005], [0, 1], [1, 0], 0.59, 1.96, p.tinted)
  }
  h.span(g, s.panelGrey, nx + 0.02, nx + 0.8, y, y + 1.4, -3.1, -2.45)
  h.span(g, s.greenGlow, nx + 0.8, nx + 0.805, y + 1.2, y + 1.23, -2.9, -2.8)
  h.span(g, s.cableTray, nx + 0.1, nx + 0.5, y + 2.25, y + 2.3, -4.8, -1.8)
  h.span(g, s.cableTray, ex0 + 0.1, NORTH - 0.1, y + 2.25, y + 2.3, ez0 + 0.1, ez0 + 0.5)
  h.cyl(g, 0.1, 0.1, 0.55, m.produceRed, NORTH - 0.2, y + 0.4, -2.0, 16)
  onWall(a, s.exitSign, 'x', ex0 - WT / 2, -6.4, 2.35, 0.36, 0.13, 1, 0.02)
  card(a, box3(nx, y, -4.55, nx + 1.1, y + 2.0, -3.25), 'Floor Network', `Electrical · Data (${a.lv.num}-ED)`, 'The floor\'s comms: fibre up the riser from the ground-floor IT room, the floor switches and Wi-Fi controllers, a patch panel for every suite, all on a 10 kVA UPS. Rack doors open.', ['2 × 42U racks', 'Cat 6A to every desk', 'UPS 10 kVA, 30 min'], `${a.lv.tag}_racks`)
}

/* ---------- housekeeping ---------- */

export function buildHousekeeping(a: FA, ns: NorthStrip = STRIP) {
  const { h, g, p, s, x: m } = a
  const y = a.fl
  const C = CEIL.service
  const r = { ...HOUSEKEEPING, z1: ns.ze }
  const hx0 = X5 + WT / 2
  const hz1 = ns.ze - WT / 2
  floorOf(a, p.epoxy, r)
  h.plate(g, [[hx0, REAR], [NORTH, REAR], [NORTH, hz1], [hx0, hz1]], [], y + C, p.concrete)
  const bz = ns === STRIP ? -9.6 : (REAR + hz1) / 2
  battens(a, [[18.2, bz]], C)
  lamps(a, [[18.2, bz]], C, 5, 8)
  facade(a, 'z', REAR, hx0, NORTH, C, 1)
  facade(a, 'x', NORTH, REAR, hz1, C, -1)
  blind(a, `a01_${a.lv.tag}_housekeeping`, 'z', REAR, hx0 + 0.05, NORTH - 0.05, C, 1, true)
  blind(a, `a01_${a.lv.tag}_housekeeping_n`, 'x', NORTH, REAR + 0.05, hz1 - 0.05, C, -1, true)
  paint(a, 'z', hz1, hx0, NORTH, C, -1, p.paintWarm)
  paint(a, 'x', hx0, REAR, hz1, C, 1, p.paintWarm)
  const d = { axis: 'x' as const, at: X5, from: ns.housekeeping[0], to: ns.housekeeping[1], into: 1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_housekeeping`, label: 'Housekeeping store', glass: 'none', leaf: p.gunmetal, sign: [`${a.lv.num}-HK`, 'Housekeeping'] })
  switchBy(a, d, 'Lights')

  // The mop sink in the corner by the door, its tap runs.
  const sx0 = hx0 + 0.05
  h.span(g, m.steel, sx0, sx0 + 0.65, y, y + 0.35, hz1 - 0.55, hz1 - 0.01)
  h.span(g, m.iron, sx0 + 0.05, sx0 + 0.6, y + 0.3, y + 0.352, hz1 - 0.5, hz1 - 0.06)
  h.span(g, p.wetWall, sx0, sx0 + 0.7, y + 0.35, y + 1.4, hz1 - 0.012, hz1)
  const jt = toggle(g, `a01_${a.lv.tag}_hk_tap`, 'Tap', false, () => {})
  jt.position.set(sx0 + 0.33, y + 0.95, hz1 - 0.06)
  h.box(jt, 0.05, 0.05, 0.14, m.chrome, 0, 0, -0.06).userData.front = true
  const js = h.cyl(jt, 0.006, 0.008, 0.55, m.water, 0, -0.3, -0.12, 8)
  js.visible = false
  jt.userData.toggle = (on: boolean) => (js.visible = on)

  // Shelving on the partition: paper, soap, the colour-coded cloths and chemicals.
  for (let i = 0; i < 4; i++) {
    const sy = y + 0.4 + i * 0.45
    h.span(g, m.galvanised, 17.25, 19.75, sy, sy + 0.02, hz1 - 0.45, hz1 - 0.01)
    for (let j = 0; j < 6; j++) h.box(g, 0.3, 0.28, 0.3, [m.polyBlue, m.polyWhite, m.polyGreen, p.yellow, a.x.paper, m.polyWhite][(i + j) % 6], 17.5 + j * 0.4, sy + 0.16, hz1 - 0.23)
  }
  for (const ux of [17.27, 19.73]) h.span(g, m.galvanised, ux - 0.015, ux + 0.015, y, y + 1.85, hz1 - 0.45, hz1 - 0.42)

  // The trolley and a vacuum, parked.
  // The housekeeping cart: a yellow chassis on castors, a two-bucket mop press, a caddy of
  // bottles and cloths, a bin bag on its hoop, a push handle.
  const trolley = h.at(18.6, -10.4, PI / 2, y)
  g.add(trolley)
  h.box(trolley, 0.5, 0.05, 0.95, p.yellow, 0, 0.11, 0)
  for (const [cx, cz] of [[-0.2, -0.4], [0.2, -0.4], [-0.2, 0.4], [0.2, 0.4]]) {
    h.cyl(trolley, 0.04, 0.04, 0.03, s.charcoal, cx, 0.045, cz, 14).rotation.z = PI / 2
    h.box(trolley, 0.03, 0.05, 0.03, m.steel, cx, 0.08, cz)
  }
  for (const bz of [-0.33, -0.05]) {
    h.cyl(trolley, 0.15, 0.13, 0.28, bz < -0.2 ? m.polyBlue : m.polyGreen, 0, 0.28, bz, 20)
    h.cyl(trolley, 0.12, 0.12, 0.01, m.water, 0, 0.4, bz, 18)
  }
  h.box(trolley, 0.2, 0.18, 0.16, p.yellow, 0, 0.5, -0.19)
  h.cyl(trolley, 0.012, 0.012, 1.2, a.x.plastic, 0.04, 0.85, -0.33, 6).rotation.x = 0.12
  h.box(trolley, 0.42, 0.45, 0.32, p.yellow, 0, 0.36, 0.28)
  for (const [i, bx] of [-0.13, -0.04, 0.05, 0.13].entries()) h.cyl(trolley, 0.03, 0.03, 0.2, [m.polyBlue, m.polyGreen, m.polyWhite, p.yellow][i], bx, 0.69, 0.22, 10)
  for (const [i, bx] of [-0.1, 0.0, 0.1].entries()) h.box(trolley, 0.08, 0.03, 0.12, [m.polyBlue, m.polyGreen, p.yellow][i], bx, 0.6, 0.36)
  h.cyl(trolley, 0.17, 0.17, 0.012, m.steel, 0, 0.95, 0.42, 20)
  h.cyl(trolley, 0.17, 0.14, 0.4, s.charcoal, 0, 0.74, 0.42, 20)
  for (const sx of [-0.22, 0.22]) h.cyl(trolley, 0.012, 0.012, 0.9, m.steel, sx, 0.56, 0.5, 8)
  h.box(trolley, 0.46, 0.025, 0.025, m.steel, 0, 1.0, 0.5)
  // The upright vacuum in the corner.
  h.cyl(g, 0.17, 0.17, 0.35, m.polyBlue, 17.2, y + 0.18, -11.6, 18)
  h.cyl(g, 0.17, 0.17, 0.02, s.charcoal, 17.2, y + 0.37, -11.6, 18)
  h.cyl(g, 0.012, 0.012, 0.9, m.steel, 17.2, y + 0.75, -11.6, 6)
  h.box(g, 0.14, 0.03, 0.03, s.charcoal, 17.2, y + 1.2, -11.6)
  onWall(a, s.notices, 'x', hx0 - WT / 2, -11.0, 1.5, 0.6, 0.8, 1, 0.01)
  card(a, box3(hx0, y, REAR, NORTH, y + 2.0, hz1), 'Housekeeping', `${a.lv.word} (${a.lv.num}-HK)`, 'The floor\'s cleaning store: a mop sink with hot and cold water, shelves of supplies and colour-coded cloths, the cleaning trolley and vacuum. The pantry and the washrooms are checked every two hours.', ['Mop sink, hot and cold', 'Colour-coded cleaning'], `${a.lv.tag}_housekeeping`)
}
