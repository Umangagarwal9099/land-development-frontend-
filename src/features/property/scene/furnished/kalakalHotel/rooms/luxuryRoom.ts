import {
  BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, OctahedronGeometry, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3,
  type Material, type Object3D,
} from 'three'
import type { Room } from './parts'
import type { LuxuryFinishes } from './luxuryFinishes'
import type { LuxuryLayout } from './luxuryPlan'
import { seeded, spray } from './premiumRoom'

/*
 * One Luxury Suite with Jacuzzi — the bedroom, and the reserved bathroom shell — rebuilt against
 * the client's reference photograph (see ./luxuryPlan.ts for the reading of it). Built in the
 * room's own (u, y, v) frame, flat into the template, on the shared palette, casting no shadow;
 * ./luxury.ts merges it to a mesh a material.
 *
 * What makes it read as real rather than modelled:
 *   · tufting is geometry — a displaced surface pulled in at every button, creased between them,
 *     with the buttons — on the headboard, the bench and the ottoman;
 *   · the bedding is cloth — it lies over the mattress, rolls over its edges and falls in folds
 *     that deepen towards the hem;
 *   · legs are swept, swelling at the knee and narrowing at the ankle;
 *   · the plaster is carved, in relief maps, wherever the reference is carved;
 *   · the crystal is faceted and dense, and every piece on the floor has a soft contact shadow.
 */

const PI = Math.PI
type F = LuxuryFinishes
type L = LuxuryLayout
type V3 = [number, number, number]

/* ---------- geometry cache and small makers ---------- */

const geos = new Map<string, BufferGeometry>()
export const cached = (key: string, make: () => BufferGeometry) => {
  let g = geos.get(key)
  if (!g) geos.set(key, (g = make()))
  return g
}
export function add(p: Object3D, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}
export function group(p: Object3D, x: number, y: number, z: number, ry = 0) {
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  p.add(g)
  return g
}
export const lathe = (p: Object3D, key: string, prof: [number, number][], mat: Material, x: number, y: number, z: number, seg = 28) =>
  add(p, cached(`la${key}`, () => new LatheGeometry(prof.map(([a, b]) => new Vector2(a, b)), seg)), mat, x, y, z)
export const torus = (p: Object3D, R: number, tube: number, mat: Material, x: number, y: number, z: number, seg = 48, arc = PI * 2) =>
  add(p, cached(`to${R}|${tube}|${seg}|${arc}`, () => new TorusGeometry(R, tube, 8, seg, arc)), mat, x, y, z)
export const oct = () => cached('oct', () => new OctahedronGeometry(1, 0))

/** Builds an indexed grid surface from a point function over (i, j). */
export function grid(nx: number, ny: number, at: (i: number, j: number) => { p: V3; uv: [number, number] }, flip = false) {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const q = at(i, j)
      pos.push(...q.p)
      uv.push(...q.uv)
    }
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i
      const b = a + nx + 1
      if (flip) idx.push(a, b, a + 1, b, b + 1, a + 1)
      else idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * A swept solid: a round section carried along a smooth curve, its radius varying along it — a
 * cabriole leg, a scroll arm, a chandelier arm, a carved frame moulding.
 */
export function sweep(p: Object3D, key: string, pts: V3[], radius: (t: number) => number, mat: Material, seg = 32, sides = 10) {
  const geo = cached(`sw${key}`, () => {
    const curve = new CatmullRomCurve3(pts.map(([a, b, c]) => new Vector3(a, b, c)))
    const frames = curve.computeFrenetFrames(seg, false)
    const len = curve.getLength()
    const pos: number[] = []
    const nor: number[] = []
    const uv: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= seg; i++) {
      const t = i / seg
      const c = curve.getPointAt(t)
      const r = radius(t)
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * PI * 2
        const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).add(frames.binormals[i].clone().multiplyScalar(Math.sin(a)))
        pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r)
        nor.push(n.x, n.y, n.z)
        uv.push((j / sides) * 2 * PI * r, t * len)
      }
    }
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < sides; j++) {
        const a = i * (sides + 1) + j
        const b = a + sides + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    return g
  })
  return add(p, geo, mat)
}

/** A carved gilt cabriole leg of height `h`, its knee turned out towards (dx, dz). */
function cabriole(p: Object3D, f: F, x: number, z: number, h: number, dx: number, dz: number, k = 1) {
  const g = group(p, x, 0, z, Math.atan2(dx, dz))
  sweep(g, `cab${h.toFixed(3)}|${k}`, [[0, h, -0.01 * k], [0, h * 0.86, 0.035 * k], [0, h * 0.62, 0.02 * k], [0, h * 0.3, -0.012 * k], [0, h * 0.08, 0.0], [0, 0.015, 0.03 * k]],
    (t) => k * (t < 0.15 ? 0.026 + t * 0.06 : t < 0.75 ? 0.035 - (t - 0.15) * 0.032 : 0.016 + (t - 0.75) * 0.03), f.gilt, 28, 10)
  add(g, cached('kneeleaf', () => new SphereGeometry(1, 10, 8)), f.giltCarved, 0, h * 0.84, 0.05 * k).scale.set(0.022 * k, 0.04 * k, 0.012 * k)
  torus(g, 0.014 * k, 0.007 * k, f.gilt, 0, 0.018, 0.04 * k, 12)
}

/** A soft contact shadow on the floor under a piece, `w × d`, centred (u, v). */
export function contact(g: Object3D, mat: Material, u: number, v: number, w: number, d: number, ry = 0) {
  const m = add(g, cached('contact', () => new PlaneGeometry(1, 1).rotateX(-PI / 2)), mat, u, 0.019, v)
  m.scale.set(w, 1, d)
  m.rotation.y = ry
  return m
}

/* ---------- deep-buttoned upholstery ---------- */

/**
 * A deep-buttoned (capitonné) surface over x ∈ [−half, half], y from `y0` up to `top(x)`: pillowed
 * diamonds `sx` wide and `sy` high, creased along the lines between buttons, pulled in at each
 * button, easing to nothing at the edges. z is out of the panel.
 */
export function buttoned(p: Object3D, buttonMat: Material, key: string, half: number, y0: number, top: (x: number) => number, sx: number, sy: number, depth: number, mat: Material) {
  const frac = (a: number) => a - Math.floor(a)
  const nx = Math.ceil((half * 2) / 0.016)
  const ny = Math.ceil((top(0) - y0) / 0.016)
  const geo = cached(`tuft${key}`, () => grid(nx, ny, (i, j) => {
    const x = -half + (2 * half * i) / nx
    const t = top(x)
    const y = y0 + ((t - y0) * j) / ny
    const pp = x / sx
    const q = (y - y0) / sy
    const pillow = Math.sqrt(Math.max(0, Math.sin(PI * frac(pp + q)) * Math.sin(PI * frac(pp - q))))
    const edge = Math.min(half - Math.abs(x), y - y0, t - y)
    const e = Math.min(1, Math.max(0, edge / 0.07))
    return { p: [x, y, depth * (0.28 + 0.72 * pillow) * e * e * (3 - 2 * e)], uv: [x, y] }
  }))
  add(p, geo, mat)
  // Buttons at the crossings: rows every sy/2, alternate rows offset by sx/2.
  const bead = cached('button', () => new LatheGeometry([new Vector2(0, 0), new Vector2(0.011, 0), new Vector2(0.012, 0.004), new Vector2(0.008, 0.008), new Vector2(0, 0.009)], 10).rotateX(PI / 2))
  for (let k = 0; ; k++) {
    const y = y0 + (k * sy) / 2
    if (y > top(0)) break
    for (let j = -40; j <= 40; j++) {
      const x = (j + (k % 2) * 0.5) * sx
      if (Math.abs(x) > half - 0.08 || y < y0 + 0.08 || y > top(x) - 0.08) continue
      add(p, bead, buttonMat, x, y, depth * 0.28 + 0.002)
    }
  }
}

/* ---------- cloth ---------- */

/**
 * Cloth laid over a box: across x it lies flat over `w`, rolls over the edges on radius `r` and
 * falls `drop` down each side, for `len` along z. The fall gathers into folds that deepen towards
 * the hem; the top carries soft wrinkles. UVs in metres (across the cloth, along it).
 */
export function drapeOver(key: string, w: number, r: number, drop: number, len: number, folds: number, amp: number, swapUV = false) {
  return cached(`dr${key}`, () => {
    const arc = (PI / 2) * r
    const total = 2 * drop + 2 * arc + w
    const ns = 80
    const nz = Math.max(10, Math.round(len / 0.04))
    return grid(ns, nz, (i, j) => {
      const z = (len * j) / nz
      const s = (total * i) / ns
      let x: number
      let y: number
      let out = 0
      let hang = 0
      if (s < drop) {
        hang = (drop - s) / drop
        x = -w / 2 - r
        y = -r - (drop - s)
        out = -1
      } else if (s < drop + arc) {
        const a = (s - drop) / r
        x = -w / 2 - r * Math.cos(a)
        y = -r + r * Math.sin(a)
      } else if (s < drop + arc + w) {
        x = -w / 2 + (s - drop - arc)
        y = 0.005 * Math.sin(z * 9 + x * 5) * Math.sin(x * 3.1)
      } else if (s < drop + 2 * arc + w) {
        const a = (s - drop - arc - w) / r
        x = w / 2 + r * Math.sin(a)
        y = r * Math.cos(a) - r
      } else {
        hang = (s - (drop + 2 * arc + w)) / drop
        x = w / 2 + r
        y = -r - (s - (drop + 2 * arc + w))
        out = 1
      }
      if (out !== 0) {
        const fold = Math.sin((z / len) * folds * PI * 2 + out) * 0.5 + 0.5
        x += out * amp * hang * (0.3 + fold)
        y += 0.012 * hang * Math.sin((z / len) * folds * PI * 2 + 1.3)
      }
      return { p: [x, y, z], uv: swapUV ? [z, s] : [s, z] }
    }, true)
  })
}

/** Cloth falling over an edge: rolling over radius `r` from the top (z = 0) and dropping `drop`. */
export function fall(key: string, width: number, r: number, drop: number, folds: number, amp: number) {
  return cached(`fa${key}`, () => {
    const arc = (PI / 2) * r
    const total = arc + drop
    const nx = Math.max(16, Math.round(width / 0.03))
    return grid(nx, 24, (i, j) => {
      const s = (total * j) / 24
      const x = -width / 2 + (width * i) / nx
      let y: number
      let z: number
      let hang = 0
      if (s < arc) {
        const a = s / r
        z = r * Math.sin(a)
        y = r * Math.cos(a) - r
      } else {
        hang = (s - arc) / drop
        z = r
        y = -r - (s - arc)
      }
      z += amp * hang * (0.8 + 0.5 * Math.sin((x / width) * folds * PI * 2))
      return { p: [x, y, z], uv: [x, s] }
    })
  })
}

/* ---------- pillows ---------- */

