import { Group, LatheGeometry, Mesh, RingGeometry, Vector2, type Material } from 'three'
import { CEIL, JUNIOR_WC, LKG, NURSERY, UKG, WT, XA, XB, type R } from './plan'
import {
  PI, box3, card, clock, desk, doorway, floorOf, light, onWall, partition, shellChair, switchBy, table, tallCupboard, taskChair, tileCeiling, toggle, whiteboard, type SA,
} from './parts'

/*
 * The pre-primary wing on the ground floor's south side, behind its own entrance: Nursery, LKG and
 * UKG, and their washrooms.
 *
 * Furnished as a good pre-primary room is: oak-look acoustic vinyl underfoot, a soft accent wall
 * (sage, sand, sky), birch-ply furniture at a four-year-old's height (530 mm tables, 350 mm seats
 * in muted moulded shells), a low whiteboard and an interactive panel at their eye level with the
 * alphabet over them, a circle-time rug before the board, a reading corner of forward-facing
 * books and floor cushions, a cubby and a coat peg each, the children's paintings on felt boards,
 * and the teacher's desk and cupboard. Flush LED panels in a mineral-tile ceiling at 3.2 m.
 */

const SHELLS = (a: SA) => [a.s.shellSage, a.s.shellSand, a.s.shellSky, a.s.shellClay]

/** A table for six: a birch top on beech legs at 530 mm, three shell chairs each side, long along `axis`. */
function groupTable(a: SA, x: number, z: number, axis: 'x' | 'z', seed: number) {
  const along = axis === 'x'
  table(a, a.g, x, z, along ? 1.4 : 0.8, along ? 0.8 : 1.4, 0.53, a.s.birch, a.s.oak, 0, 0.03)
  const shells = SHELLS(a)
  let n = seed
  for (const side of [-1, 1])
    for (const t of [-0.45, 0, 0.45]) {
      const m = shells[n++ % shells.length]
      if (along) shellChair(a, a.g, x + t, z + side * 0.62, side < 0 ? 0 : PI, m, 0.78, a.s.oak)
      else shellChair(a, a.g, x + side * 0.62, z + t, side < 0 ? PI / 2 : -PI / 2, m, 0.78, a.s.oak)
    }
}

/**
 * Cubbies along a wall: a birch-ply unit 900 mm high of open pigeon-holes, a coloured tray in
 * each, a name label on each. Its back on the wall line `at` (axis as for walls), facing `n`.
 */
function cubbies(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, n: 1 | -1, rows = 3) {
  const { h, g, s } = a
  const d = 0.38
  const H = 0.92
  const o0 = at + n * (WT / 2)
  const o1 = o0 + n * d
  const [a0, a1] = [Math.min(o0, o1), Math.max(o0, o1)]
  const cols = Math.max(2, Math.round((to - from) / 0.42))
  const cw = (to - from) / cols
  const sp = (u0: number, u1: number, y0: number, y1: number, b0: number, b1: number, m: Material) =>
    axis === 'z' ? h.span(g, m, u0, u1, a.fl + y0, a.fl + y1, b0, b1) : h.span(g, m, b0, b1, a.fl + y0, a.fl + y1, u0, u1)
  sp(from, to, 0, 0.06, a0 + (n > 0 ? 0 : 0.03), a1 - (n > 0 ? 0.03 : 0), s.charcoal)
  for (let r = 0; r <= rows; r++) sp(from, to, 0.06 + (r * (H - 0.08)) / rows, 0.08 + (r * (H - 0.08)) / rows, a0, a1, s.birch)
  for (let c = 0; c <= cols; c++) sp(from + c * cw - 0.009, from + c * cw + 0.009, 0.06, H, a0, a1, s.birch)
  sp(from, to, 0.06, H, n > 0 ? a0 : a1 - 0.01, n > 0 ? a0 + 0.01 : a1, s.birch)
  const trays = SHELLS(a)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const y0 = 0.08 + (r * (H - 0.08)) / rows + 0.005
      const u = from + (c + 0.5) * cw
      const inset = n > 0 ? [a0 + 0.03, a1 - 0.02] : [a0 + 0.02, a1 - 0.03]
      if ((r + c) % 5 !== 4) sp(u - cw / 2 + 0.03, u + cw / 2 - 0.03, y0, y0 + 0.16, inset[0], inset[1], trays[(r * 3 + c) % trays.length])
      // The child's name label on the shelf's edge.
      const lab = n > 0 ? [a1, a1 + 0.004] : [a0 - 0.004, a0]
      sp(u - 0.08, u + 0.08, y0 + 0.17, y0 + 0.21, lab[0], lab[1], s.flagWhite)
    }
  return { from, to, a0, a1 }
}

