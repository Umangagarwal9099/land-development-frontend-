import {
  BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, RepeatWrapping, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
  type Material, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { mergeStatic } from '../../../optimize'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live } from './cafe'
import { foldedStack, trackSpots } from './goods'
import { at, box, flat, lamp, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf, type Shop } from './kit'
import { backpack, badgeMat, bottle, drawBadge, duffel, socks, sportCap, sportGarment, sportPair, sportShoe, type ShoeLook, type SportStyle } from './sportGoods'
import { shell, womenswearMaterials, type Cut, type WomenswearMaterials } from './womenswear'

/*
 * adidas Sportswear, unit 2-04: the fourth shop on the second floor's west spine, 11.2 m deep and
 * 4.95 m wide. Built from the reference, looking in from the door:
 *
 *   ceiling   white plaster with a great swooping opening down the room: its edge on the left steps
 *             up in layered bands of navy, blue and pale blue, each lit along its lip; within it an
 *             open black ceiling hung with curved white slats that follow the swoop, and a ring of
 *             light; black tracks of spots over both walls
 *   left      the navy wall: SPORTSWEAR in white over black open shelving of shoes and a rail of
 *             hoodies, a white stepped shoe stand in front; the badge lit on a navy pilaster; a bay
 *             with the promotion screen, shelves of caps, bags and bottles over cupboards; at the
 *             back a long rail of track tops and pants and a shelf wall of runners
 *   middle    a white two-tier table on a black frame of sneakers and folded tees, a black rack of
 *             hoodies and track tops behind it, a white plinth of folded tees by the left wall
 *   right     grey button-tufted benches, a torso form in a track top, a white column with the
 *             round badge, a wall rail of jackets, the cash counter
 *   back      tall windows with dark frames, two mannequins on a white platform
 *   floor     large pale grey porcelain, polished
 *
 * Every garment, shoe and accessory has a card (category, sizes, colours, material, price, a model
 * to turn) and adds to the bag; the rack, table and mannequin pieces change colour; pay at the
 * counter. The counter drawer and the cupboards open; the screen steps through its campaign; two
 * switches by the door work the store lights and the ceiling bands, screen and signs.
 */

const FX = -6.6
const BK = -17.8
const ZL = -6.075
const ZR = -11.025
const ZC = (ZL + ZR) / 2
const H = 3.5
const NAVY = '#1d2b4c'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- the range ---------- */

interface Way {
  name: string
  hex: string
  /** Stripes and trim. */
  trim: string
  /** A shoe's sole, a shoe's toe cap. */
  sole?: string
  cap?: string
}
interface Prod {
  key: string
  name: string
  cat: string
  price: number
  sizes: string[]
  ways: Way[]
  material: string
  note: string
  apparel?: { style: SportStyle; cloth: 'cotton' | 'knit'; stripes: boolean }
  shoe?: { style: 'sneaker' | 'runner'; suede?: boolean; stripes: boolean }
  acc?: 'duffel' | 'backpack' | 'cap' | 'socks' | 'bottle'
}
const TOPS = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const UK = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']
const W = '#f2f2ef'
const BLK = '#161617'
const RANGE: Prod[] = [
  { key: 'tiro', name: 'Tiro 24 Track Jacket', cat: 'Track tops · Football', price: 5999, sizes: TOPS, material: 'Recycled polyester doubleknit, AEROREADY', note: 'A slim track jacket for the pitch and the street: a stand collar, a full zip, zip pockets and the 3-Stripes down the sleeves.', apparel: { style: 'track', cloth: 'cotton', stripes: true }, ways: [{ name: 'Team Navy / White', hex: '#1f2b4a', trim: W }, { name: 'Light Blue / Navy', hex: '#a9c7e6', trim: '#1f2b4a' }, { name: 'Black / White', hex: BLK, trim: W }] },
  { key: 'firebird', name: 'Adicolor Firebird Track Top', cat: 'Track tops · Originals', price: 6999, sizes: TOPS, material: 'Recycled polyester tricot', note: 'The Firebird: a classic track top in smooth tricot, ribbed cuffs and hem, the 3-Stripes in contrast.', apparel: { style: 'track', cloth: 'cotton', stripes: true }, ways: [{ name: 'White / Navy', hex: '#efefec', trim: '#1f2b4a' }, { name: 'Grey Three', hex: '#8f9398', trim: W }, { name: 'Royal Blue', hex: '#2c4f9e', trim: W }] },
  { key: 'hoodie', name: 'Essentials 3-Stripes Hoodie', cat: 'Hoodies & sweatshirts', price: 4999, sizes: TOPS, material: '70% cotton, 30% recycled polyester fleece', note: 'A soft fleece hoodie with a lined hood, a kangaroo pocket and the 3-Stripes down the sleeves.', apparel: { style: 'hoodie', cloth: 'knit', stripes: true }, ways: [{ name: 'Semi Impact Orange', hex: '#df5a2e', trim: W }, { name: 'Legend Ink', hex: '#232a3f', trim: W }, { name: 'Medium Grey Heather', hex: '#9b9da1', trim: BLK }, { name: 'White', hex: '#ecebe7', trim: BLK }] },
  { key: 'zne', name: 'Z.N.E. Full-Zip Hoodie', cat: 'Hoodies & sweatshirts', price: 8999, sizes: TOPS, material: 'Cotton-blend double-knit, brushed inside', note: 'A heavyweight full-zip hoodie for before and after: a scuba hood, a tonal badge, ribbed cuffs.', apparel: { style: 'zipHoodie', cloth: 'knit', stripes: false }, ways: [{ name: 'Medium Grey', hex: '#7f838a', trim: '#2a2a2b' }, { name: 'Legend Ink', hex: '#1e2740', trim: W }, { name: 'Off White', hex: '#e6e3da', trim: '#2a2a2b' }] },
  { key: 'otr', name: 'Own the Run Tee', cat: 'Running · T-shirts', price: 2599, sizes: TOPS, material: 'Recycled polyester, AEROREADY moisture-wicking', note: 'A light running tee that pulls sweat from the skin, with reflective details.', apparel: { style: 'tee', cloth: 'cotton', stripes: false }, ways: [{ name: 'Lucid Blue', hex: '#4f84c4', trim: W }, { name: 'White', hex: '#f0efec', trim: BLK }, { name: 'Black', hex: BLK, trim: W }] },
  { key: 'esstee', name: 'Essentials 3-Stripes Tee', cat: 'T-shirts', price: 1999, sizes: TOPS, material: '100% cotton single jersey', note: 'An everyday cotton tee with the 3-Stripes over the shoulders and the badge on the chest.', apparel: { style: 'tee', cloth: 'cotton', stripes: true }, ways: [{ name: 'Legend Ink', hex: '#232a3f', trim: W }, { name: 'White', hex: '#f0efec', trim: '#232a3f' }, { name: 'Grey Heather', hex: '#a3a5a8', trim: W }] },
  { key: 'pants', name: 'Tiro 24 Training Pants', cat: 'Track pants', price: 3999, sizes: TOPS, material: 'Recycled polyester doubleknit', note: 'Slim training pants that taper to ankle zips, an elastic waist with a drawcord, the 3-Stripes down the legs.', apparel: { style: 'pants', cloth: 'cotton', stripes: true }, ways: [{ name: 'Black / White', hex: BLK, trim: W }, { name: 'Team Navy / White', hex: '#1f2b4a', trim: W }] },
  { key: 'joggers', name: 'Essentials Fleece Joggers', cat: 'Joggers', price: 3999, sizes: TOPS, material: '70% cotton, 30% recycled polyester fleece', note: 'Tapered fleece joggers with ribbed cuffs, side pockets and the 3-Stripes.', apparel: { style: 'joggers', cloth: 'knit', stripes: true }, ways: [{ name: 'Medium Grey Heather', hex: '#9b9da1', trim: W }, { name: 'Legend Ink', hex: '#232a3f', trim: W }, { name: 'Black', hex: BLK, trim: W }] },
  { key: 'shorts', name: 'Own the Run Shorts', cat: 'Running · Shorts', price: 2299, sizes: TOPS, material: 'Recycled polyester with a brief liner', note: 'Light 5" running shorts with a back zip pocket and reflective badge.', apparel: { style: 'shorts', cloth: 'cotton', stripes: false }, ways: [{ name: 'Black', hex: BLK, trim: W }, { name: 'Team Navy', hex: '#1f2b4a', trim: W }] },
  { key: 'samba', name: 'Samba OG', cat: 'Sneakers · Originals', price: 10999, sizes: UK, material: 'Leather upper, suede T-toe, gum rubber cupsole', note: 'Born on the football terraces: a soft leather upper with a suede T-toe and a gum cupsole.', shoe: { style: 'sneaker', stripes: true }, ways: [{ name: 'Cloud White / Core Black', hex: '#f3f2ee', trim: BLK, sole: '#b27942', cap: '#cfcdc6' }, { name: 'Core Black / Cloud White', hex: '#1b1b1c', trim: W, sole: '#b27942', cap: '#2a2a2a' }] },
  { key: 'gazelle', name: 'Gazelle', cat: 'Sneakers · Originals', price: 10999, sizes: UK, material: 'Suede upper, leather lining, rubber cupsole', note: 'The Gazelle in soft suede with serrated 3-Stripes and a gold-foil heel.', shoe: { style: 'sneaker', suede: true, stripes: true }, ways: [{ name: 'Collegiate Navy', hex: '#26365f', trim: W, sole: '#f1f0ea' }, { name: 'Grey', hex: '#8b8f95', trim: W, sole: '#f1f0ea' }, { name: 'Light Blue', hex: '#9fc0e2', trim: W, sole: '#f1f0ea' }] },
  { key: 'stan', name: 'Stan Smith', cat: 'Sneakers · Originals', price: 9999, sizes: UK, material: 'Leather upper with perforated 3-Stripes, rubber cupsole', note: 'The tennis classic in clean leather, perforated stripes and a coloured heel tab.', shoe: { style: 'sneaker', stripes: false }, ways: [{ name: 'Cloud White / Green', hex: '#f4f4f1', trim: '#1e6b3c', sole: '#f4f4f1' }, { name: 'Cloud White / Navy', hex: '#f4f4f1', trim: '#1f2b4a', sole: '#f4f4f1' }] },
  { key: 'forum', name: 'Forum Low', cat: 'Sneakers · Basketball heritage', price: 9999, sizes: UK, material: 'Leather upper, rubber cupsole', note: 'The 1984 basketball shoe, cut low, with its ankle strap and stitched overlays.', shoe: { style: 'sneaker', stripes: true }, ways: [{ name: 'White / Royal Blue', hex: '#f4f4f1', trim: '#2a56a8', sole: '#f4f4f1' }, { name: 'White / Navy', hex: '#f4f4f1', trim: '#1f2b4a', sole: '#f4f4f1' }] },
  { key: 'ultraboost', name: 'Ultraboost Light', cat: 'Running shoes', price: 18999, sizes: UK, material: 'Primeknit+ upper, Light BOOST midsole, Continental™ rubber', note: 'The lightest Ultraboost: an energy-returning Light BOOST midsole under a sock-like Primeknit upper.', shoe: { style: 'runner', stripes: true }, ways: [{ name: 'Core Black', hex: '#1b1b1d', trim: '#3a3a3d', sole: '#f1f0ea' }, { name: 'Cloud White', hex: '#efefed', trim: '#c9ccd1', sole: '#f1f0ea' }, { name: 'Blue Fusion', hex: '#4b79c6', trim: W, sole: '#f1f0ea' }] },
  { key: 'adizero', name: 'Adizero Adios Pro 3', cat: 'Running shoes · Racing', price: 21999, sizes: UK, material: 'Engineered mesh, Lightstrike Pro foam, carbon ENERGYRODS', note: 'A marathon racer with carbon ENERGYRODS in a deep Lightstrike Pro midsole.', shoe: { style: 'runner', stripes: true }, ways: [{ name: 'Cloud White / Lucid Blue', hex: '#e9edf2', trim: '#1f2b4a', sole: '#3a6fd1' }, { name: 'Core Black / Solar Red', hex: '#1b1b1d', trim: '#e24a2b', sole: '#e24a2b' }] },
  { key: 'supernova', name: 'Supernova Rise', cat: 'Running shoes', price: 12999, sizes: UK, material: 'Engineered mesh, Dreamstrike+ midsole', note: 'A daily trainer with a soft Dreamstrike+ midsole and a supportive heel.', shoe: { style: 'runner', stripes: true }, ways: [{ name: 'Legend Ink', hex: '#1f2b4a', trim: W, sole: '#f1f0ea' }, { name: 'Grey Two', hex: '#b5b8bc', trim: '#1f2b4a', sole: '#f1f0ea' }] },
  { key: 'campus', name: 'Campus 00s', cat: 'Sneakers · Originals', price: 10999, sizes: UK, material: 'Suede upper, rubber cupsole', note: 'A chunky take on the 80s court shoe in thick suede.', shoe: { style: 'sneaker', suede: true, stripes: true }, ways: [{ name: 'Grey Three', hex: '#8c9096', trim: W, sole: '#f1f0ea' }, { name: 'Core Black', hex: '#222224', trim: W, sole: '#f1f0ea' }, { name: 'Dark Blue', hex: '#24345e', trim: W, sole: '#f1f0ea' }] },
  { key: 'duffel', name: 'Linear Duffel Bag M', cat: 'Bags · Training', price: 2999, sizes: ['One size · 39 L'], material: 'Recycled polyester, padded shoulder strap', note: 'A roomy gym duffel with a U-shaped zip, an end pocket and a padded strap.', acc: 'duffel', ways: [{ name: 'Black', hex: '#18181a', trim: W }, { name: 'Legend Ink', hex: '#1f2b4a', trim: W }] },
  { key: 'backpack', name: 'Classic Backpack', cat: 'Bags · Backpacks', price: 3299, sizes: ['One size · 27.5 L'], material: 'Recycled polyester, padded laptop sleeve', note: 'An everyday backpack with a laptop sleeve, a front zip pocket and padded straps.', acc: 'backpack', ways: [{ name: 'Black', hex: '#18181a', trim: '#2c2c2e' }, { name: 'Legend Ink', hex: '#1f2b4a', trim: '#2a3657' }] },
  { key: 'cap', name: 'Baseball Cap', cat: 'Headwear', price: 1799, sizes: ['One size, adjustable'], material: 'Cotton twill, embroidered badge', note: 'A six-panel cotton cap with an adjustable strap and the badge embroidered on the front.', acc: 'cap', ways: [{ name: 'Legend Ink', hex: '#1f2b4a', trim: W }, { name: 'White', hex: '#efefec', trim: '#1f2b4a' }, { name: 'Black', hex: '#18181a', trim: W }] },
  { key: 'socks', name: 'Cushioned Crew Socks 3 Pairs', cat: 'Socks', price: 999, sizes: ['S (UK 3.5–5)', 'M (UK 6–8)', 'L (UK 8.5–10)', 'XL (UK 10.5–12)'], material: 'Cotton-polyester blend, cushioned sole', note: 'Three pairs of crew socks with a cushioned sole and arch support.', acc: 'socks', ways: [{ name: 'White', hex: '#f2f2ef', trim: '#1f2b4a' }, { name: 'Black', hex: '#1b1b1c', trim: W }] },
  { key: 'bottle', name: 'Steel Bottle 750 ml', cat: 'Training accessories', price: 1599, sizes: ['750 ml'], material: 'Double-wall stainless steel, soft-touch finish', note: 'A vacuum-insulated bottle that keeps water cold for 24 hours.', acc: 'bottle', ways: [{ name: 'Legend Ink', hex: '#1f2b4a', trim: W }, { name: 'White', hex: '#efefec', trim: '#1f2b4a' }] },
]
const R = Object.fromEntries(RANGE.map((p) => [p.key, p])) as Record<string, Prod>

