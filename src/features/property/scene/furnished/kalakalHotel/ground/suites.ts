import { CylinderGeometry, Group, Mesh, Vector3, type Material } from 'three'
import { arcRing, rectPts } from '../lobby/parts'
import { chandelier } from './banquet'
import { cabinetDoor, door, doublePair, drawer, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { BAND, BRIDAL, FL, WINE, WT } from './plan'
import { architrave, floor, panelWall, wallX, wallZ } from './shell'
import { wc } from './washrooms'

/*
 * The two premium rooms of the south band, both serving the ballroom and its guests:
 *
 *   Bridal Suite & VIP Green Room   across the service corridor from the ballroom's service
 *                                   doors, so a bride, a performer or a keynote speaker goes
 *                                   straight to the stage unseen. Three make-up stations under
 *                                   lit mirrors, a dressing platform before a three-way mirror,
 *                                   a gown rail, a lounge, a private powder room.
 *   Wine Cellar & Tasting Room      a glass-walled climate cellar of racked bottles behind a
 *                                   tasting table for ten under three pendants, the sommelier's
 *                                   counter with its wine fridge, walnut-panelled walls.
 */

const PI = Math.PI
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const X0 = BAND.x0 + 0.075
const X1 = BAND.x1 - WT / 2

/** A lit ceiling tray, recessed 0.15 m, its cove glowing. */
function tray(a: Area, r: { x0: number; x1: number; z0: number; z1: number }, outer: { x0: number; x1: number; z0: number; z1: number }, y: number) {
  const { h, f, g } = a
  const hole = rectPts(r.x0, r.x1, r.z0, r.z1)
  h.plate(g, rectPts(outer.x0, outer.x1, outer.z0, outer.z1), [hole], y, f.soffit)
  h.ribbon(g, hole, y - 0.02, y + 0.15, a.lit.led)
  h.plate(g, hole, [], y + 0.15, f.soffitField)
}

/* ---------- the bridal suite ---------- */

export function buildBridal(a: Area) {
  const { h, f, x, g } = a
  const R = BRIDAL
  const z0 = R.z0 + WT / 2
  const z1 = R.z1 - WT / 2
  const ceil = FL + R.ceiling
  floor(a, f.floor, { x0: X0, x1: X1, z0, z1 })
  h.span(g, f.rugLounge, X0 + 0.4, X1 - 0.4, FL, FL + 0.012, z0 + 0.4, z1 - 0.4)
  architrave(a, f.bronze, 'z', BAND.x1, R.door.z0, R.door.z1, 2.5)
  doublePair(a, g, { name: 'bridal', label: 'Bridal Suite & Green Room', hinge: [BAND.x1, R.door.z0], dir: [0, 1], swing: [-1, 0], width: R.door.z1 - R.door.z0, height: 2.49, y: FL, leaf: f.walnut, plate: x.plate('BRIDAL SUITE', 'VIP Green Room') })
  // Silk-panelled walls, the ceiling's lit tray and its chandelier.
  const pw = { ceil: R.ceiling - 0.05 }
  // (not behind the make-up stations, whose mirrors stand on the wall itself)
  panelWall(a, 'x', z0, X0 + 2.0, X1, 1, [[X0 + 2.0, X1 - 0.9]], pw.ceil)
  panelWall(a, 'x', z1, X0, X1, -1, [], pw.ceil)
  panelWall(a, 'z', X1 - 0.012, z0, z1, -1, [[R.door.z0 - 0.3, R.door.z1 + 0.3]], pw.ceil)
  panelWall(a, 'z', X0, z0 + 2.0, z1, 1, [], pw.ceil)
  tray(a, { x0: X0 + 1.2, x1: X1 - 1.2, z0: z0 + 1.1, z1: z1 - 1.1 }, { x0: X0, x1: X1, z0, z1 }, ceil)
  chandelier(a, (X0 + X1) / 2, (z0 + z1) / 2, ceil + 0.15, 0.75)

  // The private powder room in the far corner: its walls, its door, a WC, a basin, a mirror.
  const pr = { x1: X0 + 2.0, z1: z0 + 2.0 }
  wallX(a, f.plaster, pr.z1, X0, pr.x1)
  wallZ(a, f.plaster, pr.x1, z0, pr.z1, [[z0 + 0.5, z0 + 1.35, 2.2]])
  architrave(a, f.bronze, 'z', pr.x1, z0 + 0.5, z0 + 1.35, 2.2)
  door(a, g, { name: 'bridal_powder', label: 'Powder room', hinge: [pr.x1, z0 + 0.5], dir: [0, 1], swing: [-1, 0], width: 0.85, height: 2.19, y: FL, leaf: f.walnut })
  h.span(g, f.stone, X0, pr.x1 - WT / 2, FL, ceil - 0.2, z0, z0 + 0.02)
  h.span(g, f.stone, X0, X0 + 0.02, FL, ceil - 0.2, z0, pr.z1 - WT / 2)
  wc(a, 'bridal_wc', X0 + 0.22, pr.z1 - 0.6, 1)
  a.h.span(g, f.stone, X0, X0 + 0.22, FL, FL + 1.05, pr.z1 - 1.0, pr.z1 - 0.2)
  h.span(g, f.stoneDark, X0 + 0.5, X0 + 1.4, FL + 0.82, FL + 0.86, z0, z0 + 0.45)
  h.cyl(g, 0.16, 0.13, 0.02, x.porcelain, X0 + 0.95, FL + 0.865, z0 + 0.23, 28)
  h.span(g, f.mirror, X0 + 0.55, X0 + 1.35, FL + 1.1, FL + 2.0, z0 + 0.02, z0 + 0.03)
  lamp(a, X0 + 1.0, FL + 2.4, z0 + 1.0, 1.6, 3.0, '#fff0dc')

  // Three make-up stations along the south wall, each under a mirror ringed with bulbs.
  for (let i = 0; i < 3; i++) {
    const cx = pr.x1 + 0.95 + i * 1.85
    const station = new Group()
    g.add(station)
    h.span(station, f.walnut, cx - 0.8, cx + 0.8, FL + 0.08, FL + 0.74, z0, z0 + 0.5)
    h.span(station, f.stoneTop, cx - 0.82, cx + 0.82, FL + 0.74, FL + 0.78, z0, z0 + 0.52)
    drawer(a, station, `bridal_vanity_${i}`, 'Vanity drawer', [cx, FL + 0.62, z0 + 0.25], [1.0, 0.18, 0.46], f.walnut, [0, 1], 0.32)
    h.span(station, f.mirror, cx - 0.55, cx + 0.55, FL + 1.0, FL + 1.95, z0 + 0.015, z0 + 0.025)
    h.span(station, f.bronze, cx - 0.6, cx + 0.6, FL + 0.95, FL + 2.0, z0, z0 + 0.015)
    // The bulbs round its mirror, which switch on and off together.
    const on = new Group()
    const off = new Group()
    station.add(on, off)
    for (let k = 0; k < 14; k++) {
      const t = k / 13
      const [bx, by] = k < 5 ? [cx - 0.6, FL + 1.05 + t * 2.6 * 0.9] : k < 10 ? [cx + 0.6, FL + 1.05 + (t - 5 / 13) * 2.6 * 0.9] : [cx - 0.42 + (k - 10) * 0.28, FL + 2.02]
      h.sphere(on, 0.03, a.lit.lamp, bx, Math.min(by, FL + 2.0), z0 + 0.04)
      h.sphere(off, 0.03, x.ivory, bx, Math.min(by, FL + 2.0), z0 + 0.04)
    }
    off.visible = false
    const sw = toggle(station, `bridal_mirror_${i}`, 'Mirror lights', true, (lit) => {
      on.visible = lit
      off.visible = !lit
    })
    sw.position.set(cx + 0.7, FL + 1.1, z0 + 0.03)
    h.box(sw, 0.04, 0.06, 0.012, f.brass, 0, 0, 0).userData.front = true
    // Brushes, a palette and perfume on the counter; a velvet stool before it.
    for (let k = 0; k < 5; k++) h.cyl(station, 0.012, 0.015, 0.14, k % 2 ? f.brass : x.blackGlass, cx - 0.5 + k * 0.05, FL + 0.85, z0 + 0.12, 8)
    h.span(station, x.blackGlass, cx - 0.1, cx + 0.15, FL + 0.78, FL + 0.795, z0 + 0.2, z0 + 0.35)
    h.cyl(station, 0.03, 0.035, 0.1, f.clearGlass, cx + 0.45, FL + 0.83, z0 + 0.15, 12)
    h.cyl(station, 0.21, 0.21, 0.12, x.ivory, cx, FL + 0.48, z0 + 0.85, 32)
    h.roll(station, cx, z0 + 0.85, FL + 0.48, 0.21, 0.03, -PI, PI, x.ivory, 32)
    for (const [lx, lz] of [[0.14, 0.14], [-0.14, 0.14], [0.14, -0.14], [-0.14, -0.14]]) h.cyl(station, 0.012, 0.009, 0.42, x.gilt, cx + lx, FL + 0.21, z0 + 0.85 + lz, 8)
    if (i === 1) info(a, station, { title: 'Make-up stations', kind: 'Bridal suite · Vanity', body: 'Three stations for the bride\'s hair and make-up team, each under a mirror ringed with daylight-balanced bulbs that switch on and off, with drawers, a stone counter and a velvet stool.', specs: ['3 stations, 1.6 m each', 'Daylight-balanced mirror bulbs'] }, 'vanity')
  }

  // The dressing platform before a three-way mirror, and the gown rail beside it.
  const dp = { x: X0 + 1.15, z: z0 + 3.4 }
  h.cyl(g, 0.7, 0.72, 0.15, x.ivory, dp.x, FL + 0.075, dp.z, 48)
  h.ring(g, dp.x, dp.z, FL + 0.15, 0.7, 0.012, x.gilt, 48)
  for (const [dz, ry] of [[-0.75, 0.55], [0, 0], [0.75, -0.55]]) {
    const m = new Group()
    m.position.set(X0 + 0.12, FL, dp.z + dz)
    m.rotation.y = ry
    g.add(m)
    h.box(m, 0.05, 2.1, 0.7, x.gilt, 0, 1.15, 0)
    h.box(m, 0.012, 2.0, 0.62, f.mirror, 0.03, 1.15, 0)
  }
  // The gown on its dress form, and garment bags on a brass rail.
  const gown = new Group()
  gown.position.set(dp.x + 0.05, FL + 0.15, dp.z)
  g.add(gown)
  // A full skirt falling in soft folds from the waist to a short train, a fitted bodice, a sash.
  const skirt = new Mesh(new CylinderGeometry(0.15, 0.6, 1.05, 48, 1, true), x.linenCloth)
  skirt.position.set(0.05, 0.52, 0)
  gown.add(skirt)
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * PI * 2
    const fold = new Mesh(new CylinderGeometry(0.008, 0.045, 1.0, 6), x.linenCloth)
    // Lying on the skirt's flare: each fold leans in at the waist, out at the hem.
    const lean = Math.atan2(0.45, 1.05)
    fold.position.set(0.05 + Math.cos(t) * 0.37, 0.52, Math.sin(t) * 0.37)
    fold.rotation.set(-Math.sin(t) * lean, 0, Math.cos(t) * lean)
    gown.add(fold)
  }
  h.soft(gown, 0.6, 0.02, 0.9, 0.01, x.linenCloth, 0.55, 0.01, 0)
  h.soft(gown, 0.26, 0.36, 0.18, 0.06, x.ivory, 0, 1.2, 0)
  h.cyl(gown, 0.13, 0.13, 0.05, x.gilt, 0, 1.06, 0, 24)
  h.cyl(gown, 0.015, 0.015, 0.25, f.bronze, 0, 1.5, 0, 8)
  h.cyl(gown, 0.07, 0.07, 0.03, f.bronze, 0, 1.63, 0, 12)
  info(a, { min: V(X0, FL, dp.z - 1.0), max: V(dp.x + 0.8, FL + 2.2, dp.z + 1.0) }, { title: 'Dressing platform', kind: 'Bridal suite · Dressing', body: 'A round ivory platform before a three-way gilt mirror, where the gown is fitted and the train laid out, with the dress form beside it.', specs: ['1.4 m platform', 'Three-way mirror, 2.1 m'] }, 'platform')
  const rz = z1 - 0.3
  for (const rx of [X0 + 0.3, X0 + 2.6]) h.cyl(g, 0.015, 0.015, 1.8, f.brass, rx, FL + 0.9, rz, 10)
  h.cyl(g, 0.014, 0.014, 2.3, f.brass, X0 + 1.45, FL + 1.8, rz, 10).rotation.z = PI / 2
  for (let i = 0; i < 6; i++) h.soft(g, 0.06, 1.35, 0.5, 0.02, i % 2 ? x.ivory : f.linen, X0 + 0.5 + i * 0.36, FL + 1.1, rz)
  // The lounge: a sofa against the north wall, two armchairs facing it, a table between.
  const lz = z1 - 0.48
  const lx = X1 - 2.3
  h.soft(g, 2.2, 0.42, 0.85, 0.06, x.ivory, lx, FL + 0.3, lz)
  h.soft(g, 2.2, 0.55, 0.2, 0.08, x.ivory, lx, FL + 0.68, lz + 0.32)
  for (const s of [-1, 1]) h.soft(g, 0.18, 0.55, 0.85, 0.06, x.ivory, lx + s * 1.1, FL + 0.45, lz)
  for (const s of [-1, 1]) {
    const c = new Group()
    c.position.set(lx + s * 0.6, FL, lz - 1.6)
    g.add(c)
    h.solid(c, arcRing(0, 0, 0.27, 0.34, -1.9, 1.9, 16), 0.08, 0.78, x.silk, 0.03)
    h.cyl(c, 0.3, 0.3, 0.1, x.ivory, 0, 0.44, 0, 32)
    c.rotation.y = PI / 2
  }
  h.cyl(g, 0.45, 0.45, 0.04, f.stoneTop, lx, FL + 0.42, lz - 0.85, 40)
  h.cyl(g, 0.06, 0.08, 0.4, x.gilt, lx, FL + 0.2, lz - 0.85, 16)
  // A champagne bucket and flutes on the table, flowers.
  h.cyl(g, 0.1, 0.08, 0.22, f.brass, lx - 0.2, FL + 0.55, lz - 0.85, 20)
  h.cyl(g, 0.035, 0.03, 0.3, x.blackGlass, lx - 0.2, FL + 0.7, lz - 0.85, 10)
  for (const k of [0, 1]) h.cyl(g, 0.022, 0.018, 0.22, f.clearGlass, lx + 0.15 + k * 0.08, FL + 0.55, lz - 0.8, 10)
  h.orchid(g, lx + 0.25, lz - 1.0, FL + 0.44, 0.9)
  info(a, { min: V(lx - 1.3, FL, lz - 2.0), max: V(lx + 1.3, FL + 1.0, lz + 0.5) }, { title: 'Green room lounge', kind: 'Bridal suite · Lounge', body: 'Where the bridal party waits for its cue, or a speaker reviews notes before going on: an ivory sofa and two silk tub chairs, with champagne on ice.', specs: ['Seats 4', 'Straight across the service corridor to the ballroom'] }, 'lounge')

  lightSwitch(a, X1 - 0.02, R.door.z0 - 0.3, FL + 1.2, -1, 0, 'Suite lights')
  lamp(a, X1 - 2.3, FL + 2.5, lz - 1.0, 4.0, 6.0, '#ffe4c4')
  lamp(a, (X0 + X1) / 2, FL + 2.5, z0 + 1.0, 4.5, 6.0, '#fff1de')
  lamp(a, X0 + 1.4, FL + 2.5, dp.z, 3.5, 5.0, '#fff1de')
}

