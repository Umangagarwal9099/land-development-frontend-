import type { Group, Object3D } from 'three'
import { BAR, ENTRY, FL, GROUP, LOUNGE, RECEPTION, RINGS, TREES } from './plan'
import { arcRing, type Hall } from './parts'

/*
 * What stands on the Grand Lobby's floor: the reception desk before the feature wall, the two
 * matched seating groups the reference arranges either side of its axis, the cascade of lit rings
 * over the first of them, the bar along the lounge's back wall, and the trees in dark planters
 * that stand against every pier.
 *
 * Each piece is built from the reference photograph rather than from a catalogue: a long low
 * cream sofa with loose cushions and slim arms, tub chairs upholstered in the same bouclé on
 * bronze swivels, dark marble drums at three heights, bronze trays, bowls and books on them, and
 * an orchid wherever the photograph puts one.
 */

const PI = Math.PI

/* ---------- seating ---------- */

/**
 * A long low sofa: a recessed plinth on a bronze rail, a deep seat under loose cushions, a
 * rolled back and slim arms. Built facing +z and turned to `ry`.
 */
function sofa(h: Hall, x: number, z: number, ry: number, len: number) {
  const { f } = h
  const g = h.at(x, z, ry)
  const D = 0.94
  const half = len / 2
  // The plinth, set in from the upholstery, on a slim bronze rail.
  h.span(g, f.bronze, -half + 0.03, half - 0.03, FL, FL + 0.055, -D / 2 + 0.07, D / 2 - 0.07)
  h.span(g, f.walnut, -half + 0.06, half - 0.06, FL + 0.055, FL + 0.2, -D / 2 + 0.1, D / 2 - 0.1)
  // The body: seat deck, back and arms.
  h.soft(g, len, 0.2, D, 0.03, f.boucleDeep, 0, FL + 0.3, 0)
  h.soft(g, len, 0.4, 0.22, 0.07, f.boucle, 0, FL + 0.58, -D / 2 + 0.11)
  // The rolled top of the back, and of each arm: a padded bolster laid along the piece.
  h.cyl(g, 0.075, 0.075, len, f.boucle, 0, FL + 0.765, -D / 2 + 0.11, 10).rotation.z = PI / 2
  for (const s of [-1, 1]) {
    h.soft(g, 0.17, 0.33, D - 0.08, 0.06, f.boucle, s * (half - 0.085), FL + 0.44, 0.02)
    h.cyl(g, 0.075, 0.075, D - 0.08, f.boucle, s * (half - 0.085), FL + 0.6, 0.02, 10).rotation.x = PI / 2
  }
  // Loose seat and back cushions, and the two accent cushions on them.
  const n = Math.max(2, Math.round(len / 0.88))
  const w = (len - 0.3) / n
  for (let i = 0; i < n; i++) {
    const cx = -half + 0.15 + w * (i + 0.5)
    h.soft(g, w - 0.025, 0.15, D - 0.33, 0.045, f.boucle, cx, FL + 0.47, 0.05)
    h.soft(g, w - 0.06, 0.42, 0.17, 0.06, f.boucleDeep, cx, FL + 0.6, -D / 2 + 0.3).rotation.x = 0.14
  }
  h.soft(g, 0.38, 0.38, 0.14, 0.05, f.silkBronze, -half + 0.42, FL + 0.6, -D / 2 + 0.42).rotation.set(0.2, 0.1, 0.1)
  h.soft(g, 0.34, 0.34, 0.13, 0.05, f.linen, half - 0.42, FL + 0.58, -D / 2 + 0.42).rotation.set(0.2, -0.1, -0.1)
  return g
}

