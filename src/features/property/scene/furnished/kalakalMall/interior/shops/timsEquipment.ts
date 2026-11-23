import { CanvasTexture, CatmullRomCurve3, CylinderGeometry, Group, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3, type Material, type Mesh, type Object3D } from 'three'
import { useInfoStore } from '../../../../../../../store/info'
import type { Paint } from '../../../textures'
import type { CafeMaterials } from './cafeArt'
import { button, decal, info, lathe, live, play, tube } from './cafe'
import { at, mesh, PI, type Shop } from './kit'
import { fillLeaf, hotCup, onPaid, orderCard, TH_RED, wordmark, type TimsMaterials } from './timsGoods'

/*
 * Tim Hortons' working kit, each piece built facing local +z (the crew's side) with its base at
 * y = 0: the super-automatic espresso machine, the twin coffee brewer over its two thermal
 * servers, the Iced Capp® frozen-drink dispenser with its two bowls and augers, the bean
 * grinder, the tea urn, the till with its customer display, and the pick-up screen that calls
 * the orders. What a crew member would press, presses; each piece explains itself when tapped.
 */

const SANS = '"Manrope Variable", "Inter", "Helvetica Neue", Arial, sans-serif'

export interface Tims {
  s: Shop
  c: CafeMaterials
  t: TimsMaterials
  /** Registers a lit material on the screens-and-signs circuit. */
  lit: <M extends MeshStandardMaterial>(m: M) => M
}

/** A screen: a canvas repainted on demand, lit, on the signs circuit. */
export function screen(x: Tims, w: number, h: number, paint: Paint, glow = 0.8) {
  const tex: CanvasTexture = x.c.canvas(w, h, paint)
  const mat = x.lit(new MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: glow, roughness: 0.25 }))
  mat.userData.interior = true
  const repaint = (p: Paint) => {
    const g = (tex.image as HTMLCanvasElement).getContext('2d')!
    g.clearRect(0, 0, w, h)
    p(g, w, h)
    tex.needsUpdate = true
  }
  return { mat, repaint }
}

const ui = (title: string, lines: string[], accent = TH_RED): Paint => (g, w, h) => {
  g.fillStyle = '#16120f'
  g.fillRect(0, 0, w, h)
  g.fillStyle = accent
  g.fillRect(0, 0, w, h * 0.2)
  g.fillStyle = '#ffffff'
  g.font = `700 ${Math.round(h * 0.11)}px ${SANS}`
  g.textAlign = 'left'
  g.fillText(title, w * 0.06, h * 0.14)
  g.font = `500 ${Math.round(h * 0.085)}px ${SANS}`
  lines.forEach((l, i) => {
    g.fillStyle = i === 0 ? '#ffffff' : 'rgba(255,255,255,.7)'
    g.fillText(l, w * 0.06, h * (0.36 + i * 0.15))
  })
}

/* ---------- the espresso machine ---------- */

/**
 * A super-automatic bean-to-cup machine in black: two bean hoppers under a smoked lid, the
 * crew's touch screen, the coffee spout over the drip tray with a cup on it, a steam wand; the
 * customers' side plain black with the leaf. Brews when its screen is tapped.
 */
