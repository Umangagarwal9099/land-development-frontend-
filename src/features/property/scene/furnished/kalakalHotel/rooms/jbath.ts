import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, Path, Shape, TorusGeometry, Vector2, type Material, type Object3D } from 'three'
import type { Room } from './parts'
import { roundedRect } from './parts'
import { lathe } from './premiumRoom'
import type { BathStyleSet, JBathFinishes } from './jbathFinishes'
import type { BWall, JBathSpec } from './jbathPlan'

/*
 * A jacuzzi bathroom's built, static fabric — everything that never moves or dims — set out from
 * its spec (./jbathPlan.ts) in the bath frame and merged with the room's template. What a guest
 * operates (the door, the jets, the shower, the taps, the lights, the drawers, the WC lid) and what
 * moves (the water) is built once per room by ./jbathLive.ts, in the same frame.
 *
 * Proportions are a real hotel's: deck at 580 mm, water 100 mm below it; vanity top at 860; WC
 * seat at 420; mirror from 1.0 m; rain head flush under a 2.62 m ceiling; 10 mm glass.
 */

const PI = Math.PI
type P2 = [number, number]

const geos = new Map<string, BufferGeometry>()
const cached = (key: string, make: () => BufferGeometry) => {
  let g = geos.get(key)
  if (!g) geos.set(key, (g = make()))
  return g
}
const mesh = (p: Object3D, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) => {
  const m = new Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

/* ---------- frames ---------- */

/** A group standing on a wall at `a` along it: local x along the wall, local z out into the room. */
export function wallFrame(parent: Object3D, s: JBathSpec, wall: BWall, a: number, y = 0) {
  const g = new Group()
  if (wall === 'x0') g.position.set(0, y, a)
  else if (wall === 'X') g.position.set(s.X, y, a)
  else if (wall === 'z0') g.position.set(a, y, 0)
  else g.position.set(a, y, s.Z)
  g.rotation.y = { x0: PI / 2, X: -PI / 2, z0: 0, Z: PI }[wall]
  parent.add(g)
  return g
}
/** Which way a wall frame's local x runs along the wall's own coordinate. */
export const wallSign = (w: BWall) => (w === 'x0' || w === 'Z' ? -1 : 1)

/* ---------- the whirlpool's geometry, shared with the live water ---------- */

export const DECK = 0.58
/** The basin's sections from the rim down: drop below the deck, inset of the sides, of a head end, of a foot end, corner radius. */
const RINGS: [drop: number, side: number, head: number, foot: number, rad: number][] = [
  [0, 0, 0, 0, 0.2],
  [0.02, 0.006, 0.016, 0.006, 0.195],
  [0.1, 0.016, 0.07, 0.016, 0.185],
  [0.22, 0.028, 0.15, 0.028, 0.17],
  [0.32, 0.045, 0.22, 0.045, 0.15],
  [0.38, 0.07, 0.27, 0.07, 0.12],
  [0.42, 0.1, 0.31, 0.1, 0.08],
  [0.44, 0.13, 0.34, 0.13, 0.05],
]
/** The water stands 100 mm under the rim: ring 2. */
export const WATER_RING = 2

export interface TubGeom {
  /** The tub's wall frame centre along its wall, and the local-x sign. */
  c: number
  sign: number
  L: number
  D: number
  /** The basin's opening in the tub's local frame. */
  bx0: number
  bx1: number
  bz0: number
  bz1: number
  /** Which local ends are head ends (sloped backrests). */
  headMin: boolean
  headMax: boolean
}

export function tubGeom(s: JBathSpec): TubGeom {
  const t = s.tub
  const L = t.a1 - t.a0
  const c = (t.a0 + t.a1) / 2
  const sign = wallSign(t.wall)
  const BL = t.basin ?? Math.min(L - 0.24, 1.9)
  // A basin shorter than its deck stands at the head end and leaves a ledge at the foot.
  const bc = L - BL > 0.4 ? t.a0 + 0.12 + BL / 2 : c
  const lx = sign * (bc - c)
  const headA0 = t.head === 'a0' || t.head === 'both'
  const headA1 = t.head === 'a1' || t.head === 'both'
  // The a0 end lies at local x = −sign·L/2.
  const headMin = sign > 0 ? headA0 : headA1
  const headMax = sign > 0 ? headA1 : headA0
  return { c, sign, L, D: t.depth, bx0: lx - BL / 2, bx1: lx + BL / 2, bz0: 0.14, bz1: t.depth - 0.09, headMin, headMax }
}

/** A rounded rectangle as a ring of points with a fixed count, so successive rings can be stitched. */
function ring(x0: number, x1: number, z0: number, z1: number, rad: number): P2[] {
  const r = Math.max(0.01, Math.min(rad, (x1 - x0) / 2 - 0.004, (z1 - z0) / 2 - 0.004))
  const seg = 6
  const nL = 8
  const nS = 4
  const pts: P2[] = []
  const arc = (cx: number, cz: number, a0: number) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (PI / 2)
      pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)])
    }
  }
  const edge = (ax: number, az: number, bx: number, bz: number, n: number) => {
    for (let i = 1; i <= n; i++) pts.push([ax + ((bx - ax) * i) / (n + 1), az + ((bz - az) * i) / (n + 1)])
  }
  edge(x1, z0 + r, x1, z1 - r, nS)
  arc(x1 - r, z1 - r, 0)
  edge(x1 - r, z1, x0 + r, z1, nL)
  arc(x0 + r, z1 - r, PI / 2)
  edge(x0, z1 - r, x0, z0 + r, nS)
  arc(x0 + r, z0 + r, PI)
  edge(x0 + r, z0, x1 - r, z0, nL)
  arc(x1 - r, z0 + r, (3 * PI) / 2)
  return pts
}

/** The basin's section `i` in the tub's local frame, at its height. */
export function basinRing(t: TubGeom, i: number): { y: number; pts: P2[] } {
  const [drop, side, head, foot, rad] = RINGS[i]
  return {
    y: DECK - drop,
    pts: ring(t.bx0 + (t.headMin ? head : foot), t.bx1 - (t.headMax ? head : foot), t.bz0 + side, t.bz1 - side, rad),
  }
}

