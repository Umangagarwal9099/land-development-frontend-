import { Group, Mesh } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { signLine } from '../../kalakalHotel/ctx'
import { extinguisher } from '../../kalakalHospital/ground/front'
import { box3, card, doorway, onWall, switchBy, toggle } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { LIFT, STAIR } from '../plan'
import { LIFTS, LIFT_OPENING } from '../ground/plan'
import {
  artwork, coffeeTable, downlight, floorLamp, floorOf, floorPoly, lining, loungeChair, partition, rug, sideTable, skirt, sofa, tree,
} from '../ground/parts'
import { BRASS, PI, slot, type FA } from './parts'
import {
  CEIL, DOORS, DRUM_FACE, EAST, LANDING, LIFT_LOBBY, REAR, SHAFT_A, SHAFT_B, SOUTH, T_NORTH, T_SOUTH, TOP, WALLS, WT, X1, XC, XD, XG, XN, XW,
  ZF, ZM, ZO, ZQ, ZR1, arcX, drumArc, galleryOutline, polar,
} from './plan'

/*
 * The common parts of the first floor, all of a piece with the ground floor's lobby: honed
 * limestone underfoot, travertine and walnut on the walls, bronze trim, brass lettering.
 *
 *   gallery     the corridor along the four suites, run up to the ramp drum's curved wall,
 *               which is clad in vertical walnut fins over a dark ground and washed with light;
 *               a lounge in each crescent beside the drum; the hall before the front rooms under
 *               a lit coffer, a travertine bench with a planted trough down its middle;
 *   suites      their entrances: bronze portals round glass pairs, each tenant's name in brass;
 *   lift lobby  the two lifts in bronze portals on fluted walnut, polished marble and an
 *               emperador band, the floor's directory facing the lifts, the stair's door.
 */

const RAD = PI / 180

/** Where the suites' portals stand on the corridor line, door pairs centred in them. */
export const PORTALS = {
  small: [-16.9, -14.3] as [number, number],
  mediumW: [-11.3, -8.7] as [number, number],
  large: [-1.7, 0.9] as [number, number],
  mediumE: [7.0, 9.6] as [number, number],
}

/** Every plain partition of the floor, in painted plaster to the slab (rooms line their faces). */
export function buildWalls(a: FA) {
  const p = a.p
  for (const w of WALLS) partition(a, w.axis, w.at, w.from, w.to, w.ops ?? [], p.paintWarm, WT, TOP)
  // The suites' corridor fronts: portals full height, the pantry passage's door.
  const ops = [...Object.values(PORTALS).map(([u0, u1]) => [u0, u1, TOP] as [number, number, number]), [DOORS.pantry[0], DOORS.pantry[1], 2.25] as [number, number, number]]
  partition(a, 'z', ZO, SOUTH, XG - WT / 2, ops, p.paintWarm, WT, TOP)
}

/* ---------- the gallery ---------- */

