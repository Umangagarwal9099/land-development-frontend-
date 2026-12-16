import type { Material } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { signLine } from '../../kalakalHotel/ctx'
import { bookcase, box3, card, lowCupboard, onWall, switchBy, tallCupboard, taskChair, visitorChair, whiteboard } from '../../kalakalHospital/ground/parts'
import { artwork, coffeeTable, downlight, floorLamp, floorOf, loungeChair, pendant, rug, sideTable, sofa, tree } from '../ground/parts'
import { confChair, wallScreen } from '../ground/rooms'
import { PORTALS } from './common'
import { BRASS, PI, bench, blind, booth, confTable, execChair, execDesk, facade, glazed, lamps, paint, portal, slot, type FA } from './parts'
import { CEIL, DOORS, REAR, SOUTH, WT, X1, X2, X3, X4, XP, ZN, ZO, type R } from './plan'

/*
 * The four tenant suites along the rear façade, each fitted for an occupier of its size and
 * trade, so the floor reads as let and working, not as four copies of one office:
 *
 *   101  Halden & Rao, advocates (small): a reception, the partner's glass corner office, three
 *        associates' desks, a law library with a round table for conferences;
 *   102  Studio Verde, architects (medium): the director's glass office, a studio bench of six
 *        with twin screens, a crit table under pendants by the pin-up wall, a lounge, a model;
 *   103  Meridian Capital, wealth advisory (large): a reception before a fluted walnut wall
 *        lettered in brass, a client lounge, a glass client room, two corner offices for the
 *        partners, a bench of six for the analysts, files and a phone booth;
 *   104  Kinetic Labs, software (medium): one long bench of eight white desks, the CTO's glass
 *        office, a glass huddle room with a screen, a phone booth, a lounge by the sprint board.
 *
 * Every suite enters through glass doors from the corridor, faces west through floor-to-ceiling
 * glass behind the timber screen, has blinds that run down, lights on a switch by the door, desks
 * whose drawers open and whose chairs roll back, monitors that switch off.
 */

/** The suites' inner face on the corridor. */
export const Z1 = ZO - WT / 2

export interface Suite {
  key: string
  tenant: string
  num: string
  x0: number
  x1: number
  /** Floors: a material and the rectangles it covers. */
  floors: [Material, R[]][]
  /** The ceiling's outline (the suite's, less any notch). */
  outline?: Point2[]
  south?: boolean
  portal: [number, number]
  door: [number, number]
  walls: Material
  lamps: [number, number][]
}

/** A suite's shell: its floors, ceiling, façade glass, painted walls, lamps and the switch by its door. */
export function shell(a: FA, s: Suite) {
  const { h, g, f } = a
  const y = a.fl
  const C = CEIL.suite
  for (const [m, rs] of s.floors) floorOf(a, m, ...rs)
  h.plate(g, s.outline ?? rectPts(s.x0, s.x1, REAR, Z1), [], y + C, f.ceiling)
  facade(a, 'z', REAR, s.x0, s.x1, C, 1)
  if (s.south) facade(a, 'x', SOUTH, REAR, Z1, C, 1)
  else paint(a, 'x', s.x0, REAR, Z1, C, 1, s.walls)
  paint(a, 'z', Z1, s.x0, s.portal[0] - 0.06, C, -1, s.walls)
  paint(a, 'z', Z1, s.portal[1] + 0.06, s.x1, C, -1, s.walls)
  if (!s.outline) paint(a, 'x', s.x1, REAR, Z1, C, -1, s.walls)
  lamps(a, s.lamps, C)
  portal(a, ZO, s.portal[0], s.portal[1], s.door, `a01_${a.lv.tag}_${s.num}`, `Suite ${s.num} · ${s.tenant}`, s.tenant, s.num, C)
  switchBy(a, { axis: 'z', at: ZO, from: s.portal[0], to: s.portal[1], into: -1 }, 'Lights')
}

/**
 * A glass office in a corner of a suite on the façade: glass on its open side and its front,
 * a door in the front; `side` says which side of it is open to the suite.
 */
export function cabin(a: FA, name: string, label: string, x0: number, x1: number, zf: number, open: 'x0' | 'x1', door: [number, number], hingeAtEnd: boolean) {
  const C = CEIL.cabin
  glazed(a, 'x', open === 'x1' ? x1 : x0, REAR, zf, C)
  glazed(a, 'z', zf, x0, x1, C, { from: door[0], to: door[1], name, label, into: -1, hingeAtEnd })
  blind(a, `${name}_w`, 'z', REAR, x0 + 0.05, x1 - 0.05, C, 1)
  for (const [u, v] of [[(x0 + x1) / 2 - 0.7, (REAR + zf) / 2], [(x0 + x1) / 2 + 0.7, (REAR + zf) / 2]]) downlight(a, u, v, a.fl + C)
}

