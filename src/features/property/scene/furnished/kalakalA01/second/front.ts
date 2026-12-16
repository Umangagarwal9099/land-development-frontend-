import type { Material, Object3D } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { signLine } from '../../kalakalHotel/ctx'
import { lamp } from '../../kalakalHotel/ground/interact'
import { box3, card, doorway, lowCupboard, switchBy, taskChair, whiteboard } from '../../kalakalHospital/ground/parts'
import { MEET_X, RETURN } from '../plan'
import { artwork, coffeeTable, downlight, floorLamp, floorOf, loungeChair, pendant, rug, sideTable, sofa, tree } from '../ground/parts'
import { confChair, wallScreen } from '../ground/rooms'
import { booking } from '../first/front'
import { BRASS, PI, blank, blind, ceil, facade, glazed, paint, slot, type FA } from '../first/parts'
import { CEIL, CONFERENCE, DISCUSSION, DOORS, EAST, MEETING, RECEPTION, SOUTH, WT, X1, XC, XD, XW, ZM, ZQ } from '../first/plan'

/*
 * The second floor's shared rooms on the front façade. The plan is the first floor's, so the
 * rooms sit in the same places; their fit-out is the second floor's own, warmer and lighter:
 *
 *   reception   a travertine monolith desk facing the doors, a travertine wall ribbed in bronze
 *               with the building's name, a waiting corner on the south glass;
 *   meeting     a racetrack table in light oak for seven, a navy felt wall with the screen;
 *   discussion  a stand-up room: a high oak table with stools, a full-width whiteboard;
 *   conference  ten seats at a light oak table with a leather inlay, a navy fabric wall, oak
 *               acoustic slats, an oak raft over the table.
 */

const RET_S = MEET_X.south - RETURN
const RET_N = MEET_X.north + RETURN

/** A high stool: a turned bronze column on a disc, a round leather seat with a foot ring. */
export function stool(a: FA, p: Object3D, x: number, z: number, seat: Material, ht = 0.76) {
  const { h, f } = a
  const y = a.fl
  h.cyl(p, 0.2, 0.22, 0.02, f.bronze, x, y + 0.01, z, 28)
  h.cyl(p, 0.025, 0.03, ht - 0.06, f.bronze, x, y + (ht - 0.06) / 2 + 0.02, z, 12)
  h.ring(p, x, z, y + 0.3, 0.17, 0.008, f.bronze, 28)
  h.cyl(p, 0.19, 0.18, 0.07, seat, x, y + ht - 0.035, z, 28)
}

/** A rounded-end ("racetrack") table top in plan, as an outline. */
export function racetrack(cx: number, cz: number, len: number, w: number, along: 'x' | 'z'): Point2[] {
  const r = w / 2
  const s = len / 2 - r
  const pts: Point2[] = []
  for (let i = 0; i <= 16; i++) {
    const t = -PI / 2 + (i / 16) * PI
    pts.push([s + Math.cos(t) * r, Math.sin(t) * r])
  }
  for (let i = 0; i <= 16; i++) {
    const t = PI / 2 + (i / 16) * PI
    pts.push([-s + Math.cos(t) * r, Math.sin(t) * r])
  }
  return pts.map(([u, v]) => (along === 'x' ? [cx + u, cz + v] : [cx + v, cz + u]))
}

/* ---------- the reception ---------- */

