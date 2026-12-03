import { CylinderGeometry, Group, Mesh, TorusGeometry, Vector3, type Material, type Object3D } from 'three'
import type { EquipmentInfo } from '../../../../../../store/info'
import { cabinetDoor, door, drawer, info, lamp, toggle, type Area } from './interact'
import { FL, KITCHEN as K, WT } from './plan'

/*
 * The main kitchen block, laid out the way food moves through it — one way, never back on itself:
 *
 *   goods in    the north service lane → the receiving bay (scale, inspection table, hand-wash)
 *               → the goods passage → the dry store, the walk-in chiller and freezer
 *   preparation the veg and cold prep benches along the south wall, each with its own sink, and
 *               the butchery and pastry island in the middle
 *   cooking     the island suite under one extraction canopy: two six-burner ranges with ovens,
 *               a chargrill, twin fryers, a bratt pan, induction woks, a plancha, a pasta boiler
 *               and a bain-marie; combi ovens, a blast chiller and reach-in fridges on the north wall
 *   service     the heated pass with its heat lamps, facing the servery doors to the hall
 *   dirty       the hall's plates back along the servers' aisle to the soiled table, the hood
 *               dishwasher and the clean table, the pot wash beside it — at the opposite end from
 *               the preparation benches; waste out through the waste room's own door to the lane
 *
 * Everything that can be operated is: oven and fridge doors open, burners light, heat lamps and
 * taps switch on, the dishwasher's hood lifts, the receiving bay's shutter rolls up, and every
 * piece of equipment says what it is when tapped.
 */

const PI = Math.PI
const TOP = 0.9
const x0 = K.main.x0 + WT / 2
const x1 = K.main.x1 - WT / 2
const z0 = K.main.z0 + WT / 2
const z1 = K.main.z1 - WT / 2

type Box = { x0: number; x1: number; z0: number; z1: number }
type Kind = 'range' | 'grill' | 'fryer' | 'bratt' | 'wok' | 'plancha' | 'pasta' | 'bain'
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** A card for a piece of kitchen equipment, with its box. */
function card(a: Area, r: Box, height: number, c: Omit<EquipmentInfo, 'place'>, name: string) {
  return info(a, { min: V(r.x0, FL, r.z0), max: V(r.x1, FL + height, r.z1) }, c, name)
}

/** A stainless worktable: a 1.2 mm top with an upstand on its wall side, an undershelf, tube legs. */
function table(a: Area, r: Box, wall?: 'x0' | 'x1' | 'z0' | 'z1', shelf = true) {
  const { h, g, x } = a
  h.span(g, x.steel, r.x0, r.x1, FL + TOP - 0.04, FL + TOP, r.z0, r.z1)
  if (wall === 'x0') h.span(g, x.steel, r.x0, r.x0 + 0.015, FL + TOP, FL + TOP + 0.1, r.z0, r.z1)
  if (wall === 'x1') h.span(g, x.steel, r.x1 - 0.015, r.x1, FL + TOP, FL + TOP + 0.1, r.z0, r.z1)
  if (wall === 'z0') h.span(g, x.steel, r.x0, r.x1, FL + TOP, FL + TOP + 0.1, r.z0, r.z0 + 0.015)
  if (wall === 'z1') h.span(g, x.steel, r.x0, r.x1, FL + TOP, FL + TOP + 0.1, r.z1 - 0.015, r.z1)
  if (shelf) h.span(g, x.steel, r.x0 + 0.04, r.x1 - 0.04, FL + 0.18, FL + 0.2, r.z0 + 0.04, r.z1 - 0.04)
  for (const lx of [r.x0 + 0.04, r.x1 - 0.04]) for (const lz of [r.z0 + 0.04, r.z1 - 0.04]) {
    h.cyl(g, 0.02, 0.02, TOP - 0.04, x.steel, lx, FL + (TOP - 0.04) / 2, lz, 10)
    h.cyl(g, 0.026, 0.02, 0.03, x.steelDark, lx, FL + 0.015, lz, 10)
  }
}

/** A sink bowl let into a table's top, a tap over it that runs when turned on. */
function sink(a: Area, cx: number, cz: number, w: number, d: number, tapFrom: [number, number], name: string) {
  const { h, g, x } = a
  const y = FL + TOP
  h.span(g, x.steelDark, cx - w / 2, cx + w / 2, y - 0.3, y - 0.035, cz - d / 2, cz + d / 2)
  h.span(g, x.iron, cx - w / 2 + 0.01, cx + w / 2 - 0.01, y - 0.036, y - 0.034, cz - d / 2 + 0.01, cz + d / 2 - 0.01)
  const tap = toggle(g, `${name}_tap`, 'Tap', false, () => {})
  tap.position.set(cx + tapFrom[0] * (w / 2 + 0.05), y + 0.1, cz + tapFrom[1] * (d / 2 + 0.05))
  h.cyl(tap, 0.014, 0.014, 0.3, x.steel, 0, 0.1, 0, 10)
  const spout = h.box(tap, Math.abs(tapFrom[0]) * 0.22 + 0.02, 0.025, Math.abs(tapFrom[1]) * 0.22 + 0.02, x.steel, -tapFrom[0] * 0.1, 0.24, -tapFrom[1] * 0.1)
  spout.userData.front = true
  const stream = new Mesh(new CylinderGeometry(0.006, 0.008, 0.32, 10), x.water)
  stream.position.set(-tapFrom[0] * 0.2, 0.07, -tapFrom[1] * 0.2)
  stream.visible = false
  tap.add(stream)
  tap.userData.toggle = (on: boolean) => (stream.visible = on)
}

/* ---------- the cooking suite ---------- */

/**
 * One module of the island suite, from z0 to z1, its cook's side facing `side` (−1: −x, +1: +x),
 * its body from xa to xb. Burners and hot plates light when their control is turned on.
 */
