import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, MeshStandardMaterial, Shape, Vector2, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type Material, type Object3D } from 'three'
import type { FloorCtx } from '../shell'
import { lathe } from './cafe'
import { cap as capModel } from './goods'
import { at, mesh, PI, type Shop } from './kit'
import { frontOf, knots, piece, sleeve } from './menswear'
import { neckline, shell, trousers, type Cut, type WomenswearMaterials } from './womenswear'

/*
 * The sportswear: hoodies, track tops, tees, track pants, joggers and shorts cut on the menswear
 * shells, with the three stripes down their sleeves and legs and the badge on the chest; sneakers
 * and runners on the shoe lasts with the stripes on their sides; bags, caps, socks and bottles.
 */

export type SportStyle = 'hoodie' | 'zipHoodie' | 'track' | 'tee' | 'pants' | 'joggers' | 'shorts'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

/* ---------- the badge ---------- */

/** The three bars of the performance badge on a canvas, `ink` on clear, in the box (x, y, w, h); the word below when `word`. */
export function drawBadge(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ink: string, word = true) {
  g.save()
  g.fillStyle = ink
  const mh = word ? h * 0.66 : h
  const bw = w * 0.24
  const gap = w * 0.1
  const lean = mh * 0.36
  for (let i = 0; i < 3; i++) {
    const bh = mh * (0.5 + i * 0.25)
    const x0 = x + i * (bw + gap) + (w - 3 * bw - 2 * gap) / 2 - lean * 0.3
    const yb = y + mh
    // A parallelogram leaning right; its top cut along the badge's diagonal.
    const k = bh / mh
    g.beginPath()
    g.moveTo(x0, yb)
    g.lineTo(x0 + bw, yb)
    g.lineTo(x0 + bw + lean * k, yb - bh)
    g.lineTo(x0 + lean * k, yb - bh + bw * 0.55)
    g.closePath()
    g.fill()
  }
  if (word) {
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.font = `800 ${h * 0.3}px ${SANS}`
    g.fillText('adidas', x + w / 2, y + h * 0.98)
  }
  g.restore()
}

const badgeCache = new Map<string, MeshStandardMaterial>()
/** The badge as a decal material in `ink` (cached by colour). */
export function badgeMat(e: FloorCtx, ink: string, word = true) {
  const key = `${ink}|${word}`
  let m = badgeCache.get(key)
  if (!m) {
    const t = e.k.tex.painted(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      drawBadge(g, w * 0.1, h * 0.12, w * 0.8, h * 0.76, ink, word)
    })
    m = new MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 0.7 })
    m.userData.interior = true
    badgeCache.set(key, m)
  }
  return m
}

/* ---------- the garments ---------- */

/** The same curve the menswear sleeve follows, for laying stripes down it. */
function sleeveCurve(x: number, y: number, len: number, side: number, out: number) {
  return new CatmullRomCurve3([new Vector3(x, y, 0), new Vector3(x + side * out * 0.5, y - len * 0.35, 0.012), new Vector3(x + side * out * 0.9, y - len * 0.75, 0.035), new Vector3(x + side * out, y - len, 0.05)])
}
/** Three stripes down the outside of a sleeve, from the shoulder seam to the cuff. */
function sleeveStripes(p: Object3D, x: number, y: number, len: number, r0: number, r1: number, side: number, out: number, mat: Material) {
  const c = sleeveCurve(x, y, len, side, out)
  for (let k = 0; k < 3; k++) {
    const a = (side > 0 ? 0 : PI) + (k - 1) * 0.26
    const pts: Vector3[] = []
    for (let i = 0; i <= 12; i++) {
      const t = 0.02 + (i / 12) * 0.93
      const q = c.getPoint(t)
      const tan = c.getTangent(t)
      const nrm = new Vector3(0, 0, 1).cross(tan).normalize()
      const bin = new Vector3().crossVectors(tan, nrm).normalize()
      const r = (r0 + (r1 - r0) * t) * 1.01
      pts.push(q.addScaledVector(nrm, Math.cos(a) * r * 0.86).addScaledVector(bin, Math.sin(a) * r))
    }
    const m = mesh(p, new TubeGeometry(new CatmullRomCurve3(pts), 16, 0.0042, 4, false), mat, 0, 0, 0, false)
    m.scale.z = 1
  }
}

