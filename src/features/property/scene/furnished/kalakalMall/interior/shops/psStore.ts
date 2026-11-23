import { CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, Vector3, type Object3D } from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import type { FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live } from './cafe'
import { trackSpots } from './goods'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf } from './kit'
import {
  alpha7, bravia, budsCase, domePendant, drawPS, dualsense, GAME_LIST, gameCase, headphones, inzone, liveScreen, neon, PAD_COLOURS, portal, ps5, psMaterials, psSign, psvr2, truss,
  ultField, type PadColour, type PhoneColour, type PsMaterials, type Scene,
} from './psGoods'

/*
 * The PlayStation store, unit 1-09: on the first floor's east spine, 6.7 m deep and 6.4 m wide.
 * Built from the reference, a dark showroom lit in blue:
 *
 *   above     an open black ceiling, black box trusses with track spots, blue neon loops (an
 *             ellipse over the long island, a ring over the round one, a long sweep across the
 *             room), three lit PlayStation symbols hung in a row from the door, a cluster of
 *             chrome dome pendants on jointed arms over the long island
 *   ahead     the navy feature wall with the lit PS5 sign over two 85" BRAVIA screens, the long
 *             black demo counter under them edged in blue light: consoles, controllers, games
 *   left      the long stadium-ended island, black with a pale top edged in blue: INZONE monitors
 *             with consoles and controllers, PS5 Pro, PS VR2, PlayStation Portal; the lit
 *             product wall of controllers, headsets and games behind it
 *   right     the round island of DualSense controllers in every colour; the glass showcase of
 *             Sony audio and the Alpha camera, the pay desk
 *   below     polished blue-grey concrete
 *
 * Interactive: every product has a card (price, specifications, a model to turn and zoom, its
 * colours where it has them) and can be added to the bag or to a comparison; the pay desk shows
 * the comparison and takes payment. At the demo stations the console's power button wakes its
 * screen and the controller's PS button steps through the demos; the screens, monitors and
 * Portal respond to taps; headphones and the speaker switch on, the camera takes a picture; the
 * showcase's glass doors and drawers open; two switches work the store lights and the neon,
 * signs and screens.
 */

const FX = 11.3
const BX = 17.97
const ZS = -9.725
const ZN = -3.475
const DZ0 = -7.7
const DZ1 = -5.5
const FZ0 = -9.8
const FZ1 = -3.4
const TOP = 0.92

/* ---------- the catalogue, the bag and the comparison ---------- */

interface Item {
  name: string
  kind: string
  price: number
  body: string
  specs: string[]
  /** Key facts for the comparison. */
  facts: string
}
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const bag: { name: string; price: number }[] = []
const compare: Item[] = []
const paidHooks: (() => void)[] = []

