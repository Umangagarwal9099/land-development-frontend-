import { CylinderGeometry, Group, Mesh, PointLight, TorusGeometry, Vector3, type Material, type Object3D } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { slab } from '../../kalakalMall/solids'
import { arcRing, type P2 } from '../lobby/parts'
import { cabinetDoor, door, drawer, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { bowZ, CAFE, CUP_WALL, cafeFrontZ, FL, TERRACE } from './plan'

/*
 * The Lobby Café and the forecourt terrace — the two rooms a guest sees first.
 *
 * THE CAFÉ stands behind the reception's feature wall, its front mostly the Starbucks cup (which
 * is let separately and stands in a notch in the façade): so its front is a curved wall that
 * sweeps round the cup, and the café makes that curve its best feature — a long emerald velvet
 * banquette on it, round marble tables before it, fluted brass fins rising behind. Along the
 * north wall the counter: a fluted walnut front under a dark marble top with a curved glass
 * pastry case in it; behind it the backbar — a two-group espresso machine, two grinders, a batch
 * brewer, fridges — under a back-lit onyx wall of brass shelves. A herringbone oak floor in a
 * marble border; a lit oval dome in the ceiling; a cluster of glass globes over the counter. Its
 * own glass door opens onto the forecourt beside the lobby's.
 *
 * THE TERRACE is the forecourt's covered apron south of the entrance's path, under the canopy's
 * lit soffit and before the lounge's glass: a field of honed travertine in a bronze edge, a deep
 * teak sofa and rope lounge chairs round a stone-topped table, a pair of high-backed chairs at a
 * round table, a bistro table for four, a teak bench round the canopy's column, olive trees and
 * low clipped planters along the drive, lanterns on every table.
 */

const PI = Math.PI
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** The café's outline: the lobby's wall, the front (glass or the cup's wall), the north wall, the restaurant's line. */
export function cafeOutline(): P2[] {
  const out: P2[] = [[CAFE.x0, CAFE.z0]]
  for (let x = CAFE.x0; x <= CAFE.x1 + 1e-6; x += 0.15) out.push([x, cafeFrontZ(x)])
  out.push([CAFE.x1, cafeFrontZ(CAFE.x1)], [CAFE.x1, CAFE.z0])
  return out
}

/* ---------- the café's furniture ---------- */

/** A round bistro table: a dark marble top on a fluted brass column. */
function bistro(a: Area, p: Object3D, x: number, z: number, r = 0.34, h = 0.74) {
  const { h: b, f, x: m } = a
  b.cyl(p, r * 0.6, r * 0.65, 0.025, m.gilt, x, FL + 0.013, z, 28)
  b.cyl(p, 0.045, 0.06, h - 0.05, m.gilt, x, FL + (h - 0.05) / 2, z, 16)
  b.cyl(p, r, r - 0.01, 0.035, f.stoneTop, x, FL + h - 0.018, z, 40)
  b.ring(p, x, z, FL + h - 0.035, r - 0.004, 0.005, m.gilt, 40)
}

/** A café chair: a curved cane back on brass legs, a velvet seat; facing local +z. */
function caneChair(a: Area, p: Object3D, x: number, z: number, ry: number, seat: Material) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, FL, z)
  c.rotation.y = ry
  p.add(c)
  for (const [lx, lz] of [[0.18, 0.18], [-0.18, 0.18], [0.18, -0.17], [-0.18, -0.17]]) {
    const leg = h.cyl(c, 0.012, 0.009, 0.46, m.gilt, lx, 0.23, lz, 8)
    leg.rotation.set(lz > 0 ? 0.05 : -0.05, 0, lx > 0 ? -0.05 : 0.05)
  }
  h.soft(c, 0.44, 0.07, 0.42, 0.03, seat, 0, 0.48, 0.01)
  const back = new Group()
  back.rotation.y = -PI / 2
  c.add(back)
  h.solid(back, arcRing(0.22, 0, 0.36, 0.4, -0.75, 0.75, 14), 0.6, 0.86, m.rope, 0.01)
  h.roll(back, 0.22, 0, 0.86, 0.38, 0.014, -0.75, 0.75, m.gilt, 14)
  for (const s of [-1, 1]) h.cyl(c, 0.01, 0.01, 0.38, m.gilt, s * 0.18, 0.68, -0.17, 6)
  return c
}

/** A cup and saucer (or a glass), standing on a surface at y. */
function cup(a: Area, p: Object3D, x: number, z: number, y: number, latte = false) {
  const { h, x: m } = a
  h.cyl(p, 0.07, 0.065, 0.008, m.porcelain, x, y + 0.004, z, 20)
  h.cyl(p, 0.042, 0.032, 0.065, m.porcelain, x, y + 0.04, z, 18)
  h.cyl(p, 0.038, 0.038, 0.002, latte ? m.cream : m.coffee, x, y + 0.072, z, 16)
}

