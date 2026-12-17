import { Group, MeshStandardMaterial, type Material, type Object3D } from 'three'
import { signLine } from '../../kalakalHotel/ctx'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { lamp, lightSwitch } from '../../kalakalHotel/ground/interact'
import { box3, card, onWall, toggle } from '../../kalakalHospital/ground/parts'
import type { FoodMaterials } from '../../kalakalMall/interior/shops/foodKit'
import { binStation, cupStack, ringPendants } from '../../kalakalMall/interior/shops/foodGear'
import { MEET_X, RETURN, STAIR } from '../plan'
import { coffeeTable, downlight, floorPoly, lining, loungeChair, partition, rug, sideTable, skirt, sofa } from '../ground/parts'
import { buildDrumWall, buildLiftLobby } from '../first/common'
import { BRASS, PI, blank, blind, facade, slot, type FA } from '../first/parts'
import { EAST, SOUTH, TOP, WT, X1, X5, XD, XG, ZF, ZM } from '../first/plan'
import { banquette, barStool, cafeChair, communalTable, diningTable, inert, planter, slatRaft } from './kit'
import {
  CH, CONCOURSE, CORRIDOR, DINING_EAST, DINING_FRONT, DINING_MAIN, DOORS4, FRONT_EAST_PTS, HATCH, WALLS4, WATER, XDM, XL4, XO, ZC, ZK, ZS, ZW, crescents,
} from './plan'
import { OUTLET_NAMES } from './outlets'

/*
 * The food hall's front of house, one room in one language: pale terrazzo, oak, bronze, teal
 * velvet and terracotta leather, a ceiling of oak slat rafts with their edges lit.
 *
 *   concourse   along the outlets' counters, in dark terrazzo between brass lines: the order
 *               frontage, with the screens calling the numbers hung over its edge;
 *   dining      the common dining area (the plan's main dining) — high-backed booths on the south
 *               glass, four-tops either side of a ten-seat communal table under ring pendants —
 *               and the dining & flexible seating beyond the planter (four-tops, two-tops, and a
 *               lounge against the oak wall to the dishwashing room);
 *   front       the front dining & lounge zone in the south-east corner: an L-banquette on the
 *               glass and a pair of lounge chairs;
 *   crescents   planting either side of the drum, its walnut-finned wall facing the dining;
 *   corridor    from the lifts to the dining, the washrooms off it, the water station opening
 *               onto it;
 *   water       filtered water on tap, glasses, and the tray return into the dishwashing room;
 *   front east  the flexible seating by the lifts: a bar on the road glass, two tables for two;
 *   lift lobby  as on the floors below, open onto the dining.
 */

const RET_S = MEET_X.south - RETURN

interface Pal {
  teal: Material
  terracotta: Material
  ochre: Material
  cord: Material
  oak: Material
  bronze: Material
  top: Material
  dark: Material
  raft: Material
}
const PALS = new WeakMap<FoodMaterials, Pal>()
function pal(a: FA, fm: FoodMaterials): Pal {
  let p = PALS.get(fm)
  if (!p) {
    p = {
      teal: fm.std({ color: '#1e4a4a', roughness: 0.86 }, 0.1),
      terracotta: fm.std({ color: '#8c4a2f', roughness: 0.5, metalness: 0.02 }, 0.3),
      ochre: fm.std({ color: '#b98a3c', roughness: 0.82 }, 0.1),
      cord: fm.std({ color: '#cdb48a', roughness: 0.9 }, 0.08),
      oak: a.s.oak,
      bronze: a.f.bronze,
      top: fm.counterPale,
      dark: fm.std({ color: '#1b1a18', roughness: 0.8 }, 0.1),
      raft: fm.batten([150, 112, 72], 10, 1.0),
    }
    PALS.set(fm, p)
  }
  return p
}

/* ---------- small furniture groups ---------- */

/** A table for four: 1.2 × 0.8, two chairs on each long side. */
function fourTop(a: FA, fm: FoodMaterials, g: Object3D, x: number, z: number) {
  const P = pal(a, fm)
  diningTable(a, g, x, z, 1.2, 0.8, P.top, P.bronze)
  for (const dx of [-0.3, 0.3]) {
    cafeChair(a, g, x + dx, z - 0.62, 0, P.terracotta, P.oak, P.cord)
    cafeChair(a, g, x + dx, z + 0.62, PI, P.terracotta, P.oak, P.cord)
  }
}