export interface SportOpts {
  onBody?: boolean
  /** The stripes, cords, zip tape and badge. */
  trim?: Material
  /** Stripes on the sleeves (or the legs). */
  stripes?: boolean
  badge?: Material
  zip?: Material
}

/**
 * A sportswear piece of `style` in `cloth`, shoulders (or waistband) at local (0, 0, 0), its front
 * towards +z, as menGarment hangs them. Returns its group with its length in userData.len.
 */
export function sportGarment(m: WomenswearMaterials, p: Object3D, style: SportStyle, cloth: Material, o: SportOpts = {}) {
  const g = new Group()
  p.add(g)
  const W = o.onBody ? 1.06 : 1
  const D = o.onBody ? 1.55 : 1
  const trim = o.trim ?? m.white
  const zipMat = o.zip ?? m.black
  let L = 0.7
  const badge = (cut: Cut, x: number, v: number, size: number) => {
    if (!o.badge) return
    const d = mesh(g, new PlaneGeometry(size, size), o.badge, x, -v * cut.len, frontOf(cut, x, v) + 0.003, false)
    d.rotation.y = Math.atan2(-x / Math.max(0.01, cut.a(v)), 1) * 0.6
  }
  switch (style) {
    case 'hoodie':
    case 'zipHoodie':
    case 'track': {
      const hood = style !== 'track'
      L = hood ? 0.7 : 0.68
      const cut: Cut = {
        len: L,
        a: (v) => W * knots(hood ? [[0, 0.235], [0.1, 0.24], [0.86, 0.232], [1, 0.212]] : [[0, 0.228], [0.1, 0.228], [0.86, 0.222], [1, 0.205]])(v),
        b: (v) => D * knots([[0, 0.052], [0.12, 0.072], [0.86, 0.07], [1, 0.062]])(v),
        top: neckline('crew', 0.02),
        folds: hood ? 5 : 6,
        amp: (v) => (hood ? 0.004 : 0.003) + 0.005 * v,
        seed: hood ? 901 : 902,
      }
      mesh(g, shell(cut, 56, 22), cloth)
      // The rib band at the hem and the cuffs.
      const hem = mesh(g, new CylinderGeometry(1, 1, 0.06, 48, 1, true), cloth, 0, -L + 0.03, 0, false)
      hem.scale.set(cut.a(1) * 0.985, 1, cut.b(1) * 0.985)
      const sl = (sx: number) => [sx * cut.a(0.03) * 0.97, -0.035, 0.6, 0.064 * W, 0.042 * W, sx, o.onBody ? 0.03 : 0.012] as const
      for (const sx of [-1, 1]) {
        const a = sl(sx)
        sleeve(g, a[0], a[1], a[2], a[3], a[4], a[5], cloth, a[6], { mat: cloth, h: 0.065 })
        if (o.stripes) sleeveStripes(g, a[0], a[1], a[2], a[3], a[4], a[5], a[6], trim)
      }
      if (hood) {
        // The hood lying back over the shoulders: a soft shell behind the neck, its rim round the neck.
        const h = mesh(g, new SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI * 0.62), cloth, 0, -0.055, -0.07 * D)
        h.scale.set(0.125 * W, 0.17, 0.09 * D)
        h.rotation.x = -1.95
        const rim = mesh(g, new TorusGeometry(0.085, 0.017, 8, 32), cloth, 0, -0.03, 0.0, false)
        rim.rotation.x = PI / 2 - 0.35
        rim.scale.set(1, D * 0.95, 1)
        // The drawcords with their aglets.
        for (const sx of [-1, 1]) {
          const zc = frontOf(cut, 0.03, 0.08) + 0.012
          const cord = mesh(g, new CylinderGeometry(0.0028, 0.0028, 0.2, 6), trim, sx * 0.032, -0.14, zc, false)
          cord.rotation.z = sx * 0.04
          mesh(g, new CylinderGeometry(0.0035, 0.0035, 0.02, 6), zipMat, sx * 0.036, -0.245, zc, false)
        }
        if (style === 'hoodie') {
          // The kangaroo pocket across the front.
          const v0 = 0.6
          const v1 = 0.86
          const pk = piece(g, [[-0.15, -0.1], [0.15, -0.1], [0.15, 0], [0.1, 0.12], [-0.1, 0.12], [-0.15, 0]], 0, cloth, 0.003)
          pk.position.set(0, -v1 * L + 0.11, frontOf(cut, 0, (v0 + v1) / 2) + 0.001)
          badge(cut, 0, 0.3, 0.12)
        }
      }
      if (style !== 'hoodie') {
        // The zip down the front and its puller; a stand collar on the track top.
        const zf = (v: number) => frontOf(cut, 0, v) + 0.0025
        for (let i = 0; i < 10; i++) {
          const v0 = 0.04 + (i / 10) * 0.94
          const v1 = 0.04 + ((i + 1) / 10) * 0.94
          const z0 = zf(v0)
          const z1 = zf(v1)
          const seg = mesh(g, new CylinderGeometry(0.004, 0.004, (v1 - v0) * L + 0.002, 4), zipMat, 0, -((v0 + v1) / 2) * L, (z0 + z1) / 2, false)
          seg.rotation.x = Math.atan2(z1 - z0, (v1 - v0) * L)
          seg.scale.z = 0.5
        }
        const pull = mesh(g, new PlaneGeometry(0.012, 0.03), o.zip ?? m.lux.steel, 0, -0.06, zf(0.08) + 0.004, false)
        pull.rotation.x = -0.2
        if (!hood) {
          const col = mesh(g, new CylinderGeometry(0.078, 0.082, 0.055, 32, 1, true), cloth, 0, 0.005, 0.0, false)
          col.scale.set(1, 1, D * 0.92)
          badge(cut, 0.1 * W, 0.22, 0.07)
        } else badge(cut, 0.1 * W, 0.22, 0.07)
      }
      break
    }
    case 'tee': {
      L = 0.72
      const cut: Cut = {
        len: L,
        a: (v) => W * knots([[0, 0.23], [0.1, 0.23], [1, 0.225]])(v),
        b: (v) => D * knots([[0, 0.05], [0.12, 0.064], [1, 0.06]])(v),
        top: neckline('crew', 0.02),
        folds: 6,
        amp: (v) => 0.004 + 0.006 * v,
        seed: 903,
      }
      mesh(g, shell(cut, 56, 22), cloth)
      for (const sx of [-1, 1]) {
        sleeve(g, sx * cut.a(0.03) * 0.98, -0.04, 0.22, 0.085 * W, 0.075 * W, sx, cloth, 0.06)
        if (o.stripes) sleeveStripes(g, sx * cut.a(0.03) * 0.98, -0.04, 0.22, 0.085 * W, 0.075 * W, sx, 0.06, trim)
      }
      const rib = mesh(g, new TorusGeometry(0.075, 0.009, 6, 32), cloth, 0, -0.03, 0.005, false)
      rib.rotation.x = PI / 2 - 0.2
      rib.scale.set(1, D * 0.95, 1)
      badge(cut, 0, 0.26, 0.14)
      break
    }
    case 'pants':
    case 'joggers':
    case 'shorts': {
      L = style === 'shorts' ? 0.48 : 1.02
      trousers(m, g, cloth, style === 'shorts' ? 'wide' : 'straight', L)
      // Joggers gather into a ribbed cuff; track pants taper to a zip at the ankle.
      if (style !== 'shorts')
        for (const sx of [-1, 1]) {
          const x = sx * 0.075 - sx * L * 0.025
          const cuff = mesh(g, new CylinderGeometry(0.068, 0.066, style === 'joggers' ? 0.07 : 0.03, 20), cloth, x, -L + 0.03, 0, false)
          cuff.scale.z = 0.62
        }
      // The drawcord at the waist.
      for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.0025, 0.0025, 0.14, 6), trim, sx * 0.02, -0.08, 0.064, false).rotation.z = sx * 0.06
      if (o.stripes)
        for (const sx of [-1, 1])
          for (let k = 0; k < 3; k++) {
            const pts: Vector3[] = []
            const zz = (k - 1) * 0.016
            for (let i = 0; i <= 8; i++) {
              const v = 0.03 + (i / 8) * 0.94
              const hem = style === 'shorts' ? 0.13 : 0.095
              const s2 = v * v * (3 - 2 * v)
              const a = 0.085 + (hem - 0.085) * s2
              const b = 0.055 + ((style === 'shorts' ? 0.07 : 0.05) - 0.055) * s2
              const ex = a * Math.sqrt(Math.max(0, 1 - (zz / b) ** 2))
              pts.push(new Vector3(sx * (0.075 + ex + 0.002) - sx * v * L * 0.025, -v * L, zz))
            }
            mesh(g, new TubeGeometry(new CatmullRomCurve3(pts), 10, 0.0042, 4, false), trim, 0, 0, 0, false)
          }
      if (o.badge) mesh(g, new PlaneGeometry(0.06, 0.06), o.badge, 0.12, -0.14, 0.058, false).rotation.y = 0.5
      break
    }
  }
  g.userData.len = L
  return g
}