/** A reception counter: a fluted walnut or stone front with a raised stone ledge, its work top behind. Faces +z. */
export function counter(a: FA, cx: number, cz: number, w: number, front: Material, ledge: Material) {
  const { h, g, f } = a
  const y = a.fl
  const z1 = cz + 0.4
  const z0 = cz - 0.4
  h.panel(g, front, cx - w / 2, cx + w / 2, y + 0.06, y + 1.05, z1 - 0.03, z1)
  h.span(g, f.bronze, cx - w / 2, cx + w / 2, y, y + 0.06, z1 - 0.05, z1 - 0.01)
  for (const sx of [-1, 1]) h.span(g, f.walnut, cx + sx * (w / 2) - (sx > 0 ? 0.03 : 0), cx + sx * (w / 2) + (sx > 0 ? 0 : 0.03), y + 0.06, y + 1.05, z0, z1 - 0.03)
  h.soft(g, w + 0.06, 0.04, 0.34, 0.01, ledge, cx, y + 1.07, z1 - 0.12)
  h.span(g, f.walnut, cx - w / 2 + 0.03, cx + w / 2 - 0.03, y + 0.72, y + 0.75, z0, z1 - 0.2)
  h.span(g, a.lit.led, cx - w / 2 + 0.05, cx + w / 2 - 0.05, y + 0.04, y + 0.06, z1 - 0.008, z1 - 0.004)
}

/** A freestanding screen wall to the ceiling (fluted walnut on its face, plain walnut behind) along x at z. */
export function screenWall(a: FA, x0: number, x1: number, z: number, faceMat: Material) {
  const { h, g, f } = a
  const y = a.fl
  const C = CEIL.suite
  h.span(g, f.walnut, x0, x1, y, y + C, z - 0.08, z + 0.05)
  h.panel(g, faceMat, x0, x1, y + 0.08, y + C, z + 0.05, z + 0.08)
  h.span(g, f.bronze, x0, x1, y, y + 0.08, z - 0.08, z + 0.08)
}

/** A potted plant on a desk or a shelf. */
export function smallPlant(a: FA, x: number, z: number, y: number) {
  a.h.cyl(a.g, 0.07, 0.06, 0.12, a.f.ceramic, x, y + 0.06, z, 16)
  a.h.foliage(a.g, x, z, y + 0.12, 0.25)
}

/* ---------- 101 · Halden & Rao, advocates ---------- */