/** A table for two: 0.7 square, a chair either side. */
function twoTop(a: FA, fm: FoodMaterials, g: Object3D, x: number, z: number, along: 'x' | 'z' = 'z', seat?: Material) {
  const P = pal(a, fm)
  diningTable(a, g, x, z, 0.7, 0.7, P.top, P.bronze, true)
  const s = seat ?? P.teal
  if (along === 'z') {
    cafeChair(a, g, x, z - 0.55, 0, s, P.oak, P.cord)
    cafeChair(a, g, x, z + 0.55, PI, s, P.oak, P.cord)
  } else {
    cafeChair(a, g, x - 0.55, z, PI / 2, s, P.oak, P.cord)
    cafeChair(a, g, x + 0.55, z, -PI / 2, s, P.oak, P.cord)
  }
}

/** Stone lining round a wall's openings, the head over each opening from `head`. */
function lined(a: FA, mat: Material, axis: 'x' | 'z', at: number, from: number, to: number, n: 1 | -1, gaps: [number, number, number][] = [], ceil = CH) {
  let u = from
  for (const [g0, g1, head] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (g0 - 0.06 > u) lining(a, mat, axis, at, u, g0 - 0.06, 0, ceil, n, 0.02)
    lining(a, mat, axis, at, g0 - 0.06, g1 + 0.06, head + 0.05, ceil, n, 0.02)
    u = g1 + 0.06
  }
  if (to > u) lining(a, mat, axis, at, u, to, 0, ceil, n, 0.02)
  skirt(a, a.f.bronze, axis, at + n * 0.02, from, to, n, gaps.filter((g) => g[2] > 1.9).map(([g0, g1]) => [g0 - 0.06, g1 + 0.06] as [number, number]))
}

/** Oak slat rafts hung 220 below the ceiling, in a group the walker's taps pass through. */
function rafts(a: FA, list: number[][], P: Pal) {
  const g = new Group()
  a.g.add(g)
  for (const [cx, cz, w, d] of list) slatRaft({ ...a, g } as FA, cx, cz, w, d, a.fl + CH, 0.22, P.raft, P.dark, 'x')
  inert(g)
}

/* ---------- walls ---------- */

export function buildWalls4(a: FA) {
  for (const w of WALLS4) partition(a, w.axis, w.at, w.from, w.to, w.ops ?? [], a.p.paintWarm, WT, TOP)
}

/* ---------- the crescents and the drum ---------- */

export function buildCrescents(a: FA, fm: FoodMaterials) {
  const { h, g } = a
  const y = a.fl
  const out = crescents()
  floorPoly(a, fm.terrazzoPale, out)
  h.plate(g, out, [], y + CH, a.f.ceiling)
  buildDrumWall(a)
  // The few centimetres of façade either side of the drum's returns, and the washrooms' wall.
  blank(a, 'z', EAST, X1, X1 + 0.6, CH, -1, a.q.paintLinen)
  lined(a, a.f.travertine, 'x', XD - WT / 2, ZM - WT / 2, EAST, -1)
  // Planting either side, so the crescents read as part of the dining.
  const stone = a.f.travertine
  planter(a, -12.45, 0.45, 0.38, stone, 2.0, 141)
  planter(a, -12.85, 2.5, 0.3, stone, 1.6, 142)
  planter(a, 1.4, 3.65, 0.3, stone, 1.7, 143)
  for (const [u, v] of [[-12.1, 1.5], [1.1, 1.8], [-1.2, -0.2]]) downlight(a, u, v, y + CH)
  lamp(a, -12.2, y + 2.3, 1.4, 3, 6, '#fff1de')
  lamp(a, 0.9, y + 2.3, 1.2, 3, 6, '#fff1de')
}

/* ---------- the concourse ---------- */

