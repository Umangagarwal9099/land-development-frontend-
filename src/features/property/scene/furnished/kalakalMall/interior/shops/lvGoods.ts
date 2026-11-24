import {
  BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector3, type Material, type Object3D,
} from 'three'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { at, mesh, PI } from './kit'

/*
 * Louis Vuitton's goods for the flagship (2-01): the coated canvases painted as they are printed
 * (Monogram, Damier Ebène, Damier Azur), vachetta and taurillon leathers, brass; and the house's
 * pieces modelled to size: the Speedy, Alma, Neverfull, Capucines, Noé, Pochette Métis and Keepall,
 * the Zippy wallet and Victorine, the Initiales belt, sunglasses, a fragrance, the Courrier
 * Lozine trunk with its lid that lifts, and the Horizon rolling case. Each stands on local y = 0,
 * its front to +z, its width along x. Canvas UVs are in metres (extrusions), so the pattern keeps
 * its true scale on every piece.
 */

const SERIF = '"Cormorant Garamond", Didot, Georgia, serif'

/* ---------- the canvases ---------- */

/** The quatrefoil in a circle, the pointed four-petal flower, the star in a concave diamond, the interlaced LV. */
function motifs(g: CanvasRenderingContext2D, ink: string, s: number) {
  const flowerCircle = (x: number, y: number) => {
    g.save()
    g.translate(x, y)
    g.fillStyle = ink
    g.beginPath()
    g.arc(0, 0, s * 0.5, 0, PI * 2)
    g.fill()
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      const a = (i * PI) / 2
      g.ellipse(Math.cos(a) * s * 0.19, Math.sin(a) * s * 0.19, s * 0.17, s * 0.12, a, 0, PI * 2)
      g.fill()
    }
    g.globalCompositeOperation = 'source-over'
    g.fillStyle = ink
    g.beginPath()
    g.arc(0, 0, s * 0.07, 0, PI * 2)
    g.fill()
    g.restore()
  }
  const pointed = (x: number, y: number) => {
    g.save()
    g.translate(x, y)
    g.fillStyle = ink
    for (let i = 0; i < 4; i++) {
      g.save()
      g.rotate((i * PI) / 2)
      g.beginPath()
      g.moveTo(0, 0)
      g.quadraticCurveTo(s * 0.22, -s * 0.12, s * 0.48, 0)
      g.quadraticCurveTo(s * 0.22, s * 0.12, 0, 0)
      g.fill()
      g.restore()
    }
    g.globalCompositeOperation = 'destination-out'
    g.beginPath()
    g.arc(0, 0, s * 0.06, 0, PI * 2)
    g.fill()
    g.globalCompositeOperation = 'source-over'
    g.restore()
  }
  const diamond = (x: number, y: number) => {
    g.save()
    g.translate(x, y)
    g.fillStyle = ink
    const r = s * 0.48
    g.beginPath()
    g.moveTo(0, -r)
    g.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0)
    g.quadraticCurveTo(r * 0.18, r * 0.18, 0, r)
    g.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0)
    g.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r)
    g.fill()
    g.globalCompositeOperation = 'destination-out'
    g.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + PI / 4
      g.moveTo(0, 0)
      g.lineTo(Math.cos(a - 0.25) * r * 0.32, Math.sin(a - 0.25) * r * 0.32)
      g.lineTo(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48)
      g.lineTo(Math.cos(a + 0.25) * r * 0.32, Math.sin(a + 0.25) * r * 0.32)
    }
    g.fill()
    g.globalCompositeOperation = 'source-over'
    g.restore()
  }
  const lv = (x: number, y: number) => {
    g.save()
    g.translate(x, y)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `600 ${s * 0.72}px ${SERIF}`
    // The L leans under the V, the V a touch high and to the right: the interlaced initials.
    g.save()
    g.translate(-s * 0.12, s * 0.06)
    g.transform(1, 0, -0.18, 1, 0, 0)
    g.fillText('L', 0, 0)
    g.restore()
    g.fillText('V', s * 0.13, -s * 0.04)
    g.restore()
  }
  return { flowerCircle, pointed, diamond, lv }
}