export function buildSmall(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const x0 = SOUTH
  const x1 = X1 - WT / 2
  const C = CEIL.suite
  shell(a, {
    key: 'small', tenant: 'HALDEN & RAO', num: '101', x0, x1, south: true, portal: PORTALS.small, door: DOORS.small, walls: q.paintStone,
    floors: [[q.oak, [{ x0: SOUTH, x1: X1, z0: -5.6, z1: ZO }]], [q.carpetSlate, [{ x0: SOUTH, x1: X1, z0: REAR, z1: -5.6 }]]],
    lamps: [[-17.0, -10.2], [-14.4, -8.4], [-15.6, -4.6]],
  })
  // Lights: a slot over the associates' desks, downlights over the library and the reception.
  slot(a, 'z', -11.7, -7.6, -13.95, y + C)
  for (const [u, v] of [[-17.0, -6.9], [-16.4, -4.3], [-14.8, -4.3], [-17.6, -4.3]]) downlight(a, u, v, y + C)

  // The partner's office in the south-west corner, glass to the suite.
  cabin(a, 'a01_l1_101_partner', "Partner's office", SOUTH, -15.65, -8.4, 'x1', [-16.6, -15.72], true)
  blind(a, 'a01_l1_101_partner_s', 'x', SOUTH, REAR + 0.05, -8.45, C, 1)
  rug(a, p.rugDark, -18.1, -15.9, -11.8, -8.8)
  execDesk(a, g, 'a01_l1_101_desk', -17.2, -10.5, PI / 2, 1.6, 0.8, f.walnut, q.leatherOx, q.doc)
  execChair(a, g, -17.95, -10.5, PI / 2, q.leatherOx)
  for (const v of [-10.95, -10.05]) visitorChair(a, g, -16.25, v, -PI / 2, p.leatherCognac)
  lowCupboard(a, g, 'a01_l1_101_credenza', -17.1, REAR + 0.08, 0, 1.6, 0.62, f.walnut, f.stoneTop, 3, 'Credenza')
  h.books(g, -17.5, REAR + 0.3, y + 0.62, 4)
  smallPlant(a, -16.6, REAR + 0.3, y + 0.62)
  loungeChair(a, g, -17.85, -9.05, PI / 2 + 0.6, p.woolCamel)
  card(a, box3(-17.6, y, -11.3, -16.8, y + 0.8, -9.7), "Partner's Desk", '101 · Halden & Rao', 'The senior partner\'s corner office: a walnut desk with an oxblood leather writing inlay on a bronze frame, a high-backed leather chair, two client chairs, a credenza of the firm\'s reports under the window, glass to the practice with a blind on each façade.', ['1,600 × 800 walnut desk', 'Corner glazing, blinds'], 'l1_101_desk')

  // The associates' desks along the north wall, facing it.
  bench(a, g, { x: x1, z: -9.65, ry: -PI / 2, n: 3, w: 1.4, d: 0.7, single: true, top: f.walnut, leg: p.blackSteel, screen: q.feltScreen, seat: p.woolCharcoal, shows: [q.doc, q.sheet, q.doc], name: 'a01_l1_101_desk' })
  card(a, box3(x1 - 0.7, y, -11.75, x1, y + 1.2, -7.55), 'Associates', '101 · Halden & Rao', 'Three associates\' desks in walnut on black steel along the north wall, a felt screen behind them, a pedestal each. Their monitors show the brief in hand and the fee sheet; the chairs roll back.', ['3 × 1,400 mm desks', 'Lockable pedestals'], 'l1_101_associates')

  // The law library: walnut cases of reports on the north wall, a round table and four chairs.
  for (const [i, v] of [-6.95, -6.15].entries()) bookcase(a, g, x1, v, -PI / 2, 0.8, 2.2, f.walnut, 61 + i)
  const tx = -17.0
  const tz = -6.9
  h.cyl(g, 0.55, 0.55, 0.035, f.walnut, tx, y + 0.725, tz, 40)
  h.cyl(g, 0.06, 0.06, 0.7, f.bronze, tx, y + 0.36, tz, 14)
  h.cyl(g, 0.3, 0.32, 0.02, f.bronze, tx, y + 0.01, tz, 28)
  for (const t of [PI / 4, (3 * PI) / 4, (5 * PI) / 4, (7 * PI) / 4]) visitorChair(a, g, tx + Math.sin(t) * 0.78, tz + Math.cos(t) * 0.78, t + PI, p.leatherCognac)
  h.books(g, tx + 0.15, tz, y + 0.745, 3)
  pendant(a, tx, tz, C, 1.0, 0.22)
  card(a, box3(tx - 0.6, y, tz - 0.6, tx + 0.6, y + 0.8, tz + 0.6), 'Library Table', '101 · Halden & Rao', 'Where clients are met and briefs are read: a round walnut table for four under a bronze pendant, beside two walnut cases of law reports.', ['Seats 4', 'All India Reporter, SCC'], 'l1_101_library')

  // The reception before the door: a counter, the firm's name behind it, two chairs for clients.
  screenWall(a, -16.7, -14.5, -5.75, f.fluted(2.2))
  onWall(a, q.logoHalden, 'z', -5.75 + 0.08 - WT / 2 + 0.006, -15.6, 1.75, 1.15, 0.36, 1, 0.006)
  counter(a, -15.6, -4.62, 1.6, f.fluted(1.6), f.stoneTop)
  taskChair(a, g, -15.6, -5.3, 0, p.leatherBlack)
  const mon = h.at(-15.85, -4.85, 0, y + 0.75)
  g.add(mon)
  h.box(mon, 0.035, 0.3, 0.03, a.x.plastic, 0, 0.15, -0.02)
  h.box(mon, 0.5, 0.3, 0.025, a.x.plastic, 0, 0.32, 0)
  h.box(mon, 0.47, 0.27, 0.003, q.sheet, 0, 0.32, 0.014)
  for (const v of [-3.85, -4.75]) loungeChair(a, g, -17.75, v, PI / 2, p.woolCamel)
  sideTable(a, g, -17.95, -4.3)
  tree(a, -18.0, -5.45, 1.6, 62)
  lowCupboard(a, g, 'a01_l1_101_print', x1, -4.3, -PI / 2, 1.2, 0.75, f.walnut, f.stoneTop, 2, 'Supplies')
  h.box(g, 0.45, 0.32, 0.4, a.x.plasticLight, x1 - 0.25, y + 0.91, -4.3)
  h.box(g, 0.3, 0.02, 0.2, a.x.paper, x1 - 0.25, y + 1.08, -4.3)
  const rc = card(a, box3(-16.4, y, -5.0, -14.8, y + 1.1, -4.2), 'Reception', '101 · Halden & Rao, Advocates', 'The practice\'s front desk: a fluted walnut counter with an emperador ledge before the firm\'s backlit name. Clients are met here and taken to the library table or the partner\'s office.', ['Two partners, three associates', 'Corporate, property and arbitration'], 'l1_101_reception')
  rc.userData.info.choices = { label: 'Here to see', options: ['Mr Halden', 'Ms Rao', 'An associate'] }
  rc.userData.info.action = { label: 'Announce', run: (c: string | null) => `${c ?? 'Ms Rao'} has been told you are here — please take a seat; you will be shown to the library.` }
}

