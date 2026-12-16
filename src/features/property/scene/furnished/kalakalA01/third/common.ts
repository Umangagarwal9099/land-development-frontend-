import { Group } from 'three'
import { signLine } from '../../kalakalHotel/ctx'
import { extinguisher } from '../../kalakalHospital/ground/front'
import { box3, card, doorway, onWall } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { STAIR } from '../plan'
import { artwork, coffeeTable, downlight, floorLamp, floorPoly, lining, loungeChair, partition, rug, sideTable, skirt, sofa, tree } from '../ground/parts'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { buildDrumWall, buildLiftLobby } from '../first/common'
import { BRASS, PI, portal, slot, type FA } from '../first/parts'
import { CEIL, EAST, SOUTH, TOP, WT, X1, XD, XG, XP, ZF, ZM, ZO, ZQ } from '../first/plan'
import { DOORS3, FRONT_OPS, WALLS3, XCE, XEX2, XM, galleryOutline3 } from './plan'

/*
 * The third floor's common parts, in the building's language (honed limestone, travertine and
 * walnut, bronze, brass lettering) but the company's own: its name on the shaft wall at the end
 * of the corridor and over the reception, its departments' names over their glass entrances.
 *
 *   corridor    along the rear rooms to the drum's walnut-finned wall; the departments' bronze
 *               portals in travertine; a linear light down its length;
 *   crescents   a lounge either side of the drum;
 *   hall        from the reception to the lifts, under a lit coffer: a long walnut console with
 *               a bronze sculpture, the boardroom's glass, the managing director's door;
 *   lift lobby  as on the floors below, with the cabins' doors facing the lifts and the
 *               directory between them.
 */

/** Where the rear rooms' portals stand on the corridor (their glass pairs centred in them). */
export const PORTALS3 = {
  openW: [DOORS3.openW[0] - 0.5, DOORS3.openW[1] + 0.5] as [number, number],
  openC: [DOORS3.openC[0] - 0.5, DOORS3.openC[1] + 0.5] as [number, number],
  dept: [DOORS3.dept[0] - 0.5, DOORS3.dept[1] + 0.5] as [number, number],
}

export function buildWalls3(a: FA) {
  const p = a.p
  for (const w of WALLS3) partition(a, w.axis, w.at, w.from, w.to, w.ops ?? [], p.paintWarm, WT, TOP)
  partition(a, 'z', ZO, SOUTH, XG - WT / 2, FRONT_OPS.map(([u0, u1, h]) => [u0, u1, h > 2.5 ? TOP : h] as [number, number, number]), p.paintWarm, WT, TOP)
}

