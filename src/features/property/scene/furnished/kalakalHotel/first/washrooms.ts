import { CylinderGeometry, Group, Mesh, Vector3 } from 'three'
import { door, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { wc } from '../ground/washrooms'
import { rectPts } from '../lobby/parts'
import { tube, type L1 } from './parts'
import { GENTS1, LADIES1, WC_DOORS, WT, XF, XG, ZD, ZX } from './plan'

/*
 * The first floor's guest washrooms (1-24), over the ground floor's: Ladies to the south, Gents to
 * the north, both off the north corridor. They are not the ground floor's again — that pair is
 * book-matched cream marble with walnut cubicles — but a cooler, quieter pair for the recreation
 * floor: grey Bardiglio marble floor to ceiling, charcoal lacquer cubicles to full height with
 * brushed-brass hardware, and back-lit round mirrors.
 *
 *   Ladies   a carved marble trough with two spouts, a powder counter with a lit mirror and a
 *            stool, two cubicles and an accessible one, a fold-down baby changer, a dryer
 *   Gents    two stone vessel basins on a walnut counter, two urinals with a lacquer divider,
 *            two cubicles and an accessible one, a dryer
 *
 * Every door, lid and changer opens; taps, soap, dryers and urinal flushes work.
 */

const PI = Math.PI
const CEIL = 2.95
const CUB = 7.85 // the cubicles' front line
const CUB_H = 2.5

type R = { x0: number; x1: number; z0: number; z1: number }

/** Lines a room in marble to the ceiling, over a darker skirting, leaving its doorway. */
function lining(a: L1, r: R, door_: { z0: number; z1: number }) {
  const { h, p, g } = a
  const FL = a.fl
  const x0 = r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  const H = FL + CEIL
  const t = 0.02
  for (const [za, zb] of [[z0, door_.z0], [door_.z1, z1]]) if (zb - za > 0.05) {
    h.span(g, p.greyMarble, x0, x0 + t, FL + 0.1, H, za, zb)
    h.span(g, a.f.stoneDark, x0, x0 + t + 0.008, FL, FL + 0.1, za, zb)
  }
  h.span(g, p.greyMarble, x0, x0 + t, FL + 2.3, H, door_.z0, door_.z1)
  h.span(g, p.greyMarble, x1 - t, x1, FL + 0.1, H, z0, z1)
  for (const z of [z0, z1 - t]) {
    h.span(g, p.greyMarble, x0, x1, FL + 0.1, H, z, z + t)
    h.span(g, a.f.stoneDark, x0, x1, FL, FL + 0.1, z, z + t + 0.008)
  }
  // The ceiling: plaster with a shadow-gap cove all round, lit.
  h.plate(g, rectPts(x0 + 0.12, x1 - 0.12, z0 + 0.12, z1 - 0.12), [], H, a.f.soffit)
  h.plate(g, rectPts(r.x0, r.x1, r.z0, r.z1), [rectPts(x0 + 0.12, x1 - 0.12, z0 + 0.12, z1 - 0.12)], H - 0.08, a.f.soffit)
  h.ribbon(g, rectPts(x0 + 0.12, x1 - 0.12, z0 + 0.12, z1 - 0.12), H - 0.08, H, a.f.soffit)
  h.ribbon(g, rectPts(x0 + 0.14, x1 - 0.14, z0 + 0.14, z1 - 0.14), H - 0.02, H - 0.005, a.lit.led)
}

/** The cubicles along the east wall from z0: lacquer partitions and doors to 2.5 m, a WC and its fittings in each. */
function cubicles(a: L1, name: string, z0: number, widths: number[], x1: number) {
  const { h, f, p, g, x } = a
  const FL = a.fl
  let z = z0
  widths.forEach((w, i) => {
    const za = z
    const zb = z + w
    const wide = w > 1.5
    h.span(g, p.lacquer, CUB, x1, FL + 0.1, FL + CUB_H, zb - 0.015, zb + 0.015)
    if (i === 0) h.span(g, p.lacquer, CUB, x1, FL + 0.1, FL + CUB_H, za - 0.015, za + 0.015)
    const dw = wide ? 0.95 : 0.7
    const d0 = za + (w - dw) / 2
    h.span(g, p.lacquer, CUB - 0.03, CUB, FL + 0.1, FL + CUB_H, za, d0)
    h.span(g, p.lacquer, CUB - 0.03, CUB, FL + 0.1, FL + CUB_H, d0 + dw, zb)
    h.span(g, p.lacquer, CUB - 0.03, CUB, FL + 2.1, FL + CUB_H, d0, d0 + dw)
    h.span(g, f.brass, CUB - 0.034, CUB - 0.03, FL + 2.08, FL + 2.1, za, zb)
    for (const zz of [za + 0.06, zb - 0.06]) h.cyl(g, 0.018, 0.022, 0.1, f.brass, CUB - 0.015, FL + 0.05, zz, 12)
    const d = door(a, g, { name: `${name}_cub_${i}`, label: wide ? 'Accessible cubicle' : 'Cubicle', hinge: [CUB - 0.015, d0], dir: [0, 1], swing: wide ? [-1, 0] : [1, 0], width: dw, height: 1.97, y: FL + 0.11, leaf: p.lacquer, t: 0.03, handle: f.brass })
    // An engaged indicator on the door's face.
    h.box(d, 0.06, 0.025, 0.004, x.indicator, dw - 0.1, 1.15, (wide ? 1 : -1) * 0.018)
    // Inside: a wall-hung WC on a marble-clad duct, the flush plate, paper, a sanitary bin.
    const cz = (za + zb) / 2
    h.span(g, p.greyMarble, x1 - 0.22, x1, FL, FL + 1.05, za + 0.03, zb - 0.03)
    h.span(g, p.greyMarbleHoned, x1 - 0.24, x1, FL + 1.05, FL + 1.08, za + 0.03, zb - 0.03)
    const flush = toggle(g, `${name}_flush_${i}`, 'Flush', false, () => {})
    flush.position.set(x1 - 0.222, FL + 0.97, cz)
    h.box(flush, 0.004, 0.08, 0.16, f.brass, 0, 0, 0).userData.front = true
    wc(a, `${name}_wc_${i}`, x1 - 0.22, cz)
    h.cyl(g, 0.06, 0.06, 0.11, f.brass, x1 - 0.6, FL + 0.72, za + 0.06, 20).rotation.x = PI / 2
    h.cyl(g, 0.055, 0.055, 0.1, x.paper, x1 - 0.6, FL + 0.72, za + 0.07, 20).rotation.x = PI / 2
    h.cyl(g, 0.1, 0.1, 0.32, p.lacquer, x1 - 0.12, FL + 0.16, zb - 0.16, 18)
    h.cyl(g, 0.1, 0.1, 0.01, f.brass, x1 - 0.12, FL + 0.325, zb - 0.16, 18)
    h.box(g, 0.004, 0.05, 0.06, f.brass, x1 - 0.004, FL + 1.6, za + 0.08)
    h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, (CUB + x1) / 2, FL + CEIL - 0.098, cz, 14)
    if (wide) {
      // Grab rails each side of the pan (the near one folds), a basin within reach, an alarm cord.
      for (const zz of [za + 0.05, zb - 0.05]) tube(g, [x1 - 0.95, FL + 0.75, zz], [x1 - 0.25, FL + 0.75, zz], 0.017, x.chrome, 12)
      h.span(g, x.porcelain, CUB + 0.05, CUB + 0.48, FL + 0.8, FL + 0.86, zb - 0.45, zb - 0.06)
      h.cyl(g, 0.014, 0.014, 0.14, f.brass, CUB + 0.1, FL + 0.93, zb - 0.25, 10)
      tube(g, [CUB + 0.6, FL + CEIL - 0.2, za + 0.1], [CUB + 0.6, FL + 0.15, za + 0.1], 0.003, x.indicatorRed, 4)
      h.box(g, 0.04, 0.06, 0.04, x.indicatorRed, CUB + 0.6, FL + 0.15, za + 0.1)
      info(a, { min: new Vector3(CUB, FL, za), max: new Vector3(x1, FL + CUB_H, zb) }, { title: 'Accessible cubicle', kind: 'Washroom · Accessible WC', body: 'A wider cubicle with an outward-opening door, the WC at 480 mm with grab rails either side (the near one folds up), a basin within reach of the pan, and an emergency cord to the floor that calls the front desk.', specs: [`${w.toFixed(2)} × 1.45 m`, 'Outward-opening 950 mm door', 'Emergency call to reception'] }, `${name}_accessible`)
    }
    z = zb
  })
}