/* ---------- the shoes ---------- */

export interface ShoeLook {
  style: 'sneaker' | 'runner'
  upper: Material
  sole: Material
  /** A suede toe cap (the Samba's T-toe). */
  cap?: Material
  /** The heel tab (the Stan Smith's green). */
  heel?: Material
  lace?: Material
  /** The three side stripes; none on a perforated court shoe. */
  stripes?: Material
  lining?: Material
}

const SL = 0.28
const SW = 0.051
const lerpK = (pts: [number, number][], t: number) => {
  const c = Math.max(0, Math.min(1, t))
  for (let i = 1; i < pts.length; i++)
    if (c <= pts[i][0]) {
      const k = (c - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])
      return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (k * k * (3 - 2 * k))
    }
  return pts[pts.length - 1][1]
}
/** Half-width of the last along its length (0 heel … 1 toe). */
const lastW = (t: number) => SW * lerpK([[0, 0.62], [0.08, 0.8], [0.22, 0.84], [0.42, 0.86], [0.62, 1.0], [0.78, 0.98], [0.9, 0.9], [1, 0.78]], t)
const PROF = {
  sneaker: [[0, 0.06], [0.2, 0.064], [0.45, 0.07], [0.62, 0.056], [0.8, 0.04], [1, 0.03]] as [number, number][],
  runner: [[0, 0.066], [0.2, 0.068], [0.45, 0.072], [0.66, 0.05], [0.86, 0.034], [1, 0.026]] as [number, number][],
}