/* ---------- the wine cellar and tasting room ---------- */

/** A wall of wine racked on its side, bottle bases out, `cols` across and `rows` up. */
function rack(a: Area, axis: 'x' | 'z', at: number, from: number, to: number, facing: 1 | -1, y0: number, y1: number) {
  const { h, f, x, g } = a
  const d = 0.34
  const box = (u0: number, u1: number, ya: number, yb: number, o0: number, o1: number, m: Material) => {
    const [p0, p1] = [at + facing * o0, at + facing * o1].sort((p, q) => p - q)
    if (axis === 'z') h.span(g, m, p0, p1, ya, yb, u0, u1)
    else h.span(g, m, u0, u1, ya, yb, p0, p1)
  }
  box(from, to, y0, y1, 0, 0.02, f.walnut)
  const cols = Math.floor((to - from) / 0.11)
  const rows = Math.floor((y1 - y0) / 0.11)
  for (let r = 0; r <= rows; r += 4) box(from, to, y0 + r * 0.11, y0 + r * 0.11 + 0.015, 0, d, f.walnut)
  for (let c = 0; c <= cols; c += 6) box(from + c * 0.11, from + c * 0.11 + 0.015, y0, y1, 0, d, f.walnut)
  const glassTones = [f.bottle, x.blackGlass, f.bottle, f.bronze]
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if ((r * 7 + c * 3) % 11 === 0) continue
    const u = from + 0.055 + c * 0.11
    const y = y0 + 0.055 + r * 0.11
    const m = new Mesh(BOTTLE, glassTones[(r + c * 2) % 4])
    if (axis === 'z') m.position.set(at + facing * (d - 0.05), y, u)
    else m.position.set(u, y, at + facing * (d - 0.05))
    m.rotation.set(axis === 'x' ? PI / 2 : 0, 0, axis === 'z' ? PI / 2 : 0)
    g.add(m)
  }
  box(from, to, y1, y1 + 0.02, 0, d, a.lit.led)
}
const BOTTLE = new CylinderGeometry(0.037, 0.037, 0.1, 10)

