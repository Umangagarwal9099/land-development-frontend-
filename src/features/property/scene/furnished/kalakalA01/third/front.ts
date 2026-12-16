import { signLine } from '../../kalakalHotel/ctx'
import { lamp } from '../../kalakalHotel/ground/interact'
import { bookcase, box3, card, doorway, lowCupboard, onWall, switchBy, taskChair, visitorChair, whiteboard } from '../../kalakalHospital/ground/parts'
import { MEET_X, RETURN } from '../plan'
import { artwork, coffeeTable, downlight, floorLamp, floorOf, loungeChair, pendant, rug, sideTable, sofa, tree } from '../ground/parts'
import { confChair, wallScreen } from '../ground/rooms'
import { booking } from '../first/front'
import { PI, blank, blind, ceil, confTable, execChair, execDesk, facade, glazed, paint, slot, type FA } from '../first/parts'
import { CEIL, EAST, SOUTH, WT, X1, XD, ZM, ZQ } from '../first/plan'
import { smallPlant } from '../first/suites'
import { racetrack } from '../second/front'
import { CEO, CONFERENCE3, DOORS3, EXECUTIVE, MEETING3, RECEPTION3, TEAM, XCE, XEX, XEX2, XM } from './plan'

/*
 * The third floor's front: Halcyon Group's public face and its leaders' rooms.
 *
 *   reception   open to the hall from the lifts: a backlit onyx wall with the company's name in
 *               brass, a walnut desk with a travertine ledge facing the hall, a waiting sofa;
 *   meeting     six at an oak table, a screen, glass to the road with blinds;
 *   boardroom   eight at a walnut table with a dark stone inlay, the screen at its head, a
 *               credenza, a frosted glass front on the hall;
 *   MD          the managing director's cabin: a walnut desk facing the door, a leather chair, a
 *               credenza and books, the road behind;
 *   executive   two cabins side by side off the lift lobby, a desk and a chair for a visitor each;
 *   team room   the company's own room for workshops and reviews: a long table for nine, a screen,
 *               a whiteboard, a sofa by the glass.
 */

const RET_S = MEET_X.south - RETURN
/** Dark bronze lettering, to read against the backlit onyx (brass washes out on it). */
const ONYX_INK = { face: '#3b2a1a', emissive: '#000000', intensity: 0, side: '#24180e', weight: 700 }
const where = (a: FA, room: string) => `Halcyon Group · ${room} (${a.lv.num}-${room === 'Boardroom' ? 'CR' : room === 'Reception' ? 'RC' : room === 'Meeting Room' ? 'MR' : room === 'Team Room' ? 'TR' : room === 'Managing Director' ? 'MD' : 'EX'})`

/* ---------- the reception ---------- */

