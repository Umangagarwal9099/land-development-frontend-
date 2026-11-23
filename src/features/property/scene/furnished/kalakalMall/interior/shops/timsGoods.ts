import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, RepeatWrapping, Shape, SphereGeometry, TorusGeometry, Vector2, type Material, type Object3D,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { EquipmentInfo } from '../../../../../../../store/info'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import type { CafeMaterials } from './cafeArt'
import { lathe } from './cafe'
import { at, mesh, PI } from './kit'

/*
 * What Tim Hortons (unit 1-10) is made of and sells: the brand's red, the maple leaf and the
 * script wordmark; the fluted red lacquer, white solid surface, white tile, porcelain and oak of
 * the room; the food built to size (ring and filled doughnuts in their glazes, Timbits, muffins,
 * cookies, bagels, wraps and a sandwich), the cups (hot paper cups in the house red with the
 * wordmark, clear iced cups), the merchandise (coffee tins, mugs, tumblers), the menu with its
 * prices, and the order a visitor builds up at the boards and pays for at the till.
 */

export const TH_RED = '#c8102e'
const TH_RED_DARK = '#8f0b20'
const SCRIPT = '"Yellowtail", "Brush Script MT", "Segoe Script", cursive'
const SANS = '"Manrope Variable", "Inter", "Helvetica Neue", Arial, sans-serif'

/* ---------- the maple leaf ---------- */

/** The eleven-point maple leaf (as on the flag of Canada), in its own units: x ±1860, y −2000 (tip) … 2030 (stem). */
const LEAF_D =
  'm-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z'
export const LEAF = { w: 3720, h: 4030, top: -2000, half: 1860 }

let leafPts: Vector2[] | null = null
/** The leaf's outline as points in its own units (parsed once). */
function leafOutline() {
  if (!leafPts) {
    const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${LEAF_D}"/></svg>`)
    leafPts = data.paths[0].toShapes()[0].extractPoints(6).shape
  }
  return leafPts
}

/** The leaf as a Shape `h` tall, standing on its stem at (0, 0), facing +z when built in the xy plane. */
export function leafShape(h: number) {
  const s = h / LEAF.h
  const pts = leafOutline().map((p) => new Vector2(p.x * s, (LEAF.h + LEAF.top - p.y) * s))
  // The SVG runs clockwise once y is flipped: wind it anticlockwise for a front-facing shape.
  if (ShapeUtilsArea(pts) < 0) pts.reverse()
  return new Shape(pts)
}
function ShapeUtilsArea(p: Vector2[]) {
  let a = 0
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j].x * p[i].y - p[i].x * p[j].y
  return a / 2
}

/** Fills the leaf into a canvas: `x, y` its centre, `h` its height in pixels. */
export function fillLeaf(g: CanvasRenderingContext2D, x: number, y: number, h: number, fill: string) {
  const k = h / LEAF.h
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.translate(0, -(LEAF.top + LEAF.h / 2))
  g.fillStyle = fill
  g.fill(new Path2D(LEAF_D))
  g.restore()
}

/* ---------- the wordmark ---------- */

const FACE = '400 100px "Yellowtail"'

/**
 * A canvas texture painted with the script: painted at once (in a fallback script if the face has
 * not arrived), and again when the face has loaded, so the lettering is always the brand's.
 */
export function scriptTex(c: CafeMaterials, w: number, h: number, paint: Paint) {
  const t = c.canvas(w, h, paint)
  if (typeof document !== 'undefined' && document.fonts && !document.fonts.check(FACE)) {
    document.fonts.load(FACE).then(() => {
      const cv = t.image as HTMLCanvasElement
      const g = cv.getContext('2d')!
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.filter = 'none'
      g.shadowBlur = 0
      g.clearRect(0, 0, w, h)
      paint(g, w, h)
      t.needsUpdate = true
    }, () => {})
  }
  return t
}

/** "Tim Hortons." centred at (x, y), `size` px high, in `ink`; returns its width. */
export function wordmark(g: CanvasRenderingContext2D, x: number, y: number, size: number, ink: string, dot = true) {
  g.save()
  g.font = `400 ${size}px ${SCRIPT}`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillStyle = ink
  const text = dot ? 'Tim Hortons.' : 'Tim Hortons'
  g.fillText(text, x, y + size * 0.32)
  const w = g.measureText(text).width
  g.restore()
  return w
}

/* ---------- painters ---------- */

/** Vertical flutes in the house red lacquer, 50 mm a flute (the counter's front). */
const redFlutes: Paint = (g, w, h) => {
  const n = 8
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#7e0a1c')
    grad.addColorStop(0.12, '#b30e29')
    grad.addColorStop(0.45, '#d3203b')
    grad.addColorStop(0.7, '#c51633')
    grad.addColorStop(0.9, '#a10c24')
    grad.addColorStop(1, '#6f0817')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
  const r = rng(71)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.03)'
    g.fillRect(r() * w, r() * h, 1, 3)
  }
}
/** The flutes as a bump: grooves dark. */
const fluteBump: Paint = (g, w, h) => {
  const n = 8
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#202020')
    grad.addColorStop(0.15, '#a0a0a0')
    grad.addColorStop(0.5, '#ffffff')
    grad.addColorStop(0.85, '#a0a0a0')
    grad.addColorStop(1, '#202020')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
}

/** White glazed square tiles, 100 mm, with pale grout: a metre a repeat. */
const whiteTile: Paint = (g, w, h) => {
  g.fillStyle = '#d9d6cf'
  g.fillRect(0, 0, w, h)
  const n = 10
  const s = w / n
  const r = rng(12)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const v = 244 + Math.floor(r() * 8)
      g.fillStyle = `rgb(${v},${v - 1},${v - 4})`
      g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4)
      // The glaze's soft pillow: a slight shade at the tile's lower edge.
      const gr = g.createLinearGradient(0, j * s, 0, (j + 1) * s)
      gr.addColorStop(0, 'rgba(255,255,255,.35)')
      gr.addColorStop(0.85, 'rgba(255,255,255,0)')
      gr.addColorStop(1, 'rgba(0,0,0,.06)')
      g.fillStyle = gr
      g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4)
    }
}