export function buildGallery(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const C = CEIL.gallery
  const outline = galleryOutline()
  floorPoly(a, q.limestone, outline)
  // A bronze strip where the stone meets the lift lobby's marble.
  h.span(g, f.brass, XG - 0.006, XG + 0.006, y, y + 0.002, ZF + WT / 2, ZM - WT / 2)

  // The ceiling: plaster, with the hall's coffer raised over its middle and lit round its edge.
  const cof = rectPts(2.8, 11.6, -2.3, 0.95)
  h.plate(g, outline, [cof], y + C, f.ceiling)
  for (const ring of [cof, [...cof].reverse()]) h.ribbon(g, ring, y + C, y + CEIL.coffer, f.soffit, true)
  h.plate(g, rectPts(2.79, 11.61, -2.31, 0.96), [], y + CEIL.coffer, f.soffitField)
  for (const v of [-2.24, 0.89]) h.span(g, a.lit.led, 2.86, 11.54, y + CEIL.coffer - 0.02, y + CEIL.coffer - 0.01, v - 0.012, v + 0.012)
  for (const u of [2.86, 11.54]) h.span(g, a.lit.led, u - 0.012, u + 0.012, y + CEIL.coffer - 0.02, y + CEIL.coffer - 0.01, -2.24, 0.89)
  // A wall-washing slot along the suites' fronts, downlights down the middle of the corridor.
  slot(a, 'x', SOUTH + 0.3, XG - 0.3, ZO + WT / 2 + 0.35, y + C)
  for (let u = SOUTH + 1.2; u < 2.4; u += 2.4) downlight(a, u, -1.75, y + C)
  for (const [u, v] of [[-11.6, 0.6], [-12.4, 2.3], [-0.4, 1.0], [1.1, 2.8], [4.4, -1.0], [9.9, -1.0]]) downlight(a, u, v, y + C)
  lamp(a, -15.2, y + 2.3, -1.85, 4.5, 9, '#fff1de')
  lamp(a, -8.2, y + 2.3, -1.2, 4.5, 9, '#fff1de')
  lamp(a, -0.5, y + 2.3, -1.2, 4.5, 9, '#fff1de')
  lamp(a, 7.2, y + 2.5, -0.7, 6, 10, '#fff1de')

  buildDrumWall(a)

  // Travertine on the corridor's walls, a bronze skirting along them.
  const zf = ZO + WT / 2
  const gaps = [...Object.values(PORTALS), DOORS.pantry].map(([u0, u1]) => [u0 - 0.06, u1 + 0.06] as [number, number])
  let u = SOUTH
  for (const [g0, g1] of [...gaps].sort((m, n) => m[0] - n[0])) {
    lining(a, f.travertine, 'z', zf, u, g0, 0, C, 1, 0.02)
    u = g1
  }
  lining(a, f.travertine, 'z', zf, u, XG - WT / 2, 0, C, 1, 0.02)
  lining(a, f.travertine, 'z', zf, DOORS.pantry[0] - 0.06, DOORS.pantry[1] + 0.06, 2.3, C, 1, 0.02)
  skirt(a, f.bronze, 'z', zf + 0.02, SOUTH, XG - WT / 2, 1, gaps)
  // The front rooms' side: the reception and meeting room's wall, the discussion room's, the gents'.
  lining(a, f.travertine, 'x', X1 + WT / 2, ZQ + WT / 2, EAST, 0, C, 1, 0.02)
  lining(a, f.travertine, 'x', XD - WT / 2, ZM - WT / 2, EAST, 0, C, -1, 0.02)
  const zm = ZM - WT / 2
  lining(a, f.travertine, 'z', zm, XW - WT / 2, DOORS.gents[0] - 0.06, 0, C, -1, 0.02)
  lining(a, f.travertine, 'z', zm, DOORS.gents[0] - 0.06, DOORS.gents[1] + 0.06, 2.3, C, -1, 0.02)
  lining(a, f.travertine, 'z', zm, DOORS.gents[1] + 0.06, XG, 0, C, -1, 0.02)
  skirt(a, f.bronze, 'z', zm - 0.02, XW - WT / 2, XG, -1, [[DOORS.gents[0] - 0.06, DOORS.gents[1] + 0.06]])
  skirt(a, f.bronze, 'x', X1 + WT / 2 + 0.02, ZQ + WT / 2, EAST, 1)
  skirt(a, f.bronze, 'x', XD - WT / 2 - 0.02, ZM - WT / 2, EAST, -1)
  // The shaft's end, facing down the corridor: walnut, the floor's name in brass, the way on.
  const xs = XG - WT / 2
  lining(a, f.walnut, 'x', xs, ZO + WT / 2, ZF + WT / 2, 0, C, -1, 0.025)
  const sctx = { k: h.k, lighting: a.lighting }
  const lv = signLine(sctx, `${a.lv.word.toUpperCase()}`, 0.16, 0.02, BRASS)
  lv.position.set(xs - 0.03, y + 1.95, (ZO + ZF) / 2 + 0.05)
  lv.rotation.y = -PI / 2
  g.add(lv)
  const sub = signLine(sctx, 'LIFTS · STAIR · WASHROOMS', 0.045, 0.008, BRASS)
  sub.position.set(xs - 0.03, y + 1.7, (ZO + ZF) / 2 + 0.05)
  sub.rotation.y = -PI / 2
  g.add(sub)
  // Pictures on the travertine between the portals.
  artwork(a, p.art[3], 'z', ZO, -12.8, 1.6, 1.6, 0.8, 1)
  artwork(a, p.art[1], 'z', ZO, -6.2, 1.6, 0.8, 1.05, 1)
  artwork(a, p.art[0], 'z', ZO, -3.7, 1.6, 1.2, 0.9, 1)
  artwork(a, p.art[2], 'z', ZO, 4.0, 1.6, 1.4, 0.95, 1)
  artwork(a, p.art[2], 'x', X1, 2.7, 1.6, 0.9, 0.7, 1)

  // The pantry passage's door off the corridor.
  const pd = { axis: 'z' as const, at: ZO, from: DOORS.pantry[0], to: DOORS.pantry[1], into: -1 as const, hingeAtEnd: true }
  doorway(a, { ...pd, name: `a01_${a.lv.tag}_pantry`, label: 'Pantry', glass: 'vision', leaf: f.walnut, sign: [`${a.lv.num}-PN`, 'Pantry & Refreshment'] })

  /* --- the south crescent: a lounge by the reception --- */
  const lg = new Group()
  g.add(lg)
  rug(a, p.rug, -13.05, -10.6, -0.55, 1.55)
  sofa(a, lg, -12.72, 0.5, PI / 2, 2.0, f.boucle, p.velvetMoss)
  coffeeTable(a, lg, -11.75, 0.35, 0.95, 0.55, PI / 2)
  loungeChair(a, lg, -10.55, -0.25, -PI / 2 - 0.35, p.woolCamel)
  sideTable(a, lg, -12.75, -0.75)
  floorLamp(a, lg, -12.85, 1.85, 1.55)
  tree(a, -12.85, 3.1, 1.9, 51)
  h.books(lg, -11.75, 0.25, y + 0.41, 3)
  h.orchid(lg, -11.6, 0.55, y + 0.41, 0.7)
  card(a, box3(-13.2, y, -0.6, -10.2, y + 1.0, 1.6), 'Lounge', `${a.lv.word} · Gallery`, 'A place to wait for a meeting or take a call off the corridor: a bouclé sofa with moss velvet cushions, a camel wool lounge chair, a stone-topped table, under the drum\'s walnut fins.', ['Seats 4', 'Power under the sofa arm'], `${a.lv.tag}_lounge_s`)

  /* --- the north crescent: two chairs and a table by the discussion room --- */
  rug(a, p.rugDark, -0.25, 1.85, 0.2, 1.5)
  loungeChair(a, lg, 0.35, 0.85, PI / 2 + 0.3, p.leatherCognac)
  loungeChair(a, lg, 1.45, 0.25, -0.2, p.leatherCognac)
  sideTable(a, lg, 1.35, 1.2)
  tree(a, 1.45, 2.7, 1.8, 52)
  tree(a, 0.95, 3.75, 1.4, 53)

  /* --- the hall: a travertine bench with a planted trough --- */
  const bx = 7.2
  const bz = -0.7
  h.soft(lg, 3.4, 0.36, 1.0, 0.02, f.travertine, bx, y + 0.18, bz)
  for (const sz of [-1, 1]) h.soft(lg, 3.2, 0.05, 0.3, 0.012, s.oak, bx, y + 0.385, bz + sz * 0.33)
  h.box(lg, 2.9, 0.3, 0.34, f.bronze, bx, y + 0.51, bz)
  h.box(lg, 2.86, 0.01, 0.3, f.soil, bx, y + 0.665, bz)
  h.mound(lg, bx - 0.9, bz, y + 0.66, 0.6, 0.15, 0.35)
  h.mound(lg, bx + 0.9, bz, y + 0.66, 0.6, 0.15, 0.3)
  h.foliage(lg, bx, bz, y + 0.66, 0.8)
  card(a, box3(bx - 1.7, y, bz - 0.5, bx + 1.7, y + 0.9, bz + 0.5), 'Bench', `${a.lv.word} · Hall`, 'A travertine bench with oak seats either side of a bronze trough planted with ferns and grasses, under the hall\'s lit coffer: a place to sit between meetings in sight of the lifts.', ['Seats 6', 'Auto-irrigated trough'], `${a.lv.tag}_bench`)

  extinguisher(a, 'z', ZO, 10.75, 1)
  onWall(a, a.s.exitSign, 'x', XG, (ZO + ZF) / 2 + 0.05, 2.45, 0.36, 0.14, -1, 0.06)
}