/** The Monogram canvas: the motifs in their staggered rows on brown. One tile = `tile` metres. */
export const monogramPaint = (bg: string, ink: string): Paint => (g, w, h) => {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  // A faint grain of the coated canvas.
  const r = rng(9901)
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)'
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
  const s = w * 0.2
  const m = motifs(g, ink, s)
  // Two rows to the tile: LV · flower · LV · flower, the next row offset by half.
  const at2 = (fx: number, fy: number, f: (x: number, y: number) => void) => {
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) f(fx * w + dx, fy * h + dy)
  }
  at2(0.25, 0.25, m.lv)
  at2(0.75, 0.25, m.flowerCircle)
  at2(0.75, 0.75, m.lv)
  at2(0.25, 0.75, m.diamond)
  at2(0.0, 0.5, m.pointed)
  at2(0.5, 0.0, m.pointed)
}
const damierPaint = (a: string, b: string, line: string): Paint => (g, w, h) => {
  const n = 4
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 ? a : b
      g.fillRect((i * w) / n, (j * h) / n, w / n, h / n)
    }
  // The fine line through every other row of squares, and the faint canvas weave.
  g.strokeStyle = line
  g.lineWidth = 1
  for (let j = 0; j < n; j += 2) {
    g.beginPath()
    g.moveTo(0, ((j + 0.5) * h) / n)
    g.lineTo(w, ((j + 0.5) * h) / n)
    g.stroke()
  }
  const r = rng(77)
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.05)'
    g.fillRect(r() * w, r() * h, 1.5, 1)
  }
}
const grain: Paint = (g, w, h) => {
  g.fillStyle = '#808080'
  g.fillRect(0, 0, w, h)
  const r = rng(515)
  for (let i = 0; i < 3000; i++) {
    const x = r() * w
    const y = r() * h
    const s = 1.5 + r() * 3.5
    const gr = g.createRadialGradient(x, y, 0, x, y, s)
    gr.addColorStop(0, 'rgba(255,255,255,.35)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - s, y - s, 2 * s, 2 * s)
  }
}

export type Canvas = 'monogram' | 'ebene' | 'azur'
export function lvMaterials(e: FloorCtx) {
  const env = e.m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const tex = (paint: Paint, size: number, metres: number) => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    paint(c.getContext('2d')!, size, size)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / metres, 1 / metres)
    t.anisotropy = 8
    return t
  }
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.5) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const grainT = tex(grain, 256, 0.025)
  grainT.colorSpace = ''
  const canvases: Record<Canvas, Material> = {
    monogram: phys({ map: tex(monogramPaint('#5a3b24', '#c8a26a'), 512, 0.15), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 }, 0.35),
    ebene: phys({ map: tex(damierPaint('#5c3d27', '#3c2617', 'rgba(200,160,100,.35)'), 256, 0.08), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 }, 0.35),
    azur: phys({ map: tex(damierPaint('#eae3d5', '#9fb0bf', 'rgba(120,100,80,.3)'), 256, 0.08), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 }, 0.35),
  }
  const leathers = new Map<string, Material>()
  /** Taurillon (grained calf) in a colour. */
  const taurillon = (hex: string) => {
    let l = leathers.get(hex)
    if (!l) leathers.set(hex, (l = phys({ color: hex, roughness: 0.55, clearcoat: 0.15, bumpMap: grainT, bumpScale: 0.7 }, 0.3)))
    return l
  }
  return {
    canvases,
    canvas: (c: Canvas) => canvases[c],
    taurillon,
    vachetta: phys({ color: '#c98a55', roughness: 0.48, clearcoat: 0.2 }, 0.3),
    vachettaDark: phys({ color: '#7a4a2a', roughness: 0.48, clearcoat: 0.2 }, 0.3),
    lozine: phys({ color: '#5e3418', roughness: 0.4, clearcoat: 0.4 }, 0.4),
    brass: std({ color: '#d9b46c', metalness: 1, roughness: 0.2 }, 1.3),
    cherry: phys({ color: '#8c2a26', roughness: 0.8, sheen: 0.5, sheenColor: '#d0806a' }, 0.05),
    beige: phys({ color: '#c9b08a', roughness: 0.85, sheen: 0.5, sheenColor: '#f0dcc0' }, 0.05),
    black: std({ color: '#141414', roughness: 0.3 }, 0.6),
    acetate: phys({ color: '#1a1412', roughness: 0.15, clearcoat: 1 }, 0.9),
    lens: phys({ color: '#3a2a20', roughness: 0.05, transparent: true, opacity: 0.82, clearcoat: 1 }, 1.4),
    glassBottle: phys({ color: '#f1ece2', roughness: 0.02, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false }, 1.6),
    juice: phys({ color: '#e7b980', roughness: 0.1, transparent: true, opacity: 0.8 }, 0.6),
    alu: std({ color: '#c9cdd2', metalness: 1, roughness: 0.3 }, 1.0),
    rubber: std({ color: '#1b1b1b', roughness: 0.8 }, 0.1),
    tex,
    std,
    phys,
  }
}
export type LVM = ReturnType<typeof lvMaterials>

