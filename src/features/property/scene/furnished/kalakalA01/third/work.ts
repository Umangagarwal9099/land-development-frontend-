import type { Material } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { box3, card, doorway, lowCupboard, roundTable, switchBy, tallCupboard, visitorChair, whiteboard } from '../../kalakalHospital/ground/parts'
import { artwork, downlight, floorLamp, floorOf, loungeChair, pendant, rug, tree } from '../ground/parts'
import { confChair, wallScreen } from '../ground/rooms'
import { PI, bench, blind, booth, confTable, execChair, execDesk, facade, glazed, paint, slot, type FA } from '../first/parts'
import { CEIL, REAR, SOUTH, WT, ZO, type R } from '../first/plan'
import { Z1, cabin, smallPlant } from '../first/suites'
import { stool } from '../second/front'
import { PORTALS3 } from './common'
import { DEPT, DOORS3, HR, OPEN_C, OPEN_W, XA, XB, XH, XK, ZH } from './plan'

/*
 * The third floor's work rooms along the rear façade, Halcyon Group's departments:
 *
 *   Finance & Accounts (3-OW)      the financial controller's glass office in the south corner,
 *                                  a bench of six, the team lead's desk by the huddle table, the
 *                                  files and the printer by the door;
 *   Projects & Operations (3-OC)   two benches of eight, two phone booths on the glass, the
 *                                  operations dashboard and the planning wall with a stand-up
 *                                  table; a glass wall with a pair of doors to Finance;
 *   Strategy & Legal (3-DO)        the general counsel's and the head of strategy's glass offices
 *                                  in the corners, a project table between them on the glass, a
 *                                  bench of six, the legal library, the deal board; the door to HR;
 *   HR & Administration (3-HR)     the HR manager's desk, two administrators, an interview table,
 *                                  the personnel files under lock, the people dashboard.
 *
 * Each has the rear glass with blinds, lights on a switch by its entrance, desks whose drawers
 * open and chairs that roll back, monitors that switch off, cupboards that open.
 */

const C = CEIL.suite

/** A rear room's shell: floor, ceiling, the rear glass and its blind, its corridor wall painted round the portal. */
function shell3(a: FA, key: string, r: R, floor: Material, portal: [number, number] | null, walls: Material) {
  const { h, g, f } = a
  const x0 = r.x0 === SOUTH ? SOUTH : r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  floorOf(a, floor, r)
  h.plate(g, rectPts(x0, x1, REAR, Z1), [], a.fl + C, f.ceiling)
  facade(a, 'z', REAR, x0, x1, C, 1)
  blind(a, `${a.lv.tag}_${key}`, 'z', REAR, x0 + 0.05, x1 - 0.05, C, 1)
  if (portal) {
    paint(a, 'z', Z1, x0, portal[0] - 0.06, C, -1, walls)
    paint(a, 'z', Z1, portal[1] + 0.06, x1, C, -1, walls)
  }
}

/** A printer and copier: a white body, its touch screen, paper trays; it prints. */
function printer(a: FA, x: number, z: number, ry: number, where: string) {
  const { h, g, x: m } = a
  const p = h.at(x, z, ry, a.fl)
  g.add(p)
  h.box(p, 0.6, 0.62, 0.6, a.s.white, 0, 0.31, 0)
  h.box(p, 0.62, 0.32, 0.56, a.s.white, 0, 0.78, -0.02)
  h.box(p, 0.5, 0.06, 0.44, a.x.plastic, 0, 0.97, -0.02)
  for (let i = 0; i < 3; i++) h.box(p, 0.5, 0.005, 0.01, m.steelDark, 0, 0.12 + i * 0.16, 0.302)
  h.box(p, 0.22, 0.14, 0.01, m.blackGlass, 0.18, 0.98, 0.27).rotation.x = -0.6
  h.box(p, 0.21, 0.004, 0.29, a.x.paper, -0.05, 0.665, 0.17)
  const c = card(a, box3(x - 0.32, a.fl, z - 0.32, x + 0.32, a.fl + 1.0, z + 0.32), 'Printer', where, 'A colour multifunction printer: A4 and A3, both sides, scan to email; it releases a job only when your pass is tapped on it.', ['Follow-me printing on the staff pass', 'Scans to email and to the DMS'], `${where}_printer`.replace(/\W+/g, '_'))
  c.userData.info.choices = { label: 'Print', options: ['My queued jobs', 'Scan to my email', 'Copy, both sides'] }
  c.userData.info.action = { label: 'Start', run: (v: string | null) => `${v ?? 'My queued jobs'}: done — collect it from the tray.` }
}