/** Warm white porcelain, 1200 × 600 mm, a whisper of grey cloud and vein: 2.4 × 2.4 m a repeat. */
const porcelain: Paint = (g, w, h) => {
  g.fillStyle = '#efece6'
  g.fillRect(0, 0, w, h)
  const r = rng(33)
  for (let i = 0; i < 70; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 40 + r() * 140
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(206,200,190,.22)' : 'rgba(255,255,255,.35)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  g.strokeStyle = 'rgba(160,152,140,.16)'
  for (let i = 0; i < 14; i++) {
    g.lineWidth = 0.6 + r() * 1.2
    g.beginPath()
    let x = r() * w
    let y = r() * h
    g.moveTo(x, y)
    for (let j = 0; j < 12; j++) {
      x += (r() - 0.3) * 60
      y += (r() - 0.5) * 40
      g.lineTo(x, y)
    }
    g.stroke()
  }
  // Joints: 2 tiles across, 4 down (1200 along x, 600 along z).
  g.fillStyle = 'rgba(150,144,134,.55)'
  for (let i = 0; i <= 2; i++) g.fillRect((i * w) / 2 - 1, 0, 2, h)
  for (let j = 0; j <= 4; j++) g.fillRect(0, (j * h) / 4 - 1, w, 2)
}

/** Oak boards, 180 mm wide, random lengths: 1.44 × 1.44 m a repeat. */
const oakBoards = (tone: [number, number, number], seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  const rows = 8
  const bh = h / rows
  for (let j = 0; j < rows; j++) {
    let x = -r() * w * 0.5
    while (x < w) {
      const len = w * (0.35 + r() * 0.5)
      const v = (r() - 0.5) * 22
      g.fillStyle = `rgb(${tone[0] + v},${tone[1] + v * 0.85},${tone[2] + v * 0.7})`
      g.fillRect(x, j * bh, len, bh)
      // Grain: long fine strokes.
      for (let k = 0; k < 26; k++) {
        g.strokeStyle = `rgba(${r() < 0.5 ? '90,58,30' : '255,235,200'},${0.05 + r() * 0.08})`
        g.lineWidth = 0.5 + r() * 1.5
        g.beginPath()
        const yy = j * bh + r() * bh
        g.moveTo(x, yy)
        g.bezierCurveTo(x + len * 0.3, yy + (r() - 0.5) * 6, x + len * 0.6, yy + (r() - 0.5) * 6, x + len, yy + (r() - 0.5) * 4)
        g.stroke()
      }
      g.fillStyle = 'rgba(40,25,12,.45)'
      g.fillRect(x, j * bh, 1.5, bh)
      x += len
    }
    g.fillStyle = 'rgba(40,25,12,.4)'
    g.fillRect(0, j * bh, w, 1.5)
  }
}

/** A Tim Hortons hot cup's wrap: house red, the wordmark in white facing the drinker, a fine white rule near the foot. */
const cupWrap: Paint = (g, w, h) => {
  g.fillStyle = TH_RED
  g.fillRect(0, 0, w, h)
  const sh = g.createLinearGradient(0, 0, 0, h)
  sh.addColorStop(0, 'rgba(255,255,255,.05)')
  sh.addColorStop(1, 'rgba(0,0,0,.08)')
  g.fillStyle = sh
  g.fillRect(0, 0, w, h)
  wordmark(g, w / 2, h * 0.5, h * 0.26, '#ffffff', false)
  g.fillStyle = 'rgba(255,255,255,.9)'
  g.fillRect(0, h * 0.9, w, h * 0.012)
}

/** The Original Blend tin's label: red, the wordmark, the blend in capitals, a gold rule. */
const tinLabel: Paint = (g, w, h) => {
  g.fillStyle = TH_RED
  g.fillRect(0, 0, w, h)
  for (const cx of [w * 0.25, w * 0.75]) {
    wordmark(g, cx, h * 0.34, h * 0.2, '#ffffff', false)
    g.fillStyle = '#d8b66a'
    g.fillRect(cx - w * 0.12, h * 0.52, w * 0.24, h * 0.012)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.font = `800 ${Math.round(h * 0.085)}px ${SANS}`
    g.fillText('ORIGINAL BLEND', cx, h * 0.64)
    g.font = `500 ${Math.round(h * 0.055)}px ${SANS}`
    g.fillText('Medium Roast · Ground', cx, h * 0.73)
    g.fillText('100% Arabica · 300 g', cx, h * 0.8)
  }
}

/** The doughnut box's lid: kraft with the wordmark in red, a leaf at its corner. */
const boxLid: Paint = (g, w, h) => {
  g.fillStyle = '#b98d5f'
  g.fillRect(0, 0, w, h)
  const r = rng(5)
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(60,30,10,.06)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  wordmark(g, w / 2, h * 0.5, h * 0.22, TH_RED, false)
  fillLeaf(g, w * 0.88, h * 0.18, h * 0.18, TH_RED)
}

/** The Timbits box: red and white, the name in white script on red. */
const timbitsBox: Paint = (g, w, h) => {
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, w, h)
  g.fillStyle = TH_RED
  g.fillRect(0, h * 0.18, w, h * 0.64)
  g.font = `400 ${Math.round(h * 0.42)}px ${SCRIPT}`
  g.textAlign = 'center'
  g.fillStyle = '#ffffff'
  g.fillText('Timbits', w / 2, h * 0.64)
  g.fillStyle = '#5a3a24'
  g.font = `700 ${Math.round(h * 0.09)}px ${SANS}`
  g.fillText('20 PACK', w / 2, h * 0.94)
}

/** A paper wrap's sleeve: white with a red pinstripe and the wordmark. */
const sleevePaper: Paint = (g, w, h) => {
  g.fillStyle = '#f6f2ea'
  g.fillRect(0, 0, w, h)
  g.fillStyle = TH_RED
  for (let i = 0; i < 24; i++) g.fillRect((i / 24) * w, 0, w / 96, h)
  g.fillStyle = '#f6f2ea'
  g.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.4)
  wordmark(g, w / 2, h * 0.5, h * 0.18, TH_RED, false)
}

/** Inside of a wrap where it is cut: tortilla ring, scrambled egg, hash brown, bacon, cheese. */
const wrapCut: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const cx = w / 2
  const cy = h / 2
  const R = w * 0.48
  g.fillStyle = '#e7cf9c'
  g.beginPath()
  g.arc(cx, cy, R, 0, PI * 2)
  g.fill()
  g.fillStyle = '#f4e6c0'
  g.beginPath()
  g.arc(cx, cy, R * 0.9, 0, PI * 2)
  g.fill()
  const r = rng(9)
  const blob = (col: string, n: number, s: number) => {
    for (let i = 0; i < n; i++) {
      const a = r() * PI * 2
      const d = Math.sqrt(r()) * R * 0.78
      g.fillStyle = col
      g.beginPath()
      g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * (0.6 + r()), s * (0.4 + r() * 0.6), r() * PI, 0, PI * 2)
      g.fill()
    }
  }
  blob('#f3d35c', 26, w * 0.06)
  blob('#c98b3f', 12, w * 0.07)
  blob('#a8402e', 10, w * 0.05)
  blob('#f0b43c', 10, w * 0.04)
  blob('#fff6d6', 14, w * 0.03)
}

/* ---------- the menu ---------- */

export interface MenuItem {
  name: string
  note: string
  /** One price, or small · medium · large. */
  price: number | [number, number, number]
}
export interface MenuCategory {
  key: string
  title: string
  line: string
  items: MenuItem[]
}