/* ---------- making ---------- */

/** Smooth normals across faces that meet at under ~50°, keeping crisp the corners of a box. */
function smooth(geo: BufferGeometry) {
  geo.computeVertexNormals()
  const pos = geo.getAttribute('position')
  const nor = geo.getAttribute('normal')
  const key = (i: number) => `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`
  const groups = new Map<string, number[]>()
  for (let i = 0; i < pos.count; i++) {
    const kk = key(i)
    const l = groups.get(kk)
    if (l) l.push(i)
    else groups.set(kk, [i])
  }
  const out = new Float32Array(nor.count * 3)
  const n = new Vector3()
  const m = new Vector3()
  for (const ids of groups.values())
    for (const i of ids) {
      n.set(nor.getX(i), nor.getY(i), nor.getZ(i))
      const acc = new Vector3()
      for (const j of ids) {
        m.set(nor.getX(j), nor.getY(j), nor.getZ(j))
        if (n.dot(m) > 0.64) acc.add(m)
      }
      acc.normalize()
      out[i * 3] = acc.x
      out[i * 3 + 1] = acc.y
      out[i * 3 + 2] = acc.z
    }
  geo.setAttribute('normal', new Float32BufferAttribute(out, 3))
  return geo
}

/** A profile in (z, y) extruded across x, `w` wide, softly bevelled, centred on x. UVs in metres. */
function across(shape: Shape, w: number, bevel = 0.006) {
  const geo = new ExtrudeGeometry(shape, { depth: Math.max(0.001, w - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 })
  geo.translate(0, 0, -(w - 2 * bevel) / 2)
  geo.rotateY(PI / 2)
  return smooth(geo)
}
/** A profile in (x, y) extruded through z, `d` deep, centred on z. */
function through(shape: Shape, d: number, bevel = 0.006) {
  const geo = new ExtrudeGeometry(shape, { depth: Math.max(0.001, d - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 })
  geo.translate(0, 0, -(d - 2 * bevel) / 2)
  return smooth(geo)
}
/** A rounded rectangle w × h on its base, centred on its width. */
function rrect(w: number, h: number, r: number, y0 = 0) {
  const s = new Shape()
  s.moveTo(-w / 2 + r, y0)
  s.lineTo(w / 2 - r, y0)
  s.quadraticCurveTo(w / 2, y0, w / 2, y0 + r)
  s.lineTo(w / 2, y0 + h - r)
  s.quadraticCurveTo(w / 2, y0 + h, w / 2 - r, y0 + h)
  s.lineTo(-w / 2 + r, y0 + h)
  s.quadraticCurveTo(-w / 2, y0 + h, -w / 2, y0 + h - r)
  s.lineTo(-w / 2, y0 + r)
  s.quadraticCurveTo(-w / 2, y0, -w / 2 + r, y0)
  return s
}
/** A domed profile: flat base `w` wide, sides up to `hs`, an elliptical crown to `h`. */
function dome(w: number, hs: number, h: number, r = 0.03) {
  const s = new Shape()
  s.moveTo(-w / 2 + r, 0)
  s.lineTo(w / 2 - r, 0)
  s.quadraticCurveTo(w / 2, 0, w / 2, r)
  s.lineTo(w / 2, hs)
  s.absellipse(0, hs, w / 2, h - hs, 0, PI, false, 0)
  s.lineTo(-w / 2, r)
  s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0)
  return s
}
/** A rolled leather handle arching between two points, rising `rise`. */
function handle(p: Object3D, a: [number, number, number], b: [number, number, number], rise: number, r: number, mat: Material) {
  const va = new Vector3(...a)
  const vb = new Vector3(...b)
  const pts: Vector3[] = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const q = va.clone().lerp(vb, t)
    q.y += Math.sin(t * PI) * rise
    pts.push(q)
  }
  return mesh(p, new TubeGeometry(new CatmullRomCurve3(pts), 32, r, 8, false), mat)
}
/** A brass D-ring and a vachetta tab where a handle meets the bag. */
function anchor(p: Object3D, x: number, y: number, z: number, L: LVM, yaw = 0) {
  const g = at(p, x, y, z, yaw)
  const ring = mesh(g, new TorusGeometry(0.009, 0.0022, 6, 16), L.brass, 0, 0.008, 0, false)
  ring.rotation.y = PI / 2
  mesh(g, new BoxGeometry(0.016, 0.018, 0.004), L.vachetta, 0, -0.002, 0, false)
}
/** The padlock with its key bell, hung on a ring. */
function padlock(p: Object3D, x: number, y: number, z: number, L: LVM) {
  const g = at(p, x, y, z, 0)
  mesh(g, new TorusGeometry(0.008, 0.0022, 6, 14, PI), L.brass, 0, 0.0, 0, false)
  const b = mesh(g, new BoxGeometry(0.022, 0.024, 0.009), L.brass, 0, -0.014, 0)
  b.scale.set(1, 1, 1)
}
/** A zip run along points: its brass teeth and a pull. */
function zip(p: Object3D, pts: Vector3[], L: LVM) {
  mesh(p, new TubeGeometry(new CatmullRomCurve3(pts), Math.max(8, pts.length * 3), 0.0028, 5, false), L.brass, 0, 0, 0, false)
  const e = pts[pts.length - 1]
  mesh(p, new BoxGeometry(0.008, 0.004, 0.024), L.vachetta, e.x, e.y + 0.003, e.z + 0.01, false)
}
/** The LV initials as a brass plate (a decal on a thin plaque). */
let initialsTex: CanvasTexture | null = null
/** The LV initials, white on clear, as a texture (for alpha and emissive maps). */
export function initialsTexture() {
  if (!initialsTex) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    g.clearRect(0, 0, 256, 256)
    motifs(g, '#ffffff', 256).lv(128, 140)
    initialsTex = new CanvasTexture(c)
  }
  return initialsTex
}
function initials(p: Object3D, L: LVM, x: number, y: number, z: number, size: number) {
  if (!initialsTex) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    g.clearRect(0, 0, 256, 256)
    motifs(g, '#ffffff', 256).lv(128, 140)
    initialsTex = new CanvasTexture(c)
  }
  const m = new MeshStandardMaterial({ color: '#dcb871', metalness: 1, roughness: 0.18, alphaMap: initialsTex, transparent: true, alphaTest: 0.4, envMap: (L.brass as MeshStandardMaterial).envMap, envMapIntensity: 1.4 })
  m.userData.interior = true
  return mesh(p, new PlaneGeometry(size, size), m, x, y, z, false)
}