export function buildReception3(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const x0 = XD + WT / 2
  const z0 = ZQ + WT / 2
  const z1 = ZM - WT / 2
  const C = CEIL.room
  floorOf(a, f.floor, RECEPTION3)
  h.span(g, f.floorInlay, x0 + 0.3, XM - 0.3, y + 0.001, y + 0.0025, z0 + 0.25, z1 - 0.25)
  ceil(a, { ...RECEPTION3, x0: XD }, C, f.ceiling)
  // A walnut header frames the opening to the hall; a slot over the desk, downlights over the sofa.
  h.span(g, f.walnut, XM - 0.06, XM + 0.06, y + 2.42, y + C, z0, z1)
  slot(a, 'z', z0 + 0.2, z1 - 0.2, 3.25, y + C)
  for (const [u, v] of [[4.3, -0.1], [5.4, -0.1], [5.4, 1.1]]) downlight(a, u, v, y + C)
  lamp(a, 3.6, y + 2.35, 0.5, 5, 7, '#fff1de')
  lamp(a, 5.2, y + 2.35, 0.3, 4.5, 7, '#fff1de')
  // Glass to the corridor behind; the wall to the meeting room in linen.
  glazed(a, 'z', ZQ, x0, XM - 0.06, C)
  paint(a, 'z', z1, x0, DOORS3.meeting[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'z', z1, DOORS3.meeting[1] + 0.06, XM - 0.06, C, -1, q.paintLinen)

  // The feature wall: backlit onyx in a bronze frame, the company's name in brass over it.
  const w0 = z0 + 0.12
  const w1 = z1 - 0.12
  h.span(g, f.bronze, x0, x0 + 0.04, y + 0.08, y + C - 0.08, w0 - 0.04, w1 + 0.04)
  h.span(g, f.onyx, x0 + 0.04, x0 + 0.055, y + 0.12, y + C - 0.12, w0, w1)
  h.span(g, a.lit.led, x0 + 0.005, x0 + 0.04, y + 0.1, y + 0.12, w0, w1)
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'HALCYON GROUP', 0.11, 0.018, ONYX_INK)
  nm.position.set(x0 + 0.06, y + 1.85, (w0 + w1) / 2)
  nm.rotation.y = PI / 2
  g.add(nm)
  const sub = signLine(sctx, 'INFRASTRUCTURE · CONSUMER · TECHNOLOGY', 0.032, 0.006, ONYX_INK)
  sub.position.set(x0 + 0.06, y + 1.66, (w0 + w1) / 2)
  sub.rotation.y = PI / 2
  g.add(sub)

  // The desk: fluted walnut facing the hall, a travertine ledge, an oak work top behind.
  const dx0 = 2.9
  const dx1 = 3.5
  const dz0 = -0.2
  const dz1 = 1.2
  h.panel(g, f.fluted(dz1 - dz0), dx1 - 0.03, dx1, y + 0.06, y + 1.05, dz0, dz1)
  h.span(g, f.bronze, dx1 - 0.03, dx1 + 0.005, y, y + 0.06, dz0, dz1)
  for (const v of [dz0, dz1 - 0.03]) h.span(g, f.walnut, dx0, dx1 - 0.03, y + 0.06, y + 1.05, v, v + 0.03)
  h.soft(g, 0.34, 0.04, dz1 - dz0 + 0.06, 0.01, f.travertine, dx1 - 0.1, y + 1.07, (dz0 + dz1) / 2)
  h.span(g, s.oak, dx0, dx1 - 0.2, y + 0.72, y + 0.75, dz0 + 0.03, dz1 - 0.03)
  h.span(g, a.lit.led, dx1 + 0.002, dx1 + 0.006, y + 0.04, y + 0.06, dz0 + 0.05, dz1 - 0.05)
  taskChair(a, g, 2.45, 0.5, PI / 2, p.leatherBlack)
  const mon = h.at(3.0, 0.75, PI / 2, y + 0.75)
  g.add(mon)
  h.box(mon, 0.2, 0.01, 0.15, a.x.plastic, 0, 0.005, 0)
  h.box(mon, 0.035, 0.32, 0.03, a.x.plastic, 0, 0.17, -0.03)
  h.box(mon, 0.55, 0.33, 0.025, a.x.plastic, 0, 0.36, 0)
  h.box(mon, 0.52, 0.3, 0.003, p.kiosk, 0, 0.36, 0.014)
  h.orchid(g, 3.4, -0.05, y + 1.09, 0.6)
  const tab = h.at(3.42, 0.95, PI / 2 + 0.25, y + 1.09)
  g.add(tab)
  h.box(tab, 0.26, 0.012, 0.18, a.x.plastic, 0, 0.006, 0).rotation.x = -0.25
  h.box(tab, 0.24, 0.002, 0.16, p.kiosk, 0, 0.014, 0).rotation.x = -0.25
  const desk = card(a, box3(dx0, y, dz0, dx1 + 0.1, y + 1.1, dz1), 'Reception', where(a, 'Reception'), 'Halcyon Group\'s reception, open to the hall from the lifts: a fluted walnut desk with a travertine ledge before a wall of backlit onyx lettered in brass. Visitors are signed in, given a pass and met by their host; couriers are received here.', ['Staffed 8:30–19:00', 'Visitor passes, couriers, room bookings'], `${a.lv.tag}_reception`)
  desk.userData.info.choices = { label: 'Visiting', options: ['The managing director', 'Finance & Accounts', 'Projects & Operations', 'Strategy & Legal', 'HR — an interview'] }
  desk.userData.info.action = { label: 'Sign in', run: (c: string | null) => `Signed in to see ${(c ?? 'the managing director').replace(/^The /, 'the ')} — your host is on the way. Please take a seat; your pass is printing.` }

  // Waiting: a sofa against the glass, a stone table, a lamp, a tree.
  rug(a, p.rug, 3.95, 5.95, -0.55, 0.95)
  sofa(a, g, 4.95, -0.2, 0, 1.7, f.boucle, p.velvetMoss)
  coffeeTable(a, g, 4.95, 0.5, 0.95, 0.45)
  h.books(g, 4.8, 0.5, y + 0.41, 2)
  sideTable(a, g, 3.85, -0.3)
  floorLamp(a, g, 6.0, -0.4, 1.55)
  tree(a, 2.45, -0.4, 1.6, 94)
  void q
  booking(a, `${a.lv.tag}_meeting`, `Meeting Room ${a.lv.num}-MR`, 'z', ZM, DOORS3.meeting[0] - 0.3, -1, '6 seats')
}