function counter(a: Area) {
  const { h, f, x, g } = a
  // The front counter: fluted walnut under dark marble, a brass foot rail, a lit shadow gap.
  const cx0 = 12.25
  const cx1 = 12.9
  const cz0 = 25.6
  const cz1 = 31.0
  const top = FL + 1.05
  h.span(g, f.bronze, cx0 + 0.06, cx1, FL, FL + 0.1, cz0, cz1)
  h.panel(g, f.fluted(cz1 - cz0), cx0, cx0 + 0.03, FL + 0.1, top - 0.06, cz0, cz1)
  h.span(g, f.walnut, cx0 + 0.03, cx1, FL + 0.1, top - 0.06, cz0, cz1)
  h.span(g, f.stoneTop, cx0 - 0.08, cx1 + 0.02, top - 0.06, top, cz0 - 0.05, cz1 + 0.05)
  h.spill(g, cx0 + 0.04, (cz0 + cz1) / 2, cz1 - cz0 - 0.1, 0.45, FL + 0.003, -1, 0)
  h.span(g, a.lit.led, cx0 + 0.035, cx0 + 0.05, FL + 0.08, FL + 0.095, cz0 + 0.05, cz1 - 0.05)
  h.cyl(g, 0.018, 0.018, cz1 - cz0, f.brass, cx0 - 0.15, FL + 0.2, (cz0 + cz1) / 2, 10).rotation.x = PI / 2
  // The pastry case set into it: curved glass over three marble tiers of the morning's bakes.
  const pz0 = 27.0
  const pz1 = 29.5
  const pc = new Group()
  g.add(pc)
  h.span(pc, x.blackGlass, cx0 + 0.02, cx1 - 0.02, top, top + 0.02, pz0, pz1)
  // The glass: a quarter-round front rising to a flat top, and the ends.
  for (let i = 0; i < 10; i++) {
    const t0 = (i / 10) * (PI / 2)
    const t1 = ((i + 1) / 10) * (PI / 2)
    const xa = cx0 + 0.02 + (1 - Math.cos(t0)) * 0.22
    const ya = top + 0.02 + Math.sin(t0) * 0.42
    const xb = cx0 + 0.02 + (1 - Math.cos(t1)) * 0.22
    const yb = top + 0.02 + Math.sin(t1) * 0.42
    h.panel(pc, f.clearGlass, Math.min(xa, xb), Math.max(xa, xb) + 0.006, Math.min(ya, yb), Math.max(ya, yb), pz0, pz1)
  }
  h.panel(pc, f.clearGlass, cx0 + 0.24, cx1 - 0.02, top + 0.43, top + 0.445, pz0, pz1)
  for (const zz of [pz0, pz1 - 0.012]) h.panel(pc, f.clearGlass, cx0 + 0.02, cx1 - 0.02, top + 0.02, top + 0.445, zz, zz + 0.012)
  h.span(pc, x.gilt, cx0 + 0.02, cx1 - 0.02, top + 0.44, top + 0.46, pz0, pz1)
  h.span(pc, a.lit.led, cx0 + 0.3, cx1 - 0.05, top + 0.425, top + 0.432, pz0 + 0.05, pz1 - 0.05)
  // Two marble tiers inside, and the bakes on them.
  const tiers = [top + 0.03, top + 0.2]
  tiers.forEach((ty, ti) => {
    const tx0 = cx0 + 0.12 + ti * 0.12
    h.span(pc, f.stone, tx0, cx1 - 0.04, ty, ty + 0.015, pz0 + 0.03, pz1 - 0.03)
    for (let i = 0; i < 9; i++) {
      const z = pz0 + 0.18 + i * 0.26
      const xx = (tx0 + cx1 - 0.04) / 2
      const k = (i + ti * 4) % 5
      if (k === 0) {
        // Croissants, three to a tray.
        for (let j = 0; j < 3; j++) {
          const cr = new Mesh(CROISSANT, x.pastry)
          cr.position.set(xx - 0.06 + j * 0.06, ty + 0.035, z)
          cr.rotation.set(PI / 2, 0, j)
          pc.add(cr)
        }
      } else if (k === 1) {
        // A tart: crust and fruit.
        h.cyl(pc, 0.08, 0.075, 0.025, x.pastry, xx, ty + 0.028, z, 24)
        for (let j = 0; j < 7; j++) h.bead(pc, 0.012, x.berry, xx + Math.cos(j) * 0.04, ty + 0.045, z + Math.sin(j) * 0.04)
      } else if (k === 2) {
        // A layer cake, a slice out of it.
        h.cyl(pc, 0.09, 0.09, 0.1, x.chocolate, xx, ty + 0.065, z, 28)
        h.cyl(pc, 0.091, 0.091, 0.012, x.cream, xx, ty + 0.06, z, 28)
        h.cyl(pc, 0.06, 0.06, 0.01, x.berry, xx, ty + 0.12, z, 20)
      } else if (k === 3) {
        // Macarons in a row, in four colours.
        for (let j = 0; j < 6; j++) {
          const mac = h.cyl(pc, 0.022, 0.022, 0.025, [x.pistachio, x.berry, x.cream, x.chocolate][j % 4], xx - 0.08 + j * 0.032, ty + 0.03, z, 14)
          mac.rotation.z = PI / 2
        }
      } else {
        // Éclairs, glazed.
        for (let j = 0; j < 3; j++) {
          const e = h.cyl(pc, 0.016, 0.016, 0.12, x.pastry, xx, ty + 0.035, z - 0.05 + j * 0.05, 10)
          e.rotation.x = PI / 2
          const glaze = h.cyl(pc, 0.012, 0.012, 0.115, x.chocolate, xx, ty + 0.046, z - 0.05 + j * 0.05, 10)
          glaze.rotation.x = PI / 2
        }
      }
    }
  })
  // Its staff-side doors slide open.
  const sd = new Group()
  sd.name = 'drawer_hotel_pastry_case'
  sd.userData.label = 'Pastry case'
  sd.userData.slide = [0, 0, 0.6]
  g.add(sd)
  h.panel(sd, f.clearGlass, cx1 - 0.02, cx1 - 0.008, top + 0.02, top + 0.42, pz0 + 0.05, (pz0 + pz1) / 2)
  h.span(sd, f.brass, cx1 - 0.008, cx1 + 0.01, top + 0.2, top + 0.26, pz0 + 0.1, pz0 + 0.14).userData.front = true
  info(a, { min: V(cx0, FL, pz0), max: V(cx1, top + 0.5, pz1) }, { title: 'Pastry case', kind: 'Café · Patisserie', body: 'The pastry kitchen\'s morning bake under curved glass: butter croissants, fruit tarts, a chocolate layer cake by the slice, macarons in four flavours and glazed éclairs. Chilled to 6 °C, lit from the canopy over it.', specs: ['Refrigerated, 4–6 °C', 'Baked in-house each morning', 'Sliding doors on the staff side'] }, 'pastry')
  // The till, cake stands under glass domes, cups waiting at the pick-up.
  h.box(g, 0.02, 0.18, 0.26, x.screenPms, cx0 + 0.25, top + 0.15, 26.1).rotation.z = 0.25
  h.cyl(g, 0.03, 0.04, 0.12, f.brass, cx0 + 0.3, top + 0.06, 26.1, 10)
  for (const z of [30.0, 30.55]) {
    h.cyl(g, 0.13, 0.13, 0.012, x.porcelain, cx0 + 0.3, top + 0.12, z, 28)
    h.cyl(g, 0.025, 0.04, 0.11, x.porcelain, cx0 + 0.3, top + 0.055, z, 12)
    h.cyl(g, 0.1, 0.1, 0.08, x.cream, cx0 + 0.3, top + 0.17, z, 24)
    const dome = new Mesh(new CylinderGeometry(0.02, 0.135, 0.22, 24, 1, true), f.clearGlass)
    dome.position.set(cx0 + 0.3, top + 0.24, z)
    g.add(dome)
  }
  for (let i = 0; i < 3; i++) cup(a, g, cx0 + 0.18, 25.85 + i * 0.16, top, i === 1)

  // The backbar along the north glass.
  const bx0 = 13.75
  const bx1 = CAFE.x1 - 0.02
  const bz0 = 25.4
  const bz1 = 31.2
  const bt = FL + 0.92
  h.span(g, f.walnut, bx0, bx1, FL + 0.1, bt - 0.04, bz0, bz1)
  h.span(g, f.bronze, bx0 + 0.04, bx1, FL, FL + 0.1, bz0, bz1)
  h.span(g, f.stoneTop, bx0 - 0.02, bx1, bt - 0.04, bt, bz0, bz1)
  cabinetDoor(a, g, 'cafe_fridge_0', 'Milk fridge', [bx0 - 0.005, FL + 0.12, bz0 + 0.1], [0, 1], [-1, 0], 0.6, 0.7, x.steel)
  cabinetDoor(a, g, 'cafe_fridge_1', 'Under-counter fridge', [bx0 - 0.005, FL + 0.12, bz0 + 0.72], [0, 1], [-1, 0], 0.6, 0.7, x.steel)
  for (let i = 0; i < 3; i++) drawer(a, g, `cafe_backbar_${i}`, i === 0 ? 'Knock box drawer' : 'Drawer', [bx0 + 0.28, FL + 0.68, 29.3 + i * 0.6], [0.56, 0.18, 0.52], f.walnut, [-1, 0], 0.35)
  // The espresso machine: a two-group, stainless and brass, cups warming on its top.
  const em = new Group()
  g.add(em)
  const ez0 = 26.75
  const ez1 = 27.95
  h.soft(em, 0.55, 0.42, ez1 - ez0, 0.03, x.steel, (bx0 + bx1) / 2 - 0.02, bt + 0.21, (ez0 + ez1) / 2)
  h.span(em, f.brass, bx0 + 0.01, bx0 + 0.02, bt + 0.06, bt + 0.4, ez0 + 0.02, ez1 - 0.02)
  h.span(em, x.blackGlass, bx0 + 0.0, bx0 + 0.01, bt + 0.3, bt + 0.38, ez0 + 0.4, ez1 - 0.4)
  h.span(em, x.steelDark, bx0 - 0.05, bx0 + 0.15, bt, bt + 0.02, ez0 + 0.05, ez1 - 0.05)
  for (const gz of [ez0 + 0.32, ez1 - 0.32]) {
    h.cyl(em, 0.045, 0.05, 0.06, f.brass, bx0 - 0.03, bt + 0.24, gz, 18)
    h.cyl(em, 0.035, 0.035, 0.03, x.steel, bx0 - 0.05, bt + 0.2, gz, 16)
    const handle = h.cyl(em, 0.014, 0.012, 0.15, x.iron, bx0 - 0.15, bt + 0.2, gz, 8)
    handle.rotation.z = PI / 2
    cup(a, em, bx0 - 0.04, gz, bt + 0.02)
  }
  for (const wz of [ez0 + 0.08, ez1 - 0.08]) {
    const wand = h.cyl(em, 0.006, 0.006, 0.22, x.steel, bx0 - 0.04, bt + 0.2, wz, 6)
    wand.rotation.z = 0.25
  }
  for (let i = 0; i < 8; i++) cup(a, em, (bx0 + bx1) / 2 - 0.08 + (i % 2) * 0.16, ez0 + 0.12 + Math.floor(i / 2) * 0.28, bt + 0.42)
  const steam: Object3D[] = []
  for (const gz of [ez0 + 0.32, ez1 - 0.32]) {
    const s = new Mesh(new CylinderGeometry(0.01, 0.05, 0.2, 10, 1, true), x.water)
    s.position.set(bx0 - 0.05, bt + 0.13, gz)
    em.add(s)
    steam.push(s)
  }
  const brew = toggle(em, 'espresso', 'Espresso machine', false, (on) => {
    for (const s of steam) s.visible = on
  })
  brew.position.set(bx0 - 0.01, bt + 0.34, (ez0 + ez1) / 2)
  h.box(brew, 0.02, 0.03, 0.06, f.brass, 0, 0, 0).userData.front = true
  info(a, em, { title: 'Espresso machine', kind: 'Café · Two-group espresso', body: 'A hand-built two-group espresso machine in brushed steel and brass, with saturated groups, pressure profiling and two steam wands. Its switch brews: the groups pour.', specs: ['2 groups, dual boiler', 'Pressure profiling', 'Single-origin espresso, house blend'] }, 'espresso')
  // Two grinders and a batch brewer beside it.
  for (const [i, gz] of [[0, 28.35], [1, 28.75]] as [number, number][]) {
    const gr = new Group()
    g.add(gr)
    h.span(gr, x.blackGlass, bx0 + 0.1, bx0 + 0.38, bt, bt + 0.38, gz - 0.11, gz + 0.11)
    h.cyl(gr, 0.08, 0.04, 0.22, f.clearGlass, bx0 + 0.24, bt + 0.5, gz, 18)
    h.cyl(gr, 0.07, 0.04, 0.16, x.coffee, bx0 + 0.24, bt + 0.47, gz, 16)
    const g2 = toggle(gr, `grinder_${i}`, 'Grinder', false, () => {})
    g2.position.set(bx0 + 0.09, bt + 0.25, gz)
    h.box(g2, 0.01, 0.03, 0.03, x.indicator, 0, 0, 0).userData.front = true
    if (i === 0) info(a, gr, { title: 'Grinders', kind: 'Café · On-demand grinders', body: 'Two flat-burr grinders, one for the house espresso blend and one for the single origin of the day, dosed by weight to the shot.', specs: ['Flat burr, grind by weight'] }, 'grinders')
  }
  h.span(g, x.steel, bx0 + 0.05, bx1 - 0.05, bt, bt + 0.55, 29.15, 29.6)
  h.cyl(g, 0.11, 0.11, 0.22, x.steel, bx0 + 0.25, bt + 0.66, 29.37, 20)
  // The back-lit onyx wall over the backbar, brass shelves of cups, jars and beans on it.
  h.span(g, f.onyx, bx1 - 0.03, bx1, FL + 1.5, FL + 2.75, bz0 + 0.1, bz1 - 0.1)
  for (const sy of [FL + 1.7, FL + 2.15, FL + 2.6]) {
    h.span(g, f.brass, bx1 - 0.28, bx1 - 0.03, sy, sy + 0.02, bz0 + 0.15, bz1 - 0.15)
    for (let i = 0; i < 14; i++) {
      const z = bz0 + 0.35 + i * 0.38
      if (sy < FL + 2) {
        for (let k = 0; k < 2; k++) h.cyl(g, 0.04, 0.032, 0.08, x.porcelain, bx1 - 0.16, sy + 0.06 + k * 0.08, z, 16)
      } else if (sy < FL + 2.5) {
        h.cyl(g, 0.06, 0.06, 0.2, f.clearGlass, bx1 - 0.15, sy + 0.12, z, 16)
        h.cyl(g, 0.055, 0.055, 0.12, i % 2 ? x.coffee : x.pastry, bx1 - 0.15, sy + 0.08, z, 16)
      } else h.soft(g, 0.1, 0.22, 0.16, 0.03, x.cardboard, bx1 - 0.14, sy + 0.13, z)
    }
  }
  h.box(g, 0.012, 0.16, 0.9, x.plate('TERRANOVA', 'Café · Pâtisserie'), bx1 - 0.04, FL + 3.0, (bz0 + bz1) / 2)
  info(a, { min: V(cx0 - 0.1, FL, cz0), max: V(bx1, FL + 2.8, bz1) }, { title: 'The café counter', kind: 'Café · Counter and backbar', body: 'A fluted walnut counter under a dark emperador marble top, the pastry case set into it; behind, the backbar of espresso machine, grinders and batch brewer under a back-lit onyx wall of brass shelves. Coffee, teas, fresh juices, the pastry kitchen\'s bakes, and light plates through the day.', specs: ['Open 6:30 am – 11 pm', 'Espresso, filter, cold brew, teas, juices', 'Pastries baked in-house'] }, 'counter')
}