/* ---------- the bags ---------- */

export type BagKind = 'speedy' | 'alma' | 'neverfull' | 'capucines' | 'noe' | 'metis' | 'keepall' | 'zippy' | 'victorine'

/** One piece in its material; returns its group (any flap a door_ of its own) and its height. */
export function lvBag(L: LVM, p: Object3D, kind: BagKind, body: Material, id: string) {
  const g = new Group()
  p.add(g)
  let h = 0.2
  switch (kind) {
    case 'speedy':
    case 'keepall': {
      // The barrel: flat base, straight sides, a domed top with its zip; vachetta ends and handles.
      const big = kind === 'keepall'
      const w = big ? 0.45 : 0.3
      const d = big ? 0.22 : 0.17
      const hs = big ? 0.15 : 0.12
      h = big ? 0.27 : 0.21
      mesh(g, across(dome(d, hs, h, 0.035), w, 0.008), body)
      for (const sx of [-1, 1]) {
        const end = mesh(g, across(dome(d * 1.02, hs, h * 1.01, 0.036), 0.012, 0.003), L.vachetta, sx * (w / 2 - 0.004), 0, 0)
        void end
      }
      // Vachetta base trim and the zip along the crown.
      mesh(g, new BoxGeometry(w - 0.02, 0.012, d + 0.004), L.vachetta, 0, 0.006, 0, false)
      const zp: Vector3[] = []
      for (let i = 0; i <= 8; i++) zp.push(new Vector3(-w / 2 + 0.03 + ((w - 0.06) * i) / 8, h + 0.002, 0))
      zip(g, zp, L)
      // Two rolled handles on rings, either side of the zip.
      const hy = hs + (h - hs) * Math.sqrt(1 - (0.035 / (d / 2)) ** 2)
      for (const sz of [-1, 1]) {
        handle(g, [-w * 0.27, hy, sz * 0.035], [w * 0.27, hy, sz * 0.035], big ? 0.13 : 0.1, 0.0065, L.vachetta)
        for (const sx of [-1, 1]) anchor(g, sx * w * 0.27, hy - 0.004, sz * 0.038, L)
      }
      padlock(g, w * 0.3, hy + 0.02, d / 2 - 0.02, L)
      // The name tag on its strap.
      mesh(g, new BoxGeometry(0.05, 0.032, 0.004), L.vachetta, -w * 0.33, hs * 0.85, d / 2 + 0.008, false)
      break
    }
    case 'alma': {
      // The dome: its body through z, vachetta piping round the crown, the zip over it, two handles.
      const w = 0.32
      const d = 0.15
      h = 0.24
      mesh(g, through(dome(w, 0.1, h, 0.03), d, 0.008), body)
      for (const sz of [-1, 1]) {
        const pts: Vector3[] = []
        for (let i = 0; i <= 24; i++) {
          const a = (i / 24) * PI
          pts.push(new Vector3(Math.cos(a) * (w / 2 + 0.002), 0.1 + Math.sin(a) * (h - 0.1 + 0.002), sz * (d / 2 - 0.004)))
        }
        mesh(g, new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.004, 6, false), L.vachetta, 0, 0, 0, false)
      }
      const zp: Vector3[] = []
      for (let i = 0; i <= 20; i++) {
        const a = 0.15 + (i / 20) * (PI - 0.3)
        zp.push(new Vector3(Math.cos(a) * (w / 2), 0.1 + Math.sin(a) * (h - 0.1) + 0.003, 0))
      }
      zip(g, zp, L)
      for (const sz of [-1, 1]) {
        const y0 = 0.1 + (h - 0.1) * Math.sqrt(1 - (0.075 / (w / 2)) ** 2)
        handle(g, [-0.075, y0, sz * 0.03], [0.075, y0, sz * 0.03], 0.09, 0.006, L.vachetta)
        for (const sx of [-1, 1]) anchor(g, sx * 0.075, y0 - 0.006, sz * 0.033, L)
      }
      padlock(g, -0.1, h - 0.04, d / 2 + 0.006, L)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new CylinderGeometry(0.006, 0.007, 0.006, 12), L.brass, sx * (w / 2 - 0.04), -0.001, sz * (d / 2 - 0.03), false)
      break
    }
    case 'neverfull': {
      // The tote: wider at the mouth, its sides drawn in by laces, vachetta trim round the opening,
      // long flat straps; the lining showing at the top.
      const w0 = 0.32
      const w1 = 0.4
      const d = 0.14
      h = 0.29
      const s = new Shape()
      s.moveTo(-w0 / 2 + 0.02, 0)
      s.lineTo(w0 / 2 - 0.02, 0)
      s.quadraticCurveTo(w0 / 2, 0, w0 / 2, 0.02)
      s.quadraticCurveTo(w0 / 2 - 0.01, h * 0.55, w1 / 2, h)
      s.lineTo(-w1 / 2, h)
      s.quadraticCurveTo(-w0 / 2 + 0.01, h * 0.55, -w0 / 2, 0.02)
      s.quadraticCurveTo(-w0 / 2, 0, -w0 / 2 + 0.02, 0)
      const geo = through(s, d, 0.006)
      // Soft: the mouth pinches thinner than the base.
      const pos = geo.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        const t = Math.max(0, pos.getY(i) / h)
        pos.setZ(i, pos.getZ(i) * (1 - 0.45 * t * t))
      }
      smooth(geo)
      mesh(g, geo, body)
      mesh(g, new BoxGeometry(w1 - 0.04, 0.004, d * 0.5), L.cherry, 0, h - 0.004, 0, false)
      for (const sz of [-1, 1]) mesh(g, new BoxGeometry(w1, 0.022, 0.004), L.vachetta, 0, h - 0.011, sz * (d * 0.55) / 2 + sz * 0.003, false)
      for (const sz of [-1, 1]) {
        for (const sx of [-1, 1]) {
          const strap = handle(g, [sx * 0.11, h - 0.02, sz * 0.04], [sx * 0.11, h + 0.0, sz * 0.04], 0, 0.005, L.vachetta)
          void strap
        }
        const st = handle(g, [-0.11, h - 0.01, sz * 0.042], [0.11, h - 0.01, sz * 0.042], 0.24, 0.0055, L.vachetta)
        st.scale.z = 0.5
      }
      // The side laces cinching it.
      for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.003, 0.003, 0.08, 6), L.vachetta, sx * (w0 / 2 + 0.03), h * 0.7, 0, false).rotation.z = sx * 0.35
      break
    }
    case 'capucines':
    case 'metis': {
      // Structured: a box with soft corners, the flap folding over its top and front on a hinge at
      // the back (it lifts), the brass LV (or S-lock) on it, a rolled top handle.
      const cap = kind === 'capucines'
      const w = cap ? 0.31 : 0.25
      const d = cap ? 0.13 : 0.075
      h = cap ? 0.21 : 0.19
      mesh(g, across(rrect(d, h, 0.02), w, 0.006), body)
      mesh(g, new BoxGeometry(w - 0.02, 0.003, d - 0.02), L.beige, 0, h + 0.0, 0, false)
      // The handle, fixed to the body behind the flap's hinge.
      handle(g, [-0.07, h, -0.02], [0.07, h, -0.02], cap ? 0.09 : 0.07, 0.007, cap ? body : L.vachetta)
      for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.022, 0.012, 0.03), cap ? body : L.vachetta, sx * 0.07, h + 0.004, -0.02, false)
      const flap = new Group()
      flap.name = `door_lv_${id}_flap`
      flap.userData.label = 'Flap'
      flap.userData.axis = 'x'
      flap.userData.openAngle = -1.2
      flap.position.set(0, h + 0.004, 0.0)
      g.add(flap)
      const fw = w + 0.004
      const fl = cap ? 0.1 : 0.12
      const top = mesh(flap, new BoxGeometry(fw, 0.005, d / 2 + 0.004), cap ? body : L.canvas('monogram'), 0, 0, d / 4 + 0.002)
      top.userData.front = true
      // The front of the flap falling over the body, its lower corners rounded.
      mesh(flap, through(rrect(fw, fl, 0.025, -fl), 0.005, 0.0015), cap ? body : L.canvas('monogram'), 0, 0, d / 2 + 0.006)
      if (cap) initials(flap, L, 0, -0.05, d / 2 + 0.0095, 0.06)
      else {
        // The S-lock: a brass oval plate with its S bar.
        const lock = at(flap, 0, -fl + 0.035, d / 2 + 0.01, 0)
        const ov = mesh(lock, new CylinderGeometry(0.018, 0.018, 0.004, 24), L.brass, 0, 0, 0, false)
        ov.rotation.x = PI / 2
        ov.scale.set(1.4, 1, 1)
        mesh(lock, new TorusGeometry(0.009, 0.0025, 6, 16, PI * 1.4), L.brass, 0, 0, 0.003, false)
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new CylinderGeometry(0.005, 0.006, 0.005, 12), L.brass, sx * (w / 2 - 0.03), -0.001, sz * (d / 2 - 0.02), false)
      break
    }
    case 'noe': {
      // The bucket: an oblong base drawn in at the top by a vachetta cord through eyelets, a strap.
      const w = 0.26
      const d = 0.17
      h = 0.27
      const plan = rrect(w, d, 0.075, -d / 2)
      const geo = new ExtrudeGeometry(plan, { depth: h - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 14 })
      geo.rotateX(-PI / 2)
      geo.translate(0, 0.006, 0)
      const pos = geo.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        const t = Math.max(0, pos.getY(i) / h)
        const k = 1 - 0.22 * Math.max(0, t - 0.6) / 0.4
        pos.setX(i, pos.getX(i) * k)
        pos.setZ(i, pos.getZ(i) * k)
      }
      smooth(geo)
      mesh(g, geo, body)
      mesh(g, new BoxGeometry(w * 0.7, 0.004, d * 0.55), L.beige, 0, h - 0.006, 0, false)
      const cord = mesh(g, new TorusGeometry(1, 0.005, 6, 48), L.vachetta, 0, h - 0.035, 0, false)
      cord.rotation.x = PI / 2
      cord.scale.set(w * 0.4, d * 0.4, 1)
      handle(g, [-w * 0.4, h - 0.04, 0], [w * 0.4, h - 0.04, 0], 0.3, 0.006, L.vachetta).scale.z = 0.4
      mesh(g, new BoxGeometry(w * 0.86, 0.02, d * 0.8), L.vachetta, 0, 0.01, 0, false)
      break
    }
    case 'zippy': {
      // A zip-around wallet lying on its back... standing on its long edge on a shelf.
      const w = 0.195
      h = 0.1
      mesh(g, across(rrect(0.024, h, 0.008), w, 0.004), body)
      const zp: Vector3[] = []
      for (let i = 0; i <= 12; i++) zp.push(new Vector3(-w / 2 + 0.006 + ((w - 0.012) * i) / 12, h + 0.001, 0))
      zip(g, zp, L)
      mesh(g, new BoxGeometry(0.012, 0.025, 0.006), L.brass, w / 2 - 0.005, h - 0.015, 0.0, false)
      break
    }
    case 'victorine': {
      const w = 0.12
      h = 0.095
      mesh(g, across(rrect(0.028, h, 0.008), w, 0.004), body)
      const fl = mesh(g, new BoxGeometry(w + 0.002, 0.045, 0.004), body, 0, h - 0.022, 0.016)
      void fl
      const snap = mesh(g, new CylinderGeometry(0.007, 0.007, 0.004, 16), L.brass, 0, h - 0.035, 0.019, false)
      snap.rotation.x = PI / 2
      break
    }
  }
  g.userData.h = h
  return g
}

