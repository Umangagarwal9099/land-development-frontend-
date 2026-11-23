import { CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, TorusGeometry, Vector2, type Object3D } from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { mergeStatic } from '../../../optimize'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live } from './cafe'
import { fabrics } from './fabrics'
import { bag, belt, cap, foldedStack, trackSpots } from './goods'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI } from './kit'
import { maleMannequin, menGarment, type MenStyle } from './menswear'
import { dress, hanger, mannequin, womenswearMaterials, type Cloth } from './womenswear'

/*
 * Calvin Klein, unit 1-01: the first floor's anchor at the north-west corner, 11.4 m deep and
 * 8.6 m wide, its front on the west spine, its far corner the building's great curve. Built from
 * the reference, a white store of light oak, chrome and black and white clothes, seen from the
 * door:
 *
 *   outside   a pale grey fascia with "Calvin Klein" lit in white, full-height glass in fine
 *             silver frames, an open entrance; just inside the glass the tall campaign lightbox
 *   ahead     the display table: a light oak top on white cubbies of folded jeans, tees and boxed
 *             underwear, a chrome rail of white shirts beside it; the black plinths of bags and
 *             the black torso on its lit plinth in the far corner; the fitting rooms behind the
 *             back wall, "Calvin Klein" in grey letters over their doors
 *   either    chrome rails standing free along a clear middle aisle, white wall bays of hanging
 *   side      clothes under shelves of folded clothes, boxes and busts; the screen high on the
 *             right-hand wall; the cash desk by the door on the right
 *   above     a white ceiling crossed by black tracks of spots and round diffusers
 *
 * Interactive: every garment, stack, box and accessory has a card (category, sizes, colours,
 * price; a model to turn), the faced garments and the mannequins change colour, all add to the
 * bag, paid at the cash desk's screen; the fitting room doors, the desk's and wall bays'
 * drawers open; the screen and lightbox step through the campaign; the mirror, the fitting rooms
 * and the store lights explain themselves; two switches by the door work the lights and the
 * screens and lightbox.
 */

const FX = -6.6
const XW = -17.99
const ZS = 4.575
const ZN = 13.1
const DZ0 = 6.275
const DZ1 = 8.675
const CEIL = 3.4
const XF = -16.2

/* ---------- the collection ---------- */

interface Way { name: string; hex: string }
interface Piece { name: string; cat: string; style: MenStyle; kind: Cloth; ways: Way[]; price: number; fabric: string; fit: string; note: string; sizes: string[] }
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const WAIST = ['28', '30', '32', '34', '36', '38']
const P: Record<string, Piece> = {
  tee: { name: 'Monogram Logo T-Shirt', cat: 'T-shirts', style: 'tee', kind: 'cotton', price: 3499, fabric: '100% organic cotton jersey', fit: 'Regular', sizes: SIZES, note: 'The crew-neck tee with the CK monogram on the chest.', ways: [{ name: 'Bright White', hex: '#f4f3ef' }, { name: 'Black', hex: '#161616' }, { name: 'Grey Heather', hex: '#9a9a9c' }] },
  shirt: { name: 'Slim Stretch Poplin Shirt', cat: 'Shirts', style: 'shirt', kind: 'cotton', price: 6999, fabric: 'Cotton with 3% elastane', fit: 'Slim', sizes: SIZES, note: 'A crisp, slim poplin shirt with a little stretch, a semi-spread collar and a hidden placket.', ways: [{ name: 'White', hex: '#f5f5f2' }, { name: 'Light Blue', hex: '#c9d8e8' }, { name: 'Black', hex: '#1a1a1c' }] },
  trucker: { name: 'Denim Trucker Jacket', cat: 'Jackets', style: 'jacket', kind: 'denim', price: 11999, fabric: 'Rigid cotton denim', fit: 'Relaxed', sizes: SIZES, note: 'The 90s trucker jacket in rigid denim, with chest pockets and the leather back patch.', ways: [{ name: 'Mid Blue', hex: '#4d6c96' }, { name: 'Washed Black', hex: '#26272b' }] },
  jeans: { name: '90s Straight Jeans', cat: 'Jeans', style: 'jeans', kind: 'denim', price: 8999, fabric: 'Cotton denim', fit: 'Straight, mid rise', sizes: WAIST, note: 'The straight-leg jean from the archive, in a mid-weight denim.', ways: [{ name: 'Mid Blue', hex: '#4a6a95' }, { name: 'Light Blue', hex: '#7d97b8' }, { name: 'Black', hex: '#222326' }] },
  sweat: { name: 'Logo Crew Sweatshirt', cat: 'Sweatshirts', style: 'knit', kind: 'knit', price: 6499, fabric: 'Cotton terry', fit: 'Relaxed', sizes: SIZES, note: 'A relaxed crew sweatshirt with the Calvin Klein logo across the chest.', ways: [{ name: 'Grey Heather', hex: '#a3a3a5' }, { name: 'Black', hex: '#171717' }, { name: 'Ecru', hex: '#ece6da' }] },
  coat: { name: 'Wool Blend Overcoat', cat: 'Outerwear', style: 'coat', kind: 'wool', price: 24999, fabric: 'Wool and recycled polyester', fit: 'Tailored', sizes: SIZES, note: 'A clean single-breasted overcoat that falls to the knee.', ways: [{ name: 'Black', hex: '#18181a' }, { name: 'Camel', hex: '#a9824f' }, { name: 'Charcoal', hex: '#3a3b3e' }] },
  polo: { name: 'Slim Logo Polo', cat: 'Polos', style: 'polo', kind: 'cotton', price: 4999, fabric: 'Cotton piqué', fit: 'Slim', sizes: SIZES, note: 'The piqué polo with a two-button placket and the logo on the chest.', ways: [{ name: 'Black', hex: '#161616' }, { name: 'White', hex: '#f4f3ef' }, { name: 'Navy', hex: '#1f2738' }] },
}
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const bagItems: { name: string; size: string; price: number }[] = []
const addToBag = (name: string, price: number) => (size: string | null) => {
  if (!size) return 'Choose your size first.'
  bagItems.push({ name, size, price })
  return `Added ${name}, size ${size}. ${bagItems.length} in your bag: pay at the cash desk.`
}

/* ---------- finishes ---------- */