export function espresso(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c, t } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  const W = 0.38
  const D = 0.55
  const H = 0.62
  k.soft(g, W, 0.04, D, 0.01, c.rubber, 0, 0.02, 0)
  k.soft(g, W, H - 0.04, D, 0.025, c.blackGloss, 0, 0.04 + (H - 0.04) / 2, 0)
  // Brushed side cheeks and the hopper lid.
  for (const sx of [-1, 1]) k.box(g, 0.004, 0.025, D - 0.1, c.brushed, sx * (W / 2 + 0.001), H - 0.06, -0.02, false)
  k.soft(g, W - 0.04, 0.05, D * 0.55, 0.015, c.smokePlastic, 0, H + 0.02, -0.1)
  for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.06, 0.05, 0.04, 4), c.beans, sx * 0.08, H + 0.01, -0.1, false).rotation.y = PI / 4
  // The recess: back wall, spout head, drip tray and grille.
  const fz = D / 2
  k.box(g, 0.24, 0.27, 0.01, c.blackMatte, 0, 0.18, fz - 0.06)
  k.soft(g, 0.2, 0.05, 0.08, 0.01, c.polished, 0, 0.35, fz - 0.03)
  for (const sx of [-1, 1]) k.cyl(g, 0.007, 0.005, 0.03, c.polished, sx * 0.02, 0.31, fz - 0.01, 12)
  k.soft(g, 0.26, 0.025, 0.14, 0.006, c.polished, 0, 0.055, fz + 0.01)
  for (let i = 0; i < 8; i++) k.box(g, 0.005, 0.003, 0.11, c.blackMatte, -0.09 + i * 0.026, 0.069, fz + 0.01, false)
  // The cup under the spout and what runs into it.
  const cup = hotCup(t, g, 'small', 0, 0.068, fz - 0.01, 0, false)
  void cup
  const flow = live(g, 'flow', 'tims')
  const streams = [-1, 1].map((sx) => mesh(flow, new CylinderGeometry(0.0018, 0.0018, 0.13, 6), c.espresso, sx * 0.02, 0.24, fz - 0.01, false))
  flow.visible = false
  // The crew's screen, above the recess.
  const idle = screen(x, 384, 240, ui('Espresso', ['Latte  ·  Cappuccino', 'Americano  ·  Flat white', 'Tap to brew']))
  const brewing = screen(x, 384, 240, ui('Brewing', ['Double espresso', '18 g · 25 s', 'Grinding, tamping, extracting']))
  const head = at(g, 0, 0.5, fz + 0.002, 0)
  head.rotation.x = -0.12
  k.soft(head, 0.24, 0.15, 0.012, 0.004, c.blackGloss, 0, 0, 0)
  const b = button(head, 'espresso', 'Espresso machine screen', 'Brew a double espresso', 0, 0, 0.007, () => {
    scr.material = brewing.mat
    flow.visible = true
    play({
      dur: 6,
      step: (q) => {
        const on = q > 0.15 && q < 0.85
        flow.visible = on
        for (const st of streams) st.scale.x = st.scale.z = on ? 1 + Math.sin(q * 80) * 0.15 : 1
      },
      done: () => {
        flow.visible = false
        scr.material = idle.mat
      },
    }, head)
  }, 'tims')
  const scr = mesh(b, new PlaneGeometry(0.22, 0.135), idle.mat, 0, 0, 0, false) as Mesh
  // A steam wand at the side.
  tube(g, [W / 2 - 0.04, 0.42, fz - 0.02], [W / 2 - 0.02, 0.2, fz + 0.05], 0.005, c.polished)
  // The customer side: plain black, the leaf in red.
  const leaf = x.c.canvas(256, 256, (cx, w, h) => {
    cx.clearRect(0, 0, w, h)
    fillLeaf(cx, w / 2, h / 2, h * 0.86, TH_RED)
  })
  const lm = new MeshStandardMaterial({ map: leaf, transparent: true, alphaTest: 0.4, roughness: 0.4 })
  lm.userData.interior = true
  decal(g, lm, 0.1, 0.1, 0, 0.42, -D / 2 - 0.002, PI)
  return g
}

/* ---------- the twin brewer ---------- */

/**
 * A twin coffee brewer: a stainless tower with its spray head housing, two brew baskets with
 * handles, two thermal servers under them with sight gauges. Each side brews from its key.
 */
