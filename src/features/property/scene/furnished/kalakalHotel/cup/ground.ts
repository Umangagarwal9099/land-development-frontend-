import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3, type Material, type Object3D } from 'three'
import type { Circuit } from '../../kalakalD65/fixtures'
import {
  batchBrewer, blender, cashDrawer, coldBrewTap, coldCup, cup, cupStack, decal, espressoMachine, fridge, grinder, info as shopInfo, live, pastryCase, play, syrupBottle, till, tube,
} from '../../kalakalMall/interior/shops/cafe'
import { menuBoard, type CafeMaterials, type MenuBoard } from '../../kalakalMall/interior/shops/cafeArt'
import { beanBag, mug, roundHighTable, shelving, stool, tumbler, wallShelf } from '../../kalakalMall/interior/shops/cafeDecor'
import type { Shop } from '../../kalakalMall/interior/shops/kit'
import { cabinetDoor, door, drawer, info, lamp, lightSwitch, toggle, type Area } from '../ground/interact'
import type { CupFinishes } from './finishes'
import { cloche } from './furniture'
import { ring, radialFin, sweep } from './shell'
import { rail } from './stair'
import {
  ALONG, BACKBAR, CEIL, CHILLER, COUNTER, CX, CZ, FL, glassIn, HIGH_TABLE, IN, MERCH, OUT, P, RG, sector, soffitAt, STAIR, STATIONS, UNDER, WINDOW_BAR,
} from './plan'

/*
 * The ground floor: where the coffee is ordered, made and handed over.
 *
 * A guest comes in through the sliding doors onto a coir well and sees the whole of it: ahead and
 * to the right the counter sweeping round the back of the cup in the house green tile under a dark
 * honed marble top — the pastry case first, then the order point, the two espresso machines with
 * their green faces and sirens towards the room, and the hand-off under its lit sign; behind it
 * the baristas' aisle and the back bar in walnut and white marble against a wall of green tile,
 * oak shelves of mugs and beans, and five lit menu boards. Amber glass cloches hang over the
 * counter. On the right, the merchandise wall and a grab-and-go chiller close the counter's end,
 * and four high stools line the north glass at an oak bar. On the left the stair rises round the
 * glass from the hand-off's end, a walnut store closed in under its low end and a lit plinth of
 * merchandise under its high end. A round high table for four stands in the middle.
 */

const PI = Math.PI
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const tangent = (a: number): [number, number] => [Math.cos(a), -Math.sin(a)]
const inward = (a: number): [number, number] => [-Math.sin(a), -Math.cos(a)]

/** The café's display lighting: the menu boards, the lit signs and shelves, on a circuit of their own. */
export interface Display {
  circuit: Circuit
  /** Puts a glowing material on the display circuit (and returns it). */
  lit: <T extends MeshStandardMaterial>(m: T) => T
  led: MeshStandardMaterial
  siren: MeshStandardMaterial
}

/** Holiday 2026 at the cup: the drinks the menu boards and the order point offer (₹, Tall · Grande · Venti). */
const MENU: MenuBoard[] = [
  { kind: 'list', title: 'Handcrafted Espresso', lines: ['Caffè Latte|295 · 335 · 375', 'Cappuccino|295 · 335 · 375', 'Flat White|315 · 355', 'Caramel Macchiato|345 · 385 · 425', 'Caffè Mocha|325 · 365 · 405', 'Caffè Americano|245 · 285 · 325', 'Espresso|195 · 225'] },
  { kind: 'image', title: 'Toffee Nut Latte', lines: ['Espresso, steamed milk, toffee nut', 'Back for the holidays'], image: 'latte' },
  { kind: 'list', title: 'Holiday Favourites', lines: ['Toffee Nut Latte|355 · 395 · 435', 'Peppermint Mocha|355 · 395 · 435', 'Caramel Brulée Latte|355 · 395 · 435', 'Chestnut Praline Latte|365 · 405 · 445', 'Irish Cream Cold Brew|365 · 405 · 445', 'Signature Hot Chocolate|285 · 325 · 365'] },
  { kind: 'image', title: 'Nitro Cold Brew', lines: ['Slow-steeped 20 hours, served on tap'], image: 'coldbrew' },
  { kind: 'list', title: 'Frappuccino® · Tea · Bakery', lines: ['Java Chip Frappuccino®|335 · 375 · 415', 'Caramel Frappuccino®|325 · 365 · 405', 'Chai Tea Latte|285 · 325 · 365', 'Teavana™ Tea|215 · 245 · 275', 'Butter Croissant|245', 'Blueberry Muffin|265', 'Chocolate Cake|325'] },
]
const ORDER = ['Toffee Nut Latte', 'Peppermint Mocha', 'Caffè Latte', 'Cappuccino', 'Flat White', 'Caramel Macchiato', 'Caffè Americano', 'Nitro Cold Brew', 'Java Chip Frappuccino®', 'Chai Tea Latte']
const SIZES = ['Tall', 'Grande', 'Venti']

/** Pieces of [lo, hi] left once the gaps are cut out. */
function subtract([lo, hi]: [number, number], gaps: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  let at = lo
  for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (g1 <= at || g0 >= hi) continue
    if (g0 > at) out.push([at, g0])
    at = Math.max(at, g1)
  }
  if (at < hi) out.push([at, hi])
  return out
}

/** A hanging sign: a black-steel frame with the lit legend both sides, on rods to the ceiling. */
function hangingSign(a: Area, c: CafeMaterials, d: Display, p: Object3D, text: string, x: number, y: number, z: number, yaw: number) {
  const { h } = a
  const t = c.canvas(512, 160, (cx, w, hh) => {
    cx.fillStyle = '#1e3932'
    cx.fillRect(0, 0, w, hh)
    cx.strokeStyle = 'rgba(255,255,255,.35)'
    cx.lineWidth = 3
    cx.strokeRect(10, 10, w - 20, hh - 20)
    cx.fillStyle = '#ffffff'
    cx.textAlign = 'center'
    cx.textBaseline = 'middle'
    cx.font = `700 ${Math.round(hh * 0.38)}px "Inter", "Helvetica Neue", Arial, sans-serif`
    cx.fillText(text, w / 2, hh * 0.53)
  })
  const m = d.lit(new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.4 }))
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  p.add(g)
  h.box(g, 0.84, 0.29, 0.04, a.x.iron, 0, 0, 0)
  decal(g, m, 0.8, 0.25, 0, 0, 0.0205)
  decal(g, m, 0.8, 0.25, 0, 0, -0.0205, PI)
  for (const dx of [-0.32, 0.32]) h.cyl(g, 0.004, 0.004, CEIL - y - 0.14, a.x.iron, dx, (CEIL - y) / 2 + 0.07, 0, 4)
  return g
}