/** The ramp drum's curved wall, clad: vertical walnut fins on a dark ground, bronze base and head, lit. */
export function buildDrumWall(a: FA) {
  const { h, g, f, p } = a
  const y = a.fl
  const C = CEIL.gallery
  const arc = drumArc(DRUM_FACE, 2)
  for (const line of [arc, [...arc].reverse()]) h.ribbon(g, line, y, y + C, p.paintInk, false)
  const base = drumArc(DRUM_FACE + 0.1, 2)
  for (const line of [base, [...base].reverse()]) {
    h.ribbon(g, line, y, y + 0.08, f.bronze, false)
    h.ribbon(g, line, y + C - 0.07, y + C, f.bronze, false)
  }
  // A cove at the head lights the fins from above.
  const cove = drumArc(DRUM_FACE + 0.14, 2)
  for (const line of [cove, [...cove].reverse()]) h.ribbon(g, line, y + C - 0.09, y + C - 0.07, a.lit.led, false)
  const pitch = 0.12 / DRUM_FACE / RAD
  const H = C - 0.15
  for (let t = T_NORTH + pitch / 2; t < T_SOUTH; t += pitch) {
    const [fx, fz] = polar(t, DRUM_FACE + 0.04)
    const m = h.box(g, 0.036, H, 0.07, f.walnut, fx, y + 0.08 + H / 2, fz)
    m.rotation.y = t * RAD
  }
  card(a, box3(-7.2, y, -0.95, -4.0, y + C, -0.6), 'The Drum Wall', `${a.lv.word} · Gallery`, 'The back of the ramp drum, where it stands into the floor, clad as the floor\'s feature: 160 vertical fins of solid walnut on a dark ground, a bronze base and head, washed from a cove above. It also keeps the ramp\'s noise out of the corridor.', ['Solid walnut fins, 36 × 70 mm', 'Acoustic backing, fire-rated'], `${a.lv.tag}_drum`)
}