/* ---------- accessories ---------- */

/** The Initiales belt coiled on a shelf, its LV buckle up. */
export function initialesBelt(L: LVM, p: Object3D, strap: Material) {
  const g = new Group()
  p.add(g)
  for (let i = 0; i < 3; i++) {
    const r = 0.045 + i * 0.006
    const t = mesh(g, new CylinderGeometry(r, r, 0.035, 40, 1, true), strap, 0, 0.0175 + i * 0.0001, 0)
    void t
  }
  k2(g, L)
  return g
}
function k2(g: Object3D, L: LVM) {
  const plate = at(g, 0, 0.0175, 0.062, 0)
  initials(plate, L, 0, 0, 0.004, 0.05)
  mesh(plate, new BoxGeometry(0.05, 0.036, 0.004), L.brass, 0, 0, 0, false)
}

/** Sunglasses: acetate fronts, gradient lenses, the temples folded back, the flower stud. */
export function sunglasses(L: LVM, p: Object3D) {
  const g = new Group()
  p.add(g)
  for (const sx of [-1, 1]) {
    const lensShape = rrect(0.056, 0.046, 0.016, -0.023)
    const ring = rrect(0.064, 0.054, 0.02, -0.027)
    ring.holes.push(new Path(lensShape.getPoints(12)))
    mesh(g, through(ring, 0.006, 0.0015), L.acetate, sx * 0.034, 0.03, 0, false)
    mesh(g, through(lensShape, 0.002, 0), L.lens, sx * 0.034, 0.03, 0, false)
    // Temples running back from the hinges, folded in.
    const t = mesh(g, new BoxGeometry(0.004, 0.008, 0.13), L.acetate, sx * 0.064, 0.042, -0.065)
    t.rotation.y = -sx * 0.06
    const stud = mesh(g, new SphereGeometry(0.004, 10, 8), L.brass, sx * 0.067, 0.042, -0.004, false)
    void stud
  }
  mesh(g, new TorusGeometry(0.007, 0.002, 6, 12, PI), L.acetate, 0, 0.038, 0, false)
  return g
}