/* ---------- Finance & Accounts ---------- */

export function buildOpenWest(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const where = `Halcyon Group · Finance & Accounts (${a.lv.num}-OW)`
  lamp(a, -13.2, y + 2.35, -10.4, 5, 8, '#fff3e4')
  lamp(a, -13.2, y + 2.35, -7.3, 5, 8, '#fff3e4')
  lamp(a, -16.9, y + 2.35, -6.3, 5, 7, '#fff3e4')
  lamp(a, -16.8, y + 2.3, -10.8, 4, 6, '#fff1de')
  lamp(a, -13.0, y + 2.35, -4.4, 4, 7, '#fff3e4')
  shell3(a, 'open_w', OPEN_W, q.carpetSlate, PORTALS3.openW, q.paintLinen)
  facade(a, 'x', SOUTH, REAR, Z1, C, 1)
  blind(a, `${a.lv.tag}_open_w_s`, 'x', SOUTH, -9.3, Z1 - 0.05, C, 1)
  slot(a, 'z', -11.6, -6.9, -13.2, y + C)
  for (const [u, v] of [[-16.9, -7.9], [-16.9, -5.3], [-13.0, -4.2], [-11.8, -4.2]]) downlight(a, u, v, y + C)
  switchBy(a, { axis: 'z', at: ZO, from: PORTALS3.openW[0], to: PORTALS3.openW[1], into: -1 }, 'Lights')

  // The financial controller's glass office in the south-west corner.
  cabin(a, `a01_${a.lv.tag}_fc`, "Financial controller's office", SOUTH, -15.3, -9.4, 'x1', [-16.2, -15.4], true)
  floorOf(a, q.oakSmoked, { x0: SOUTH, x1: -15.3, z0: REAR, z1: -9.4 })
  execDesk(a, g, `a01_${a.lv.tag}_fc_desk`, -17.1, -10.6, 0, 1.4, 0.75, f.walnut, q.leatherTaupe, q.sheet)
  execChair(a, g, -17.1, -11.35, 0, p.leatherBlack)
  for (const u of [-17.45, -16.75]) visitorChair(a, g, u, -9.85, PI, p.leatherCognac)
  lowCupboard(a, g, `a01_${a.lv.tag}_fc_credenza`, -15.95, REAR + 0.02, 0, 1.0, 0.62, f.walnut, f.stoneTop, 2, 'Credenza')
  smallPlant(a, -15.7, -11.85, y + 0.62)
  card(a, box3(-17.8, y, -11.0, -16.4, y + 0.8, -10.2), "Financial Controller's Office", where, 'The financial controller\'s glass office in the corner of Finance: a walnut desk with a taupe leather inlay, the month\'s close on the screen, two cognac chairs for the auditors, a credenza for the board packs; glass on two façades with blinds.', ['Glass with a privacy band', 'Blinds on both façades'], `${a.lv.tag}_fc`)

  // The bench of six for the accountants, running into the room from the rear glass.
  bench(a, g, { x: -13.2, z: -9.25, ry: PI / 2, n: 3, w: 1.45, d: 0.8, top: s.oak, leg: p.blackSteel, screen: q.feltSage, seat: p.leatherBlack, shows: [q.sheet, q.chart, q.sheet, q.sheet, q.chart, q.sheet], name: `a01_${a.lv.tag}_ow_bench`, dual: true })
  card(a, box3(-14.0, y, -11.4, -12.4, y + 1.2, -7.1), 'Accounts Bench', where, 'Six accountants on an oak bench with a sage felt spine: twin screens each (the ledger on one, the reconciliations on the other), a lockable pedestal, a task chair. Payables to the south, receivables and treasury to the north.', ['6 desks, twin 27″ screens', 'Height-adjustable'], `${a.lv.tag}_ow_bench`)

  // The team lead's desk and the huddle table by the façade.
  execDesk(a, g, `a01_${a.lv.tag}_ow_lead`, -16.8, -7.9, PI / 2, 1.4, 0.75, s.oak, q.leatherTaupe, q.chart)
  execChair(a, g, -17.55, -7.9, PI / 2, p.leatherBlack)
  visitorChair(a, g, -15.95, -7.9, -PI / 2, q.feltSage)
  roundTable(a, g, -16.9, -5.35, 0.5, 0.74, s.oak, p.blackSteel)
  for (let i = 0; i < 4; i++) {
    const t = (i * PI) / 2 + PI / 4
    confChair(a, g, -16.9 + Math.sin(t) * 0.78, -5.35 + Math.cos(t) * 0.78, t + PI, q.feltSage)
  }
  pendant(a, -16.9, -5.35, C, 0.95, 0.2)
  h.box(g, 0.3, 0.004, 0.22, a.x.paper, -16.85, y + 0.745, -5.3).rotation.y = 0.3
  card(a, box3(-17.7, y, -6.15, -16.1, y + 0.8, -4.55), 'Huddle Table', where, 'A round oak table for four by the south glass, for the morning stand-up and the close meetings.', ['Seats 4', 'Pendant over'], `${a.lv.tag}_ow_huddle`)

  // The files by the door, the printer the other side of it.
  for (const u of [-17.85, -16.95]) tallCupboard(a, g, `a01_${a.lv.tag}_ow_files_${u < -17 ? 0 : 1}`, u, Z1, PI, 0.85, 2.0, q.deskWhite, 'Files')
  printer(a, -12.0, -3.5, PI, where)
  lowCupboard(a, g, `a01_${a.lv.tag}_ow_paper`, -12.9, Z1, PI, 0.9, 0.75, q.deskWhite, f.stoneTop, 2, 'Stationery')
  artwork(a, p.art[0], 'z', ZO, -12.6, 1.7, 1.2, 0.6, -1)
  tree(a, -11.6, -11.7, 1.55, 101)
}

