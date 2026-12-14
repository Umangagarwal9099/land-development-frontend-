import { CylinderGeometry, Group, Mesh, TorusGeometry, type Object3D } from 'three'
import { box3, cabinetDoor, card, drawer, onWall, toggle } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { DRUM } from '../plan'
import { ARC_OPEN, CAFE, CEIL, EAST, SOUTH, WT, XCW, ZF } from './plan'
import { PI, artwork, band, downlight, facadePane, floorOf, lining, pendant, stoneTable, tree, type GA } from './parts'

/*
 * Café Brew — the coffee bar behind the shopfront the façade already signs, reached from the
 * street through its own door and from the lobby through the south portal and the drum's opened
 * wall.
 *
 *   counter   4.0 m of fluted walnut under a white quartz top, a brass foot rail, lit beneath;
 *             the pastry case at its north end, the till at its south;
 *   back bar  on the tunnel wall: a three-group espresso machine, two grinders, a batch brewer,
 *             fridges, open walnut shelves, the menus on screens over it;
 *   seating   two marble bistro tables, a window bar with stools on the glass, a cognac leather
 *             banquette along the core wall with two tables, the retail wall of beans and cups;
 *   ceiling   oak slats on a dark field, bronze pendants over the counter.
 */

const X0 = -17.6
const X1 = -13.6
const CZ0 = 0.05
const CZ1 = 0.65
const TOP = 1.05
const BZ0 = -1.45
const BZ1 = -0.85
const BT = 0.92
const CROISSANT = new TorusGeometry(0.028, 0.014, 8, 12, PI * 1.1)

/** A cup and saucer on a surface at y (world). */
function cup(a: GA, p: Object3D, x: number, z: number, y: number, latte = false) {
  const { h, x: m } = a
  h.cyl(p, 0.07, 0.065, 0.008, m.porcelain, x, y + 0.004, z, 20)
  h.cyl(p, 0.042, 0.032, 0.065, m.porcelain, x, y + 0.04, z, 18)
  h.cyl(p, 0.038, 0.038, 0.002, latte ? m.cream : m.coffee, x, y + 0.072, z, 16)
}

/** A bistro chair: black steel legs, a cognac leather seat, a bent-oak back. Faces local +z. */
function bistroChair(a: GA, p: Object3D, x: number, z: number, ry: number) {
  const { h, p: q, s } = a
  const c = h.at(x, z, ry, a.fl)
  p.add(c)
  for (const [lx, lz] of [[-0.19, 0.18], [0.19, 0.18], [-0.18, -0.18], [0.18, -0.18]]) h.cyl(c, 0.011, 0.011, 0.45, q.blackSteel, lx, 0.225, lz, 8)
  h.box(c, 0.36, 0.015, 0.015, q.blackSteel, 0, 0.18, 0.18)
  h.soft(c, 0.44, 0.05, 0.42, 0.02, q.leatherCognac, 0, 0.47, 0.01)
  for (const lx of [-0.18, 0.18]) h.cyl(c, 0.01, 0.01, 0.36, q.blackSteel, lx, 0.66, -0.2, 8)
  const back = h.soft(c, 0.42, 0.09, 0.025, 0.01, s.oak, 0, 0.8, -0.21)
  back.rotation.x = -0.12
  return c
}

/** A counter stool: a bronze ring and column, a round leather seat at 750 mm. */
function stool(a: GA, p: Object3D, x: number, z: number) {
  const { h, f, p: q } = a
  h.cyl(p, 0.2, 0.21, 0.015, f.bronze, x, a.fl + 0.008, z, 24)
  h.cyl(p, 0.022, 0.022, 0.72, f.bronze, x, a.fl + 0.37, z, 10)
  h.cyl(p, 0.17, 0.17, 0.014, f.bronze, x, a.fl + 0.3, z, 24)
  h.soft(p, 0.36, 0.06, 0.36, 0.03, q.leatherCognac, x, a.fl + 0.76, z)
}