/** A filled pillow: square-faced, full in the middle, pinched at seams and corners; piped if asked. */
export function pillow(p: Object3D, pipeMat: Material, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number, tilt: number, piping = false) {
  const geo = cached(`pl${w}|${h}|${d}`, () => {
    const g = new SphereGeometry(1, 32, 24)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i)
      const ny = pos.getY(i)
      const nz = pos.getZ(i)
      const sx = Math.sign(nx) * Math.abs(nx) ** 0.3
      const sy = Math.sign(ny) * Math.abs(ny) ** 0.3
      const full = 0.16 + 0.84 * (1 - sx ** 4) * (1 - sy ** 4)
      pos.setXYZ(i, (sx * w) / 2, (sy * h) / 2, (nz * d * full) / 2)
    }
    g.computeVertexNormals()
    return g
  })
  const pg = group(p, x, y, z)
  pg.rotation.x = tilt
  add(pg, geo, mat)
  if (piping) {
    const a = w / 2 - 0.025
    const b = h / 2 - 0.025
    sweep(pg, `pipe${w}|${h}`, [[-a, -b, 0], [0, -b - 0.004, 0], [a, -b, 0], [a + 0.004, 0, 0], [a, b, 0], [0, b + 0.004, 0], [-a, b, 0], [-a - 0.004, 0, 0], [-a, -b + 0.001, 0]], () => 0.007, pipeMat, 64, 6)
  }
  return pg
}

/* ---------- walls ---------- */

/**
 * A wall seen from the room: `along` is the axis it runs on, `at` the coordinate of its face,
 * `into` the direction (±1) out of it into the room. `put` places a box by its extent along the
 * wall, its height, and how far it stands out from the face.
 */
export interface Wall { along: 'u' | 'v'; at: number; into: 1 | -1 }
export function put(r: Room, g: Object3D, wall: Wall, mat: Material, a0: number, a1: number, y0: number, y1: number, d0: number, d1: number, fit = false) {
  const p0 = wall.at + wall.into * d0
  const p1 = wall.at + wall.into * d1
  const lo = Math.min(p0, p1)
  const hi = Math.max(p0, p1)
  if (fit) return wall.along === 'u' ? r.panel(g, mat, a0, a1, y0, y1, lo, hi) : r.panel(g, mat, lo, hi, y0, y1, a0, a1)
  return wall.along === 'u' ? r.span(g, mat, a0, a1, y0, y1, lo, hi) : r.span(g, mat, lo, hi, y0, y1, a0, a1)
}

/** The skirting and the dado rail along a wall. */
function lowerMouldings(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, l: L) {
  const S = l.S
  put(r, g, w, f.moulding, a0, a1, 0, S.skirt, 0, 0.022)
  put(r, g, w, f.moulding, a0, a1, S.skirt - 0.035, S.skirt, 0, 0.034)
  put(r, g, w, f.moulding, a0, a1, S.dado - 0.035, S.dado + 0.03, 0, 0.032)
  put(r, g, w, f.moulding, a0, a1, S.dado - 0.05, S.dado - 0.035, 0, 0.018)
}

/** The entablature along a wall: an architrave fillet, the carved frieze, dentils, the cornice. */
function upperMouldings(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, l: L) {
  const S = l.S
  const fy = S.frieze
  put(r, g, w, f.moulding, a0, a1, fy - 0.06, fy, 0, 0.03)
  put(r, g, w, f.frieze, a0, a1, fy, fy + 0.2, 0, 0.022)
  put(r, g, w, f.moulding, a0, a1, fy + 0.2, fy + 0.24, 0, 0.05)
  for (let a = a0 + 0.02; a < a1 - 0.04; a += 0.065) put(r, g, w, f.moulding, a, a + 0.035, fy + 0.24, fy + 0.3, 0, 0.075)
  put(r, g, w, f.moulding, a0, a1, fy + 0.3, fy + 0.34, 0, 0.11)
  put(r, g, w, f.moulding, a0, a1, fy + 0.34, fy + 0.4, 0, 0.15)
  put(r, g, w, f.moulding, a0, a1, fy + 0.4, S.tray, 0, 0.18)
}

/** A moulded panel with carved rosette corner blocks and an inner bead. */
function wallPanel(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, y0: number, y1: number) {
  const b = 0.04
  put(r, g, w, f.moulding, a0, a1, y1 - b, y1, 0, 0.018)
  put(r, g, w, f.moulding, a0, a1, y0, y0 + b, 0, 0.018)
  put(r, g, w, f.moulding, a0, a0 + b, y0, y1, 0, 0.018)
  put(r, g, w, f.moulding, a1 - b, a1, y0, y1, 0, 0.018)
  const i = 0.07
  put(r, g, w, f.moulding, a0 + i, a1 - i, y1 - i - 0.012, y1 - i, 0, 0.008)
  put(r, g, w, f.moulding, a0 + i, a1 - i, y0 + i, y0 + i + 0.012, 0, 0.008)
  put(r, g, w, f.moulding, a0 + i, a0 + i + 0.012, y0 + i, y1 - i, 0, 0.008)
  put(r, g, w, f.moulding, a1 - i - 0.012, a1 - i, y0 + i, y1 - i, 0, 0.008)
  for (const [a, y] of [[a0, y0], [a1 - 0.075, y0], [a0, y1 - 0.075], [a1 - 0.075, y1 - 0.075]]) put(r, g, w, f.rosette, a, a + 0.075, y, y + 0.075, 0, 0.022, true)
}

/** Runs panels along a wall between `from` and `to`, leaving out the spans in `skip`. */
function panels(r: Room, f: F, g: Object3D, w: Wall, from: number, to: number, skip: [number, number][], l: L, upper = true) {
  const S = l.S
  let cur = from
  const segs: [number, number][] = []
  for (const [a, b] of [...skip].sort((x, y) => x[0] - y[0])) {
    if (a > cur) segs.push([cur, a])
    cur = Math.max(cur, b)
  }
  if (to > cur) segs.push([cur, to])
  for (const [a, b] of segs) {
    if (b - a < 0.5) continue
    const n = Math.max(1, Math.round((b - a) / 1.25))
    const pw = (b - a) / n
    for (let i = 0; i < n; i++) {
      const p0 = a + i * pw + 0.13
      const p1 = a + (i + 1) * pw - 0.13
      wallPanel(r, f, g, w, p0, p1, S.skirt + 0.12, S.dado - 0.12)
      if (upper) wallPanel(r, f, g, w, p0, p1, S.dado + 0.2, S.frieze - 0.22)
    }
  }
}

/** A pilaster: base, a shaft carrying a carved arabesque panel, a leafy capital, a frieze block. */
function pilaster(r: Room, f: F, g: Object3D, w: Wall, a: number, l: L) {
  const S = l.S
  const hw = 0.17
  put(r, g, w, f.moulding, a - hw - 0.035, a + hw + 0.035, 0, S.skirt + 0.1, 0, 0.065)
  put(r, g, w, f.moulding, a - hw, a + hw, S.skirt + 0.1, S.frieze - 0.26, 0, 0.045)
  put(r, g, w, f.arabesque, a - hw + 0.045, a + hw - 0.045, S.skirt + 0.2, S.frieze - 0.36, 0.045, 0.05, true)
  put(r, g, w, f.capital, a - hw - 0.03, a + hw + 0.03, S.frieze - 0.26, S.frieze - 0.06, 0, 0.07, true)
  put(r, g, w, f.moulding, a - hw - 0.05, a + hw + 0.05, S.frieze - 0.06, S.frieze, 0, 0.085)
  put(r, g, w, f.frieze, a - hw - 0.04, a + hw + 0.04, S.frieze, S.frieze + 0.2, 0, 0.07)
}

/** A doorway: panelled leaves, gilt handles, an architrave, a carved overdoor. */
function doorway(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, h: number, leaves: number) {
  const lw = (a1 - a0) / leaves
  for (let k = 0; k < leaves; k++) {
    const c0 = a0 + k * lw
    const c1 = c0 + lw
    put(r, g, w, f.moulding, c0 + 0.004, c1 - 0.004, 0.005, h - 0.005, -0.02, 0.025)
    for (const [y0, y1] of [[0.2, 0.95], [1.12, h - 0.22]]) wallPanel(r, f, g, { ...w, at: w.at + w.into * 0.025 }, c0 + 0.09, c1 - 0.09, y0, y1)
    const hx = leaves === 2 ? (k === 0 ? c1 - 0.07 : c0 + 0.07) : c1 - 0.1
    put(r, g, w, f.gilt, hx - 0.018, hx + 0.018, 0.98, 1.16, 0.025, 0.035)
    put(r, g, w, f.gilt, hx - 0.008, hx + 0.008, 1.03, 1.05, 0.035, 0.085)
  }
  put(r, g, w, f.moulding, a0 - 0.11, a0, 0, h + 0.11, 0, 0.045)
  put(r, g, w, f.moulding, a1, a1 + 0.11, 0, h + 0.11, 0, 0.045)
  put(r, g, w, f.moulding, a0 - 0.11, a1 + 0.11, h, h + 0.11, 0, 0.045)
  put(r, g, w, f.frieze, a0 - 0.13, a1 + 0.13, h + 0.11, h + 0.27, 0, 0.03)
  put(r, g, w, f.moulding, a0 - 0.2, a1 + 0.2, h + 0.27, h + 0.32, 0, 0.12)
  put(r, g, w, f.moulding, a0 - 0.18, a1 + 0.18, h + 0.32, h + 0.36, 0, 0.09)
  put(r, g, w, f.rosette, (a0 + a1) / 2 - 0.09, (a0 + a1) / 2 + 0.09, h + 0.12, h + 0.27, 0.03, 0.04, true)
}

/* ---------- the shell ---------- */

function shell(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const t = l.wallT
  const b = l.bath
  const door = l.door
  const top = S.ceiling
  const bf = b.u1 + t
  const bs = b.v0 - t

  r.span(g, f.floor, b.u1, S.u1 + 0.04, -0.02, 0, S.v0, S.v1)
  r.span(g, f.floor, S.u0, b.u1, -0.02, 0, S.v0, bs)
  r.span(g, f.d.stoneDark, 0, l.depth, -0.06, -0.02, 0, l.width)

  r.span(g, f.wall, 0, S.u0, 0, top, 0, door.v0)
  r.span(g, f.wall, 0, S.u0, 0, top, door.v1, l.width)
  r.span(g, f.wall, 0, S.u0, door.h, top, door.v0, door.v1)
  r.span(g, f.wall, 0, l.depth, 0, top, 0, S.v0)
  r.span(g, f.wall, 0, l.depth, 0, top, S.v1, l.width)
  const bd = l.bathDoor
  r.span(g, f.wall, S.u0, bf, 0, top, bs, b.v0)
  r.span(g, f.wall, b.u1, bf, 0, top, b.v0, bd.v0)
  r.span(g, f.wall, b.u1, bf, 0, top, bd.v1, S.v1)
  r.span(g, f.wall, b.u1, bf, bd.h, top, bd.v0, bd.v1)

  const W = {
    v0: { along: 'u', at: S.v0, into: 1 } as Wall,
    v1: { along: 'u', at: S.v1, into: -1 } as Wall,
    u0: { along: 'v', at: S.u0, into: 1 } as Wall,
    bath: { along: 'v', at: bf, into: 1 } as Wall,
    side: { along: 'u', at: bs, into: -1 } as Wall,
  }
  lowerMouldings(r, f, g, W.v0, S.u0, S.u1, l)
  lowerMouldings(r, f, g, W.v1, bf, S.u1, l)
  lowerMouldings(r, f, g, W.u0, S.v0, door.v0 - 0.11, l)
  lowerMouldings(r, f, g, W.u0, door.v1 + 0.11, bs, l)
  lowerMouldings(r, f, g, W.bath, bs, bd.v0 - 0.11, l)
  lowerMouldings(r, f, g, W.bath, bd.v1 + 0.11, S.v1, l)
  lowerMouldings(r, f, g, W.side, S.u0, bf, l)
  upperMouldings(r, f, g, W.v0, S.u0, S.u1, l)
  upperMouldings(r, f, g, W.v1, bf, S.u1, l)
  upperMouldings(r, f, g, W.u0, S.v0, bs, l)
  upperMouldings(r, f, g, W.bath, bs, S.v1, l)
  upperMouldings(r, f, g, W.side, S.u0, bf, l)

  doorway(r, f, g, W.u0, door.v0, door.v1, door.h, 2)
  doorway(r, f, g, W.bath, bd.v0, bd.v1, bd.h, 0)

  const pv0 = l.pilasters.v0
  const pv1 = l.pilasters.v1
  for (const a of pv0) pilaster(r, f, g, W.v0, a, l)
  for (const a of pv1) pilaster(r, f, g, W.v1, a, l)
  const pil = (a: number): [number, number] => [a - 0.25, a + 0.25]
  const bedSpan: [number, number] = [l.uc - 2.12, l.uc + 2.12]
  const pictSpan: [number, number] = [0.15, 2.15]
  const consSpan: [number, number] = [l.console.u0 - 0.15, l.console.u1 + 0.15]
  panels(r, f, g, W.v0, S.u0, S.u1, [pil(pv0[0]), pil(pv0[1]), bedSpan, pictSpan, consSpan], l)
  for (const sp of [bedSpan, pictSpan, consSpan]) panels(r, f, g, W.v0, sp[0], sp[1], [pil(pv0[0]), pil(pv0[1])], l, false)
  panels(r, f, g, W.v1, bf, S.u1, [pil(pv1[0]), pil(pv1[1])], l)
  panels(r, f, g, W.u0, S.v0, door.v0 - 0.3, [], l)
  panels(r, f, g, W.u0, door.v1 + 0.3, bs, [], l)
  panels(r, f, g, W.side, S.u0, bf, [], l)
  panels(r, f, g, W.bath, bs, bd.v0 - 0.3, [], l)
  panels(r, f, g, W.bath, bd.v1 + 0.3, S.v1, [], l)

  ceiling(r, f, g, l)
}