/** A point on the last's surface (see upperSurface), pushed outward by k. */
function lastPoint(style: 'sneaker' | 'runner', base: number, s: number, a: number, k = 1): [number, number, number] {
  const t = (s + 1) / 2
  const r = Math.pow(Math.max(0, 1 - s * s), s > 0 ? 0.2 : 0.24)
  // The inside of the foot is straighter, the outside fuller.
  const side = Math.cos(a) < 0 ? 0.92 : 1
  const w = lastW(t) * side * k
  const h = lerpK(PROF[style], t) * k
  // A little toe spring: the forefoot lifts.
  const spring = t > 0.82 ? (t - 0.82) * 0.03 : 0
  return [w * r * Math.cos(a), base + spring + (h * r + 0.002) * Math.pow(Math.sin(a), 0.85), t * SL]
}

/**
 * The upper as a closed surface over the last: s runs heel (−1) to toe (+1), a round from the
 * outside foot of the upper (0) over the top (π/2) to the inside (π). `k` pushes it outward
 * (for overlays), `drop` cuts it where the predicate holds (the opening).
 */
function upperSurface(style: 'sneaker' | 'runner', base: number, s0: number, s1: number, a0: number, a1: number, ns: number, na: number, k = 1, drop?: (s: number, a: number) => boolean) {
  const P = (s: number, a: number) => lastPoint(style, base, s, a, k)
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= ns; i++)
    for (let j = 0; j <= na; j++) {
      const [x, y, z] = P(s0 + ((s1 - s0) * i) / ns, a0 + ((a1 - a0) * j) / na)
      pos.push(x, y, z)
    }
  for (let i = 0; i < ns; i++)
    for (let j = 0; j < na; j++) {
      const sc = s0 + ((s1 - s0) * (i + 0.5)) / ns
      const ac = a0 + ((a1 - a0) * (j + 0.5)) / na
      if (drop && drop(sc, ac)) continue
      const a = i * (na + 1) + j
      const b = a + na + 1
      idx.push(a, a + 1, b, a + 1, b + 1, b)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return { geo: g, P }
}

