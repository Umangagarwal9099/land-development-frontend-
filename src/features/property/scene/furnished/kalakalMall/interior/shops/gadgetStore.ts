import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, type Material, type Object3D } from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { appleMaterials, drawLogo, face, ipad, iphone, macbook, slab, watch, type AppleMaterials } from './apple'
import { button, decal, info, tube } from './cafe'
import { trackSpots } from './goods'
import { at, box, flat, lamp, mesh, onCircuit, openShop, pane, PI } from './kit'
import { bravia, budsCase, headphones, liveScreen, psMaterials, type PhoneColour, type Scene } from './psGoods'

/*
 * ELECTRONIC X, unit 2-09: the second floor's gadget store on the east spine, 6.7 m deep and 6.4 m
 * wide. Built from the reference, a black showroom of white-topped tables, seen from the door:
 *
 *   outside   a black fascia, ELECTRONIC in white and the X lit blue; the glass open to the floor
 *   above     an open black ceiling: a grid of black beams, linear LED strips and black track spots
 *   left      the tall digital poster of iPhone 15; two lit ACCESSORIES walls of packs on hooks over
 *             white drawer bases; the beats wall of headphones
 *   ahead     the SAMSUNG wall (QLED and Neo QLED screens over a low counter); a column of gaming
 *             and smart home gear; the SONY wall of BRAVIA screens over its counter of audio
 *   middle    four white-topped black demo tables with lit front panels: iPhone 15 and iPad; the
 *             Galaxy S24 Ultra with laptops; Apple Watch and tablets; the BOSE headphone table
 *   right     the BOSE plinth by the door with its poster; the promotion screen on the wall; the
 *             cash counter at the back
 *   below     polished light grey porcelain
 *
 * Interactive: every device has a card (brand, category, specifications, colours, storage, price,
 * a model to turn) and can be added to the bag; phones and the Galaxy wake and step through their
 * screens, laptops' lids open and close, watches change faces, headphones switch on; the screens
 * step through their demos; the accessories walls and the table and wall drawers open; the cash
 * counter shows the bag and takes payment; two switches by the door work the lights and screens.
 */

const FX = 11.3
const XB = 17.99
const ZS = -9.725
const ZN = -3.475
const DZ0 = -7.7
const DZ1 = -5.5
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const HIT = new MeshBasicMaterial({ visible: false })

const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const bag: { name: string; price: number }[] = []
const add = (name: string, price: number) => {
  bag.push({ name, price })
  return `Added ${name}, ${rupees(price)}. ${bag.length} in your bag: pay at the cash counter.`
}
/** A card with options (storage or kind) priced each, adding the chosen one to the bag. */
function priced(title: string, kind: string, body: string, specs: string[], opts: [string, number][], inspect?: () => Object3D, variants?: EquipmentInfo['variants'], current?: () => string): Omit<EquipmentInfo, 'place'> {
  const lbl = (o: [string, number]) => `${o[0]} · ${rupees(o[1])}`
  return {
    title, kind, body, specs, inspect, variants,
    choices: { label: opts.length > 1 ? 'Option' : 'Price', options: opts.map(lbl) },
    action: { label: 'Add to bag', run: (q) => { const o = opts.find((x) => lbl(x) === q) ?? (opts.length === 1 ? opts[0] : null); return o ? add(`${title}${current ? ` · ${current()}` : ''} · ${o[0]}`, o[1]) : 'Choose an option first.' } },
  }
}

/* ---------- finishes ---------- */

/** Polished light grey porcelain, 600 × 1200 mm: 2.4 × 2.4 m a repeat. */
const porcelain: Paint = (g, w, h) => {
  g.fillStyle = '#c9c7c2'
  g.fillRect(0, 0, w, h)
  const r = rng(71)
  for (let i = 0; i < 90; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 30 + r() * 120
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.07)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  g.fillStyle = 'rgba(70,70,70,.45)'
  for (let i = 0; i <= 2; i++) g.fillRect((i * w) / 2 - 1, 0, 2, h)
  for (let j = 0; j <= 4; j++) g.fillRect(0, (j * h) / 4 - 1, w, 2)
}

/* ---------- the Galaxy S24 Ultra ---------- */

const androidScreen = (kind: 'lock' | 'home' | 'ai', tint: [string, string]): Paint => (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h)
  gr.addColorStop(0, tint[0])
  gr.addColorStop(1, tint[1])
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  // Soft shapes of the wallpaper.
  for (let i = 0; i < 4; i++) {
    const rg = g.createRadialGradient(w * (0.2 + i * 0.22), h * (0.3 + (i % 2) * 0.3), 0, w * (0.2 + i * 0.22), h * (0.3 + (i % 2) * 0.3), w * 0.5)
    rg.addColorStop(0, 'rgba(255,255,255,.25)')
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = rg
    g.fillRect(0, 0, w, h)
  }
  g.fillStyle = '#ffffff'
  g.textAlign = 'center'
  if (kind === 'lock') {
    g.font = `300 ${w * 0.3}px ${SANS}`
    g.fillText('10:24', w / 2, h * 0.25)
    g.font = `500 ${w * 0.055}px ${SANS}`
    g.fillText('Thu, 14 March', w / 2, h * 0.31)
  } else if (kind === 'home') {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
      g.fillStyle = `hsla(${(r * 70 + c * 40) % 360},55%,${55 + (c % 2) * 10}%,.95)`
      g.beginPath()
      g.arc(w * (0.18 + c * 0.21), h * (0.3 + r * 0.11), w * 0.075, 0, PI * 2)
      g.fill()
    }
    g.fillStyle = 'rgba(255,255,255,.85)'
    g.fillRect(w * 0.1, h * 0.12, w * 0.8, h * 0.08)
  } else {
    g.fillStyle = 'rgba(0,0,0,.35)'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffffff'
    g.font = `700 ${w * 0.09}px ${SANS}`
    g.fillText('Galaxy AI', w / 2, h * 0.4)
    g.font = `500 ${w * 0.05}px ${SANS}`
    g.fillText('Circle to Search · Live Translate', w / 2, h * 0.47)
    g.strokeStyle = '#9ad1ff'
    g.lineWidth = w * 0.015
    g.beginPath()
    g.ellipse(w / 2, h * 0.65, w * 0.3, h * 0.08, 0, 0, PI * 2)
    g.stroke()
  }
  // The punch-hole camera.
  g.fillStyle = '#000'
  g.beginPath()
  g.arc(w / 2, h * 0.025, w * 0.022, 0, PI * 2)
  g.fill()
}

/**
 * The Galaxy S24 Ultra: a flat titanium frame with squared corners, a flat 6.8" screen, the
 * matte glass back with four lens rings in a column and the laser AF, the S Pen at its foot.
 * 162.3 × 79 × 8.6 mm, facing +z, centred.
 */