/** The ceiling: the field at the cornice, a lit, carved dome, a medallion, the chandelier. */
function ceiling(r: Room, f: F, g: Object3D, l: L, outline?: [number, number][], lights?: [number, number][]) {
  const S = l.S
  const H = S.tray
  const kk = l.key
  const dm = l.dome
  const ring = (rad: number, seg = 96) => Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * PI * 2
    return [dm.u + Math.cos(a) * rad, dm.v + Math.sin(a) * rad] as [number, number]
  })
  const b = l.bath
  const bf = b.u1 + l.wallT
  const bs = b.v0 - l.wallT
  r.plate(g, outline ?? [[bf, S.v0], [S.u1, S.v0], [S.u1, S.v1], [bf, S.v1], [bf, bs], [S.u0, bs], [S.u0, S.v0]], [ring(dm.r)], H, f.ceiling)
  // The rim: a carved ring, the lit cove behind it, the carved border band, then the dome.
  const rimY = H + 0.07
  r.ribbon(g, ring(dm.r), H, rimY, f.domeFace)
  torus(g, dm.r + 0.02, 0.035, f.moulding, dm.u, H - 0.01, dm.v, 128).rotation.x = PI / 2
  r.ribbon(g, ring(dm.r - 0.01), H + 0.01, rimY - 0.005, f.led)
  const ornament = (r0: number, r1: number, key: string, y: number) => {
    const geo = cached(key, () => grid(180, 1, (i, j) => {
      const a = (i / 180) * PI * 2
      const rr = j ? r0 : r1
      return { p: [Math.cos(a) * rr, 0, Math.sin(a) * rr], uv: [a * (r0 + r1) / 2, j * (r1 - r0)] }
    }))
    return add(g, geo, f.friezeRing, dm.u, y, dm.v)
  }
  const band = cached(`domeband${kk}${dm.r}`, () => {
    const r0 = dm.r - 0.26
    const r1 = dm.r
    return grid(160, 1, (i, j) => {
      const a = (i / 160) * PI * 2
      const rr = j ? r0 : r1
      return { p: [Math.cos(a) * rr, 0, Math.sin(a) * rr], uv: [a * (r0 + r1) / 2, j * 0.26] }
    })
  })
  add(g, band, f.friezeRing, dm.u, rimY, dm.v)
  torus(g, dm.r - 0.27, 0.025, f.moulding, dm.u, rimY - 0.005, dm.v, 128).rotation.x = PI / 2
  // The outer ring, out on the flat ceiling: a carved band between two mouldings.
  ornament(dm.r + 0.14, dm.r + 0.46, `domeouter${kk}${dm.r}`, H - 0.012)
  for (const rr of [dm.r + 0.12, dm.r + 0.48]) torus(g, rr, 0.028, f.moulding, dm.u, H - 0.022, dm.v, 128).rotation.x = PI / 2
  const capR = dm.r - 0.28
  const prof: Vector2[] = []
  for (let i = 0; i <= 14; i++) {
    const tt = i / 14
    prof.push(new Vector2(capR * (1 - tt), rimY + (S.ceiling - 0.01 - rimY) * Math.sin((tt * PI) / 2)))
  }
  add(g, cached(`dome${kk}${capR}`, () => new LatheGeometry(prof, 96)), f.domeFace, dm.u, 0, dm.v)
  add(g, cached('medallion', () => new PlaneGeometry(1.3, 1.3).rotateX(PI / 2)), f.medallion, dm.u, S.ceiling - 0.012, dm.v)
  torus(g, 0.66, 0.025, f.moulding, dm.u, S.ceiling - 0.02, dm.v, 96).rotation.x = PI / 2
  for (const [u, v] of lights ?? [[1.3, 1.1], [1.3, 6.6], [7.9, 1.1], [7.9, 10.5], [5.6, 10.5], [8.1, 3.0], [8.1, 8.5], [5.2, 8.6], [2.2, 3.6]]) {
    r.cyl(g, 0.034, 0.034, 0.01, f.downlight, u, H - 0.008, v, 12)
    r.cyl(g, 0.046, 0.046, 0.012, f.gilt, u, H - 0.004, v, 12)
  }
  chandelier(r, f, g, l)
}

/* ---------- the crystal chandelier ---------- */

function chandelier(r: Room, f: F, g: Object3D, l: L) {
  const { u, v } = l.dome
  const y0 = l.chandelier.y
  const top = l.S.ceiling - 0.03
  const rand = seeded(77)
  const drop = (x: number, y: number, z: number, s: number, long = 1) => add(g, oct(), f.crystal, x, y, z).scale.set(s, s * long, s * 0.7)

  lathe(g, 'chcanopy', [[0, 0], [0.14, 0], [0.12, 0.05], [0.04, 0.08], [0, 0.08]], f.gilt, u, top - 0.08, v, 28)
  const crownY = y0 + 0.84
  for (let y = crownY + 0.05, k = 0; y < top - 0.08; y += 0.045, k++) {
    const link = torus(g, 0.016, 0.004, f.gilt, u, y, v, 12)
    link.scale.set(1, 1.6, 1)
    link.rotation.y = k % 2 ? PI / 2 : 0
  }
  torus(g, 0.23, 0.012, f.gilt, u, crownY, v, 40).rotation.x = PI / 2
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * PI * 2
    drop(u + Math.cos(a) * 0.23, crownY + 0.05, v + Math.sin(a) * 0.23, 0.012, 3)
  }
  lathe(g, 'chstem', [[0, 0], [0.05, 0.02], [0.07, 0.07], [0.04, 0.12], [0.03, 0.24], [0.05, 0.32], [0.03, 0.44], [0.025, 0.64], [0.04, 0.72], [0.02, 0.84], [0, 0.84]], f.gilt, u, y0, v, 20)
  for (const [y, rr] of [[0.2, 0.055], [0.54, 0.045]] as const) lathe(g, `chball${rr}`, [[0, 0], [rr, rr * 0.5], [rr * 1.1, rr], [rr, rr * 1.5], [0, rr * 2]], f.crystal, u, y0 + y, v, 16)

  const tiers: [number, number, number][] = [[0.50, y0 + 0.24, 12], [0.355, y0 + 0.47, 8], [0.215, y0 + 0.68, 6]]
  for (const [R, y, n] of tiers) {
    torus(g, R * 0.5, 0.012, f.gilt, u, y - 0.04, v, 40).rotation.x = PI / 2
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2
      const arm = group(g, u, y, v, -a)
      sweep(arm, `charm${R}`, [[0.03, -0.02, 0], [R * 0.35, -0.1, 0], [R * 0.8, -0.07, 0], [R, 0.02, 0], [R, 0.05, 0]], (tt) => 0.008 - tt * 0.003, f.gilt, 20, 8)
      const cx = u + Math.cos(a) * R
      const cz = v + Math.sin(a) * R
      lathe(g, 'bobeche', [[0, 0], [0.012, 0], [0.045, 0.012], [0.05, 0.02], [0.04, 0.022], [0, 0.02]], f.crystal, cx, y + 0.05, cz, 12)
      lathe(g, 'cup2', [[0, 0], [0.02, 0], [0.026, 0.03], [0.022, 0.035], [0, 0.035]], f.gilt, cx, y + 0.07, cz, 12)
      r.cyl(g, 0.011, 0.011, 0.11, f.porcelain, cx, y + 0.16, cz, 10)
      add(g, oct(), f.bulb, cx, y + 0.235, cz).scale.set(0.012, 0.024, 0.012)
      for (let k = 0; k < 3; k++) drop(cx, y + 0.02 - k * 0.03, cz, 0.008)
      drop(cx, y - 0.1, cz, 0.012, 2.6)
      const na = a + (2 * PI) / n
      for (let k = 1; k < 9; k++) {
        const tt = k / 9
        const aa = a + (na - a) * tt
        drop(u + Math.cos(aa) * R * 0.97, y + 0.035 - Math.sin(tt * PI) * 0.09, v + Math.sin(aa) * R * 0.97, 0.009)
      }
      for (let k = 1; k < 7; k++) {
        const tt = k / 7
        const rr = R * (1 - tt * 0.6)
        drop(u + Math.cos(a) * rr, y - 0.03 - Math.sin(tt * PI) * 0.12, v + Math.sin(a) * rr, 0.008)
      }
    }
  }
  // The waterfall of drops from the crown, swelling over the tiers and drawing in to the bowl.
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * PI * 2 + rand() * 0.05
    for (let k = 0; k < 11; k++) {
      const tt = k / 10
      const R = 0.22 + 0.26 * Math.sin(tt * PI * 0.8) - 0.1 * tt
      drop(u + Math.cos(a) * R, crownY - 0.06 - tt * 0.78, v + Math.sin(a) * R, 0.0105 + rand() * 0.004, 1.3)
    }
  }
  lathe(g, 'chbowl', [[0, 0], [0.1, 0.025], [0.19, 0.08], [0.21, 0.115], [0.195, 0.125], [0, 0.1]], f.gilt, u, y0 - 0.05, v, 32)
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * PI * 2
    drop(u + Math.cos(a) * 0.195, y0 - 0.05, v + Math.sin(a) * 0.195, 0.011, 2.4)
  }
  lathe(g, 'chfinial', [[0, 0], [0.03, 0.03], [0.04, 0.07], [0.02, 0.12], [0, 0.14]], f.crystal, u, y0 - 0.19, v, 12)
}

/* ---------- the glass wall and its silk ---------- */