/** The "now serving" board: each outlet's last numbers called, painted once. */
function servingBoard(fm: FoodMaterials, key: string) {
  const tex = fm.canvas(1024, 256, (c, w, ht) => {
    c.fillStyle = '#121110'
    c.fillRect(0, 0, w, ht)
    c.fillStyle = '#c9a26a'
    c.font = '600 30px Georgia, serif'
    c.textAlign = 'left'
    c.fillText('NOW SERVING', 28, 46)
    c.fillStyle = '#7f776c'
    c.font = '20px Helvetica, Arial, sans-serif'
    c.textAlign = 'right'
    c.fillText('Collect from the counter when your number shows', w - 28, 44)
    c.fillStyle = '#3a3630'
    c.fillRect(28, 62, w - 56, 2)
    const cw = (w - 56) / 5
    OUTLET_NAMES.forEach((o, i) => {
      const cx = 28 + cw * i + cw / 2
      c.textAlign = 'center'
      c.fillStyle = '#efe6d6'
      c.font = '600 22px Helvetica, Arial, sans-serif'
      c.fillText(o.brand.toUpperCase(), cx, 102)
      const base = 41 + i * 17 + (key.length % 3)
      for (let k = 0; k < 3; k++) {
        c.fillStyle = k === 0 ? '#ffcf7a' : '#bdb3a3'
        c.font = `${k === 0 ? '700 44px' : '500 30px'} Helvetica, Arial, sans-serif`
        c.fillText(`${o.no.slice(2)}-${base - k}`, cx, 156 + k * 36)
      }
      if (i) {
        c.fillStyle = '#2c2925'
        c.fillRect(28 + cw * i, 80, 2, 150)
      }
    })
  })
  return new MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.3 })
}

export function buildConcourse(a: FA, fm: FoodMaterials) {
  const { h, g, f } = a
  const y = a.fl
  const r = CONCOURSE
  floorPoly(a, fm.terrazzoDark, rectPts(r.x0, r.x1, r.z0, r.z1))
  for (const v of [ZS + 0.04, ZK - 0.04]) h.span(g, f.brass, SOUTH + 0.05, X5 - WT / 2, y, y + 0.003, v - 0.008, v + 0.008)
  h.plate(g, rectPts(SOUTH, X5, ZS + 0.02, ZK), [], y + CH, a.f.ceiling)
  slot(a, 'x', SOUTH + 0.3, X5 - 0.3, ZK - 0.35, y + CH)
  facade(a, 'x', SOUTH, ZS, ZK, CH, 1)
  // The party walls' ends: bronze.
  for (const x of XO) h.span(g, f.bronze, x - WT / 2 - 0.015, x + WT / 2 + 0.015, y, y + CH, ZS - 0.01, ZS + 0.025)
  // The back-of-house wall: oak battens between the doors, travertine at the end.
  lined(a, fm.batten([138, 100, 64], 10, 1.0), 'z', ZK - WT / 2, XO[3] - WT / 2, X5 - WT / 2, -1, [[...DOORS4.dishwash, 2.25], [...DOORS4.storage, 2.25]])
  lined(a, f.travertine, 'x', X5 - WT / 2, ZS, ZK - WT / 2, -1, [[...DOORS4.waste, 2.25], [...DOORS4.electrical, 2.25]])
  onWall(a, a.s.exitSign, 'z', ZK, (DOORS4.dishwash[1] + DOORS4.storage[0]) / 2, 2.4, 0.36, 0.13, -1, 0.02)

  // The screens over the concourse's edge, facing the dining.
  for (const [i, sx] of [-9.2, 4.6].entries()) {
    const key = `a01_4_serving_${i}`
    const sg = new Group()
    g.add(sg)
    h.box(sg, 1.72, 0.48, 0.06, a.p.blackSteel, sx, y + 2.18, ZK - 0.06)
    h.box(sg, 1.64, 0.41, 0.005, servingBoard(fm, key), sx, y + 2.18, ZK - 0.028)
    for (const dx of [-0.6, 0.6]) h.cyl(sg, 0.006, 0.006, CH - 2.42, a.p.blackSteel, sx + dx, y + 2.42 + (CH - 2.42) / 2, ZK - 0.06, 6)
    const c = card(a, box3(sx - 0.86, y + 1.94, ZK - 0.1, sx + 0.86, y + 2.42, ZK), 'Now Serving', `${a.lv.word} · Concourse`, 'The numbers each kitchen is calling: order at a counter, take your number, and collect your tray when it shows here (it also buzzes on the pager you are given). Choose a kitchen to hear its calls.', ['Five kitchens on one board', 'Paged when ready'], key)
    let called = 0
    c.userData.info.choices = { label: 'Kitchen', options: OUTLET_NAMES.map((o) => `${o.no} · ${o.brand}`) }
    c.userData.info.action = {
      label: 'Show calls',
      run: (v: string | null) => {
        const k = Math.max(0, OUTLET_NAMES.findIndex((o) => `${o.no} · ${o.brand}` === v))
        const o = OUTLET_NAMES[k]
        called += 1
        const n = 41 + k * 17 + called
        return `${o.brand} is calling ${o.no.slice(2)}-${n}; ${o.no.slice(2)}-${n + 1} and ${o.no.slice(2)}-${n + 2} are being plated.`
      },
    }
  }
  for (let u = SOUTH + 1.5; u < X5 - 0.5; u += 3.5) lamp(a, u, y + 2.35, ZS + 0.8, 4.5, 6, '#fff1de')
  card(a, box3(SOUTH, y, ZS, X5, y + 0.05, ZK), 'Service Concourse', `${a.lv.word} · Food Hall`, 'The route along the five kitchens\' counters: order at any of them, then wait at a table for your number. Staff use it too, to the dishwash room, the dry store and the waste room at its north end — so it is kept clear and 1.9 m wide.', ['Five counters, 26 m', 'Dark terrazzo, brass lines'], 'a01_4_concourse')
}

