import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, LatheGeometry, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
  type Material, type Object3D, type Texture,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { stoneMaterial } from '../stone'
import { button, lathe, live, play, tube } from './cafe'
import { at, mesh, PI, type Shop } from './kit'

/*
 * Aurelle, the women's salon in unit 1-06: what it is made of and what it uses. The blush plaster
 * the whole room is finished in, carved into the relief of a woman's face and flowing hair (a
 * height field painted on a canvas and raised in geometry, its fine strands in a normal map), the
 * waves across the ceiling, the cream lacquer, beige marble, champagne gold and peach velvet;
 * the styling chair on its gold star base, the arched backlit mirror, the backwash unit, the
 * styling tools and the house range of products with their labels.
 */

export const SALON = {
  plaster: '#e6cbb6',
  cream: '#efe2d3',
  peach: '#e2a98d',
  gold: '#c8a26a',
}
const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

/* ---------- materials ---------- */

export function salonMaterials(e: FloorCtx) {
  const { k, m } = e
  const env = m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.6) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const canvas = (w: number, h: number, paint: Paint) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d')!, w, h)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const velvet = (color: string) => phys({ color, roughness: 0.85, sheen: 1, sheenRoughness: 0.45, sheenColor: '#fff1e6' }, 0.12)
  return {
    std, phys, canvas,
    /** The blush plaster: walls, relief and ceiling alike, finely trowelled. */
    plaster: std({ color: '#ecd6c4', roughness: 0.88, map: tex(512, 512, trowel, 1.6) }, 0.08),
    cream: std({ color: SALON.cream, roughness: 0.3 }, 0.45),
    creamMatte: std({ color: SALON.cream, roughness: 0.6 }, 0.25),
    marble: stoneMaterial(k, 'crema', env, { roughness: 0.1, reflect: 0.75, repeat: 1.6 }),
    gold: std({ color: SALON.gold, metalness: 0.95, roughness: 0.28 }, 1.1),
    goldBrushed: std({ color: '#c09b62', metalness: 0.9, roughness: 0.42 }, 0.9),
    chrome: std({ color: '#e4e6e8', metalness: 1, roughness: 0.08 }, 1.3),
    velvet: velvet(SALON.peach),
    velvetDeep: velvet('#d99a7e'),
    mirror: std({ color: '#f3ece6', metalness: 1, roughness: 0.02 }, 1.7),
    ceramic: std({ color: '#f6f1ea', roughness: 0.12 }, 0.8),
    rubber: std({ color: '#2a2422', roughness: 0.85 }, 0.05),
    black: std({ color: '#1c1a19', roughness: 0.4 }, 0.5),
    blackGloss: std({ color: '#141313', metalness: 0.3, roughness: 0.15 }, 0.9),
    glass: phys({ color: '#f3efe9', roughness: 0.03, transparent: true, opacity: 0.25, depthWrite: false, side: DoubleSide }, 1.2),
    water: phys({ color: '#e9f3f6', roughness: 0.02, transparent: true, opacity: 0.55, depthWrite: false }, 1.4),
    towel: std({ color: '#f4ece3', roughness: 0.98, map: tex(256, 256, terry, 0.12) }, 0.02),
    towelBlush: std({ color: '#ead1c2', roughness: 0.98, map: tex(256, 256, terry, 0.12) }, 0.02),
    bristle: std({ color: '#2b2522', roughness: 0.9 }, 0.02),
    boar: std({ color: '#c7b39a', roughness: 0.9 }, 0.02),
    plastic: (color: string, rough = 0.35) => std({ color, roughness: rough }, 0.5),
    tex,
  }
}
export type SalonMaterials = ReturnType<typeof salonMaterials>

