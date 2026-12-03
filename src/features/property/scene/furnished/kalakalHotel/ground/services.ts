import { Group, Vector3, type Material, type Object3D } from 'three'
import { rectPts } from '../lobby/parts'
import { architrave, floor, wallX } from './shell'
import { cabinetDoor, door, drawer, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { CANTEEN as C, FL, SERVICES as S, WT } from './plan'
import { wc } from './washrooms'

/*
 * The staff's own rooms behind the guest corridors.
 *
 *   staff cafeteria (G-09)   at the service corridor's end beside the changing rooms: a hot
 *                            counter of bain-maries, a tea, coffee and chilled-water station, two
 *                            glass-door fridges, a microwave counter with a sink, three tables for
 *                            four, and a rest corner with a sofa, an armchair and a television
 *   risers (G-19)            electrical, and plumbing & HVAC: fire-rated steel doors off the south
 *                            corridor, trays, busbar, pipes and ducts running up through the floors
 *   floor pantry (G-19)      off the north corridor, where room service and the restaurant's
 *                            waiters set up: counter, sink, fridge, ice, coffee, trolleys
 *   staff WC (G-19)          accessible: grab rails, a basin within reach, an outward door
 */

const PI = Math.PI
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** A staff chair: a bent-ply seat and back on a steel frame, facing local +z. */
function chair(a: Area, p: Object3D, x: number, z: number, ry: number, seat: Material) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, FL, z)
  c.rotation.y = ry
  p.add(c)
  for (const [lx, lz] of [[0.19, 0.18], [-0.19, 0.18], [0.19, -0.18], [-0.19, -0.18]]) h.cyl(c, 0.011, 0.011, 0.45, m.steelDark, lx, 0.225, lz, 8)
  h.soft(c, 0.44, 0.04, 0.42, 0.02, seat, 0, 0.47, 0)
  const back = h.soft(c, 0.42, 0.3, 0.03, 0.015, seat, 0, 0.75, -0.2)
  back.rotation.x = -0.12
  for (const s of [-1, 1]) h.cyl(c, 0.009, 0.009, 0.3, m.steelDark, s * 0.18, 0.62, -0.19, 8)
}

/* ---------- the staff cafeteria ---------- */