export const MENU: MenuCategory[] = [
  {
    key: 'hot', title: 'Hot Coffee & Tea', line: 'Brewed fresh every 20 minutes',
    items: [
      { name: 'Original Blend', note: '100% arabica, medium roast: the cup the brand was built on', price: [140, 170, 200] },
      { name: 'Double-Double®', note: 'Original Blend with two creams and two sugars', price: [150, 180, 210] },
      { name: 'Dark Roast', note: 'A bolder, smoky cup, roasted longer', price: [150, 180, 210] },
      { name: 'Steeped Tea', note: 'Black tea steeped to order; with milk and sugar if you like', price: [130, 160, 190] },
      { name: 'Masala Chai', note: 'Black tea brewed with milk, ginger, cardamom and clove', price: [150, 180, 210] },
      { name: 'French Vanilla', note: 'A creamy, sweet vanilla cappuccino-style drink', price: [180, 210, 240] },
      { name: 'Hot Chocolate', note: 'Rich, creamy and steamed', price: [170, 200, 230] },
    ],
  },
  {
    key: 'espresso', title: 'Lattes & Espresso', line: '100% arabica espresso, ground to order',
    items: [
      { name: 'Latte', note: 'Espresso and steamed milk, a light layer of foam', price: [210, 240, 270] },
      { name: 'Cappuccino', note: 'Espresso under a deep cap of milk foam', price: [210, 240, 270] },
      { name: 'Flat White', note: 'A double ristretto with velvety microfoam', price: [230, 260, 290] },
      { name: 'Caramel Latte', note: 'Latte with caramel sauce, caramel drizzle', price: [240, 270, 300] },
      { name: 'Mocha Latte', note: 'Espresso, chocolate and steamed milk', price: [240, 270, 300] },
      { name: 'Americano', note: 'Espresso lengthened with hot water', price: [180, 210, 240] },
      { name: 'Espresso', note: 'A double shot', price: 150 },
    ],
  },
  {
    key: 'iced', title: 'Iced Capp® & Cold Drinks', line: 'Blended and poured over ice',
    items: [
      { name: 'Original Iced Capp®', note: 'Coffee and cream blended frozen and smooth: the original since 1999', price: [210, 240, 270] },
      { name: 'Mocha Iced Capp®', note: 'The Iced Capp with chocolate', price: [230, 260, 290] },
      { name: 'Iced Capp® Supreme', note: 'Topped with whipped cream and chocolate drizzle', price: [250, 280, 310] },
      { name: 'Iced Latte', note: 'Espresso and cold milk over ice', price: [220, 250, 280] },
      { name: 'Iced Coffee', note: 'Original Blend brewed double-strength and poured over ice, with cream', price: [180, 210, 240] },
      { name: 'Cold Brew', note: 'Steeped 16 hours for a smooth, low-acid cup', price: [210, 240, 270] },
      { name: 'Frozen Lemonade', note: 'Lemonade blended with ice', price: [170, 200, 230] },
    ],
  },
  {
    key: 'food', title: 'Donuts & Food', line: 'Donuts, Timbits®, bakery, wraps and sandwiches',
    items: [
      { name: 'Boston Cream', note: 'Filled with custard, dipped in chocolate fondant', price: 129 },
      { name: 'Honey Dip', note: 'A yeast ring in a sheer honey glaze', price: 109 },
      { name: 'Chocolate Dip', note: 'A yeast ring dipped in chocolate fondant', price: 109 },
      { name: 'Strawberry Vanilla', note: 'Vanilla dip with rainbow sprinkles', price: 119 },
      { name: 'Old Fashioned Plain', note: 'A cake ring with a crisp, cracked crust', price: 99 },
      { name: 'Apple Fritter', note: 'Apple and cinnamon, honey glazed', price: 139 },
      { name: 'Timbits® (10)', note: 'Bite-sized doughnut holes, assorted', price: 199 },
      { name: 'Blueberry Muffin', note: 'Baked fresh, bursting with blueberries', price: 149 },
      { name: 'Everything Bagel', note: 'Toasted, with plain cream cheese', price: 159 },
      { name: "Farmer's Wrap", note: 'Egg, hash brown, bacon and cheese in a grilled tortilla', price: 229 },
      { name: 'Paneer Tikka Wrap', note: 'Tandoori paneer, onions and mint mayo', price: 219 },
      { name: 'Crispy Chicken Sandwich', note: 'Crispy chicken, lettuce and mayo on a toasted bun', price: 249 },
    ],
  },
]

export const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const SIZES = ['Small', 'Medium', 'Large'] as const

/** The menu as one screen's paint: the category's banner, then name, note and prices, line by line. */
export const menuScreen = (cat: MenuCategory): Paint => (g, w, h) => {
  g.fillStyle = '#f7f2ea'
  g.fillRect(0, 0, w, h)
  // The banner: the house red, the category in white, its line under it.
  g.fillStyle = TH_RED
  g.fillRect(0, 0, w, h * 0.17)
  g.fillStyle = TH_RED_DARK
  g.fillRect(0, h * 0.17, w, h * 0.008)
  fillLeaf(g, w * 0.89, h * 0.085, h * 0.11, 'rgba(255,255,255,.95)')
  g.fillStyle = '#ffffff'
  g.textAlign = 'left'
  g.font = `800 ${Math.round(h * 0.036)}px ${SANS}`
  const words = cat.title.toUpperCase().split(' ')
  const line1: string[] = []
  const line2: string[] = []
  for (const wd of words) (g.measureText([...line1, wd].join(' ')).width < w * 0.72 && !line2.length ? line1 : line2).push(wd)
  g.fillText(line1.join(' '), w * 0.06, h * (line2.length ? 0.07 : 0.09))
  if (line2.length) g.fillText(line2.join(' '), w * 0.06, h * 0.112)
  g.font = `500 ${Math.round(h * 0.018)}px ${SANS}`
  g.fillStyle = 'rgba(255,255,255,.85)'
  g.fillText(cat.line, w * 0.06, h * 0.148)
  const sized = cat.items.some((i) => Array.isArray(i.price))
  let y = h * 0.215
  if (sized) {
    g.fillStyle = '#8a7a6a'
    g.font = `700 ${Math.round(h * 0.015)}px ${SANS}`
    g.textAlign = 'right'
    ;['S', 'M', 'L'].forEach((s, i) => g.fillText(s, w * (0.71 + i * 0.12), y))
    y += h * 0.028
  }
  const step = (h * 0.74) / cat.items.length
  for (const it of cat.items) {
    g.textAlign = 'left'
    g.fillStyle = '#2b1d14'
    g.font = `700 ${Math.round(Math.min(h * 0.024, step * 0.36))}px ${SANS}`
    g.fillText(it.name, w * 0.06, y + step * 0.32)
    g.fillStyle = '#857565'
    g.font = `400 ${Math.round(Math.min(h * 0.0145, step * 0.22))}px ${SANS}`
    const note = it.note.length > 52 ? `${it.note.slice(0, 50)}…` : it.note
    g.fillText(note, w * 0.06, y + step * 0.62)
    g.textAlign = 'right'
    g.fillStyle = TH_RED
    g.font = `800 ${Math.round(Math.min(h * 0.021, step * 0.32))}px ${SANS}`
    if (Array.isArray(it.price)) it.price.forEach((p, i) => g.fillText(String(p), w * (0.71 + i * 0.12), y + step * 0.32))
    else g.fillText(`₹${it.price}`, w * 0.94, y + step * 0.32)
    g.fillStyle = 'rgba(43,29,20,.08)'
    g.fillRect(w * 0.06, y + step * 0.85, w * 0.88, 2)
    y += step
  }
  g.fillStyle = '#2b1d14'
  g.fillRect(0, h * 0.965, w, h * 0.035)
  g.fillStyle = 'rgba(255,255,255,.75)'
  g.textAlign = 'center'
  g.font = `500 ${Math.round(h * 0.013)}px ${SANS}`
  g.fillText('Prices in ₹, inclusive of GST · Tap to order', w / 2, h * 0.988)
}

