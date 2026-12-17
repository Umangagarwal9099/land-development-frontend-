import { Group, MeshStandardMaterial, Vector3, type Material, type Object3D } from 'three'
import { decal } from '../../kalakalMall/interior/shops/cafe'
import type { CafeMaterials } from '../../kalakalMall/interior/shops/cafeArt'
import { beanBag, mug, sirenDisc } from '../../kalakalMall/interior/shops/cafeDecor'
import type { Shop } from '../../kalakalMall/interior/shops/kit'
import { door, info, lamp, lightSwitch, type Area } from '../ground/interact'
import type { P2 } from '../lobby/parts'
import type { CupFinishes } from './finishes'
import { cafeChair, clubChair, floorLamp, globe, lowTable, taskLamp } from './furniture'
import type { Display } from './ground'
import { radialFin, ring } from './shell'
import { BACK_ROOM, BANQUETTE, circle, COMMUNITY, CX, CZ, FL1, IN, LAPTOP, LOUNGE, OUT, P, R1, sector, TOP } from './plan'

/*
 * The upper floor: the lounge, one tall room under the cup's lettered band, glazed from 0.6 m up
 * all round its front.
 *
 * The stair lands at the front glass beside the doors below. Ahead, across the room, the back is
 * a full-height wall of walnut fins on deep green with the siren lit in a brass ring and the name
 * in brass under it; at its foot a long banquette in green leather with three marble tables, and
 * at its north end the door to the back room. In the middle the community table, 2.5 m of oak,
 * under a cluster of hand-blown amber globes hanging from the ceiling's oculus. Two pairs of
 * leather club chairs face each other across low tables at the front glass; on the north glass a
 * laptop bar of three seats with green-shaded desk lamps and power at each. Round the stair, the
 * opening is guarded in glass.
 */

const PI = Math.PI
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** A laptop, open, facing local +z (its user). */
function laptop(u: Area, c: CafeMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const { h } = u
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  p.add(g)
  h.span(g, c.brushed, -0.16, 0.16, 0, 0.014, -0.11, 0.11)
  h.span(g, c.blackMatte, -0.14, 0.14, 0.014, 0.016, -0.02, 0.08)
  const lid = new Group()
  lid.position.set(0, 0.014, -0.11)
  lid.rotation.x = -0.32
  g.add(lid)
  h.span(lid, c.brushed, -0.16, 0.16, 0, 0.21, -0.008, 0)
  h.box(lid, 0.3, 0.19, 0.002, u.x.screenSheet, 0, 0.105, 0.002)
}

/** A cup and saucer, standing at y. */
function cupSaucer(u: Area, s: Shop, c: CafeMaterials, p: Object3D, x: number, y: number, z: number) {
  u.h.cyl(p, 0.07, 0.065, 0.008, c.ceramic, x, y + 0.004, z, 20)
  mug(s, c, p, x, y + 0.008, z, 0.6, c.ceramic, c.siren, 0.85)
}

/* ---------- the feature wall and the back room ---------- */

