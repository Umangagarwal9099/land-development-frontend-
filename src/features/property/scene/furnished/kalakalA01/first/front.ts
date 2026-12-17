import { rectPts } from '../../kalakalHotel/lobby/parts'
import { signLine } from '../../kalakalHotel/ctx'
import { box3, card, doorway, lowCupboard, onWall, switchBy, taskChair } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { MEET_X, RETURN } from '../plan'
import { artwork, coffeeTable, downlight, floorLamp, floorOf, lining, loungeChair, pendant, rug, sideTable, sofa, tree } from '../ground/parts'
import { confChair, dryer, vanity, wallScreen, wc } from '../ground/rooms'
import { BRASS, PI, blank, blind, ceil, confTable, facade, glazed, paint, slot, type FA } from './parts'
import { CEIL, CONFERENCE, DISCUSSION, DOORS, EAST, GENTS, LADIES, MEETING, RECEPTION, SOUTH, WT, X1, X5, XC, XD, XL, XW, ZM, ZQ } from './plan'

/*
 * The shared rooms along the front façade, behind the timber screen:
 *
 *   reception   the floor's visitor desk in fluted walnut and stone, the building's name in brass
 *               over it, a bouclé sofa for waiting; glass to the corridor, the south façade
 *               behind the desk;
 *   meeting     a six-seat room off the reception, corner glazing on two façades with blinds;
 *   discussion  a four-seat room with lounge-height chairs round a round table, for interviews;
 *   conference  an eight-seat room with a 75″ screen and a camera;
 *   washrooms   Gents and Ladies facing the lifts: book-matched marble to the ceiling, walnut
 *               cubicles, quartz vanities under backlit mirrors, frosted glass to the street.
 *
 * Both meeting rooms on the approach have glass fronts with a frosted band; each room has a
 * booking panel at its door, a screen that switches on, blinds that run down.
 */

/** Where the drum's black returns stand outside the front façade: solid wall behind them. */
const RET_S = MEET_X.south - RETURN
const RET_N = MEET_X.north + RETURN

export function booking(a: FA, name: string, room: string, axis: 'x' | 'z', at: number, u: number, n: 1 | -1, seats: string, free = true) {
  const y = a.fl
  onWall(a, a.q.booking(room, free), axis, at, u, 1.35, 0.2, 0.15, n, 0.02)
  const o = at + n * (WT / 2 + 0.04)
  const b = axis === 'z' ? box3(u - 0.12, y + 1.25, Math.min(o, o - n * 0.06), u + 0.12, y + 1.45, Math.max(o, o - n * 0.06)) : box3(Math.min(o, o - n * 0.06), y + 1.25, u - 0.12, Math.max(o, o - n * 0.06), y + 1.45, u + 0.12)
  const c = card(a, b, 'Room Booking', room, `The room's panel: green when free, red when in use. Book it here, from the building app, or through the floor's reception.`, [seats, 'Screen, camera and speakerphone'], `${name}_booking`)
  c.userData.info.choices = { label: 'Slot', options: ['Now, 30 min', 'Now, 1 hour', '15:00–16:00', '17:00–18:00'] }
  c.userData.info.action = { label: 'Book', run: (s: string | null) => `${room} booked — ${s ?? 'now, 30 min'}. The panel turns red when it starts.` }
}

/* ---------- the reception ---------- */