/** A fragrance: the heavy rounded flacon, the juice, the gold-ringed cap. */
export function fragrance(L: LVM, p: Object3D) {
  const g = new Group()
  p.add(g)
  const s = rrect(0.075, 0.11, 0.02)
  mesh(g, through(s, 0.045, 0.006), L.glassBottle, 0, 0, 0, false)
  mesh(g, through(rrect(0.06, 0.09, 0.015, 0.008), 0.032, 0.004), L.juice, 0, 0, 0, false)
  mesh(g, new CylinderGeometry(0.016, 0.016, 0.006, 24), L.brass, 0, 0.115, 0, false)
  mesh(g, new CylinderGeometry(0.014, 0.014, 0.034, 24), L.black, 0, 0.135, 0, false)
  return g
}

/* ---------- luggage ---------- */

/**
 * The Courrier Lozine trunk: Monogram canvas on a hard case, lozine bound along every edge,
 * brass corners, lock and clasps, leather side handles; the lid lifts on its hinges at the back.
 */
export function trunk(L: LVM, p: Object3D, w: number, h: number, d: number, id: string) {
  const g = new Group()
  p.add(g)
  const lidH = h * 0.32
  const bodyH = h - lidH
  const box = (pp: Object3D, bw: number, bh: number, bd: number, y0: number) => {
    const geo = across(rrect(bd, bh, 0.012, y0), bw, 0.004)
    mesh(pp, geo, L.canvas('monogram'))
    // Lozine bands round its edges and across its faces.
    for (const yy of [y0 + 0.012, y0 + bh - 0.012]) {
      mesh(pp, new BoxGeometry(bw + 0.006, 0.024, 0.006), L.lozine, 0, yy, bd / 2, false)
      mesh(pp, new BoxGeometry(bw + 0.006, 0.024, 0.006), L.lozine, 0, yy, -bd / 2, false)
      mesh(pp, new BoxGeometry(0.006, 0.024, bd + 0.006), L.lozine, bw / 2, yy, 0, false)
      mesh(pp, new BoxGeometry(0.006, 0.024, bd + 0.006), L.lozine, -bw / 2, yy, 0, false)
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      mesh(pp, new BoxGeometry(0.03, bh, 0.008), L.lozine, sx * (bw / 2 - 0.012), y0 + bh / 2, sz * (bd / 2 + 0.001), false)
      // Brass corners.
      for (const yy of [y0 + 0.02, y0 + bh - 0.02]) mesh(pp, new BoxGeometry(0.04, 0.04, 0.012), L.brass, sx * (bw / 2 - 0.016), yy, sz * (bd / 2 - 0.0), false)
    }
  }
  box(g, w, bodyH, d, 0)
  const lid = new Group()
  lid.name = `door_lv_${id}_lid`
  lid.userData.label = 'Trunk lid'
  lid.userData.axis = 'x'
  lid.userData.openAngle = -1.4
  lid.position.set(0, bodyH, -d / 2)
  g.add(lid)
  const inner = at(lid, 0, -bodyH, d / 2, 0)
  box(inner, w, lidH, d, bodyH)
  ;(inner.children[0] as Object3D).userData.front = true
  // The lock and the two clasps on the front, the handles on the ends.
  mesh(g, new BoxGeometry(0.06, 0.07, 0.012), L.brass, 0, bodyH, d / 2 + 0.006, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.04, 0.05, 0.01), L.brass, sx * w * 0.32, bodyH, d / 2 + 0.006, false)
  for (const sx of [-1, 1]) {
    const hd = mesh(g, new TorusGeometry(0.05, 0.008, 6, 20, PI), L.lozine, sx * (w / 2 + 0.01), bodyH * 0.7, 0, false)
    hd.rotation.y = PI / 2
    hd.rotation.x = PI
    hd.scale.set(1, 0.4, 1)
  }
  // The inside of the body: beige lining.
  mesh(g, new BoxGeometry(w - 0.04, 0.004, d - 0.04), L.beige, 0, bodyH - 0.006, 0, false)
  g.userData.h = h
  return g
}

