import {
  AdditiveBlending, BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, TorusGeometry, Vector2, type BufferGeometry, type Material, type Object3D,
} from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, lathe, live, play, tube } from './cafe'
import { trackSpots } from './goods'
import { at, box, flat, lamp, mesh, onCircuit, openShop, pane, PI, swingLeaf, type Shop } from './kit'
import { backwash, cuttingSet, hairDryer, pen, relief, rolledTowel, salonMaterials, type Pen, type SalonMaterials } from './salonGoods'

/*
 * GRANITE, unit 2-06: a men's grooming studio on the second floor's rear gallery, 3.45 m wide and
 * 6.6 m deep. Built from the reference, a room cut from pale stone:
 *
 *   right     the stone wall: rough, hand-split limestone from floor to ceiling, three tall
 *             mirrors in organic pebble outlines, each ringed by warm light; under each a floating
 *             slab of dark walnut on a rough stone corbel; three barber chairs in ivory bouclé on
 *             square brushed-brass bases
 *   left      the stone opposite, as the mirrors show it: lit oak-lined niches cut into it with the
 *             house range of black and white bottles, a stone bench with bouclé cushions below
 *             them; the reception desk at the door
 *   back      two backwash units, a tool trolley and the UV sterilizer
 *   above     an open ceiling of pale exposed services, white track spots aimed at the mirrors
 *   below     grey-beige terrazzo
 *
 * Interactive: book a service at reception or at any chair, pay at the reception terminal; the
 * chairs rise on their pedals and tilt back on their levers; the mirror lights have touch
 * sensors; the slab drawers, trolley drawers and sterilizer door open (and its UV light switches);
 * the backwash showers run and the seats recline; every product and tool has a card with a model
 * to turn; two switches by the door work the lights and the mirror and niche lighting.
 */

const X0 = 0.075
const X1 = 3.525
const Z0 = -15.925
const ZF = -9.3
const DX0 = 0.9
const DX1 = 2.7
const CEIL = 3.4
const STATIONS = [-10.85, -12.55, -14.25]
const TOP = 0.82
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const SERIF = '"Cormorant Garamond", Georgia, serif'

/* ---------- services, products, the visit ---------- */

const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const SERVICES: [string, number, string][] = [
  ['Haircut & Style', 900, '45 min'], ['Skin Fade', 1100, '50 min'], ['Beard Trim & Shape', 600, '25 min'], ['Hot Towel Shave', 800, '35 min'],
  ['Haircut & Beard', 1400, '70 min'], ['Grey Blending', 1800, '60 min'], ['Scalp Treatment', 1500, '45 min'], ['Charcoal Facial', 1800, '50 min'],
]
const BARBERS = ['Arjun', 'Kabir', 'Vikram']
const SLOTS = ['12:00', '12:45', '13:30', '15:00', '15:45', '16:30', '17:15', '18:00']
let slot = 2
const visit: { name: string; price: number }[] = []
const svcLabel = (s: [string, number, string]) => `${s[0]} · ${s[2]} · ${rupees(s[1])}`
const book = (s: [string, number, string], chair: number) => {
  const t = SLOTS[slot++ % SLOTS.length]
  visit.push({ name: `${s[0]} with ${BARBERS[chair]} (chair ${chair + 1}) at ${t}`, price: s[1] })
  return `Booked ${s[0]} with ${BARBERS[chair]} at chair ${chair + 1}, today at ${t}. Pay at reception.`
}

interface Prod { key: string; name: string; line: string; price: number; body: string; kind: 'jar' | 'tin' | 'dropper' | 'bottle' | 'tube' | 'pump'; dark: boolean }
const RANGE: Prod[] = [
  { key: 'pomade', name: 'Firm Hold Pomade', line: 'Hair · 100 g', price: 1450, kind: 'jar', dark: true, body: 'A water-based pomade with a firm hold and a medium shine that washes out clean.' },
  { key: 'clay', name: 'Matte Clay', line: 'Hair · 100 g', price: 1450, kind: 'jar', dark: false, body: 'A kaolin clay for texture and a strong, matte, natural finish.' },
  { key: 'oil', name: 'Beard Oil', line: 'Beard · 30 ml', price: 1250, kind: 'dropper', dark: true, body: 'Argan, jojoba and cedarwood to soften the beard and calm the skin beneath.' },
  { key: 'balm', name: 'Beard Balm', line: 'Beard · 60 g', price: 1100, kind: 'tin', dark: true, body: 'Shea and beeswax that shapes, tames and conditions.' },
  { key: 'shampoo', name: 'Daily Shampoo', line: 'Hair · 250 ml', price: 1350, kind: 'pump', dark: false, body: 'A gentle daily shampoo with peppermint and tea tree.' },
  { key: 'conditioner', name: 'Daily Conditioner', line: 'Hair · 250 ml', price: 1350, kind: 'pump', dark: true, body: 'A light conditioner that detangles without weight.' },
  { key: 'after', name: 'Aftershave Balm', line: 'Shave · 100 ml', price: 1600, kind: 'bottle', dark: true, body: 'An alcohol-free aftershave balm with aloe and witch hazel.' },
  { key: 'cream', name: 'Shaving Cream', line: 'Shave · 150 ml', price: 950, kind: 'tube', dark: false, body: 'A rich lather for a close, cushioned shave.' },
]

/* ---------- materials ---------- */

/** Pale limestone: warm cream, soft mottling, fine pits. */
const limestone: Paint = (g, w, h) => {
  g.fillStyle = '#d5cec2'
  g.fillRect(0, 0, w, h)
  const r = rng(83)
  for (let i = 0; i < 200; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 20 + r() * 90
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(105,95,80,.09)' : 'rgba(255,250,240,.12)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgba(90,75,55,${0.05 + r() * 0.12})`
    g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5)
  }
}
const terrazzo: Paint = (g, w, h) => {
  g.fillStyle = '#c9c2b6'
  g.fillRect(0, 0, w, h)
  const r = rng(19)
  const chips = ['#8f8a82', '#e8e3da', '#6c675f', '#b3aa9b', '#f2eee6', '#a19885']
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)]
    const s = 1 + r() * (r() < 0.08 ? 6 : 2.5)
    g.beginPath()
    g.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.5), r() * PI, 0, PI * 2)
    g.fill()
  }
}
const walnut: Paint = (g, w, h) => {
  g.fillStyle = '#4a3324'
  g.fillRect(0, 0, w, h)
  const r = rng(29)
  for (let i = 0; i < 220; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '25,15,8' : '120,85,55'},${0.08 + r() * 0.12})`
    g.lineWidth = 0.6 + r() * 2
    g.beginPath()
    const y = r() * h
    g.moveTo(0, y)
    g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 14, w * 0.7, y + (r() - 0.5) * 14, w, y + (r() - 0.5) * 8)
    g.stroke()
  }
}
const boucleKnots: Paint = (g, w, h) => {
  g.fillStyle = '#bdbdbd'
  g.fillRect(0, 0, w, h)
  const r = rng(41)
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.14)'
    g.beginPath()
    g.arc(r() * w, r() * h, 1 + r() * 2.2, 0, PI * 2)
    g.fill()
  }
}