/* ---------- the counter ---------- */

function counter(a: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display, amber: Material) {
  const { h, f } = a
  const p = a.g
  const C = COUNTER
  const top = FL + C.top
  const caseLen = 1.3
  const caseR = C.r0 + 0.36
  const half = Math.atan2(caseLen / 2, caseR)
  const pa0 = STATIONS.pastry - half
  const pa1 = STATIONS.pastry + half
  // Where the staff side's fridges stand, cut out of the counter's body.
  const fridges = [2.89, 3.12]
  const fw = 0.3 / 2.9
  const gaps = fridges.map((f0): [number, number] => [f0 - fw - 0.004, f0 + fw + 0.004])
  const runs: [number, number][] = [[C.a0, pa0], [pa1, C.a1]]

  for (const [r0, r1] of runs) {
    h.solid(p, sector(C.r0 + 0.07, C.r1 - 0.05, r0 + 0.005, r1 - 0.005), FL, FL + 0.1, f.bronze, 0.004)
    for (const [b0, b1] of subtract([r0, r1], gaps)) h.solid(p, sector(C.r0 + 0.02, C.r1 - 0.012, b0, b1), FL + 0.1, top - 0.04, cf.blackSteel, 0.004)
    // The customers' face in the house green tile, the staff side's face in blackened steel.
    ring(p, cf.greenTile, r0, r1, C.r0, C.r0, FL + 0.1, top - 0.05, true)
    // The top: dark honed marble with a soft edge, a shadow gap of light under its lip.
    h.solid(p, sector(C.r0 - 0.06, C.r1 + 0.03, r0 - 0.004, r1 + 0.004), top - 0.04, top, f.stoneTop, 0.008)
    ring(p, a.lit.led, r0 + 0.01, r1 - 0.01, C.r0 + 0.004, C.r0 + 0.004, top - 0.075, top - 0.06, true)
  }
  ring(p, cf.blackSteel, pa1, C.a1, C.r1 - 0.008, C.r1 - 0.008, FL + 0.1, top - 0.04, false)
  // The ends, in walnut, full depth.
  for (const [ang, dir] of [[C.a0, -1], [C.a1, 1]] as const) radialFin(a, p, f.walnut, ang + dir * 0.006, C.r0 - 0.06, C.r1 + 0.03, FL, top - 0.04, 0.035)
  // A brass foot rail along the customers' face, on brackets.
  const fr = C.r0 - 0.13
  const n = 24
  rail(p, f.brass, Array.from({ length: n + 1 }, (_, i) => {
    const [px, pz] = P(pa1 + 0.03 + ((C.a1 - 0.05 - pa1 - 0.03) * i) / n, fr)
    return V(px, FL + 0.19, pz)
  }), 0.019)
  for (let ang = pa1 + 0.05; ang < C.a1 - 0.03; ang += 0.22) {
    const [bx, bz] = P(ang, (fr + C.r0) / 2)
    const br = h.box(p, 0.02, 0.02, C.r0 - fr, f.brass, bx, FL + 0.19, bz)
    br.rotation.y = ang
  }

  // The pastry case, set into the counter's line, its curved glass to the guests.
  const [px, pz] = P(STATIONS.pastry, caseR)
  shopInfo(s, pastryCase(s, c, p, px, pz, IN(STATIONS.pastry), caseLen, d.led), {
    title: 'Pastry case',
    kind: 'Starbucks · Refrigerated bakery case',
    body: 'The day\'s bakes under curved glass at 4 °C, on two lit tiers: butter croissants, blueberry and chocolate muffins, chocolate cake, banana bread, cookies and cake pops, each with its price. The baristas serve from behind through sliding doors — tap them.',
    specs: ['1.3 m, two LED-lit tiers', 'Curved front glass; sliding staff doors', 'Baked fresh and delivered before opening'],
  })

  // The order point: the till turned to the barista, its customer display to the guest, the card
  // terminal at the counter's edge; the cash drawer under the top on the staff side.
  const ta = STATIONS.till
  const [tx, tz] = P(ta, 2.93)
  till(s, c, p, tx, top, tz, OUT(ta))
  const [kx, kz] = P(ta - 0.07, C.r0 + 0.13)
  const term = new Group()
  term.position.set(kx, top, kz)
  term.rotation.y = IN(ta)
  p.add(term)
  h.cyl(term, 0.045, 0.05, 0.02, c.blackMatte, 0, 0.01, 0, 20)
  const pad = h.soft(term, 0.08, 0.03, 0.15, 0.01, c.blackMatte, 0, 0.05, 0)
  pad.rotation.x = 0.35
  h.box(term, 0.06, 0.004, 0.06, c.blackGloss, 0, 0.068, 0.02).rotation.x = 0.35
  const [cdx, cdz] = P(ta, C.r1)
  cashDrawer(s, c, p, cdx, top - 0.13, cdz, OUT(ta))
  for (const [i, size] of (['tall', 'grande', 'venti'] as const).entries()) {
    const [ux, uz] = P(ta + 0.1 + i * 0.035, 3.08)
    cupStack(s, c, p, size, ux, top, uz, 12)
  }
  {
    const [sx, sz] = P(ta - 0.04, 2.72)
    hangingSign(a, c, d, p, 'ORDER HERE', sx, FL + 2.55, sz, IN(ta - 0.04))
  }

  // The espresso bar: two machines facing the baristas, the house green and the siren to the room.
  const machines = STATIONS.espresso.map((ea, i) => {
    const [mx, mz] = P(ea, 2.9)
    const mach = espressoMachine(s, c, p, mx, top, mz, OUT(ea), c.siren)
    shopInfo(s, mach, {
      title: `Espresso machine ${i + 1}`,
      kind: 'Starbucks · Super-automatic espresso machine',
      body: 'The bar\'s workhorse: it grinds, doses, tamps and extracts each shot itself from its two hoppers of Starbucks® Espresso Roast, and steams milk at either side. The baristas work its touch screen. Tap the screen to pull a double shot, or a steam knob to steam milk.',
      specs: ['Two bean hoppers, built-in burr grinders', 'A double shot in about 25 seconds', 'Two steam wands with auto-texturing', 'House green and the siren to the room'],
    })
    return mach
  })
  {
    const [bx, bz] = P((STATIONS.espresso[0] + STATIONS.espresso[1]) / 2, 3.04)
    h.soft(p, 0.14, 0.12, 0.14, 0.02, c.blackMatte, bx, top + 0.06, bz)
    h.cyl(p, 0.015, 0.015, 0.14, c.rubber, bx, top + 0.12, bz, 10).rotation.x = PI / 2
  }

  // The hand-off: drinks waiting under the lit sign, lids, sleeves and straws to hand.
  const ha = STATIONS.handoff
  const ho = new Group()
  ho.position.set(...xyz(P(ha, 2.72), top))
  ho.rotation.y = IN(ha)
  p.add(ho)
  cup(s, c, ho, 'grande', -0.18, 0, 0, 0, true, true, c.siren)
  coldCup(s, c, ho, 0.0, 0, 0.02, c.espresso, true)
  cup(s, c, ho, 'venti', 0.2, 0, -0.02, 0, true, true, c.siren)
  shopInfo(s, ho, {
    title: 'Hand-off',
    kind: 'Starbucks · Order collection',
    body: 'Where each finished drink is called by name and set down: a grande Toffee Nut Latte, an iced Caffè Latte with cold foam and a venti Caffè Americano are waiting now. Order at the order point and yours appears here. The stair to the upper lounge starts just beyond.',
    specs: ['Under the lit Pick Up sign', 'Lids, sleeves, stirrers and straws to hand'],
  })
  // The drink being made for the visitor: hidden until their order is ready.
  const order = live(p, 'order', 'sbux')
  order.visible = false
  {
    const [ox, oz] = P(ha + 0.07, 2.66)
    cup(s, c, order, 'grande', ox, top, oz, IN(ha), true, true, c.siren)
  }
  {
    const [sx, sz] = P(ha, 2.72)
    hangingSign(a, c, d, p, 'PICK UP', sx, FL + 2.55, sz, IN(ha))
  }
  {
    // The condiment end: a walnut caddy of lids, sleeves and stirrers.
    const [qx, qz] = P(C.a1 - 0.05, 2.85)
    const q = new Group()
    q.position.set(qx, top, qz)
    q.rotation.y = ALONG(C.a1)
    p.add(q)
    h.span(q, f.walnut, -0.2, 0.2, 0, 0.12, -0.14, 0.14)
    for (let i = 0; i < 4; i++) h.cyl(q, 0.045, 0.045, 0.1, i % 2 ? c.lidWhite : c.sleeve, -0.15 + i * 0.1, 0.17, 0, 18)
    for (let i = 0; i < 9; i++) h.cyl(q, 0.002, 0.002, 0.2, f.walnut, -0.04 + (i % 3) * 0.008, 0.2, 0.08 + Math.floor(i / 3) * 0.008, 4)
  }

  // Under the top on the staff side: two fridges of milk, drawers.
  fridges.forEach((fa, i) => {
    const [fx, fz] = P(fa, C.r1 - 0.3)
    fridge(s, c, p, `cup_counter_${i}`, fx, fz, OUT(fa), 0.59, C.top - 0.06, i ? 1 : -1)
  })
  for (const [i, da] of [2.64, 2.72].entries()) {
    // Built in a frame turned to face the staff side, so each runs straight out towards the barista.
    const [dx, dz] = P(da, C.r1 - 0.25)
    const dg = new Group()
    dg.position.set(dx, 0, dz)
    dg.rotation.y = OUT(da)
    p.add(dg)
    drawer(a, dg, `sbux_counter_${i}`, 'Drawer', [0, top - 0.16, 0], [0.42, 0.16, 0.5], f.walnut, [0, 1], 0.35)
  }

  // The counter gate across the staff aisle at the hand-off's end: a half door in walnut.
  const ga = C.a1 + 0.035
  door(a, p, { name: 'sbux_gate', label: 'Counter gate', hinge: P(ga, C.r1 + 0.01), dir: [Math.sin(ga), Math.cos(ga)], swing: tangent(ga).map((v) => -v) as [number, number], width: BACKBAR.r0 - C.r1 - 0.04, height: 0.98, y: FL + 0.03, leaf: f.walnut, t: 0.035 })

  // The cloches over the counter.
  for (const ang of [2.02, 2.33, 2.64, 2.95, 3.25]) {
    const [lx, lz] = P(ang, 2.86)
    cloche(a, cf, p, lx, FL + 2.28, lz, CEIL, amber)
  }

  info(a, { min: V(CX + 0.4, FL, CZ - 3.3), max: V(CX + 3.3, FL + 1.1, CZ - 0.6) }, {
    title: 'The counter',
    kind: 'Starbucks · Service counter',
    body: 'One sweep of counter round the back of the cup, faced in the house green in a hand-glazed tile under a dark honed marble top, with a line of light under its lip and a brass foot rail. Along it, in the order a guest meets them: the pastry case, the order point, the two espresso machines with their green faces to the room, and the hand-off. Amber glass cloches on copper galleries hang over it.',
    specs: ['About 4.5 m on its arc, 1.0 m high', 'Hand-glazed green tile, Nero marble top', 'Staff side: milk fridges, drawers, cash drawer', 'Counter gate at the hand-off end'],
  }, 'counter')
  return { machines, order }
}