const CAT: Record<string, Item> = {
  ps5: { name: 'PlayStation 5 (Slim)', kind: 'Console', price: 54990, facts: '1 TB SSD · 4K 120 Hz · disc drive', body: 'The PS5 in its slimmer form: an ultra-high-speed 1 TB SSD, ray tracing, 4K output at up to 120 Hz and the Ultra HD Blu-ray drive, with a DualSense wireless controller in the box. Press its power button to wake the screen.', specs: ['Custom AMD Zen 2 CPU, 8 cores; RDNA 2 GPU, 10.3 TFLOPS', '1 TB SSD', 'Ultra HD Blu-ray disc drive', '358 × 96 × 216 mm upright, 3.2 kg', 'Price indicative, incl. GST'] },
  pro: { name: 'PlayStation 5 Pro', kind: 'Console', price: 74990, facts: '2 TB SSD · PSSR upscaling · Wi-Fi 7', body: 'The most powerful PS5: an upgraded GPU with advanced ray tracing and PlayStation Spectral Super Resolution, a 2 TB SSD and Wi-Fi 7. Disc drive sold separately.', specs: ['Upgraded GPU, up to 45% faster rendering', '2 TB SSD', 'Wi-Fi 7', '388 × 89 × 216 mm', 'Price indicative, incl. GST'] },
  pad: { name: 'DualSense Wireless Controller', kind: 'Controller', price: 6390, facts: 'Haptics · adaptive triggers · 12 h', body: 'Haptic feedback, adaptive triggers that push back, a built-in microphone and the touchpad ringed by its light bar. Pick a colour to see it in the store.', specs: ['Haptic feedback and adaptive triggers', 'Built-in microphone and headset jack', 'USB-C, rechargeable battery', '160 × 66 × 106 mm, 280 g'] },
  edge: { name: 'DualSense Edge', kind: 'Pro controller', price: 18990, facts: 'Back buttons · swappable sticks · profiles', body: 'The pro controller: swappable stick modules and caps, two back buttons, trigger-stop sliders and custom profiles, in a hard carrying case.', specs: ['Replaceable stick modules', 'Back buttons and trigger stops', 'Profiles on the Fn buttons', 'Braided USB-C cable, carrying case'] },
  vr2: { name: 'PlayStation VR2', kind: 'Virtual reality', price: 34990, facts: '4K HDR OLED · eye tracking · 110°', body: 'Next-generation VR: 4K HDR OLED displays, eye tracking, headset haptics and the Sense controllers, with a single cable to the PS5.', specs: ['2000 × 2040 OLED per eye, 90/120 Hz', 'Field of view about 110°', 'Eye tracking, headset feedback', 'Price indicative, incl. GST'] },
  portal: { name: 'PlayStation Portal', kind: 'Remote player', price: 18990, facts: '8" LCD · 1080p 60 fps · Wi-Fi', body: 'Play your PS5 over Wi-Fi on an 8-inch 1080p screen, with the DualSense\'s haptics and adaptive triggers in your hands. Tap its screen to wake it.', specs: ['8" LCD, 1920 × 1080, 60 fps', 'Haptics and adaptive triggers', 'Wi-Fi remote play from your PS5'] },
  pulse: { name: 'PULSE Elite Wireless Headset', kind: 'Gaming headset', price: 12990, facts: 'Planar drivers · 30 h · retractable mic', body: 'Planar magnetic drivers for lossless audio over PlayStation Link, a retractable AI noise-rejecting microphone and a charging hanger.', specs: ['Planar magnetic drivers', 'PlayStation Link and Bluetooth', 'Up to 30 hours', 'Retractable boom mic'] },
  explore: { name: 'PULSE Explore Wireless Earbuds', kind: 'Gaming earbuds', price: 18990, facts: 'Planar drivers · 5 h + case', body: 'Planar magnetic drivers in an earbud, hidden mics with AI noise rejection, and a charging case.', specs: ['Planar magnetic drivers', 'PlayStation Link and Bluetooth', '5 hours, 10 more in the case'] },
  xm5: { name: 'Sony WH-1000XM5', kind: 'Noise-cancelling headphones', price: 29990, facts: 'Best-in-class ANC · 30 h · 250 g', body: 'Sony\'s flagship noise-cancelling headphones: eight microphones and two processors, a soft, light fit and 30 hours a charge. Press the power button to switch them on.', specs: ['Integrated Processor V1 and QN1', '30 mm carbon-fibre drivers', 'Up to 30 h (ANC on)', 'About 250 g'] },
  wf: { name: 'Sony WF-1000XM5', kind: 'Noise-cancelling earbuds', price: 24990, facts: 'ANC · 8 h + 16 h case', body: 'Sony\'s smallest, lightest flagship earbuds with industry-leading noise cancelling and High-Resolution Audio Wireless.', specs: ['8.4 mm Dynamic Driver X', 'Up to 8 h + 16 h in the case', 'IPX4'] },
  ult: { name: 'Sony ULT FIELD 1', kind: 'Wireless speaker', price: 12990, facts: 'ULT bass · IP67 · 12 h', body: 'A rugged, compact speaker with the ULT button for deep bass, IP67 dust- and waterproof, shockproof and with a detachable strap. Press its power button to play.', specs: ['ULT button for deep bass', 'IP67, shockproof', 'Up to 12 hours', '650 g'] },
  a7: { name: 'Sony Alpha 7 IV + FE 28-70 mm', kind: 'Full-frame mirrorless camera', price: 242490, facts: '33 MP full frame · 4K 60p', body: 'A 33-megapixel full-frame hybrid camera with real-time eye autofocus and 4K 60p video, with the FE 28-70 mm kit lens. Press the shutter to take a picture.', specs: ['33 MP Exmor R sensor, BIONZ XR', 'Real-time Eye AF for people, animals, birds', '4K 60p 10-bit', 'Body and FE 28-70 mm F3.5-5.6 OSS'] },
  inzone: { name: 'Sony INZONE M9', kind: '27" 4K gaming monitor', price: 89990, facts: '27" 4K IPS · 144 Hz · full-array local dimming', body: 'A 27-inch 4K 144 Hz gaming monitor with full-array local dimming, built for PS5: auto HDR tone mapping and auto genre picture mode.', specs: ['27" 4K IPS, 144 Hz, 1 ms', 'Full-array local dimming, DisplayHDR 600', 'HDMI 2.1 (VRR)'] },
  game: { name: 'PS5 Games', kind: 'Games', price: 4999, facts: 'Disc', body: 'This week\'s favourites on disc. Ask at the desk for the full range.', specs: GAME_LIST },
}

function itemCard(key: string, extra: Partial<EquipmentInfo> = {}): Omit<EquipmentInfo, 'place'> {
  const it = CAT[key]
  return {
    title: it.name, kind: `${it.kind} · ${rupees(it.price)}`, body: it.body, specs: it.specs,
    choices: { label: 'Do', options: ['Add to bag', 'Add to compare'] },
    action: {
      label: 'Confirm',
      run: (pick) => {
        if (pick === 'Add to compare') {
          if (compare.some((c) => c.name === it.name)) return `${it.name} is already in your comparison.`
          compare.push(it)
          if (compare.length > 3) compare.shift()
          return `Comparing ${compare.length}: ${compare.map((c) => c.name).join(' · ')}. See the comparison at the pay desk.`
        }
        bag.push({ name: it.name, price: it.price })
        return `Added ${it.name} (${rupees(it.price)}). ${bag.length} in your bag: pay at the desk.`
      },
    },
    ...extra,
  }
}

function compareCard(): Omit<EquipmentInfo, 'place'> {
  return {
    title: compare.length ? `Comparing ${compare.length}` : 'Compare',
    kind: 'Pay desk · Comparison',
    body: compare.length ? 'Side by side: price and the key facts of what you chose.' : 'Choose "Add to compare" on up to three products, then look here.',
    specs: compare.map((c) => `${c.name} · ${rupees(c.price)} · ${c.facts}`),
    action: compare.length ? { label: 'Clear comparison', run: () => { compare.length = 0; return 'Comparison cleared.' } } : undefined,
  }
}