/* ---------- 102 · Studio Verde, architects ---------- */

export function buildMediumW(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const x0 = X1 + WT / 2
  const x1 = X2 - WT / 2
  const C = CEIL.suite
  shell(a, {
    key: 'medium_w', tenant: 'STUDIO VERDE', num: '102', x0, x1, portal: PORTALS.mediumW, door: DOORS.mediumW, walls: q.paintLinen,
    floors: [[q.oak, [{ x0: X1, x1: X2, z0: REAR, z1: ZO }]]],
    lamps: [[-11.75, -10.3], [-7.9, -10.3], [-8.4, -5.6]],
  })
  slot(a, 'x', -9.9, -5.9, -10.35, y + C)
  for (const [u, v] of [[-12.2, -4.2], [-10.0, -4.4], [-7.2, -4.4]]) downlight(a, u, v, y + C)

  // The director's glass office in the south-west corner.
  cabin(a, 'a01_l1_102_director', "Director's office", x0, -10.3, -8.6, 'x1', [-11.45, -10.37], true)
  rug(a, p.rug, -12.9, -10.6, -11.9, -9.0)
  execDesk(a, g, 'a01_l1_102_desk', -11.75, -10.55, PI / 2, 1.6, 0.8, s.oak, p.leatherCognac, q.cad)
  execChair(a, g, -12.5, -10.55, PI / 2, p.leatherBlack)
  for (const v of [-11.0, -10.1]) visitorChair(a, g, -10.85, v, -PI / 2, q.feltSage)
  lowCupboard(a, g, 'a01_l1_102_credenza', -11.75, REAR + 0.08, 0, 1.6, 0.62, s.oak, s.oak, 3, 'Credenza')
  h.books(g, -12.2, REAR + 0.3, y + 0.62, 3)
  smallPlant(a, -11.2, REAR + 0.3, y + 0.62)
  artwork(a, p.art[2], 'x', X1, -10.55, 1.65, 0.9, 0.65, 1)
  card(a, box3(-12.15, y, -11.35, -11.35, y + 0.8, -9.75), "Director's Desk", '102 · Studio Verde', 'The studio director\'s glass office: an oak desk with a cognac leather inlay, the current scheme on the laptop, sage felt chairs for clients, a credenza of monographs.', ['1,600 × 800 oak desk', 'Glass to the studio'], 'l1_102_desk')

  // The studio: a bench of six oak desks, twin screens each showing drawings.
  bench(a, g, { x: -7.9, z: -10.35, ry: 0, n: 3, w: 1.4, d: 0.8, top: s.oak, leg: p.blackSteel, screen: q.feltSage, seat: p.woolCharcoal, shows: [q.cad, q.cad, q.doc, q.cad, q.sheet, q.cad], name: 'a01_l1_102_bench', dual: true })
  card(a, box3(-10.0, y, -11.15, -5.8, y + 1.25, -9.55), 'Studio Bench', '102 · Studio Verde', 'Six architects at a bench of oak desks on black steel, a sage felt screen down its spine, two 27″ screens each for drawing; the chairs roll back, the pedestals lock.', ['6 × 1,400 mm desks', 'Twin 27″ monitors', 'Plotter on the network'], 'l1_102_bench')

  // The crit table under pendants, the pin-up wall beside it, the sketch board opposite.
  confTable(a, g, -8.4, -6.85, 0, 2.4, 1.1, s.oak)
  for (const sx of [-0.8, 0, 0.8]) {
    visitorChair(a, g, -8.4 + sx, -7.67, 0, q.feltSage)
    visitorChair(a, g, -8.4 + sx, -6.03, PI, q.feltSage)
  }
  for (const px of [-9.2, -8.4, -7.6]) pendant(a, px, -6.85, C, 1.0, 0.16)
  h.box(g, 0.84, 0.004, 0.59, a.x.paper, -8.6, y + 0.762, -6.85)
  h.box(g, 0.42, 0.004, 0.3, a.x.paper, -7.7, y + 0.762, -6.7).rotation.y = 0.2
  for (let i = 0; i < 4; i++) h.box(g, 0.16, 0.012, 0.1, q.swatch[i * 2], -9.45 + i * 0.12, y + 0.764 + i * 0.012, -6.95 + (i % 2) * 0.05).rotation.y = i * 0.3
  onWall(a, p.blackSteel, 'x', X2, -6.75, 1.5, 3.24, 1.44, -1, 0.012)
  onWall(a, q.cork, 'x', X2, -6.75, 1.5, 3.2, 1.4, -1, 0.02)
  whiteboard(a, 'x', X1, -7.15, 1.45, 1.8, 1.0, 1, q.boardStudio)
  card(a, box3(-9.6, y, -7.4, -7.2, y + 0.8, -6.3), 'Crit Table', '102 · Studio Verde', 'Where schemes are pinned up and argued over: a long oak table for six under three pendants, drawings laid out on it, the cork wall beside it covered in sketches, photographs and swatches.', ['Seats 6', '3.2 m pin-up wall'], 'l1_102_crit')

  // The front: a lounge, the material library, a model on a plinth, the studio's name.
  rug(a, p.rug, -13.0, -10.9, -5.3, -3.25)
  sofa(a, g, -12.7, -4.25, PI / 2, 1.8, s.fabricOat, q.feltSage)
  coffeeTable(a, g, -11.75, -4.25, 0.9, 0.5, PI / 2)
  loungeChair(a, g, -10.95, -4.7, -PI / 2 - 0.3, p.leatherCognac)
  h.books(g, -11.75, -4.35, y + 0.41, 3)
  bookcase(a, g, -7.25, Z1, PI, 2.4, 2.1, s.oak, 63)
  const mx = -7.1
  const mz = -4.75
  h.box(g, 0.9, 0.9, 0.6, a.s.white, mx, y + 0.45, mz)
  for (const [bx, bz, bw, bh, bd] of [[-0.2, 0, 0.18, 0.22, 0.14], [0.05, -0.08, 0.14, 0.12, 0.2], [0.24, 0.06, 0.12, 0.3, 0.12], [-0.05, 0.12, 0.3, 0.06, 0.08]] as const) h.box(g, bw, bh, bd, a.s.white, mx + bx, y + 0.91 + bh / 2, mz + bz)
  h.span(g, f.clearGlass, mx - 0.42, mx + 0.42, y + 0.9, y + 1.32, mz - 0.27, mz + 0.27)
  card(a, box3(mx - 0.45, y, mz - 0.3, mx + 0.45, y + 1.32, mz + 0.3), 'Model', '102 · Studio Verde', 'A white card massing model of the studio\'s current scheme, a hillside house at Kallakal, under an acrylic cover on a plinth by the door.', ['1:200 massing model', 'Scheme D'], 'l1_102_model')
  onWall(a, q.logoVerde, 'x', X2, -4.25, 1.75, 1.2, 0.375, -1, 0.012)
  tree(a, -12.85, -5.7, 1.7, 64)
}