/* ---------- the order ---------- */

interface Line {
  name: string
  detail: string
  price: number
}
const order: Line[] = []
let orderNo = 214
const paidHooks: ((no: number, lines: Line[]) => void)[] = []

/** Something to run when an order is paid (the till's screens, the pick-up board). */
export function onPaid(f: (no: number, lines: Line[]) => void) {
  paidHooks.push(f)
}

/** Forgets the screens of a previous build (the mall is rebuilt when the property is reopened). */
export function resetPaidHooks() {
  paidHooks.length = 0
}

export function addToOrder(name: string, detail: string, price: number) {
  order.push({ name, detail, price })
  const n = order.length
  return `Added ${name}${detail ? ` (${detail})` : ''}, ${rupees(price)}. ${n} ${n === 1 ? 'item' : 'items'} on your order: pay at the till.`
}

/** The till's card: the order so far and the button to pay. */
export function orderCard(): Omit<EquipmentInfo, 'place'> {
  const total = order.reduce((a, l) => a + l.price, 0)
  return {
    title: order.length ? `Your order · ${order.length} ${order.length === 1 ? 'item' : 'items'}` : 'Order here',
    kind: 'Tim Hortons · Front counter',
    body: order.length
      ? 'Check your order and pay by card, UPI or cash. We call your number at the pick-up end of the counter when it is ready.'
      : 'Nothing on your order yet. Tap a menu board over the counter, a doughnut in the case or a drink at the pick-up to add it, then pay here.',
    specs: order.length
      ? [...order.map((l) => `${l.name}${l.detail ? ` · ${l.detail}` : ''} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. 5% GST)`]
      : ['Card, UPI and cash', 'Mobile orders collected at the pick-up end', 'Free refills of hot brewed coffee for here'],
    action: order.length
      ? {
          label: `Pay ${rupees(total)}`,
          run: () => {
            const no = ++orderNo
            const lines = order.splice(0)
            for (const f of paidHooks) f(no, lines)
            return `Paid ${rupees(total)}: order T-${no} is being made. Watch the pick-up screen at the end of the counter.`
          },
        }
      : undefined,
  }
}

/** A card that adds one menu category's items (at medium) to the order. */
export function categoryCard(cat: MenuCategory): Omit<EquipmentInfo, 'place'> {
  const label = (it: MenuItem) => `${it.name} · ${rupees(Array.isArray(it.price) ? it.price[1] : it.price)}`
  return {
    title: cat.title,
    kind: 'Digital menu board',
    body: `${cat.line}. Pick an item and add it to your order${cat.items.some((i) => Array.isArray(i.price)) ? ' (a medium; small and large are on the board)' : ''}; pay at the till.`,
    specs: cat.items.map((it) => `${it.name}: ${it.note}${Array.isArray(it.price) ? ` · S ${it.price[0]} · M ${it.price[1]} · L ${it.price[2]}` : ` · ${rupees(it.price)}`}`),
    choices: { label: 'Item', options: cat.items.map(label) },
    action: {
      label: 'Add to order',
      run: (pick) => {
        const it = cat.items.find((i) => label(i) === pick)
        if (!it) return 'Choose an item first.'
        return addToOrder(it.name, Array.isArray(it.price) ? 'Medium' : '', Array.isArray(it.price) ? it.price[1] : it.price)
      },
    },
  }
}

/** A card for one item: its sizes (or packs) to pick from, a model to turn, and the button to add it. */
export function itemCard(name: string, kind: string, body: string, specs: string[], packs: [string, number][], inspect?: () => Object3D): Omit<EquipmentInfo, 'place'> {
  const opt = (p: [string, number]) => `${p[0]} · ${rupees(p[1])}`
  return {
    title: name, kind, body, specs, inspect,
    choices: { label: packs.length > 1 ? 'Choose' : 'Size', options: packs.map(opt) },
    action: {
      label: 'Add to order',
      run: (pick) => {
        const p = packs.find((q) => opt(q) === pick) ?? (packs.length === 1 ? packs[0] : null)
        if (!p) return 'Choose a size first.'
        return addToOrder(name, p[0], p[1])
      },
    },
  }
}

/** A drink's sizes and prices off the menu. */
export function sizesOf(name: string): [string, number][] {
  for (const c of MENU)
    for (const it of c.items)
      if (it.name === name) return Array.isArray(it.price) ? SIZES.map((s, i) => [s, (it.price as number[])[i]]) : [['Regular', it.price]]
  return []
}

/* ---------- materials ---------- */

export function timsMaterials(e: FloorCtx, c: CafeMaterials) {
  const { k, m } = e
  const env = m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = c.std
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.6) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const glaze = (color: string, rough = 0.28) => phys({ color, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.25 }, 0.5)
  const cupTex = scriptTex(c, 1024, 512, cupWrap)
  const tinTex = scriptTex(c, 1024, 512, tinLabel)
  return {
    std,
    /** The house red: a lacquer, and the counter's fluted front in it (50 mm flutes, UVs in metres). */
    red: std({ color: TH_RED, roughness: 0.32 }, 0.5),
    redFluted: std({ map: tex(256, 64, redFlutes, 0.4, 1), bumpMap: tex(256, 64, fluteBump, 0.4, 1), bumpScale: 2.2, roughness: 0.34 }, 0.45),
    solid: std({ color: '#f5f4f0', roughness: 0.22 }, 0.55),
    white: std({ color: '#f3f2ee', roughness: 0.6 }, 0.2),
    tile: std({ map: tex(1024, 1024, whiteTile, 1.0), roughness: 0.12 }, 0.75),
    porcelain: std({ map: tex(1024, 1024, porcelain, 2.4), roughness: 0.18 }, 0.55),
    floorOak: std({ map: tex(1024, 1024, oakBoards([186, 142, 98], 41), 1.44), roughness: 0.42 }, 0.35),
    ceilingOak: std({ map: tex(1024, 1024, oakBoards([204, 164, 118], 43), 1.2), roughness: 0.6, side: DoubleSide }, 0.15),
    beamOak: std({ map: tex(512, 512, oakBoards([170, 124, 80], 45), 1.0), roughness: 0.5 }, 0.25),
    slat: std({ map: tex(512, 512, oakBoards([190, 146, 100], 47), 0.6, 2.4), roughness: 0.48 }, 0.3),
    backing: std({ color: '#3b2a1d', roughness: 0.9 }, 0.05),
    stripe: std({ color: TH_RED, roughness: 0.3 }, 0.4),
    cognac: std({ color: '#7a4428', roughness: 0.48 }, 0.3),
    stoolSeat: std({ color: '#f1efe9', roughness: 0.38 }, 0.3),
    rubber: c.rubber,
    /* food */
    dough: std({ color: '#d69957', roughness: 0.66 }, 0.12),
    doughDeep: std({ color: '#b87335', roughness: 0.7 }, 0.1),
    honey: glaze('#cf8a3f', 0.2),
    fritter: glaze('#a86a2e', 0.32),
    choc: glaze('#3a1e12', 0.24),
    vanilla: glaze('#f4ede2', 0.3),
    strawberry: glaze('#ec9bb1', 0.3),
    maple: glaze('#b97437', 0.26),
    custard: std({ color: '#f1d27a', roughness: 0.4 }, 0.2),
    powder: std({ color: '#f8f6f2', roughness: 0.95 }, 0.02),
    sprinkles: std({ vertexColors: true, roughness: 0.4 }, 0.3),
    crumb: std({ color: '#d9a865', roughness: 0.85 }, 0.05),
    crumbDark: std({ color: '#5a3320', roughness: 0.85 }, 0.05),
    caseFoil: std({ color: '#efe6d3', roughness: 0.7 }, 0.1),
    caseRed: std({ color: '#b51a30', roughness: 0.6 }, 0.1),
    berry: std({ color: '#2b2546', roughness: 0.3 }, 0.3),
    chip: std({ color: '#2c170c', roughness: 0.5 }, 0.15),
    cookie: std({ color: '#c99055', roughness: 0.8 }, 0.05),
    bagel: glaze('#b8743a', 0.45),
    seeds: std({ vertexColors: true, roughness: 0.6 }, 0.1),
    tortilla: std({ color: '#e8cf9a', roughness: 0.8 }, 0.05),
    wrapCut: std({ map: c.canvas(256, 256, wrapCut), transparent: true, alphaTest: 0.5, roughness: 0.7 }, 0.05),
    bun: glaze('#c07a36', 0.42),
    chicken: std({ color: '#c58b45', roughness: 0.9 }, 0.03),
    lettuce: std({ color: '#7fb04a', roughness: 0.6, side: DoubleSide }, 0.1),
    paper: std({ color: '#f6f2ea', roughness: 0.85 }, 0.05),
    sleevePaper: std({ map: scriptTex(c, 512, 256, sleevePaper), roughness: 0.85 }, 0.05),
    kraft: std({ color: '#b98d5f', roughness: 0.9 }, 0.03),
    boxLid: std({ map: scriptTex(c, 512, 256, boxLid), roughness: 0.85 }, 0.03),
    timbitsBox: std({ map: scriptTex(c, 512, 256, timbitsBox), roughness: 0.7 }, 0.08),
    /* cups and drink */
    cupTex,
    cup: std({ map: cupTex, roughness: 0.55, side: DoubleSide }, 0.15),
    lidDark: std({ color: '#2a2422', roughness: 0.6 }, 0.1),
    cupInside: std({ color: '#f4f1ea', roughness: 0.7 }, 0.05),
    lid: std({ color: '#f4f3ef', roughness: 0.4 }, 0.25),
    pet: phys({ color: '#f4f8f8', roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false, side: DoubleSide }, 1.1),
    iceCapp: std({ color: '#c8a27c', roughness: 0.55 }, 0.15),
    mochaCapp: std({ color: '#8a5d3f', roughness: 0.55 }, 0.15),
    icedCoffee: phys({ color: '#5b3420', roughness: 0.12, transparent: true, opacity: 0.88 }, 0.6),
    lemonade: phys({ color: '#f2e9a8', roughness: 0.2, transparent: true, opacity: 0.85 }, 0.5),
    whip: std({ color: '#fbf8f1', roughness: 0.75 }, 0.05),
    coffee: std({ color: '#2a160b', roughness: 0.12 }, 0.7),
    milkCoffee: std({ color: '#b98a5f', roughness: 0.35 }, 0.4),
    straw: std({ color: TH_RED, roughness: 0.4 }, 0.2),
    /* merchandise */
    tin: std({ map: tinTex, roughness: 0.3, metalness: 0.35 }, 0.7),
    tinRim: std({ color: '#cfa860', metalness: 0.9, roughness: 0.3 }, 1.0),
    mugRed: std({ color: TH_RED, roughness: 0.15 }, 0.7),
    mugWhite: std({ color: '#f7f5f0', roughness: 0.14 }, 0.7),
    steel: c.brushed,
    logo: cupLogo(c),
  }
}