function galaxy(a: AppleMaterials, p: Object3D, colour: string, screen: Material) {
  const g = new Group()
  p.add(g)
  const W = 0.079
  const H = 0.1623
  const T = 0.0086
  mesh(g, slab(W, H, T, 0.006, 0.001), a.body(colour, 0.35, 0.85), 0, 0, 0)
  const back = mesh(g, face(W - 0.0014, H - 0.0014, 0.0055), a.matteGlass(colour), 0, 0, -T / 2 - 0.0001, false)
  back.rotation.y = PI
  mesh(g, face(W - 0.001, H - 0.001, 0.0055), a.glassBlack, 0, 0, T / 2 + 0.0001, false)
  const scr = mesh(g, face(W - 0.003, H - 0.003, 0.0045), screen, 0, 0, T / 2 + 0.0002, false)
  for (let i = 0; i < 4; i++) {
    const y = H / 2 - 0.016 - i * (i === 3 ? 0.0135 : 0.0145)
    const r = i === 3 ? 0.0045 : 0.0065
    const ring = mesh(g, new CylinderGeometry(r + 0.0012, r + 0.0012, 0.0016, 24), a.body(colour, 0.3, 0.9), -W / 2 + 0.017, y, -T / 2 - 0.0008, false)
    ring.rotation.x = PI / 2
    const lens = mesh(g, new CylinderGeometry(r, r, 0.0018, 24), a.glassBlack, -W / 2 + 0.017, y, -T / 2 - 0.0009, false)
    lens.rotation.x = PI / 2
  }
  mesh(g, new CylinderGeometry(0.0022, 0.0022, 0.0006, 12), a.glassBlack, -W / 2 + 0.032, H / 2 - 0.016, -T / 2 - 0.0003, false).rotation.x = PI / 2
  mesh(g, new BoxGeometry(0.006, 0.0014, 0.004), a.glassBlack, W / 2 - 0.016, -H / 2 + 0.0005, 0, false)
  return { g, screen: scr }
}

/* ---------- the store ---------- */

