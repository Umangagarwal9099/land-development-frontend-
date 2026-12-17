import { CatmullRomCurve3, DoubleSide, Mesh, MeshPhysicalMaterial, TubeGeometry, Vector3, type Material, type Object3D } from 'three'
import { info, type Area } from '../ground/interact'
import type { CupFinishes } from './finishes'
import { radialFin, sweep } from './shell'
import { CX, CZ, FL, FL1, P, R1, railAt, sector, soffitAt, STAIR, stairA, STEPS, VOID } from './plan'

/*
 * The stair between the café's two floors, rising round the south glass from the hand-off's end
 * to the front, where it lands on the upper floor beside the doors below. 27 risers of 180 mm,
 * goings of 285 mm on the walk line, 1.2 m wide, a half-landing after the fourteenth riser —
 * comfortable for a cup in each hand, and no flight longer than fourteen.
 *
 * Built as a stair like this is: a steel helicoid (plastered beneath, so from the café below it
 * reads as one smooth curve), each step clad in solid walnut with a brass nosing, bronze-clad
 * stringers either side carrying frameless glass, walnut handrails on bronze glass clamps with a
 * line of warm light beneath the inner one, and a small light in the outer stringer at every
 * step. Upstairs, the opening is guarded in the same glass under a walnut rail.
 *
 * Everything is real geometry: the treads are what a walker stands on, the glass is what stops
 * them, and nothing hangs lower than 2.0 m over any step.
 */

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
/** A point on the stair's plan at walk-line distance s, radius r, height y. */
const at = (s: number, r: number, y: number) => {
  const [x, z] = P(stairA(s), r)
  return V(x, y, z)
}
/** The outward direction at walk-line distance s. */
const out = (s: number) => {
  const a = stairA(s)
  return V(Math.sin(a), 0, Math.cos(a))
}