/* ---------- the common dining area ---------- */

export function buildDiningMain(a: FA, fm: FoodMaterials) {
  const { h, g } = a
  const y = a.fl
  const P = pal(a, fm)
  const r = DINING_MAIN
  floorPoly(a, fm.terrazzoPale, rectPts(r.x0, r.x1, r.z0, r.z1))
  h.plate(g, rectPts(r.x0, r.x1, r.z0, r.z1), [], y + CH, a.f.ceiling)
  facade(a, 'x', SOUTH, ZK, ZC, CH, 1)
  blind(a, 'a01_l4_dining_main', 'x', SOUTH, ZK + 0.05, ZC - 0.05, CH, 1)
  const fg = new Group()
  g.add(fg)

  // Booths on the south glass, high-backed, a table between each pair of banquettes.
  for (const bz of [-4.78, -2.08]) {
    const bx = SOUTH + 0.78
    banquette(a, fg, bx, bz - 0.72, 0, 1.3, P.teal, P.oak, P.bronze, true)
    banquette(a, fg, bx, bz + 0.72, PI, 1.3, P.teal, P.oak, P.bronze, true)
    diningTable(a, fg, bx, bz, 1.2, 0.8, P.top, P.bronze)
    h.cyl(fg, 0.05, 0.06, 0.12, fm.lit('#ffd9a0', 0.9), bx + 0.35, y + 0.82, bz, 14)
  }
  // Four-tops either side of the communal table.
  for (const x of [-15.55, -13.45, -6.75, -4.55]) for (const z of [-4.55, -2.15]) fourTop(a, fm, fg, x, z)
  // The communal table for ten under ring pendants.
  communalTable(a, fg, -10.2, -3.35, 3.6, 1.0, P.oak, P.bronze)
  for (let i = 0; i < 5; i++) {
    const cx = -11.6 + i * 0.7
    cafeChair(a, fg, cx, -4.2, 0, P.ochre, P.oak, P.cord)
    cafeChair(a, fg, cx, -2.5, PI, P.ochre, P.oak, P.cord)
  }
  ringPendants(fm, g, -10.2, y + CH - 0.9, -3.35, 0, 4, 0.9, 0.9)
  // A planter at the boundary to the flexible seating.
  planter(a, XDM, -3.35, 0.42, a.f.travertine, 2.1, 151)
  // Rafts over the four-tops; lamps.
  rafts(a, [-14.5, -5.65].map((cx) => [cx, -3.35, 3.4, 3.6]), P)
  for (const [u, v] of [[-14.5, -4.3], [-14.5, -2.2], [-10.2, -3.35], [-5.65, -4.3], [-5.65, -2.2], [-17.6, -3.4]]) lamp(a, u, y + 2.3, v, 5.5, 8, '#fff1de')
  for (const u of [-17.6]) for (const v of [-4.78, -2.08]) downlight(a, u, v, y + CH)
  card(a, box3(-12.0, y, -3.85, -8.4, y + 0.8, -2.85), 'Communal Table', `${a.lv.word} · Dining Hall (4-DH)`, 'Ten seats at one 3.6 m oak table on bronze trestles, under four brass ring pendants, with power and USB down its spine — for a group, or for anyone eating alone.', ['Seats 10', 'Power down the spine'], 'a01_4_communal')
  card(a, box3(SOUTH, y, -5.85, SOUTH + 1.45, y + 1.2, -1.0), 'Window Booths', `${a.lv.word} · Dining Hall (4-DH)`, 'Two high-backed booths on the south glass, teal velvet on oak, a stone table and a lamp in each; the blinds draw down against the afternoon sun.', ['2 booths × 4 seats', 'Blinds on the glass'], 'a01_4_booths')
}

