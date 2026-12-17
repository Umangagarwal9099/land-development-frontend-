import { rectPts } from '../../kalakalHotel/lobby/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { box3, cabinetDoor, card, doorway, onWall, switchBy, toggle } from '../../kalakalHospital/ground/parts'
import type { FoodMaterials } from '../../kalakalMall/interior/shops/foodKit'
import { potShelf, sinkUnit, upright } from '../../kalakalMall/interior/shops/foodGear'
import { downlight, floorOf } from '../ground/parts'
import { PI, blind, facade, paint, slot, type FA } from '../first/parts'
import { CEIL, NORTH, REAR, WT, X5, XD, XG, ZR1 } from '../first/plan'
import { washroom } from '../first/front'
import { battens, buildElectricalRoom } from '../first/service'
import { DISHWASH, DOORS4, HATCH, STORAGE, WASTE, XDS, XL4, XM, XO, ZE4, ZK, ZW } from './plan'

/*
 * The fourth floor's back of house:
 *
 *   gents, ladies  the plan's washrooms on the front, between the corridor and the façade, built as
 *                  the floors below build theirs (marble, walnut cubicles, frosted glass on the duct);
 *   dishwash       behind the water station: the dirty trays come through the hatch onto a landing
 *                  table, are scraped and sprayed at the pre-rinse sink, racked through a hood-type
 *                  dishwasher and stacked on the clean table, the clean racks on the west wall;
 *   storage        the strip behind the lift shafts: dry goods and disposables on steel shelving;
 *   waste          in the north strip (the plan's waste room is under the lift shafts): wheeled bins
 *                  sorted wet / dry / recycling / glass, a chilled wet-waste bin, a wash-down point;
 *   electrical     beside it, as on the floors below.
 */

/* ---------- washrooms ---------- */

export function buildGents4(a: FA) {
  washroom(a, { key: 'gents', label: 'Gents', num: `${a.lv.num}-WG`, x0: XD, x1: XM, door: DOORS4.gents, cubicles: 3, urinals: 2 })
}

export function buildLadies4(a: FA) {
  washroom(a, { key: 'ladies', label: 'Ladies', num: `${a.lv.num}-WL`, x0: XM, x1: XL4, door: DOORS4.ladies, cubicles: 4 })
}

/** A tap over a sink that runs when tapped. */
function runningTap(a: FA, name: string, x: number, y: number, z: number, ry: number, drop: number) {
  const { h, x: m } = a
  const t = toggle(a.g, name, 'Tap', false, () => {})
  t.position.set(x, y, z)
  t.rotation.y = ry
  h.cyl(t, 0.015, 0.015, 0.3, m.chrome, 0, 0.15, 0, 10)
  h.box(t, 0.04, 0.04, 0.2, m.chrome, 0, 0.3, 0.09).userData.front = true
  const w = h.cyl(t, 0.006, 0.008, drop, m.water, 0, 0.3 - drop / 2, 0.18, 8)
  w.visible = false
  t.userData.toggle = (on: boolean) => (w.visible = on)
}

/** Steel wire shelving: `tiers` shelves between two uprights at each end, along x. */
function shelving(a: FA, x0: number, x1: number, z0: number, z1: number, tiers: number, top = 1.85) {
  const { h, g, x: m } = a
  const y = a.fl
  for (let i = 0; i < tiers; i++) h.span(g, m.galvanised, x0, x1, y + 0.18 + i * ((top - 0.18) / (tiers - 1)), y + 0.2 + i * ((top - 0.18) / (tiers - 1)), z0, z1)
  for (const ux of [x0, x1 - 0.025]) for (const uz of [z0, z1 - 0.025]) h.span(g, m.galvanised, ux, ux + 0.025, y, y + top + 0.04, uz, uz + 0.025)
}

/* ---------- the dishwashing room ---------- */