/** A wall-mounted spout that runs when touched, standing out from the wall at (x, z) along +x. */
function spout(a: L1, name: string, x: number, y: number, z: number, reach: number) {
  const { h, f, g, x: m } = a
  const tap = toggle(g, name, 'Tap', false, () => {})
  tap.position.set(x, y, z)
  h.cyl(tap, 0.03, 0.03, 0.02, f.brass, 0.01, 0, 0, 18).rotation.z = PI / 2
  h.box(tap, reach, 0.022, 0.026, f.brass, reach / 2, 0, 0).userData.front = true
  const stream = new Mesh(new CylinderGeometry(0.005, 0.007, 0.22, 10), m.water)
  stream.position.set(reach - 0.01, -0.12, 0)
  stream.visible = false
  tap.add(stream)
  tap.userData.toggle = (on: boolean) => (stream.visible = on)
  return tap
}

/** A brass soap dispenser on the wall at (x, z), facing +x; a press dispenses. */
function soap(a: L1, name: string, x: number, y: number, z: number) {
  const { h, f, g, x: m } = a
  const s = toggle(g, name, 'Soap dispenser', false, () => {})
  s.position.set(x, y, z)
  h.cyl(s, 0.032, 0.032, 0.16, f.brass, 0.04, 0, 0, 16).userData.front = true
  h.box(s, 0.04, 0.012, 0.02, f.brass, 0.075, 0.07, 0)
  const drop = h.sphere(s, 0.008, m.porcelain, 0.075, 0.03, 0)
  drop.visible = false
  s.userData.toggle = (on: boolean) => (drop.visible = on)
}