export function buildGadgetStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const a = appleMaterials(e)
  const pm = psMaterials(e)
  const outline = clipped(e, u.rects[0])
  const place = `Floor 2 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const H = e.soffit - Y
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => {
    const m = new MeshStandardMaterial({ envMap: e.m.env, envMapIntensity: reflect, ...p })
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
    floor: std({ map: tex(1024, 1024, porcelain, 2.4), roughness: 0.08 }, 0.95),
    black: std({ color: '#121214', roughness: 0.55 }, 0.25),
    blackGloss: std({ color: '#0e0e10', roughness: 0.15 }, 0.8),
    ceiling: std({ color: '#0b0c0e', roughness: 0.9 }, 0.05),
    white: std({ color: '#f3f3f1', roughness: 0.25 }, 0.6),
    peg: std({ color: '#f5f5f3', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.7 }, 0.05),
    led: std({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 2.2, roughness: 0.4 }, 0),
    blueLed: std({ color: '#5aa0ff', emissive: '#2f7cff', emissiveIntensity: 2.4, roughness: 0.4 }, 0),
    chrome: lux.chrome,
  }
  const display = circuit()
  const glows: MeshStandardMaterial[] = [M.peg, M.led, M.blueLed]
  const spot = onCircuit(s, lux.led as MeshStandardMaterial)
  const lit = (t: ReturnType<typeof tex>, i = 0.85) => {
    const m = std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: i, roughness: 0.3 }, 0.1)
    glows.push(m)
    return m
  }
  const painted = (w: number, h: number, paint: Paint) => k.tex.painted(w, h, paint)
  const label = (text: string, w = 1024, h = 160, ink = '#ffffff', weight = 700, spacing = 0.12) => painted(w, h, (cx, cw, ch) => {
    cx.clearRect(0, 0, cw, ch)
    cx.fillStyle = ink
    cx.textAlign = 'center'
    cx.textBaseline = 'middle'
    cx.font = `${weight} ${ch * 0.55}px ${SANS}`
    const sp = ch * spacing
    const chars = text.split('')
    const tw = chars.reduce((t, c) => t + cx.measureText(c).width, 0) + sp * (chars.length - 1)
    let x = cw / 2 - tw / 2
    cx.textAlign = 'left'
    for (const c of chars) { cx.fillText(c, x, ch * 0.52); x += cx.measureText(c).width + sp }
  })
  const sign = (text: string, x: number, y: number, z: number, yaw: number, w: number, h: number, ink = '#ffffff') => {
    const t = label(text, 1024, Math.round((1024 * h) / w), ink)
    const m = std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 1.1, transparent: true, depthWrite: false }, 0)
    glows.push(m)
    return decal(g, m, w, h, x, y, z, yaw)
  }

  /* ---------- floor, walls, the open black ceiling ---------- */
  flat(g, outline, Y + 0.006, M.floor, false, [], 'gx_floor')
  flat(g, outline, Y + H - 0.05, M.ceiling, true, [], 'gx_ceiling')
  k.box(g, 0.01, H, ZN - ZS, M.black, XB - 0.005, Y + H / 2, (ZS + ZN) / 2)
  k.box(g, XB - FX, H, 0.01, M.black, (FX + XB) / 2, Y + H / 2, ZS + 0.005)
  k.box(g, XB - FX, H, 0.01, M.black, (FX + XB) / 2, Y + H / 2, ZN - 0.005)
  for (let x = 12.2; x < XB; x += 1.1) k.box(g, 0.12, 0.3, ZN - ZS, M.ceiling, x, Y + H - 0.2, (ZS + ZN) / 2)
  for (let z = ZS + 0.5; z < ZN; z += 1.1) k.box(g, XB - FX, 0.22, 0.1, M.ceiling, (FX + XB) / 2, Y + H - 0.16, z)
  mesh(g, new CylinderGeometry(0.22, 0.22, XB - FX - 0.3, 20), M.ceiling, (FX + XB) / 2, Y + H - 0.55, -9.2).rotation.z = PI / 2
  // Linear LED strips hung along the room, track spots between them.
  for (const z of [-8.7, -6.6, -4.5]) {
    k.box(g, XB - FX - 0.6, 0.05, 0.06, M.blackGloss, (FX + XB) / 2 + 0.1, Y + 3.55, z)
    k.box(g, XB - FX - 0.64, 0.004, 0.03, M.led, (FX + XB) / 2 + 0.1, Y + 3.523, z, false)
    for (const x of [12.0, 15.0, 17.5]) k.box(g, 0.003, H - 3.6, 0.003, M.black, x, Y + 3.575 + (H - 3.6) / 2, z, false)
  }
  for (const z of [-7.65, -5.55]) trackSpots(s, g, 11.8, z, 17.4, z, Y + 3.8, 7, spot, PI / 2 * (z < -6.6 ? -1 : 1), 0.55)

  /* ---------- the tall digital poster at the front left ---------- */
  const posterSlides: Paint[] = [
    (cx, w, h) => {
      const gr = cx.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, '#f7c8d8')
      gr.addColorStop(1, '#e98aae')
      cx.fillStyle = gr
      cx.fillRect(0, 0, w, h)
      drawLogo(cx, w * 0.1, h * 0.05, w * 0.07, w * 0.085, '#ffffff')
      cx.fillStyle = '#ffffff'
      cx.font = `600 ${w * 0.11}px ${SANS}`
      cx.fillText('iPhone 15', w * 0.19, h * 0.085)
      // The phone pictured from the back: pink glass, the camera.
      cx.fillStyle = '#f2b3c8'
      cx.beginPath()
      cx.roundRect(w * 0.18, h * 0.3, w * 0.64, h * 0.55, w * 0.1)
      cx.fill()
      cx.fillStyle = '#e8a1b8'
      cx.beginPath()
      cx.roundRect(w * 0.25, h * 0.33, w * 0.26, w * 0.26, w * 0.06)
      cx.fill()
      for (const [dx, dy] of [[0.315, 0.065], [0.445, 0.195]]) {
        cx.fillStyle = '#d68aa4'
        cx.beginPath()
        cx.arc(w * dx, h * 0.33 + w * dy, w * 0.058, 0, PI * 2)
        cx.fill()
        cx.fillStyle = '#1c1216'
        cx.beginPath()
        cx.arc(w * dx, h * 0.33 + w * dy, w * 0.042, 0, PI * 2)
        cx.fill()
      }
      cx.fillStyle = 'rgba(255,255,255,.85)'
      cx.font = `500 ${w * 0.05}px ${SANS}`
      cx.fillText('New camera. New design.', w * 0.1, h * 0.93)
    },
    (cx, w, h) => {
      const gr = cx.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, '#2b2d33')
      gr.addColorStop(1, '#0d0e10')
      cx.fillStyle = gr
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#ffffff'
      cx.font = `700 ${w * 0.1}px ${SANS}`
      cx.fillText('Galaxy S24 Ultra', w * 0.08, h * 0.1)
      cx.font = `500 ${w * 0.05}px ${SANS}`
      cx.fillText('Galaxy AI is here', w * 0.08, h * 0.14)
      cx.fillStyle = '#8d8b88'
      cx.fillRect(w * 0.25, h * 0.3, w * 0.5, h * 0.55)
      for (let i = 0; i < 4; i++) {
        cx.fillStyle = '#121214'
        cx.beginPath()
        cx.arc(w * 0.36, h * 0.36 + i * h * 0.06, w * 0.05, 0, PI * 2)
        cx.fill()
      }
    },
  ]
  {
    const st = at(g, 11.95, Y, ZS + 0.06, 0)
    k.box(st, 0.86, 2.36, 0.06, M.blackGloss, 0, 1.24, 0)
    k.box(st, 0.7, 0.06, 0.3, M.black, 0, 0.03, 0.1)
    const t = painted(512, 1280, posterSlides[0])
    const m = lit(t, 0.9)
    let n = 0
    const b = button(st, 'poster', 'Digital poster', 'Show the next poster', 0, 1.26, 0.031, () => {
      n = (n + 1) % posterSlides.length
      posterSlides[n]((t.image as HTMLCanvasElement).getContext('2d')!, 512, 1280)
      t.needsUpdate = true
    }, 'gx')
    mesh(b, new PlaneGeometry(0.8, 2.0), m, 0, 0, 0, false)
    info(s, st, { title: 'Digital Poster', kind: 'Promotion', body: 'A 2-metre portrait screen showing the season\'s launches. Tap it for the next.', specs: ['2.0 × 0.8 m LED panel', 'On the screens switch'] }, 0.01)
  }

  /* ---------- accessories walls and the beats wall (south) ---------- */
  const packKinds = [
    { name: 'Phone Case', kind: 'Cases', price: 1499, col: '#2c3e70', ink: '#ffffff', note: 'Slim, shock-absorbing cases with raised edges, MagSafe and plain.' },
    { name: 'USB-C Cable 1 m', kind: 'Cables', price: 999, col: '#f2f2f0', ink: '#111111', note: 'Braided USB-C to USB-C cables, 60 W.' },
    { name: '25W Fast Charger', kind: 'Chargers', price: 1799, col: '#1b1b1d', ink: '#ffffff', note: 'USB-C power adapters, 25 to 65 W, GaN.' },
    { name: '10000 mAh Power Bank', kind: 'Power banks', price: 2499, col: '#d9e4f2', ink: '#1b2b4a', note: 'Slim power banks with USB-C in and out, 20 W fast charging.' },
    { name: 'Tempered Glass Guard', kind: 'Screen protection', price: 799, col: '#e9f4ef', ink: '#1a3a2a', note: '9H tempered glass, fitted with an alignment frame.' },
    { name: 'Car Mount', kind: 'Car', price: 1299, col: '#f4e2c8', ink: '#4a2e10', note: 'Magnetic vent and dash mounts.' },
    { name: 'Watch Strap', kind: 'Wearables', price: 1999, col: '#e7d2e6', ink: '#4a1e48', note: 'Sport, loop and leather straps for 41 and 45 mm watches.' },
    { name: 'Wireless Earbuds', kind: 'Audio', price: 3999, col: '#101b2d', ink: '#9ad1ff', note: 'True wireless earbuds with noise cancelling and a charging case.' },
  ]
  const packMats = packKinds.map((pk, i) => std({ map: painted(160, 256, (cx, w, h) => {
    cx.fillStyle = pk.col
    cx.fillRect(0, 0, w, h)
    cx.fillStyle = 'rgba(255,255,255,.9)'
    cx.fillRect(w * 0.12, h * 0.06, w * 0.76, h * 0.12)
    cx.fillStyle = '#111'
    cx.beginPath()
    cx.arc(w / 2, h * 0.12, w * 0.06, 0, PI * 2)
    cx.fill()
    // The product seen through the clear blister.
    cx.fillStyle = i % 2 ? '#ffffff' : 'rgba(255,255,255,.75)'
    cx.beginPath()
    cx.roundRect(w * 0.22, h * 0.26, w * 0.56, h * 0.42, w * 0.08)
    cx.fill()
    cx.fillStyle = pk.ink
    cx.textAlign = 'center'
    cx.font = `700 ${h * 0.07}px ${SANS}`
    cx.fillText(pk.kind.toUpperCase(), w / 2, h * 0.8)
    cx.font = `500 ${h * 0.05}px ${SANS}`
    cx.fillText(pk.name, w / 2, h * 0.88)
  }), roughness: 0.35 }, 0.4))
  const accessoryBay = (x0: number, x1: number, kinds: number[], title: string) => {
    const bg = at(g, (x0 + x1) / 2, Y, ZS + 0.01, 0)
    const w = x1 - x0
    const D = 0.42
    for (const sx of [-1, 1]) k.box(bg, 0.05, 2.65, D, M.blackGloss, sx * (w / 2 - 0.025), 1.325, D / 2)
    k.box(bg, w, 0.28, D, M.blackGloss, 0, 2.51, D / 2)
    k.box(bg, w - 0.1, 1.5, 0.02, M.peg, 0, 1.62, 0.02)
    // The white base with drawers.
    k.box(bg, w - 0.1, 0.85, D - 0.02, M.white, 0, 0.43, D / 2)
    k.box(bg, w - 0.1, 0.004, 0.01, M.led, 0, 0.86, D + 0.002, false)
    for (let i = 0; i < 2; i++) {
      const d = new Group()
      d.name = `drawer_gx_acc_${Math.round(x0 * 10)}_${i}`
      d.userData.label = 'Stock drawer'
      d.userData.slide = [0, 0, 0.32]
      d.position.set(0, 0.2 + i * 0.38, D - 0.008)
      bg.add(d)
      k.box(d, w - 0.12, 0.34, 0.018, M.white, 0, 0, 0.009).userData.front = true
      k.box(d, 0.3, 0.008, 0.01, M.black, 0, 0.12, 0.02)
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, w - 0.16, 0.006, 0.36, M.white, 0, -0.15, -0.18, false)
      for (let j = 0; j < 6; j++) k.box(c, 0.16, 0.04, 0.26, packMats[(j + i) % packMats.length], -w / 2 + 0.2 + j * ((w - 0.4) / 5), -0.125, -0.18, false)
    }
    // The header, lit.
    const hdr = label(title, 1024, 128)
    decal(bg, lit(hdr, 1.2), w * 0.6, (w * 0.6) / 8, 0, 2.51, D + 0.001)
    // Rows of packs on hooks, one card per row.
    const rows = 5
    for (let r = 0; r < rows; r++) {
      const kind = kinds[r % kinds.length]
      const pk = packKinds[kind]
      const row = at(bg, 0, 0.98 + r * 0.29, 0.03)
      const n = Math.floor((w - 0.2) / 0.15)
      for (let i = 0; i < n; i++) {
        const xx = -(w - 0.2) / 2 + 0.075 + i * 0.15
        k.cyl(row, 0.002, 0.002, 0.16, M.chrome, xx, 0.24, 0.08, 6).rotation.x = PI / 2
        const pack = mesh(row, new BoxGeometry(0.1, 0.16, 0.025), [M.white, M.white, M.white, M.white, packMats[kind], M.white] as unknown as Material, xx, 0.14, 0.07)
        void pack
      }
      info(s, row, priced(pk.name, `${pk.kind} · Accessories`, pk.note, ['Genuine and certified accessories', 'Fitting and installation free at the counter'], [['Standard', pk.price], ['Premium', Math.round(pk.price * 1.6)]]), 0.004)
    }
    e.shade.rect((x0 + x1) / 2, Y + 0.012, ZS + D / 2, w, D + 0.1, 0, 0.35)
    return bg
  }
  accessoryBay(12.5, 13.85, [0, 1, 2, 3, 4], 'ACCESSORIES')
  accessoryBay(13.95, 15.3, [5, 6, 7, 0, 2], 'ACCESSORIES')
  {
    // The beats wall: the logo, headphones on pegs in their colours.
    const x0 = 15.4
    const x1 = 16.75
    const bg = at(g, (x0 + x1) / 2, Y, ZS + 0.01, 0)
    const w = x1 - x0
    for (const sx of [-1, 1]) k.box(bg, 0.05, 2.65, 0.42, M.blackGloss, sx * (w / 2 - 0.025), 1.325, 0.21)
    k.box(bg, w, 0.28, 0.42, M.blackGloss, 0, 2.51, 0.21)
    k.box(bg, w - 0.1, 0.85, 0.4, M.black, 0, 0.43, 0.21)
    const bl = painted(512, 128, (cx, cw, ch) => {
      cx.clearRect(0, 0, cw, ch)
      cx.fillStyle = '#e1251b'
      cx.beginPath()
      cx.arc(ch * 0.55, ch / 2, ch * 0.38, 0, PI * 2)
      cx.fill()
      cx.fillStyle = '#ffffff'
      cx.font = `800 ${ch * 0.5}px ${SANS}`
      cx.textBaseline = 'middle'
      cx.textAlign = 'center'
      cx.fillText('b', ch * 0.55, ch * 0.5)
      cx.textAlign = 'left'
      cx.font = `700 ${ch * 0.55}px ${SANS}`
      cx.fillText('beats', ch * 1.05, ch * 0.52)
    })
    decal(bg, lit(bl, 1.1), 0.64, 0.16, 0, 2.51, 0.421)
    const cols: PhoneColour[] = [
      { name: 'Matte Black', body: '#1a1a1c', pad: '#202022', swatch: '#1a1a1c' },
      { name: 'Red', body: '#c22b26', pad: '#2a1a1a', swatch: '#c22b26' },
      { name: 'White', body: '#ecebe7', pad: '#d9d7d1', swatch: '#ecebe7' },
    ]
    for (let r = 0; r < 2; r++) {
      const row = at(bg, 0, 0.95 + r * 0.75, 0.04)
      for (let i = 0; i < 3; i++) headphones(pm, row, -0.42 + i * 0.42, 0, 0, 0, 'xm5', cols[(i + r) % 3], `beats_${r}_${i}`)
      info(s, row, priced('Beats Studio Pro', 'Over-ear headphones · Beats', 'Wireless noise-cancelling headphones with personalised spatial audio and up to 40 hours of battery. Press a power button to switch one on.', ['Active Noise Cancelling and Transparency', 'Up to 40 hours', 'USB-C lossless audio'], [['Studio Pro', 34900]]), 0.008)
    }
    e.shade.rect((x0 + x1) / 2, Y + 0.012, ZS + 0.21, w, 0.5, 0, 0.35)
  }

  /* ---------- the back wall: SAMSUNG, the gear column, SONY ---------- */
  const tvScreens: { show: (sc: Scene) => void; next: () => void }[] = []
  const screenOn = (scr: ReturnType<typeof liveScreen>, start: number) => {
    const scenes: Scene[] = ['home', 'jungle', 'race', 'space']
    let n = start
    scr.show(scenes[n % 4])
    const o = { show: scr.show, next: () => scr.show(scenes[++n % 4]) }
    tvScreens.push(o)
    glows.push(scr.mat as MeshStandardMaterial)
    return o
  }
  const tv = (x: number, y: number, z: number, w: number, brand: 'samsung' | 'sony', i: number) => {
    const scr = liveScreen(pm, 768, 432, 'home', 40 + i, 0.95)
    const ctl = screenOn(scr, i)
    if (brand === 'sony') {
      const t = bravia(pm, g, x, y, z, -PI / 2, w, scr.mat)
      const b = button(t.g, `tv_${i}`, 'Screen', 'Next demo', 0, 0, 0.032, ctl.next, 'gx')
      mesh(b, new PlaneGeometry(w, (w * 9) / 16), HIT, 0, 0, 0, false)
      return t.g
    }
    const tg = at(g, x, y, z, -PI / 2)
    const h = (w * 9) / 16
    mesh(tg, slab(w + 0.01, h + 0.01, 0.028, 0.003, 0.0015), M.blackGloss, 0, 0, 0.014)
    const b = button(tg, `tv_${i}`, 'Screen', 'Next demo', 0, 0, 0.0285, ctl.next, 'gx')
    mesh(b, new PlaneGeometry(w, h), scr.mat, 0, 0, 0, false)
    return tg
  }
  {
    // SAMSUNG: the black wall, the name, QLED and Neo QLED, two 55" screens, a low counter.
    const z0 = -9.55
    const z1 = -6.95
    k.box(g, 0.04, 3.1, z1 - z0, M.black, XB - 0.03, Y + 1.55, (z0 + z1) / 2)
    sign('SAMSUNG', XB - 0.052, Y + 2.88, (z0 + z1) / 2, -PI / 2, 1.3, 0.2)
    const tvs = [[-8.88, 'QLED'], [-7.62, 'Neo QLED']] as const
    tvs.forEach(([z, t], i) => {
      sign(t, XB - 0.052, Y + 2.42, z, -PI / 2, 0.6, 0.12)
      const tg = tv(XB - 0.06, Y + 1.72, z, 1.22, 'samsung', i)
      info(s, tg, priced(`Samsung 55" ${t} 4K TV`, `Television · Samsung`, `A 55-inch ${t} 4K Smart TV with Quantum Dot colour${t === 'Neo QLED' ? ', Mini LED backlighting' : ''} and Tizen. Tap the screen for the next demo.`, ['55-inch 4K UHD, 120 Hz', 'Object Tracking Sound', 'Tizen, Samsung TV Plus'], [[`${t} 55"`, t === 'QLED' ? 64990 : 99990], [`${t} 65"`, t === 'QLED' ? 89990 : 1.34e5]]), 0.01)
    })
    const cnt = at(g, XB - 0.3, Y, (z0 + z1) / 2, -PI / 2)
    k.box(cnt, z1 - z0 - 0.1, 0.62, 0.5, M.black, 0, 0.31, 0)
    k.box(cnt, z1 - z0 - 0.08, 0.03, 0.52, M.white, 0, 0.635, 0)
    // A soundbar and its remote.
    k.soft(cnt, 0.9, 0.06, 0.1, 0.02, M.blackGloss, -0.3, 0.68, 0.05)
    k.box(cnt, 0.04, 0.012, 0.15, M.blackGloss, 0.5, 0.656, 0.05)
    info(s, at(cnt, -0.3, 0.68, 0.05), priced('Samsung Q-Series Soundbar', 'Audio · Samsung', 'A 5.1.2-channel Dolby Atmos soundbar with a wireless subwoofer and Q-Symphony with Samsung TVs.', ['Dolby Atmos, DTS:X', 'Wireless subwoofer'], [['Soundbar', 39990]]), 0.05)
  }
  {
    // A narrow lit column of gaming and smart home gear between the two walls.
    const z0 = -6.85
    const z1 = -6.35
    const cg = at(g, XB - 0.2, Y, (z0 + z1) / 2, -PI / 2)
    // Open shelving: a back panel, two sides and a top, matte black.
    k.box(cg, z1 - z0, 2.6, 0.02, M.black, 0, 1.3, -0.19)
    for (const sx of [-1, 1]) k.box(cg, 0.02, 2.6, 0.4, M.black, sx * ((z1 - z0) / 2 - 0.01), 1.3, 0)
    k.box(cg, z1 - z0, 0.04, 0.4, M.black, 0, 2.6, 0)
    k.box(cg, z1 - z0, 0.55, 0.4, M.black, 0, 0.275, 0)
    for (const h of [0.6, 1.1, 1.6, 2.1]) {
      k.box(cg, z1 - z0 - 0.06, 0.02, 0.34, M.white, 0, h, 0.03)
      k.box(cg, z1 - z0 - 0.08, 0.004, 0.006, M.led, 0, h + 0.36, 0.19, false)
    }
    const items = at(cg, 0, 0, 0.06)
    for (const [i, h] of [0.61, 1.11, 1.61, 2.11].entries()) {
      if (i % 2) budsCase(pm, items, 0, h + 0.01, 0, 0, 'pulse', '#f2f2ee')
      else {
        // A smart speaker: a fabric-covered cylinder with a lit ring.
        k.cyl(items, 0.05, 0.05, 0.12, std({ color: '#3a3d42', roughness: 0.95 }, 0.05), 0, h + 0.07, 0, 28)
        k.cyl(items, 0.05, 0.05, 0.006, M.blueLed, 0, h + 0.13, 0, 28)
      }
    }
    info(s, items, priced('Smart Speakers & Earbuds', 'Smart home · Audio', 'Voice-assistant smart speakers that run your lights, plugs and cameras, and wireless earbuds for gaming.', ['Wi-Fi and Bluetooth', 'Works with Alexa and Google Home'], [['Smart speaker', 4499], ['Gaming earbuds', 8999]]), 0.01)
  }
  {
    // SONY: the black wall, the name, a grid of four BRAVIA screens, the audio counter.
    const z0 = -6.25
    const z1 = -3.65
    k.box(g, 0.04, 3.1, z1 - z0, M.black, XB - 0.03, Y + 1.55, (z0 + z1) / 2)
    sign('SONY', XB - 0.052, Y + 2.88, (z0 + z1) / 2, -PI / 2, 0.9, 0.18)
    let i = 2
    for (const [yy, zz] of [[2.23, -5.6], [2.23, -4.3], [1.45, -5.6], [1.45, -4.3]] as const) {
      const tg = tv(XB - 0.06, Y + yy, zz, 1.18, 'sony', i++)
      info(s, tg, priced('Sony BRAVIA 7', 'Television · Sony', 'A Mini LED 4K TV with the XR processor, XR Triluminos Pro colour and Google TV. Tap the screen for the next demo.', ['4K Mini LED, 120 Hz', 'XR Processor', 'Google TV, Dolby Vision'], [['55"', 1.39e5], ['65"', 1.89e5]]), 0.008)
    }
    const cnt = at(g, XB - 0.3, Y, (z0 + z1) / 2, -PI / 2)
    k.box(cnt, z1 - z0 - 0.1, 0.62, 0.5, M.black, 0, 0.31, 0)
    k.box(cnt, z1 - z0 - 0.08, 0.03, 0.52, M.white, 0, 0.635, 0)
    const sonyCols: PhoneColour[] = [{ name: 'Black', body: '#1c1c1e', pad: '#232326', swatch: '#1c1c1e' }, { name: 'Silver', body: '#d8d5cf', pad: '#cbc6be', swatch: '#d8d5cf' }, { name: 'Midnight Blue', body: '#243350', pad: '#2a3a5a', swatch: '#243350' }]
    const hp = at(cnt, 0, 0.65, 0.05)
    for (let j = 0; j < 3; j++) headphones(pm, hp, -0.8 + j * 0.8, 0, 0, 0, 'xm5', sonyCols[j], `sony_${j}`)
    info(s, hp, priced('Sony WH-1000XM5', 'Noise-cancelling headphones · Sony', 'Sony\'s flagship noise-cancelling headphones, in black, silver and midnight blue. Press a power button to switch one on.', ['Integrated Processor V1 and QN1', 'Up to 30 hours (ANC on)', '250 g'], [['WH-1000XM5', 29990]]), 0.01)
  }

  /* ---------- the demo tables ---------- */
  const panelArt = (title: string, sub: string, bg: [string, string], ink = '#111111'): Paint => (cx, w, h) => {
    const gr = cx.createLinearGradient(0, 0, w, 0)
    gr.addColorStop(0, bg[0])
    gr.addColorStop(1, bg[1])
    cx.fillStyle = gr
    cx.fillRect(0, 0, w, h)
    cx.fillStyle = ink
    cx.font = `600 ${h * 0.16}px ${SANS}`
    cx.fillText(title, w * 0.07, h * 0.36)
    cx.font = `500 ${h * 0.09}px ${SANS}`
    cx.fillText(sub, w * 0.07, h * 0.52)
  }
  /** A demo table: a black body, a white top with a white rim, a lit panel at its front (−x), drawers at its back. */
  const table = (cx: number, cz: number, art: Paint, name: string, cardTitle: string) => {
    const L = 1.2
    const D = 0.8
    const tg = at(g, cx, Y, cz, 0)
    k.box(tg, D - 0.08, 0.06, L - 0.08, M.blackGloss, 0, 0.03, 0)
    k.box(tg, D, 0.78, L, M.blackGloss, 0, 0.45, 0)
    k.box(tg, D + 0.04, 0.05, L + 0.04, M.white, 0, 0.865, 0)
    k.box(tg, D + 0.045, 0.004, L + 0.045, M.led, 0, 0.838, 0, false)
    const t = painted(768, 432, art)
    decal(tg, lit(t, 0.8), L - 0.1, 0.56, -D / 2 - 0.002, 0.45, 0, -PI / 2)
    for (let i = 0; i < 2; i++) {
      const d = new Group()
      d.name = `drawer_gx_${name}_${i}`
      d.userData.label = 'Drawer'
      d.userData.slide = [0.32, 0, 0]
      d.position.set(D / 2 + 0.002, 0.62, -L / 4 + i * (L / 2))
      tg.add(d)
      k.box(d, 0.018, 0.2, L / 2 - 0.04, M.blackGloss, 0, 0, 0).userData.front = true
      k.box(d, 0.01, 0.008, 0.2, M.chrome, 0.012, 0.07, 0)
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, 0.6, 0.006, L / 2 - 0.08, M.white, -0.31, -0.08, 0, false)
      for (let j = 0; j < 3; j++) k.box(c, 0.2, 0.06, 0.12, M.white, -0.3, -0.045, -0.15 + j * 0.15, false)
    }
    e.shade.rect(cx, Y + 0.012, cz, D + 0.1, L + 0.1, 0, 0.45)
    info(s, at(tg, D / 2 - 0.01, 0.45, 0), { title: cardTitle, kind: 'Demo table', body: 'Every device here is live and charging through the table; pick one up and try it. Stock drawers are on the staff side.', specs: ['White solid-surface top, 1.2 × 0.8 m', 'Integrated power and security'] }, 0.05)
    return tg
  }
  const TOP = 0.89
  /** A phone (iPhone or Galaxy) on a security cradle: its screen steps through lock, home and assistant. */
  let pid = 0
  const phoneStand = (par: Object3D, x: number, z: number, yaw: number, kind: 'iphone' | 'galaxy', colour: string, tint: [string, string], card: Omit<EquipmentInfo, 'place'>) => {
    const st = at(par, x, TOP, z, yaw)
    k.cyl(st, 0.032, 0.035, 0.008, M.white, 0, 0.004, 0, 32)
    const cradle = at(st, 0, 0.008, -0.01, 0)
    cradle.rotation.x = -0.42
    k.box(cradle, 0.05, 0.11, 0.006, M.white, 0, 0.055, -0.006)
    const screens = kind === 'iphone'
      ? (['lock', 'home', 'ai'] as const).map((kd) => a.ios(kd, tint, true, true))
      : (['lock', 'home', 'ai'] as const).map((kd) => lit(painted(256, 528, androidScreen(kd, tint)), 0.85))
    const ph = kind === 'iphone' ? iphone(a, cradle, false, colour, screens[0]) : galaxy(a, cradle, colour, screens[0])
    ph.g.position.set(0, (kind === 'iphone' ? 0.1476 : 0.1623) / 2 + 0.004, 0)
    tube(st, [0, 0.01, 0.012], [0, 0.0005, 0.07], 0.0012, a.cable, 6)
    let i = 0
    const b = button(ph.g, `phone_${pid++}`, 'Screen', 'Tap the screen', 0, 0, 0.005, () => {
      i = (i + 1) % screens.length
      ph.screen.material = screens[i]
    }, 'gx')
    b.add(new Mesh(new BoxGeometry(0.07, 0.15, 0.002), HIT))
    info(s, st, card, 0.006)
    return st
  }
  const IPH = [
    { name: 'Pink', hex: '#f2c9d4', tint: ['#ffb3c7', '#b04a72'] as [string, string] },
    { name: 'Blue', hex: '#c7d6e3', tint: ['#a9c8f0', '#2a4a8a'] as [string, string] },
    { name: 'Black', hex: '#3a3b3d', tint: ['#4c4c52', '#0e0e10'] as [string, string] },
    { name: 'Green', hex: '#d3e0c7', tint: ['#c2e0b0', '#3a6a3a'] as [string, string] },
    { name: 'Yellow', hex: '#f1e8b8', tint: ['#f7e7a0', '#a08a2a'] as [string, string] },
  ]
  const iphoneCard = (c: (typeof IPH)[number]) => priced('iPhone 15', 'Smartphone · Apple', `iPhone 15 in ${c.name.toLowerCase()}: colour-infused glass and aluminium, Dynamic Island, a 48MP main camera with 2x Telephoto and USB-C. Tap the screen to wake it and swipe through.`, ['6.1-inch Super Retina XDR', 'A16 Bionic', '48MP Main · 12MP Ultra Wide', '147.6 × 71.6 × 7.8 mm, 171 g'], [['128 GB', 69900], ['256 GB', 79900], ['512 GB', 99900]], () => { const p = new Group(); iphone(a, p, false, c.hex, a.ios('lock', c.tint, true, true)); return p }, undefined, () => c.name)
  const GAL = [
    { name: 'Titanium Gray', hex: '#8d8b88', tint: ['#9aa6b8', '#2b3240'] as [string, string] },
    { name: 'Titanium Black', hex: '#2c2c2e', tint: ['#3a3f4a', '#0b0c10'] as [string, string] },
    { name: 'Titanium Violet', hex: '#6e5f78', tint: ['#b49ad0', '#3a2a5a'] as [string, string] },
    { name: 'Titanium Yellow', hex: '#d8c79a', tint: ['#f0d890', '#7a5a20'] as [string, string] },
  ]
  const galaxyCard = (c: (typeof GAL)[number]) => priced('Galaxy S24 Ultra', 'Smartphone · Samsung', `The Galaxy S24 Ultra in ${c.name.toLowerCase()}: a titanium frame, a flat 6.8-inch display, a 200MP camera with 5x and 3x telephotos, the built-in S Pen and Galaxy AI. Tap the screen to wake it.`, ['6.8-inch QHD+ Dynamic AMOLED 2X, 120 Hz', 'Snapdragon 8 Gen 3 for Galaxy', '200MP · 12MP UW · 50MP 5x · 10MP 3x', '162.3 × 79 × 8.6 mm, 232 g'], [['256 GB', 129999], ['512 GB', 139999], ['1 TB', 159999]], () => { const p = new Group(); galaxy(a, p, c.hex, lit(painted(256, 528, androidScreen('lock', c.tint)))); return p }, undefined, () => c.name)

  // A1: iPhone 15 and iPad.
  {
    const t = table(12.95, -7.95, panelArt('iPhone 15', 'New camera. New design.', ['#f6d2de', '#e9a3bd']), 'a1', 'iPhone Table')
    ;[-0.42, -0.14, 0.14, 0.42].forEach((z, i) => phoneStand(t, -0.26, z, -PI / 2, 'iphone', IPH[i].hex, IPH[i].tint, iphoneCard(IPH[i])))
    ;[-0.42, 0.42].forEach((z, i) => phoneStand(t, 0.26, z, PI / 2, 'iphone', IPH[i + 3].hex, IPH[i + 3].tint, iphoneCard(IPH[(i + 3) % 5])))
    const pad = at(t, 0.15, TOP, 0, PI / 2)
    k.box(pad, 0.12, 0.012, 0.12, M.white, 0, 0.006, 0)
    const pg = at(pad, 0, 0.02, 0)
    pg.rotation.x = -0.35
    const ip = ipad(a, pg, '#c9ccd1', a.ios('home', ['#9ad1ff', '#3a5a9a'], false, false))
    ip.g.position.y = 0.125
    info(s, pad, priced('iPad Air 11-inch', 'Tablet · Apple', 'iPad Air with the M2 chip, a Liquid Retina display, Apple Pencil Pro support and Touch ID.', ['11-inch Liquid Retina', 'M2 chip', 'Wi-Fi or Wi-Fi + Cellular'], [['128 GB Wi-Fi', 59900], ['256 GB Wi-Fi', 69900], ['128 GB Wi-Fi + Cellular', 74900]], () => { const p = new Group(); ipad(a, p, '#c9ccd1', a.ios('home', ['#9ad1ff', '#3a5a9a'], false, false)); return p }), 0.006)
  }
  // A2: Galaxy S24 Ultra and two laptops — the reference's centre table.
  {
    const t = table(12.95, -5.75, panelArt('Galaxy S24 Ultra', 'Galaxy AI is here', ['#f2f3f5', '#c7ccd4']), 'a2', 'Galaxy & Laptop Table')
    ;[-0.42, 0.42].forEach((z, i) => phoneStand(t, -0.26, z, -PI / 2, 'galaxy', GAL[i].hex, GAL[i].tint, galaxyCard(GAL[i])))
    ;[-0.42, 0.42].forEach((z, i) => phoneStand(t, 0.26, z, PI / 2, 'galaxy', GAL[i + 2].hex, GAL[i + 2].tint, galaxyCard(GAL[i + 2])))
    const MACS: [string, string, [string, string]][] = [['Midnight', '#2e3440', ['#3a4a6a', '#0e1220']], ['Silver', '#d6d8db', ['#9ad1ff', '#2a4a8a']]]
    MACS.forEach(([nm, col, tint], i) => {
      const mb = macbook(s, a, t, `gx${i}`, -0.08 + i * 0.16, TOP, -0.15 + i * 0.3, -PI / 2 + (i ? PI : 0), col, a.mac(tint, i ? 'photos' : 'desktop'))
      info(s, mb, priced(`MacBook Air 13-inch · ${nm}`, 'Laptop · Apple', `MacBook Air with M3 in ${nm.toLowerCase()}: 11.3 mm thin, up to 18 hours of battery and a fanless design. Tap the lid to close it, again to open it.`, ['M3 chip, 8-core CPU', '13.6-inch Liquid Retina', '1.24 kg'], [['8 GB · 256 GB', 114900], ['16 GB · 512 GB', 144900]]), 0.006)
    })
  }
  // B1: Apple Watch and tablets.
  {
    const t = table(15.0, -7.95, panelArt('Apple Watch Series 9', 'Smarter. Brighter. Mightier.', ['#1b1c20', '#3a3d46'], '#ffffff'), 'b1', 'Watch & Tablet Table')
    const W9: [string, string, string][] = [['Midnight', '#2a2d33', '#1f2430'], ['Starlight', '#e3dccf', '#ece4d4'], ['Pink', '#f1d3d6', '#e7b7bf'], ['Silver', '#cfd2d6', '#a8c0d8']]
    W9.forEach(([nm, cs, band], i) => {
      const wg = watch(a, t, -0.22, TOP, -0.45 + i * 0.3, -PI / 2, cs, band, a.watch(['#ff9f0a', '#30d158', '#64d2ff', '#ff375f'][i]))
      info(s, wg.g, priced('Apple Watch Series 9', 'Smartwatch · Apple', `Apple Watch Series 9 in ${nm.toLowerCase()} aluminium: the S9 chip, double tap, a 2000-nit display and health sensing.`, ['41 or 45 mm', 'Blood oxygen, ECG, temperature', 'Up to 18 hours'], [['41 mm GPS', 41900], ['45 mm GPS', 44900], ['45 mm GPS + Cellular', 53900]]), 0.005)
    })
    for (const [i, z] of [-0.3, 0.3].entries()) {
      const pad = at(t, 0.18, TOP, z, PI / 2)
      k.box(pad, 0.12, 0.012, 0.12, M.white, 0, 0.006, 0)
      const pg = at(pad, 0, 0.02, 0)
      pg.rotation.x = -0.35
      const ip = ipad(a, pg, i ? '#e3dccf' : '#3a3b3d', a.ios('home', i ? ['#f0c48a', '#9a5a2f'] : ['#7fb0e8', '#264a8f'], false, false))
      ip.g.position.y = 0.125
      info(s, pad, priced('iPad 10.9-inch', 'Tablet · Apple', 'The colourful all-screen iPad with the A14 Bionic and a 12MP landscape front camera.', ['10.9-inch Liquid Retina', 'A14 Bionic', 'USB-C'], [['64 GB Wi-Fi', 34900], ['256 GB Wi-Fi', 49900]]), 0.006)
    }
  }
  // B2: the BOSE headphone table, its sign on a riser.
  {
    const t = table(15.0, -5.75, panelArt('BOSE', 'QuietComfort Ultra', ['#0d0d0f', '#2a2b30'], '#ffffff'), 'b2', 'Bose Table')
    k.box(t, 0.12, 0.2, 1.0, M.blackGloss, 0.28, TOP + 0.1, 0)
    const bt = label('BOSE', 512, 112, '#ffffff', 800, 0.05)
    decal(t, lit(bt, 1.0), 0.32, 0.07, 0.219, TOP + 0.13, 0, -PI / 2)
    const bc: PhoneColour[] = [{ name: 'Black', body: '#1b1b1d', pad: '#242426', swatch: '#1b1b1d' }, { name: 'White Smoke', body: '#e8e6e1', pad: '#d9d6cf', swatch: '#e8e6e1' }, { name: 'Lunar Blue', body: '#2f3b55', pad: '#3a4660', swatch: '#2f3b55' }]
    const hp = at(t, -0.12, TOP, 0, -PI / 2)
    for (let j = 0; j < 3; j++) headphones(pm, hp, -0.36 + j * 0.36, 0, 0, 0, 'xm5', bc[j], `bose_${j}`)
    info(s, hp, priced('Bose QuietComfort Ultra Headphones', 'Noise-cancelling headphones · Bose', 'World-class noise cancellation with Immersive Audio, in black, white smoke and lunar blue. Press a power button to switch one on.', ['CustomTune noise cancelling', 'Immersive Audio', 'Up to 24 hours'], [['QC Ultra Headphones', 35900]]), 0.01)
    const eb = at(t, 0.2, TOP + 0.2, 0, -PI / 2)
    for (let j = 0; j < 3; j++) budsCase(pm, eb, -0.3 + j * 0.3, 0, 0, 0, 'pulse', ['#1b1b1d', '#e8e6e1', '#2f3b55'][j])
    info(s, eb, priced('Bose QuietComfort Ultra Earbuds', 'Earbuds · Bose', 'The noise-cancelling earbuds with Immersive Audio and a charging case.', ['Up to 6 hours, 24 with the case', 'IPX4'], [['QC Ultra Earbuds', 25900]]), 0.008)
  }
  // The BOSE plinth by the door: headphones on top, the poster panel on its front.
  {
    const pz = -4.4
    const px = 12.15
    const pg = at(g, px, Y, pz, 0)
    k.box(pg, 0.6, 1.1, 0.6, M.blackGloss, 0, 0.55, 0)
    k.box(pg, 0.62, 0.03, 0.62, M.white, 0, 1.115, 0)
    const art = painted(512, 512, (cx, w, h) => {
      cx.fillStyle = '#f3f3f1'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#111'
      cx.font = `800 ${h * 0.08}px ${SANS}`
      cx.fillText('BOSE', w * 0.08, h * 0.12)
      // The headphones drawn in silhouette.
      cx.strokeStyle = '#151515'
      cx.lineWidth = w * 0.035
      cx.beginPath()
      cx.arc(w * 0.62, h * 0.55, w * 0.2, PI * 1.05, PI * 1.95)
      cx.stroke()
      cx.fillStyle = '#151515'
      for (const dx of [-0.2, 0.2]) {
        cx.beginPath()
        cx.ellipse(w * (0.62 + dx), h * 0.62, w * 0.06, h * 0.1, 0, 0, PI * 2)
        cx.fill()
      }
      cx.font = `500 ${h * 0.04}px ${SANS}`
      cx.fillText('QuietComfort Ultra', w * 0.08, h * 0.88)
      cx.fillText('Headphones', w * 0.08, h * 0.93)
    })
    decal(pg, lit(art, 0.6), 0.56, 0.56, -0.301, 0.62, 0, -PI / 2)
    const hh = at(pg, 0, 1.13, 0, -PI / 2)
    headphones(pm, hh, 0, 0, 0, 0, 'xm5', { name: 'Black', body: '#1b1b1d', pad: '#242426', swatch: '#1b1b1d' }, 'bose_plinth')
    info(s, pg, priced('Bose QuietComfort Ultra Headphones', 'Noise-cancelling headphones · Bose', 'Try them on: world-class noise cancellation and Immersive Audio.', ['CustomTune noise cancelling', 'Up to 24 hours'], [['QC Ultra Headphones', 35900]]), 0.01)
    e.shade.rect(px, Y + 0.012, pz, 0.7, 0.7, 0, 0.45)
  }

  /* ---------- the promotion screen on the north wall, the cash counter ---------- */
  {
    const st = at(g, 14.3, Y + 2.25, ZN - 0.03, PI)
    k.box(st, 1.66, 0.95, 0.04, M.blackGloss, 0, 0, 0)
    const scr = liveScreen(pm, 1024, 576, 'race', 60, 0.9)
    const ctl = screenOn(scr, 2)
    const b = button(st, 'promo', 'Promotion screen', 'Next', 0, 0, 0.021, ctl.next, 'gx')
    mesh(b, new PlaneGeometry(1.6, 0.9), scr.mat, 0, 0, 0, false)
  }
  {
    const x0 = 16.1
    const x1 = 16.6
    const z0 = -5.0
    const z1 = -3.6
    k.box(g, x1 - x0, 1.0, z1 - z0, M.blackGloss, (x0 + x1) / 2, Y + 0.5, (z0 + z1) / 2)
    k.box(g, x1 - x0 + 0.04, 0.04, z1 - z0 + 0.04, M.white, (x0 + x1) / 2, Y + 1.02, (z0 + z1) / 2)
    k.box(g, 0.004, 0.006, z1 - z0, M.blueLed, x0 - 0.002, Y + 0.97, (z0 + z1) / 2, false)
    const xl = label('ELECTRONIC X', 1024, 128, '#ffffff', 700, 0.12)
    decal(g, lit(xl, 0.9), 0.9, 0.11, x0 - 0.003, Y + 0.6, (z0 + z1) / 2, -PI / 2)
    const pay = () => {
      const total = bag.reduce((t, l) => t + l.price, 0)
      show({
        title: bag.length ? `Your bag · ${bag.length}` : 'Cash Counter', kind: 'ELECTRONIC X · Checkout',
        body: bag.length ? 'Pay by card, UPI or no-cost EMI; devices are set up and data transferred free at the counter.' : 'Your bag is empty: tap any device or accessory and add it.',
        specs: bag.length ? [...bag.map((l) => `${l.name} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['No-cost EMI on cards', 'Free set-up and data transfer', 'Extended warranty plans'],
        choices: bag.length ? { label: 'Pay with', options: ['Card', 'UPI', 'No-cost EMI'] } : undefined,
        action: bag.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const t2 = total; bag.length = 0; return `Paid ${rupees(t2)}${q ? ` by ${q}` : ''}. Your devices are being brought from the stockroom and set up. Thank you!` } } : undefined,
      })
    }
    const mon = at(g, (x0 + x1) / 2, Y + 1.04, z0 + 0.35, -PI / 2)
    k.cyl(mon, 0.06, 0.07, 0.012, M.chrome, 0, 0.006, 0, 24)
    k.cyl(mon, 0.01, 0.01, 0.2, M.chrome, 0, 0.1, 0, 10)
    const head = at(mon, 0, 0.28, 0)
    head.rotation.x = -0.3
    k.box(head, 0.34, 0.22, 0.02, M.blackGloss, 0, 0, 0)
    const st = painted(384, 240, (cx, w, h) => {
      cx.fillStyle = '#0b0c10'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#ffffff'
      cx.font = '700 24px "Manrope Variable", Arial, sans-serif'
      cx.fillText('ELECTRONIC', 16, 40)
      cx.fillStyle = '#4f93ff'
      cx.fillText('X', 180, 40)
      cx.fillStyle = 'rgba(255,255,255,.8)'
      cx.font = '500 18px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Tap to see your bag and pay', 16, h * 0.6)
    })
    const b = button(head, 'till', 'Customer screen', 'See your bag and pay', 0, 0, 0.0105, pay, 'gx')
    mesh(b, new PlaneGeometry(0.32, 0.2), lit(st, 0.7), 0, 0, 0, false)
    const term = at(g, x0 + 0.1, Y + 1.04, z0 + 0.9, -PI / 2)
    const tb = button(term, 'pay', 'Card terminal', 'Pay', 0, 0.03, 0, pay, 'gx')
    k.soft(tb, 0.08, 0.03, 0.15, 0.01, M.black, 0, 0, 0).rotation.x = -0.3
    for (let i = 0; i < 2; i++) {
      const d = new Group()
      d.name = `drawer_gx_counter_${i}`
      d.userData.label = 'Drawer'
      d.userData.slide = [0.3, 0, 0]
      d.position.set(x1 + 0.002, Y + 0.82, z0 + 0.35 + i * 0.7)
      g.add(d)
      k.box(d, 0.018, 0.18, 0.6, M.blackGloss, 0, 0, 0).userData.front = true
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, 0.4, 0.006, 0.56, M.white, -0.21, -0.08, 0, false)
    }
    e.shade.rect((x0 + x1) / 2, Y + 0.012, (z0 + z1) / 2, x1 - x0 + 0.1, z1 - z0 + 0.1, 0, 0.4)
  }

  /* ---------- the shopfront: the black fascia, ELECTRONIC X ---------- */
  {
    const fz0 = -9.8
    const fz1 = -3.4
    const glassTop = Y + e.glass
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, fz0, fz1, e.m.wallPaint)
    k.box(g, 0.14, e.ceiling - e.glass, fz1 - fz0, M.blackGloss, FX - 0.07, (glassTop + Y + e.ceiling) / 2, (fz0 + fz1) / 2)
    const ft = painted(2048, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.textBaseline = 'middle'
      cx.font = `700 ${h * 0.5}px ${SANS}`
      const word = 'ELECTRONIC'
      const sp = h * 0.08
      let x = w * 0.14
      cx.fillStyle = '#ffffff'
      cx.shadowColor = 'rgba(255,255,255,.5)'
      cx.shadowBlur = 8
      for (const c of word) { cx.fillText(c, x, h * 0.52); x += cx.measureText(c).width + sp }
      cx.fillStyle = '#4f93ff'
      cx.shadowColor = 'rgba(70,140,255,.95)'
      cx.shadowBlur = 24
      cx.font = `800 ${h * 0.72}px ${SANS}`
      cx.fillText('X', x + h * 0.25, h * 0.52)
    })
    const fm = std({ map: ft, emissiveMap: ft, emissive: '#ffffff', emissiveIntensity: 1.2, transparent: true, depthWrite: false }, 0)
    glows.push(fm)
    decal(g, fm, 4.8, 0.6, FX - 0.142, (glassTop + Y + e.ceiling) / 2, (fz0 + fz1) / 2, -PI / 2)
    // Glass either side of a wide open entrance.
    for (const zz of [fz0 + 0.04, DZ0 - 0.02, DZ1 + 0.02, fz1 - 0.04]) box(s, FX - 0.02, FX + 0.02, Y, glassTop, zz - 0.02, zz + 0.02, lux.blackSteel)
    box(s, FX - 0.03, FX + 0.03, glassTop - 0.04, glassTop, fz0, fz1, lux.blackSteel)
    pane(s, g, FX, fz0 + 0.06, FX, DZ0 - 0.04, Y + 0.01, glassTop - 0.04)
    pane(s, g, FX, DZ1 + 0.04, FX, fz1 - 0.06, Y + 0.01, glassTop - 0.04)
    k.box(g, 0.2, 0.05, DZ1 - DZ0, M.blackGloss, FX, glassTop - 0.025, (DZ0 + DZ1) / 2)
    k.box(g, 0.12, 0.012, DZ1 - DZ0, lux.steel, FX, Y + 0.006, (DZ0 + DZ1) / 2, false)
    e.shade.foot(FX + 0.08, fz0, FX + 0.08, fz1, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  for (const m of glows) display.glows.push(m)
  lamp(s, 13.0, Y + 3.2, -6.9, 9, 9, '#f4f7ff')
  lamp(s, 15.2, Y + 3.2, -6.9, 9, 9, '#f4f7ff')
  lamp(s, 14.0, Y + 3.2, -8.9, 6, 7, '#f4f7ff')
  lamp(s, 15.6, Y + 3.0, -4.6, 6, 7, '#f4f7ff')
  {
    const sw = new Group()
    sw.position.set(FX + 0.5, Y + 1.25, ZN - 0.012)
    sw.rotation.y = PI
    g.add(sw)
    const plate = switchPlate(k, sw, 'gx', ['switch', 'switch'], { plate: M.blackGloss, rocker: M.blackGloss, dark: M.black, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_gx_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_gx_1') o.userData.label = 'Screens & signs'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