export function brewer(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  const W = 0.66
  const D = 0.48
  // The tower behind, the hood over the baskets, the base plate.
  k.box(g, W, 0.68, 0.18, c.brushed, 0, 0.34, -D / 2 + 0.09)
  k.soft(g, W, 0.12, D, 0.02, c.brushed, 0, 0.62, 0)
  k.box(g, W, 0.02, D, c.brushed, 0, 0.01, 0)
  k.box(g, W - 0.02, 0.1, 0.01, c.blackGloss, 0, 0.62, D / 2 + 0.001, false)
  const lcd = screen(x, 256, 96, ui('Original Blend', ['Ready · 92 °C']))
  decal(g, lcd.mat, 0.18, 0.068, 0, 0.62, D / 2 + 0.007)
  const sides = [-1, 1].map((sx, i) => {
    const cx = sx * W * 0.25
    // The basket: a black funnel slid in under the hood, its handle out front.
    lathe(g, [[0.04, 0], [0.11, 0.1], [0.115, 0.1], [0.045, -0.005]], c.blackMatte, cx, 0.46, 0, 28)
    k.box(g, 0.03, 0.025, 0.16, c.blackMatte, cx, 0.545, D / 2 - 0.02)
    // The thermal server: a stainless body, its handle, a sight gauge, the tap.
    const sv = at(g, cx, 0.02, 0.03, 0)
    lathe(sv, [[0.001, 0], [0.085, 0], [0.09, 0.03], [0.09, 0.34], [0.07, 0.38], [0.001, 0.38]], c.brushed, 0, 0, 0, 28)
    k.box(sv, 0.022, 0.25, 0.04, c.blackMatte, 0, 0.2, -0.1)
    k.box(sv, 0.026, 0.24, 0.006, c.blackGloss, 0, 0.18, 0.092, false)
    const level = live(sv, `level${i}`, 'tims')
    const fill = mesh(level, new PlaneGeometry(0.016, 0.22), c.espresso, 0, 0.18, 0.096, false)
    fill.geometry.translate(0, 0.11, 0)
    fill.position.y = 0.07
    fill.scale.y = 0.35 + i * 0.3
    k.box(sv, 0.05, 0.04, 0.04, c.blackMatte, 0, 0.06, 0.1)
    k.box(sv, 0.012, 0.035, 0.012, c.blackMatte, 0, 0.03, 0.118)
    // Its brew key on the hood face.
    const key = button(g, `brew${i}`, `Brew key (${sx < 0 ? 'left' : 'right'})`, 'Brew a batch', cx, 0.62, D / 2 + 0.007, () => {
      lcd.repaint(ui('Brewing', [`${sx < 0 ? 'Original Blend' : 'Dark Roast'} · 1.9 L`, '4 min left']))
      play({
        dur: 8,
        step: (q) => (fill.scale.y = Math.min(1, 0.15 + q * 0.85)),
        done: () => lcd.repaint(ui('Original Blend', ['Ready · 92 °C', 'Fresh: 0 min'])),
      }, sv)
      fill.scale.y = 0.15
    }, 'tims')
    k.cyl(key, 0.014, 0.014, 0.006, x.t.red, 0, 0, 0.002, 18).rotation.x = PI / 2
    return sv
  })
  void sides
  return g
}

/* ---------- the Iced Capp machine ---------- */

/**
 * The frozen-drink dispenser the Iced Capp® is poured from: two clear bowls of slush on a
 * stainless base, an auger turning in each, a lever tap under each, a drip tray, and the lit
 * lid panels naming the flavours. Tapping a bowl's lever pours: its auger runs and the tap opens.
 */