/** A reading corner: a rug, floor cushions, and a low forward-facing book display on a wall. */
function readingCorner(a: SA, rug: R, mat: Material, wall: { axis: 'x' | 'z'; at: number; from: number; to: number; n: 1 | -1 }) {
  const { h, g, s } = a
  h.span(g, mat, rug.x0, rug.x1, a.fl, a.fl + 0.01, rug.z0, rug.z1)
  const cushions = [s.fabricSage, s.fabricOat, s.fabricRust, s.fabricNavy]
  const cx = (rug.x0 + rug.x1) / 2
  const cz = (rug.z0 + rug.z1) / 2
  const r = Math.min(rug.x1 - rug.x0, rug.z1 - rug.z0) * 0.3
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * PI * 2 + 0.4
    const c = h.soft(g, 0.5, 0.14, 0.5, 0.06, cushions[i], cx + Math.cos(t) * r, a.fl + 0.08, cz + Math.sin(t) * r)
    c.rotation.y = t
  }
  // The book display: three sloped shelves, the covers facing out.
  const { axis, at, from, to, n } = wall
  const o = at + n * (WT / 2)
  const covers = [s.laminateClay, s.laminateSky, s.laminateSage, s.laminateSand, a.x.folderRed, s.laminateNavy]
  const disp = new Group()
  if (axis === 'z') {
    disp.position.set((from + to) / 2, a.fl, o)
    disp.rotation.y = n > 0 ? 0 : PI
  } else {
    disp.position.set(o, a.fl, (from + to) / 2)
    disp.rotation.y = n > 0 ? PI / 2 : -PI / 2
  }
  g.add(disp)
  const w = to - from
  for (const sx of [-1, 1]) h.box(disp, 0.02, 0.75, 0.32, s.birch, sx * (w / 2 - 0.01), 0.375, 0.16)
  h.box(disp, w, 0.75, 0.015, s.birch, 0, 0.375, 0.008)
  let k = 0
  for (let i = 0; i < 3; i++) {
    const y = 0.1 + i * 0.24
    h.box(disp, w - 0.04, 0.015, 0.1, s.birch, 0, y, 0.24 - i * 0.05)
    h.box(disp, w - 0.04, 0.05, 0.012, s.birch, 0, y + 0.03, 0.29 - i * 0.05)
    const nb = Math.floor((w - 0.1) / 0.24)
    for (let b = 0; b < nb; b++) {
      const book = h.box(disp, 0.2, 0.24, 0.012, covers[k++ % covers.length], -w / 2 + 0.16 + b * 0.24, y + 0.13, 0.26 - i * 0.05)
      book.rotation.x = -0.25
    }
  }
  return disp
}