/** A plan point and a height as a position triple. */
const xyz = ([x, z]: [number, number], y: number): [number, number, number] => [x, y, z]

/* ---------- the back bar ---------- */

function backBar(a: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display) {
  const { h, f, x } = a
  const p = a.g
  const B = BACKBAR
  const bt = FL + B.top
  const rm = (B.r0 + B.r1) / 2
  const fridges = [2.79, 2.95]
  const fw = 0.3 / rm
  const gaps = fridges.map((f0): [number, number] => [f0 - fw - 0.003, f0 + fw + 0.003])
  h.solid(p, sector(B.r0 + 0.06, B.r1 - 0.02, B.a0 + 0.01, B.a1 - 0.01), FL, FL + 0.1, f.bronze, 0.004)
  for (const [b0, b1] of subtract([B.a0, B.a1], gaps)) h.solid(p, sector(B.r0 + 0.025, B.r1 - 0.01, b0, b1), FL + 0.1, bt - 0.035, cf.blackSteel, 0.004)
  h.solid(p, sector(B.r0 - 0.025, B.r1, B.a0, B.a1), bt - 0.035, bt, f.stone, 0.006)
  for (const ang of [B.a0, B.a1]) radialFin(a, p, f.walnut, ang, B.r0 - 0.025, B.r1, FL, bt - 0.035, 0.025)
  // The baristas' mat along the aisle.
  a.h.plate(p, sector(COUNTER.r1 + 0.08, B.r0 - 0.06, B.a0 + 0.02, B.a1 - 0.02), [], FL + 0.008, c.rubber, true)

  // Walnut cupboard doors along the aisle face; the milk fridges under the blenders.
  const ht = B.top - 0.1 - 0.045
  let k = 0
  for (const [d0, d1] of subtract([B.a0 + 0.004, B.a1 - 0.004], gaps)) {
    const w = (d1 - d0) * (B.r0 + 0.02)
    const nDoors = Math.max(1, Math.round(w / 0.5))
    const dw = (d1 - d0) / nDoors
    for (let i = 0; i < nDoors; i++) {
      const s0 = d0 + i * dw + 0.002
      const am = s0 + dw / 2
      const hinge = P(s0, B.r0 + 0.012)
      const end = P(s0 + dw - 0.004, B.r0 + 0.012)
      const len = Math.hypot(end[0] - hinge[0], end[1] - hinge[1])
      cabinetDoor(a, p, `sbux_backbar_${k++}`, 'Cupboard door', [hinge[0], FL + 0.1, hinge[1]], [(end[0] - hinge[0]) / len, (end[1] - hinge[1]) / len], inward(am), len, ht, f.walnut)
    }
  }
  fridges.forEach((fa, i) => {
    const [fx, fz] = P(fa, B.r0 + 0.3)
    fridge(s, c, p, `cup_backbar_${i}`, fx, fz, IN(fa), 0.59, B.top - 0.04, i ? 1 : -1)
  })
  // Stock behind the doors: sleeves of cups, lids, bags of beans.
  for (let ang = B.a0 + 0.06; ang < B.a1 - 0.04; ang += 0.11) {
    if (gaps.some(([g0, g1]) => ang > g0 - 0.05 && ang < g1 + 0.05)) continue
    const [sx, sz] = P(ang, rm + 0.05)
    h.box(p, 0.16, 0.24, 0.12, ang % 0.22 < 0.11 ? c.wrap : c.sleeve, sx, FL + 0.24, sz).rotation.y = ang
    const [bx, bz] = P(ang + 0.03, rm + 0.08)
    beanBag(s, c, p, bx, FL + 0.48, bz, IN(ang), Math.round(ang * 10))
  }
  h.plate(p, sector(B.r0 + 0.04, B.r1 - 0.03, B.a0 + 0.02, B.a1 - 0.02), [], FL + 0.47, x.whiteSheet, true)

  // On the top: the retail grinder, the hand sink, the batch brewer, the cold brew tap, the syrups,
  // the blenders over the fridges, the tea tins and the cup stacks.
  /** A place on the back bar's top at angle ang: x, y, z. */
  const on = (ang: number, r = rm + 0.03): [number, number, number] => xyz(P(ang, r), bt)
  shopInfo(s, grinder(s, c, p, ...on(2.05), IN(2.05)), {
    title: 'Coffee grinder', kind: 'Starbucks · Retail bean grinder',
    body: 'Grinds a bag of whole beans to order for whatever the guest brews at home — coarse for a press, medium for a pour-over, fine for espresso. Tap its start key to grind.',
    specs: ['Commercial burr grinder', '15 grind settings'],
  })
  {
    // The hand sink: a steel bowl let into the marble, a gooseneck tap that runs.
    const ang = 2.2
    const [sx, , sz] = on(ang)
    const sink = new Group()
    sink.position.set(sx, bt, sz)
    sink.rotation.y = IN(ang)
    p.add(sink)
    h.span(sink, c.brushed, -0.18, 0.18, -0.002, 0.003, -0.16, 0.16)
    h.span(sink, c.blackMatte, -0.15, 0.15, -0.004, 0.001, -0.13, 0.13)
    const neck = tube(sink, [0, 0.0, -0.16], [0, 0.3, -0.16], 0.012, c.polished)
    void neck
    tube(sink, [0, 0.3, -0.16], [0, 0.3, -0.04], 0.012, c.polished)
    tube(sink, [0, 0.3, -0.04], [0, 0.24, -0.02], 0.01, c.polished)
    const water = new Mesh(new CylinderGeometry(0.006, 0.008, 0.23, 8), x.water)
    water.position.set(0, 0.12, -0.02)
    const tap = toggle(sink, 'sbux_hand_sink', 'Hand sink tap', false, (on2) => {
      water.visible = on2
    })
    tap.add(water)
    tap.position.set(0.08, 0.05, -0.16)
    h.cyl(tap, 0.012, 0.012, 0.06, c.polished, 0, 0, 0, 10).userData.front = true
    h.cyl(sink, 0.025, 0.03, 0.16, c.cupPaper, -0.13, 0.08, -0.12, 14)
  }
  shopInfo(s, batchBrewer(s, c, p, ...on(2.37, rm - 0.02), IN(2.37)), {
    title: 'Batch brewer', kind: 'Starbucks · Twin coffee brewer',
    body: 'Brews the coffee of the day — Pike Place® Roast, and a dark or blonde roast in turn — into insulated shuttles that keep it at its best for half an hour. Tap its start key to brew.',
    specs: ['Two brew heads, two shuttles', '1.9 L a batch', 'Coffee of the day, ground fresh'],
  })
  shopInfo(s, coldBrewTap(s, c, p, ...on(2.54), IN(2.54)), {
    title: 'Nitro cold brew', kind: 'Starbucks · Cold brew on tap',
    body: 'Cold brew steeped for twenty hours, kegged under the counter and poured on tap — straight, or through the nitrogen tap for a cascading, creamy pour. Pull a tap handle to pour.',
    specs: ['Cold brew and nitro taps', 'Kegged under the back bar'],
  })
  {
    const ang = 2.67
    const r = new Group()
    r.position.set(...on(ang))
    r.rotation.y = IN(ang)
    p.add(r)
    h.span(r, c.brushed, -0.36, 0.36, 0, 0.09, -0.16, -0.02)
    for (let i = 0; i < 5; i++) syrupBottle(s, c, r, -0.28 + i * 0.14, 0.09, -0.09, i)
    for (let i = 0; i < 5; i++) syrupBottle(s, c, r, -0.28 + i * 0.14, 0.0, 0.06, i + 3)
    info(a, r, { title: 'Syrups', kind: 'Starbucks · Syrup station', body: 'The pumps of syrup the drinks are flavoured with: vanilla, caramel, hazelnut, classic, and for the holidays toffee nut, peppermint and chestnut praline.', specs: ['One pump a Tall, three a Venti'] }, 'syrups')
  }
  const frappe = c.std({ color: '#c79c74', roughness: 0.6 }, 0.2)
  const mocha = c.std({ color: '#6b4430', roughness: 0.6 }, 0.2)
  fridges.forEach((ang, i) => {
    const b = blender(s, c, p, `cup_b${i}`, ...on(ang), IN(ang), i ? mocha : frappe)
    shopInfo(s, b, {
      title: `Blender ${i + 1}`, kind: 'Starbucks · High-speed blender in a sound enclosure',
      body: 'For the Frappuccino® blended beverages: ice, milk, coffee and the base blended smooth in seconds inside a quiet enclosure. Lift the enclosure, or press the start key to blend.',
      specs: ['Sound enclosure', 'Programmed for each size'],
    })
  })
  {
    const ang = 3.12
    for (let i = 0; i < 6; i++) {
      const [tx, tz] = P(ang - 0.06 + (i % 3) * 0.06, rm + (i < 3 ? 0.12 : -0.08))
      h.cyl(p, 0.045, 0.045, 0.12, i % 2 ? c.darkGreen : c.blackGloss, tx, bt + 0.06, tz, 18)
      h.cyl(p, 0.047, 0.047, 0.02, c.brushed, tx, bt + 0.13, tz, 18)
    }
  }
  for (const [i, size] of (['tall', 'grande', 'venti'] as const).entries()) {
    const [ux, uz] = P(3.24 + i * 0.03, rm)
    cupStack(s, c, p, size, ux, bt, uz, 14)
  }

  // Oak shelves on the green tile: mugs, tumblers and bags of whole beans.
  const mugs = [c.ceramic, c.ceramicBlack, c.ceramicSage, c.ceramicRust]
  for (const [i, ang] of [2.3, 2.54, 2.78, 3.02, 3.26].entries()) {
    const [sx, sz] = P(ang, RG - 0.005)
    const sh = wallShelf(s, c, p, sx, FL + 2.02, sz, IN(ang), 0.95, 0.24)
    for (let j = 0; j < 5; j++) {
      const u = -0.38 + j * 0.19
      if ((i + j) % 3 === 0) beanBag(s, c, sh, u, 0, 0.12, 0, i + j)
      else if ((i + j) % 3 === 1) mug(s, c, sh, u, 0, 0.12, 0, mugs[(i + j) % 4], c.siren, 1.25)
      else tumbler(s, c, sh, u, 0, 0.12, 0, (i + j) % 2 ? c.brushed : c.greenBody, c.siren)
    }
  }
  // Five lit menu boards over it, a little turned in, each in a black-steel frame.
  const boards = new Group()
  p.add(boards)
  MENU.forEach((b, i) => {
    const ang = 2.33 + i * 0.235
    const t = c.canvas(768, 512, menuBoard(b))
    const mat = d.lit(new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.35 }))
    const [mx, mz] = P(ang, RG - 0.06)
    const g = new Group()
    g.position.set(mx, FL + 2.78, mz)
    g.rotation.y = IN(ang)
    boards.add(g)
    h.box(g, 0.98, 0.68, 0.035, cf.blackSteel, 0, 0, -0.01)
    decal(g, mat, 0.94, 0.627, 0, 0, 0.009)
  })
  info(a, boards, {
    title: 'Menu boards',
    kind: 'Starbucks · Lit menu boards',
    body: 'Five lit boards over the back bar: the handcrafted espresso, this season\'s Toffee Nut Latte, the holiday favourites, nitro cold brew, and the Frappuccino®, tea and bakery menu, with prices in rupees for Tall, Grande and Venti. They are on the display switch by the stair.',
    specs: ['Prices in ₹ · Tall · Grande · Venti', 'Edge-lit, on the display circuit'],
  }, 'menu')
  info(a, { min: V(CX + 0.6, FL, CZ - 4.6), max: V(CX + 4.6, FL + 1.9, CZ - 1.3) }, {
    title: 'The back bar',
    kind: 'Starbucks · Back bar',
    body: 'Walnut cupboards under a white marble top, against a wall of hand-glazed green tile: the retail grinder, the hand sink, the twin batch brewer, the nitro cold brew taps, the syrups, two blenders over the milk fridges, the Teavana™ tins and the cup stacks. Oak shelves of mugs, tumblers and whole beans run above.',
    specs: ['Walnut and white marble', 'Milk fridges, cupboards of stock', 'Baristas\' anti-fatigue mat'],
  }, 'backbar')
}