export function buildReception(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const r = RECEPTION
  const x0 = SOUTH
  const x1 = X1 - WT / 2
  const z0 = ZQ + WT / 2
  const z1 = ZM - WT / 2
  floorOf(a, q.oak, r)
  // A raised plaster ceiling, a cove of light round it; downlights over the desk and the sofa.
  const C = CEIL.room
  ceil(a, { ...r, x0: SOUTH - WT / 2 }, C, f.ceiling)
  h.span(g, a.lit.led, x0 + 0.05, x1 - 0.05, y + C - 0.012, y + C - 0.004, z1 - 0.08, z1 - 0.05)
  for (const [u, v] of [[-17.3, 0.0], [-17.3, 1.0], [-15.7, 0.6], [-14.2, 0.6]]) downlight(a, u, v, y + C)
  lamp(a, -16.3, y + 2.4, 0.4, 5, 7, '#fff1de')
  // The south façade behind the desk; the glass front to the corridor with its pair of doors.
  facade(a, 'x', SOUTH, z0, z1, C, 1)
  glazed(a, 'z', ZQ, SOUTH, X1 - WT / 2, C, { from: DOORS.reception[0], to: DOORS.reception[1], name: `a01_${a.lv.tag}_reception`, label: 'Reception', into: 1, double: true })
  paint(a, 'z', z1, x0, DOORS.meeting[0] - 0.06, C, -1, q.paintLinen)
  paint(a, 'z', z1, DOORS.meeting[1] + 0.06, x1, C, -1, q.paintLinen)
  // The feature wall facing the entrance: fluted walnut, the building's name in brass.
  const fw0 = z0 + 0.05
  const fw1 = z1 - 0.05
  h.panel(g, f.fluted(fw1 - fw0), x1 - 0.03, x1, y, y + C, fw0, fw1)
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'TERRANOVA SQUARE', 0.1, 0.016, BRASS)
  nm.position.set(x1 - 0.035, y + 1.75, (fw0 + fw1) / 2)
  nm.rotation.y = -PI / 2
  g.add(nm)
  const sub = signLine(sctx, `${a.lv.word.toUpperCase()} · RECEPTION`, 0.045, 0.008, BRASS)
  sub.position.set(x1 - 0.035, y + 1.55, (fw0 + fw1) / 2)
  sub.rotation.y = -PI / 2
  g.add(sub)

  // The desk: fluted walnut front, a stone transaction ledge, a work top behind; the receptionist faces the corridor's glass.
  const dx0 = -17.55
  const dx1 = -16.75
  const dz0 = -0.35
  const dz1 = 1.3
  h.panel(g, f.fluted(dz1 - dz0), dx1 - 0.03, dx1, y + 0.06, y + 1.05, dz0, dz1)
  h.span(g, f.bronze, dx1 - 0.03, dx1 + 0.005, y, y + 0.06, dz0, dz1)
  h.span(g, f.walnut, dx0, dx1 - 0.03, y + 0.06, y + 1.05, dz0, dz0 + 0.03)
  h.span(g, f.walnut, dx0, dx1 - 0.03, y + 0.06, y + 1.05, dz1 - 0.03, dz1)
  h.soft(g, 0.36, 0.04, dz1 - dz0 + 0.06, 0.01, f.stoneTop, dx1 - 0.1, y + 1.07, (dz0 + dz1) / 2)
  h.span(g, f.walnut, dx0, dx1 - 0.2, y + 0.72, y + 0.75, dz0 + 0.03, dz1 - 0.03)
  h.span(g, a.lit.led, dx1 + 0.002, dx1 + 0.006, y + 0.04, y + 0.06, dz0 + 0.05, dz1 - 0.05)
  taskChair(a, g, -17.95, 0.45, PI / 2, p.leatherBlack)
  // On the desk: a screen, a visitor-pass printer, an orchid; the sign-in tablet on the ledge.
  const mon = h.at(-17.3, 0.2, PI / 2, y + 0.75)
  g.add(mon)
  h.box(mon, 0.2, 0.01, 0.15, a.x.plastic, 0, 0.005, 0)
  h.box(mon, 0.035, 0.32, 0.03, a.x.plastic, 0, 0.17, -0.03)
  h.box(mon, 0.55, 0.33, 0.025, a.x.plastic, 0, 0.36, 0)
  h.box(mon, 0.52, 0.3, 0.003, p.kiosk, 0, 0.36, 0.014)
  h.box(g, 0.2, 0.12, 0.24, a.x.plasticLight, -17.25, y + 0.81, 0.95)
  h.orchid(g, -16.95, -0.15, y + 1.09, 0.6)
  const tab = h.at(-16.85, 0.8, PI / 2 + 0.25, y + 1.09)
  g.add(tab)
  h.box(tab, 0.26, 0.012, 0.18, a.x.plastic, 0, 0.006, 0).rotation.x = -0.25
  h.box(tab, 0.24, 0.002, 0.16, p.kiosk, 0, 0.014, 0).rotation.x = -0.25
  const desk = card(a, box3(dx0, y, dz0, dx1 + 0.1, y + 1.1, dz1), 'Reception', `${a.lv.word} · Shared reception (${a.lv.num}-RC)`, 'The floor\'s shared reception for its four tenants: visitors are signed in on the tablet, given a QR pass for the meeting rooms, and their host is told they have arrived. Fluted walnut and honed emperador, lit from below.', ['Staffed 9:00–18:00', 'Visitor passes, couriers, room bookings'], `${a.lv.tag}_reception`)
  desk.userData.info.choices = { label: 'Visiting', options: ['Halden & Rao (101)', 'Studio Verde (102)', 'Meridian Capital (103)', 'Kinetic Labs (104)', 'A meeting room'] }
  desk.userData.info.action = { label: 'Sign in', run: (c: string | null) => `Signed in for ${c ?? 'Meridian Capital (103)'} — your host has been told you are here. Please take a seat; your pass is printing.` }

  // Waiting: a bouclé sofa against the back wall, a stone table, a lamp, a tree.
  sofa(a, g, -15.85, 1.08, PI, 1.7, f.boucle, f.silkBronze)
  coffeeTable(a, g, -15.85, 0.25, 0.9, 0.5)
  floorLamp(a, g, -14.75, 1.25, 1.55)
  h.books(g, -16.05, 0.2, y + 0.41, 2)
  tree(a, -18.0, -0.3, 1.6, 54)
  artwork(a, p.art[0], 'z', ZM, -15.85, 1.75, 1.1, 0.55, -1)
  switchBy(a, { axis: 'z', at: ZQ, from: DOORS.reception[0], to: DOORS.reception[1], into: 1, hingeAtEnd: true }, 'Lights')
  booking(a, `${a.lv.tag}_meeting`, `Meeting Room ${a.lv.num}-MR`, 'z', ZM, DOORS.meeting[0] - 0.3, -1, '6 seats')
}