/** The acrylic basin: the sections stitched into a smooth shell, closed by a flat floor. */
function basinGeometry(key: string, t: TubGeom) {
  return cached(`jbasin${key}`, () => {
    const rings = RINGS.map((_, i) => basinRing(t, i))
    const n = rings[0].pts.length
    const pos: number[] = []
    const uv: number[] = []
    for (const r of rings) for (const [x, z] of r.pts) {
      pos.push(x, r.y, z)
      uv.push(x, z)
    }
    const last = rings[rings.length - 1]
    const cx = last.pts.reduce((a, p) => a + p[0], 0) / n
    const cz = last.pts.reduce((a, p) => a + p[1], 0) / n
    pos.push(cx, last.y, cz)
    uv.push(cx, cz)
    const idx: number[] = []
    for (let i = 0; i < rings.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = i * n + k
        const b = i * n + ((k + 1) % n)
        const c = (i + 1) * n + k
        const d = (i + 1) * n + ((k + 1) % n)
        idx.push(a, c, b, b, c, d)
      }
    const centre = rings.length * n
    const base = (rings.length - 1) * n
    for (let k = 0; k < n; k++) idx.push(base + k, centre, base + ((k + 1) % n))
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  })
}

/** A slab from a plan outline with holes cut in it, `y0` → `y1`, its arrises eased. Plan (x, z). */
function slab(p: Object3D, key: string, outline: P2[], holes: P2[][], y0: number, y1: number, mat: Material, ease = 0.004) {
  const b = Math.min(ease, (y1 - y0) / 2 - 0.001)
  const geo = cached(`jslab${key}`, () => {
    const shape = new Shape(outline.map(([x, z]) => new Vector2(x, -z)))
    for (const h of holes) shape.holes.push(new Path(h.map(([x, z]) => new Vector2(x, -z))))
    const g = new ExtrudeGeometry(shape, { depth: Math.max(0.001, y1 - y0 - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelOffset: -b * 0.8, bevelSegments: 2, curveSegments: 24 })
    g.rotateX(-PI / 2)
    g.computeVertexNormals()
    return g
  })
  return mesh(p, geo, mat, 0, y0 + b, 0)
}

const MIXER_Z = 0.085
const ellipse = (cx: number, cz: number, rx: number, rz: number, n = 40): P2[] =>
  Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * PI), cz + rz * Math.sin((i / n) * 2 * PI)] as P2)

/* ---------- the room's fabric ---------- */

/** Stone to every wall, to the ceiling; the door wall round its opening, its reveals lined too. */
function walls(r: Room, st: BathStyleSet, g: Object3D, s: JBathSpec, classic: boolean) {
  const pts = s.outline
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length
  const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length
  const T = 0.02
  for (let i = 0; i < pts.length; i++) {
    let p = pts[i]
    let q = pts[(i + 1) % pts.length]
    let len = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (len < 0.05) continue
    let tx = (q[0] - p[0]) / len
    let tz = (q[1] - p[1]) / len
    // Local z must point into the room: flip the edge if its left side faces out.
    if (-tz * (cx - (p[0] + q[0]) / 2) + tx * (cz - (p[1] + q[1]) / 2) < 0) {
      ;[p, q] = [q, p]
      tx = -tx
      tz = -tz
    }
    const e = new Group()
    e.position.set(p[0], 0, p[1])
    e.rotation.y = Math.atan2(-tz, tx)
    g.add(e)
    // Spans along the edge, skipping the door below its head.
    const isDoor = Math.abs(p[0] - s.X) < 0.01 && Math.abs(q[0] - s.X) < 0.01
    const along = (z: number) => (tz > 0 ? z - p[1] : p[1] - z)
    let spans: [number, number, number][] = [[0, len, 0]]
    if (isDoor) {
      const a0 = Math.min(along(s.door.z0), along(s.door.z1))
      const a1 = Math.max(along(s.door.z0), along(s.door.z1))
      spans = [[0, a0, 0], [a1, len, 0], [a0, a1, s.door.h]]
    }
    for (const [a0, a1, y0] of spans) {
      if (a1 - a0 < 0.005) continue
      r.span(e, st.wall, a0, a1, y0, s.H, 0, T)
      if (!classic) continue
      // The classic scheme: an Emperador skirting and a dado listello, proud of the slab.
      if (y0 === 0) r.span(e, st.border, a0, a1, 0, 0.12, T, T + 0.008)
      if (y0 < 1.1) r.span(e, st.border, a0, a1, 1.1, 1.15, T, T + 0.006)
    }
  }
  // The door's reveals and head, lined; a darker stone saddle across the threshold.
  const d = s.door
  r.span(g, st.wall, s.X, s.X + 0.14, 0, d.h, d.z0, d.z0 + 0.015)
  r.span(g, st.wall, s.X, s.X + 0.14, 0, d.h, d.z1 - 0.015, d.z1)
  r.span(g, st.wall, s.X, s.X + 0.14, d.h - 0.015, d.h, d.z0, d.z1)
  r.span(g, st.border, s.X - 0.02, s.X + 0.15, 0, 0.006, d.z0, d.z1)
}

/** The floor, the shower's tray set a little lower, and the ceiling with its lit bulkhead over the tub. */
function floorAndCeiling(r: Room, x: JBathFinishes, st: BathStyleSet, g: Object3D, s: JBathSpec) {
  const sh = s.shower
  const tray: P2[] = [[0, sh.z0], [sh.x1, sh.z0], [sh.x1, sh.z1], [0, sh.z1]]
  r.plate(g, s.outline, [tray], 0.002, st.floor, true)
  r.plate(g, tray, [], -0.004, st.shower, true)
  r.plate(g, s.outline, [], s.H, st.ceiling)
  // A shadow gap round the ceiling's edge, where the stone stops.
  // The bulkhead over the tub: a plaster box 220 mm deep, a slot against the wall for the LED wash.
  const t = s.tub
  const bf = wallFrame(g, s, t.wall, (t.a0 + t.a1) / 2)
  const L = t.a1 - t.a0
  r.span(bf, st.ceiling, -L / 2, L / 2, s.H - 0.22, s.H - 0.001, 0.2, t.depth + 0.22)
  r.span(bf, st.ceiling, -L / 2, L / 2, s.H - 0.06, s.H - 0.001, 0.02, 0.2)
  // The extract grille: a slot diffuser near the WC.
  const wf = wallFrame(g, s, s.wc.wall, s.wc.a)
  r.span(wf, x.grille, -0.3, 0.3, s.H - 0.012, s.H - 0.004, 0.55, 0.63)
  for (let i = 0; i < 9; i++) r.span(wf, x.gap, -0.28 + i * 0.07, -0.28 + i * 0.07 + 0.02, s.H - 0.013, s.H - 0.011, 0.56, 0.62)
}