/* ---------- the merchandise wall and the chiller ---------- */

function merchandise(a: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display) {
  const { h, f } = a
  const p = a.g
  const M = MERCH
  const len = M.r1 - M.r0
  const yaw = Math.atan2(-Math.cos(M.a), Math.sin(M.a))
  const [mx, mz] = P(M.a, (M.r0 + M.r1) / 2)
  const shelves = [0.86, 1.24, 1.62, 2.0]
  const sh = shelving(s, c, p, mx, mz, yaw, len, 0.36, shelves, 0.45)
  // Its back, to the baristas' side, in walnut; lights under each shelf.
  h.span(sh.g, f.walnut, -len / 2, len / 2, 0.0, 2.05, -0.03, 0.0)
  for (const y of shelves) h.span(sh.g, d.led, -len / 2 + 0.05, len / 2 - 0.05, y - 0.034, y - 0.03, 0.3, 0.33)
  const mugs = [c.ceramic, c.ceramicBlack, c.ceramicSage, c.ceramicRust]
  shelves.forEach((y, row) => {
    for (let j = 0; j < 6; j++) {
      const u = -len / 2 + 0.13 + j * ((len - 0.26) / 5)
      if (row === 0) beanBag(s, c, sh.g, u, y, 0.2, 0, j)
      else if (row === 1) mug(s, c, sh.g, u, y, 0.2, 0, mugs[j % 4], c.siren, 1.3)
      else if (row === 2) tumbler(s, c, sh.g, u, y, 0.2, 0, j % 2 ? c.brushed : c.greenBody, c.siren)
      else if (j % 2) h.box(sh.g, 0.12, 0.16, 0.08, c.darkGreen, u, y + 0.08, 0.2)
      else mug(s, c, sh.g, u, y, 0.2, 0, c.ceramic, c.siren, 1.6)
    }
  })
  info(a, sh.g, {
    title: 'Merchandise wall',
    kind: 'Starbucks · Retail',
    body: 'Whole-bean coffee to take home — Pike Place® Roast, Espresso Roast, Veranda Blend® and the Christmas Blend — with ceramic mugs, steel tumblers and the holiday gift tins, on oak and blackened-steel shelving that closes the counter\'s end. Pick something and it is added to your order at the till.',
    specs: ['Whole bean 250 g · ₹ 850', 'Ceramic mug 355 ml · ₹ 1,250', 'Stainless tumbler 473 ml · ₹ 2,150', 'Holiday gift tin · ₹ 1,450'],
    choices: { label: 'Choose', options: ['Christmas Blend 250 g', 'Pike Place® Roast 250 g', 'Ceramic mug', 'Stainless tumbler', 'Holiday gift tin'] },
    action: { label: 'Add to order', run: (choice) => `${choice ?? 'Christmas Blend 250 g'} added to your order — pay at the order point.` },
  }, 'merch')

  // The grab-and-go chiller against the north glass: bottled drinks, sandwiches, salads, yoghurts.
  const [cx, cz] = P(CHILLER.a, CHILLER.r)
  const g = new Group()
  g.position.set(cx, FL, cz)
  g.rotation.y = IN(CHILLER.a)
  p.add(g)
  const W = 0.66
  const D = 0.66
  const H = 1.98
  h.span(g, cf.blackSteel, -W / 2, W / 2, 0, 0.1, -D / 2, D / 2 - 0.04)
  h.span(g, cf.blackSteel, -W / 2, -W / 2 + 0.03, 0.1, H, -D / 2, D / 2)
  h.span(g, cf.blackSteel, W / 2 - 0.03, W / 2, 0.1, H, -D / 2, D / 2)
  h.span(g, cf.blackSteel, -W / 2, W / 2, 0.1, H, -D / 2, -D / 2 + 0.03)
  h.span(g, cf.blackSteel, -W / 2, W / 2, H - 0.26, H, -D / 2, D / 2)
  h.span(g, a.x.whiteSheet, -W / 2 + 0.03, W / 2 - 0.03, 0.1, 0.14, -D / 2 + 0.03, D / 2 - 0.05)
  const inside = d.lit(new MeshStandardMaterial({ color: '#f4f6f6', emissive: '#e8f2ff', emissiveIntensity: 0.35, roughness: 0.5 }))
  h.span(g, inside, -W / 2 + 0.03, W / 2 - 0.03, 0.14, H - 0.26, -D / 2 + 0.03, -D / 2 + 0.04)
  const drinks = [c.std({ color: '#e9a33a', roughness: 0.15 }, 0.6), c.std({ color: '#c4d9e4', roughness: 0.1 }, 0.8), c.std({ color: '#7d2e3b', roughness: 0.15 }, 0.6), c.std({ color: '#3c6e3a', roughness: 0.15 }, 0.6)]
  for (const [row, y] of [0.16, 0.58, 1.0, 1.38].entries()) {
    h.span(g, c.brushed, -W / 2 + 0.04, W / 2 - 0.04, y, y + 0.012, -D / 2 + 0.05, D / 2 - 0.08)
    for (let j = 0; j < 5; j++) {
      const u = -0.24 + j * 0.12
      if (row === 0 || row === 1) {
        for (let q = 0; q < 2; q++) {
          h.cyl(g, 0.032, 0.032, 0.2, drinks[(j + row) % 4], u, y + 0.112, -0.1 + q * 0.16, 14)
          h.cyl(g, 0.014, 0.018, 0.035, drinks[(j + row) % 4], u, y + 0.23, -0.1 + q * 0.16, 10)
          h.cyl(g, 0.015, 0.015, 0.012, c.lidWhite, u, y + 0.252, -0.1 + q * 0.16, 10)
        }
      } else if (row === 2) {
        // Sandwiches, cut on the diagonal, in their wedge boxes.
        for (let q = 0; q < 2; q++) {
          const w = h.cyl(g, 0.07, 0.07, 0.06, c.clearPlastic, u, y + 0.07, -0.08 + q * 0.16, 3)
          w.rotation.x = PI / 2
          const fill = h.cyl(g, 0.06, 0.06, 0.05, j % 2 ? c.bread : c.wrap, u, y + 0.06, -0.08 + q * 0.16, 3)
          fill.rotation.x = PI / 2
        }
      } else {
        for (let q = 0; q < 2; q++) {
          h.cyl(g, 0.055, 0.045, 0.07, c.clearPlastic, u, y + 0.047, -0.08 + q * 0.16, 16)
          h.cyl(g, 0.048, 0.04, 0.05, j % 2 ? c.cream : c.std({ color: '#6c8f3a', roughness: 0.8 }, 0.1), u, y + 0.035, -0.08 + q * 0.16, 16)
        }
      }
    }
  }
  // The header's lit legend, and the door: a full glass leaf in a steel frame.
  const legend = c.canvas(512, 128, (cx2, w, hh) => {
    cx2.fillStyle = '#1e3932'
    cx2.fillRect(0, 0, w, hh)
    cx2.fillStyle = '#ffffff'
    cx2.textAlign = 'center'
    cx2.textBaseline = 'middle'
    cx2.font = `700 ${Math.round(hh * 0.42)}px "Inter", Arial, sans-serif`
    cx2.fillText('GRAB & GO', w / 2, hh * 0.54)
  })
  decal(g, d.lit(new MeshStandardMaterial({ map: legend, emissiveMap: legend, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.4 })), W - 0.08, 0.2, 0, H - 0.13, D / 2 + 0.001)
  const glass = a.x.glassPartition
  const leaf = cabinetDoor(a, g, 'sbux_chiller', 'Chiller door', [-W / 2 + 0.02, 0.12, D / 2 - 0.02], [1, 0], [0, 1], W - 0.04, H - 0.4, glass)
  for (const [y0, y1] of [[0, 0.04], [H - 0.44, H - 0.4]]) h.span(leaf, c.brushed, 0, W - 0.04, y0, y1, -0.012, 0.012)
  for (const u of [0, W - 0.06]) h.span(leaf, c.brushed, u, u + 0.02, 0, H - 0.4, -0.012, 0.012)
  info(a, g, {
    title: 'Grab & Go chiller',
    kind: 'Starbucks · Refrigerated self-serve',
    body: 'For a guest in a hurry: bottled water and juices, Starbucks® bottled Frappuccino®, sandwiches cut on the diagonal, salads and yoghurt parfaits, chilled to 3 °C behind a glass door. Take what you like and pay at the order point.',
    specs: ['Glass door, LED-lit interior', 'Made fresh, delivered daily'],
  }, 'chiller')
}