export function buildReception2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const r = RECEPTION
  const x0 = SOUTH
  const x1 = X1 - WT / 2
  const z0 = ZQ + WT / 2
  const z1 = ZM - WT / 2
  const C = CEIL.room
  floorOf(a, f.travertine, r)
  rug(a, p.rug, -18.2, -16.25, -0.45, 1.4)
  ceil(a, { ...r, x0: SOUTH - WT / 2 }, C, f.ceiling)
  // A cove along the feature wall and a slot over the desk; downlights over the waiting corner.
  h.span(g, a.lit.led, x1 - 0.08, x1 - 0.05, y + C - 0.012, y + C - 0.004, z0 + 0.05, z1 - 0.05)
  slot(a, 'x', -16.1, -14.5, 0.55, y + C)
  for (const [u, v] of [[-17.6, -0.2], [-17.6, 1.05], [-16.5, 0.45]]) downlight(a, u, v, y + C)
  lamp(a, -17.0, y + 2.4, 0.45, 5, 7, '#fff1de')
  lamp(a, -15.3, y + 2.4, 0.7, 4.5, 6, '#fff1de')
  facade(a, 'x', SOUTH, z0, z1, C, 1)
  glazed(a, 'z', ZQ, SOUTH, X1 - WT / 2, C, { from: DOORS.reception[0], to: DOORS.reception[1], name: `a01_${a.lv.tag}_reception`, label: 'Reception', into: 1, double: true })
  paint(a, 'z', z1, x0, DOORS.meeting[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'z', z1, DOORS.meeting[1] + 0.06, x1, C, -1, q.paintLinen)

  // The feature wall facing the doors: travertine ribbed with bronze fins, the name in brass.
  const fw0 = z0 + 0.05
  const fw1 = z1 - 0.05
  h.panel(g, f.travertine, x1 - 0.04, x1, y, y + C, fw0, fw1)
  for (let i = 1; i < 6; i++) {
    const v = fw0 + ((fw1 - fw0) * i) / 6
    if (Math.abs(v - (fw0 + fw1) / 2) < 0.6) continue
    h.span(g, f.bronze, x1 - 0.07, x1 - 0.04, y, y + C, v - 0.012, v + 0.012)
  }
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'TERRANOVA SQUARE', 0.1, 0.016, BRASS)
  nm.position.set(x1 - 0.045, y + 1.8, (fw0 + fw1) / 2)
  nm.rotation.y = -PI / 2
  g.add(nm)
  const sub = signLine(sctx, `${a.lv.word.toUpperCase()} · RECEPTION`, 0.045, 0.008, BRASS)
  sub.position.set(x1 - 0.045, y + 1.6, (fw0 + fw1) / 2)
  sub.rotation.y = -PI / 2
  g.add(sub)

  // The desk: one travertine block facing the doors, a bronze shadow gap at its foot, an oak top behind.
  const dx0 = -16.2
  const dx1 = -14.4
  const dz0 = 0.35
  const dz1 = 0.72
  h.span(g, f.travertine, dx0, dx1, y + 0.05, y + 1.05, dz0, dz1)
  h.span(g, f.bronze, dx0 + 0.04, dx1 - 0.04, y, y + 0.05, dz0 + 0.04, dz1)
  h.span(g, a.lit.led, dx0 + 0.06, dx1 - 0.06, y + 0.035, y + 0.045, dz0 + 0.03, dz0 + 0.04)
  h.span(g, f.travertine, dx0 - 0.01, dx1 + 0.01, y + 1.05, y + 1.08, dz0 - 0.01, dz1 + 0.01)
  h.span(g, s.oak, dx0 + 0.05, dx1 - 0.05, y + 0.72, y + 0.75, dz1, dz1 + 0.32)
  for (const u of [dx0 + 0.08, dx1 - 0.08]) h.span(g, s.oak, u - 0.02, u + 0.02, y, y + 0.72, dz1 + 0.02, dz1 + 0.3)
  taskChair(a, g, -15.3, 1.3, PI, p.leatherBlack)
  const mon = h.at(-15.7, 0.85, PI, y + 0.75)
  g.add(mon)
  h.box(mon, 0.2, 0.01, 0.15, a.x.plastic, 0, 0.005, 0)
  h.box(mon, 0.035, 0.32, 0.03, a.x.plastic, 0, 0.17, -0.03)
  h.box(mon, 0.55, 0.33, 0.025, a.x.plastic, 0, 0.36, 0)
  h.box(mon, 0.52, 0.3, 0.003, p.kiosk, 0, 0.36, 0.014)
  h.box(g, 0.24, 0.12, 0.2, a.x.plasticLight, -14.8, y + 0.81, 0.9)
  h.orchid(g, -14.65, 0.55, y + 1.07, 0.55)
  const tab = h.at(-15.95, 0.5, PI + 0.2, y + 1.07)
  g.add(tab)
  h.box(tab, 0.26, 0.012, 0.18, a.x.plastic, 0, 0.006, 0).rotation.x = -0.25
  h.box(tab, 0.24, 0.002, 0.16, p.kiosk, 0, 0.014, 0).rotation.x = -0.25
  const T = a.lv.tenants
  const desk = card(a, box3(dx0, y, dz0, dx1, y + 1.1, dz1 + 0.35), 'Reception', `${a.lv.word} · Shared reception (${a.lv.num}-RC)`, 'The floor\'s shared reception for its four tenants: a single block of honed travertine facing the doors, a bronze shadow gap lit at its foot, an oak work top behind. Visitors sign in on the tablet and get a QR pass for the lifts and the meeting rooms; their host is told they are here.', ['Staffed 9:00–18:00', 'Visitor passes, couriers, room bookings'], `${a.lv.tag}_reception`)
  desk.userData.info.choices = { label: 'Visiting', options: [...T.map((t) => `${t.name} (${t.num})`), 'A meeting room'] }
  desk.userData.info.action = { label: 'Sign in', run: (c: string | null) => `Signed in for ${c ?? `${T[2].name} (${T[2].num})`} — your host has been told you are here. Please take a seat; your pass is printing.` }

  // Waiting: a long bouclé sofa on the south glass, a stone table, a lounge chair, a lamp, a tree.
  sofa(a, g, -17.85, 0.5, PI / 2, 1.7, f.boucleDeep, q.feltSage)
  coffeeTable(a, g, -17.0, 0.5, 0.95, 0.5, PI / 2)
  loungeChair(a, g, -16.75, -0.25, -PI / 2 - 0.35, p.leatherCognac)
  sideTable(a, g, -17.85, -0.5)
  h.books(g, -17.0, 0.35, y + 0.41, 2)
  floorLamp(a, g, -18.0, 1.4, 1.55)
  tree(a, -16.75, 1.3, 1.5, 71)
  artwork(a, p.art[2], 'z', ZM, -17.1, 1.75, 1.0, 0.6, -1)
  switchBy(a, { axis: 'z', at: ZQ, from: DOORS.reception[0], to: DOORS.reception[1], into: 1, hingeAtEnd: true }, 'Lights')
  booking(a, `${a.lv.tag}_meeting`, `Meeting Room ${a.lv.num}-MR`, 'z', ZM, DOORS.meeting[0] - 0.3, -1, '7 seats')
}