/** A swag across a window head: silk hanging in a deep curve between its ends, in folds. */
export function swag(p: Object3D, mat: Material, x: number, v0: number, v1: number, yTop: number, drop: number, key: string) {
  const geo = cached(`swag${key}`, () => grid(28, 12, (i, j) => {
    const s = i / 28
    const t = j / 12
    const bottom = yTop - 0.05 - drop * Math.sin(s * PI)
    const y = yTop - t * (yTop - bottom)
    const belly = 0.12 * Math.sin(t * PI) * Math.sin(s * PI)
    const pleat = 0.018 * Math.sin(t * PI * 5) * Math.sin(s * PI)
    const vv = v0 + (v1 - v0) * s
    return { p: [-(belly + pleat), y, vv], uv: [vv, y] }
  }, true))
  return add(p, geo, mat, x, 0, 0)
}

/** A tail (jabot) cascading beside a swag: pleated, its hem rising diagonally. */
export function tail(p: Object3D, mat: Material, x: number, v: number, dir: 1 | -1, yTop: number, len: number, key: string) {
  const geo = cached(`tail${key}`, () => grid(12, 16, (i, j) => {
    const s = i / 12
    const t = j / 16
    const y = yTop - t * len * (1 - 0.6 * s)
    const z = s * 0.42
    return { p: [-0.035 * Math.abs(Math.sin(s * PI * 3)) - 0.02, y, z], uv: [z, y] }
  }))
  const m = add(p, geo, mat, x, 0, v)
  if (dir < 0) m.scale.z = -1
  return m
}

/** A full drape: deep pleats from the heading, gathered to a tie-back, flaring to pool on the floor. */
export function fullDrape(p: Object3D, mat: Material, x: number, vOuter: number, width: number, dir: 1 | -1, yTop: number, tie: number, key: string) {
  const geo = cached(`fd${key}`, () => grid(30, 26, (i, j) => {
    const s = i / 30
    const y = yTop - (yTop + 0.06) * (j / 26)
    const above = y > tie
    const pinch = Math.min(1, Math.abs(y - tie) / (above ? yTop - tie : tie + 0.06))
    const w = width * (0.3 + 0.7 * Math.pow(pinch, above ? 0.9 : 0.6))
    const pool = y < 0.04 ? (0.04 - y) * 2.5 : 0
    const fold = 0.05 * Math.sin(s * PI * 7) * (0.35 + 0.65 * pinch)
    return { p: [fold - 0.05 * (1 - pinch) - pool, Math.max(0.004, y), vOuter + dir * w * s], uv: [s * width * 2.2, y] }
  }, true))
  return add(p, geo, mat, x, 0, 0)
}

function glassWall(r: Room, f: F, g: Object3D, l: L, backdrop = true) {
  const S = l.S
  const u = S.u1
  const deep = l.depth
  const W: Wall = { along: 'v', at: u, into: -1 }
  if (backdrop) r.panel(g, f.terrace, u + 0.12, u + 0.14, -0.3, S.tray + 0.4, -0.3, l.width + 0.3)
  let w0 = 0
  const gaps: [number, number][] = []
  for (const w of l.windows) {
    r.span(g, f.wall, u, deep, 0, S.ceiling, w0, w.v - w.w / 2)
    gaps.push([Math.max(S.v0, w0), w.v - w.w / 2 - 0.12])
    w0 = w.v + w.w / 2
  }
  r.span(g, f.wall, u, deep, 0, S.ceiling, w0, l.width)
  gaps.push([w0 + 0.12, S.v1])
  for (const [a, b] of gaps) lowerMouldings(r, f, g, W, a, b, l)
  upperMouldings(r, f, g, W, S.v0, S.v1, l)

  const yTop = S.frieze - 0.08
  for (const w of l.windows) {
    const half = w.w / 2
    const rad = half
    const spring = w.top - rad
    const v0 = w.v - half
    const v1 = w.v + half
    const head = group(g, deep, 0, 0, -PI / 2)
    add(head, cached(`spandrel${l.key}|${w.v}|${w.w}|${w.top}`, () => {
      const sh = new Shape()
      sh.moveTo(v0, spring)
      sh.lineTo(v0, S.ceiling)
      sh.lineTo(v1, S.ceiling)
      sh.lineTo(v1, spring)
      sh.absarc(w.v, spring, rad, 0, PI, false)
      return new ExtrudeGeometry(sh, { depth: deep - u, bevelEnabled: false, curveSegments: 32 })
    }), f.wall)
    // Architrave following the arch, a keystone at its crown.
    r.span(g, f.moulding, u - 0.05, u + 0.02, 0, spring, v0 - 0.09, v0)
    r.span(g, f.moulding, u - 0.05, u + 0.02, 0, spring, v1, v1 + 0.09)
    const arch = torus(g, rad + 0.045, 0.045, f.moulding, u - 0.01, spring, w.v, 40, PI)
    arch.rotation.y = PI / 2
    // Glass and white glazing: leaves, bars, the sunburst fanlight.
    r.span(g, f.moulding, u - 0.02, u + 0.1, 0, 0.035, v0, v1)
    r.span(g, f.glass, u + 0.06, u + 0.07, 0.035, w.top, v0, v1)
    const leaves = w.w > 1.5 ? 2 : 1
    const stile = (a: number, b: number) => r.span(g, f.moulding, u + 0.035, u + 0.075, 0.035, spring, a, b)
    stile(v0, v0 + 0.07)
    stile(v1 - 0.07, v1)
    if (leaves === 2) stile(w.v - 0.04, w.v + 0.04)
    r.span(g, f.moulding, u + 0.035, u + 0.075, 0.035, 0.18, v0, v1)
    r.span(g, f.moulding, u + 0.03, u + 0.08, spring - 0.04, spring, v0, v1)
    for (let k = 1; k < 4; k++) {
      const y = 0.18 + ((spring - 0.22) * k) / 4
      r.span(g, f.moulding, u + 0.045, u + 0.065, y - 0.014, y + 0.014, v0, v1)
    }
    for (let k = 1; k < 2 * leaves; k++) {
      if (leaves === 2 && k === 2) continue
      const vv = v0 + (k * w.w) / (2 * leaves)
      r.span(g, f.moulding, u + 0.045, u + 0.065, 0.18, spring, vv - 0.012, vv + 0.012)
    }
    for (let k = 1; k < 6; k++) {
      const a = (k / 6) * PI
      const bar = r.box(g, 0.02, rad - 0.04, 0.02, f.moulding, u + 0.055, spring + (Math.sin(a) * (rad - 0.04)) / 2, w.v - (Math.cos(a) * (rad - 0.04)) / 2)
      bar.rotation.x = PI / 2 - a
    }
    torus(g, rad * 0.35, 0.012, f.moulding, u + 0.055, spring, w.v, 24, PI).rotation.y = PI / 2
    // The silk: a carved gilt pelmet, two swags with tails, full drapes tied back and pooled, sheers.
    const dv0 = v0 - 0.5
    const dv1 = v1 + 0.5
    put(r, g, W, f.giltCarved, dv0, dv1, yTop - 0.06, yTop + 0.02, 0.2, 0.25)
    swag(g, f.drape, u - 0.21, dv0 + 0.08, w.v + 0.12, yTop, 0.42, `a${l.key}|${w.w}|${w.v}`)
    swag(g, f.drape, u - 0.24, w.v - 0.12, dv1 - 0.08, yTop, 0.42, `b${l.key}|${w.w}|${w.v}`)
    tail(g, f.drape, u - 0.23, dv0 + 0.02, 1, yTop, 1.0, `t${l.key}|${w.w}`)
    tail(g, f.drape, u - 0.23, dv1 - 0.02, -1, yTop, 1.0, `t${l.key}|${w.w}`)
    fullDrape(g, f.drape, u - 0.17, dv0, 0.78, 1, yTop - 0.02, 1.08, `L${l.key}|${w.w}|${w.v}`)
    fullDrape(g, f.drape, u - 0.17, dv1, 0.78, -1, yTop - 0.02, 1.08, `R${l.key}|${w.w}|${w.v}`)
    r.drape(g, u - 0.06, v0 + 0.02, v0 + 0.26, 0.01, spring + rad * 0.5, 5, 0.02, f.sheer)
    r.drape(g, u - 0.06, v1 - 0.26, v1 - 0.02, 0.01, spring + rad * 0.5, 5, 0.02, f.sheer)
    for (const [tv, side] of [[dv0 + 0.32, 'l'], [dv1 - 0.32, 'r']] as const) {
      sweep(g, `tieband${l.key}${side}${w.w}|${w.v}`, [[u - 0.2, 1.08, tv - 0.18], [u - 0.27, 1.06, tv], [u - 0.2, 1.08, tv + 0.18]], () => 0.022, f.drape, 12, 8)
      lathe(g, 'tassel', [[0, 0], [0.03, 0.02], [0.035, 0.09], [0.015, 0.13], [0.02, 0.15], [0, 0.17]], f.gilt, u - 0.28, 0.86, tv, 14)
    }
  }
}

/* ---------- the bed ---------- */

/** The headboard's camel-backed top line: high at the centre, easing down to the shoulders. */
export const headTop = (half: number, y1: number, crest: number) => (x: number) => {
  const t = Math.min(1, Math.abs(x) / half)
  return y1 + (crest - y1) * Math.pow(1 - t * t, 1.5) - 0.06 * Math.pow(t, 8)
}

/** A bell shade in pleated ivory silk, glowing. */
function pleatedShade(g: Object3D, f: F, x: number, y: number, z: number) {
  const geo = cached('pleated', () => {
    const lg = new LatheGeometry([new Vector2(0.22, 0), new Vector2(0.2, 0.08), new Vector2(0.15, 0.22), new Vector2(0.12, 0.28), new Vector2(0.115, 0.28), new Vector2(0.21, 0.002)], 96)
    const pos = lg.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i)
      const vz = pos.getZ(i)
      const k = 1 + 0.025 * Math.abs(Math.sin(Math.atan2(vz, vx) * 24))
      pos.setX(i, vx * k)
      pos.setZ(i, vz * k)
    }
    lg.computeVertexNormals()
    return lg
  })
  return add(g, geo, f.shade, x, y, z)
}

/** A great arrangement of white blooms and leaves in a porcelain urn. */
function bouquet(r: Room, f: F, g: Object3D, u: number, y: number, v: number, size: number, seed: number) {
  lathe(g, `urn${size}`, [[0, 0], [0.07 * size, 0], [0.05 * size, 0.06 * size], [0.11 * size, 0.18 * size], [0.12 * size, 0.28 * size], [0.08 * size, 0.34 * size], [0.11 * size, 0.38 * size], [0, 0.38 * size]], f.porcelain, u, y, v, 28)
  const rand = seeded(seed)
  const topY = y + 0.38 * size
  const n = Math.round(40 * size)
  for (let i = 0; i < n; i++) {
    const a = rand() * PI * 2
    const d = Math.sqrt(rand()) * 0.26 * size
    const by = topY + 0.05 * size + (0.26 * size - d) * 0.7 + rand() * 0.03
    const bu = u + Math.cos(a) * d
    const bv = v + Math.sin(a) * d
    r.bead(g, 0.04 * Math.sqrt(size), f.petal, bu, by, bv).scale.set(1, 0.8, 1)
    r.bead(g, 0.026 * Math.sqrt(size), f.petal, bu + 0.01, by + 0.02, bv - 0.01)
  }
  for (let k = 0; k < Math.round(14 * size); k++) spray(g, f.p, (k % 2) as 0 | 1, 0.18 * size, 0.3 * size, u, topY, v, k * 0.45, 0.85 + (k % 3) * 0.25)
}