export function icedCapp(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c, t } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  const W = 0.62
  const D = 0.5
  k.soft(g, W, 0.26, D, 0.02, c.brushed, 0, 0.13, 0)
  k.box(g, W - 0.04, 0.008, 0.1, c.blackGloss, 0, 0.2, D / 2 + 0.001, false)
  // Louvres on the sides.
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) k.box(g, 0.004, 0.008, 0.3, c.blackMatte, sx * (W / 2 + 0.001), 0.05 + i * 0.025, 0, false)
  const drinks: Material[] = [t.iceCapp, t.mochaCapp]
  const names = ['Original Iced Capp®', 'Mocha Iced Capp®']
  for (let i = 0; i < 2; i++) {
    const bx = (i - 0.5) * 0.3
    // The bowl: clear, its slush filling the lower two-thirds.
    k.soft(g, 0.27, 0.36, 0.42, 0.06, t.pet as Material, bx, 0.26 + 0.18, 0)
    k.soft(g, 0.25, 0.24, 0.4, 0.05, drinks[i], bx, 0.26 + 0.125, -0.005)
    // The auger: a white helix on a spindle, turning in the slush.
    const aug = live(g, `auger${i}`, 'tims')
    aug.position.set(bx, 0.36, -0.01)
    const pts: Vector3[] = []
    for (let j = 0; j <= 60; j++) {
      const a = (j / 60) * PI * 8
      pts.push(new Vector3(Math.cos(a) * 0.07, Math.sin(a) * 0.07, -0.17 + (j / 60) * 0.34))
    }
    mesh(aug, new TubeGeometry(new CatmullRomCurve3(pts), 120, 0.006, 6), c.lidWhite, 0, 0, 0, false)
    mesh(aug, new CylinderGeometry(0.008, 0.008, 0.36, 8), c.lidWhite, 0, 0, 0, false).rotation.x = PI / 2
    // The lid: white, a lit panel on its front naming the drink.
    k.soft(g, 0.28, 0.06, 0.43, 0.02, c.lidWhite, bx, 0.65, 0)
    const label = x.c.canvas(256, 96, (cx, w, h) => {
      cx.fillStyle = TH_RED
      cx.fillRect(0, 0, w, h)
      wordmark(cx, w / 2, h * 0.36, h * 0.34, '#ffffff', false)
      cx.fillStyle = '#ffffff'
      cx.textAlign = 'center'
      cx.font = `700 ${Math.round(h * 0.2)}px ${SANS}`
      cx.fillText(i ? 'MOCHA ICED CAPP' : 'ICED CAPP', w / 2, h * 0.86)
    })
    const lm = x.lit(new MeshStandardMaterial({ map: label, emissiveMap: label, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.3 }))
    lm.userData.interior = true
    decal(g, lm, 0.24, 0.09, bx, 0.6, D / 2 - 0.032)
    // The tap: a black body under the bowl's nose, its lever a button.
    k.box(g, 0.06, 0.07, 0.06, c.blackMatte, bx, 0.27, D / 2 - 0.02)
    const lever = new Group()
    lever.position.set(bx, 0.33, D / 2 + 0.02)
    g.add(lever)
    const handle = live(lever, `lever${i}`, 'tims')
    k.box(handle, 0.03, 0.12, 0.02, c.blackGloss, 0, -0.04, 0)
    const press = button(handle, `pour${i}`, `${names[i]} tap`, 'Pour', 0, -0.04, 0.012, () => {
      play({
        dur: 4,
        step: (q, dt) => {
          aug.rotation.z += dt * 9
          handle.rotation.x = q < 0.85 ? -0.45 : -0.45 * (1 - (q - 0.85) / 0.15)
        },
        done: () => (handle.rotation.x = 0),
      }, lever)
    }, 'tims')
    mesh(press, new PlaneGeometry(0.03, 0.1), c.blackGloss, 0, 0, 0, false)
    info(s, aug, {
      title: names[i], kind: 'Frozen beverage bowl',
      body: `${i ? 'Coffee, cream and chocolate' : 'Coffee and cream'}, frozen to a smooth slush at about −3 °C while the auger keeps it moving. Poured into a cup, blended once more and served with a straw. Tap the lever under the bowl to pour.`,
      specs: ['12-litre bowl', 'Auger and freezing cylinder in each bowl', 'Held at −3 °C'],
    })
  }
  k.soft(g, W - 0.04, 0.02, 0.14, 0.006, c.polished, 0, 0.21, D / 2 + 0.06)
  for (let i = 0; i < 10; i++) k.box(g, 0.006, 0.003, 0.11, c.blackMatte, -0.26 + i * 0.058, 0.221, D / 2 + 0.06, false)
  return g
}

/* ---------- the grinder ---------- */