function menMaterials(e: FloorCtx) {
  const { k, m } = e
  const env = m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const stoneMap = tex(1024, 1024, limestone, 1.2)
  return {
    std, tex,
    stone: std({ map: stoneMap, roughness: 0.92 }, 0.06),
    terrazzo: std({ map: tex(1024, 1024, terrazzo, 1.6), roughness: 0.3 }, 0.45),
    walnut: std({ map: tex(512, 512, walnut, 0.8, 0.4), roughness: 0.4 }, 0.35),
    oak: std({ color: '#b48a5a', roughness: 0.5 }, 0.3),
    ceiling: std({ color: '#e7e3dc', roughness: 0.92 }, 0.04),
    duct: std({ color: '#d9d5cd', metalness: 0.4, roughness: 0.5 }, 0.3),
    boucle: mark(new MeshPhysicalMaterial({ color: '#efebe3', map: tex(256, 256, boucleKnots, 0.05), roughness: 0.95, sheen: 0.8, sheenRoughness: 0.6, sheenColor: '#ffffff', envMap: env, envMapIntensity: 0.06 })),
    leather: std({ color: '#6b5240', roughness: 0.45 }, 0.35),
    brass: std({ color: '#c4a06a', metalness: 0.92, roughness: 0.3 }, 1.0),
    chrome: std({ color: '#e1e3e6', metalness: 1, roughness: 0.08 }, 1.3),
    black: std({ color: '#151515', roughness: 0.35 }, 0.5),
    white: std({ color: '#f1efea', roughness: 0.35 }, 0.4),
    mirror: std({ color: '#efece6', metalness: 1, roughness: 0.02 }, 1.7),
    warmLed: std({ color: '#fff1d6', emissive: '#ffcf8a', emissiveIntensity: 2.2, roughness: 0.4 }, 0),
    nicheGlow: std({ color: '#b98d62', emissive: '#ffc58a', emissiveIntensity: 0.3, roughness: 0.6 }, 0.1),
    uv: std({ color: '#6a3cff', emissive: '#6a3cff', emissiveIntensity: 0, roughness: 0.4 }, 0),
    glass: mark(new MeshPhysicalMaterial({ color: '#eef3f2', roughness: 0.03, transparent: true, opacity: 0.2, depthWrite: false, envMap: env, envMapIntensity: 1.2 })),
  }
}
type MM = ReturnType<typeof menMaterials>

/* ---------- the stone relief ---------- */

/**
 * Hand-split limestone as a height field: blocks of irregular outline, each a chiselled face
 * sloping one way, deep joints between them, the surface pitted. `holes` are cleared flat (where
 * mirrors and niches go).
 */
function paintStone(seed: number, holes: (p: Pen) => Path2D[]) {
  return (g: CanvasRenderingContext2D, ppm: number, W: number, H: number) => {
    const p = pen(g, ppm, H)
    const r = rng(seed)
    const wm = W / ppm
    const hm = H / ppm
    // Irregular blocks: a jittered grid of cells, each drawn as a polygon with a sloping gradient.
    const cw = 0.5
    const ch = 0.42
    const jit = (x: number, y: number): [number, number] => {
      const rr = rng(Math.round(x * 97 + y * 131 + seed))
      return [x + (rr() - 0.5) * cw * 0.55, y + (rr() - 0.5) * ch * 0.55]
    }
    for (let iy = -1; iy < hm / ch + 1; iy++)
      for (let ix = -1; ix < wm / cw + 1; ix++) {
        const ox = (iy % 2) * cw * 0.5
        const c = [jit(ix * cw + ox, iy * ch), jit((ix + 1) * cw + ox, iy * ch), jit((ix + 1) * cw + ox, (iy + 1) * ch), jit(ix * cw + ox, (iy + 1) * ch)]
        const path = new Path2D()
        c.forEach(([x, y], i) => (i ? path.lineTo(p.X(x), p.Y(y)) : path.moveTo(p.X(x), p.Y(y))))
        path.closePath()
        const a = r() * PI * 2
        const mx = (c[0][0] + c[2][0]) / 2
        const my = (c[0][1] + c[2][1]) / 2
        const top = 0.55 + r() * 0.45
        const gr = g.createLinearGradient(p.X(mx - Math.cos(a) * cw * 0.6), p.Y(my - Math.sin(a) * ch * 0.6), p.X(mx + Math.cos(a) * cw * 0.6), p.Y(my + Math.sin(a) * ch * 0.6))
        const gv = (v: number) => `rgb(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)})`
        gr.addColorStop(0, gv(top * 0.45))
        gr.addColorStop(0.5 + (r() - 0.5) * 0.3, gv(top))
        gr.addColorStop(1, gv(top * 0.6))
        g.globalCompositeOperation = 'lighten'
        g.filter = `blur(${0.004 * ppm}px)`
        g.fillStyle = gr
        g.fill(path)
        // A few spalled scoops on the face.
        if (r() < 0.5) p.mound(mx + (r() - 0.5) * cw * 0.5, my + (r() - 0.5) * ch * 0.5, 0.05 + r() * 0.06, top * 0.98, top * 0.82)
        // The joint round it, deep.
        p.carve(path, 0.035, 0.35, 0.01)
      }
    // Pitting.
    g.globalCompositeOperation = 'multiply'
    g.filter = 'none'
    for (let i = 0; i < W * H * 0.0012; i++) {
      const v = 200 + Math.floor(r() * 50)
      g.fillStyle = `rgb(${v},${v},${v})`
      g.beginPath()
      g.arc(r() * W, r() * H, 0.5 + r() * 2, 0, PI * 2)
      g.fill()
    }
    for (const hp of holes(p)) p.clear(hp, 0.015)
    p.smooth(0.7)
    p.done()
  }
}

/** A rough stone lump: a smooth-shaded icosahedron pushed about by noise. */
function rock(seed: number, sx: number, sy: number, sz: number, amp = 0.12) {
  let geo: BufferGeometry = new IcosahedronGeometry(1, 3)
  geo.deleteAttribute('normal')
  geo.deleteAttribute('uv')
  geo = mergeVertices(geo)
  const rp = geo.getAttribute('position')
  const rr = rng(seed)
  const ph = [rr() * 6, rr() * 6, rr() * 6]
  for (let j = 0; j < rp.count; j++) {
    const vx = rp.getX(j)
    const vy = rp.getY(j)
    const vz = rp.getZ(j)
    const n = 1 + amp * Math.sin(vx * 4.1 + ph[0]) * Math.cos(vz * 3.7 + ph[1]) + amp * 0.5 * Math.sin(vy * 7 + vx * 5 + ph[2]) + amp * 0.25 * Math.sin(vz * 13 + vy * 11)
    rp.setXYZ(j, vx * n * sx, vy * n * sy, vz * n * sz)
  }
  geo.computeVertexNormals()
  return geo
}

/** Drops the triangles of an indexed plane whose centres fall in any of the rects (local x0, y0, x1, y1): openings in a relief. */
function punch(geo: BufferGeometry, rects: [number, number, number, number][]) {
  const pos = geo.getAttribute('position')
  const idx = geo.getIndex()!
  const keep: number[] = []
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i)
    const b = idx.getX(i + 1)
    const c = idx.getX(i + 2)
    const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3
    const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3
    if (!rects.some(([x0, y0, x1, y1]) => cx > x0 && cx < x1 && cy > y0 && cy < y1)) keep.push(a, b, c)
  }
  geo.setIndex(keep)
}

/* ---------- the pebble mirror ---------- */