/* ---------- the meeting room ---------- */

export function buildMeeting3(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const x0 = XD + WT / 2
  const x1 = XM - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.carpetSlate, MEETING3)
  rug(a, p.rugDark, 2.6, 5.0, 2.2, 4.15)
  ceil(a, { ...MEETING3, z1: EAST + WT / 2 }, C, f.ceiling)
  for (const [u, v] of [[2.5, 2.2], [5.6, 2.2], [2.5, 4.2], [5.6, 4.2]]) downlight(a, u, v, y + C)
  lamp(a, 3.8, y + 2.35, 3.2, 5.5, 7, '#fff1de')
  facade(a, 'z', EAST, x0, x1, C, -1)
  blind(a, `${a.lv.tag}_meeting`, 'z', EAST, x0 + 0.05, x1 - 0.05, C, -1)
  paint(a, 'z', z0, DOORS3.meeting[1] + 0.06, x1, C, 1, q.paintLinen)
  paint(a, 'z', z0, x0, DOORS3.meeting[0] - 0.06, C, 1, q.paintLinen)
  paint(a, 'x', x1, z0, z1, C, -1, q.paintLinen)
  // The screen wall: smoked oak to the ceiling, a 55″ screen; the credenza on the other wall.
  h.span(g, q.oakSmoked, x0, x0 + 0.025, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_meeting`, 'x', XD + 0.025, 3.2, 1, 1.25, q.slideMeeting)
  lowCupboard(a, g, `a01_${a.lv.tag}_meeting_credenza`, x1, 3.45, -PI / 2, 1.4, 0.62, q.oakSmoked, f.stoneTop, 2, 'Credenza')
  h.tray(g, x1 - 0.25, 3.2, y + 0.62, 0.3, 0.22)
  artwork(a, p.art[3], 'x', XM, 3.45, 1.7, 1.0, 0.6, -1)
  // The table: oak with a leather inlay, six chairs.
  const TX = 3.75
  const TZ = 3.2
  confTable(a, g, TX, TZ, 0, 2.0, 1.0, s.oak, q.leatherTaupe)
  for (const sx of [-0.6, 0, 0.6]) {
    confChair(a, g, TX + sx, TZ - 0.8, 0, p.velvetMoss)
    confChair(a, g, TX + sx, TZ + 0.8, PI, p.velvetMoss)
  }
  for (const px of [TX - 0.55, TX + 0.55]) pendant(a, px, TZ, C, 0.95, 0.18)
  const d = { axis: 'z' as const, at: ZM, from: DOORS3.meeting[0], to: DOORS3.meeting[1], into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_meeting`, label: 'Meeting room', glass: 'full', leaf: f.walnut, sign: [`${a.lv.num}-MR`, 'Meeting Room'] })
  switchBy(a, d, 'Lights')
  card(a, box3(TX - 1.0, y, TZ - 0.5, TX + 1.0, y + 0.8, TZ + 0.5), 'Meeting Room', where(a, 'Meeting Room'), 'A six-seat room behind the reception for visitors and the company\'s own meetings: an oak table with a taupe leather inlay, moss velvet chairs, a 55″ screen on a smoked-oak wall, glass to the road with a blind.', ['6 seats', '55″ screen, video calls'], `${a.lv.tag}_meeting_room`)
}

/* ---------- the boardroom ---------- */

