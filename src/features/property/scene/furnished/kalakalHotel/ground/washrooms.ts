import { CylinderGeometry, Group, Mesh, Vector3 } from 'three'
import { door, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { FL, GENTS, LADIES, WC_CEIL, WT } from './plan'

/*
 * The guest washrooms off the north corridor: Ladies and Gents, side by side, each lined in the
 * lobby's book-matched marble to the ceiling over a dark stone skirting, with walnut cubicles to
 * full height, a floating vanity of dark marble under a back-lit mirror, and an accessible
 * cubicle at the end of each run with grab rails and an outward-opening door.
 *
 * Taps, hand dryers and soap dispensers switch on and off; every cubicle door and WC lid opens;
 * each room has its own light switch by the door.
 */

const PI = Math.PI
const CUB = 7.85
const CUB_H = 2.45

/** The cubicles along the room's north wall, from z0, of the given widths; doors in their front. */
function cubicles(a: Area, name: string, z0: number, widths: number[], x1: number) {
  const { h, f, g, x } = a
  let z = z0
  widths.forEach((w, i) => {
    const za = z
    const zb = z + w
    const wide = w > 1.5
    // The partition on its far side (the first one's near side is the room's wall).
    h.span(g, f.walnut, CUB, x1, FL + 0.12, FL + CUB_H, zb - 0.015, zb + 0.015)
    if (i === 0) h.span(g, f.walnut, CUB, x1, FL + 0.12, FL + CUB_H, za - 0.015, za + 0.015)
    // The front: pilasters either side of the door, the door, a head rail over it.
    const dw = wide ? 0.95 : 0.7
    const d0 = za + (w - dw) / 2
    h.span(g, f.walnut, CUB - 0.03, CUB, FL + 0.12, FL + CUB_H, za, d0)
    h.span(g, f.walnut, CUB - 0.03, CUB, FL + 0.12, FL + CUB_H, d0 + dw, zb)
    h.span(g, f.bronze, CUB - 0.035, CUB + 0.005, FL + 2.1, FL + 2.13, za, zb)
    h.span(g, f.walnut, CUB - 0.03, CUB, FL + 2.13, FL + CUB_H, d0, d0 + dw)
    for (const zz of [za + 0.06, zb - 0.06]) h.cyl(g, 0.02, 0.025, 0.12, f.bronze, CUB - 0.015, FL + 0.06, zz, 12)
    // The accessible cubicle's door opens out, into the room; the others in.
    door(a, g, { name: `${name}_cub_${i}`, label: wide ? 'Accessible cubicle' : 'Cubicle', hinge: [CUB - 0.015, d0], dir: [0, 1], swing: wide ? [-1, 0] : [1, 0], width: dw, height: 1.97, y: FL + 0.13, leaf: f.walnut, t: 0.03 })
    // Inside: a wall-hung WC on a stone-clad cistern duct, its lid that lifts, a paper holder.
    const cz = (za + zb) / 2
    h.span(g, f.stone, x1 - 0.22, x1, FL, FL + 1.05, za + 0.03, zb - 0.03)
    h.span(g, f.stoneTop, x1 - 0.24, x1, FL + 1.05, FL + 1.08, za + 0.03, zb - 0.03)
    h.span(g, x.chrome, x1 - 0.225, x1 - 0.22, FL + 0.95, FL + 1.0, cz - 0.08, cz + 0.08)
    wc(a, `${name}_wc_${i}`, x1 - 0.22, cz)
    h.cyl(g, 0.06, 0.06, 0.11, f.bronze, x1 - 0.6, FL + 0.72, za + 0.06, 20).rotation.x = PI / 2
    h.cyl(g, 0.055, 0.055, 0.1, x.paper, x1 - 0.6, FL + 0.72, za + 0.07, 20).rotation.x = PI / 2
    h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, (CUB + x1) / 2, FL + WC_CEIL - 0.018, cz, 14)
    if (wide) {
      // Grab rails: a fold-down by the pan, a fixed one on the side wall, and a basin within reach.
      for (const [ry, zz] of [[0, za + 0.05], [0, zb - 0.05]]) {
        const r = new Mesh(new CylinderGeometry(0.018, 0.018, 0.7, 12), x.chrome)
        r.rotation.z = PI / 2
        r.rotation.y = ry
        r.position.set(x1 - 0.6, FL + 0.75, zz)
        g.add(r)
      }
      h.span(g, x.porcelain, CUB + 0.05, CUB + 0.5, FL + 0.8, FL + 0.86, zb - 0.45, zb - 0.06)
      h.cyl(g, 0.015, 0.015, 0.16, x.chrome, CUB + 0.12, FL + 0.94, zb - 0.25, 10)
      h.box(g, 0.02, 0.02, 0.08, x.indicatorRed, CUB + 0.08, FL + 1.0, zb - 0.06)
    }
    z = zb
  })
}