/** An organic pebble outline, w × h, centred, its sides gently irregular. */
function pebble(w: number, h: number, seed: number, scale = 1) {
  const r = rng(seed)
  const ph = [r() * 6, r() * 6, r() * 6]
  const pts: Vector2[] = []
  const n = 72
  for (let i = 0; i < n; i++) {
    const t = (i / n) * PI * 2
    const k = 1 + 0.05 * Math.sin(2 * t + ph[0]) + 0.035 * Math.sin(3 * t + ph[1]) + 0.02 * Math.sin(5 * t + ph[2])
    // A superellipse, fuller than an ellipse, a little narrower at the foot.
    const c = Math.cos(t)
    const s = Math.sin(t)
    const ex = Math.sign(c) * Math.abs(c) ** 0.75
    const ey = Math.sign(s) * Math.abs(s) ** 0.9
    const foot = s < 0 ? 1 - 0.1 * -s : 1
    pts.push(new Vector2((w / 2) * ex * k * foot * scale, (h / 2) * ey * k * scale))
  }
  return pts
}

/** The mirror: the glass in the pebble outline, a warm LED line round its edge and a glow on the stone; a touch sensor at its foot. */
function pebbleMirror(mm: MM, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, seed: number, name: string, glows: MeshStandardMaterial[]) {
  const g = at(p, x, y, z, yaw)
  const shape = new Shape(pebble(w, h, seed))
  const back = new ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 2, curveSegments: 4 })
  mesh(g, back, mm.black, 0, h / 2, 0.005)
  mesh(g, new ShapeGeometry(shape), mm.mirror, 0, h / 2, 0.0285, false)
  // The LED line: a ring just outside the glass, behind it.
  const ring = new Shape(pebble(w, h, seed, 1.035))
  ring.holes.push(new Shape(pebble(w, h, seed, 1.005)))
  const led = mm.warmLed.clone()
  led.userData.interior = true
  glows.push(led)
  const ringMesh = mesh(g, new ShapeGeometry(ring), led, 0, h / 2, 0.012, false)
  // The wash on the stone round it.
  const halo = new MeshStandardMaterial({ color: '#000', metalness: 1, roughness: 1, emissive: '#ffb96a', emissiveIntensity: 0.8, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false })
  halo.userData.interior = true
  glows.push(halo)
  const hring = new Shape(pebble(w, h, seed, 1.22))
  hring.holes.push(new Shape(pebble(w, h, seed, 1.03)))
  const hm = mesh(g, new ShapeGeometry(hring), halo, 0, h / 2, 0.006, false)
  hm.raycast = () => {}
  let on = true
  const t = button(g, `${name}_touch`, 'Mirror light sensor', 'Switch the mirror light', 0, 0.1, 0.03, () => {
    on = !on
    ringMesh.visible = on
    hm.visible = on
  }, 'gr')
  mesh(t, new CylinderGeometry(0.012, 0.012, 0.001, 20), mm.warmLed, 0, 0, 0, false).rotation.x = PI / 2
  return g
}

/* ---------- the barber chair ---------- */

/**
 * A barber chair as the reference: an ivory bouclé tub seat with rolled arms, a square plate base
 * in brushed brass, a hydraulic column with a chrome boot, a brass footrest bar. The pedal pumps
 * it up and lets it down; the lever on its side tilts the seat back.
 */
function barberChair(s: Shop, mm: MM, p: Object3D, x: number, z: number, yaw: number, name: string) {
  const { k } = s.e
  const g = at(p, x, s.y, z, yaw)
  k.soft(g, 0.52, 0.025, 0.52, 0.01, mm.brass, 0, 0.0125, 0)
  lathe(g, [[0.001, 0.025], [0.07, 0.025], [0.08, 0.045], [0.065, 0.06], [0.001, 0.06]], mm.brass, 0, 0, 0, 32)
  lathe(g, [[0.001, 0.06], [0.045, 0.06], [0.05, 0.08], [0.045, 0.1], [0.05, 0.12], [0.045, 0.14], [0.05, 0.16], [0.045, 0.18], [0.04, 0.2], [0.001, 0.2]], mm.chrome, 0, 0, 0, 24)
  const lift = live(g, `${name}_lift`, 'gr')
  k.cyl(lift, 0.032, 0.032, 0.22, mm.brass, 0, 0.3, 0, 20)
  // The footrest: a brass T on a stem in front.
  tube(lift, [0, 0.26, 0.04], [0, 0.18, 0.3], 0.012, mm.brass)
  k.box(lift, 0.34, 0.02, 0.06, mm.brass, 0, 0.18, 0.31)
  const tilt = live(lift, `${name}_tilt`, 'gr')
  tilt.position.set(0, 0.41, -0.05)
  const seat = at(tilt, 0, 0, 0.05)
  k.soft(seat, 0.5, 0.05, 0.48, 0.015, mm.brass, 0, 0.0, 0)
  // The tub: a back wrapping round into rolled arms, a deep seat cushion.
  const pts = [[0.2, 0.02], [0.27, 0.05], [0.29, 0.2], [0.285, 0.4], [0.265, 0.46], [0.235, 0.44], [0.23, 0.25], [0.21, 0.1], [0.15, 0.06]].map(([a, b]) => new Vector2(a, b))
  const open = 0.38 * PI
  const shell = new LatheGeometry(pts, 48, open, 2 * PI - 2 * open)
  const pp = shell.getAttribute('position')
  for (let i = 0; i < pp.count; i++) {
    const vx = pp.getX(i)
    const vy = pp.getY(i)
    const vz = pp.getZ(i)
    const phi = Math.atan2(vx, vz)
    const back = 0.5 - 0.5 * Math.cos(phi)
    const yy = vy > 0.18 ? 0.18 + (vy - 0.18) * (0.45 + 0.55 * back ** 1.3) : vy
    pp.setXYZ(i, vx, yy, vz * 0.92 - 0.02)
  }
  shell.computeVertexNormals()
  const bou = mm.boucle.clone()
  bou.side = 2
  mesh(seat, shell, bou, 0, 0.02, 0)
  lathe(seat, [[0.001, 0.03], [0.22, 0.03], [0.24, 0.07], [0.235, 0.12], [0.21, 0.14], [0.001, 0.145]], mm.boucle, 0, 0.02, 0.03, 40)
  // The pump pedal and the recline lever.
  let up = false
  const pedal = live(g, `${name}_pedal`, 'gr')
  pedal.position.set(0.09, 0.08, 0)
  const pb = button(pedal, `${name}_pump`, 'Hydraulic pedal', 'Raise or lower the chair', 0.07, 0, 0, () => {
    up = !up
    const from = lift.position.y
    const to = up ? 0.1 : 0
    play({ dur: 1.4, step: (q) => { lift.position.y = from + (to - from) * (1 - (1 - q) ** 2); pedal.rotation.z = Math.sin(q * PI * 4) * 0.2 }, done: () => (pedal.rotation.z = 0) }, pedal)
  }, 'gr')
  mesh(pb, new CylinderGeometry(0.008, 0.008, 0.14, 8), mm.brass, 0, 0, 0).rotation.z = PI / 2
  k.box(pb, 0.05, 0.01, 0.05, mm.black, 0.07, 0.006, 0)
  let back = false
  const lv = button(lift, `${name}_recline`, 'Recline lever', 'Tilt the seat back', -0.27, 0.43, 0.02, () => {
    back = !back
    const from = tilt.rotation.x
    const to = back ? -0.22 : 0
    play({ dur: 1.6, step: (q) => (tilt.rotation.x = from + (to - from) * q * q * (3 - 2 * q)) }, tilt)
  }, 'gr')
  tube(lv, [0, 0, 0], [-0.02, -0.08, 0.06], 0.006, mm.chrome)
  mesh(lv, new CapsuleGeometry(0.01, 0.03, 4, 10), mm.black, -0.02, -0.09, 0.065, false)
  s.e.shade.rect(x, s.y + 0.012, z, 0.6, 0.6, yaw, 0.35)
  return g
}