/** A round mirror back-lit from behind, on the wall at x, its centre at (y, z). */
function roundMirror(a: L1, x: number, y: number, z: number, r: number) {
  const { h, f, g } = a
  const halo = h.cyl(g, r + 0.02, r + 0.02, 0.01, a.lit.led, x + 0.012, y, z, 48)
  halo.rotation.z = PI / 2
  const m = h.cyl(g, r, r, 0.012, f.mirror, x + 0.035, y, z, 48)
  m.rotation.z = PI / 2
  const rim = h.cyl(g, r + 0.006, r + 0.006, 0.008, f.brass, x + 0.028, y, z, 48)
  rim.rotation.z = PI / 2
}

/** A brushed-steel hand dryer on a wall facing along (fx, fz), a sanitary bin under it. */
function dryer(a: L1, name: string, x: number, z: number, fx: number, fz: number) {
  const { h, g, x: m, f } = a
  const at = new Group()
  at.position.set(x, a.fl + 1.15, z)
  at.rotation.y = Math.atan2(fx, fz)
  g.add(at)
  const unit = toggle(at, `${name}_dryer`, 'Hand dryer', false, () => {})
  h.soft(unit, 0.26, 0.5, 0.11, 0.03, m.steel, 0, 0, 0.055).userData.front = true
  h.box(unit, 0.18, 0.02, 0.05, m.iron, 0, -0.24, 0.07)
  const air = new Mesh(new CylinderGeometry(0.05, 0.09, 0.28, 16, 1, true), m.water)
  air.position.set(0, -0.4, 0.07)
  air.visible = false
  unit.add(air)
  const led = h.box(unit, 0.04, 0.006, 0.004, m.iron, 0.08, 0.2, 0.111)
  unit.userData.toggle = (on: boolean) => {
    air.visible = on
    led.material = on ? m.indicator : m.iron
  }
  h.cyl(at, 0.14, 0.13, 0.42, a.p.lacquer, 0, -0.94, 0.16, 24)
  h.cyl(at, 0.145, 0.145, 0.02, f.brass, 0, -0.72, 0.16, 24)
  info(a, { min: new Vector3(x - 0.2, a.fl, z - 0.2), max: new Vector3(x + 0.2, a.fl + 1.45, z + 0.2) }, { title: 'Hand dryer', kind: 'Washroom · Dryer', body: 'A quiet high-speed hand dryer with a HEPA filter (tap it to run), a lacquered sanitary bin beneath.', specs: ['10-second dry', '< 70 dB'] }, `${name}_dryer`)
}