function bed(r: Room, f: F, g: Object3D, l: L) {
  const B = l.bed
  const hd = B.head
  const S = l.S
  const uc = l.uc
  const len = B.length
  const fr = B.frame
  const m = B.mattress
  // The bed's own frame: x across it (along u), z from the headboard down the bed (along v).
  const bg = group(g, uc, 0, S.v0 + 0.06)

  // The headboard: a backing, the deep-buttoned face, a carved gilt frame along its top and down
  // its sides, turned gilt posts with finials, a carved crest.
  const top = headTop(hd.half, hd.y1, hd.crest)
  add(bg, cached('headback', () => {
    const sh = new Shape()
    sh.moveTo(-hd.half, hd.y0)
    for (let i = 0; i <= 40; i++) {
      const x = -hd.half + (2 * hd.half * i) / 40
      sh.lineTo(x, top(x))
    }
    sh.lineTo(hd.half, hd.y0)
    sh.lineTo(-hd.half, hd.y0)
    return new ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 })
  }), f.velvet, 0, 0, -0.01)
  const face = group(bg, 0, 0, 0.05)
  buttoned(face, f.velvet, 'head', hd.half - 0.04, hd.y0 + 0.02, (x) => top(x) - 0.04, 0.2, 0.26, hd.depth, f.velvet)
  const rim: V3[] = []
  for (let i = 0; i <= 30; i++) {
    const x = -hd.half + (2 * hd.half * i) / 30
    rim.push([x, top(x) + 0.008, 0.06])
  }
  sweep(bg, 'headrim', rim, () => 0.03, f.giltCarved, 90, 10)
  sweep(bg, 'headrim2', rim.map(([x, y, z]) => [x, y - 0.045, z + 0.03] as V3), () => 0.011, f.gilt, 90, 8)
  for (const s of [-1, 1]) {
    sweep(bg, `headside${s}`, [[s * hd.half, hd.y0 - 0.05, 0.06], [s * hd.half, (hd.y0 + top(s * hd.half)) / 2, 0.065], [s * hd.half, top(s * hd.half), 0.06]], () => 0.03, f.giltCarved, 16, 10)
    lathe(bg, 'post', [[0, 0], [0.045, 0], [0.05, 0.06], [0.035, 0.12], [0.04, 0.5], [0.03, 0.9], [0.045, 1.2], [0.035, 1.35], [0, 1.35]], f.gilt, s * (hd.half + 0.05), 0, 0.05, 16)
    lathe(bg, 'finial', [[0, 0], [0.05, 0], [0.055, 0.03], [0.035, 0.06], [0.06, 0.11], [0.04, 0.17], [0.012, 0.22], [0, 0.25]], f.gilt, s * (hd.half + 0.05), 1.35, 0.05, 16)
  }
  const crest = group(bg, 0, hd.crest, 0.08)
  add(crest, cached('cartouche', () => new SphereGeometry(1, 24, 16)), f.gilt, 0, 0.1, 0).scale.set(0.115, 0.11, 0.03)
  torus(crest, 0.13, 0.014, f.gilt, 0, 0.1, 0.0, 32).scale.set(1, 0.92, 1)
  for (const s of [-1, 1]) {
    sweep(crest, `crestS${s}`, [[0, 0.02, 0], [s * 0.12, 0.12, 0], [s * 0.26, 0.04, 0], [s * 0.36, -0.03, 0], [s * 0.3, -0.06, 0]], (t) => 0.02 - t * 0.012, f.gilt, 24, 8)
    torus(crest, 0.03, 0.009, f.gilt, s * 0.3, -0.03, 0, 16)
  }
  lathe(crest, 'crestTop', [[0, 0], [0.04, 0.02], [0.05, 0.08], [0.02, 0.14], [0, 0.18]], f.gilt, 0, 0.18, 0, 14)

  // The base: an upholstered rail with a carved gilt band, on short cabriole feet.
  const z0 = 0.1
  const z1 = z0 + len
  r.soft(bg, fr.half * 2, fr.h - 0.12, len, 0.05, f.damask, 0, 0.12 + (fr.h - 0.12) / 2, (z0 + z1) / 2)
  r.span(bg, f.giltCarved, -fr.half - 0.012, fr.half + 0.012, 0.15, 0.22, z1 - 0.01, z1 + 0.012)
  for (const s of [-1, 1]) r.span(bg, f.giltCarved, s * fr.half - 0.012, s * fr.half + 0.012, 0.15, 0.22, z0, z1)
  for (const [x, z] of [[-fr.half + 0.07, z1 - 0.07], [fr.half - 0.07, z1 - 0.07], [-fr.half + 0.07, z0 + 0.07], [fr.half - 0.07, z0 + 0.07]]) cabriole(bg, f, x, z, 0.13, Math.sign(x), z > 1 ? 1 : -1, 0.8)
  // Mattress; the duvet laid over it, its foot rolled over; the turned-down sheet; the runner.
  r.soft(bg, m.half * 2, m.top - fr.h, len - 0.06, 0.07, f.silk, 0, (fr.h + m.top) / 2, (z0 + z1) / 2)
  const dz0 = z0 + 0.55
  add(bg, drapeOver('duvet', m.half * 2 - 0.08, 0.08, 0.34, z1 - dz0 + 0.02, 7, 0.03), f.silk, 0, m.top + 0.045, dz0)
  add(bg, fall('duvetFoot', m.half * 2 + 0.06, 0.08, 0.34, 6, 0.025), f.silk, 0, m.top + 0.045, z1 - 0.06)
  add(bg, drapeOver('turn', m.half * 2 - 0.06, 0.085, 0.24, 0.36, 5, 0.02), f.embroidered, 0, m.top + 0.07, dz0 - 0.02)
  add(bg, drapeOver('runner', m.half * 2 + 0.06, 0.09, 0.62, 0.62, 4, 0.04), f.runnerBand, 0, m.top + 0.085, z1 - 0.88)

  // Pillows in three rows: piped Euro shams, standards, then cushions, and a bolster.
  const pz = 0.34
  for (const s of [-1, 1]) {
    pillow(bg, f.gilt, 0.70, 0.66, 0.24, f.silk, s * 0.49, m.top + 0.35, pz, 0.26, true)
    pillow(bg, f.gilt, 0.66, 0.46, 0.2, f.silkWarm, s * 0.47, m.top + 0.25, pz + 0.26, 0.3, true)
  }
  pillow(bg, f.gilt, 0.56, 0.36, 0.18, f.silkWarm, 0, m.top + 0.21, pz + 0.46, 0.22, true)
  contact(g, f.contact, uc, S.v0 + 0.06 + z0 + len / 2, fr.half * 2 + 0.5, len + 0.4)

  // Nightstands: black lacquer chests of three drawers with carved gilt mounts, on cabriole feet.
  for (const [i, s] of l.stands.entries()) {
    const u0 = s.uc - s.w / 2
    const u1 = s.uc + s.w / 2
    const v0 = S.v0 + 0.03
    const v1 = v0 + s.d
    r.soft(g, s.w, s.h - 0.14, s.d, 0.02, f.lacquer, s.uc, 0.14 + (s.h - 0.14) / 2, (v0 + v1) / 2)
    r.span(g, f.marbleTop, u0 - 0.02, u1 + 0.02, s.h - 0.03, s.h, v0 - 0.01, v1 + 0.02)
    r.span(g, f.giltCarved, u0 - 0.005, u1 + 0.005, s.h - 0.06, s.h - 0.03, v1 - 0.004, v1 + 0.012)
    r.span(g, f.giltCarved, u0 + 0.02, u1 - 0.02, 0.1, 0.15, v1 - 0.004, v1 + 0.008)
    for (let k = 0; k < 3; k++) {
      const y = 0.22 + k * 0.145
      r.span(g, f.gilt, u0 + 0.04, u1 - 0.04, y - 0.062, y - 0.056, v1, v1 + 0.006)
      r.panel(g, f.giltRosette, s.uc - 0.035, s.uc + 0.035, y - 0.02, y + 0.05, v1, v1 + 0.014)
      torus(g, 0.032, 0.005, f.gilt, s.uc, y - 0.01, v1 + 0.02, 18).scale.set(1, 0.55, 1)
    }
    for (const x of [u0 + 0.06, u1 - 0.06]) for (const z of [v0 + 0.06, v1 - 0.06]) cabriole(g, f, x, z, 0.14, x < s.uc ? -1 : 1, z < v0 + 0.2 ? -1 : 1, 0.8)
    contact(g, f.contact, s.uc, (v0 + v1) / 2, s.w + 0.3, s.d + 0.3)
    const lu = s.uc + (i === 0 ? -0.1 : 0.1)
    const lv = v0 + s.d * 0.45
    lathe(g, 'lfoot2', [[0, 0], [0.09, 0], [0.09, 0.025], [0.06, 0.04], [0.045, 0.08], [0, 0.08]], f.gilt, lu, s.h, lv, 24)
    lathe(g, 'lurn2', [[0, 0], [0.05, 0], [0.1, 0.06], [0.13, 0.17], [0.11, 0.29], [0.055, 0.34], [0.045, 0.38], [0, 0.38]], f.porcelain, lu, s.h + 0.08, lv, 32)
    for (const s2 of [-1, 1]) torus(g, 0.03, 0.007, f.gilt, lu + s2 * 0.12, s.h + 0.32, lv, 12).rotation.y = PI / 2
    lathe(g, 'lneck', [[0, 0], [0.03, 0], [0.02, 0.05], [0.012, 0.12], [0, 0.12]], f.gilt, lu, s.h + 0.46, lv, 12)
    pleatedShade(g, f, lu, s.h + 0.54, lv)
    if (i === 0) {
      const pf = r.at(s.uc + 0.2, v1 - 0.13, -0.35, s.h)
      r.box(pf, 0.13, 0.17, 0.015, f.gilt, 0, 0.085, 0)
      r.box(pf, 0.095, 0.13, 0.004, f.paintingPortrait, 0, 0.085, 0.009)
    } else bouquet(r, f, g, s.uc - 0.2, s.h, v1 - 0.16, 0.42, 3)
  }

  // The bench: deep-buttoned ivory velvet on a carved gilt rail and cabriole legs.
  const bn = l.bench
  const bc = (bn.v0 + bn.v1) / 2
  const bw = bn.v1 - bn.v0
  const seat = group(g, uc, bn.h - 0.08, bc)
  seat.rotation.x = -PI / 2
  r.soft(seat, bn.half * 2, bw, 0.08, 0.03, f.velvet, 0, 0, -0.02)
  buttoned(seat, f.velvet, 'bench', bn.half - 0.02, -bw / 2 + 0.02, () => bw / 2 - 0.02, 0.2, 0.26, 0.07, f.velvet)
  r.span(g, f.giltCarved, uc - bn.half, uc + bn.half, bn.h - 0.2, bn.h - 0.13, bn.v0 - 0.005, bn.v0 + 0.01)
  r.span(g, f.giltCarved, uc - bn.half, uc + bn.half, bn.h - 0.2, bn.h - 0.13, bn.v1 - 0.01, bn.v1 + 0.005)
  for (const s of [-1, 1]) r.span(g, f.giltCarved, uc + s * bn.half - 0.012, uc + s * bn.half + 0.012, bn.h - 0.2, bn.h - 0.13, bn.v0, bn.v1)
  for (const s of [-1, 1]) for (const t of [-1, 1]) cabriole(g, f, uc + s * (bn.half - 0.06), bc + t * (bw / 2 - 0.06), bn.h - 0.17, s, t)
  contact(g, f.contact, uc, bc, bn.half * 2 + 0.3, bw + 0.3)

  r.panel(g, f.rug, l.rug.u0, l.rug.u1, 0.002, 0.016, l.rug.v0, l.rug.v1)
  r.panel(g, f.rug, l.rug2.u0, l.rug2.u1, 0.002, 0.014, l.rug2.v0, l.rug2.v1)
}