/** Light oak planks, 190 mm wide, long and random: 2.4 × 1.52 m a repeat. */
const planks: Paint = (g, w, h) => {
  const r = rng(51)
  const rows = 8
  const bh = h / rows
  for (let j = 0; j < rows; j++) {
    let x = -r() * w * 0.6
    while (x < w) {
      const len = w * (0.4 + r() * 0.55)
      const v = (r() - 0.5) * 16
      g.fillStyle = `rgb(${196 + v},${163 + v * 0.85},${122 + v * 0.7})`
      g.fillRect(x, j * bh, len, bh)
      for (let k = 0; k < 30; k++) {
        g.strokeStyle = `rgba(${r() < 0.6 ? '110,75,40' : '255,240,215'},${0.04 + r() * 0.07})`
        g.lineWidth = 0.6 + r() * 1.4
        g.beginPath()
        const yy = j * bh + r() * bh
        g.moveTo(x, yy)
        g.bezierCurveTo(x + len * 0.3, yy + (r() - 0.5) * 5, x + len * 0.7, yy + (r() - 0.5) * 5, x + len, yy + (r() - 0.5) * 3)
        g.stroke()
      }
      g.fillStyle = 'rgba(70,45,20,.35)'
      g.fillRect(x, j * bh, 1.2, bh)
      x += len
    }
    g.fillStyle = 'rgba(70,45,20,.3)'
    g.fillRect(0, j * bh, w, 1.2)
  }
}

/* ---------- the store ---------- */