/* ---------- the meeting room off the reception ---------- */

export function buildMeeting(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const r = MEETING
  const x0 = SOUTH
  const x1 = X1 - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, p.carpet, r)
  rug(a, p.rugDark, -17.6, -14.4, 2.05, 4.15)
  ceil(a, { ...r, x0: SOUTH - WT / 2, z1: EAST + WT / 2 }, C, f.ceiling)
  slot(a, 'x', -17.4, -14.4, 3.1, y + C, 0.06)
  for (const u of [-17.9, -13.9]) downlight(a, u, 3.1, y + C)
  lamp(a, -15.9, y + 2.4, 3.1, 5.5, 7, '#fff1de')
  // Glass on two façades, the drum's return solid at the north end; blinds on both.
  facade(a, 'x', SOUTH, z0, z1, C, 1)
  facade(a, 'z', EAST, SOUTH, RET_S, C, -1)
  blank(a, 'z', EAST, RET_S, x1, C, -1, q.paintLinen)
  blind(a, `${a.lv.tag}_meeting_s`, 'x', SOUTH, z0 + 0.05, z1 - 0.05, C, 1)
  blind(a, `${a.lv.tag}_meeting_e`, 'z', EAST, SOUTH + 0.05, RET_S - 0.05, C, -1)
  paint(a, 'z', z0, x0, DOORS.meeting[0] - 0.06, C, 1, q.paintLinen)
  // The screen wall: walnut, a 65″ screen and a credenza under it.
  h.span(g, f.walnut, x1 - 0.02, x1, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_meeting`, 'x', X1 - 0.02, 3.4, -1, 1.45, q.slideMeeting)
  lowCupboard(a, g, `a01_${a.lv.tag}_meeting_credenza`, x1 - 0.02, 3.4, -PI / 2, 1.4, 0.62, f.walnut, f.stoneTop, 2, 'Credenza')
  h.tray(g, x1 - 0.25, 3.1, y + 0.62, 0.3, 0.22)
  // The table, six chairs.
  const TX = -15.95
  const TZ = 3.1
  confTable(a, g, TX, TZ, 0, 2.4, 1.05, a.s.oak, f.stoneTop)
  for (const sx of [-0.8, 0, 0.8]) {
    confChair(a, g, TX + sx, TZ - 0.82, 0, p.leatherBlack)
    confChair(a, g, TX + sx, TZ + 0.82, PI, p.leatherBlack)
  }
  for (const px of [TX - 0.6, TX + 0.6]) pendant(a, px, TZ, C, 0.95, 0.19)
  const d = { axis: 'z' as const, at: ZM, from: DOORS.meeting[0], to: DOORS.meeting[1], into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_meeting`, label: 'Meeting room', glass: 'full', leaf: f.walnut, sign: [`${a.lv.num}-MR`, 'Meeting Room'] })
  switchBy(a, d, 'Lights')
  card(a, box3(TX - 1.2, y, TZ - 0.5, TX + 1.2, y + 0.8, TZ + 0.5), 'Meeting Room', `${a.lv.word} · Shared (${a.lv.num}-MR)`, 'A six-seat room for the floor\'s tenants and their visitors, off the reception: an oak table with a stone inlay and power in its spine, a 65″ screen with a camera and speakerphone, corner glazing behind the timber screen with blinds.', ['6 seats', '65″ screen, video calls', 'Book at the door or at reception'], `${a.lv.tag}_meeting`)
}

