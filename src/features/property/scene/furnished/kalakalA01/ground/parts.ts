import { Group, type Material, type Object3D } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { slab } from '../../kalakalMall/solids'
import { PI, onWall, type SA } from '../../kalakalHospital/ground/parts'
import type { A01Finishes } from './finishes'
import { WALLS, WT, TOP, type Op, type R } from './plan'

/*
 * What Terranova Square's ground floor is built from: the school's area (itself the hotel's area
 * builder: true-scale boxes, operable doors, drawers, switches, cards and light circuits) with
 * this building's finishes on it, and the pieces a grade-A office lobby has that a school does
 * not: inner panes on the façade glass, framed canvases, stone-topped tables, lounge chairs on
 * bronze frames, pendants, frameless glass screens.
 *
 * Proportions are the real products': a 420 mm lounge seat, a 740 mm table, 1,080 mm reception
 * counter, 2,250 mm door heads, 1,100 mm lift openings.
 */

export interface GA extends SA {
  p: A01Finishes
}

export { PI }

/** A full-height partition along a plan line, its openings cut (a sill keeps the wall under a hatch). */
export function partition(a: GA, axis: 'x' | 'z', at: number, from: number, to: number, ops: Op[] = [], mat: Material = a.p.paintWarm, t = WT, top = TOP) {
  const piece = (u0: number, u1: number, y0: number, y1: number) => {
    if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return
    if (axis === 'x') a.h.span(a.g, mat, at - t / 2, at + t / 2, a.fl + y0, a.fl + y1, u0, u1)
    else a.h.span(a.g, mat, u0, u1, a.fl + y0, a.fl + y1, at - t / 2, at + t / 2)
  }
  let u = from
  for (const [o0, o1, head, sill] of [...ops].sort((p, q) => p[0] - q[0])) {
    piece(u, o0, -0.06, top)
    piece(o0, o1, head, top)
    if (sill) piece(o0, o1, -0.06, sill)
    u = o1
  }
  piece(u, to, -0.06, top)
}

/** Every partition of the plan, in painted plaster (rooms line their own faces over it). */
export function buildPartitions(a: GA) {
  for (const w of WALLS) partition(a, w.axis, w.at, w.from, w.to, w.ops ?? [], a.p.paintWarm, w.t ?? WT)
}

/** A floor finish over rectangles: 40 mm over the slab, so it reads at the thresholds. */
export function floorOf(a: GA, mat: Material, ...rs: R[]) {
  for (const r of rs) slab(a.g, rectPts(r.x0, r.x1, r.z0, r.z1) as Point2[], a.fl - 0.04, a.fl, [mat, a.p.concrete], [], false)
}

/** A floor finish over a plan polygon. */
export function floorPoly(a: GA, mat: Material, poly: Point2[], holes: Point2[][] = []) {
  slab(a.g, poly, a.fl - 0.04, a.fl, [mat, a.p.concrete], holes, false)
}

/** A flat ceiling over a rectangle, inset from its walls, at `h` over the floor. */
export function ceiling(a: GA, r: R, h: number, mat: Material = a.s.ceilingPlain, inset = WT / 2) {
  a.h.plate(a.g, rectPts(r.x0 + inset, r.x1 - inset, r.z0 + inset, r.z1 - inset), [], a.fl + h, mat)
}

/** A lining on a wall's face: `n` the face's normal into the room, `at` the face itself. */
export function lining(a: GA, mat: Material, axis: 'x' | 'z', at: number, from: number, to: number, y0: number, y1: number, n: 1 | -1, t = 0.012, p: Object3D = a.g) {
  const [o0, o1] = [at, at + n * t].sort((p0, p1) => p0 - p1)
  if (axis === 'x') return a.h.span(p, mat, o0, o1, a.fl + y0, a.fl + y1, from, to)
  return a.h.span(p, mat, from, to, a.fl + y0, a.fl + y1, o0, o1)
}