/** An interactive flat panel on a wall: 1.7 × 1.0 m in a black bezel, which switches on and off. */
function smartPanel(a: SA, axis: 'x' | 'z', at: number, u: number, n: 1 | -1, lesson: Material, name: string) {
  const { h, x } = a
  const g = new Group()
  const o = at + n * (WT / 2 + 0.04)
  if (axis === 'z') {
    g.position.set(u, a.fl + 1.25, o)
    g.rotation.y = n > 0 ? 0 : PI
  } else {
    g.position.set(o, a.fl + 1.25, u)
    g.rotation.y = n > 0 ? PI / 2 : -PI / 2
  }
  a.g.add(g)
  h.box(g, 1.72, 1.02, 0.07, x.plastic, 0, 0, -0.01)
  const face = h.box(g, 1.64, 0.93, 0.004, lesson, 0, 0.01, 0.027)
  const off = h.box(g, 1.64, 0.93, 0.004, x.blackGlass, 0, 0.01, 0.0272)
  const power = toggle(g, `${name}_panel`, 'Interactive panel', true, (on) => {
    face.visible = on
    off.visible = !on
  })
  h.box(power, 0.03, 0.012, 0.01, x.indicator, 0.78, -0.48, 0.03).userData.front = true
  card(a, g, 'Interactive Panel', 'Pre-primary classroom', 'A 75-inch touch panel at a child\'s eye level, for phonics, number games, stories and songs; the teacher switches it on and off at its bezel.', ['75" 4K touch, 20-point', 'Mounted 1.25 m to centre'], `${name}_panel`)
  return g
}

/** One pre-primary classroom's shell: floor, ceiling, lights, door and switch, accent wall. */
function room(a: SA, r: R, door: { axis: 'x' | 'z'; at: number; from: number; to: number; into: 1 | -1 }, sign: [string, string], label: string, accent: { axis: 'x' | 'z'; at: number; n: 1 | -1; from: number; to: number; mat: Material }) {
  const { h, g } = a
  floorOf(a, a.s.vinylOak, r)
  tileCeiling(a, r, CEIL.room, 3, 0.08)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  const long = r.z1 - r.z0 > r.x1 - r.x0
  light(a, long ? cx : cx - 1.6, long ? cz - 2 : cz, 2.9, 4, 8)
  light(a, long ? cx : cx + 1.6, long ? cz + 2 : cz, 2.9, 4, 8)
  doorway(a, { ...door, name: label.toLowerCase(), label, sign })
  switchBy(a, door, `${label} lights`)
  // The accent wall, and a skirting in oak round the room.
  const o = accent.at + accent.n * (WT / 2 + 0.003)
  if (accent.axis === 'z') h.span(g, accent.mat, accent.from, accent.to, a.fl, a.fl + CEIL.room, Math.min(o, o + accent.n * 0.004), Math.max(o, o + accent.n * 0.004))
  else h.span(g, accent.mat, Math.min(o, o + accent.n * 0.004), Math.max(o, o + accent.n * 0.004), a.fl, a.fl + CEIL.room, accent.from, accent.to)
}

/* ---------- LKG ---------- */