/** A wall-hung WC standing out from the duct at x (facing −x, or +x with `face` 1), its lid on a hinge that lifts. */
export function wc(a: Area, name: string, x: number, z: number, face: 1 | -1 = -1) {
  const { h, g, x: m } = a
  const at = new Group()
  at.position.set(x, a.fl + 0.4, z)
  at.rotation.y = face < 0 ? -PI / 2 : PI / 2
  g.add(at)
  // The pan: a rounded bowl standing out 0.54 m from the duct.
  h.soft(at, 0.36, 0.3, 0.54, 0.12, m.porcelain, 0, -0.05, 0.27)
  h.soft(at, 0.37, 0.025, 0.46, 0.1, m.porcelain, 0, 0.11, 0.3)
  // The lid: a group on its hinge at the back, which the viewer lifts about its x axis.
  const lid = new Group()
  lid.name = `door_hotel_${name}_lid`
  lid.userData.label = 'Toilet lid'
  lid.userData.verbs = ['Lift', 'Lower']
  lid.userData.axis = 'x'
  lid.userData.openAngle = -1.55
  lid.position.set(0, 0.14, 0.07)
  at.add(lid)
  h.soft(lid, 0.37, 0.025, 0.46, 0.1, m.porcelain, 0, 0, 0.23).userData.front = true
}