/** A skirting in a darker finish along a wall's face, `skip` the doorways. */
export function skirt(a: GA, mat: Material, axis: 'x' | 'z', at: number, from: number, to: number, n: 1 | -1, skip: [number, number][] = [], h = 0.08) {
  let u = from
  for (const [s0, s1] of [...skip].sort((p, q) => p[0] - q[0])) {
    if (s0 - u > 0.05) lining(a, mat, axis, at, u, s0, 0, h, n, 0.014)
    u = s1
  }
  if (to - u > 0.05) lining(a, mat, axis, at, u, to, 0, h, n, 0.014)
}

/**
 * The façade glazing seen from inside: the outer glass is one-sided, so an inner pane on the
 * line of the glass, the street faintly behind it.
 */
export function facadePane(a: GA, x0: number, x1: number, z: number, y0: number, y1: number) {
  a.h.span(a.g, a.p.facadeGlass, x0, x1, a.fl + y0, a.fl + y1, z - 0.004, z + 0.004)
}

/** A framed canvas on a wall: a bronze shadow-gap frame, the painting proud of it. */
export function artwork(a: GA, mat: Material, axis: 'x' | 'z', at: number, u: number, y: number, w: number, h: number, n: 1 | -1) {
  onWall(a, a.f.bronze, axis, at, u, y, w + 0.06, h + 0.06, n, 0.02)
  onWall(a, a.p.blackSteel, axis, at, u, y, w + 0.01, h + 0.01, n, 0.03)
  onWall(a, mat, axis, at, u, y, w, h, n, 0.045)
}

/** A wayfinding plate beside a door, at 1.5 m. */
export function plateOn(a: GA, num: string, name: string, axis: 'x' | 'z', at: number, u: number, n: 1 | -1) {
  onWall(a, a.p.sign(num, name), axis, at, u, 1.5, 0.32, 0.12, n, 0.008)
}

/** A potted tree standing on the floor (the hotel lobby's ficus in a bronze planter). */
export function tree(a: GA, x: number, z: number, height: number, seed = 0) {
  const g = new Group()
  g.position.y = a.fl
  a.g.add(g)
  a.h.tree(g, x, z, height, seed)
}

/** A round table: stone top, bronze column on a disc foot. */
export function stoneTable(a: GA, p: Object3D, x: number, z: number, r: number, ht: number, top: Material = a.f.stoneTop) {
  const { h, f } = a
  h.cyl(p, r, r, 0.03, top, x, a.fl + ht - 0.015, z, 40)
  h.cyl(p, r - 0.01, r - 0.01, 0.01, f.bronze, x, a.fl + ht - 0.035, z, 40)
  h.cyl(p, 0.03, 0.03, ht - 0.05, f.bronze, x, a.fl + (ht - 0.05) / 2, z, 12)
  h.cyl(p, Math.min(0.26, r * 0.7), Math.min(0.28, r * 0.75), 0.018, f.bronze, x, a.fl + 0.009, z, 32)
}

/** A low coffee table: a thick stone top with an eased edge on a recessed bronze plinth. */
export function coffeeTable(a: GA, p: Object3D, x: number, z: number, w: number, d: number, ry = 0) {
  const { h, f } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  h.soft(g, w, 0.05, d, 0.012, f.stoneTop, 0, 0.385, 0)
  h.box(g, w - 0.3, 0.36, d - 0.25, f.bronze, 0, 0.18, 0)
  return g
}

/**
 * A lounge chair: an upholstered shell and loose seat cushion on a slim bronze sled frame.
 * Faces local +z.
 */
export function loungeChair(a: GA, p: Object3D, x: number, z: number, ry: number, fabric: Material) {
  const { h, f } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  for (const s of [-1, 1]) {
    h.box(g, 0.02, 0.02, 0.7, f.bronze, s * 0.33, 0.01, 0)
    h.box(g, 0.02, 0.2, 0.02, f.bronze, s * 0.33, 0.11, 0.3)
    h.box(g, 0.02, 0.2, 0.02, f.bronze, s * 0.33, 0.11, -0.3)
  }
  h.soft(g, 0.76, 0.14, 0.74, 0.04, fabric, 0, 0.27, 0)
  h.soft(g, 0.6, 0.12, 0.58, 0.05, fabric, 0, 0.39, 0.06)
  const back = h.soft(g, 0.76, 0.5, 0.15, 0.06, fabric, 0, 0.6, -0.3)
  back.rotation.x = -0.14
  for (const s of [-1, 1]) h.soft(g, 0.12, 0.22, 0.66, 0.05, fabric, s * 0.32, 0.47, 0.02)
  return g
}