export function buildCkStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const wm = womenswearMaterials(e)
  const f = fabrics(e)
  const outline = clipped(e, u.rects[0])
  const place = `Floor 1 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const env = e.m.env
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => {
    const m = new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p })
    m.userData.interior = true
    return m
  }
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const M = {
    oakFloor: std({ map: tex(1024, 1024, planks, 2.4, 1.52), roughness: 0.38 }, 0.35),
    oak: std({ map: tex(1024, 512, planks, 1.2, 0.6), roughness: 0.45 }, 0.3),
    wall: std({ color: '#ecebe8', roughness: 0.9 }, 0.05),
    white: std({ color: '#f2f2f0', roughness: 0.35 }, 0.45),
    ceiling: std({ color: '#f5f5f3', roughness: 0.95 }, 0.03),
    chrome: lux.chrome,
    steel: lux.steel,
    black: std({ color: '#141415', roughness: 0.4 }, 0.4),
    blackMatte: std({ color: '#1a1a1b', roughness: 0.75 }, 0.15),
    fascia: std({ color: '#c9d0d5', emissive: '#aab3ba', emissiveIntensity: 0.55, roughness: 0.6 }, 0.9),
    mirror: std({ color: '#eef1f2', metalness: 1, roughness: 0.03 }, 1.6),
    bust: std({ color: '#f1f0ee', roughness: 0.4 }, 0.4),
    glass: lux.glassClear,
  }
  const display = circuit()
  const glows: MeshStandardMaterial[] = []
  const led = onCircuit(s, lux.led as MeshStandardMaterial)
  const cloth = (kind: Cloth, hex: string) => wm.cloth(kind, hex)

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, outline, Y + 0.006, M.oakFloor, false, [], 'ck_floor')
  flat(g, outline, Y + CEIL, M.ceiling, true, [], 'ck_ceiling')
  // Walls lined in white along every edge of the outline that is not the shopfront.
  for (let i = 0; i < outline.length; i++) {
    let [ax, az] = outline[i]
    let [bx, bz] = outline[(i + 1) % outline.length]
    // The front line: only its solid part, north of the glass.
    if (Math.abs(ax - FX) < 0.01 && Math.abs(bx - FX) < 0.01) {
      if (Math.max(az, bz) <= 10.46) continue
      if (az < bz) az = Math.max(az, 10.45)
      else bz = Math.max(bz, 10.45)
      ax = bx = FX - 0.075
    }
    const len = Math.hypot(bx - ax, bz - az)
    if (len < 0.01) continue
    const w = mbox(g, len + 0.02, CEIL, 0.01, M.wall, (ax + bx) / 2, Y + CEIL / 2, (az + bz) / 2)
    w.rotation.y = Math.atan2(-(bz - az), bx - ax)
  }
  // Black tracks of spots across the ceiling, front to back, and round diffusers between them.
  for (const z of [5.5, 6.9, 8.3, 9.7, 11.1]) trackSpots(s, g, -7.3, z, z > 10 ? -14.6 : -15.9, z, Y + CEIL, 8, led, PI / 2 * (z > 8 ? -1 : 1), 0.55)
  for (const [x, z] of [[-9.0, 6.2], [-12.5, 7.6], [-12.5, 10.4], [-15.0, 6.2]]) {
    k.cyl(g, 0.22, 0.22, 0.01, M.white, x, Y + CEIL - 0.005, z, 40)
    for (const r of [0.08, 0.14, 0.2]) mesh(g, new TorusGeometry(r, 0.006, 4, 40), M.ceiling, x, Y + CEIL - 0.012, z, false).rotation.x = PI / 2
  }

  /* ---------- garments ---------- */
  let gid = 0
  /** A garment of a piece in a colourway on its hanger, hook at (0, 0, 0), front to +z. */
  const make = (p: Object3D, Pc: Piece, i: number) => {
    const legs = Pc.style === 'jeans' || Pc.style === 'trousers'
    const tailored = Pc.style === 'jacket' || Pc.style === 'coat'
    hanger(wm, p, legs ? 'clip' : 'wood', legs ? 0.16 : tailored ? 0.225 : 0.2)
    const b = new Group()
    b.position.y = -0.072
    p.add(b)
    menGarment(s, wm, b, Pc.style, cloth(Pc.kind, Pc.ways[i].hex), { buttons: Pc.style === 'shirt' || Pc.style === 'polo' ? f.enamel('#f2f0ea') : undefined, inner: Pc.style === 'coat' ? cloth('cotton', '#f4f3ef') : undefined })
  }
  const card = (Pc: Piece, cur: () => number, variants?: EquipmentInfo['variants']): Omit<EquipmentInfo, 'place'> => ({
    title: Pc.name,
    kind: `${Pc.cat} · Calvin Klein`,
    body: `${Pc.note} Drag it to turn it; scroll or pinch to look closer.${variants ? ' Pick a colour to see it here.' : ''}`,
    specs: [`Fabric: ${Pc.fabric}`, `Fit: ${Pc.fit}`, `Colour: ${Pc.ways[cur()].name}${Pc.ways.length > 1 ? ` (also ${Pc.ways.filter((_, j) => j !== cur()).map((w) => w.name).join(', ')})` : ''}`, `Sizes ${Pc.sizes[0]}–${Pc.sizes[Pc.sizes.length - 1]}`, rupees(Pc.price)],
    inspect: () => { const p = new Group(); make(p, Pc, cur()); return p },
    variants,
    choices: { label: 'Size', options: Pc.sizes },
    action: { label: 'Add to bag', run: addToBag(`${Pc.name} (${Pc.ways[cur()].name})`, Pc.price) },
  })
  /** A garment on a rail: the faced ones are kept whole and recolourable, the rest merge with the floor. */
  const garment = (par: Object3D, key: string, way: number, x: number, y: number, z: number, yaw: number, faced: boolean) => {
    const Pc = P[key]
    let cur = way % Pc.ways.length
    const holder = faced ? live(par, `garment${gid++}`, 'ck') : new Group()
    if (!faced) par.add(holder)
    holder.position.set(x, y, z)
    holder.rotation.y = yaw
    const build = () => {
      const inner = new Group()
      holder.add(inner)
      make(inner, Pc, cur)
      if (faced) mergeStatic(inner)
    }
    build()
    info(s, holder, card(Pc, () => cur, faced ? {
      label: 'Colour', options: Pc.ways.map((w) => ({ name: w.name, swatch: w.hex })), current: () => cur,
      pick: (j) => {
        cur = j
        for (const c of [...holder.children]) { holder.remove(c); c.traverse((o) => (o as Mesh).geometry?.dispose()) }
        build()
      },
    } : undefined), 0.004)
    return holder
  }
  /** A run of garments hung shoulder-out along local x, the first faced forward at the end. */
  const run = (par: Object3D, items: [string, number][], x0: number, y: number, pitch: number) => {
    items.forEach(([key, w], i) => {
      const facedEnd = i === items.length - 1
      garment(par, key, w, x0 + i * pitch + (facedEnd ? 0.12 : 0), y, facedEnd ? 0.0 : 0, facedEnd ? 0 : PI / 2, facedEnd)
    })
  }

  /* ---------- freestanding chrome rails ---------- */
  const rail = (x: number, z: number, len: number, items: [string, number][]) => {
    const rg = at(g, x, Y, z, 0)
    const H = 1.52
    for (const sx of [-1, 1]) {
      k.box(rg, 0.03, 0.012, 0.5, M.chrome, sx * (len / 2), 0.006, 0)
      k.cyl(rg, 0.013, 0.013, H, M.chrome, sx * (len / 2), H / 2, 0, 12)
    }
    k.cyl(rg, 0.013, 0.013, len, M.chrome, 0, H, 0, 12).rotation.z = PI / 2
    run(rg, items, -len / 2 + 0.12, H, (len - 0.36) / (items.length - 1))
    e.shade.rect(x, Y + 0.012, z, len + 0.1, 0.55, 0, 0.3)
  }
  rail(-11.2, 6.15, 1.7, [['tee', 1], ['tee', 1], ['tee', 2], ['tee', 0], ['polo', 0], ['polo', 0], ['polo', 2], ['polo', 1], ['tee', 0]])
  rail(-13.7, 6.15, 1.7, [['jeans', 0], ['jeans', 0], ['jeans', 2], ['jeans', 1], ['jeans', 2], ['jeans', 0], ['jeans', 1]])
  rail(-11.2, 8.95, 1.7, [['sweat', 0], ['sweat', 1], ['sweat', 0], ['sweat', 2], ['sweat', 1], ['sweat', 0], ['sweat', 2]])
  rail(-13.7, 8.95, 1.7, [['coat', 0], ['coat', 2], ['trucker', 0], ['trucker', 1], ['coat', 1], ['coat', 0]])
  // The rail of white shirts by the table at the front.
  rail(-8.9, 9.6, 1.4, [['shirt', 0], ['shirt', 0], ['shirt', 1], ['shirt', 0], ['shirt', 2], ['shirt', 0]])

  /* ---------- white wall bays: hanging under shelves ---------- */
  const bay = (x: number, z: number, yaw: number, w: number, items: [string, number][], shelves: (sh: Object3D, i: number) => void) => {
    const bg = at(g, x, Y, z, yaw)
    const D = 0.55
    k.box(bg, w, 0.1, D - 0.05, M.white, 0, 0.05, D / 2)
    for (const sx of [-1, 1]) k.box(bg, 0.025, 2.75, D, M.white, sx * (w / 2 - 0.0125), 1.375, D / 2)
    k.cyl(bg, 0.012, 0.012, w - 0.05, M.chrome, 0, 1.62, D / 2, 10).rotation.z = PI / 2
    for (const [i, h] of [2.05, 2.45].entries()) {
      k.box(bg, w - 0.05, 0.025, 0.36, M.white, 0, h, 0.18)
      k.box(bg, w - 0.07, 0.004, 0.01, led, 0, h - 0.016, 0.34, false)
      const sh = at(bg, 0, h + 0.0125, 0.18)
      shelves(sh, i)
    }
    run(bg, items, -w / 2 + 0.12, 1.62, (w - 0.36) / Math.max(1, items.length - 1))
    // A drawer of stock in the plinth.
    const d = new Group()
    d.name = `drawer_ck_bay_${gid++}`
    d.userData.label = 'Stock drawer'
    d.userData.slide = [0, 0, 0.35]
    d.position.set(0, 0.06, D + 0.002)
    bg.add(d)
    k.box(d, w - 0.08, 0.1, 0.018, M.white, 0, 0, 0).userData.front = true
    k.box(d, 0.2, 0.006, 0.01, M.chrome, 0, 0.02, 0.012)
    const c = new Group()
    c.name = 'contents'
    d.add(c)
    k.box(c, w - 0.12, 0.006, 0.44, M.white, 0, -0.04, -0.23, false)
    for (let j = 0; j < 4; j++) k.box(c, 0.28, 0.06, 0.2, M.white, -w / 2 + 0.25 + j * (w - 0.4) / 3, -0.005, -0.2, false)
    return bg
  }
  const stacks = (sh: Object3D, key: string, ways: number[], w: number) => {
    const Pc = P[key]
    const grp = at(sh, 0, 0, 0)
    ways.forEach((way, j) => foldedStack(s, grp, Array.from({ length: 4 + (j % 2) }, () => cloth(Pc.kind, Pc.ways[way].hex)), 0.3, 0.26, -w / 2 + 0.22 + j * ((w - 0.44) / Math.max(1, ways.length - 1)), 0, 0, 0, 300 + gid++))
    info(s, grp, { title: `${Pc.name}, folded`, kind: `${Pc.cat} · Calvin Klein`, body: `${Pc.note} Folded on the shelf; your size is brought to you.`, specs: [`Fabric: ${Pc.fabric}`, `Sizes ${Pc.sizes[0]}–${Pc.sizes[Pc.sizes.length - 1]}`, rupees(Pc.price)], choices: { label: 'Size', options: Pc.sizes }, action: { label: 'Add to bag', run: addToBag(Pc.name, Pc.price) } }, 0.004)
  }
  // The underwear boxes: white with the black band and the name.
  const boxTex = (() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 160
    const cx = c.getContext('2d')!
    cx.fillStyle = '#f6f6f4'
    cx.fillRect(0, 0, 256, 160)
    cx.fillStyle = '#121212'
    cx.fillRect(0, 98, 256, 26)
    cx.fillStyle = '#ffffff'
    cx.font = '700 15px "Manrope Variable", Arial, sans-serif'
    cx.textAlign = 'center'
    cx.fillText('Calvin Klein', 128, 116)
    cx.fillStyle = '#222'
    cx.font = '600 14px "Manrope Variable", Arial, sans-serif'
    cx.fillText('MODERN COTTON', 128, 50)
    cx.font = '400 11px "Manrope Variable", Arial, sans-serif'
    cx.fillText('3 PACK · TRUNK', 128, 72)
    return c
  })()
  const boxMat = std({ roughness: 0.5 }, 0.3)
  {
    const t = k.tex.painted(256, 160, (cx) => cx.drawImage(boxTex, 0, 0))
    boxMat.map = t
  }
  const boxes = (sh: Object3D, n: number, w: number) => {
    const grp = at(sh, 0, 0, 0)
    for (let j = 0; j < n; j++) {
      const bx = new Mesh(new PlaneGeometry(0.16, 0.1), boxMat)
      const xx = -w / 2 + 0.12 + j * ((w - 0.24) / Math.max(1, n - 1))
      k.box(grp, 0.16, 0.1, 0.07, M.white, xx, 0.05, 0)
      bx.position.set(xx, 0.05, 0.0355)
      grp.add(bx)
    }
    info(s, grp, { title: 'Modern Cotton Trunk, 3-Pack', kind: 'Underwear · Calvin Klein', body: 'The Modern Cotton trunk with the logo waistband, three to a box.', specs: ['Cotton and modal with elastane', 'Black, white and grey', rupees(3299)], choices: { label: 'Size', options: ['S', 'M', 'L', 'XL'] }, action: { label: 'Add to bag', run: addToBag('Modern Cotton Trunk 3-Pack', 3299) } }, 0.004)
  }
  const busts = (sh: Object3D, n: number, w: number, tops: string[]) => {
    const grp = at(sh, 0, 0, 0)
    for (let j = 0; j < n; j++) {
      const xx = -w / 2 + 0.15 + j * ((w - 0.3) / Math.max(1, n - 1))
      const pts = [[0.001, 0], [0.085, 0], [0.09, 0.02], [0.1, 0.1], [0.11, 0.2], [0.15, 0.27], [0.165, 0.3], [0.15, 0.32], [0.06, 0.34], [0.035, 0.36], [0.001, 0.362]].map(([a, b]) => new Vector2(a, b))
      const torso = mesh(grp, new LatheGeometry(pts, 32), cloth('cotton', tops[j % tops.length]), xx, 0, 0)
      torso.scale.set(1.15, 1, 0.5)
      mesh(grp, new CylinderGeometry(0.025, 0.03, 0.06, 12), M.bust, xx, 0.37, 0)
    }
    info(s, grp, card(P.tee, () => 0), 0.004)
  }
  // The south wall: six bays from the fitting rooms to the window.
  const southItems: [string, number][][] = [
    [['shirt', 0], ['shirt', 0], ['shirt', 1], ['shirt', 1], ['shirt', 2], ['shirt', 0]],
    [['tee', 1], ['tee', 1], ['tee', 1], ['tee', 0], ['tee', 0], ['tee', 2]],
    [['trucker', 0], ['trucker', 0], ['trucker', 1], ['trucker', 1], ['trucker', 0]],
    [['jeans', 2], ['jeans', 2], ['jeans', 0], ['jeans', 0], ['jeans', 1], ['jeans', 1]],
    [['coat', 0], ['coat', 0], ['coat', 2], ['coat', 1], ['coat', 0]],
    [['polo', 0], ['polo', 1], ['polo', 2], ['polo', 0], ['polo', 1], ['polo', 2]],
  ]
  const bw = 1.4
  southItems.forEach((items, i) => {
    const bx = XF + 0.1 + bw * (i + 0.5)
    bay(bx, ZS, 0, bw, items, (sh, lvl) => {
      if (lvl === 0) stacks(sh, ['tee', 'sweat', 'jeans', 'jeans', 'sweat', 'polo'][i], [0, 1, 2], bw - 0.1)
      else if (i % 2) boxes(sh, 6, bw - 0.1)
      else busts(sh, 4, bw - 0.1, ['#f4f3ef', '#161616', '#9a9a9c'])
    })
  })
  // The north wall: three bays, then the cash desk by the door.
  const northItems: [string, number][][] = [
    [['sweat', 1], ['sweat', 1], ['sweat', 0], ['sweat', 0], ['sweat', 2]],
    [['tee', 0], ['tee', 0], ['tee', 1], ['tee', 1], ['tee', 2], ['tee', 2]],
    [['shirt', 2], ['shirt', 2], ['shirt', 0], ['shirt', 1], ['shirt', 1]],
  ]
  northItems.forEach((items, i) => {
    const bx = -13.5 + bw * (i + 0.5)
    bay(bx, ZN - 0.03, PI, bw, items, (sh, lvl) => {
      if (lvl === 0) stacks(sh, ['sweat', 'tee', 'polo'][i], [1, 0, 2], bw - 0.1)
      else busts(sh, 4, bw - 0.1, ['#161616', '#f4f3ef'])
    })
  })

  /* ---------- the display table at the front ---------- */
  {
    const tx = -8.9
    const tz = 7.45
    const L = 1.6
    const D = 0.85
    const tg = at(g, tx, Y, tz, PI / 2)
    k.box(tg, L - 0.02, 0.06, D - 0.02, M.white, 0, 0.03, 0)
    // White cubbies, two by two on each long side, a spine between.
    k.box(tg, L - 0.02, 0.86, 0.02, M.white, 0, 0.46, 0)
    for (const sz of [-1, 1]) {
      for (const h of [0.06, 0.46, 0.86]) k.box(tg, L, 0.025, D / 2, M.white, 0, h, (sz * D) / 4)
      for (const sx of [-1, 0, 1]) k.box(tg, 0.025, 0.8, D / 2, M.white, (sx * (L - 0.025)) / 2, 0.46, (sz * D) / 4)
    }
    k.box(tg, L + 0.06, 0.05, D + 0.06, M.oak, 0, 0.9, 0)
    e.shade.rect(tx, Y + 0.012, tz, D + 0.1, L + 0.1, 0, 0.45)
    // In the cubbies: folded jeans, tees and boxes; on top, laid-out tees and a stack of boxed trunks.
    const cub = (sx: number, sz: number, lvl: number, fill: (p: Object3D) => void, cardFn: () => Omit<EquipmentInfo, 'place'>) => {
      const p = at(tg, (sx * L) / 4, 0.075 + lvl * 0.4, (sz * D) / 4 + sz * 0.02, sz > 0 ? 0 : PI)
      fill(p)
      info(s, p, cardFn(), 0.004)
    }
    const stackCard = (Pc: Piece, w: number): Omit<EquipmentInfo, 'place'> => ({ title: `${Pc.name}, folded`, kind: `${Pc.cat} · Calvin Klein`, body: `${Pc.note} In ${Pc.ways[w].name.toLowerCase()}.`, specs: [`Fabric: ${Pc.fabric}`, `Sizes ${Pc.sizes[0]}–${Pc.sizes[Pc.sizes.length - 1]}`, rupees(Pc.price)], choices: { label: 'Size', options: Pc.sizes }, action: { label: 'Add to bag', run: addToBag(`${Pc.name} (${Pc.ways[w].name})`, Pc.price) } })
    const fills: [string, number][] = [['jeans', 0], ['jeans', 2], ['tee', 1], ['tee', 0], ['sweat', 0], ['jeans', 1], ['tee', 2], ['sweat', 1]]
    let n = 0
    for (const sz of [-1, 1])
      for (const sx of [-1, 1])
        for (const lvl of [0, 1]) {
          const [key, w] = fills[n++ % fills.length]
          const Pc = P[key]
          cub(sx, sz, lvl, (p) => foldedStack(s, p, Array.from({ length: 4 }, () => cloth(Pc.kind, Pc.ways[w].hex)), 0.32, 0.26, 0, 0, 0, 0, 400 + n), () => stackCard(Pc, w))
        }
    const top = at(tg, 0, 0.925, 0)
    const tees = at(top, -0.35, 0, 0)
    for (let i = 0; i < 3; i++) foldedStack(s, tees, Array.from({ length: 3 }, () => cloth('cotton', P.tee.ways[i].hex)), 0.3, 0.26, -0.0, 0, -0.22 + i * 0.22, PI / 2, 500 + i)
    info(s, tees, stackCard(P.tee, 0), 0.004)
    const bx = at(top, 0.4, 0, 0)
    boxes(bx, 3, 0.6)
  }

  /* ---------- the window: two mannequins ---------- */
  {
    const looks = [
      { name: 'The Denim Look', price: 20998, note: 'The trucker jacket over the logo tee, with 90s straight jeans.', ways: [{ name: 'Mid Blue', hex: '#4d6c96' }, { name: 'Washed Black', hex: '#26272b' }] },
      { name: 'The Slip Dress', price: 12999, note: 'A bias-cut slip dress in fluid satin, to the calf.', ways: [{ name: 'Black', hex: '#141414' }, { name: 'Ivory', hex: '#eee8dc' }] },
    ]
    looks.forEach((L, i) => {
      const z = i ? 5.3 : 5.95
      const holder = live(g, `mannequin${i}`, 'ck')
      holder.position.set(-7.25, Y, z)
      holder.rotation.y = PI / 2 + (i ? 0.2 : -0.15)
      let cur = 0
      const dressUp = (p: Object3D, j: number) => {
        if (i === 0) maleMannequin(s, wm, p, { top: 'jacket', topCloth: cloth('denim', L.ways[j].hex), shirt: cloth('cotton', '#f4f3ef'), trousers: cloth('denim', j ? '#222326' : '#4a6a95'), shoes: f.calf('#151515', 21) })
        else {
          const { shoulders } = mannequin(wm, p)
          const d = new Group()
          d.position.y = shoulders
          p.add(d)
          dress(wm, d, { len: 1.15, neck: 'scoop', sleeves: 'none', skirt: 'slip', waist: 'none' }, cloth('satin', L.ways[j].hex), undefined, true)
        }
      }
      const inner = new Group()
      holder.add(inner)
      dressUp(inner, 0)
      mergeStatic(inner)
      e.shade.pool(-7.25, Y + 0.012, z, 0.28, 0.28, 0.4)
      info(s, holder, {
        title: L.name, kind: 'Window · Calvin Klein', body: `${L.note} Pick a colour to dress the mannequin in it.`, specs: [`Sizes ${SIZES[0]}–${SIZES[SIZES.length - 1]}`, rupees(L.price)],
        inspect: () => { const p = new Group(); dressUp(p, cur); return p },
        variants: {
          label: 'Colour', options: L.ways.map((w) => ({ name: w.name, swatch: w.hex })), current: () => cur,
          pick: (j) => {
            cur = j
            for (const c of [...holder.children]) { holder.remove(c); c.traverse((o) => (o as Mesh).geometry?.dispose()) }
            const nn = new Group()
            holder.add(nn)
            dressUp(nn, j)
            mergeStatic(nn)
          },
        },
        choices: { label: 'Size', options: SIZES },
        action: { label: 'Add to bag', run: addToBag(L.name, L.price) },
      }, 0.01)
    })
  }

  /* ---------- the campaign lightbox and the screen ---------- */
  const campaign = (i: number): Paint => (cx, w, h) => {
    const gr = cx.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, ['#d9d9d7', '#2a2a2b', '#c9cdd2'][i])
    gr.addColorStop(1, ['#8d8d8c', '#0c0c0d', '#6f7782'][i])
    cx.fillStyle = gr
    cx.fillRect(0, 0, w, h)
    // A denim texture panel, its twill on the diagonal.
    const r = rng(60 + i)
    cx.save()
    cx.beginPath()
    cx.rect(w * 0.08, h * 0.18, w * 0.84, h * 0.6)
    cx.clip()
    cx.fillStyle = ['#46607f', '#1f2024', '#6e88a8'][i]
    cx.fillRect(0, 0, w, h)
    cx.strokeStyle = 'rgba(255,255,255,.08)'
    for (let k2 = -h; k2 < w + h; k2 += 4) { cx.beginPath(); cx.moveTo(k2, 0); cx.lineTo(k2 - h, h); cx.stroke() }
    for (let k2 = 0; k2 < 4000; k2++) { cx.fillStyle = `rgba(255,255,255,${r() * 0.1})`; cx.fillRect(r() * w, r() * h, 1 + r() * 3, 1) }
    // Soft folds of light and shadow across the cloth.
    for (let k2 = 0; k2 < 7; k2++) {
      const y0 = h * (0.2 + r() * 0.55)
      const fg = cx.createLinearGradient(0, y0 - 40, 0, y0 + 40)
      fg.addColorStop(0, 'rgba(0,0,0,0)')
      fg.addColorStop(0.5, r() < 0.5 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.14)')
      fg.addColorStop(1, 'rgba(0,0,0,0)')
      cx.fillStyle = fg
      cx.fillRect(0, y0 - 40, w, 80)
    }
    // Seams and a pocket in contrast stitching.
    cx.strokeStyle = 'rgba(214,163,90,.75)'
    cx.lineWidth = 1.5
    cx.setLineDash([4, 3])
    cx.strokeRect(w * 0.2, h * 0.3, w * 0.25, h * 0.18)
    cx.beginPath()
    cx.moveTo(w * 0.5, h * 0.18)
    cx.lineTo(w * 0.5, h * 0.78)
    cx.stroke()
    cx.restore()
    cx.setLineDash([])
    cx.fillStyle = i === 1 ? '#ffffff' : '#111111'
    cx.textAlign = 'center'
    cx.font = `600 ${w * 0.11}px "Manrope Variable", Arial, sans-serif`
    cx.fillText('Calvin Klein', w / 2, h * 0.1)
    cx.font = `500 ${w * 0.045}px "Manrope Variable", Arial, sans-serif`
    cx.fillText(['CALVIN KLEIN JEANS · 90s DENIM', 'MODERN COTTON · NEW SEASON', 'THE ARCHIVE COLLECTION'][i], w / 2, h * 0.88)
  }
  const screenSet = (w: number, h: number) => {
    const t = k.tex.painted(w, h, campaign(0))
    const mat = std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.85, roughness: 0.3 }, 0.1)
    glows.push(mat)
    let n = 0
    return {
      mat,
      next: () => {
        n = (n + 1) % 3
        const img = (t.image as HTMLCanvasElement)
        campaign(n)(img.getContext('2d')!, img.width, img.height)
        t.needsUpdate = true
      },
    }
  }
  {
    // The lightbox just inside the glass, facing the gallery; plain white behind.
    const lb = at(g, FX - 0.45, Y, 9.75, PI / 2)
    k.box(lb, 1.12, 0.06, 0.32, M.white, 0, 0.03, 0)
    k.box(lb, 1.12, 2.4, 0.08, M.blackMatte, 0, 1.26, 0)
    const sc = screenSet(512, 1100)
    const bt = button(lb, 'lightbox', 'Campaign lightbox', 'Show the next campaign', 0, 1.3, 0.041, sc.next, 'ck')
    mesh(bt, new PlaneGeometry(1.04, 2.24), sc.mat, 0, 0, 0, false)
    k.box(lb, 1.12, 2.4, 0.005, M.white, 0, 1.26, -0.043)
    info(s, lb, { title: 'Campaign Lightbox', kind: 'Window display', body: 'The season\'s campaign, backlit and facing the gallery. Tap it to step through the campaigns.', specs: ['1.04 × 2.24 m LED lightbox', 'On the screens switch'] }, 0.01)
    // The screen high on the north wall.
    const tv = at(g, -8.9, Y + 2.45, ZN - 0.06, PI)
    k.box(tv, 1.24, 0.71, 0.04, M.black, 0, 0, 0)
    const ts = screenSet(1024, 576)
    const tb = button(tv, 'screen', 'Campaign screen', 'Show the next film', 0, 0, 0.021, ts.next, 'ck')
    mesh(tb, new PlaneGeometry(1.2, 0.675), ts.mat, 0, 0, 0, false)
  }

  /* ---------- the black plinths: bags and accessories; the torso in the corner ---------- */
  {
    const plinth = (x: number, z: number, w: number, d: number, h: number) => {
      const p = at(g, x, Y, z, 0)
      k.box(p, w, h, d, M.black, 0, h / 2, 0)
      e.shade.rect(x, Y + 0.012, z, w + 0.1, d + 0.1, 0, 0.45)
      return p
    }
    const p1 = plinth(-11.0, 11.0, 1.2, 0.6, 0.42)
    const bags = at(p1, 0, 0.42, 0)
    bag(s, bags, 'tote', f.calf('#141414', 22), -0.32, 0, 0, 0.2, { metal: lux.steel })
    bag(s, bags, 'bucket', f.calf('#e9e6e0', 23), 0.1, 0, 0.05, -0.3, { metal: lux.steel })
    belt(s, bags, f.calf('#151515', 24), 0.42, 0, -0.1, lux.steel)
    info(s, bags, { title: 'CK Must Tote', kind: 'Bags · Calvin Klein', body: 'A structured tote in smooth leather with the monogram plate, and the soft bucket bag beside it.', specs: ['Leather', '34 × 28 × 13 cm'], choices: { label: 'Bag', options: ['CK Must Tote · Black', 'Bucket Bag · Ecru'] }, action: { label: 'Add to bag', run: (q) => (q ? (bagItems.push({ name: q, size: 'One size', price: q.startsWith('CK') ? 9999 : 8999 }), `Added ${q}.`) : 'Choose a bag first.') } }, 0.01)
    const p2 = plinth(-12.6, 11.2, 0.8, 0.5, 0.28)
    const caps = at(p2, 0, 0.28, 0)
    cap(s, caps, f.cotton('#141414'), -0.18, 0, 0, 0.3)
    cap(s, caps, f.cotton('#f2f1ee'), 0.18, 0, 0, -0.3)
    info(s, caps, { title: 'Monogram Cap', kind: 'Accessories · Calvin Klein', body: 'A six-panel cotton cap with the embroidered monogram.', specs: ['One size, adjustable', rupees(3499)], choices: { label: 'Colour', options: ['Black', 'White'] }, action: { label: 'Add to bag', run: addToBag('Monogram Cap', 3499) } }, 0.01)
    // The corner display: a black torso on a black plinth before a lit white panel.
    const cx = -15.6
    const cz = 10.9
    const panel = std({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.8 }, 0.05)
    glows.push(panel)
    const pd = at(g, cx, Y, cz, -PI / 4 * 3)
    k.box(pd, 1.2, 2.2, 0.06, panel, 0, 1.4, -0.5)
    k.box(pd, 1.24, 0.06, 0.08, M.black, 0, 2.53, -0.5)
    k.box(pd, 0.8, 0.3, 0.6, M.black, 0, 0.15, 0)
    const torso = live(pd, 'torso', 'ck')
    torso.position.y = 0.3
    const form = (col: string) => {
      const pts = [[0.001, 0.9], [0.02, 0.9], [0.05, 0.8], [0.15, 0.76], [0.16, 0.6], [0.13, 0.4], [0.15, 0.25], [0.11, 0.12], [0.001, 0.12]].map(([a, b]) => new Vector2(a, b))
      const body = mesh(torso, new LatheGeometry(pts, 32), cloth('cotton', col), 0, 0.42, 0)
      body.scale.set(1, 1, 0.62)
      mesh(torso, new CylinderGeometry(0.012, 0.012, 0.55, 10), M.black, 0, 0.27, 0)
      k.cyl(torso, 0.12, 0.14, 0.02, M.black, 0, 0.01, 0, 24)
    }
    form('#151515')
    info(s, torso, { title: 'Ribbed Bodysuit', kind: 'Women · Calvin Klein', body: 'A sculpted ribbed-cotton bodysuit with a scoop neck, shown on the torso form.', specs: ['Cotton rib with elastane', rupees(5999)], choices: { label: 'Size', options: ['XS', 'S', 'M', 'L'] }, action: { label: 'Add to bag', run: addToBag('Ribbed Bodysuit', 5999) } }, 0.01)
  }

  /* ---------- the fitting rooms behind the back wall ---------- */
  {
    const z0 = ZS
    const z1 = 8.5
    // The partition, the wordmark over the doors.
    const n = 3
    const cw = (z1 - z0) / n
    const dw = 0.8
    for (let i = 0; i < n; i++) {
      const za = z0 + i * cw
      const dz0 = za + (cw - dw) / 2
      const dz1 = dz0 + dw
      box(s, XF - 0.05, XF + 0.05, Y, Y + CEIL, za, dz0, M.wall)
      box(s, XF - 0.05, XF + 0.05, Y, Y + CEIL, dz1, za + cw, M.wall)
      box(s, XF - 0.05, XF + 0.05, Y + 2.2, Y + CEIL, dz0, dz1, M.wall)
      // Cubicle walls between them, a bench, hooks, a mirror and a light.
      if (i > 0) box(s, XW + 0.07, XF - 0.05, Y, Y + CEIL, za - 0.03, za + 0.03, M.wall)
      const cub = at(g, (XW + XF) / 2, Y, za + cw / 2, 0)
      k.box(cub, 0.4, 0.05, cw - 0.2, M.oak, -0.62, 0.46, 0)
      for (const zz of [-0.4, 0.4]) k.box(cub, 0.04, 0.46, 0.04, M.white, -0.62, 0.23, zz)
      k.box(cub, 0.02, 1.6, 0.6, M.mirror, -0.86, 1.1, 0)
      for (const zz of [-0.15, 0.15]) k.cyl(cub, 0.008, 0.008, 0.06, M.chrome, -0.85, 1.75, zz, 8).rotation.z = PI / 2
      lamp(s, (XW + XF) / 2, Y + 3.0, za + cw / 2, 1.5, 2.5)
      // The door: white lacquer, a slim chrome pull, opening into the store.
      const d = new Group()
      d.name = `door_ck_fit_${i}`
      d.userData.label = `Fitting room ${i + 1}`
      d.userData.openAngle = -1.6
      d.position.set(XF + 0.055, Y, dz0 + 0.01)
      d.rotation.y = -PI / 2
      g.add(d)
      k.box(d, dw - 0.02, 2.18, 0.035, M.white, (dw - 0.02) / 2, 1.1, 0).userData.front = true
      k.box(d, 0.015, 0.5, 0.02, M.chrome, dw - 0.09, 1.05, 0.03)
    }
    // The wordmark in grey letters over the doors.
    const wt = k.tex.painted(1024, 160, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#8f9193'
      cx.textAlign = 'center'
      cx.textBaseline = 'middle'
      cx.font = `600 ${h * 0.62}px "Manrope Variable", "Helvetica Neue", Arial, sans-serif`
      cx.fillText('Calvin Klein', w / 2, h * 0.52)
    })
    decal(g, std({ map: wt, transparent: true, alphaTest: 0.3, roughness: 0.5 }, 0.2), 2.4, 0.375, XF + 0.052, Y + 2.85, (z0 + z1) / 2, PI / 2)
    const plaque = at(g, XF + 0.06, Y + 2.35, z0 + cw * 0.5 - 0.62, PI / 2)
    k.box(plaque, 0.24, 0.08, 0.01, M.black, 0, 0, 0)
    info(s, plaque, { title: 'Fitting Rooms', kind: 'Try on', body: 'Three rooms, each with a bench, hooks, a full-length mirror and soft light. Take up to six pieces in; ask for another size and we bring it to the door.', specs: ['3 rooms', 'Up to 6 pieces'], action: { label: 'Ask for a size at the door', run: () => 'A stylist is on the way to the fitting rooms with your next size.' } }, 0.03)
    // The tall mirror on the wall beside the rooms.
    const mr = at(g, XF + 0.3, Y, 8.85, PI / 2)
    k.box(mr, 0.62, 2.1, 0.03, M.black, 0, 1.1, -0.2)
    mesh(mr, new PlaneGeometry(0.56, 2.04), M.mirror, 0, 1.1, -0.184, false)
    info(s, mr, { title: 'Mirror', kind: 'Full-length mirror', body: 'A full-length mirror in a slim black frame, by the fitting rooms.', specs: ['0.6 × 2.1 m'] }, 0.01)
  }

  /* ---------- the cash desk by the door, north side ---------- */
  {
    const x0 = -9.9
    const x1 = -7.9
    const z0 = 11.85
    const z1 = 12.45
    k.box(g, x1 - x0, 0.95, z1 - z0, M.white, (x0 + x1) / 2, Y + 0.475, (z0 + z1) / 2)
    k.box(g, x1 - x0 + 0.04, 0.04, z1 - z0 + 0.04, M.oak, (x0 + x1) / 2, Y + 0.97, (z0 + z1) / 2)
    const wt = k.tex.painted(512, 96, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#111'
      cx.textAlign = 'center'
      cx.textBaseline = 'middle'
      cx.font = `600 ${h * 0.6}px "Manrope Variable", Arial, sans-serif`
      cx.fillText('Calvin Klein', w / 2, h * 0.52)
    })
    decal(g, std({ map: wt, transparent: true, alphaTest: 0.3 }, 0.1), 0.9, 0.17, (x0 + x1) / 2, Y + 0.6, z0 - 0.002, PI)
    const scr = k.tex.painted(384, 240, (cx, w, h) => {
      cx.fillStyle = '#ffffff'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#111'
      cx.font = '600 24px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Calvin Klein', 16, 36)
      cx.font = '500 18px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Tap to see your bag and pay', 16, h * 0.6)
    })
    const sm = std({ map: scr, emissiveMap: scr, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.3 }, 0.1)
    glows.push(sm)
    const mon = at(g, (x0 + x1) / 2 - 0.4, Y + 0.99, (z0 + z1) / 2, PI)
    k.cyl(mon, 0.07, 0.08, 0.012, M.steel, 0, 0.006, 0, 24)
    k.cyl(mon, 0.012, 0.012, 0.22, M.steel, 0, 0.11, 0, 10)
    const head = at(mon, 0, 0.3, 0)
    head.rotation.x = -0.3
    k.box(head, 0.36, 0.24, 0.02, M.black, 0, 0, 0)
    const pay = () => {
      const total = bagItems.reduce((a, l) => a + l.price, 0)
      show({
        title: bagItems.length ? `Your bag · ${bagItems.length}` : 'Cash Desk', kind: 'Calvin Klein · Checkout',
        body: bagItems.length ? 'Pay by card, UPI or cash; alterations to trousers are free.' : 'Your bag is empty: tap any piece, choose your size and add it.',
        specs: bagItems.length ? [...bagItems.map((l) => `${l.name} · ${l.size} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Free hemming', 'Exchanges within 30 days'],
        action: bagItems.length ? { label: `Pay ${rupees(total)}`, run: () => { bagItems.length = 0; return `Paid ${rupees(total)}. Your pieces are being folded into a Calvin Klein bag. Thank you!` } } : undefined,
      })
    }
    const b = button(head, 'till', 'Customer screen', 'See your bag and pay', 0, 0, 0.0105, pay, 'ck')
    mesh(b, new PlaneGeometry(0.34, 0.22), sm, 0, 0, 0, false)
    const term = at(g, (x0 + x1) / 2 + 0.3, Y + 0.99, z0 + 0.12, PI)
    const tb = button(term, 'pay', 'Card terminal', 'Pay', 0, 0.03, 0, pay, 'ck')
    k.soft(tb, 0.08, 0.03, 0.15, 0.01, M.black, 0, 0, 0).rotation.x = -0.3
    // Paper bags, white with black letters.
    for (let i = 0; i < 2; i++) {
      const pb = at(g, (x0 + x1) / 2 + 0.75 - i * 0.12, Y + 0.99, (z0 + z1) / 2 + 0.08, PI + i * 0.2)
      k.box(pb, 0.26, 0.3, 0.1, M.white, 0, 0.15, 0)
      decal(pb, std({ map: wt, transparent: true, alphaTest: 0.3 }, 0.1), 0.2, 0.04, 0, 0.2, 0.051)
    }
    // Two drawers on the staff side.
    for (let i = 0; i < 2; i++) {
      const d = new Group()
      d.name = `drawer_ck_desk_${i}`
      d.userData.label = 'Drawer'
      d.userData.slide = [0, 0, 0.3]
      d.position.set(x0 + 0.5 + i * 1.0, Y + 0.8, z1 + 0.002)
      g.add(d)
      k.box(d, 0.9, 0.18, 0.018, M.white, 0, 0, 0).userData.front = true
      k.box(d, 0.2, 0.006, 0.01, M.chrome, 0, 0.06, 0.012)
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, 0.86, 0.006, 0.44, M.white, 0, -0.08, -0.23, false)
      for (let j = 0; j < 5; j++) k.box(c, 0.12, 0.01, 0.08, M.black, -0.3 + j * 0.15, -0.07, -0.2, false)
    }
    e.shade.rect((x0 + x1) / 2, Y + 0.012, (z0 + z1) / 2, x1 - x0 + 0.1, z1 - z0 + 0.1, 0, 0.4)
  }

  /* ---------- the shopfront: pale grey fascia, white letters, glass, an open entrance ---------- */
  {
    const glassTop = Y + e.glass
    const fz0 = 4.5
    const fz1 = 10.45
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, fz0, fz1, e.m.wallPaint)
    mbox(g, 0.14, e.ceiling - e.glass, fz1 - fz0, M.fascia, FX + 0.07, (glassTop + Y + e.ceiling) / 2, (fz0 + fz1) / 2)
    const lt = k.tex.painted(1600, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#ffffff'
      cx.shadowColor = 'rgba(255,255,255,.6)'
      cx.shadowBlur = 10
      cx.textAlign = 'center'
      cx.textBaseline = 'middle'
      cx.font = `600 ${h * 0.62}px "Manrope Variable", "Helvetica Neue", Arial, sans-serif`
      cx.fillText('Calvin Klein', w / 2, h * 0.52)
    })
    const lm = std({ map: lt, emissiveMap: lt, emissive: '#ffffff', emissiveIntensity: 1.2, transparent: true, depthWrite: false }, 0)
    glows.push(lm)
    decal(g, lm, 3.2, 0.51, FX + 0.142, (glassTop + Y + e.ceiling) / 2, 8.4, PI / 2)
    // Fine silver frames, the glass full height, the entrance open (its shutter in the bulkhead).
    for (const zz of [fz0 + 0.04, DZ0 - 0.02, DZ1 + 0.02, fz1 - 0.04]) box(s, FX - 0.02, FX + 0.02, Y, glassTop, zz - 0.02, zz + 0.02, M.steel)
    box(s, FX - 0.03, FX + 0.03, glassTop - 0.04, glassTop, fz0, fz1, M.steel)
    pane(s, g, FX, fz0 + 0.06, FX, DZ0 - 0.04, Y + 0.01, glassTop - 0.04)
    pane(s, g, FX, DZ1 + 0.04, FX, fz1 - 0.06, Y + 0.01, glassTop - 0.04)
    k.box(g, 0.12, 0.012, DZ1 - DZ0, M.steel, FX, Y + 0.006, (DZ0 + DZ1) / 2, false)
    k.box(g, 0.2, 0.05, DZ1 - DZ0, M.steel, FX, glassTop - 0.025, (DZ0 + DZ1) / 2)
    e.shade.foot(FX + 0.08, fz0, FX + 0.08, fz1, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  for (const m of glows) display.glows.push(m)
  lamp(s, -9.2, Y + 3.0, 7.4, 10, 9)
  lamp(s, -12.4, Y + 3.0, 6.2, 10, 9)
  lamp(s, -12.4, Y + 3.0, 10.4, 10, 9)
  lamp(s, -15.2, Y + 3.0, 9.4, 6, 7)
  {
    const sw = new Group()
    sw.position.set(FX - 0.08, Y + 1.25, 10.9)
    sw.rotation.y = -PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'ck', ['switch', 'switch'], { plate: M.white, rocker: M.white, dark: M.black, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_ck_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_ck_1') o.userData.label = 'Screens & lightbox'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