/* ---------- seating ---------- */

function seating(a: Area, s: Shop, c: CafeMaterials, cf: CupFinishes) {
  const { h, f } = a
  const p = a.g
  const W = WINDOW_BAR
  const rOut = glassIn(FL + 1.0) - 0.05
  h.solid(p, sector(W.r0, rOut, W.a0, W.a1), FL + W.top - 0.04, FL + W.top, cf.oak, 0.008)
  for (const ang of [W.a0 + 0.04, (W.a0 + W.a1) / 2, W.a1 - 0.04]) radialFin(a, p, cf.blackSteel, ang, W.r0 + 0.06, rOut - 0.02, FL, FL + W.top - 0.04, 0.035)
  ring(p, cf.blackSteel, W.a0, W.a1, W.r0 + 0.08, W.r0 + 0.08, FL + W.top - 0.2, FL + W.top - 0.04, true)
  rail(p, cf.blackSteel, Array.from({ length: 17 }, (_, i) => {
    const [x, z] = P(W.a0 + 0.03 + ((W.a1 - W.a0 - 0.06) * i) / 16, W.r0 + 0.05)
    return V(x, FL + 0.24, z)
  }), 0.015)
  for (const sa of W.stools) {
    const [sx, sz] = P(sa, W.stoolR)
    stool(s, c, p, sx, sz, IN(sa))
    // A power point under the bar's edge at each seat.
    const [ox, oz] = P(sa, W.r0 + 0.09)
    h.box(p, 0.09, 0.06, 0.02, a.x.plasticLight, ox, FL + W.top - 0.12, oz).rotation.y = IN(sa)
  }
  // A cup and the paper on the bar.
  {
    const [ux, uz] = P(0.78, 4.28)
    cup(s, c, p, 'tall', ux, FL + W.top, uz, 0, true, true, c.siren)
  }
  info(a, { min: V(CX + 1.2, FL, CZ + 0.5), max: V(CX + 4.6, FL + 1.2, CZ + 4.3) }, {
    title: 'Window bar',
    kind: 'Starbucks · Bar seating',
    body: 'An oak bar along the north glass with four high stools, a power point at each and the forecourt and the HMDA road beyond: a coffee on the way somewhere.',
    specs: ['Seats 4', 'Oak top 1.05 m high on blackened steel', 'Power and USB at each seat'],
  }, 'window_bar')

  // The round high table in the middle, for four.
  const T = HIGH_TABLE
  roundHighTable(s, c, p, T.x, T.z, T.r)
  for (let i = 0; i < 4; i++) {
    const t = PI / 4 + (i * PI) / 2
    stool(s, c, p, T.x + Math.cos(t) * 0.72, T.z + Math.sin(t) * 0.72, 0)
  }
  cup(s, c, p, 'grande', T.x - 0.12, FL + 1.05, T.z + 0.06, 0.4, true, true, c.siren)
  coldCup(s, c, p, T.x + 0.14, FL + 1.05, T.z - 0.08, c.espresso, true)
  info(a, { min: V(T.x - 1.0, FL, T.z - 1.0), max: V(T.x + 1.0, FL + 1.1, T.z + 1.0) }, {
    title: 'High table',
    kind: 'Starbucks · Table seating',
    body: 'A round oak high table on a blackened-steel column, with four oak-seated stools — for a quick coffee with a friend while the order is made.',
    specs: ['Seats 4', 'Oak, 0.84 m across, 1.05 m high'],
  }, 'high_table')
  void f
}