/** A tub chair: an upholstered barrel on a bronze swivel, as the reference's pairs are. */
function tub(h: Hall, x: number, z: number, ry: number) {
  const { f } = h
  const g = h.at(x, z, ry - PI / 2)
  const wrap = 2.05
  h.cyl(g, 0.27, 0.3, 0.03, f.bronze, 0, FL + 0.015, 0, 36)
  h.cyl(g, 0.055, 0.07, 0.13, f.bronze, 0, FL + 0.095, 0, 18)
  h.cyl(g, 0.38, 0.39, 0.26, f.boucle, 0, FL + 0.29, 0, 44)
  h.roll(g, 0, 0, FL + 0.16, 0.38, 0.014, -PI, PI, f.bronze, 44)
  h.solid(g, arcRing(0, 0, 0.32, 0.43, -wrap, wrap, 26), FL + 0.16, FL + 0.7, f.boucle, 0.045)
  h.roll(g, 0, 0, FL + 0.68, 0.375, 0.058, -wrap, wrap, f.boucle, 26)
  for (const s of [-1, 1]) h.sphere(g, 0.058, f.boucle, -0.375 * Math.cos(s * wrap), FL + 0.68, 0.375 * Math.sin(s * wrap))
  // The loose seat cushion and the small bolster against the back.
  h.cyl(g, 0.32, 0.32, 0.12, f.boucleDeep, 0.02, FL + 0.48, 0, 40)
  h.roll(g, 0.02, 0, FL + 0.48, 0.31, 0.032, -PI, PI, f.boucleDeep, 40)
  h.soft(g, 0.18, 0.3, 0.4, 0.08, f.linen, -0.21, FL + 0.7, 0).rotation.z = 0.2
  return g
}

/** A drum table in dark marble with a brass rim: the reference's low tables, at three heights. */
function drum(h: Hall, g: Object3D, x: number, z: number, r: number, height: number) {
  const { f } = h
  h.cyl(g, r * 0.66, r * 0.72, 0.022, f.bronze, x, FL + 0.011, z, 32)
  h.cyl(g, r * 0.78, r * 0.82, height - 0.09, f.stoneDark, x, FL + (height - 0.09) / 2 + 0.02, z, 44)
  h.cyl(g, r, r - 0.012, 0.055, f.stoneTop, x, FL + height - 0.028, z, 56)
  h.roll(g, x, z, FL + height - 0.055, r - 0.004, 0.006, -PI, PI, f.brass, 56)
}

/** A slim pedestal side table with an alabaster lamp on it. */
function sideLamp(h: Hall, g: Object3D, x: number, z: number) {
  const { f } = h
  h.cyl(g, 0.19, 0.21, 0.025, f.bronze, x, FL + 0.013, z, 28)
  h.cyl(g, 0.045, 0.045, 0.52, f.bronze, x, FL + 0.28, z, 12)
  h.cyl(g, 0.27, 0.26, 0.04, f.stoneTop, x, FL + 0.56, z, 40)
  h.cyl(g, 0.035, 0.035, 0.3, f.brass, x, FL + 0.73, z, 10)
  h.cyl(g, 0.16, 0.2, 0.26, f.lamp, x, FL + 1.0, z, 28)
  h.ring(g, x, z, FL + 1.13, 0.16, 0.006, f.brass, 28)
}

/* ---------- the reception ---------- */

/**
 * The reception desk before the feature wall: a 4.7 m block of dark veined marble on a lit
 * recessed plinth, the working counter behind it and the credenza against the wall, with the
 * screens, the orchids and the tray the reference sets on top.
 */