function module(a: Area, kind: Kind, xa: number, xb: number, za: number, zb: number, side: 1 | -1, name: string) {
  const { h, g, x } = a
  const y = FL + TOP
  const front = side < 0 ? xa : xb
  const fx = (o: number) => front - side * o
  const cz = (za + zb) / 2
  const w = zb - za
  // The body, its plinth, and the control rail along its front.
  h.span(g, x.steel, xa, xb, FL + 0.12, y - 0.05, za + 0.003, zb - 0.003)
  h.span(g, x.steelDark, Math.min(fx(0.05), fx(0.08)), Math.max(fx(0.05), fx(0.08)), FL, FL + 0.12, za + 0.01, zb - 0.01)
  h.span(g, x.steelDark, Math.min(front, fx(0.08)), Math.max(front, fx(0.08)), y - 0.17, y - 0.05, za + 0.01, zb - 0.01)
  const flames: Object3D[] = []
  const knob = (dz: number) => h.cyl(g, 0.02, 0.022, 0.03, x.iron, front + side * 0.012, y - 0.11, cz + dz, 12)
  const label: Record<Kind, string> = { range: 'Burners', grill: 'Chargrill', fryer: 'Fryers', bratt: 'Bratt pan', wok: 'Induction woks', plancha: 'Plancha', pasta: 'Pasta boiler', bain: 'Bain-marie' }
  if (kind === 'range') {
    h.span(g, x.iron, xa + 0.02, xb - 0.02, y - 0.05, y - 0.03, za + 0.02, zb - 0.02)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const bz = za + ((i + 0.5) * w) / 3
      const bx = xa + ((j + 0.5) * (xb - xa)) / 2
      h.cyl(g, 0.06, 0.07, 0.03, x.iron, bx, y - 0.015, bz, 16)
      for (let k = 0; k < 4; k++) h.box(g, k % 2 ? 0.26 : 0.02, 0.018, k % 2 ? 0.02 : 0.26, x.iron, bx, y + 0.012, bz)
      const ring = new Mesh(new TorusGeometry(0.05, 0.012, 6, 20), x.flameBlue)
      ring.rotation.x = PI / 2
      ring.position.set(bx, y + 0.002, bz)
      g.add(ring)
      flames.push(ring)
      knob(((i * 2 + j) - 2.5) * 0.12)
    }
    // The oven under it, its door dropping down on its hinge.
    const ov = new Group()
    ov.position.set(front + side * 0.012, FL + 0.18, cz)
    ov.rotation.y = side < 0 ? PI / 2 : -PI / 2
    g.add(ov)
    const leaf = new Group()
    leaf.name = `door_hotel_${name}_oven`
    leaf.userData.label = 'Oven'
    leaf.userData.axis = 'x'
    leaf.userData.openAngle = PI / 2 - 0.1
    ov.add(leaf)
    h.box(leaf, w - 0.12, 0.5, 0.03, x.steel, 0, 0.25, 0)
    h.box(leaf, w - 0.3, 0.035, 0.035, x.steelDark, 0, 0.44, 0.03).userData.front = true
    h.box(leaf, w - 0.3, 0.22, 0.004, x.blackGlass, 0, 0.26, 0.017)
  } else if (kind === 'grill') {
    h.span(g, x.iron, xa + 0.04, xb - 0.04, y - 0.06, y - 0.05, za + 0.04, zb - 0.04)
    for (let i = 0; i < 12; i++) h.span(g, x.iron, xa + 0.05, xb - 0.05, y - 0.02, y, za + 0.06 + i * ((w - 0.12) / 12), za + 0.075 + i * ((w - 0.12) / 12))
    const glow = h.span(g, x.heatLamp, xa + 0.06, xb - 0.06, y - 0.055, y - 0.05, za + 0.06, zb - 0.06)
    flames.push(glow)
    knob(-0.1)
    knob(0.1)
  } else if (kind === 'fryer') {
    for (const s of [-1, 1]) {
      const wz = cz + s * w * 0.24
      h.span(g, x.steelDark, xa + 0.08, xb - 0.08, y - 0.25, y - 0.04, wz - w * 0.2, wz + w * 0.2)
      h.span(g, a.x.produceOrange, xa + 0.09, xb - 0.09, y - 0.1, y - 0.095, wz - w * 0.19, wz + w * 0.19)
      // The basket, hooked up to drain, its handle out over the front.
      h.span(g, x.galvanised, xa + 0.14, xb - 0.14, y - 0.02, y + 0.12, wz - w * 0.15, wz + w * 0.15)
      h.span(g, x.iron, Math.min(front, fx(0.18)), Math.max(front, fx(0.18)), y + 0.1, y + 0.12, wz - 0.01, wz + 0.01)
      knob(s * 0.12)
    }
    const glow = h.span(g, x.indicator, front + side * 0.004, front + side * 0.006, y - 0.08, y - 0.07, cz - 0.02, cz + 0.02)
    flames.push(glow)
  } else if (kind === 'bratt') {
    h.span(g, x.steelDark, xa + 0.05, xb - 0.05, y - 0.22, y, za + 0.05, zb - 0.05)
    h.span(g, x.iron, xa + 0.07, xb - 0.07, y - 0.2, y - 0.19, za + 0.07, zb - 0.07)
    // Its lid, standing open on its back hinge.
    const lid = h.span(g, x.steel, xa + 0.05, xb - 0.05, y, y + 0.02, za + 0.05, zb - 0.05)
    lid.position.y += 0.25
    lid.position.x -= side * 0.2
    lid.rotation.z = side * 1.2
    flames.push(h.span(g, x.indicator, front + side * 0.004, front + side * 0.006, y - 0.08, y - 0.07, cz - 0.02, cz + 0.02))
    knob(-0.15)
    knob(0.15)
  } else if (kind === 'wok') {
    for (const s of [-1, 1]) {
      const wz = cz + s * w * 0.24
      h.span(g, x.blackGlass, xa + 0.06, xb - 0.06, y - 0.03, y, wz - w * 0.22, wz + w * 0.22)
      const bowl = new Mesh(new CylinderGeometry(0.2, 0.08, 0.1, 24, 1, true), x.iron)
      bowl.position.set((xa + xb) / 2, y + 0.04, wz)
      g.add(bowl)
      const ring = new Mesh(new TorusGeometry(0.15, 0.008, 6, 28), x.heatLamp)
      ring.rotation.x = PI / 2
      ring.position.set((xa + xb) / 2, y + 0.002, wz)
      g.add(ring)
      flames.push(ring)
      knob(s * 0.12)
    }
  } else if (kind === 'plancha') {
    h.span(g, x.steelDark, xa + 0.04, xb - 0.04, y - 0.03, y + 0.005, za + 0.04, zb - 0.04)
    flames.push(h.span(g, x.heatLamp, xa + 0.05, xb - 0.05, y - 0.033, y - 0.031, za + 0.05, zb - 0.05))
    knob(0)
  } else if (kind === 'pasta') {
    h.span(g, x.steelDark, xa + 0.06, xb - 0.06, y - 0.3, y - 0.02, za + 0.06, zb - 0.06)
    h.span(g, x.water, xa + 0.07, xb - 0.07, y - 0.07, y - 0.065, za + 0.07, zb - 0.07)
    for (let i = 0; i < 4; i++) h.cyl(g, 0.06, 0.06, 0.14, x.galvanised, xa + 0.2 + (i % 2) * 0.35, y - 0.05, za + 0.18 + Math.floor(i / 2) * 0.32, 12)
    flames.push(h.span(g, x.indicator, front + side * 0.004, front + side * 0.006, y - 0.08, y - 0.07, cz - 0.02, cz + 0.02))
    knob(0)
  } else {
    // Bain-marie: a heated well of gastronorm pans.
    h.span(g, x.steelDark, xa + 0.05, xb - 0.05, y - 0.16, y - 0.02, za + 0.05, zb - 0.05)
    for (let i = 0; i < 3; i++) h.span(g, x.steel, xa + 0.07, xb - 0.07, y - 0.06, y - 0.01, za + 0.07 + i * ((w - 0.14) / 3), za + 0.06 + (i + 1) * ((w - 0.14) / 3))
    flames.push(h.span(g, x.indicator, front + side * 0.004, front + side * 0.006, y - 0.08, y - 0.07, cz - 0.02, cz + 0.02))
    knob(0)
  }
  // The module's control: turning it on lights its burners, its element or its pilot.
  const ctl = toggle(g, `${name}_ctl`, label[kind], kind === 'range' || kind === 'grill', (on) => {
    for (const f of flames) f.visible = on
  })
  ctl.position.set(front + side * 0.02, y - 0.11, cz)
  h.cyl(ctl, 0.024, 0.026, 0.035, x.steelDark, 0, 0, 0, 14).rotation.z = PI / 2
  ctl.children[0].userData.front = true
}