/* ---------- pictures, sconces, console, commode ---------- */

/** A carved gilt frame: a broad carved bar, a sight edge, carved corner and crest cartouches. */
function giltFrame(r: Room, f: F, g: Object3D, u: number, y: number, w: number, h: number, art: Material, depth = 0.08) {
  const bar = 0.12
  for (const [a0, a1, b0, b1] of [[u - w / 2 - bar, u + w / 2 + bar, y + h / 2, y + h / 2 + bar], [u - w / 2 - bar, u + w / 2 + bar, y - h / 2 - bar, y - h / 2], [u - w / 2 - bar, u - w / 2, y - h / 2, y + h / 2], [u + w / 2, u + w / 2 + bar, y - h / 2, y + h / 2]] as const)
    r.span(g, f.giltCarved, a0, a1, b0, b1, 0.01, depth)
  for (const [a0, a1, b0, b1] of [[u - w / 2 - 0.02, u + w / 2 + 0.02, y + h / 2, y + h / 2 + 0.02], [u - w / 2 - 0.02, u + w / 2 + 0.02, y - h / 2 - 0.02, y - h / 2], [u - w / 2 - 0.02, u - w / 2, y - h / 2, y + h / 2], [u + w / 2, u + w / 2 + 0.02, y - h / 2, y + h / 2]] as const)
    r.span(g, f.giltDark, a0, a1, b0, b1, 0.01, depth + 0.012)
  for (const [cu, cy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) r.panel(g, f.giltRosette, u + cu * (w / 2 + bar / 2) - 0.09, u + cu * (w / 2 + bar / 2) + 0.09, y + cy * (h / 2 + bar / 2) - 0.09, y + cy * (h / 2 + bar / 2) + 0.09, depth - 0.01, depth + 0.012)
  r.panel(g, f.giltRosette, u - 0.14, u + 0.14, y + h / 2 + bar - 0.06, y + h / 2 + bar + 0.12, depth - 0.005, depth + 0.015)
  r.panel(g, art, u - w / 2, u + w / 2, y - h / 2, y + h / 2, 0.012, 0.03)
}

/** A gilt candelabra sconce: a carved back plate, three scrolled arms, candles, lit bulbs. */
function sconce(r: Room, f: F, g: Object3D, u: number, y: number, face: number, dir: 1 | -1 = 1) {
  const sg = group(g, u, y, face, dir < 0 ? PI : 0)
  r.panel(sg, f.giltRosette, -0.06, 0.06, -0.14, 0.14, 0.0, 0.025)
  for (const [ax, rise] of [[-1, 0], [0, 0.1], [1, 0]] as const) {
    sweep(sg, `sca${ax}`, [[0, -0.05, 0.02], [ax * 0.05, -0.08, 0.08], [ax * 0.14, -0.02, 0.13], [ax * 0.16, 0.06 + rise, 0.13]], (t) => 0.009 - t * 0.003, f.gilt, 16, 8)
    lathe(sg, 'scup', [[0, 0], [0.012, 0], [0.04, 0.02], [0.036, 0.03], [0, 0.03]], f.gilt, ax * 0.16, 0.06 + rise, 0.13, 14)
    r.cyl(sg, 0.011, 0.011, 0.13, f.porcelain, ax * 0.16, 0.155 + rise, 0.13, 10)
    add(sg, oct(), f.bulb, ax * 0.16, 0.235 + rise, 0.13).scale.set(0.012, 0.026, 0.012)
    add(sg, oct(), f.crystal, ax * 0.16, 0.0 + rise, 0.13).scale.set(0.009, 0.024, 0.007)
  }
}

function furnishings(r: Room, f: F, g: Object3D, l: L) {
  pictureSet(r, f, g, l, l.S.v0)
  consoleSet(r, f, g, l, l.S.v0)
  commodeSet(r, f, g, l, l.S.v1)
}

/** The great painting between its sconces, on a wall at v = wv facing +v. */
function pictureSet(r: Room, f: F, g: Object3D, l: L, wv: number) {
  const p = l.painting
  giltFrame(r, f, group(g, 0, 0, wv), p.u, p.y, p.w, p.h, f.paintingGroup)
  for (const su of l.sconces) sconce(r, f, g, su, p.y - 0.1, wv)
}

/** The console, its lamp and books, the portrait and its sconce, on a wall at v = wv facing +v. */
function consoleSet(r: Room, f: F, g: Object3D, l: L, wv: number) {
  const S = l.S
  // The console by the glass, its lamp, and the portrait over it.
  const c = l.console
  const cu = (c.u0 + c.u1) / 2
  r.span(g, f.marbleTop, c.u0, c.u1, c.h - 0.03, c.h, wv, wv + c.d)
  r.span(g, f.giltCarved, c.u0 + 0.02, c.u1 - 0.02, c.h - 0.14, c.h - 0.03, wv + c.d - 0.03, wv + c.d - 0.01)
  for (const x of [c.u0 + 0.07, c.u1 - 0.07]) cabriole(g, f, x, wv + c.d - 0.08, c.h - 0.05, x < cu ? -1 : 1, 1, 1.4)
  contact(g, f.contact, cu, wv + c.d / 2, c.u1 - c.u0 + 0.3, c.d + 0.3)
  lathe(g, 'clamp', [[0, 0], [0.07, 0], [0.09, 0.1], [0.07, 0.24], [0.035, 0.3], [0, 0.3]], f.porcelain, cu - 0.24, c.h, wv + 0.2, 24)
  lathe(g, 'cneck', [[0, 0], [0.02, 0], [0.012, 0.12], [0, 0.12]], f.gilt, cu - 0.24, c.h + 0.3, wv + 0.2, 10)
  pleatedShade(g, f, cu - 0.24, c.h + 0.4, wv + 0.2).scale.set(0.75, 0.75, 0.75)
  r.books(g, cu + 0.18, wv + 0.2, c.h, 3)
  const sp = l.smallPainting
  giltFrame(r, f, group(g, 0, 0, wv), sp.u, sp.y, sp.w, sp.h, f.paintingPortrait, 0.06)
  const sconceOffset = sp.w / 2 + 0.35
  const rightSconceU = sp.u + sconceOffset
  const sconceU = l.pilasters.v0.some((u) => Math.abs(u - rightSconceU) < 0.4) || S.u1 - rightSconceU < 0.38
    ? sp.u - sconceOffset
    : rightSconceU
  sconce(r, f, g, sconceU, sp.y - 0.1, wv)

}

/** The commode and its arrangement, against a wall at v = wv facing −v. */
function commodeSet(r: Room, f: F, g: Object3D, l: L, wv: number) {
  // The commode: black lacquer, carved gilt mounts and apron, a marble top, a great arrangement.
  const cm = l.commode
  const mu = (cm.u0 + cm.u1) / 2
  const front = wv - cm.d
  r.soft(g, cm.u1 - cm.u0, cm.h - 0.16, cm.d, 0.05, f.lacquer, mu, 0.16 + (cm.h - 0.16) / 2, wv - cm.d / 2)
  for (let k = 0; k < 3; k++) {
    const y = 0.3 + k * 0.22
    r.span(g, f.gilt, cm.u0 + 0.06, cm.u1 - 0.06, y - 0.095, y - 0.088, front - 0.006, front)
    for (const du of [-0.42, 0.42]) {
      r.panel(g, f.giltRosette, mu + du - 0.045, mu + du + 0.045, y - 0.03, y + 0.06, front - 0.016, front)
      torus(g, 0.04, 0.006, f.gilt, mu + du, y - 0.03, front - 0.02, 18).scale.set(1, 0.55, 1)
    }
  }
  r.span(g, f.giltCarved, cm.u0, cm.u1, 0.14, 0.22, front - 0.012, front + 0.002)
  for (const x of [cm.u0 + 0.02, cm.u1 - 0.035]) r.span(g, f.giltCarved, x, x + 0.015, 0.16, cm.h - 0.04, front - 0.015, front + 0.002)
  r.span(g, f.marbleTop, cm.u0 - 0.03, cm.u1 + 0.03, cm.h, cm.h + 0.035, front - 0.035, wv)
  for (const x of [cm.u0 + 0.07, cm.u1 - 0.07]) for (const z of [front + 0.07, wv - 0.07]) cabriole(g, f, x, z, 0.16, x < mu ? -1 : 1, z < wv - 0.2 ? -1 : 1)
  contact(g, f.contact, mu, wv - cm.d / 2, cm.u1 - cm.u0 + 0.35, cm.d + 0.35)
  bouquet(r, f, g, mu - 0.1, cm.h + 0.035, wv - cm.d / 2, 1.5, 11)
}

/* ---------- the bergères, the ottoman, the pedestal table ---------- */

/** A bergère facing local +x: carved gilt frame, ivory damask, a loose seat cushion. */
function bergere(r: Room, f: F, g: Object3D, u: number, v: number, face: [number, number]) {
  const ry = Math.atan2(-(face[1] - v), face[0] - u)
  const c = r.at(u, v, ry)
  const W = 0.68
  const D = 0.62
  for (const [x, z] of [[D / 2 - 0.06, W / 2 - 0.06], [D / 2 - 0.06, -W / 2 + 0.06], [-D / 2 + 0.06, W / 2 - 0.06], [-D / 2 + 0.06, -W / 2 + 0.06]]) cabriole(c, f, x, z, 0.3, Math.sign(x), Math.sign(z))
  r.span(c, f.giltCarved, -D / 2, D / 2, 0.28, 0.36, W / 2 - 0.02, W / 2)
  r.span(c, f.giltCarved, -D / 2, D / 2, 0.28, 0.36, -W / 2, -W / 2 + 0.02)
  r.span(c, f.giltCarved, D / 2 - 0.02, D / 2, 0.28, 0.36, -W / 2, W / 2)
  r.soft(c, D - 0.02, 0.1, W - 0.03, 0.04, f.damask, 0, 0.41, 0)
  r.soft(c, D - 0.12, 0.12, W - 0.16, 0.05, f.velvet, 0.03, 0.5, 0)
  const back = group(c, -D / 2 + 0.05, 0, 0, PI / 2)
  back.rotateX(-0.1)
  const topB = headTop(W / 2 - 0.04, 0.95, 1.08)
  add(back, cached('bergback2', () => {
    const sh = new Shape()
    sh.moveTo(-W / 2 + 0.04, 0.44)
    for (let i = 0; i <= 24; i++) {
      const x = -W / 2 + 0.04 + ((W - 0.08) * i) / 24
      sh.lineTo(x, topB(x))
    }
    sh.lineTo(W / 2 - 0.04, 0.44)
    sh.lineTo(-W / 2 + 0.04, 0.44)
    return new ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 })
  }), f.damask)
  const brim: V3[] = [[-W / 2 + 0.02, 0.42, 0.03]]
  for (let i = 0; i <= 20; i++) {
    const x = -W / 2 + 0.02 + ((W - 0.04) * i) / 20
    brim.push([x, topB(x) + 0.02, 0.03])
  }
  brim.push([W / 2 - 0.02, 0.42, 0.03])
  sweep(back, 'bergrim2', brim, () => 0.02, f.giltCarved, 70, 8)
  for (const s of [-1, 1]) {
    const z = s * (W / 2 - 0.035)
    r.soft(c, D - 0.14, 0.05, 0.08, 0.022, f.damask, -0.03, 0.66, z)
    r.soft(c, D - 0.2, 0.18, 0.035, 0.015, f.damask, -0.05, 0.53, z)
    sweep(c, `bergarm2${s}`, [[D / 2 - 0.06, 0.36, z], [D / 2 - 0.02, 0.5, z], [D / 2 - 0.05, 0.65, z], [D / 2 - 0.12, 0.69, z], [-D / 2 + 0.05, 0.69, z]], (t) => 0.018 - t * 0.005, f.gilt, 28, 8)
  }
  pillow(c, f.gilt, 0.44, 0.36, 0.14, f.silkWarm, -0.13, 0.72, 0, 0).rotation.set(0, PI / 2, -0.2)
  contact(g, f.contact, u, v, 0.95, 0.95, ry)
}