/* ---------- the meeting room off the reception ---------- */

export function buildMeeting2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const r = MEETING
  const x0 = SOUTH
  const x1 = X1 - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, p.carpetWarm, r)
  rug(a, p.rug, -18.0, -14.2, 2.1, 4.1)
  ceil(a, { ...r, x0: SOUTH - WT / 2, z1: EAST + WT / 2 }, C, f.ceiling)
  for (const [u, v] of [[-18.0, 2.2], [-18.0, 4.0], [-13.85, 2.2], [-13.85, 4.0]]) downlight(a, u, v, y + C)
  lamp(a, -15.9, y + 2.35, 3.1, 5.5, 7, '#fff1de')
  facade(a, 'x', SOUTH, z0, z1, C, 1)
  facade(a, 'z', EAST, SOUTH, RET_S, C, -1)
  blank(a, 'z', EAST, RET_S, x1, C, -1, q.paintLinen)
  blind(a, `${a.lv.tag}_meeting_s`, 'x', SOUTH, z0 + 0.05, z1 - 0.05, C, 1)
  blind(a, `${a.lv.tag}_meeting_e`, 'z', EAST, SOUTH + 0.05, RET_S - 0.05, C, -1)
  paint(a, 'z', z0, x0, DOORS.meeting[0] - 0.06, C, 1, q.paintLinen)
  // The screen wall: navy felt to the ceiling, an oak frame round the 65″ screen, a low oak credenza.
  h.span(g, q.feltNavy, x1 - 0.03, x1, y, y + C, z0, z1)
  h.span(g, s.oak, x1 - 0.05, x1 - 0.03, y + 0.85, y + 2.05, 2.35, 3.95)
  wallScreen(a, `${a.lv.tag}_meeting`, 'x', X1 - 0.05, 3.15, -1, 1.45, q.slideMeeting)
  lowCupboard(a, g, `a01_${a.lv.tag}_meeting_credenza`, x1 - 0.05, 3.15, -PI / 2, 1.6, 0.55, s.oak, s.oak, 2, 'Credenza')
  h.tray(g, x1 - 0.3, 2.85, y + 0.55, 0.3, 0.22)
  // The racetrack table in light oak on two bronze pedestals; seven chairs.
  const TX = -16.05
  const TZ = 3.1
  const L = 2.8
  const W = 1.15
  h.solid(g, racetrack(TX, TZ, L, W, 'x'), y + 0.715, y + 0.75, s.oak, 0.01)
  h.solid(g, racetrack(TX, TZ, L - 0.5, 0.32, 'x'), y + 0.75, y + 0.753, q.leatherTaupe, 0.002)
  for (const u of [TX - 0.75, TX + 0.75]) {
    h.span(g, f.bronze, u - 0.04, u + 0.04, y + 0.02, y + 0.715, TZ - 0.2, TZ + 0.2)
    h.span(g, f.bronze, u - 0.25, u + 0.25, y, y + 0.02, TZ - 0.35, TZ + 0.35)
  }
  for (const sx of [-0.85, 0, 0.85]) {
    confChair(a, g, TX + sx, TZ - 0.85, 0, q.leatherTaupe)
    confChair(a, g, TX + sx, TZ + 0.85, PI, q.leatherTaupe)
  }
  confChair(a, g, TX - L / 2 - 0.35, TZ, PI / 2, q.leatherTaupe)
  pendant(a, TX - 0.7, TZ, C, 0.95, 0.2)
  pendant(a, TX + 0.7, TZ, C, 0.95, 0.2)
  h.orchid(g, TX, TZ, y + 0.755, 0.5)
  const d = { axis: 'z' as const, at: ZM, from: DOORS.meeting[0], to: DOORS.meeting[1], into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_meeting`, label: 'Meeting room', glass: 'full', leaf: s.oak, sign: [`${a.lv.num}-MR`, 'Meeting Room'] })
  switchBy(a, d, 'Lights')
  card(a, box3(TX - L / 2, y, TZ - W / 2, TX + L / 2, y + 0.8, TZ + W / 2), 'Meeting Room', `${a.lv.word} · Shared (${a.lv.num}-MR)`, 'A seven-seat room off the reception: a racetrack table in light oak with a taupe leather inlay on two bronze pedestals, power and a cable well in its spine, a 65″ screen on a navy felt wall with a camera and speakerphone, corner glazing with blinds.', ['7 seats', '65″ screen, video calls', 'Book at the door or at reception'], `${a.lv.tag}_meeting`)
}

/* ---------- the discussion room ---------- */

export function buildDiscussion2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const r = DISCUSSION
  const x0 = XD + WT / 2
  const x1 = XC - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.oak, r)
  ceil(a, { ...r, z1: EAST + WT / 2 }, C, f.ceiling)
  for (const [u, v] of [[2.5, 2.2], [5.2, 2.2], [2.5, 4.1], [5.2, 4.1]]) downlight(a, u, v, y + C)
  lamp(a, 3.85, y + 2.35, 3.1, 5, 7, '#fff1de')
  glazed(a, 'z', ZM, x0, x1, C, { from: DOORS.discussion[0], to: DOORS.discussion[1], name: `a01_${a.lv.tag}_discussion`, label: 'Discussion room', into: 1, hingeAtEnd: true })
  facade(a, 'z', EAST, RET_N, x1, C, -1)
  blank(a, 'z', EAST, x0, RET_N, C, -1, q.paintLinen)
  blind(a, `${a.lv.tag}_discussion`, 'z', EAST, RET_N + 0.05, x1 - 0.05, C, -1)
  // A whiteboard wall the room's width on the south, the screen on the north, felt between.
  paint(a, 'x', x0, z0, z1, C, 1, q.paintLinen)
  whiteboard(a, 'x', XD, 3.1, 1.45, 2.5, 1.15, 1, s.whiteboardBlank)
  h.span(g, f.bronze, x0 + 0.03, x0 + 0.06, y + 0.85, y + 0.87, 1.95, 4.25)
  for (let i = 0; i < 3; i++) h.box(g, 0.02, 0.02, 0.12, [s.feltNavy, s.feltSage, a.x.plastic][i] as Material, x0 + 0.05, y + 0.885, 2.3 + i * 0.16)
  h.span(g, q.feltSage, x1 - 0.03, x1, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_discussion`, 'x', XC - 0.03, 3.1, -1, 1.2, q.slideDiscussion)
  // A stand-up table in oak at counter height, six stools.
  const cx = 3.85
  const cz = 3.25
  h.solid(g, racetrack(cx, cz, 1.9, 0.8, 'z'), y + 1.0, y + 1.04, s.oak, 0.008)
  for (const v of [cz - 0.6, cz + 0.6]) {
    h.span(g, f.bronze, cx - 0.03, cx + 0.03, y + 0.02, y + 1.0, v - 0.03, v + 0.03)
    h.span(g, f.bronze, cx - 0.3, cx + 0.3, y, y + 0.02, v - 0.05, v + 0.05)
  }
  h.span(g, f.bronze, cx - 0.02, cx + 0.02, y + 0.25, y + 0.28, cz - 0.6, cz + 0.6)
  for (const v of [cz - 0.6, cz, cz + 0.6]) {
    stool(a, g, cx - 0.62, v, p.leatherCognac)
    stool(a, g, cx + 0.62, v, p.leatherCognac)
  }
  h.tray(g, cx, cz + 0.3, y + 1.04, 0.3, 0.2)
  for (const v of [cz - 0.55, cz + 0.05, cz + 0.55]) pendant(a, cx, v, C, 0.85, 0.15)
  tree(a, x1 - 0.35, z1 - 0.3, 1.5, 72)
  booking(a, `${a.lv.tag}_discussion`, `Discussion Room ${a.lv.num}-DR`, 'z', ZM, DOORS.discussion[0] - 0.25, -1, '6 standing')
  switchBy(a, { axis: 'z', at: ZM, from: DOORS.discussion[0], to: DOORS.discussion[1], into: 1, hingeAtEnd: true }, 'Lights')
  const c = card(a, box3(cx - 0.45, y, cz - 0.95, cx + 0.45, y + 1.1, cz + 0.95), 'Discussion Room', `${a.lv.word} · Shared (${a.lv.num}-DR)`, 'A room for short, standing meetings: stand-ups, reviews and quick decisions. A high oak table with six leather stools, a whiteboard the width of the room with its pens on a bronze ledge, a screen for whoever is dialling in, sage felt to keep the sound down.', ['6 standing or perched', '2.5 m whiteboard, 50″ screen', 'Bookable for 15 or 30 minutes'], `${a.lv.tag}_discussion`)
  c.userData.info.choices = { label: 'Hold it for', options: ['15 minutes', '30 minutes'] }
  c.userData.info.action = { label: 'Hold', run: (v: string | null) => `${a.lv.num}-DR is held for ${v ?? '15 minutes'} from now. The panel at the door turns red.` }
}