/* ---------- the discussion room ---------- */

export function buildDiscussion(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const r = DISCUSSION
  const x0 = XD + WT / 2
  const x1 = XC - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, p.carpetWarm, r)
  ceil(a, { ...r, z1: EAST + WT / 2 }, C, f.ceiling)
  for (const [u, v] of [[2.7, 2.3], [5.0, 2.3], [2.7, 4.0], [5.0, 4.0]]) downlight(a, u, v, y + C)
  lamp(a, 3.85, y + 2.4, 3.1, 5, 7, '#fff1de')
  glazed(a, 'z', ZM, x0, x1, C, { from: DOORS.discussion[0], to: DOORS.discussion[1], name: `a01_${a.lv.tag}_discussion`, label: 'Discussion room', into: 1, hingeAtEnd: true })
  facade(a, 'z', EAST, RET_N, x1, C, -1)
  blank(a, 'z', EAST, x0, RET_N, C, -1, q.paintLinen)
  blind(a, `${a.lv.tag}_discussion`, 'z', EAST, RET_N + 0.05, x1 - 0.05, C, -1)
  // The screen wall in sage felt, the other in linen paint, a picture.
  h.span(g, q.feltSage, x0, x0 + 0.03, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_discussion`, 'x', XD + 0.03, 3.1, 1, 1.2, q.slideDiscussion)
  paint(a, 'x', x1, z0, z1, C, -1, q.paintLinen)
  artwork(a, p.art[3], 'x', XC, 3.2, 1.6, 1.3, 0.7, -1)
  // Four lounge chairs round a round stone table, a side table and lamp.
  rug(a, p.rug, 2.65, 5.1, 2.05, 4.2)
  const cx = 3.95
  const cz = 3.1
  h.cyl(g, 0.45, 0.45, 0.03, f.stoneTop, cx, y + 0.6, cz, 40)
  h.cyl(g, 0.04, 0.04, 0.57, f.bronze, cx, y + 0.3, cz, 12)
  h.cyl(g, 0.28, 0.3, 0.02, f.bronze, cx, y + 0.01, cz, 28)
  for (const [i, t] of [PI / 4, (3 * PI) / 4, (5 * PI) / 4, (7 * PI) / 4].entries()) {
    loungeChair(a, g, cx + Math.sin(t) * 0.92, cz + Math.cos(t) * 0.92, t + PI, i % 2 ? q.feltNavy : p.woolCamel)
  }
  h.tray(g, cx, cz, y + 0.615, 0.3, 0.2)
  floorLamp(a, g, x1 - 0.3, z1 - 0.35, 1.55)
  tree(a, x0 + 0.35, z1 - 0.35, 1.5, 55)
  booking(a, `${a.lv.tag}_discussion`, `Discussion Room ${a.lv.num}-DR`, 'z', ZM, DOORS.discussion[0] - 0.25, -1, '4 seats')
  switchBy(a, { axis: 'z', at: ZM, from: DOORS.discussion[0], to: DOORS.discussion[1], into: 1, hingeAtEnd: true }, 'Lights')
  card(a, box3(cx - 0.5, y, cz - 0.5, cx + 0.5, y + 0.65, cz + 0.5), 'Discussion Room', `${a.lv.word} · Shared (${a.lv.num}-DR)`, 'A four-seat room for interviews and one-to-ones: lounge-height chairs round a low stone table rather than a boardroom, a screen for a call, sage felt to soften the sound.', ['4 seats', '50″ screen', 'Bookable by the hour'], `${a.lv.tag}_discussion`)
}

/* ---------- the conference room ---------- */

export function buildConference(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const r = CONFERENCE
  const x0 = XC + WT / 2
  const x1 = XW - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.room
  floorOf(a, p.carpet, r)
  ceil(a, { ...r, z1: EAST + WT / 2 }, C, f.ceiling)
  // A linear light over the table, downlights round it.
  const TX = 7.75
  const TZ = 3.1
  h.span(g, f.bronze, TX - 1.3, TX + 1.3, y + 2.2, y + 2.26, TZ - 0.05, TZ + 0.05)
  h.span(g, a.lit.led, TX - 1.28, TX + 1.28, y + 2.195, y + 2.2, TZ - 0.04, TZ + 0.04)
  for (const u of [TX - 1.0, TX + 1.0]) h.cyl(g, 0.004, 0.004, C - 2.26, f.brass, u, y + (2.26 + C) / 2, TZ, 6)
  for (const [u, v] of [[6.1, 2.1], [9.0, 2.1], [6.1, 4.1], [9.0, 4.1]]) downlight(a, u, v, y + C)
  lamp(a, TX, y + 2.3, TZ, 6, 7, '#fff1de')
  glazed(a, 'z', ZM, x0, x1, C, { from: DOORS.conference[0], to: DOORS.conference[1], name: `a01_${a.lv.tag}_conference`, label: 'Conference room', into: 1 })
  facade(a, 'z', EAST, x0, x1, C, -1)
  blind(a, `${a.lv.tag}_conference`, 'z', EAST, x0 + 0.05, x1 - 0.05, C, -1)
  // The screen wall in walnut with a 75″ screen and its camera; linen acoustic on the other.
  h.span(g, f.walnut, x1 - 0.02, x1, y, y + C, z0, z1)
  wallScreen(a, `${a.lv.tag}_conference`, 'x', XW - 0.02, TZ, -1, 1.66, q.slideConference)
  h.box(g, 0.22, 0.05, 0.06, a.x.plastic, x1 - 0.05, y + 2.06, TZ)
  for (let i = 0; i < 3; i++) h.span(g, p.acoustic, x0, x0 + 0.04, y + 0.75, y + 2.3, 2.05 + i * 0.85, 2.8 + i * 0.85)
  confTable(a, g, TX, TZ, 0, 2.6, 1.1, f.walnut, f.stoneTop)
  for (const sx of [-0.85, 0, 0.85]) {
    confChair(a, g, TX + sx, TZ - 0.85, 0, p.leatherCognac)
    confChair(a, g, TX + sx, TZ + 0.85, PI, p.leatherCognac)
  }
  confChair(a, g, TX - 1.62, TZ, PI / 2, p.leatherCognac)
  h.orchid(g, TX + 0.9, TZ, y + 0.76, 0.6)
  booking(a, `${a.lv.tag}_conference`, `Conference Room ${a.lv.num}-CR`, 'z', ZM, DOORS.conference[1] + 0.3, -1, '8 seats', false)
  switchBy(a, { axis: 'z', at: ZM, from: DOORS.conference[0], to: DOORS.conference[1], into: 1 }, 'Lights')
  card(a, box3(TX - 1.3, y, TZ - 0.55, TX + 1.3, y + 0.8, TZ + 0.55), 'Conference Room', `${a.lv.word} · Shared (${a.lv.num}-CR)`, 'The floor\'s eight-seat conference room for tenants\' client meetings and calls: a walnut table with an emperador inlay, cognac leather chairs, a 75″ screen with a room camera and ceiling microphones, linen acoustic panels.', ['8 seats', '75″ screen, room camera', 'Ceiling microphones'], `${a.lv.tag}_conference`)
}

/* ---------- the washrooms ---------- */

export interface Wash {
  key: string
  label: string
  num: string
  x0: number
  x1: number
  door: [number, number]
  cubicles: number
  urinals?: number
}

export function washroom(a: FA, w: Wash) {
  const { h, g, f, q } = a
  const y = a.fl
  const x0 = w.x0 + WT / 2
  const x1 = w.x1 - WT / 2
  const z0 = ZM + WT / 2
  const z1 = EAST
  const C = CEIL.wet
  floorOf(a, a.p.wetFloor, { x0: w.x0, x1: w.x1, z0: ZM, z1: EAST })
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + C, a.s.ceilingPlain)
  const T = 0.01
  // Book-matched marble to the ceiling; on the façade, marble to 2.1 m and frosted glass over it.
  h.span(g, f.stone, x0, x0 + T, y, y + C, z0, z1)
  h.span(g, f.stone, x1 - T, x1, y, y + C, z0, z1)
  h.span(g, f.stone, x0, w.door[0] - 0.06, y, y + C, z0, z0 + T)
  h.span(g, f.stone, w.door[1] + 0.06, x1, y, y + C, z0, z0 + T)
  h.span(g, f.stone, w.door[0] - 0.06, w.door[1] + 0.06, y + 2.3, y + C, z0, z0 + T)
  h.span(g, f.stone, x0, x1, y, y + 2.1, z1 - 0.2, z1)
  h.span(g, q.frosted, x0, x1, y + 2.1, y + C, z1 - 0.012, z1 - 0.004)
  h.span(g, f.stoneTop, x0, x1, y + 1.08, y + 1.1, z1 - 0.24, z1)
  // The cubicles along the façade, walnut to the ceiling, each WC on the duct wall.
  const fz = z1 - 1.55
  const cw = 0.97
  for (let i = 0; i <= w.cubicles; i++) {
    const px = x0 + i * cw
    if (px > x0 + 0.02) h.span(g, f.walnut, px - 0.015, px + 0.015, y + 0.1, y + C, fz, z1 - 0.2)
  }
  for (let i = 0; i < w.cubicles; i++) {
    const cx = x0 + (i + 0.5) * cw
    const dw = 0.64
    const d0 = cx - dw / 2
    h.span(g, f.walnut, x0 + i * cw + 0.015, d0, y + 0.1, y + C, fz - 0.015, fz + 0.015)
    h.span(g, f.walnut, d0 + dw, x0 + (i + 1) * cw - 0.015, y + 0.1, y + C, fz - 0.015, fz + 0.015)
    h.span(g, f.walnut, d0, d0 + dw, y + 2.15, y + C, fz - 0.015, fz + 0.015)
    door(a, d0, fz, dw, `a01_${a.lv.tag}_${w.key}_cub_${i}`)
    wc(a, cx, z1 - 0.2, PI, `${a.lv.tag}_${w.key}_${i}`)
    downlight(a, cx, z1 - 0.8, y + C)
  }
  // The vanity on the side wall by the door.
  vanity(a, `${a.lv.tag}_${w.key}`, { axis: 'x', face: x0 + T, n: 1, from: z0 + 0.12, to: z0 + 1.25, basins: 2 }, `${w.label} · ${a.lv.word}`)
  for (const v of [z0 + 0.4, z0 + 0.95]) downlight(a, x0 + 0.35, v, y + C)
  // Urinals on the far wall behind screens.
  if (w.urinals) {
    const uz0 = z1 - 0.55
    for (let i = 0; i < w.urinals; i++) {
      const uz = uz0 - i * 0.7
      h.soft(g, 0.2, 0.62, 0.36, 0.09, a.x.porcelain, x1 - 0.1, y + 0.75, uz)
      h.cyl(g, 0.01, 0.01, 0.3, f.brass, x1 - 0.02, y + 1.22, uz, 8)
      h.span(g, f.walnut, x1 - 0.5, x1, y + 0.45, y + 1.65, uz - 0.37, uz - 0.34)
    }
  }
  dryer(a, `${a.lv.tag}_${w.key}`, 'z', ZM, w.urinals ? x1 - 0.4 : x0 + 1.55, 1)
  // A slot of light along the cubicle fronts; lamps over the vanity and the cubicles.
  slot(a, 'x', x0 + 0.15, x1 - 0.15, fz - 0.3, y + C)
  lamp(a, x0 + 0.7, y + C - 0.3, z0 + 0.7, 6, 6, '#fff0dc')
  lamp(a, (x0 + x1) / 2 + 0.4, y + C - 0.3, fz - 0.45, 6, 7, '#fff0dc')
  const d = { axis: 'z' as const, at: ZM, from: w.door[0], to: w.door[1], into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_${w.key}`, label: w.label, glass: 'none', leaf: f.walnut, sign: [w.num, w.label] })
  switchBy(a, d, `${w.label} lights`)
  card(a, box3(x0, y, fz, x0 + w.cubicles * cw, y + 2.2, z1), 'Cubicles', `${w.label} · ${a.lv.word}`, 'Floor-to-ceiling walnut cubicles, each with a wall-hung WC on a concealed cistern, a soft-close seat, a brass flush plate and paper holder, its own extract and a hook on the door. Frosted glass over the duct wall lets daylight in.', [`${w.cubicles} cubicles`, 'Full-height for privacy'], `${a.lv.tag}_${w.key}_cubicles`)
}

