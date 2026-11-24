import {
  CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, Shape, SphereGeometry, TorusGeometry, Vector3,
  type Material, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { mergeStatic } from '../../../optimize'
import { rng, type Paint } from '../../../textures'
import { plantedFicus } from '../plants'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live, tube } from './cafe'
import { shoe, trackSpots } from './goods'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, type Shop } from './kit'
import { fragrance, horizon, initialesBelt, initialsTexture, lvBag, lvMaterials, monogramPaint, sunglasses, trunk, type BagKind, type Canvas, type LVM } from './lvGoods'
import { maleMannequin, menGarment, type MenStyle } from './menswear'
import { sportShoe } from './sportGoods'
import { dress, hanger, mannequin, womenswearMaterials } from './womenswear'

/*
 * Louis Vuitton, units 2-01 and 2-02 taken together: the second floor's corner flagship on the west
 * spine, one room 11.4 m deep and 14 m along its front, its far corner the building's great curve.
 * Built from the reference, seen from the gallery:
 *
 *   outside   a band of pale limestone over a fascia of dark walnut panels with the LV initials
 *             lit in gold; a wide open entrance between walnut pilasters, a glass display box on
 *             either side (a mannequin in a trench, Monogram trunks, bags on a brass étagère before
 *             a lit panel of the Monogram flower), the dark Monogram canvas on the outer pilasters
 *   inside    polished cream marble under a cream ceiling with a great recessed coffer ringed in
 *             light and black tracks of spots; walnut-panelled walls; lit walnut niches of bags,
 *             shoes and small leather goods; a tall arched mirror in walnut with a tree beside it
 *   ahead     the round table on its brass drum, a marble top of bags and white orchids
 *   left      the salon: two cognac leather sofas facing over a walnut table on a pale rug; the
 *             ready-to-wear on a brass rail round the curved corner, the travel plinth before it
 *   right     a brass and glass étagère of bags on a walnut cabinet, a painting over a console, the
 *             glass counter of small leather goods, belts, sunglasses and fragrance, the cash desk
 *
 * Every piece is modelled to size and has a card (line, material, colours, sizes, price, a model to
 * turn); the bags on the round table change canvas; all add to the bag, paid at the desk. The
 * flaps of the Capucines and Métis and the trunks' lids lift; the niche, cabinet, console, counter
 * and desk drawers open; the mirror, the salon and the fixtures explain themselves; two switches
 * by the entrance work the store lights and the niche, coffer and sign lighting.
 */

const FX = -6.6
const ZS = -0.925
const ZN = 13.1
const XB = -17.99
const H = 3.9
const DZ0 = 2.25
const DZ1 = 5.75
const CC: [number, number] = [-13.37, 8.47]
const CR = 4.63
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- the collection ---------- */

