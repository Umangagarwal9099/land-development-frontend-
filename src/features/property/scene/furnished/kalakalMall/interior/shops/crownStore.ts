import {
  CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live, play, tube } from './cafe'
import { bake, bakeMaterials, cakeUnderCloche, canister, crownTexture, espresso, priceTag, prismPendant, tin, type Bake } from './bakeGoods'
import { womenswearMaterials } from './womenswear'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf } from './kit'

/*
 * Crown & Crust, unit 2-10: an artisan bakehouse in the second floor's north-east corner, off the
 * east spine, its outer walls following the building's curved corner. Built from the reference,
 * seen from the door:
 *
 *   ahead     the back wall: an arched panel of white marble, its edge lit, the gold crown and
 *             CROWN & CRUST · ARTISAN BAKEHOUSE · LONDON on it; either side navy cabinets of lit
 *             shelves (navy tins with the gold crown, white canisters, little plants); the
 *             traditional espresso machine on the back counter under the right-hand cabinet,
 *             cups on its warmer; the menu on a navy board in a gold frame; a window beyond
 *   front     the counter: navy, fluted, the gold crown on a moulded panel, under white marble
 *             with the till, the card machine and white roses; the brass-framed pastry case of
 *             three lit glass shelves of croissants, pains au chocolat, danishes, cinnamon swirls,
 *             cupcakes, choux, éclairs, tarts, macarons and scones; the cake under its cloche
 *   above     a white ceiling with crown mouldings, a lit tray over the counter, downlights, and
 *             three prismatic glass pendants on brass
 *   below     light oak in herringbone
 *   seating   (beyond the reference's frame) a navy banquette on the party wall and marble bistro
 *             tables with navy chairs by the curved corner, in the same palette
 *
 * Every bake, tin and drink has a card (description, allergens, price) and adds to the order;
 * the menu board orders coffee and tea; the till takes the order (eat in or take away); the
 * espresso machine pulls two shots; the cloche lifts; the case's rear doors slide; the cabinets
 * and drawers open; the chairs pull out; two switches by the door work the lights and the
 * pendants, panel and shelves.
 */

const FX = 11.3
const PX = 11.375
const Z0 = 3.575
const XO = 17.99
const ZO = 13.13
const ARC = { x: 13.36, z: 8.5, r: 4.63 }
const DZ0 = 5.45
const DZ1 = 7.85
const FZ1 = 9.8
const H = 3.45
const CZ0 = 5.45
const CZ1 = 6.15
const SERIF = '"Cormorant Garamond", Didot, Georgia, serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- the menu ---------- */

interface Item { name: string; price: number; note: string; allergens: string; kind?: Bake }
const BAKES: Record<string, Item> = {
  croissant: { name: 'Butter Croissant', price: 180, kind: 'croissant', note: 'Laminated by hand over three days with French butter: 27 layers, crisp outside, honeycombed within.', allergens: 'Wheat, milk, egg' },
  almond: { name: 'Almond Croissant', price: 240, kind: 'almond', note: 'Twice-baked with frangipane and flaked almonds, dusted with icing sugar.', allergens: 'Wheat, milk, egg, almond' },
  painchoc: { name: 'Pain au Chocolat', price: 220, kind: 'painchoc', note: 'Our croissant dough rolled round two bars of 54% dark chocolate.', allergens: 'Wheat, milk, egg, soy' },
  danish: { name: 'Apricot Danish', price: 230, kind: 'danish', note: 'Vanilla crème pâtissière and a glazed apricot on a buttery Danish pastry.', allergens: 'Wheat, milk, egg' },
  raspberry: { name: 'Raspberry Custard Danish', price: 240, kind: 'raspberry', note: 'Crème pâtissière and fresh raspberries, finished with fondant.', allergens: 'Wheat, milk, egg' },
  cinnamon: { name: 'Cinnamon Swirl', price: 210, kind: 'cinnamon', note: 'Soft brioche rolled with cinnamon sugar and brown butter, iced warm.', allergens: 'Wheat, milk, egg' },
  cupcake: { name: 'Vanilla Bean Cupcake', price: 190, kind: 'cupcake', note: 'Madagascar vanilla sponge, Swiss meringue buttercream, a fresh strawberry.', allergens: 'Wheat, milk, egg' },
  redvelvet: { name: 'Red Velvet Cupcake', price: 210, kind: 'redvelvet', note: 'Red velvet sponge with cream cheese frosting and red velvet crumbs.', allergens: 'Wheat, milk, egg' },
  puff: { name: 'Crème Chantilly Choux', price: 160, kind: 'puff', note: 'Craquelin choux filled with vanilla Chantilly, dusted with sugar.', allergens: 'Wheat, milk, egg' },
  eclair: { name: 'Chocolate Éclair', price: 220, kind: 'eclair', note: 'Choux filled with dark chocolate crème pâtissière under a glossy chocolate glaze.', allergens: 'Wheat, milk, egg, soy' },
  tart: { name: 'Summer Fruit Tart', price: 320, kind: 'tart', note: 'Pâte sucrée, vanilla custard, strawberries and blueberries.', allergens: 'Wheat, milk, egg' },
  macaron: { name: 'Parisian Macaron', price: 120, kind: 'macaron', note: 'Almond meringue shells with ganache: pistachio, rose, lemon, vanilla, chocolate.', allergens: 'Almond, egg, milk' },
  scone: { name: 'Buttermilk Scone', price: 170, kind: 'scone', note: 'Served with clotted cream and strawberry jam, as in London.', allergens: 'Wheat, milk, egg' },
  sourdough: { name: 'Country Sourdough', price: 420, kind: 'sourdough', note: 'A 36-hour levain loaf, dark-baked, with an open crumb.', allergens: 'Wheat' },
  baguette: { name: 'Baguette Tradition', price: 160, kind: 'baguette', note: 'Long-fermented, crackling crust, a creamy crumb.', allergens: 'Wheat' },
}
const DRINKS: [string, number][] = [['Espresso', 180], ['Americano', 220], ['Latte', 260], ['Cappuccino', 260], ['Flat White', 270], ['Mocha', 290], ['English Breakfast', 200], ['Earl Grey', 200], ['Chamomile', 200], ['Green Tea', 200], ['Hot Chocolate', 280], ['Matcha Latte', 300]]
const order: { name: string; qty: number; price: number }[] = []