function payCard(): Omit<EquipmentInfo, 'place'> {
  const total = bag.reduce((a, l) => a + l.price, 0)
  return {
    title: bag.length ? `Your bag · ${bag.length}` : 'Pay Desk',
    kind: 'PlayStation · Checkout',
    body: bag.length ? 'Prices include GST. Pay by card, UPI or EMI; your products are brought from the stockroom.' : 'Your bag is empty. Tap any product and choose "Add to bag".',
    specs: bag.length ? [...bag.map((b) => `${b.name} · ${rupees(b.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Card, UPI and no-cost EMI', 'Trade-in of PS4 consoles'],
    action: bag.length ? { label: `Pay ${rupees(total)}`, run: () => { bag.length = 0; for (const f of paidHooks) f(); return `Paid ${rupees(total)}. Your order is being brought out from the stockroom. Thank you!` } } : undefined,
  }
}

/* ---------- the store ---------- */

export function buildPsStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const pm = psMaterials(e)
  paidHooks.length = 0
  const place = `Floor 1 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const H = e.soffit - Y

  const signs = circuit()
  const glow = <M extends MeshStandardMaterial>(m: M) => (signs.glows.push(m), m)
  for (const m of [pm.neon, pm.neonGlow, pm.signWhite, pm.blueLed, pm.whiteLed]) glow(m as MeshStandardMaterial)
  const spot = onCircuit(s, lux.led as MeshStandardMaterial)

  /* ---------- floor, walls, the open black ceiling ---------- */
  flat(g, rect(FX, BX, ZS, ZN), Y + 0.006, pm.concrete, false, [], 'ps_floor')
  flat(g, rect(FX, BX, ZS, ZN), Y + H - 0.02, pm.blackPaint, true, [], 'ps_ceiling')
  mbox(g, 0.01, H, ZN - ZS, pm.wall, BX - 0.005, Y + H / 2, (ZS + ZN) / 2)
  mbox(g, BX - FX, H, 0.01, pm.wall, (FX + BX) / 2, Y + H / 2, ZS + 0.005)
  mbox(g, BX - FX, H, 0.01, pm.wall, (FX + BX) / 2, Y + H / 2, ZN - 0.005)
  // Services in the dark: a round duct and a cable tray along the room.
  mesh(g, new CylinderGeometry(0.2, 0.2, BX - FX - 0.2, 20), pm.truss, (FX + BX) / 2, Y + H - 0.35, -4.3).rotation.z = PI / 2
  k.box(g, BX - FX - 0.2, 0.06, 0.3, pm.truss, (FX + BX) / 2, Y + H - 0.25, -9.1)
  for (const x of [12.7, 15.0, 17.1]) {
    truss(pm, g, x, Y + 3.95, (ZS + ZN) / 2, PI / 2, ZN - ZS - 0.1)
    for (const z of [ZS + 0.2, ZN - 0.2]) k.box(g, 0.02, H - 4.1, 0.02, pm.truss, x, Y + 4.1 + (H - 4.1) / 2, z)
  }
  trackSpots(s, g, 12.7, -9.3, 12.7, -4.0, Y + 3.78, 5, spot, PI / 2, 0.5)
  trackSpots(s, g, 15.0, -9.3, 15.0, -4.0, Y + 3.78, 5, spot, PI / 2, 0.4)
  trackSpots(s, g, 17.1, -9.3, 17.1, -4.0, Y + 3.78, 4, spot, -PI / 2, 0.5)

  /* ---------- the neon and the hanging signs ---------- */
  {
    const ell = (cx: number, cz: number, rx: number, rz: number, y: number) =>
      Array.from({ length: 24 }, (_, i) => new Vector3(cx + Math.cos((i / 24) * PI * 2) * rx, y, cz + Math.sin((i / 24) * PI * 2) * rz))
    neon(pm, g, ell(14.3, -8.0, 1.75, 0.8, Y + 3.45), true)
    neon(pm, g, ell(13.3, -5.2, 0.95, 0.95, Y + 3.3), true)
    neon(pm, g, [new Vector3(11.6, Y + 3.7, -9.3), new Vector3(13.2, Y + 3.7, -9.1), new Vector3(14.9, Y + 3.62, -7.0), new Vector3(16.0, Y + 3.66, -5.0), new Vector3(16.9, Y + 3.7, -4.0)], false)
    // Hangers: fine cables from the trusses to the loops.
    for (const [x, z, y] of [[12.6, -8.0, 3.45], [16.0, -8.0, 3.45], [13.3, -4.25, 3.3], [13.3, -6.15, 3.3]] as const) k.box(g, 0.003, 3.95 - 0.15 - y, 0.003, pm.truss, x, Y + y + (3.8 - y) / 2, z, false)
    for (const [i, x] of [12.2, 13.35, 14.5].entries()) psSign(pm, g, x, Y + 2.85 + i * 0.12, -8.75, -PI / 2, 0.42 - i * 0.04, 3.95 - 0.15 - (2.85 + i * 0.12) - 0.21)
  }

  /* ---------- the feature wall: navy, the PS5 sign, two BRAVIA screens ---------- */
  const tvs: { show: (sc: Scene) => void; next: () => void }[] = []
  {
    k.box(g, 0.06, 3.9, 5.7, pm.navy, BX - 0.04, Y + 1.95, -6.6)
    k.box(g, 0.012, 0.012, 5.7, pm.blueLed, BX - 0.075, Y + 3.9, -6.6, false)
    const signT = pm.canvas(1600, 320, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.shadowColor = 'rgba(230,240,255,.7)'
      cx.shadowBlur = 14
      drawPS(cx, w * 0.27, h / 2, h * 0.78, '#ffffff')
      cx.fillStyle = '#ffffff'
      cx.font = `300 ${h * 0.68}px "Manrope Variable", Arial, sans-serif`
      cx.textBaseline = 'middle'
      cx.fillText('P S 5', w * 0.38, h * 0.54)
    })
    decal(g, glow(pm.std({ map: signT, emissiveMap: signT, emissive: '#ffffff', emissiveIntensity: 1.6, transparent: true, depthWrite: false }, 0)), 3.0, 0.6, BX - 0.072, Y + 3.25, -6.6, -PI / 2)
    for (const [i, z] of [-7.62, -5.58].entries()) {
      const scr = liveScreen(pm, 1024, 576, 'home', 11 + i, 1.0)
      glow(scr.mat)
      const tv = bravia(pm, g, BX - 0.1, Y + 1.85, z, -PI / 2, 1.88, scr.mat)
      const scenes: Scene[] = ['home', 'jungle', 'race', 'space']
      let n = 0
      const next = () => scr.show(scenes[++n % scenes.length])
      tvs.push({ show: (sc) => { n = scenes.indexOf(sc); scr.show(sc) }, next })
      const tb = button(tv.g, `tv${i}`, 'BRAVIA screen', 'Show the next demo', 0, 0, 0.034, next, 'ps')
      mesh(tb, new PlaneGeometry(1.88, 1.06), new MeshStandardMaterial({ visible: false }), 0, 0, 0, false)
    }
  }

  /* ---------- the demo counter under the screens ---------- */
  {
    const x0 = BX - 0.75
    const z0 = -8.95
    const z1 = -4.25
    k.box(g, BX - x0 - 0.1, TOP - 0.1, z1 - z0, pm.counter, (x0 + BX) / 2 - 0.02, Y + 0.05 + (TOP - 0.1) / 2, (z0 + z1) / 2)
    k.box(g, BX - x0 - 0.16, 0.08, z1 - z0 - 0.06, pm.blackPaint, (x0 + BX) / 2, Y + 0.04, (z0 + z1) / 2)
    k.soft(g, BX - x0 + 0.02, 0.035, z1 - z0 + 0.03, 0.006, pm.counterTop, (x0 + BX) / 2 - 0.02, Y + TOP - 0.0175, (z0 + z1) / 2)
    k.box(g, 0.01, 0.008, z1 - z0, pm.blueLed, x0 - 0.02, Y + TOP - 0.045, (z0 + z1) / 2, false)
    e.shade.rect((x0 + BX) / 2, Y + 0.012, (z0 + z1) / 2, BX - x0 + 0.2, z1 - z0 + 0.1, 0, 0.4)
    // Two demo stations: a console upright at the end, a controller in front of each screen.
    for (const [i, [cz, pz]] of ([[-8.7, -7.62], [-4.5, -5.58]] as const).entries()) {
      const con = ps5(pm, g, BX - 0.35, Y + TOP, cz, -PI / 2, false, `demo${i}`)
      con.setPower((on) => tvs[i].show(on ? 'jungle' : 'home'))
      info(s, con.g, itemCard('ps5'), 0.01)
      const pad = dualsense(pm, g, x0 + 0.2, Y + TOP, pz, -PI / 2 + 0.15, PAD_COLOURS[0])
      // Its PS button steps the screen through the demos.
      const pb = button(pad, `pad${i}`, 'PS button', 'Next demo', 0, 0.033, 0.008, () => tvs[i].next(), 'ps')
      mesh(pb, new CylinderGeometry(0.005, 0.005, 0.002, 16), pm.psBlackMatte, 0, 0, 0, false)
      info(s, pad, itemCard('pad'), 0.008)
    }
    // A rack of this week's games between the stations.
    const rack = at(g, BX - 0.38, Y + TOP, -6.6, -PI / 2)
    k.box(rack, 0.9, 0.02, 0.16, pm.psBlackMatte, 0, 0.01, 0)
    for (let i = 0; i < 6; i++) {
      const c = gameCase(pm, rack, i, -0.36 + i * 0.145, 0.02, 0.02, 0)
      c.rotation.x = -0.12
    }
    info(s, rack, itemCard('game'), 0.01)
  }

  /* ---------- the long island ---------- */
  const stadium = (len: number, w: number) => {
    const r = w / 2
    const sh = new Shape()
    sh.moveTo(-len / 2 + r, -r)
    sh.lineTo(len / 2 - r, -r)
    sh.absarc(len / 2 - r, 0, r, -PI / 2, PI / 2, false)
    sh.lineTo(-len / 2 + r, r)
    sh.absarc(-len / 2 + r, 0, r, PI / 2, PI * 1.5, false)
    return sh
  }
  const island = (cx: number, cz: number, len: number, w: number) => {
    const ig = at(g, cx, Y, cz)
    const body = new ExtrudeGeometry(stadium(len - 0.04, w - 0.04), { depth: TOP - 0.12, bevelEnabled: false, curveSegments: 24 })
    body.rotateX(-PI / 2)
    mesh(ig, body, pm.counter, 0, 0.08, 0)
    const plinth = new ExtrudeGeometry(stadium(len - 0.14, w - 0.14), { depth: 0.08, bevelEnabled: false, curveSegments: 24 })
    plinth.rotateX(-PI / 2)
    mesh(ig, plinth, pm.blackPaint, 0, 0, 0)
    const top = new ExtrudeGeometry(stadium(len, w), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 32 })
    top.rotateX(-PI / 2)
    mesh(ig, top, pm.counterTop, 0, TOP - 0.039, 0)
    // The blue line of light round its lip.
    const ring = stadium(len - 0.03, w - 0.03)
    ring.holes.push(stadium(len - 0.05, w - 0.05))
    const rg = new ShapeGeometry(ring, 32)
    rg.rotateX(PI / 2)
    mesh(ig, rg, pm.blueLed, 0, TOP - 0.042, 0, false)
    e.shade.rect(cx, Y + 0.012, cz, len + 0.1, w + 0.1, 0, 0.45)
    return ig
  }
  {
    const cx = 14.3
    const cz = -8.0
    island(cx, cz, 2.8, 1.0)
    const ty = Y + TOP
    // Two INZONE monitors back to back, each with a console and a controller.
    for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const mx = cx + (i ? 0.55 : -0.55)
      const scr = liveScreen(pm, 768, 432, i ? 'race' : 'space', 21 + i, 0.95)
      glow(scr.mat)
      const mon = inzone(pm, g, mx, ty, cz - side * 0.12, side > 0 ? 0 : PI, scr.mat)
      const scenes: Scene[] = ['space', 'race', 'jungle', 'home']
      let n = i
      const mb = button(mon, `mon${i}`, 'INZONE screen', 'Switch the picture', 0, 0.422, 0.004, () => scr.show(scenes[++n % 4]), 'ps')
      mesh(mb, new PlaneGeometry(0.598, 0.336), new MeshStandardMaterial({ visible: false }), 0, 0, 0, false)
      info(s, mon, itemCard('inzone'), 0.01)
      const pad = dualsense(pm, g, mx + 0.05, ty, cz + side * 0.3, side > 0 ? 0.1 : PI + 0.1, PAD_COLOURS[i ? 1 : 2])
      info(s, pad, itemCard('pad'), 0.008)
    }
    // At the ends: the PS5 Pro and the Edge at one, PS VR2 and Portal at the other.
    const pro = ps5(pm, g, cx + 1.1, ty, cz + 0.12, -PI / 2, true, 'pro')
    info(s, pro.g, itemCard('pro'), 0.01)
    info(s, dualsense(pm, g, cx + 1.12, ty, cz - 0.28, -PI / 2 + 0.3, PAD_COLOURS[0], true), itemCard('edge'), 0.008)
    info(s, psvr2(pm, g, cx - 1.1, ty, cz + 0.05, -PI / 2 - 0.3), itemCard('vr2'), 0.01)
    info(s, portal(pm, g, cx - 0.05, ty, cz + 0.3, 0, 'portal'), itemCard('portal'), 0.008)
    // Chrome dome pendants on jointed arms over it, as the reference.
    const lightMat = glow(pm.std({ color: '#fffaf0', emissive: '#fff4de', emissiveIntensity: 2.0, roughness: 0.4 }, 0))
    for (const [i, dx] of [-1.1, -0.55, 0, 0.55, 1.1].entries()) domePendant(pm, g, cx + dx, Y + 2.45, cz + (i % 2 ? 0.18 : -0.12), 3.8 - 2.45, (i % 2 ? 1 : -1) * 0.5, lightMat)
  }

  /* ---------- the round island of DualSense colours ---------- */
  {
    const cx = 13.3
    const cz = -5.2
    const ig = at(g, cx, Y, cz)
    mesh(ig, new CylinderGeometry(0.6, 0.6, TOP - 0.12, 64), pm.counter, 0, 0.08 + (TOP - 0.12) / 2, 0)
    mesh(ig, new CylinderGeometry(0.55, 0.55, 0.08, 48), pm.blackPaint, 0, 0.04, 0)
    mesh(ig, new CylinderGeometry(0.63, 0.63, 0.035, 64), pm.counterTop, 0, TOP - 0.0175, 0)
    mesh(ig, new CylinderGeometry(0.615, 0.615, 0.006, 64, 1, true), pm.blueLed, 0, TOP - 0.042, 0, false)
    e.shade.rect(cx, Y + 0.012, cz, 1.3, 1.3, 0, 0.45)
    // Six controllers in a ring, each on a small riser, the Portal at the centre.
    PAD_COLOURS.forEach((col, i) => {
      const a = (i / PAD_COLOURS.length) * PI * 2
      const px = cx + Math.cos(a) * 0.42
      const pz = cz + Math.sin(a) * 0.42
      const holder = live(g, `pad_ring_${i}`, 'ps')
      holder.position.set(px, Y + TOP, pz)
      holder.rotation.y = Math.atan2(Math.cos(a), Math.sin(a))
      mesh(holder, new CylinderGeometry(0.075, 0.08, 0.02, 32), pm.psBlackMatte, 0, 0.01, 0)
      let cur = i
      const fill = () => {
        const inner = new Group()
        holder.add(inner)
        const p = dualsense(pm, inner, 0, 0.02, 0, 0, PAD_COLOURS[cur])
        p.rotation.x = -0.25
        p.position.y = 0.035
      }
      fill()
      info(s, holder, itemCard('pad', {
        inspect: () => { const p = new Group(); dualsense(pm, p, 0, 0, 0, 0, PAD_COLOURS[cur]); return p },
        variants: {
          label: 'Colour',
          options: PAD_COLOURS.map((c: PadColour) => ({ name: c.name, swatch: c.swatch })),
          current: () => cur,
          pick: (j) => {
            cur = j
            const old = holder.children.filter((c) => c.type === 'Group')
            for (const o of old) holder.remove(o)
            fill()
          },
        },
      }), 0.006)
      void col
    })
    info(s, portal(pm, g, cx, Y + TOP + 0.06, cz, PI / 2, 'portal2'), itemCard('portal'), 0.008)
    mesh(g, new CylinderGeometry(0.06, 0.07, 0.06, 32), pm.psBlackMatte, cx, Y + TOP + 0.03, cz)
  }

  /* ---------- the lit product wall on the south side ---------- */
  {
    const x0 = 12.1
    const x1 = 16.65
    const dep = 0.34
    const zb = ZS + 0.005
    k.box(g, x1 - x0, 2.4, 0.02, pm.navy, (x0 + x1) / 2, Y + 1.2 + 0.1, zb + 0.01)
    k.box(g, x1 - x0, 0.9, dep, pm.counter, (x0 + x1) / 2, Y + 0.45, zb + dep / 2)
    for (const x of [x0, x1]) k.box(g, 0.04, 2.5, dep, pm.counter, x, Y + 1.25, zb + dep / 2)
    k.box(g, x1 - x0, 0.06, dep, pm.counter, (x0 + x1) / 2, Y + 2.5, zb + dep / 2)
    const levels = [0.92, 1.32, 1.72, 2.12]
    for (const h of levels) {
      k.box(g, x1 - x0 - 0.04, 0.02, dep - 0.04, pm.psBlackMatte, (x0 + x1) / 2, Y + h - 0.01, zb + dep / 2)
      k.box(g, x1 - x0 - 0.06, 0.004, 0.008, pm.whiteLed, (x0 + x1) / 2, Y + h + 0.36, zb + dep - 0.03, false)
    }
    // Drawers in the base, stock behind them.
    for (let i = 0; i < 5; i++) {
      const w = (x1 - x0 - 0.04) / 5
      const dx = x0 + 0.02 + w * (i + 0.5)
      const d = new Group()
      d.name = `drawer_ps_wall_${i}`
      d.userData.label = 'Drawer'
      d.userData.slide = [0, 0, 0.3]
      d.position.set(dx, Y + 0.6, zb + dep + 0.005)
      g.add(d)
      k.box(d, w - 0.008, 0.36, 0.02, pm.counter, 0, 0, 0).userData.front = true
      k.box(d, w * 0.5, 0.008, 0.012, pm.blueLed, 0, 0.17, 0.012, false)
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, w - 0.04, 0.008, 0.28, pm.psBlackMatte, 0, -0.16, -0.15, false)
      for (let j = 0; j < 4; j++) gameCase(pm, c, j + i, -w / 2 + 0.1 + j * (w - 0.16) / 3, -0.155, -0.15, 0).rotation.x = -PI / 2 + 0.01
    }
    const row = (h: number, fill: (p: Object3D) => void, card: Omit<EquipmentInfo, 'place'>, from: number, to: number) => {
      const grp = at(g, (from + to) / 2, Y + h, zb + dep / 2 + 0.02, 0)
      fill(grp)
      info(s, grp, card, 0.01)
    }
    const span = (a: number, b: number) => [x0 + 0.05 + (x1 - x0 - 0.1) * a, x0 + 0.05 + (x1 - x0 - 0.1) * b] as const
    // Shelf 1: controllers in their colours; shelf 2: headsets; shelf 3: games; shelf 4: consoles' boxes.
    {
      const [a, b] = span(0, 1)
      row(0.92, (p) => PAD_COLOURS.forEach((c, i) => { const q = dualsense(pm, p, -1.9 + i * 0.76, 0.0, 0, 0, c); q.rotation.x = -0.9; q.position.y = 0.05 }), itemCard('pad'), a, b)
    }
    {
      const [a, b] = span(0, 0.5)
      row(1.32, (p) => { for (let i = 0; i < 3; i++) headphones(pm, p, -0.7 + i * 0.7, 0, 0, 0, 'pulse', { name: 'White', body: '#f1f1ee', pad: '#7a7d84', swatch: '#fff' }, `pulse${i}`) }, itemCard('pulse'), a, b)
    }
    {
      const [a, b] = span(0.5, 1)
      row(1.32, (p) => { for (let i = 0; i < 3; i++) budsCase(pm, p, -0.6 + i * 0.6, 0, 0, 0, 'pulse', '#f1f1ee') }, itemCard('explore'), a, b)
    }
    {
      const [a, b] = span(0, 1)
      row(1.72, (p) => { for (let i = 0; i < 18; i++) gameCase(pm, p, i, -2.1 + i * 0.245, 0, 0, 0) }, itemCard('game'), a, b)
    }
    {
      const [a, b] = span(0, 1)
      row(2.12, (p) => {
        for (let i = 0; i < 6; i++) {
          const bx = new Mesh(new PlaneGeometry(0.43, 0.3), boxArt(pm, i % 2 === 1))
          bx.position.set(-1.8 + i * 0.72, 0.17, 0.12)
          p.add(bx)
          k.box(p, 0.43, 0.3, 0.12, pm.psWhite, -1.8 + i * 0.72, 0.17, 0.05)
        }
      }, itemCard('ps5'), a, b)
    }
  }

  /* ---------- the glass showcase of Sony audio and the camera, north wall ---------- */
  {
    const x0 = 12.0
    const x1 = 14.6
    const dep = 0.42
    const zb = ZN - 0.005
    const zc = zb - dep / 2
    const len = x1 - x0
    k.box(g, len, 0.9, dep, pm.counter, (x0 + x1) / 2, Y + 0.45, zc)
    k.box(g, len, 0.04, dep, pm.counter, (x0 + x1) / 2, Y + 2.2, zc)
    for (const x of [x0, x1]) k.box(g, 0.04, 2.2, dep, pm.counter, x, Y + 1.1, zc)
    k.box(g, len, 1.3, 0.02, pm.navy, (x0 + x1) / 2, Y + 1.55, zb - 0.01)
    const shelfLed = pm.whiteLed
    for (const h of [0.92, 1.5]) {
      k.box(g, len - 0.06, 0.01, dep - 0.06, pm.glass, (x0 + x1) / 2, Y + h, zc, false)
      k.box(g, len - 0.08, 0.004, 0.008, shelfLed, (x0 + x1) / 2, Y + h + 0.62, zc - dep / 2 + 0.03, false)
    }
    // Four glass doors, hinged at their outer edges.
    for (let i = 0; i < 4; i++) {
      const w = len / 4 - 0.01
      const left = i % 2 === 0
      const hx = left ? x0 + (len / 4) * i + 0.005 : x0 + (len / 4) * (i + 1) - 0.005
      const d = new Group()
      d.name = `door_ps_case_${i}`
      d.userData.label = 'Showcase door'
      d.userData.openAngle = left ? -1.6 : 1.6
      d.position.set(hx, Y + 0.92, zb - dep - 0.005)
      g.add(d)
      const dir = left ? 1 : -1
      k.box(d, w, 1.26, 0.008, pm.glass, (dir * w) / 2, 0.63, 0, false).userData.front = true
      k.box(d, 0.012, 0.25, 0.015, pm.chrome, dir * (w - 0.05), 0.63, -0.012)
    }
    const ty = Y + 0.93
    const ty2 = Y + 1.51
    const xm5Colours: PhoneColour[] = [
      { name: 'Black', body: '#1c1c1e', pad: '#232326', swatch: '#1c1c1e' },
      { name: 'Silver', body: '#d8d5cf', pad: '#cbc6be', swatch: '#d8d5cf' },
      { name: 'Midnight Blue', body: '#243350', pad: '#2a3a5a', swatch: '#243350' },
    ]
    // Lower shelf: XM5 headphones in their colours (one card with variants), the ULT speaker.
    {
      const holder = live(g, 'xm5', 'ps')
      holder.position.set(x0 + 0.45, ty, zc)
      holder.rotation.y = PI
      let cur = 0
      let builds = 0
      const fill = () => {
        const inner = new Group()
        holder.add(inner)
        headphones(pm, inner, 0, 0, 0, 0, 'xm5', xm5Colours[cur], `xm5_${cur}_${++builds}`)
      }
      fill()
      info(s, holder, itemCard('xm5', {
        inspect: () => { const p = new Group(); headphones(pm, p, 0, 0, 0, 0, 'xm5', xm5Colours[cur], 'xm5_i'); return p },
        variants: { label: 'Colour', options: xm5Colours.map((c) => ({ name: c.name, swatch: c.swatch })), current: () => cur, pick: (j) => { cur = j; for (const o of holder.children.filter((c) => c.type === 'Group')) holder.remove(o); fill() } },
      }), 0.01)
      info(s, headphones(pm, g, x0 + 1.05, ty, zc, PI, 'xm5', xm5Colours[1], 'xm5b'), itemCard('xm5', { inspect: () => { const p = new Group(); headphones(pm, p, 0, 0, 0, 0, 'xm5', xm5Colours[1], 'xm5_j'); return p } }), 0.01)
      info(s, ultField(pm, g, x0 + 1.7, ty, zc + 0.02, PI + 0.3, '#1d1e22', 'ult0'), itemCard('ult', { inspect: () => { const p = new Group(); ultField(pm, p, 0, 0, 0, 0, '#1d1e22', 'ult_i'); return p } }), 0.01)
      info(s, ultField(pm, g, x0 + 2.2, ty, zc + 0.02, PI - 0.3, '#c9d3cc', 'ult1'), itemCard('ult', { inspect: () => { const p = new Group(); ultField(pm, p, 0, 0, 0, 0, '#c9d3cc', 'ult_j'); return p } }), 0.01)
    }
    // Upper shelf: the Alpha 7 IV, the earbuds, the Pulse Elite.
    info(s, alpha7(pm, g, x0 + 0.45, ty2, zc, PI, 'a7'), itemCard('a7', { inspect: () => { const p = new Group(); alpha7(pm, p, 0, 0, 0, 0, 'a7_i'); return p } }), 0.01)
    {
      const grp = at(g, x0 + 1.1, ty2, zc, PI)
      for (let i = 0; i < 3; i++) budsCase(pm, grp, -0.12 + i * 0.12, 0, 0, 0, 'xm5', ['#1c1c1e', '#d8d5cf', '#2a2f3a'][i])
      info(s, grp, itemCard('wf', { inspect: () => { const p = new Group(); budsCase(pm, p, 0, 0, 0, 0, 'xm5', '#1c1c1e'); return p } }), 0.01)
    }
    info(s, headphones(pm, g, x0 + 1.85, ty2, zc, PI, 'pulse', { name: 'White', body: '#f1f1ee', pad: '#7a7d84', swatch: '#fff' }, 'pulseC'), itemCard('pulse', { inspect: () => { const p = new Group(); headphones(pm, p, 0, 0, 0, 0, 'pulse', { name: 'White', body: '#f1f1ee', pad: '#7a7d84', swatch: '#fff' }, 'pulse_i'); return p } }), 0.01)
    e.shade.rect((x0 + x1) / 2, Y + 0.012, zc, len, dep + 0.1, 0, 0.4)
  }

  /* ---------- the pay desk ---------- */
  {
    const x0 = 15.0
    const x1 = 16.3
    const z0 = -4.85
    const z1 = -4.25
    k.box(g, x1 - x0, 1.0, z1 - z0, pm.counter, (x0 + x1) / 2, Y + 0.5, (z0 + z1) / 2)
    k.soft(g, x1 - x0 + 0.04, 0.035, z1 - z0 + 0.04, 0.006, pm.counterTop, (x0 + x1) / 2, Y + 1.0, (z0 + z1) / 2)
    k.box(g, x1 - x0, 0.008, 0.01, pm.blueLed, (x0 + x1) / 2, Y + 0.97, z0 - 0.022, false)
    // The PlayStation symbol lit on its front.
    const lt = pm.canvas(256, 224, (cx, w, h) => { cx.clearRect(0, 0, w, h); drawPS(cx, w / 2, h / 2, h * 0.85, '#ffffff') })
    decal(g, glow(pm.std({ map: lt, emissiveMap: lt, emissive: '#ffffff', emissiveIntensity: 1.4, transparent: true, depthWrite: false }, 0)), 0.32, 0.28, (x0 + x1) / 2, Y + 0.55, z0 - 0.002, PI)
    // Two screens facing the customer: pay, and compare.
    const tile = (label: string, sub: string) => pm.canvas(320, 200, (cx, w, h) => {
      cx.fillStyle = '#071330'
      cx.fillRect(0, 0, w, h)
      drawPS(cx, w * 0.12, h * 0.18, h * 0.14, '#ffffff')
      cx.fillStyle = '#ffffff'
      cx.font = '700 34px "Manrope Variable", Arial, sans-serif'
      cx.fillText(label, w * 0.08, h * 0.58)
      cx.fillStyle = 'rgba(255,255,255,.7)'
      cx.font = '500 18px "Manrope Variable", Arial, sans-serif'
      cx.fillText(sub, w * 0.08, h * 0.78)
    })
    for (const [i, [label, sub, open]] of ([['Pay', 'Your bag · card · UPI · EMI', () => show(payCard())], ['Compare', 'Up to three, side by side', () => show(compareCard())]] as const).entries()) {
      const t = tile(label, sub)
      const st = at(g, x0 + 0.35 + i * 0.6, Y + 1.02, z0 + 0.25, PI)
      k.cyl(st, 0.06, 0.065, 0.012, pm.alu, 0, 0.006, 0, 24)
      k.cyl(st, 0.01, 0.01, 0.2, pm.alu, 0, 0.1, 0, 12)
      const head = at(st, 0, 0.26, 0)
      head.rotation.x = -0.3
      k.soft(head, 0.3, 0.2, 0.014, 0.008, pm.psBlack, 0, 0, 0)
      const b = button(head, i ? 'compare' : 'pay', i ? 'Comparison screen' : 'Pay screen', i ? 'See the comparison' : 'Pay for your bag', 0, 0, 0.0075, open, 'ps')
      mesh(b, new PlaneGeometry(0.28, 0.175), glow(pm.std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.2 }, 0.2)), 0, 0, 0, false)
    }
    e.shade.rect((x0 + x1) / 2, Y + 0.012, (z0 + z1) / 2, x1 - x0 + 0.1, z1 - z0 + 0.1, 0, 0.45)
  }

  /* ---------- the shopfront on x = 11.3, the doors at z −7.7 … −5.5 ---------- */
  {
    const frame = lux.blackSteel
    const glassTop = Y + e.glass
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, FZ0, FZ1, e.m.wallPaint)
    mbox(g, 0.13, e.ceiling - e.glass, FZ1 - FZ0, pm.counter, FX - 0.075, (glassTop + Y + e.ceiling) / 2, (FZ0 + FZ1) / 2)
    const fas = pm.canvas(1600, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      drawPS(cx, w * 0.3, h / 2, h * 0.7, '#ffffff')
      cx.fillStyle = '#ffffff'
      cx.font = `600 ${h * 0.3}px "Manrope Variable", Arial, sans-serif`
      cx.textBaseline = 'middle'
      cx.fillText('P L A Y S T A T I O N', w * 0.37, h * 0.52)
    })
    decal(g, glow(pm.std({ map: fas, emissiveMap: fas, emissive: '#ffffff', emissiveIntensity: 1.3, transparent: true, depthWrite: false }, 0)), 3.4, 0.545, FX - 0.142, (glassTop + Y + e.ceiling) / 2, -6.6, -PI / 2)
    k.box(g, 0.01, 0.008, FZ1 - FZ0 - 0.1, pm.blueLed, FX - 0.14, glassTop + 0.01, (FZ0 + FZ1) / 2, false)
    for (const zz of [FZ0 + 0.06, DZ0 - 0.02, DZ1 + 0.02, FZ1 - 0.06]) box(s, FX - 0.035, FX + 0.035, Y, glassTop, zz - 0.025, zz + 0.025, frame)
    box(s, FX - 0.04, FX + 0.04, glassTop - 0.06, glassTop, FZ0, FZ1, frame)
    box(s, FX - 0.04, FX + 0.04, Y + 2.68, Y + 2.74, DZ0, DZ1, frame)
    pane(s, g, FX, FZ0 + 0.09, FX, DZ0 - 0.045, Y + 0.02, glassTop - 0.06)
    pane(s, g, FX, DZ1 + 0.045, FX, FZ1 - 0.09, Y + 0.02, glassTop - 0.06)
    pane(s, g, FX, DZ0 + 0.01, FX, DZ1 - 0.01, Y + 2.74, glassTop - 0.06)
    const left = at(g, FX + 0.06, Y, DZ0, -PI / 2)
    swingLeaf(s, left, 'ps_l', 1.08, 2.66, frame, PI - 0.06, true)
    const right = at(g, FX + 0.06, Y, DZ1, PI / 2)
    swingLeaf(s, right, 'ps_r', 1.08, 2.66, frame, -(PI - 0.06), true)
    k.box(g, 0.25, 0.008, DZ1 - DZ0, lux.steel, FX, Y + 0.004, (DZ0 + DZ1) / 2, false)
    e.shade.foot(FX - 0.08, FZ0, FX - 0.08, FZ1, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  lamp(s, 14.3, Y + 3.2, -8.0, 7, 7, '#f2f6ff')
  lamp(s, 13.3, Y + 3.0, -5.2, 5, 6, '#f2f6ff')
  lamp(s, 16.6, Y + 3.0, -6.6, 6, 7, '#eef3ff')
  lamp(s, 15.2, Y + 3.8, -6.0, 3, 8, '#4d78ff')
  {
    const sw = new Group()
    sw.position.set(FX + 0.6, Y + 1.25, ZN - 0.012)
    sw.rotation.y = PI
    g.add(sw)
    const plate = switchPlate(k, sw, 'ps', ['switch', 'switch'], { plate: lux.blackSteel, rocker: lux.blackSteel, dark: pm.psBlackMatte, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, signs])
    plate.traverse((o) => {
      if (o.name === 'switch_ps_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_ps_1') o.userData.label = 'Neon, signs & screens'
    })
    setCircuit(s.circuit, true)
    setCircuit(signs, true)
  }
  return s
}