/* ---------- the room ---------- */

export function buildCafe(a: Area) {
  const { h, f, x, g } = a
  const outline = cafeOutline()
  const y = FL + CAFE.ceiling
  // The floor: herringbone oak in a band of the lobby's marble.
  slab(g, outline as Point2[], FL - 0.06, FL, [x.parquet, f.travertine], [], false)
  h.span(g, f.floor, CAFE.x0, CAFE.x1, FL, FL + 0.004, CAFE.z0, CAFE.z0 + 0.35)
  h.span(g, f.floor, CAFE.x0, CAFE.x0 + 0.35, FL, FL + 0.004, CAFE.z0, 32.8)

  // The lobby's side: fluted walnut between brass sconces, over the long banquette.
  h.panel(g, f.fluted(32.6 - CAFE.z0), CAFE.x0, CAFE.x0 + 0.03, FL, y, CAFE.z0, 32.6)
  for (const z of [26.6, 28.6, 30.6]) {
    h.span(g, f.brass, CAFE.x0 + 0.03, CAFE.x0 + 0.06, FL + 1.65, FL + 1.95, z - 0.04, z + 0.04)
    h.cyl(g, 0.09, 0.11, 0.16, a.lit.lamp, CAFE.x0 + 0.15, FL + 1.9, z, 20)
  }
  // The wall round the cup: a marble sweep with brass fins, as tall as the room.
  const a0 = -1.95
  const a1 = -0.55
  h.solid(g, arcRing(CUP_WALL.x, CUP_WALL.z, CUP_WALL.r0, CUP_WALL.r1, a0 - 0.6, a1 + 0.25, 48), FL - 0.06, y, f.stone, 0.004)
  for (let i = 0; i <= 18; i++) {
    const t = a0 - 0.5 + (i / 18) * (a1 - a0 + 0.7)
    const r = CUP_WALL.r1 + 0.02
    h.box(g, 0.04, y - FL - 0.2, 0.025, x.gilt, CUP_WALL.x - r * Math.cos(t), (FL + y) / 2 + 0.05, CUP_WALL.z + r * Math.sin(t)).rotation.y = -t
  }
  // The curved banquette at its foot: an emerald velvet seat and back on a bronze plinth.
  h.solid(g, arcRing(CUP_WALL.x, CUP_WALL.z, CUP_WALL.r1 + 0.02, CUP_WALL.r1 + 0.62, a0, a1, 40), FL, FL + 0.08, f.bronze, 0.005)
  h.solid(g, arcRing(CUP_WALL.x, CUP_WALL.z, CUP_WALL.r1 + 0.04, CUP_WALL.r1 + 0.6, a0, a1, 40), FL + 0.08, FL + 0.46, x.velvet, 0.05)
  h.solid(g, arcRing(CUP_WALL.x, CUP_WALL.z, CUP_WALL.r1 + 0.02, CUP_WALL.r1 + 0.22, a0, a1, 40), FL + 0.46, FL + 0.95, x.velvet, 0.07)
  for (let i = 0; i < 10; i++) {
    const t = a0 + ((i + 0.5) / 10) * (a1 - a0)
    const r = CUP_WALL.r1 + 0.25
    h.soft(g, 0.06, 0.38, 0.46, 0.05, x.velvet, CUP_WALL.x - r * Math.cos(t), FL + 0.68, CUP_WALL.z + r * Math.sin(t)).rotation.y = -t + PI / 2 - PI / 2
  }
  // Round marble tables before it, cane chairs facing the banquette.
  for (const t of [-1.68, -1.22, -0.8]) {
    const r = CUP_WALL.r1 + 1.0
    const tx = CUP_WALL.x - r * Math.cos(t)
    const tz = CUP_WALL.z + r * Math.sin(t)
    bistro(a, g, tx, tz)
    cup(a, g, tx - 0.1, tz + 0.05, FL + 0.74, true)
    cup(a, g, tx + 0.12, tz - 0.04, FL + 0.74)
    const rc = CUP_WALL.r1 + 1.62
    caneChair(a, g, CUP_WALL.x - rc * Math.cos(t), CUP_WALL.z + rc * Math.sin(t), Math.atan2(tx - (CUP_WALL.x - rc * Math.cos(t)), tz - (CUP_WALL.z + rc * Math.sin(t))), x.velvet)
    a.shade(tx, tz, 0.45, 0.3)
  }
  info(a, { min: V(5.0, FL, 28.8), max: V(12.0, FL + 1.0, 33.4) }, { title: 'The curved banquette', kind: 'Café · Seating', body: 'An emerald velvet banquette sweeping round the wall the café shares with the Starbucks cup, under brass fins, with round dark-marble tables and cane-backed chairs before it.', specs: ['Seats 12', 'Velvet, marble, brushed brass'] }, 'banquette_curve')

  // The long banquette on the lobby's side, three tables and chairs before it.
  h.span(g, f.bronze, CAFE.x0 + 0.03, CAFE.x0 + 0.6, FL, FL + 0.08, 25.6, 31.6)
  h.soft(g, 0.55, 0.38, 6.0, 0.05, x.velvet, CAFE.x0 + 0.33, FL + 0.27, 28.6)
  for (let i = 0; i < 8; i++) h.soft(g, 0.16, 0.5, 0.7, 0.06, x.velvet, CAFE.x0 + 0.12, FL + 0.72, 25.95 + i * 0.75).rotation.z = -0.1
  for (const z of [26.6, 28.6, 30.6]) {
    bistro(a, g, CAFE.x0 + 1.05, z)
    cup(a, g, CAFE.x0 + 0.95, z + 0.08, FL + 0.74, true)
    h.cyl(g, 0.05, 0.045, 0.012, x.porcelain, CAFE.x0 + 1.15, FL + 0.746, z - 0.08, 20)
    h.bead(g, 0.03, x.pastry, CAFE.x0 + 1.15, FL + 0.76, z - 0.08)
    caneChair(a, g, CAFE.x0 + 1.75, z, -PI / 2, x.velvet)
  }
  info(a, { min: V(CAFE.x0, FL, 25.5), max: V(CAFE.x0 + 2.1, FL + 1.0, 31.7) }, { title: 'Banquette tables', kind: 'Café · Seating', body: 'A long emerald velvet banquette against the fluted walnut wall, under brass sconces, with three dark marble bistro tables: for a coffee and the papers, or a quick meeting before a flight.', specs: ['Seats 9'] }, 'banquette')

  // The lounge in the middle: a curved bouclé sofa with its back to the restaurant, two velvet
  // tub chairs facing it across a marble drum table.
  const lc = { x: 8.0, z: 26.2 }
  const sofa = new Group()
  sofa.position.set(lc.x, 0, lc.z + 0.65)
  sofa.rotation.y = -PI / 2
  g.add(sofa)
  h.solid(sofa, arcRing(0, 0, 0.98, 1.72, -0.72, 0.72, 24), FL, FL + 0.1, f.bronze, 0.01)
  h.solid(sofa, arcRing(0, 0, 1.0, 1.7, -0.7, 0.7, 24), FL + 0.08, FL + 0.44, f.boucle, 0.05)
  h.solid(sofa, arcRing(0, 0, 1.5, 1.72, -0.7, 0.7, 24), FL + 0.44, FL + 0.82, f.boucle, 0.07)
  for (const s of [-1, 1]) {
    const c = new Group()
    c.position.set(lc.x + s * 0.62, FL, lc.z + 1.6)
    c.rotation.y = s * 0.35
    g.add(c)
    h.solid(c, arcRing(0, 0, 0.28, 0.36, -1.9, 1.9, 16), 0.1, 0.78, x.velvet, 0.03)
    h.cyl(c, 0.32, 0.32, 0.12, x.velvet, 0, 0.44, 0, 32)
    h.cyl(c, 0.28, 0.3, 0.1, x.gilt, 0, 0.05, 0, 32)
    c.children[0].rotation.y = PI / 2
  }
  h.cyl(g, 0.5, 0.5, 0.04, f.stoneTop, lc.x, FL + 0.4, lc.z + 0.65, 48)
  h.cyl(g, 0.38, 0.42, 0.36, x.gilt, lc.x, FL + 0.19, lc.z + 0.65, 40)
  h.orchid(g, lc.x + 0.15, lc.z + 0.6, FL + 0.42, 0.9)
  h.books(g, lc.x - 0.2, lc.z + 0.72, FL + 0.42, 2)
  a.shade(lc.x, lc.z + 0.6, 1.4, 0.3)
  info(a, { min: V(lc.x - 1.8, FL, lc.z - 0.4), max: V(lc.x + 1.8, FL + 0.9, lc.z + 1.9) }, { title: 'Lounge', kind: 'Café · Lounge seating', body: 'A curved bouclé sofa and two emerald velvet tub chairs on gilt bases round a marble drum table: the café\'s centre, where a meeting can spread out.', specs: ['Seats 6'] }, 'lounge')

  // Olive trees at the counter's end and by the lobby's wall.
  for (const [tx, tz, th] of [[11.55, 25.75, 2.4], [CAFE.x0 + 0.5, 32.2, 2.2]] as [number, number, number][]) h.tree(h.at(tx, tz, 0, FL), 0, 0, th, tx)
  counter(a)

  // The screen to the restaurant: bronze frames, reeded glass, two wide openings.
  for (const [s0, s1] of [[CAFE.x0, 5.0], [6.8, 9.6], [11.4, 12.1]]) {
    h.span(g, f.bronze, s0, s1, FL, FL + 0.12, CAFE.z0 - 0.04, CAFE.z0 + 0.04)
    h.span(g, f.bronze, s0, s1, y - 0.12, y, CAFE.z0 - 0.04, CAFE.z0 + 0.04)
    h.panel(g, x.frosted, s0, s1, FL + 0.12, y - 0.12, CAFE.z0 - 0.008, CAFE.z0 + 0.008)
    for (let xx = s0; xx <= s1 + 1e-6; xx += (s1 - s0) / Math.max(1, Math.round((s1 - s0) / 0.6))) h.span(g, f.bronze, xx - 0.02, xx + 0.02, FL, y, CAFE.z0 - 0.04, CAFE.z0 + 0.04)
  }
  for (const [o0, o1] of [[5.0, 6.8], [9.6, 11.4]]) h.span(g, f.bronze, o0, o1, FL + 2.6, y, CAFE.z0 - 0.04, CAFE.z0 + 0.04)
  h.span(g, f.bronze, 12.1, CAFE.x1, FL + 2.6, y, CAFE.z0 - 0.04, CAFE.z0 + 0.04)

  // The glass: the north wall behind the backbar, and the bowed front at both ends, the café's door in it.
  h.span(g, f.innerGlass, CAFE.x1 - 0.01, CAFE.x1, FL, y, CAFE.z0, cafeFrontZ(CAFE.x1))
  const glassRun: P2[] = []
  for (let xx = CAFE.door.x1; xx <= 5.4; xx += 0.15) glassRun.push([xx, bowZ(xx) - 0.07])
  h.ribbon(g, glassRun, FL, y, f.innerGlass, false)
  const p0: P2 = [CAFE.door.x0, bowZ(CAFE.door.x0) - 0.07]
  const p1: P2 = [CAFE.door.x1, bowZ(CAFE.door.x1) - 0.07]
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1])
  door(a, g, { name: 'cafe_front', label: 'Café door to the forecourt', hinge: p0, dir: [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len], swing: [0, -1], width: len, height: 2.6, y: FL, leaf: f.clearGlass, t: 0.02, handle: f.brass })
  h.ribbon(g, [p0, p1], FL + 2.62, y, f.clearGlass, false)
  for (const p of [p0, p1]) h.span(g, f.bronze, p[0] - 0.04, p[0] + 0.04, FL, y, p[1] - 0.04, p[1] + 0.04)
  h.span(g, f.bronze, Math.min(p0[0], p1[0]), Math.max(p0[0], p1[0]), FL + 2.6, FL + 2.66, Math.min(p0[1], p1[1]) - 0.03, Math.max(p0[1], p1[1]) + 0.03)
  // Outside, over the door, the café's name.
  h.box(g, 0.9, 0.14, 0.01, x.plate('TERRANOVA CAFÉ'), (p0[0] + p1[0]) / 2, FL + 2.9, (p0[1] + p1[1]) / 2 + 0.09)

  // The ceiling: a plaster field, a lit oval dome in it, globes over the counter.
  const dome: P2[] = []
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * PI * 2
    dome.push([8.2 + Math.cos(t) * 2.3, 27.6 + Math.sin(t) * 1.45])
  }
  h.plate(g, outline, [dome], y, f.soffit)
  h.ribbon(g, dome, y - 0.02, FL + CAFE.dome - 0.02, a.lit.led)
  h.plate(g, dome, [], FL + CAFE.dome - 0.02, f.soffitField)
  for (let i = 0; i < 7; i++) {
    const gz = 25.9 + i * 0.8
    const drop = 0.9 + ((i * 3) % 4) * 0.25
    h.cyl(g, 0.003, 0.003, drop, x.iron, 12.6, y - drop / 2, gz, 4)
    h.sphere(g, 0.13, a.lit.lamp, 12.6, y - drop - 0.12, gz)
    h.cyl(g, 0.05, 0.05, 0.04, f.brass, 12.6, y - drop + 0.0, gz, 14)
  }
  for (const [dx, dz] of [[5.2, 26.0], [5.2, 29.5], [11.0, 26.0], [6.4, 31.4], [10.2, 30.3]]) {
    h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, dx, y - 0.018, dz, 14)
    h.cyl(g, 0.062, 0.06, 0.02, f.bronze, dx, y - 0.008, dz, 14)
  }
  lightSwitch(a, 12.2, 25.5, FL + 1.2, 0, 1, 'Café lights')
  lamp(a, 8.2, FL + 2.7, 27.6, 6.0, 8.0, '#ffe2bb')
  lamp(a, 12.6, FL + 2.2, 28.3, 5.0, 6.0, '#ffd9a8')
  lamp(a, 4.6, FL + 2.4, 28.6, 4.0, 5.5, '#ffe2bb')
  lamp(a, 8.0, FL + 2.4, 31.0, 3.5, 5.5, '#ffe2bb')
}