/** Downlight trims (their glowing discs are live: they dim with the room's switch). */
export function downlightSpots(s: JBathSpec): [number, number][] {
  const out: [number, number][] = []
  const v = s.vanity
  const at = (w: BWall, a: number, off: number): [number, number] =>
    w === 'x0' ? [off, a] : w === 'X' ? [s.X - off, a] : w === 'z0' ? [a, off] : [a, s.Z - off]
  out.push(at(v.wall, (v.a0 + v.a1) / 2, 0.45))
  out.push(at(s.wc.wall, s.wc.a, 0.4))
  out.push([s.shower.x1 - 0.3, s.shower.z0 + (s.shower.z1 - s.shower.z0) * (s.shower.door === 'z0' ? 0.7 : 0.3)])
  out.push([s.lamp[0], s.lamp[2]])
  return out
}

function trims(r: Room, st: BathStyleSet, x: JBathFinishes, g: Object3D, s: JBathSpec) {
  for (const [u, v] of downlightSpots(s)) {
    r.cyl(g, 0.056, 0.053, 0.014, st.metal, u, s.H - 0.007, v, 18)
    r.cyl(g, 0.044, 0.044, 0.004, x.gap, u, s.H - 0.016, v, 18)
  }
}

/* ---------- the whirlpool ---------- */