function seating(r: Room, f: F, g: Object3D, l: L) {
  for (const ch of l.chairs) bergere(r, f, g, ch.u, ch.v, l.chairFace)
  const o = l.ottoman
  const ot = group(g, o.u, 0.4, o.v)
  ot.rotation.x = -PI / 2
  r.soft(ot, 0.54, 0.62, 0.08, 0.03, f.velvet, 0, 0, -0.02)
  buttoned(ot, f.velvet, 'ottoman', 0.25, -0.29, () => 0.29, 0.2, 0.26, 0.06, f.velvet)
  r.span(g, f.giltCarved, o.u - 0.27, o.u + 0.27, 0.27, 0.33, o.v - 0.31, o.v + 0.31)
  for (const x of [-1, 1]) for (const z of [-1, 1]) cabriole(g, f, o.u + x * 0.21, o.v + z * 0.25, 0.29, x, z)
  contact(g, f.contact, o.u, o.v, 0.8, 0.9)
  const t = l.table
  r.cyl(g, t.r, t.r, 0.035, f.lacquer, t.u, t.h - 0.018, t.v, 48)
  torus(g, t.r, 0.014, f.gilt, t.u, t.h - 0.018, t.v, 64).rotation.x = PI / 2
  r.cyl(g, t.r - 0.02, t.r - 0.06, 0.07, f.giltCarved, t.u, t.h - 0.07, t.v, 48)
  lathe(g, 'pedestal2', [[0, 0], [0.1, 0.1], [0.06, 0.16], [0.045, 0.3], [0.07, 0.42], [0.04, 0.52], [0.08, t.h - 0.1], [0, t.h - 0.1]], f.gilt, t.u, 0, t.v, 24)
  for (let k = 0; k < 3; k++) {
    const leg = group(g, t.u, 0, t.v, -(k / 3) * PI * 2)
    sweep(leg, 'pedfoot2', [[0.05, 0.16, 0], [0.15, 0.12, 0], [0.24, 0.04, 0], [0.28, 0.035, 0], [0.29, 0.06, 0]], (tt) => 0.024 - tt * 0.01, f.gilt, 18, 8)
  }
  contact(g, f.contact, t.u, t.v, 0.9, 0.9)
  bouquet(r, f, g, t.u, t.h, t.v, 0.8, 31)
}

/* ---------- the round suite (5-01, the drum's top floor) ---------- */

/**
 * A frame on a wall: a group whose local v = 0 is the wall's face at (u, v) with the room on its
 * +v side (`facing` 1) or its −v side (`facing` −1), `n` the direction into the room. The sets
 * above, written against the bedroom's long walls, are stood on other walls through it.
 */
function wallFrame(g: Object3D, u: number, v: number, n: [number, number], facing: 1 | -1) {
  const ry = facing === 1 ? Math.atan2(n[0], n[1]) : Math.atan2(-n[0], -n[1])
  return group(g, u, 0, v, ry)
}

/**
 * The round shell: the entrance wall and the bathroom block straight against the core, and the
 * rest of the room's edge the drum's circle in faceted bays — one wide, solid bay for the bed, the
 * others each an arched French window in boiserie onto the drum's glass, and plain bays inside
 * the bathroom. Floor and ceiling follow the bays.
 */
function roundShell(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const rs = l.round!
  const [cu, cv] = rs.c
  const R = rs.R
  const t = l.wallT
  const b = l.bath
  const door = l.door
  const bd = l.bathDoor
  const top = S.ceiling
  const bf = rs.bf
  const bs = b.v0 - t
  const at = (th: number): [number, number] => [cu + R * Math.cos(th), cv + R * Math.sin(th)]
  const thA = -Math.acos((S.u0 - cu) / R)
  const thZ = -thA
  const thB = Math.acos((bf - cu) / R)
  const bedD = Math.asin(rs.bedHalf / R)
  type Bay = { a0: number; a1: number; kind: 'window' | 'bed' | 'bath' }
  const bays: Bay[] = []
  const split = (a0: number, a1: number, kind: Bay['kind'], target: number) => {
    const n = Math.max(1, Math.round((R * (a1 - a0)) / target))
    for (let i = 0; i < n; i++) bays.push({ a0: a0 + ((a1 - a0) * i) / n, a1: a0 + ((a1 - a0) * (i + 1)) / n, kind })
  }
  split(thA, -PI / 2 - bedD, 'window', 2.1)
  bays.push({ a0: -PI / 2 - bedD, a1: -PI / 2 + bedD, kind: 'bed' })
  split(-PI / 2 + bedD, thB, 'window', 2.1)
  split(thB, thZ, 'bath', 2.2)
  const [, vA] = at(thA)
  const [, vB] = at(thB)
  const [, vZ] = at(thZ)

  // The bedroom's outline (the bathroom block left out) and the bathroom's.
  const room: [number, number][] = [at(thA)]
  for (const bay of bays) if (bay.kind !== 'bath') room.push(at(bay.a1))
  room.push([bf, bs], [S.u0, bs])
  r.plate(g, room, [], 0, f.floor, true)

  // The entrance wall, the bathroom block's walls.
  r.span(g, f.wall, 0, S.u0, 0, top, vA - 0.3, door.v0)
  r.span(g, f.wall, 0, S.u0, 0, top, door.v1, vZ + 0.3)
  r.span(g, f.wall, 0, S.u0, door.h, top, door.v0, door.v1)
  r.span(g, f.wall, S.u0, bf, 0, top, bs, b.v0)
  r.span(g, f.wall, b.u1, bf, 0, top, b.v0, bd.v0)
  r.span(g, f.wall, b.u1, bf, 0, top, bd.v1, vB + 0.1)
  r.span(g, f.wall, b.u1, bf, bd.h, top, bd.v0, bd.v1)
  const W = {
    u0: { along: 'v', at: S.u0, into: 1 } as Wall,
    bath: { along: 'v', at: bf, into: 1 } as Wall,
    side: { along: 'u', at: bs, into: -1 } as Wall,
  }
  const v0 = vA + 0.04
  const v1 = vB - 0.04
  lowerMouldings(r, f, g, W.u0, v0, door.v0 - 0.11, l)
  lowerMouldings(r, f, g, W.u0, door.v1 + 0.11, bs, l)
  lowerMouldings(r, f, g, W.bath, bs, bd.v0 - 0.11, l)
  lowerMouldings(r, f, g, W.bath, bd.v1 + 0.11, v1, l)
  lowerMouldings(r, f, g, W.side, S.u0, bf, l)
  upperMouldings(r, f, g, W.u0, v0, bs, l)
  upperMouldings(r, f, g, W.bath, bs, v1, l)
  upperMouldings(r, f, g, W.side, S.u0, bf, l)
  doorway(r, f, g, W.u0, door.v0, door.v1, door.h, 2)
  doorway(r, f, g, W.bath, bd.v0, bd.v1, bd.h, 0)
  const p = l.painting
  const pictSpan: [number, number] = [p.u - 1.0, p.u + 1.0]
  const consSpan: [number, number] = [l.console.u0 - 0.15, l.console.u1 + 0.15]
  const comSpan: [number, number] = [l.commode.u0 - 0.15, l.commode.u1 + 0.15]
  panels(r, f, g, W.u0, v0, door.v0 - 0.3, [pictSpan], l)
  panels(r, f, g, W.u0, door.v1 + 0.3, bs, [consSpan], l)
  for (const sp of [pictSpan, consSpan]) panels(r, f, g, W.u0, sp[0], sp[1], [], l, false)
  panels(r, f, g, W.side, S.u0, bf, [], l)
  panels(r, f, g, W.bath, bs, bd.v0 - 0.3, [], l)
  panels(r, f, g, W.bath, bd.v1 + 0.3, v1, [comSpan], l)
  panels(r, f, g, W.bath, comSpan[0], comSpan[1], [], l, false)

  // The bays round the circle, each built square to itself: local u out through the bay, local v
  // along it from its first corner, the room on local −u.
  for (const bay of bays) {
    const th = (bay.a0 + bay.a1) / 2
    const fw = 2 * R * Math.sin((bay.a1 - bay.a0) / 2)
    const [pu, pv] = at(bay.a0)
    const fg = group(g, pu, 0, pv, -th)
    const BW: Wall = { along: 'v', at: 0, into: -1 }
    if (bay.kind === 'window') {
      const ww = fw > 2.3 ? 1.30 : 1.15
      const fl: L = { ...l, key: `${l.key}${fw.toFixed(2)}`, depth: 0.22, width: fw, S: { ...S, u1: 0, v0: 0, v1: fw }, windows: [{ v: fw / 2, w: ww, top: Math.min(2.72, S.frieze - 0.1) }] }
      glassWall(r, f, fg, fl, false)
    } else if (bay.kind === 'bed') {
      r.span(fg, f.wall, 0, 0.22, 0, top, 0, fw)
      lowerMouldings(r, f, fg, BW, 0, fw, l)
      upperMouldings(r, f, fg, BW, 0, fw, l)
      const bedSpan: [number, number] = [fw / 2 - 2.12, fw / 2 + 2.12]
      panels(r, f, fg, BW, 0, fw, [bedSpan], l)
      panels(r, f, fg, BW, bedSpan[0], bedSpan[1], [], l, false)
      for (const a of [0.12, fw - 0.12]) pilaster(r, f, fg, BW, a, l)
    } else {
      r.span(fg, f.wall, 0, 0.22, 0, top, 0, fw)
    }
  }

  // The ceiling over the bedroom; downlights in a ring round the dome, clear of the bathroom.
  const dm = l.dome
  const lights: [number, number][] = []
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2 + 0.26
    const q: [number, number] = [dm.u + Math.cos(a) * 3.7, dm.v + Math.sin(a) * 3.7]
    if (Math.hypot(q[0] - cu, q[1] - cv) > R - 0.6) continue
    if (q[0] < bf + 0.4 && q[1] > bs - 0.4) continue
    lights.push(q)
  }
  ceiling(r, f, g, l, room, lights)
}

/**
 * A suite laid to its shell's curve against a straight party wall (the drum's halves, the tower
 * block's suites): the party wall on v = S.v0 carries the bed, the great painting and the console
 * between pilasters; the entrance wall and the bathroom block stand straight against the core;
 * the curve, as the layout samples it, is divided into bays of about 2.1 m, each built square to
 * its own chord: an arched French window in boiserie, or plain inside the bathroom.
 */