export function buildCanteen(a: Area) {
  const { h, f, x, g } = a
  const x0 = C.x0 + 0.15
  const x1 = C.x1 - WT / 2
  const z0 = C.z0 + WT / 2
  const z1 = C.z1 - WT / 2
  const y = FL + C.ceiling
  floor(a, x.parquet, C)
  // Its north wall where the rear wing steps (the corridor's wall carries on east of it), linings.
  wallX(a, f.plaster, C.z1, C.x0, C.x1 - 3.2)
  h.span(g, f.plaster, C.x0, x0, FL, y, C.z0, C.z1)
  // A walnut dado round the room, plaster above.
  for (const [ax, bx, az, bz] of [[x0, x1, z0, z0 + 0.015], [x0, x1, z1 - 0.015, z1], [x0, x0 + 0.015, z0, z1]]) h.span(g, f.walnut, ax, bx, FL, FL + 1.0, az, bz)
  h.plate(g, rectPts(C.x0, C.x1, C.z0, C.z1), [], y, f.ceiling)
  for (const px of [-16.6, -14.0, -12.4, -10.8, -9.6]) {
    h.span(g, f.bronze, px - 0.5, px + 0.5, y - 0.04, y, 5.62, 5.88)
    h.span(g, a.lit.led, px - 0.48, px + 0.48, y - 0.045, y - 0.04, 5.64, 5.86)
  }

  // The door from the service corridor.
  architrave(a, f.bronze, 'z', C.x1, C.door.z0, C.door.z1, 2.3)
  door(a, g, { name: 'staff_cafeteria', label: 'Staff Cafeteria', hinge: [C.x1, C.door.z0], dir: [0, 1], swing: [-1, 0], width: C.door.z1 - C.door.z0, height: 2.29, y: FL, leaf: f.walnut, vision: f.clearGlass, kick: x.steel, plate: x.plate('STAFF CAFETERIA', 'Staff only') })
  lightSwitch(a, x1 - 0.02, C.door.z0 - 0.25, FL + 1.2, -1, 0, 'Cafeteria lights')

  // The hot counter on the north wall: four bain-marie wells under a sneeze glass, a tray slide.
  const hc = { x0: -14.4, x1: -10.6 }
  const ct = new Group()
  g.add(ct)
  h.span(ct, f.walnut, hc.x0, hc.x1, FL + 0.1, FL + 0.86, z1 - 0.7, z1)
  h.span(ct, f.bronze, hc.x0 + 0.04, hc.x1 - 0.04, FL, FL + 0.1, z1 - 0.66, z1)
  for (let fx = hc.x0 + 0.06; fx < hc.x1 - 0.03; fx += 0.06) h.cyl(ct, 0.018, 0.018, 0.74, f.walnut, fx, FL + 0.48, z1 - 0.705, 8)
  h.span(ct, x.steel, hc.x0, hc.x1, FL + 0.86, FL + 0.9, z1 - 0.72, z1)
  h.span(ct, x.steel, hc.x0, hc.x1, FL + 0.8, FL + 0.83, z1 - 0.98, z1 - 0.7)
  const dishes = [x.produceOrange, x.cream, x.produce, x.chocolate]
  for (let i = 0; i < 4; i++) {
    const cx = hc.x0 + 0.5 + i * 0.93
    h.span(ct, x.steelDark, cx - 0.4, cx + 0.4, FL + 0.86, FL + 0.905, z1 - 0.62, z1 - 0.1)
    h.span(ct, dishes[i], cx - 0.37, cx + 0.37, FL + 0.88, FL + 0.91, z1 - 0.59, z1 - 0.13)
    h.cyl(ct, 0.012, 0.012, 0.3, x.steel, cx + 0.2, FL + 1.0, z1 - 0.35, 8).rotation.x = 0.6
  }
  h.span(ct, f.clearGlass, hc.x0, hc.x1, FL + 1.3, FL + 1.32, z1 - 0.72, z1 - 0.3)
  for (const px of [hc.x0 + 0.05, hc.x1 - 0.05]) h.cyl(ct, 0.012, 0.012, 0.44, x.steel, px, FL + 1.1, z1 - 0.68, 8)
  h.span(ct, x.heatLamp, hc.x0 + 0.1, hc.x1 - 0.1, FL + 1.29, FL + 1.3, z1 - 0.55, z1 - 0.45)
  for (let i = 0; i < 8; i++) h.span(ct, x.plasticLight, hc.x0 + 0.1, hc.x0 + 0.5, FL + 0.83 + i * 0.012, FL + 0.84 + i * 0.012, z1 - 0.95, z1 - 0.72)
  const heat = toggle(ct, 'canteen_bain', 'Bain-marie', true, () => {})
  heat.position.set(hc.x1 - 0.2, FL + 0.6, z1 - 0.705)
  heat.rotation.y = PI
  h.box(heat, 0.03, 0.03, 0.02, x.indicator, 0, 0, 0).userData.front = true
  info(a, ct, { title: 'Hot counter', kind: 'Staff cafeteria · Self-service', body: 'Four heated wells for the staff meal: rice, dal, a vegetable and a curry from the main kitchen, held hot under a heat lamp and a sneeze glass, with a tray slide along the front.', specs: ['4 × GN 1/1 bain-marie wells', 'Three staff meals a day and a night meal'] }, 'hot_counter')

  // The beverage station: a tea and coffee urn, a chilled-water dispenser, cups.
  const bv = new Group()
  g.add(bv)
  h.span(bv, f.walnut, -10.4, x1 - 0.05, FL + 0.1, FL + 0.88, z1 - 0.6, z1)
  h.span(bv, f.stoneTop, -10.4, x1 - 0.05, FL + 0.88, FL + 0.92, z1 - 0.62, z1)
  h.cyl(bv, 0.17, 0.17, 0.5, x.steel, -10.0, FL + 1.17, z1 - 0.3, 24)
  h.cyl(bv, 0.04, 0.04, 0.05, x.steelDark, -10.0, FL + 1.0, z1 - 0.48, 10)
  const urn = toggle(bv, 'canteen_urn', 'Tea & coffee urn', true, () => {})
  urn.position.set(-10.0, FL + 1.25, z1 - 0.47)
  urn.rotation.y = PI
  h.box(urn, 0.03, 0.02, 0.02, x.indicatorRed, 0, 0, 0).userData.front = true
  h.span(bv, x.plasticLight, -9.6, -9.25, FL + 0.92, FL + 1.45, z1 - 0.45, z1 - 0.1)
  h.cyl(bv, 0.13, 0.13, 0.4, x.water, -9.42, FL + 1.65, z1 - 0.28, 20)
  const water = toggle(bv, 'canteen_water', 'Chilled water', false, () => {})
  water.position.set(-9.42, FL + 1.25, z1 - 0.455)
  water.rotation.y = PI
  h.box(water, 0.04, 0.03, 0.02, x.flameBlue, 0, 0, 0).userData.front = true
  for (let i = 0; i < 6; i++) h.cyl(bv, 0.04, 0.035, 0.09, x.porcelain, -10.3 + (i % 3) * 0.1, FL + 0.97 + Math.floor(i / 3) * 0.09, z1 - 0.15, 12)
  info(a, bv, { title: 'Tea, coffee & water', kind: 'Staff cafeteria · Beverages', body: 'A hot-water urn for masala chai and filter coffee, and a chilled and ambient water dispenser on the mains with its own filter.', specs: ['20 L urn', 'Filtered chilled water'] }, 'beverages')

  // Two glass-door fridges at the west end of the counter run.
  for (let i = 0; i < 2; i++) {
    const fx0 = -15.7 + i * 0.66
    const fr = new Group()
    g.add(fr)
    h.span(fr, x.steel, fx0, fx0 + 0.62, FL, FL + 1.95, z1 - 0.68, z1)
    h.span(fr, a.lit.led, fx0 + 0.05, fx0 + 0.57, FL + 1.85, FL + 1.87, z1 - 0.62, z1 - 0.1)
    for (let sh = 0; sh < 4; sh++) {
      h.span(fr, x.mesh, fx0 + 0.05, fx0 + 0.57, FL + 0.35 + sh * 0.4, FL + 0.36 + sh * 0.4, z1 - 0.62, z1 - 0.1)
      for (let b = 0; b < 5; b++) h.cyl(fr, 0.03, 0.03, 0.2, [x.produceOrange, x.water, x.produceRed, x.pistachio][(b + sh + i) % 4], fx0 + 0.11 + b * 0.1, FL + 0.47 + sh * 0.4, z1 - 0.4, 10)
    }
    cabinetDoor(a, fr, `canteen_fridge_${i}`, 'Fridge door', [fx0 + (i ? 0.62 : 0), FL + 0.05, z1 - 0.68], [i ? -1 : 1, 0], [0, -1], 0.6, 1.85, f.clearGlass)
  }
  info(a, { min: V(-15.7, FL, z1 - 0.7), max: V(-14.42, FL + 1.95, z1) }, { title: 'Staff fridges', kind: 'Staff cafeteria · Refrigeration', body: "Two glass-door fridges: staff's own lunches on the upper shelves, curd, buttermilk, juice and water on the lower ones.", specs: ['2 × 400 L, +3 °C'] }, 'fridges')

  // The microwave counter on the south wall: a sink, cupboards, two microwaves on it.
  const mc = new Group()
  g.add(mc)
  const mx0 = -10.6
  h.span(mc, f.walnut, mx0, x1 - 0.05, FL + 0.1, FL + 0.86, z0, z0 + 0.6)
  h.span(mc, f.stoneTop, mx0, x1 - 0.05, FL + 0.86, FL + 0.9, z0, z0 + 0.62)
  h.span(mc, x.steel, mx0 + 0.1, mx0 + 0.55, FL + 0.74, FL + 0.9, z0 + 0.1, z0 + 0.5)
  h.cyl(mc, 0.014, 0.014, 0.26, x.chrome, mx0 + 0.32, FL + 1.03, z0 + 0.06, 10)
  for (let i = 0; i < 2; i++) {
    const cx = mx0 + 0.9 + i * 0.58
    h.span(mc, x.blackGlass, cx - 0.25, cx + 0.25, FL + 0.9, FL + 1.18, z0 + 0.08, z0 + 0.48)
    const d = cabinetDoor(a, mc, `canteen_microwave_${i}`, 'Microwave door', [cx - 0.25, FL + 0.93, z0 + 0.49], [1, 0], [0, 1], 0.36, 0.23, x.blackGlass)
    d.userData.label = 'Microwave door'
    const run = toggle(mc, `canteen_microwave_run_${i}`, 'Microwave', false, () => {})
    run.position.set(cx + 0.18, FL + 1.04, z0 + 0.485)
    h.box(run, 0.05, 0.02, 0.01, x.indicator, 0, 0, 0).userData.front = true
  }
  for (let i = 0; i < 3; i++) cabinetDoor(a, mc, `canteen_cup_${i}`, 'Cupboard', [mx0 + 0.02 + i * 0.5, FL + 0.12, z0 + 0.6], [1, 0], [0, 1], 0.48, 0.7, f.walnut)
  info(a, mc, { title: 'Microwave counter', kind: 'Staff cafeteria · Reheating', body: "Two microwaves for staff's own tiffins, a sink to rinse them, cupboards of plates, cups and cutlery.", specs: ['2 × 30 L microwaves', 'Sink with hot and cold'] }, 'microwaves')

  // Three tables for four down the room.
  for (const tx of [-14.0, -12.45, -10.9]) {
    const t = new Group()
    g.add(t)
    h.span(t, f.walnut, tx - 0.6, tx + 0.6, FL + 0.72, FL + 0.75, 5.35, 6.15)
    for (const [lx, lz] of [[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]]) h.cyl(t, 0.018, 0.018, 0.72, x.steelDark, tx + lx, FL + 0.36, 5.75 + lz, 8)
    for (const s of [-1, 1]) for (const dx of [-0.3, 0.3]) chair(a, t, tx + dx, 5.75 + s * 0.62, s < 0 ? 0 : PI, x.velvet)
    h.cyl(t, 0.05, 0.05, 0.1, f.ceramic, tx, FL + 0.8, 5.75, 12)
    a.shade(tx, 5.75, 0.9, 0.25)
  }
  info(a, { min: V(-14.7, FL, 5.0), max: V(-10.2, FL + 0.9, 6.5) }, { title: 'Dining tables', kind: 'Staff cafeteria · Seating', body: 'Three walnut tables for four on steel frames, chairs upholstered in emerald velvet: twelve at a sitting, the shifts staggered round them.', specs: ['12 seats'] }, 'tables')

  // The rest corner: a sofa, an armchair, a low table on a rug, the television on the south wall.
  const rc = new Group()
  g.add(rc)
  h.span(rc, f.rugLounge, x0 + 0.2, -15.9, FL, FL + 0.008, z0 + 0.6, z1 - 0.15)
  h.soft(rc, 1.6, 0.42, 0.8, 0.06, f.boucle, -16.65, FL + 0.25, z1 - 0.45)
  h.soft(rc, 1.6, 0.4, 0.2, 0.06, f.boucle, -16.65, FL + 0.6, z1 - 0.12)
  for (const s of [-1, 1]) h.soft(rc, 0.18, 0.55, 0.8, 0.05, f.boucle, -16.65 + s * 0.82, FL + 0.32, z1 - 0.45)
  for (let i = 0; i < 2; i++) h.soft(rc, 0.42, 0.4, 0.14, 0.06, f.silkBronze, -17.0 + i * 0.7, FL + 0.6, z1 - 0.32).rotation.x = -0.2
  h.soft(rc, 0.8, 0.4, 0.8, 0.08, f.leather, -16.95, FL + 0.25, 5.0)
  h.soft(rc, 0.18, 0.55, 0.8, 0.06, f.leather, -17.25, FL + 0.38, 5.0)
  h.cyl(rc, 0.38, 0.38, 0.04, f.walnut, -16.4, FL + 0.4, 5.8, 32)
  h.cyl(rc, 0.05, 0.05, 0.38, f.bronze, -16.4, FL + 0.2, 5.8, 10)
  h.books(rc, -16.4, 5.8, FL + 0.42, 2)
  const tv = new Group()
  g.add(tv)
  h.span(tv, x.blackGlass, -16.95, -15.85, FL + 1.25, FL + 1.88, z0, z0 + 0.04)
  const screen = h.span(tv, x.screenPms, -16.92, -15.88, FL + 1.28, FL + 1.85, z0 + 0.041, z0 + 0.042)
  screen.visible = false
  const tvOn = toggle(tv, 'canteen_tv', 'Television', false, (on) => (screen.visible = on))
  tvOn.position.set(-15.9, FL + 1.27, z0 + 0.045)
  h.box(tvOn, 0.02, 0.01, 0.01, x.indicatorRed, 0, 0, 0).userData.front = true
  info(a, rc, { title: 'Rest corner', kind: 'Staff cafeteria · Rest area', body: 'A corner to sit down in on a break: a bouclé sofa, a leather armchair, a low table, the television, and somewhere to put one\'s feet up away from the guests.', specs: ['Sofa for three, armchair', 'Television'] }, 'rest')
  // A notice board and a clock on the west wall's lining.
  h.span(g, x.cardboard, x0, x0 + 0.02, FL + 1.2, FL + 2.0, 4.5, 5.5)
  for (let i = 0; i < 6; i++) h.span(g, x.paper, x0 + 0.02, x0 + 0.025, FL + 1.3 + Math.floor(i / 3) * 0.32, FL + 1.55 + Math.floor(i / 3) * 0.32, 4.6 + (i % 3) * 0.3, 4.82 + (i % 3) * 0.3)
  info(a, { min: V(x0, FL + 1.2, 4.5), max: V(x0 + 0.1, FL + 2.0, 5.5) }, { title: 'Staff notice board', kind: 'Staff cafeteria', body: 'Rosters, the week\'s menu, training sessions and the employee of the month.', specs: [] }, 'notices')

  lamp(a, -15.8, FL + 2.5, 5.9, 3.5, 6.0, '#fff1de')
  lamp(a, -11.4, FL + 2.5, 5.9, 4.0, 6.5, '#fff1de')
}