/* ---------- under the stair ---------- */

function underStair(a: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display) {
  const { h, f } = a
  const p = a.g
  const U = UNDER.store
  const sAt = (ang: number) => (ang - STAIR.a0) * STAIR.rw
  const rin = STAIR.r0 - 0.02
  const rout = STAIR.r1 + 0.04
  const door0 = 4.64
  const doorH = 1.85
  // The enclosure: walnut panelling from the floor up to the stair's underside, inside and out.
  const wall = (r: number, a0: number, a1: number, y0: (sv: number) => number, facing: Vector3) => {
    const n = Math.max(2, Math.ceil(((a1 - a0) * r) / 0.12))
    sweep(p, f.walnut, n, (i) => {
      const ang = a0 + ((a1 - a0) * i) / n
      const sv = sAt(ang)
      const [x, z] = P(ang, r)
      return [V(x, y0(sv), z), V(x, Math.max(y0(sv) + 0.001, soffitAt(sv) - 0.005), z)]
    }, facing)
  }
  const inwardAt = (ang: number) => V(-Math.sin(ang), 0, -Math.cos(ang))
  wall(rin, STAIR.a0 + 0.004, door0, () => FL, inwardAt(STAIR.a0))
  wall(rin, door0, U.a1, () => FL + doorH, inwardAt(door0))
  wall(rout, STAIR.a0 + 0.004, U.a1, () => FL, inwardAt(STAIR.a0).multiplyScalar(-1))
  // A bronze kick along the inside face.
  ring(p, f.bronze, STAIR.a0 + 0.01, door0, rin - 0.004, rin - 0.004, FL, FL + 0.08, true)
  // Its end wall, radial, to the underside.
  const endS = sAt(U.a1)
  radialFin(a, p, f.walnut, U.a1, rin, rout, FL, soffitAt(endS) - 0.005, 0.03)
  const dw = (U.a1 - door0) * rin - 0.03
  door(a, p, { name: 'sbux_store', label: 'Store under the stair', hinge: P(door0 + 0.004, rin), dir: tangent(door0 + (U.a1 - door0) / 2), swing: inward(door0 + 0.1), width: dw, height: doorH - 0.02, y: FL, leaf: f.walnut, t: 0.035, handle: f.bronze })
  // Inside: shelves of stock, the café's dry store.
  for (const y of [FL + 0.4, FL + 0.95]) h.plate(p, sector(rin + 0.35, rout - 0.05, 4.46, U.a1 - 0.03), [], y, a.x.galvanised, true)
  for (let ang = 4.48; ang < U.a1 - 0.05; ang += 0.075) {
    for (const y of [FL + 0.4, FL + 0.95]) {
      const [bx, bz] = P(ang, (rin + rout) / 2 + 0.15)
      h.box(p, 0.2, 0.28, 0.3, (Math.round(ang * 40) % 3 ? c.sleeve : a.x.cardboard), bx, y + 0.14, bz).rotation.y = ang
    }
  }
  info(a, { min: V(CX - 4.5, FL, CZ - 2.4), max: V(CX - 3.0, FL + 1.9, CZ + 0.8) }, {
    title: 'Store under the stair',
    kind: 'Starbucks · Dry store',
    body: 'The space under the stair\'s low end, closed in in walnut panelling: shelves of cups, lids, sleeves, beans and syrups to restock the bar through the day. Its door opens from the café.',
    specs: ['Galvanised shelving', 'Walnut-panelled enclosure'],
  }, 'store')

  // Under the high end, where there is headroom, a lit walnut plinth of the season's merchandise.
  const L = UNDER.plinth
  h.solid(p, sector(3.5, 4.36, L.a0, L.a1), FL, FL + 0.4, f.walnut, 0.01)
  h.solid(p, sector(3.48, 4.38, L.a0 - 0.006, L.a1 + 0.006), FL + 0.4, FL + 0.43, f.stoneTop, 0.006)
  ring(p, d.led, L.a0 + 0.01, L.a1 - 0.01, 3.52, 3.52, FL + 0.37, FL + 0.38, true)
  const mugs = [c.ceramic, c.ceramicBlack, c.ceramicRust, c.ceramicSage]
  let i = 0
  for (let ang = L.a0 + 0.04; ang < L.a1 - 0.02; ang += 0.07) {
    for (const r of [3.72, 4.12]) {
      const [x, z] = P(ang, r)
      const y = FL + 0.43
      const k = (i++) % 4
      if (k === 0) beanBag(s, c, p, x, y, z, IN(ang), i)
      else if (k === 1) mug(s, c, p, x, y, z, IN(ang), mugs[i % 4], c.siren, 1.3)
      else if (k === 2) tumbler(s, c, p, x, y, z, IN(ang), i % 2 ? c.brushed : c.greenBody, c.siren)
      else {
        // A coffee press: glass, steel frame and plunger.
        h.cyl(p, 0.05, 0.05, 0.19, c.clearPlastic, x, y + 0.1, z, 18)
        h.cyl(p, 0.052, 0.052, 0.02, c.brushed, x, y + 0.01, z, 18)
        h.cyl(p, 0.052, 0.052, 0.025, c.brushed, x, y + 0.2, z, 18)
        h.cyl(p, 0.004, 0.004, 0.08, c.brushed, x, y + 0.25, z, 6)
        h.sphere(p, 0.012, c.blackGloss, x, y + 0.29, z)
      }
    }
  }
  info(a, { min: V(CX - 4.5, FL, CZ + 0.8), max: V(CX - 2.0, FL + 0.9, CZ + 3.6) }, {
    title: 'Holiday collection',
    kind: 'Starbucks · Merchandise display',
    body: 'The season\'s collection on a lit walnut plinth under the stair, in view of the forecourt through the glass: whole beans, ceramic mugs, steel tumblers and coffee presses. Pick something and it is added to your order at the till.',
    specs: ['Coffee press 8-cup · ₹ 2,450', 'Ceramic mug · ₹ 1,250', 'Stainless tumbler · ₹ 2,150', 'Christmas Blend 250 g · ₹ 850'],
    choices: { label: 'Choose', options: ['Coffee press', 'Ceramic mug', 'Stainless tumbler', 'Christmas Blend 250 g'] },
    action: { label: 'Add to order', run: (choice) => `${choice ?? 'Coffee press'} added to your order — pay at the order point.` },
  }, 'collection')
  // A potted olive under the landing.
  const [tx, tz] = P(5.05, 3.95)
  h.cyl(p, 0.24, 0.2, 0.46, f.planter, tx, FL + 0.23, tz, 28)
  h.cyl(p, 0.22, 0.22, 0.02, f.soil, tx, FL + 0.45, tz, 24)
  h.tree(h.at(tx, tz, 0, FL + 0.44), 0, 0, 1.55, 51)
  void cf
}