/* ---------- the dining & flexible seating area ---------- */

export function buildDiningEast(a: FA, fm: FoodMaterials) {
  const { h, g, p } = a
  const y = a.fl
  const P = pal(a, fm)
  const r = DINING_EAST
  floorPoly(a, fm.terrazzoPale, rectPts(r.x0, r.x1, r.z0, r.z1))
  h.plate(g, rectPts(r.x0, r.x1 - WT / 2, r.z0, r.z1), [], y + CH, a.f.ceiling)
  const fg = new Group()
  g.add(fg)
  for (const x of [-0.2, 2.0, 4.2]) fourTop(a, fm, fg, x, -4.55)
  for (const x of [-0.6, 1.1, 2.8, 4.5]) twoTop(a, fm, fg, x, -2.15)
  // The lounge against the oak wall to the dishwashing room.
  const wx = XO[3] - WT / 2
  lined(a, fm.batten([138, 100, 64], 10, 1.0), 'x', wx, ZK + WT / 2, ZC, -1)
  rug(a, p.rugDark, 6.3, 9.45, -4.5, -2.2)
  sofa(a, fg, wx - 0.5, -3.35, -PI / 2, 2.1, P.terracotta)
  coffeeTable(a, fg, 7.9, -3.35, 1.0, 0.6, PI / 2)
  loungeChair(a, fg, 6.85, -3.95, PI / 2 + 0.25, P.teal)
  loungeChair(a, fg, 6.85, -2.75, PI / 2 - 0.25, P.teal)
  sideTable(a, fg, wx - 0.4, -4.75)
  h.books(fg, 7.9, -3.35, y + 0.41, 2)
  lightSwitch(a, wx - 0.01, -1.3, y + 1.2, -1, 0, 'Dining lights')
  rafts(a, [[2.0, -3.35, 6.6, 3.6]], P)
  for (const [u, v] of [[0.3, -4.3], [0.3, -2.2], [3.6, -4.3], [3.6, -2.2], [7.9, -3.35]]) lamp(a, u, y + 2.3, v, 5.5, 8, '#fff1de')
  for (const v of [-4.3, -2.4]) downlight(a, 7.9, v, y + CH)
  card(a, box3(6.3, y, -4.5, wx, y + 0.9, -2.2), 'Lounge', `${a.lv.word} · Dining & Seating`, 'A softer corner against the oak wall: a terracotta leather sofa and two teal velvet chairs round a low table — for coffee after lunch, or a long wait for friends.', ['Seats 5', 'Power in the sofa arm'], 'a01_4_lounge')
}

/* ---------- the front dining & lounge ---------- */

