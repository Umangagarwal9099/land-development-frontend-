import type { MasterPlan, Point2, Road } from '../../../../api/types'
import { bounds, padBox } from '../../../../lib/geometry'
import type { Box2 } from '../../../../store/masterplan'
import type { TreeKind, TreeSpot } from '../../../../stage/outdoor/trees'

/**
 * Where the outdoor view's streetscape and planting go, worked out from the plan alone: footpaths
 * with kerbs inside each road's right of way (opened where another road joins), the national
 * highway's full cross-section carried on past the site in both directions, street trees on the
 * footpaths, a planted belt round the site and open, wooded land beyond it.
 */

const HIGHWAY_ID = 'road_hmda'
/** How far the highway runs on past the site, each way: well into the haze. */
const HIGHWAY_RUN = 3000

export type Quad = [Point2, Point2, Point2, Point2]

export interface Band {
  quads: Quad[]
  /** Height of the raised surface above the ground (0 = flush paint or asphalt). */
  height: number
  finish: 'pavers' | 'lawn' | 'asphalt'
}

export interface Line {
  quads: Quad[]
  dashed: boolean
}

export interface OutdoorLayout {
  bands: Band[]
  lines: Line[]
  /** Trees inside the site and on its edge, which cast shadows. */
  near: TreeSpot[]
  /** Trees on the land round about, out of the shadow's reach. */
  far: TreeSpot[]
  /** The site without the highway, for framing the shadow and keeping the countryside off it. */
  site: Box2
}

// ---- small plane geometry ----

const sub = (a: Point2, b: Point2): Point2 => [a[0] - b[0], a[1] - b[1]]
const add = (a: Point2, b: Point2): Point2 => [a[0] + b[0], a[1] + b[1]]
const mul = (a: Point2, s: number): Point2 => [a[0] * s, a[1] * s]
const len = (a: Point2) => Math.hypot(a[0], a[1])
const norm = (a: Point2): Point2 => mul(a, 1 / len(a))
const dot = (a: Point2, b: Point2) => a[0] * b[0] + a[1] * b[1]

export function inside([x, z]: Point2, poly: Point2[]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit
  }
  return hit
}

/** A four-sided road's axis: from the middle of one short end to the other, with its half-width. */
export function roadAxis(polygon: Point2[]) {
  const [p0, p1, p2, p3] = polygon
  const shortFirst = len(sub(p1, p0)) < len(sub(p2, p1))
  const [a, b] = shortFirst ? [mul(add(p0, p1), 0.5), mul(add(p2, p3), 0.5)] : [mul(add(p1, p2), 0.5), mul(add(p3, p0), 0.5)]
  const half = (shortFirst ? len(sub(p1, p0)) : len(sub(p2, p1))) / 2
  const u = norm(sub(b, a))
  const n: Point2 = [-u[1], u[0]]
  return { a, b, u, n, half, length: len(sub(b, a)) }
}

/** The spans of [0, length] where `keep(t)` holds, sampled every `step`. */
function spans(length: number, step: number, keep: (t: number) => boolean, minLength = 1.5) {
  const out: [number, number][] = []
  let start: number | null = null
  for (let t = 0; t <= length + 1e-6; t += step) {
    const k = keep(Math.min(t, length))
    if (k && start === null) start = t
    if (!k && start !== null) {
      out.push([start, t - step])
      start = null
    }
  }
  if (start !== null) out.push([start, length])
  return out.filter(([t0, t1]) => t1 - t0 >= minLength)
}

/** A band along an axis between two offsets (signed, along n), for a span of the axis. */
function bandQuad(a: Point2, u: Point2, n: Point2, t0: number, t1: number, o0: number, o1: number): Quad {
  const p = (t: number, o: number) => add(add(a, mul(u, t)), mul(n, o))
  return [p(t0, o0), p(t1, o0), p(t1, o1), p(t0, o1)]
}