/* ---------- the floor ---------- */

export interface CupGround {
  machines: Group[]
  order: Group
}

export function buildCupGround(a: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display): CupGround {
  const amber = a.lighting.glow(cf.amber.clone(), 0.5)
  a.circuit.glows.push(amber)
  const { machines, order } = counter(a, s, c, cf, d, amber)
  backBar(a, s, c, cf, d)
  merchandise(a, s, c, cf, d)
  seating(a, s, c, cf)
  underStair(a, s, c, cf, d)

  // The order point takes an order: the drink chosen at the till is made on the first machine
  // and set down at the hand-off.
  let number = 214
  const brew = (() => {
    let b: Object3D | undefined
    machines[0].traverse((o) => {
      if (!b && o.name.startsWith('button_sbux_brew')) b = o
    })
    return b
  })()
  const [tx, tz] = P(STATIONS.till, 2.85)
  info(a, { min: V(tx - 0.35, FL + 0.9, tz - 0.35), max: V(tx + 0.35, FL + 1.55, tz + 0.35) }, {
    title: 'Order point',
    kind: 'Starbucks · Order and pay',
    body: 'Order here: the barista rings it up on the till, the total shows on the display facing you, and you pay by card, phone or UPI at the terminal on the counter. Choose a drink and place the order — it is made on the espresso bar and set down at the hand-off with your name on the cup.',
    specs: ['Contactless, chip, UPI and Starbucks Rewards', 'Order ahead in the app, collect at the hand-off'],
    choices: { label: 'Your drink', options: ORDER.flatMap((dname) => SIZES.map((size) => `${size} ${dname}`)).filter((_, i) => i % 3 === 1 || i < 3) },
    action: {
      label: 'Place order',
      run: (choice) => {
        number += 1
        order.visible = false
        ;(brew?.userData.press as (() => void) | undefined)?.()
        play({ dur: 4.4, step: () => {}, done: () => { order.visible = true } }, order)
        return `Order #${number} · ${choice ?? 'Grande Toffee Nut Latte'}. Your shots are being pulled now — collect it at the hand-off under the Pick Up sign.`
      },
    },
  }, 'order')

  // The switches, on the tile by the stair's foot: the café's lights, and the boards and displays.
  const sa = BACKBAR.a1 + 0.05
  const [wx, wz] = P(sa, RG - 0.012)
  const [nx, nz] = inward(sa)
  lightSwitch(a, wx, wz, FL + 1.2, nx, nz, 'Café lights')
  const [w2x, w2z] = P(sa + 0.05, RG - 0.012)
  lightSwitch({ ...a, circuit: d.circuit }, w2x, w2z, FL + 1.2, nx, nz, 'Menu boards & displays')

  // The lamps: over the counter, under the drum, on the stair, at the window.
  lamp(a, ...xyz(P(2.25, 2.5), FL + 2.7), 5.5, 6.5, '#ffd9a8')
  lamp(a, ...xyz(P(2.95, 2.5), FL + 2.7), 5.5, 6.5, '#ffd9a8')
  lamp(a, CX, FL + 2.55, CZ + 0.6, 4.5, 8.0, '#ffe2bb')
  lamp(a, ...xyz(P(4.75, 3.4), FL + 2.6), 3.5, 5.5, '#ffe0b5')
  lamp(a, ...xyz(P(0.85, 3.5), FL + 2.7), 3.5, 5.0, '#ffe2bb')
  void MERCH
  return { machines, order }
}