export function buildDiningFront(a: FA, fm: FoodMaterials) {
  const { h, g, p } = a
  const y = a.fl
  const P = pal(a, fm)
  const r = DINING_FRONT
  floorPoly(a, fm.terrazzoPale, rectPts(r.x0, r.x1, r.z0, r.z1))
  h.plate(g, rectPts(r.x0, r.x1, r.z0, r.z1), [], y + CH, a.f.ceiling)
  facade(a, 'x', SOUTH, ZC, EAST, CH, 1)
  facade(a, 'z', EAST, SOUTH, RET_S, CH, -1)
  blank(a, 'z', EAST, RET_S, X1, CH, -1, a.q.paintLinen)
  blind(a, 'a01_l4_front_s', 'x', SOUTH, ZC + 0.05, EAST - 0.05, CH, 1)
  blind(a, 'a01_l4_front_e', 'z', EAST, SOUTH + 0.05, RET_S - 0.05, CH, -1)
  const fg = new Group()
  g.add(fg)
  // The L-banquette in the corner of the glass.
  banquette(a, fg, SOUTH + 0.36, 1.9, PI / 2, 4.0, P.terracotta, P.oak, P.bronze)
  banquette(a, fg, -16.65, EAST - 0.36, PI, 2.1, P.terracotta, P.oak, P.bronze)
  for (const z of [0.55, 1.85]) {
    diningTable(a, fg, -17.35, z, 0.7, 0.7, P.top, P.bronze)
    cafeChair(a, fg, -16.65, z, -PI / 2, P.teal, P.oak, P.cord)
  }
  diningTable(a, fg, -17.0, 3.45, 0.9, 0.9, P.top, P.bronze, true)
  cafeChair(a, fg, -16.25, 3.0, -PI / 2 - 0.5, P.teal, P.oak, P.cord)
  // The lounge pair by the drum's return.
  rug(a, p.rug, -15.4, -13.5, 1.9, 3.9)
  loungeChair(a, fg, -15.0, 2.9, PI / 2, P.teal)
  loungeChair(a, fg, -13.9, 2.9, -PI / 2, P.teal)
  sideTable(a, fg, -14.45, 3.55)
  planter(a, -14.2, 0.2, 0.34, a.f.travertine, 1.8, 152)
  ringPendants(fm, g, -17.35, y + CH - 0.95, 1.2, PI / 2, 2, 1.3, 0.95, 0.18)
  for (const [u, v] of [[-17.0, 1.2], [-14.45, 2.9]]) lamp(a, u, y + 2.3, v, 4, 7, '#fff1de')
  downlight(a, -17.0, 3.45, y + CH)
  card(a, box3(SOUTH, y, 0.0, -16.3, y + 1.0, EAST), 'Corner Banquette', `${a.lv.word} · Front Dining & Lounge`, 'A terracotta leather banquette round the corner of the glass, with three tables along it and the road and the park below — the floor\'s quietest seats.', ['Seats 9', 'Views south and east'], 'a01_4_corner')
}

/* ---------- the flexible seating by the lifts ---------- */

export function buildFrontEast(a: FA, fm: FoodMaterials) {
  const { h, g, f } = a
  const y = a.fl
  const P = pal(a, fm)
  floorPoly(a, fm.terrazzoPale, FRONT_EAST_PTS)
  h.plate(g, FRONT_EAST_PTS, [], y + CH, a.f.ceiling)
  facade(a, 'z', EAST, XL4 + WT / 2, X5 - WT / 2, CH, -1)
  blind(a, 'a01_l4_front_east', 'z', EAST, XL4 + 0.1, X5 - 0.1, CH, -1)
  lined(a, f.travertine, 'x', XL4 + WT / 2, ZM - WT / 2, EAST, 1)
  lined(a, f.travertine, 'x', X5 - WT / 2, ZM - WT / 2, EAST, -1)
  const fg = new Group()
  g.add(fg)
  // The bar on the glass: a stone ledge on bronze brackets, six stools.
  const lz0 = EAST - 0.48
  h.span(g, fm.counterGreen, XL4 + WT / 2 + 0.15, X5 - WT / 2 - 0.15, y + 1.03, y + 1.07, lz0, EAST - 0.06)
  for (let u = XL4 + 0.6; u < X5 - 0.3; u += 1.2) h.span(g, f.bronze, u - 0.02, u + 0.02, y, y + 1.03, EAST - 0.2, EAST - 0.16)
  h.span(g, f.bronze, XL4 + WT / 2 + 0.15, X5 - WT / 2 - 0.15, y + 0.25, y + 0.28, EAST - 0.32, EAST - 0.28)
  for (let i = 0; i < 6; i++) barStool(a, fg, 11.35 + i * 0.86, lz0 - 0.32, 0, P.terracotta, P.bronze)
  // Two tables for two, clear of the lobby's way through.
  twoTop(a, fm, fg, 11.5, 2.7, 'x', P.ochre)
  twoTop(a, fm, fg, 15.35, 2.7, 'x', P.ochre)
  for (const [u, v] of [[12.0, 3.6], [14.5, 3.6]]) lamp(a, u, y + 2.3, v, 4, 7, '#fff1de')
  for (let u = 11.4; u < 16; u += 0.86 * 2) downlight(a, u, EAST - 0.5, y + CH)
  card(a, box3(XL4, y, lz0, X5, y + 1.1, EAST), 'Window Bar', `${a.lv.word} · Flexible Seating`, 'A green-stone ledge on the road glass with six stools — for a quick plate, a coffee, or a laptop over lunch, with power under the ledge.', ['6 stools', 'Power under the ledge'], 'a01_4_bar')
}