/** A bean grinder: a black body, a steel hopper of beans, the chute and the bag rest. Grinds from its key. */
export function grinder(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  k.soft(g, 0.22, 0.42, 0.3, 0.02, c.blackGloss, 0, 0.21, -0.02)
  lathe(g, [[0.03, 0], [0.11, 0.2], [0.112, 0.21], [0.032, 0.012]], c.smokePlastic, 0, 0.42, -0.03, 24)
  const beans = live(g, 'beans', 'tims')
  const bean = lathe(beans, [[0.001, 0], [0.03, 0], [0.09, 0.15], [0.001, 0.15]], c.beans, 0, 0.43, -0.03, 24, false)
  k.box(g, 0.08, 0.06, 0.08, c.brushed, 0, 0.3, 0.13)
  k.box(g, 0.16, 0.012, 0.16, c.brushed, 0, 0.012, 0.12)
  const key = button(g, 'grind', 'Grinder key', 'Grind', 0.06, 0.38, 0.131, () => {
    play({
      dur: 3,
      step: (q) => {
        g.position.x = px + Math.sin(q * 200) * 0.0008
        bean.scale.y = 1 - q * 0.05
      },
      done: () => (g.position.x = px),
    }, beans)
  }, 'tims')
  k.cyl(key, 0.012, 0.012, 0.006, x.t.red, 0, 0, 0, 16).rotation.x = PI / 2
  return g
}

/* ---------- the tea urn ---------- */

/** The steeped-tea urn: a tall stainless urn with its tap, sight glass and lid. */
export function teaUrn(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c, t } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  lathe(g, [[0.001, 0], [0.11, 0], [0.12, 0.03], [0.12, 0.42], [0.1, 0.45], [0.001, 0.45]], c.brushed, 0, 0, 0, 32)
  lathe(g, [[0.001, 0.45], [0.105, 0.45], [0.06, 0.49], [0.02, 0.5], [0.001, 0.5]], c.polished, 0, 0, 0, 24)
  k.box(g, 0.018, 0.3, 0.008, c.blackGloss, 0, 0.22, 0.12, false)
  k.box(g, 0.012, 0.18, 0.003, t.std({ color: '#7a3c16', roughness: 0.2 }, 0.4), 0, 0.17, 0.125, false)
  k.box(g, 0.05, 0.03, 0.05, c.blackMatte, 0, 0.06, 0.13)
  tube(g, [0, 0.06, 0.15], [0, 0.03, 0.17], 0.008, c.polished)
  return g
}

/* ---------- the till ---------- */

/**
 * The till at the order point: the crew's touch screen on its stand and the customer display on
 * its back, a receipt printer and the card terminal. Either screen opens the order to pay.
 */
export function till(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  k.cyl(g, 0.09, 0.1, 0.02, c.blackMatte, 0, 0.01, 0, 28)
  k.cyl(g, 0.018, 0.018, 0.22, c.brushed, 0, 0.13, -0.02, 16)
  const place = `Floor 1 · ${s.u.name} (${s.u.id})`
  const open = () => useInfoStore.getState().show({ ...orderCard(), place })
  const staff = screen(x, 512, 320, ui('New order', ['Tap to see the order', 'Hot · Iced · Bakery · Food']))
  const cust = screen(x, 384, 240, ui('Welcome', ['Order here', 'Card · UPI · Cash']))
  const head = at(g, 0, 0.3, 0, 0)
  head.rotation.x = -0.35
  k.soft(head, 0.36, 0.25, 0.03, 0.01, c.blackGloss, 0, 0, 0)
  const sb = button(head, 'till', 'Till', 'Open the order', 0, 0, 0.016, open, 'tims')
  mesh(sb, new PlaneGeometry(0.33, 0.215), staff.mat, 0, 0, 0, false)
  const back = at(g, 0, 0.36, -0.07, PI)
  k.soft(back, 0.2, 0.13, 0.02, 0.006, c.blackGloss, 0, 0, 0)
  const cb = button(back, 'pay', 'Customer display', 'See your order and pay', 0, 0, 0.0105, open, 'tims')
  mesh(cb, new PlaneGeometry(0.18, 0.112), cust.mat, 0, 0, 0, false)
  onPaid((no, lines) => {
    const total = lines.reduce((a, l) => a + l.price, 0)
    staff.repaint(ui(`Order T-${no} · Paid`, [...lines.slice(0, 3).map((l) => `${l.name}  ₹${l.price}`), `Total ₹${total}`], '#2f7d4f'))
    cust.repaint(ui('Thank you!', [`Order T-${no}`, `Paid ₹${total}`, 'Collect at pick-up'], '#2f7d4f'))
  })
  // The receipt printer.
  k.soft(g, 0.14, 0.12, 0.18, 0.015, c.blackMatte, 0.27, 0.06, -0.02)
  k.box(g, 0.08, 0.002, 0.06, c.cupPaper, 0.27, 0.125, 0.07, false).rotation.x = -0.4
  return g
}