function whirlpool(r: Room, x: JBathFinishes, st: BathStyleSet, g: Object3D, s: JBathSpec, classic: boolean) {
  const t = s.tub
  const tg = tubGeom(s)
  const { L, D } = tg
  const f = wallFrame(g, s, t.wall, tg.c)
  const key = `${s.key}`
  const opening = roundedRect(tg.bx0, tg.bx1, tg.bz0, tg.bz1, 0.2, 6)
  // The deck: one slab of the top stone, its basin opening cut round.
  slab(f, `${key}deck`, [[-L / 2, 0], [L / 2, 0], [L / 2, D], [-L / 2, D]], [opening], DECK - 0.04, DECK, st.top, 0.006)
  // The front apron and any exposed end: stone panels over a lit, recessed plinth.
  const sides: { at: number; dir: 1 | -1 }[] = []
  const exposed = (a: number) => {
    const p = s.partition
    if (p && (Math.abs(p.z1 - a) < 0.03 || Math.abs(p.z0 - a) < 0.03) && (t.wall === 'x0')) return false
    if (t.wall === 'x0' || t.wall === 'X') return a > 0.03 && a < s.Z - 0.03
    return a > 0.03 && a < s.X - 0.03
  }
  if (exposed(t.a0)) sides.push({ at: -tg.sign * L / 2, dir: -tg.sign as 1 | -1 })
  if (exposed(t.a1)) sides.push({ at: tg.sign * L / 2, dir: tg.sign as 1 | -1 })
  const top = DECK - 0.04
  r.span(f, st.wall, -L / 2 + 0.01, L / 2 - 0.01, 0.07, top, D - 0.045, D - 0.01)
  r.span(f, x.gap, -L / 2 + 0.02, L / 2 - 0.02, 0, 0.07, D - 0.08, D - 0.06)
  for (const sd of sides) {
    const ex = sd.at - sd.dir * 0.01
    r.span(f, st.wall, Math.min(ex, ex - sd.dir * 0.035), Math.max(ex, ex - sd.dir * 0.035), 0.07, top, 0.02, D - 0.01)
    r.span(f, x.gap, Math.min(sd.at - sd.dir * 0.08, sd.at - sd.dir * 0.06), Math.max(sd.at - sd.dir * 0.08, sd.at - sd.dir * 0.06), 0, 0.07, 0.02, D - 0.06)
  }
  if (classic) {
    // Raised and moulded marble panels on the apron, in the bedroom's boiserie rhythm.
    const n = Math.max(2, Math.round(L / 0.62))
    const pw = (L - 0.12) / n
    for (let i = 0; i < n; i++) {
      const a0 = -L / 2 + 0.06 + i * pw + 0.04
      const a1 = a0 + pw - 0.08
      r.span(f, st.top, a0, a1, 0.14, top - 0.08, D - 0.01, D + 0.004)
      for (const [y0, y1] of [[0.14, 0.155], [top - 0.095, top - 0.08]]) r.span(f, st.metal, a0, a1, y0, y1, D + 0.004, D + 0.007)
    }
    r.span(f, st.border, -L / 2 + 0.01, L / 2 - 0.01, 0.07, 0.1, D - 0.01, D + 0.006)
  } else {
    // A single reveal line across the apron, the stone's own joint.
    r.span(f, x.gap, -L / 2 + 0.02, L / 2 - 0.02, top - 0.065, top - 0.06, D - 0.009, D - 0.007)
  }
  // The acrylic basin, hung from the deck.
  mesh(f, basinGeometry(key, tg), x.acrylic)
  // Jets: three a side in the long walls, two low in each backrest; an air ring in the floor.
  const mid = basinRing(tg, 4)
  const [x0, x1] = [Math.min(...mid.pts.map((p) => p[0])), Math.max(...mid.pts.map((p) => p[0]))]
  const [z0, z1] = [Math.min(...mid.pts.map((p) => p[1])), Math.max(...mid.pts.map((p) => p[1]))]
  const jet = (jx: number, jy: number, jz: number, nx: number, nz: number) => {
    const j = new Group()
    j.position.set(jx, jy, jz)
    j.rotation.y = Math.atan2(nx, nz)
    f.add(j)
    r.cyl(j, 0.03, 0.032, 0.012, st.metal, 0, 0, 0.004, 18).rotation.x = PI / 2
    r.cyl(j, 0.016, 0.016, 0.014, x.rubber, 0, 0, 0.006, 12).rotation.x = PI / 2
    r.cyl(j, 0.006, 0.006, 0.016, st.metal, 0, 0, 0.007, 8).rotation.x = PI / 2
  }
  for (let i = 0; i < 3; i++) {
    const jx = x0 + 0.25 + ((x1 - x0 - 0.5) * i) / 2
    jet(jx, mid.y + 0.02, z0 + 0.004, 0, 1)
    jet(jx, mid.y + 0.02, z1 - 0.004, 0, -1)
  }
  const low = basinRing(tg, 5)
  const lx0 = Math.min(...low.pts.map((p) => p[0]))
  const lx1 = Math.max(...low.pts.map((p) => p[0]))
  for (const [end, on] of [[lx0, tg.headMin], [lx1, tg.headMax]] as [number, boolean][]) {
    if (!on) continue
    const nx = end === lx0 ? 1 : -1
    for (const dz of [-0.12, 0.12]) jet(end + nx * 0.03, low.y + 0.06, (z0 + z1) / 2 + dz, nx * 0.8, 0)
  }
  const bot = basinRing(tg, 7)
  const bcx = (Math.min(...bot.pts.map((p) => p[0])) + Math.max(...bot.pts.map((p) => p[0]))) / 2
  for (let i = 0; i < 8; i++) r.cyl(f, 0.009, 0.009, 0.004, st.metal, bcx - 0.35 + i * 0.1, bot.y + 0.002, (z0 + z1) / 2 + (i % 2 ? 0.06 : -0.06), 8)
  // The overflow on the foot end (or one end of a double-ended bath), and the drain.
  const footX = tg.headMax && !tg.headMin ? x0 : x1
  const ov = new Group()
  ov.position.set(footX + (footX === x0 ? 0.004 : -0.004), DECK - 0.1, (z0 + z1) / 2)
  ov.rotation.y = footX === x0 ? PI / 2 : -PI / 2
  f.add(ov)
  r.cyl(ov, 0.035, 0.035, 0.01, st.metal, 0, 0, 0, 20).rotation.x = PI / 2
  r.cyl(f, 0.032, 0.032, 0.005, st.metal, bcx + (footX === x0 ? -0.35 : 0.35) * 0.6, bot.y + 0.003, (z0 + z1) / 2, 20)
  // Headrests: soft moulded pads on each sloped end, their tops over the rim.
  const pad = (hx: number, dir: number) => {
    const p = new Group()
    p.position.set(hx, DECK - 0.07, (tg.bz0 + tg.bz1) / 2)
    p.rotation.z = dir * -0.62
    f.add(p)
    r.soft(p, 0.06, 0.2, 0.34, 0.025, st.pillow, 0, 0, 0)
  }
  if (tg.headMin) pad(tg.bx0 + 0.07, 1)
  if (tg.headMax) pad(tg.bx1 - 0.07, -1)
  // On the deck by the wall: the filler — a waterfall spout between two valves — and the hand shower.
  const fx = (tg.bx0 + tg.bx1) / 2 + (tg.headMin && !tg.headMax ? 0.25 : tg.headMax && !tg.headMin ? -0.25 : 0)
  const fz = 0.075
  r.span(f, st.metal, fx - 0.035, fx + 0.035, DECK, DECK + 0.13, fz - 0.025, fz + 0.025)
  const spout = new Group()
  spout.position.set(fx, DECK + 0.13, fz)
  spout.rotation.x = 0.28
  f.add(spout)
  r.span(spout, st.metal, -0.04, 0.04, -0.012, 0, -0.02, 0.17)
  r.span(spout, x.gap, -0.032, 0.032, -0.013, -0.011, 0.15, 0.168)
  for (const sx of [-0.16, 0.16]) {
    r.cyl(f, 0.022, 0.026, 0.05, st.metal, fx + sx, DECK + 0.025, fz, 18)
    if (classic) {
      // Cross-handles, as on the vanity.
      for (const a of [0, PI / 2]) {
        const h = new Group()
        h.position.set(fx + sx, DECK + 0.062, fz)
        h.rotation.y = a + PI / 4
        f.add(h)
        r.cyl(h, 0.006, 0.006, 0.1, st.metal, 0, 0, 0, 8).rotation.z = PI / 2
      }
      r.bead(f, 0.014, st.metal, fx + sx, DECK + 0.066, fz)
    } else {
      r.span(f, st.metal, fx + sx - 0.007, fx + sx + 0.007, DECK + 0.05, DECK + 0.062, fz - 0.005, fz + 0.075)
    }
  }
  // The hand shower, in its deck cradle, its hose let into the deck.
  const hx = fx + 0.32
  r.cyl(f, 0.024, 0.026, 0.03, st.metal, hx, DECK + 0.015, fz, 16)
  const hs = new Group()
  hs.position.set(hx, DECK + 0.03, fz)
  hs.rotation.x = -0.2
  f.add(hs)
  r.cyl(hs, 0.014, 0.017, 0.2, st.metal, 0, 0.1, 0, 14)
  r.cyl(hs, 0.032, 0.026, 0.03, st.metal, 0, 0.215, 0, 18)
  r.cyl(hs, 0.028, 0.028, 0.002, x.rubber, 0, 0.231, 0, 18)
  // Rolled towels and a candle on the deck where the deck is wide (a ledge at the foot).
  const ledge = L - (tg.bx1 - tg.bx0)
  if (ledge > 0.4) {
    const lx = tg.bx1 + 0.12 < L / 2 - 0.1 ? (tg.bx1 + L / 2) / 2 : (tg.bx0 - L / 2) / 2
    for (let i = 0; i < 3; i++) {
      const roll = r.cyl(f, 0.055, 0.055, 0.3, st.towel, lx, DECK + 0.055 + (i === 2 ? 0.1 : 0), 0.22 + (i === 2 ? 0.055 : i * 0.11), 16)
      roll.rotation.x = PI / 2
    }
    r.candles(f, lx, 0.62, DECK, 0.9)
    r.flowers(f, lx - 0.12, D - 0.22, DECK, 0.3, 6)
  } else {
    for (let i = 0; i < 2; i++) {
      const roll = r.cyl(f, 0.045, 0.045, 0.24, st.towel, (tg.bx1 > L / 2 - 0.2 ? tg.bx0 + 0.32 : tg.bx1 - 0.32), DECK + 0.045 + i * 0.085, 0.07, 16)
      roll.rotation.z = PI / 2
    }
  }
  // The bath mat, folded over the apron's edge.
  r.soft(f, 0.72, 0.012, 0.46, 0.006, x.mat, (tg.bx0 + tg.bx1) / 2, 0.008, D + 0.32)
}

/* ---------- the shower ---------- */

/** The shower's built-out back wall (its face at x = SHOWER_B), its niche, its thermostat and its rain head. */
export const SHOWER_B = 0.1
export function nicheOf(s: JBathSpec) {
  const zc = (s.shower.z0 + s.shower.z1) / 2
  return { z0: zc - 0.26, z1: zc + 0.26, y0: 1.08, y1: 1.42 }
}
export function showerPoints(s: JBathSpec) {
  const sh = s.shower
  const zc = (sh.z0 + sh.z1) / 2
  return {
    tz: sh.door === 'z1' ? sh.z0 + 0.32 : sh.z1 - 0.32,
    rain: [Math.min(sh.x1 - 0.42, 0.62), zc] as [number, number],
    door: Math.min(0.7, (sh.z1 - sh.z0) * 0.55),
  }
}
export const MIXER = 0.085