/* ---------- the conference room ---------- */

export function buildConference2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const r = CONFERENCE
  const x0 = XC + WT / 2
  const x1 = XW - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, q.carpetStone, r)
  ceil(a, { ...r, z1: EAST + WT / 2 }, C, f.ceiling)
  // An oak raft over the table, lit at its edge; downlights round it.
  const TX = 7.6
  const TZ = 3.1
  const RAFT = 2.38
  h.span(g, s.oak, TX - 1.35, TX + 1.35, y + RAFT, y + RAFT + 0.04, TZ - 0.7, TZ + 0.7)
  for (let i = 0; i < 9; i++) h.span(g, s.oak, TX - 1.33 + i * 0.33, TX - 1.29 + i * 0.33, y + RAFT - 0.06, y + RAFT, TZ - 0.68, TZ + 0.68)
  h.span(g, a.lit.led, TX - 1.33, TX + 1.33, y + RAFT + 0.04, y + RAFT + 0.045, TZ - 0.68, TZ + 0.68)
  for (const [u, v] of [[TX - 1.2, TZ - 0.6], [TX + 1.2, TZ - 0.6], [TX - 1.2, TZ + 0.6], [TX + 1.2, TZ + 0.6]]) h.cyl(g, 0.004, 0.004, C - RAFT - 0.04, f.brass, u, y + (RAFT + 0.04 + C) / 2, v, 6)
  for (const [u, v] of [[6.05, 2.05], [9.15, 2.05], [6.05, 4.2], [9.15, 4.2]]) downlight(a, u, v, y + C)
  for (const u of [TX - 0.8, TX + 0.8]) h.cyl(g, 0.06, 0.06, 0.01, a.lit.downlight, u, y + RAFT - 0.065, TZ, 20)
  lamp(a, TX, y + 2.25, TZ, 6, 7, '#fff1de')
  glazed(a, 'z', ZM, x0, x1, C, { from: DOORS.conference[0], to: DOORS.conference[1], name: `a01_${a.lv.tag}_conference`, label: 'Conference room', into: 1 })
  facade(a, 'z', EAST, x0, x1, C, -1)
  blind(a, `${a.lv.tag}_conference`, 'z', EAST, x0 + 0.05, x1 - 0.05, C, -1)
  // The screen wall in navy fabric, the 75″ screen and its camera; oak slats on the opposite wall.
  h.span(g, s.fabricNavy, x1 - 0.03, x1, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_conference`, 'x', XW - 0.03, TZ, -1, 1.66, q.slideConference)
  h.box(g, 0.22, 0.05, 0.06, a.x.plastic, x1 - 0.06, y + 2.06, TZ)
  h.span(g, p.acoustic, x0, x0 + 0.02, y + 0.1, y + C - 0.1, z0 + 0.1, z1 - 0.1)
  for (let v = z0 + 0.14; v < z1 - 0.12; v += 0.09) h.span(g, s.oak, x0 + 0.02, x0 + 0.05, y + 0.1, y + C - 0.1, v, v + 0.04)
  // The table: light oak, a taupe leather inlay down its length, ten chairs.
  const L = 2.7
  const W = 1.15
  h.solid(g, racetrack(TX, TZ, L, W, 'x').map(([u, v]) => [u, TZ + Math.max(-W / 2, Math.min(W / 2, (v - TZ) * 1.6))] as Point2), y + 0.715, y + 0.75, s.oak, 0.01)
  h.span(g, q.leatherTaupe, TX - L / 2 + 0.45, TX + L / 2 - 0.45, y + 0.75, y + 0.753, TZ - 0.22, TZ + 0.22)
  for (const u of [TX - 0.85, TX + 0.85]) {
    h.span(g, s.oak, u - 0.05, u + 0.05, y, y + 0.715, TZ - 0.42, TZ + 0.42)
  }
  h.span(g, f.bronze, TX - 0.85, TX + 0.85, y + 0.6, y + 0.63, TZ - 0.03, TZ + 0.03)
  for (const sx of [-1.05, -0.35, 0.35, 1.05]) {
    confChair(a, g, TX + sx, TZ - 0.88, 0, q.leatherTaupe)
    confChair(a, g, TX + sx, TZ + 0.88, PI, q.leatherTaupe)
  }
  for (const sx of [-0.7, 0.7]) h.box(g, 0.12, 0.03, 0.12, a.x.plastic, TX + sx, y + 0.765, TZ)
  h.orchid(g, TX, TZ, y + 0.755, 0.55)
  booking(a, `${a.lv.tag}_conference`, `Conference Room ${a.lv.num}-CR`, 'z', ZM, DOORS.conference[1] + 0.3, -1, '8 seats', false)
  switchBy(a, { axis: 'z', at: ZM, from: DOORS.conference[0], to: DOORS.conference[1], into: 1 }, 'Lights')
  card(a, box3(TX - L / 2, y, TZ - W / 2, TX + L / 2, y + 0.8, TZ + W / 2), 'Conference Room', `${a.lv.word} · Shared (${a.lv.num}-CR)`, 'The floor\'s conference room for board meetings, client presentations and calls: a light oak table with a taupe leather inlay and two speakerphones in its spine, eight leather chairs, a 75″ screen with a room camera on a navy fabric wall, oak slats on the other wall and an oak raft over the table to keep the room quiet.', ['8 seats', '75″ screen, room camera', 'Ceiling microphones'], `${a.lv.tag}_conference`)
}