export function buildLKG(a: SA) {
  const { h, g, s } = a
  const R = LKG
  const door = { axis: 'x' as const, at: XB, from: 0.6, to: 1.6, into: -1 as const }
  room(a, R, door, ['G-10', 'LKG'], 'LKG', { axis: 'z', at: 2.5, n: -1, from: R.x0 + 0.1, to: XB - WT / 2, mat: s.paintSand })
  // The teaching wall: a low whiteboard and the interactive panel, the alphabet over them.
  whiteboard(a, 'z', 2.5, -8.9, 1.25, 2.2, 1.0, -1, s.whiteboardABC)
  smartPanel(a, 'z', 2.5, -6.55, -1, s.lessonB, 'lkg')
  onWall(a, s.frieze, 'z', 2.5, -8.0, 2.1, 5.4, 0.25, -1, 0.006)
  // Circle time: a rug before the board.
  h.span(g, s.rugSage, -9.9, -7.0, a.fl, a.fl + 0.01, 0.0, 1.85)
  // Three tables for six.
  for (const [i, x] of [-10.15, -8.0, -5.9].entries()) groupTable(a, x, -1.75, 'z', i * 2)
  // The cubbies along the back wall, the teacher's desk and cupboard, the children's paintings.
  const cb = cubbies(a, 'z', -3.6, -11.35, -6.8, 1)
  card(a, box3(cb.from, a.fl, cb.a0, cb.to, a.fl + 0.95, cb.a1), 'Cubbies', 'LKG (G-10)', 'A pigeon-hole and a tray for every child: water bottles, tiffin boxes, a change of clothes, the day\'s work to take home. Birch ply at 900 mm, so a four-year-old reaches the top row.', ['30 cubbies', 'Birch ply, rounded edges'], 'cubbies')
  desk(a, g, 'lkg_teacher', -10.5, 1.25, PI, 1.2, 0.6, s.oak)
  taskChair(a, g, -10.5, 1.9, PI, s.fabricNavy)
  tallCupboard(a, g, 'lkg_cupboard', XB - WT / 2, -2.85, -PI / 2, 0.9, 2.0, s.laminate, "Teacher's cupboard")
  for (const [i, z] of [-1.8, -0.9, 0.0].entries()) onWall(a, s.art[i + 1], 'x', XB, z, 1.55 + (i % 2) * 0.1, 0.62, 0.46, -1, 0.006)
  onWall(a, s.feltSage, 'x', XB, -0.9, 1.6, 2.4, 0.9, -1, 0.004)
  clock(a, 'x', XB, -1.0, 2.55, -1)
  card(a, box3(-10.6, a.fl, -2.5, -9.6, a.fl + 0.75, -1.0), 'Group Tables', 'LKG (G-10)', 'Tables for six at a pre-primary height, children facing each other to share crayons and blocks; birch tops on beech legs, stackable moulded shell chairs in four soft colours.', ['Table 1.4 × 0.8 m, 530 mm high', 'Seat 350 mm', 'Six to a table'], 'tables')
}

/* ---------- Nursery ---------- */