interface Way { name: string; hex: string; mat: (L: LVM) => Material }
const canvasWay = (c: Canvas): Way => ({ name: c === 'monogram' ? 'Monogram' : c === 'ebene' ? 'Damier Ebène' : 'Damier Azur', hex: c === 'monogram' ? '#5a3b24' : c === 'ebene' ? '#4a301e' : '#cfd6dc', mat: (L) => L.canvas(c) })
const leatherWay = (name: string, hex: string): Way => ({ name, hex, mat: (L) => L.taurillon(hex) })
interface Piece {
  name: string
  line: string
  price: number
  material: string
  size: string
  note: string
  ways: Way[]
  sizes?: string[]
  make: (L: LVM, s: Shop, p: Object3D, w: Way, id: string) => Object3D
}
const bagMake = (kind: BagKind) => (L: LVM, _s: Shop, p: Object3D, w: Way, id: string) => lvBag(L, p, kind, w.mat(L), id)
const CANVASES = [canvasWay('monogram'), canvasWay('ebene'), canvasWay('azur')]
const P: Record<string, Piece> = {
  speedy: { name: 'Speedy Bandoulière 30', line: 'Handbags · Icons', price: 215000, material: 'Coated canvas, natural cowhide trim, gold-colour hardware', size: '30 × 21 × 17 cm', note: 'Born in 1930 as the Keepall\'s little sister: the barrel-shaped city bag with rolled handles, a padlock and its detachable strap.', ways: CANVASES, make: bagMake('speedy') },
  alma: { name: 'Alma PM', line: 'Handbags · Icons', price: 229000, material: 'Coated canvas, cowhide piping, gold-colour hardware', size: '32 × 24 × 15 cm', note: 'The Art Deco dome of 1934, structured and piped in natural cowhide, with a double zip and padlock.', ways: CANVASES, make: bagMake('alma') },
  neverfull: { name: 'Neverfull MM', line: 'Handbags · Totes', price: 195000, material: 'Coated canvas, cowhide trim, cherry textile lining', size: '31 × 28 × 14 cm', note: 'The tote of every day: side laces to cinch it, thin straps to the shoulder and a removable pouch.', ways: CANVASES, make: bagMake('neverfull') },
  capucines: { name: 'Capucines MM', line: 'Handbags · Leather', price: 650000, material: 'Taurillon leather, LV Initiales in gold-colour metal', size: '31 × 21 × 13 cm', note: 'Named for the rue Neuve-des-Capucines, where the first store opened in 1854: full-grain Taurillon with the LV on its flap.', ways: [leatherWay('Noir', '#19181b'), leatherWay('Rose Ballerine', '#e3b7b2'), leatherWay('Galet', '#b6afa4'), leatherWay('Bordeaux', '#5a1a22')], make: bagMake('capucines') },
  noe: { name: 'Noé MM', line: 'Handbags · Shoulder', price: 210000, material: 'Coated canvas, cowhide drawstring and strap', size: '26 × 27 × 17 cm', note: 'Made in 1932 for a champagne maker to carry five bottles: the drawstring bucket bag.', ways: [canvasWay('monogram'), canvasWay('ebene')], make: bagMake('noe') },
  metis: { name: 'Pochette Métis MM', line: 'Handbags · Cross-body', price: 245000, material: 'Coated canvas, S-lock in gold-colour metal', size: '25 × 19 × 7 cm', note: 'A satchel with the archive S-lock clasp on its flap, carried by hand or on its strap.', ways: [canvasWay('monogram'), canvasWay('ebene')], make: bagMake('metis') },
  keepall: { name: 'Keepall Bandoulière 45', line: 'Travel', price: 275000, material: 'Coated canvas, natural cowhide trim', size: '45 × 27 × 20 cm', note: 'The travel bag of 1930, supple enough to fold into a trunk.', ways: [canvasWay('monogram'), canvasWay('ebene')], make: bagMake('keepall') },
  zippy: { name: 'Zippy Wallet', line: 'Small leather goods', price: 82000, material: 'Coated canvas, textile lining', size: '19.5 × 10 × 2.5 cm', note: 'The zip-around wallet: 12 card slots, a zipped coin pocket, note compartments.', ways: CANVASES, make: bagMake('zippy') },
  victorine: { name: 'Victorine Wallet', line: 'Small leather goods', price: 56000, material: 'Coated canvas, press-stud closure', size: '12 × 9.5 × 2 cm', note: 'A compact wallet with a flap and press stud, six card slots inside.', ways: [canvasWay('monogram'), canvasWay('ebene'), leatherWay('Noir', '#19181b')], make: bagMake('victorine') },
  belt: { name: 'LV Initiales 40 mm Reversible Belt', line: 'Belts', price: 68000, material: 'Coated canvas reversing to calf leather, gold-colour buckle', size: '4 cm wide', note: 'The LV Initiales buckle on a strap that reverses from Monogram to black.', sizes: ['85', '90', '95', '100', '105', '110'], ways: [canvasWay('monogram'), canvasWay('ebene')], make: (L, _s, p, w) => initialesBelt(L, p, w.mat(L)) },
  glasses: { name: 'LV Moment Square Sunglasses', line: 'Sunglasses', price: 68000, material: 'Acetate, gradient lenses, Monogram flower studs', size: 'Lens 56 mm', note: 'Square acetate frames with gradient lenses and the Monogram flower at the temples.', ways: [{ name: 'Black', hex: '#1a1412', mat: (L) => L.acetate }], make: (L, _s, p) => sunglasses(L, p) },
  scent: { name: 'Imagination', line: 'Fragrance · Eau de Parfum', price: 31500, material: '100 ml eau de parfum', size: '100 ml', note: 'Citrus, Chinese black tea and ambroxan, by master perfumer Jacques Cavallier Belletrud.', sizes: ['100 ml', '200 ml'], ways: [{ name: '100 ml', hex: '#e7b980', mat: (L) => L.juice }], make: (L, _s, p) => fragrance(L, p) },
  trainer: { name: 'LV Trainer Sneaker', line: 'Shoes · Men', price: 125000, material: 'Calf leather with Monogram canvas overlays, rubber outsole', size: 'UK 6 – 11', note: 'The basketball-inspired sneaker designed by Virgil Abloh, in white calf with Monogram overlays.', sizes: ['6', '7', '8', '9', '10', '11'], ways: [{ name: 'White / Monogram', hex: '#f1efea', mat: (L) => L.canvas('monogram') }], make: (L, s, p, w) => { const g = new Group(); p.add(g); const lk = { style: 'sneaker' as const, upper: L.taurillon('#f1efea'), sole: L.taurillon('#f4f2ee'), cap: w.mat(L), heel: w.mat(L), lace: L.taurillon('#f4f2ee') }; sportShoe(s, g, lk, -0.065, 0, -0.13, 0.05, false); sportShoe(s, g, lk, 0.065, 0, -0.15, -0.05, true); return g } },
  loafer: { name: 'Major Loafer', line: 'Shoes · Men', price: 115000, material: 'Glazed calf leather, LV Initiales hardware', size: 'UK 6 – 11', note: 'A penny loafer in glazed calf with the LV bit across its vamp.', sizes: ['6', '7', '8', '9', '10', '11'], ways: [{ name: 'Black', hex: '#141414', mat: (L) => L.taurillon('#141414') }, { name: 'Brown', hex: '#5a3420', mat: (L) => L.taurillon('#5a3420') }], make: (L, s, p, w) => pair(s, p, 'loafer', w.mat(L), L) },
  boot: { name: 'Silhouette Ankle Boot', line: 'Shoes · Women', price: 140000, material: 'Calf leather, side zip, gold-colour Monogram flower', size: 'EU 35 – 41', note: 'A sleek ankle boot in smooth calf with the Monogram flower at the heel.', sizes: ['35', '36', '37', '38', '39', '40', '41'], ways: [{ name: 'Black', hex: '#141414', mat: (L) => L.taurillon('#141414') }, { name: 'Cognac', hex: '#8a4f2a', mat: (L) => L.taurillon('#8a4f2a') }], make: (L, s, p, w) => pair(s, p, 'boot', w.mat(L), L) },
  pump: { name: 'Signature Pump', line: 'Shoes · Women', price: 98000, material: 'Patent calf leather, 90 mm heel', size: 'EU 35 – 41', note: 'A pointed pump on a 90 mm heel with the Monogram flower in gold at its back.', sizes: ['35', '36', '37', '38', '39', '40', '41'], ways: [{ name: 'Black', hex: '#141414', mat: (L) => L.taurillon('#141414') }, { name: 'Nude', hex: '#d8b49a', mat: (L) => L.taurillon('#d8b49a') }], make: (L, s, p, w) => pair(s, p, 'pump', w.mat(L), L) },
  courrier: { name: 'Courrier Lozine 110', line: 'Hard-sided luggage', price: 3850000, material: 'Monogram canvas on poplar, lozine trim, brass', size: '110 × 59 × 55 cm', note: 'The courier trunk, made to order in the Asnières workshops as it has been since 1859: canvas on wood, bound in lozine, brass lock and corners. Lift its lid.', ways: [canvasWay('monogram')], make: (L, _s, p, _w, id) => trunk(L, p, 1.1, 0.59, 0.55, id) },
  cotteville: { name: 'Cotteville 40', line: 'Hard-sided luggage', price: 1550000, material: 'Monogram canvas, lozine trim, brass', size: '40 × 30 × 18 cm', note: 'A small hard case to carry by its handle, lined in microfibre. Lift its lid.', ways: [canvasWay('monogram')], make: (L, _s, p, _w, id) => trunk(L, p, 0.4, 0.3, 0.18, id) },
  horizon: { name: 'Horizon 55', line: 'Rolling luggage', price: 320000, material: 'Monogram canvas on a lightweight frame, four spinner wheels', size: '38 × 55 × 21 cm', note: 'The cabin case designed with Marc Newson: a flat interior, a hidden telescopic handle.', ways: [canvasWay('monogram')], make: (L, _s, p) => horizon(L, p) },
}
function pair(s: Shop, p: Object3D, style: 'loafer' | 'boot' | 'pump', mat: Material, L: LVM) {
  const g = new Group()
  p.add(g)
  shoe(s, g, style, mat, -0.06, 0, -0.13, 0.05, { sole: L.black, metal: L.brass })
  shoe(s, g, style, mat, 0.06, 0, -0.15, -0.05, { sole: L.black, metal: L.brass, right: true })
  return g
}
interface Wear { name: string; line: string; price: number; material: string; note: string; style: MenStyle | 'dress'; cloth: 'wool' | 'cotton' | 'knit' | 'satin'; ways: { name: string; hex: string }[]; women?: boolean }
const RTW: Record<string, Wear> = {
  trench: { name: 'Double-Breasted Trench Coat', line: 'Ready-to-wear · Women', price: 410000, material: 'Cotton gabardine, Monogram jacquard lining', note: 'A classic trench in cotton gabardine, double-breasted, belted, with Monogram horn buttons.', style: 'coat', cloth: 'cotton', ways: [{ name: 'Beige', hex: '#c9b08a' }, { name: 'Navy', hex: '#1f2a40' }], women: true },
  coat: { name: 'Wool Cashmere Overcoat', line: 'Ready-to-wear · Men', price: 520000, material: 'Wool and cashmere', note: 'A single-breasted overcoat in a soft wool and cashmere blend.', style: 'coat', cloth: 'wool', ways: [{ name: 'Camel', hex: '#a9824f' }, { name: 'Charcoal', hex: '#34353a' }] },
  blazer: { name: 'Tailored Wool Jacket', line: 'Ready-to-wear · Men', price: 320000, material: 'Virgin wool', note: 'A single-breasted jacket with notch lapels and LV-engraved buttons.', style: 'jacket', cloth: 'wool', ways: [{ name: 'Navy', hex: '#1d2538' }, { name: 'Black', hex: '#16161a' }] },
  knit: { name: 'Monogram Cashmere Crewneck', line: 'Ready-to-wear · Men', price: 165000, material: 'Cashmere, tonal Monogram jacquard', note: 'A cashmere crewneck with the Monogram knitted in, tone on tone.', style: 'knit', cloth: 'knit', ways: [{ name: 'Camel', hex: '#b08a5e' }, { name: 'Ecru', hex: '#e8e0d0' }, { name: 'Black', hex: '#1a1a1a' }] },
  shirt: { name: 'Cotton Poplin Shirt', line: 'Ready-to-wear · Men', price: 85000, material: 'Cotton poplin', note: 'A crisp regular-fit shirt with a pointed collar and the LV embroidered at the cuff.', style: 'shirt', cloth: 'cotton', ways: [{ name: 'White', hex: '#f4f3ef' }, { name: 'Sky', hex: '#c9d8e8' }] },
  dress: { name: 'Silk Twill Midi Dress', line: 'Ready-to-wear · Women', price: 350000, material: 'Silk twill', note: 'A fluid midi dress in silk twill with a scoop neck.', style: 'dress', cloth: 'satin', ways: [{ name: 'Caramel', hex: '#b5773e' }, { name: 'Black', hex: '#141414' }], women: true },
}

const bagList: { name: string; detail: string; price: number }[] = []

/* ---------- finishes ---------- */