/** A stack of two combi ovens on a stand, their glass doors opening, their panels lit. */
function combi(a: Area, r: Box, name: string) {
  const { h, g, x } = a
  const front = r.x0
  h.span(g, x.steel, r.x0 + 0.05, r.x1, FL, FL + 0.6, r.z0, r.z1)
  for (let i = 0; i < 2; i++) {
    const y0 = FL + 0.6 + i * 0.72
    h.span(g, x.steel, r.x0 + 0.02, r.x1, y0, y0 + 0.7, r.z0, r.z1)
    h.span(g, x.blackGlass, front, front + 0.02, y0 + 0.05, y0 + 0.65, r.z1 - 0.22, r.z1 - 0.04)
    h.span(g, x.screenPms, front - 0.002, front, y0 + 0.4, y0 + 0.55, r.z1 - 0.2, r.z1 - 0.06)
    const leaf = door(a, g, { name: `${name}_${i}`, label: 'Combi oven', hinge: [front, r.z0 + 0.02], dir: [0, 1], swing: [-1, 0], width: r.z1 - r.z0 - 0.26, height: 0.6, y: y0 + 0.05, leaf: x.steelDark, t: 0.04, handle: x.steel })
    h.box(leaf, r.z1 - r.z0 - 0.4, 0.42, 0.005, x.blackGlass, (r.z1 - r.z0 - 0.26) / 2, 0.3, -0.022)
  }
  card(a, r, 2.1, { title: 'Combi ovens', kind: 'Cooking · Combination steam ovens', body: 'Two 10-tray combination ovens stacked on a stand: steam, convection and the two together, with core probes and programmes for roasting, baking, regenerating banquet plates and overnight cooking.', specs: ['2 × 10 GN 1/1 trays', 'Steam, convection and combi modes', 'Core-temperature probe', 'HACCP logging to the kitchen\'s system'] }, name)
}

/** An upright two-door stainless fridge (or freezer), its doors on their hinges, shelves inside. */
function reachIn(a: Area, r: Box, name: string, title: string, temp: string) {
  const { h, g, x } = a
  const front = r.x0
  const H = 2.0
  h.span(g, x.steel, front + 0.04, r.x1, FL + 0.12, FL + H, r.z0, r.z1)
  h.span(g, x.whiteSheet, front + 0.03, front + 0.05, FL + 0.17, FL + H - 0.1, r.z0 + 0.04, r.z1 - 0.04)
  h.span(g, x.steelDark, front + 0.04, r.x1, FL, FL + 0.12, r.z0 + 0.03, r.z1 - 0.03)
  for (let i = 1; i < 5; i++) {
    const sy = FL + 0.2 + i * 0.35
    h.span(g, x.galvanised, front + 0.08, r.x1 - 0.04, sy, sy + 0.01, r.z0 + 0.05, r.z1 - 0.05)
    for (let j = 0; j < 3; j++) h.span(g, [x.polyWhite, x.produce, x.produceRed][(i + j) % 3], front + 0.12, front + 0.45, sy + 0.01, sy + 0.16, r.z0 + 0.1 + j * ((r.z1 - r.z0 - 0.2) / 3), r.z0 + 0.05 + (j + 1) * ((r.z1 - r.z0 - 0.2) / 3))
  }
  const half = (r.z1 - r.z0) / 2
  door(a, g, { name: `${name}_l`, label: title, hinge: [front + 0.02, r.z0], dir: [0, 1], swing: [-1, 0], width: half, height: H - 0.18, y: FL + 0.14, leaf: x.steel, t: 0.05, handle: x.steelDark })
  door(a, g, { name: `${name}_r`, label: title, hinge: [front + 0.02, r.z1], dir: [0, -1], swing: [-1, 0], width: half, height: H - 0.18, y: FL + 0.14, leaf: x.steel, t: 0.05, handle: x.steelDark })
  h.span(g, x.screenSheet, front - 0.002, front, FL + H - 0.07, FL + H - 0.02, (r.z0 + r.z1) / 2 - 0.08, (r.z0 + r.z1) / 2 + 0.08)
  card(a, r, H, { title, kind: 'Refrigeration · Reach-in', body: `A two-door stainless reach-in cabinet at ${temp}, for the mise en place the line is working from tonight, with its temperature shown over the doors and logged.`, specs: [temp, '1400 litres, 8 adjustable shelves', 'Self-closing doors with alarms'] }, name)
}