export function buildGallery3(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const C = CEIL.gallery
  const outline = galleryOutline3()
  floorPoly(a, q.limestone, outline)
  // A walnut inlay down the corridor's middle, bronze-edged; brass where the stone meets the lobby.
  h.span(g, f.walnut, SOUTH + 0.6, XG - 0.6, y, y + 0.002, -2.07, -1.87)
  for (const v of [-2.07, -1.87]) h.span(g, f.brass, SOUTH + 0.6, XG - 0.6, y, y + 0.003, v - 0.005, v + 0.005)
  h.span(g, f.brass, XG - 0.006, XG + 0.006, y, y + 0.002, ZF + WT / 2, ZM - WT / 2)

  // The ceiling: plaster, a lit coffer over the hall, a slot down the corridor washing the portals.
  const cof = rectPts(6.7, 11.9, -2.3, 1.0)
  h.plate(g, outline, [cof], y + C, f.ceiling)
  for (const ring of [cof, [...cof].reverse()]) h.ribbon(g, ring, y + C, y + CEIL.coffer, f.soffit, true)
  h.plate(g, rectPts(6.69, 11.91, -2.31, 1.01), [], y + CEIL.coffer, f.soffitField)
  for (const v of [-2.24, 0.94]) h.span(g, a.lit.led, 6.76, 11.84, y + CEIL.coffer - 0.02, y + CEIL.coffer - 0.01, v - 0.012, v + 0.012)
  for (const u of [6.76, 11.84]) h.span(g, a.lit.led, u - 0.012, u + 0.012, y + CEIL.coffer - 0.02, y + CEIL.coffer - 0.01, -2.24, 0.94)
  slot(a, 'x', SOUTH + 0.3, 6.5, ZO + WT / 2 + 0.35, y + C)
  for (let u = SOUTH + 1.4; u < 6.4; u += 2.6) downlight(a, u, -1.7, y + C)
  for (const [u, v] of [[-11.6, 0.6], [-12.4, 2.3], [-0.4, 1.0], [1.1, 2.8], [7.2, 1.2], [9.6, 1.2]]) downlight(a, u, v, y + C)
  lamp(a, -15.2, y + 2.3, -1.85, 4.5, 9, '#fff1de')
  lamp(a, -8.2, y + 2.3, -1.4, 4.5, 9, '#fff1de')
  lamp(a, -0.5, y + 2.3, -1.2, 4.5, 9, '#fff1de')
  lamp(a, 5.0, y + 2.3, -1.85, 4.5, 9, '#fff1de')
  lamp(a, 9.3, y + 2.5, -0.6, 6, 10, '#fff1de')

  buildDrumWall(a)

  // The corridor's rear wall: travertine between the portals, bronze skirting.
  const zf = ZO + WT / 2
  const gaps = FRONT_OPS.map(([u0, u1]) => [u0 - 0.06, u1 + 0.06] as [number, number]).sort((m, n) => m[0] - n[0])
  let u = SOUTH
  for (const [g0, g1] of gaps) {
    lining(a, f.travertine, 'z', zf, u, g0, 0, C, 1, 0.02)
    u = g1
  }
  lining(a, f.travertine, 'z', zf, u, XG - WT / 2, 0, C, 1, 0.02)
  for (const d of [DOORS3.gents, DOORS3.passage]) lining(a, f.travertine, 'z', zf, d[0] - 0.06, d[1] + 0.06, 2.3, C, 1, 0.02)
  skirt(a, f.bronze, 'z', zf + 0.02, SOUTH, XG - WT / 2, 1, gaps)
  // The front's walls: the team room's, the reception's back (to the crescent), the cabins'.
  lining(a, f.travertine, 'x', X1 + WT / 2, ZQ + WT / 2, EAST, 0, C, 1, 0.02)
  lining(a, f.travertine, 'x', XD - WT / 2, ZQ - WT / 2, EAST, 0, C, -1, 0.02)
  skirt(a, f.bronze, 'x', X1 + WT / 2 + 0.02, ZQ + WT / 2, EAST, 1)
  skirt(a, f.bronze, 'x', XD - WT / 2 - 0.02, ZQ - WT / 2, EAST, -1)
  const zm = ZM - WT / 2
  lining(a, f.walnut, 'z', zm, XCE - WT / 2, DOORS3.ceo[0] - 0.06, 0, C, -1, 0.025)
  lining(a, f.walnut, 'z', zm, DOORS3.ceo[1] + 0.06, XG, 0, C, -1, 0.025)
  lining(a, f.walnut, 'z', zm, DOORS3.ceo[0] - 0.06, DOORS3.ceo[1] + 0.06, 2.3, C, -1, 0.025)
  skirt(a, f.bronze, 'z', zm - 0.025, XCE - WT / 2, XG, -1, [[DOORS3.ceo[0] - 0.06, DOORS3.ceo[1] + 0.06]])

  // The departments' entrances: bronze portals round glass pairs, their names over them.
  const names: [keyof typeof PORTALS3, keyof typeof DOORS3, string, string, string][] = [
    ['openW', 'openW', 'FINANCE & ACCOUNTS', '3-OW', 'Finance & Accounts'],
    ['openC', 'openC', 'PROJECTS & OPERATIONS', '3-OC', 'Projects & Operations'],
    ['dept', 'dept', 'STRATEGY & LEGAL', '3-DO', 'Strategy & Legal'],
  ]
  for (const [pk, dk, tenant, num, label] of names) portal(a, ZO, PORTALS3[pk][0], PORTALS3[pk][1], DOORS3[dk] as [number, number], `a01_${a.lv.tag}_${pk}`, label, tenant, num, C)
  // The gents' door, and the passage's to the ladies' and the pantry.
  doorway(a, { axis: 'z', at: ZO, from: DOORS3.gents[0], to: DOORS3.gents[1], into: -1, hingeAtEnd: true, name: `a01_${a.lv.tag}_gents`, label: 'Gents', glass: 'none', leaf: f.walnut, sign: ['3-WG', 'Gents'] })
  doorway(a, { axis: 'z', at: ZO, from: DOORS3.passage[0], to: DOORS3.passage[1], into: -1, hingeAtEnd: true, name: `a01_${a.lv.tag}_passage`, label: 'Pantry · Ladies', glass: 'vision', leaf: f.walnut, sign: ['3-PN', 'Pantry · Ladies'] })

  // The shaft's end, facing down the corridor: walnut, the company's name in brass.
  const xs = XG - WT / 2
  lining(a, f.walnut, 'x', xs, ZO + WT / 2, ZF + WT / 2, 0, C, -1, 0.025)
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'HALCYON GROUP', 0.15, 0.02, BRASS)
  nm.position.set(xs - 0.03, y + 1.95, (ZO + ZF) / 2 + 0.05)
  nm.rotation.y = -PI / 2
  g.add(nm)
  const sub = signLine(sctx, `${a.lv.word.toUpperCase()} · LIFTS · STAIR`, 0.045, 0.008, BRASS)
  sub.position.set(xs - 0.03, y + 1.72, (ZO + ZF) / 2 + 0.05)
  sub.rotation.y = -PI / 2
  g.add(sub)
  // Pictures on the travertine between the portals.
  artwork(a, p.art[1], 'z', ZO, -11.6, 1.6, 1.4, 0.9, 1)
  artwork(a, p.art[3], 'z', ZO, -3.8, 1.6, 1.6, 0.85, 1)
  artwork(a, p.art[0], 'z', ZO, 5.2, 1.6, 1.1, 0.8, 1)
  artwork(a, p.art[2], 'x', X1, 2.6, 1.6, 0.9, 0.7, 1)

  /* --- the south crescent: a lounge by the team room --- */
  const lg = new Group()
  g.add(lg)
  rug(a, p.rugDark, -13.05, -10.6, -0.55, 1.55)
  sofa(a, lg, -12.72, 0.5, PI / 2, 2.0, p.leatherCognac)
  coffeeTable(a, lg, -11.75, 0.35, 0.95, 0.55, PI / 2)
  loungeChair(a, lg, -10.55, -0.25, -PI / 2 - 0.35, f.boucle)
  sideTable(a, lg, -12.75, -0.75)
  floorLamp(a, lg, -12.85, 1.85, 1.55)
  tree(a, -12.85, 3.1, 1.9, 91)
  h.books(lg, -11.75, 0.25, y + 0.41, 3)
  card(a, box3(-13.2, y, -0.6, -10.2, y + 1.0, 1.6), 'Lounge', `${a.lv.word} · Corridor`, 'A place to wait for the team room or take a call off the corridor: a cognac leather sofa, a bouclé chair, a stone-topped table, under the drum\'s walnut fins.', ['Seats 4', 'Power under the sofa arm'], `${a.lv.tag}_lounge_s`)

  /* --- the north crescent: two chairs and a table by the reception --- */
  rug(a, p.rug, -0.25, 1.75, 0.2, 1.5)
  loungeChair(a, lg, 0.35, 0.85, PI / 2 + 0.3, p.velvetMoss)
  loungeChair(a, lg, 1.35, 0.25, -0.2, p.velvetMoss)
  sideTable(a, lg, 1.3, 1.2)
  tree(a, 1.4, 2.7, 1.8, 92)
  tree(a, 0.95, 3.75, 1.4, 93)

  /* --- the hall: a walnut console with a bronze sculpture on the boardroom's side --- */
  const cz = -2.65
  h.span(g, f.walnut, 7.1, 10.4, y + 0.1, y + 0.82, cz - 0.2, cz + 0.2)
  h.span(g, f.bronze, 7.15, 10.35, y, y + 0.1, cz - 0.15, cz + 0.15)
  h.span(g, f.travertine, 7.05, 10.45, y + 0.82, y + 0.86, cz - 0.22, cz + 0.22)
  // The sculpture: three bronze rings standing on a travertine block.
  h.box(g, 0.3, 0.12, 0.22, f.travertine, 8.0, y + 0.92, cz)
  for (const [i, r] of [0.26, 0.2, 0.14].entries()) {
    const ring = h.cyl(g, r, r, 0.02, f.bronze, 8.0 + (i - 1) * 0.04, y + 0.98 + r, cz, 36)
    ring.rotation.x = PI / 2
    ring.rotation.z = (i - 1) * 0.35
    h.cyl(g, r - 0.025, r - 0.025, 0.022, f.walnut, 8.0 + (i - 1) * 0.04, y + 0.98 + r, cz, 36).rotation.set(PI / 2, 0, (i - 1) * 0.35)
  }
  h.orchid(g, 9.6, cz, y + 0.86, 0.75)
  h.books(g, 9.0, cz, y + 0.86, 2)
  artwork(a, p.art[0], 'z', ZO, 8.75, 1.75, 1.8, 0.9, 1)
  card(a, box3(7.05, y, cz - 0.22, 10.45, y + 1.5, cz + 0.22), 'Hall Console', `${a.lv.word} · Hall`, 'A walnut console on a bronze plinth with a travertine top, opposite the boardroom: on it "Horizon", three bronze rings by a Hyderabad sculptor that the company commissioned for its first office, an orchid, the annual report.', ['3.4 m solid walnut', 'Bronze, edition 1 of 3'], `${a.lv.tag}_console`)

  extinguisher(a, 'z', ZO, XP - 0.45, 1)
  onWall(a, a.s.exitSign, 'x', XG, (ZO + ZF) / 2 + 0.05, 2.45, 0.36, 0.14, -1, 0.06)
  void XEX2
  void XM
  void s
}

export function buildLiftLobby3(a: FA) {
  buildLiftLobby(a, {
    doors: [DOORS3.execA, DOORS3.execB],
    screen: { axis: 'z', face: ZM - WT / 2 - 0.02, u: (DOORS3.execA[1] + DOORS3.execB[0]) / 2, n: -1 },
    sign: { axis: 'x', face: STAIR.x0 - 0.02, u: 1.08, n: -1 },
  })
}