const marble: Paint = (g, w, h) => {
  g.fillStyle = '#e8dfcf'
  g.fillRect(0, 0, w, h)
  const r = rng(1854)
  g.filter = 'blur(18px)'
  for (let i = 0; i < 50; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,250,240,.35)' : 'rgba(190,170,140,.12)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 60 + r() * 200, 20 + r() * 60, r() * 3, 0, 7)
    g.fill()
  }
  g.filter = 'blur(1px)'
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = `rgba(${130 + r() * 40},${110 + r() * 30},${90 + r() * 20},${0.12 + r() * 0.2})`
    g.lineWidth = 0.6 + r() * 2
    g.beginPath()
    let x = r() * w
    let y = r() * h
    g.moveTo(x, y)
    for (let j = 0; j < 12; j++) {
      x += (r() - 0.3) * 90
      y += (r() - 0.5) * 60
      g.lineTo(x, y)
    }
    g.stroke()
  }
  g.filter = 'none'
  g.strokeStyle = 'rgba(160,145,120,.35)'
  g.lineWidth = 1.5
  g.strokeRect(0, 0, w, h)
}
const walnut: Paint = (g, w, h) => {
  g.fillStyle = '#5c3b24'
  g.fillRect(0, 0, w, h)
  const r = rng(1859)
  for (let i = 0; i < 320; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '25,14,8' : '120,80,48'},${0.07 + r() * 0.12})`
    g.lineWidth = 0.5 + r() * 2
    g.beginPath()
    const x = r() * w
    g.moveTo(x, 0)
    g.bezierCurveTo(x + (r() - 0.5) * 16, h * 0.33, x + (r() - 0.5) * 16, h * 0.66, x + (r() - 0.5) * 8, h)
    g.stroke()
  }
  // A panel joint at the tile's edge.
  g.fillStyle = 'rgba(15,8,4,.6)'
  g.fillRect(0, 0, 2, h)
}
const rugPaint: Paint = (g, w, h) => {
  g.fillStyle = '#d8ccb8'
  g.fillRect(0, 0, w, h)
  const r = rng(321)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(90,70,50,.05)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  // A border, and the Monogram flower faintly scattered in the field.
  g.strokeStyle = 'rgba(120,95,70,.45)'
  g.lineWidth = 10
  g.strokeRect(30, 30, w - 60, h - 60)
  g.lineWidth = 3
  g.strokeRect(56, 56, w - 112, h - 112)
  g.fillStyle = 'rgba(150,120,90,.16)'
  for (let y = 140; y < h - 100; y += 150)
    for (let x = 140 + ((y / 150) % 2) * 75; x < w - 100; x += 150) {
      for (let k = 0; k < 4; k++) {
        g.beginPath()
        const a = (k * PI) / 2
        g.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 14, 8, a, 0, PI * 2)
        g.fill()
      }
    }
}
const landscape: Paint = (g, w, h) => {
  // A pastoral in sepia and soft blue: sky, a river, trees in ink, as the reference's painting.
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#d9d4c5')
  sky.addColorStop(0.55, '#e9e1cf')
  sky.addColorStop(1, '#b9a988')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  const r = rng(1896)
  g.fillStyle = 'rgba(120,140,150,.35)'
  g.beginPath()
  g.moveTo(0, h * 0.72)
  g.bezierCurveTo(w * 0.3, h * 0.66, w * 0.6, h * 0.8, w, h * 0.7)
  g.lineTo(w, h * 0.8)
  g.bezierCurveTo(w * 0.6, h * 0.88, w * 0.3, h * 0.74, 0, h * 0.82)
  g.fill()
  for (let i = 0; i < 26; i++) {
    const x = r() * w
    const base = h * (0.6 + r() * 0.25)
    const th = h * (0.18 + r() * 0.3)
    g.strokeStyle = 'rgba(60,45,30,.7)'
    g.lineWidth = 2 + r() * 2
    g.beginPath()
    g.moveTo(x, base)
    g.lineTo(x + (r() - 0.5) * 10, base - th * 0.6)
    g.stroke()
    g.fillStyle = `rgba(${60 + r() * 30},${70 + r() * 30},${55 + r() * 20},${0.55 + r() * 0.3})`
    for (let k = 0; k < 7; k++) {
      g.beginPath()
      g.ellipse(x + (r() - 0.5) * th * 0.5, base - th * (0.5 + r() * 0.5), th * (0.12 + r() * 0.12), th * (0.08 + r() * 0.1), r() * 3, 0, PI * 2)
      g.fill()
    }
  }
  g.fillStyle = 'rgba(80,60,40,.25)'
  g.fillRect(0, h * 0.86, w, h * 0.14)
}

export function buildLVStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const L = lvMaterials(e)
  const wm = womenswearMaterials(e)
  const outline = clipped(e, [u.rects[0][0], u.rects[0][1], ZS, u.rects[0][3]])
  const place = `Floor 2 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const display = circuit()
  const glow = <T extends MeshStandardMaterial>(m: T) => {
    const n = m.clone() as T
    n.userData.interior = true
    display.glows.push(n)
    return n
  }
  const spot = onCircuit(s, lux.led as MeshStandardMaterial)
  const tex = (paint: Paint, size: number, mx: number, my = mx) => {
    const t = k.tex.painted(size, size, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const M = {
    marble: L.std({ map: tex(marble, 1024, 1.2), roughness: 0.1 }, 0.9),
    marbleTop: L.std({ map: tex(marble, 1024, 0.9), roughness: 0.12 }, 0.8),
    walnut: L.std({ map: tex(walnut, 512, 0.6, 2.4), roughness: 0.42, emissive: '#3a2414', emissiveIntensity: 0.25 }, 0.35),
    walnutDark: L.std({ color: '#2f1d12', roughness: 0.38 }, 0.35),
    ceiling: L.std({ color: '#efe8dc', emissive: '#efe4d2', emissiveIntensity: 0.32, roughness: 0.9 }, 0.04),
    limestone: L.std({ color: '#d9ccb4', roughness: 0.8 }, 0.1),
    brassSatin: L.std({ color: '#c49d5e', metalness: 1, roughness: 0.32 }, 1.1),
    nicheBack: L.std({ color: '#ead9bd', emissive: '#ffe6c2', emissiveIntensity: 0.22, roughness: 0.8 }, 0.05),
    led: L.std({ color: '#fff2da', emissive: '#ffd9a6', emissiveIntensity: 2.0, roughness: 0.4 }, 0),
    cognac: L.phys({ color: '#9a5a2c', roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4 }, 0.35),
    rug: L.std({ map: k.tex.painted(1024, 1024, rugPaint), roughness: 0.97 }, 0.02),
    glass: lux.glassClear,
    mirror: L.std({ color: '#e8ebea', metalness: 1, roughness: 0.03 }, 1.6),
    black: L.black,
    white: L.std({ color: '#f6f3ee', roughness: 0.4 }, 0.3),
  }
  const led = glow(M.led)
  const nicheBack = glow(M.nicheBack)

  /* ---------- cards and placing ---------- */
  const addToBag = (name: string, price: number, needSize: boolean) => (q: string | null) => {
    if (needSize && !q) return 'Choose your size first.'
    bagList.push({ name, detail: q ?? '', price })
    return `Added ${name}${q ? `, ${q}` : ''}. ${bagList.length} ${bagList.length === 1 ? 'piece' : 'pieces'} for you at the cash desk.`
  }
  let pid = 0
  /** A piece in its colourway; with `variants` it stays live and changes its canvas or colour in place. */
  const piece = (par: Object3D, key: string, way: number, x: number, y: number, z: number, yaw: number, variants = false, scale = 1) => {
    const pc = P[key]
    let cur = way % pc.ways.length
    const holder = variants ? live(par, `p${pid}`, 'lv') : new Group()
    if (!variants) par.add(holder)
    holder.position.set(x, y, z)
    holder.rotation.y = yaw
    holder.scale.setScalar(scale)
    const id = `${key}${pid++}`
    const build = () => {
      const inner = new Group()
      holder.add(inner)
      pc.make(L, s, inner, pc.ways[cur], id)
      if (variants) {
        // Keep any flap or lid as its own moving part.
        const keep = inner.getObjectByName(`door_lv_${id}_flap`) ?? inner.getObjectByName(`door_lv_${id}_lid`)
        if (keep) {
          keep.parent!.remove(keep)
          mergeStatic(inner)
          inner.add(keep)
        } else mergeStatic(inner)
      }
    }
    build()
    info(s, holder, {
      title: pc.name,
      kind: `Louis Vuitton · ${pc.line}`,
      body: `${pc.note} Drag to turn it; scroll to look closer at the canvas, stitching and hardware.${variants ? ' Pick a canvas or colour to see it here.' : ''}`,
      specs: [`Material: ${pc.material}`, `Size: ${pc.size}`, `${pc.ways.length > 1 ? 'Colours' : 'Colour'}: ${pc.ways.map((w) => w.name).join(', ')}`, rupees(pc.price)],
      inspect: () => {
        const q = new Group()
        pc.make(L, s, q, pc.ways[cur], `${id}_i`)
        return q
      },
      variants: variants
        ? {
            label: 'Canvas / colour',
            options: pc.ways.map((w) => ({ name: w.name, swatch: w.hex })),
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
        : undefined,
      choices: pc.sizes ? { label: 'Size', options: pc.sizes } : { label: 'Colour', options: pc.ways.map((w) => w.name) },
      action: { label: 'Add to bag', run: addToBag(pc.name, pc.price, !!pc.sizes) },
    }, 0.006)
    return holder
  }
  /** A garment on a walnut hanger, hook at (0, 0, 0), front to +z, with its card. */
  const garment = (par: Object3D, key: string, way: number, x: number, y: number, z: number, yaw: number) => {
    const w = RTW[key]
    const make = (p: Object3D, wi: number) => {
      hanger(wm, p, 'wood', 0.22)
      const b = new Group()
      b.position.y = -0.072
      p.add(b)
      const c = wm.cloth(w.cloth, w.ways[wi].hex)
      if (w.style === 'dress') dress(wm, b, { len: 1.15, neck: 'scoop', sleeves: 'none', skirt: 'flow', waist: 'seam', waistAt: 0.32 }, c)
      else menGarment(s, wm, b, w.style, c, { doubleBreasted: key === 'trench', inner: w.style === 'jacket' ? wm.cloth('cotton', '#f3f1ec') : undefined, buttons: L.brass })
    }
    const hg = at(par, x, y, z, yaw)
    make(hg, way)
    info(s, hg, {
      title: w.name, kind: `Louis Vuitton · ${w.line}`, body: `${w.note} Drag to turn it.`,
      specs: [`Material: ${w.material}`, `Colours: ${w.ways.map((q) => q.name).join(', ')}`, w.women ? 'Sizes FR 34 – 44' : 'Sizes 46 – 56', rupees(w.price)],
      inspect: () => { const q = new Group(); make(q, way); return q },
      choices: { label: 'Size', options: w.women ? ['34', '36', '38', '40', '42', '44'] : ['46', '48', '50', '52', '54', '56'] },
      action: { label: 'Add to bag', run: addToBag(w.name, w.price, true) },
    }, 0.006)
    return hg
  }

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, outline, Y + 0.006, M.marble, false, [], 'lv_floor')
  // Walnut panelling on every edge of the outline that is not the glass front.
  for (let i = 0; i < outline.length; i++) {
    let [ax, az] = outline[i]
    let [bx, bz] = outline[(i + 1) % outline.length]
    if (Math.abs(ax - FX) < 0.01 && Math.abs(bx - FX) < 0.01) {
      if (Math.max(az, bz) <= 10.46) continue
      if (az < bz) az = Math.max(az, 10.45)
      else bz = Math.max(bz, 10.45)
      ax = bx = FX - 0.075
    }
    const len = Math.hypot(bx - ax, bz - az)
    if (len < 0.01) continue
    const w = mbox(g, len + 0.02, H, 0.02, M.walnut, (ax + bx) / 2, Y + H / 2, (az + bz) / 2)
    w.rotation.y = Math.atan2(-(bz - az), bx - ax)
    // A brass skirting line.
    const sk = mbox(g, len + 0.02, 0.012, 0.024, M.brassSatin, (ax + bx) / 2, Y + 0.08, (az + bz) / 2)
    sk.rotation.y = w.rotation.y
    e.shade.foot(ax, az, bx, bz, Y + 0.01, 0.2, 0.2)
  }
  // The ceiling: cream, a great recessed coffer over the salon and the round table, ringed in light.
  const cof: [number, number][] = [[-8.1, 0.5], [-15.4, 0.5], [-15.4, 8.0], [-8.1, 8.0]]
  flat(g, outline, Y + H, M.ceiling, true, [cof], 'lv_ceiling')
  flat(g, cof, Y + H + 0.35, M.ceiling, true, [], 'lv_coffer')
  {
    const [[x0, z0], , [x1, z1]] = cof
    const xa = Math.min(x0, x1)
    const xb = Math.max(x0, x1)
    for (const [cx, cz, w, d] of [[(xa + xb) / 2, z0, xb - xa, 0.02], [(xa + xb) / 2, z1, xb - xa, 0.02], [xa, (z0 + z1) / 2, 0.02, z1 - z0], [xb, (z0 + z1) / 2, 0.02, z1 - z0]] as const) {
      k.box(g, w, 0.35, d, M.ceiling, cx, Y + H + 0.175, cz, false)
    }
    // The cove: a lip of light inside the coffer's edge.
    for (const [cx, cz, w, d] of [[(xa + xb) / 2, z0 + 0.06, xb - xa - 0.1, 0.01], [(xa + xb) / 2, z1 - 0.06, xb - xa - 0.1, 0.01], [xa + 0.06, (z0 + z1) / 2, 0.01, z1 - z0 - 0.1], [xb - 0.06, (z0 + z1) / 2, 0.01, z1 - z0 - 0.1]] as const)
      k.box(g, w, 0.008, d, led, cx, Y + H + 0.02, cz, false)
    // Black tracks of spots along the coffer and round the room's edges.
    trackSpots(s, g, xb - 0.4, z0 + 0.5, xa + 0.4, z0 + 0.5, Y + H + 0.35, 8, spot, PI, 0.7)
    trackSpots(s, g, xb - 0.4, z1 - 0.5, xa + 0.4, z1 - 0.5, Y + H + 0.35, 8, spot, 0, 0.7)
    trackSpots(s, g, -7.6, 11.6, -12.5, 11.6, Y + H, 6, spot, 0, 0.7)
    trackSpots(s, g, -16.8, -0.2, -16.8, 7.6, Y + H, 6, spot, -PI / 2, 0.7)
  }

  /* ---------- the lit walnut niches ---------- */
  /** A niche bay standing against a wall: local x along it, +z into the room; returns its shelf tops. */
  const niche = (x: number, z: number, yaw: number, w: number, id: string) => {
    const n = at(g, x, Y, z, yaw)
    const d = 0.44
    const top = 2.95
    k.box(n, w + 0.12, top + 0.1, 0.04, M.walnutDark, 0, (top + 0.1) / 2, 0.02)
    k.box(n, w, top - 0.5, 0.02, nicheBack, 0, 0.5 + (top - 0.5) / 2, 0.045, false)
    for (const sx of [-1, 1]) k.box(n, 0.06, top, d, M.walnut, sx * (w / 2 + 0.03), top / 2, d / 2)
    k.box(n, w + 0.12, 0.1, d, M.walnut, 0, top + 0.05, d / 2)
    k.box(n, w - 0.04, 0.006, 0.01, led, 0, top - 0.01, d - 0.06, false)
    // The base: two drawers in walnut with brass pulls.
    k.box(n, w + 0.12, 0.5, d, M.walnut, 0, 0.25, d / 2)
    for (const [j, sx] of [[0, -1], [1, 1]] as const) {
      const dr = new Group()
      dr.name = `drawer_lv_${id}_${j}`
      dr.userData.label = 'Drawer'
      dr.userData.slide = [0, 0, 0.32]
      dr.position.set(sx * w / 4, 0.27, d + 0.002)
      n.add(dr)
      k.box(dr, w / 2 - 0.02, 0.42, 0.02, M.walnut, 0, 0, 0).userData.front = true
      k.box(dr, 0.12, 0.012, 0.012, M.brassSatin, 0, 0.12, 0.016)
      const c = new Group()
      c.name = 'contents'
      dr.add(c)
      k.box(c, w / 2 - 0.06, 0.006, 0.36, L.beige, 0, -0.18, -0.2, false)
      for (let q = 0; q < 3; q++) k.box(c, 0.12, 0.08, 0.1, L.lozine, -w / 8 + q * 0.13 - 0.05, -0.135, -0.2, false)
    }
    const shelves = [0.5, 1.12, 1.74, 2.36]
    for (const yy of shelves.slice(1)) {
      k.box(n, w, 0.03, d - 0.04, M.walnut, 0, yy - 0.015, d / 2)
      k.box(n, w, 0.008, 0.008, M.brassSatin, 0, yy - 0.004, d - 0.02, false)
      k.box(n, w - 0.04, 0.005, 0.008, led, 0, yy - 0.034, d - 0.06, false)
    }
    e.shade.rect(x, Y + 0.012, z, w + 0.2, d + 0.2, yaw, 0.35)
    return { n, shelves, d }
  }
  const fill = (nb: { n: Object3D; shelves: number[]; d: number }, rows: [string, number][][]) => {
    rows.forEach((row, r) => {
      const yy = nb.shelves[r]
      row.forEach(([key, w], i) => {
        const span = 1.3
        const x = row.length === 1 ? 0 : -span / 2 + 0.22 + (i * (span - 0.44)) / (row.length - 1)
        piece(nb.n, key, w, x, yy, nb.d / 2 + 0.02, 0)
      })
    })
  }
  // The back wall (x ≈ −18): two bays of bags, the mirror, small leather goods, shoes.
  const back = (z: number) => [XB + 0.02, z] as const
  fill(niche(...back(0.25), PI / 2, 1.4, 'b1'), [[['keepall', 1]], [['speedy', 1], ['metis', 1]], [['alma', 1], ['noe', 1]], [['neverfull', 2], ['speedy', 2]]])
  fill(niche(...back(2.05), PI / 2, 1.4, 'b2'), [[['neverfull', 0], ['alma', 0]], [['capucines', 2], ['capucines', 3]], [['speedy', 0], ['noe', 0]], [['metis', 0], ['alma', 2]]])
  fill(niche(...back(5.95), PI / 2, 1.4, 'b3'), [[['zippy', 0], ['zippy', 1], ['zippy', 2]], [['victorine', 0], ['victorine', 1], ['victorine', 2]], [['belt', 0], ['belt', 1]], [['scent', 0], ['glasses', 0], ['scent', 0]]])
  fill(niche(...back(7.6), PI / 2, 1.2, 'b4'), [[['loafer', 0], ['loafer', 1]], [['trainer', 0]], [['boot', 0], ['boot', 1]], [['pump', 0], ['pump', 1]]])
  // The north wall (z = 13.1): bags and shoes.
  fill(niche(-12.1, ZN - 0.02, PI, 1.4, 'n1'), [[['capucines', 0], ['capucines', 1]], [['alma', 0], ['speedy', 0]], [['noe', 1], ['metis', 0]], [['neverfull', 1], ['alma', 2]]])
  fill(niche(-10.2, ZN - 0.02, PI, 1.4, 'n2'), [[['trainer', 0], ['loafer', 0]], [['boot', 1], ['pump', 1]], [['zippy', 0], ['victorine', 2]], [['belt', 1], ['glasses', 0]]])

  /* ---------- the arched mirror and the tree ---------- */
  {
    const mz = 4.0
    const mw = 1.05
    const mh = 2.6
    const sh = new Shape()
    const arch = (p: Shape | Path, w: number, h: number) => {
      p.moveTo(-w / 2, 0)
      p.lineTo(w / 2, 0)
      p.lineTo(w / 2, h - w / 2)
      p.absarc(0, h - w / 2, w / 2, 0, PI, false)
      p.lineTo(-w / 2, 0)
    }
    arch(sh, mw + 0.16, mh + 0.08)
    const hole = new Path()
    arch(hole, mw, mh)
    sh.holes.push(hole)
    const mg = at(g, XB + 0.04, Y + 0.12, mz, PI / 2)
    mesh(mg, new ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 40 }), M.walnutDark, 0, 0, 0)
    const glassS = new Shape()
    arch(glassS, mw, mh)
    const mir = mesh(mg, new ExtrudeGeometry(glassS, { depth: 0.01, bevelEnabled: false, curveSegments: 40 }), M.mirror, 0, 0, 0.02, false)
    info(s, mir, { title: 'The Mirror', kind: 'Louis Vuitton · Salon', body: 'A tall arched mirror framed in dark walnut between the niches: try a bag on and see it here, full length.', specs: ['2.7 m high', 'Walnut, silvered glass'] }, 0.02)
    plantedFicus(e, g, XB + 0.6, 3.05, 1854, 'bronze', 0.9)
  }

  /* ---------- the round table ---------- */
  {
    const tx = -9.7
    const tz = 4.0
    const t = at(g, tx, Y, tz, 0)
    k.cyl(t, 0.5, 0.5, 0.04, M.walnutDark, 0, 0.02, 0, 64)
    mesh(t, new CylinderGeometry(0.44, 0.44, 0.7, 72, 1, true), M.brassSatin, 0, 0.39, 0)
    for (const yy of [0.06, 0.72]) {
      const r = mesh(t, new TorusGeometry(0.44, 0.012, 8, 72), M.brassSatin, 0, yy, 0, false)
      r.rotation.x = PI / 2
    }
    k.cyl(t, 0.86, 0.86, 0.05, M.marbleTop, 0, 0.765, 0, 96)
    const edge = mesh(t, new TorusGeometry(0.86, 0.006, 6, 96), M.brassSatin, 0, 0.79, 0, false)
    edge.rotation.x = PI / 2
    e.shade.pool(tx, Y + 0.012, tz, 1.0, 1.0, 0.35)
    // White orchids in a low brass bowl at the centre.
    const v = at(t, 0, 0.79, 0, 0)
    k.cyl(v, 0.16, 0.12, 0.12, M.white, 0, 0.06, 0, 32)
    const r = rng(54)
    const petal = L.phys({ color: '#fbfaf6', roughness: 0.55, sheen: 0.6, sheenColor: '#ffffff' }, 0.1)
    const stem = L.std({ color: '#3f5a2f', roughness: 0.6 }, 0.1)
    const lip = L.phys({ color: '#f3d36a', roughness: 0.5 }, 0.1)
    for (let i = 0; i < 6; i++) {
      // A stem rising and arching over, its blooms strung along the arch, each facing out.
      const a = (i / 6) * PI * 2 + r() * 0.5
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const rise = 0.42 + r() * 0.18
      const pts = [new Vector3(ca * 0.03, 0.1, sa * 0.03), new Vector3(ca * 0.06, rise * 0.7, sa * 0.06), new Vector3(ca * 0.14, rise, sa * 0.14), new Vector3(ca * 0.26, rise - 0.08, sa * 0.26)]
      for (let q = 0; q < pts.length - 1; q++) tube(v, [pts[q].x, pts[q].y, pts[q].z], [pts[q + 1].x, pts[q + 1].y, pts[q + 1].z], 0.0035, stem)
      for (let j = 0; j < 4; j++) {
        const t = 0.35 + j * 0.2
        const q = pts[2].clone().lerp(pts[3], t).add(new Vector3(0, -0.03, 0))
        const f = at(v, q.x, q.y, q.z, Math.atan2(ca, sa))
        const sc = 0.9 - j * 0.1
        // Three sepals and two broad petals, the yellow lip at the centre, in a vertical plane.
        for (let pp = 0; pp < 5; pp++) {
          const ang = (pp / 5) * PI * 2 + PI / 2
          const big = pp % 2 === 1
          const pe = mesh(f, new SphereGeometry(0.02, 10, 6), petal, Math.cos(ang) * 0.017 * sc, Math.sin(ang) * 0.017 * sc, 0, false)
          pe.scale.set((big ? 1.05 : 0.75) * sc, 0.55 * sc, 0.12)
          pe.rotation.z = ang
        }
        mesh(f, new SphereGeometry(0.007, 8, 6), lip, 0, -0.004, 0.004, false)
      }
    }
    info(s, v, { title: 'White Orchids', kind: 'Louis Vuitton · Floral', body: 'Phalaenopsis orchids in a white ceramic bowl, arranged fresh each week for the round table.', specs: ['Seasonal'] }, 0.02)
    // The bags round the orchids, each turning to its other canvases.
    ;[['capucines', 1, 0.55, 0], ['speedy', 0, -0.55, 0], ['alma', 0, 0, 0.56], ['neverfull', 0, 0, -0.55]].forEach(([key, w, x, z]) => {
      const a = Math.atan2(x as number, z as number)
      piece(t, key as string, w as number, x as number, 0.79, z as number, a, true)
    })
    piece(t, 'zippy', 0, 0.38, 0.79, 0.4, PI / 4, false)
    piece(t, 'victorine', 1, -0.4, 0.79, -0.38, -PI * 0.75, false)
    info(s, t.children[0], { title: 'The Round Table', kind: 'Louis Vuitton · Display', body: 'A cream marble top on a drum of satin brass, the house\'s icons laid round white orchids: tap a bag to change its canvas.', specs: ['1.7 m across'] }, 0)
    lamp(s, tx, Y + 3.3, tz, 4.0, 6.5, '#ffe6c8')
  }

  /* ---------- the salon ---------- */
  {
    const sx = -12.75
    const sz = 6.15
    const rug = mesh(g, new PlaneGeometry(3.1, 3.4), M.rug, sx, Y + 0.012, sz, false)
    rug.rotation.x = -PI / 2
    rug.receiveShadow = true
    const sofa = (z: number, yaw: number) => {
      const f = at(g, sx, Y, z, yaw)
      const w = 2.0
      k.soft(f, w, 0.18, 0.86, 0.03, M.cognac, 0, 0.17, 0)
      for (const q of [-1, 1]) k.soft(f, w / 2 - 0.12, 0.16, 0.66, 0.06, M.cognac, q * (w / 4 - 0.03), 0.34, 0.06)
      k.soft(f, w, 0.42, 0.2, 0.07, M.cognac, 0, 0.47, -0.33)
      for (const q of [-1, 1]) k.soft(f, 0.16, 0.5, 0.86, 0.06, M.cognac, q * (w / 2 - 0.08), 0.33, 0)
      for (const q of [-1, 1]) for (const r of [-1, 1]) k.box(f, 0.04, 0.08, 0.04, M.brassSatin, q * (w / 2 - 0.08), 0.04, r * 0.36)
      e.shade.rect(sx, Y + 0.014, z, w + 0.1, 0.9, 0, 0.45)
      info(s, f, { title: 'Salon Sofa', kind: 'Louis Vuitton · Salon', body: 'A deep sofa in cognac aniline leather on brass feet: sit while a client advisor brings pieces from the stock room.', specs: ['Aniline leather', 'Seats 2'] }, 0.02)
    }
    sofa(sz + 1.15, PI)
    sofa(sz - 1.15, 0)
    // The low table between them, a book and a small trunk on it.
    const t = at(g, sx, Y, sz, 0)
    k.box(t, 1.1, 0.05, 0.55, M.walnutDark, 0, 0.38, 0)
    for (const q of [-1, 1]) for (const r of [-1, 1]) k.box(t, 0.03, 0.36, 0.03, M.brassSatin, q * 0.5, 0.18, r * 0.23)
    piece(t, 'cotteville', 0, 0.22, 0.405, 0, 0.2)
    piece(t, 'glasses', 0, -0.3, 0.405, 0.05, 0.4)
    info(s, t.children[0], { title: 'Salon Table', kind: 'Louis Vuitton · Salon', body: 'Walnut on brass legs, between the two sofas.', specs: ['110 × 55 cm'] }, 0)
    lamp(s, sx, Y + 3.3, sz, 3.0, 6.0, '#ffe4c2')
  }

  /* ---------- the curved corner: ready-to-wear on a brass rail, the travel plinth ---------- */
  {
    const [cx, cz] = CC
    const rr = CR - 0.42
    const a0 = PI * 0.56
    const a1 = PI * 0.95
    const ry = Y + 1.78
    const pts: Vector3[] = []
    for (let i = 0; i <= 30; i++) {
      const a = a0 + ((a1 - a0) * i) / 30
      pts.push(new Vector3(cx + Math.cos(a) * rr, ry, cz + Math.sin(a) * rr))
    }
    for (let i = 0; i < pts.length - 1; i++) tube(g, [pts[i].x, pts[i].y, pts[i].z], [pts[i + 1].x, pts[i + 1].y, pts[i + 1].z], 0.013, M.brassSatin)
    for (const a of [a0 + 0.04, (a0 + a1) / 2, a1 - 0.04]) {
      const p0: [number, number, number] = [cx + Math.cos(a) * rr, ry, cz + Math.sin(a) * rr]
      const p1: [number, number, number] = [cx + Math.cos(a) * (CR - 0.02), ry + 0.05, cz + Math.sin(a) * (CR - 0.02)]
      tube(g, p0, p1, 0.01, M.brassSatin)
    }
    const hang: [string, number][] = [['trench', 0], ['coat', 0], ['blazer', 0], ['knit', 0], ['shirt', 0], ['dress', 0], ['coat', 1], ['knit', 1]]
    hang.forEach(([key, w], i) => {
      const a = a0 + 0.08 + ((a1 - a0 - 0.16) * i) / (hang.length - 1)
      // Face out to the room: the garment's front towards the corner's centre.
      garment(g, key, w, cx + Math.cos(a) * rr, ry + 0.01, cz + Math.sin(a) * rr, Math.atan2(-Math.cos(a), -Math.sin(a)))
    })
    // The travel plinth: the Courrier trunk, the Horizon and a Keepall.
    const px = -15.0
    const pz = 10.1
    const pl = at(g, px, Y, pz, -PI * 0.25)
    k.soft(pl, 1.6, 0.14, 0.9, 0.02, M.walnutDark, 0, 0.07, 0)
    k.box(pl, 1.56, 0.006, 0.86, M.brassSatin, 0, 0.142, 0, false)
    piece(pl, 'courrier', 0, -0.2, 0.145, 0, 0)
    piece(pl, 'horizon', 0, 0.58, 0.145, 0.05, -0.3)
    piece(pl, 'keepall', 0, -0.2, 0.145 + 0.59, 0, 0.1)
    e.shade.rect(px, Y + 0.012, pz, 1.7, 1.0, -PI * 0.25, 0.4)
    lamp(s, -14.6, Y + 3.3, 10.3, 3.0, 6.0, '#ffe4c2')
  }

  /* ---------- the right side: étagère on its cabinet, the painting and console, the counter, the desk ---------- */
  {
    // A brass and glass étagère of bags on a long walnut cabinet of drawers.
    const ex = -9.3
    const el = 2.2
    const ez = ZS + 0.02
    const c = at(g, ex, Y, ez, 0)
    k.box(c, el, 0.8, 0.5, M.walnut, 0, 0.4, 0.25)
    k.box(c, el + 0.02, 0.03, 0.52, M.walnutDark, 0, 0.815, 0.26)
    for (let j = 0; j < 3; j++) {
      const dr = new Group()
      dr.name = `drawer_lv_cab_${j}`
      dr.userData.label = 'Drawer'
      dr.userData.slide = [0, 0, 0.35]
      dr.position.set(-el / 3 + (j * el) / 3, 0.62, 0.502)
      c.add(dr)
      k.box(dr, el / 3 - 0.02, 0.3, 0.02, M.walnut, 0, 0, 0).userData.front = true
      k.box(dr, 0.16, 0.012, 0.012, M.brassSatin, 0, 0.08, 0.016)
      const ct = new Group()
      ct.name = 'contents'
      dr.add(ct)
      k.box(ct, el / 3 - 0.06, 0.006, 0.42, L.beige, 0, -0.12, -0.22, false)
    }
    for (const q of [-1, 1]) for (const r of [0.06, 0.44]) k.box(c, 0.018, 1.7, 0.018, M.brassSatin, q * (el / 2 - 0.02), 0.83 + 0.85, r)
    for (const yy of [1.34, 1.88, 2.5]) {
      k.box(c, el - 0.04, 0.012, 0.42, M.glass, 0, yy, 0.25, false)
      k.box(c, el - 0.02, 0.012, 0.012, M.brassSatin, 0, yy, 0.45, false)
    }
    piece(c, 'courrier', 0, 0.45, 0.83, 0.27, 0, false, 0.42)
    piece(c, 'alma', 2, -0.6, 0.83, 0.25, 0)
    piece(c, 'noe', 0, -0.15, 0.83, 0.25, 0)
    piece(c, 'speedy', 1, -0.6, 1.346, 0.25, 0)
    piece(c, 'metis', 1, 0.0, 1.346, 0.25, 0)
    piece(c, 'neverfull', 1, 0.6, 1.346, 0.25, 0)
    piece(c, 'capucines', 0, -0.55, 1.886, 0.25, 0)
    piece(c, 'alma', 1, 0.15, 1.886, 0.25, 0)
    piece(c, 'zippy', 2, 0.65, 1.886, 0.25, 0)
    piece(c, 'cotteville', 0, 0.0, 2.506, 0.25, 0)
    e.shade.rect(ex, Y + 0.012, ez + 0.25, el + 0.1, 0.6, 0, 0.4)
    info(s, c.children[0], { title: 'Étagère', kind: 'Louis Vuitton · Display', body: 'Satin brass and glass shelves over a walnut cabinet: bags on display above, the stock in the drawers below.', specs: ['2.2 m long', 'Three drawers'] }, 0)

    // The painting over a walnut console.
    const px = -12.2
    const pt = k.tex.painted(768, 512, landscape)
    const pg = at(g, px, Y + 2.05, ZS + 0.03, 0)
    k.box(pg, 1.72, 1.2, 0.05, M.walnutDark, 0, 0, 0)
    k.box(pg, 1.62, 1.1, 0.01, M.brassSatin, 0, 0, 0.026, false)
    const art = mesh(pg, new PlaneGeometry(1.56, 1.04), L.std({ map: pt, roughness: 0.85 }, 0.05), 0, 0, 0.033, false)
    info(s, art, { title: 'Promenade', kind: 'Painting · Oil on canvas', body: 'A pastoral of trees by a river in sepia and soft blue, hung over the console as in the house\'s salons.', specs: ['156 × 104 cm', 'Walnut and brass frame'] }, 0.02)
    const con = at(g, px, Y, ZS + 0.02, 0)
    k.box(con, 1.6, 0.78, 0.45, M.walnut, 0, 0.39, 0.225)
    k.box(con, 1.62, 0.03, 0.47, M.marbleTop, 0, 0.795, 0.235)
    const dr = new Group()
    dr.name = 'drawer_lv_console'
    dr.userData.label = 'Drawer'
    dr.userData.slide = [0, 0, 0.3]
    dr.position.set(0, 0.62, 0.452)
    con.add(dr)
    k.box(dr, 1.5, 0.22, 0.02, M.walnut, 0, 0, 0).userData.front = true
    k.box(dr, 0.2, 0.012, 0.012, M.brassSatin, 0, 0.05, 0.016)
    const dct = new Group()
    dct.name = 'contents'
    dr.add(dct)
    k.box(dct, 1.44, 0.006, 0.38, L.beige, 0, -0.09, -0.2, false)
    piece(con, 'scent', 0, -0.5, 0.81, 0.24, 0)
    piece(con, 'scent', 0, -0.36, 0.81, 0.24, 0.2)
    piece(con, 'cotteville', 0, 0.35, 0.81, 0.24, -0.1)
    e.shade.rect(px, Y + 0.012, ZS + 0.25, 1.7, 0.55, 0, 0.4)

    // The glass counter of small leather goods, belts, sunglasses and fragrance.
    const vx = -12.7
    const vz = 1.9
    const v = at(g, vx, Y, vz, 0)
    const vl = 1.7
    const vd = 0.62
    k.box(v, vl, 0.5, vd, M.walnut, 0, 0.25, 0)
    k.box(v, vl + 0.02, 0.012, vd + 0.02, M.brassSatin, 0, 0.506, 0)
    for (const q of [-1, 1]) for (const r of [-1, 1]) k.box(v, 0.018, 0.45, 0.018, M.brassSatin, q * (vl / 2), 0.735, r * (vd / 2))
    for (const yy of [0.96]) k.box(v, vl + 0.02, 0.014, vd + 0.02, M.brassSatin, 0, yy, 0)
    for (const r of [-1, 1]) k.box(v, vl, 0.44, 0.006, M.glass, 0, 0.735, r * (vd / 2), false)
    for (const q of [-1, 1]) k.box(v, 0.006, 0.44, vd, M.glass, q * (vl / 2), 0.735, 0, false)
    k.box(v, vl, 0.01, vd, M.glass, 0, 0.96, 0, false)
    k.box(v, vl - 0.04, 0.004, vd - 0.04, L.beige, 0, 0.514, 0, false)
    k.box(v, vl - 0.06, 0.005, 0.008, led, 0, 0.94, 0, false)
    piece(v, 'glasses', 0, -0.62, 0.516, 0.05, 0.2)
    piece(v, 'belt', 0, -0.25, 0.516, 0.0, 0)
    piece(v, 'belt', 1, 0.08, 0.516, 0.0, 0)
    piece(v, 'zippy', 0, 0.45, 0.516, -0.12, 0)
    piece(v, 'victorine', 0, 0.45, 0.516, 0.14, 0)
    piece(v, 'scent', 0, 0.72, 0.516, 0.0, 0)
    const vdr = new Group()
    vdr.name = 'drawer_lv_counter'
    vdr.userData.label = 'Stock drawer'
    vdr.userData.slide = [0, 0, -0.35]
    vdr.position.set(0, 0.3, -vd / 2 - 0.002)
    v.add(vdr)
    k.box(vdr, vl - 0.1, 0.3, 0.02, M.walnut, 0, 0, 0).userData.front = true
    const vct = new Group()
    vct.name = 'contents'
    vdr.add(vct)
    k.box(vct, vl - 0.16, 0.006, 0.44, L.beige, 0, -0.12, 0.24, false)
    e.shade.rect(vx, Y + 0.012, vz, vl + 0.1, vd + 0.1, 0, 0.4)
    info(s, v.children[0], { title: 'Glass Counter', kind: 'Louis Vuitton · Accessories', body: 'Small leather goods, belts, sunglasses and fragrance under glass in a brass frame; ask an advisor to open it. The stock drawer is on the staff side.', specs: ['Satin brass, glass, walnut'] }, 0)

    // The cash desk: walnut, a leather top in a brass edge, the till and the terminal.
    const dx = -15.3
    const dz = 0.05
    const dk = at(g, dx, Y, dz, PI)
    k.box(dk, 1.8, 0.95, 0.6, M.walnut, 0, 0.475, 0)
    k.box(dk, 1.84, 0.03, 0.64, L.taurillon('#3a2418'), 0, 0.965, 0)
    k.box(dk, 1.84, 0.012, 0.012, M.brassSatin, 0, 0.98, -0.32, false)
    const dd = new Group()
    dd.name = 'drawer_lv_till'
    dd.userData.label = 'Cash drawer'
    dd.userData.slide = [0, 0, 0.3]
    dd.position.set(0.4, 0.82, 0.302)
    dk.add(dd)
    k.box(dd, 0.45, 0.12, 0.02, M.walnut, 0, 0, 0).userData.front = true
    k.box(dd, 0.14, 0.01, 0.012, M.brassSatin, 0, 0, 0.016)
    const ddc = new Group()
    ddc.name = 'contents'
    dd.add(ddc)
    k.box(ddc, 0.42, 0.006, 0.36, M.black, 0, -0.05, -0.2, false)
    // The till faces the advisor (behind the desk, towards the south wall).
    const till = at(dk, -0.4, 0.98, 0.1, 0)
    k.box(till, 0.08, 0.012, 0.1, M.black, 0, 0.006, 0)
    k.box(till, 0.02, 0.18, 0.02, M.black, 0, 0.1, -0.01)
    const sc = at(till, 0, 0.28, 0)
    sc.rotation.x = -0.2
    k.soft(sc, 0.34, 0.23, 0.02, 0.008, M.black, 0, 0, 0)
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = bagList.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Your Selection', kind: 'Louis Vuitton · Cash desk',
        body: bagList.length ? 'Each piece is wrapped in the house\'s paper, boxed and ribboned; hot stamping of initials is complimentary.' : 'Nothing selected yet: tap any piece, choose its size or colour and add it, then complete your purchase here.',
        specs: bagList.length ? [...bagList.map((l) => `${l.name}${l.detail ? ` · ${l.detail}` : ''} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Cards, UPI and bank transfer', 'Complimentary hot stamping', 'Delivery to your home'],
        choices: bagList.length ? { label: 'Delivery', options: ['Take with me', 'Deliver to my home'] } : undefined,
        action: bagList.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = bagList.length; bagList.length = 0; return `Thank you. ${n} ${n === 1 ? 'piece' : 'pieces'}, ${rupees(total)}${q === 'Deliver to my home' ? ', to be delivered to your home' : ', wrapped and ready'}.` } } : undefined,
      }
    }
    const tp = at(dk, 0.1, 0.98, -0.12, PI)
    const pb = button(tp, 'pay', 'Card terminal', 'Complete your purchase', 0, 0.03, 0, () => show(checkout()), 'lv')
    k.soft(pb, 0.08, 0.03, 0.15, 0.012, M.black, 0, 0, 0).rotation.x = 0.25
    mesh(pb, new PlaneGeometry(0.06, 0.05), glow(L.std({ color: '#141210', emissive: '#d9b46c', emissiveIntensity: 0.4, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    // Shopping bags and a box waiting on the desk.
    const ob = L.std({ color: '#c98a3c', roughness: 0.7 }, 0.1)
    k.box(dk, 0.3, 0.1, 0.22, ob, 0.6, 1.03, 0.0)
    k.box(dk, 0.304, 0.012, 0.224, L.std({ color: '#2a3a5a', roughness: 0.6 }, 0.1), 0.6, 1.07, 0.0, false)
    e.shade.rect(dx, Y + 0.012, dz, 1.9, 0.7, 0, 0.4)
    info(s, dk.children[0], { title: 'Cash Desk', kind: 'Louis Vuitton · Client services', body: 'Walnut with a leather top: tap the terminal to see your selection and pay; the cash drawer is on the advisor\'s side.', specs: ['Hot stamping', 'Gift wrapping'] }, 0)
    lamp(s, -13.6, Y + 3.3, 1.2, 3.0, 6.0, '#ffe4c2')
  }

  /* ---------- the front: limestone, the walnut fascia and the gold LV, two glass display boxes ---------- */
  {
    const glassTop = Y + e.glass
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, -1.0, 10.45, M.limestone)
    box(s, FX - 0.3, FX + 0.04, glassTop, Y + H, -1.0, 10.45, M.walnut)
    k.box(g, 0.1, e.ceiling - e.glass, 11.45, M.walnut, FX + 0.08, (glassTop + Y + e.ceiling) / 2, 4.725)
    // Vertical panel joints in the fascia.
    for (let z = -0.4; z < 10.4; z += 1.15) k.box(g, 0.004, e.ceiling - e.glass, 0.006, M.walnutDark, FX + 0.132, (glassTop + Y + e.ceiling) / 2, z, false)
    k.box(g, 0.02, 0.008, 11.45, led, FX + 0.12, glassTop + 0.01, 4.725, false)
    // The LV initials in gold over the entrance.
    const lt = initialsTexture()
    const lm = glow(L.std({ color: '#e7c88a', metalness: 0.8, roughness: 0.25, alphaMap: lt, transparent: true, alphaTest: 0.4, emissive: '#ffcf80', emissiveMap: lt, emissiveIntensity: 0.9 }, 1.2))
    const logo = decal(g, lm, 0.56, 0.56, FX + 0.134, (glassTop + Y + e.ceiling) / 2, (DZ0 + DZ1) / 2, PI / 2)
    info(s, logo, { title: 'Louis Vuitton', kind: 'Maison · Since 1854', body: 'The LV initials, lit in gold on walnut: the flagship of Louis Vuitton on the second floor, its two shopfronts made one.', specs: ['Leather goods, travel, ready-to-wear, shoes, accessories, fragrance', 'Client services: hot stamping, repairs, made-to-order trunks'] }, 0.05)
    // Pilasters: dark Monogram at the ends, walnut either side of the entrance.
    const mono = (w: number, hgt: number) => {
      const t = k.tex.painted(512, 512, monogramPaint('#2c1f16', '#a9844f'))
      t.wrapS = t.wrapT = RepeatWrapping
      t.repeat.set(w / 0.15, hgt / 0.15)
      return L.phys({ map: t, roughness: 0.45, clearcoat: 0.3 }, 0.35)
    }
    for (const [z0, z1] of [[-1.0, -0.45], [9.95, 10.45]]) mbox(g, 0.24, e.glass, z1 - z0, mono(z1 - z0, e.glass), FX - 0.02, Y + e.glass / 2, (z0 + z1) / 2)
    for (const [z0, z1] of [[1.85, DZ0], [DZ1, 6.15]]) mbox(g, 0.26, e.glass, z1 - z0, M.walnut, FX - 0.03, Y + e.glass / 2, (z0 + z1) / 2)
    box(s, FX - 0.03, FX + 0.03, glassTop - 0.04, glassTop, -0.45, 9.95, M.brassSatin)
    k.box(g, 0.3, 0.012, DZ1 - DZ0, M.brassSatin, FX, Y + 0.006, (DZ0 + DZ1) / 2, false)
    // The two display boxes: glass to the gallery and to the entrance, a lit panel behind.
    const vitrine = (z0: number, z1: number, flip: boolean) => {
      const depth = 1.3
      pane(s, g, FX, z0 + 0.02, FX, z1 - 0.02, Y + 0.02, glassTop - 0.04)
      for (const z of [z0 + 0.01, z1 - 0.01]) box(s, FX - 0.02, FX + 0.02, Y, glassTop, z - 0.012, z + 0.012, M.brassSatin)
      const side = flip ? z0 : z1
      pane(s, g, FX - depth, side, FX - 0.02, side, Y + 0.02, glassTop - 0.04)
      // The far side closed in walnut against the outer pilaster.
      const far = flip ? z1 : z0
      k.box(g, depth, e.glass, 0.04, M.walnut, FX - depth / 2, Y + e.glass / 2, far + (flip ? -0.02 : 0.02))
      box(s, FX - depth, FX, Y, Y + 0.012, z0, z1, M.brassSatin, false)
      k.box(g, depth, 0.1, z1 - z0, M.marbleTop, FX - depth / 2, Y + 0.05, (z0 + z1) / 2)
      // The panel at the back: the Monogram flower in gold line on cream, lit; walnut to the store.
      const ft = k.tex.painted(512, 512, (c, w, h) => {
        c.fillStyle = '#efe4cf'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#b8955c'
        c.lineWidth = 3
        const cx = w / 2
        const cy = h / 2
        for (let i = 0; i < 4; i++) {
          c.save()
          c.translate(cx, cy)
          c.rotate((i * PI) / 2 + PI / 4)
          c.beginPath()
          c.ellipse(0, -h * 0.17, w * 0.11, h * 0.17, 0, 0, PI * 2)
          c.stroke()
          c.restore()
        }
        c.beginPath()
        c.arc(cx, cy, w * 0.43, 0, PI * 2)
        c.stroke()
        c.beginPath()
        c.arc(cx, cy, w * 0.05, 0, PI * 2)
        c.stroke()
      })
      const panelMat = glow(L.std({ map: ft, emissive: '#fff1da', emissiveMap: ft, emissiveIntensity: 0.35, roughness: 0.7 }, 0.1))
      k.box(g, 0.04, e.glass, z1 - z0, M.walnut, FX - depth - 0.02, Y + e.glass / 2, (z0 + z1) / 2)
      const pz = (z0 + z1) / 2
      mesh(g, new PlaneGeometry(z1 - z0 - 0.1, e.glass - 0.2), panelMat, FX - depth + 0.002, Y + e.glass / 2 + 0.05, pz, false).rotation.y = PI / 2
      k.box(g, 0.01, 0.006, z1 - z0 - 0.1, led, FX - 0.3, glassTop - 0.03, pz, false)
      return pz
    }
    {
      // The big box north of the entrance: a mannequin in a trench, trunks, bags on a brass étagère.
      const pz = vitrine(6.15, 9.95, true)
      const mq = at(g, FX - 0.7, Y + 0.1, pz + 1.0, PI / 2 - 0.25)
      maleMannequin(s, wm, mq, { top: 'coat', topCloth: wm.cloth('cotton', '#c9b08a'), trousers: wm.cloth('wool', '#2a2622'), shoes: L.taurillon('#141414') })
      info(s, mq, { title: RTW.trench.name, kind: 'Window · Louis Vuitton', body: `${RTW.trench.note} In the window with the Courrier trunk.`, specs: [RTW.trench.material, rupees(RTW.trench.price)], choices: { label: 'Size', options: ['34', '36', '38', '40', '42', '44'] }, action: { label: 'Add to bag', run: addToBag(RTW.trench.name, RTW.trench.price, true) } }, 0.02)
      const tr = at(g, FX - 0.75, Y + 0.1, pz - 0.2, PI / 2)
      piece(tr, 'courrier', 0, 0, 0, 0, 0, false, 0.82)
      piece(tr, 'cotteville', 0, 0, 0.59 * 0.82, 0, 0.15)
      piece(tr, 'speedy', 0, 0.0, 0.59 * 0.82 + 0.3, 0.0, -0.2)
      // A brass étagère of bags.
      const et = at(g, FX - 0.75, Y + 0.1, pz - 1.35, PI / 2)
      for (const q of [-1, 1]) for (const r of [-1, 1]) k.box(et, 0.016, 1.9, 0.016, M.brassSatin, q * 0.4, 0.95, r * 0.2)
      for (const yy of [0.62, 1.22, 1.82]) k.box(et, 0.84, 0.012, 0.42, M.glass, 0, yy, 0, false)
      piece(et, 'capucines', 0, -0.18, 0.626, 0, 0)
      piece(et, 'noe', 0, 0.2, 0.626, 0, 0)
      piece(et, 'neverfull', 0, 0, 1.226, 0, 0)
      piece(et, 'alma', 0, 0, 1.826, 0, 0)
      lamp(s, FX - 0.7, Y + 2.8, pz, 1.6, 3.0, '#fff0da')
    }
    {
      // The smaller box south of the entrance: a mannequin in silk, the Keepall on the Horizon.
      const pz = vitrine(-0.45, 1.85, false)
      const mq = at(g, FX - 0.7, Y + 0.1, pz + 0.45, PI / 2 + 0.25)
      const { shoulders } = mannequin(wm, mq)
      const dg = new Group()
      dg.position.y = shoulders
      mq.add(dg)
      dress(wm, dg, { len: 1.15, neck: 'scoop', sleeves: 'none', skirt: 'flow', waist: 'seam', waistAt: 0.32 }, wm.cloth('satin', '#b5773e'), undefined, true)
      info(s, mq, { title: RTW.dress.name, kind: 'Window · Louis Vuitton', body: RTW.dress.note, specs: [RTW.dress.material, rupees(RTW.dress.price)], choices: { label: 'Size', options: ['34', '36', '38', '40', '42', '44'] }, action: { label: 'Add to bag', run: addToBag(RTW.dress.name, RTW.dress.price, true) } }, 0.02)
      const tr = at(g, FX - 0.75, Y + 0.1, pz - 0.55, PI / 2)
      piece(tr, 'horizon', 0, 0, 0, 0, 0.3)
      piece(tr, 'metis', 0, 0.4, 0, 0.0, -0.4)
    }
  }

  /* ---------- lighting and switches ---------- */
  {
    const sw = new Group()
    sw.position.set(FX - 0.17, Y + 1.25, (DZ1 + 6.15) / 2)
    sw.rotation.y = -PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'lv', ['switch', 'switch'], { plate: M.brassSatin, rocker: M.brassSatin, dark: M.walnutDark, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_lv_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_lv_1') o.userData.label = 'Niches, coffer & sign'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