/** Galvanised shelving along a wall: four shelves of crates, boxes or sacks. */
function shelving(a: Area, r: Box, stock: Material[], name: string, title: string, body: string) {
  const { h, g, x } = a
  const H = 1.9
  for (const lx of [r.x0 + 0.02, r.x1 - 0.02]) for (const lz of [r.z0 + 0.02, r.z1 - 0.02]) h.span(g, x.galvanised, lx - 0.015, lx + 0.015, FL, FL + H, lz - 0.015, lz + 0.015)
  const alongZ = r.z1 - r.z0 > r.x1 - r.x0
  for (let i = 0; i < 4; i++) {
    const sy = FL + 0.25 + i * 0.52
    h.span(g, x.galvanised, r.x0, r.x1, sy, sy + 0.02, r.z0, r.z1)
    const len = alongZ ? r.z1 - r.z0 : r.x1 - r.x0
    const n = Math.max(1, Math.floor(len / 0.42))
    for (let j = 0; j < n; j++) {
      const m = stock[(i * 3 + j) % stock.length]
      const u0 = (alongZ ? r.z0 : r.x0) + 0.04 + j * (len / n)
      const u1 = u0 + len / n - 0.08
      const ht = 0.18 + ((i + j) % 3) * 0.06
      if (alongZ) h.span(g, m, r.x0 + 0.04, r.x1 - 0.04, sy + 0.02, sy + 0.02 + ht, u0, u1)
      else h.span(g, m, u0, u1, sy + 0.02, sy + 0.02 + ht, r.z0 + 0.04, r.z1 - 0.04)
    }
  }
  info(a, { min: V(r.x0, FL, r.z0), max: V(r.x1, FL + H, r.z1) }, { title, kind: 'Storage · Shelving', body }, name)
}