/**
 * A deep sofa: a walnut plinth, the base, loose seat and back cushions, rolled arms; `cush` adds
 * scatter cushions in a contrast. Faces local +z.
 */
export function sofa(a: GA, p: Object3D, x: number, z: number, ry: number, w: number, fabric: Material, cush?: Material) {
  const { h, f } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  const d = 0.95
  h.box(g, w - 0.06, 0.08, d - 0.08, f.bronze, 0, 0.04, 0)
  h.soft(g, w, 0.22, d, 0.04, fabric, 0, 0.19, 0)
  const seats = w > 2.0 ? 3 : 2
  const arm = 0.18
  const sw = (w - 2 * arm) / seats
  for (let i = 0; i < seats; i++) {
    const sx = -w / 2 + arm + sw * (i + 0.5)
    h.soft(g, sw - 0.012, 0.16, d - 0.28, 0.06, fabric, sx, 0.38, 0.06)
    const b = h.soft(g, sw - 0.02, 0.44, 0.2, 0.08, fabric, sx, 0.6, -d / 2 + 0.2)
    b.rotation.x = -0.12
  }
  h.soft(g, w, 0.5, 0.16, 0.05, fabric, 0, 0.53, -d / 2 + 0.08)
  for (const s of [-1, 1]) h.soft(g, arm, 0.36, d, 0.07, fabric, s * (w / 2 - arm / 2), 0.44, 0)
  if (cush)
    for (const s of [-1, 1]) {
      const c = h.soft(g, 0.44, 0.4, 0.13, 0.06, cush, s * (w / 2 - arm - 0.28), 0.65, -d / 2 + 0.36)
      c.rotation.set(-0.2, s * 0.25, s * 0.06)
    }
  return g
}

/** A side table: a small bronze drum with a stone top. */
export function sideTable(a: GA, p: Object3D, x: number, z: number) {
  const { h, f } = a
  h.cyl(p, 0.22, 0.22, 0.025, f.stoneTop, x, a.fl + 0.535, z, 32)
  h.cyl(p, 0.2, 0.2, 0.51, f.bronze, x, a.fl + 0.265, z, 32)
}

/** A floor lamp: a bronze stem on a stone disc, a linen drum shade lit within. */
export function floorLamp(a: GA, p: Object3D, x: number, z: number, ht = 1.6) {
  const { h, f } = a
  h.cyl(p, 0.16, 0.17, 0.03, f.stoneDark, x, a.fl + 0.015, z, 28)
  h.cyl(p, 0.012, 0.012, ht - 0.3, f.bronze, x, a.fl + (ht - 0.3) / 2, z, 8)
  h.cyl(p, 0.2, 0.22, 0.3, f.linen, x, a.fl + ht - 0.12, z, 28)
  h.cyl(p, 0.18, 0.2, 0.02, a.lit.lamp, x, a.fl + ht - 0.26, z, 24)
}

/** A pendant: a brass rod from the ceiling and a smoked-glass dome lit beneath. */
export function pendant(a: GA, x: number, z: number, ceil: number, drop: number, r = 0.18) {
  const { h, f } = a
  const y = a.fl + ceil - drop
  h.cyl(a.g, 0.006, 0.006, drop, f.brass, x, y + drop / 2, z, 6)
  h.cyl(a.g, 0.05, 0.05, 0.015, f.brass, x, a.fl + ceil - 0.008, z, 16)
  h.cyl(a.g, r * 0.25, r, r * 0.7, f.bronze, x, y - r * 0.35, z, 24)
  h.cyl(a.g, r * 0.92, r * 0.92, 0.01, a.lit.lamp, x, y - r * 0.7, z, 24)
}

/** A downlight trim flush in a ceiling at `y` (world). */
export function downlight(a: GA, x: number, z: number, y: number, r = 0.045) {
  a.h.cyl(a.g, r, r, 0.01, a.lit.downlight, x, y - 0.006, z, 14)
  a.h.cyl(a.g, r + 0.012, r + 0.012, 0.006, a.f.bronze, x, y - 0.003, z, 14)
}