function shower(r: Room, x: JBathFinishes, st: BathStyleSet, g: Object3D, s: JBathSpec) {
  const sh = s.shower
  const H = s.H
  const B = 0.1
  const zc = (sh.z0 + sh.z1) / 2
  // The back wall built out 100 mm for the valves, with a lit niche let into it.
  const n = nicheOf(s)
  r.span(g, st.shower, 0.02, B, 0, n.y0, sh.z0, sh.z1)
  r.span(g, st.shower, 0.02, B, n.y1, H, sh.z0, sh.z1)
  r.span(g, st.shower, 0.02, B, n.y0, n.y1, sh.z0, n.z0)
  r.span(g, st.shower, 0.02, B, n.y0, n.y1, n.z1, sh.z1)
  r.span(g, st.top, 0.02, B + 0.012, n.y0 - 0.012, n.y0, n.z0, n.z1)
  for (let i = 0; i < 3; i++) {
    const bz = n.z0 + 0.1 + i * 0.13
    const h = 0.17 + (i % 2) * 0.03
    r.cyl(g, 0.028, 0.03, h, x.bottle, 0.06, n.y0 + h / 2, bz, 16)
    r.cyl(g, 0.014, 0.016, 0.035, x.bottleCap, 0.06, n.y0 + h + 0.018, bz, 12)
  }
  // The linear drain along the built-out wall.
  r.span(g, x.drain, B + 0.02, B + 0.075, -0.005, -0.001, sh.z0 + 0.08, sh.z1 - 0.08)
  for (let z = sh.z0 + 0.1; z < sh.z1 - 0.1; z += 0.03) r.span(g, x.gap, B + 0.03, B + 0.065, -0.0045, -0.0005, z, z + 0.008)
  // The thermostat: a round plate with a temperature dial (its flow handle is live), on the wall.
  const tz = sh.door === 'z1' ? sh.z0 + 0.32 : sh.z1 - 0.32
  r.cyl(g, 0.075, 0.075, 0.01, st.metal, B + 0.005, 1.05, tz, 28).rotation.z = PI / 2
  r.cyl(g, 0.026, 0.03, 0.045, st.metal, B + 0.03, 1.05, tz - 0.035, 18).rotation.z = PI / 2
  // The hand shower on a slide rail, its hose looping to the outlet elbow.
  const rz = sh.door === 'z1' ? sh.z0 + 0.6 : sh.z1 - 0.6
  r.cyl(g, 0.011, 0.011, 0.95, st.metal, B + 0.04, 1.35, rz, 12)
  for (const y of [0.88, 1.82]) r.span(g, st.metal, B, B + 0.05, y - 0.012, y + 0.012, rz - 0.012, rz + 0.012)
  const hs = new Group()
  hs.position.set(B + 0.065, 1.55, rz)
  hs.rotation.z = 0.25
  g.add(hs)
  r.cyl(hs, 0.016, 0.014, 0.2, st.metal, 0, -0.07, 0, 14)
  r.cyl(hs, 0.045, 0.04, 0.03, st.metal, 0.02, 0.05, 0, 20).rotation.z = -PI / 2 + 0.25
  r.cyl(g, 0.014, 0.014, 0.04, st.metal, B + 0.02, 0.95, rz + 0.12, 12).rotation.z = PI / 2
  // The hose: down from the handset, a loop, and up into the elbow.
  r.cyl(g, 0.007, 0.007, 0.46, x.chrome, B + 0.045, 1.2, rz, 8)
  const loop = mesh(g, cached('jhose', () => new TorusGeometry(0.06, 0.007, 6, 18, PI).rotateZ(PI)), x.chrome, B + 0.045, 0.97, rz + 0.06)
  loop.rotation.y = PI / 2
  // The rain head, flush under the ceiling on a short arm: 300 mm square.
  const ru = Math.min(sh.x1 - 0.42, 0.62)
  r.cyl(g, 0.012, 0.012, 0.06, st.metal, ru, H - 0.03, zc, 10)
  r.span(g, st.metal, ru - 0.15, ru + 0.15, H - 0.072, H - 0.06, zc - 0.15, zc + 0.15)
  r.span(g, x.rubber, ru - 0.135, ru + 0.135, H - 0.0735, H - 0.072, zc - 0.135, zc + 0.135)
  // A floating stone bench where the shower is large enough for one.
  if (sh.bench) {
    const bz = sh.door === 'z1' ? sh.z0 : sh.z1
    const dir = sh.door === 'z1' ? 1 : -1
    r.span(g, st.top, B + 0.05, sh.x1 - 0.1, 0.42, 0.47, Math.min(bz, bz + dir * 0.38), Math.max(bz, bz + dir * 0.38))
  }
  // The fixed glass panel (its door is live) in a slim floor channel, its polished edges showing.
  const door = Math.min(0.7, (sh.z1 - sh.z0) * 0.55)
  const fz0 = sh.door === 'z0' ? sh.z0 + door + 0.004 : sh.z0
  const fz1 = sh.door === 'z0' ? sh.z1 : sh.z1 - door - 0.004
  r.span(g, x.screen, sh.x1 - 0.005, sh.x1 + 0.005, 0.012, 2.05, fz0, fz1)
  r.span(g, x.glassEdge, sh.x1 - 0.005, sh.x1 + 0.005, 0.012, 2.05, sh.door === 'z0' ? fz0 : fz1 - 0.003, sh.door === 'z0' ? fz0 + 0.003 : fz1)
  r.span(g, x.glassEdge, sh.x1 - 0.005, sh.x1 + 0.005, 2.047, 2.05, fz0, fz1)
  r.span(g, st.metal, sh.x1 - 0.012, sh.x1 + 0.012, 0, 0.022, fz0, fz1)
  r.span(g, st.metal, sh.x1 - 0.012, sh.x1 + 0.012, 0.02, 2.05, sh.door === 'z0' ? sh.z1 - 0.022 : sh.z0, sh.door === 'z0' ? sh.z1 : sh.z0 + 0.022)
  // The stabiliser bar from the panel's top to the back wall.
  const sz = (fz0 + fz1) / 2
  r.cyl(g, 0.009, 0.009, sh.x1 - B, st.metal, (sh.x1 + B) / 2, 2.0, sz, 10).rotation.z = PI / 2
}