function curvedShell(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const rs = l.round!
  const out = rs.outline!
  const t = l.wallT
  const b = l.bath
  const door = l.door
  const bd = l.bathDoor
  const top = S.ceiling
  const bf = rs.bf
  const bs = b.v0 - t
  const cum = [0]
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]))
  const total = cum[cum.length - 1]
  const pointAt = (d: number): [number, number] => {
    let i = 1
    while (i < out.length - 1 && cum[i] < d) i++
    const k = (d - cum[i - 1]) / Math.max(1e-9, cum[i] - cum[i - 1])
    return [out[i - 1][0] + k * (out[i][0] - out[i - 1][0]), out[i - 1][1] + k * (out[i][1] - out[i - 1][1])]
  }
  // Where the bathroom block's front wall meets the curve (its last crossing of u = bf).
  let sB = total
  for (let i = out.length - 1; i > 0; i--) {
    const ua = out[i - 1][0]
    const ub = out[i][0]
    if ((ua - bf) * (ub - bf) <= 0 && ua !== ub) {
      sB = cum[i - 1] + ((bf - ua) / (ub - ua)) * (cum[i] - cum[i - 1])
      break
    }
  }
  const stations = (s0: number, s1: number, target: number) => {
    const n = Math.max(1, Math.round((s1 - s0) / target))
    return Array.from({ length: n + 1 }, (_, i) => pointAt(s0 + ((s1 - s0) * i) / n))
  }
  const win = stations(0, sB, 2.1)
  const bathPts = stations(sB, total, 2.2)
  const [uP] = win[0]
  const vB = win[win.length - 1][1]
  const vEnd = bathPts[bathPts.length - 1][1]

  const room: [number, number][] = [[S.u0, S.v0], ...win, [bf, bs], [S.u0, bs]]
  r.plate(g, room, [], 0, f.floor, true)

  // The straight walls: the entrance wall, the party wall, the bathroom block's.
  r.span(g, f.wall, 0, S.u0, 0, top, 0, door.v0)
  r.span(g, f.wall, 0, S.u0, 0, top, door.v1, vEnd + 0.3)
  r.span(g, f.wall, 0, S.u0, door.h, top, door.v0, door.v1)
  r.span(g, f.wall, 0, uP + 0.3, 0, top, 0, S.v0)
  r.span(g, f.wall, S.u0, bf, 0, top, bs, b.v0)
  r.span(g, f.wall, b.u1, bf, 0, top, b.v0, bd.v0)
  r.span(g, f.wall, b.u1, bf, 0, top, bd.v1, vB + 0.1)
  r.span(g, f.wall, b.u1, bf, bd.h, top, bd.v0, bd.v1)
  const W = {
    u0: { along: 'v', at: S.u0, into: 1 } as Wall,
    v0: { along: 'u', at: S.v0, into: 1 } as Wall,
    bath: { along: 'v', at: bf, into: 1 } as Wall,
    side: { along: 'u', at: bs, into: -1 } as Wall,
  }
  const v1 = vB - 0.04
  const end = uP - 0.05
  lowerMouldings(r, f, g, W.u0, S.v0, door.v0 - 0.11, l)
  lowerMouldings(r, f, g, W.u0, door.v1 + 0.11, bs, l)
  lowerMouldings(r, f, g, W.bath, bs, bd.v0 - 0.11, l)
  lowerMouldings(r, f, g, W.bath, bd.v1 + 0.11, v1, l)
  lowerMouldings(r, f, g, W.side, S.u0, bf, l)
  lowerMouldings(r, f, g, W.v0, S.u0, end, l)
  upperMouldings(r, f, g, W.u0, S.v0, bs, l)
  upperMouldings(r, f, g, W.bath, bs, v1, l)
  upperMouldings(r, f, g, W.side, S.u0, bf, l)
  upperMouldings(r, f, g, W.v0, S.u0, end, l)
  doorway(r, f, g, W.u0, door.v0, door.v1, door.h, 2)
  doorway(r, f, g, W.bath, bd.v0, bd.v1, bd.h, 0)
  const pv0 = l.pilasters.v0
  for (const a of pv0) pilaster(r, f, g, W.v0, a, l)
  const pil = (a: number): [number, number] => [a - 0.25, a + 0.25]
  const bedSpan: [number, number] = [l.uc - 2.12, l.uc + 2.12]
  const pSpan: [number, number] = [0.15, 2.15]
  const cSpan: [number, number] = [l.console.u0 - 0.15, l.console.u1 + 0.15]
  const comSpan: [number, number] = [l.commode.u0 - 0.15, l.commode.u1 + 0.15]
  panels(r, f, g, W.v0, S.u0, end, [...pv0.map(pil), bedSpan, pSpan, cSpan], l)
  for (const sp of [bedSpan, pSpan, cSpan]) panels(r, f, g, W.v0, sp[0], sp[1], pv0.map(pil), l, false)
  panels(r, f, g, W.u0, S.v0, door.v0 - 0.3, [], l)
  panels(r, f, g, W.u0, door.v1 + 0.3, bs, [], l)
  panels(r, f, g, W.side, S.u0, bf, [], l)
  panels(r, f, g, W.bath, bs, bd.v0 - 0.3, [], l)
  panels(r, f, g, W.bath, bd.v1 + 0.3, v1, [comSpan], l)
  panels(r, f, g, W.bath, comSpan[0], comSpan[1], [], l, false)

  // The bays: each square to its chord, local u out through it, local v along it, room on −u.
  const ref: [number, number] = [room.reduce((a, q) => a + q[0], 0) / room.length, room.reduce((a, q) => a + q[1], 0) / room.length]
  const bay = (p1: [number, number], p2: [number, number], kind: 'window' | 'bath') => {
    const fw = Math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    if (fw < 0.05) return
    const tu = (p2[0] - p1[0]) / fw
    const tvv = (p2[1] - p1[1]) / fw
    let n: [number, number] = [tvv, -tu]
    if (n[0] * ((p1[0] + p2[0]) / 2 - ref[0]) + n[1] * ((p1[1] + p2[1]) / 2 - ref[1]) < 0) n = [-n[0], -n[1]]
    const ry = Math.atan2(-n[1], n[0])
    const o = Math.sin(ry) * tu + Math.cos(ry) * tvv > 0 ? p1 : p2
    const fg = group(g, o[0], 0, o[1], ry)
    if (kind === 'window') {
      const ww = fw > 2.3 ? 1.30 : fw > 1.7 ? 1.15 : 0.95
      const fl: L = { ...l, key: `${l.key}${fw.toFixed(2)}`, depth: 0.22, width: fw, S: { ...S, u1: 0, v0: 0, v1: fw }, windows: [{ v: fw / 2, w: ww, top: Math.min(2.72, S.frieze - 0.1) }] }
      glassWall(r, f, fg, fl, false)
    } else r.span(fg, f.wall, 0, 0.22, 0, top, 0, fw)
  }
  for (let i = 1; i < win.length; i++) bay(win[i - 1], win[i], 'window')
  for (let i = 1; i < bathPts.length; i++) bay(bathPts[i - 1], bathPts[i], 'bath')

  // The ceiling over the bedroom; downlights on a grid, clear of the dome and the bathroom.
  const inPoly = (q: [number, number]) => {
    let c = false
    for (let i = 0, j = room.length - 1; i < room.length; j = i++) {
      const [ui, vi] = room[i]
      const [uj, vj] = room[j]
      if (vi > q[1] !== vj > q[1] && q[0] < ((uj - ui) * (q[1] - vi)) / (vj - vi) + ui) c = !c
    }
    return c
  }
  const dm = l.dome
  const lights: [number, number][] = []
  for (let u = 1.2; u < uP; u += 2.2) {
    for (let v = 1.0; v < 12; v += 2.2) {
      const q: [number, number] = [u, v]
      if (!inPoly(q) || !inPoly([u + 0.6, v]) || !inPoly([u - 0.6, v]) || !inPoly([u, v + 0.6]) || !inPoly([u, v - 0.6])) continue
      if (Math.hypot(u - dm.u, v - dm.v) < dm.r + 0.7) continue
      if (u < bf + 0.4 && v > bs - 0.4) continue
      lights.push(q)
    }
  }
  ceiling(r, f, g, l, room, lights)
}

function roundFurnishings(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const bf = l.round!.bf
  // On the entrance wall (facing +u): local u runs towards −v, so its positions are negated.
  const ew: L = {
    ...l,
    painting: { ...l.painting, u: -l.painting.u },
    sconces: l.sconces.map((x) => -x),
    console: { ...l.console, u0: -l.console.u1, u1: -l.console.u0 },
    smallPainting: { ...l.smallPainting, u: -l.smallPainting.u },
    pilasters: { v0: [], v1: [] },
    S: { ...S, u1: 99 },
  }
  if (l.round!.party) {
    pictureSet(r, f, g, l, S.v0)
    consoleSet(r, f, g, l, S.v0)
  } else {
    const entrance = wallFrame(g, S.u0, 0, [1, 0], 1)
    pictureSet(r, f, entrance, ew, 0)
    consoleSet(r, f, entrance, ew, 0)
  }
  // On the bathroom block's front (facing +u): local u runs along +v.
  commodeSet(r, f, wallFrame(g, bf, 0, [1, 0], -1), l, 0)
}

/** Builds the whole bedroom (and the reserved bathroom shell) into `g`. */
export function buildLuxuryRoom(r: Room, f: F, g: Object3D, l: L) {
  if (l.round) {
    if (l.round.outline) curvedShell(r, f, g, l)
    else roundShell(r, f, g, l)
    bed(r, f, g, l)
    roundFurnishings(r, f, g, l)
    seating(r, f, g, l)
    return
  }
  shell(r, f, g, l)
  glassWall(r, f, g, l)
  bed(r, f, g, l)
  furnishings(r, f, g, l)
  seating(r, f, g, l)
}

/**
 * The jacuzzi bathroom's floor outline in the suite's own (u, v) frame: the block's rectangle in a
 * rectangular suite, and in a round or curved one the straight block walls closed by the same
 * faceted curve the shell builds its plain bathroom bays on. The bathroom (./jbath.ts) lays its
 * marble to exactly this, so stone and wall never part.
 */
export function luxuryBathOutline(l: L): [number, number][] {
  const S = l.S
  const b = l.bath
  const rs = l.round
  if (!rs) return [[b.u0, b.v0], [b.u1, b.v0], [b.u1, b.v1], [b.u0, b.v1]]
  const bf = rs.bf
  if (!rs.outline) {
    const [cu, cv] = rs.c
    const R = rs.R
    const at = (th: number): [number, number] => [cu + R * Math.cos(th), cv + R * Math.sin(th)]
    const thZ = Math.acos((S.u0 - cu) / R)
    const thB = Math.acos((bf - cu) / R)
    const n = Math.max(1, Math.round((R * (thZ - thB)) / 2.2))
    const pts: [number, number][] = [[S.u0, b.v0], [b.u1, b.v0], [b.u1, at(thB)[1]]]
    for (let i = 0; i < n; i++) pts.push(at(thB + ((thZ - thB) * (i + 1)) / n))
    return pts
  }
  const out = rs.outline
  const cum = [0]
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]))
  const total = cum[cum.length - 1]
  const pointAt = (d: number): [number, number] => {
    let i = 1
    while (i < out.length - 1 && cum[i] < d) i++
    const k = (d - cum[i - 1]) / Math.max(1e-9, cum[i] - cum[i - 1])
    return [out[i - 1][0] + k * (out[i][0] - out[i - 1][0]), out[i - 1][1] + k * (out[i][1] - out[i - 1][1])]
  }
  let sB = total
  for (let i = out.length - 1; i > 0; i--) {
    const ua = out[i - 1][0]
    const ub = out[i][0]
    if ((ua - bf) * (ub - bf) <= 0 && ua !== ub) {
      sB = cum[i - 1] + ((bf - ua) / (ub - ua)) * (cum[i] - cum[i - 1])
      break
    }
  }
  const vB = pointAt(sB)[1]
  const n = Math.max(1, Math.round((total - sB) / 2.2))
  const pts: [number, number][] = [[S.u0, b.v0], [b.u1, b.v0], [b.u1, vB]]
  for (let i = 0; i <= n; i++) pts.push(pointAt(sB + ((total - sB) * i) / n))
  return pts
}