/** A round rail swept along points: a handrail, or the line of light under one. */
export function rail(p: Object3D, mat: Material, pts: Vector3[], radius: number) {
  const curve = new CatmullRomCurve3(pts, false, 'centripetal')
  const m = new Mesh(new TubeGeometry(curve, Math.max(16, pts.length * 3), radius, 10, false), mat)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

/** Stations along the walk line from s0 to s1, about `step` apart. */
const stations = (s0: number, s1: number, step = 0.1) => {
  const n = Math.max(2, Math.ceil((s1 - s0) / step))
  return { n, s: (i: number) => s0 + ((s1 - s0) * i) / n }
}

export function buildStair(g: Area, u: Area, cf: CupFinishes) {
  const { h, f } = g
  const p = g.g
  const { r0, r1, run } = STAIR
  const glass = new MeshPhysicalMaterial({ color: '#c9d6d6', roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide, envMapIntensity: 1.1 })

  // The steps: solid walnut, each its own block on the helicoid, a brass nosing at its front.
  for (const st of STEPS) {
    const a0 = stairA(st.s0)
    const a1 = stairA(st.s1)
    h.solid(p, sector(r0, r1, a0 - 0.0015, a1 + 0.0015, st.landing ? 16 : 4), st.y - 0.19, st.y, f.walnut, 0.006)
    radialFin(g, p, f.brass, stairA(st.s0 + 0.022), r0 + 0.03, r1 - 0.03, st.y - 0.004, st.y + 0.002, 0.03)
  }
  // The underside: one smooth plastered curve, flat under the landing.
  {
    const { n, s } = stations(0.36, run)
    sweep(p, cf.soffit, n, (i) => [at(s(i), r0 + 0.004, soffitAt(s(i))), at(s(i), r1 - 0.004, soffitAt(s(i)))], V(0, -1, 0))
  }
  // The stringers, bronze-clad, standing 240 mm proud of the landing and carrying the glass.
  const top = (s: number) => soffitAt(s) + 0.45
  for (const [r, sign] of [[r0 - 0.02, -1], [r1 + 0.02, 1]] as const) {
    const { n, s } = stations(0, run)
    const ro = r + sign * 0.018
    const ri = r - sign * 0.018
    sweep(p, f.bronze, n, (i) => [at(s(i), ro, soffitAt(s(i)) - 0.01), at(s(i), ro, top(s(i)))], out(0).multiplyScalar(sign))
    sweep(p, f.bronze, n, (i) => [at(s(i), ri, Math.max(FL, soffitAt(s(i)) - 0.01)), at(s(i), ri, top(s(i)))], out(0).multiplyScalar(-sign))
    sweep(p, f.bronze, n, (i) => [at(s(i), ri, top(s(i))), at(s(i), ro, top(s(i)))], V(0, 1, 0))
    sweep(p, f.bronze, n, (i) => [at(s(i), ri, soffitAt(s(i)) - 0.01), at(s(i), ro, soffitAt(s(i)) - 0.01)], V(0, -1, 0))
    // Its foot, closed where it meets the floor.
    radialFin(g, p, f.bronze, stairA(0) - 0.001, Math.min(ri, ro), Math.max(ri, ro), FL, top(0), 0.006)
    // Frameless glass on it, 1.0 m over the nosings.
    sweep(p, glass, n, (i) => [at(s(i), r, top(s(i)) - 0.02), at(s(i), r, railAt(s(i)) - 0.045)], out(0).multiplyScalar(-sign))
    // The handrail, carried a little beyond each end, on bronze clamps along the glass.
    const ends = stations(-0.32, run + 0.28, 0.25)
    const pts = Array.from({ length: ends.n + 1 }, (_, i) => at(ends.s(i), r, railAt(Math.max(-0.32, ends.s(i))) + 0.02))
    rail(p, f.walnut, pts, 0.026)
    for (let sc = 0.4; sc < run - 0.2; sc += 1.1) {
      const c = at(sc, r, railAt(sc) - 0.03)
      h.cyl(p, 0.012, 0.012, 0.05, f.bronze, c.x, c.y, c.z, 10)
    }
    if (sign < 0) {
      // The inner rail's line of light, on the glass's edge beneath it: the stair's own lighting.
      const lit = Array.from({ length: ends.n + 1 }, (_, i) => at(ends.s(i), r + 0.03, railAt(Math.max(-0.32, ends.s(i))) - 0.03))
      rail(p, cf.stepLight, lit.slice(1, -1), 0.006)
      // A bronze newel at the foot, where the rail starts.
      const nb = at(-0.32, r, FL)
      h.cyl(p, 0.035, 0.04, railAt(-0.32) + 0.02 - FL, f.bronze, nb.x, (FL + railAt(-0.32) + 0.02) / 2, nb.z, 18)
      h.cyl(p, 0.06, 0.06, 0.02, f.bronze, nb.x, FL + 0.01, nb.z, 24)
    }
  }
  // A step light in the outer stringer at every step, low over the tread.
  for (const st of STEPS) {
    if (st.landing) continue
    const sm = (st.s0 + st.s1) / 2
    const [x, z] = P(stairA(sm), r1 - 0.002)
    const b = h.at(x, z, stairA(sm), 0)
    p.add(b)
    h.span(b, cf.stepLight, -0.07, 0.07, st.y + 0.06, st.y + 0.085, -0.006, 0.006)
  }
  info(g, { min: V(CX - 3.0, FL, CZ - 4.6), max: V(CX - 0.9, FL + 1.3, CZ - 2.6) }, {
    title: 'The stair',
    kind: 'Starbucks · Curved stair to the upper lounge',
    body: 'The stair to the upper lounge rises round the south glass from the hand-off, so a coffee collected below is carried straight up. It is built as a steel helicoid, plastered smooth beneath and clad in solid walnut steps with brass nosings. Bronze-clad stringers carry frameless glass either side under walnut handrails, and a line of warm light runs under the inner rail. Each step has its own light in the outer stringer, and there is a half-landing after the fourteenth step.',
    specs: ['27 risers of 180 mm, 285 mm goings on the walk line', '1.2 m clear between balustrades', 'Half-landing after riser 14; 2.0 m headroom throughout', 'Walnut, brass, bronze and 12 mm toughened glass'],
  }, 'stair')

  // Upstairs, the opening's guard: frameless glass on a bronze shoe, a walnut rail.
  const q = u.g
  const guard = 1.08
  {
    const a0 = VOID.a0 - 0.012
    const a1 = VOID.a1 - 0.01
    const n = Math.ceil(((a1 - a0) * VOID.r0) / 0.15)
    const pt = (i: number, r: number, y: number) => {
      const [x, z] = P(a0 + ((a1 - a0) * i) / n, r)
      return V(x, y, z)
    }
    const r = VOID.r0 - 0.03
    sweep(q, glass, n, (i) => [pt(i, r, FL1 + 0.06), pt(i, r, FL1 + guard - 0.04)], V(-1, 0, 0))
    sweep(q, f.bronze, n, (i) => [pt(i, r - 0.025, FL1 + 0.08), pt(i, r - 0.025, FL1)], V(-Math.sin(a0), 0, -Math.cos(a0)))
    sweep(q, f.bronze, n, (i) => [pt(i, r - 0.025, FL1 + 0.08), pt(i, r + 0.025, FL1 + 0.08)], V(0, 1, 0))
    rail(q, f.walnut, Array.from({ length: n + 1 }, (_, i) => pt(i, r, FL1 + guard)), 0.028)
    // Across the opening's back end, from the arc to the sill wall.
    const [ax, az] = P(a0, r)
    const [bx, bz] = P(a0, R1 - 0.01)
    const len = Math.hypot(bx - ax, bz - az)
    const e = u.h.at((ax + bx) / 2, (az + bz) / 2, a0 - Math.PI / 2, 0)
    q.add(e)
    u.h.span(e, glass, -len / 2, len / 2, FL1 + 0.06, FL1 + guard - 0.04, -0.006, 0.006)
    u.h.span(e, f.bronze, -len / 2, len / 2, FL1, FL1 + 0.08, -0.025, 0.025)
    rail(q, f.walnut, [V(ax, FL1 + guard, az), V((ax + bx) / 2, FL1 + guard, (az + bz) / 2), V(bx, FL1 + guard, bz)], 0.028)
  }
}