export function buildReception(h: Hall, g: Object3D) {
  const { f } = h
  const d = RECEPTION.desk
  const zc = (d.z0 + d.z1) / 2
  // The lit plinth, the body, and the mitred stone top that laps over it.
  h.span(g, f.bronze, d.x0 + 0.07, d.x1, FL, FL + d.plinth, d.z0 + 0.07, d.z1 - 0.07)
  h.span(g, f.led, d.x0 + 0.06, d.x0 + 0.075, FL + d.plinth - 0.022, FL + d.plinth - 0.01, d.z0 + 0.05, d.z1 - 0.05)
  h.spill(g, d.x0 + 0.07, (d.z0 + d.z1) / 2, d.z1 - d.z0 - 0.1, 0.5, FL + 0.003, -1, 0)
  h.span(g, f.stoneDark, d.x0, d.x1, FL + d.plinth, d.top - 0.055, d.z0, d.z1)
  h.span(g, f.stoneTop, d.x0 - 0.045, d.x1, d.top - 0.055, d.top, d.z0 - 0.045, d.z1 + 0.045)
  // A bronze reveal across the front, where the two blocks of stone meet.
  h.span(g, f.bronze, d.x0 - 0.004, d.x0, FL + 0.62, FL + 0.655, d.z0, d.z1)
  // The working counter behind it, and the credenza against the wall under a lit shadow gap.
  const c = RECEPTION.counter
  h.span(g, f.walnut, c.x0, c.x1, FL + 0.06, c.top, d.z0 + 0.2, d.z1 - 0.2)
  h.span(g, f.bronze, c.x0, c.x1, FL, FL + 0.06, d.z0 + 0.26, d.z1 - 0.26)
  const cr = RECEPTION.credenza
  h.span(g, f.walnut, cr.x0, cr.x1, FL + 0.11, cr.top - 0.04, cr.z0, cr.z1)
  h.span(g, f.stoneTop, cr.x0 - 0.02, cr.x1, cr.top - 0.04, cr.top, cr.z0 - 0.02, cr.z1 + 0.02)
  h.span(g, f.led, cr.x0 + 0.02, cr.x1, FL + 0.08, FL + 0.11, cr.z0 + 0.05, cr.z1 - 0.05)
  for (const z of [cr.z0 + 1.0, cr.z1 - 1.0]) h.span(g, f.brass, cr.x0 - 0.012, cr.x0, FL + 0.5, FL + 0.53, z - 0.09, z + 0.09)

  // On the desk: two screens on bronze stands, an orchid at each end, a tray and a bell.
  for (const z of [zc - 1.15, zc + 1.15]) {
    h.span(g, f.bronze, d.x0 + 0.3, d.x0 + 0.42, d.top, d.top + 0.03, z - 0.14, z + 0.14)
    const s = h.panel(g, f.screen, d.x0 + 0.33, d.x0 + 0.345, d.top + 0.03, d.top + 0.29, z - 0.2, z + 0.2)
    s.rotation.z = -0.12
  }
  h.orchid(g, d.x0 + 0.36, d.z0 + 0.42, d.top, 1.15)
  h.orchid(g, d.x0 + 0.36, d.z1 - 0.42, d.top, 1.0)
  h.tray(g, d.x1 - 0.3, zc, d.top, 0.3, 0.22)
  h.cyl(g, 0.045, 0.05, 0.035, f.brass, d.x1 - 0.3, d.top + 0.05, zc + 0.01, 18)
  h.sphere(g, 0.045, f.brass, d.x1 - 0.3, d.top + 0.075, zc + 0.01)
  // And on the credenza behind: a bowl, a stack of books, a turned object.
  h.bowl(g, cr.x0 + 0.2, cr.z0 + 0.5, cr.top, 0.17)
  h.books(g, cr.x0 + 0.2, cr.z1 - 0.6, cr.top, 3)
  h.object(g, cr.x0 + 0.2, (cr.z0 + cr.z1) / 2, cr.top, 0.24, true)
}

/* ---------- the hall's seating group and its rings ---------- */

/** The group on the entrance axis: the long sofa, the pair of tub chairs, the tables between. */
export function buildHallGroup(h: Hall, g: Object3D) {
  const { f } = h
  const r = GROUP.rug
  h.span(g, f.rugHall, r.x0, r.x1, FL - 0.002, FL + 0.014, r.z0, r.z1)
  sofa(h, GROUP.sofa.x, GROUP.sofa.z, PI / 2, GROUP.sofa.len)
  for (const c of GROUP.chairs) tub(h, c.x, c.z, -PI / 2)
  const t = GROUP.table
  drum(h, g, t.x, t.z, t.r, t.h)
  h.tray(g, t.x - 0.08, t.z + 0.05, FL + t.h, 0.34, 0.24)
  h.bowl(g, t.x - 0.08, t.z + 0.05, FL + t.h + 0.03, 0.15)
  h.books(g, t.x + 0.24, t.z - 0.16, FL + t.h, 2)
  // The two smaller drums the reference sets beside the big one, at other heights.
  drum(h, g, t.x + 0.38, t.z + 0.72, 0.26, 0.47)
  h.object(g, t.x + 0.38, t.z + 0.72, FL + 0.47, 0.17, false)
  drum(h, g, t.x - 0.5, t.z - 0.74, 0.21, 0.3)
  for (const s of GROUP.side) sideLamp(h, g, s.x, s.z)
}