const bag: { name: string; size: string; price: number }[] = []
const addToBag = (name: string, price: number) => (size: string | null) => {
  if (!size) return 'Choose your size first.'
  bag.push({ name, size, price })
  return `Added ${name}, ${size}. ${bag.length} ${bag.length === 1 ? 'item' : 'items'} in your bag: pay at the counter.`
}

/* ---------- finishes ---------- */

const porcelain: Paint = (g, w, h) => {
  g.fillStyle = '#e4e3e0'
  g.fillRect(0, 0, w, h)
  const r = rng(404)
  g.filter = 'blur(14px)'
  for (let i = 0; i < 60; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(160,160,165,.08)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 40 + r() * 140, 20 + r() * 60, r() * 3, 0, 7)
    g.fill()
  }
  g.filter = 'none'
  // 1200 × 600 tiles, their joints fine and pale.
  g.strokeStyle = 'rgba(150,150,150,.35)'
  g.lineWidth = 1.5
  for (let i = 0; i <= 2; i++) {
    g.beginPath()
    g.moveTo(0, (i * h) / 2)
    g.lineTo(w, (i * h) / 2)
    g.stroke()
  }
  for (const [y0, x0] of [[0, 0], [h / 2, w / 2]]) {
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo(x0, y0 + h / 2)
    g.stroke()
  }
}

function sportMaterials(e: FloorCtx, wm: WomenswearMaterials) {
  const std = wm.std
  const floorMap = e.k.tex.painted(1024, 1024, porcelain)
  floorMap.wrapS = floorMap.wrapT = RepeatWrapping
  floorMap.repeat.set(1 / 2.4, 1 / 1.2)
  floorMap.anisotropy = 8
  return {
    floor: std({ map: floorMap, roughness: 0.16 }, 0.55),
    white: std({ color: '#f4f4f2', roughness: 0.55 }, 0.15),
    whiteGloss: std({ color: '#f6f6f4', roughness: 0.22 }, 0.45),
    navy: std({ color: NAVY, roughness: 0.6 }, 0.12),
    blue: std({ color: '#3d6db3', roughness: 0.55 }, 0.12),
    pale: std({ color: '#a9c6e6', roughness: 0.55 }, 0.12),
    blackCeil: std({ color: '#151516', roughness: 0.85 }, 0.05),
    slat: std({ color: '#f3f3f1', emissive: '#ffffff', emissiveIntensity: 0.22, roughness: 0.6, side: DoubleSide }, 0.12),
    steel: std({ color: '#151515', metalness: 0.6, roughness: 0.38 }, 0.5),
    chrome: std({ color: '#dfe1e4', metalness: 1, roughness: 0.12 }, 1.2),
    hangerBlack: std({ color: '#1b1b1c', roughness: 0.4 }, 0.3),
    bench: wm.std({ color: '#b9bcc0', roughness: 0.92 }, 0.05),
    windowFrame: std({ color: '#3a3d42', metalness: 0.4, roughness: 0.45 }, 0.4),
    daylight: std({ color: '#eef3f8', emissive: '#e8f0fa', emissiveIntensity: 0.95, roughness: 0.4 }, 0),
    led: std({ color: '#ffffff', emissive: '#f4f8ff', emissiveIntensity: 2.2, roughness: 0.4 }, 0),
    screen: std({ color: '#0b0b0c', roughness: 0.15 }, 0.8),
  }
}