/* ---------- Projects & Operations ---------- */

export function buildOpenCentre(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const where = `Halcyon Group · Projects & Operations (${a.lv.num}-OC)`
  const x1 = XB - WT / 2
  lamp(a, -7.2, y + 2.35, -10.6, 5, 8, '#fff3e4')
  lamp(a, -7.2, y + 2.35, -6.85, 5, 8, '#fff3e4')
  lamp(a, -3.3, y + 2.35, -7.6, 4, 7, '#fff3e4')
  lamp(a, -8.0, y + 2.35, -4.3, 4, 7, '#fff3e4')
  shell3(a, 'open_c', OPEN_C, q.carpetCharcoal, PORTALS3.openC, q.paintLinen)
  paint(a, 'x', x1, REAR, Z1, C, -1, q.paintLinen)
  slot(a, 'x', -9.9, -4.5, -8.7, y + C)
  for (const [u, v] of [[-3.2, -11.0], [-3.2, -9.0], [-3.2, -6.2], [-10.3, -4.2], [-4.2, -4.0]]) downlight(a, u, v, y + C)
  switchBy(a, { axis: 'z', at: ZO, from: PORTALS3.openC[0], to: PORTALS3.openC[1], into: -1 }, 'Lights')

  // The glass wall to Finance, a pair of doors in it.
  glazed(a, 'x', XA, REAR, Z1, C, { from: DOORS3.openWC[0], to: DOORS3.openWC[1], name: `a01_${a.lv.tag}_ow_oc`, label: 'Finance ↔ Projects', into: 1, double: true })

  // Two benches of eight.
  const shows = [q.chart, q.timeline, q.sheet, q.chart, q.boardOps, q.sheet, q.chart, q.timeline]
  bench(a, g, { x: -7.2, z: -10.6, ry: 0, n: 4, w: 1.4, d: 0.8, top: s.oak, leg: p.blackSteel, screen: q.feltNavy, seat: p.leatherBlack, shows, name: `a01_${a.lv.tag}_oc_bench_a`, dual: true })
  bench(a, g, { x: -7.2, z: -6.85, ry: 0, n: 4, w: 1.4, d: 0.8, top: s.oak, leg: p.blackSteel, screen: q.feltNavy, seat: p.leatherBlack, shows: [...shows].reverse(), name: `a01_${a.lv.tag}_oc_bench_b`, dual: true })
  const bc = card(a, box3(-10.0, y, -11.4, -4.4, y + 1.2, -6.05), 'Projects & Operations', where, 'Sixteen desks on two oak benches with navy felt spines, twin screens each: the project managers on the near bench, operations and procurement on the far one. The programme for Kallakal Phase 2 is on the screens.', ['16 desks, twin 27″ screens', 'Height-adjustable, lockable pedestals'], `${a.lv.tag}_oc_benches`)
  bc.userData.info.choices = { label: 'Find', options: ['A free desk', 'The programme manager', 'Procurement'] }
  bc.userData.info.action = { label: 'Find', run: (v: string | null) => (v === 'A free desk' || !v ? 'Desk OC-07 on the far bench is free today — it is booked to you until 18:00.' : `${v} sits on the ${v === 'Procurement' ? 'far' : 'near'} bench, by the window.`) }

  // Two phone booths on the rear glass at the north end.
  booth(a, `a01_${a.lv.tag}_oc_booth_a`, -4.25, -3.2, REAR + 0.05, -10.95, q.feltSage, where)
  booth(a, `a01_${a.lv.tag}_oc_booth_b`, -3.15, x1 - 0.02, REAR + 0.05, -10.95, q.feltRust, where)

  // The operations wall: a dashboard and the planning board, a stand-up table before them.
  wallScreen(a, `${a.lv.tag}_oc_ops`, 'x', XB - WT / 2, -9.1, -1, 1.45, q.chart)
  whiteboard(a, 'x', XB - WT / 2, -6.3, 1.45, 2.2, 1.1, -1, q.boardOps)
  h.soft(g, 0.7, 0.04, 1.5, 0.01, s.oak, -3.2, y + 1.03, -6.3)
  for (const v of [-6.85, -5.75]) h.span(g, p.blackSteel, -3.24, -3.16, y, y + 1.01, v - 0.04, v + 0.04)
  h.span(g, p.blackSteel, -3.5, -2.9, y, y + 0.02, -6.95, -5.65)
  for (const v of [-6.7, -5.9]) stool(a, g, -3.85, v, q.feltNavy, 0.76)
  h.box(g, 0.32, 0.02, 0.22, a.x.plastic, -3.15, y + 1.06, -6.5)
  for (let i = 0; i < 3; i++) h.box(g, 0.21, 0.004, 0.3, a.x.paper, -3.25, y + 1.052 + i * 0.002, -6.0 + i * 0.08).rotation.y = i * 0.2
  const ops = card(a, box3(-3.6, y, -7.1, x1, y + 2.0, -5.5), 'Planning Wall', where, 'Where the week is run: the operations dashboard (sites, programme, cash) on a 65″ screen, the planning board for the projects beside it, a stand-up table and two stools for the 9:15 meeting.', ['65″ live dashboard', 'Magnetic planning board'], `${a.lv.tag}_oc_planning`)
  ops.userData.info.choices = { label: 'Show', options: ['Programme', 'Site status', 'Cash this month'] }
  ops.userData.info.action = { label: 'Show', run: (v: string | null) => `The dashboard now shows ${(v ?? 'Programme').toLowerCase()}.` }

  // Storage on the corridor wall, plants.
  for (const [i, u] of [-4.6, -3.1].entries()) lowCupboard(a, g, `a01_${a.lv.tag}_oc_store_${i}`, u, Z1, PI, 1.4, 0.75, q.oakSmoked, f.stoneTop, 2, 'Cupboard')
  h.books(g, -4.4, Z1 - 0.25, y + 0.75, 3)
  smallPlant(a, -3.0, Z1 - 0.25, y + 0.75)
  tallCupboard(a, g, `a01_${a.lv.tag}_oc_files`, -9.6, Z1, PI, 1.0, 2.0, q.oakSmoked, 'Files')
  tree(a, -10.6, -11.7, 1.55, 102)
  tree(a, -10.55, -3.55, 1.5, 103)
}