export type TimsMaterials = ReturnType<typeof timsMaterials>

/* ---------- making food look made, not modelled ---------- */

/** A cheap smooth noise, periodic in the angle a. */
const wob = (a: number, b: number, seed: number) =>
  Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 5 + seed * 1.7 + b * 2) * 0.3 + Math.sin(a * 9 + seed * 2.3 + b * 3) * 0.2

/** Pushes each vertex of a lathed solid in or out along its radius by `amp` × noise, and up or down by `vamp`. */
function rough(geo: BufferGeometry, amp: number, vamp: number, seed: number) {
  const p = geo.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const a = Math.atan2(z, x)
    const r = Math.hypot(x, z)
    const n = wob(a, y * 60, seed)
    const rr = r * (1 + amp * n)
    p.setXYZ(i, r > 1e-5 ? (x / r) * rr : x, y + vamp * wob(a + 1.3, y * 40, seed + 3), r > 1e-5 ? (z / r) * rr : z)
  }
  geo.computeVertexNormals()
  return geo
}

/** A ring's cross-section, an ellipse round (R, r·sq) from angle a0 to a1, offset outward by `off`. */
function ring(R: number, r: number, sq: number, a0: number, a1: number, n: number, off = 0) {
  const pts: Vector2[] = []
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    pts.push(new Vector2(R + (r + off) * Math.cos(a), sq * r + sq * (r + off) * Math.sin(a)))
  }
  return pts
}

/** Lathed and roughened: a solid of revolution with a hand-made wobble. */
function made(p: Object3D, pts: Vector2[], mat: Material, amp: number, vamp: number, seed: number, seg = 28, y = 0) {
  const geo = rough(new LatheGeometry(pts, seg), amp, vamp, seed)
  return mesh(p, geo, mat, 0, y, 0, false)
}

/** Ragged lower edge of a glaze: its first and last profile rows drip a little, unevenly. */
function drip(geo: BufferGeometry, rows: number, depth: number, seed: number) {
  const p = geo.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const j = i % rows
    if (j !== 0 && j !== rows - 1) continue
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const d = Math.max(0, wob(a * 1.6, j, seed)) * depth
    p.setY(i, p.getY(i) - d)
  }
  geo.computeVertexNormals()
}