/* ---------- finishes ---------- */

const marbleWhite: Paint = (g, w, h) => {
  g.fillStyle = '#f2efea'
  g.fillRect(0, 0, w, h)
  const r = rng(2210)
  g.filter = 'blur(14px)'
  for (let i = 0; i < 30; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.4)' : 'rgba(180,178,175,.14)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 50 + r() * 200, 20 + r() * 70, r() * 3, 0, 7)
    g.fill()
  }
  g.filter = 'blur(1.2px)'
  const vein = (x: number, y: number, n: number, wd: number) => {
    g.strokeStyle = `rgba(${120 + r() * 40},${120 + r() * 40},${125 + r() * 40},.5)`
    g.lineWidth = wd
    g.beginPath()
    g.moveTo(x, y)
    for (let j = 0; j < n; j++) {
      x += 10 + r() * 28
      y += (r() - 0.45) * 36
      g.lineTo(x, y)
      if (r() < 0.1) vein(x, y, 5, wd * 0.5)
    }
    g.stroke()
  }
  for (let i = 0; i < 6; i++) vein(-30, r() * h, 40, 1 + r() * 2.5)
  g.filter = 'none'
}

export function buildCrownStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const M = bakeMaterials(e)
  const outline = clipped(e, u.rects[0])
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
  const W = {
    floor: womenswearMaterials(e).herringbone,
    marble: M.std({ map: tex(marbleWhite, 1024, 1.6), roughness: 0.14 }, 0.8),
    marbleTop: M.std({ map: tex(marbleWhite, 1024, 1.1), roughness: 0.1 }, 0.9),
    wall: M.std({ color: '#f3f0ea', roughness: 0.85, emissive: '#3a352c', emissiveIntensity: 0.15 }, 0.05),
    ceiling: M.std({ color: '#f7f5f0', roughness: 0.9, emissive: '#4a453a', emissiveIntensity: 0.2 }, 0.03),
    led: M.std({ color: '#fff4e0', emissive: '#ffd9a0', emissiveIntensity: 2.0, roughness: 0.4 }, 0),
    shelfLit: M.std({ color: '#1f2c4c', emissive: '#2a3658', emissiveIntensity: 0.25, roughness: 0.5 }, 0.2),
    velvet: M.phys({ color: '#1d2a4d', roughness: 0.8, sheen: 1, sheenRoughness: 0.4, sheenColor: '#6f86c4' }, 0.06),
    daylight: M.std({ color: '#eef3f6', emissive: '#e6eef5', emissiveIntensity: 0.9, roughness: 0.5 }, 0),
  }
  const led = glow(W.led)
  const shelfLit = glow(W.shelfLit)
  const bulb = glow(M.bulb as MeshStandardMaterial)

  /* ---------- cards ---------- */
  const addOrder = (name: string, price: number) => (q: string | null) => {
    const n = Number((q ?? '1').replace(/\D.*$/, '')) || 1
    order.push({ name, qty: n, price: price * n })
    return `Added ${n} × ${name}. ${order.reduce((a, l) => a + l.qty, 0)} items on your order: pay at the till.`
  }
  const bakeCard = (key: string): Omit<EquipmentInfo, 'place'> => {
    const it = BAKES[key]
    return {
      title: it.name, kind: 'Crown & Crust · Baked this morning', body: `${it.note} Drag to turn it.`,
      specs: [`Contains: ${it.allergens}`, rupees(it.price), 'Baked in-house every morning'],
      inspect: () => { const q = new Group(); bake(M, q, it.kind!, 3); return q },
      choices: { label: 'How many', options: ['1', '2', '4', '6 (in a box)'] },
      action: { label: 'Add to order', run: addOrder(it.name, it.price) },
    }
  }
  const placeBake = (par: Object3D, key: string, x: number, y: number, z: number, yaw: number, seed: number) => {
    const h = at(par, x, y, z, yaw)
    bake(M, h, BAKES[key].kind!, seed)
    info(s, h, bakeCard(key), 0.003)
    return h
  }

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, outline, Y + 0.006, W.floor, false, [], 'crown_floor')
  // Walls: white, a navy dado with a gold rail in the seating, along every edge but the glass.
  for (let i = 0; i < outline.length; i++) {
    let [ax, az] = outline[i]
    let [bx, bz] = outline[(i + 1) % outline.length]
    if (Math.abs(ax - FX) < 0.01 && Math.abs(bx - FX) < 0.01) {
      if (Math.max(az, bz) <= FZ1 + 0.01) continue
      if (az < bz) az = Math.max(az, FZ1)
      else bz = Math.max(bz, FZ1)
      ax = bx = PX
    }
    const len = Math.hypot(bx - ax, bz - az)
    if (len < 0.01) continue
    const yaw = Math.atan2(-(bz - az), bx - ax)
    const w = mbox(g, len + 0.02, H, 0.01, W.wall, (ax + bx) / 2, Y + H / 2, (az + bz) / 2)
    w.rotation.y = yaw
    const seating = Math.min(az, bz) > 6.8
    if (seating) {
      const d = mbox(g, len + 0.02, 0.95, 0.02, M.navyMatte, (ax + bx) / 2, Y + 0.475, (az + bz) / 2)
      d.rotation.y = yaw
      const rail = mbox(g, len + 0.02, 0.025, 0.035, M.gold, (ax + bx) / 2, Y + 0.96, (az + bz) / 2)
      rail.rotation.y = yaw
    }
    // The crown moulding at the ceiling.
    const cm = mbox(g, len + 0.02, 0.12, 0.06, W.wall, (ax + bx) / 2, Y + H - 0.06, (az + bz) / 2)
    cm.rotation.y = yaw
    const cm2 = mbox(g, len + 0.02, 0.04, 0.1, W.wall, (ax + bx) / 2, Y + H - 0.14, (az + bz) / 2)
    cm2.rotation.y = yaw
    e.shade.foot(ax, az, bx, bz, Y + 0.01, 0.2, 0.2)
  }
  // The ceiling: white, a lit tray over the counter, downlights.
  const tray: [number, number][] = [[12.2, Z0 + 0.8], [17.5, Z0 + 0.8], [17.5, 7.0], [12.2, 7.0]]
  flat(g, outline, Y + H, W.ceiling, true, [tray], 'crown_ceiling')
  flat(g, tray, Y + H + 0.18, W.ceiling, true, [], 'crown_tray')
  {
    const [x0, z0] = tray[0]
    const [x1, z1] = tray[2]
    for (const [cx, cz, w, d] of [[(x0 + x1) / 2, z0, x1 - x0, 0.02], [(x0 + x1) / 2, z1, x1 - x0, 0.02], [x0, (z0 + z1) / 2, 0.02, z1 - z0], [x1, (z0 + z1) / 2, 0.02, z1 - z0]] as const) {
      k.box(g, w, 0.18, d, W.ceiling, cx, Y + H + 0.09, cz, false)
      k.box(g, w + 0.06, 0.05, d + 0.06, W.wall, cx, Y + H - 0.02, cz, false)
    }
    for (const [cx, cz, w, d] of [[(x0 + x1) / 2, z0 + 0.06, x1 - x0 - 0.12, 0.01], [(x0 + x1) / 2, z1 - 0.06, x1 - x0 - 0.12, 0.01], [x0 + 0.06, (z0 + z1) / 2, 0.01, z1 - z0 - 0.12], [x1 - 0.06, (z0 + z1) / 2, 0.01, z1 - z0 - 0.12]] as const)
      k.box(g, w, 0.006, d, led, cx, Y + H + 0.02, cz, false)
    const dl = (x: number, z: number, yy: number) => {
      k.cyl(g, 0.045, 0.045, 0.008, W.wall, x, yy - 0.004, z, 20)
      k.cyl(g, 0.03, 0.03, 0.004, spot, x, yy - 0.009, z, 20)
    }
    for (const x of [12.8, 14.2, 15.6, 17.0]) {
      dl(x, Z0 + 0.4, Y + H)
      dl(x, 4.9, Y + H + 0.18)
    }
    for (const [x, z] of [[12.4, 8.0], [14.0, 8.4], [15.8, 8.0], [12.4, 10.6], [14.2, 10.4], [12.6, 12.4], [16.6, 6.6], [12.0, 7.2]] as const) dl(x, z, Y + H)
  }

  /* ---------- the back wall: the counter, the cabinets, the arched marble panel, the menu, the window ---------- */
  {
    // The back counter, navy with doors and drawers under white marble.
    const bx0 = 11.6
    const bx1 = 17.9
    const bc = at(g, (bx0 + bx1) / 2, Y, Z0, 0)
    const bl = bx1 - bx0
    k.box(bc, bl, 0.88, 0.6, M.navyMatte, 0, 0.44, 0.3)
    k.box(bc, bl + 0.02, 0.04, 0.63, W.marbleTop, 0, 0.9, 0.315)
    const n = 8
    for (let i = 0; i < n; i++) {
      const dx = -bl / 2 + (i + 0.5) * (bl / n)
      const d = new Group()
      d.name = `door_crown_back_${i}`
      d.userData.label = 'Cupboard door'
      d.userData.openAngle = (i % 2 ? -1 : 1) * 1.5
      d.position.set(dx + (i % 2 ? 1 : -1) * (bl / n / 2 - 0.01), 0.08, 0.602)
      bc.add(d)
      k.box(d, bl / n - 0.03, 0.7, 0.02, M.navy, (i % 2 ? -1 : 1) * (bl / n / 2 - 0.025), 0.35, 0, true).userData.front = true
      k.box(d, 0.012, 0.1, 0.012, M.gold, (i % 2 ? -1 : 1) * (bl / n - 0.07), 0.45, 0.014)
      // The panel moulding.
      for (const yy of [0.1, 0.6]) k.box(d, bl / n - 0.12, 0.012, 0.006, M.gold, (i % 2 ? -1 : 1) * (bl / n / 2 - 0.025), yy, 0.012, false)
    }
    k.box(bc, bl, 0.08, 0.02, M.black, 0, 0.04, 0.55)
    e.shade.rect((bx0 + bx1) / 2, Y + 0.012, Z0 + 0.3, bl, 0.65, 0, 0.4)

    // The navy cabinets of lit shelves either side of the panel.
    const cabinet = (x0: number, x1: number, id: string) => {
      const w = x1 - x0
      const c = at(g, (x0 + x1) / 2, Y + 0.92, Z0, 0)
      const ch = H - 0.92 - 0.2
      const d = 0.34
      k.box(c, w, ch, 0.02, shelfLit, 0, ch / 2, 0.01)
      for (const sx of [-1, 1]) k.box(c, 0.05, ch, d, M.navy, sx * (w / 2 - 0.025), ch / 2, d / 2)
      k.box(c, w + 0.08, 0.1, d + 0.04, M.navy, 0, ch - 0.05, d / 2 + 0.02)
      k.box(c, w + 0.12, 0.03, d + 0.07, M.gold, 0, ch, d / 2 + 0.035, false)
      const ys = [0.32, 0.72, 1.12, 1.52, 1.9]
      for (const yy of ys) {
        k.box(c, w - 0.1, 0.03, d - 0.02, M.navy, 0, yy, d / 2)
        k.box(c, w - 0.14, 0.005, 0.008, led, 0, yy - 0.02, d - 0.05, false)
      }
      info(s, c.children[0], { title: 'Navy Cabinets', kind: 'Crown & Crust · Shop', body: 'Lit navy shelves of the house\'s tins, tea caddies and cake boxes, white canisters and little herbs.', specs: ['Tap a tin to buy it'] }, 0)
      return { c, ys, w, d, id }
    }
    const goodsCard = (title: string, price: number, note: string): Omit<EquipmentInfo, 'place'> => ({
      title, kind: 'Crown & Crust · Shop', body: note, specs: [rupees(price)],
      choices: { label: 'How many', options: ['1', '2', '3'] }, action: { label: 'Add to order', run: addOrder(title, price) },
    })
    const plant = (p: Object3D, x: number, y: number, z: number) => {
      const pt = at(p, x, y, z, 0)
      canister(M, pt, 0.06)
      const r = rng(Math.round(x * 100))
      for (let i = 0; i < 9; i++) {
        const a = r() * PI * 2
        const lf = mesh(pt, new SphereGeometry(0.025, 8, 6), M.std({ color: '#4d7a3a', roughness: 0.7 }, 0.1), Math.cos(a) * 0.03, 0.09 + r() * 0.05, Math.sin(a) * 0.03, false)
        lf.scale.set(1, 0.5, 0.6)
      }
    }
    const fillCab = (cb: ReturnType<typeof cabinet>, rows: ((p: Object3D, x: number, y: number) => void)[][]) => {
      rows.forEach((row, r) => row.forEach((f, i) => f(cb.c, -cb.w / 2 + 0.14 + (i * (cb.w - 0.28)) / Math.max(1, row.length - 1), cb.ys[r] + 0.015)))
    }
    const T = (kind: 'round' | 'caddy' | 'box', title: string, price: number, note: string) => (p: Object3D, x: number, y: number) => {
      const h = at(p, x, y, 0.17, 0)
      tin(M, h, kind)
      info(s, h, goodsCard(title, price, note), 0.004)
    }
    const Cn = (hh: number) => (p: Object3D, x: number, y: number) => canister(M, at(p, x, y, 0.17, 0), hh)
    const Pl = (p: Object3D, x: number, y: number) => plant(p, x, y, 0.17)
    const shortbread = T('round', 'Royal Shortbread Tin', 1450, 'All-butter Scottish shortbread fingers in the house\'s navy tin, 400 g.')
    const caddy = T('caddy', 'Earl Grey Tea Caddy', 1250, 'Loose-leaf Earl Grey with Calabrian bergamot, 125 g.')
    const cakebox = T('box', 'Celebration Cake Box', 650, 'A navy box with the gold crown for a cake or six pastries to take home.')
    const A = cabinet(11.75, 12.8, 'a')
    fillCab(A, [[shortbread, Cn(0.12)], [caddy, Pl, caddy], [cakebox, Cn(0.1)], [Cn(0.14), shortbread], [caddy, caddy, Pl]])
    const B = cabinet(15.25, 16.3, 'b')
    fillCab(B, [[cakebox, caddy], [Cn(0.12), Pl, Cn(0.1)], [shortbread, caddy], [Pl, Cn(0.14)], [cakebox, shortbread]])

    // The arched marble panel, its edge lit, the crown and the name.
    const ax0 = 12.95
    const ax1 = 15.08
    const aw = ax1 - ax0
    const ah = H - 0.92 - 0.12
    const arch = new Shape()
    arch.moveTo(-aw / 2, 0)
    arch.lineTo(aw / 2, 0)
    arch.lineTo(aw / 2, ah - 0.35)
    arch.quadraticCurveTo(aw / 2, ah, aw / 2 - 0.35, ah)
    arch.lineTo(-aw / 2 + 0.35, ah)
    arch.quadraticCurveTo(-aw / 2, ah, -aw / 2, ah - 0.35)
    arch.closePath()
    const ap = at(g, (ax0 + ax1) / 2, Y + 0.92, Z0, 0)
    // The recess: a white surround, its lit edge, the marble set back inside it.
    const sur = new Shape()
    sur.moveTo(-aw / 2 - 0.08, 0)
    sur.lineTo(aw / 2 + 0.08, 0)
    sur.lineTo(aw / 2 + 0.08, ah + 0.08)
    sur.lineTo(-aw / 2 - 0.08, ah + 0.08)
    sur.closePath()
    sur.holes.push(new Path(arch.getPoints(24)))
    mesh(ap, new ExtrudeGeometry(sur, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24 }), W.wall, 0, 0, 0.0)
    mesh(ap, new ExtrudeGeometry(arch, { depth: 0.02, bevelEnabled: false, curveSegments: 24 }), W.marble, 0, 0, 0.02)
    const edge = arch.getPoints(48)
    for (let i = 0; i < edge.length - 1; i++) {
      const a = edge[i]
      const b = edge[i + 1]
      if (a.y < 0.01 && b.y < 0.01) continue
      tube(ap, [a.x * 0.985, a.y * 0.99, 0.045], [b.x * 0.985, b.y * 0.99, 0.045], 0.007, led, 4)
    }
    const logoT = crownTexture(true)
    const logo = new MeshStandardMaterial({ color: '#c9a35e', metalness: 1, roughness: 0.25, alphaMap: logoT, transparent: true, alphaTest: 0.4, envMap: e.m.env, envMapIntensity: 1.3 })
    logo.userData.interior = true
    const lg = mesh(ap, new PlaneGeometry(1.86, 0.93), logo, 0, ah * 0.55, 0.042, false)
    info(s, lg, { title: 'Crown & Crust', kind: 'Artisan Bakehouse · London', body: 'Breads, viennoiserie and patisserie baked here every morning from the London house\'s recipes, with coffee from the bar.', specs: ['Open 8 am – 10 pm', 'Cakes to order with 48 hours\' notice'] }, 0.03)

    // The espresso machine on the counter under the right-hand cabinet.
    const em = at(g, 15.78, Y + 0.92, Z0 + 0.3, 0)
    const { streams } = espresso(M, em)
    const esp = live(em, 'esp', 'crown')
    void esp
    const brew = button(em, 'brew', 'Espresso machine', 'Pull two shots', 0, 0.28, 0.285, () => {
      play({ dur: 3.5, step: (t) => { for (const st of streams) st.visible = t > 0.15 && t < 0.85 }, done: () => { for (const st of streams) st.visible = false } }, brew)
      show({ title: 'Two shots pulling', kind: 'Crown & Crust · Coffee bar', body: 'Our house blend of Brazilian and Ethiopian beans, 18 g in, 36 g out in 28 seconds. Order from the menu board.', specs: DRINKS.slice(0, 6).map(([n, p]) => `${n} · ${rupees(p)}`) })
    }, 'crown')
    k.box(brew, 0.05, 0.02, 0.006, M.black, 0, 0, 0)
    info(s, em, { title: 'Espresso Machine', kind: 'Two-group · Polished steel', body: 'A traditional two-group lever-free machine: tap its brew key to pull two shots.', specs: ['Two groups, two steam wands', 'Cups warmed on top'] }, 0.02)

    // The menu board: navy, a gold frame, the drinks in two columns.
    const mt = (() => {
      const c = document.createElement('canvas')
      c.width = 512
      c.height = 768
      const g2 = c.getContext('2d')!
      g2.fillStyle = '#18233f'
      g2.fillRect(0, 0, 512, 768)
      g2.strokeStyle = '#c9a35e'
      g2.lineWidth = 4
      g2.strokeRect(20, 20, 472, 728)
      g2.fillStyle = '#e9d9b0'
      g2.textAlign = 'center'
      g2.font = `600 52px ${SERIF}`
      g2.fillText('MENU', 256, 92)
      g2.font = `500 26px ${SANS}`
      let y = 150
      DRINKS.forEach(([n, p], i) => {
        if (i === 6 || i === 10) y += 26
        g2.textAlign = 'left'
        g2.fillText(n.toUpperCase(), 60, y)
        g2.textAlign = 'right'
        g2.fillText(String(p), 452, y)
        y += 44
      })
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      return t
    })()
    const mb = at(g, 16.98, Y + 1.32, Z0 + 0.01, 0)
    k.box(mb, 0.98, 1.44, 0.03, M.gold, 0, 0.72, 0.015)
    const menu = button(mb, 'menu', 'Menu board', 'Order a drink', 0, 0.72, 0.032, () => show({
      title: 'Menu', kind: 'Crown & Crust · Coffee & tea', body: 'Coffee from the two-group machine, loose-leaf teas, hot chocolate and matcha. Choose a drink to add it to your order.',
      specs: DRINKS.map(([n, p]) => `${n} · ${rupees(p)}`),
      choices: { label: 'Drink', options: DRINKS.map(([n, p]) => `${n} · ${rupees(p)}`) },
      action: { label: 'Add to order', run: (q) => { const d = DRINKS.find(([n]) => q?.startsWith(n)) ?? DRINKS[2]; order.push({ name: d[0], qty: 1, price: d[1] }); return `Added a ${d[0]}. Pay at the till.` } },
    }), 'crown')
    mesh(menu, new PlaneGeometry(0.92, 1.38), M.std({ map: mt, roughness: 0.6 }, 0.1), 0, 0, 0, false)

    // A window on the east wall beyond the counter, black framed, the day behind it.
    const wz0 = 4.45
    const wz1 = 6.55
    k.box(g, 0.02, 2.1, wz1 - wz0, W.daylight, XO - 0.012, Y + 1.95, (wz0 + wz1) / 2, false)
    for (const z of [wz0, (wz0 + wz1) / 2, wz1]) k.box(g, 0.06, 2.16, 0.05, M.black, XO - 0.03, Y + 1.95, z)
    for (const yy of [0.9, 3.0, 2.3]) k.box(g, 0.06, 0.05, wz1 - wz0 + 0.05, M.black, XO - 0.03, Y + yy, (wz0 + wz1) / 2)
    k.box(g, 0.25, 0.03, wz1 - wz0 + 0.1, W.marbleTop, XO - 0.12, Y + 0.89, (wz0 + wz1) / 2)
  }

  /* ---------- the front counter: navy, fluted, the crown; the pastry case; the cake ---------- */
  {
    // The till counter, its west end rounded, fluted navy either side of a moulded crown panel.
    const tx0 = 12.45
    const tx1 = 14.42
    const tl = tx1 - tx0
    const cz = (CZ0 + CZ1) / 2
    const dep = CZ1 - CZ0
    const tc = at(g, (tx0 + tx1) / 2, Y, cz, 0)
    k.box(tc, tl - dep / 2, 0.98, dep, M.navy, dep / 4, 0.49, 0)
    mesh(tc, new CylinderGeometry(dep / 2, dep / 2, 0.98, 32, 1, false, PI, PI), M.navy, -tl / 2 + dep / 2, 0.49, 0)
    k.box(tc, tl - dep / 2 + 0.04, 0.05, dep + 0.06, W.marbleTop, dep / 4, 1.005, 0.0)
    mesh(tc, new CylinderGeometry(dep / 2 + 0.03, dep / 2 + 0.03, 0.05, 32, 1, false, PI, PI), W.marbleTop, -tl / 2 + dep / 2, 1.005, 0)
    k.box(tc, tl, 0.08, dep + 0.04, M.navyMatte, 0, 0.04, 0.0)
    // The customer face (+z): flutes, the moulded panel with the crown, gold trim.
    const fz = dep / 2 + 0.004
    const ribs = (x0: number, x1: number) => {
      for (let x = x0; x < x1; x += 0.03) {
        const rb = mesh(tc, new CylinderGeometry(0.01, 0.01, 0.78, 6, 1, false, 0, PI), M.navy, x, 0.5, fz, false)
        rb.rotation.y = -PI / 2
      }
    }
    ribs(-tl / 2 + dep / 2, -0.15)
    ribs(0.62, tl / 2 - 0.03)
    const px0 = -0.12
    const px1 = 0.6
    k.box(tc, px1 - px0, 0.7, 0.01, M.navy, (px0 + px1) / 2, 0.5, fz)
    for (const [w2, h2, x2, y2] of [[px1 - px0, 0.015, (px0 + px1) / 2, 0.85], [px1 - px0, 0.015, (px0 + px1) / 2, 0.15], [0.015, 0.7, px0, 0.5], [0.015, 0.7, px1, 0.5]] as const) k.box(tc, w2, h2, 0.014, M.gold, x2, y2, fz + 0.004, false)
    const cr = new MeshStandardMaterial({ color: '#d1ad62', metalness: 1, roughness: 0.25, alphaMap: crownTexture(), transparent: true, alphaTest: 0.4, envMap: e.m.env, envMapIntensity: 1.2 })
    cr.userData.interior = true
    mesh(tc, new PlaneGeometry(0.36, 0.18), cr, (px0 + px1) / 2, 0.52, fz + 0.012, false)
    k.box(tc, tl - 0.1, 0.02, 0.02, M.gold, 0.05, 0.94, fz + 0.01, false)
    k.box(tc, tl - dep / 2, 0.006, 0.01, led, dep / 4, 0.085, fz + 0.01, false)
    e.shade.rect((tx0 + tx1) / 2, Y + 0.012, cz, tl + 0.1, dep + 0.1, 0, 0.45)
    // The till, the card machine, roses, a cake box.
    const till = at(tc, 0.35, 1.03, -0.1, PI)
    k.box(till, 0.12, 0.012, 0.1, M.black, 0, 0.006, 0)
    k.box(till, 0.03, 0.2, 0.03, M.black, 0, 0.11, -0.01)
    const scr = at(till, 0, 0.3, 0, 0)
    scr.rotation.x = -0.2
    k.soft(scr, 0.4, 0.27, 0.025, 0.01, M.black, 0, 0, 0)
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = order.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Your Order', kind: 'Crown & Crust · Till',
        body: order.length ? 'Pastries go into a navy box with the gold crown; coffees are called from the bar.' : 'Nothing on your order yet: tap a bake in the case or the menu board to add it.',
        specs: order.length ? [...order.map((l) => `${l.qty} × ${l.name} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Card, UPI and wallets', 'Cakes to order with 48 hours\' notice'],
        choices: order.length ? { label: 'Eat in or take away', options: ['Eat in', 'Take away'] } : undefined,
        action: order.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = order.reduce((a, l) => a + l.qty, 0); order.length = 0; return `Paid ${rupees(total)} for ${n} ${n === 1 ? 'item' : 'items'}, ${q === 'Take away' ? 'boxed to take away' : 'brought to your table'}. Thank you.` } } : undefined,
      }
    }
    const tp = at(tc, -0.1, 1.03, 0.16, 0)
    const pb = button(tp, 'pay', 'Card machine', 'Pay for your order', 0, 0.03, 0, () => show(checkout()), 'crown')
    k.soft(pb, 0.08, 0.03, 0.15, 0.012, M.black, 0, 0, 0).rotation.x = 0.25
    mesh(pb, new PlaneGeometry(0.06, 0.05), glow(M.std({ color: '#101010', emissive: '#c9a35e', emissiveIntensity: 0.4, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    info(s, tc.children[0], { title: 'Counter', kind: 'Crown & Crust · Till', body: 'Navy and fluted, the gold crown on its moulded panel, under white marble: tap the card machine to pay.', specs: ['Card, UPI, wallets'] }, 0)
    const vase = at(tc, -0.65, 1.03, 0.05, 0)
    mesh(vase, new CylinderGeometry(0.06, 0.05, 0.2, 24, 1, true), M.glass, 0, 0.1, 0, false)
    const fr = rng(14)
    for (let i = 0; i < 11; i++) {
      const a = fr() * PI * 2
      const top: [number, number, number] = [Math.cos(a) * 0.12 * fr(), 0.35 + fr() * 0.12, Math.sin(a) * 0.1 * fr()]
      tube(vase, [0, 0.02, 0], top, 0.003, M.std({ color: '#4f7a3a', roughness: 0.6 }, 0.1), 4)
      const rose = at(vase, top[0], top[1], top[2], fr() * 6)
      for (let pp = 0; pp < 7; pp++) {
        const pe = mesh(rose, new SphereGeometry(0.02, 8, 6), M.porcelain, Math.cos(pp) * 0.012, (pp % 3) * 0.006, Math.sin(pp) * 0.012, false)
        pe.scale.set(1, 0.55, 0.8)
      }
    }
    const cbx = at(tc, -0.45, 1.03, -0.18, 0.2)
    tin(M, cbx, 'box')

    // The pastry case: a navy base, brass-framed glass, three lit glass shelves, sliding doors behind.
    const px = 14.47
    const pl = 2.28
    const pc = at(g, px + pl / 2, Y, cz, 0)
    k.box(pc, pl, 0.42, dep, M.navy, 0, 0.21, 0)
    k.box(pc, pl, 0.03, dep + 0.02, M.gold, 0, 0.43, 0)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(pc, 0.025, 0.92, 0.025, M.brass, sx * (pl / 2 - 0.012), 0.9, sz * (dep / 2 - 0.012))
    // The top: glass in a brass frame.
    for (const sz of [-1, 1]) k.box(pc, pl, 0.025, 0.025, M.brass, 0, 1.36, sz * (dep / 2 - 0.012))
    for (const sx of [-1, 1]) k.box(pc, 0.025, 0.025, dep, M.brass, sx * (pl / 2 - 0.012), 1.36, 0)
    k.box(pc, pl - 0.04, 0.012, dep - 0.04, M.glass, 0, 1.36, 0, false)
    k.box(pc, pl - 0.03, 0.9, 0.008, M.glass, 0, 0.9, dep / 2 - 0.01, false)
    for (const sx of [-1, 1]) k.box(pc, 0.008, 0.9, dep - 0.03, M.glass, sx * (pl / 2 - 0.01), 0.9, 0, false)
    const decks = [0.45, 0.75, 1.05]
    for (const yy of decks.slice(1)) k.box(pc, pl - 0.05, 0.01, dep - 0.08, M.glass, 0, yy, 0, false)
    for (const yy of decks) {
      k.box(pc, pl - 0.06, 0.004, 0.008, led, 0, yy + 0.28, dep / 2 - 0.05, false)
      k.box(pc, pl - 0.05, 0.004, dep - 0.08, M.navyMatte, 0, yy + 0.002, 0, false)
    }
    // The rear sliding doors (towards the staff, −z).
    for (const [j, sx] of [[0, -1], [1, 1]] as const) {
      const d = new Group()
      d.name = `drawer_crown_case_${j}`
      d.userData.label = 'Sliding door'
      d.userData.slide = [-sx * (pl / 2 - 0.05), 0, 0]
      d.position.set(sx * pl / 4, 0.9, -dep / 2 + 0.012)
      pc.add(d)
      k.box(d, pl / 2 - 0.03, 0.86, 0.006, M.glass, 0, 0, 0, false).userData.front = true
      k.box(d, 0.012, 0.2, 0.012, M.brass, -sx * (pl / 4 - 0.06), 0, -0.01)
    }
    // The bakes on the decks, a kind to a row, their tags before them.
    const rows: [string, number][][] = [
      [['croissant', 6], ['painchoc', 5], ['almond', 4], ['scone', 4]],
      [['danish', 4], ['raspberry', 4], ['cinnamon', 4], ['eclair', 4], ['puff', 5]],
      [['cupcake', 4], ['redvelvet', 4], ['tart', 4], ['macaron', 6]],
    ]
    rows.forEach((row, r) => {
      const yy = decks[r] + 0.006
      const span = pl - 0.12
      const per = span / row.length
      row.forEach(([key, n], ci) => {
        const x0 = -span / 2 + ci * per
        for (let i = 0; i < n; i++) {
          const cols = n > 4 ? 3 : 2
          const xi = i % cols
          const zi = Math.floor(i / cols)
          const xx = x0 + 0.085 + xi * ((per - 0.17) / Math.max(1, cols - 1))
          const zz = -0.12 + zi * 0.11
          placeBake(pc, key, xx, yy, zz, key === 'croissant' || key === 'almond' ? 0.2 * (i % 2 ? 1 : -1) : (i * 0.7) % 1, r * 50 + ci * 7 + i)
        }
        const tag = at(pc, x0 + per / 2, yy, dep / 2 - 0.06, 0)
        priceTag(M, tag, BAKES[key].name.replace('Crème Chantilly ', '').replace('Raspberry Custard', 'Raspberry'), rupees(BAKES[key].price))
      })
    })
    info(s, pc.children[0], { title: 'Pastry Case', kind: 'Crown & Crust · Baked this morning', body: 'Three lit glass decks of the morning\'s bakes in a brass frame on a navy base; the doors slide on the staff side.', specs: ['Viennoiserie, patisserie, cupcakes, macarons'] }, 0)
    e.shade.rect(px + pl / 2, Y + 0.012, cz, pl + 0.1, dep + 0.1, 0, 0.45)

    // The cake under its cloche, on the back counter by the case's end.
    const ck = at(g, 17.25, Y + 0.92, Z0 + 0.32, 0)
    const { cloche } = cakeUnderCloche(M, ck)
    ck.remove(cloche)
    const lid = live(ck, 'cloche', 'crown')
    lid.add(cloche)
    let up = false
    button(ck, 'cloche', 'Glass cloche', 'Lift the cloche', 0, 0.34, 0, () => {
      up = !up
      const from = lid.position.y
      const to = up ? 0.22 : 0
      play({ dur: 0.8, step: (t) => (lid.position.y = from + (to - from) * t * t * (3 - 2 * t)) }, lid)
    }, 'crown')
    info(s, ck, {
      title: 'Victoria Celebration Cake', kind: 'Crown & Crust · Cakes', body: 'Vanilla sponge, raspberry jam and vanilla buttercream, crowned with summer berries. Lift the cloche (tap its knob), or order a whole cake.',
      specs: ['Slice ₹ 380', 'Whole cake (8 slices) ₹ 2,800', 'Contains wheat, milk, egg'],
      choices: { label: 'Order', options: ['A slice', 'The whole cake'] },
      action: { label: 'Add to order', run: (q) => { const whole = q === 'The whole cake'; order.push({ name: whole ? 'Victoria Celebration Cake' : 'Victoria Cake (slice)', qty: 1, price: whole ? 2800 : 380 }); return `Added ${whole ? 'the whole cake' : 'a slice'}.` } },
    }, 0.01)
    // Breads in a basket on the back counter.
    const bk = at(g, 12.3, Y + 0.92, Z0 + 0.32, 0)
    k.box(bk, 0.5, 0.1, 0.32, M.std({ color: '#b08a52', roughness: 0.8 }, 0.05), 0, 0.05, 0)
    placeBake(bk, 'sourdough', -0.12, 0.08, 0, 0, 1)
    placeBake(bk, 'baguette', 0.05, 0.1, 0.06, 0.15, 2)
    placeBake(bk, 'baguette', 0.05, 0.1, -0.06, -0.1, 3)

    // The three prismatic pendants over the counter.
    for (const x of [13.4, 14.95, 16.4]) prismPendant(M, at(g, x, Y + H + 0.18, cz + 0.05, 0), H + 0.18 - 2.75, bulb)
    lamp(s, 14.9, Y + 2.6, cz, 4.5, 6.5, '#ffe3b8')
    lamp(s, 14.6, Y + 2.9, Z0 + 0.8, 3.0, 5.0, '#ffeacc')
  }

  /* ---------- the seating ---------- */
  {
    const chairMat = W.velvet
    const chair = (x: number, z: number, yaw: number, id: string) => {
      const c = new Group()
      c.name = `drawer_crown_chair_${id}`
      c.userData.label = 'Chair'
      c.userData.slide = [Math.sin(yaw) * -0.3, 0, Math.cos(yaw) * -0.3]
      c.position.set(x, Y, z)
      c.rotation.y = yaw
      g.add(c)
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.cyl(c, 0.012, 0.01, 0.45, M.brass, sx * 0.19, 0.225, sz * 0.19, 8)
      k.soft(c, 0.46, 0.08, 0.44, 0.03, chairMat, 0, 0.47, 0)
      k.soft(c, 0.44, 0.42, 0.06, 0.03, chairMat, 0, 0.72, -0.21)
      k.box(c, 0.46, 0.012, 0.012, M.brass, 0, 0.93, -0.21, false)
      e.shade.rect(x, Y + 0.012, z, 0.5, 0.5, yaw, 0.3)
      return c
    }
    const table = (x: number, z: number, id: string) => {
      const t = at(g, x, Y, z, 0)
      k.cyl(t, 0.22, 0.24, 0.03, M.brass, 0, 0.015, 0, 32)
      k.cyl(t, 0.03, 0.03, 0.72, M.brass, 0, 0.38, 0, 16)
      k.cyl(t, 0.33, 0.33, 0.03, W.marbleTop, 0, 0.755, 0, 48)
      const rim = mesh(t, new TorusGeometry(0.33, 0.006, 6, 48), M.brass, 0, 0.755, 0, false)
      rim.rotation.x = PI / 2
      e.shade.pool(x, Y + 0.012, z, 0.45, 0.45, 0.35)
      // A cup and a pastry on a plate.
      const pl = at(t, 0.08, 0.77, 0.05, 0)
      mesh(pl, new CylinderGeometry(0.09, 0.07, 0.012, 32), M.porcelain, 0, 0.006, 0)
      bake(M, pl, (['croissant', 'tart', 'eclair', 'cupcake'] as Bake[])[Number(id) % 4], Number(id))
      const cp = at(t, -0.12, 0.77, -0.06, 0)
      mesh(cp, new CylinderGeometry(0.06, 0.05, 0.008, 24), M.porcelain, 0, 0.004, 0)
      mesh(cp, new CylinderGeometry(0.04, 0.03, 0.06, 24, 1, true), M.porcelain, 0, 0.038, 0)
      mesh(cp, new CylinderGeometry(0.037, 0.037, 0.002, 24), M.chocolate, 0, 0.06, 0, false)
      info(s, t, { title: 'Bistro Table', kind: 'Crown & Crust · Seating', body: 'White marble on a brass pedestal: sit with your coffee and a pastry; we bring eat-in orders to the table.', specs: ['Seats 2'] }, 0.01)
      return t
    }
    // The banquette on the party wall, two tables before it.
    const bz0 = 10.0
    const bz1 = 12.9
    const bq = at(g, PX + 0.27, Y, (bz0 + bz1) / 2, PI / 2)
    k.soft(bq, bz1 - bz0, 0.45, 0.52, 0.04, M.navyMatte, 0, 0.225, 0)
    k.soft(bq, bz1 - bz0 - 0.04, 0.12, 0.5, 0.05, W.velvet, 0, 0.5, 0.01)
    for (let i = 0; i < 5; i++) k.soft(bq, (bz1 - bz0) / 5 - 0.03, 0.5, 0.12, 0.05, W.velvet, -(bz1 - bz0) / 2 + ((bz1 - bz0) / 5) * (i + 0.5), 0.82, -0.2)
    k.box(bq, bz1 - bz0, 0.02, 0.04, M.gold, 0, 1.08, -0.24)
    info(s, bq, { title: 'Banquette', kind: 'Crown & Crust · Seating', body: 'Navy velvet channel-backed seating along the wall, a gold rail over it.', specs: ['Seats 5'] }, 0.02)
    e.shade.rect(PX + 0.27, Y + 0.012, (bz0 + bz1) / 2, 0.6, bz1 - bz0, 0, 0.35)
    table(12.25, 10.75, '0')
    chair(12.85, 10.75, -PI / 2, '0')
    table(12.25, 12.15, '1')
    chair(12.85, 12.15, -PI / 2, '1')
    // Two tables by the curve.
    table(14.7, 9.4, '2')
    chair(14.7, 8.8, 0, '2a')
    chair(14.7, 10.0, PI, '2b')
    table(16.2, 8.2, '3')
    chair(15.6, 8.2, PI / 2, '3a')
    chair(16.8, 8.2, -PI / 2, '3b')
    lamp(s, 13.6, Y + 2.9, 10.6, 3.5, 6.0, '#ffe8c8')
    void ARC
    void ZO
  }

  /* ---------- the shopfront on x = 11.3, z 3.5 … 9.8, the doors at z 5.45 … 7.85 ---------- */
  {
    const frame = M.brass
    const glassTop = Y + e.glass
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, 3.5, FZ1, e.m.wallPaint)
    const F0 = FX - 0.14
    mbox(g, 0.13, e.ceiling - e.glass, FZ1 - 3.5, M.navy, FX - 0.075, (glassTop + Y + e.ceiling) / 2, (3.5 + FZ1) / 2)
    const nt = (() => {
      const c = document.createElement('canvas')
      c.width = 1536
      c.height = 256
      const g2 = c.getContext('2d')!
      g2.clearRect(0, 0, 1536, 256)
      g2.fillStyle = '#ffffff'
      g2.textAlign = 'center'
      g2.textBaseline = 'middle'
      g2.font = `600 120px ${SERIF}`
      g2.fillText('CROWN & CRUST', 768, 110)
      g2.font = `600 40px ${SANS}`
      ;(g2 as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '10px'
      g2.fillText('ARTISAN BAKEHOUSE', 768, 205)
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      return t
    })()
    const nm = glow(new MeshStandardMaterial({ color: '#d9b56c', metalness: 0.8, roughness: 0.3, alphaMap: nt, transparent: true, alphaTest: 0.35, emissive: '#d9b56c', emissiveMap: nt, emissiveIntensity: 0.5 }))
    decal(g, nm, 3.0, 0.5, F0 - 0.002, (glassTop + Y + e.ceiling) / 2, 6.65, -PI / 2)
    k.box(g, 0.01, 0.006, FZ1 - 3.6, led, F0, glassTop + 0.012, (3.5 + FZ1) / 2, false)
    for (const [a, b] of [[3.5, 3.72], [FZ1 - 0.22, FZ1]] as const) mbox(g, 0.16, e.glass, b - a, M.navy, FX, Y + e.glass / 2, (a + b) / 2)
    for (const zz of [3.74, DZ0 - 0.02, DZ1 + 0.02, FZ1 - 0.24]) box(s, FX - 0.035, FX + 0.035, Y, glassTop, zz - 0.025, zz + 0.025, frame)
    box(s, FX - 0.04, FX + 0.04, glassTop - 0.06, glassTop, 3.72, FZ1 - 0.22, frame)
    box(s, FX - 0.04, FX + 0.04, Y + 2.68, Y + 2.74, DZ0, DZ1, frame)
    pane(s, g, FX, 3.77, FX, DZ0 - 0.045, Y + 0.05, glassTop - 0.06)
    pane(s, g, FX, DZ1 + 0.045, FX, FZ1 - 0.27, Y + 0.05, glassTop - 0.06)
    pane(s, g, FX, DZ0 + 0.01, FX, DZ1 - 0.01, Y + 2.74, glassTop - 0.06)
    const left = at(g, FX + 0.06, Y, DZ0, -PI / 2)
    swingLeaf(s, left, 'crown_l', 1.17, 2.66, frame, PI - 0.06, true)
    const right = at(g, FX + 0.06, Y, DZ1, PI / 2)
    swingLeaf(s, right, 'crown_r', 1.17, 2.66, frame, -(PI - 0.06), true)
    k.box(g, 0.25, 0.008, DZ1 - DZ0, M.brass, FX, Y + 0.004, (DZ0 + DZ1) / 2, false)
    e.shade.foot(FX - 0.08, 3.5, FX - 0.08, FZ1, Y + 0.01, 0.2, 0.25)
    // The bulkhead's inside face, white, from the glass to the ceiling.
    box(s, FX, FX + 0.06, glassTop, Y + H, 3.5, FZ1, W.wall)
  }

  /* ---------- switches ---------- */
  {
    const sw = new Group()
    sw.position.set(PX + 0.012, Y + 1.25, FZ1 + 0.2)
    sw.rotation.y = PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'crown', ['switch', 'switch'], { plate: M.brass, rocker: M.brass, dark: M.navy, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_crown_0') o.userData.label = 'Bakehouse lights'
      if (o.name === 'switch_crown_1') o.userData.label = 'Pendants, panel & shelves'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  void rect
  return s
}