export function buildConference3(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const x0 = XM + WT / 2
  const x1 = XCE - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.carpetCharcoal, CONFERENCE3)
  rug(a, p.rugDark, 7.2, 10.2, 2.05, 4.3)
  ceil(a, { ...CONFERENCE3, z1: EAST + WT / 2 }, C, f.ceiling)
  // A linear light in bronze over the table, downlights round it.
  const TX = 8.9
  const TZ = 3.15
  h.span(g, f.bronze, TX - 1.2, TX + 1.2, y + 2.2, y + 2.26, TZ - 0.05, TZ + 0.05)
  h.span(g, a.lit.led, TX - 1.18, TX + 1.18, y + 2.195, y + 2.2, TZ - 0.04, TZ + 0.04)
  for (const u of [TX - 0.9, TX + 0.9]) h.cyl(g, 0.004, 0.004, C - 2.26, f.brass, u, y + (2.26 + C) / 2, TZ, 6)
  for (const [u, v] of [[6.7, 2.1], [10.1, 2.1], [6.7, 4.2], [10.1, 4.2]]) downlight(a, u, v, y + C)
  lamp(a, TX, y + 2.3, TZ, 6, 7, '#fff1de')
  glazed(a, 'z', ZM, x0, x1, C, { from: DOORS3.conference[0], to: DOORS3.conference[1], name: `a01_${a.lv.tag}_boardroom`, label: 'Boardroom', into: 1 })
  facade(a, 'z', EAST, x0, x1, C, -1)
  blind(a, `${a.lv.tag}_boardroom`, 'z', EAST, x0 + 0.05, x1 - 0.05, C, -1)
  // The screen at the head in walnut, its camera; the credenza on the far wall under a picture.
  h.span(g, f.walnut, x0, x0 + 0.025, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_boardroom`, 'x', XM + 0.025, TZ, 1, 1.66, q.slideConference)
  h.box(g, 0.06, 0.05, 0.22, a.x.plastic, x0 + 0.06, y + 2.06, TZ)
  paint(a, 'x', x1, z0, z1, C, -1, q.paintStone)
  lowCupboard(a, g, `a01_${a.lv.tag}_boardroom_credenza`, x1, TZ, -PI / 2, 1.8, 0.62, f.walnut, f.stoneDark, 3, 'Credenza')
  artwork(a, p.art[1], 'x', XCE, TZ, 1.75, 1.2, 0.7, -1)
  h.box(g, 0.45, 0.25, 0.3, a.x.plasticLight, x1 - 0.3, y + 0.75, TZ - 0.55)
  // The table: walnut with a dark stone inlay; eight leather chairs.
  confTable(a, g, TX, TZ, 0, 2.6, 1.15, f.walnut, f.stoneDark)
  for (const sx of [-0.95, -0.32, 0.32, 0.95]) {
    confChair(a, g, TX + sx, TZ - 0.88, 0, p.leatherBlack)
    confChair(a, g, TX + sx, TZ + 0.88, PI, p.leatherBlack)
  }
  for (const sx of [-0.6, 0.6]) h.box(g, 0.12, 0.03, 0.12, a.x.plastic, TX + sx, y + 0.765, TZ)
  h.orchid(g, TX, TZ, y + 0.755, 0.55)
  booking(a, `${a.lv.tag}_boardroom`, `Boardroom ${a.lv.num}-CR`, 'z', ZM, DOORS3.conference[1] + 0.3, -1, '8 seats', false)
  switchBy(a, { axis: 'z', at: ZM, from: DOORS3.conference[0], to: DOORS3.conference[1], into: 1 }, 'Lights')
  const c = card(a, box3(TX - 1.3, y, TZ - 0.58, TX + 1.3, y + 0.8, TZ + 0.58), 'Boardroom', where(a, 'Boardroom'), 'The company\'s boardroom off the hall: a walnut table with a dark emperador inlay and two speakerphones in its spine, eight black leather chairs, a 75″ screen at its head with a room camera, a credenza for the papers, glass to the hall with a frosted band.', ['8 seats', '75″ screen, room camera', 'Ceiling microphones'], `${a.lv.tag}_boardroom`)
  c.userData.info.choices = { label: 'Set up for', options: ['Board meeting', 'Investor call', 'Client presentation'] }
  c.userData.info.action = { label: 'Set up', run: (v: string | null) => `${v ?? 'Board meeting'}: the screen is on, the camera framed, the blinds half down; reception will bring coffee at the start.` }
}

/* ---------- the managing director's cabin ---------- */

export function buildCEO(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const x0 = XCE + WT / 2
  const x1 = XEX - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.oakSmoked, CEO)
  rug(a, p.rugDark, 11.0, 13.2, 2.1, 4.35)
  ceil(a, { ...CEO, z1: EAST + WT / 2 }, C, f.ceiling)
  for (const [u, v] of [[11.0, 2.1], [12.95, 2.1], [11.0, 4.2]]) downlight(a, u, v, y + C)
  lamp(a, 12.0, y + 2.35, 3.0, 5, 7, '#fff1de')
  facade(a, 'z', EAST, x0, x1, C, -1)
  blind(a, `${a.lv.tag}_ceo`, 'z', EAST, x0 + 0.05, x1 - 0.05, C, -1)
  // Walnut on the wall behind the visitors, linen elsewhere.
  h.span(g, f.walnut, x0, x1, y, y + C, z0, z0 + 0.025)
  paint(a, 'x', x0, z0, z1, C, 1, q.paintStone)
  h.span(g, f.fluted(z1 - z0 - 0.4), x1 - 0.03, x1, y, y + C, z0 + 0.2, z1 - 0.2)
  // The desk facing the door, the chair with the road behind it, two chairs for visitors.
  execDesk(a, g, `a01_${a.lv.tag}_ceo_desk`, 12.15, 3.3, PI, 1.6, 0.8, f.walnut, p.leatherBlack, q.chart)
  execChair(a, g, 12.15, 4.05, PI, p.leatherBlack)
  for (const u of [11.75, 12.55]) visitorChair(a, g, u, 2.38, 0, p.leatherCognac)
  // The credenza on the south wall with books and a photograph; a reading lamp.
  lowCupboard(a, g, `a01_${a.lv.tag}_ceo_credenza`, x0, 3.55, PI / 2, 1.5, 0.62, f.walnut, f.onyx, 3, 'Credenza')
  h.books(g, x0 + 0.25, 3.2, y + 0.62, 4)
  h.box(g, 0.02, 0.22, 0.17, f.bronze, x0 + 0.2, y + 0.73, 3.85)
  smallPlant(a, x0 + 0.25, 4.15, y + 0.62)
  artwork(a, p.art[2], 'x', XCE, 3.55, 1.75, 1.0, 0.65, 1)
  floorLamp(a, g, x1 - 0.3, 4.25, 1.5)
  const d = { axis: 'z' as const, at: ZM, from: DOORS3.ceo[0], to: DOORS3.ceo[1], into: 1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_ceo`, label: "Managing director's office", glass: 'none', leaf: f.walnut, sign: [`${a.lv.num}-MD`, 'Managing Director'] })
  switchBy(a, d, 'Lights')
  const c = card(a, box3(11.35, y, 2.9, 12.95, y + 0.8, 3.7), "Managing Director's Office", where(a, 'Managing Director'), 'The managing director\'s cabin beside the lifts: a walnut desk with a black leather inlay facing the door, the group\'s results on the laptop, two cognac chairs for visitors, a walnut credenza topped with onyx, fluted walnut on the wall to the cabins, the road behind with a blind.', ['1,600 × 800 walnut desk', 'Blind on the façade', 'Private line to reception'], `${a.lv.tag}_ceo`)
  c.userData.info.choices = { label: 'Status', options: ['Available', 'In a meeting', 'Do not disturb'] }
  c.userData.info.action = { label: 'Set', run: (v: string | null) => `The MD's status is now "${v ?? 'Available'}" — the light by the door and the reception panel show it.` }
}