/**
 * The cascade of lit rings over the group: five hoops of polished brass, each glowing along its
 * underside, hung one inside the next on hair-thin cables — the reference's chandelier.
 */
export function buildRings(h: Hall, g: Object3D) {
  const { f } = h
  const { at, top, rings } = RINGS
  // The ceiling rose and the four cables the top hoop hangs on.
  h.cyl(g, 0.17, 0.17, 0.03, f.bronze, at.x, top - 0.015, at.z, 28)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2 + PI / 4
    const r = rings[0].r * 0.92
    const x = at.x + Math.cos(a) * r
    const z = at.z + Math.sin(a) * r
    const drop = top - rings[0].y
    h.cyl(g, 0.004, 0.004, drop, f.brass, (at.x + x) / 2, rings[0].y + drop / 2, (at.z + z) / 2, 4)
  }
  rings.forEach((ring, i) => {
    const o = h.at(at.x, at.z, 0, ring.y)
    o.rotation.z = ring.tilt
    h.ring(o, 0, 0, 0, ring.r, 0.042, f.brass, 72)
    h.ring(o, 0, 0, -0.028, ring.r, 0.03, f.lamp, 72)
    // Each hoop is hung from the one above it by three fine rods.
    if (i === 0) return
    const above = rings[i - 1]
    const drop = above.y - ring.y
    for (let q = 0; q < 3; q++) {
      const a = (q / 3) * PI * 2 + 0.5
      h.cyl(g, 0.0035, 0.0035, drop, f.brass, at.x + Math.cos(a) * ring.r, ring.y + drop / 2, at.z + Math.sin(a) * ring.r, 4)
    }
  })
}

/* ---------- the bar ---------- */

/**
 * The bar along the lounge's back wall: a back fitting of walnut and back-lit onyx with brass
 * shelves of bottles and glasses, a stone counter on a lit plinth with a brass foot rail, and
 * five stools at it.
 */