function featureWall(u: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display) {
  const { h, f, x } = u
  const p = u.g
  const B = BACK_ROOM
  const z0 = B.z - B.t / 2
  const z1 = B.z + B.t / 2
  const xa = CX - 4.25
  const xb = CX + 4.25
  const head = FL1 + 2.15
  // The partition: deep green on the room's side, plaster on the back room's; the door's opening.
  for (const [x0, x1, y0] of [[xa, B.door.x0, FL1], [B.door.x1, xb, FL1], [B.door.x0, B.door.x1, head]] as const) {
    h.span(p, cf.greenPlaster, x0, x1, y0, TOP, z1 - 0.01, z1)
    h.span(p, f.plaster, x0, x1, y0, TOP, z0, z1 - 0.01)
  }
  // Walnut fins the full height, 150 mm apart; over the door they stop at its head.
  for (let fx = B.x0 + 0.12; fx < B.x1 - 0.08; fx += 0.15) {
    const overDoor = fx > B.door.x0 - 0.06 && fx < B.door.x1 + 0.06
    h.span(p, f.walnut, fx - 0.018, fx + 0.018, overDoor ? head + 0.06 : FL1, TOP - 0.02, z1, z1 + 0.075)
  }
  // The door: a walnut leaf in a bronze architrave, opening into the lounge.
  for (const [x0, x1] of [[B.door.x0 - 0.06, B.door.x0], [B.door.x1, B.door.x1 + 0.06]]) h.span(p, f.bronze, x0, x1, FL1, head + 0.06, z0 - 0.01, z1 + 0.085)
  h.span(p, f.bronze, B.door.x0 - 0.06, B.door.x1 + 0.06, head, head + 0.06, z0 - 0.01, z1 + 0.085)
  door(u, p, { name: 'sbux_back_room', label: 'Back room door', hinge: [B.door.x0, B.z], dir: [1, 0], swing: [0, 1], width: B.door.x1 - B.door.x0, height: head - FL1 - 0.01, y: FL1, leaf: f.walnut, t: 0.045, plate: x.plate('STAFF ONLY') })
  // The siren, lit, in a brass ring; the name in brass beneath it.
  const sy = FL1 + 4.55
  const zf = z1 + 0.11
  sirenDisc(s, c, p, CX, sy, zf, 0, 1.08, d.siren, false)
  h.ring(p, CX, sy, zf + 0.02, 1.2, 0.035, f.brass, 128).rotation.x = 0
  {
    const r = h.ring(p, 0, 0, 0, 1.2, 0.035, f.brass, 128)
    r.rotation.set(PI / 2, 0, 0)
    r.position.set(CX, sy, zf + 0.02)
  }
  const word = c.canvas(1024, 112, (cx, w, hh) => {
    cx.clearRect(0, 0, w, hh)
    cx.fillStyle = '#ffffff'
    cx.textBaseline = 'middle'
    const text = 'STARBUCKS COFFEE'
    // Sized to fit: the letters and their spacing measured at a trial size, then scaled to 94%.
    const measure = (size: number) => {
      cx.font = `700 ${size}px "Inter", "Helvetica Neue", Arial, sans-serif`
      let sum = 0
      for (const ch of text) sum += cx.measureText(ch).width + size * 0.3
      return sum - size * 0.3
    }
    const size = Math.min(hh * 0.7, (hh * 0.7 * w * 0.94) / measure(hh * 0.7))
    const fit = measure(size)
    const sp = size * 0.3
    const wsum = fit + sp
    let px = (w - wsum + sp) / 2
    for (const ch of text) {
      cx.fillText(ch, px, hh * 0.54)
      px += cx.measureText(ch).width + sp
    }
  })
  const brass = new MeshStandardMaterial({ map: word, alphaTest: 0.5, color: '#d1a865', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.4 })
  decal(p, brass, 3.6, 0.39, CX, FL1 + 3.12, zf - 0.02)
  info(u, { min: V(CX - 1.9, FL1 + 2.9, z1), max: V(CX + 1.9, FL1 + 5.8, z1 + 0.25) }, {
    title: 'The siren',
    kind: 'Starbucks · Feature wall',
    body: 'The back of the lounge is one wall of walnut fins on deep green plaster, rising the full 7.4 m of the room. The siren is lit at its heart in a brass ring, 2.4 m across, with the name in brass beneath it — the same siren the cup carries outside on its glass.',
    specs: ['Walnut fins at 150 mm, full height', 'Siren 2.2 m, lit, in a brushed brass ring', 'On the display switch downstairs'],
  }, 'siren')

  // The back room: the café's store and staff preparation room, in the solid back.
  const seg: P2[] = []
  const aL = Math.atan2(B.x0 - CX, B.z - CZ) + 2 * PI
  const aR = Math.atan2(B.x1 - CX, B.z - CZ)
  for (let i = 0; i <= 32; i++) seg.push(P(aR + ((aL - aR) * i) / 32, R1 - 0.005))
  h.plate(p, seg, [], FL1 + 0.004, x.quarry, true)
  h.plate(p, seg, [], FL1 + B.ceiling, f.ceiling)
  ring(p, x.wallTile, aR, aL, R1 - 0.008, R1 - 0.008, FL1, FL1 + 2.0, true)
  // Along the partition's back: the three-bowl sink, the hand sink, the glasswasher, the ice maker.
  const zb = z0
  const bt = FL1 + 0.9
  h.span(p, c.brushed, 7.5, 11.0, FL1 + 0.12, bt - 0.04, zb - 0.55, zb)
  h.span(p, c.rubber, 7.5, 11.0, FL1, FL1 + 0.12, zb - 0.5, zb)
  h.span(p, c.polished, 7.48, 11.02, bt - 0.04, bt, zb - 0.57, zb)
  h.span(p, c.polished, 7.48, 11.02, bt, bt + 0.25, zb - 0.02, zb)
  for (const bx of [7.85, 8.35, 8.85]) {
    h.span(p, c.blackMatte, bx - 0.21, bx + 0.21, bt - 0.002, bt + 0.001, zb - 0.48, zb - 0.08)
    h.cyl(p, 0.012, 0.012, 0.3, c.polished, bx, bt + 0.15, zb - 0.05, 10)
  }
  h.span(p, c.blackMatte, 9.3, 9.6, bt - 0.002, bt + 0.001, zb - 0.4, zb - 0.1)
  h.span(p, c.blackMatte, 9.8, 10.35, FL1 + 0.15, bt - 0.08, zb - 0.556, zb - 0.55)
  h.span(p, x.indicator, 10.55, 10.58, bt - 0.12, bt - 0.09, zb - 0.557, zb - 0.55)
  // Wall shelves of stock over it: cups, lids, syrups and bags of beans.
  for (const y of [FL1 + 1.45, FL1 + 1.85]) {
    h.span(p, x.galvanised, 7.5, 11.0, y - 0.02, y, zb - 0.38, zb)
    for (let bx = 7.65; bx < 10.9; bx += 0.3) {
      if ((bx * 10) % 2 < 1) beanBag(s, c, p, bx, y, zb - 0.2, PI, Math.round(bx * 3))
      else h.box(p, 0.24, 0.24, 0.3, (Math.round(bx * 10) % 3 ? c.sleeve : x.cardboard), bx, y + 0.12, zb - 0.2)
    }
  }
  info(u, { min: V(7.4, FL1, 30.7), max: V(11.1, FL1 + 2.2, zb) }, {
    title: 'Back room',
    kind: 'Starbucks · Store and staff preparation',
    body: 'Behind the feature wall, in the cup\'s solid back: the café\'s store and preparation room, with a three-bowl sink, a hand sink, a glasswasher, an under-counter ice maker and wall shelves of stock. Its door is at the wall\'s north end, marked Staff Only.',
    specs: ['Quarry-tiled floor, white tile to 2 m', 'Three-bowl sink, hand sink, glasswasher, ice maker', 'Staff only'],
  }, 'back_room')
}