export function buildWine(a: Area) {
  const { h, f, x, g } = a
  const R = WINE
  const z0 = R.z0 + WT / 2
  const z1 = R.z1 - WT / 2
  const ceil = FL + R.ceiling
  const gx = R.glass
  floor(a, f.floorInlay, { x0: X0, x1: X1, z0, z1 })
  architrave(a, f.bronze, 'z', BAND.x1, R.door.z0, R.door.z1, 2.4)
  door(a, g, { name: 'wine', label: 'Wine Cellar & Tasting Room', hinge: [BAND.x1, R.door.z0], dir: [0, 1], swing: [-1, 0], width: R.door.z1 - R.door.z0, height: 2.39, y: FL, leaf: f.walnut, vision: f.clearGlass, plate: x.plate('THE CELLAR') })

  // The climate cellar behind glass: racked wine floor to ceiling on its three walls.
  rack(a, 'z', X0 + 0.02, z0 + 0.05, z1 - 0.05, 1, FL + 0.1, ceil - 0.3)
  rack(a, 'x', z0 + 0.02, X0 + 0.4, gx - 0.1, 1, FL + 0.1, ceil - 0.3)
  rack(a, 'x', z1 - 0.02, X0 + 0.4, gx - 0.1, -1, FL + 0.1, ceil - 0.3)
  // A stone plinth in its middle with the cellar's showpieces stood upright.
  const pc = { x: (X0 + gx) / 2 + 0.2, z: (z0 + z1) / 2 }
  h.span(g, f.stoneDark, pc.x - 0.35, pc.x + 0.35, FL, FL + 1.0, pc.z - 0.6, pc.z + 0.6)
  for (let i = 0; i < 5; i++) {
    h.cyl(g, 0.038, 0.038, 0.24, f.bottle, pc.x, FL + 1.12, pc.z - 0.45 + i * 0.22, 12)
    h.cyl(g, 0.014, 0.018, 0.09, f.bottle, pc.x, FL + 1.28, pc.z - 0.45 + i * 0.22, 10)
  }
  info(a, { min: V(X0, FL, z0), max: V(gx, ceil, z1) }, { title: 'The cellar', kind: 'Wine · Climate-controlled cellar', body: 'About 1,400 bottles racked on their sides at 13 °C and 70 % humidity behind glass: the restaurant\'s and the banquets\' list, with the rarer vintages stood on the stone plinth.', specs: ['13 °C, 70 % humidity', 'About 1,400 bottles', 'Walnut racking, LED-lit'] }, 'cellar')
  // Its glass wall, a glass door in it.
  const dz = (z0 + z1) / 2
  h.panel(g, f.clearGlass, gx - 0.01, gx + 0.01, FL, ceil, z0, dz - 0.45)
  h.panel(g, f.clearGlass, gx - 0.01, gx + 0.01, FL, ceil, dz + 0.45, z1)
  h.panel(g, f.clearGlass, gx - 0.01, gx + 0.01, FL + 2.2, ceil, dz - 0.45, dz + 0.45)
  for (const zz of [z0, dz - 0.45, dz + 0.45, z1 - 0.04]) h.span(g, f.bronze, gx - 0.03, gx + 0.03, FL, ceil, zz, zz + 0.04)
  h.span(g, f.bronze, gx - 0.03, gx + 0.03, FL + 2.18, FL + 2.22, z0, z1)
  door(a, g, { name: 'cellar_glass', label: 'Cellar door', hinge: [gx, dz - 0.45], dir: [0, 1], swing: [1, 0], width: 0.9, height: 2.17, y: FL, leaf: f.clearGlass, t: 0.02, handle: f.bronze })
  h.span(g, x.screenSheet, gx + 0.03, gx + 0.035, FL + 1.4, FL + 1.55, dz + 0.55, dz + 0.75)

  // The tasting room: walnut-panelled walls, the sommelier's counter, the tasting table.
  h.panel(g, f.fluted(X1 - gx - 0.1), gx + 0.05, X1, FL, ceil, z0, z0 + 0.03)
  h.panel(g, f.fluted(X1 - gx - 0.1), gx + 0.05, X1, FL, ceil, z1 - 0.03, z1)
  h.panel(g, f.fluted(z1 - z0), X1 - 0.03, X1, FL, ceil, z0, R.door.z0 - 0.1)
  h.panel(g, f.fluted(z1 - z0), X1 - 0.03, X1, FL, ceil, R.door.z1 + 0.1, z1)
  // The counter along the south wall: stone on walnut, a glass-fronted wine fridge in it,
  // stemware hanging over it.
  const cz = z0 + 0.03
  const cx0 = gx + 0.4
  const cx1 = X1 - 1.0
  h.span(g, f.walnut, cx0, cx1, FL, FL + 0.88, cz, cz + 0.6)
  h.span(g, f.stoneTop, cx0 - 0.02, cx1 + 0.02, FL + 0.88, FL + 0.93, cz, cz + 0.62)
  h.span(g, x.blackGlass, cx0 + 0.1, cx0 + 0.7, FL + 0.08, FL + 0.82, cz + 0.6, cz + 0.605)
  cabinetDoor(a, g, 'wine_fridge', 'Wine fridge', [cx0 + 0.08, FL + 0.06, cz + 0.61], [1, 0], [0, 1], 0.64, 0.78, f.clearGlass)
  for (let i = 0; i < 3; i++) drawer(a, g, `wine_counter_${i}`, 'Counter drawer', [cx0 + 1.15 + i * 0.62, FL + 0.74, cz + 0.3], [0.56, 0.16, 0.56], f.walnut, [0, 1], 0.38)
  for (let i = 0; i < 12; i++) {
    const sx = cx0 + 0.3 + i * 0.22
    h.cyl(g, 0.035, 0.002, 0.08, f.clearGlass, sx, FL + 2.0, cz + 0.3, 12)
    h.cyl(g, 0.004, 0.004, 0.09, f.clearGlass, sx, FL + 1.92, cz + 0.3, 6)
  }
  h.span(g, f.bronze, cx0, cx1, FL + 2.1, FL + 2.12, cz + 0.1, cz + 0.5)
  h.cyl(g, 0.09, 0.05, 0.25, f.clearGlass, cx1 - 0.3, FL + 1.06, cz + 0.3, 20)
  info(a, { min: V(cx0, FL, cz), max: V(cx1, FL + 2.2, cz + 0.65) }, { title: "Sommelier's counter", kind: 'Wine · Service', body: 'The sommelier pours and decants here: a dark marble counter on walnut over a glass-fronted fridge for whites and sparkling, stemware racked overhead.', specs: ['Dual-zone wine fridge', 'Decanters and Riedel stemware'] }, 'counter')
  // The tasting table for ten under three pendants.
  const tx0 = gx + 1.0
  const tx1 = X1 - 1.0
  const tz = (z0 + z1) / 2 + 0.25
  const table = new Group()
  g.add(table)
  h.span(table, f.walnut, tx0, tx1, FL + 0.72, FL + 0.78, tz - 0.55, tz + 0.55)
  for (const lx of [tx0 + 0.3, tx1 - 0.3]) h.span(table, f.bronze, lx - 0.05, lx + 0.05, FL, FL + 0.72, tz - 0.4, tz + 0.4)
  const seats = Math.floor((tx1 - tx0 - 0.4) / 0.65)
  for (let s = 0; s < seats; s++) for (const side of [-1, 1]) {
    const c = new Group()
    c.position.set(tx0 + 0.5 + s * 0.65, FL, tz + side * 0.85)
    c.rotation.y = side > 0 ? PI : 0
    table.add(c)
    h.soft(c, 0.46, 0.08, 0.44, 0.03, f.leather, 0, 0.46, 0)
    h.soft(c, 0.44, 0.42, 0.06, 0.03, f.leather, 0, 0.74, -0.2).rotation.x = -0.1
    for (const [lx, lz] of [[0.19, 0.18], [-0.19, 0.18], [0.19, -0.18], [-0.19, -0.18]]) h.cyl(c, 0.013, 0.01, 0.42, f.walnut, lx, 0.21, lz, 8)
    const gx2 = tx0 + 0.5 + s * 0.65
    for (const k of [-0.08, 0.08]) {
      h.cyl(table, 0.04, 0.025, 0.1, f.clearGlass, gx2 + k, FL + 0.92, tz + side * 0.3, 12)
      h.cyl(table, 0.004, 0.004, 0.08, f.clearGlass, gx2 + k, FL + 0.82, tz + side * 0.3, 6)
    }
    h.span(table, x.paper, gx2 - 0.08, gx2 + 0.08, FL + 0.78, FL + 0.782, tz + side * 0.18 - 0.06, tz + side * 0.18 + 0.06)
  }
  h.cyl(table, 0.11, 0.06, 0.2, f.clearGlass, (tx0 + tx1) / 2, FL + 0.88, tz, 20)
  h.cyl(table, 0.02, 0.03, 0.12, f.clearGlass, (tx0 + tx1) / 2, FL + 1.04, tz, 10)
  for (let i = 0; i < 3; i++) {
    const px = tx0 + 0.4 + (i * (tx1 - tx0 - 0.8)) / 2
    h.cyl(g, 0.004, 0.004, ceil - FL - 1.55, x.iron, px, (ceil + FL + 1.55) / 2, tz, 6)
    h.sphere(g, 0.13, a.lit.lamp, px, FL + 1.5, tz)
    h.ring(g, px, tz, FL + 1.5, 0.13, 0.01, f.bronze, 32)
  }
  info(a, table, { title: 'Tasting table', kind: 'Wine · Private tastings', body: 'A solid walnut table for ten on bronze trestles, set for a guided tasting: two glasses a guest, a decanter, tasting notes. For private tastings, wine dinners and the pairings for a banquet\'s menu.', specs: [`Seats ${seats * 2}`, 'Hosted by the sommelier'] }, 'table')
  // The ceiling: dark, with a lit slot over the table and downlights on the racks.
  h.plate(g, rectPts(X0, X1, z0, z1), [rectPts(tx0, tx1, tz - 0.6, tz + 0.6)], ceil, f.ceiling)
  h.ribbon(g, rectPts(tx0, tx1, tz - 0.6, tz + 0.6), ceil - 0.02, ceil + 0.12, a.lit.led)
  h.plate(g, rectPts(tx0, tx1, tz - 0.6, tz + 0.6), [], ceil + 0.12, f.soffitField)
  lightSwitch(a, X1 - 0.04, R.door.z0 - 0.3, FL + 1.2, -1, 0, 'Cellar lights')
  lamp(a, (tx0 + tx1) / 2, FL + 2.3, tz, 3.5, 6.0, '#ffd9a8')
  lamp(a, (X0 + gx) / 2, FL + 2.3, (z0 + z1) / 2, 2.4, 4.5, '#ffe9cc')
}