/* ---------- the vanity ---------- */

export interface VanityGeom {
  f: Group
  L: number
  D: number
  basins: number[]
}
export function vanityBasins(s: JBathSpec) {
  const v = s.vanity
  const L = v.a1 - v.a0
  return v.basins === 2 ? [-L / 4, L / 4] : [0]
}

function vanity(r: Room, x: JBathFinishes, st: BathStyleSet, g: Object3D, s: JBathSpec, classic: boolean) {
  const v = s.vanity
  const L = v.a1 - v.a0
  const D = v.depth
  const f = wallFrame(g, s, v.wall, (v.a0 + v.a1) / 2)
  const basins = vanityBasins(s)
  const TOP = 0.86
  if (classic) {
    // A cream lacquer cabinet on a recessed plinth, its doors panelled and moulded, gilt knobs.
    r.span(f, st.trim, -L / 2 + 0.04, L / 2 - 0.04, 0, 0.1, 0.02, D - 0.07)
    r.span(f, st.cabinet, -L / 2, L / 2, 0.1, TOP - 0.04, 0.02, D - 0.03)
    for (const bx of basins) {
      const bw = (v.basins === 2 ? L / 2 : L) - 0.08
      // Two panelled doors under the drawer (the drawer itself is live).
      for (const side of [-1, 1]) {
        const c0 = bx + (side < 0 ? -bw / 2 : 0) + 0.012
        const c1 = c0 + bw / 2 - 0.024
        r.span(f, st.cabinet, c0, c1, 0.13, 0.6, D - 0.03, D - 0.015)
        for (const [a0, a1, y0, y1] of [[c0 + 0.05, c1 - 0.05, 0.18, 0.195], [c0 + 0.05, c1 - 0.05, 0.535, 0.55], [c0 + 0.05, c0 + 0.065, 0.18, 0.55], [c1 - 0.065, c1 - 0.05, 0.18, 0.55]])
          r.span(f, st.trim, a0, a1, y0, y1, D - 0.015, D - 0.007)
        r.bead(f, 0.014, st.metal, side < 0 ? c1 - 0.04 : c0 + 0.04, 0.52, D - 0.002)
      }
    }
    // The top: Calacatta with an eased front, the basins undermounted in oval cut-outs.
    const bz = D * 0.56
    const holes = basins.map((bx) => ellipse(bx, bz, 0.235, 0.17))
    slab(f, `${s.key}vtop`, [[-L / 2 - 0.015, 0], [L / 2 + 0.015, 0], [L / 2 + 0.015, D + 0.015], [-L / 2 - 0.015, D + 0.015]], holes, TOP - 0.04, TOP, st.top, 0.008)
    r.span(f, st.top, -L / 2 - 0.015, L / 2 + 0.015, TOP - 0.06, TOP - 0.04, D - 0.005, D + 0.022)
    for (const bx of basins) {
      const b = lathe(f, 'jbUnder', [[0, -0.16], [0.12, -0.155], [0.19, -0.12], [0.225, -0.06], [0.235, -0.005], [0.25, 0]], x.porcelain, bx, TOP - 0.04, bz, 36)
      b.scale.set(1, 1, 0.72)
      r.cyl(f, 0.018, 0.018, 0.005, st.metal, bx, TOP - 0.195, bz, 16)
      // The deck mixer: a swan-neck spout between two cross-handles (the handles are live).
      r.cyl(f, 0.022, 0.026, 0.04, st.metal, bx, TOP + 0.02, MIXER_Z, 18)
      r.cyl(f, 0.012, 0.014, 0.2, st.metal, bx, TOP + 0.13, MIXER_Z, 12)
      const R = (bz - MIXER_Z) / 2
      mesh(f, cached(`jneck${R.toFixed(3)}`, () => new TorusGeometry(R, 0.012, 8, 28, PI)), st.metal, bx, TOP + 0.23, MIXER_Z + R).rotation.y = -PI / 2
      r.cyl(f, 0.014, 0.012, 0.035, st.metal, bx, TOP + 0.215, bz, 12)
      for (const sx of [-0.13, 0.13]) r.cyl(f, 0.02, 0.024, 0.04, st.metal, bx + sx, TOP + 0.02, MIXER_Z, 16)
    }
    r.span(f, st.top, -L / 2, L / 2, TOP, TOP + 0.1, 0, 0.02)
    // The mirror: bevelled glass in a moulded gilt frame, one a basin; shaded sconces flank them.
    const mw = v.basins === 2 ? L / 2 - 0.42 : Math.min(L - 0.5, 0.95)
    for (const bx of basins) {
      const y0 = 1.02
      const y1 = Math.min(s.H - 0.3, 2.1)
      r.span(f, x.mirror, bx - mw / 2, bx + mw / 2, y0, y1, 0.02, 0.032)
      for (const [a0, a1, b0, b1] of [[bx - mw / 2 - 0.05, bx + mw / 2 + 0.05, y1, y1 + 0.05], [bx - mw / 2 - 0.05, bx + mw / 2 + 0.05, y0 - 0.05, y0], [bx - mw / 2 - 0.05, bx - mw / 2, y0, y1], [bx + mw / 2, bx + mw / 2 + 0.05, y0, y1]])
        r.span(f, st.metal, a0, a1, b0, b1, 0.02, 0.05)
      for (const [a0, a1, b0, b1] of [[bx - mw / 2 - 0.012, bx + mw / 2 + 0.012, y1 - 0.004, y1 + 0.012], [bx - mw / 2 - 0.012, bx + mw / 2 + 0.012, y0 - 0.012, y0 + 0.004]])
        r.span(f, st.metal, a0, a1, b0, b1, 0.05, 0.058)
      r.bead(f, 0.03, st.metal, bx, y1 + 0.07, 0.045)
    }
    for (const sx of sconceXs(s)) {
      r.span(f, st.metal, sx - 0.04, sx + 0.04, 1.5, 1.66, 0.02, 0.032)
      r.cyl(f, 0.008, 0.008, 0.12, st.metal, sx, 1.6, 0.09, 10).rotation.x = PI / 2
      r.cyl(f, 0.011, 0.011, 0.08, st.metal, sx, 1.66, 0.15, 10)
    }
  } else {
    // A floating smoked-oak case, its drawer fronts live, a lit toe under it; a stone top with a
    // vessel basin on it and a brass spout from the wall.
    r.span(f, st.cabinet, -L / 2, L / 2, 0.42, TOP - 0.04, 0.02, D - 0.03)
    r.span(f, st.trim, -L / 2 + 0.02, L / 2 - 0.02, 0.42, 0.44, 0.04, D - 0.05)
    r.span(f, st.top, -L / 2 - 0.01, L / 2 + 0.01, TOP - 0.04, TOP, 0, D + 0.01)
    r.span(f, st.top, -L / 2, L / 2, TOP, TOP + 0.08, 0, 0.02)
    for (const bx of basins) {
      const b = lathe(f, 'jbVessel', [[0, 0], [0.11, 0.004], [0.17, 0.03], [0.2, 0.08], [0.205, 0.13], [0.19, 0.13], [0.185, 0.085], [0.16, 0.04], [0.1, 0.022], [0, 0.026]], x.porcelain, bx, TOP, D * 0.52, 36)
      b.scale.set(1.15, 1, 0.82)
      // The wall spout: a slim brass bar from a square plate, over the bowl's centre.
      r.span(f, st.metal, bx - 0.04, bx + 0.04, 1.08, 1.16, 0.02, 0.03)
      r.span(f, st.metal, bx - 0.012, bx + 0.012, 1.11, 1.13, 0.03, D * 0.52 - 0.02)
    }
    // The mirror: frameless, lit from behind (its halo panel is live), a brass edge.
    const y0 = 1.0
    const y1 = Math.min(s.H - 0.32, 2.05)
    r.span(f, x.mirror, -L / 2 + 0.04, L / 2 - 0.04, y0, y1, 0.035, 0.045)
    r.span(f, st.metal, -L / 2 + 0.035, L / 2 - 0.035, y0 - 0.006, y0, 0.033, 0.046)
    r.span(f, x.gap, -L / 2 + 0.08, L / 2 - 0.08, y0 + 0.04, y1 - 0.04, 0.02, 0.035)
  }
  // On the top: an amenity tray, two folded hand towels, a bud vase.
  const ax = basins.length === 2 ? 0 : -L / 2 + 0.2 < basins[0] - 0.32 ? -L / 2 + 0.2 : L / 2 - 0.2
  r.span(f, st.metal, ax - 0.13, ax + 0.13, TOP, TOP + 0.012, 0.06, 0.24)
  for (let i = 0; i < 3; i++) {
    const h = 0.13 + (i % 2) * 0.03
    r.cyl(f, 0.022, 0.024, h, x.bottle, ax - 0.08 + i * 0.08, TOP + 0.012 + h / 2, 0.15, 14)
    r.cyl(f, 0.011, 0.013, 0.025, x.bottleCap, ax - 0.08 + i * 0.08, TOP + 0.012 + h + 0.0125, 0.15, 10)
  }
  const tx = basins.length === 2 ? L / 2 - 0.17 : L / 2 - 0.2 > basins[0] + 0.32 ? L / 2 - 0.2 : -L / 2 + 0.2
  if (Math.abs(tx - ax) > 0.25 && (basins.length === 1 || L / 4 - 0.25 > 0.12)) for (let i = 0; i < 2; i++) r.soft(f, 0.22, 0.04, 0.16, 0.012, st.towel, tx, TOP + 0.02 + i * 0.04, D - 0.15)
}