/* ---------- the lift lobby ---------- */

/** A place on a wall: in a wall along x (axis 'z') or along z (axis 'x') whose face is at `face`, facing n, at u along it. */
export interface Spot {
  axis: 'x' | 'z'
  face: number
  u: number
  n: 1 | -1
}

/**
 * The lift lobby. By default the multi-tenant floors' (the ladies' door in the wall facing the
 * lifts, the directory and its sign beside it); `doors` gives that wall's other doors, `screen`
 * and `sign` where the directory and the wayfinding sign hang.
 */
export function buildLiftLobby(a: FA, o: { doors?: [number, number][]; screen?: Spot; sign?: Spot; facing?: boolean } = {}) {
  const { h, g, f, q } = a
  const y = a.fl
  const L = LIFT_LOBBY
  const ZB = ZF + WT / 2
  const ZG = ZM - WT / 2
  floorOf(a, f.floor, { ...L, z0: ZB, z1: ZG })
  h.span(g, f.floorInlay, XG + 0.25, LIFT.x0 - 0.1, y + 0.001, y + 0.0025, ZB + 0.3, ZB + 1.5)
  for (const v of [ZB + 0.3, ZB + 1.5]) h.span(g, f.brass, XG + 0.25, LIFT.x0 - 0.1, y + 0.001, y + 0.003, v - 0.006, v + 0.006)
  const cy = y + CEIL.gallery
  const cof = rectPts(12.9, 16.3, -1.1, 1.15)
  h.plate(g, rectPts(XG, STAIR.x0, ZB, ZG), [cof], cy, f.soffitField)
  for (const ring of [cof, [...cof].reverse()]) h.ribbon(g, ring, cy, y + CEIL.coffer, f.soffit, true)
  h.plate(g, rectPts(12.89, 16.31, -1.11, 1.16), [], y + CEIL.coffer, f.soffitField)
  for (const v of [-1.05, 1.1]) h.span(g, a.lit.led, 12.95, 16.25, y + CEIL.coffer - 0.02, y + CEIL.coffer - 0.01, v - 0.01, v + 0.01)
  for (const u of [13.475, 15.625]) downlight(a, u, ZB + 0.45, cy)
  lamp(a, 14.55, y + 2.4, 0.0, 5.5, 8, '#fff0dc')
  lamp(a, 16.4, y + 2.3, -0.8, 3, 6, '#fff0dc')

  // The lift wall: travertine, the lifts in bronze portals, fluted walnut between them.
  lining(a, f.travertine, 'z', ZB, XG, LIFTS[0].x - LIFT_OPENING.w / 2 - 0.12, 0, CEIL.gallery, 1, 0.02)
  lining(a, f.travertine, 'z', ZB, LIFTS[1].x + LIFT_OPENING.w / 2 + 0.12, STAIR.x0, 0, CEIL.gallery, 1, 0.02)
  const mid0 = LIFTS[0].x + LIFT_OPENING.w / 2 + 0.12
  const mid1 = LIFTS[1].x - LIFT_OPENING.w / 2 - 0.12
  h.panel(g, f.fluted(mid1 - mid0), mid0, mid1, y, y + CEIL.gallery, ZB, ZB + 0.03)
  for (const [u0, u1] of [[LIFTS[0].x - LIFT_OPENING.w / 2, LIFTS[0].x + LIFT_OPENING.w / 2], [LIFTS[1].x - LIFT_OPENING.w / 2, LIFTS[1].x + LIFT_OPENING.w / 2]])
    lining(a, f.travertine, 'z', ZB, u0 - 0.12, u1 + 0.12, LIFT_OPENING.h + 0.12, CEIL.gallery, 1, 0.02)
  // The stair side, and the grey core on the façade in walnut.
  lining(a, f.travertine, 'x', STAIR.x0, ZB, DOORS.stair[0] - 0.06, 0, CEIL.gallery, -1, 0.02)
  lining(a, f.travertine, 'x', STAIR.x0, DOORS.stair[1] + 0.06, LIFT.z0, 0, CEIL.gallery, -1, 0.02)
  lining(a, f.travertine, 'x', STAIR.x0, DOORS.stair[0] - 0.06, DOORS.stair[1] + 0.06, 2.3, CEIL.gallery, -1, 0.02)
  lining(a, f.walnut, 'x', LIFT.x0, LIFT.z0, ZG, 0, CEIL.gallery, -1, 0.02)
  lining(a, f.walnut, 'z', LIFT.z0, LIFT.x0 - 0.02, STAIR.x0, 0, CEIL.gallery, -1, 0.02)
  // The wall facing the lifts: travertine round its doors, the directory on it.
  // (The food-court floor has no wall there: the lobby opens onto its dining.)
  if (o.facing !== false) {
    const gaps = (o.doors ?? [DOORS.ladies]).map(([u0, u1]) => [u0 - 0.06, u1 + 0.06] as [number, number]).sort((m, n) => m[0] - n[0])
    let gu = XG
    for (const [g0, g1] of gaps) {
      lining(a, f.travertine, 'z', ZG, gu, g0, 0, CEIL.gallery, -1, 0.02)
      lining(a, f.travertine, 'z', ZG, g0, g1, 2.3, CEIL.gallery, -1, 0.02)
      gu = g1
    }
    lining(a, f.travertine, 'z', ZG, gu, LIFT.x0, 0, CEIL.gallery, -1, 0.02)
    skirt(a, f.bronze, 'z', ZG - 0.02, XG, LIFT.x0, -1, gaps)
  }
  const screen = o.screen ?? { axis: 'z', face: ZG - 0.02, u: 13.85, n: -1 }
  buildDirectory(a, screen, o.sign ?? { ...screen, u: screen.u + 0.82 })

  buildLifts(a)

  // The stair's fire door, the landing inside it at this floor.
  const sd = { axis: 'x' as const, at: STAIR.x0 + 0.075, from: DOORS.stair[0], to: DOORS.stair[1], into: 1 as const }
  doorway(a, { ...sd, name: `a01_${a.lv.tag}_stair`, label: 'Stair door', glass: 'vision', leaf: f.walnut, sign: ['ST-1', 'Stair · All Floors'] })
  onWall(a, a.s.exitSign, 'x', STAIR.x0 + 0.05, (DOORS.stair[0] + DOORS.stair[1]) / 2, 2.4, 0.36, 0.14, -1, 0.03)
  floorOf(a, a.s.terrazzoDark, LANDING)
  extinguisher(a, 'x', STAIR.x0 + 0.055, DOORS.stair[1] + 0.55, -1)
  card(a, box3(XG, y, ZB, STAIR.x0, y + 2.9, ZB + 0.2), 'Lift Lobby', `${a.lv.word} · Lifts 1 & 2`, `Where the lifts arrive on the ${a.lv.ord.toLowerCase()} floor: polished cream marble and an emperador band, the lifts in bronze portals on fluted walnut, the floor's directory facing them, the stair beside.`, ['2 × 13-person lifts', 'Stair ST-1, all floors'], `${a.lv.tag}_lift_lobby`)
  void q
}