export function buildDishwash(a: FA, fm: FoodMaterials) {
  const { h, g, x: m, s } = a
  const y = a.fl
  const C = CEIL.service
  const x0 = XO[3] + WT / 2
  const x1 = XG - WT / 2
  const z0 = ZK + WT / 2
  const z1 = ZW - WT / 2
  const nx1 = XDS - WT / 2
  const nz1 = ZR1 - WT / 2
  floorOf(a, fm.quarry, ...DISHWASH)
  const pts: [number, number][] = [[x0, z0], [nx1, z0], [nx1, nz1], [x1, nz1], [x1, z1], [x0, z1]]
  h.plate(g, pts, [], y + C, a.s.ceilingPlain)
  // White tile to 2 m, wash over it.
  const tile = fm.tile('#eeeae2')
  const wash = fm.wash('#d9d4c9')
  const T = 0.012
  const line = (ax: 'x' | 'z', at: number, u0: number, u1: number, n: 1 | -1, gaps: [number, number, number][] = []) => {
    const cuts = [...gaps].sort((p, q) => p[0] - q[0])
    let u = u0
    const put = (v0: number, v1: number, b0: number, b1: number, mat: typeof tile) => {
      if (v1 - v0 < 0.005 || b1 <= b0) return
      const [o0, o1] = [at, at + n * T].sort((p, q) => p - q)
      if (ax === 'x') h.span(g, mat, o0, o1, y + b0, y + b1, v0, v1)
      else h.span(g, mat, v0, v1, y + b0, y + b1, o0, o1)
    }
    for (const [c0, c1, ht] of cuts) {
      put(u, c0, 0, 2.0, tile)
      put(u, c0, 2.0, C, wash)
      put(c0, c1, ht, 2.0, tile)
      put(c0, c1, Math.max(ht, 2.0), C, wash)
      u = c1
    }
    put(u, u1, 0, 2.0, tile)
    put(u, u1, 2.0, C, wash)
  }
  line('x', x0, z0, z1, 1)
  line('z', z1, x0, x1, -1, [[DOORS4.hatch[0], DOORS4.hatch[1], HATCH.head]])
  line('x', x1, nz1, z1, -1)
  line('z', nz1, x1, nx1, -1)
  line('x', nx1, z0, nz1, -1)
  line('z', z0, x0, nx1, 1, [[DOORS4.dishwash[0], DOORS4.dishwash[1], 2.25]])
  h.span(g, m.steel, x0, nx1, y, y + 0.1, z0, z0 + 0.02)

  // The hatch: a stainless sill through the wall at 900, the landing table under it on this side.
  const [hx0, hx1] = DOORS4.hatch
  h.span(g, fm.inox, hx0, hx1, y, y + HATCH.sill, ZW - WT / 2, ZW + WT / 2)
  h.span(g, fm.inox, hx0 - 0.02, hx1 + 0.02, y + HATCH.sill, y + HATCH.sill + 0.02, ZW - WT / 2 - 0.35, ZW + WT / 2 + 0.28)
  h.span(g, fm.inox, x0 + 0.3, x1 - 0.68, y + 0.86, y + 0.9, z1 - 0.7, z1)
  h.span(g, fm.inox, x0 + 0.3, x1 - 0.68, y + 0.9, y + 0.98, z1 - 0.03, z1)
  for (const lx of [x0 + 0.35, x1 - 0.75]) for (const lz of [z1 - 0.65, z1 - 0.05]) h.span(g, fm.inox, lx, lx + 0.04, y, y + 0.86, lz, lz + 0.04)
  h.span(g, fm.inox, x0 + 0.35, x1 - 0.71, y + 0.18, y + 0.2, z1 - 0.65, z1 - 0.01)
  // Dirty trays waiting, a scrap bin under the table.
  for (let i = 0; i < 3; i++) h.box(g, 0.46, 0.02, 0.36, s.charcoal, hx0 + 0.3 + i * 0.12, y + 0.91 + i * 0.022, z1 - 0.3)
  for (let i = 0; i < 4; i++) h.cyl(g, 0.12, 0.09, 0.015, a.f.ceramic, x0 + 0.6 + i * 0.05, y + 0.91 + i * 0.016, z1 - 0.38, 20)
  h.cyl(g, 0.22, 0.2, 0.6, m.polyGreen, x0 + 0.8, y + 0.3, z1 - 0.35, 20)
  // The pre-rinse sink in the corner, its spray on a spring arm.
  sinkUnit(fm, g, x1 - 0.35, y, z1 - 0.45, -PI / 2, 0.75)
  h.cyl(g, 0.012, 0.012, 1.1, m.chrome, x1 - 0.12, y + 1.45, z1 - 0.45, 10)
  const spring = h.cyl(g, 0.03, 0.03, 0.4, m.chrome, x1 - 0.18, y + 1.75, z1 - 0.45, 10)
  spring.rotation.z = 0.3
  runningTap(a, `a01_${a.lv.tag}_prerinse`, x1 - 0.3, y + 0.92, z1 - 0.45, -PI / 2, 0.36)

  // The hood dishwasher on the east wall, its hood rises; the clean table beyond it in the nib.
  const dz = z1 - 1.25
  h.span(g, fm.inox, x1 - 0.72, x1 - 0.06, y, y + 0.86, dz - 0.33, dz + 0.33)
  h.span(g, fm.inoxDark, x1 - 0.72, x1 - 0.1, y + 0.86, y + 0.9, dz - 0.33, dz + 0.33)
  const hood = toggle(a.g, `a01_${a.lv.tag}_dishwasher`, 'Dishwasher', false, () => {})
  hood.position.set(x1 - 0.39, y + 0.9, dz)
  h.box(hood, 0.64, 0.5, 0.64, fm.inox, 0, 0.25, 0)
  h.box(hood, 0.5, 0.04, 0.04, fm.inoxDark, 0, 0.42, 0.34).userData.front = true
  h.box(hood, 0.1, 0.04, 0.01, fm.lit('#58d36b', 1.2), 0.2, 0.08, 0.322)
  h.box(g, 0.66, 0.55, 0.62, fm.inox, x1 - 0.39, y + 1.85, dz)
  h.box(g, 0.2, 0.04, 0.01, s.greenGlow, x1 - 0.5, y + 1.75, dz + 0.311)
  hood.userData.toggle = (on: boolean) => (hood.position.y = y + 0.9 + (on ? 0.42 : 0))
  // Racks going in and coming out.
  for (const [rz, ry] of [[dz + 0.62, 0], [dz - 0.62, 0]] as const) {
    h.box(g, 0.5, 0.1, 0.5, m.polyBlue, x1 - 0.39, y + 0.95, rz)
    void ry
  }
  h.span(g, fm.inox, x1 - 0.72, nx1 - 0.02, y + 0.86, y + 0.9, z0 + 0.02, dz - 0.33)
  for (const lx of [x1 - 0.7, nx1 - 0.08]) h.span(g, fm.inox, lx, lx + 0.04, y, y + 0.86, z0 + 0.05, z0 + 0.09)
  h.span(g, fm.inox, x1 - 0.7, nx1 - 0.06, y + 0.18, y + 0.2, z0 + 0.05, dz - 0.35)
  for (let i = 0; i < 6; i++) h.cyl(g, 0.13, 0.1, 0.015, a.f.ceramic, x1 - 0.2, y + 0.91 + i * 0.016, z0 + 0.32, 22)
  for (let i = 0; i < 4; i++) h.cyl(g, 0.1, 0.08, 0.04, a.f.ceramic, x1 - 0.48, y + 0.92 + i * 0.03, z0 + 0.36, 20)
  for (let i = 0; i < 8; i++) h.box(g, 0.46, 0.02, 0.36, s.charcoal, nx1 - 0.3, y + 0.91 + i * 0.022, z0 + 0.3)

  // The clean racks and the crockery on the west wall, the trolley of glasses.
  shelving(a, x0 + 0.03, x0 + 0.5, z0 + 1.0, z1 - 0.9, 5)
  for (let i = 0; i < 4; i++) {
    const sy = y + 0.6 + i * 0.418
    for (let j = 0; j < 3; j++) h.cyl(g, 0.12, 0.09, 0.06 + (j % 2) * 0.04, a.f.ceramic, x0 + 0.25, sy + 0.04, z0 + 1.25 + j * 0.35, 20)
  }
  for (let i = 0; i < 3; i++) h.box(g, 0.45, 0.1, 0.45, m.polyBlue, x0 + 0.27, y + 0.25 + i * 0.105, z0 + 0.6)
  // The extract, the lights and the drain.
  h.span(g, m.steel, x1 - 0.8, x1 - 0.02, y + C - 0.32, y + C, dz - 0.5, dz + 0.5)
  h.span(g, a.x.iron, x0 + 0.8, x0 + 1.4, y + 0.002, y + 0.006, z0 + 1.3, z0 + 1.45)
  battens(a, [[11.0, -4.5], [12.3, -5.45]], C)
  lamp(a, 11.0, y + C - 0.3, -4.5, 6, 7, '#f6f8ff')
  onWall(a, s.notices, 'x', x0 - WT / 2, z0 + 0.5, 1.5, 0.45, 0.6, 1, 0.01)
  const d = { axis: 'z' as const, at: ZK, from: DOORS4.dishwash[0], to: DOORS4.dishwash[1], into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_dishwash`, label: 'Dishwash', glass: 'vision', leaf: a.p.gunmetal, sign: [`${a.lv.num}-DW`, 'Dishwash · Staff'] })
  switchBy(a, d, 'Lights')
  card(a, box3(x1 - 0.75, y, dz - 0.35, x1, y + 1.9, dz + 0.35), 'Dishwash', `${a.lv.word} · Dishwash (${a.lv.num}-DW)`, 'The food hall\'s crockery is washed here: trays come through the hatch from the water station onto the landing table, are scraped and sprayed at the pre-rinse sink, then racked through the hood dishwasher — 60 s a rack at 82 °C rinse — and stacked on the clean table. Lift the hood to load it; the pre-rinse tap runs.', ['Hood-type dishwasher, 60 racks/h', 'Pre-rinse spray, scrap bin', 'Hatch from the tray return'], `${a.lv.tag}_dishwash`)
  void slot
}

/* ---------- the dry store ---------- */

export function buildStorage4(a: FA, fm: FoodMaterials) {
  const { h, g, x: m, s } = a
  const y = a.fl
  const C = CEIL.service
  const x0 = STORAGE.x0 + WT / 2
  const x1 = X5 - WT / 2
  const z0 = ZK + WT / 2
  const z1 = ZR1 - WT / 2
  floorOf(a, a.p.epoxy, STORAGE)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + C, a.p.concrete)
  paint(a, 'z', z1, x0, x1, C, -1, a.p.paintWarm)
  paint(a, 'x', x0, z0, z1, C, 1, a.p.paintWarm)
  paint(a, 'x', x1, z0, z1, C, -1, a.p.paintWarm)
  // Shelving along the back wall, 400 deep: sacks, tins, the takeaway boxes, cups and napkins.
  shelving(a, x0 + 0.05, x1 - 0.05, z1 - 0.42, z1 - 0.02, 5)
  const goods = [m.polyWhite, a.x.paper, fm.food('#c89a5a', 0.9), fm.food('#b8834a', 0.9), m.polyGreen, fm.food('#e8dcc0', 0.9)]
  for (let i = 0; i < 5; i++) {
    const sy = y + 0.2 + i * 0.4175
    for (let j = 0; j < 9; j++) {
      const bx = x0 + 0.25 + j * 0.35
      if ((i * 9 + j) % 7 === 3 || bx > x1 - 0.2) continue
      const tall = i === 0 ? 0.32 : 0.22 + ((i + j) % 3) * 0.04
      h.box(g, 0.3, tall, 0.32, goods[(i + j) % goods.length], bx, sy + tall / 2, z1 - 0.22)
    }
  }
  // A step stool, a sack trolley.
  h.box(g, 0.4, 0.25, 0.3, s.charcoal, x1 - 0.35, y + 0.125, z0 + 0.25)
  h.span(g, m.steel, x0 + 0.1, x0 + 0.14, y, y + 1.2, z0 + 0.15, z0 + 0.5)
  h.span(g, m.steel, x0 + 0.1, x0 + 0.4, y, y + 0.03, z0 + 0.15, z0 + 0.5)
  battens(a, [[(x0 + x1) / 2, (z0 + z1) / 2]], C)
  lamp(a, (x0 + x1) / 2, y + C - 0.3, (z0 + z1) / 2, 4, 5, '#f6f8ff')
  const d = { axis: 'z' as const, at: ZK, from: DOORS4.storage[0], to: DOORS4.storage[1], into: -1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_storage`, label: 'Dry store', glass: 'none', leaf: a.p.gunmetal, sign: [`${a.lv.num}-ST`, 'Dry Store · Staff'] })
  switchBy(a, { ...d, into: 1 }, 'Lights')
  card(a, box3(x0, y, z1 - 0.45, x1, y + 2.0, z1), 'Dry Store', `${a.lv.word} · Dry Store (${a.lv.num}-ST)`, 'The food hall\'s shared dry store, behind the lift shafts: rice, flour and pulses in sacks, oils and tins, takeaway boxes, cups and napkins, delivered by the service lift each morning and drawn by the outlets through the day. The door opens out — the room is a metre deep.', ['Five-tier steel shelving', 'Stock rotated first-in, first-out', 'Staff only'], `${a.lv.tag}_storage`)
}