/* ---------- seating ---------- */

function banquette(u: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display) {
  const { h, f } = u
  const p = u.g
  const B = BANQUETTE
  const zb = BACK_ROOM.z + BACK_ROOM.t / 2 + 0.08
  const zf = zb + 0.6
  h.span(p, f.bronze, B.x0 + 0.03, B.x1 - 0.03, FL1, FL1 + 0.08, zb + 0.04, zf - 0.05)
  h.soft(p, B.x1 - B.x0 - 0.06, 0.22, zf - zb - 0.04, 0.04, cf.leatherGreen, (B.x0 + B.x1) / 2, FL1 + 0.19, (zb + zf) / 2 + 0.01)
  h.soft(p, B.x1 - B.x0 - 0.08, 0.14, zf - zb - 0.14, 0.05, cf.leatherGreen, (B.x0 + B.x1) / 2, FL1 + 0.37, (zb + zf) / 2 + 0.05)
  // The back, channel-tufted: a row of upholstered flutes.
  for (let bx = B.x0 + 0.13; bx < B.x1 - 0.1; bx += 0.21) {
    const r = h.soft(p, 0.2, 0.5, 0.14, 0.06, cf.leatherGreen, bx, FL1 + 0.7, zb + 0.1)
    r.rotation.x = -0.08
  }
  h.span(p, f.walnut, B.x0, B.x1, FL1 + 0.95, FL1 + 0.985, zb - 0.02, zb + 0.18)
  h.span(p, d.led, B.x0 + 0.05, B.x1 - 0.05, FL1 + 0.985, FL1 + 0.99, zb - 0.015, zb + 0.005)
  for (const bx of [B.x0, B.x1]) h.span(p, f.walnut, bx - 0.02, bx + 0.02, FL1, FL1 + 0.64, zb, zf)
  // Three round marble tables before it, a chair at each.
  const tz = zf + 0.33
  B.tables.forEach((tx, i) => {
    h.cyl(p, 0.2, 0.24, 0.025, f.bronze, tx, FL1 + 0.013, tz, 28)
    h.cyl(p, 0.035, 0.045, 0.68, f.bronze, tx, FL1 + 0.36, tz, 16)
    h.cyl(p, 0.31, 0.31, 0.03, f.stone, tx, FL1 + 0.735, tz, 40)
    cafeChair(u, cf, tx, FL1, tz + 0.62, PI, [0, 1])
    cupSaucer(u, s, c, p, tx - 0.1, FL1 + 0.75, tz - 0.05)
    if (i === 1) laptop(u, c, p, tx + 0.06, FL1 + 0.75, tz + 0.08, PI)
    else cupSaucer(u, s, c, p, tx + 0.12, FL1 + 0.75, tz + 0.1)
    if (i === 2) h.books(p, tx + 0.1, tz - 0.12, FL1 + 0.75, 2)
  })
  info(u, { min: V(B.x0, FL1, zb), max: V(B.x1, FL1 + 1.0, tz + 0.95) }, {
    title: 'Banquette',
    kind: 'Starbucks · Lounge seating',
    body: 'A long banquette in channel-tufted green leather at the foot of the feature wall, a line of light along its walnut cap washing the fins above, with three round marble tables and walnut chairs — the chairs pull out. For a coffee and a conversation, or an hour with a laptop.',
    specs: ['Seats 6', 'Green leather, walnut, white marble, bronze'],
  }, 'banquette')
}