/** The sole's outline in plan, as a Shape (x across, y along). */
function soleShape(grow: number) {
  const n = 40
  const pts: Vector2[] = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * PI * 2
    // An ellipse-like loop whose half-width follows the last.
    const s = -Math.cos(a)
    const t = (s + 1) / 2
    const r = Math.pow(Math.max(0, 1 - s * s), s > 0 ? 0.17 : 0.24)
    const side = Math.sin(a) < 0 ? 0.92 : 1
    pts.push(new Vector2(Math.sin(a) * (lastW(t) * side * r + grow), -0.004 + t * (SL + 0.008)))
  }
  return new Shape(pts)
}

/**
 * One sneaker or runner, heel at local (0, 0, 0), toe to +z: a bevelled cupsole (or a tall foam
 * midsole) with its outsole, the upper over the last with its collar opening, the padded collar,
 * the tongue, laces across the eyestays, a toe cap and heel tab, and the three stripes laid on its
 * sides. Mirrored for the right foot.
 */
export function sportShoe(_s: Shop, p: Object3D, look: ShoeLook, x: number, y: number, z: number, yaw: number, right = false) {
  const outer = at(p, x, y, z, yaw)
  if (right) outer.scale.x = -1
  const runner = look.style === 'runner'
  const soleH = runner ? 0.036 : 0.026
  // The outsole and the midsole, extruded from the sole's outline with soft edges.
  const mk = (grow: number, y0: number, y1: number, bevel: number, mat: Material) => {
    const geo = new ExtrudeGeometry(soleShape(grow), { depth: y1 - y0 - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4 })
    geo.rotateX(PI / 2)
    geo.translate(0, y1 - bevel, 0)
    return mesh(outer, geo, mat)
  }
  const outsole = runner ? look.sole : look.sole
  mk(0.004, 0, 0.008, 0.002, outsole)
  mk(runner ? 0.003 : 0.0045, 0.006, soleH, runner ? 0.006 : 0.003, look.sole)
  const base = soleH - 0.003
  const style = look.style
  // The upper, its collar opening cut away over the heel.
  const open = (s: number, a: number) => ((s + 0.5) / 0.36) ** 2 + ((a - PI / 2) / 0.95) ** 2 < 1
  const up = upperSurface(style, base, -1, 1, 0, PI, 56, 28, 1, open)
  mesh(outer, up.geo, look.upper)
  const lining = look.lining ?? look.upper
  // The lining seen through the opening, and the insole.
  const inner = upperSurface(style, base, -0.95, 0.0, 0.15, PI - 0.15, 20, 14, 0.9, (s, a) => !(((s + 0.5) / 0.4) ** 2 + ((a - PI / 2) / 1.1) ** 2 < 1))
  const lm = mesh(outer, inner.geo, lining, 0, 0, 0, false)
  ;(lm.material as Material).side = DoubleSide
  // The padded collar round the opening.
  const rim: Vector3[] = []
  for (let i = 0; i <= 40; i++) {
    const th = (i / 40) * PI * 2
    const s = -0.5 + 0.36 * Math.cos(th)
    const a = PI / 2 + 0.95 * Math.sin(th)
    const [px, py, pz] = up.P(s, a)
    rim.push(new Vector3(px, py - 0.002, pz))
  }
  mesh(outer, new TubeGeometry(new CatmullRomCurve3(rim, true), 48, 0.0065, 8, true), look.upper, 0, 0, 0, false)
  // The tongue, raised over the instep and up out of the opening.
  const tongue = upperSurface(style, base, -0.2, 0.42, PI / 2 - 0.42, PI / 2 + 0.42, 10, 8, 1.035)
  mesh(outer, tongue.geo, lining === look.upper ? look.upper : lining, 0, 0, 0, false)
  // Toe cap and heel tab: overlays of the same last.
  if (look.cap) mesh(outer, upperSurface(style, base, 0.55, 1, 0, PI, 14, 24, 1.012).geo, look.cap, 0, 0, 0, false)
  mesh(outer, upperSurface(style, base, -1, -0.8, 0.1, PI - 0.1, 6, 20, 1.012, (s, a) => Math.abs(a - PI / 2) > 0.55 && s > -0.9).geo, look.heel ?? look.upper, 0, 0, 0, false)
  // The eyestays with their laces crossing.
  const lace = look.lace ?? look.upper
  const rows = 5
  for (let i = 0; i < rows; i++) {
    const s = -0.1 + i * 0.1
    const [lx, ly, lz] = up.P(s, PI / 2 - 0.36)
    const [rx, ry, rz] = up.P(s + 0.05, PI / 2 + 0.36)
    const a = new Vector3(lx, ly + 0.004, lz)
    const b = new Vector3(rx, ry + 0.004, rz)
    const mid = a.clone().add(b).multiplyScalar(0.5).add(new Vector3(0, 0.004, 0))
    mesh(outer, new TubeGeometry(new CatmullRomCurve3([a, mid, b]), 6, 0.0018, 5, false), lace, 0, 0, 0, false)
    const [mx, my, mz] = up.P(s + 0.05, PI / 2 - 0.36)
    const [nx, ny, nz] = up.P(s, PI / 2 + 0.36)
    const c = new Vector3(mx, my + 0.004, mz)
    const d = new Vector3(nx, ny + 0.004, nz)
    mesh(outer, new TubeGeometry(new CatmullRomCurve3([c, c.clone().add(d).multiplyScalar(0.5).add(new Vector3(0, 0.003, 0)), d]), 6, 0.0018, 5, false), lace, 0, 0, 0, false)
  }
  // The bow at the top eyelets.
  for (const sx of [-1, 1]) {
    const [bx, by, bz] = up.P(-0.14, PI / 2)
    const loop = mesh(outer, new TorusGeometry(0.011, 0.0018, 5, 14), lace, bx + sx * 0.01, by + 0.007, bz, false)
    loop.rotation.set(-1.1, sx * 0.5, 0)
  }
  // The three stripes, slanting back from the midfoot towards the eyestay, laid on both sides.
  if (look.stripes) {
    for (const side of [0, 1])
      for (let k = 0; k < 3; k++) {
        const sMid = (runner ? -0.02 : 0.0) + k * 0.11
        const pos: number[] = []
        const idx: number[] = []
        const na = 8
        for (let j = 0; j <= na; j++) {
          const v = j / na
          const a = side ? PI - (0.12 + v * 1.0) : 0.12 + v * 1.0
          // Slant: the top of each stripe leans towards the heel.
          const sc = sMid + 0.12 - v * 0.24
          for (const ds of [-0.032, 0.032]) {
            pos.push(...lastPoint(style, base, sc + ds, a, 1.01))
          }
          if (j) {
            const q = (j - 1) * 2
            idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2)
          }
        }
        const sg = new BufferGeometry()
        sg.setAttribute('position', new Float32BufferAttribute(pos, 3))
        sg.setIndex(idx)
        sg.computeVertexNormals()
        const sm = mesh(outer, sg, look.stripes, 0, 0, 0, false)
        ;(sm.material as Material).side = DoubleSide
      }
  }
  return outer
}