/* ---------- the forecourt terrace ---------- */

const CROISSANT = new TorusGeometry(0.028, 0.014, 8, 12, PI * 1.1)

/** A teak lantern with a glass chimney and a lit candle. */
function lantern(a: Area, p: Object3D, x: number, z: number, y: number, s = 1) {
  const { h, x: m, f } = a
  h.span(p, m.teak, x - 0.08 * s, x + 0.08 * s, y, y + 0.02 * s, z - 0.08 * s, z + 0.08 * s)
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) h.span(p, m.teak, x + dx * 0.07 * s - 0.008, x + dx * 0.07 * s + 0.008, y, y + 0.3 * s, z + dz * 0.07 * s - 0.008, z + dz * 0.07 * s + 0.008)
  h.span(p, m.teak, x - 0.085 * s, x + 0.085 * s, y + 0.3 * s, y + 0.32 * s, z - 0.085 * s, z + 0.085 * s)
  h.cyl(p, 0.05 * s, 0.05 * s, 0.22 * s, f.clearGlass, x, y + 0.14 * s, z, 16)
  h.cyl(p, 0.025 * s, 0.025 * s, 0.07 * s, m.ivory, x, y + 0.06 * s, z, 12)
  h.sphere(p, 0.014 * s, a.lit.lamp, x, y + 0.11 * s, z)
}