function community(u: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, glass: Material) {
  const { h, f } = u
  const p = u.g
  const T = COMMUNITY
  const y = FL1 + 0.75
  h.soft(p, T.len, 0.06, T.w, 0.01, cf.oak, T.x, y - 0.03, T.z)
  for (const sx of [-1, 1]) {
    const lx = T.x + sx * (T.len / 2 - 0.35)
    for (const sz of [-1, 1]) {
      const leg = h.box(p, 0.05, 0.74, 0.05, cf.blackSteel, lx, FL1 + 0.35, T.z + sz * 0.24)
      leg.rotation.x = sz * 0.22
    }
    h.box(p, 0.06, 0.04, T.w - 0.12, cf.blackSteel, lx, y - 0.08, T.z)
  }
  h.box(p, T.len - 0.8, 0.04, 0.05, cf.blackSteel, T.x, FL1 + 0.3, T.z)
  // Power in brass grommets down its spine.
  for (const gx of [-0.8, 0, 0.8]) h.cyl(p, 0.04, 0.04, 0.006, f.brass, T.x + gx, y + 0.003, T.z, 20)
  // Six chairs, three a side, that pull out.
  for (const gx of [-0.8, 0, 0.8]) {
    cafeChair(u, cf, T.x + gx, FL1, T.z - 0.72, 0, [0, -1])
    cafeChair(u, cf, T.x + gx, FL1, T.z + 0.72, PI, [0, 1], cf.leatherGreen)
  }
  // Laptops, coffees, a pour-over carafe, books.
  laptop(u, c, p, T.x - 0.8, y, T.z - 0.2, 0)
  laptop(u, c, p, T.x + 0.8, y, T.z + 0.2, PI)
  cupSaucer(u, s, c, p, T.x - 0.55, y, T.z - 0.12)
  cupSaucer(u, s, c, p, T.x + 0.55, y, T.z + 0.14)
  cupSaucer(u, s, c, p, T.x + 0.05, y, T.z + 0.2)
  {
    // The carafe: an hourglass of glass with a walnut collar, coffee in its lower half.
    const cx = T.x - 0.05
    const cz = T.z - 0.15
    h.cyl(p, 0.07, 0.075, 0.1, glass, cx, y + 0.05, cz, 20)
    h.cyl(p, 0.064, 0.07, 0.07, c.espresso, cx, y + 0.04, cz, 20)
    h.cyl(p, 0.035, 0.065, 0.06, glass, cx, y + 0.13, cz, 20)
    h.cyl(p, 0.04, 0.04, 0.04, f.walnut, cx, y + 0.16, cz, 16)
    h.cyl(p, 0.075, 0.04, 0.08, glass, cx, y + 0.22, cz, 20)
  }
  h.books(p, T.x + 0.3, T.z - 0.25, y, 3)
  info(u, { min: V(T.x - T.len / 2 - 0.2, FL1, T.z - 1.05), max: V(T.x + T.len / 2 + 0.2, FL1 + 1.0, T.z + 1.05) }, {
    title: 'Community table',
    kind: 'Starbucks · Community seating',
    body: 'The lounge\'s centrepiece: 2.5 m of oiled oak on blackened-steel trestles, with power and USB in brass grommets down its spine and six walnut chairs that pull out, under a cluster of hand-blown amber globes. Share it, work at it, or wait at it for a friend.',
    specs: ['Seats 6', 'Oak 2.5 × 0.92 m', 'Power and USB at every place'],
  }, 'community')
}