/* ---------- the corridor ---------- */

export function buildCorridor(a: FA, fm: FoodMaterials) {
  const { h, g, f } = a
  const y = a.fl
  const r = CORRIDOR
  floorPoly(a, fm.terrazzoPale, rectPts(r.x0, r.x1, r.z0, r.z1))
  h.span(g, f.brass, XD + 0.4, XG - 0.2, y, y + 0.003, (ZC + ZM) / 2 - 0.006, (ZC + ZM) / 2 + 0.006)
  h.plate(g, rectPts(r.x0, r.x1, r.z0, ZM - WT / 2), [], y + CH, a.f.ceiling)
  slot(a, 'x', XD + 0.3, XG - 0.3, ZM - WT / 2 - 0.35, y + CH)
  // The washrooms' wall: travertine round their doors.
  lined(a, f.travertine, 'z', ZM - WT / 2, XD, XL4 + WT / 2, -1, [[...DOORS4.gents, 2.25], [...DOORS4.ladies, 2.25]])
  // Its name over the way in, on the shaft wall facing the corridor.
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'TERRANOVA FOOD HALL', 0.12, 0.016, BRASS)
  nm.position.set((XD + XL4) / 2, y + 2.3, ZM - WT / 2 - 0.03)
  nm.rotation.y = PI
  g.add(nm)
  for (let u = XD + 1.2; u < XG; u += 2.4) downlight(a, u, (ZC + ZM) / 2, y + CH)
  lamp(a, 4.5, y + 2.3, 0.4, 3.5, 7, '#fff1de')
  lamp(a, 9.5, y + 2.3, 0.4, 3.5, 7, '#fff1de')
  void ZF
}

/* ---------- the water station and tray return ---------- */