/* ---------- 103 · Meridian Capital, wealth advisory ---------- */

export function buildLarge(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const x0 = X2 + WT / 2
  const x1 = X3 - WT / 2
  const C = CEIL.suite
  const ZW = -6.0
  shell(a, {
    key: 'large', tenant: 'MERIDIAN CAPITAL', num: '103', x0, x1, portal: PORTALS.large, door: DOORS.large, walls: q.paintStone,
    floors: [[q.oakSmoked, [{ x0: X2, x1: X3, z0: ZW, z1: ZO }]], [q.carpetCharcoal, [{ x0: X2, x1: X3, z0: REAR, z1: ZW }]]],
    lamps: [[-0.4, -9.2], [-4.0, -10.4], [3.25, -10.4], [-1.6, -4.4]],
  })
  slot(a, 'z', -11.4, -7.0, -1.52, y + C)
  slot(a, 'z', -11.4, -7.0, 0.72, y + C)
  for (const [u, v] of [[-4.3, -4.5], [-2.9, -4.5], [-1.4, -4.1], [0.6, -4.1], [-4.0, -7.4], [3.2, -7.4]]) downlight(a, u, v, y + C)

  // The feature wall: fluted walnut to the ceiling, the firm's name in brass; the desk before it.
  screenWall(a, -2.4, 1.6, ZW, f.fluted(4.0))
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'MERIDIAN CAPITAL', 0.12, 0.018, BRASS)
  nm.position.set(-0.4, y + 1.85, ZW + 0.09)
  g.add(nm)
  const sub = signLine(sctx, 'WEALTH · ADVISORY · FAMILY OFFICE', 0.04, 0.008, BRASS)
  sub.position.set(-0.4, y + 1.62, ZW + 0.09)
  g.add(sub)
  h.span(g, a.lit.led, -2.35, 1.55, y + C - 0.02, y + C - 0.01, ZW + 0.1, ZW + 0.12)
  counter(a, -0.4, -4.6, 2.4, f.stoneDark, f.stoneTop)
  taskChair(a, g, -0.7, -5.4, 0, p.leatherBlack)
  const mon = h.at(-0.9, -4.85, 0, y + 0.75)
  g.add(mon)
  h.box(mon, 0.035, 0.3, 0.03, a.x.plastic, 0, 0.15, -0.02)
  h.box(mon, 0.55, 0.32, 0.025, a.x.plastic, 0, 0.32, 0)
  h.box(mon, 0.52, 0.29, 0.003, q.chart, 0, 0.32, 0.014)
  h.orchid(g, 0.55, -4.35, y + 1.09, 0.7)
  const rc = card(a, box3(-1.6, y, -5.0, 0.8, y + 1.1, -4.2), 'Reception', '103 · Meridian Capital', 'The firm\'s reception: a counter clad in dark emperador with a honed ledge, before a full-height wall of fluted walnut lettered in brass. Clients are offered coffee and taken through to the client room or a partner\'s office.', ['Two partners, six analysts', 'Wealth management, family office'], 'l1_103_reception')
  rc.userData.info.choices = { label: 'Here for', options: ['A portfolio review', 'A partner', 'Document signing'] }
  rc.userData.info.action = { label: 'Check in', run: (c: string | null) => `Checked in for ${(c ?? 'a portfolio review').toLowerCase()} — coffee is on its way; the client room is being readied.` }

  // The client lounge by the west wall.
  rug(a, p.rugDark, -5.3, -2.6, -5.7, -3.3)
  sofa(a, g, -4.95, -4.5, PI / 2, 2.0, p.leatherCognac)
  for (const v of [-5.15, -3.85]) loungeChair(a, g, -3.25, v, -PI / 2, f.boucle)
  coffeeTable(a, g, -4.1, -4.5, 1.0, 0.55, PI / 2)
  h.books(g, -4.1, -4.65, y + 0.41, 3)
  floorLamp(a, g, -5.2, -3.3, 1.55)
  artwork(a, p.art[3], 'x', X2, -4.5, 1.75, 1.6, 0.8, 1)

  // The client room: glass to the reception, a table for six, a screen on the corridor wall.
  const CX = 1.9
  const CZ = -6.3
  glazed(a, 'x', CX, CZ, Z1, C, { from: -4.4, to: -3.5, name: 'a01_l1_103_client', label: 'Client room', into: 1 })
  glazed(a, 'z', CZ, CX, x1, C)
  confTable(a, g, 3.3, -4.75, PI / 2, 2.0, 1.0, f.walnut, f.stoneTop)
  for (const v of [-5.25, -4.25]) {
    confChair(a, g, 2.48, v, PI / 2, q.leatherOx)
    confChair(a, g, 4.12, v, -PI / 2, q.leatherOx)
  }
  confChair(a, g, 3.3, -6.0, 0, q.leatherOx)
  wallScreen(a, 'l1_103_client', 'z', ZO, 3.3, -1, 1.4, q.slideMeridian)
  pendant(a, 3.3, -4.75, C, 0.95, 0.2)
  card(a, box3(2.8, y, -5.75, 3.8, y + 0.8, -3.75), 'Client Room', '103 · Meridian Capital', 'A glass room off the reception for portfolio reviews: a walnut table with an emperador inlay, oxblood leather chairs, the client\'s portfolio on the 65″ screen.', ['Seats 5', '65″ screen, document camera'], 'l1_103_client')

  // The partners' corner offices.
  cabin(a, 'a01_l1_103_partner_a', "Partner's office", x0, -2.6, -8.7, 'x1', [-3.5, -2.67], true)
  execDesk(a, g, 'a01_l1_103_desk_a', -4.1, -10.6, PI / 2, 1.6, 0.8, f.walnut, p.leatherBlack, q.chart)
  execChair(a, g, -4.85, -10.6, PI / 2, p.leatherBlack)
  for (const v of [-11.05, -10.15]) visitorChair(a, g, -3.2, v, -PI / 2, q.leatherTaupe)
  lowCupboard(a, g, 'a01_l1_103_cred_a', -4.0, REAR + 0.08, 0, 1.8, 0.62, f.walnut, f.stoneTop, 3, 'Credenza')
  artwork(a, p.art[1], 'x', X2, -10.6, 1.7, 0.7, 0.95, 1)
  smallPlant(a, -3.4, REAR + 0.3, y + 0.62)
  card(a, box3(-4.5, y, -11.4, -3.7, y + 0.8, -9.8), "Partner's Desk", '103 · Meridian Capital', 'A partner\'s corner office: a walnut desk with a black leather inlay, the markets on the laptop, client chairs, a credenza under the window with the firm\'s reports.', ['1,600 × 800 walnut desk'], 'l1_103_desk_a')
  cabin(a, 'a01_l1_103_partner_b', "Partner's office", 1.8, x1, -8.7, 'x0', [1.87, 2.7], false)
  execDesk(a, g, 'a01_l1_103_desk_b', 3.3, -10.6, -PI / 2, 1.6, 0.8, f.walnut, p.leatherBlack, q.chart)
  execChair(a, g, 4.05, -10.6, -PI / 2, p.leatherBlack)
  for (const v of [-11.05, -10.15]) visitorChair(a, g, 2.4, v, PI / 2, p.woolCamel)
  lowCupboard(a, g, 'a01_l1_103_cred_b', 3.3, REAR + 0.08, 0, 1.8, 0.62, f.walnut, f.stoneTop, 3, 'Credenza')
  artwork(a, p.art[0], 'x', X3, -10.6, 1.7, 0.7, 0.95, -1)
  smallPlant(a, 2.6, REAR + 0.3, y + 0.62)

  // The analysts: a bench of six between the offices, along the suite's depth.
  bench(a, g, { x: -0.4, z: -9.2, ry: PI / 2, n: 3, w: 1.5, d: 0.8, top: f.walnut, leg: f.bronze, screen: q.feltNavy, seat: p.leatherBlack, shows: [q.chart, q.sheet, q.chart, q.chart, q.doc, q.sheet], name: 'a01_l1_103_bench', dual: true })
  card(a, box3(-1.2, y, -11.45, 0.4, y + 1.25, -6.95), 'Analysts\' Bench', '103 · Meridian Capital', 'Six analysts at walnut desks on a bronze frame, a navy felt screen between them, two screens each for the markets and the models. Drawers lock; chairs roll back.', ['6 × 1,500 mm desks', 'Twin screens, Bloomberg terminal'], 'l1_103_bench')

  // Files and the printer before the first office; a phone booth before the second.
  for (const [i, v] of [-8.35, -7.5, -6.65].entries()) tallCupboard(a, g, `a01_l1_103_files_${i}`, x0, v + 0.4, PI / 2, 0.8, 2.0, p.gunmetal, 'Files')
  lowCupboard(a, g, 'a01_l1_103_print', -3.6, -8.55, 0, 1.2, 0.75, p.gunmetal, f.stoneTop, 2, 'Supplies')
  h.box(g, 0.5, 0.35, 0.45, a.x.plasticLight, -3.6, y + 0.93, -8.3)
  booth(a, 'a01_l1_103_booth', 3.35, 4.6, -8.5, -7.35, q.feltNavy, '103 · Meridian Capital')
  tree(a, 2.3, -7.1, 1.6, 65)
}