function lounge(u: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, lit: Material) {
  const { h } = u
  const p = u.g
  LOUNGE.forEach(({ a: la }, i) => {
    const leather = i ? cf.leatherGreen : cf.leatherSaddle
    const [tx, tz] = P(la, 3.5)
    h.plate(p, circle(1.05, 48).map(([x, z]): P2 => [x - CX + tx, z - CZ + tz]), [], FL1 + 0.006, cf.rug, true)
    lowTable(u, p, tx, FL1, tz, 0.3)
    // One chair with its back to the glass, one facing it across the table.
    const [ox, oz] = P(la, 4.28)
    clubChair(u, cf, p, ox, FL1, oz, IN(la), leather)
    const [ix, iz] = P(la, 2.74)
    clubChair(u, cf, p, ix, FL1, iz, OUT(la), leather)
    cupSaucer(u, s, c, p, tx - 0.08, FL1 + 0.42, tz + 0.05)
    h.books(p, tx + 0.1, tz - 0.06, FL1 + 0.42, 2)
    const [lx, lz] = P(la + 0.26, 4.4)
    floorLamp(u, p, lx, FL1, lz, lit)
  })
  info(u, { min: V(CX - 0.6, FL1, CZ + 1.0), max: V(CX + 4.6, FL1 + 1.0, CZ + 4.8) }, {
    title: 'Window lounge',
    kind: 'Starbucks · Lounge seating',
    body: 'Two pairs of leather club chairs — one pair in saddle tan, one in green — facing each other across low walnut and marble tables on wool rugs, at the front glass over the forecourt, each with a brass floor lamp. The quietest seats in the café.',
    specs: ['Seats 4', 'Aniline leather, walnut, Nero marble, wool'],
  }, 'lounge')
}

function laptopBar(u: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, lit: Material) {
  const { h, f } = u
  const p = u.g
  const L = LAPTOP
  const y = FL1 + L.top
  h.solid(p, sector(L.r0, R1 - 0.01, L.a0, L.a1), y - 0.04, y, cf.oak, 0.008)
  for (const ang of [L.a0 + 0.03, (L.a0 + L.a1) / 2, L.a1 - 0.03]) radialFin(u, p, cf.blackSteel, ang, L.r0 + 0.12, R1 - 0.02, FL1, y - 0.04, 0.035)
  ring(p, cf.blackSteel, L.a0, L.a1, L.r0 + 0.12, L.r0 + 0.12, FL1 + 0.3, y - 0.04, true)
  for (const sa of L.seats) {
    const [lx, lz] = P(sa + 0.1, R1 - 0.15)
    taskLamp(u, cf, p, lx, y, lz, IN(sa), lit)
    // A pop-up socket with USB at each place.
    const [ox, oz] = P(sa - 0.06, R1 - 0.14)
    const sk = new Group()
    sk.position.set(ox, y, oz)
    sk.rotation.y = IN(sa)
    p.add(sk)
    h.span(sk, f.brass, -0.06, 0.06, 0, 0.012, -0.04, 0.04)
    h.span(sk, c.blackMatte, -0.04, 0.04, 0.012, 0.013, -0.02, 0.02)
    const [sx, sz] = P(sa, L.seatR)
    cafeChair(u, cf, sx, FL1, sz, OUT(sa), [-Math.sin(sa), -Math.cos(sa)])
  }
  {
    const [lx, lz] = P(L.seats[1], 4.45)
    laptop(u, c, p, lx, y, lz, IN(L.seats[1]))
    const [cx, cz] = P(L.seats[0], 4.42)
    cupSaucer(u, s, c, p, cx, y, cz)
  }
  info(u, { min: V(CX + 2.5, FL1, CZ - 2.5), max: V(CX + 4.8, FL1 + 1.0, CZ + 1.2) }, {
    title: 'Laptop bar',
    kind: 'Starbucks · Work seating',
    body: 'An oak desk along the north glass for three, each place with its own green-shaded brass lamp (switch it at its base), a pop-up socket with USB, and the view down the north lane. Free Wi-Fi throughout the café.',
    specs: ['Seats 3', 'Oak desk 0.74 m high', 'Power, USB-A and USB-C at each place'],
  }, 'laptop_bar')
}

