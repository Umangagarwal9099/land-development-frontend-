import { CylinderGeometry, Group, Mesh, Vector3, type Material, type Object3D } from 'three'
import { rectPts, type P2 } from '../lobby/parts'
import { chandelier } from './banquet'
import { drawer, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { FL, GENTS, RESTAURANT as R, WT } from './plan'
import { floor, panelWall, wallX, wallZ } from './shell'

/*
 * The All-Day Restaurant: breakfast, lunch and dinner, between the café and the north corridor.
 *
 *   main room   couples' two-tops along a leather banquette on the south wall under brass linear
 *               pendants; family four-tops in the middle; a round table for eight for a group
 *               under a crystal chandelier; the service station along the west wall (coffee,
 *               juices, glassware, cutlery drawers); open to the café through its screen
 *   annex       the buffet: a marble island of chafing dishes and chilled wells, the juice, fruit
 *               and cereal counter, and the live station where a chef cooks eggs and dosas to
 *               order on induction under a hood
 *
 * Every table is laid: plates, folded napkins, cutlery, glasses. Its guests come in from the café
 * or from the north corridor; its waiters from the north corridor, where the kitchen's route ends.
 */

const PI = Math.PI
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const M = R.main
const A = R.annex

/** A dining chair: an upholstered seat and back on walnut legs, facing local +z. */
function chair(a: Area, p: Object3D, x: number, z: number, ry: number, fabric: Material) {
  const { h, f } = a
  const c = new Group()
  c.position.set(x, FL, z)
  c.rotation.y = ry
  p.add(c)
  for (const [lx, lz] of [[0.2, 0.19], [-0.2, 0.19], [0.2, -0.19], [-0.2, -0.19]]) h.cyl(c, 0.016, 0.012, 0.44, f.walnut, lx, 0.22, lz, 8)
  h.soft(c, 0.48, 0.09, 0.46, 0.035, fabric, 0, 0.48, 0.01)
  const back = h.soft(c, 0.46, 0.48, 0.07, 0.03, fabric, 0, 0.8, -0.21)
  back.rotation.x = -0.12
  h.span(c, f.walnut, -0.23, 0.23, 0.42, 0.45, -0.22, 0.22)
  return c
}

/** A place setting at (x, z), the diner facing along `ry`: plate, napkin, cutlery, two glasses. */
function setting(a: Area, p: Object3D, x: number, z: number, y: number, ry: number) {
  const { h, f, x: m } = a
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  p.add(g)
  h.cyl(g, 0.14, 0.12, 0.012, m.porcelain, 0, 0.006, 0, 28)
  h.box(g, 0.1, 0.02, 0.17, m.ivory, 0, 0.022, 0)
  for (const s of [-1, 1]) h.box(g, 0.012, 0.004, 0.2, m.chrome, s * 0.19, 0.003, 0)
  for (const [gx, gz] of [[0.18, -0.2], [0.08, -0.24]]) {
    h.cyl(g, 0.035, 0.028, 0.12, f.clearGlass, gx, 0.06, gz, 12)
  }
}

/** A square table of `n` seats (2 or 4), walnut on a bronze base, laid. */
function squareTable(a: Area, x: number, z: number, n: 2 | 4, fabric: Material, chairs = true) {
  const { h, f, g } = a
  const s = n === 2 ? 0.75 : 0.95
  const t = new Group()
  g.add(t)
  h.span(t, f.stoneTop, x - s / 2, x + s / 2, FL + 0.72, FL + 0.76, z - s / 2, z + s / 2)
  h.cyl(t, 0.05, 0.06, 0.7, f.bronze, x, FL + 0.36, z, 12)
  h.span(t, f.bronze, x - 0.25, x + 0.25, FL, FL + 0.03, z - 0.25, z + 0.25)
  const sides = n === 2 ? [[0, 1], [0, -1]] : [[0, 1], [0, -1], [1, 0], [-1, 0]]
  for (const [dx, dz] of sides) {
    setting(a, t, x + dx * (s / 2 - 0.2), z + dz * (s / 2 - 0.2), FL + 0.76, Math.atan2(-dx, -dz))
    if (chairs) chair(a, t, x + dx * (s / 2 + 0.3), z + dz * (s / 2 + 0.3), Math.atan2(-dx, -dz), fabric)
  }
  h.cyl(t, 0.03, 0.035, 0.12, f.clearGlass, x, FL + 0.82, z, 12)
  h.bead(t, 0.03, a.x.rose, x, FL + 0.9, z)
  a.shade(x, z, s * 0.9, 0.3)
  return t
}

export function buildRestaurant(a: Area) {
  const { h, f, x, g } = a
  const y = FL + R.ceiling
  const room: P2[] = [[M.x0, M.z0], [A.x0, M.z0], [A.x0, A.z0], [A.x1, A.z0], [M.x1, M.z1], [M.x0, M.z1]]
  // The floor: the lobby's marble and its inlay, laid through both rooms.
  floor(a, f.floor, M, A)
  for (const [ax, bx, az, bz] of [[M.x0 + 0.5, M.x1 - 0.5, M.z0 + 0.5, M.z0 + 0.75], [M.x0 + 0.5, M.x1 - 0.5, M.z1 - 0.75, M.z1 - 0.5], [M.x0 + 0.5, M.x0 + 0.75, M.z0 + 0.5, M.z1 - 0.5]])
    h.span(g, f.floorInlay, ax, bx, FL - 0.01, FL + 0.0015, az, bz)

  // The walls this room adds: to core A on the west, to core B over the annex; the north glass.
  wallZ(a, f.plaster, M.x0, M.z0, M.z1)
  wallX(a, f.plaster, A.z0, A.x0, A.x1 + 0.07)
  panelWall(a, 'z', M.x0 + WT / 2, M.z0 + 0.1, M.z1, 1, [], R.ceiling - 0.05)
  panelWall(a, 'x', M.z0 + WT / 2, GENTS.x0, GENTS.x1, 1, [], R.ceiling - 0.05)
  panelWall(a, 'x', A.z0 + WT / 2, A.x0, A.x1, 1, [], R.ceiling - 0.05)
  h.span(g, f.innerGlass, M.x1 - 0.01, M.x1, FL, y, A.z0, M.z1)
  for (let zz = A.z0; zz <= M.z1 + 1e-6; zz += 1.5) h.span(g, f.bronze, M.x1 - 0.06, M.x1, FL, y, zz - 0.03, zz + 0.03)
  for (let i = 0; i < 6; i++) {
    const za = A.z0 + 0.2 + i * 1.65
    h.drapeZ(g, M.x1 - 0.15, za, za + 0.55, FL + 0.02, y - 0.06, 4, 0.04, f.drape)
  }

  // The ceiling: a plaster field, lit coffers over the room, a cove round the annex.
  const coffers = [rectPts(5.6, 9.3, 20.0, 21.4), rectPts(5.6, 9.9, 22.0, 24.4), rectPts(10.6, 13.9, 21.0, 24.2)]
  h.plate(g, room, coffers, y, f.soffit)
  for (const c of coffers) {
    h.ribbon(g, c, y - 0.02, y + 0.22, a.lit.led)
    h.plate(g, c, [], y + 0.22, f.soffitField)
  }
  chandelier(a, 12.25, 22.6, y + 0.22, 0.85)
  for (const px of [6.2, 7.5, 8.8]) {
    h.cyl(g, 0.003, 0.003, 1.3, x.iron, px, y - 0.65, 20.3, 4)
    h.span(g, f.brass, px - 0.35, px + 0.35, y - 1.36, y - 1.3, 20.25, 20.35)
    h.span(g, a.lit.led, px - 0.33, px + 0.33, y - 1.37, y - 1.36, 20.27, 20.33)
  }
  for (const [dx, dz] of [[10.3, 16.0], [10.3, 18.6], [12.3, 16.0], [12.3, 18.6], [7.4, 23.2], [4.6, 22.0]]) {
    h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, dx, y - 0.018, dz, 14)
    h.cyl(g, 0.062, 0.06, 0.02, f.bronze, dx, y - 0.008, dz, 14)
  }

  // Couples: a leather banquette on the south wall, three two-tops under the linear pendants.
  const bz = M.z0 + WT / 2
  h.span(g, f.bronze, GENTS.x0 + 0.15, GENTS.x1 - 0.1, FL, FL + 0.08, bz, bz + 0.55)
  h.soft(g, GENTS.x1 - GENTS.x0 - 0.25, 0.36, 0.55, 0.05, f.leather, (GENTS.x0 + GENTS.x1) / 2 + 0.03, FL + 0.26, bz + 0.3)
  h.soft(g, GENTS.x1 - GENTS.x0 - 0.25, 0.5, 0.16, 0.06, f.leather, (GENTS.x0 + GENTS.x1) / 2 + 0.03, FL + 0.7, bz + 0.1).rotation.x = -0.1
  for (const px of [6.2, 7.5, 8.8]) {
    const t = new Group()
    g.add(t)
    h.span(t, f.stoneTop, px - 0.36, px + 0.36, FL + 0.72, FL + 0.76, 20.0, 20.7)
    h.cyl(t, 0.04, 0.05, 0.7, f.bronze, px, FL + 0.36, 20.35, 12)
    setting(a, t, px, 20.12, FL + 0.76, 0)
    setting(a, t, px, 20.58, FL + 0.76, PI)
    chair(a, t, px, 21.1, PI, f.boucle)
    h.cyl(t, 0.025, 0.025, 0.07, f.clearGlass, px + 0.2, FL + 0.795, 20.35, 10)
    h.sphere(t, 0.012, a.lit.lamp, px + 0.2, FL + 0.8, 20.35)
  }
  info(a, { min: V(GENTS.x0, FL, bz), max: V(GENTS.x1, FL + 1.0, 21.5) }, { title: "Couples' tables", kind: 'Restaurant · Two-tops', body: 'Three tables for two along a leather banquette, each under its own brass linear pendant, with a candle: the quieter side of the room.', specs: ['3 × 2 seats'] }, 'couples')

  // Families: two four-tops in the middle of the room.
  for (const [px, pz] of [[6.6, 23.05], [9.0, 23.05]]) {
    const t = squareTable(a, px, pz, 4, x.velvet)
    info(a, t, { title: 'Family table', kind: 'Restaurant · Four-top', body: 'A dark marble table for four on a bronze pedestal, laid for dinner, with velvet chairs on walnut legs. Two can be pushed together for a family of eight.', specs: ['4 seats', 'High chairs on request'] }, `four_${px}`)
  }

  // A group: a round table for eight under the chandelier.
  const rt = { x: 12.25, z: 22.6 }
  const grp = new Group()
  g.add(grp)
  h.cyl(grp, 0.78, 0.78, 0.045, f.stoneTop, rt.x, FL + 0.74, rt.z, 64)
  h.cyl(grp, 0.12, 0.16, 0.7, f.bronze, rt.x, FL + 0.36, rt.z, 20)
  h.cyl(grp, 0.4, 0.45, 0.04, f.bronze, rt.x, FL + 0.02, rt.z, 32)
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * PI * 2 + PI / 8
    const cx = rt.x + Math.cos(t) * 1.15
    const cz = rt.z + Math.sin(t) * 1.15
    chair(a, grp, cx, cz, Math.atan2(rt.x - cx, rt.z - cz), f.boucle)
    setting(a, grp, rt.x + Math.cos(t) * 0.55, rt.z + Math.sin(t) * 0.55, FL + 0.765, Math.atan2(rt.x - cx, rt.z - cz))
  }
  h.cyl(grp, 0.16, 0.18, 0.03, f.brass, rt.x, FL + 0.78, rt.z, 24)
  for (let i = 0; i < 24; i++) h.bead(grp, 0.04, i % 4 ? x.rose : x.roseBlush, rt.x + Math.cos(i * 2.4) * 0.12 * Math.sqrt(i / 24), FL + 0.85 + (i % 3) * 0.03, rt.z + Math.sin(i * 2.4) * 0.12 * Math.sqrt(i / 24))
  a.shade(rt.x, rt.z, 1.4, 0.3)
  info(a, grp, { title: 'Group table', kind: 'Restaurant · Round of eight', body: 'A round marble table for eight under the room\'s crystal chandelier, for families and groups, a low arrangement of roses at its centre.', specs: ['8 seats', '1.55 m round'] }, 'group')

  // The service station along the west wall: cutlery and linen drawers, coffee, juices, glassware.
  const sx0 = M.x0 + WT / 2 + 0.05
  const sx1 = sx0 + 0.6
  const st = new Group()
  g.add(st)
  h.span(st, f.walnut, sx0, sx1, FL + 0.1, FL + 0.88, 20.3, 24.4)
  h.span(st, f.bronze, sx0, sx1 - 0.04, FL, FL + 0.1, 20.3, 24.4)
  h.span(st, f.stoneTop, sx0, sx1 + 0.02, FL + 0.88, FL + 0.92, 20.28, 24.42)
  for (let i = 0; i < 6; i++) drawer(a, st, `rest_station_${i}`, i < 3 ? 'Cutlery drawer' : 'Linen drawer', [sx0 + 0.3, FL + 0.74 - Math.floor(i / 3) * 0.3, 20.75 + (i % 3) * 0.7], [0.62, 0.22, 0.56], f.walnut, [1, 0], 0.4)
  h.soft(st, 0.42, 0.45, 0.4, 0.03, x.steel, sx0 + 0.25, FL + 1.15, 22.9)
  h.span(st, x.blackGlass, sx1 - 0.0, sx1 + 0.01, FL + 1.15, FL + 1.3, 22.8, 23.0)
  const brew = toggle(st, 'rest_coffee', 'Coffee machine', false, () => {})
  brew.position.set(sx1 + 0.02, FL + 1.05, 23.05)
  h.box(brew, 0.02, 0.03, 0.03, x.indicator, 0, 0, 0).userData.front = true
  for (let i = 0; i < 3; i++) {
    const jz = 23.45 + i * 0.3
    h.cyl(st, 0.11, 0.11, 0.38, f.clearGlass, sx0 + 0.3, FL + 1.11, jz, 20)
    h.cyl(st, 0.1, 0.1, 0.3, [x.produceOrange, x.berry, x.pistachio][i], sx0 + 0.3, FL + 1.07, jz, 20)
    h.cyl(st, 0.11, 0.11, 0.03, x.steel, sx0 + 0.3, FL + 1.315, jz, 20)
  }
  for (let i = 0; i < 12; i++) h.cyl(st, 0.035, 0.03, 0.12, f.clearGlass, sx0 + 0.15 + (i % 3) * 0.13, FL + 0.98, 20.55 + Math.floor(i / 3) * 0.14, 12)
  for (let i = 0; i < 10; i++) h.cyl(st, 0.13, 0.11, 0.012, x.porcelain, sx0 + 0.3, FL + 0.93 + i * 0.013, 21.65, 24)
  info(a, st, { title: 'Service station', kind: 'Restaurant · Waiters\' station', body: 'Where the waiters set and clear from: cutlery and linen in the drawers, a bean-to-cup coffee machine, the morning\'s fresh juices, glassware and warm plates.', specs: ['6 drawers', 'Coffee machine and juice dispensers'] }, 'station')

  /* --- the annex: buffet, juice counter, live cooking --- */
  // The buffet island: marble on walnut, chafing dishes on one side, chilled wells on the other.
  const bi = { x0: 10.4, x1: 11.8, z0: 16.5, z1: 18.9 }
  const isl = new Group()
  g.add(isl)
  h.span(isl, f.walnut, bi.x0 + 0.04, bi.x1 - 0.04, FL + 0.1, FL + 0.86, bi.z0, bi.z1)
  h.span(isl, f.bronze, bi.x0 + 0.08, bi.x1 - 0.08, FL, FL + 0.1, bi.z0 + 0.04, bi.z1 - 0.04)
  h.span(isl, f.stoneTop, bi.x0, bi.x1, FL + 0.86, FL + 0.91, bi.z0, bi.z1)
  for (let i = 0; i < 3; i++) {
    const cz = bi.z0 + 0.42 + i * 0.78
    h.span(isl, x.steelDark, bi.x0 + 0.08, bi.x0 + 0.62, FL + 0.91, FL + 1.0, cz - 0.3, cz + 0.3)
    h.span(isl, f.brass, bi.x0 + 0.06, bi.x0 + 0.64, FL + 1.0, FL + 1.04, cz - 0.3, cz + 0.3)
    const lid = new Mesh(new CylinderGeometry(0.22, 0.22, 0.54, 20, 1, false, 0, PI), f.brass)
    lid.rotation.x = PI / 2
    lid.rotation.y = PI / 2
    lid.position.set(bi.x0 + 0.35, FL + 1.04, cz)
    isl.add(lid)
    h.span(isl, x.steelDark, bi.x1 - 0.62, bi.x1 - 0.08, FL + 0.88, FL + 0.915, cz - 0.3, cz + 0.3)
    for (let k = 0; k < 2; k++) {
      const bz = cz - 0.13 + k * 0.26
      h.cyl(isl, 0.15, 0.1, 0.08, x.porcelain, bi.x1 - 0.35, FL + 0.955, bz, 28)
      h.cyl(isl, 0.135, 0.135, 0.01, [x.produce, x.produceRed, x.produceOrange, x.cream, x.berry, x.pistachio][(i * 2 + k) % 6], bi.x1 - 0.35, FL + 0.99, bz, 28)
    }
  }
  h.span(isl, f.clearGlass, bi.x0 + 0.65, bi.x1 - 0.65, FL + 1.05, FL + 1.45, bi.z0 + 0.1, bi.z1 - 0.1)
  info(a, isl, { title: 'Buffet island', kind: 'Restaurant · Buffet', body: 'A marble buffet island: hot mains in roll-top chafing dishes on one side, chilled salads, fruit and cold cuts in cold wells on the other, under a glass sneeze screen. Breakfast 6:30 – 10:30, lunch 12:30 – 3.', specs: ['3 chafing dishes, 3 chilled wells', 'Refilled from the kitchen through the north corridor'] }, 'buffet')
  // The juice, fruit and cereal counter on core B's wall.
  const jc = { x0: A.x0 + 0.15, x1: 12.4, z0: A.z0 + WT / 2, z1: A.z0 + WT / 2 + 0.55 }
  h.span(g, f.walnut, jc.x0, jc.x1, FL + 0.1, FL + 0.86, jc.z0, jc.z1)
  h.span(g, f.stoneTop, jc.x0, jc.x1, FL + 0.86, FL + 0.9, jc.z0, jc.z1 + 0.02)
  for (let i = 0; i < 4; i++) {
    const cx = jc.x0 + 0.3 + i * 0.32
    h.cyl(g, 0.11, 0.11, 0.42, f.clearGlass, cx, FL + 1.11, jc.z0 + 0.25, 20)
    h.cyl(g, 0.1, 0.1, 0.32, [x.produceOrange, x.produceRed, x.pistachio, x.cream][i], cx, FL + 1.06, jc.z0 + 0.25, 20)
  }
  for (let i = 0; i < 3; i++) {
    h.cyl(g, 0.16, 0.12, 0.08, x.porcelain, jc.x0 + 1.75 + i * 0.36, FL + 0.94, jc.z0 + 0.27, 24)
    for (let k = 0; k < 5; k++) h.sphere(g, 0.035, [x.produceOrange, x.produce, x.produceRed][(i + k) % 3], jc.x0 + 1.72 + i * 0.36 + (k % 3) * 0.04, FL + 1.0, jc.z0 + 0.25 + (k % 2) * 0.05)
  }
  info(a, { min: V(jc.x0, FL, jc.z0), max: V(jc.x1, FL + 1.4, jc.z1) }, { title: 'Juice & fruit counter', kind: 'Restaurant · Buffet', body: 'Fresh-pressed orange, watermelon, kiwi and lassi, cut fruit, granola and cereals.', specs: ['Juices pressed each morning'] }, 'juice')
  // The live station: induction hobs on a marble counter, the chef behind it, a hood over it.
  const lv = { x0: 12.95, x1: 13.5, z0: 15.7, z1: 18.8 }
  const ls = new Group()
  g.add(ls)
  h.span(ls, f.walnut, lv.x0, lv.x1, FL + 0.1, FL + 0.86, lv.z0, lv.z1)
  h.span(ls, f.stoneTop, lv.x0 - 0.05, lv.x1, FL + 0.86, FL + 0.9, lv.z0, lv.z1)
  const glow: Object3D[] = []
  for (let i = 0; i < 3; i++) {
    const cz = lv.z0 + 0.5 + i * 1.0
    h.span(ls, x.blackGlass, lv.x0 + 0.08, lv.x1 - 0.06, FL + 0.9, FL + 0.91, cz - 0.3, cz + 0.3)
    const ring = h.ring(ls, (lv.x0 + lv.x1) / 2, cz, FL + 0.912, 0.14, 0.006, x.heatLamp, 28)
    glow.push(ring)
    h.cyl(ls, 0.15, 0.12, 0.04, x.iron, (lv.x0 + lv.x1) / 2, FL + 0.935, cz, 24)
  }
  h.span(ls, f.clearGlass, lv.x0 - 0.03, lv.x0 - 0.01, FL + 0.9, FL + 1.3, lv.z0, lv.z1)
  const hob = toggle(ls, 'live_hobs', 'Induction hobs', true, (on) => {
    for (const r of glow) r.visible = on
  })
  hob.position.set(lv.x1 + 0.01, FL + 0.8, (lv.z0 + lv.z1) / 2)
  h.box(hob, 0.02, 0.04, 0.04, x.indicator, 0, 0, 0).userData.front = true
  h.span(g, f.bronze, lv.x0 - 0.2, M.x1 - 0.02, FL + 2.3, FL + 2.75, lv.z0 - 0.1, lv.z1 + 0.1)
  h.span(g, a.lit.led, lv.x0 - 0.15, lv.x1, FL + 2.29, FL + 2.3, lv.z0, lv.z1)
  h.span(g, f.stoneDark, M.x1 - 0.35, M.x1 - 0.02, FL + 0.9, FL + 2.3, lv.z0, lv.z1)
  for (let i = 0; i < 4; i++) h.cyl(g, 0.07, 0.07, 0.12, f.ceramicDark, M.x1 - 0.42, FL + 1.05 + Math.floor(i / 2) * 0.4, lv.z0 + 0.6 + (i % 2) * 1.6, 16)
  info(a, ls, { title: 'Live station', kind: 'Restaurant · Live cooking', body: 'A chef cooks to order on three induction hobs behind a glass screen: eggs any style and omelettes at breakfast, dosas and appams, pasta and stir-fries at lunch, under its own extraction hood.', specs: ['3 induction hobs', 'Eggs, dosas, pasta to order'] }, 'live')

  lightSwitch(a, M.x0 + WT / 2 + 0.02, 19.95, FL + 1.2, 1, 0, 'Restaurant lights')
  lamp(a, 7.4, FL + 2.7, 22.0, 6.0, 8.0, '#ffe2bb')
  lamp(a, 12.25, FL + 2.5, 22.6, 5.0, 6.5, '#ffe0b6')
  lamp(a, 11.4, FL + 2.6, 17.4, 5.5, 7.0, '#fff0dc')
  lamp(a, 4.8, FL + 2.4, 22.4, 3.0, 5.0, '#ffe2bb')
}