/** Rainbow sprinkles (or seeds) scattered over a ring's top, as one vertex-coloured mesh. */
function sprinkle(p: Object3D, mat: Material, R: number, r: number, sq: number, n: number, seed: number, cols: string[], size: [number, number], y0 = 0) {
  const rr = rng(seed)
  const parts: BufferGeometry[] = []
  const col = new Color()
  for (let i = 0; i < n; i++) {
    const a = rr() * PI * 2
    const b = 0.35 + rr() * (PI - 0.7)
    const rad = R + (r + 0.002) * Math.cos(b)
    const y = y0 + sq * r + sq * (r + 0.002) * Math.sin(b)
    const g = new BoxGeometry(size[0], size[1], size[1])
    g.rotateY(rr() * PI)
    g.rotateZ((rr() - 0.5) * 0.6)
    g.translate(Math.cos(a) * rad, y, Math.sin(a) * rad)
    col.set(cols[Math.floor(rr() * cols.length)])
    const c = new Float32Array(g.getAttribute('position').count * 3)
    for (let j = 0; j < c.length; j += 3) {
      c[j] = col.r
      c[j + 1] = col.g
      c[j + 2] = col.b
    }
    g.setAttribute('color', new Float32BufferAttribute(c, 3))
    g.deleteAttribute('uv')
    parts.push(g)
  }
  const merged = mergeGeometries(parts)
  if (merged) mesh(p, merged, mat, 0, 0, 0, false)
}

export type DonutKind = 'honey' | 'choc' | 'strawberry' | 'boston' | 'oldFashioned' | 'maple' | 'powdered' | 'fritter' | 'vanilla'

const RAINBOW = ['#e8413c', '#f2c12e', '#3aa0e0', '#7bc043', '#f58fb4', '#ffffff', '#f08a24']

/** A doughnut, built to size (about 95 mm across), its base at local y = 0. */
export function donut(t: TimsMaterials, p: Object3D, kind: DonutKind, x: number, y: number, z: number, yaw: number, seed: number) {
  const g = at(p, x, y, z, yaw)
  const R = 0.036
  const r = 0.02
  const sq = 0.78
  const s = 0.95 + ((seed * 37) % 10) / 100
  g.scale.setScalar(s)
  if (kind === 'boston') {
    // Filled: a domed pillow, chocolate fondant over its crown, a little custard showing at the side.
    const bun: Vector2[] = []
    for (let i = 0; i <= 14; i++) {
      const a = -PI / 2 + (PI * i) / 14
      bun.push(new Vector2(Math.max(0.0005, 0.046 * Math.cos(a)), 0.019 + 0.019 * Math.sin(a) * (a > 0 ? 1.05 : 0.9)))
    }
    made(g, bun, t.dough, 0.02, 0.0015, seed)
    const cap: Vector2[] = []
    for (let i = 0; i <= 10; i++) {
      const a = 0.15 + ((PI / 2 - 0.15) * i) / 10
      cap.push(new Vector2(Math.max(0.0005, 0.0475 * Math.cos(a)), 0.019 + 0.0215 * Math.sin(a)))
    }
    cap.reverse()
    const cg = rough(new LatheGeometry(cap, 28), 0.02, 0.001, seed)
    drip(cg, cap.length, 0.004, seed + 2)
    mesh(g, cg, t.choc, 0, 0, 0, false)
    const cream = mesh(g, new SphereGeometry(0.008, 10, 8), t.custard, 0.045, 0.02, 0.004, false)
    cream.scale.set(0.5, 0.7, 1)
    return g
  }
  if (kind === 'fritter') {
    const geo = new IcosahedronGeometry(0.052, 3)
    const pos = geo.getAttribute('position')
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i)
      const vy = pos.getY(i)
      const vz = pos.getZ(i)
      const n = 1 + 0.16 * Math.sin(vx * 140 + seed) * Math.sin(vz * 120 + seed * 2) + 0.08 * Math.sin(vy * 300 + vx * 90)
      pos.setXYZ(i, vx * n, vy * n * 0.34 + 0.017, vz * n * 0.85)
    }
    geo.computeVertexNormals()
    mesh(g, geo, t.fritter, 0, 0, 0, false)
    return g
  }
  const body = kind === 'oldFashioned' ? t.doughDeep : kind === 'honey' ? t.honey : t.dough
  // The ring: a little ragged; the old fashioned's crust cracks into ridges.
  made(g, ring(R, r, sq, -PI / 2, PI * 1.5, 18), body, kind === 'oldFashioned' ? 0.055 : 0.025, kind === 'oldFashioned' ? 0.0022 : 0.001, seed)
  if (kind === 'oldFashioned') {
    // The ridged crown of a cake doughnut: a second, tighter ring of lumps on top.
    made(g, ring(R + 0.002, r * 0.62, sq, 0.2, PI - 0.2, 8, 0.0035), t.doughDeep, 0.09, 0.002, seed + 9, 22)
    return g
  }
  if (kind === 'honey') return g
  if (kind === 'powdered') {
    made(g, ring(R, r, sq, -PI / 2, PI * 1.5, 18, 0.0007), t.powder, 0.03, 0.001, seed)
    return g
  }
  // A dip: fondant over the top and down the sides, drips at its edge.
  const top = ring(R, r, sq, -0.3, PI + 0.3, 14, 0.0016)
  const glazeMat = kind === 'choc' ? t.choc : kind === 'maple' ? t.maple : kind === 'strawberry' ? t.strawberry : t.vanilla
  const gg = rough(new LatheGeometry(top, 30), 0.02, 0.0008, seed + 1)
  drip(gg, top.length, 0.005, seed + 5)
  mesh(g, gg, glazeMat, 0, 0, 0, false)
  if (kind === 'strawberry' || kind === 'vanilla') sprinkle(g, t.sprinkles, R, r + 0.0016, sq, 46, seed + 11, RAINBOW, [0.0075, 0.0019])
  return g
}

/** A Timbit: a doughnut hole, 30 mm, glazed or rolled. */
export function timbit(t: TimsMaterials, p: Object3D, kind: 'honey' | 'choc' | 'powdered' | 'birthday', x: number, y: number, z: number, seed: number) {
  const geo = new SphereGeometry(0.015, 14, 10)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const n = 1 + 0.06 * Math.sin(pos.getX(i) * 400 + seed) * Math.sin(pos.getZ(i) * 360 + seed)
    pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n * 0.92, pos.getZ(i) * n)
  }
  geo.computeVertexNormals()
  const mat = kind === 'honey' ? t.honey : kind === 'choc' ? t.choc : kind === 'powdered' ? t.powder : t.vanilla
  const m = mesh(p, geo, mat, x, y + 0.0138, z, false)
  if (kind === 'birthday') {
    const g = at(p, x, y + 0.0138, z)
    sprinkle(g, t.sprinkles, 0, 0.015, 1, 12, seed, RAINBOW, [0.005, 0.0015], -0.015)
  }
  return m
}