export function buildWashrooms1(a: L1) {
  const { h, f, p, g, x } = a
  const FL = a.fl
  const L = LADIES1
  const G = GENTS1
  const xi = XF + WT / 2
  const x1 = XG - WT / 2 - 0.02

  /* --- the shells: walls, floors, linings, doors --- */
  floor(a, p.greyMarbleHoned, L, G)
  wallZ(a, f.plaster, XF, ZX, ZD, [[WC_DOORS.ladies.z0, WC_DOORS.ladies.z1, 2.3], [WC_DOORS.gents.z0, WC_DOORS.gents.z1, 2.3]])
  wallX(a, f.plaster, ZX, XF, XG)
  wallX(a, f.plaster, L.z1, XF, XG)
  wallX(a, f.plaster, ZD, XF, XG)
  wallZ(a, f.plaster, XG, ZX, 15.0)
  lining(a, L, WC_DOORS.ladies)
  lining(a, G, WC_DOORS.gents)
  for (const [key, d, label] of [['ladies', WC_DOORS.ladies, 'Ladies'], ['gents', WC_DOORS.gents, 'Gents']] as const) {
    door(a, g, { name: `wc1_${key}`, label, hinge: [XF, key === 'ladies' ? d.z0 : d.z1], dir: [0, key === 'ladies' ? 1 : -1], swing: [1, 0], width: d.z1 - d.z0, height: 2.29, y: FL, leaf: p.lacquer, handle: f.brass, t: 0.045 })
    for (const zz of [d.z0 - 0.05, d.z1]) h.span(g, f.brass, XF - WT / 2 - 0.015, XF + WT / 2 + 0.015, FL, FL + 2.35, zz, zz + 0.05)
    h.span(g, f.brass, XF - WT / 2 - 0.015, XF + WT / 2 + 0.015, FL + 2.3, FL + 2.35, d.z0, d.z1)
    h.box(g, 0.008, 0.38, 0.26, key === 'ladies' ? x.signLadies : x.signGents, XF - WT / 2 - 0.005, FL + 1.6, key === 'ladies' ? d.z1 + 0.3 : d.z0 - 0.3)
  }
  // Privacy screens inside each door, in lacquer, so neither room is seen from the corridor.
  h.span(g, p.lacquer, XF + 0.93, XF + 0.97, FL, FL + 2.2, L.z0 + 0.1, 11.85)
  h.span(g, p.lacquer, XF + 0.93, XF + 0.97, FL, FL + 2.2, 17.95, G.z1 - 0.1)
  lightSwitch(a, xi + 0.03, 11.85, FL + 1.2, 1, 0, 'Washroom lights')
  lightSwitch(a, xi + 0.03, 17.95, FL + 1.2, 1, 0, 'Washroom lights')

  /* --- Ladies --- */
  cubicles(a, 'ladies1', L.z0 + WT / 2 + 0.02, [0.95, 0.95, 1.85], x1)
  // The trough: one carved block of grey marble floating on the west wall, two spouts over it.
  const T = { z0: 12.05, z1: 13.75, top: FL + 0.85 }
  h.span(g, p.greyMarble, xi, xi + 0.52, T.top - 0.22, T.top, T.z0, T.z1)
  h.span(g, p.greyMarbleHoned, xi + 0.1, xi + 0.44, T.top - 0.1, T.top + 0.002, T.z0 + 0.08, T.z1 - 0.08)
  h.span(g, a.lit.led, xi + 0.46, xi + 0.5, T.top - 0.225, T.top - 0.22, T.z0 + 0.04, T.z1 - 0.04)
  for (const [i, cz] of [[0, 12.5], [1, 13.3]] as [number, number][]) {
    spout(a, `ladies1_tap_${i}`, xi + 0.02, T.top + 0.24, cz, 0.24)
    soap(a, `ladies1_soap_${i}`, xi + 0.02, T.top + 0.13, cz + 0.24)
    roundMirror(a, xi, T.top + 0.85, cz, 0.33)
    h.span(g, x.iron, xi + 0.25, xi + 0.31, T.top - 0.098, T.top - 0.096, cz - 0.03, cz + 0.03)
  }
  // Rolled linen towels in a basket and a small vase of white orchids at the trough's end.
  h.cyl(g, 0.12, 0.1, 0.1, x.rope, xi + 0.3, T.top + 0.05, T.z0 + 0.16, 18)
  for (let i = 0; i < 5; i++) h.cyl(g, 0.025, 0.025, 0.2, p.towel, xi + 0.22 + (i % 3) * 0.06, T.top + 0.1 + Math.floor(i / 3) * 0.04, T.z0 + 0.16, 10).rotation.x = PI / 2
  h.orchid(g, xi + 0.3, T.z1 - 0.14, T.top, 0.55)
  info(a, { min: new Vector3(xi, T.top - 0.25, T.z0), max: new Vector3(xi + 0.55, T.top + 1.25, T.z1) }, { title: 'Marble trough', kind: 'Ladies · Vanity', body: 'A trough carved from one block of Bardiglio marble, floating on the wall over a line of light, two brushed-brass spouts on touch sensors (tap them), brass soap dispensers, back-lit round mirrors, rolled linen hand towels.', specs: ['1.7 m, two basins', 'Touch-sensor spouts', 'Mirrors 660 mm, 2700 K'] }, 'ladies_trough')
  // The powder counter on the Gents' wall: a lacquer shelf, a lit mirror, a stool, amenities.
  const pc = { x0: 6.15, x1: 7.65, z: L.z1 - WT / 2 - 0.02 }
  h.span(g, p.lacquer, pc.x0, pc.x1, FL + 0.7, FL + 0.75, pc.z - 0.42, pc.z)
  h.span(g, f.brass, pc.x0, pc.x1, FL + 0.695, FL + 0.7, pc.z - 0.42, pc.z - 0.4)
  const pm = h.cyl(g, 0.4, 0.4, 0.012, f.mirror, (pc.x0 + pc.x1) / 2, FL + 1.35, pc.z - 0.03, 48)
  pm.rotation.x = PI / 2
  const ph = h.cyl(g, 0.42, 0.42, 0.01, a.lit.led, (pc.x0 + pc.x1) / 2, FL + 1.35, pc.z - 0.015, 48)
  ph.rotation.x = PI / 2
  const st = h.at((pc.x0 + pc.x1) / 2, pc.z - 0.65, 0, FL)
  h.cyl(st, 0.2, 0.19, 0.12, f.boucle, 0, 0.42, 0, 24)
  h.cyl(st, 0.17, 0.2, 0.012, f.brass, 0, 0.01, 0, 24)
  h.cyl(st, 0.02, 0.02, 0.36, f.brass, 0, 0.18, 0, 8)
  for (let i = 0; i < 4; i++) h.cyl(g, 0.025, 0.025, 0.14 - i * 0.015, [f.clearGlass, x.porcelain, p.amberGlass, f.ceramicDark][i], pc.x0 + 0.2 + i * 0.09, FL + 0.82 - i * 0.008, pc.z - 0.18, 14)
  h.tray(g, pc.x1 - 0.3, pc.z - 0.2, FL + 0.75, 0.3, 0.2)
  info(a, { min: new Vector3(pc.x0, FL, pc.z - 0.9), max: new Vector3(pc.x1, FL + 1.8, pc.z) }, { title: 'Powder counter', kind: 'Ladies · Grooming', body: 'A lacquer counter with a back-lit round mirror and a bouclé stool, set with hand cream, eau de toilette, cotton, hair ties and a hairdryer on request.', specs: ['Mirror 800 mm, dimmable'] }, 'powder')
  // A fold-down baby changer on the south wall, by the dryer.
  const bc = new Group()
  bc.name = 'door_hotel_ladies1_changer'
  bc.userData.label = 'Baby changer'
  bc.userData.verbs = ['Fold down', 'Fold up']
  bc.userData.axis = 'x'
  bc.userData.openAngle = -PI / 2
  bc.position.set(6.95, FL + 0.86, L.z0 + WT / 2 + 0.1)
  g.add(bc)
  h.soft(bc, 0.85, 0.52, 0.1, 0.04, p.white, 0, 0.26, 0).userData.front = true
  h.box(bc, 0.3, 0.06, 0.006, x.plate('BABY CHANGE', ''), 0, 0.4, 0.052)
  h.span(g, p.white, 6.5, 7.4, FL + 0.82, FL + 0.88, L.z0 + WT / 2, L.z0 + WT / 2 + 0.06)
  dryer(a, 'ladies1', 7.62, L.z0 + WT / 2 + 0.02, 0, 1)

  /* --- Gents --- */
  cubicles(a, 'gents1', G.z0 + WT / 2 + 0.02, [0.95, 0.95, 1.85], x1)
  // Two stone vessel basins on a walnut counter, a round mirror over each.
  const V = { z0: 15.55, z1: 17.65, top: FL + 0.86 }
  h.span(g, f.walnut, xi, xi + 0.55, V.top - 0.08, V.top, V.z0, V.z1)
  h.span(g, f.brass, xi + 0.548, xi + 0.552, V.top - 0.08, V.top, V.z0, V.z1)
  h.span(g, a.lit.led, xi + 0.5, xi + 0.54, V.top - 0.085, V.top - 0.08, V.z0 + 0.04, V.z1 - 0.04)
  for (const [i, cz] of [[0, 16.05], [1, 17.15]] as [number, number][]) {
    h.cyl(g, 0.21, 0.17, 0.13, p.pebble, xi + 0.3, V.top + 0.065, cz, 36)
    h.cyl(g, 0.19, 0.16, 0.002, p.greyMarbleHoned, xi + 0.3, V.top + 0.131, cz, 32)
    spout(a, `gents1_tap_${i}`, xi + 0.02, V.top + 0.3, cz, 0.28)
    soap(a, `gents1_soap_${i}`, xi + 0.02, V.top + 0.18, cz + 0.3)
    roundMirror(a, xi, V.top + 0.88, cz, 0.3)
  }
  for (let i = 0; i < 4; i++) h.span(g, p.towel, xi + 0.2, xi + 0.42, V.top + i * 0.022, V.top + 0.02 + i * 0.022, (V.z0 + V.z1) / 2 - 0.12, (V.z0 + V.z1) / 2 + 0.12)
  info(a, { min: new Vector3(xi, V.top - 0.1, V.z0), max: new Vector3(xi + 0.6, V.top + 1.2, V.z1) }, { title: 'Vanity', kind: 'Gents · Vanity', body: 'Two honed basalt vessel basins on a walnut counter edged in brass, wall-mounted brass spouts on touch sensors (tap them), brass soap dispensers and back-lit round mirrors.', specs: ['Two basins', 'Touch-sensor spouts'] }, 'gents_vanity')
  // Two urinals on the Ladies' wall with a lacquer divider between, flush plates over them.
  const zw = G.z0 + WT / 2 + 0.02
  for (const [i, ux] of [[0, 6.45], [1, 7.3]] as [number, number][]) {
    h.soft(g, 0.36, 0.64, 0.34, 0.12, x.porcelain, ux, FL + 0.82, zw + 0.17)
    const bowl = h.cyl(g, 0.1, 0.1, 0.006, p.plasticGrey, ux, FL + 0.74, zw + 0.338, 28)
    bowl.rotation.x = PI / 2
    bowl.scale.set(1, 1, 1.7)
    const flush = toggle(g, `gents1_urinal_${i}`, 'Urinal flush', false, () => {})
    flush.position.set(ux, FL + 1.32, zw + 0.008)
    h.box(flush, 0.1, 0.14, 0.012, f.brass, 0, 0, 0).userData.front = true
  }
  h.span(g, p.lacquer, 6.85, 6.9, FL + 0.4, FL + 1.75, zw, zw + 0.6)
  info(a, { min: new Vector3(6.1, FL, zw), max: new Vector3(7.7, FL + 1.5, zw + 0.4) }, { title: 'Urinals', kind: 'Gents · Urinals', body: 'Two wall-hung vitreous china urinals on a marble wall, a lacquer modesty divider between, touch flush plates in brass.', specs: ['Low-flow 0.8 L flush'] }, 'urinals')
  dryer(a, 'gents1', 7.62, G.z1 - WT / 2 - 0.02, 0, -1)

  /* --- light --- */
  for (const [dx, dz] of [[6.4, 11.0], [6.7, 12.9], [6.9, 14.0], [6.6, 15.3], [6.7, 16.6], [6.9, 18.6]] as [number, number][]) downlight(a, dx, dz, FL + CEIL)
  lamp(a, 6.8, FL + 2.5, 12.5, 3.0, 5.5, '#fff0dc')
  lamp(a, 6.8, FL + 2.5, 17.0, 3.0, 5.5, '#fff0dc')
}
