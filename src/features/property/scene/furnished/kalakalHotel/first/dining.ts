import { Group, Vector3, type Material, type Object3D } from 'three'
import { chandelier } from '../ground/banquet'
import { cabinetDoor, door, drawer, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { architrave, downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import { canvasMat, tube, type L1 } from './parts'
import { PDR, WT } from './plan'
import { glazing } from './shell'

/*
 * The Private Dining Room (1-26): 5.0 × 4.4 m, glass to the north over the lane, its door off the
 * Private Dining foyer (1-30). Dinner for eight at one walnut table under a crystal chandelier.
 *
 *   the table       2.6 × 1.2 m in book-matched walnut, a linen runner, eight places laid for
 *                   dinner: charger, plates, three glasses, silver, a named card; candles and
 *                   low roses down the middle
 *   the walls       walnut boiserie with silk panels in bronze reveals, the room's sconces in
 *                   them; heavy drapes and a sheer at the glass, drawn by hand
 *   the service     a walnut credenza on the west wall with a stone top, a wine fridge, the
 *                   coffee service and decanters on it, a painting over it
 *   the ceiling     plaster at 3.05 m with a lit tray to 3.42 m over the table
 *
 * Chairs draw back from the table, the credenza's doors and drawers open, the drapes draw, the
 * candles light, the door swings.
 */

const PI = Math.PI

/** Walnut boiserie over a stretch of wall: stiles and rails framing silk panels, a sconce on every other stile. */
function boiserie(a: L1, axis: 'x' | 'z', at: number, from: number, to: number, facing: 1 | -1, top: number, sconces = true) {
  const { h, f, x, g } = a
  const FL = a.fl
  const sp = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Material) => {
    const [a0, a1] = [Math.min(at + facing * o0, at + facing * o1), Math.max(at + facing * o0, at + facing * o1)]
    if (axis === 'z') return h.span(g, m, a0, a1, FL + y0, FL + y1, u0, u1)
    return h.span(g, m, u0, u1, FL + y0, FL + y1, a0, a1)
  }
  sp(from, to, 0, 0.16, 0, 0.03, f.stoneDark)
  sp(from, to, 0.16, top, 0, 0.018, f.walnut)
  sp(from, to, 0.88, 0.93, 0, 0.04, f.walnut)
  sp(from, to, top - 0.1, top, 0, 0.05, f.walnut)
  const n = Math.max(1, Math.round((to - from) / 0.95))
  const w = (to - from) / n
  for (let i = 0; i < n; i++) {
    const u0 = from + i * w
    const u1 = u0 + w
    // A low fielded panel under the rail, a tall silk panel over it, each in a bronze bead.
    sp(u0 + 0.08, u1 - 0.08, 0.26, 0.8, 0.018, 0.028, f.walnut)
    sp(u0 + 0.07, u1 - 0.07, 1.02, top - 0.2, 0.018, 0.024, x.silk)
    for (const [ua, ub] of [[u0 + 0.06, u0 + 0.07], [u1 - 0.07, u1 - 0.06]]) sp(ua, ub, 1.01, top - 0.19, 0.018, 0.03, a.f.bronze)
    sp(u0 + 0.06, u1 - 0.06, 1.0, 1.01, 0.018, 0.03, a.f.bronze)
    sp(u0 + 0.06, u1 - 0.06, top - 0.2, top - 0.19, 0.018, 0.03, a.f.bronze)
    if (sconces && i % 2 === 1) {
      // A slim bronze sconce on the stile between panels: a backplate, an arm, a pleated shade.
      sp(u0 - 0.04, u0 + 0.04, 1.62, 1.82, 0.018, 0.03, x.gilt)
      const c = axis === 'z' ? [at + facing * 0.12, u0] : [u0, at + facing * 0.12]
      h.cyl(g, 0.006, 0.006, 0.1, x.gilt, c[0], FL + 1.75, c[1], 6).rotation[axis === 'z' ? 'z' : 'x'] = PI / 2
      h.cyl(g, 0.055, 0.075, 0.13, a.f.linen, c[0], FL + 1.85, c[1], 20)
      h.cyl(g, 0.05, 0.05, 0.004, a.lit.lamp, c[0], FL + 1.785, c[1], 16)
    }
  }
}

/** One place laid for dinner, facing along local −z (the diner sits at +z). */
function place(a: L1, p_: Object3D, name: string) {
  const { h, f, x } = a
  const y = 0.762
  h.cyl(p_, 0.155, 0.155, 0.008, x.gilt, 0, y + 0.004, 0, 36)
  h.cyl(p_, 0.135, 0.12, 0.012, x.porcelain, 0, y + 0.014, 0, 36)
  h.cyl(p_, 0.105, 0.1, 0.008, x.porcelain, 0, y + 0.024, 0, 32)
  // The napkin, folded on the plate, and the named card above it.
  h.soft(p_, 0.1, 0.022, 0.18, 0.008, x.linenCloth, 0, y + 0.04, 0)
  const card = h.box(p_, 0.08, 0.04, 0.002, x.plate(name, ''), 0, y + 0.02, -0.2)
  card.rotation.x = -0.3
  // Silver: two forks left, two knives and a soup spoon right, the dessert spoon and fork above.
  for (const [ox, len] of [[-0.19, 0.2], [-0.22, 0.18]] as [number, number][]) {
    h.box(p_, 0.012, 0.004, len, x.chrome, ox, y + 0.003, 0.01)
    h.box(p_, 0.022, 0.004, 0.045, x.chrome, ox, y + 0.003, -len / 2 - 0.01)
  }
  for (const [ox, len] of [[0.19, 0.22], [0.22, 0.2]] as [number, number][]) h.box(p_, 0.014, 0.004, len, x.chrome, ox, y + 0.003, 0.01)
  h.box(p_, 0.012, 0.004, 0.18, x.chrome, 0.25, y + 0.003, 0.02)
  h.cyl(p_, 0.018, 0.018, 0.004, x.chrome, 0.25, y + 0.004, -0.08, 12)
  h.box(p_, 0.16, 0.004, 0.01, x.chrome, 0, y + 0.003, -0.18)
  // The bread plate, top left, a butter knife across it.
  h.cyl(p_, 0.075, 0.07, 0.01, x.porcelain, -0.22, y + 0.005, -0.18, 24)
  h.box(p_, 0.12, 0.004, 0.012, x.chrome, -0.22, y + 0.012, -0.18).rotation.y = 0.5
  // Glasses, top right: water, red, white.
  const glass = (gx: number, gz: number, bowl: number, top: number, stem: number) => {
    h.cyl(p_, 0.035, 0.035, 0.003, f.clearGlass, gx, y + 0.002, gz, 16)
    h.cyl(p_, 0.004, 0.004, stem, f.clearGlass, gx, y + stem / 2, gz, 6)
    h.cyl(p_, top, bowl, 0.1, f.clearGlass, gx, y + stem + 0.05, gz, 18)
  }
  glass(0.12, -0.2, 0.042, 0.038, 0.09)
  glass(0.2, -0.16, 0.048, 0.036, 0.1)
  glass(0.26, -0.1, 0.038, 0.03, 0.1)
}

export function buildDining(a: L1) {
  const { h, f, p, g, x } = a
  const R = PDR
  const FL = a.fl
  const C = R.ceiling
  const xi = R.x0 + WT / 2
  const zs = R.z0 + WT / 2
  const zn = R.z1 - WT / 2
  const xg = R.x1 - 0.1
  const T = { x: 11.85, z: 17.25, L: 2.6, W: 1.2 }

  /* --- the shell --- */
  floor(a, f.floor, R)
  h.span(g, f.floorInlay, T.x - 1.75, T.x + 1.75, FL - 0.005, FL + 0.0015, T.z - 1.38, T.z - 1.32)
  h.span(g, f.floorInlay, T.x - 1.75, T.x + 1.75, FL - 0.005, FL + 0.0015, T.z + 1.32, T.z + 1.38)
  // A rug under the table, chairs drawn out stay on it.
  h.span(g, f.rugHall, T.x - 1.65, T.x + 1.65, FL, FL + 0.01, T.z - 1.3, T.z + 1.3)
  wallZ(a, f.plaster, R.x0, R.z0, R.z1)
  wallX(a, f.plaster, R.z0, R.x0, R.x1)
  wallX(a, f.plaster, R.z1, R.x0, R.x1, [[R.door.x0, R.door.x1, 2.4]])
  architrave(a, f.walnut, 'x', R.z1, R.door.x0, R.door.x1, 2.4)
  glazing(a, 'z', R.x1 - 0.02, R.z0 + 0.08, R.z1 - 0.08, -1, C, f.bronze)
  boiserie(a, 'z', xi, zs, zn, 1, C)
  boiserie(a, 'x', zs, xi, xg - 0.35, 1, C)
  boiserie(a, 'x', zn, R.door.x1 + 0.12, xg - 0.35, -1, C)
  boiserie(a, 'x', zn, xi, R.door.x0 - 0.1, -1, C, false)

  /* --- the door from the foyer --- */
  door(a, g, { name: 'pdr', label: 'Private dining', hinge: [R.door.x0, R.z1], dir: [1, 0], swing: [0, -1], width: R.door.x1 - R.door.x0, height: 2.39, y: FL, leaf: f.walnut, handle: f.brass, t: 0.05 })
  h.box(g, 0.5, 0.12, 0.006, x.plate('PRIVATE DINING', 'The Terrace Room'), R.door.x0 + 0.55 + 0.9, FL + 1.62, R.z1 + WT / 2 + 0.006)
  lightSwitch(a, R.door.x1 + 0.25, zn - 0.03, FL + 1.2, 0, -1, 'Dining room lights')

  /* --- the ceiling: plaster, a lit tray over the table, the chandelier hung in it --- */
  const tray = rectPts(T.x - 1.55, T.x + 1.55, T.z - 1.05, T.z + 1.05)
  h.plate(g, rectPts(R.x0, R.x1, R.z0, R.z1), [tray], FL + C, f.soffit)
  h.ribbon(g, tray, FL + C - 0.005, FL + R.tray, f.soffit)
  h.ribbon(g, rectPts(T.x - 1.5, T.x + 1.5, T.z - 1.0, T.z + 1.0), FL + C + 0.04, FL + C + 0.06, a.lit.led)
  h.ribbon(g, rectPts(T.x - 1.5, T.x + 1.5, T.z - 1.0, T.z + 1.0), FL + C + 0.06, FL + C + 0.1, f.soffit)
  h.plate(g, tray, [], FL + R.tray, f.soffitField)
  // A crown moulding round the room.
  h.ribbon(g, rectPts(xi + 0.02, xg - 0.02, zs + 0.02, zn - 0.02), FL + C - 0.09, FL + C, f.ceiling)
  chandelier(a, T.x, T.z, FL + R.tray, 0.78)
  for (const [dx, dz] of [[10.0, 15.6], [10.0, 18.9], [13.7, 15.6], [13.7, 18.9]] as [number, number][]) downlight(a, dx, dz, FL + C)

  /* --- the table --- */
  const t = h.at(T.x, T.z, 0, FL)
  h.soft(t, T.L, 0.045, T.W, 0.02, f.walnut, 0, 0.735, 0)
  h.span(t, f.walnut, -T.L / 2 + 0.12, T.L / 2 - 0.12, 0.62, 0.712, -T.W / 2 + 0.1, T.W / 2 - 0.1)
  for (const s of [-1, 1]) {
    // Two pedestals: a fluted walnut column on a bronze-shod plinth.
    h.cyl(t, 0.13, 0.16, 0.58, f.walnut, s * 0.78, 0.34, 0, 20)
    h.span(t, f.walnut, s * 0.78 - 0.18, s * 0.78 + 0.18, 0, 0.06, -0.42, 0.42)
    h.span(t, f.bronze, s * 0.78 - 0.185, s * 0.78 + 0.185, 0, 0.012, -0.425, 0.425)
  }
  h.span(t, x.linenCloth, -T.L / 2 + 0.05, T.L / 2 - 0.05, 0.758, 0.761, -0.2, 0.2)
  // Eight places, four a side.
  const names = ['Mr Mehta', 'Ms Rao', 'Dr Iyer', 'Mrs Kapoor', 'Mr Shah', 'Ms Das', 'Mr Nair', 'Mrs Sen']
  const seatX = [-0.96, -0.32, 0.32, 0.96]
  seatX.forEach((sx, i) => {
    for (const s of [-1, 1]) {
      const pg = new Group()
      pg.position.set(sx, 0, s * 0.38)
      pg.rotation.y = s > 0 ? 0 : PI
      t.add(pg)
      place(a, pg, names[i * 2 + (s > 0 ? 0 : 1)])
    }
  })
  // The centrepiece: low roses in silver bowls, candles in hurricane glasses, lit when asked.
  const flames: Object3D[] = []
  for (const cxp of [-0.75, 0, 0.75]) {
    h.cyl(t, 0.11, 0.08, 0.08, x.chrome, cxp, 0.8, 0, 24)
    for (let k = 0; k < 9; k++) {
      const ang = (k / 9) * PI * 2
      const r = k === 8 ? 0 : 0.065
      h.bead(t, 0.03, k % 3 ? x.rose : x.roseBlush, cxp + Math.cos(ang) * r, 0.86 + (k === 8 ? 0.02 : 0), Math.sin(ang) * r)
    }
    for (let k = 0; k < 6; k++) h.bead(t, 0.022, f.leaf, cxp + Math.cos(k) * 0.1, 0.83, Math.sin(k) * 0.1)
  }
  for (const cxp of [-0.38, 0.38]) {
    h.cyl(t, 0.05, 0.05, 0.004, x.chrome, cxp, 0.764, 0, 16)
    h.cyl(t, 0.022, 0.022, 0.14, p.wax, cxp, 0.836, 0, 12)
    h.cyl(t, 0.055, 0.05, 0.24, f.clearGlass, cxp, 0.886, 0, 20)
    const fl = h.cyl(t, 0.004, 0.008, 0.025, p.flame, cxp, 0.92, 0, 6)
    fl.visible = false
    flames.push(fl)
  }
  const candles = toggle(t, 'pdr_candles', 'Candles', false, (on) => flames.forEach((o) => (o.visible = on)))
  candles.position.set(0, 0.85, 0)
  h.box(candles, 0.9, 0.18, 0.12, f.clearGlass, 0, 0, 0).visible = false
  info(a, { min: new Vector3(T.x - T.L / 2, FL, T.z - T.W / 2), max: new Vector3(T.x + T.L / 2, FL + 0.78, T.z + T.W / 2) }, {
    title: 'Dining table for eight', kind: 'Private dining · Table',
    body: 'A 2.6 m table in book-matched walnut on two fluted pedestals, laid for dinner: gilt chargers, bone china, three glasses a place (water, red, white), sterling silver, linen, named place cards, and down its centre low garden roses in silver bowls and candles in hurricane glasses (tap them to light).',
    specs: ['2.6 × 1.2 m, seats 8 (10 with the leaf)', 'Bone china, crystal, sterling silver', 'Set by the butler before each booking'],
    choices: { label: 'Menu', options: ['Chef’s tasting · 7 courses', 'Coastal seafood · 5 courses', 'Vegetarian garden · 6 courses', 'Business lunch · 3 courses'] },
    action: { label: 'Reserve', run: (c) => `Reserved for eight: ${c ?? 'Chef’s tasting · 7 courses'}. Your butler will call to confirm wines and dietary needs.` },
  }, 'table')

  // The chairs: walnut frames, ivory bouclé, each draws back from the table when tapped.
  seatX.forEach((sx, i) => {
    for (const s of [-1, 1]) {
      const cg = new Group()
      cg.name = `drawer_hotel_pdr_chair_${i}_${s}`
      cg.userData.label = 'Dining chair'
      cg.userData.slide = [0, 0, s * 0.35]
      cg.position.set(T.x + sx, FL, T.z + s * 0.78)
      g.add(cg)
      const c = new Group()
      c.rotation.y = s > 0 ? 0 : PI
      cg.add(c)
      h.soft(c, 0.5, 0.1, 0.5, 0.04, f.boucle, 0, 0.47, 0)
      const back = h.soft(c, 0.46, 0.56, 0.08, 0.04, f.boucle, 0, 0.83, 0.25)
      back.rotation.x = 0.09
      h.span(c, f.walnut, -0.24, 0.24, 0.38, 0.42, -0.23, 0.23)
      for (const sx2 of [-1, 1]) {
        tube(c, [sx2 * 0.21, 0, -0.21], [sx2 * 0.22, 0.4, -0.21], 0.016, f.walnut, 8)
        tube(c, [sx2 * 0.21, 0, 0.25], [sx2 * 0.22, 1.1, 0.29], 0.017, f.walnut, 8)
      }
      tube(c, [-0.22, 1.1, 0.29], [0.22, 1.1, 0.29], 0.017, f.walnut, 8)
    }
  })

  /* --- the drapes: a sheer across the glass, heavy silk either side that draws over it --- */
  h.span(g, f.bronze, xg - 0.12, xg - 0.08, FL + C - 0.1, FL + C - 0.06, zs + 0.02, zn - 0.02)
  h.drapeZ(g, xg - 0.06, zs + 0.7, zn - 0.7, FL + 0.01, FL + C - 0.1, 10, 0.03, f.sheer)
  for (const [i, z0, dir] of [[0, zs + 0.03, 1], [1, zn - 0.73, -1]] as [number, number, number][]) {
    const dg = new Group()
    dg.name = `drawer_hotel_pdr_drape_${i}`
    dg.userData.label = 'Curtain'
    dg.userData.slide = [0, 0, dir * 1.35]
    g.add(dg)
    h.drapeZ(dg, xg - 0.16, z0, z0 + 0.7, FL + 0.01, FL + C - 0.1, 6, 0.06, f.drape)
  }

  /* --- the credenza on the west wall: service, a wine fridge, the coffee service --- */
  const cr = { z0: 15.75, z1: 18.15, d: 0.5 }
  const x1 = xi + cr.d
  h.span(g, p.black, xi, x1 - 0.06, FL, FL + 0.08, cr.z0 + 0.05, cr.z1 - 0.05)
  h.span(g, f.walnut, xi, x1, FL + 0.08, FL + 0.12, cr.z0, cr.z1)
  h.span(g, f.walnut, xi, x1, FL + 0.86, FL + 0.88, cr.z0, cr.z1)
  h.span(g, f.stoneTop, xi, x1 + 0.02, FL + 0.88, FL + 0.91, cr.z0 - 0.02, cr.z1 + 0.02)
  const bays = 4
  const bw = (cr.z1 - cr.z0) / bays
  for (let i = 0; i <= bays; i++) h.span(g, f.walnut, xi, x1, FL + 0.12, FL + 0.86, cr.z0 + i * bw - 0.012, cr.z0 + i * bw + 0.012)
  for (let i = 0; i < bays; i++) {
    const b0 = cr.z0 + i * bw + 0.012
    const b1 = b0 + bw - 0.024
    // The top of each bay a drawer of linen and silver; under it a door (the third a glazed wine fridge).
    const dr = drawer(a, g, `pdr_credenza_${i}`, 'Drawer', [x1 - 0.22, FL + 0.78, (b0 + b1) / 2], [b1 - b0 - 0.006, 0.14, 0.42], f.walnut, [1, 0], 0.3)
    h.box(dr, 0.01, 0.012, 0.16, f.brass, 0.225, 0.0, 0)
    if (i === 2) {
      h.span(g, p.black, xi + 0.02, x1 - 0.03, FL + 0.13, FL + 0.7, b0, b1)
      h.span(g, a.lit.led, x1 - 0.05, x1 - 0.045, FL + 0.66, FL + 0.69, b0 + 0.02, b1 - 0.02)
      for (const yy of [0.22, 0.38, 0.54]) {
        h.span(g, x.chrome, xi + 0.04, x1 - 0.06, FL + yy - 0.06, FL + yy - 0.055, b0 + 0.02, b1 - 0.02)
        for (let k = 0; k < 6; k++) {
          const bt = h.cyl(g, 0.036, 0.036, 0.3, f.bottle, xi + 0.22, FL + yy, b0 + 0.06 + k * 0.08, 10)
          bt.rotation.z = PI / 2
        }
      }
      cabinetDoor(a, g, 'pdr_wine', 'Wine fridge', [x1 + 0.004, FL + 0.13, b1], [0, -1], [1, 0], b1 - b0, 0.56, a.x.glassPartition)
    } else cabinetDoor(a, g, `pdr_credenza_door_${i}`, 'Cupboard', [x1 + 0.004, FL + 0.13, i % 2 ? b1 : b0], [0, i % 2 ? -1 : 1], [1, 0], b1 - b0, 0.56, f.walnut)
  }
  // On it: the coffee service on a silver tray, decanters, a pair of lamps, a stack of plates.
  const ct = FL + 0.91
  h.span(g, x.chrome, xi + 0.1, xi + 0.42, ct, ct + 0.012, 16.0, 16.55)
  h.cyl(g, 0.06, 0.07, 0.2, x.chrome, xi + 0.22, ct + 0.11, 16.15, 18)
  h.cyl(g, 0.012, 0.012, 0.09, x.chrome, xi + 0.3, ct + 0.13, 16.15, 6).rotation.z = -0.8
  for (let i = 0; i < 4; i++) h.cyl(g, 0.035, 0.03, 0.06, x.porcelain, xi + 0.32, ct + 0.042, 16.3 + i * 0.065, 14)
  for (const [dz, col] of [[16.95, x.coffee], [17.15, x.water]] as [number, Material][]) {
    h.cyl(g, 0.07, 0.07, 0.17, f.clearGlass, xi + 0.25, ct + 0.085, dz, 20)
    h.cyl(g, 0.065, 0.065, 0.1, col, xi + 0.25, ct + 0.055, dz, 18)
    h.cyl(g, 0.016, 0.022, 0.09, f.clearGlass, xi + 0.25, ct + 0.215, dz, 10)
    h.sphere(g, 0.026, f.clearGlass, xi + 0.25, ct + 0.27, dz)
  }
  for (let i = 0; i < 6; i++) h.cyl(g, 0.13, 0.12, 0.012, x.porcelain, xi + 0.25, ct + 0.008 + i * 0.013, 17.6, 28)
  for (const lz of [cr.z0 + 0.2, cr.z1 - 0.2]) {
    h.cyl(g, 0.06, 0.08, 0.03, f.bronze, xi + 0.26, ct + 0.015, lz, 18)
    h.cyl(g, 0.015, 0.015, 0.4, f.bronze, xi + 0.26, ct + 0.22, lz, 8)
    h.cyl(g, 0.12, 0.16, 0.2, f.linen, xi + 0.26, ct + 0.5, lz, 24)
    h.cyl(g, 0.11, 0.11, 0.004, a.lit.lamp, xi + 0.26, ct + 0.405, lz, 18)
  }
  info(a, { min: new Vector3(xi, FL, cr.z0), max: new Vector3(x1 + 0.03, FL + 1.45, cr.z1) }, {
    title: 'Service credenza', kind: 'Private dining · Service',
    body: 'A walnut credenza with a Nero Marquina top, the butler’s station: drawers of linen and silver (open them), cupboards of spare china, a glazed wine fridge at 12 °C holding the evening’s wines, and on top the coffee service, decanters and the next course’s plates.',
    specs: ['2.4 m, four bays', 'Dual-zone wine fridge, 18 bottles', 'Coffee, tea and digestif service'],
  }, 'credenza')

  // The painting over it, lit.
  const art = canvasMat(512, 320, (c, w, hh) => {
    const sky = c.createLinearGradient(0, 0, 0, hh)
    sky.addColorStop(0, '#c9b79a')
    sky.addColorStop(0.55, '#e7d8bd')
    sky.addColorStop(1, '#8c7a5e')
    c.fillStyle = sky
    c.fillRect(0, 0, w, hh)
    c.fillStyle = 'rgba(70,82,74,.85)'
    c.beginPath()
    c.moveTo(0, hh * 0.7)
    for (let i = 0; i <= 30; i++) c.lineTo((i / 30) * w, hh * (0.62 - 0.08 * Math.sin(i * 0.45) - 0.04 * Math.sin(i * 1.3)))
    c.lineTo(w, hh)
    c.lineTo(0, hh)
    c.fill()
    c.fillStyle = 'rgba(48,56,52,.9)'
    c.beginPath()
    c.moveTo(0, hh * 0.85)
    for (let i = 0; i <= 30; i++) c.lineTo((i / 30) * w, hh * (0.78 - 0.05 * Math.sin(i * 0.7 + 1)))
    c.lineTo(w, hh)
    c.lineTo(0, hh)
    c.fill()
    c.fillStyle = 'rgba(240,226,196,.8)'
    c.beginPath()
    c.arc(w * 0.68, hh * 0.3, hh * 0.07, 0, PI * 2)
    c.fill()
  }, { roughness: 0.85 })
  const pz = (cr.z0 + cr.z1) / 2
  for (const [z0, z1, y0, y1] of [[pz - 0.86, pz + 0.86, 1.3, 1.35], [pz - 0.86, pz + 0.86, 2.4, 2.45], [pz - 0.86, pz - 0.81, 1.3, 2.45], [pz + 0.81, pz + 0.86, 1.3, 2.45]])
    h.span(g, x.gilt, xi + 0.02, xi + 0.07, FL + y0, FL + y1, z0, z1)
  const pic = h.box(g, 1.62, 1.05, 0.004, art, xi + 0.04, FL + 1.875, pz)
  pic.rotation.y = PI / 2
  h.span(g, f.brass, xi + 0.04, xi + 0.16, FL + 2.53, FL + 2.56, pz - 0.3, pz + 0.3)
  h.span(g, a.lit.lamp, xi + 0.06, xi + 0.15, FL + 2.528, FL + 2.53, pz - 0.28, pz + 0.28)
  info(a, pic, { title: 'Evening, Western Ghats', kind: 'Private dining · Art', body: 'Oil on linen in a water-gilt frame: the hills behind the hotel at dusk, commissioned for the room.', specs: ['1.6 × 1.0 m'] }, 'painting')

  // A tall plant in the corner by the glass, and a pair of chairs for aperitifs there.
  h.cyl(g, 0.22, 0.18, 0.5, f.ceramicDark, xg - 0.4, FL + 0.25, zs + 0.95, 24)
  h.tree(g, xg - 0.4, zs + 0.95, 1.9, 3)

  /* --- light --- */
  lamp(a, T.x, FL + 2.45, T.z, 3.6, 6.0, '#ffe2bd')
  lamp(a, 10.2, FL + 2.3, 17.0, 2.0, 4.5, '#ffd9a8')
  lamp(a, 13.6, FL + 2.3, 17.2, 2.0, 4.5, '#ffd9a8')
}