/** A muffin: a pleated case, a domed and cracked crown spilling over it; blueberry or chocolate. */
export function muffin(t: TimsMaterials, p: Object3D, kind: 'blueberry' | 'choc', x: number, y: number, z: number, seed: number) {
  const g = at(p, x, y, z, seed)
  const cs = rough(new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.029, 0), new Vector2(0.036, 0.046), new Vector2(0.0365, 0.047)], 36), 0, 0, 0)
  // Pleats: the paper fluted round.
  const pos = cs.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i))
    const f = 1 + 0.035 * Math.abs(Math.sin(a * 16))
    pos.setXYZ(i, pos.getX(i) * f, pos.getY(i), pos.getZ(i) * f)
  }
  cs.computeVertexNormals()
  mesh(g, cs, kind === 'choc' ? t.caseRed : t.caseFoil, 0, 0, 0, false)
  const crown: Vector2[] = [new Vector2(0.034, 0.042), new Vector2(0.043, 0.05), new Vector2(0.045, 0.058), new Vector2(0.04, 0.072), new Vector2(0.026, 0.084), new Vector2(0.001, 0.089)]
  crown.reverse()
  made(g, crown, kind === 'choc' ? t.crumbDark : t.crumb, 0.06, 0.003, seed)
  const r = rng(seed)
  for (let i = 0; i < 9; i++) {
    const a = r() * PI * 2
    const d = 0.01 + r() * 0.03
    const yy = 0.089 - (d / 0.045) ** 2 * 0.032
    const b = mesh(g, new SphereGeometry(kind === 'choc' ? 0.0045 : 0.0055, 8, 6), kind === 'choc' ? t.chip : t.berry, Math.cos(a) * d, yy - 0.001, Math.sin(a) * d, false)
    if (kind === 'choc') b.scale.set(1, 0.6, 1.3)
  }
  return g
}

/** A chocolate chunk cookie, 90 mm, chunks proud of its top. */
export function cookie(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, seed: number, stand = 0) {
  const g = at(p, x, y, z, seed)
  g.rotation.x = stand
  made(g, [new Vector2(0.001, 0), new Vector2(0.044, 0), new Vector2(0.046, 0.005), new Vector2(0.042, 0.01), new Vector2(0.001, 0.012)], t.cookie, 0.04, 0.0012, seed, 24)
  const r = rng(seed + 4)
  for (let i = 0; i < 7; i++) {
    const a = r() * PI * 2
    const d = r() * 0.034
    const c = mesh(g, new BoxGeometry(0.009, 0.005, 0.008), t.chip, Math.cos(a) * d, 0.0115, Math.sin(a) * d, false)
    c.rotation.set(r() * 0.4, r() * PI, r() * 0.4)
  }
  return g
}

/** An everything bagel: a glossy ring with sesame and poppy seeds, onion and garlic flakes. */
export function bagel(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, seed: number) {
  const g = at(p, x, y, z, seed)
  made(g, ring(0.034, 0.022, 0.72, -PI / 2, PI * 1.5, 18), t.bagel, 0.03, 0.001, seed)
  sprinkle(g, t.seeds, 0.034, 0.022, 0.72, 70, seed + 1, ['#f2e3c2', '#f2e3c2', '#1d1b1a', '#c9a46a'], [0.0035, 0.0018])
  return g
}

/** Half a wrap standing cut face up in its paper sleeve. */
export function wrapHalf(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  const r = 0.03
  const h = 0.085
  mesh(g, new CylinderGeometry(r, r * 0.97, h, 24), t.tortilla, 0, h / 2, 0, false)
  const cut = mesh(g, new CylinderGeometry(r * 0.99, r * 0.99, 0.001, 24), t.wrapCut, 0, h + 0.0005, 0, false)
  cut.rotation.y = yaw
  // The sleeve: printed paper round the lower half.
  mesh(g, new CylinderGeometry(r + 0.002, r + 0.002, h * 0.55, 24, 1, true), t.sleevePaper, 0, h * 0.275, 0, false)
  return g
}

/** A crispy chicken sandwich: sesame bun, lettuce, the fillet, on a square of paper. */
export function sandwich(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, seed: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.16, 0.001, 0.16), t.sleevePaper, 0, 0.0005, 0, false)
  made(g, [new Vector2(0.001, 0.001), new Vector2(0.05, 0.001), new Vector2(0.052, 0.012), new Vector2(0.001, 0.016)], t.bun, 0.02, 0.0008, seed, 28)
  // The fillet, wider than the bun and ragged.
  const fil = new IcosahedronGeometry(0.058, 2)
  const pos = fil.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const n = 1 + 0.08 * Math.sin(pos.getX(i) * 160 + seed) * Math.cos(pos.getZ(i) * 150)
    pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * 0.2 * n, pos.getZ(i) * n * 0.85)
  }
  fil.computeVertexNormals()
  mesh(g, fil, t.chicken, 0, 0.026, 0, false)
  // Lettuce: a frilled disc.
  const lt: Vector2[] = [new Vector2(0.001, 0.0385), new Vector2(0.055, 0.037)]
  const lg = new LatheGeometry(lt, 40)
  const lp = lg.getAttribute('position')
  for (let i = 0; i < lp.count; i++) {
    const a = Math.atan2(lp.getZ(i), lp.getX(i))
    const r = Math.hypot(lp.getX(i), lp.getZ(i))
    lp.setY(i, lp.getY(i) + (r > 0.03 ? Math.sin(a * 11) * 0.004 : 0))
  }
  lg.computeVertexNormals()
  mesh(g, lg, t.lettuce, 0, 0, 0, false)
  const crown: Vector2[] = []
  for (let i = 0; i <= 10; i++) {
    const a = (PI / 2) * (i / 10)
    crown.push(new Vector2(Math.max(0.001, 0.052 * Math.cos(a)), 0.04 + 0.034 * Math.sin(a)))
  }
  crown.reverse()
  const top = at(g, 0, 0, 0)
  made(top, crown, t.bun, 0.02, 0.001, seed + 2)
  sprinkle(top, t.seeds, 0.0, 0.051, 0.66, 40, seed + 3, ['#f4e8c8', '#efe0bd'], [0.0035, 0.0017], 0.0063)
  return g
}

/* ---------- cups ---------- */

export type TimsSize = 'small' | 'medium' | 'large'
const CUP: Record<TimsSize, [number, number, number]> = { small: [0.041, 0.029, 0.105], medium: [0.045, 0.031, 0.128], large: [0.049, 0.033, 0.158] }

/** A hot cup in the house red with the wordmark facing +z, its lid white with the sip opening. */
export function hotCup(t: TimsMaterials, p: Object3D, size: TimsSize, x: number, y: number, z: number, yaw: number, lid = true) {
  const [rt, rb, h] = CUP[size]
  const g = at(p, x, y, z, yaw)
  // thetaStart π: the wrap's middle (the wordmark) faces +z.
  mesh(g, new CylinderGeometry(rt, rb, h, 32, 1, true, PI), t.cup, 0, h / 2, 0, false)
  mesh(g, new CylinderGeometry(rb, rb, 0.003, 24), t.cupInside, 0, 0.0015, 0, false)
  mesh(g, new TorusGeometry(rt, 0.0022, 6, 32), t.lid, 0, h, 0, false).rotation.x = PI / 2
  if (lid) {
    lathe(g, [[0.001, 0], [rt + 0.004, 0], [rt + 0.004, 0.009], [rt - 0.003, 0.013], [rt * 0.82, 0.015], [rt * 0.78, 0.02], [0.001, 0.021]], t.lid, 0, h - 0.004, 0, 28, false)
    mesh(g, new BoxGeometry(0.016, 0.003, 0.007), t.lidDark, 0, h + 0.0165, rt * 0.55, false)
  } else {
    mesh(g, new CylinderGeometry(rt - 0.002, rt - 0.002, 0.002, 28), t.milkCoffee, 0, h - 0.008, 0, false)
  }
  return g
}