/** A rug laid on the floor. */
export function rug(a: GA, mat: Material, x0: number, x1: number, z0: number, z1: number) {
  a.h.span(a.g, mat, x0, x1, a.fl, a.fl + 0.008, z0, z1)
}

/**
 * A frameless glass screen along a plan line to `h`, in bronze channels top and bottom, a
 * frosted band at eye level; `skip` leaves a doorway.
 */
export function glassScreen(a: GA, axis: 'x' | 'z', at: number, from: number, to: number, h: number, skip?: [number, number], band = true) {
  const { h: k, g, p, f } = a
  const seg = (u0: number, u1: number) => {
    if (u1 - u0 < 0.02) return
    if (axis === 'x') {
      k.span(g, f.clearGlass, at - 0.006, at + 0.006, a.fl + 0.05, a.fl + h - 0.05, u0, u1)
      k.span(g, f.bronze, at - 0.03, at + 0.03, a.fl, a.fl + 0.05, u0, u1)
      if (band) k.span(g, p.frostBand, at - 0.008, at + 0.008, a.fl + 1.3, a.fl + 1.42, u0 + 0.05, u1 - 0.05)
    } else {
      k.span(g, f.clearGlass, u0, u1, a.fl + 0.05, a.fl + h - 0.05, at - 0.006, at + 0.006)
      k.span(g, f.bronze, u0, u1, a.fl, a.fl + 0.05, at - 0.03, at + 0.03)
      if (band) k.span(g, p.frostBand, u0 + 0.05, u1 - 0.05, a.fl + 1.3, a.fl + 1.42, at - 0.008, at + 0.008)
    }
  }
  if (skip) {
    seg(from, skip[0])
    seg(skip[1], to)
    if (axis === 'x') k.span(g, f.clearGlass, at - 0.006, at + 0.006, a.fl + 2.3, a.fl + h - 0.05, skip[0], skip[1])
    else k.span(g, f.clearGlass, skip[0], skip[1], a.fl + 2.3, a.fl + h - 0.05, at - 0.006, at + 0.006)
  } else seg(from, to)
  if (axis === 'x') k.span(g, f.bronze, at - 0.03, at + 0.03, a.fl + h - 0.05, a.fl + h, from, to)
  else k.span(g, f.bronze, from, to, a.fl + h - 0.05, a.fl + h, at - 0.03, at + 0.03)
}

/** A stadium (a rectangle with round ends) round (cx, cz), `w` long along x and `d` deep. */
export function stadium(cx: number, cz: number, w: number, d: number, n = 12): Point2[] {
  const r = d / 2
  const out: Point2[] = []
  for (let i = 0; i <= n; i++) {
    const t = -PI / 2 + (i / n) * PI
    out.push([cx + w / 2 - r + r * Math.cos(t), cz + r * Math.sin(t)])
  }
  for (let i = 0; i <= n; i++) {
    const t = PI / 2 + (i / n) * PI
    out.push([cx - w / 2 + r + r * Math.cos(t), cz + r * Math.sin(t)])
  }
  return out
}

/** A ring band round (cx, cz) between radii r0 and r1, from angle a0 to a1 (radians, x = cx + r·sin a, z = cz + r·cos a). */
export function band(cx: number, cz: number, r0: number, r1: number, a0: number, a1: number, n = 24): Point2[] {
  const out: Point2[] = []
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n
    out.push([cx + r1 * Math.sin(t), cz + r1 * Math.cos(t)])
  }
  for (let i = n; i >= 0; i--) {
    const t = a0 + ((a1 - a0) * i) / n
    out.push([cx + r0 * Math.sin(t), cz + r0 * Math.cos(t)])
  }
  return out
}

/** A circle as a plan polygon. */
export function disc(cx: number, cz: number, r: number, n = 48): Point2[] {
  return Array.from({ length: n }, (_, i) => [cx + r * Math.sin((i / n) * PI * 2), cz + r * Math.cos((i / n) * PI * 2)] as Point2)
}