/* ---------- risers, pantry, staff WC ---------- */

export function buildServices(a: Area) {
  const { h, f, x, g } = a
  const x0 = S.x0 + WT / 2
  const x1 = S.x1 - WT / 2
  const zWC = S.wc.z0
  const y = FL + 2.9
  const [r0, r1] = S.risers
  // The partitions between them, and the wall closing their end against core A.
  for (const z of [r0.z1, r1.z1, zWC]) wallX(a, f.plaster, z, S.x0, S.x1)
  wallX(a, f.plaster, S.wc.z1, S.x0, S.x1)
  floor(a, x.quarry, { x0: S.x0, x1: S.x1, z0: r0.z0, z1: r1.z1 })
  floor(a, f.floor, { x0: S.x0, x1: S.x1, z0: S.pantry.z0, z1: S.wc.z1 })
  h.plate(g, rectPts(S.x0, S.x1, S.pantry.z0, S.wc.z1), [], y, f.ceiling)

  // The risers: fire-rated steel doors off the south corridor, what rises through them.
  const doors: [number, number][] = [[10.55, 11.3], [11.55, 12.3]]
  S.risers.forEach((r, i) => {
    const [d0, d1] = doors[i]
    architrave(a, x.steelDark, 'z', S.x0, d0, d1, 2.2)
    door(a, g, { name: `riser_${i}`, label: r.name, hinge: [S.x0, d0], dir: [0, 1], swing: [-1, 0], width: d1 - d0, height: 2.19, y: FL, leaf: x.steelDark, plate: x.plate(i ? 'PLUMBING · HVAC' : 'ELECTRICAL', 'Fire door · keep shut') })
    const rz0 = r.z0 + (i ? 0.05 : WT / 2)
    const rz1 = r.z1 - 0.05
    if (i === 0) {
      // Cable ladder, the busbar rising beside it, a distribution board on the side wall.
      h.span(g, x.galvanised, x1 - 0.5, x1 - 0.05, FL, FL + 3.5, rz1 - 0.06, rz1 - 0.04)
      for (let k = 0; k < 14; k++) h.span(g, x.galvanised, x1 - 0.5, x1 - 0.05, FL + 0.2 + k * 0.24, FL + 0.22 + k * 0.24, rz1 - 0.1, rz1 - 0.04)
      for (let k = 0; k < 6; k++) h.cyl(g, 0.018, 0.018, 3.5, x.iron, x1 - 0.45 + k * 0.07, FL + 1.75, rz1 - 0.12, 8)
      h.span(g, x.steel, x1 - 1.0, x1 - 0.7, FL, FL + 3.5, rz1 - 0.2, rz1 - 0.02)
      h.span(g, x.steel, x0 + 1.2, x0 + 2.0, FL + 0.6, FL + 2.0, rz1 - 0.22, rz1 - 0.02)
      h.span(g, x.plate('LV DB · G', 'Danger 415 V'), x0 + 1.4, x0 + 1.8, FL + 1.75, FL + 1.9, rz1 - 0.225, rz1 - 0.22)
      cabinetDoor(a, g, 'riser_db', 'Distribution board', [x0 + 1.2, FL + 0.6, rz1 - 0.22], [1, 0], [0, -1], 0.8, 1.4, x.steel)
      info(a, { min: V(x0, FL, rz0), max: V(x1, FL + 2.9, rz1) }, { title: 'Electrical riser', kind: 'G-19 · Building services', body: 'The vertical route for the hotel\'s power: a 1600 A busbar rising from the LT room in the basement to a tap-off on every floor, the cable ladder for lighting, data and fire alarm, and the ground floor\'s distribution board.', specs: ['1600 A busbar, B2 – L4', 'Fire-rated 2 h enclosure, sealed at every slab', 'Authorised staff only'] }, 'riser_e')
    } else {
      // Pipes: domestic cold (blue), hot and return (red), fire (red, larger), drainage (grey); a duct.
      const pipes: [number, number, Material][] = [[0.06, x0 + 0.4, x.flameBlue], [0.045, x0 + 0.6, x.indicatorRed], [0.04, x0 + 0.78, x.indicatorRed], [0.08, x0 + 1.05, x.produceRed], [0.075, x0 + 1.35, x.plastic]]
      for (const [rad, px, mat] of pipes) {
        h.cyl(g, rad, rad, 3.5, mat, px, FL + 1.75, rz1 - 0.15, 16)
        for (const by of [0.8, 2.3]) h.span(g, x.galvanised, px - rad - 0.02, px + rad + 0.02, FL + by, FL + by + 0.04, rz1 - 0.15 - rad - 0.02, rz1 - 0.02)
      }
      h.span(g, x.galvanised, x1 - 1.0, x1 - 0.1, FL, FL + 3.5, rz0 + 0.1, rz1 - 0.05)
      info(a, { min: V(x0, FL, rz0), max: V(x1, FL + 2.9, rz1) }, { title: 'Plumbing & HVAC riser', kind: 'G-19 · Building services', body: 'Cold and hot water with its return, the wet fire riser with a landing valve on each floor, the soil and waste stacks, and the fresh-air duct to the floors\' air handlers.', specs: ['Cold, hot, hot return, fire, drainage', 'Fresh-air duct 900 × 500', 'Authorised staff only'] }, 'riser_p')
    }
  })

  // The floor pantry, off the north corridor.
  const p = S.pantry
  architrave(a, f.bronze, 'z', S.x1, p.door.z0, p.door.z1, 2.3)
  door(a, g, { name: 'pantry', label: 'Floor Pantry', hinge: [S.x1, p.door.z0], dir: [0, 1], swing: [-1, 0], width: p.door.z1 - p.door.z0, height: 2.29, y: FL, leaf: f.walnut, vision: f.clearGlass, kick: x.steel, plate: x.plate('PANTRY', 'Staff only') })
  lightSwitch(a, x1 - 0.02, p.door.z0 - 0.25, FL + 1.2, -1, 0, 'Pantry lights')
  const pz0 = p.z0 + WT / 2
  const pz1 = p.z1 - WT / 2
  // The counter down the west wall: cupboards and drawers, a sink, the coffee machine, the kettle.
  const pc = new Group()
  g.add(pc)
  h.span(pc, f.walnut, x0, x0 + 0.6, FL + 0.1, FL + 0.86, pz0 + 0.62, pz1)
  h.span(pc, f.stoneTop, x0, x0 + 0.62, FL + 0.86, FL + 0.9, pz0, pz1)
  h.span(pc, f.stone, x0, x0 + 0.01, FL + 0.9, FL + 1.5, pz0, pz1)
  h.span(pc, x.steel, x0 + 0.1, x0 + 0.5, FL + 0.74, FL + 0.9, pz1 - 0.9, pz1 - 0.45)
  h.cyl(pc, 0.014, 0.014, 0.28, x.chrome, x0 + 0.06, FL + 1.04, pz1 - 0.67, 10)
  const flow = h.cyl(pc, 0.006, 0.006, 0.28, x.water, x0 + 0.18, FL + 1.02, pz1 - 0.67, 8)
  flow.visible = false
  const tap = toggle(pc, 'pantry_tap', 'Tap', false, (on) => (flow.visible = on))
  tap.position.set(x0 + 0.06, FL + 1.18, pz1 - 0.67)
  h.box(tap, 0.03, 0.02, 0.02, x.chrome, 0.02, 0, 0)
  for (let i = 0; i < 4; i++) {
    const cz = pz0 + 0.65 + i * 0.52
    if (cz + 0.5 > pz1 - 0.95 && cz < pz1 - 0.4) continue
    if (i % 2) drawer(a, pc, `pantry_drawer_${i}`, 'Drawer', [x0 + 0.3, FL + 0.74, cz + 0.25], [0.58, 0.2, 0.5], f.walnut, [1, 0], 0.4)
    cabinetDoor(a, pc, `pantry_cup_${i}`, 'Cupboard', [x0 + 0.61, FL + 0.12, cz], [0, 1], [1, 0], 0.5, i % 2 ? 0.5 : 0.7, f.walnut)
  }
  // Upper cupboards over it.
  for (let i = 0; i < 4; i++) cabinetDoor(a, pc, `pantry_upper_${i}`, 'Wall cupboard', [x0 + 0.35, FL + 1.55, pz0 + 0.65 + i * 0.6], [0, 1], [1, 0], 0.58, 0.7, f.walnut)
  h.span(pc, f.walnut, x0, x0 + 0.34, FL + 1.55, FL + 2.25, pz0 + 0.65, pz0 + 3.05)
  h.span(pc, a.lit.led, x0 + 0.25, x0 + 0.33, FL + 1.545, FL + 1.55, pz0 + 0.7, pz0 + 3.0)
  h.span(pc, x.blackGlass, x0 + 0.08, x0 + 0.45, FL + 0.9, FL + 1.32, pz0 + 0.8, pz0 + 1.15)
  const cm = toggle(pc, 'pantry_coffee', 'Coffee machine', false, () => {})
  cm.position.set(x0 + 0.455, FL + 1.22, pz0 + 0.97)
  cm.rotation.y = PI / 2
  h.box(cm, 0.03, 0.02, 0.01, x.indicator, 0, 0, 0).userData.front = true
  h.cyl(pc, 0.08, 0.09, 0.22, x.steel, x0 + 0.3, FL + 1.01, pz0 + 1.45, 20)
  info(a, pc, { title: 'Pantry counter', kind: 'Floor pantry', body: 'Where room service and the restaurant\'s waiters set up: a bean-to-cup machine, a kettle, a sink, cupboards of cups, glasses and china, drawers of cutlery and napkins.', specs: ['Bean-to-cup coffee', 'Hand-wash sink'] }, 'pantry_counter')
  // A tall fridge and an ice machine in the corner by the door; two room-service trolleys.
  const fr = new Group()
  g.add(fr)
  h.span(fr, x.steel, x0, x0 + 0.7, FL, FL + 1.95, pz0, pz0 + 0.6)
  cabinetDoor(a, fr, 'pantry_fridge', 'Fridge door', [x0 + 0.7, FL + 0.03, pz0], [0, 1], [1, 0], 0.6, 1.9, x.steel)
  h.span(fr, x.steel, x0 + 0.9, x0 + 1.5, FL, FL + 0.95, pz0, pz0 + 0.6)
  cabinetDoor(a, fr, 'pantry_ice', 'Ice machine', [x0 + 0.92, FL + 0.95, pz0 + 0.6], [1, 0], [0, 1], 0.56, 0.12, x.steel).userData.axis = 'x'
  info(a, fr, { title: 'Fridge & ice machine', kind: 'Floor pantry', body: 'Milk, cream, butter, cut fruit and soft drinks for room service; an ice-maker for the bar trays.', specs: ['400 L fridge', '45 kg/day ice'] }, 'pantry_fridge')
  for (const tz of [pz1 - 0.55, pz1 - 1.45]) {
    const t = new Group()
    g.add(t)
    h.span(t, x.linenCloth, x1 - 1.3, x1 - 0.5, FL + 0.74, FL + 0.76, tz - 0.3, tz + 0.3)
    h.span(t, x.linenCloth, x1 - 1.32, x1 - 0.48, FL + 0.4, FL + 0.74, tz - 0.31, tz - 0.3)
    for (const [wx, wz] of [[-1.25, -0.25], [-0.55, -0.25], [-1.25, 0.25], [-0.55, 0.25]]) h.cyl(t, 0.04, 0.04, 0.03, x.plastic, x1 + wx, FL + 0.04, tz + wz, 12).rotation.z = PI / 2
    h.cyl(t, 0.15, 0.13, 0.012, x.porcelain, x1 - 1.0, FL + 0.77, tz, 24)
    h.cyl(t, 0.05, 0.05, 0.15, x.steel, x1 - 0.7, FL + 0.84, tz + 0.1, 16)
  }
  info(a, { min: V(x1 - 1.35, FL, pz1 - 1.8), max: V(x1 - 0.45, FL + 0.9, pz1 - 0.2) }, { title: 'Room-service trolleys', kind: 'Floor pantry', body: 'Two trolleys laid and ready, with their hot boxes underneath, to take breakfast up in the guest lifts.', specs: [] }, 'trolleys')
  lamp(a, (x0 + x1) / 2, FL + 2.5, (pz0 + pz1) / 2, 3.0, 5.0, '#fff2e2')

  // The staff WC: accessible, its door opening out into the south corridor.
  const w = S.wc
  const wz0 = w.z0 + WT / 2
  const wz1 = w.z1 - WT / 2
  architrave(a, f.bronze, 'z', S.x0, w.door.z0, w.door.z1, 2.3)
  door(a, g, { name: 'staff_wc', label: 'Staff WC', hinge: [S.x0, w.door.z0], dir: [0, 1], swing: [-1, 0], width: w.door.z1 - w.door.z0, height: 2.29, y: FL, leaf: f.walnut, plate: x.plate('STAFF WC', 'Accessible') })
  lightSwitch(a, x0 + 0.02, w.door.z0 - 0.25, FL + 1.0, 1, 0, 'WC lights')
  for (const [ax, bx, az, bz] of [[x0, x1, wz0, wz0 + 0.012], [x0, x1, wz1 - 0.012, wz1], [x1 - 0.012, x1, wz0, wz1]]) h.span(g, f.travertine, ax, bx, FL, FL + 2.4, az, bz)
  wc(a, 'staff_wc_pan', x1 - 0.22, wz0 + 0.5)
  // Grab rails: a fixed one on the wall beside it, a hinged one on the open side.
  h.span(g, x.chrome, x1 - 0.85, x1 - 0.1, FL + 0.78, FL + 0.82, wz0 + 0.03, wz0 + 0.07)
  h.span(g, x.chrome, x1 - 0.8, x1 - 0.05, FL + 0.78, FL + 0.82, wz0 + 0.86, wz0 + 0.9)
  h.span(g, x.chrome, x1 - 0.06, x1, FL + 0.7, FL + 0.9, wz0 + 0.82, wz0 + 0.94)
  // The basin on the north wall, low enough to reach seated, a mirror, soap and a dryer.
  const bx = (x0 + x1) / 2 + 0.3
  h.span(g, f.stoneDark, bx - 0.3, bx + 0.3, FL + 0.74, FL + 0.8, wz1 - 0.48, wz1)
  h.cyl(g, 0.18, 0.15, 0.1, x.porcelain, bx, FL + 0.83, wz1 - 0.24, 24)
  h.cyl(g, 0.012, 0.012, 0.18, x.chrome, bx, FL + 0.92, wz1 - 0.05, 10)
  h.span(g, x.chrome, bx - 0.32, bx + 0.32, FL + 0.95, FL + 1.85, wz1 - 0.035, wz1 - 0.03)
  h.span(g, f.mirror, bx - 0.3, bx + 0.3, FL + 0.97, FL + 1.83, wz1 - 0.04, wz1 - 0.035)
  const soap = toggle(g, 'staff_wc_soap', 'Soap dispenser', false, () => {})
  soap.position.set(bx + 0.45, FL + 1.1, wz1 - 0.05)
  h.box(soap, 0.09, 0.16, 0.08, x.chrome, 0, 0, 0)
  const dry = toggle(g, 'staff_wc_dryer', 'Hand dryer', false, () => {})
  dry.position.set(x0 + 0.06, FL + 1.1, wz1 - 0.5)
  h.box(dry, 0.1, 0.32, 0.26, x.steel, 0, 0, 0)
  h.box(g, 0.11, 0.26, 0.24, x.plastic, x1 - 0.06, FL + 0.95, wz0 + 1.05)
  h.span(g, x.indicatorRed, x0 + 0.01, x0 + 0.03, FL + 0.2, FL + 0.25, wz0 + 0.2, wz0 + 0.3)
  info(a, { min: V(x0, FL, wz0), max: V(x1, FL + 2.4, wz1) }, { title: 'Staff WC', kind: 'G-19 · Accessible WC', body: 'An accessible WC for staff on the guest side of the floor: grab rails either side of the pan, a basin and mirror within reach of a wheelchair, soap, a hand dryer, an emergency pull cord, and a door that opens outward.', specs: ['1.5 m turning circle', 'Emergency pull cord'] }, 'staff_wc')
  lamp(a, (x0 + x1) / 2, FL + 2.5, (wz0 + wz1) / 2, 2.5, 4.5, '#fff6ea')
}