export function buildCafe(a: GA) {
  const { h, g, f, p, x: m, s } = a
  const y = a.fl

  /* ---------- the shell ---------- */
  floorOf(a, p.herringbone, CAFE)
  // A brass strip on the floor where the drum's wall is opened over the way in from the lobby.
  const [t0, t1] = ARC_OPEN.south
  h.plate(g, band(DRUM.x, DRUM.z, DRUM.r - 0.012, DRUM.r + 0.012, (t0 * PI) / 180, (t1 * PI) / 180, 20), [], y + 0.002, f.brass, true)
  // The shopfront from inside, and the black return beside it.
  facadePane(a, -18.25, -14.2, 4.53, 0, 3.13)
  lining(a, p.paintInk, 'z', 4.5, -14.2, -12.9, 0, CEIL.band, -1)
  // The walls: ink paint; a marble splash behind the back bar; ink on the core wall.
  lining(a, p.paintGreige, 'x', SOUTH, -1.45, EAST, 0, CEIL.band, 1)
  lining(a, p.paintGreige, 'z', -1.45, SOUTH, XCW - WT / 2, 0, CEIL.band, 1)
  lining(a, f.stone, 'z', -1.438, -18.3, -13.3, BT, 1.5, 1, 0.012)
  lining(a, p.paintInk, 'x', XCW - WT / 2, -1.45, 1.2, 0, CEIL.band, -1)
  for (const [axis, at, u0, u1, n] of [['x', SOUTH, -1.45, EAST, 1], ['x', XCW - WT / 2, -1.45, 1.2, -1]] as const) lining(a, f.bronze, axis, at + n * 0.012, u0, u1, 0, 0.08, n, 0.01)

  /* ---------- the ceiling: oak slats on a dark field ---------- */
  const cy = y + CEIL.band
  h.plate(g, [[SOUTH, -1.45], [XCW - WT / 2, -1.45], [XCW - WT / 2, 4.5], [SOUTH, 4.5]], [], cy + 0.14, p.paintInk)
  for (let u = SOUTH + 0.08; u < XCW - WT / 2 - 0.04; u += 0.11) h.span(g, s.oak, u - 0.02, u + 0.02, cy, cy + 0.12, -1.45, 4.5)
  for (const px of [-17.0, -15.6, -14.2]) pendant(a, px, 0.36, CEIL.band, 1.0, 0.17)
  for (const [px, pz] of [[-16.0, 2.2], [-14.3, 2.2]]) pendant(a, px, pz, CEIL.band, 1.25, 0.14)
  for (const px of [-17.6, -16.4, -15.2, -14.0]) downlight(a, px, -1.15, cy)
  for (const pz of [-0.6, 0.4]) downlight(a, -11.7, pz, cy)
  downlight(a, -15.1, 4.0, cy)
  lamp(a, -15.6, y + 2.5, 0.0, 6, 8, '#ffdcb0')
  lamp(a, -15.0, y + 2.6, 2.8, 5.5, 8, '#ffdcb0')
  lamp(a, -11.8, y + 2.6, 0.6, 4.5, 7, '#ffdcb0')

  /* ---------- the counter ---------- */
  const top = y + TOP
  const px0 = -15.35
  const px1 = -13.75
  h.span(g, f.bronze, X0 + 0.05, X1 - 0.05, y, y + 0.1, CZ0 + 0.06, CZ1 - 0.06)
  h.span(g, f.walnut, X0, X1, y + 0.1, top - 0.05, CZ0, CZ1 - 0.03)
  h.panel(g, f.fluted(X1 - X0), X0, X1, y + 0.1, top - 0.05, CZ1 - 0.03, CZ1)
  for (const x of [X0, X1]) h.panel(g, f.fluted(CZ1 - CZ0), x - (x === X0 ? 0.03 : 0), x + (x === X1 ? 0.03 : 0), y + 0.1, top - 0.05, CZ0, CZ1)
  h.span(g, p.quartz, X0 - 0.04, X1 + 0.04, top - 0.04, top, CZ0 - 0.03, CZ1 + 0.07)
  h.span(g, a.lit.led, X0 + 0.04, X1 - 0.04, y + 0.085, y + 0.098, CZ1 - 0.07, CZ1 - 0.055)
  h.spill(g, (X0 + X1) / 2, CZ1 + 0.02, X1 - X0 - 0.1, 0.45, y + 0.003, 0, 1)
  const rail = h.cyl(g, 0.018, 0.018, X1 - X0 - 0.2, f.brass, (X0 + X1) / 2, y + 0.2, CZ1 + 0.16, 12)
  rail.rotation.z = PI / 2
  for (const x of [X0 + 0.3, (X0 + X1) / 2, X1 - 0.3]) h.span(g, f.brass, x - 0.012, x + 0.012, y + 0.19, y + 0.21, CZ1, CZ1 + 0.16)
  // The staff side: a worktop at 900 mm, the cash drawer and two drawers.
  h.span(g, p.corian, X0 + 0.05, X1 - 0.05, y + 0.88, y + 0.9, CZ0 - 0.2, CZ0)
  for (let i = 0; i < 3; i++) drawer(a, g, `cafe_counter_${i}`, i === 0 ? 'Cash drawer' : 'Drawer', [-17.1 + i * 0.6, y + 0.78, CZ0 + 0.22], [0.5, 0.14, 0.42], f.walnut, [0, -1], 0.3)
  // The till: a tablet on a brass stand facing the customer, a card reader beside it.
  const till = h.at(-17.15, 0.35, PI, top)
  g.add(till)
  h.cyl(till, 0.05, 0.06, 0.012, f.brass, 0, 0.006, 0, 18)
  h.cyl(till, 0.012, 0.012, 0.18, f.brass, 0, 0.09, 0, 8)
  const tab = h.box(till, 0.28, 0.2, 0.012, m.screenPms, 0, 0.27, 0)
  tab.rotation.x = 0.35
  h.box(g, 0.08, 0.02, 0.15, p.blackSteel, -16.8, top + 0.01, 0.5).rotation.x = -0.2
  h.cyl(g, 0.07, 0.06, 0.13, m.porcelain, -16.55, top + 0.065, 0.48, 18)
  card(a, box3(X0, y, CZ1 - 0.04, px0 - 0.02, top - 0.04, CZ1 + 0.25), 'Coffee Counter', 'Café Brew · Order and pick up', 'Order at the till by the door end, pick up at the pastry case\'s end. Fluted American walnut under a white quartz top, a brass foot rail, an LED line washing the floor beneath.', ['4.0 m, 1,050 mm high', 'Card, UPI and building pass', '7:30–21:00 daily'], 'counter')

  /* ---------- the pastry case ---------- */
  const pc = new Group()
  g.add(pc)
  h.span(pc, m.blackGlass, px0, px1, top, top + 0.02, CZ0 + 0.02, CZ1 - 0.02)
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * (PI / 2)
    const a1 = ((i + 1) / 10) * (PI / 2)
    const za = CZ1 - 0.02 - (1 - Math.cos(a0)) * 0.22
    const ya = top + 0.02 + Math.sin(a0) * 0.42
    const zb = CZ1 - 0.02 - (1 - Math.cos(a1)) * 0.22
    const yb = top + 0.02 + Math.sin(a1) * 0.42
    h.panel(pc, f.clearGlass, px0, px1, Math.min(ya, yb), Math.max(ya, yb), Math.min(za, zb) - 0.006, Math.max(za, zb))
  }
  h.panel(pc, f.clearGlass, px0, px1, top + 0.43, top + 0.445, CZ0 + 0.02, CZ1 - 0.24)
  for (const xx of [px0, px1 - 0.012]) h.panel(pc, f.clearGlass, xx, xx + 0.012, top + 0.02, top + 0.445, CZ0 + 0.02, CZ1 - 0.02)
  h.span(pc, f.brass, px0, px1, top + 0.44, top + 0.46, CZ0 + 0.02, CZ1 - 0.22)
  h.span(pc, a.lit.led, px0 + 0.05, px1 - 0.05, top + 0.425, top + 0.432, CZ0 + 0.05, CZ1 - 0.3)
  const tiers = [top + 0.03, top + 0.2]
  tiers.forEach((ty, ti) => {
    const tz1 = CZ1 - 0.12 - ti * 0.12
    h.span(pc, f.stone, px0 + 0.03, px1 - 0.03, ty, ty + 0.015, CZ0 + 0.04, tz1)
    const zz = (CZ0 + 0.04 + tz1) / 2
    for (let i = 0; i < 6; i++) {
      const xx = px0 + 0.15 + i * 0.26
      const k = (i + ti * 3) % 4
      if (k === 0)
        for (let j = 0; j < 3; j++) {
          const cr = new Mesh(CROISSANT, m.pastry)
          cr.position.set(xx, ty + 0.035, zz - 0.06 + j * 0.06)
          cr.rotation.set(PI / 2, 0, j + PI / 2)
          pc.add(cr)
        }
      else if (k === 1) {
        h.cyl(pc, 0.08, 0.075, 0.025, m.pastry, xx, ty + 0.028, zz, 24)
        for (let j = 0; j < 7; j++) h.bead(pc, 0.012, m.berry, xx + Math.cos(j) * 0.04, ty + 0.045, zz + Math.sin(j) * 0.04)
      } else if (k === 2) {
        h.cyl(pc, 0.09, 0.09, 0.1, m.chocolate, xx, ty + 0.065, zz, 28)
        h.cyl(pc, 0.091, 0.091, 0.012, m.cream, xx, ty + 0.06, zz, 28)
      } else
        for (let j = 0; j < 5; j++) {
          const mac = h.cyl(pc, 0.022, 0.022, 0.025, [m.pistachio, m.berry, m.cream, m.chocolate][j % 4], xx, ty + 0.03, zz - 0.07 + j * 0.035, 14)
          mac.rotation.x = PI / 2
        }
    }
  })
  // Its staff-side doors slide open.
  const sd = new Group()
  sd.name = 'drawer_a01_pastry_case'
  sd.userData.label = 'Pastry case'
  sd.userData.slide = [0.7, 0, 0]
  g.add(sd)
  h.panel(sd, f.clearGlass, px0 + 0.02, (px0 + px1) / 2, top + 0.02, top + 0.42, CZ0 + 0.008, CZ0 + 0.02)
  h.span(sd, f.brass, px0 + 0.08, px0 + 0.12, top + 0.2, top + 0.26, CZ0 - 0.008, CZ0 + 0.008).userData.front = true
  const pastry = card(a, box3(px0, top, CZ0, px1, top + 0.5, CZ1), 'Pastry Case', 'Café Brew · Bakes', 'This morning\'s bakes under curved glass, chilled and lit: butter and almond croissants, fruit tarts, a chocolate layer cake by the slice and macarons in four flavours, from the building\'s partner bakery at 6:30 every day.', ['Refrigerated, 4–6 °C', 'Baked fresh each morning', 'Sliding doors on the staff side'], 'pastry')
  pastry.userData.info.choices = { label: 'Bake', options: ['Butter croissant', 'Almond croissant', 'Berry tart', 'Chocolate cake slice', 'Macarons (box of 4)'] }
  pastry.userData.info.action = { label: 'Add to order', run: (c: string | null) => `${c ?? 'Butter croissant'} added — it will be warmed and brought to your table.` }
  // Cups waiting at the pick-up end.
  for (let i = 0; i < 3; i++) cup(a, g, -13.62, 0.2 + i * 0.16, top, i !== 1)

  /* ---------- the back bar ---------- */
  const bt = y + BT
  h.span(g, f.bronze, -18.3, -13.3, y, y + 0.1, BZ0, BZ1 - 0.04)
  h.span(g, f.walnut, -18.3, -13.3, y + 0.1, bt - 0.04, BZ0, BZ1)
  h.span(g, p.quartz, -18.3, -13.28, bt - 0.04, bt, BZ0, BZ1 + 0.02)
  cabinetDoor(a, g, 'a01_cafe_fridge_0', 'Milk fridge', [-18.2, y + 0.12, BZ1 + 0.003], [1, 0], [0, 1], 0.6, 0.7, m.steel)
  cabinetDoor(a, g, 'a01_cafe_fridge_1', 'Under-counter fridge', [-16.98, y + 0.12, BZ1 + 0.003], [-1, 0], [0, 1], 0.6, 0.7, m.steel)
  for (let i = 0; i < 3; i++) drawer(a, g, `a01_cafe_backbar_${i}`, i === 0 ? 'Knock box drawer' : 'Drawer', [-15.9 + i * 0.6, y + 0.72, BZ1 - 0.26], [0.56, 0.2, 0.5], f.walnut, [0, 1], 0.32)
  for (let i = 0; i < 2; i++) cabinetDoor(a, g, `a01_cafe_cupboard_${i}`, 'Cupboard', [i === 0 ? -14.1 : -13.32, y + 0.12, BZ1 + 0.003], i === 0 ? [1, 0] : [-1, 0], [0, 1], 0.38, 0.68, f.walnut)

  // The espresso machine: three groups in brushed steel and brass, facing the room.
  const em = h.at(-16.35, -1.12, 0, bt)
  g.add(em)
  h.soft(em, 1.05, 0.44, 0.55, 0.03, m.steel, 0, 0.23, 0)
  h.span(em, f.brass, -0.5, 0.5, 0.06, 0.4, 0.27, 0.28)
  h.span(em, m.blackGlass, -0.2, 0.2, 0.3, 0.38, 0.28, 0.285)
  h.span(em, m.steelDark, -0.48, 0.48, 0, 0.02, 0.2, 0.42)
  const steam: Object3D[] = []
  for (const gx of [-0.32, 0, 0.32]) {
    h.cyl(em, 0.045, 0.05, 0.06, f.brass, gx, 0.24, 0.31, 18)
    h.cyl(em, 0.035, 0.035, 0.03, m.steel, gx, 0.2, 0.33, 16)
    const hd = h.cyl(em, 0.014, 0.012, 0.15, m.iron, gx, 0.2, 0.43, 8)
    hd.rotation.x = PI / 2
    cup(a, em, gx, 0.33, 0.02, gx === 0)
    const st = new Mesh(new CylinderGeometry(0.01, 0.05, 0.2, 10, 1, true), m.water)
    st.position.set(gx, 0.13, 0.33)
    em.add(st)
    steam.push(st)
  }
  for (const wx of [-0.47, 0.47]) h.cyl(em, 0.006, 0.006, 0.22, m.steel, wx, 0.2, 0.33, 6).rotation.x = 0.25
  for (let i = 0; i < 10; i++) cup(a, em, -0.36 + (i % 5) * 0.18, -0.15 + Math.floor(i / 5) * 0.2, 0.44)
  const brew = toggle(em, 'a01_espresso', 'Espresso machine', false, (on) => {
    for (const st of steam) st.visible = on
  })
  brew.position.set(0.42, 0.34, 0.29)
  h.box(brew, 0.03, 0.03, 0.02, f.brass, 0, 0, 0).userData.front = true
  const order = card(a, em, 'Espresso Bar', 'Café Brew · Three-group espresso', 'A three-group espresso machine in brushed steel and brass with pressure profiling and two steam wands, pulling the house blend roasted for Café Brew in Bengaluru. Its switch brews; or order a drink below.', ['3 groups, dual boiler', 'House blend and a single origin', 'Oat, almond and soy milk'], 'espresso')
  order.userData.info.choices = { label: 'Drink', options: ['Espresso', 'Americano', 'Cappuccino', 'Flat white', 'Café latte', 'Cold brew', 'Masala chai'] }
  order.userData.info.action = { label: 'Order', run: (c: string | null) => `${c ?? 'Flat white'} ordered — ready at the pick-up end in about three minutes.` }
  // Two grinders and a batch brewer.
  for (const gx of [-15.5, -15.2]) {
    h.span(g, m.blackGlass, gx - 0.11, gx + 0.11, bt, bt + 0.38, -1.36, -1.1)
    h.cyl(g, 0.08, 0.04, 0.22, f.clearGlass, gx, bt + 0.5, -1.23, 18)
    h.cyl(g, 0.07, 0.035, 0.12, m.coffee, gx, bt + 0.45, -1.23, 16)
  }
  h.span(g, m.steel, -14.85, -14.45, bt, bt + 0.55, -1.38, -1.05)
  h.cyl(g, 0.09, 0.09, 0.22, m.steelDark, -14.65, bt + 0.11, -0.97, 18)
  // Open walnut shelves over it: cups, beans in jars, plants.
  for (const sy of [1.42, 1.78]) {
    h.span(g, f.walnut, -15.0, -13.35, y + sy, y + sy + 0.035, -1.45, -1.18)
    for (let i = 0; i < 6; i++) {
      const sx = -14.85 + i * 0.26
      if (i % 3 === 2) {
        h.cyl(g, 0.06, 0.06, 0.22, f.clearGlass, sx, y + sy + 0.145, -1.31, 16)
        h.cyl(g, 0.055, 0.055, 0.15, m.coffee, sx, y + sy + 0.11, -1.31, 16)
      } else for (let j = 0; j < 3; j++) h.cyl(g, 0.042, 0.032, 0.065, m.porcelain, sx, y + sy + 0.068 + j * 0.065, -1.31, 16)
    }
  }
  // The menus, two screens on the wall over the machine.
  onWall(a, p.menuDrinks, 'z', ZF, -17.25, 2.15, 1.05, 0.7, 1, 0.02)
  onWall(a, p.menuFood, 'z', ZF, -16.05, 2.15, 1.05, 0.7, 1, 0.02)
  for (const u of [-17.25, -16.05]) onWall(a, p.blackSteel, 'z', ZF, u, 2.15, 1.09, 0.74, 1, 0.012)
  card(a, box3(-18.3, y + 1.75, -1.45, -15.5, y + 2.55, -1.35), 'Menu', 'Café Brew · Menu boards', 'Coffee from ₹140, bakes from ₹150, sandwiches and bowls from the kitchen at lunch. Building pass-holders take 10% off before 10:00.', ['Coffee · Kitchen · Bakes', 'Vegan and gluten-free marked'], 'menu')

  /* ---------- seating ---------- */
  for (const [tx, tz] of [[-16.0, 2.2], [-14.3, 2.2]]) {
    stoneTable(a, g, tx, tz, 0.36, 0.74)
    bistroChair(a, g, tx - 0.56, tz, PI / 2)
    bistroChair(a, g, tx + 0.56, tz, -PI / 2)
    cup(a, g, tx - 0.12, tz + 0.05, y + 0.74, true)
    a.shade(tx, tz, 0.8, 0.2)
  }
  // The window bar on the glass, its stools.
  h.span(g, s.oak, -16.05, -14.25, y + 1.03, y + 1.07, 4.12, 4.47)
  for (const bx of [-15.85, -14.45]) h.span(g, p.blackSteel, bx - 0.015, bx + 0.015, y, y + 1.03, 4.4, 4.44)
  for (const sx of [-15.75, -15.15, -14.55]) stool(a, g, sx, 3.78)
  // The banquette along the core wall: cognac leather on a walnut base, two tables before it.
  const bq0 = -1.3
  const bq1 = 0.95
  const wx = XCW - WT / 2
  h.span(g, f.walnut, wx - 0.55, wx, y, y + 0.32, bq0, bq1)
  h.soft(g, 0.52, 0.12, bq1 - bq0 - 0.02, 0.04, p.leatherCognac, wx - 0.28, y + 0.39, (bq0 + bq1) / 2)
  for (let i = 0; i < 3; i++) {
    const zc = bq0 + ((i + 0.5) * (bq1 - bq0)) / 3
    const b = h.soft(g, 0.16, 0.5, (bq1 - bq0) / 3 - 0.03, 0.06, p.leatherCognac, wx - 0.09, y + 0.72, zc)
    b.rotation.z = 0.1
  }
  for (const tz of [-0.7, 0.4]) {
    h.soft(g, 0.6, 0.03, 0.6, 0.006, f.stoneTop, -11.75, y + 0.735, tz)
    h.cyl(g, 0.03, 0.03, 0.7, f.bronze, -11.75, y + 0.36, tz, 10)
    h.cyl(g, 0.2, 0.22, 0.02, f.bronze, -11.75, y + 0.01, tz, 24)
    bistroChair(a, g, -12.35, tz, PI / 2)
    cup(a, g, -11.62, tz + 0.1, y + 0.75)
  }
  artwork(a, p.art[3], 'x', XCW, -0.18, 1.85, 1.7, 0.85, -1)
  onWall(a, p.cafeName, 'x', XCW, -0.18, 2.62, 1.3, 0.4, -1, 0.02)
  card(a, box3(wx - 0.6, y, bq0, wx, y + 1.0, bq1), 'Banquette', 'Café Brew · Seating', 'A 2.25 m banquette in cognac leather on a walnut base along the core wall, two marble tables and bistro chairs before it, a canvas and the café\'s lit name over it.', ['Seats 6', 'Power at every table'], 'banquette')

  /* ---------- the retail wall ---------- */
  const rx = SOUTH + 0.012
  for (let i = 0; i < 4; i++) {
    const sy = y + 0.55 + i * 0.45
    h.span(g, f.walnut, rx, rx + 0.32, sy, sy + 0.03, 1.0, 3.3)
    for (let j = 0; j < 7; j++) {
      const bz = 1.15 + j * 0.31
      if ((i + j) % 3 === 0) for (let k = 0; k < 2; k++) h.cyl(g, 0.045, 0.04, 0.1, i % 2 ? m.porcelain : f.ceramicDark, rx + 0.12 + k * 0.12, sy + 0.08, bz, 16)
      else h.box(g, 0.08, 0.24, 0.14, (i + j) % 3 === 1 ? p.terracotta : p.paintSage, rx + 0.16, sy + 0.15, bz)
    }
  }
  for (const bz of [1.0, 3.3]) h.span(g, f.bronze, rx, rx + 0.34, y, y + 2.05, bz - 0.012, bz + 0.012)
  const shop = card(a, box3(rx, y, 1.0, rx + 0.35, y + 2.1, 3.3), 'Beans & Cups', 'Café Brew · Retail', 'The house blend and the month\'s single origin in 250 g bags, ground to order, with the café\'s stoneware cups and a pour-over set.', ['Roasted in Bengaluru', 'Ground to order'], 'retail')
  shop.userData.info.choices = { label: 'Bag', options: ['House blend, 250 g', 'Single origin, 250 g', 'Cold-brew pack', 'Stoneware cup'] }
  shop.userData.info.action = { label: 'Buy', run: (c: string | null) => `${c ?? 'House blend, 250 g'} — added to your order, paid at the till.` }

  /* ---------- planting ---------- */
  tree(a, -18.0, -0.35, 1.6, 22)

}