/**
 * The floor's directory on the wall facing the lifts: a bronze-framed screen, and beside it the
 * wayfinding sign, each line of which takes the viewer to the room it names.
 */
function buildDirectory(a: FA, at: Spot, signAt: Spot) {
  const { g, f, q } = a
  const y = a.fl
  // A wall at `face` takes a panel centred `WT / 2` behind the given line.
  const put = (sp: Spot, mat: Parameters<typeof onWall>[1], u: number, v: number, w: number, ht: number, t: number) =>
    onWall(a, mat, sp.axis, sp.face - sp.n * (WT / 2), u, v, w, ht, sp.n, t)
  put(at, f.bronze, at.u, 1.5, 0.66, 1.12, 0.04)
  put(at, q.directory, at.u, 1.5, 0.6, 1.06, 0.05)
  const d0 = Math.min(at.face, at.face + at.n * 0.08)
  const d1 = Math.max(at.face, at.face + at.n * 0.08)
  const box = at.axis === 'z' ? box3(at.u - 0.33, y + 0.94, d0, at.u + 0.33, y + 2.06, d1) : box3(d0, y + 0.94, at.u - 0.33, d1, y + 2.06, at.u + 0.33)
  const P = a.lv.places
  const dir = card(a, box, 'Floor Directory', `${a.lv.word} · Lift lobby`, P ? (a.lv.n === 4 ? `What is where in ${a.lv.company!.name}: its five kitchens, the dining hall, the water station and the washrooms. Pick one to see the way, or tap a line of the sign beside it to go there.` : `Who is where on ${a.lv.company!.name}'s floor: its reception and boardroom, its departments, the pantry and the washrooms. Pick one to see the way, or tap a line of the sign beside it to go there.`) : 'Who is on this floor and the way to them: the four suites, the shared reception and meeting rooms, the pantry and the washrooms. Pick a name to see the way, or tap a line of the sign beside it to go there.', ['32″ touch screen', 'Kept current by building management'], `${a.lv.tag}_directory`)
  const T = a.lv.tenants
  if (P) {
    dir.userData.info.choices = { label: 'Find', options: P.map((p) => `${p.num} · ${p.name}`) }
    dir.userData.info.action = {
      label: 'Show me the way',
      run: (c: string | null) => {
        const p = P.find((x) => `${x.num} · ${x.name}` === c) ?? P[0]
        return `${p.name}: ${p.way}`
      },
    }
  } else {
    dir.userData.info.choices = { label: 'Find', options: [...T.map((t) => `${t.num} · ${t.name}`), 'Reception', 'Conference Room'] }
    dir.userData.info.action = {
      label: 'Show me the way',
      run: (c: string | null) => {
        const to = c ?? `${T[2].num} · ${T[2].name}`
        if (to.startsWith(T[0].num) || to.startsWith(T[1].num) || to === 'Reception') return `${to}: turn left out of the lobby and follow the corridor past the drum to the far end — about 30 m.`
        if (to.startsWith(T[2].num)) return `${to}: turn left, past the hall; its glass doors are on your left by the drum — about 15 m.`
        if (to.startsWith(T[3].num)) return `${to}: turn left; its doors are across the hall from the conference room — about 7 m.`
        return `${to}: turn left; it is the second glass door on your right, off the hall — about 8 m.`
      },
    }
  }
  // The wayfinding sign: a line per room, each a way into it.
  const rows: [string, string, string, string][] = P
    ? P.slice(0, 7).map((p) => [p.num, p.name, '←', p.key] as [string, string, string, string])
    : [
        ...T.map((t) => [t.num, t.name, '←', t.key] as [string, string, string, string]),
        [`${a.lv.num}-RC`, 'Reception', '←', 'reception'],
        [`${a.lv.num}-CR`, 'Conference', '←', 'conference'],
        [`${a.lv.num}-PN`, 'Pantry', '←', 'pantry'],
      ]
  const rh = 0.11
  put(signAt, a.p.blackSteel, signAt.u, 1.5, 0.74, rows.length * (rh + 0.012) + 0.06, 0.02)
  rows.forEach(([num, name, arrow, key], i) => {
    const m = put(signAt, a.q.wayRow(num, name, arrow), signAt.u, 1.5 + ((rows.length - 1) / 2 - i) * (rh + 0.012), 0.7, rh, 0.03)
    const go = new Group()
    go.name = `goto_a01_${a.lv.tag}_${key}`
    go.userData.target = `room_a01_${a.lv.n}_${key}`
    go.userData.label = `Go to ${name}`
    g.add(go)
    m.removeFromParent()
    go.add(m)
  })
}