/** The Horizon 55: a hard Monogram case standing on four spinner wheels, its telescopic handle down. */
export function horizon(L: LVM, p: Object3D) {
  const g = new Group()
  p.add(g)
  const w = 0.38
  const h = 0.52
  const d = 0.21
  mesh(g, through(rrect(w, h, 0.05, 0.05), d, 0.02), L.canvas('monogram'))
  // The zip round its middle, the brass-framed top handle, the handle rails.
  mesh(g, new BoxGeometry(w + 0.004, h - 0.06, 0.006), L.vachettaDark, 0, 0.05 + h / 2, 0, false).scale.set(1, 1, 1)
  handle(g, [-0.06, 0.05 + h, 0], [0.06, 0.05 + h, 0], 0.035, 0.008, L.vachettaDark)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.02, 0.02, 0.02), L.alu, sx * 0.08, 0.05 + h + 0.005, -d / 2 + 0.02, false)
  mesh(g, new BoxGeometry(0.2, 0.025, 0.03), L.alu, 0, 0.05 + h + 0.015, -d / 2 + 0.02, false)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    mesh(g, new BoxGeometry(0.03, 0.03, 0.03), L.alu, sx * (w / 2 - 0.035), 0.04, sz * (d / 2 - 0.04), false)
    const wh = mesh(g, new CylinderGeometry(0.022, 0.022, 0.018, 18), L.rubber, sx * (w / 2 - 0.035), 0.022, sz * (d / 2 - 0.04), false)
    wh.rotation.z = PI / 2
  }
  g.userData.h = h + 0.05
  return g
}