/** A deep outdoor seat: a teak frame, thick sand cushions; facing local +z, `w` wide. */
function teakSeat(a: Area, x: number, z: number, ry: number, w: number) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, FL - 0.02, z)
  c.rotation.y = ry
  a.g.add(c)
  const d = 0.92
  h.span(c, m.teak, -w / 2, w / 2, 0.06, 0.22, -d / 2, d / 2)
  for (const sx of [-w / 2 + 0.05, w / 2 - 0.05]) for (const sz of [-d / 2 + 0.05, d / 2 - 0.05]) h.span(c, m.teak, sx - 0.04, sx + 0.04, 0, 0.06, sz - 0.04, sz + 0.04)
  for (const s of [-1, 1]) h.span(c, m.teak, s * w / 2 - (s > 0 ? 0.08 : 0), s * w / 2 + (s < 0 ? 0.08 : 0), 0.22, 0.58, -d / 2, d / 2)
  h.span(c, m.teak, -w / 2, w / 2, 0.22, 0.7, -d / 2, -d / 2 + 0.08)
  const n = Math.max(1, Math.round((w - 0.16) / 0.75))
  const cw = (w - 0.16) / n
  for (let i = 0; i < n; i++) {
    const cx = -w / 2 + 0.08 + cw * (i + 0.5)
    h.soft(c, cw - 0.02, 0.16, d - 0.12, 0.05, m.outdoor, cx, 0.3, 0.04)
    h.soft(c, cw - 0.06, 0.42, 0.16, 0.06, m.outdoor, cx, 0.58, -d / 2 + 0.17).rotation.x = -0.12
  }
  return c
}