export function buildBar(h: Hall, g: Object3D) {
  const { f } = h
  const b = BAR
  const back = b.back
  // The back fitting: a walnut carcass, a lit onyx field, and three brass shelves on it.
  h.span(g, f.walnut, b.x0, b.x1, FL, back.top, back.z0, back.z1)
  h.span(g, f.onyx, b.x0 + 0.12, b.x1 - 0.12, FL + 0.95, back.top - 0.22, back.z1, back.z1 + 0.022)
  h.span(g, f.bronze, b.x0, b.x0 + 0.12, FL, back.top, back.z0, back.z1 + 0.03)
  h.span(g, f.bronze, b.x1 - 0.12, b.x1, FL, back.top, back.z0, back.z1 + 0.03)
  h.span(g, f.bronze, b.x0, b.x1, back.top - 0.22, back.top, back.z0, back.z1 + 0.03)
  h.span(g, f.walnut, b.x0 + 0.12, b.x1 - 0.12, FL, FL + 0.95, back.z0, back.z1 + 0.04)
  h.span(g, f.stoneTop, b.x0 + 0.1, b.x1 - 0.1, FL + 0.95, FL + 1.0, back.z0, back.z1 + 0.1)
  for (let s = 0; s < 3; s++) {
    const y = FL + 1.28 + s * 0.4
    h.span(g, f.brass, b.x0 + 0.2, b.x1 - 0.2, y, y + 0.022, back.z1, back.z1 + 0.2)
    // Bottles and glasses along it, in a loose rhythm.
    for (let i = 0; i < 13; i++) {
      const x = b.x0 + 0.34 + i * ((b.x1 - b.x0 - 0.68) / 12)
      const tall = 0.22 + ((i * 7 + s * 3) % 5) * 0.03
      h.cyl(g, 0.034, 0.038, tall, f.bottle, x, y + 0.022 + tall / 2, back.z1 + 0.1, 10)
      h.cyl(g, 0.012, 0.014, 0.07, f.bottle, x, y + 0.022 + tall + 0.035, back.z1 + 0.1, 8)
    }
  }
  // The counter: a stone block on a recessed lit plinth, its top lapping over on the guest side.
  const c = b.counter
  h.span(g, f.bronze, b.x0, b.x1, FL, FL + 0.14, c.z0, c.z1 - 0.07)
  h.span(g, f.led, b.x0 + 0.04, b.x1 - 0.04, FL + 0.118, FL + 0.13, c.z1 - 0.075, c.z1 - 0.06)
  h.spill(g, (b.x0 + b.x1) / 2, c.z1 - 0.06, b.x1 - b.x0 - 0.1, 0.45, FL + 0.003, 0, 1)
  h.span(g, f.stoneDark, b.x0, b.x1, FL + 0.14, c.top - 0.06, c.z0, c.z1)
  h.span(g, f.stoneTop, b.x0 - 0.04, b.x1 + 0.04, c.top - 0.06, c.top, c.z0 - 0.04, c.z1 + c.nose)
  h.span(g, f.walnut, b.x0 + 0.02, b.x1 - 0.02, FL + 0.5, c.top - 0.08, c.z1, c.z1 + 0.03)
  // The brass foot rail on the guest side.
  for (const x of [b.x0 + 0.1, b.x1 - 0.1]) h.cyl(g, 0.02, 0.02, 0.22, f.brass, x, FL + 0.11, c.z1 + 0.16, 10)
  h.cyl(g, 0.022, 0.022, b.x1 - b.x0 - 0.12, f.brass, (b.x0 + b.x1) / 2, FL + 0.22, c.z1 + 0.16, 10).rotation.z = PI / 2
  // The stools: a leather seat on a turned bronze base.
  for (const x of b.stools) {
    h.cyl(g, 0.21, 0.23, 0.025, f.bronze, x, FL + 0.013, b.stoolZ, 28)
    h.cyl(g, 0.05, 0.055, 0.6, f.bronze, x, FL + 0.32, b.stoolZ, 14)
    h.cyl(g, 0.2, 0.2, 0.09, f.leather, x, FL + 0.69, b.stoolZ, 32)
    h.roll(g, x, b.stoolZ, FL + 0.69, 0.2, 0.045, -PI, PI, f.leather, 32)
    // A low curved back, as the reference's bar stools have.
    h.solid(g, arcRing(x, b.stoolZ, 0.17, 0.21, -1.5, 1.5, 12), FL + 0.74, FL + 1.02, f.leather, 0.03)
  }
  // Two glasses and a tray left standing on the counter.
  h.tray(g, (b.x0 + b.x1) / 2 + 0.9, c.z0 + 0.3, c.top, 0.26, 0.2)
  for (const x of [(b.x0 + b.x1) / 2 - 1.1, (b.x0 + b.x1) / 2 - 0.95]) h.cyl(g, 0.035, 0.028, 0.12, f.bottle, x, c.top + 0.06, c.z0 + 0.3, 12)
}

/* ---------- the lounge ---------- */