/* ---------- the floor ---------- */

export function buildCupUpper(u: Area, s: Shop, c: CafeMaterials, cf: CupFinishes, d: Display) {
  const { h, f } = u
  const p = u.g
  const amber = u.lighting.glow(cf.amber.clone(), 0.5)
  u.circuit.glows.push(amber)
  featureWall(u, s, c, cf, d)
  banquette(u, s, c, cf, d)
  community(u, s, c, cf, u.f.clearGlass)
  lounge(u, s, c, cf, u.lit.lamp)
  laptopBar(u, s, c, cf, u.lit.lamp)

  // The cluster of hand-blown amber globes over the community table, hung from the oculus.
  const T = COMMUNITY
  const globes = new Group()
  p.add(globes)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  // Hung low over the table (0.85 – 1.35 m above it), under the line from the stair head to the
  // lettering: the cluster is the table's, and the siren and the name stay in view across the room.
  for (let i = 0; i < 21; i++) {
    const t = (i / 21) * PI * 2 * 2.618
    const rr = Math.sqrt((i + 0.5) / 21)
    const gx = T.x + Math.cos(t) * rr * 1.05
    const gz = T.z + Math.sin(t) * rr * 0.36
    const gy = FL1 + 1.6 + rnd() * 0.5
    globe(u, cf, globes, gx, gy, gz, 0.075 + rnd() * 0.045, TOP, amber)
  }
  h.cyl(p, 1.25, 1.25, 0.03, f.brass, T.x, TOP - 0.18, T.z, 64)
  info(u, { min: V(T.x - 1.2, FL1 + 1.8, T.z - 0.5), max: V(T.x + 1.2, FL1 + 2.3, T.z + 0.5) }, {
    title: 'Glass pendants',
    kind: 'Starbucks · Lighting',
    body: 'Twenty-one hand-blown globes of amber glass, each a little different, hung at staggered drops from a brass ring under the ceiling\'s lit oculus — warm light over the community table, and from the forecourt at dusk, the lantern in the cup.',
    specs: ['21 hand-blown globes, 150–240 mm', 'Dimmable warm-white, 2200 K'],
  }, 'pendants')

  // Planting: a fiddle-leaf fig in the corner by the banquette, an olive between the lounges.
  for (const [ang, r, ht, sd] of [[4.1, 4.22, 2.4, 61], [0.6, 4.3, 2.2, 62]] as const) {
    const [tx, tz] = P(ang, r)
    h.cyl(p, 0.26, 0.21, 0.5, f.planter, tx, FL1 + 0.25, tz, 28)
    h.cyl(p, 0.24, 0.24, 0.02, f.soil, tx, FL1 + 0.49, tz, 24)
    h.tree(h.at(tx, tz, 0, FL1 + 0.48), 0, 0, ht, sd)
  }

  // The lounge's switch on the feature wall by the back room door; the lamps.
  lightSwitch(u, BACK_ROOM.door.x0 - 0.2, BACK_ROOM.z + BACK_ROOM.t / 2 + 0.085, FL1 + 1.2, 0, 1, 'Lounge lights')
  lamp(u, T.x - 0.6, FL1 + 2.9, T.z, 5.0, 7.0, '#ffcf96')
  lamp(u, T.x + 0.6, FL1 + 2.9, T.z, 5.0, 7.0, '#ffcf96')
  lamp(u, CX - 0.6, FL1 + 2.3, BACK_ROOM.z + 1.1, 4.0, 6.0, '#ffe0b5')
  lamp(u, ...pos(P(LOUNGE[0].a + 0.3, 3.6), FL1 + 2.4), 4.0, 6.0, '#ffe2bb')
  lamp(u, ...pos(P(LAPTOP.seats[1], 3.9), FL1 + 2.4), 3.5, 5.0, '#ffe2bb')
  lamp(u, CX, FL1 + 2.3, BACK_ROOM.z - 0.75, 2.5, 3.5, '#fff1dc')
}

const pos = ([x, z]: [number, number], y: number): [number, number, number] => [x, y, z]