/** A floating vanity of dark marble along the room's south-side wall, its basins, taps, mirror and soap. */
function vanity(a: Area, name: string, z0: number, z1: number, basins: number) {
  const { h, f, g, x } = a
  const x0 = LADIES.x0 + WT / 2
  const top = FL + 0.84
  h.span(g, f.stoneDark, x0, x0 + 0.56, top - 0.16, top, z0, z1)
  h.span(g, a.lit.led, x0 + 0.5, x0 + 0.54, top - 0.17, top - 0.16, z0 + 0.04, z1 - 0.04)
  // The back-lit mirror over it, the full run, in a bronze frame.
  h.span(g, f.bronze, x0, x0 + 0.03, top + 0.3, top + 1.4, z0, z1)
  h.span(g, f.mirror, x0 + 0.03, x0 + 0.04, top + 0.34, top + 1.36, z0 + 0.04, z1 - 0.04)
  h.span(g, a.lit.led, x0 + 0.03, x0 + 0.035, top + 0.3, top + 0.32, z0 + 0.02, z1 - 0.02)
  for (let i = 0; i < basins; i++) {
    const cz = z0 + ((i + 0.5) * (z1 - z0)) / basins
    // An undermount basin in the stone, a brass spout from the wall that runs when touched.
    h.cyl(g, 0.2, 0.17, 0.02, x.porcelain, x0 + 0.3, top + 0.001, cz, 32)
    h.cyl(g, 0.03, 0.03, 0.005, x.iron, x0 + 0.3, top + 0.006, cz, 16)
    const tap = toggle(g, `${name}_tap_${i}`, 'Tap', false, () => {})
    tap.position.set(x0 + 0.04, top + 0.22, cz)
    h.box(tap, 0.16, 0.025, 0.03, f.brass, 0.08, 0, 0).userData.front = true
    h.box(tap, 0.03, 0.06, 0.05, f.brass, 0.01, 0, 0)
    const stream = new Mesh(new CylinderGeometry(0.005, 0.007, 0.2, 10), x.water)
    stream.position.set(0.155, -0.11, 0)
    stream.visible = false
    tap.add(stream)
    tap.userData.toggle = (on: boolean) => (stream.visible = on)
    // The soap dispenser beside each basin: a press dispenses (a drop shows).
    const soap = toggle(g, `${name}_soap_${i}`, 'Soap dispenser', false, () => {})
    soap.position.set(x0 + 0.06, top + 0.12, cz + 0.2)
    h.cyl(soap, 0.03, 0.03, 0.15, f.bronze, 0, 0, 0, 16).userData.front = true
    h.box(soap, 0.05, 0.015, 0.02, f.bronze, 0.03, 0.07, 0)
    const drop = h.sphere(soap, 0.008, x.porcelain, 0.055, 0.03, 0)
    drop.visible = false
    soap.userData.toggle = (on: boolean) => (drop.visible = on)
  }
  // Folded hand towels in a bronze tray, and a small arrangement.
  h.tray(g, x0 + 0.38, z0 + 0.3, top, 0.28, 0.2)
  for (let i = 0; i < 4; i++) h.span(g, x.paper, x0 + 0.29, x0 + 0.47, top + 0.03 + i * 0.022, top + 0.05 + i * 0.022, z0 + 0.22, z0 + 0.38)
  h.foliage(g, x0 + 0.38, z1 - 0.3, top, 0.6)
  info(a, { min: new Vector3(x0, top - 0.2, z0), max: new Vector3(x0 + 0.6, top + 1.4, z1) }, { title: 'Vanity', kind: 'Washroom · Vanity counter', body: 'A floating counter of honed dark emperador marble with undermount basins, wall-mounted brushed-brass spouts on touch sensors, back-lit mirror to the full run, and folded linen hand towels.', specs: [`${basins} basins`, 'Touch-sensor brass taps', 'Warm 2700 K back-lit mirror'] }, `${name}_vanity`)
}

/** A brushed-steel hand dryer on the wall, facing (fx, fz); it runs when switched on. */
function dryer(a: Area, name: string, x: number, z: number, fx: number, fz: number) {
  const { h, g, x: m } = a
  const at = new Group()
  at.position.set(x, FL + 1.15, z)
  at.rotation.y = Math.atan2(fx, fz)
  g.add(at)
  const unit = toggle(at, `${name}_dryer`, 'Hand dryer', false, () => {})
  h.soft(unit, 0.3, 0.45, 0.1, 0.02, m.steel, 0, 0, 0.05).userData.front = true
  h.box(unit, 0.2, 0.02, 0.05, m.iron, 0, -0.21, 0.07)
  const air = new Mesh(new CylinderGeometry(0.05, 0.09, 0.28, 16, 1, true), m.water)
  air.position.set(0, -0.38, 0.07)
  air.visible = false
  unit.add(air)
  const led = h.box(unit, 0.04, 0.006, 0.004, m.iron, 0.09, 0.18, 0.101)
  unit.userData.toggle = (on: boolean) => {
    air.visible = on
    led.material = on ? m.indicator : m.iron
  }
  // The sanitary bin beneath it.
  h.cyl(at, 0.14, 0.13, 0.42, m.steel, 0, -0.94, 0.16, 24)
  h.cyl(at, 0.145, 0.145, 0.02, m.steelDark, 0, -0.72, 0.16, 24)
}

/** Lines a room's walls in marble to the ceiling, over a dark stone skirting. */
function lining(a: Area, r: { x0: number; x1: number; z0: number; z1: number }, doorAt: [number, number]) {
  const { h, f, g } = a
  const x0 = r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  const H = FL + WC_CEIL
  const t = 0.02
  for (const [za, zb] of [[z0, doorAt[0]], [doorAt[1], z1]]) if (zb - za > 0.05) {
    h.span(g, f.stone, x0, x0 + t, FL + 0.12, H, za, zb)
    h.span(g, f.stoneDark, x0, x0 + t + 0.01, FL, FL + 0.12, za, zb)
  }
  h.span(g, f.stone, x0, x0 + t, FL + 2.3, H, doorAt[0], doorAt[1])
  h.span(g, f.stone, x1 - t, x1, FL + 0.12, H, z0, z1)
  for (const z of [z0, z1 - t]) {
    h.span(g, f.stone, x0, x1, FL + 0.12, H, z, z + t)
    h.span(g, f.stoneDark, x0, x1, FL, FL + 0.12, z, z + t + 0.01)
  }
}