/** Where a classic vanity's sconces stand, in its wall frame. */
export function sconceXs(s: JBathSpec) {
  const L = s.vanity.a1 - s.vanity.a0
  return s.vanity.basins === 2 ? [-L / 2 + 0.08, 0, L / 2 - 0.08] : [-L / 2 + 0.1, L / 2 - 0.1]
}

/* ---------- the WC ---------- */

function wc(r: Room, x: JBathFinishes, st: BathStyleSet, g: Object3D, s: JBathSpec) {
  const f = wallFrame(g, s, s.wc.wall, s.wc.a)
  // The duct: stone-clad to 1.05 m, its top a shelf; the flush plate let into its face.
  r.span(f, st.wall, -0.42, 0.42, 0, 1.05, 0.02, 0.2)
  r.span(f, st.top, -0.44, 0.44, 1.05, 1.075, 0.02, 0.22)
  r.span(f, st.metal, -0.12, 0.12, 0.88, 1.0, 0.2, 0.207)
  r.span(f, x.gap, -0.004, 0.004, 0.89, 0.99, 0.2065, 0.208)
  // The pan, wall-hung: a rimless bowl in vitreous china.
  const pan = lathe(f, 'jbPan', [[0, 0], [0.12, 0.006], [0.165, 0.04], [0.18, 0.12], [0.182, 0.24], [0.178, 0.3], [0.17, 0.33], [0.13, 0.33], [0.1, 0.24], [0.05, 0.19], [0, 0.18]], x.porcelain, 0, 0.07, 0.47, 32)
  pan.scale.set(1, 1, 1.52)
  r.span(f, x.porcelain, -0.12, 0.12, 0.12, 0.38, 0.2, 0.26)
  // The seat (its lid is live) and the water standing in the bowl.
  mesh(f, cached('jseat', () => new TorusGeometry(0.15, 0.022, 10, 40).rotateX(PI / 2)), x.seat, 0, 0.412, 0.49).scale.set(1, 0.6, 1.42)
  const wd = r.cyl(f, 0.09, 0.09, 0.002, x.bowlWater, 0, 0.255, 0.5, 24)
  wd.scale.z = 1.3
  // A health faucet on the duct's side, its hose down to the angle valve; the paper on the other.
  r.span(f, st.metal, 0.42, 0.44, 0.62, 0.7, 0.12, 0.16)
  const hf = new Group()
  hf.position.set(0.455, 0.66, 0.14)
  hf.rotation.z = -0.15
  f.add(hf)
  r.cyl(hf, 0.013, 0.016, 0.13, st.metal, 0, -0.01, 0, 12)
  r.cyl(hf, 0.019, 0.016, 0.03, st.metal, 0, 0.065, 0, 12)
  r.cyl(f, 0.006, 0.006, 0.36, x.chrome, 0.455, 0.42, 0.14, 8)
  r.cyl(f, 0.018, 0.018, 0.04, st.metal, 0.44, 0.24, 0.12, 12).rotation.z = PI / 2
  r.span(f, st.metal, -0.445, -0.42, 0.66, 0.68, 0.06, 0.2)
  r.cyl(f, 0.006, 0.006, 0.14, st.metal, -0.465, 0.64, 0.13, 8).rotation.x = PI / 2
  r.cyl(f, 0.055, 0.055, 0.11, x.porcelain, -0.475, 0.6, 0.13, 20).rotation.x = PI / 2
  // A spare roll and a small orchid on the shelf.
  r.cyl(f, 0.055, 0.055, 0.1, x.porcelain, -0.3, 1.125, 0.12, 20)
  // A reed diffuser: a squat glass bottle, a few dark reeds fanned out of it.
  r.cyl(f, 0.04, 0.045, 0.09, x.bottle, 0.28, 1.12, 0.11, 18)
  for (let i = 0; i < 5; i++) {
    const reed = r.cyl(f, 0.0025, 0.0025, 0.26, x.bottleCap, 0.28 + (i - 2) * 0.02, 1.27, 0.11 + ((i % 2) - 0.5) * 0.02, 5)
    reed.rotation.z = (i - 2) * 0.12
  }}