/** The lounge in the bay: the second seating group, the pair in the turned corner, the console. */
export function buildLoungeBay(h: Hall, g: Object3D) {
  const { f } = h
  const r = LOUNGE.rug
  h.span(g, f.rugLounge, r.x0, r.x1, FL - 0.002, FL + 0.014, r.z0, r.z1)
  sofa(h, LOUNGE.sofa.x, LOUNGE.sofa.z, PI / 2, LOUNGE.sofa.len)
  for (const c of LOUNGE.chairs) tub(h, c.x, c.z, -PI / 2)
  const t = LOUNGE.table
  drum(h, g, t.x, t.z, t.r, t.h)
  h.tray(g, t.x, t.z, FL + t.h, 0.3, 0.22)
  h.foliage(g, t.x, t.z, FL + t.h + 0.03, 0.8)
  sideLamp(h, g, LOUNGE.side.x, LOUNGE.side.z)
  // The pair of chairs in the rounded corner, round their own drum.
  const cn = LOUNGE.corner
  for (const c of cn.chairs) tub(h, c.x, c.z, c.ry)
  drum(h, g, cn.table.x, cn.table.z, cn.table.r, cn.table.h)
  h.object(g, cn.table.x, cn.table.z, FL + cn.table.h, 0.2, true)
  // The console against the south glass, with a lamp at each end.
  const c = LOUNGE.console
  h.span(g, f.walnut, c.x, c.x + c.depth, FL + 0.16, c.top - 0.035, c.z0, c.z1)
  h.span(g, f.stoneTop, c.x, c.x + c.depth + 0.02, c.top - 0.035, c.top, c.z0 - 0.02, c.z1 + 0.02)
  for (const z of [c.z0 + 0.1, c.z1 - 0.1]) h.span(g, f.bronze, c.x + 0.04, c.x + c.depth - 0.04, FL, FL + 0.16, z, z + 0.05)
  for (const z of [c.z0 + 0.55, c.z1 - 0.55]) {
    h.cyl(g, 0.1, 0.11, 0.05, f.bronze, c.x + c.depth / 2, c.top + 0.025, z, 24)
    h.cyl(g, 0.026, 0.026, 0.42, f.brass, c.x + c.depth / 2, c.top + 0.26, z, 10)
    h.cyl(g, 0.15, 0.19, 0.24, f.lamp, c.x + c.depth / 2, c.top + 0.58, z, 26)
  }
  h.books(g, c.x + c.depth / 2, (c.z0 + c.z1) / 2, c.top, 3)
}

/* ---------- planting ---------- */

/** The trees in their dark planters, and the clipped box in the troughs beside the doors. */
export function buildPlanting(h: Hall, g: Object3D, shade: (x: number, z: number, r: number, a: number) => void) {
  const { f } = h
  TREES.forEach((t, i) => {
    const o = h.at(t.x, t.z, 0, FL)
    h.tree(o, 0, 0, t.h, i * 1.7)
    shade(t.x, t.z, 0.42 + t.h * 0.05, 0.4)
  })
  // The troughs either side of the sliding doors: dark bronze, planted close with box.
  for (const p of ENTRY.planters) {
    h.span(g, f.planter, p.x - 0.42, p.x + 0.42, FL, FL + 0.56, p.z - 0.26, p.z + 0.26)
    h.span(g, f.bronze, p.x - 0.44, p.x + 0.44, FL + 0.52, FL + 0.58, p.z - 0.28, p.z + 0.28)
    h.span(g, f.soil, p.x - 0.4, p.x + 0.4, FL + 0.5, FL + 0.54, p.z - 0.24, p.z + 0.24)
    h.mound(g, p.x, p.z, FL + 0.54, 0.34, 0.2, 0.3)
    shade(p.x, p.z, 0.5, 0.3)
  }
}

/* ---------- it all ---------- */

export function buildFurniture(h: Hall, g: Group, shade: (x: number, z: number, r: number, a: number) => void) {
  buildReception(h, g)
  buildHallGroup(h, g)
  buildRings(h, g)
  buildBar(h, g)
  buildLoungeBay(h, g)
  buildPlanting(h, g, shade)
  // A pool of shade under each piece that stands on the floor, so nothing floats on the marble.
  shade(GROUP.sofa.x, GROUP.sofa.z, 1.2, 0.3)
  shade(LOUNGE.sofa.x, LOUNGE.sofa.z, 1.15, 0.3)
  for (const c of [...GROUP.chairs, ...LOUNGE.chairs, ...LOUNGE.corner.chairs]) shade(c.x, c.z, 0.45, 0.3)
  shade(GROUP.table.x, GROUP.table.z, GROUP.table.r, 0.34)
  shade(LOUNGE.table.x, LOUNGE.table.z, LOUNGE.table.r, 0.34)
}