export function buildKitchen(a: Area) {
  const { h, g, x } = a

  // Tiled walls to 2.4 m round the main kitchen are the walls' own finish (./shell.ts); a stainless
  // cove skirting runs round the floor, so it can be hosed down.
  for (const [ax, bx, az, bz] of [[x0, x1, z0, z0 + 0.02], [x0, x1, z1 - 0.02, z1], [x0, x0 + 0.02, z0, z1], [x1 - 0.02, x1, z0, z1]] as const)
    h.span(g, x.steelDark, ax, bx, FL, FL + 0.1, az, bz)

  /* --- the wash-up, at the end nearest the hall: soiled table, dishwasher, clean table, pot wash --- */
  const wx0 = x0
  const wx1 = x0 + 0.7
  table(a, { x0: wx0, x1: wx1, z0: z0 + 0.05, z1: -0.45 }, 'x0')
  sink(a, wx0 + 0.35, -1.25, 0.5, 0.45, [-1, 0], 'prerinse')
  // The pre-rinse spray on its spring arm.
  h.cyl(g, 0.012, 0.012, 1.1, x.steel, wx0 + 0.1, FL + TOP + 0.55, -1.0, 8)
  h.cyl(g, 0.03, 0.03, 0.18, x.steel, wx0 + 0.25, FL + TOP + 0.6, -1.0, 10).rotation.z = PI / 2
  // The hood dishwasher: its hood lifts to load a rack.
  h.span(g, x.steel, wx0, wx1, FL, FL + TOP - 0.02, -0.45, 0.25)
  const hood = new Group()
  hood.name = 'drawer_hotel_dishwasher_hood'
  hood.userData.label = 'Dishwasher hood'
  hood.userData.verbs = ['Lift', 'Lower']
  hood.userData.slide = [0, 0.4, 0]
  g.add(hood)
  const hy = FL + TOP
  h.span(hood, x.steel, wx0, wx1, hy + 0.6, hy + 0.62, -0.45, 0.25)
  for (const [ax, bx] of [[wx0, wx0 + 0.015], [wx1 - 0.015, wx1]]) h.span(hood, x.steel, ax, bx, hy, hy + 0.62, -0.45, 0.25)
  for (const zz of [-0.45, 0.235]) h.span(hood, x.steel, wx0, wx1, hy + 0.15, hy + 0.62, zz, zz + 0.015)
  h.span(hood, x.steelDark, wx1 - 0.01, wx1 + 0.04, hy + 0.5, hy + 0.53, -0.3, 0.1).userData.front = true
  // The machine's housing over the hood, its booster and controls.
  h.span(g, x.steel, wx0, wx1, hy + 1.05, hy + 1.35, -0.45, 0.25)
  h.span(g, x.galvanised, wx0 + 0.05, wx1 - 0.05, FL + TOP - 0.02, FL + TOP + 0.08, -0.4, 0.2)
  h.span(g, x.screenSheet, wx1 + 0.001, wx1 + 0.003, FL + TOP + 0.45, FL + TOP + 0.55, -0.2, 0.0)
  card(a, { x0: wx0, x1: wx1, z0: -0.45, z1: 0.25 }, 1.6, { title: 'Hood dishwasher', kind: 'Ware washing · Pass-through', body: 'A pass-through hood machine for plates, glasses and cutlery: racks slide in from the soiled table, the hood comes down for a 60-second cycle at 82 °C rinse, and the clean racks go out onto the clean table.', specs: ['60 racks an hour', '82 °C final rinse', 'Heat recovery from the vapour'] }, 'dishwasher')
  table(a, { x0: wx0, x1: wx1, z0: 0.25, z1: 1.35 }, 'x0')
  // Plate racks of clean crockery on the clean table.
  for (let i = 0; i < 2; i++) {
    h.span(g, x.galvanised, wx0 + 0.05, wx1 - 0.05, FL + TOP, FL + TOP + 0.08, 0.35 + i * 0.5, 0.8 + i * 0.5)
    for (let j = 0; j < 14; j++) h.cyl(g, 0.13, 0.13, 0.008, x.porcelain, (wx0 + wx1) / 2, FL + TOP + 0.16, 0.38 + i * 0.5 + j * 0.03, 24).rotation.x = PI / 2
  }
  table(a, { x0: wx0, x1: wx1, z0: 1.45, z1: 2.35 }, 'x0')
  sink(a, wx0 + 0.35, 1.68, 0.5, 0.4, [-1, 0], 'potwash_0')
  sink(a, wx0 + 0.35, 2.12, 0.5, 0.4, [-1, 0], 'potwash_1')
  card(a, { x0: wx0, x1: wx1, z0: 1.45, z1: 2.35 }, 1.2, { title: 'Pot wash', kind: 'Ware washing · Double sink', body: 'Deep double sinks for pans, trays and gastronorms too big for the dishwasher: wash in the first, rinse and sanitise in the second.', specs: ['2 × 500 mm bowls, 300 mm deep', 'Pre-rinse spray over the soiled table'] }, 'potwash')

  /* --- preparation along the south wall: veg, then cold prep, then the hand-wash at the door --- */
  table(a, { x0: wx0, x1: wx1, z0: 2.6, z1: 4.2 }, 'x0')
  sink(a, wx0 + 0.35, 3.0, 0.5, 0.45, [-1, 0], 'vegprep')
  for (let i = 0; i < 6; i++) h.sphere(g, 0.05, [x.produce, x.produceRed, x.produceOrange][i % 3], wx0 + 0.25 + (i % 2) * 0.15, FL + TOP + 0.05, 3.55 + Math.floor(i / 2) * 0.12)
  h.span(g, x.polyGreen, wx0 + 0.15, wx0 + 0.55, FL + TOP, FL + TOP + 0.02, 3.5, 4.05)
  card(a, { x0: wx0, x1: wx1, z0: 2.6, z1: 4.2 }, 1.2, { title: 'Vegetable preparation', kind: 'Preparation · Veg bench', body: 'Washing, peeling and cutting vegetables and fruit, on green-coded boards, with its own sink so produce never shares water with meat or fish.', specs: ['Green boards and knives', 'Dedicated sink'] }, 'vegprep')
  table(a, { x0: wx0, x1: wx1, z0: 4.3, z1: 6.0 }, 'x0')
  h.span(g, x.polyBlue, wx0 + 0.15, wx0 + 0.55, FL + TOP, FL + TOP + 0.02, 4.5, 5.1)
  h.span(g, x.cutBoard, wx0 + 0.15, wx0 + 0.55, FL + TOP, FL + TOP + 0.02, 5.25, 5.85)
  // Under it, refrigerated drawers for the cold prep's fish and dairy.
  for (let i = 0; i < 2; i++) drawer(a, g, `coldprep_${i}`, 'Refrigerated drawer', [wx0 + 0.36, FL + 0.55 - i * 0.3, 4.7 + 0.0], [0.62, 0.26, 0.6], x.steel, [1, 0], 0.45)
  card(a, { x0: wx0, x1: wx1, z0: 4.3, z1: 6.0 }, 1.2, { title: 'Cold preparation', kind: 'Preparation · Garde-manger', body: 'Salads, starters, fish and the banquet\'s cold canapés, on blue (fish) and white (dairy and bakery) boards, over refrigerated drawers at 3 °C.', specs: ['Blue and white boards', 'Refrigerated drawers under'] }, 'coldprep')
  // The hand-wash by the staff door, knee-operated, with soap and towels.
  h.span(g, x.steel, wx0, wx0 + 0.42, FL + 0.7, FL + 0.95, 6.3, 6.8)
  sink(a, wx0 + 0.22, 6.55, 0.3, 0.3, [-1, 0], 'handwash')
  h.span(g, x.polyWhite, wx0, wx0 + 0.12, FL + 1.25, FL + 1.55, 6.35, 6.6)
  h.span(g, x.steel, wx0, wx0 + 0.1, FL + 1.25, FL + 1.6, 6.65, 6.9)

  /* --- the butchery and pastry island in the middle --- */
  table(a, { x0: -1.75, x1: -0.85, z0: 2.6, z1: 5.8 })
  h.span(g, x.produceRed, -1.6, -1.0, FL + TOP, FL + TOP + 0.03, 2.8, 3.6)
  h.span(g, x.cutBoard, -1.6, -1.0, FL + TOP, FL + TOP + 0.03, 4.8, 5.6)
  h.span(g, x.steelDark, -1.55, -1.05, FL + TOP, FL + TOP + 0.08, 3.9, 4.4)
  h.span(g, x.screenSheet, -1.55, -1.45, FL + TOP + 0.08, FL + TOP + 0.09, 4.0, 4.3)
  card(a, { x0: -1.75, x1: -0.85, z0: 2.6, z1: 5.8 }, 1.1, { title: 'Butchery & pastry island', kind: 'Preparation · Centre island', body: 'Raw meat on red boards at one end, pastry and bakery on white at the other, the scale between them: the two never meet, and the island is cleaned down between services.', specs: ['Red and white boards', 'Digital portion scale'] }, 'island')

  /* --- the island cooking suite, back to back under one canopy --- */
  const cx0 = 0.6
  const cxm = 1.4
  const cx1 = 2.2
  const runA: [Kind, number][] = [['range', 1.2], ['grill', 0.8], ['fryer', 0.8], ['bratt', 1.2], ['wok', 0.7], ['plancha', 0.7]]
  const runB: [Kind, number][] = [['range', 1.2], ['wok', 1.4], ['plancha', 1.0], ['pasta', 0.8], ['bain', 1.0]]
  for (const [run, xa, xb, side] of [[runA, cx0, cxm, -1], [runB, cxm, cx1, 1]] as const) {
    let zz = 0.9
    run.forEach(([kind, w], i) => {
      module(a, kind, xa, xb, zz, zz + w, side, `suite_${side < 0 ? 'a' : 'b'}_${i}`)
      zz += w
    })
  }
  card(a, { x0: cx0, x1: cx1, z0: 0.9, z1: 6.3 }, 1.0, { title: 'Island cooking suite', kind: 'Cooking · Back-to-back island', body: 'Two lines of heavy-duty modular cooking back to back: on one side a six-burner range over its oven, a chargrill, twin fryers, a tilting bratt pan, an induction wok and a plancha; on the other a second range, twin induction woks, a plancha, a pasta boiler and a bain-marie. Every module\'s control lights it.', specs: ['Two 6-burner ranges with ovens', 'Chargrill, twin 15-litre fryers, 80-litre bratt pan', 'Induction woks and planchas', 'Gas interlocked with the canopy\'s extraction'] }, 'suite')
  // The extraction canopy over it: stainless, baffle filters round its edge, lights in its soffit.
  const hy0 = FL + 2.15
  const hy1 = FL + 2.65
  h.span(g, x.steel, cx0 - 0.4, cx1 + 0.4, hy1 - 0.02, hy1 + 0.4, 0.6, 6.6)
  for (const [ax, bx] of [[cx0 - 0.4, cx0 - 0.38], [cx1 + 0.38, cx1 + 0.4]]) h.span(g, x.steel, ax, bx, hy0, hy1, 0.6, 6.6)
  for (const zz of [0.6, 6.58]) h.span(g, x.steel, cx0 - 0.4, cx1 + 0.4, hy0, hy1, zz, zz + 0.02)
  for (const [ax, bx] of [[cx0 - 0.38, cx0 - 0.05], [cx1 + 0.05, cx1 + 0.38]]) {
    h.span(g, x.steelDark, ax, bx, hy1 - 0.05, hy1 - 0.02, 0.62, 6.58)
    for (let i = 0; i < 12; i++) h.span(g, x.galvanised, ax + 0.02, bx - 0.02, hy1 - 0.05, hy1 - 0.035, 0.7 + i * 0.49, 0.72 + i * 0.49)
  }
  for (let i = 0; i < 4; i++) h.span(g, a.lit.led, cxm - 0.05, cxm + 0.05, hy1 - 0.03, hy1 - 0.02, 1.2 + i * 1.4, 2.0 + i * 1.4)
  h.span(g, x.steel, cxm - 0.3, cxm + 0.3, hy1 + 0.4, FL + K.ceiling, 3.3, 3.9)
  card(a, { x0: cx0 - 0.4, x1: cx1 + 0.4, z0: 0.6, z1: 6.6 }, 2.7, { title: 'Extraction canopy', kind: 'Ventilation · Island canopy', body: 'A stainless island canopy over the whole cooking suite with baffle grease filters round its edge, sealed LED lighting, a UV-C grease treatment in its plenum and a wet-chemical fire-suppression system over every appliance, interlocked with the gas.', specs: ['6.0 × 2.4 m', 'Baffle filters, UV-C treatment', 'Wet-chemical fire suppression', 'Gas cuts off if extraction stops'] }, 'canopy')

  /* --- the pass, facing the servery doors: heated shelf, heat lamps, the ticket rail --- */
  const pz0 = -0.75
  const pz1 = -0.1
  h.span(g, x.steel, -0.3, 3.2, FL, FL + TOP, pz0, pz1)
  h.span(g, x.steelDark, -0.3, 3.2, FL + TOP, FL + TOP + 0.02, pz0 - 0.03, pz1 + 0.03)
  for (let i = 0; i < 3; i++) cabinetDoor(a, g, `pass_${i}`, 'Plate warmer', [-0.25 + i * 1.15, FL + 0.12, pz1 + 0.002], [1, 0], [0, 1], 1.1, 0.62, x.steel)
  const gantry = new Group()
  g.add(gantry)
  for (const gx of [-0.25, 3.15]) h.span(gantry, x.steel, gx - 0.02, gx + 0.02, FL + TOP, FL + TOP + 0.7, (pz0 + pz1) / 2 - 0.02, (pz0 + pz1) / 2 + 0.02)
  h.span(gantry, x.steel, -0.3, 3.2, FL + TOP + 0.7, FL + TOP + 0.76, pz0 + 0.05, pz1 - 0.05)
  const lamps: Object3D[] = []
  for (let i = 0; i < 5; i++) lamps.push(h.span(gantry, x.heatLamp, -0.1 + i * 0.66, 0.4 + i * 0.66, FL + TOP + 0.69, FL + TOP + 0.7, pz0 + 0.12, pz1 - 0.12))
  h.span(gantry, x.steel, -0.3, 3.2, FL + TOP + 0.45, FL + TOP + 0.47, pz1 - 0.01, pz1 + 0.01)
  for (let i = 0; i < 6; i++) h.span(gantry, x.paper, 0.1 + i * 0.45, 0.22 + i * 0.45, FL + TOP + 0.3, FL + TOP + 0.46, pz1 + 0.01, pz1 + 0.012)
  for (let i = 0; i < 4; i++) {
    h.cyl(g, 0.14, 0.14, 0.015, x.porcelain, 0.3 + i * 0.75, FL + TOP + 0.03, (pz0 + pz1) / 2, 32)
    h.cyl(g, 0.05, 0.06, 0.04, [x.produceRed, x.produce, x.produceOrange, x.produceRed][i], 0.3 + i * 0.75, FL + TOP + 0.055, (pz0 + pz1) / 2, 16)
  }
  const heat = toggle(gantry, 'pass_lamps', 'Heat lamps', true, (on) => {
    for (const l of lamps) l.visible = on
  })
  heat.position.set(3.15, FL + TOP + 0.35, pz1 + 0.03)
  h.box(heat, 0.05, 0.08, 0.02, x.iron, 0, 0, 0).userData.front = true
  card(a, { x0: -0.3, x1: 3.2, z0: pz0, z1: pz1 }, 1.7, { title: 'The pass', kind: 'Service · Heated pass', body: 'Where every plate is checked by the sous-chef before it goes: a heated shelf under infrared heat lamps, plate warmers below, and the ticket rail. Servers collect from the hall side and go out by the servery doors.', specs: ['3.5 m heated shelf', '5 infrared heat lamps', 'Plate warmers for 360 plates'] }, 'pass')

  /* --- the north wall: a GN rack, the combi ovens, the blast chiller, the reach-ins --- */
  const nx0 = x1 - 0.68
  shelving(a, { x0: nx0 + 0.1, x1: x1, z0: -0.5, z1: 0.8 }, [x.steel, x.steelDark, x.polyWhite], 'gnrack', 'Gastronorm rack', 'Clean gastronorm pans, lids and sheet trays, ready for the line.')
  combi(a, { x0: nx0, x1, z0: 1.95, z1: 2.95 }, 'combi')
  // The blast chiller, its door on its hinge.
  h.span(g, x.steel, nx0 + 0.05, x1, FL, FL + 1.85, 3.05, 3.9)
  door(a, g, { name: 'blast', label: 'Blast chiller', hinge: [nx0 + 0.04, 3.08], dir: [0, 1], swing: [-1, 0], width: 0.8, height: 1.6, y: FL + 0.18, leaf: x.steel, t: 0.05, handle: x.steelDark })
  h.span(g, x.screenSheet, nx0 + 0.035, nx0 + 0.04, FL + 1.68, FL + 1.8, 3.35, 3.6)
  card(a, { x0: nx0, x1, z0: 3.05, z1: 3.9 }, 1.85, { title: 'Blast chiller', kind: 'Refrigeration · Blast chill / shock freeze', body: 'Takes cooked food from 70 °C to 3 °C in 90 minutes, so banquet batches can be cooked ahead safely and regenerated in the combi ovens.', specs: ['70 → 3 °C in 90 minutes', '10 GN 1/1 trays', 'Core probe and HACCP log'] }, 'blast')
  reachIn(a, { x0: nx0, x1, z0: 4.0, z1: 5.3 }, 'fridge', 'Reach-in refrigerator', '+3 °C')
  reachIn(a, { x0: nx0, x1, z0: 5.35, z1: 6.4 }, 'freezer_ri', 'Reach-in freezer', '−18 °C')

  /* --- the cold rooms --- */
  const F = K.freezer
  const C = K.chiller
  shelving(a, { x0: F.x0 + 0.1, x1: F.x1 - 0.1, z0: F.z0 + 0.12, z1: F.z0 + 0.62 }, [x.cardboard, x.frost, x.polyWhite], 'freezer_shelf', 'Freezer shelving', 'Frozen stock at −20 °C, in date order, labelled and lidded: meat and fish on the lower shelves, never over anything ready to eat.')
  shelving(a, { x0: F.x1 - 0.6, x1: F.x1 - 0.1, z0: F.z0 + 0.7, z1: F.z1 - 0.1 }, [x.cardboard, x.frost], 'freezer_shelf2', 'Freezer shelving', 'Frozen stock at −20 °C.')
  shelving(a, { x0: C.x0 + 0.1, x1: C.x1 - 0.1, z0: C.z1 - 0.6, z1: C.z1 - 0.1 }, [x.produce, x.produceRed, x.polyWhite, x.produceOrange], 'chiller_shelf', 'Chiller shelving', 'Dairy, produce and prepared mise en place at +3 °C: ready-to-eat on the top shelves, raw beneath.')
  shelving(a, { x0: C.x1 - 0.6, x1: C.x1 - 0.1, z0: C.z0 + 0.1, z1: C.z1 - 0.7 }, [x.produce, x.polyWhite, x.produceOrange], 'chiller_shelf2', 'Chiller shelving', 'Produce at +3 °C.')
  for (const r of [F, C]) {
    h.span(g, x.indicator, r.x0 - WT / 2 - 0.01, r.x0 - WT / 2 - 0.005, FL + 2.1, FL + 2.18, (r.z0 + r.z1) / 2 - 0.1, (r.z0 + r.z1) / 2 + 0.1)
    lamp(a, (r.x0 + r.x1) / 2, FL + 2.3, (r.z0 + r.z1) / 2, 1.6, 3.5, '#eef4ff')
  }

  /* --- the dry store --- */
  const D = K.dry
  shelving(a, { x0: D.x0 + 0.1, x1: D.x0 + 0.6, z0: D.z0 + 0.1, z1: D.z1 - 0.1 }, [x.cardboard, x.paper, x.polyWhite], 'dry_0', 'Dry store', 'Rice, flour, pulses, spices, tins and oils on galvanised shelving, off the floor, first in first out.')
  shelving(a, { x0: D.x1 - 0.6, x1: D.x1 - 0.1, z0: D.z0 + 0.1, z1: D.z1 - 0.1 }, [x.cardboard, x.paper], 'dry_1', 'Dry store', 'Dry goods and the bar\'s stock of soft drinks and mixers.')
  shelving(a, { x0: D.x0 + 0.7, x1: D.x1 - 0.7, z0: D.z0 + 0.1, z1: D.z0 + 0.6 }, [x.cardboard, x.polyWhite], 'dry_2', 'Dry store', 'Paper goods, cling film, foil and the kitchen\'s cleaning chemicals on the lowest shelf, away from food.')
  // Sacks on a pallet.
  h.span(g, x.cardboard, 6.6, 8.2, FL, FL + 0.12, 4.2, 5.4)
  for (let i = 0; i < 6; i++) h.soft(g, 0.5, 0.22, 0.75, 0.08, x.paper, 6.9 + (i % 3) * 0.52, FL + 0.23 + Math.floor(i / 3) * 0.22, 4.8)
  lamp(a, 7.4, FL + 2.5, 4.3, 2.2, 4.5, '#f4f6ff')

  /* --- receiving: scale, inspection table, hand-wash, the shutter to the lane --- */
  const R = K.receiving
  h.span(g, x.steelDark, 10.2, 11.4, FL, FL + 0.08, 6.0, 7.2)
  h.span(g, x.steel, 11.0, 11.1, FL + 0.08, FL + 1.1, 6.05, 6.15)
  h.span(g, x.screenSheet, 10.95, 11.15, FL + 1.1, FL + 1.25, 6.0, 6.2)
  card(a, { x0: 10.2, x1: 11.4, z0: 6.0, z1: 7.2 }, 1.3, { title: 'Platform scale', kind: 'Receiving · Weighing', body: 'Every delivery is weighed against its purchase order here before it is signed for.', specs: ['600 kg capacity', 'Prints to the receiving log'] }, 'scale')
  table(a, { x0: 12.0, x1: 12.8, z0: 5.0, z1: 7.0 })
  h.span(g, x.polyWhite, 12.1, 12.7, FL + TOP, FL + TOP + 0.15, 5.2, 5.7)
  h.span(g, x.screenSheet, 12.3, 12.6, FL + TOP, FL + TOP + 0.02, 6.2, 6.6)
  card(a, { x0: 12.0, x1: 12.8, z0: 5.0, z1: 7.0 }, 1.2, { title: 'Inspection table', kind: 'Receiving · Goods-in check', body: 'Deliveries are checked here: temperatures probed and logged, dates and packaging inspected, then decanted out of outer cardboard before anything goes on into the stores.', specs: ['Probe thermometer and log', 'Outer packaging removed here'] }, 'inspect')
  h.span(g, x.steel, R.x0 + WT / 2, R.x0 + WT / 2 + 0.42, FL + 0.7, FL + 0.95, 5.0, 5.5)
  sink(a, R.x0 + WT / 2 + 0.22, 5.25, 0.3, 0.3, [-1, 0], 'recv_hand')
  // Crates of the morning's produce waiting to go in.
  for (let i = 0; i < 6; i++) h.span(g, [x.polyGreen, x.polyBlue][i % 2], 10.0 + (i % 3) * 0.62, 10.58 + (i % 3) * 0.62, FL + Math.floor(i / 3) * 0.28, FL + 0.27 + Math.floor(i / 3) * 0.28, 4.85, 5.45)
  // The roller shutter to the lane: it rolls up into its box.
  const sx = R.x1 - 0.1
  h.span(g, x.steelDark, sx - 0.3, sx - 0.1, FL + 2.6, FL + 3.0, 4.85, 7.55)
  const shutter = new Group()
  shutter.name = 'drawer_hotel_shutter'
  shutter.userData.label = 'Roller shutter'
  shutter.userData.verbs = ['Raise', 'Lower']
  shutter.userData.slide = [0, 2.45, 0]
  g.add(shutter)
  for (let i = 0; i < 26; i++) h.span(shutter, i % 2 ? x.galvanised : x.steel, sx - 0.12, sx - 0.08, FL + i * 0.1, FL + i * 0.1 + 0.098, 4.95, 7.45)
  h.span(shutter, x.iron, sx - 0.16, sx - 0.08, FL + 1.0, FL + 1.1, 5.9, 6.5).userData.front = true
  // Outside the shutter, the lane, seen when it is up.
  h.span(g, x.polyGrey, sx + 0.06, sx + 0.08, FL, FL + 2.6, 4.95, 7.45)

  /* --- waste: colour-coded bins, a cardboard baler, the can wash --- */
  const W = K.waste
  const bins: [Material, string][] = [[x.polyGreen, 'Food waste'], [x.polyBlue, 'Dry recyclables'], [x.polyGrey, 'General waste'], [x.polyGreen, 'Food waste']]
  bins.forEach(([m, label], i) => {
    const bx = 10.0 + i * 0.85
    const bz = W.z0 + 0.5
    h.span(g, m, bx - 0.35, bx + 0.35, FL + 0.1, FL + 1.05, bz - 0.38, bz + 0.38)
    for (const wz of [bz - 0.3, bz + 0.3]) h.cyl(g, 0.08, 0.08, 0.05, x.rubber, bx, FL + 0.08, wz, 14).rotation.z = PI / 2
    // Each bin's lid lifts on its hinge at the back.
    const at = new Group()
    at.position.set(bx, FL + 1.06, bz - 0.38)
    g.add(at)
    const lid = new Group()
    lid.name = `door_hotel_bin_${i}`
    lid.userData.label = `${label} bin`
    lid.userData.verbs = ['Lift', 'Lower']
    lid.userData.axis = 'x'
    lid.userData.openAngle = -1.4
    at.add(lid)
    h.box(lid, 0.72, 0.04, 0.78, m, 0, 0.02, 0.39).userData.front = true
    info(a, { min: V(bx - 0.36, FL, bz - 0.4), max: V(bx + 0.36, FL + 1.1, bz + 0.4) }, { title: `${label} bin`, kind: 'Waste · 1100-litre wheeled bin', body: label === 'Food waste' ? 'Food waste from the kitchen and the hall, collected daily for the city\'s biogas plant.' : label === 'Dry recyclables' ? 'Clean cardboard, cans, glass and plastic, sorted for recycling.' : 'What can\'t be recycled, collected by the municipal contractor.', specs: ['1100 litres', 'Collected from the service lane'] }, `bin_${i}`)
  })
  h.span(g, x.steel, 13.4, 14.2, FL, FL + 1.9, W.z1 - 0.9, W.z1 - 0.1)
  card(a, { x0: 13.4, x1: 14.2, z0: W.z1 - 0.9, z1: W.z1 - 0.1 }, 1.9, { title: 'Cardboard baler', kind: 'Waste · Baler', body: 'Flattens the deliveries\' cardboard into bales for the recycler, so outer packaging never goes into the kitchen.', specs: ['Bales of 50 kg'] }, 'baler')
  lamp(a, 11.9, FL + 2.5, 3.5, 2.0, 4.0, '#f4f6ff')
  lamp(a, 11.9, FL + 2.5, 6.2, 2.4, 4.5, '#f4f6ff')

  /* --- lights over the kitchen --- */
  lamp(a, -2.0, FL + 2.7, 0.0, 4.5, 7.0, '#f2f5ff')
  lamp(a, -1.3, FL + 2.7, 4.5, 4.5, 7.0, '#f2f5ff')
  lamp(a, 3.6, FL + 2.7, 3.5, 4.0, 7.0, '#f2f5ff')
  // A fire extinguisher and the fire blanket by the staff door.
  h.cyl(g, 0.08, 0.08, 0.5, x.produceRed, -0.25, FL + 0.55, z1 - 0.12, 16)
  h.cyl(g, 0.03, 0.03, 0.08, x.iron, -0.25, FL + 0.84, z1 - 0.12, 10)
  h.span(g, x.produceRed, 0.1, 0.4, FL + 1.3, FL + 1.6, z1 - 0.06, z1 - 0.02)
}