/* ---------- the pick-up screen ---------- */

/** The landscape screen over the pick-up end: orders being made, and orders ready. */
export function pickupScreen(x: Tims, p: Object3D, px: number, py: number, pz: number, yaw: number) {
  const { s, c } = x
  const { k } = s.e
  const g = at(p, px, py, pz, yaw)
  const making: number[] = [212]
  const ready: number[] = [211, 213]
  const paint: Paint = (cx, w, h) => {
    cx.fillStyle = '#16120f'
    cx.fillRect(0, 0, w, h)
    cx.fillStyle = TH_RED
    cx.fillRect(0, 0, w, h * 0.2)
    wordmark(cx, w * 0.17, h * 0.1, h * 0.12, '#ffffff', false)
    cx.fillStyle = '#ffffff'
    cx.textAlign = 'center'
    cx.font = `700 ${Math.round(h * 0.075)}px ${SANS}`
    cx.fillText('ORDER STATUS', w * 0.66, h * 0.125)
    cx.fillStyle = 'rgba(255,255,255,.12)'
    cx.fillRect(w / 2 - 1, h * 0.26, 2, h * 0.68)
    const col = (title: string, list: number[], x0: number, ink: string) => {
      cx.fillStyle = 'rgba(255,255,255,.65)'
      cx.font = `700 ${Math.round(h * 0.06)}px ${SANS}`
      cx.fillText(title, x0, h * 0.34)
      cx.fillStyle = ink
      cx.font = `800 ${Math.round(h * 0.1)}px ${SANS}`
      list.slice(-4).forEach((n, i) => cx.fillText(`T-${n}`, x0, h * (0.5 + i * 0.13)))
    }
    col('PREPARING', making, w * 0.25, '#f1c27a')
    col('READY', ready, w * 0.75, '#7fd38c')
  }
  const scr = screen(x, 640, 360, paint)
  k.box(g, 0.86, 0.5, 0.04, c.blackGloss, 0, 0, -0.02)
  decal(g, scr.mat, 0.82, 0.46, 0, 0, 0.0012)
  onPaid((no) => {
    making.push(no)
    scr.repaint(paint)
    play({
      dur: 9, step: () => {},
      done: () => {
        making.splice(making.indexOf(no), 1)
        ready.push(no)
        scr.repaint(paint)
      },
    })
  })
  return g
}

/** A small sphere-ended pendant: a slim black cylinder with a lit lens at its foot, on a cable. */
export function slimPendant(x: Tims, p: Object3D, px: number, py: number, pz: number, drop: number, lens: Material) {
  const { s, c } = x
  const { k } = s.e
  const g = at(p, px, py, pz)
  k.cyl(g, 0.0015, 0.0015, drop, c.blackMatte, 0, -drop / 2, 0, 6)
  k.cyl(g, 0.035, 0.035, 0.01, c.blackMatte, 0, -0.005, 0, 20)
  k.cyl(g, 0.028, 0.028, 0.34, c.blackGloss, 0, -drop - 0.17, 0, 24)
  k.cyl(g, 0.022, 0.022, 0.004, lens, 0, -drop - 0.342, 0, 20)
  mesh(g, new SphereGeometry(0.0285, 16, 8, 0, PI * 2, 0, PI / 2), c.blackGloss, 0, -drop, 0, false)
  return g
}