let boxMats: MeshStandardMaterial[] | null = null
/** The PS5 retail box's front: white, the console pictured, the blue band. */
function boxArt(pm: PsMaterials, pro: boolean) {
  if (!boxMats)
    boxMats = [false, true].map((p) => {
      const t = pm.canvas(430, 300, (cx, w, h) => {
        cx.fillStyle = '#f6f7f9'
        cx.fillRect(0, 0, w, h)
        cx.fillStyle = '#0a4ac4'
        cx.fillRect(0, 0, w, h * 0.12)
        cx.fillStyle = '#ffffff'
        cx.font = '700 24px "Manrope Variable", Arial, sans-serif'
        cx.fillText(p ? 'PS5 Pro' : 'PS5', 12, 27)
        drawPS(cx, w - 24, 18, 22, '#ffffff')
        // The console pictured upright, a controller beside it.
        cx.fillStyle = '#e9eaec'
        cx.fillRect(w * 0.3, h * 0.22, w * 0.16, h * 0.68)
        cx.fillStyle = '#16171a'
        cx.fillRect(w * 0.36, h * 0.22, w * 0.04, h * 0.68)
        cx.fillStyle = '#f0f0ee'
        cx.beginPath()
        cx.ellipse(w * 0.68, h * 0.72, w * 0.14, h * 0.1, 0, 0, PI * 2)
        cx.fill()
        cx.fillStyle = '#222'
        cx.font = '500 14px "Manrope Variable", Arial, sans-serif'
        cx.fillText(p ? '2 TB · PSSR · Wi-Fi 7' : '1 TB · Disc edition', w * 0.56, h * 0.42)
      })
      return pm.std({ map: t, roughness: 0.4 }, 0.3)
    })
  return boxMats[pro ? 1 : 0]
}