/** A rope-woven lounge chair on a teak frame, facing local +z. */
function ropeChair(a: Area, x: number, z: number, ry: number) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, FL - 0.02, z)
  c.rotation.y = ry
  a.g.add(c)
  for (const s of [-1, 1]) {
    h.span(c, m.teak, s * 0.36 - 0.03, s * 0.36 + 0.03, 0, 0.6, -0.35, 0.38)
    for (let i = 0; i < 6; i++) h.span(c, m.rope, s * 0.36 - 0.035, s * 0.36 + 0.035, 0.12 + i * 0.08, 0.14 + i * 0.08, -0.33, 0.36)
  }
  h.span(c, m.teak, -0.36, 0.36, 0.2, 0.24, -0.35, 0.38)
  h.soft(c, 0.66, 0.15, 0.66, 0.05, m.outdoor, 0, 0.32, 0.02)
  h.soft(c, 0.66, 0.5, 0.14, 0.06, m.outdoor, 0, 0.62, -0.3).rotation.x = -0.15
  h.soft(c, 0.34, 0.3, 0.1, 0.05, a.f.silkBronze, 0.1, 0.62, -0.18).rotation.set(-0.15, 0.2, 0.1)
}

export function buildTerrace(a: Area) {
  const { h, f, x, g } = a
  const T = TERRACE
  const y = FL - 0.02
  // A field of honed travertine let into the paving, a bronze strip round it.
  h.span(g, f.travertine, T.x0, T.x1, y - 0.02, y + 0.004, T.z0, T.z1)
  for (const [ax, bx, az, bz] of [[T.x0, T.x1, T.z0 - 0.03, T.z0], [T.x0, T.x1, T.z1, T.z1 + 0.03], [T.x0 - 0.03, T.x0, T.z0, T.z1], [T.x1, T.x1 + 0.03, T.z0, T.z1]])
    h.span(g, f.bronze, ax, bx, y - 0.02, y + 0.006, az, bz)
  // The lounge: a deep teak sofa with its back to the façade's corner, two rope chairs facing it.
  teakSeat(a, T.x0 + 0.55, 37.4, PI / 2, 2.4)
  ropeChair(a, -7.35, 36.75, -PI / 2 - 0.25)
  ropeChair(a, -7.35, 38.15, -PI / 2 + 0.25)
  h.span(g, x.outdoor, T.x0 + 1.05, -7.0, y, y + 0.012, 36.1, 38.8)
  const tbl = new Group()
  g.add(tbl)
  h.span(tbl, x.teak, -9.0, -8.1, y, y + 0.32, 36.95, 37.85)
  h.span(tbl, f.stoneTop, -9.05, -8.05, y + 0.32, y + 0.36, 36.9, 37.9)
  lantern(a, tbl, -8.55, 37.25, y + 0.36, 1.1)
  h.bowl(tbl, -8.5, 37.6, y + 0.36, 0.11, true)
  for (const z of [35.9, 38.95]) {
    h.cyl(g, 0.2, 0.2, 0.5, x.teak, T.x0 + 0.5, y + 0.25, z, 24)
    h.cyl(g, 0.22, 0.22, 0.03, f.stoneTop, T.x0 + 0.5, y + 0.515, z, 28)
    lantern(a, g, T.x0 + 0.5, z, y + 0.53, 0.8)
  }
  info(a, { min: V(T.x0, y, 35.7), max: V(-6.8, y + 0.9, 39.2) }, { title: 'Terrace lounge', kind: 'Forecourt · Outdoor lounge', body: 'Under the canopy\'s lit soffit, before the lounge\'s glass: a deep teak sofa and two rope-woven lounge chairs with thick sand cushions round a stone-topped teak table, lanterns lit at dusk. The café serves out here.', specs: ['Seats 5', 'Teak, all-weather rope and Sunbrella cushions', 'Served from the Lobby Café'] }, 'terrace_lounge')
  // A pair of high-backed rope chairs at a round stone table by the glass.
  for (const s of [-1, 1]) ropeChair(a, -5.1 + s * 0.7, 35.85, s < 0 ? PI / 2 - 0.3 : -PI / 2 + 0.3)
  h.cyl(g, 0.12, 0.16, 0.45, x.teak, -5.1, y + 0.225, 35.85, 20)
  h.cyl(g, 0.34, 0.34, 0.04, f.stoneTop, -5.1, y + 0.47, 35.85, 36)
  lantern(a, g, -5.1, 35.85, y + 0.49, 0.8)
  // A bistro table for four on the open side, nearest the café's door.
  const bt = { x: -4.55, z: 38.35 }
  h.cyl(g, 0.4, 0.4, 0.04, f.stoneTop, bt.x, y + 0.74, bt.z, 40)
  h.cyl(g, 0.04, 0.05, 0.72, x.iron, bt.x, y + 0.36, bt.z, 12)
  h.cyl(g, 0.25, 0.28, 0.03, x.iron, bt.x, y + 0.015, bt.z, 24)
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * PI * 2 + PI / 4
    const cx = bt.x + Math.cos(t) * 0.72
    const cz = bt.z + Math.sin(t) * 0.72
    const c = new Group()
    c.position.set(cx, y, cz)
    c.rotation.y = Math.atan2(bt.x - cx, bt.z - cz)
    g.add(c)
    for (const [lx, lz] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) h.span(c, x.teak, lx - 0.02, lx + 0.02, 0, 0.45, lz - 0.02, lz + 0.02)
    h.span(c, x.teak, -0.23, 0.23, 0.43, 0.46, -0.22, 0.22)
    for (let k = 0; k < 4; k++) h.span(c, x.teak, -0.22, 0.22, 0.55 + k * 0.09, 0.6 + k * 0.09, -0.22, -0.2)
    for (const s of [-1, 1]) h.span(c, x.teak, s * 0.22 - 0.02, s * 0.22 + 0.02, 0.45, 0.88, -0.23, -0.19)
    h.soft(c, 0.42, 0.05, 0.42, 0.02, x.outdoor, 0, 0.485, 0)
  }
  lantern(a, g, bt.x, bt.z, y + 0.76, 0.7)
  info(a, { min: V(bt.x - 1.1, y, bt.z - 1.1), max: V(bt.x + 1.1, y + 1.0, bt.z + 1.1) }, { title: 'Terrace table', kind: 'Forecourt · Outdoor dining', body: 'A round honed-stone table for four on a black steel column, with teak chairs: breakfast in the open air, or a drink while the car comes round.', specs: ['Seats 4'] }, 'terrace_table')
  // A teak bench round the canopy's column.
  const col = T.column
  h.solid(g, arcRing(col.x, col.z, 0.62, 1.05, -PI, PI, 48), y, y + 0.44, x.teak, 0.02)
  h.cyl(g, 0.6, 0.6, 0.02, f.stoneDark, col.x, y + 0.45, col.z, 40)
  // Olive trees in tall planters against the façade, and clipped planters along the drive.
  for (const [tx, tz] of [[T.x0 + 0.25, T.z0 + 0.3], [T.x1 - 0.3, T.z0 + 0.3]]) h.tree(h.at(tx, tz, 0, y), 0, 0, 2.8, tx)
  for (const [px0, px1] of [[T.x0 + 0.1, -8.3], [-5.9, T.x1 - 0.1]]) {
    const pz = T.z1 - 0.32
    h.span(g, f.bronze, px0, px1, y, y + 0.55, pz - 0.25, pz + 0.25)
    h.span(g, x.cardboard, px0 + 0.05, px1 - 0.05, y + 0.48, y + 0.52, pz - 0.2, pz + 0.2)
    h.mound(g, (px0 + px1) / 2, pz, y + 0.5, (px1 - px0) / 2 - 0.05, 0.2, 0.32, 0.12)
    // Uplights in the planters, washing the canopy's soffit.
    h.cyl(g, 0.04, 0.04, 0.02, a.lit.lamp, px0 + 0.2, y + 0.56, pz, 10)
    h.cyl(g, 0.04, 0.04, 0.02, a.lit.lamp, px1 - 0.2, y + 0.56, pz, 10)
  }
  // A warm light over the terrace, part of the exterior's at dusk.
  const l = new PointLight('#ffd6a0', 5, 10, 2)
  l.position.set(-7.0, 3.6, 37.4)
  a.lighting.light(l, 0.1)
  a.g.add(l)
}