/** The two lifts at this floor: the cars (seen when the doors open), the landing doors and their call buttons. */
function buildLifts(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const w = LIFT_OPENING.w
  const ZB = ZF + WT / 2
  // The shaft's front wall either side of the openings, to the slab.
  for (const [i, { x: cx }] of LIFTS.entries()) {
    const shaft = i === 0 ? SHAFT_A : SHAFT_B
    floorOf(a, p.concrete, shaft)
    const c0 = ZF - WT / 2 - 0.04
    const c1 = c0 - 1.45
    const x0 = cx - 0.8
    const x1 = cx + 0.8
    h.span(g, f.floorInlay, x0, x1, y - 0.03, y, c1, c0)
    for (const [u0, u1] of [[x0 - 0.03, x0], [x1, x1 + 0.03]]) h.span(g, f.walnut, u0, u1, y, y + 2.45, c1, c0)
    h.span(g, f.walnut, x0, x1, y, y + 2.45, c1 - 0.03, c1)
    h.span(g, f.mirror, x0 + 0.2, x1 - 0.2, y + 0.95, y + 2.2, c1, c1 + 0.005)
    h.span(g, f.brass, x0 + 0.08, x1 - 0.08, y + 0.9, y + 0.935, c1 + 0.04, c1 + 0.075)
    h.span(g, a.s.ceilingPlain, x0 - 0.03, x1 + 0.03, y + 2.45, y + 2.48, c1 - 0.03, c0)
    h.span(g, a.lit.led, x0 + 0.2, x1 - 0.2, y + 2.444, y + 2.45, c1 + 0.2, c0 - 0.2)
    h.span(g, p.blackSteel, x1 - 0.005, x1, y + 0.9, y + 1.5, c0 - 0.45, c0 - 0.2)
    // The shaft's front wall round the opening.
    const s0 = i === 0 ? XG - WT / 2 : (LIFTS[0].x + LIFTS[1].x) / 2
    const s1 = i === 0 ? (LIFTS[0].x + LIFTS[1].x) / 2 : XN + WT / 2
    partition(a, 'z', ZF, s0, s1, [[cx - w / 2, cx + w / 2, LIFT_OPENING.h]], p.paintWarm, WT, TOP)
    // The landing: bronze portal, the indicator over it, the two leaves.
    for (const sx of [-1, 1]) h.span(g, f.bronze, cx + sx * (w / 2) - (sx > 0 ? 0 : 0.12), cx + sx * (w / 2) + (sx > 0 ? 0.12 : 0), y, y + LIFT_OPENING.h + 0.12, ZB, ZB + 0.04)
    h.span(g, f.bronze, cx - w / 2 - 0.12, cx + w / 2 + 0.12, y + LIFT_OPENING.h, y + LIFT_OPENING.h + 0.12, ZB, ZB + 0.04)
    h.span(g, a.x.blackGlass, cx - 0.22, cx + 0.22, y + 2.5, y + 2.62, ZB, ZB + 0.025)
    h.span(g, q.liftAt, cx - 0.08, cx + 0.08, y + 2.51, y + 2.61, ZB + 0.025, ZB + 0.028)
    const leaves: Group[] = []
    for (const sx of [-1, 1]) {
      const leaf = new Group()
      leaf.name = `anim_a01_${a.lv.tag}_lift_${i}_${sx}`
      leaf.position.set(cx + sx * (w / 4), y, ZF + 0.02)
      g.add(leaf)
      h.box(leaf, w / 2 - 0.005, LIFT_OPENING.h - 0.01, 0.03, f.brass, 0, (LIFT_OPENING.h - 0.01) / 2, 0)
      leaves.push(leaf)
    }
    const bx = i === 0 ? cx + w / 2 + 0.3 : cx - w / 2 - 0.3
    const btn = toggle(g, `a01_${a.lv.tag}_lift_${i}`, `Call Lift ${i + 1}`, false, (open) => {
      leaves.forEach((l, k) => (l.position.x = cx + (k === 0 ? -1 : 1) * (w / 4 + (open ? w / 2 - 0.05 : 0))))
    })
    btn.position.set(bx, y + 1.1, ZB + 0.04)
    h.box(btn, 0.09, 0.2, 0.014, f.brass, 0, 0, 0)
    h.box(btn, 0.035, 0.035, 0.012, a.x.indicator, 0, 0.035, 0.006).userData.front = true
    h.box(btn, 0.035, 0.035, 0.012, a.x.plasticLight, 0, -0.035, 0.006)
    const car = card(a, box3(x0, y, c1, x1, y + 2.45, c0), `Lift ${i + 1}`, `${a.lv.word} · Passenger lift`, 'A 13-person machine-room-less lift with a walnut car, a bronze mirror and handrail, serving the ground floor to the fourth. Call it with the button beside the doors; inside, choose a floor.', ['13 persons / 1,000 kg', '1.75 m/s', 'G · 1 · 2 · 3 · 4'], `${a.lv.tag}_lift_${i}`)
    // Every floor but this one; the fitted ones are reached on the level rail.
    const floors: [string, string, boolean][] = [['Ground floor', 'G', true], ['1st floor', '1', true], ['2nd floor', '2', true], ['3rd floor', '3', true], ['4th floor', '4', true]]
    const others = floors.filter(([, n]) => n !== a.lv.num)
    car.userData.info.choices = { label: 'Floor', options: others.map(([name]) => name) }
    car.userData.info.action = {
      label: 'Go',
      run: (c: string | null) => {
        const [name, n, fitted] = others.find(([o]) => o === c) ?? others[0]
        return fitted
          ? `Lift ${i + 1} to the ${name.toLowerCase()}: choose ${n} on the level rail to step out into its lift lobby.`
          : `Lift ${i + 1} to the ${name.toLowerCase()}: that floor is planned and not yet fitted out.`
      },
    }
  }
  void REAR
  void ZR1
  void Mesh
  void switchBy
  void arcX
  void XC
}