/** A pair: the left shoe and the right a little behind it. */
export function sportPair(s: Shop, p: Object3D, look: ShoeLook, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  sportShoe(s, g, look, -0.062, 0, -0.13, 0.04, false)
  sportShoe(s, g, look, 0.062, 0, -0.15, -0.04, true)
  return g
}

/* ---------- accessories ---------- */

/** A duffel bag lying on its base: a soft barrel, two carry handles, the badge on its end. */
export function duffel(s: Shop, p: Object3D, body: Material, trim: Material, badge: Material, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const b = mesh(g, new CapsuleGeometry(0.13, 0.28, 8, 24), body, 0, 0.12, 0)
  b.rotation.z = PI / 2
  b.scale.set(0.92, 1, 0.95)
  s.e.k.box(g, 0.4, 0.004, 0.012, trim, 0, 0.245, 0, false)
  for (const sz of [-1, 1]) {
    const h = mesh(g, new TorusGeometry(0.075, 0.009, 6, 20, PI), trim, 0, 0.235, sz * 0.045, false)
    h.rotation.y = 0
  }
  mesh(g, new PlaneGeometry(0.1, 0.1), badge, 0, 0.13, 0.124, false)
  return g
}

/** A backpack standing: a soft body, the front pocket, the top grab loop, the straps behind. */
export function backpack(s: Shop, p: Object3D, body: Material, trim: Material, badge: Material, x: number, y: number, z: number, yaw: number) {
  const { k } = s.e
  const g = at(p, x, y, z, yaw)
  k.soft(g, 0.29, 0.43, 0.14, 0.05, body, 0, 0.215, 0)
  k.soft(g, 0.22, 0.2, 0.05, 0.03, body, 0, 0.13, 0.075)
  k.box(g, 0.2, 0.006, 0.006, trim, 0, 0.23, 0.1, false)
  const loop = mesh(g, new TorusGeometry(0.03, 0.006, 6, 14, PI), trim, 0, 0.43, -0.02, false)
  loop.rotation.y = PI / 2
  for (const sx of [-1, 1]) k.soft(g, 0.05, 0.36, 0.015, 0.006, trim, sx * 0.07, 0.22, -0.078)
  mesh(g, new PlaneGeometry(0.08, 0.08), badge, 0, 0.32, 0.071, false)
  return g
}