// ---- deterministic scatter ----

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function buildOutdoorLayout(plan: MasterPlan, radius: number): OutdoorLayout {
  const highway = plan.roads.find((r) => r.id === HIGHWAY_ID)
  const streets = plan.roads.filter((r) => r !== highway)
  const site = bounds([...plan.plots.map((p) => p.polygon), ...plan.amenities.map((a) => a.polygon), ...streets.map((r) => r.polygon)])
  const designed = [
    ...plan.plots.filter((p) => p.unit?.design).map((p) => p.polygon),
    ...plan.amenities.filter((a) => a.design).map((a) => a.polygon),
  ]
  const designedBoxes = designed.map((poly) => padBox(bounds([poly]), 3))
  const inBox = ([x, z]: Point2, b: Box2) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ
  const nearDesigned = (p: Point2) => designedBoxes.some((b) => inBox(p, b))
  const onAnyRoad = (p: Point2, except?: Road) => plan.roads.some((r) => r !== except && inside(p, r.polygon))
  const onPlotOrAmenity = (p: Point2) => plan.plots.some((q) => inside(p, q.polygon)) || plan.amenities.some((a) => inside(p, a.polygon))

  const bands: Band[] = []
  const lines: Line[] = []
  const near: TreeSpot[] = []
  const far: TreeSpot[] = []
  const rand = rng(4207)

  // Footpaths along both sides of every street, broken where another road opens off it or crosses.
  const paths: Quad[] = []
  for (const road of streets) {
    const { a, u, n, half, length } = roadAxis(road.polygon)
    const avenue = (road.widthFt ?? 0) >= 50
    const width = avenue ? 2.2 : 1.6
    for (const side of [-1, 1]) {
      const edge = side * half
      const inward = -side
      const open = (t: number) => {
        const at = add(a, mul(u, t))
        const outside = add(at, mul(n, edge + side * 0.8))
        const mid = add(at, mul(n, edge + inward * width * 0.5))
        return !onAnyRoad(outside, road) && !onAnyRoad(mid, road)
      }
      for (const [t0, t1] of spans(length, 0.5, open)) {
        paths.push(bandQuad(a, u, n, t0, t1, edge, edge + inward * width))
        // Street trees in pits on the footpath, clear of the corners and of the modelled buildings
        // (which plant their own frontages).
        const spacing = avenue ? 12 : 11
        for (let t = t0 + 6; t < t1 - 5; t += spacing) {
          const at = add(add(a, mul(u, t)), mul(n, edge + inward * 0.75))
          const front = add(at, mul(n, side * 5))
          if (nearDesigned(front) || nearDesigned(at)) continue
          near.push({ kind: avenue ? 'canopy' : 'columnar', x: at[0], z: at[1], scale: avenue ? 0.85 + rand() * 0.2 : 0.8 + rand() * 0.15 })
        }
      }
    }
  }
  bands.push({ quads: paths, height: 0.15, finish: 'pavers' })

  // The national highway, full cross-section, carried on past the site both ways.
  let corridor: (p: Point2) => boolean = () => false
  if (highway) {
    const ax = roadAxis(highway.polygon)
    const a = sub(ax.a, mul(ax.u, HIGHWAY_RUN))
    const { u, n, half } = ax
    const length = ax.length + HIGHWAY_RUN * 2
    const along = (p: Point2) => dot(sub(p, a), u)
    const across = (p: Point2) => dot(sub(p, a), n)
    corridor = (p: Point2) => Math.abs(across(p)) < half + 10 && along(p) > -10 && along(p) < length + 10
    // Asphalt beyond the plan's own stretch of it (which the plan's road draws).
    bands.push({
      quads: [bandQuad(a, u, n, 0, HIGHWAY_RUN, -half, half), bandQuad(a, u, n, HIGHWAY_RUN + ax.length, length, -half, half)],
      height: 0,
      finish: 'asphalt',
    })
    // Where a street joins the highway, its side is opened: verge, footpath and kerb lines stop.
    const joined = (side: number) => (t: number) => !onAnyRoad(add(add(a, mul(u, t)), mul(n, side * (half + 1))), highway)
    const MEDIAN = 3
    const CARRIAGE = 14.5
    const wide = half > 24
    const verge = wide ? [CARRIAGE, half - 11] : null
    const foot = wide ? [half - 3.5, half] : [half - 3, half]
    const median = spans(length, 1, (t) => joined(-1)(t) && joined(1)(t), 4)
    bands.push({ quads: median.map(([t0, t1]) => bandQuad(a, u, n, t0, t1, -MEDIAN, MEDIAN)), height: 0.22, finish: 'lawn' })
    for (const side of [-1, 1]) {
      const open = spans(length, 1, joined(side), 4)
      bands.push({ quads: open.map(([t0, t1]) => bandQuad(a, u, n, t0, t1, side * foot[0], side * foot[1])), height: 0.15, finish: 'pavers' })
      if (verge) bands.push({ quads: open.map(([t0, t1]) => bandQuad(a, u, n, t0, t1, side * verge[0], side * verge[1])), height: 0.15, finish: 'lawn' })
      // Solid lines at the median and the carriageway's edge, dashed lane lines between.
      lines.push({ quads: median.map(([t0, t1]) => bandQuad(a, u, n, t0, t1, side * (MEDIAN + 0.35), side * (MEDIAN + 0.5))), dashed: false })
      lines.push({ quads: open.map(([t0, t1]) => bandQuad(a, u, n, t0, t1, side * (CARRIAGE - 0.5), side * (CARRIAGE - 0.35))), dashed: false })
      for (const lane of [1, 2]) {
        const o = MEDIAN + 0.5 + ((CARRIAGE - MEDIAN - 1) / 3) * lane
        const dashes: Quad[] = []
        for (let t = 0; t + 3 < length; t += 12) dashes.push(bandQuad(a, u, n, t, t + 3, side * (o - 0.07), side * (o + 0.07)))
        lines.push({ quads: dashes, dashed: true })
      }
      // Shade trees on the verge, and oleander along the median, near the site; the land beyond
      // has the countryside's own trees.
      const t0 = HIGHWAY_RUN - 500
      const t1 = HIGHWAY_RUN + ax.length + 500
      if (verge) {
        for (let t = t0; t < t1; t += 16) {
          if (!joined(side)(t) || !joined(side)(t + 6) || !joined(side)(t - 6)) continue
          const p = add(add(a, mul(u, t + (rand() - 0.5) * 3)), mul(n, side * (verge[0] + verge[1]) * 0.5))
          near.push({ kind: rand() < 0.75 ? 'canopy' : 'spreading', x: p[0], z: p[1], scale: 0.85 + rand() * 0.3 })
        }
      }
    }
    for (const [m0, m1] of median) {
      for (let t = Math.max(m0 + 2, HIGHWAY_RUN - 500); t < Math.min(m1 - 2, HIGHWAY_RUN + ax.length + 500); t += 3.2) {
        const p = add(add(a, mul(u, t)), mul(n, (rand() - 0.5) * 1.2))
        near.push({ kind: 'shrub', x: p[0], z: p[1], scale: 0.8 + rand() * 0.5 })
      }
    }
  }

  // The parks' planting, as the plan places it.
  for (const [x, z] of plan.landscape?.trees ?? []) {
    const r = rand()
    const kind: TreeKind = r < 0.55 ? 'spreading' : r < 0.9 ? 'canopy' : 'columnar'
    near.push({ kind, x, z, scale: 0.8 + rand() * 0.45 })
  }

  // A planted belt round the site boundary: two staggered rows.
  const free = (p: Point2) => !corridor(p) && !onAnyRoad(p) && !onPlotOrAmenity(p) && !nearDesigned(p)
  for (const [offset, spacing] of [[7, 9], [14, 11]] as const) {
    const b = padBox(site, offset)
    const ring: [Point2, Point2][] = [
      [[b.minX, b.minZ], [b.maxX, b.minZ]],
      [[b.maxX, b.minZ], [b.maxX, b.maxZ]],
      [[b.maxX, b.maxZ], [b.minX, b.maxZ]],
      [[b.minX, b.maxZ], [b.minX, b.minZ]],
    ]
    for (const [p, q] of ring) {
      const d = sub(q, p)
      const l = len(d)
      for (let t = offset === 7 ? 0 : spacing / 2; t < l; t += spacing) {
        const at = add(add(p, mul(d, t / l)), [(rand() - 0.5) * 2.5, (rand() - 0.5) * 2.5])
        if (!free(at)) continue
        const r = rand()
        near.push({ kind: r < 0.5 ? 'canopy' : r < 0.8 ? 'spreading' : 'columnar', x: at[0], z: at[1], scale: 0.85 + rand() * 0.35 })
      }
    }
  }

  // Open land round about, wooded in clumps and odd single trees, thinning with distance.
  const cx = (site.minX + site.maxX) / 2
  const cz = (site.minZ + site.maxZ) / 2
  const keepOff = padBox(site, 24)
  const reach = radius * 2.6
  for (let k = 0; k < 260; k++) {
    const ang = rand() * Math.PI * 2
    const dist = radius * 0.55 + Math.pow(rand(), 0.8) * (reach - radius * 0.55)
    const c: Point2 = [cx + Math.cos(ang) * dist * 1.25, cz + Math.sin(ang) * dist]
    const count = rand() < 0.3 ? 1 : 3 + Math.floor(rand() * 10)
    const spread = 6 + rand() * 22
    for (let i = 0; i < count; i++) {
      const p: Point2 = [c[0] + (rand() - 0.5) * spread * 2, c[1] + (rand() - 0.5) * spread * 2]
      if (inBox(p, keepOff) || corridor(p)) continue
      const r = rand()
      far.push({ kind: r < 0.45 ? 'spreading' : r < 0.9 ? 'canopy' : 'columnar', x: p[0], z: p[1], scale: 0.75 + rand() * 0.55 })
    }
  }

  return { bands, lines, near, far, site }
}