/* ---------- the waste room ---------- */

export function buildWaste(a: FA, fm: FoodMaterials) {
  const { h, g, x: m, s, p } = a
  const y = a.fl
  const C = CEIL.service
  const x0 = X5 + WT / 2
  const z1 = ZE4 - WT / 2
  floorOf(a, fm.quarry, { ...WASTE })
  h.plate(g, [[x0, REAR], [NORTH, REAR], [NORTH, z1], [x0, z1]], [], y + C, p.concrete)
  facade(a, 'z', REAR, x0, NORTH, C, 1)
  facade(a, 'x', NORTH, REAR, z1, C, -1)
  blind(a, `a01_${a.lv.tag}_waste`, 'z', REAR, x0 + 0.05, NORTH - 0.05, C, 1, true)
  blind(a, `a01_${a.lv.tag}_waste_n`, 'x', NORTH, REAR + 0.05, z1 - 0.05, C, -1, true)
  const tile = fm.tile('#d9d6cf')
  h.span(g, tile, x0, x0 + 0.012, y, y + 1.5, REAR, z1)
  h.span(g, tile, x0, NORTH, y, y + 1.5, z1 - 0.012, z1)
  paint(a, 'z', z1, x0, NORTH, C, -1, p.paintWarm)
  paint(a, 'x', x0, REAR, z1, C, 1, p.paintWarm)

  // The bins on the rear glass, sorted; a chilled bin for the wet waste in the corner.
  const bins: [string, typeof m.polyGreen, string][] = [
    ['Wet', m.polyGreen, '#2f7d3a'], ['Wet', m.polyGreen, '#2f7d3a'], ['Dry', s.charcoal, '#333333'],
    ['Recycling', m.polyBlue, '#2a5aa8'], ['Glass', p.yellow, '#c9a227'], ['Oil', s.charcoal, '#7a4a1e'],
  ]
  for (const [i, [label, mat]] of bins.entries()) {
    const bx = x0 + 0.45 + i * 0.58
    if (bx > NORTH - 0.3) break
    const bz = REAR + 0.5
    h.box(g, 0.52, 0.95, 0.6, mat, bx, y + 0.53, bz)
    h.box(g, 0.55, 0.05, 0.64, mat, bx, y + 1.03, bz)
    h.box(g, 0.48, 0.03, 0.03, m.steelDark, bx, y + 1.0, bz + 0.33)
    for (const sx of [-0.18, 0.18]) h.cyl(g, 0.05, 0.05, 0.04, s.charcoal, bx + sx, y + 0.05, bz - 0.22, 12).rotation.z = PI / 2
    h.box(g, 0.22, 0.12, 0.005, a.x.paper, bx, y + 0.8, bz + 0.302)
    void label
  }
  // The chilled wet-waste room-in-a-box on the north glass.
  upright(fm, g, NORTH - 0.45, y, -9.2, -PI / 2, 1.1, 2.0)
  // The used-oil drum, a bale of flattened cartons.
  h.cyl(g, 0.29, 0.29, 0.88, m.produceRed, NORTH - 0.45, y + 0.44, z1 - 0.55, 22)
  h.box(g, 0.8, 0.6, 0.55, fm.food('#b8925e', 0.95), x0 + 0.9, y + 0.3, z1 - 0.45)
  // The wash-down: a hose reel and a floor gully; the tap runs.
  sinkUnit(fm, g, x0 + 0.4, y, -9.6, PI / 2, 0.6)
  runningTap(a, `a01_${a.lv.tag}_waste_tap`, x0 + 0.18, y + 0.92, -9.6, PI / 2, 0.36)
  h.cyl(g, 0.26, 0.26, 0.12, m.polyGreen, x0 + 0.07, y + 1.45, -10.5, 24).rotation.z = PI / 2
  h.cyl(g, 0.1, 0.1, 0.14, m.steel, x0 + 0.07, y + 1.45, -10.5, 16).rotation.z = PI / 2
  h.span(g, a.x.iron, 17.6, 18.6, y + 0.002, y + 0.006, -9.9, -9.75)
  // The weighing platform: each outlet's waste is weighed and logged.
  h.span(g, m.steel, x0 + 0.5, x0 + 1.3, y, y + 0.06, -8.5, -7.9)
  h.box(g, 0.25, 0.18, 0.08, s.charcoal, x0 + 0.08, y + 1.2, -8.2)
  h.box(g, 0.16, 0.05, 0.005, s.greenGlow, x0 + 0.08, y + 1.23, -8.159)
  potShelf(fm, g, 18.9, y + 1.6, z1 - 0.15, PI, 1.6, 1)
  battens(a, [[18.0, -9.6], [18.0, -7.8]], C)
  lamp(a, 18.0, y + C - 0.3, -9.0, 5, 8, '#f6f8ff')
  const d = { axis: 'x' as const, at: X5, from: DOORS4.waste[0], to: DOORS4.waste[1], into: 1 as const }
  doorway(a, { ...d, name: `a01_${a.lv.tag}_waste`, label: 'Waste room', glass: 'none', leaf: p.gunmetal, sign: [`${a.lv.num}-WR`, 'Waste · Staff'] })
  switchBy(a, d, 'Lights')
  card(a, box3(x0, y, REAR, NORTH, y + 1.1, REAR + 0.85), 'Waste Room', `${a.lv.word} · Waste (${a.lv.num}-WR)`, 'The food hall\'s waste, sorted where it is made: wet waste into the green bins and the chilled store until the evening collection, dry and recyclables apart, glass, and used cooking oil for biodiesel. Each outlet\'s waste is weighed on the platform and logged. Washed down nightly.', ['Wet · dry · recycling · glass · oil', 'Chilled wet-waste store', 'Weighed per outlet'], `${a.lv.tag}_waste`)
  void downlight
  void cabinetDoor
}

/* ---------- electrical ---------- */

export function buildElectrical4(a: FA) {
  buildElectricalRoom(a, { ze: ZE4, electrical: DOORS4.electrical, housekeeping: DOORS4.waste, boards: ['Outlets 4-01–4-03', 'Outlets 4-04, 4-05', 'Dining & washrooms', 'Dishwash & stores'], lights: [[18.2, -6.0], [18.4, -3.3]] })
}