/* ---------- 104 · Kinetic Labs, software ---------- */

export function buildMediumE(a: FA) {
  const { h, g, p, q, s } = a
  const y = a.fl
  const x0 = X3 + WT / 2
  const x1 = X4 - WT / 2
  const xn = XP - WT / 2
  const C = CEIL.suite
  const outline: Point2[] = [[x0, REAR], [x1, REAR], [x1, ZN - WT / 2], [xn, ZN - WT / 2], [xn, Z1], [x0, Z1]]
  shell(a, {
    key: 'medium_e', tenant: 'KINETIC LABS', num: '104', x0, x1, outline, portal: PORTALS.mediumE, door: DOORS.mediumE, walls: q.paintLinen,
    floors: [[q.oak, [{ x0: X3, x1: XP, z0: -5.3, z1: ZO }]], [q.carpetStone, [{ x0: X3, x1: X4, z0: REAR, z1: ZN }, { x0: X3, x1: XP, z0: ZN, z1: -5.3 }]]],
    lamps: [[6.7, -9.5], [10.3, -10.6], [7.6, -4.4]],
  })
  // The front wall east of the portal stops at the passage; its face there is the passage's wall.
  paint(a, 'x', x1, REAR, ZN - WT / 2, C, -1, q.paintLinen)
  paint(a, 'z', ZN - WT / 2, xn, x1, C, 1, q.paintLinen)
  paint(a, 'x', xn, ZN - WT / 2, Z1, C, -1, q.paintLinen)
  slot(a, 'z', -11.8, -5.4, 6.0, y + C)
  slot(a, 'z', -11.8, -5.4, 7.4, y + C)
  for (const [u, v] of [[5.6, -4.4], [9.9, -3.8], [10.4, -7.5]]) downlight(a, u, v, y + C)

  // One long bench of eight white desks down the suite.
  bench(a, g, { x: 6.7, z: -8.6, ry: PI / 2, n: 4, w: 1.6, d: 0.75, top: q.deskWhite, leg: a.s.white, screen: q.feltNavy, seat: p.woolCharcoal, shows: [q.code, q.code, q.chart, q.code, q.doc, q.code, q.code, q.sheet], name: 'a01_l1_104_bench', dual: true })
  const bc = card(a, box3(5.95, y, -11.8, 7.45, y + 1.25, -5.4), 'Engineering Bench', '104 · Kinetic Labs', 'Eight engineers at one bench of white sit-stand desks, a navy felt screen down the middle, twin screens each. Desks are booked a day at a time from the team app.', ['8 × 1,600 mm sit-stand desks', 'Twin 27″ screens, USB-C docks'], 'l1_104_bench')
  bc.userData.info.choices = { label: 'Book', options: ['A desk today', 'A desk tomorrow', 'The whole bench, Friday'] }
  bc.userData.info.action = { label: 'Book', run: (c: string | null) => `Booked: ${(c ?? 'a desk today').toLowerCase()}. Your name will show on the desk's tag when you badge in.` }

  // The CTO's office in the north-west corner, the huddle room before it.
  cabin(a, 'a01_l1_104_cto', "CTO's office", 8.9, x1, -9.0, 'x0', [8.97, 9.82], false)
  execDesk(a, g, 'a01_l1_104_desk', 10.35, -10.65, -PI / 2, 1.6, 0.8, s.oak, q.leatherTaupe, q.code)
  execChair(a, g, 11.1, -10.65, -PI / 2, p.leatherBlack)
  for (const v of [-11.1, -10.2]) visitorChair(a, g, 9.55, v, PI / 2, q.feltNavy)
  smallPlant(a, 10.9, REAR + 0.25, y + 0.1)
  card(a, box3(9.95, y, -11.45, 10.75, y + 0.8, -9.85), "CTO's Desk", '104 · Kinetic Labs', 'The CTO\'s glass office in the corner: an oak desk on a bronze frame, the build on the laptop, two chairs for one-to-ones.', ['1,600 × 800 oak desk'], 'l1_104_desk')
  glazed(a, 'x', 8.9, -9.0, -6.1, C, { from: -7.05, to: -6.2, name: 'a01_l1_104_huddle', label: 'Huddle room', into: 1, hingeAtEnd: true })
  glazed(a, 'z', -6.1, 8.9, x1, C)
  const hx = 10.25
  const hz = -7.55
  h.cyl(g, 0.55, 0.55, 0.03, q.deskWhite, hx, y + 0.735, hz, 40)
  h.cyl(g, 0.05, 0.05, 0.71, a.s.white, hx, y + 0.36, hz, 12)
  h.cyl(g, 0.3, 0.32, 0.02, a.s.white, hx, y + 0.01, hz, 28)
  for (const t of [0, PI / 2, PI, (3 * PI) / 2]) taskChair(a, g, hx + Math.sin(t) * 0.82, hz + Math.cos(t) * 0.82, t + PI, q.feltRust)
  wallScreen(a, 'l1_104_huddle', 'x', X4, hz, -1, 1.2, q.slideKinetic)
  pendant(a, hx, hz, C, 1.0, 0.2)
  card(a, box3(hx - 0.6, y, hz - 0.6, hx + 0.6, y + 0.8, hz + 0.6), 'Huddle Room', '104 · Kinetic Labs', 'A glass room for stand-ups and demos: a round table for four, rust felt chairs, the sprint demo on the screen.', ['Seats 4', '55″ screen, wireless casting'], 'l1_104_huddle')

  // The front: a lounge by the sprint board, the name, a phone booth.
  rug(a, p.rug, 4.95, 7.2, -5.25, -3.25)
  sofa(a, g, 5.4, -4.25, PI / 2, 1.8, q.feltNavy, q.feltRust)
  for (const v of [-4.85, -3.75]) loungeChair(a, g, 6.85, v, -PI / 2, s.fabricOat)
  sideTable(a, g, 6.1, -5.0)
  onWall(a, q.logoKinetic, 'z', ZO, 6.0, 1.85, 1.6, 0.5, -1, 0.012)
  whiteboard(a, 'z', ZO, 10.35, 1.45, 1.2, 1.0, -1, q.boardSprint)
  booth(a, 'a01_l1_104_booth', 9.95, 11.05, -5.85, -4.85, q.feltRust, '104 · Kinetic Labs')
  tree(a, 10.95, -3.45, 1.5, 66)
  floorLamp(a, g, 5.25, -3.35, 1.55)
}