export function buildWater(a: FA, fm: FoodMaterials) {
  const { h, g, f, x: m } = a
  const y = a.fl
  const r = WATER
  const x0 = XO[3] + WT / 2
  const zw = ZW + WT / 2
  floorPoly(a, fm.terrazzoPale, rectPts(r.x0 + WT / 2, r.x1, zw, r.z1))
  h.plate(g, rectPts(x0, XG, zw, r.z1), [], y + CH, a.f.ceiling)
  // Stone on its three walls, the hatch's opening left.
  lining(a, fm.counterPale, 'x', x0, zw, ZC, 0, CH, 1, 0.02)
  lining(a, fm.counterPale, 'x', XG - WT / 2, zw, ZF, 0, CH, -1, 0.02)
  const [hx0, hx1] = DOORS4.hatch
  lining(a, fm.counterPale, 'z', zw, x0, hx0 - 0.08, 0, CH, 1, 0.02)
  lining(a, fm.counterPale, 'z', zw, hx1 + 0.08, XG - WT / 2, 0, CH, 1, 0.02)
  lining(a, fm.counterPale, 'z', zw, hx0 - 0.08, hx1 + 0.08, HATCH.head + 0.08, CH, 1, 0.02)
  lining(a, fm.counterPale, 'z', zw, hx0 - 0.08, hx1 + 0.08, 0, HATCH.sill, 1, 0.02)
  // The hatch's bronze frame, its name lit over it.
  for (const u of [hx0 - 0.08, hx1]) h.span(g, f.bronze, u, u + 0.08, y + HATCH.sill, y + HATCH.head + 0.08, zw, zw + 0.03)
  h.span(g, f.bronze, hx0 - 0.08, hx1 + 0.08, y + HATCH.head, y + HATCH.head + 0.08, zw, zw + 0.03)
  const tr = signLine({ k: h.k, lighting: a.lighting }, 'TRAY RETURN', 0.07, 0.01, BRASS)
  tr.position.set((hx0 + hx1) / 2, y + 1.62, zw + 0.03)
  g.add(tr)
  // Waste sorted beside it before the tray goes through.
  binStation(fm, g, 11.95, y, zw + 0.36, 0, 0.66)
  // Filtered water on the west wall: two taps on a stone counter, glasses beside them.
  const wz0 = -2.25
  const wz1 = -0.95
  h.span(g, fm.inoxDark, x0 + 0.02, x0 + 0.58, y, y + 0.88, wz0, wz1)
  h.span(g, fm.counterStone, x0 + 0.02, x0 + 0.62, y + 0.88, y + 0.92, wz0 - 0.02, wz1 + 0.02)
  h.span(g, m.steel, x0 + 0.1, x0 + 0.5, y + 0.92, y + 0.93, wz0 + 0.1, wz1 - 0.1)
  for (const [i, tz] of [-1.9, -1.35].entries()) {
    h.box(g, 0.12, 0.6, 0.2, fm.inox, x0 + 0.1, y + 1.25, tz)
    h.box(g, 0.005, 0.16, 0.12, fm.lit('#7fc6ff', 0.8), x0 + 0.162, y + 1.42, tz)
    const t = toggle(g, `a01_4_water_${i}`, i ? 'Sparkling water' : 'Still water', false, () => {})
    t.position.set(x0 + 0.2, y + 1.1, tz)
    h.box(t, 0.12, 0.05, 0.05, m.chrome, 0, 0, 0).userData.front = true
    const s = h.cyl(t, 0.006, 0.006, 0.16, m.water, 0.04, -0.1, 0, 8)
    s.visible = false
    t.userData.toggle = (on: boolean) => (s.visible = on)
  }
  cupStack(fm, g, x0 + 0.42, y + 0.92, -1.15, 8, 0.036, '#e6eef2')
  cupStack(fm, g, x0 + 0.42, y + 0.92, -1.05, 7, 0.036, '#e6eef2')
  onWall(a, a.q.directory, 'x', XO[3], -1.62, 1.85, 0.5, 0.22, 1, 0.01)
  for (const [u, v] of [[10.4, -1.6], [11.6, -1.6]]) downlight(a, u, v, y + CH)
  lamp(a, 11.0, y + 2.3, -1.8, 4, 6, '#f8f4ec')
  card(a, box3(x0, y, wz0, x0 + 0.62, y + 1.6, wz1), 'Water Station', `${a.lv.word} · Water & Tray Return (4-WS)`, 'Filtered drinking water, still and sparkling, free to all, with glasses on the counter. Tap a tap to fill a glass.', ['Still and sparkling', 'UV-filtered, chilled'], 'a01_4_water')
  card(a, box3(hx0, y + 0.85, zw - 0.1, hx1, y + HATCH.head, zw + 0.3), 'Tray Return', `${a.lv.word} · Water & Tray Return (4-WS)`, 'When you have eaten, sort what is left into the bins and slide the tray through the hatch onto the dishwash table; the crockery is washed and back at the counters within the half-hour.', ['Wet · dry sorting', 'Straight into the dishwash room'], 'a01_4_tray_return')
}

/* ---------- the lift lobby ---------- */

export function buildLiftLobby4(a: FA) {
  buildLiftLobby(a, {
    facing: false,
    screen: { axis: 'x', face: STAIR.x0 - 0.02, u: 0.95, n: -1 },
    sign: { axis: 'x', face: X5 - WT / 2 - 0.02, u: 2.4, n: -1 },
  })
}