export function buildWashrooms(a: Area) {
  const { h, f, x, g } = a
  lining(a, LADIES, [10.6, 11.5])
  lining(a, GENTS, [18.3, 19.2])
  const x1 = LADIES.x1 - WT / 2 - 0.02

  // Ladies: two cubicles and the accessible one, a three-basin vanity, a dryer, a screen.
  cubicles(a, 'ladies', LADIES.z0 + WT / 2 + 0.02, [0.95, 0.95, 1.85], x1)
  vanity(a, 'ladies', 12.05, 14.45, 2)
  dryer(a, 'ladies', 7.2, LADIES.z1 - WT / 2 - 0.03, 0, -1)
  // The privacy screen inside the door, so the room is not seen from the corridor.
  h.span(g, f.walnut, LADIES.x0 + 0.95, LADIES.x0 + 0.98, FL + 0.12, FL + 2.1, LADIES.z0 + 0.1, 11.75)
  h.box(g, 0.008, 0.38, 0.26, x.signLadies, LADIES.x0 - WT / 2 - 0.005, FL + 1.6, 12.0)
  lightSwitch(a, LADIES.x0 + WT / 2 + 0.025, 11.75, FL + 1.2, 1, 0, 'Washroom lights')
  // A vase of white orchids on a stone ledge by the screen.
  h.span(g, f.stoneTop, LADIES.x0 + 0.1, LADIES.x0 + 0.4, FL + 0.95, FL + 0.98, 11.8, 12.0)

  // Gents: two cubicles and the accessible one, two urinals behind a modesty screen, two basins.
  cubicles(a, 'gents', GENTS.z0 + WT / 2 + 0.02, [0.95, 0.95, 1.85], x1)
  vanity(a, 'gents', 15.6, 17.9, 2)
  for (const [i, ux] of [[0, 6.35], [1, 7.15]] as [number, number][]) {
    const zw = GENTS.z0 + WT / 2 + 0.02
    h.soft(g, 0.36, 0.62, 0.34, 0.1, x.porcelain, ux, FL + 0.82, zw + 0.17)
    h.box(g, 0.28, 0.4, 0.02, x.iron, ux, FL + 0.82, zw + 0.33)
    const flush = toggle(g, `gents_urinal_${i}`, 'Urinal flush', false, () => {})
    flush.position.set(ux, FL + 1.3, zw + 0.012)
    h.box(flush, 0.1, 0.14, 0.012, x.chrome, 0, 0, 0).userData.front = true
    h.box(g, 0.08, 0.004, 0.04, x.indicator, ux, FL + 1.39, zw + 0.02)
  }
  h.span(g, f.stoneDark, 6.72, 6.78, FL + 0.45, FL + 1.65, GENTS.z0 + 0.1, GENTS.z0 + 0.6)
  dryer(a, 'gents', 7.2, GENTS.z1 - WT / 2 - 0.03, 0, -1)
  h.box(g, 0.008, 0.38, 0.26, x.signGents, LADIES.x0 - WT / 2 - 0.005, FL + 1.6, 17.95)
  lightSwitch(a, GENTS.x0 + WT / 2 + 0.025, 18.05, FL + 1.2, 1, 0, 'Washroom lights')
  h.span(g, f.walnut, GENTS.x0 + 0.95, GENTS.x0 + 0.98, FL + 0.12, FL + 2.1, 18.05, GENTS.z1 - 0.1)

  lamp(a, 6.8, FL + 2.5, 12.5, 3.2, 5.5, '#fff0dc')
  lamp(a, 6.8, FL + 2.5, 17.0, 3.2, 5.5, '#fff0dc')
}