/* ---------- the towel rail and the robe ---------- */

function towels(r: Room, x: JBathFinishes, st: BathStyleSet, g: Object3D, s: JBathSpec) {
  const f = wallFrame(g, s, s.towel.wall, s.towel.a)
  // A heated ladder rail: two uprights on stand-offs, five bars.
  for (const sx of [-0.24, 0.24]) {
    r.cyl(f, 0.014, 0.014, 1.0, st.metal, sx, 0.78, 0.07, 14)
    for (const y of [0.32, 1.24]) r.cyl(f, 0.01, 0.01, 0.07, st.metal, sx, y, 0.035, 8).rotation.x = PI / 2
  }
  for (const y of [0.36, 0.58, 0.8, 1.02, 1.24]) r.cyl(f, 0.01, 0.01, 0.48, st.metal, 0, y, 0.07, 10).rotation.z = PI / 2
  // A bath sheet folded over the top bar, a hand towel over a lower one.
  r.soft(f, 0.42, 0.5, 0.022, 0.01, st.towel, 0, 1.0, 0.094)
  r.soft(f, 0.42, 0.42, 0.022, 0.01, st.towel, 0, 1.04, 0.046)
  r.cyl(f, 0.024, 0.024, 0.42, st.towel, 0, 1.255, 0.07, 14).rotation.z = PI / 2
  r.soft(f, 0.32, 0.26, 0.018, 0.008, st.towel, 0, 0.46, 0.09)
  r.cyl(f, 0.018, 0.018, 0.32, st.towel, 0, 0.59, 0.07, 12).rotation.z = PI / 2
  const rf = wallFrame(g, s, s.robe.wall, s.robe.a)
  // Two robe hooks, a white robe hanging from one.
  for (const sx of [-0.12, 0.12]) {
    r.cyl(rf, 0.018, 0.018, 0.012, st.metal, sx, 1.7, 0.026, 14).rotation.x = PI / 2
    r.cyl(rf, 0.008, 0.008, 0.06, st.metal, sx, 1.72, 0.05, 10).rotation.x = PI / 2 - 0.5
  }
  r.soft(rf, 0.46, 0.92, 0.11, 0.05, x.robe, -0.12, 1.2, 0.09)
  r.soft(rf, 0.3, 0.14, 0.13, 0.06, x.robe, -0.12, 1.62, 0.085)
  r.soft(rf, 0.5, 0.05, 0.13, 0.02, x.robe, -0.12, 1.12, 0.1)
  r.soft(rf, 0.08, 0.36, 0.03, 0.012, x.robe, -0.2, 0.96, 0.15)
}

/** Builds the bathroom's static fabric into `g` (the bath frame). */
export function buildJBath(r: Room, x: JBathFinishes, g: Object3D, s: JBathSpec) {
  const classic = s.style === 'classic'
  const st = classic ? x.classic : x.taupe
  walls(r, st, g, s, classic)
  floorAndCeiling(r, x, st, g, s)
  trims(r, st, x, g, s)
  if (s.partition) {
    const p = s.partition
    r.span(g, st.wall, p.x0, p.x1, 0, s.H, p.z0, p.z1)
    r.span(g, st.top, p.x1 - 0.004, p.x1 + 0.004, 0, s.H, p.z0 - 0.004, p.z1 + 0.004)
  }
  whirlpool(r, x, st, g, s, classic)
  shower(r, x, st, g, s)
  vanity(r, x, st, g, s, classic)
  wc(r, x, st, g, s)
  towels(r, x, st, g, s)
}

/* ---------- each room's spec, resolved against its own layout ---------- */

/**
 * The bath frame for a Premium Room with Jacuzzi: x = v − bath.v0 (towards the closet, where the
 * door is), z = bath.u1 − u (from the bedroom wall back to the corridor). A rotation, not a mirror.
 */
export function premiumJFrame(b: { u0: number; u1: number; v0: number; v1: number }) {
  return new Matrix4().set(0, 0, -1, b.u1, 0, 1, 0, 0, 1, 0, 0, b.v0, 0, 0, 0, 1)
}
export function premiumJSpec(base: JBathSpec, b: { u0: number; u1: number; v0: number; v1: number }, bd: { u0: number; u1: number; h: number }): JBathSpec {
  const X = b.v1 - b.v0
  const Z = b.u1 - b.u0
  return { ...base, X, Z, outline: [[0, 0], [X, 0], [X, Z], [0, Z]], door: { ...base.door, z0: b.u1 - bd.u1, z1: b.u1 - bd.u0, h: bd.h } }
}

/** A Luxury Suite's bath frame: a translation to the bathroom's corner. */
export function luxuryJFrame(b: { u0: number; v0: number }) {
  return new Matrix4().makeTranslation(b.u0, 0, b.v0)
}
export function luxuryJSpec(base: JBathSpec, b: { u0: number; u1: number; v0: number; v1: number }, bd: { v0: number; v1: number; h: number }, outline: [number, number][]): JBathSpec {
  const pts = outline.map(([u, v]) => [u - b.u0, v - b.v0] as [number, number])
  const rect = pts.length === 4
  return {
    ...base,
    key: `${base.key}${pts.length}${pts[pts.length - 1][1].toFixed(2)}`,
    X: b.u1 - b.u0,
    Z: rect ? b.v1 - b.v0 : base.Z,
    outline: pts,
    door: { ...base.door, z0: bd.v0 - b.v0, z1: bd.v1 - b.v0, h: bd.h },
  }
}