/* ---------- the executive cabins ---------- */

export function buildExecutive(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.oakSmoked, EXECUTIVE)
  ceil(a, { ...EXECUTIVE, z1: EAST + WT / 2 }, C, f.ceiling)
  lamp(a, (XEX + XEX2) / 2, y + 2.35, 3.2, 4, 6, '#fff1de')
  lamp(a, (XEX2 + 16.3) / 2, y + 2.35, 3.2, 4, 6, '#fff1de')
  const cabins: [string, string, number, number, [number, number], boolean, string, typeof p.leatherBlack][] = [
    ['a', 'Chief Financial Officer', XEX + WT / 2, XEX2 - WT / 2, DOORS3.execA, true, 'CFO', p.leatherCognac],
    ['b', 'Chief Operating Officer', XEX2 + WT / 2, 16.3 - WT / 2, DOORS3.execB, false, 'COO', q.leatherTaupe],
  ]
  for (const [k, title, x0, x1, door, hingeEnd, short, leather] of cabins) {
    const cx = (x0 + x1) / 2
    facade(a, 'z', EAST, x0, x1, C, -1)
    blind(a, `${a.lv.tag}_exec_${k}`, 'z', EAST, x0 + 0.05, x1 - 0.05, C, -1)
    paint(a, 'x', x0, z0, z1, C, 1, q.paintStone)
    paint(a, 'x', x1, z0, z1, C, -1, q.paintStone)
    paint(a, 'z', z0, x0, door[0] - 0.06, C, 1, q.paintStone)
    paint(a, 'z', z0, door[1] + 0.06, x1, C, 1, q.paintStone)
    for (const v of [2.3, 3.9]) downlight(a, cx, v, y + C)
    execDesk(a, g, `a01_${a.lv.tag}_exec_${k}_desk`, cx, 3.45, PI, 1.15, 0.6, s.oak, leather, k === 'a' ? q.sheet : q.chart)
    execChair(a, g, cx, 4.02, PI, p.leatherBlack)
    visitorChair(a, g, cx + (k === 'a' ? 0.15 : -0.15), 2.82, 0, leather)
    // A shelf on the side wall with books and a plant; a picture opposite.
    const sw = k === 'a' ? x0 : x1
    const sn = k === 'a' ? 1 : -1
    onWall(a, s.oak, 'x', sw - sn * (WT / 2), 3.1, 1.55, 1.0, 0.03, sn as 1 | -1, 0.25)
    h.books(g, sw + sn * 0.13, 2.85, y + 1.565, 3)
    smallPlant(a, sw + sn * 0.13, 3.4, y + 1.565)
    artwork(a, p.art[k === 'a' ? 3 : 1], 'x', k === 'a' ? XEX2 : 16.3, 3.1, 1.6, 0.6, 0.8, -sn as 1 | -1)
    const d = { axis: 'z' as const, at: ZM, from: door[0], to: door[1], into: 1 as const, hingeAtEnd: hingeEnd }
    doorway(a, { ...d, name: `a01_${a.lv.tag}_exec_${k}`, label: `${short}'s cabin`, glass: 'vision', leaf: f.walnut, sign: [`${a.lv.num}-EX${k.toUpperCase()}`, short] })
    switchBy(a, d, 'Lights')
    card(a, box3(cx - 0.6, y, 3.15, cx + 0.6, y + 0.8, 3.75), `${short}'s Cabin`, where(a, 'Executive'), `The ${title.toLowerCase()}'s cabin off the lift lobby: a compact oak desk with a leather writing inlay facing the door, a chair for one visitor, a shelf of books, the road behind a blind. ${k === 'a' ? 'The month\'s close on the screen.' : 'The projects dashboard on the screen.'}`, [`${title}`, '1,150 × 600 oak desk'], `${a.lv.tag}_exec_${k}`)
  }
}