/** A trowelled plaster: soft, broad clouds of tone. */
const trowel: Paint = (g, w, h) => {
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, w, h)
  const r = rng(61)
  for (let i = 0; i < 160; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 20 + r() * 70
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.05)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
}
/** Terry loops, as a fine mottle. */
const terry: Paint = (g, w, h) => {
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, w, h)
  const r = rng(7)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.07})`
    g.fillRect(r() * w, r() * h, 2, 2)
  }
}

/* ---------- relief: a height field painted on a canvas, raised in geometry ---------- */

export interface Relief {
  /** Paints heights (white = highest) into the canvas; metres → pixels is `ppm`, v measured up from the bottom. */
  paint: (g: CanvasRenderingContext2D, ppm: number, W: number, H: number) => void
  /** Width and height in metres; the highest point's depth. */
  w: number
  h: number
  depth: number
  /** Canvas pixels per metre, and geometry segments per metre. */
  ppm: number
  spm: number
}

/**
 * Builds a relief: a plane `w` × `h` facing +z, its vertices raised along +z by the painted
 * heights, with a normal map of the same heights for the detail between vertices.
 */
export function relief(_sm: SalonMaterials, r: Relief, mat: MeshStandardMaterial) {
  const W = Math.round(r.w * r.ppm)
  const H = Math.round(r.h * r.ppm)
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  // GPU-backed: the height field is drawn with blurred strokes and a final blur, which Skia runs
  // about nine times faster on the GPU than in software, and it is read back only once, below.
  const g = cv.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  r.paint(g, r.ppm, W, H)
  const data = g.getImageData(0, 0, W, H).data
  const hAt = (px: number, py: number) => {
    const x = Math.max(0, Math.min(W - 1.001, px))
    const y = Math.max(0, Math.min(H - 1.001, py))
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = x - x0
    const fy = y - y0
    const v = (xx: number, yy: number) => data[(yy * W + xx) * 4] / 255
    return (v(x0, y0) * (1 - fx) + v(x0 + 1, y0) * fx) * (1 - fy) + (v(x0, y0 + 1) * (1 - fx) + v(x0 + 1, y0 + 1) * fx) * fy
  }
  const sx = Math.round(r.w * r.spm)
  const sy = Math.round(r.h * r.spm)
  const geo = new PlaneGeometry(r.w, r.h, sx, sy)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + r.w / 2) * r.ppm
    const v = (r.h / 2 - pos.getY(i)) * r.ppm
    pos.setZ(i, hAt(u, v) * r.depth)
  }
  geo.computeVertexNormals()
  // The normal map: the heights' slopes, so strands and lids show between vertices.
  const nc = document.createElement('canvas')
  nc.width = W
  nc.height = H
  const ng = nc.getContext('2d')!
  const img = ng.createImageData(W, H)
  const k = (r.depth * r.ppm) * 1.0
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * k * 0.5
      const dy = (hAt(x, y + 1) - hAt(x, y - 1)) * k * 0.5
      const n = Math.hypot(dx, dy, 1)
      const i = (y * W + x) * 4
      img.data[i] = (-dx / n) * 127 + 128
      img.data[i + 1] = (dy / n) * 127 + 128
      img.data[i + 2] = (1 / n) * 127 + 128
      img.data[i + 3] = 255
    }
  ng.putImageData(img, 0, 0)
  const nt = new CanvasTexture(nc)
  nt.anisotropy = 8
  const rm = mat.clone()
  rm.map = null
  rm.normalMap = nt
  rm.normalScale.set(0.32, 0.32)
  rm.userData.interior = true
  return { mesh: new Mesh(geo, rm), heightAt: (u: number, v: number) => hAt(u * r.ppm, (r.h - v) * r.ppm) * r.depth }
}

/* ---------- drawing tools for height fields ---------- */

const grey = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255)
  return `rgb(${c},${c},${c})`
}

/** A pen over a height canvas in metres (u right, v up), composing with 'lighten' (raise) or 'multiply' (carve). */
export function pen(g: CanvasRenderingContext2D, ppm: number, H: number) {
  const X = (u: number) => u * ppm
  const Y = (v: number) => (H / ppm - v) * ppm
  /** A smooth path through points (Catmull-Rom as béziers). */
  const path = (pts: [number, number][], closed = false) => {
    const p = new Path2D()
    const n = pts.length
    const P = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]
    p.moveTo(X(pts[0][0]), Y(pts[0][1]))
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1)
      const p1 = P(i)
      const p2 = P(i + 1)
      const p3 = P(i + 2)
      p.bezierCurveTo(
        X(p1[0] + (p2[0] - p0[0]) / 6), Y(p1[1] + (p2[1] - p0[1]) / 6),
        X(p2[0] - (p3[0] - p1[0]) / 6), Y(p2[1] - (p3[1] - p1[1]) / 6),
        X(p2[0]), Y(p2[1]),
      )
    }
    if (closed) p.closePath()
    return p
  }
  const set = (op: GlobalCompositeOperation, blur: number) => {
    g.globalCompositeOperation = op
    g.filter = blur > 0 ? `blur(${blur * ppm}px)` : 'none'
  }
  return {
    X, Y, path,
    fill(p: Path2D, v: number, blur = 0) {
      set('lighten', blur)
      g.fillStyle = grey(v)
      g.fill(p)
    },
    stroke(p: Path2D, width: number, v: number, blur = 0) {
      set('lighten', blur)
      g.strokeStyle = grey(v)
      g.lineWidth = width * ppm
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.stroke(p)
    },
    /** A rounded ridge along a path: three passes, wide and low to narrow and high. */
    ridge(p: Path2D, width: number, v: number, blur = 0.004) {
      this.stroke(p, width, v * 0.72, blur * 1.5)
      this.stroke(p, width * 0.62, v * 0.9, blur)
      this.stroke(p, width * 0.28, v, blur * 0.6)
    },
    /** A mound: a radial gradient from `v` at the centre to `v0` at radius r (an ellipse when ry differs). */
    mound(u: number, v: number, r: number, top: number, edge: number, ry = r) {
      set('lighten', 0)
      g.save()
      g.translate(X(u), Y(v))
      g.scale(1, ry / r)
      const c = (x: number, a: number) => {
        const q = Math.round(Math.max(0, Math.min(1, x)) * 255)
        return `rgba(${q},${q},${q},${a})`
      }
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * ppm)
      gr.addColorStop(0, c(top, 1))
      gr.addColorStop(0.5, c((top + edge) / 2, 0.85))
      gr.addColorStop(1, c(edge, 0))
      g.fillStyle = gr
      g.beginPath()
      g.arc(0, 0, r * ppm, 0, PI * 2)
      g.fill()
      g.restore()
    },
    /** Softens the whole field (a final smoothing). */
    smooth(px: number) {
      const c2 = document.createElement('canvas')
      c2.width = g.canvas.width
      c2.height = g.canvas.height
      c2.getContext('2d')!.drawImage(g.canvas, 0, 0)
      g.globalCompositeOperation = 'copy'
      g.filter = `blur(${px}px)`
      g.drawImage(c2, 0, 0)
    },
    /** Carves a groove: multiplies the heights along the path by `f`. */
    carve(p: Path2D, width: number, f: number, blur = 0.002) {
      set('multiply', blur)
      g.strokeStyle = grey(f)
      g.lineWidth = width * ppm
      g.lineCap = 'round'
      g.stroke(p)
    },
    /** Flattens an area to nothing (behind a mirror): multiplies by 0, softly. */
    clear(p: Path2D, blur: number) {
      set('multiply', blur)
      g.fillStyle = '#000'
      g.fill(p)
    },
    done() {
      g.globalCompositeOperation = 'source-over'
      g.filter = 'none'
    },
  }
}
export type Pen = ReturnType<typeof pen>

/** A stadium (a rectangle with semicircular ends) as a canvas path, centred (u, v), w × h, in metres. */
export function stadiumPath(p: Pen, u: number, v: number, w: number, h: number) {
  const r = w / 2
  const pts: [number, number][] = []
  for (let i = 0; i <= 16; i++) pts.push([u + r * Math.cos(PI - (PI * i) / 16), v + h / 2 - r + r * Math.sin((PI * i) / 16)])
  for (let i = 0; i <= 16; i++) pts.push([u + r * Math.cos((PI * i) / 16), v - h / 2 + r - r * Math.sin((PI * i) / 16)])
  const path = new Path2D()
  path.moveTo(p.X(pts[0][0]), p.Y(pts[0][1]))
  for (const [a, b] of pts) path.lineTo(p.X(a), p.Y(b))
  path.closePath()
  return path
}

/** A five-petalled flower in relief: pointed petals, veins carved, a raised heart. */
export function flower(p: Pen, u: number, v: number, r: number, rot: number, top: number) {
  for (let i = 0; i < 5; i++) {
    const a = rot + (i * 2 * PI) / 5
    const tip: [number, number] = [u + Math.cos(a) * r, v + Math.sin(a) * r]
    const l: [number, number] = [u + Math.cos(a - 0.42) * r * 0.55, v + Math.sin(a - 0.42) * r * 0.55]
    const rr: [number, number] = [u + Math.cos(a + 0.42) * r * 0.55, v + Math.sin(a + 0.42) * r * 0.55]
    const petal = p.path([[u, v], l, tip, rr], true)
    p.fill(petal, top * 0.78, r * 0.06)
    p.stroke(p.path([[u + Math.cos(a) * r * 0.15, v + Math.sin(a) * r * 0.15], [u + Math.cos(a) * r * 0.6, v + Math.sin(a) * r * 0.6]]), r * 0.3, top * 0.88, r * 0.12)
    p.carve(p.path([[u + Math.cos(a) * r * 0.2, v + Math.sin(a) * r * 0.2], [u + Math.cos(a) * r * 0.85, v + Math.sin(a) * r * 0.85]]), r * 0.03, 0.9)
  }
  p.mound(u, v, r * 0.2, top, top * 0.8)
}

/* ---------- the styling chair ---------- */

/**
 * A styling chair as the reference: a peach velvet tub, its back wrapping round into low arms, a
 * deep seat cushion; on a gold hydraulic column with a pump pedal, a gold footring on three
 * spokes, and a gold five-star base on round glides. Faces +z. The tub and seat rise and fall on
 * the column (the pedal is a button); returns the chair and its lift group.
 */
export function stylingChair(s: Shop, sm: SalonMaterials, p: Object3D, x: number, z: number, yaw: number, name: string) {
  const { k } = s.e
  const g = at(p, x, s.y, z, yaw)
  // The five-star base, its glides, the column and the hydraulic boot.
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5 + PI / 5
    const leg = mesh(g, new CylinderGeometry(0.013, 0.022, 0.3, 10), sm.gold, Math.sin(a) * 0.15, 0.05, Math.cos(a) * 0.15)
    leg.rotation.set(PI / 2 - 0.12, 0, 0)
    leg.rotation.order = 'YXZ'
    leg.rotation.y = a
    k.cyl(g, 0.024, 0.026, 0.02, sm.gold, Math.sin(a) * 0.3, 0.012, Math.cos(a) * 0.3, 16)
  }
  k.cyl(g, 0.05, 0.06, 0.05, sm.gold, 0, 0.07, 0, 24)
  lathe(g, [[0.001, 0.09], [0.042, 0.09], [0.046, 0.11], [0.04, 0.13], [0.046, 0.15], [0.04, 0.17], [0.046, 0.19], [0.04, 0.21], [0.036, 0.23], [0.001, 0.23]], sm.chrome, 0, 0, 0, 24)
  // The footring on three spokes.
  mesh(g, new TorusGeometry(0.2, 0.009, 8, 48), sm.gold, 0, 0.22, 0).rotation.x = PI / 2
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3
    tube(g, [Math.sin(a) * 0.035, 0.26, Math.cos(a) * 0.035], [Math.sin(a) * 0.2, 0.22, Math.cos(a) * 0.2], 0.006, sm.gold)
  }
  k.cyl(g, 0.032, 0.036, 0.05, sm.gold, 0, 0.255, 0, 20)
  // What rises: the column's polished ram, the seat plate and the tub.
  const lift = live(g, `${name}_lift`, 'salon')
  k.cyl(lift, 0.026, 0.026, 0.16, sm.chrome, 0, 0.33, 0, 20)
  k.cyl(lift, 0.14, 0.12, 0.03, sm.gold, 0, 0.42, 0, 32)
  const tub = at(lift, 0, 0.435, 0)
  const loop: Vector2[] = [
    [0.18, 0.0], [0.26, 0.02], [0.295, 0.12], [0.305, 0.26], [0.298, 0.36], [0.283, 0.4], [0.262, 0.39], [0.258, 0.3], [0.248, 0.16], [0.22, 0.07], [0.16, 0.05], [0.12, 0.03],
  ].map(([a, b]) => new Vector2(a, b))
  // The tub: a partial lathe open to the front, its back high and its arms low.
  const open = 0.36 * PI
  const shape = (geo: BufferGeometry) => {
    const pp = geo.getAttribute('position')
    for (let i = 0; i < pp.count; i++) {
      const vx = pp.getX(i)
      const vy = pp.getY(i)
      const vz = pp.getZ(i)
      const phi = Math.atan2(vx, vz)
      const back = 0.5 - 0.5 * Math.cos(phi)
      const yy = vy > 0.16 ? 0.16 + (vy - 0.16) * (0.32 + 0.68 * back ** 1.4) : vy
      pp.setXYZ(i, vx * 1.02, yy, vz * 0.92 - 0.02)
    }
    geo.computeVertexNormals()
    return geo
  }
  const shell = shape(new LatheGeometry(loop, 64, open, 2 * PI - 2 * open))
  const capShape = new Shape(loop)
  const caps = [open, 2 * PI - open].map((phi) => {
    const c = new ShapeGeometry(capShape)
    c.rotateY(phi - PI / 2)
    return shape(c)
  })
  const vel = sm.velvet.clone()
  vel.side = DoubleSide
  const tubGeo = mergeGeometries([shell, ...caps].map((q) => (q.deleteAttribute('uv'), q)))
  if (tubGeo) mesh(tub, tubGeo, vel, 0, 0, 0)
  // The seat cushion: a deep, rounded pad.
  lathe(tub, [[0.001, 0.03], [0.21, 0.03], [0.235, 0.06], [0.235, 0.1], [0.215, 0.125], [0.001, 0.13]], sm.velvetDeep, 0, 0, 0.02, 40)
  s.e.shade.rect(x, s.y + 0.012, z, 0.62, 0.62, yaw, 0.3)
  // The pump pedal on the column's side: tap it to raise or lower the seat.
  let up = false
  const pedalHold = at(g, 0.05, 0.1, 0, 0)
  const pedal = live(pedalHold, `${name}_pedal`, 'salon')
  const pb = button(pedal, `${name}_pump`, 'Hydraulic pedal', 'Raise or lower the chair', 0.07, 0, 0, () => {
    up = !up
    const from = lift.position.y
    const to = up ? 0.12 : 0
    play({ dur: 1.4, step: (q) => {
      lift.position.y = from + (to - from) * (1 - (1 - q) ** 2)
      pedal.rotation.z = Math.sin(q * PI * 4) * 0.18
    }, done: () => (pedal.rotation.z = 0) }, pedal)
  }, 'salon')
  mesh(pb, new CylinderGeometry(0.008, 0.008, 0.14, 8), sm.gold, 0, 0, 0).rotation.z = PI / 2
  k.box(pb, 0.04, 0.008, 0.05, sm.rubber, 0.07, 0.006, 0)
  return { g, lift }
}

/* ---------- the arched backlit mirror ---------- */

const stadiumShape = (w: number, h: number) => {
  const r = w / 2
  const s = new Shape()
  s.moveTo(-r, -h / 2 + r)
  s.absarc(0, -h / 2 + r, r, PI, 2 * PI, false)
  s.lineTo(r, h / 2 - r)
  s.absarc(0, h / 2 - r, r, 0, PI, false)
  s.closePath()
  return s
}

let haloTex: Texture | null = null
/** A warm glow round a stadium, painted once (stretched per mirror). */
function halo(sm: SalonMaterials) {
  if (!haloTex)
    haloTex = sm.canvas(256, 512, (g, w, h) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      const r = w * 0.32
      g.shadowColor = '#ffcf9a'
      g.shadowBlur = 38
      g.strokeStyle = '#ffd7a8'
      g.lineWidth = 10
      g.beginPath()
      g.roundRect(w / 2 - r, h * 0.1, 2 * r, h * 0.8, r)
      for (let i = 0; i < 3; i++) g.stroke()
    })
  return haloTex
}

/**
 * An arched mirror w × h, its bottom at local y = 0, facing +z: a thin champagne-gold rim, the
 * glass, and LED strip behind it washing the wall in a warm halo. A touch sensor at its foot
 * switches its halo; returns the group and its halo material.
 */
export function archMirror(_s: Shop, sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, name: string, glows: MeshStandardMaterial[]) {
  const g = at(p, x, y, z, yaw)
  const frame = stadiumShape(w + 0.03, h + 0.03)
  frame.holes.push(stadiumShape(w, h))
  const fg = new ExtrudeGeometry(frame, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 32 })
  mesh(g, fg, sm.gold, 0, h / 2, 0.012)
  const back = new ExtrudeGeometry(stadiumShape(w, h), { depth: 0.012, bevelEnabled: false, curveSegments: 32 })
  mesh(g, back, sm.black, 0, h / 2, 0.012, false)
  mesh(g, new ShapeGeometry(stadiumShape(w, h), 32), sm.mirror, 0, h / 2, 0.0245, false)
  const hm = new MeshStandardMaterial({ color: '#000000', metalness: 1, roughness: 1, emissive: '#ffb878', emissiveMap: halo(sm), emissiveIntensity: 1.6, transparent: true, blending: AdditiveBlending, depthWrite: false })
  hm.userData.interior = true
  glows.push(hm)
  const glow = mesh(g, new PlaneGeometry(w * 1.75, h * 1.22), hm, 0, h / 2, 0.003, false)
  glow.raycast = () => {}
  // The touch sensor: a small frosted disc at the glass's foot.
  let on = true
  const t = button(g, `${name}_touch`, 'Mirror light sensor', 'Switch the mirror light', 0, 0.07, 0.0255, () => {
    on = !on
    glow.visible = on
  }, 'salon')
  mesh(t, new CylinderGeometry(0.012, 0.012, 0.001, 20), sm.std({ color: '#f6efe8', emissive: '#ffe6c8', emissiveIntensity: 0.4, roughness: 0.4 }, 0.2), 0, 0, 0).rotation.x = PI / 2
  return g
}

/* ---------- the backwash unit ---------- */

/**
 * A backwash unit against a wall (local −z): a cream lacquer cabinet carrying a tilted ceramic
 * basin with its neck rest, a gooseneck mixer and a hand shower on its hose; in front, a peach
 * velvet seat on a cream plinth with a backrest that reclines towards the basin and a leg rest.
 * The shower runs from the mixer's lever; the backrest reclines from the button on the seat's side.
 */
export function backwash(s: Shop, sm: SalonMaterials, p: Object3D, x: number, z: number, yaw: number, name: string) {
  const { k } = s.e
  const g = at(p, x, s.y, z, yaw)
  // The cabinet and the basin.
  k.soft(g, 0.66, 0.74, 0.46, 0.02, sm.cream, 0, 0.37, 0.23)
  k.box(g, 0.6, 0.008, 0.005, sm.gold, 0, 0.6, 0.462, false)
  const bowl = at(g, 0, 0.74, 0.3)
  bowl.rotation.x = 0.28
  lathe(bowl, [[0.001, 0.02], [0.12, 0.02], [0.22, 0.08], [0.27, 0.17], [0.285, 0.18], [0.275, 0.19], [0.26, 0.18], [0.21, 0.1], [0.115, 0.045], [0.001, 0.045]], sm.ceramic, 0, 0, 0, 48)
  k.cyl(bowl, 0.03, 0.03, 0.01, sm.chrome, 0, 0.05, 0, 20)
  // The neck rest: a rubber crescent on the bowl's front lip.
  const neck = mesh(bowl, new TorusGeometry(0.07, 0.022, 10, 24, PI), sm.rubber, 0, 0.18, 0.25)
  neck.rotation.set(-PI / 2, 0, 0)
  neck.scale.set(1, 1, 0.8)
  // The mixer: a gooseneck spout and lever at the back of the bowl, the shower on a hose.
  const mx = at(g, 0.16, 0.92, 0.07)
  k.cyl(mx, 0.022, 0.026, 0.06, sm.chrome, 0, 0.03, 0, 20)
  tube(mx, [0, 0.06, 0], [0, 0.26, 0], 0.012, sm.chrome)
  const neckCurve = new CatmullRomCurve3([new Vector3(0, 0.26, 0), new Vector3(0, 0.32, 0.05), new Vector3(0, 0.3, 0.13), new Vector3(0, 0.25, 0.16)])
  mesh(mx, new TubeGeometry(neckCurve, 20, 0.012, 10), sm.chrome, 0, 0, 0)
  const lever = live(mx, `${name}_lever`, 'salon')
  lever.position.set(0, 0.1, 0)
  k.box(lever, 0.012, 0.012, 0.09, sm.chrome, 0.02, 0, 0.04)
  const shower = at(g, -0.16, 0.92, 0.08)
  k.cyl(shower, 0.02, 0.024, 0.05, sm.chrome, 0, 0.025, 0, 16)
  const hose = new CatmullRomCurve3([new Vector3(0, 0.05, 0), new Vector3(0, 0.12, 0.02), new Vector3(0.02, 0.16, 0.05)])
  mesh(shower, new TubeGeometry(hose, 16, 0.007, 8), sm.chrome, 0, 0, 0)
  const head = at(shower, 0.02, 0.17, 0.06)
  head.rotation.x = -0.9
  k.cyl(head, 0.016, 0.014, 0.13, sm.chrome, 0, 0.0, 0, 16)
  k.cyl(head, 0.026, 0.02, 0.03, sm.chrome, 0, 0.075, 0, 20)
  // The water: a fine spray from the hand shower down into the bowl, running while it is on.
  const water = live(g, `${name}_water`, 'salon')
  const stream = mesh(water, new CylinderGeometry(0.016, 0.028, 0.26, 16, 1, true), sm.water, -0.06, 0.86, 0.26, false)
  stream.rotation.x = 0.35
  water.visible = false
  const lv = button(lever, `${name}_tap`, 'Mixer lever', 'Run the shower', 0.02, 0, 0.08, () => {
    play({ dur: 6, step: (q) => {
      water.visible = q < 0.97
      lever.rotation.x = q < 0.9 ? -0.5 : -0.5 * (1 - (q - 0.9) / 0.1)
      stream.scale.x = stream.scale.z = 1 + Math.sin(q * 90) * 0.06
    }, done: () => { water.visible = false; lever.rotation.x = 0 } }, lever)
  }, 'salon')
  k.box(lv, 0.03, 0.03, 0.03, sm.chrome, 0, 0, 0)
  // The seat: a cream plinth, a velvet seat and leg rest, and the backrest on its pivot.
  k.soft(g, 0.6, 0.36, 0.8, 0.03, sm.cream, 0, 0.18, 0.95)
  k.box(g, 0.56, 0.006, 0.004, sm.gold, 0, 0.3, 1.351, false)
  k.soft(g, 0.58, 0.12, 0.62, 0.05, sm.velvet, 0, 0.42, 0.9)
  k.soft(g, 0.5, 0.08, 0.42, 0.035, sm.velvet, 0, 0.36, 1.48)
  k.soft(g, 0.46, 0.32, 0.03, 0.01, sm.cream, 0, 0.18, 1.67)
  for (const sx of [-1, 1]) k.soft(g, 0.07, 0.2, 0.55, 0.03, sm.velvetDeep, sx * 0.32, 0.56, 0.88)
  const pivot = live(g, `${name}_back`, 'salon')
  pivot.position.set(0, 0.46, 0.6)
  pivot.rotation.x = -0.35
  k.soft(pivot, 0.56, 0.62, 0.12, 0.05, sm.velvet, 0, 0.3, -0.04)
  let lie = false
  const rb = button(g, `${name}_recline`, 'Recline button', 'Recline the backrest', 0.36, 0.47, 1.05, () => {
    lie = !lie
    const from = pivot.rotation.x
    const to = lie ? -0.95 : -0.35
    play({ dur: 2.2, step: (q) => (pivot.rotation.x = from + (to - from) * q * q * (3 - 2 * q)) }, pivot)
  }, 'salon')
  mesh(rb, new CylinderGeometry(0.014, 0.014, 0.01, 16), sm.gold, 0, 0, 0).rotation.z = PI / 2
  s.e.shade.rect(x, s.y + 0.012, z, 0.7, 1.7, yaw, 0.35)
  return g
}

/* ---------- the styling tools ---------- */

/** A professional hair dryer lying on its side: body, concentrator nozzle, grip, filter, cable. */
export function hairDryer(sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const body = at(g, 0, 0.045, 0)
  body.rotation.z = PI / 2
  lathe(body, [[0.001, -0.1], [0.035, -0.1], [0.042, -0.08], [0.044, 0.04], [0.04, 0.07], [0.022, 0.12], [0.026, 0.13], [0.001, 0.13]], sm.blackGloss, 0, 0, 0, 32)
  k3(body, sm)
  const grip = mesh(g, new CylinderGeometry(0.018, 0.016, 0.13, 16), sm.blackGloss, -0.04, 0.045, 0.08)
  grip.rotation.x = PI / 2 - 0.25
  tube(g, [-0.04, 0.045, 0.14], [-0.02, 0.01, 0.32], 0.004, sm.black)
  return g
}
function k3(body: Object3D, sm: SalonMaterials) {
  // The rear filter grille and a gold ring.
  mesh(body, new CylinderGeometry(0.036, 0.036, 0.004, 24), sm.goldBrushed, 0, -0.101, 0, false)
  mesh(body, new TorusGeometry(0.043, 0.003, 6, 32), sm.gold, 0, 0.02, 0, false).rotation.x = PI / 2
}

/** A flat iron, closed: two plates on hinged arms, a swivel cable. */
export function straightener(sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  for (const dy of [0.008, 0.024]) {
    const arm = mesh(g, new CylinderGeometry(0.014, 0.012, 0.27, 12), sm.blackGloss, 0, dy, 0)
    arm.rotation.z = PI / 2
    arm.scale.z = 1.6
  }
  mesh(g, new CylinderGeometry(0.0145, 0.0145, 0.004, 16), sm.goldBrushed, -0.13, 0.016, 0).rotation.z = PI / 2
  tube(g, [-0.14, 0.016, 0], [-0.3, 0.008, 0.06], 0.004, sm.black)
  return g
}

/** A curling iron: a gold-plated barrel with its clamp, a black handle. */
export function curlingIron(sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const b = mesh(g, new CylinderGeometry(0.0125, 0.0125, 0.15, 20), sm.gold, 0.06, 0.016, 0)
  b.rotation.z = PI / 2
  const cl = mesh(g, new CylinderGeometry(0.014, 0.014, 0.11, 16, 1, true, 0, PI * 0.8), sm.blackGloss, 0.07, 0.018, 0)
  cl.rotation.z = PI / 2
  const h = mesh(g, new CylinderGeometry(0.014, 0.016, 0.13, 16), sm.blackGloss, -0.08, 0.016, 0)
  h.rotation.z = PI / 2
  tube(g, [-0.15, 0.016, 0], [-0.26, 0.008, -0.05], 0.004, sm.black)
  return g
}

/** A round brush: ceramic barrel with bristles, a long handle. */
export function roundBrush(sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const parts: BufferGeometry[] = []
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 10; j++) {
      const a = (j / 10) * PI * 2 + i * 0.3
      const b = new CylinderGeometry(0.0012, 0.0012, 0.026, 4)
      b.rotateZ(PI / 2)
      b.rotateX(a)
      b.translate(0.03 + i * 0.008, 0, 0)
      b.translate(0, Math.sin(a) * 0.022, Math.cos(a) * 0.022)
      parts.push(b)
    }
  const bristles = mergeGeometries(parts)
  if (bristles) mesh(g, bristles, sm.boar, 0, 0.034, 0, false)
  const barrel = mesh(g, new CylinderGeometry(0.014, 0.014, 0.1, 16), sm.goldBrushed, 0.074, 0.034, 0)
  barrel.rotation.z = PI / 2
  const handle = mesh(g, new CylinderGeometry(0.01, 0.007, 0.15, 12), sm.blackGloss, -0.05, 0.03, 0)
  handle.rotation.z = PI / 2 + 0.06
  return g
}

/** A paddle brush: a cushioned oval pad of pins on a long handle. */
export function paddleBrush(sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const pad = mesh(g, new CylinderGeometry(0.045, 0.045, 0.02, 24), sm.blackGloss, 0.05, 0.012, 0)
  pad.scale.set(1.35, 1, 1)
  const cush = mesh(g, new CylinderGeometry(0.04, 0.04, 0.004, 24), sm.rubber, 0.05, 0.024, 0)
  cush.scale.set(1.35, 1, 1)
  const parts: BufferGeometry[] = []
  for (let i = -5; i <= 5; i++)
    for (let j = -3; j <= 3; j++) {
      if ((i / 5.6) ** 2 + (j / 3.6) ** 2 > 1) continue
      const pin = new CylinderGeometry(0.0012, 0.0012, 0.014, 4)
      pin.translate(0.05 + i * 0.009, 0.032, j * 0.009)
      parts.push(pin)
    }
  const pins = mergeGeometries(parts)
  if (pins) mesh(g, pins, sm.bristle, 0, 0, 0, false)
  const h = mesh(g, new CylinderGeometry(0.012, 0.01, 0.13, 12), sm.blackGloss, -0.06, 0.012, 0)
  h.rotation.z = PI / 2
  h.scale.z = 0.6
  return g
}

/** A cutting comb, a pair of scissors and two section clips on a small tray. */
export function cuttingSet(s: Shop, sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const { k } = s.e
  const g = at(p, x, y, z, yaw)
  k.soft(g, 0.24, 0.012, 0.13, 0.004, sm.gold, 0, 0.006, 0)
  k.box(g, 0.19, 0.004, 0.028, sm.black, 0, 0.014, -0.03)
  for (let i = 0; i < 40; i++) k.box(g, 0.0015, 0.003, 0.016, sm.black, -0.09 + i * 0.0045, 0.014, -0.012, false)
  // Scissors: two blades crossed at the pivot, two finger rings.
  for (const a of [-0.12, 0.12]) {
    const bl = k.box(g, 0.1, 0.002, 0.008, sm.chrome, 0.035, 0.016, 0.03)
    bl.rotation.y = a
  }
  for (const dz of [0.012, 0.05]) mesh(g, new TorusGeometry(0.013, 0.0025, 6, 20), sm.chrome, -0.035, 0.016, dz, false).rotation.x = PI / 2
  for (const dx of [-0.07, -0.03]) k.box(g, 0.045, 0.006, 0.01, sm.black, dx, 0.016, 0.055)
  return g
}

/* ---------- the house range ---------- */

export interface Product {
  key: string
  name: string
  line: string
  size: string
  price: number
  body: string
  specs: string[]
  kind: 'bottle' | 'pump' | 'jar' | 'dropper' | 'can' | 'tube' | 'litre' | 'colour'
  /** Body colour, label ground, ink. */
  col: [string, string, string]
}

export const RANGE: Product[] = [
  { key: 'shampoo', name: 'Repair Shampoo', line: 'Silk Protein', size: '300 ml', price: 1450, kind: 'bottle', col: ['#e9c8b6', '#f6ece4', '#8a5a43'], body: 'A gentle, sulphate-free shampoo with silk protein and rice amino acids that rebuilds dry, coloured or heat-styled hair from the inside.', specs: ['Sulphate- and paraben-free', 'For dry and damaged hair', 'pH 5.5'] },
  { key: 'conditioner', name: 'Repair Conditioner', line: 'Silk Protein', size: '300 ml', price: 1450, kind: 'bottle', col: ['#f2ddd0', '#f6ece4', '#8a5a43'], body: 'The silk protein conditioner: detangles, seals the cuticle and leaves the hair soft and light.', specs: ['Leave 2–3 minutes', 'Silicone-light'] },
  { key: 'mask', name: 'Silk Hair Mask', line: 'Deep Repair', size: '200 ml', price: 1950, kind: 'jar', col: ['#f4e6db', '#c8a26a', '#ffffff'], body: 'A rich weekly treatment of shea butter, silk protein and camellia oil for very dry or chemically treated lengths.', specs: ['Leave 5–10 minutes', 'Once or twice a week'] },
  { key: 'oil', name: 'Argan Hair Oil', line: 'Elixir', size: '100 ml', price: 2200, kind: 'dropper', col: ['#8a4f1d', '#f3e3c8', '#5a3418'], body: 'Cold-pressed Moroccan argan with camellia and vitamin E: tames frizz, adds shine and protects from heat to 230 °C.', specs: ['Two to three drops on damp or dry ends', 'Amber glass, dropper'] },
  { key: 'serum', name: 'Shine Serum', line: 'Glass Finish', size: '50 ml', price: 1650, kind: 'pump', col: ['#f6efe7', '#d7b08b', '#ffffff'], body: 'A weightless finishing serum for a glass-like shine and smooth, frizz-free ends.', specs: ['One pump on dry hair', 'Humidity shield'] },
  { key: 'spray', name: 'Volume Hairspray', line: 'Hold 3', size: '300 ml', price: 1350, kind: 'can', col: ['#d4b083', '#f4e6d6', '#6b4a2b'], body: 'A flexible, brushable hold that builds volume at the root without stiffness or flakes.', specs: ['Medium hold', 'Brushable, no residue'] },
  { key: 'cream', name: 'Heat Protect Cream', line: 'Thermal', size: '150 ml', price: 1250, kind: 'tube', col: ['#efd7c8', '#ffffff', '#8a5a43'], body: 'A light styling cream that shields the hair from blow-dryers and irons to 230 °C and smooths as you style.', specs: ['Apply to damp hair before styling', 'Protects to 230 °C'] },
  { key: 'backbar', name: 'Colour Care Shampoo', line: 'Salon Size', size: '1 L', price: 2950, kind: 'litre', col: ['#dfb8a3', '#f6ece4', '#8a5a43'], body: 'The salon-size colour care shampoo used at the backwash, with UV filters and a pump.', specs: ['1 litre with pump', 'For coloured hair'] },
  { key: 'faceserum', name: 'Rose Face Serum', line: 'Skin', size: '30 ml', price: 2400, kind: 'dropper', col: ['#e8b9b4', '#f8eee9', '#8a4a46'], body: 'A rose-hip and niacinamide serum that evens tone and restores glow.', specs: ['Morning and night', 'Dermatologically tested'] },
  { key: 'colour', name: 'Permanent Colour', line: 'Professional', size: '60 ml', price: 950, kind: 'colour', col: ['#ffffff', '#c8a26a', '#3a2a1e'], body: 'Professional cream colour, mixed with developer at the colour bar: 100% grey coverage and long-lasting shine.', specs: ['Mixed 1:1.5 with developer', 'Salon use'] },
]

/** One label per product in an atlas, so all labels share one texture. */
export function labelAtlas(sm: SalonMaterials) {
  const cols = 4
  const rows = Math.ceil(RANGE.length / cols)
  const cw = 512
  const ch = 512
  const tex = sm.canvas(cols * cw, rows * ch, (g) => {
    RANGE.forEach((pr, i) => {
      const x0 = (i % cols) * cw
      const y0 = Math.floor(i / cols) * ch
      g.fillStyle = pr.col[1]
      g.fillRect(x0, y0, cw, ch)
      g.fillStyle = pr.col[2]
      g.textAlign = 'center'
      g.font = `500 64px ${SERIF}`
      g.fillText('AURELLE', x0 + cw / 2, y0 + ch * 0.3)
      g.fillRect(x0 + cw * 0.42, y0 + ch * 0.35, cw * 0.16, 2)
      g.font = `600 40px ${SANS}`
      g.fillText(pr.name.toUpperCase(), x0 + cw / 2, y0 + ch * 0.5)
      g.font = `italic 400 36px ${SERIF}`
      g.fillText(pr.line, x0 + cw / 2, y0 + ch * 0.61)
      g.font = `500 28px ${SANS}`
      g.fillText(pr.size, x0 + cw / 2, y0 + ch * 0.82)
    })
  })
  const mats = RANGE.map((_, i) => {
    const t = tex.clone()
    t.repeat.set(1 / cols, 1 / rows)
    t.offset.set((i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows)
    t.needsUpdate = true
    return sm.std({ map: t, roughness: 0.4 }, 0.3)
  })
  return mats
}

/** A product of the range, built to size, its label wrapped on the front (+z). */
export function product(sm: SalonMaterials, labels: MeshStandardMaterial[], p: Object3D, key: string, x: number, y: number, z: number, yaw = 0) {
  const i = RANGE.findIndex((q) => q.key === key)
  const pr = RANGE[i]
  const lab = labels[i]
  const g = at(p, x, y, z, yaw)
  const body = sm.std({ color: pr.col[0], roughness: pr.kind === 'dropper' ? 0.05 : 0.3 }, pr.kind === 'dropper' ? 1.0 : 0.5)
  const band = (r: number, y0: number, h: number) => mesh(g, new CylinderGeometry(r + 0.0008, r + 0.0008, h, 32, 1, true, PI - 0.9, 1.8), lab, 0, y0 + h / 2, 0, false)
  switch (pr.kind) {
    case 'bottle': {
      // An oval shampoo bottle with a disc cap.
      lathe(g, [[0.001, 0], [0.03, 0], [0.033, 0.01], [0.033, 0.16], [0.027, 0.175], [0.014, 0.18], [0.001, 0.18]], body, 0, 0, 0, 32).scale.z = 0.7
      lathe(g, [[0.001, 0.178], [0.02, 0.178], [0.02, 0.205], [0.016, 0.21], [0.001, 0.21]], sm.gold, 0, 0, 0, 24)
      band(0.033, 0.03, 0.11).scale.z = 0.7
      break
    }
    case 'litre': {
      lathe(g, [[0.001, 0], [0.042, 0], [0.045, 0.01], [0.045, 0.22], [0.035, 0.24], [0.016, 0.245], [0.001, 0.245]], body, 0, 0, 0, 32)
      k0(g, sm, 0.245, 0.016)
      band(0.045, 0.05, 0.13)
      break
    }
    case 'pump': {
      lathe(g, [[0.001, 0], [0.022, 0], [0.024, 0.006], [0.024, 0.09], [0.012, 0.1], [0.001, 0.1]], sm.glass as Material, 0, 0, 0, 28)
      lathe(g, [[0.001, 0.003], [0.02, 0.003], [0.02, 0.07], [0.001, 0.07]], body, 0, 0, 0, 20)
      k0(g, sm, 0.1, 0.011)
      band(0.0245, 0.02, 0.05)
      break
    }
    case 'dropper': {
      lathe(g, [[0.001, 0], [0.019, 0], [0.021, 0.006], [0.021, 0.075], [0.012, 0.088], [0.009, 0.095], [0.001, 0.095]], body, 0, 0, 0, 28)
      k0(g, sm, 0.095, 0.01, true)
      band(0.0215, 0.015, 0.045)
      break
    }
    case 'jar': {
      lathe(g, [[0.001, 0], [0.04, 0], [0.042, 0.005], [0.042, 0.06], [0.001, 0.06]], body, 0, 0, 0, 36)
      lathe(g, [[0.001, 0.06], [0.044, 0.06], [0.044, 0.085], [0.04, 0.088], [0.001, 0.088]], sm.gold, 0, 0, 0, 36)
      band(0.042, 0.012, 0.042)
      break
    }
    case 'can': {
      lathe(g, [[0.001, 0], [0.026, 0], [0.027, 0.01], [0.027, 0.17], [0.021, 0.185], [0.012, 0.19], [0.001, 0.19]], sm.std({ color: pr.col[0], metalness: 0.7, roughness: 0.3 }, 0.9), 0, 0, 0, 32)
      lathe(g, [[0.001, 0.186], [0.025, 0.186], [0.025, 0.225], [0.02, 0.23], [0.001, 0.23]], sm.std({ color: '#f4e6d6', roughness: 0.3 }, 0.4), 0, 0, 0, 24)
      band(0.027, 0.04, 0.1)
      break
    }
    case 'tube': {
      // A squeeze tube standing on its flip cap.
      lathe(g, [[0.001, 0], [0.019, 0], [0.019, 0.025], [0.001, 0.025]], sm.gold, 0, 0, 0, 24)
      const t = lathe(g, [[0.001, 0.025], [0.024, 0.03], [0.027, 0.09], [0.022, 0.15], [0.004, 0.17], [0.001, 0.17]], body, 0, 0, 0, 28)
      t.scale.z = 0.55
      band(0.027, 0.05, 0.07).scale.z = 0.55
      break
    }
    case 'colour': {
      // A colour tube in its box.
      const bx = new Mesh(new BoxGeometry(0.045, 0.14, 0.035), [body, body, body, body, lab, body])
      bx.position.y = 0.07
      g.add(bx)
      break
    }
  }
  return g
}
function k0(g: Object3D, sm: SalonMaterials, y: number, r: number, dropper = false) {
  if (dropper) {
    lathe(g, [[0.001, y], [r + 0.002, y], [r + 0.002, y + 0.018], [0.001, y + 0.018]], sm.gold, 0, 0, 0, 20)
    lathe(g, [[0.001, y + 0.018], [0.008, y + 0.018], [0.009, y + 0.035], [0.006, y + 0.045], [0.001, y + 0.046]], sm.std({ color: '#2a2422', roughness: 0.6 }, 0.1), 0, 0, 0, 16)
    return
  }
  // A pump head: collar, stem, actuator with its nozzle.
  lathe(g, [[0.001, y], [r + 0.004, y], [r + 0.004, y + 0.016], [0.001, y + 0.016]], sm.gold, 0, 0, 0, 20)
  mesh(g, new CylinderGeometry(0.004, 0.004, 0.025, 8), sm.gold, 0, y + 0.028, 0, false)
  const a = mesh(g, new CylinderGeometry(0.011, 0.011, 0.012, 16), sm.gold, 0, y + 0.045, 0, false)
  void a
  tube(g, [0, y + 0.045, 0], [0, y + 0.043, 0.03], 0.0035, sm.gold, 6)
}
/** A rolled towel (a spiral seen end on), lying along local x. */
export function rolledTowel(sm: SalonMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, blush = false) {
  const g = at(p, x, y, z, yaw)
  const t = mesh(g, new CylinderGeometry(0.055, 0.055, 0.3, 24), blush ? sm.towelBlush : sm.towel, 0, 0.055, 0)
  t.rotation.z = PI / 2
  for (const sx of [-1, 1]) {
    const end = mesh(g, new SphereGeometry(0.055, 18, 10), blush ? sm.towelBlush : sm.towel, sx * 0.15, 0.055, 0, false)
    end.scale.x = 0.15
  }
  return g
}