/* ---------- tools ---------- */

/** A cordless clipper: a body tapering to the blade, the steel blade and its teeth, the lever, a gold band. */
function clipper(mm: MM, p: Object3D, x: number, y: number, z: number, yaw: number, body: Material) {
  const g = at(p, x, y, z, yaw)
  const c = mesh(g, new CapsuleGeometry(0.023, 0.13, 8, 20), body, 0, 0.022, 0)
  c.rotation.z = PI / 2
  c.scale.set(1, 1, 0.85)
  mesh(g, new TorusGeometry(0.023, 0.003, 6, 24), mm.brass, 0.02, 0.022, 0, false).rotation.y = PI / 2
  const blade = mesh(g, new BoxGeometry(0.008, 0.004, 0.046), mm.chrome, 0.095, 0.03, 0)
  void blade
  for (let i = 0; i < 18; i++) mesh(g, new BoxGeometry(0.006, 0.002, 0.0012), mm.chrome, 0.1, 0.028, -0.021 + i * 0.0025, false)
  k2(g, mm)
  return g
}
function k2(g: Object3D, mm: MM) {
  mesh(g, new BoxGeometry(0.012, 0.004, 0.006), mm.chrome, 0.05, 0.045, 0.0, false)
}
/** A straight razor, open: a black handle, the polished blade folded out. */
function razor(mm: MM, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  k3(g, mm)
  return g
}
function k3(g: Object3D, mm: MM) {
  mesh(g, new BoxGeometry(0.14, 0.006, 0.016), mm.black, -0.04, 0.004, 0)
  mesh(g, new BoxGeometry(0.1, 0.002, 0.018), mm.chrome, 0.07, 0.004, 0.002)
  mesh(g, new CylinderGeometry(0.003, 0.003, 0.012, 8), mm.brass, 0.025, 0.004, 0, false).rotation.x = PI / 2
}
/** A neck duster: a short wooden handle and a fan of soft bristles. */
function duster(mm: MM, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const h = mesh(g, new CylinderGeometry(0.012, 0.014, 0.1, 12), mm.walnut, -0.05, 0.013, 0)
  h.rotation.z = PI / 2
  const b = mesh(g, new CylinderGeometry(0.03, 0.016, 0.07, 16), mm.white, 0.03, 0.02, 0)
  b.rotation.z = PI / 2
  b.scale.set(1, 1, 0.45)
  return g
}
/** A water mister: a clear-black bottle with a trigger head. */
function mister(mm: MM, p: Object3D, x: number, y: number, z: number) {
  const g = at(p, x, y, z)
  lathe(g, [[0.001, 0], [0.03, 0], [0.032, 0.01], [0.032, 0.13], [0.02, 0.15], [0.012, 0.16], [0.001, 0.16]], mm.black, 0, 0, 0, 24)
  mesh(g, new BoxGeometry(0.03, 0.04, 0.05), mm.black, 0, 0.18, 0.01)
  mesh(g, new BoxGeometry(0.008, 0.03, 0.012), mm.black, 0, 0.155, 0.03, false)
  return g
}

/* ---------- the house range ---------- */

let labelMats: Map<string, MeshStandardMaterial> | null = null
function labels(mm: MM, k: FloorCtx['k']) {
  if (!labelMats) {
    labelMats = new Map()
    for (const pr of RANGE) {
      const t = k.tex.painted(256, 256, (g, w, h) => {
        g.fillStyle = pr.dark ? '#1b1a19' : '#efece5'
        g.fillRect(0, 0, w, h)
        g.fillStyle = pr.dark ? '#e8e2d6' : '#1b1a19'
        g.textAlign = 'center'
        g.font = `600 ${h * 0.16}px ${SERIF}`
        g.fillText('GRANITE', w / 2, h * 0.3)
        g.fillRect(w * 0.38, h * 0.36, w * 0.24, 2)
        g.font = `700 ${h * 0.09}px ${SANS}`
        g.fillText(pr.name.toUpperCase(), w / 2, h * 0.55)
        g.font = `500 ${h * 0.075}px ${SANS}`
        g.fillText(pr.line, w / 2, h * 0.7)
      })
      labelMats.set(pr.key, mm.std({ map: t, roughness: 0.4 }, 0.3))
    }
  }
  return labelMats
}
function product(mm: MM, k: FloorCtx['k'], p: Object3D, key: string, x: number, y: number, z: number) {
  const pr = RANGE.find((q) => q.key === key)!
  const lab = labels(mm, k).get(key)!
  const g = at(p, x, y, z, 0)
  const body = pr.dark ? mm.black : mm.white
  const band = (r: number, y0: number, hh: number) => mesh(g, new CylinderGeometry(r + 0.0008, r + 0.0008, hh, 28, 1, true, PI - 0.9, 1.8), lab, 0, y0 + hh / 2, 0, false)
  switch (pr.kind) {
    case 'jar':
      lathe(g, [[0.001, 0], [0.04, 0], [0.041, 0.04], [0.001, 0.04]], body, 0, 0, 0, 32)
      lathe(g, [[0.001, 0.04], [0.043, 0.04], [0.043, 0.06], [0.001, 0.06]], pr.dark ? mm.white : mm.black, 0, 0, 0, 32)
      band(0.041, 0.006, 0.03)
      break
    case 'tin':
      lathe(g, [[0.001, 0], [0.04, 0], [0.04, 0.03], [0.001, 0.03]], mm.black, 0, 0, 0, 32)
      mesh(g, new CylinderGeometry(0.039, 0.039, 0.001, 32), lab, 0, 0.0305, 0, false)
      break
    case 'dropper':
      lathe(g, [[0.001, 0], [0.019, 0], [0.021, 0.006], [0.021, 0.075], [0.012, 0.088], [0.009, 0.095], [0.001, 0.095]], mm.std({ color: '#3b2414', roughness: 0.05, transparent: true, opacity: 0.85 }, 1.0), 0, 0, 0, 24)
      lathe(g, [[0.001, 0.095], [0.011, 0.095], [0.011, 0.11], [0.008, 0.112], [0.008, 0.135], [0.004, 0.14], [0.001, 0.14]], mm.black, 0, 0, 0, 16)
      band(0.0215, 0.015, 0.045)
      break
    case 'bottle':
      lathe(g, [[0.001, 0], [0.028, 0], [0.03, 0.01], [0.03, 0.13], [0.014, 0.15], [0.012, 0.165], [0.001, 0.165]], body, 0, 0, 0, 24)
      lathe(g, [[0.001, 0.165], [0.014, 0.165], [0.014, 0.19], [0.001, 0.19]], mm.brass, 0, 0, 0, 16)
      band(0.03, 0.03, 0.08)
      break
    case 'pump':
      lathe(g, [[0.001, 0], [0.032, 0], [0.034, 0.01], [0.034, 0.17], [0.018, 0.185], [0.001, 0.185]], body, 0, 0, 0, 24)
      lathe(g, [[0.001, 0.185], [0.012, 0.185], [0.012, 0.2], [0.004, 0.2], [0.004, 0.225], [0.001, 0.225]], mm.black, 0, 0, 0, 12)
      mesh(g, new BoxGeometry(0.03, 0.012, 0.014), mm.black, 0.005, 0.23, 0, false)
      band(0.034, 0.04, 0.09)
      break
    case 'tube': {
      lathe(g, [[0.001, 0], [0.02, 0], [0.02, 0.025], [0.001, 0.025]], mm.black, 0, 0, 0, 20)
      const t = lathe(g, [[0.001, 0.025], [0.024, 0.03], [0.027, 0.09], [0.022, 0.15], [0.004, 0.17], [0.001, 0.17]], body, 0, 0, 0, 24)
      t.scale.z = 0.55
      band(0.027, 0.05, 0.07).scale.z = 0.55
      break
    }
  }
  return g
}
const prodCard = (mm: MM, k: FloorCtx['k'], key: string): Omit<EquipmentInfo, 'place'> => {
  const pr = RANGE.find((q) => q.key === key)!
  return {
    title: pr.name, kind: `GRANITE · ${pr.line}`, body: pr.body, specs: ['Made for men\'s hair, beard and skin', 'Used at the chairs', rupees(pr.price)],
    inspect: () => { const g = new Group(); product(mm, k, g, key, 0, 0, 0); return g },
    choices: { label: 'Quantity', options: ['1', '2', '3'] },
    action: { label: 'Add to bill', run: (q) => { const n = Number(q ?? 1); for (let i = 0; i < n; i++) visit.push({ name: pr.name, price: pr.price }); return `Added ${n} × ${pr.name}. Pay at reception.` } },
  }
}