export function buildNursery(a: SA) {
  const { h, g, s } = a
  const R = NURSERY
  const door = { axis: 'x' as const, at: XB, from: 6.9, to: 7.9, into: -1 as const, hingeAtEnd: true }
  room(a, R, door, ['G-09', 'Nursery'], 'Nursery', { axis: 'z', at: 2.5, n: 1, from: R.x0 + 0.1, to: XB - WT / 2, mat: s.paintSky })
  whiteboard(a, 'z', 2.5, -8.9, 1.2, 2.0, 0.9, 1, s.whiteboardNursery)
  smartPanel(a, 'z', 2.5, -6.6, 1, s.lessonO, 'nursery')
  onWall(a, s.frieze, 'z', 2.5, -8.0, 2.05, 5.4, 0.25, 1, 0.006)
  h.span(g, s.rugSky, -9.9, -7.0, a.fl, a.fl + 0.01, 3.25, 4.9)
  // Round tables for the youngest, four or five to a table.
  const shells = SHELLS(a)
  for (const [i, x] of [-10.0, -7.95, -5.95].entries()) {
    const z = 6.15
    h.cyl(g, 0.55, 0.55, 0.03, s.birch, x, a.fl + 0.5, z, 40)
    for (const t of [0, 1, 2, 3]) {
      const ang = (t / 4) * PI * 2 + PI / 4
      h.cyl(g, 0.022, 0.022, 0.48, s.oak, x + Math.cos(ang) * 0.36, a.fl + 0.24, z + Math.sin(ang) * 0.36, 8)
    }
    const seats = i === 2 ? [0, 1, 2, 4] : [0, 1, 2, 3, 4]
    for (const k of seats) {
      const ang = (k / 5) * PI * 2 + i * 0.3
      const cx = x + Math.cos(ang) * 0.78
      const cz = z + Math.sin(ang) * 0.78
      shellChair(a, g, cx, cz, Math.atan2(x - cx, z - cz), shells[(k + i) % 4], 0.72, s.oak)
    }
  }
  // The role-play corner: a child-size kitchen in birch, against the back wall.
  const pk = a.h.at(-10.3, 8.6 - WT / 2, PI, a.fl)
  h.box(pk, 1.4, 0.55, 0.35, s.birch, 0, 0.275, 0.175)
  h.box(pk, 1.4, 0.02, 0.37, s.laminate, 0, 0.56, 0.175)
  h.cyl(pk, 0.08, 0.08, 0.01, a.x.iron, -0.4, 0.575, 0.18, 18)
  h.cyl(pk, 0.08, 0.08, 0.01, a.x.iron, -0.15, 0.575, 0.18, 18)
  h.box(pk, 0.35, 0.08, 0.25, s.flagWhite, 0.35, 0.6, 0.18)
  h.box(pk, 0.4, 0.3, 0.012, s.laminateSage, -0.3, 0.27, 0.352)
  h.box(pk, 0.4, 0.3, 0.012, s.laminateClay, 0.3, 0.27, 0.352)
  h.box(pk, 1.4, 0.7, 0.02, s.birch, 0, 0.95, 0.01)
  for (let i = 0; i < 4; i++) h.cyl(pk, 0.06, 0.05, 0.08, [s.shellClay, s.shellSky, s.shellSage, s.shellSand][i], -0.45 + i * 0.3, 1.0, 0.08, 14)
  card(a, pk, 'Role-Play Kitchen', 'Nursery (G-09)', 'A child-size kitchen in birch ply for pretend play: a hob, a sink, cupboards and pots, where three-year-olds learn to share, to count and to talk.', ['1.4 m, 560 mm worktop'], 'play_kitchen')
  cubbies(a, 'z', 8.6, -8.9, -5.3, -1)
  readingCorner(a, { x0: -11.35, x1: -9.6, z0: 6.95, z1: 8.4 }, s.rugSand, { axis: 'x', at: R.x0 - WT / 2 + 0.1, from: 4.8, to: 6.6, n: 1 })
  desk(a, g, 'nursery_teacher', -10.5, 3.85, 0, 1.2, 0.6, s.oak)
  taskChair(a, g, -10.5, 3.2, 0, s.fabricNavy)
  onWall(a, s.feltSand, 'x', XB, 4.6, 1.5, 2.6, 0.9, -1, 0.004)
  for (const [i, z] of [3.7, 4.6, 5.5].entries()) onWall(a, s.art[(i + 3) % 6], 'x', XB, z, 1.45 + (i % 2) * 0.1, 0.62, 0.46, -1, 0.006)
  clock(a, 'x', XB, 5.0, 2.55, -1)
}

/* ---------- UKG ---------- */

export function buildUKG(a: SA) {
  const { g, s } = a
  const R = UKG
  const door = { axis: 'x' as const, at: XA, from: -7.4, to: -6.4, into: -1 as const, hingeAtEnd: true }
  room(a, R, door, ['G-11', 'UKG'], 'UKG', { axis: 'z', at: -13.2, n: 1, from: R.x0 + 0.1, to: XA - WT / 2, mat: s.paintSage })
  whiteboard(a, 'z', -13.2, -10.1, 1.25, 2.2, 1.0, 1, s.whiteboardUKG)
  smartPanel(a, 'z', -13.2, -7.85, 1, s.lessonS, 'ukg')
  onWall(a, s.frieze, 'z', -13.2, -9.15, 2.1, 4.5, 0.21, 1, 0.006)
  for (const z of [-10.6, -8.4]) {
    groupTable(a, -10.2, z, 'x', z < -9 ? 0 : 1)
    groupTable(a, -8.05, z, 'x', z < -9 ? 2 : 3)
  }
  desk(a, g, 'ukg_teacher', -7.45, -12.0, 0, 1.2, 0.6, s.oak)
  taskChair(a, g, -7.45, -12.7, 0, s.fabricNavy)
  readingCorner(a, { x0: -11.3, x1: -8.6, z0: -6.9, z1: -4.5 }, s.rugSage, { axis: 'x', at: R.x0 - WT / 2 + 0.1, from: -6.6, to: -4.8, n: 1 })
  cubbies(a, 'z', -3.6, -8.4, -6.85, -1)
  tallCupboard(a, g, 'ukg_cupboard', XA - WT / 2, -5.1, -PI / 2, 0.9, 2.0, s.laminate, "Teacher's cupboard")
  onWall(a, s.feltSand, 'x', XA, -9.7, 1.55, 3.0, 0.9, -1, 0.004)
  for (const [i, z] of [-10.8, -9.7, -8.6].entries()) onWall(a, s.art[i], 'x', XA, z, 1.5 + (i % 2) * 0.1, 0.62, 0.46, -1, 0.006)
  clock(a, 'x', XA, -11.4, 2.55, -1)
}