/* ---------- geometry along the swoop ---------- */

/** A vertical ribbon through plan points from y0 to y1. */
function ribbon(p: Object3D, pts: [number, number][], y0: number, y1: number, mat: Material) {
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  let d = 0
  pts.forEach(([x, z], i) => {
    if (i) d += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1])
    pos.push(x, y0, z, x, y1, z)
    uv.push(d, 0, d, y1 - y0)
    if (i) {
      const a = (i - 1) * 2
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return mesh(p, g, mat, 0, 0, 0, false)
}
/** A horizontal band at y between two plan polylines of equal length, facing down. */
function band(p: Object3D, a: [number, number][], b: [number, number][], y: number, mat: Material) {
  const pos: number[] = []
  const idx: number[] = []
  a.forEach(([x, z], i) => {
    pos.push(x, y, z, b[i][0], y, b[i][1])
    if (i) {
      const q = (i - 1) * 2
      idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2)
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = mesh(p, g, mat, 0, 0, 0, false)
  ;(m.material as Material).side = DoubleSide
  return m
}

/* ---------- the store ---------- */

export function buildSportStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const wm = womenswearMaterials(e)
  const M = sportMaterials(e, wm)
  const soffit = e.soffit
  const place = `Floor 2 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const display = circuit()
  const glow = <T extends MeshStandardMaterial>(m: T) => {
    const n = m.clone() as T
    n.userData.interior = true
    display.glows.push(n)
    return n
  }
  const led = glow(M.led)
  const spot = onCircuit(s, lux.led as MeshStandardMaterial)

  /* ---------- the products' models ---------- */
  const clothOf = (pr: Prod, w: Way) => wm.cloth(pr.apparel!.cloth === 'knit' ? 'knit' : 'cotton', w.hex)
  const trims = new Map<string, Material>()
  const trimOf = (w: Way) => trimMat(w.trim)
  const trimMat = (hex: string) => {
    let t = trims.get(hex)
    if (!t) trims.set(hex, (t = wm.std({ color: hex, roughness: 0.7 }, 0.05)))
    return t
  }
  const solid = new Map<string, Material>()
  const shoeMat = (hex: string, suede = false) => {
    const key = `${hex}|${suede}`
    let m = solid.get(key)
    if (!m) solid.set(key, (m = wm.std({ color: hex, roughness: suede ? 0.92 : 0.5 }, suede ? 0.04 : 0.25)))
    return m
  }
  const lookOf = (pr: Prod, w: Way): ShoeLook => ({
    style: pr.shoe!.style,
    upper: shoeMat(w.hex, pr.shoe!.suede),
    sole: shoeMat(w.sole ?? '#f1f0ea'),
    cap: w.cap ? shoeMat(w.cap, true) : undefined,
    heel: pr.key === 'stan' ? trimMat(w.trim) : undefined,
    lace: shoeMat(pr.key === 'samba' || pr.key === 'stan' || pr.key === 'forum' ? '#f4f4f1' : w.hex === '#1b1b1d' ? '#2a2a2c' : '#f4f4f1'),
    stripes: pr.shoe!.stripes ? trimMat(w.trim) : undefined,
  })
  /** A black sport hanger: the chrome hook, a slim black bar. */
  const hanger = (p: Object3D, clip: boolean) => {
    mesh(p, new TorusGeometry(0.02, 0.0022, 6, 16, PI), M.chrome, 0, 0, 0)
    mesh(p, new CylinderGeometry(0.0022, 0.0022, 0.035, 6), M.chrome, 0.02, -0.0175, 0)
    if (clip) {
      const bar = mesh(p, new CylinderGeometry(0.005, 0.005, 0.3, 8), M.hangerBlack, 0, -0.045, 0)
      bar.rotation.z = PI / 2
      for (const sx of [-1, 1]) k.box(p, 0.02, 0.03, 0.012, M.hangerBlack, sx * 0.13, -0.06, 0)
      return
    }
    const w = 0.21
    const pts = [new Vector3(-w, -0.075, 0), new Vector3(-w * 0.55, -0.046, 0), new Vector3(0, -0.035, 0), new Vector3(w * 0.55, -0.046, 0), new Vector3(w, -0.075, 0)]
    mesh(p, new TubeGeometry(new CatmullRomCurve3(pts), 16, 0.007, 6, false), M.hangerBlack).scale.z = 1.6
  }
  /** One product in a colourway, as it is shown: a garment on its hanger (hook at the origin), a shoe or a pair (heel or centre at the origin), an accessory. */
  const model = (p: Object3D, pr: Prod, wi: number, form: 'hung' | 'single' | 'right' | 'pair' | 'free' = 'hung') => {
    const w = pr.ways[wi]
    if (pr.apparel) {
      const legs = ['pants', 'joggers', 'shorts'].includes(pr.apparel.style)
      if (form === 'hung') hanger(p, legs)
      const b = new Group()
      b.position.y = form === 'hung' ? (legs ? -0.06 : -0.072) : 0
      p.add(b)
      sportGarment(wm, b, pr.apparel.style, clothOf(pr, w), { trim: trimOf(w), stripes: pr.apparel.stripes, badge: badgeMat(e, w.trim, false), zip: trimMat(w.trim === W ? '#2a2a2b' : w.trim) })
      return
    }
    if (pr.shoe) {
      const look = lookOf(pr, w)
      if (form === 'pair') sportPair(s, p, look, 0, 0, 0, 0)
      else sportShoe(s, p, look, 0, 0, -0.14, 0, form === 'right')
      return
    }
    const body = shoeMat(w.hex, true)
    const badge = badgeMat(e, w.trim, false)
    switch (pr.acc) {
      case 'duffel':
        duffel(s, p, body, trimMat(w.trim === W ? '#2a2a2b' : w.trim), badge, 0, 0, 0, 0)
        break
      case 'backpack':
        backpack(s, p, body, trimMat(w.trim), badge, 0, 0, 0, 0)
        break
      case 'cap':
        sportCap(s, p, wm.cloth('cotton', w.hex), badge, 0, 0, 0, 0)
        break
      case 'socks':
        socks(s, p, [0, 1, 2].map(() => wm.cloth('knit', w.hex)), M.white, 0, 0, 0, 0)
        mesh(p, new PlaneGeometry(0.06, 0.06), badgeMat(e, NAVY, false), 0, 0.045, 0.1135, false)
        break
      case 'bottle':
        bottle(s, p, body, M.steel, 0, 0, 0)
        mesh(p, new PlaneGeometry(0.04, 0.04), badge, 0, 0.12, 0.0375, false)
        break
    }
  }
  const card = (pr: Prod, cur: () => number, form: Parameters<typeof model>[3], variants?: EquipmentInfo['variants']): Omit<EquipmentInfo, 'place'> => ({
    title: pr.name,
    kind: `adidas · ${pr.cat}`,
    body: `${pr.note} Drag to turn it; scroll or pinch to look closer.${variants ? ' Pick a colour to see it here.' : ''}`,
    specs: [`Material: ${pr.material}`, `Colour: ${pr.ways[cur()].name}${pr.ways.length > 1 ? ` (also ${pr.ways.filter((_, j) => j !== cur()).map((w) => w.name).join(', ')})` : ''}`, `Sizes: ${pr.sizes.length > 1 ? `${pr.sizes[0]} – ${pr.sizes[pr.sizes.length - 1]}` : pr.sizes[0]}`, rupees(pr.price)],
    inspect: () => {
      const p = new Group()
      model(p, pr, cur(), form === 'hung' ? 'free' : form === 'single' || form === 'right' ? 'pair' : form)
      return p
    },
    variants,
    choices: { label: 'Size', options: pr.sizes },
    action: { label: 'Add to bag', run: addToBag(pr.name, pr.price) },
  })
  /** A product placed in the shop. With `variants` it stays live and recolours; otherwise it merges with the floor. */
  let pid = 0
  const item = (par: Object3D, key: string, way: number, x: number, y: number, z: number, yaw: number, form: Parameters<typeof model>[3] = 'hung', variants = false) => {
    const pr = R[key]
    let cur = way % pr.ways.length
    const holder = variants ? live(par, `p${pid++}`, 'ad') : new Group()
    if (!variants) par.add(holder)
    holder.position.set(x, y, z)
    holder.rotation.y = yaw
    const build = () => {
      const inner = new Group()
      holder.add(inner)
      model(inner, pr, cur, form)
      if (variants) mergeStatic(inner)
    }
    build()
    info(s, holder, card(pr, () => cur, form, variants
      ? {
          label: 'Colour',
          options: pr.ways.map((w) => ({ name: w.name, swatch: w.hex })),
          current: () => cur,
          pick: (j) => {
            cur = j
            for (const c of [...holder.children]) {
              holder.remove(c)
              c.traverse((o) => (o as Mesh).geometry?.dispose())
            }
            build()
          },
        }
      : undefined), 0.004)
    return holder
  }
  const folded = (key: string, ways: number[], x: number, y: number, z: number, yaw: number, w = 0.32, d = 0.26) => {
    const pr = R[key]
    const st = foldedStack(s, g, ways.map((i) => clothOf(pr, pr.ways[i % pr.ways.length])), w, d, x, y, z, yaw, Math.round(x * 13 + z * 7))
    info(s, st, card(pr, () => ways[0] % pr.ways.length, 'hung'), 0.005)
    return st
  }

  /* ---------- floor, walls ---------- */
  flat(g, clipped(e, u.rects[0]), Y + 0.006, M.floor, false, [], 'ad_floor')
  box(s, BK - 0.1, BK, Y, soffit, ZR - 0.075, ZL + 0.075, M.white)
  box(s, BK, FX - 0.3, Y, soffit, ZL - 0.02, ZL, M.white)
  box(s, BK, FX - 0.3, Y, soffit, ZR, ZR + 0.02, M.white)
  for (const [x0, z0, x1, z1] of [[BK, ZL, FX - 0.3, ZL], [FX - 0.3, ZR, BK, ZR], [BK, ZR, BK, ZL]] as const) e.shade.foot(x0, z0, x1, z1, Y + 0.01, 0.2, 0.22)
  // The navy wall down the left, from the door's return to the back.
  const NZ = ZL - 0.03
  k.box(g, FX - 0.35 - BK, H, 0.03, M.navy, (FX - 0.35 + BK) / 2, Y + H / 2, ZL - 0.015)

  /* ---------- the ceiling and its swoop ---------- */
  const XO0 = FX - 0.75
  const XO1 = BK + 0.9
  const N = 48
  const tAt = (i: number) => i / N
  const xAt = (t: number) => XO0 + (XO1 - XO0) * t
  const zA = (t: number) => ZC - 0.15 + 0.85 * Math.sin(PI * (0.12 + 0.95 * t))
  const zB = (t: number) => ZR + 0.6 + 0.25 * Math.sin(PI * 1.4 * t)
  const left: [number, number][] = []
  const right: [number, number][] = []
  for (let i = 0; i <= N; i++) {
    const t = tAt(i)
    // Round the ends: the opening narrows to a point-ish nose at front and back.
    const end = Math.min(1, Math.sin(PI * t) * 3.2)
    const mid = (zA(t) + zB(t)) / 2
    left.push([xAt(t), mid + (zA(t) - mid) * Math.sqrt(Math.max(0, end))])
    right.push([xAt(t), mid + (zB(t) - mid) * Math.sqrt(Math.max(0, end))])
  }
  const hole: [number, number][] = [...left, ...[...right].reverse()]
  flat(g, rect(BK, FX, ZR - 0.075, ZL + 0.075), Y + H, M.white, true, [hole], 'ad_ceiling')
  const CT = Y + H + 0.72
  flat(g, rect(XO1 - 0.1, XO0 + 0.1, ZR, ZL - 0.5), CT, M.blackCeil, true, [], 'ad_open')
  // The opening's sides: white round the right and the ends.
  ribbon(g, [...[...right].reverse(), left[0]], Y + H, CT, M.white)
  ribbon(g, [...left.slice(-1), right[N]], Y + H, CT, M.white)
  {
    // The layered bands along the swoop's left edge, stepping up into the opening, each lit at its lip.
    const offset = (pts: [number, number][], o: number): [number, number][] =>
      pts.map(([x, z], i) => {
        const a = pts[Math.max(0, i - 1)]
        const b = pts[Math.min(pts.length - 1, i + 1)]
        const tx = b[0] - a[0]
        const tz = b[1] - a[1]
        const l = Math.hypot(tx, tz) || 1
        // The normal pointing into the opening (towards −z).
        let nx = -tz / l
        let nz = tx / l
        if (nz > 0) {
          nx = -nx
          nz = -nz
        }
        const fade = Math.min(1, Math.sin(PI * (i / (pts.length - 1))) * 4)
        return [x + nx * o * fade, z + nz * o * fade]
      })
    const bands = [M.navy, M.blue, M.pale]
    const step = 0.16
    const rise = 0.11
    let prev = left
    for (let j = 0; j < 3; j++) {
      const y0 = Y + H + rise * j
      ribbon(g, prev, y0, y0 + rise, M.white)
      ribbon(g, prev, y0 + 0.006, y0 + 0.018, led)
      const next = offset(left, step * (j + 1))
      band(g, prev, next, y0 + rise, bands[j])
      prev = next
    }
    ribbon(g, prev, Y + H + rise * 3, CT, M.blackCeil)
    // The white slats following the swoop through the opening.
    for (let j = 0; j < 7; j++) {
      const o = 0.62 + j * 0.26
      const pts: [number, number][] = []
      for (let i = 0; i <= N; i++) {
        const t = tAt(i)
        const z = zA(t) - o * (0.75 + 0.25 * Math.sin(PI * t))
        if (z > zB(t) + 0.08 && t > 0.05 && t < 0.95) pts.push([xAt(t), z])
      }
      if (pts.length > 3) ribbon(g, pts, Y + H + 0.12, Y + H + 0.62, M.slat)
    }
    // The ring of light hung in the opening.
    const rx = -10.6
    const rt = (FX - 0.75 - rx) / (FX - 0.75 - (BK + 0.9))
    const rz = (zA(rt) + zB(rt)) / 2 - 0.1
    const ring = mesh(g, new TorusGeometry(0.48, 0.014, 10, 80), led, rx, Y + H - 0.35, rz, false)
    ring.rotation.x = PI / 2
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2
      k.cyl(g, 0.0012, 0.0012, CT - (Y + H - 0.35), M.steel, rx + Math.cos(a) * 0.48, (CT + Y + H - 0.35) / 2, rz + Math.sin(a) * 0.48, 4)
    }
    info(s, ring, { title: 'Ceiling Swoop', kind: 'adidas · Store design', body: 'The ceiling opens in a sweeping curve down the store, its edge stepped in bands of navy, blue and pale blue, each lit along its lip; white slats follow the curve through the black ceiling above, and a ring of light hangs in it.', specs: ['Lit on the "Bands, screen & signs" switch'] }, 0)
  }
  // Black tracks of spots over both walls.
  trackSpots(s, g, FX - 0.5, ZL - 0.7, BK + 0.5, ZL - 0.7, Y + H, 10, spot, 0, 0.75)
  trackSpots(s, g, FX - 0.9, ZR + 0.3, BK + 0.5, ZR + 0.3, Y + H, 8, spot, PI, 0.75)

  /* ---------- the left wall: bay A, the stepped stand ---------- */
  const signText = (text: string, px: number) => {
    const t = k.tex.painted(1024, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `800 ${px}px ${SANS}`
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '4px'
      c.fillText(text, w / 2, h / 2 + 4)
    })
    return glow(wm.std({ map: t, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.5 }, 0.1))
  }
  /** Black steel open shelving against the left wall: uprights at `xs`, white shelves at `ys`; returns the shelves' front z. */
  const openShelves = (xs: number[], ys: number[], depth: number, white = true) => {
    // Slim posts front and back at each upright, the shelves on brackets between.
    for (const x of xs)
      for (const zz of [NZ - 0.02, NZ - depth + 0.015]) k.box(g, 0.025, H - 0.4, 0.025, M.steel, x, Y + (H - 0.4) / 2, zz)
    for (const yy of ys) {
      k.box(g, xs[0] - xs[xs.length - 1], 0.025, depth, white ? M.whiteGloss : M.steel, (xs[0] + xs[xs.length - 1]) / 2, Y + yy, NZ - depth / 2)
      k.box(g, xs[0] - xs[xs.length - 1], 0.006, 0.008, led, (xs[0] + xs[xs.length - 1]) / 2, Y + yy - 0.016, NZ - depth + 0.02, false)
    }
    return NZ - depth / 2
  }
  {
    decal(g, signText('SPORTSWEAR', 120), 1.9, 0.3, -8.1, Y + 3.1, NZ - 0.002, PI)
    const xs = [-7.15, -8.1, -9.05]
    const zc = openShelves(xs, [1.72, 2.04, 2.36, 2.68], 0.34)
    // One shoe to a place, toe to the door, the outside to the room.
    const shelfShoes: [string, number][][] = [
      [['samba', 0], ['gazelle', 0], ['forum', 0], ['samba', 1], ['campus', 0], ['stan', 0]],
      [['ultraboost', 0], ['supernova', 0], ['adizero', 0], ['ultraboost', 1], ['gazelle', 1], ['campus', 2]],
      [['forum', 1], ['stan', 1], ['samba', 0], ['gazelle', 2], ['campus', 1], ['supernova', 1]],
      [['adizero', 1], ['ultraboost', 2], ['gazelle', 0], ['samba', 1], ['forum', 0], ['stan', 0]],
    ]
    ;[1.72, 2.04, 2.36, 2.68].forEach((yy, r) =>
      shelfShoes[r].forEach(([key, w], i) => {
        const half = i < 3 ? 0 : 1
        const x = xs[half] - 0.19 - (i % 3) * 0.3
        item(g, key, w, x, Y + yy + 0.0125, zc + 0.02, PI / 2 + 0.12, 'single')
      }),
    )
    // The rail of hoodies under the shelves, face out.
    const ry = Y + 1.5
    mesh(g, new CylinderGeometry(0.012, 0.012, 1.9, 12), M.chrome, -8.1, ry, NZ - 0.27).rotation.z = PI / 2
    for (const x of [-7.25, -8.95]) k.box(g, 0.02, 0.02, 0.27, M.steel, x, ry, NZ - 0.135)
    ;[['hoodie', 0], ['tiro', 0], ['hoodie', 3]].forEach(([key, w], i) => item(g, key as string, w as number, -7.5 - i * 0.6, ry + 0.012, NZ - 0.27, PI))
    // The white stepped stand in front: three tiers of pairs, folded tees on the top.
    const st = at(g, -7.45, Y, NZ, PI)
    const tiers = [[0.18, 0.52], [0.38, 0.34], [0.58, 0.16]] as const
    for (const [h, d] of tiers) k.soft(st, 1.15, h, 0.2, 0.01, M.whiteGloss, 0, h / 2, d)
    k.box(st, 1.15, 0.006, 0.01, led, 0, 0.012, 0.62, false)
    e.shade.rect(-7.45, Y + 0.012, NZ - 0.33, 1.2, 0.66, 0, 0.35)
    ;[['samba', 0], ['gazelle', 0], ['stan', 0]].forEach(([key, w], i) => item(st, key as string, w as number, -0.36 + i * 0.36, 0.18, 0.52, 0, 'pair'))
    ;[['ultraboost', 0], ['forum', 0], ['campus', 0]].forEach(([key, w], i) => item(st, key as string, w as number, -0.36 + i * 0.36, 0.38, 0.34, 0, 'pair'))
    folded('esstee', [0, 0, 0, 0, 0, 0], -7.8, Y + 0.58, NZ - 0.16, PI, 0.3, 0.24)
    item(st, 'adizero', 0, -0.3, 0.58, 0.14, 0, 'pair')
  }

  /* ---------- the left wall: the badge pilaster, bay B, the plinth ---------- */
  {
    const px0 = -9.2
    const px1 = -9.85
    k.box(g, px0 - px1, H, 0.2, M.navy, (px0 + px1) / 2, Y + H / 2, NZ - 0.1)
    const bt = k.tex.painted(512, 512, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      drawBadge(c, w * 0.12, h * 0.1, w * 0.76, h * 0.8, '#ffffff', true)
    })
    const bm = glow(wm.std({ map: bt, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.6, roughness: 0.4 }, 0.1))
    const logo = decal(g, bm, 0.56, 0.56, (px0 + px1) / 2, Y + 2.45, NZ - 0.202, PI)
    info(s, logo, { title: 'adidas', kind: 'Brand sign', body: 'The badge of performance, three bars rising like a mountain, lit on the navy pilaster: the challenges athletes overcome on the way to their goals.', specs: ['Founded 1949, Herzogenaurach', 'Impossible Is Nothing'] }, 0.02)
    // The small sign on the pilaster's foot.
    decal(g, signText('PERFORMANCE', 90), 0.6, 0.095, (px0 + px1) / 2, Y + 1.9, NZ - 0.202, PI)

    // Bay B: the promotion screen over a rail, shelves of accessories over cupboards.
    const sx = -10.65
    const sw = 1.06
    k.box(g, sw + 0.04, 0.64, 0.04, M.steel, sx, Y + 2.08, NZ - 0.02)
    const slides = [
      { head: 'ULTRABOOST LIGHT', sub: 'Our lightest Ultraboost ever', bg: ['#0f1a33', '#2c5aa6'] },
      { head: 'TIRO 24', sub: 'Made for the pitch. Worn everywhere.', bg: ['#111111', '#1f2b4a'] },
      { head: 'SAMBA OG', sub: 'Born on the terraces', bg: ['#e9e7e1', '#b7b2a6'] },
      { head: 'OWN THE RUN', sub: 'Run club · Saturdays 7 am', bg: ['#1c2b52', '#5d8fd0'] },
    ]
    const shots = slides.map((sl) => k.tex.painted(640, 360, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h)
      gr.addColorStop(0, sl.bg[0])
      gr.addColorStop(1, sl.bg[1])
      c.fillStyle = gr
      c.fillRect(0, 0, w, h)
      const ink = sl.bg[0] === '#e9e7e1' ? '#151515' : '#ffffff'
      // The three stripes in a broad diagonal across the frame.
      c.save()
      c.translate(w * 0.72, h * 0.5)
      c.rotate(-0.5)
      c.fillStyle = ink === '#ffffff' ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'
      for (let i = 0; i < 3; i++) c.fillRect(-60 + i * 70, -400, 42, 800)
      c.restore()
      c.fillStyle = ink
      c.textAlign = 'left'
      c.font = `800 46px ${SANS}`
      c.fillText(sl.head, 40, h * 0.62)
      c.font = `500 22px ${SANS}`
      c.fillText(sl.sub, 42, h * 0.62 + 38)
      drawBadge(c, w - 120, 30, 80, 80, ink, true)
    }))
    const scr = glow(wm.std({ map: shots[0], emissive: '#ffffff', emissiveMap: shots[0], emissiveIntensity: 0.7, roughness: 0.25 }, 0.2))
    let si = 0
    const sb = button(g, 'screen', 'Promotion screen', 'Next campaign', sx, Y + 2.08, NZ - 0.042, () => {
      si = (si + 1) % shots.length
      scr.map = shots[si]
      scr.emissiveMap = shots[si]
      scr.needsUpdate = true
      show({ title: slides[si].head, kind: 'adidas · Campaign screen', body: `${slides[si].sub}. Tap the screen again for the next campaign.`, specs: slides.map((x) => x.head) })
    }, 'ad')
    sb.rotation.y = PI
    mesh(sb, new PlaneGeometry(sw, 0.6), scr, 0, 0, 0, false)
    // A rail under the screen, two track tops face out.
    const ry = Y + 1.55
    mesh(g, new CylinderGeometry(0.012, 0.012, 1.2, 12), M.chrome, sx, ry, NZ - 0.27).rotation.z = PI / 2
    for (const x of [sx - 0.55, sx + 0.55]) k.box(g, 0.02, 0.02, 0.27, M.steel, x, ry, NZ - 0.135)
    item(g, 'firebird', 0, sx + 0.3, ry + 0.012, NZ - 0.27, PI, 'hung')
    item(g, 'zne', 0, sx - 0.3, ry + 0.012, NZ - 0.27, PI, 'hung')
    // Open shelves of accessories over a cupboard base, a sign above.
    const xs = [-11.3, -12.35, -13.4]
    const zc = openShelves(xs, [0.95, 1.4, 1.85, 2.3], 0.4)
    decal(g, signText('TRAINING', 100), 0.95, 0.15, -12.35, Y + 2.85, NZ - 0.002, PI)
    const cab = at(g, -12.35, Y, NZ - 0.2, PI)
    k.box(cab, 2.07, 0.55, 0.4, M.white, 0, 0.3, 0)
    k.box(cab, 2.07, 0.05, 0.38, M.steel, 0, 0.025, 0)
    for (const [i, sx2] of [[0, -1], [1, 1]] as const) {
      const d = new Group()
      d.name = `door_ad_cab_${i}`
      d.userData.label = 'Cupboard door'
      d.userData.openAngle = sx2 * 1.6
      d.position.set(sx2 * 1.03, 0.3, 0.202)
      cab.add(d)
      k.box(d, 1.02, 0.5, 0.018, M.whiteGloss, -sx2 * 0.51, 0, 0.009).userData.front = true
      k.box(d, 0.012, 0.18, 0.012, M.steel, -sx2 * 0.96, 0.08, 0.03)
      for (let j = 0; j < 4; j++) foldedStack(s, cab, [clothOf(R.esstee, R.esstee.ways[j % 3]), clothOf(R.esstee, R.esstee.ways[(j + 1) % 3])], 0.28, 0.24, sx2 * 0.5 + (j % 2 ? 0.17 : -0.17), 0.08 + (j > 1 ? 0.24 : 0), 0, 0, j)
    }
    void zc
    const shelfZ = NZ - 0.2
    ;[['cap', 0], ['cap', 1], ['cap', 2], ['cap', 0]].forEach(([key, w], i) => item(g, key as string, w as number, -11.5 - i * 0.24 - (i > 1 ? 0.12 : 0), Y + 2.3 + 0.0125, shelfZ, PI - 0.2))
    item(g, 'backpack', 0, -11.7, Y + 1.85 + 0.0125, shelfZ, PI - 0.15)
    item(g, 'backpack', 1, -12.05, Y + 1.85 + 0.0125, shelfZ, PI + 0.15)
    item(g, 'duffel', 1, -12.85, Y + 1.85 + 0.0125, shelfZ, PI)
    ;[0, 1, 0, 1, 0].forEach((w, i) => item(g, 'bottle', w, -11.5 - i * 0.18, Y + 1.4 + 0.0125, shelfZ + 0.05, PI))
    ;[0, 1, 0].forEach((w, i) => item(g, 'socks', w, -12.65 - i * 0.22, Y + 1.4 + 0.0125, shelfZ, PI))
    item(g, 'duffel', 0, -11.85, Y + 0.95 + 0.0125, shelfZ, PI)
    folded('hoodie', [1, 1, 1, 1], -12.6, Y + 0.95 + 0.0125, shelfZ, PI, 0.34, 0.28)
    folded('hoodie', [2, 2, 2, 2], -13.05, Y + 0.95 + 0.0125, shelfZ, PI, 0.34, 0.28)

    // The white plinth of folded tees in front of the bay.
    const pl = at(g, -11.2, Y, NZ - 1.0, 0)
    k.soft(pl, 1.25, 0.44, 0.62, 0.012, M.whiteGloss, 0, 0.22, 0)
    k.box(pl, 1.21, 0.004, 0.58, M.steel, 0, 0.004, 0, false)
    e.shade.rect(-11.2, Y + 0.012, NZ - 1.0, 1.3, 0.7, 0, 0.4)
    folded('esstee', [0, 0, 0, 0, 0], -11.6, Y + 0.44, NZ - 1.0, PI / 2, 0.3, 0.25)
    folded('otr', [0, 0, 0, 0], -11.2, Y + 0.44, NZ - 1.0, PI / 2, 0.3, 0.25)
    folded('esstee', [2, 2, 2, 2, 2], -10.8, Y + 0.44, NZ - 1.0, PI / 2, 0.3, 0.25)
  }

  /* ---------- the left wall: bay C at the back ---------- */
  {
    // A long rail of track tops and pants, side-on, shelves of folded pieces above.
    const x0 = -13.65
    const x1 = -15.75
    const ry = Y + 1.62
    mesh(g, new CylinderGeometry(0.012, 0.012, x0 - x1, 12), M.chrome, (x0 + x1) / 2, ry, NZ - 0.3).rotation.z = PI / 2
    for (const x of [x0 - 0.05, x1 + 0.05]) k.box(g, 0.02, 0.02, 0.3, M.steel, x, ry, NZ - 0.15)
    const run: [string, number][] = [['tiro', 0], ['tiro', 0], ['tiro', 1], ['tiro', 2], ['firebird', 2], ['firebird', 1], ['pants', 0], ['pants', 0], ['pants', 1], ['joggers', 0], ['joggers', 1]]
    run.forEach(([key, w], i) => item(g, key, w, x0 - 0.12 - i * 0.18, ry + 0.012, NZ - 0.3, PI / 2 + 0.06 * Math.sin(i * 2.1)))
    for (const yy of [2.05, 2.45]) {
      k.box(g, x0 - x1, 0.025, 0.34, M.whiteGloss, (x0 + x1) / 2, Y + yy, NZ - 0.17)
      k.box(g, x0 - x1, 0.006, 0.008, led, (x0 + x1) / 2, Y + yy - 0.016, NZ - 0.32, false)
    }
    for (const x of [x0, x1]) k.box(g, 0.03, 0.6, 0.34, M.steel, x, Y + 2.3, NZ - 0.17)
    ;[['hoodie', [0, 0, 0]], ['hoodie', [1, 1, 1]], ['zne', [0, 0, 0]], ['joggers', [0, 0, 0, 0]], ['joggers', [1, 1, 1, 1]]].forEach(([key, ways], i) =>
      folded(key as string, ways as number[], x0 - 0.25 - i * 0.4, Y + 2.0625, NZ - 0.17, PI, 0.32, 0.26),
    )
    ;[['otr', [0, 0, 0, 0]], ['otr', [1, 1, 1, 1]], ['esstee', [1, 1, 1, 1]], ['shorts', [0, 0, 0]], ['shorts', [1, 1, 1]]].forEach(([key, ways], i) =>
      folded(key as string, ways as number[], x0 - 0.25 - i * 0.4, Y + 2.4625, NZ - 0.17, PI, 0.32, 0.26),
    )
    decal(g, signText('RUNNING', 100), 0.95, 0.15, -16.7, Y + 2.95, NZ - 0.002, PI)
    // The runners' shelf wall in the corner.
    const xs = [-15.9, -16.75, -17.6]
    const zc = openShelves(xs, [0.62, 0.98, 1.34, 1.7, 2.06, 2.42], 0.32)
    const keys = ['ultraboost', 'adizero', 'supernova']
    ;[0.62, 0.98, 1.34, 1.7, 2.06, 2.42].forEach((yy, r) => {
      for (let i = 0; i < 4; i++) {
        const key = keys[(r + i) % 3]
        const x = [-16.1, -16.45, -16.95, -17.3][i]
        item(g, key, (r + i) % R[key].ways.length, x, Y + yy + 0.0125, zc + 0.02, PI / 2 + 0.12, 'single')
      }
    })
  }

  /* ---------- the middle: the two-tier table and the rack ---------- */
  {
    const tx = -8.75
    const tz = ZC - 0.15
    const len = 1.9
    const dep = 0.8
    const t = at(g, tx, Y, tz, PI / 2)
    // A white top and a white shelf on a slim black frame.
    for (const [yy, th] of [[0.76, 0.035], [0.3, 0.03]] as const) {
      k.soft(t, len, th, dep, 0.006, M.whiteGloss, 0, yy - th / 2, 0)
      k.box(t, len + 0.02, 0.012, dep + 0.02, M.steel, 0, yy - th - 0.006, 0)
    }
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(t, 0.03, 0.78, 0.03, M.steel, sx * (len / 2 - 0.015), 0.39, sz * (dep / 2 - 0.015))
    for (const sz of [-1, 1]) k.box(t, len, 0.03, 0.03, M.steel, 0, 0.03, sz * (dep / 2 - 0.015))
    e.shade.rect(tx, Y + 0.012, tz, dep + 0.1, len + 0.1, 0, 0.45)
    info(s, t.children[0], { title: 'Sneaker Table', kind: 'adidas · Display', body: 'A two-tier display of the season\'s sneakers and runners, white on a black steel frame: tap a pair for its sizes and colours, and change its colour here.', specs: ['Top 760 mm, shelf 300 mm', 'Tap any pair'] }, 0)
    // Pairs facing the door; folded tees in the middle of the top.
    const top: [string, number, number, number][] = [['ultraboost', 1, -0.7, -0.18], ['samba', 0, -0.42, 0.2], ['gazelle', 1, 0.42, 0.2], ['adizero', 0, 0.7, -0.18], ['forum', 0, -0.62, 0.22], ['campus', 0, 0.62, 0.22]]
    top.slice(0, 4).forEach(([key, w, lx, lz]) => item(t, key, w, lx, 0.76, lz, 0, 'pair', true))
    folded('esstee', [0, 0, 0, 0, 0, 0], tx, Y + 0.76, tz, PI / 2, 0.3, 0.26)
    const low: [string, number, number, number][] = [['supernova', 0, -0.62, 0.1], ['ultraboost', 0, -0.2, 0.1], ['campus', 0, 0.2, 0.1], ['stan', 0, 0.62, 0.1]]
    low.forEach(([key, w, lx, lz]) => item(t, key, w, lx, 0.3, lz, 0, 'pair', true))
    void top
  }
  {
    // The black rack behind it: a T-frame on two feet, hoodies and track tops face out to the door.
    const rx = -10.0
    const z0 = -7.85
    const z1 = -9.35
    const ry = Y + 1.62
    for (const z of [z0, z1]) {
      k.box(g, 0.5, 0.02, 0.04, M.steel, rx, Y + 0.01, z)
      k.box(g, 0.035, 1.62, 0.035, M.steel, rx, Y + 0.81, z)
    }
    mesh(g, new CylinderGeometry(0.013, 0.013, z0 - z1 + 0.06, 12), M.steel, rx, ry, (z0 + z1) / 2).rotation.x = PI / 2
    e.shade.rect(rx, Y + 0.012, (z0 + z1) / 2, 0.55, z0 - z1, 0, 0.3)
    ;[['firebird', 1], ['hoodie', 3], ['zne', 1]].forEach(([key, w], i) => item(g, key as string, w as number, rx, ry + 0.012, z0 - 0.25 - i * 0.5, PI / 2, 'hung', true))
  }

  /* ---------- the right side: benches, the torso, the column, the wall rail ---------- */
  {
    // Grey button-tufted benches on black steel legs.
    const bench = (x: number, len: number) => {
      const b = at(g, x, Y, ZR + 0.32, 0)
      k.soft(b, len, 0.12, 0.46, 0.04, M.bench, 0, 0.4, 0)
      k.box(b, len - 0.02, 0.025, 0.44, M.steel, 0, 0.33, 0)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(b, 0.035, 0.32, 0.035, M.steel, sx * (len / 2 - 0.06), 0.16, sz * 0.18)
      for (let i = 0; i < Math.round(len / 0.24); i++)
        for (const sz of [-0.11, 0.11]) {
          const bt = mesh(b, new SphereGeometry(0.009, 8, 6), M.bench, -len / 2 + 0.12 + i * 0.24 + (sz > 0 ? 0.12 : 0), 0.459, sz, false)
          bt.scale.y = 0.4
        }
      e.shade.rect(x, Y + 0.012, ZR + 0.32, len, 0.5, 0, 0.35)
      info(s, b.children[0], { title: 'Seating', kind: 'adidas · Try-on bench', body: 'Grey button-tufted benches on black steel to sit and try on a pair: ask for your size and we bring it from the stockroom.', specs: ['Seats 3', 'Shoehorns at the counter'] }, 0)
      return b
    }
    bench(-8.0, 1.35)
    bench(-9.45, 1.25)
    folded('zne', [0, 0], -8.45, Y + 0.46, ZR + 0.32, 0.25, 0.32, 0.26)
    item(g, 'samba', 1, -7.6, Y + 0.46, ZR + 0.35, PI / 2 + 0.3, 'pair')

    // A torso form in a track top on a black pole.
    const tf = at(g, -10.35, Y, ZR + 0.42, PI / 2 - 0.3)
    k.cyl(tf, 0.16, 0.16, 0.012, M.steel, 0, 0.006, 0, 32)
    k.cyl(tf, 0.012, 0.012, 1.0, M.steel, 0, 0.5, 0, 10)
    const torso = new Group()
    torso.position.y = 1.55
    tf.add(torso)
    const tw = R.firebird.ways[1]
    sportGarment(wm, torso, 'track', clothOf(R.firebird, tw), { onBody: true, trim: trimOf(tw), stripes: true, badge: badgeMat(e, tw.trim, false) })
    mesh(tf, new CylinderGeometry(0.048, 0.055, 0.12, 20), wm.mannequin, 0, 1.6, 0)
    k.cyl(tf, 0.02, 0.02, 0.05, M.steel, 0, 1.68, 0, 10)
    info(s, tf, card(R.firebird, () => 1, 'hung'), 0.01)

    // The white column with the round badge.
    const cx0 = -10.75
    const cx1 = -11.35
    k.box(g, cx0 - cx1, H, 0.45, M.white, (cx0 + cx1) / 2, Y + H / 2, ZR + 0.225)
    const rb = k.tex.painted(512, 512, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = NAVY
      c.beginPath()
      c.arc(w / 2, h / 2, w * 0.48, 0, PI * 2)
      c.fill()
      c.strokeStyle = '#ffffff'
      c.lineWidth = 8
      c.beginPath()
      c.arc(w / 2, h / 2, w * 0.43, 0, PI * 2)
      c.stroke()
      drawBadge(c, w * 0.22, h * 0.2, w * 0.56, h * 0.58, '#ffffff', true)
    })
    const roundel = decal(g, glow(wm.std({ map: rb, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: rb, emissiveIntensity: 0.25, roughness: 0.4 }, 0.15)), 0.34, 0.34, cx0 + 0.002, Y + 2.35, ZR + 0.225, PI / 2)
    info(s, roundel, { title: 'adidas Sportswear', kind: 'Brand sign', body: 'The round badge on the column, in team navy.', specs: ['Store 2-04, second floor'] }, 0.02)

    // The wall rail beyond it, jackets and hoodies side-on facing the door.
    const x0 = -11.5
    const x1 = -13.7
    const ry = Y + 1.65
    mesh(g, new CylinderGeometry(0.012, 0.012, x0 - x1, 12), M.chrome, (x0 + x1) / 2, ry, ZR + 0.3).rotation.z = PI / 2
    for (const x of [x0 - 0.05, x1 + 0.05]) k.box(g, 0.02, 0.02, 0.3, M.steel, x, ry, ZR + 0.15)
    const run: [string, number][] = [['zne', 1], ['zne', 1], ['zne', 0], ['hoodie', 1], ['hoodie', 1], ['hoodie', 2], ['tiro', 2], ['tiro', 0], ['firebird', 0], ['firebird', 2]]
    run.forEach(([key, w], i) => item(g, key, w, x0 - 0.15 - i * 0.2, ry + 0.012, ZR + 0.3, PI / 2 + 0.06 * Math.sin(i * 1.7)))
    for (const yy of [2.2, 2.6]) {
      k.box(g, x0 - x1, 0.025, 0.32, M.whiteGloss, (x0 + x1) / 2, Y + yy, ZR + 0.16)
      k.box(g, x0 - x1, 0.006, 0.008, led, (x0 + x1) / 2, Y + yy - 0.016, ZR + 0.3, false)
    }
    for (const x of [x0, x1]) k.box(g, 0.03, 0.6, 0.32, M.steel, x, Y + 2.45, ZR + 0.16)
    ;[['tiro', 0], ['hoodie', 0], ['joggers', 2], ['zne', 2], ['pants', 1]].forEach(([key, w], i) => folded(key as string, [w as number, w as number, w as number], x0 - 0.25 - i * 0.42, Y + 2.2125, ZR + 0.16, 0, 0.32, 0.26))
    ;[['otr', 2], ['esstee', 2], ['shorts', 0], ['otr', 0], ['esstee', 0]].forEach(([key, w], i) => folded(key as string, [w as number, w as number, w as number, w as number], x0 - 0.25 - i * 0.42, Y + 2.6125, ZR + 0.16, 0, 0.32, 0.26))
  }

  /* ---------- the cash counter ---------- */
  {
    const cx = -15.0
    const cz = ZR + 1.05
    const cl = 1.8
    const c = at(g, cx, Y, cz, 0)
    k.soft(c, cl, 0.98, 0.6, 0.01, M.white, 0, 0.49, 0)
    k.box(c, cl + 0.04, 0.03, 0.66, M.whiteGloss, 0, 0.995, 0)
    k.box(c, cl - 0.1, 0.5, 0.012, M.navy, 0, 0.5, 0.302)
    k.box(c, cl - 0.1, 0.006, 0.01, led, 0, 0.24, 0.31, false)
    decal(c, badgeMat(e, '#ffffff', true), 0.36, 0.36, 0, 0.52, 0.31)
    e.shade.rect(cx, Y + 0.012, cz, cl, 0.66, 0, 0.45)
    // The drawer on the staff side.
    const d = new Group()
    d.name = 'drawer_ad_till'
    d.userData.label = 'Cash drawer'
    d.userData.slide = [0, 0, -0.3]
    d.position.set(-0.35, 0.85, -0.3)
    c.add(d)
    k.box(d, 0.42, 0.1, 0.016, M.whiteGloss, 0, 0, -0.008).userData.front = true
    k.box(d, 0.14, 0.008, 0.012, M.steel, 0, 0, -0.02)
    const ct = new Group()
    ct.name = 'contents'
    d.add(ct)
    k.box(ct, 0.4, 0.006, 0.36, M.steel, 0, -0.045, 0.18, false)
    for (let i = 0; i < 5; i++) k.box(ct, 0.06, 0.03, 0.12, M.steel, -0.16 + i * 0.08, -0.03, 0.12, false)
    // The POS screen to the staff, the card terminal to the customer.
    const pos = at(c, -0.3, 1.01, -0.05, PI)
    k.box(pos, 0.08, 0.012, 0.1, M.steel, 0, 0.006, 0)
    k.box(pos, 0.02, 0.2, 0.02, M.steel, 0, 0.11, -0.01)
    const scr = at(pos, 0, 0.3, 0)
    scr.rotation.x = -0.2
    k.soft(scr, 0.36, 0.24, 0.02, 0.008, M.steel, 0, 0, 0)
    mesh(scr, new PlaneGeometry(0.34, 0.22), M.screen, 0, 0, 0.011, false)
    const tp = at(c, 0.35, 1.01, 0.15, 0)
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = bag.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Checkout',
        kind: 'adidas · Cash counter',
        body: bag.length ? 'Pay by card, UPI or wallet; adiClub members earn points on every purchase.' : 'Your bag is empty: tap any product, choose a size and add it, then pay here.',
        specs: bag.length ? [...bag.map((l) => `${l.name} · ${l.size} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Cards, UPI and wallets', 'Exchanges within 30 days', 'adiClub points on every purchase'],
        choices: bag.length ? { label: 'Pay with', options: ['Card', 'UPI', 'Wallet'] } : undefined,
        action: bag.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = bag.length; bag.length = 0; return `Paid ${rupees(total)} by ${q ?? 'card'} for ${n} ${n === 1 ? 'item' : 'items'}. Thank you: your receipt is on its way by SMS.` } } : undefined,
      }
    }
    const pb = button(tp, 'pay', 'Card terminal', 'Check out', 0, 0.03, 0, () => show(checkout()), 'ad')
    const term = k.soft(pb, 0.08, 0.03, 0.16, 0.012, M.steel, 0, 0, 0)
    term.rotation.x = 0.25
    mesh(pb, new PlaneGeometry(0.06, 0.05), glow(wm.std({ color: '#0d1a33', emissive: '#3d6db3', emissiveIntensity: 0.6, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    info(s, c.children[0], { title: 'Cash Counter', kind: 'adidas · Checkout', body: 'Tap the card terminal to see your bag and pay; the cash drawer opens on the staff side.', specs: ['Cards, UPI, wallets', 'adiClub'] }, 0)
    // A few small things on the counter.
    item(c, 'socks', 0, 0.62, 1.01, 0.1, 0)
    item(c, 'cap', 1, 0.15, 1.01, 0.12, 0.3)
  }

  /* ---------- the back: windows, the mannequins ---------- */
  {
    // Tall windows with dark frames over a lit, pale daylight.
    const wz0 = ZR + 0.3
    const wz1 = ZL - 0.3
    k.box(g, 0.02, 2.9, wz1 - wz0, M.daylight, BK + 0.012, Y + 1.75, (wz0 + wz1) / 2)
    const mull = (z: number) => k.box(g, 0.06, 2.9, 0.05, M.windowFrame, BK + 0.04, Y + 1.75, z)
    for (let i = 0; i <= 3; i++) mull(wz0 + ((wz1 - wz0) * i) / 3)
    for (const yy of [0.3, 3.2]) k.box(g, 0.07, 0.07, wz1 - wz0 + 0.05, M.windowFrame, BK + 0.04, Y + yy, (wz0 + wz1) / 2)
    k.box(g, 0.05, 0.04, wz1 - wz0, M.windowFrame, BK + 0.035, Y + 2.5, (wz0 + wz1) / 2)
    // The mannequins on a white platform before them.
    const px = -16.95
    k.soft(g, 0.9, 0.12, 2.0, 0.02, M.whiteGloss, px, Y + 0.06, ZC + 0.25)
    e.shade.rect(px, Y + 0.012, ZC + 0.25, 1.0, 2.1, 0, 0.4)
    const looks: { at: number; top: [string, number]; bottom: [string, number]; shoes: [string, number] }[] = [
      { at: ZC + 0.85, top: ['tiro', 0], bottom: ['pants', 1], shoes: ['ultraboost', 1] },
      { at: ZC - 0.25, top: ['hoodie', 0], bottom: ['joggers', 2], shoes: ['samba', 1] },
    ]
    looks.forEach((lk, i) => {
      const mg = at(g, px, Y + 0.12, lk.at, PI / 2 - (i ? 0.25 : -0.2))
      sportMannequin(s, wm, mg, lk, (key, w) => ({ cloth: clothOf(R[key], R[key].ways[w]), trim: trimOf(R[key].ways[w]), badge: badgeMat(e, R[key].ways[w].trim, false) }), (key, w) => lookOf(R[key], R[key].ways[w]))
      const pieces = [lk.top, lk.bottom, lk.shoes]
      info(s, mg, {
        title: 'The Look', kind: 'adidas · Mannequin',
        body: `${pieces.map(([key, w]) => `${R[key].name} in ${R[key].ways[w].name}`).join(', ')}. Choose a size to add the whole look to your bag.`,
        specs: pieces.map(([key]) => `${R[key].name} · ${rupees(R[key].price)}`),
        choices: { label: 'Size', options: ['S / UK 7', 'M / UK 8', 'L / UK 9', 'XL / UK 10'] },
        action: { label: 'Add the look', run: (q) => { if (!q) return 'Choose your size first.'; for (const [key] of pieces) bag.push({ name: R[key].name, size: q, price: R[key].price }); return `Added the look (${q}): ${pieces.length} pieces. Pay at the counter.` } },
      }, 0.02)
    })
  }

  /* ---------- the shopfront on x = −6.6, z −11.1 … −6, doors at z −9.65 … −7.45 ---------- */
  {
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, soffit, -11.1, -6.0, e.m.wallPaint)
    box(s, FX - 0.3, FX + 0.05, Y + H, Y + e.ceiling, -11.1, -6.0, M.white)
    const F0 = FX - 0.3
    const F1 = FX + 0.05
    k.box(g, F1 - F0, 0.6, 5.14, M.navy, (F0 + F1) / 2, Y + 3.0 + 0.3, ZC)
    const ft = k.tex.painted(1024, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      drawBadge(c, 40, 14, 120, 132, '#ffffff', false)
      c.fillStyle = '#ffffff'
      c.textAlign = 'left'
      c.textBaseline = 'middle'
      c.font = `800 92px ${SANS}`
      c.fillText('adidas', 190, h / 2 + 4)
      c.font = `600 44px ${SANS}`
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '6px'
      c.fillText('SPORTSWEAR', 520, h / 2 + 6)
    })
    decal(g, glow(wm.std({ map: ft, transparent: true, alphaTest: 0.4, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: 0.55, roughness: 0.4 }, 0.1)), 2.6, 0.41, F1 + 0.004, Y + 3.3, ZC, PI / 2)
    for (const [a, b] of [[-11.12, -10.78], [-6.32, -5.98]]) k.box(g, F1 - F0, 3.0, b - a, M.white, (F0 + F1) / 2, Y + 1.5, (a + b) / 2)
    const fr = M.steel
    box(s, FX - 0.035, FX + 0.035, Y + 2.95, Y + 3.0, -10.78, -6.32, fr)
    for (const z of [-10.75, -9.68, -7.42, -6.35]) box(s, FX - 0.035, FX + 0.035, Y, Y + 2.95, z - 0.02, z + 0.02, fr)
    box(s, FX - 0.035, FX + 0.035, Y + 2.62, Y + 2.67, -9.68, -7.42, fr)
    pane(s, g, FX, -10.72, FX, -9.71, Y + 0.02, Y + 2.95)
    pane(s, g, FX, -7.39, FX, -6.38, Y + 0.02, Y + 2.95)
    pane(s, g, FX, -9.65, FX, -7.45, Y + 2.67, Y + 2.95)
    swingLeaf(s, at(g, FX, Y, -9.65, -PI / 2), 'ad_r', 1.09, 2.6, fr, -PI / 2, true)
    swingLeaf(s, at(g, FX, Y, -7.45, PI / 2), 'ad_l', 1.09, 2.6, fr, PI / 2, true)
    box(s, FX - 0.15, FX + 0.15, Y, Y + 0.008, -9.65, -7.45, M.steel, false)
    e.shade.foot(FX + 0.06, -11.1, FX + 0.06, -6.0, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  lamp(s, -8.3, Y + 3.2, ZC, 6, 7, '#f6f3ee')
  lamp(s, -11.0, Y + 3.2, ZC, 5, 6.5, '#f6f3ee')
  lamp(s, -14.0, Y + 3.2, ZC, 5, 6.5, '#f6f3ee')
  lamp(s, -16.6, Y + 3.0, ZC, 5, 6.5, '#f4f7ff')
  {
    const sw = new Group()
    sw.position.set(-6.95, Y + 1.2, NZ - 0.001)
    sw.rotation.y = PI
    g.add(sw)
    const plate = switchPlate(k, sw, 'ad', ['switch', 'switch'], { plate: M.white, rocker: M.white, dark: M.navy, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_ad_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_ad_1') o.userData.label = 'Bands, screen & signs'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}

/* ---------- the mannequin ---------- */

type Dress = { cloth: Material; trim: Material; badge: Material }
/**
 * A male display mannequin, 1.85 m, in a sports look: the legs in their pants (stripes down their
 * sides), sneakers, the top worn on the torso, hands, neck and an egg head. Faces +z.
 */
function sportMannequin(s: Shop, wm: WomenswearMaterials, p: Object3D, lk: { top: [string, number]; bottom: [string, number]; shoes: [string, number] }, dress: (key: string, w: number) => Dress, shoes: (key: string, w: number) => ShoeLook) {
  const g = new Group()
  p.add(g)
  const skin = wm.mannequin
  const bottom = dress(...lk.bottom)
  const topD = dress(...lk.top)
  const jog = lk.bottom[0] === 'joggers'
  for (const sx of [-1, 1]) {
    const cut: Cut = {
      len: 0.92,
      a: (v) => 0.09 - 0.03 * v * v * (jog ? 1.1 : 1),
      b: (v) => 0.096 - 0.034 * v * v,
      top: () => 0,
      folds: 4,
      amp: (v) => 0.002 + (v > 0.85 ? 0.006 : 0),
      seed: 860 + sx,
    }
    mesh(g, shell(cut, 28, 20), bottom.cloth, sx * 0.095, 1.0, 0)
    if (jog) {
      const cuff = mesh(g, new CylinderGeometry(0.06, 0.058, 0.06, 18), bottom.cloth, sx * 0.095, 0.1, 0)
      cuff.scale.z = 1.05
    }
    // The stripes down the outside of each leg.
    for (let k = 0; k < 3; k++) {
      const zz = (k - 1) * 0.017
      const pts: Vector3[] = []
      for (let i = 0; i <= 8; i++) {
        const v = 0.02 + (i / 8) * 0.95
        const a = cut.a(v)
        const b = cut.b(v)
        pts.push(new Vector3(sx * (0.095 + a * Math.sqrt(Math.max(0, 1 - (zz / b) ** 2)) + 0.002), 1.0 - v * 0.92, zz))
      }
      mesh(g, new TubeGeometry(new CatmullRomCurve3(pts), 10, 0.0042, 4, false), bottom.trim, 0, 0, 0, false)
    }
    sportShoe(s, g, shoes(...lk.shoes), sx * 0.1, 0.0, -0.08, -sx * 0.06, sx > 0)
  }
  const seat = mesh(g, new SphereGeometry(1, 32, 16), bottom.cloth, 0, 0.98, 0)
  seat.scale.set(0.17, 0.1, 0.092)
  const top = new Group()
  top.position.y = 1.5
  g.add(top)
  const style = R[lk.top[0]].apparel!.style
  sportGarment(wm, top, style, topD.cloth, { onBody: true, trim: topD.trim, stripes: R[lk.top[0]].apparel!.stripes, badge: topD.badge })
  for (const sx of [-1, 1]) {
    const h = mesh(g, new SphereGeometry(1, 14, 10), skin, sx * 0.275, 0.82, 0.06)
    h.scale.set(0.028, 0.075, 0.045)
  }
  mesh(g, new CylinderGeometry(0.048, 0.055, 0.12, 20), skin, 0, 1.54, 0.0)
  const head = mesh(g, new SphereGeometry(0.1, 32, 24), skin, 0, 1.71, 0.01)
  head.scale.set(0.86, 1.16, 0.96)
  return g
}