/* ---------- Strategy & Legal ---------- */

export function buildDepartment(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const where = `Halcyon Group · Strategy & Legal (${a.lv.num}-DO)`
  const x0 = XB + WT / 2
  const x1 = XH - WT / 2
  lamp(a, 2.4, y + 2.35, -10.4, 5, 7, '#fff3e4')
  lamp(a, 1.0, y + 2.35, -6.85, 5, 8, '#fff3e4')
  lamp(a, 5.3, y + 2.35, -5.6, 4, 7, '#fff3e4')
  lamp(a, -0.6, y + 2.3, -10.8, 4, 6, '#fff1de')
  lamp(a, 5.4, y + 2.3, -10.8, 4, 6, '#fff1de')
  shell3(a, 'dept', DEPT, q.carpetSlate, PORTALS3.dept, q.paintStone)
  paint(a, 'x', x0, REAR, Z1, C, 1, q.paintStone)
  paint(a, 'x', x1, REAR, DOORS3.hr[0] - 0.06, C, -1, q.paintStone)
  paint(a, 'x', x1, DOORS3.hr[1] + 0.06, Z1, C, -1, q.paintStone)
  for (const [u, v] of [[-0.9, -6.0], [3.0, -6.0], [5.6, -7.8], [5.6, -4.0], [-1.2, -4.0]]) downlight(a, u, v, y + C)
  switchBy(a, { axis: 'z', at: ZO, from: PORTALS3.dept[0], to: PORTALS3.dept[1], into: -1 }, 'Lights')

  // The two glass offices in the corners.
  const offices: [string, string, number, number, 'x0' | 'x1', [number, number], boolean, number, Material, Material][] = [
    ['gc', 'General Counsel', XB, 0.85, 'x1', [-0.05, 0.75], true, -0.6, f.walnut, q.sheet],
    ['st', 'Head of Strategy', 3.95, XH, 'x0', [4.05, 4.85], false, 5.5, s.oak, q.chart],
  ]
  for (const [k, title, ox0, ox1, open, door, hinge, cx, top, show] of offices) {
    cabin(a, `a01_${a.lv.tag}_${k}`, `${title}'s office`, ox0, ox1, -9.3, open, door, hinge)
    floorOf(a, q.oakSmoked, { x0: ox0, x1: ox1, z0: REAR, z1: -9.3 })
    execDesk(a, g, `a01_${a.lv.tag}_${k}_desk`, cx, -10.65, 0, 1.4, 0.75, top, q.leatherTaupe, show)
    execChair(a, g, cx, -11.4, 0, p.leatherBlack)
    for (const u of [cx - 0.35, cx + 0.35]) visitorChair(a, g, u, -9.85, PI, k === 'gc' ? p.leatherCognac : q.feltSage)
    card(a, box3(cx - 0.7, y, -11.05, cx + 0.7, y + 0.8, -10.25), `${title}'s Office`, where, k === 'gc' ? 'The general counsel\'s glass office: a walnut desk, the contracts in review on the screen, two chairs for counterparties; blinds on the rear glass, a privacy band on the glass.' : 'The head of strategy\'s glass office: an oak desk, the group\'s five-year plan on the screen, two chairs; blinds on the rear glass.', [k === 'gc' ? 'Contracts, disputes, compliance' : 'Planning, M&A, investor relations'], `${a.lv.tag}_${k}`)
  }

  // The project table between the offices on the glass.
  confTable(a, g, 2.4, -10.45, 0, 2.0, 1.0, s.oak, q.leatherTaupe)
  for (const sx of [-0.6, 0, 0.6]) {
    visitorChair(a, g, 2.4 + sx, -11.25, 0, q.feltNavy)
    visitorChair(a, g, 2.4 + sx, -9.65, PI, q.feltNavy)
  }
  for (const px of [1.85, 2.95]) pendant(a, px, -10.45, C, 0.95, 0.17)
  for (let i = 0; i < 4; i++) h.box(g, 0.21, 0.005, 0.3, a.x.paper, 1.8 + i * 0.4, y + 0.764, -10.5 + (i % 2) * 0.15).rotation.y = (i - 1.5) * 0.25
  const pt = card(a, box3(1.4, y, -10.95, 3.4, y + 0.8, -9.95), 'Project Table', where, 'An oak table for six between the two offices, on the rear glass: the deal team\'s table, today the data room for the acquisition of a solar developer.', ['Seats 6', 'Under two pendants'], `${a.lv.tag}_dept_table`)
  pt.userData.info.choices = { label: 'Book', options: ['Deal team · 10:00–12:00', 'Contract review · 14:00–15:30', 'Board paper drafting · 16:00–18:00'] }
  pt.userData.info.action = { label: 'Book', run: (v: string | null) => `The project table is booked: ${v ?? 'Deal team · 10:00–12:00'}.` }

  // The bench of six for the analysts and associates.
  bench(a, g, { x: 1.0, z: -6.85, ry: 0, n: 3, w: 1.4, d: 0.8, top: s.oak, leg: f.bronze, screen: q.feltNavy, seat: q.leatherTaupe, shows: [q.sheet, q.chart, q.sheet, q.timeline, q.chart, q.sheet], name: `a01_${a.lv.tag}_do_bench`, dual: true })
  card(a, box3(-1.1, y, -7.65, 3.1, y + 1.2, -6.05), 'Analysts\' Bench', where, 'Six desks for the strategy analysts and the legal associates on an oak bench with bronze legs: twin screens, a lockable pedestal each.', ['6 desks, twin 27″ screens'], `${a.lv.tag}_do_bench`)

  // The deal board on the corridor wall, the legal library on the wall to HR.
  whiteboard(a, 'z', ZO, -0.85, 1.45, 2.0, 1.05, -1, q.boardDeal)
  for (const [i, v] of [-6.6, -5.65].entries()) tallCupboard(a, g, `a01_${a.lv.tag}_do_library_${i}`, x1, v, -PI / 2, 0.9, 2.1, f.walnut, 'Legal library')
  const lib = card(a, box3(x1 - 0.5, y, -7.05, x1, y + 2.1, -5.2), 'Legal Library', where, 'The legal team\'s library and deal files in walnut cupboards that lock: the statutes, the group\'s contracts and title deeds, board minutes since 2009.', ['Locked; keys at reception', 'Fire-rated'], `${a.lv.tag}_library`)
  void lib
  lowCupboard(a, g, `a01_${a.lv.tag}_do_store`, 4.7, Z1, PI, 1.4, 0.75, f.walnut, f.stoneTop, 2, 'Cupboard')
  printer(a, 5.85, -3.5, PI, where)
  smallPlant(a, 4.3, Z1 - 0.25, y + 0.75)
  artwork(a, p.art[2], 'z', ZO, 4.7, 1.75, 1.2, 0.6, -1)
  loungeChair(a, g, -1.55, -4.0, PI * 0.8, p.leatherCognac)
  floorLamp(a, g, -1.95, -3.5, 1.5)
  tree(a, 3.65, -11.7, 1.5, 104)

  // The door to HR, in walnut.
  const d = { axis: 'x' as const, at: XH, from: DOORS3.hr[0], to: DOORS3.hr[1], into: 1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_hr`, label: 'HR & Administration', glass: 'vision', leaf: f.walnut, sign: [`${a.lv.num}-HR`, 'HR & Admin'] })
}

/* ---------- HR & Administration ---------- */

export function buildHR(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const where = `Halcyon Group · HR & Administration (${a.lv.num}-HR)`
  const x0 = XH + WT / 2
  const x1 = XK - WT / 2
  const z1 = ZH - WT / 2
  lamp(a, 8.2, y + 2.35, -10.5, 5, 7, '#fff3e4')
  lamp(a, 10.4, y + 2.35, -10.2, 4, 6, '#fff3e4')
  lamp(a, 9.0, y + 2.35, -8.4, 4, 6, '#fff3e4')
  floorOf(a, q.carpetSlate, HR)
  h.plate(g, rectPts(x0, x1, REAR, z1), [], y + C, f.ceiling)
  facade(a, 'z', REAR, x0, x1, C, 1)
  blind(a, `${a.lv.tag}_hr`, 'z', REAR, x0 + 0.05, x1 - 0.05, C, 1)
  paint(a, 'x', x0, REAR, DOORS3.hr[0] - 0.06, C, 1, q.paintLinen)
  paint(a, 'x', x0, DOORS3.hr[1] + 0.06, z1, C, 1, q.paintLinen)
  paint(a, 'x', x1, REAR, z1, C, -1, q.paintLinen)
  paint(a, 'z', z1, x0, x1, C, -1, q.paintLinen)
  for (const [u, v] of [[8.1, -11.4], [8.1, -9.8], [10.4, -11.4], [9.7, -7.9]]) downlight(a, u, v, y + C)
  switchBy(a, { axis: 'x', at: XH, from: DOORS3.hr[0], to: DOORS3.hr[1], into: 1 }, 'Lights')

  // The two administrators on a single bench along the wall to Strategy & Legal.
  bench(a, g, { x: x0, z: -10.6, ry: PI / 2, n: 2, w: 1.4, d: 0.75, single: true, top: s.oak, leg: p.blackSteel, screen: q.feltSage, seat: p.leatherBlack, shows: [q.sheet, q.slideHR], name: `a01_${a.lv.tag}_hr_bench` })
  card(a, box3(x0, y, -12.0, x0 + 1.2, y + 1.2, -9.2), 'Administration', where, 'Two desks for the office administrator and the HR executive: payroll, leave and travel on the screens, the visitors\' and couriers\' log, the stationery and pass cupboards behind them.', ['2 desks', 'Pass printer, payroll terminal'], `${a.lv.tag}_hr_admin`)

  // The HR manager's desk facing the room, two chairs before it.
  execDesk(a, g, `a01_${a.lv.tag}_hr_desk`, 10.45, -10.35, -PI / 2, 1.4, 0.75, f.walnut, q.leatherTaupe, q.slideHR)
  execChair(a, g, 11.2, -10.35, -PI / 2, p.leatherBlack)
  for (const v of [-10.7, -10.0]) visitorChair(a, g, 9.6, v, PI / 2, q.feltSage)
  const m = card(a, box3(10.05, y, -11.05, 10.85, y + 0.8, -9.65), 'HR Manager', where, 'The HR manager\'s walnut desk: the people dashboard on the screen (headcount, open roles, leave), two sage chairs for a conversation across it.', ['Head of HR & Administration'], `${a.lv.tag}_hr_manager`)
  m.userData.info.choices = { label: 'Ask about', options: ['Leave balance', 'Payslip', 'A new joiner'] }
  m.userData.info.action = { label: 'Ask', run: (v: string | null) => (v === 'A new joiner' ? 'The joiner\'s pass, laptop and desk are ready for Monday; the induction is at 10:00 in the team room.' : `${v ?? 'Leave balance'}: it is on its way to your inbox from the HR system.`) }

  // The interview table by the door, the personnel files, the screen.
  roundTable(a, g, 9.0, -8.45, 0.42, 0.74, s.oak, f.bronze)
  visitorChair(a, g, 8.35, -8.45, PI / 2, p.leatherCognac)
  visitorChair(a, g, 9.65, -8.45, -PI / 2, p.leatherCognac)
  h.box(g, 0.22, 0.004, 0.3, a.x.paper, 9.0, y + 0.745, -8.45).rotation.y = 0.2
  h.cyl(g, 0.035, 0.03, 0.1, f.ceramic, 9.2, y + 0.79, -8.3, 14)
  const iv = card(a, box3(8.1, y, -8.9, 9.9, y + 0.8, -8.0), 'Interview Table', where, 'A round oak table for two by the door: interviews, appraisals and the conversations that need a closed door.', ['Seats 2', 'Door closes for privacy'], `${a.lv.tag}_hr_interview`)
  iv.userData.info.choices = { label: 'Room for', options: ['Interview', 'Appraisal', 'Exit interview'] }
  iv.userData.info.action = { label: 'Reserve', run: (v: string | null) => `HR is reserved for ${(v ?? 'Interview').toLowerCase()} for the next hour — the door sign shows "In session".` }
  tallCupboard(a, g, `a01_${a.lv.tag}_hr_files`, 10.95, z1, PI, 1.0, 2.0, q.deskGrey, 'Personnel files')
  card(a, box3(10.45, y, z1 - 0.5, 11.45, y + 2.0, z1), 'Personnel Files', where, 'The personnel files in a locked steel cupboard: contracts, appraisals, the statutory registers. Only HR holds the key.', ['Locked', 'Statutory registers'], `${a.lv.tag}_hr_files`)
  wallScreen(a, `${a.lv.tag}_hr`, 'z', ZH - WT / 2, 8.6, -1, 1.0, q.slideHR)
  artwork(a, p.art[1], 'x', XK, -10.35, 1.85, 1.1, 0.6, -1)
  smallPlant(a, x0 + 0.3, -9.1, y + 0.75)
  rug(a, p.rug, 8.0, 10.0, -9.05, -7.85)
  void loungeChair
  void ZH
}