/* ---------- the pre-primary washrooms ---------- */

/**
 * The children's washrooms: four WC cubicles with low partitions and half-height doors (a teacher
 * sees over them), child-height pans, a long trough basin at 550 mm with sensor taps, mirrors at
 * a child's height, and the teacher's sink. Porcelain tile to 1.5 m, slip-resistant floor.
 */
export function buildJuniorWC(a: SA) {
  const { h, g, s, x } = a
  const R = JUNIOR_WC
  floorOf(a, s.wetFloor, R)
  tileCeiling(a, R, CEIL.wet, 2, 0.08)
  light(a, -9.2, -15.6, 2.6, 3, 6)
  const door = { axis: 'x' as const, at: XA, from: -14.5, to: -13.5, into: -1 as const, hingeAtEnd: true }
  doorway(a, { ...door, name: 'junior_wc', label: 'Pre-Primary Washrooms', glass: 'none', sign: ['G-12', 'Pre-Primary Washrooms'] })
  switchBy(a, door, 'Lights')
  const x0 = R.x0 + WT / 2 + 0.1
  const x1 = R.x1 - WT / 2
  const z0 = R.z0 + WT / 2
  const z1 = R.z1 - WT / 2
  for (const [u0, u1, b0, b1] of [[x0, x1, z0, z0 + 0.01], [x0, x1, z1 - 0.01, z1], [x1 - 0.01, x1, z0, z1]]) h.span(g, s.tileAccent, u0, u1, a.fl, a.fl + 1.5, b0, b1)
  // Four cubicles along the back wall.
  const cw = 0.92
  const depth = 1.25
  for (let i = 0; i < 4; i++) {
    const c0 = x0 + i * cw
    const cx = c0 + cw / 2
    h.span(g, s.laminateSky, c0 + cw - 0.012, c0 + cw + 0.012, a.fl + 0.1, a.fl + 1.2, z0, z0 + depth)
    if (i === 0) h.span(g, s.laminateSky, c0 - 0.012, c0 + 0.012, a.fl + 0.1, a.fl + 1.2, z0, z0 + depth)
    // The front's pilasters and the half-height door.
    h.span(g, s.laminateSky, c0, c0 + 0.12, a.fl + 0.1, a.fl + 1.2, z0 + depth - 0.012, z0 + depth + 0.012)
    const dl = a.h.at(c0 + 0.12, z0 + depth, 0, a.fl + 0.15)
    dl.name = `door_school_junior_cubicle_${i}`
    dl.userData.label = 'Cubicle door'
    dl.userData.openAngle = -1.5
    h.box(dl, cw - 0.14, 0.95, 0.02, s.laminateSky, (cw - 0.14) / 2, 0.475, 0).userData.front = true
    // A compact child-height pan, open seat rim and concealed flush tank.
    h.soft(g, 0.32, 0.24, 0.46, 0.1, x.porcelain, cx, a.fl + 0.12, z0 + 0.32)
    const seat = new Mesh(new RingGeometry(0.1, 0.15, 32), x.porcelain)
    seat.position.set(cx, a.fl + 0.25, z0 + 0.35)
    seat.rotation.x = -PI / 2
    seat.scale.y = 1.16
    seat.castShadow = true
    seat.receiveShadow = true
    g.add(seat)
    h.soft(g, 0.34, 0.36, 0.15, 0.035, x.porcelain, cx, a.fl + 0.47, z0 + 0.08)
    h.soft(g, 0.12, 0.065, 0.012, 0.012, x.chrome, cx, a.fl + 0.55, z0 + 0.16)
    h.cyl(g, 0.025, 0.025, 0.012, x.chrome, cx - 0.025, a.fl + 0.55, z0 + 0.16, 16)
    h.cyl(g, 0.025, 0.025, 0.012, x.chrome, cx + 0.025, a.fl + 0.55, z0 + 0.16, 16)
    h.cyl(g, 0.05, 0.05, 0.1, x.paper, c0 + 0.1, a.fl + 0.45, z0 + 0.5, 14).rotation.z = PI / 2
  }
  // The trough basin along the inner wall, three sensor taps, mirrors over it at a child's height.
  const tz0 = -16.3
  const tz1 = -13.75
  h.span(g, s.solid, x1 - 0.48, x1, a.fl + 0.5, a.fl + 0.56, tz0, tz1)
  h.span(g, s.solid, x1 - 0.48, x1 - 0.46, a.fl + 0.35, a.fl + 0.56, tz0, tz1)
  h.span(g, x.porcelain, x1 - 0.42, x1 - 0.06, a.fl + 0.53, a.fl + 0.561, tz0 + 0.1, tz1 - 0.1)
  const bowl = new LatheGeometry(
    [new Vector2(0, 0.005), new Vector2(0.08, 0.008), new Vector2(0.13, 0.025), new Vector2(0.15, 0.06), new Vector2(0.16, 0.065), new Vector2(0.15, 0.045), new Vector2(0.1, 0.015), new Vector2(0, 0.01)],
    28,
  )
  for (let i = 0; i < 3; i++) {
    const tz = tz0 + 0.45 + i * 0.8
    const sink = new Mesh(bowl, x.porcelain)
    sink.position.set(x1 - 0.24, a.fl + 0.53, tz)
    sink.scale.z = 1.15
    sink.castShadow = true
    sink.receiveShadow = true
    g.add(sink)
    const tap = toggle(g, `junior_tap_${i}`, 'Tap', false, () => {})
    tap.position.set(x1 - 0.05, a.fl + 0.72, tz)
    h.box(tap, 0.14, 0.03, 0.03, x.chrome, -0.07, 0, 0).userData.front = true
    const stream = h.cyl(tap, 0.005, 0.007, 0.15, x.water, -0.13, -0.08, 0, 10)
    stream.visible = false
    tap.userData.toggle = (on: boolean) => (stream.visible = on)
    h.span(g, a.f.mirror, x1 - 0.008, x1, a.fl + 0.8, a.fl + 1.3, tz - 0.3, tz + 0.3)
  }
  card(a, box3(x1 - 0.5, a.fl, tz0, x1, a.fl + 1.3, tz1), 'Trough Basin', 'Pre-Primary Washrooms (G-12)', 'A long solid-surface trough at 550 mm, sensor taps and mirrors at a four-year-old\'s height: hand-washing as a class before lunch.', ['Three sensor taps', 'Rim 560 mm'], 'trough')
  // Paper towels and a bin; a step stool.
  h.box(g, 0.28, 0.36, 0.1, s.white, x1 - 0.05, a.fl + 1.2, -13.55)
  h.cyl(g, 0.15, 0.14, 0.45, x.steel, x1 - 0.25, a.fl + 0.225, -16.65, 20)
}

export { partition }