/** A cap with the badge on its crown. */
export function sportCap(s: Shop, p: Object3D, mat: Material, badge: Material, x: number, y: number, z: number, yaw: number) {
  const g = capModel(s, p, mat, x, y, z, yaw)
  const b = mesh(g, new PlaneGeometry(0.045, 0.045), badge, 0, 0.042, 0.068, false)
  b.rotation.x = -0.55
  return g
}

/** A three-pack of crew socks: three folded pairs under a card header with the badge. */
export function socks(s: Shop, p: Object3D, cloth: Material[], header: Material, x: number, y: number, z: number, yaw: number) {
  const { k } = s.e
  const g = at(p, x, y, z, yaw)
  cloth.forEach((c, i) => k.soft(g, 0.09, 0.022, 0.22, 0.008, c, 0, 0.011 + i * 0.022, 0))
  k.box(g, 0.095, 0.07, 0.003, header, 0, 0.045, 0.111, false)
  return g
}

/** A training bottle: a soft-touch body, a flip lid. */
export function bottle(_s: Shop, p: Object3D, body: Material, lid: Material, x: number, y: number, z: number) {
  const g = at(p, x, y, z)
  lathe(g, [[0.001, 0], [0.035, 0], [0.037, 0.01], [0.037, 0.2], [0.033, 0.215], [0.001, 0.215]], body, 0, 0, 0, 24)
  lathe(g, [[0.001, 0.215], [0.03, 0.215], [0.03, 0.245], [0.012, 0.255], [0.001, 0.255]], lid, 0, 0, 0, 20)
  return g
}