/** A clear iced cup with its drink, ice or cream; a dome lid and the red straw. */
export function icedCup(t: TimsMaterials, p: Object3D, drink: 'capp' | 'mocha' | 'supreme' | 'coffee' | 'lemonade' | 'latte', x: number, y: number, z: number, yaw = 0) {
  const g = at(p, x, y, z, yaw)
  const h = 0.15
  lathe(g, [[0.001, 0], [0.031, 0], [0.046, h], [0.048, h], [0.033, 0.003], [0.001, 0.003]], t.pet, 0, 0, 0, 28, false)
  const fill = drink === 'mocha' ? t.mochaCapp : drink === 'capp' || drink === 'supreme' ? t.iceCapp : drink === 'lemonade' ? t.lemonade : t.icedCoffee
  const top = drink === 'latte' ? 0.86 : 0.9
  lathe(g, [[0.001, 0.004], [0.0305, 0.004], [0.044, h * top], [0.001, h * top]], fill, 0, 0, 0, 28, false)
  if (drink === 'latte') lathe(g, [[0.001, h * 0.45], [0.039, h * 0.45], [0.0445, h * 0.86], [0.001, h * 0.86]], t.milkCoffee, 0, 0, 0, 28, false)
  if (drink === 'coffee' || drink === 'lemonade' || drink === 'latte') {
    for (let i = 0; i < 5; i++) {
      const cube = mesh(g, new BoxGeometry(0.02, 0.02, 0.02), t.pet, Math.cos(i * 1.7) * 0.02, h * (0.6 + (i % 3) * 0.1), Math.sin(i * 1.7) * 0.02, false)
      cube.rotation.set(i, i * 2, i * 0.5)
    }
  }
  if (drink === 'supreme') {
    // Whipped cream swirled up into the dome, chocolate drizzled on it.
    lathe(g, [[0.001, h * 0.9], [0.045, h * 0.9], [0.042, h + 0.012], [0.028, h + 0.028], [0.012, h + 0.04], [0.001, h + 0.044]], t.whip, 0, 0, 0, 24, false)
    for (let i = 0; i < 3; i++) mesh(g, new TorusGeometry(0.014 + i * 0.008, 0.0016, 5, 24), t.choc, 0, h + 0.036 - i * 0.01, 0, false).rotation.x = PI / 2
  }
  const dome = mesh(g, new SphereGeometry(0.0485, 24, 8, 0, PI * 2, 0, PI / 2), t.pet, 0, h, 0, false)
  dome.scale.y = drink === 'supreme' ? 0.95 : 0.42
  const st = mesh(g, new CylinderGeometry(0.0035, 0.0035, 0.24, 8), t.straw, 0.008, 0.13, 0.004, false)
  st.rotation.z = -0.08
  return g
}

/* ---------- merchandise ---------- */

/** The Original Blend tin: 300 g, a red label, a gold rim and a red snap lid. */
export function tin(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new CylinderGeometry(0.052, 0.052, 0.13, 32, 1, true, PI), t.tin, 0, 0.065, 0, false)
  for (const yy of [0.002, 0.128]) mesh(g, new CylinderGeometry(0.053, 0.053, 0.004, 32), t.tinRim, 0, yy, 0, false)
  mesh(g, new CylinderGeometry(0.0535, 0.0535, 0.014, 32), t.red, 0, 0.137, 0, false)
  return g
}

/** A Tim Hortons mug: red outside and white in, the wordmark on the side. */
export function mug(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, red = true) {
  const g = at(p, x, y, z, yaw)
  lathe(g, [[0.001, 0], [0.04, 0], [0.042, 0.004], [0.043, 0.1], [0.041, 0.102], [0.039, 0.1], [0.038, 0.008], [0.001, 0.008]], red ? t.mugRed : t.mugWhite, 0, 0, 0, 32, false)
  const handle = mesh(g, new TorusGeometry(0.028, 0.006, 8, 20, PI), red ? t.mugRed : t.mugWhite, 0.043, 0.052, 0, false)
  handle.rotation.z = -PI / 2
  if (red) mesh(g, new CylinderGeometry(0.0432, 0.0432, 0.04, 32, 1, true, PI - 0.6, 1.2), t.logo, 0, 0.055, 0, false)
  return g
}

/** A travel tumbler: brushed steel, a red sleeve with the wordmark, a black slide lid. */
export function tumbler(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  lathe(g, [[0.001, 0], [0.032, 0], [0.038, 0.17], [0.001, 0.17]], t.steel, 0, 0, 0, 28, false)
  mesh(g, new CylinderGeometry(0.0365, 0.034, 0.09, 28, 1, true, PI), t.cup, 0, 0.09, 0, false)
  lathe(g, [[0.001, 0], [0.039, 0], [0.039, 0.016], [0.033, 0.024], [0.001, 0.024]], t.std({ color: '#1d1b1a', roughness: 0.4 }, 0.3), 0, 0.17, 0, 28, false)
  return g
}

/** A box of six doughnuts, its lid lettered; or a box of Timbits. */
export function donutBox(t: TimsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, timbits = false) {
  const g = at(p, x, y, z, yaw)
  if (timbits) {
    const b = new Mesh(new BoxGeometry(0.15, 0.09, 0.15), [t.timbitsBox, t.timbitsBox, t.paper, t.kraft, t.timbitsBox, t.timbitsBox])
    b.position.y = 0.045
    g.add(b)
  } else {
    const b = new Mesh(new BoxGeometry(0.31, 0.08, 0.21), [t.kraft, t.kraft, t.boxLid, t.kraft, t.kraft, t.kraft])
    b.position.y = 0.04
    g.add(b)
  }
  return g
}

/* ---------- a lone model for an info card ---------- */

/** A model of `build` on a plain group (for EquipmentInfo.inspect). */
export function lone(build: (p: Group) => void) {
  return () => {
    const g = new Group()
    build(g)
    return g
  }
}

/** The wordmark alone on a transparent ground (for decals: cups' sides, the iced cup). */
let logoMat: MeshStandardMaterial | null = null
export function cupLogo(c: CafeMaterials) {
  if (!logoMat) {
    const tx: CanvasTexture = scriptTex(c, 512, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      wordmark(g, w / 2, h * 0.5, h * 0.36, '#ffffff', false)
    })
    logoMat = new MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.3, roughness: 0.2 })
    logoMat.userData.interior = true
  }
  return logoMat
}

/** A flat card with text (price tickets, labels): a tiny lit canvas. */
export function ticket(c: CafeMaterials, lines: string[], w = 256, h = 128) {
  const tx = c.canvas(w, h, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = TH_RED
    g.fillRect(0, 0, w, h * 0.08)
    g.textAlign = 'center'
    g.fillStyle = '#2b1d14'
    g.font = `700 ${Math.round(h * 0.2)}px ${SANS}`
    g.fillText(lines[0], w / 2, h * 0.45)
    g.fillStyle = TH_RED
    g.font = `800 ${Math.round(h * 0.24)}px ${SANS}`
    g.fillText(lines[1] ?? '', w / 2, h * 0.82)
  })
  const mt = new MeshStandardMaterial({ map: tx, roughness: 0.6 })
  mt.userData.interior = true
  return mt
}