/** A cubicle's door: walnut on brass hinges, opening into the cubicle. */
function door(a: FA, d0: number, fz: number, dw: number, name: string) {
  const g = a.h.at(d0, fz, 0, a.fl + 0.1)
  a.g.add(g)
  const leaf = a.h.at(0, 0, 0, 0)
  leaf.name = `door_${name}`
  leaf.userData.label = 'Cubicle'
  leaf.userData.openAngle = -1.45
  g.add(leaf)
  a.h.box(leaf, dw, 2.04, 0.03, a.f.walnut, dw / 2, 1.02, 0)
  a.h.box(leaf, 0.12, 0.02, 0.02, a.f.brass, dw - 0.1, 1.0, -0.03).userData.front = true
  a.h.box(leaf, 0.04, 0.04, 0.01, a.x.indicator, dw - 0.1, 1.12, -0.02)
}

export function buildWashrooms(a: FA, which: 'gents' | 'ladies') {
  if (which === 'gents') washroom(a, { key: 'gents', label: 'Gents', num: `${a.lv.num}-WG`, x0: XW, x1: XL, door: DOORS.gents, cubicles: 2, urinals: 2 })
  else washroom(a, { key: 'ladies', label: 'Ladies', num: `${a.lv.num}-WL`, x0: XL, x1: X5, door: DOORS.ladies, cubicles: 3 })
  void GENTS
  void LADIES
  void lining
  void sideTable
}