/* ---------- the studio ---------- */

export function buildMenSalon(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const mm = menMaterials(e)
  // The backwash and tools from the salon kit, in this room's materials.
  const base = salonMaterials(e)
  const sm: SalonMaterials = { ...base, velvet: mm.leather as never, velvetDeep: mm.leather as never, cream: mm.stone, ceramic: mm.white, towel: base.towel, towelBlush: base.towel }
  const place = `Floor 2 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const display = circuit()
  const glows: MeshStandardMaterial[] = [mm.warmLed, mm.nicheGlow]
  const led = onCircuit(s, lux.led as MeshStandardMaterial)
  const HIT = new MeshBasicMaterial({ visible: false })

  /* ---------- floor, ceiling, walls ---------- */
  flat(g, [[X0, Z0], [X1, Z0], [X1, ZF], [X0, ZF]], Y + 0.006, mm.terrazzo, false, [], 'gr_floor')
  flat(g, [[X0, Z0], [X1, Z0], [X1, ZF], [X0, ZF]], Y + CEIL, mm.ceiling, true, [], 'gr_ceiling')
  mesh(g, new CylinderGeometry(0.16, 0.16, ZF - Z0 - 0.2, 20), mm.duct, 1.0, Y + CEIL - 0.25, (Z0 + ZF) / 2).rotation.x = PI / 2
  k.box(g, 0.25, 0.08, ZF - Z0 - 0.2, mm.duct, 2.2, Y + CEIL - 0.1, (Z0 + ZF) / 2)
  for (const x of [1.6, 2.75]) trackSpots(s, g, x, Z0 + 0.4, x, ZF - 0.3, Y + CEIL, 5, led, x > 2 ? -PI / 2 : PI / 2, 0.6)
  {
    const rf = relief(base, { paint: paintStone(23, () => []), w: X1 - X0 - 0.2, h: CEIL, depth: 0.05, ppm: 150, spm: 40 }, mm.stone)
    rf.mesh.position.set((X0 + X1) / 2 - 0.1, Y + CEIL / 2, Z0 + 0.004)
    ;(rf.mesh.material as MeshStandardMaterial).map = mm.stone.map
    g.add(rf.mesh)
    k.box(g, X1 - X0, CEIL, 0.01, mm.stone, (X0 + X1) / 2, Y + CEIL / 2, Z0 + 0.005)
  }

  /* ---------- the stone wall with the stations (east) ---------- */
  const MW = 0.78
  const MH = 1.72
  const MY = TOP + 0.08
  {
    const wz0 = Z0 + 0.01
    const wz1 = ZF - 0.08
    const W = wz1 - wz0
    const rf = relief(base, {
      paint: paintStone(7, (p) => STATIONS.map((z) => {
        const u0 = z - wz0
        const pts = pebble(MW, MH, 30 + STATIONS.indexOf(z), 1.3)
        const path = new Path2D()
        pts.forEach((v, i) => (i ? path.lineTo(p.X(u0 + v.x), p.Y(MY + MH / 2 + v.y)) : path.moveTo(p.X(u0 + v.x), p.Y(MY + MH / 2 + v.y))))
        path.closePath()
        return path
      })),
      w: W, h: CEIL, depth: 0.09, ppm: 150, spm: 40,
    }, mm.stone)
    rf.mesh.rotation.y = -PI / 2
    rf.mesh.position.set(X1 - 0.004, Y + CEIL / 2, (wz0 + wz1) / 2)
    ;(rf.mesh.material as MeshStandardMaterial).map = mm.stone.map
    g.add(rf.mesh)
    k.box(g, 0.01, CEIL, W, mm.stone, X1 - 0.002, Y + CEIL / 2, (wz0 + wz1) / 2)
  }
  STATIONS.forEach((z, i) => {
    // The mirror, set on the stone.
    const mg = pebbleMirror(mm, g, X1 - 0.03, Y + MY, z, -PI / 2, MW, MH, 30 + i, `m${i}`, glows)
    info(s, mg, {
      title: `Chair ${i + 1} · ${BARBERS[i]}`, kind: 'Barber station',
      body: `${BARBERS[i]}'s chair: cuts, fades, beard work and shaves. Choose a service to book it here; the mirror's light has a touch sensor at its foot.`,
      specs: SERVICES.map((sv) => `${sv[0]} · ${sv[2]} · ${rupees(sv[1])}`),
      choices: { label: 'Service', options: SERVICES.map(svcLabel) },
      action: { label: 'Book this chair', run: (q) => { const sv = SERVICES.find((x) => svcLabel(x) === q); return sv ? book(sv, i) : 'Choose a service first.' } },
    }, 0.01)
    // The floating walnut slab on its rough stone corbel, a drawer in its front edge.
    const sx0 = X1 - 0.4
    const slab = at(g, (sx0 + X1) / 2, Y + TOP, z, 0)
    k.box(slab, X1 - sx0, 0.045, 1.15, mm.walnut, 0, -0.0225, 0)
    k.box(slab, 0.38, 0.06, 0.6, mm.walnut, 0.01, -0.075, 0)
    const d = new Group()
    d.name = `drawer_gr_slab_${i}`
    d.userData.label = 'Drawer'
    d.userData.slide = [-0.3, 0, 0]
    d.position.set(-(X1 - sx0) / 2 + 0.005, -0.075, 0)
    slab.add(d)
    k.box(d, 0.018, 0.052, 0.56, mm.walnut, -0.004, 0, 0).userData.front = true
    k.box(d, 0.008, 0.006, 0.16, mm.brass, -0.016, 0.0, 0)
    const c = new Group()
    c.name = 'contents'
    d.add(c)
    k.box(c, 0.34, 0.004, 0.52, mm.black, 0.17, -0.022, 0, false)
    for (let j = 0; j < 4; j++) k.box(c, 0.12, 0.012, 0.025, j % 2 ? mm.black : mm.chrome, 0.15, -0.014, -0.18 + j * 0.12, false)
    // The corbel: a rough block of the same stone.
    mesh(g, rock(50 + i, 0.17, 0.16, 0.3, 0.14), mm.stone, X1 - 0.17, Y + TOP - 0.2, z)
    // On the slab: the tools of the chair, a product or two.
    const top = Y + TOP
    const set = i % 3
    const tc = (t: Object3D, title: string, kind: string, body: string, specs: string[], model: (p: Group) => void) => info(s, t, { title, kind, body, specs, inspect: () => { const q = new Group(); model(q); return q } }, 0.01)
    tc(clipper(mm, g, X1 - 0.22, top, z - 0.35, PI / 2 + 0.3, set === 1 ? mm.brass : mm.black), 'Cordless Clipper', 'Barber tool', 'A professional cordless clipper with a fade blade and a rotary motor: 0.5 to 3 mm by the lever, 120 minutes a charge.', ['Rotary motor, 7200 strokes a minute', 'Zero-gap fade blade', 'Lever taper 0.5–3 mm'], (q) => clipper(mm, q, 0, 0, 0, 0, mm.black))
    tc(razor(mm, g, X1 - 0.2, top, z + 0.32, PI / 2 - 0.2), 'Straight Razor', 'Barber tool', 'A shavette straight razor with a single-use blade, sterilized between clients, for necklines and the hot-towel shave.', ['Replaceable blades', 'Stainless steel'], (q) => razor(mm, q, 0, 0, 0, 0))
    if (set === 0) tc(hairDryer(sm, g, X1 - 0.2, top, z + 0.05, PI / 2 + 0.2), 'Professional Hair Dryer', 'Styling tool', 'A 2,000 W dryer with a narrow concentrator for styling and setting.', ['2,000 W AC motor', 'Cool shot'], (q) => hairDryer(sm, q, 0, 0, 0, 0))
    if (set === 1) tc(cuttingSet(s, sm, g, X1 - 0.2, top, z + 0.05, PI / 2), 'Scissors & Comb', 'Barber tool', 'Japanese steel scissors and a carbon barber comb on a brass tray.', ['6" offset scissors', 'Heat-resistant carbon comb'], (q) => cuttingSet(s, sm, q, 0, 0, 0, 0))
    if (set === 2) tc(duster(mm, g, X1 - 0.2, top, z + 0.05, PI / 2), 'Neck Duster', 'Barber tool', 'A soft-bristled neck duster to sweep away cut hair.', ['Synthetic bristles', 'Walnut handle'], (q) => duster(mm, q, 0, 0, 0, 0))
    tc(mister(mm, g, X1 - 0.08, top, z - 0.5), 'Water Mister', 'Barber tool', 'A fine-mist water spray for dampening hair while cutting.', ['300 ml'], (q) => mister(mm, q, 0, 0, 0))
    const pg = at(g, X1 - 0.08, top, z + 0.48, 0)
    product(mm, k, pg, ['pomade', 'oil', 'clay'][set], 0, 0, 0)
    info(s, pg, prodCard(mm, k, ['pomade', 'oil', 'clay'][set]), 0.008)
    // The chair.
    const ch = barberChair(s, mm, g, X1 - 0.82, z, PI / 2, `c${i}`)
    info(s, ch, {
      title: 'Barber Chair', kind: 'Hydraulic barber chair',
      body: 'Ivory bouclé on a square brushed-brass base: pump the pedal to raise it, pull the lever on its side to tilt the seat back for a shave or a beard trim.',
      specs: ['Hydraulic lift 100 mm', 'Tilting seat', 'Bouclé, brushed brass, chrome'],
    }, 0.01)
  })

  /* ---------- the stone wall opposite (west): niches, the bench, reception ---------- */
  const CL = 0.2
  const NZ = [-13.4, -12.55, -11.7]
  const NY = [1.3, 1.85]
  const NW = 0.42
  const NH = 0.42
  {
    const wz0 = -14.15
    const wz1 = ZF - 0.08
    const W = wz1 - wz0
    const xf = X0 + CL
    const rf = relief(base, {
      paint: paintStone(11, (p) => NZ.flatMap((z) => NY.map((y) => {
        const path = new Path2D()
        const u0 = W - (z - wz0) - NW / 2 - 0.02
        path.rect(p.X(u0), p.Y(y + NH + 0.02), (NW + 0.04) * 150, (NH + 0.04) * 150)
        return path
      }))),
      w: W, h: CEIL, depth: 0.08, ppm: 150, spm: 40,
    }, mm.stone)
    rf.mesh.rotation.y = PI / 2
    rf.mesh.position.set(xf + 0.004, Y + CEIL / 2, (wz0 + wz1) / 2)
    // Real openings for the niches (local x runs towards −z).
    punch(rf.mesh.geometry, NZ.flatMap((z) => NY.map((y): [number, number, number, number] => {
      const lx = (wz0 + wz1) / 2 - z
      const ly = y - CEIL / 2
      return [lx - NW / 2, ly, lx + NW / 2, ly + NH]
    })))
    ;(rf.mesh.material as MeshStandardMaterial).map = mm.stone.map
    g.add(rf.mesh)
    // Behind the backwashes the stone carries on, thinner.
    const bz = wz0 - Z0 - 0.02
    const rb = relief(base, { paint: paintStone(31, () => []), w: bz, h: CEIL, depth: 0.04, ppm: 150, spm: 40 }, mm.stone)
    rb.mesh.rotation.y = PI / 2
    rb.mesh.position.set(X0 + 0.004, Y + CEIL / 2, Z0 + 0.01 + bz / 2)
    ;(rb.mesh.material as MeshStandardMaterial).map = mm.stone.map
    g.add(rb.mesh)
    // The cladding's thickness: the return at its end.
    k.box(g, CL, CEIL, 0.02, mm.stone, X0 + CL / 2, Y + CEIL / 2, wz0 + 0.01)
    // The niches: oak-lined boxes lit from within, the house range in them.
    NZ.forEach((z, ci) => NY.forEach((y, ri) => {
      const nb = at(g, X0, Y + y, z, PI / 2)
      const D = CL + 0.05
      k.box(nb, NW + 0.04, 0.02, D, mm.oak, 0, 0.0, D / 2)
      k.box(nb, NW + 0.04, 0.02, D, mm.oak, 0, NH, D / 2)
      for (const sx of [-1, 1]) k.box(nb, 0.02, NH + 0.02, D, mm.oak, sx * (NW / 2 + 0.01), NH / 2, D / 2)
      k.box(nb, NW, NH, 0.01, mm.nicheGlow, 0, NH / 2, 0.01)
      k.box(nb, NW - 0.06, 0.004, 0.01, mm.warmLed, 0, NH - 0.024, CL - 0.04, false)
      const keys = [['shampoo', 'conditioner'], ['after', 'cream'], ['pomade', 'clay', 'balm'], ['oil', 'oil', 'balm'], ['shampoo', 'after'], ['conditioner', 'cream']][ci * 2 + ri]
      const row = at(nb, 0, 0.012, CL * 0.62, 0)
      keys.forEach((key, j) => product(mm, k, row, key, -((keys.length - 1) * 0.1) / 2 + j * 0.1, 0, 0))
      info(s, row, prodCard(mm, k, keys[0]), 0.006)
    }))
    // The bench below: a stone ledge with ivory bouclé cushions.
    const bz0 = -14.05
    const bz1 = -11.35
    k.box(g, 0.48, 0.38, bz1 - bz0, mm.stone, X0 + CL + 0.24, Y + 0.19, (bz0 + bz1) / 2)
    const cushions = at(g, X0 + CL + 0.24, Y + 0.38, (bz0 + bz1) / 2, PI / 2)
    for (let i = 0; i < 3; i++) k.soft(cushions, (bz1 - bz0) / 3 - 0.02, 0.08, 0.44, 0.03, mm.boucle, -(bz1 - bz0) / 2 + ((bz1 - bz0) / 3) * (i + 0.5), 0.04, 0)
    info(s, cushions, { title: 'Waiting Bench', kind: 'Seating · 4', body: 'A ledge of the same stone with ivory bouclé cushions, under the lit niches of the house range. Coffee and water while you wait.', specs: ['2.7 m long', 'Bouclé on stone'] }, 0.01)
    e.shade.rect(X0 + CL + 0.24, Y + 0.012, (bz0 + bz1) / 2, 0.55, bz1 - bz0, 0, 0.35)
  }

  /* ---------- reception at the door ---------- */
  {
    const dx0 = X0 + CL + 0.25
    const dx1 = dx0 + 0.5
    const dz0 = -11.2
    const dz1 = -9.9
    // The desk front in stone, a walnut top; the staff stand between it and the wall.
    k.soft(g, dx1 - dx0 + 0.05, 0.955, dz1 - dz0, 0.02, mm.stone, (dx0 + dx1) / 2 + 0.025, Y + 0.4775, (dz0 + dz1) / 2)
    k.box(g, dx1 - dx0 + 0.1, 0.045, dz1 - dz0 + 0.06, mm.walnut, (dx0 + dx1) / 2 + 0.02, Y + 0.98, (dz0 + dz1) / 2)
    const nm = k.tex.painted(1024, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#c4a06a'
      cx.textAlign = 'center'
      cx.font = `600 ${h * 0.5}px ${SERIF}`
      cx.fillText('G R A N I T E', w / 2, h * 0.58)
      cx.font = `500 ${h * 0.13}px ${SANS}`
      cx.fillText('M E N \' S   G R O O M I N G', w / 2, h * 0.86)
    })
    decal(g, mm.std({ map: nm, transparent: true, alphaTest: 0.3, metalness: 0.8, roughness: 0.3 }, 1.0), 0.8, 0.2, dx1 + 0.056, Y + 0.62, (dz0 + dz1) / 2, PI / 2)
    // The booking tablet facing the customer and the card terminal.
    const pay = () => {
      const total = visit.reduce((a, l) => a + l.price, 0)
      show({
        title: visit.length ? `Your visit · ${visit.length}` : 'Reception', kind: 'GRANITE · Front desk',
        body: visit.length ? 'Pay by card or UPI; a 10% tip is optional.' : 'Book a service on the tablet or at any chair, or add a product from the niches.',
        specs: visit.length ? [...visit.map((l) => `${l.name} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : SERVICES.map((sv) => `${sv[0]} · ${sv[2]} · ${rupees(sv[1])}`),
        choices: visit.length ? { label: 'Tip', options: ['No tip', '10% tip'] } : undefined,
        action: visit.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const t = q === '10% tip' ? Math.round(total * 1.1) : total; visit.length = 0; return `Paid ${rupees(t)}. See you in four weeks.` } } : undefined,
      })
    }
    const tab = at(g, dx1 - 0.05, Y + 1.0, dz0 + 0.35, PI / 2)
    k.cyl(tab, 0.05, 0.055, 0.012, mm.brass, 0, 0.006, 0, 24)
    k.cyl(tab, 0.008, 0.008, 0.16, mm.brass, 0, 0.09, -0.01, 12)
    const head = at(tab, 0, 0.21, 0)
    head.rotation.x = -0.4
    k.soft(head, 0.26, 0.18, 0.012, 0.008, mm.black, 0, 0, 0)
    const ui = k.tex.painted(512, 352, (cx, w, h) => {
      cx.fillStyle = '#1b1a19'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#c4a06a'
      cx.textAlign = 'center'
      cx.font = `600 48px ${SERIF}`
      cx.fillText('GRANITE', w / 2, 72)
      cx.fillStyle = '#e8e2d6'
      cx.font = `500 22px ${SANS}`
      cx.fillText('Book · Pay', w / 2, 112)
      SERVICES.slice(0, 6).forEach((sv, i) => {
        cx.fillStyle = 'rgba(255,255,255,.08)'
        cx.fillRect(36 + (i % 2) * 226, 140 + Math.floor(i / 2) * 64, 214, 52)
        cx.fillStyle = '#e8e2d6'
        cx.font = `500 18px ${SANS}`
        cx.fillText(sv[0], 143 + (i % 2) * 226, 172 + Math.floor(i / 2) * 64)
      })
    })
    const um = mm.std({ map: ui, emissiveMap: ui, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.3 }, 0.1)
    glows.push(um)
    const tb = button(head, 'tablet', 'Booking tablet', 'Book a service', 0, 0, 0.0065, () => show({
      title: 'Book a Service', kind: 'GRANITE · Reception', body: 'Choose a service: we book you with the next free barber.',
      specs: SERVICES.map((sv) => `${sv[0]} · ${sv[2]} · ${rupees(sv[1])}`),
      choices: { label: 'Service', options: SERVICES.map(svcLabel) },
      action: { label: 'Book the next slot', run: (q) => { const sv = SERVICES.find((x) => svcLabel(x) === q); return sv ? book(sv, visit.length % 3) : 'Choose a service first.' } },
    }), 'gr')
    mesh(tb, new PlaneGeometry(0.24, 0.165), um, 0, 0, 0, false)
    const term = at(g, dx1 - 0.08, Y + 1.0, dz1 - 0.3, PI / 2)
    const pb = button(term, 'pay', 'Card terminal', 'See your visit and pay', 0, 0.03, 0, pay, 'gr')
    k.soft(pb, 0.08, 0.03, 0.15, 0.01, mm.black, 0, 0, 0).rotation.x = -0.25
    e.shade.rect((dx0 + dx1) / 2, Y + 0.012, (dz0 + dz1) / 2, 0.6, dz1 - dz0, 0, 0.35)
  }

  /* ---------- the back: backwash, trolley, sterilizer ---------- */
  ;[0.62, 1.48].forEach((x, i) => {
    const bw = backwash(s, sm, g, x, Z0 + 0.002, 0, `gw${i}`)
    info(s, bw, {
      title: `Backwash ${i + 1}`, kind: 'Shampoo station',
      body: 'A tilting basin with a neck rest, a gooseneck mixer and a hand shower; the leather seat reclines towards the basin. Lift the lever to run the shower; press the button on the seat to recline.',
      specs: ['Thermostatic mixer, hand shower', 'Reclining backrest, leg rest'],
      choices: { label: 'Service', options: SERVICES.filter((sv) => sv[0].includes('Scalp') || sv[0].includes('Facial')).map(svcLabel) },
      action: { label: 'Book the backwash', run: (q) => { const sv = SERVICES.find((x) => svcLabel(x) === q); return sv ? book(sv, i) : 'Choose a service first.' } },
    })
  })
  {
    // The rolling tool trolley: three black trays on a brass frame, a drawer.
    const tx = 2.55
    const tz = -15.4
    const tr = at(g, tx, Y, tz, 0)
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      k.cyl(tr, 0.008, 0.008, 0.82, mm.brass, sx * 0.19, 0.45, sz * 0.14, 10)
      k.cyl(tr, 0.022, 0.022, 0.02, mm.black, sx * 0.19, 0.022, sz * 0.14, 14).rotation.z = PI / 2
    }
    for (const h of [0.15, 0.48, 0.84]) k.box(tr, 0.42, 0.012, 0.32, mm.black, 0, h, 0)
    const d = new Group()
    d.name = 'drawer_gr_trolley'
    d.userData.label = 'Drawer'
    d.userData.slide = [0, 0, 0.22]
    d.position.set(0, 0.72, 0.16)
    tr.add(d)
    k.box(d, 0.4, 0.08, 0.015, mm.black, 0, 0, 0).userData.front = true
    k.box(d, 0.12, 0.006, 0.01, mm.brass, 0, 0.0, 0.012)
    const c = new Group()
    c.name = 'contents'
    d.add(c)
    for (let j = 0; j < 6; j++) k.box(c, 0.05, 0.01, 0.18, [mm.chrome, mm.black][j % 2], -0.15 + j * 0.06, -0.025, -0.12, false)
    clipper(mm, tr, 0.05, 0.854, -0.05, 0.4, mm.black)
    rolledTowel(base, tr, -0.05, 0.49, 0.0, PI / 2)
    rolledTowel(base, tr, 0.08, 0.49, 0.02, PI / 2)
    info(s, tr, { title: 'Tool Trolley', kind: 'Barber equipment', body: 'Clippers, trimmers, guards and fresh hot towels on a rolling brass trolley; blades and guards in the drawer.', specs: ['Three trays, one drawer', 'Locking castors'] }, 0.01)
    // The UV sterilizer on the top tray: a glass door that opens, a violet light within.
    const st = at(tr, 0.0, 0.854, 0.06)
    k.box(st, 0.28, 0.16, 0.16, mm.white, 0, 0.08, -0.04)
    const inner = mm.uv
    glows.push(inner)
    k.box(st, 0.24, 0.005, 0.12, inner, 0, 0.145, -0.04, false)
    for (let j = 0; j < 3; j++) k.box(st, 0.06, 0.006, 0.02, mm.chrome, -0.08 + j * 0.08, 0.03, -0.04, false)
    const door = new Group()
    door.name = 'door_gr_steriliser'
    door.userData.label = 'Sterilizer door'
    door.userData.axis = 'x'
    door.userData.openAngle = 1.2
    door.position.set(0, 0.01, 0.041)
    st.add(door)
    mesh(door, new BoxGeometry(0.26, 0.14, 0.004), mm.glass, 0, 0.07, 0, false).userData.front = true
    let uvOn = false
    const ub = button(st, 'uv', 'UV switch', 'Switch the UV lamp', 0.11, 0.13, 0.045, () => {
      uvOn = !uvOn
      inner.emissiveIntensity = uvOn ? 2.2 : 0
    }, 'gr')
    mesh(ub, new CylinderGeometry(0.008, 0.008, 0.004, 16), mm.black, 0, 0, 0, false).rotation.x = PI / 2
    e.shade.rect(tx, Y + 0.012, tz, 0.45, 0.35, 0, 0.35)
  }

  /* ---------- the shopfront on z = −9.3 ---------- */
  {
    const glassTop = Y + e.glass
    const frame = mm.brass
    box(s, 0, 3.6, Y + e.ceiling, e.soffit, ZF - 0.075, ZF + 0.075, e.m.wallPaint)
    k.box(g, 3.6, e.ceiling - e.glass, 0.12, mm.stone, 1.8, (glassTop + Y + e.ceiling) / 2, ZF + 0.06)
    const ft = k.tex.painted(1024, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#c4a06a'
      cx.textAlign = 'center'
      cx.font = `600 ${h * 0.55}px ${SERIF}`
      cx.fillText('G R A N I T E', w / 2, h * 0.6)
      cx.font = `500 ${h * 0.14}px ${SANS}`
      cx.fillText('M E N \' S   G R O O M I N G', w / 2, h * 0.88)
    })
    const fm = mm.std({ map: ft, emissiveMap: ft, emissive: '#ffcf8a', emissiveIntensity: 0.5, transparent: true, alphaTest: 0.3, metalness: 0.7, roughness: 0.3 }, 1.0)
    glows.push(fm)
    decal(g, fm, 1.9, 0.475, 1.8, (glassTop + Y + e.ceiling) / 2, ZF + 0.121)
    for (const [a2, b2] of [[0, 0.12], [3.48, 3.6]] as const) k.box(g, b2 - a2, e.glass, 0.16, mm.stone, (a2 + b2) / 2, Y + e.glass / 2, ZF)
    for (const xx of [0.14, DX0 - 0.02, DX1 + 0.02, 3.46]) box(s, xx - 0.015, xx + 0.015, Y, glassTop, ZF - 0.025, ZF + 0.025, frame)
    box(s, 0.12, 3.48, glassTop - 0.04, glassTop, ZF - 0.03, ZF + 0.03, frame)
    box(s, DX0, DX1, Y + 2.68, Y + 2.72, ZF - 0.03, ZF + 0.03, frame)
    pane(s, g, 0.16, ZF, DX0 - 0.04, ZF, Y + 0.02, glassTop - 0.04)
    pane(s, g, DX1 + 0.04, ZF, 3.44, ZF, Y + 0.02, glassTop - 0.04)
    pane(s, g, DX0 + 0.01, ZF, DX1 - 0.01, ZF, Y + 2.72, glassTop - 0.04)
    const left = at(g, DX0, Y, ZF - 0.06, 0)
    swingLeaf(s, left, 'gr_l', 0.88, 2.64, frame, PI - 0.06, true)
    const right = at(g, DX1, Y, ZF - 0.06, PI)
    swingLeaf(s, right, 'gr_r', 0.88, 2.64, frame, -(PI - 0.06), true)
    k.box(g, DX1 - DX0, 0.008, 0.22, mm.brass, (DX0 + DX1) / 2, Y + 0.004, ZF, false)
    e.shade.foot(0, ZF + 0.08, 3.6, ZF + 0.08, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  for (const m of glows) display.glows.push(m)
  lamp(s, 2.4, Y + 2.9, -11.7, 6, 6, '#ffe2bd')
  lamp(s, 2.4, Y + 2.9, -14.1, 6, 6, '#ffe2bd')
  lamp(s, 1.0, Y + 2.9, -12.4, 4, 6, '#ffe2bd')
  lamp(s, 1.1, Y + 2.9, -15.0, 3.5, 5, '#ffe2bd')
  {
    const sw = new Group()
    sw.position.set(X1 - 0.012, Y + 1.2, -9.6)
    sw.rotation.y = -PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'gr', ['switch', 'switch'], { plate: mm.brass, rocker: mm.brass, dark: mm.black, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_gr_0') o.userData.label = 'Studio lights'
      if (o.name === 'switch_gr_1') o.userData.label = 'Mirrors & niches'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  void HIT
  void ({} as BufferGeometry)
  void Mesh
  return s
}