/* ---------- the team room ---------- */

export function buildTeamRoom(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const x1 = X1 - WT / 2
  const z0 = ZQ + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.oak, TEAM)
  ceil(a, { ...TEAM, x0: SOUTH - WT / 2, z1: EAST + WT / 2 }, C, f.ceiling)
  slot(a, 'x', -17.4, -14.2, 2.7, y + C, 0.06)
  for (const [u, v] of [[-17.8, 0.1], [-16.4, 0.1], [-14.0, 0.5], [-14.0, 4.1]]) downlight(a, u, v, y + C)
  lamp(a, -15.9, y + 2.35, 2.7, 6, 8, '#fff1de')
  lamp(a, -16.9, y + 2.35, 0.2, 4.5, 6, '#fff1de')
  // Glass on two façades with blinds, the drum's return solid; the glass front with its pair of doors.
  facade(a, 'x', SOUTH, z0, z1, C, 1)
  facade(a, 'z', EAST, SOUTH, RET_S, C, -1)
  blank(a, 'z', EAST, RET_S, x1, C, -1, q.paintLinen)
  blind(a, `${a.lv.tag}_team_s`, 'x', SOUTH, z0 + 0.05, z1 - 0.05, C, 1)
  blind(a, `${a.lv.tag}_team_e`, 'z', EAST, SOUTH + 0.05, RET_S - 0.05, C, -1)
  glazed(a, 'z', ZQ, SOUTH, x1, C, { from: DOORS3.team[0], to: DOORS3.team[1], name: `a01_${a.lv.tag}_team`, label: 'Team room', into: 1, double: true })
  // The north wall: sage felt, the screen at the table's end, the whiteboard by the door.
  h.span(g, q.feltSage, x1 - 0.03, x1, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_team`, 'x', X1 - 0.03, 2.7, -1, 1.45, q.slideDiscussion)
  whiteboard(a, 'x', X1 - 0.03, 0.55, 1.45, 1.6, 1.0, -1, q.boardTeam)
  // The long table: racetrack oak on bronze, nine chairs.
  const TX = -15.95
  const TZ = 2.7
  h.solid(g, racetrack(TX, TZ, 3.2, 1.2, 'x'), y + 0.715, y + 0.75, s.oak, 0.01)
  for (const u of [TX - 1.0, TX + 1.0]) {
    h.span(g, f.bronze, u - 0.04, u + 0.04, y + 0.02, y + 0.715, TZ - 0.25, TZ + 0.25)
    h.span(g, f.bronze, u - 0.3, u + 0.3, y, y + 0.02, TZ - 0.38, TZ + 0.38)
  }
  for (const sx of [-1.05, -0.35, 0.35, 1.05]) {
    confChair(a, g, TX + sx, TZ - 0.88, 0, q.feltSage)
    confChair(a, g, TX + sx, TZ + 0.88, PI, q.feltSage)
  }
  confChair(a, g, TX - 1.95, TZ, PI / 2, q.feltSage)
  for (let i = 0; i < 3; i++) h.box(g, 0.21, 0.005, 0.3, a.x.paper, TX - 0.9 + i * 0.75, y + 0.752, TZ - 0.3 + (i % 2) * 0.55).rotation.y = (i - 1) * 0.2
  h.box(g, 0.32, 0.02, 0.22, a.x.plastic, TX + 0.5, y + 0.76, TZ + 0.1)
  // A sofa by the glass for the informal part of the day; a bookcase of the company's reports.
  rug(a, p.rug, -18.2, -15.9, -0.55, 1.1)
  sofa(a, g, -17.05, -0.25, 0, 1.8, f.boucle, q.feltRust)
  coffeeTable(a, g, -17.05, 0.55, 0.9, 0.45)
  loungeChair(a, g, -15.75, 0.3, -PI / 2 - 0.4, p.leatherCognac)
  bookcase(a, g, -18.25, 3.7, PI / 2, 1.2, 2.0, f.walnut, 95)
  tree(a, -14.0, 4.15, 1.6, 96)
  floorLamp(a, g, -18.1, 1.25, 1.55)
  switchBy(a, { axis: 'z', at: ZQ, from: DOORS3.team[0], to: DOORS3.team[1], into: 1, hingeAtEnd: true }, 'Lights')
  booking(a, `${a.lv.tag}_team`, `Team Room ${a.lv.num}-TR`, 'x', X1, -0.05, 1, '9 seats + lounge')
  const c = card(a, box3(TX - 1.6, y, TZ - 0.6, TX + 1.6, y + 0.8, TZ + 0.6), 'Team Room', where(a, 'Team Room'), 'The company\'s own room for workshops, reviews and the weekly programme meeting: a 3.2 m oak table on bronze for nine, sage felt chairs, a 65″ screen at its end, a whiteboard by the door, a sofa by the glass for the informal part of the day; glass on two façades with blinds.', ['9 at the table, 4 in the lounge', '65″ screen, whiteboard'], `${a.lv.tag}_team_room`)
  c.userData.info.choices = { label: 'Book for', options: ['Programme review', 'Workshop (half day)', 'Interviews'] }
  c.userData.info.action = { label: 'Book', run: (v: string | null) => `The team room is booked for ${(v ?? 'Programme review').toLowerCase()} — it shows on the panel by the door.` }
  void taskChair
  void sideTable
}

export { CEO as CEO_RECT }
