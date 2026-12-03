import { CylinderGeometry, Group, Mesh, Vector3 } from 'three'
import { rectPts } from '../lobby/parts'
import { cabinetDoor, door, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { BAND, BRIDAL, FL, STAFF_G, STAFF_L, WINE, WT } from './plan'
import { architrave, ceiling, floor, wallX, wallZ } from './shell'
import { wc } from './washrooms'

/*
 * The staff changing rooms, Ladies and Gents, side by side by the staff cafeteria on the service
 * corridor: what a five-star house gives its own people, finished to the standard of its guest
 * rooms rather than a back corridor's.
 *
 *   lockers    walnut full-height lockers down both walls, each with its brass number, a hanging
 *              rail and a shelf, their doors opening; a walnut bench on brushed legs between them
 *   washroom   behind a partition with an opening, two vanities under lit mirrors on its back,
 *              and along the far wall two WC cubicles and two showers in stone, behind walnut and
 *              glass doors
 */

const PI = Math.PI
const X0 = BAND.x0 + 0.075
const X1 = BAND.x1 - WT / 2
/** The partition between the lockers and the washroom, and the cubicles' fronts. */
const PART = -14.6
const CUB = -16.0

/** The band's walls: the back lining and the walls between its four rooms. */
export function buildBandShell(a: Area) {
  const { f } = a
  wallZ(a, f.plaster, BAND.x0, BRIDAL.z0, STAFF_G.z1)
  for (const z of [BRIDAL.z1, WINE.z1, STAFF_L.z1, STAFF_G.z1]) wallX(a, f.plaster, z, BAND.x0, BAND.x1)
}

function room(a: Area, r: typeof STAFF_L, gender: 'Ladies' | 'Gents') {
  const { h, f, x, g } = a
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  const zc = (z0 + z1) / 2
  const key = gender.toLowerCase()
  floor(a, f.travertine, { x0: PART, x1: X1, z0, z1 })
  floor(a, f.stone, { x0: X0, x1: PART, z0, z1 })
  architrave(a, f.bronze, 'z', BAND.x1, r.door.z0, r.door.z1, 2.3)
  door(a, g, { name: `staff_${key}`, label: `Staff Changing · ${gender}`, hinge: [BAND.x1, r.door.z0], dir: [0, 1], swing: [-1, 0], width: r.door.z1 - r.door.z0, height: 2.29, y: FL, leaf: f.walnut, plate: x.plate('STAFF CHANGING', gender) })
  lightSwitch(a, X1 - 0.02, r.door.z1 + 0.25, FL + 1.2, -1, 0, 'Changing room lights')

  // The lockers down both walls: walnut, full height, a brass number each, doors that open.
  const lx0 = PART + 0.3
  const lx1 = X1 - 1.15
  const n = Math.floor((lx1 - lx0) / 0.42)
  const lw = (lx1 - lx0) / n
  const bank = new Group()
  g.add(bank)
  for (const side of [-1, 1]) {
    const face = side < 0 ? z0 + 0.52 : z1 - 0.52
    const back = side < 0 ? z0 : z1
    h.span(bank, f.walnut, lx0, lx1, FL, FL + 0.1, Math.min(back, face), Math.max(back, face))
    h.span(bank, f.walnut, lx0, lx1, FL + 1.95, FL + 2.0, Math.min(back, face), Math.max(back, face))
    h.span(bank, f.stoneTop, lx0 - 0.01, lx1 + 0.01, FL + 2.0, FL + 2.03, Math.min(back, face) - 0.01, Math.max(back, face) + 0.01)
    for (let i = 0; i < n; i++) {
      const u = lx0 + i * lw
      // The carcass: dividers, a shelf and a rail inside.
      h.span(bank, f.walnut, u, u + 0.018, FL + 0.1, FL + 1.95, Math.min(back, face), Math.max(back, face))
      h.span(bank, x.whiteSheet, u + 0.02, u + lw - 0.02, FL + 1.6, FL + 1.615, Math.min(back, face) + 0.02, Math.max(back, face) - 0.02)
      h.cyl(bank, 0.008, 0.008, lw - 0.06, f.brass, u + lw / 2, FL + 1.5, (back + face) / 2, 6).rotation.z = PI / 2
      if (i % 3 === 1) h.soft(bank, lw - 0.1, 0.9, 0.08, 0.02, i % 2 ? x.folder : f.linen, u + lw / 2, FL + 1.0, (back + face) / 2)
      const d = cabinetDoor(a, g, `staff_${key}_locker_${side}_${i}`, `Locker ${(side < 0 ? 0 : n) + i + 1}`, [u + 0.004, FL + 0.11, face], [1, 0], [0, side < 0 ? 1 : -1], lw - 0.008, 1.83, f.walnut)
      a.h.box(d, 0.06, 0.03, 0.004, f.brass, lw / 2, 1.55, 0.012 * (side < 0 ? 1 : -1))
    }
  }
  info(a, { min: new Vector3(lx0, FL, z0), max: new Vector3(lx1, FL + 2.05, z1) }, { title: 'Staff lockers', kind: `Staff changing · ${gender}`, body: 'A locker each for every colleague on the shift: walnut, full height, numbered in brass, with a hanging rail for the uniform and a shelf above it. Uniforms are issued clean to each locker.', specs: [`${2 * n} lockers`, 'Hanging rail and shelf in each', 'Keyless locks on the staff card'] }, `${key}_lockers`)
  // The bench down the middle, and a grooming mirror by the door.
  h.span(g, f.walnut, lx0 + 0.3, lx1 - 0.3, FL + 0.42, FL + 0.46, zc - 0.2, zc + 0.2)
  for (const bx of [lx0 + 0.5, lx1 - 0.5]) for (const bz of [zc - 0.14, zc + 0.14]) h.cyl(g, 0.018, 0.018, 0.42, x.steel, bx, FL + 0.21, bz, 10)
  h.span(g, f.bronze, X1 - 0.03, X1, FL + 0.7, FL + 2.1, r.door.z1 + 0.5, r.door.z1 + 1.1)
  h.span(g, f.mirror, X1 - 0.035, X1 - 0.03, FL + 0.75, FL + 2.05, r.door.z1 + 0.55, r.door.z1 + 1.05)

  // The partition, open in its middle, the two vanities on its back.
  wallZ(a, f.plaster, PART, r.z0, r.z1, [[zc - 0.5, zc + 0.5, 2.3]], 0.12, 2.95)
  architrave(a, f.bronze, 'z', PART, zc - 0.5, zc + 0.5, 2.3, 0.12)
  for (const [va, vb] of [[z0 + 0.05, zc - 0.6], [zc + 0.6, z1 - 0.05]]) {
    const vc = (va + vb) / 2
    h.span(g, f.stoneDark, PART - 0.5, PART - 0.06, FL + 0.7, FL + 0.84, va, vb)
    h.cyl(g, 0.17, 0.14, 0.02, x.porcelain, PART - 0.28, FL + 0.845, vc, 24)
    h.span(g, f.mirror, PART - 0.07, PART - 0.06, FL + 1.05, FL + 1.95, va + 0.05, vb - 0.05)
    h.span(g, a.lit.led, PART - 0.075, PART - 0.065, FL + 1.95, FL + 1.97, va + 0.05, vb - 0.05)
    const tap = toggle(g, `staff_${key}_tap_${vc.toFixed(1)}`, 'Tap', false, () => {})
    tap.position.set(PART - 0.08, FL + 1.0, vc)
    h.box(tap, 0.14, 0.022, 0.025, f.brass, -0.07, 0, 0).userData.front = true
    const stream = new Mesh(new CylinderGeometry(0.005, 0.007, 0.14, 10), x.water)
    stream.position.set(-0.13, -0.08, 0)
    stream.visible = false
    tap.add(stream)
    tap.userData.toggle = (on: boolean) => (stream.visible = on)
  }
  // The far wall: two WC cubicles and two showers in stone, behind walnut and glass doors.
  const w = (z1 - z0) / 4
  for (let i = 0; i < 4; i++) {
    const za = z0 + i * w
    const zb = za + w
    const shower = i >= 2
    if (i > 0) h.span(g, shower ? f.stone : f.walnut, CUB, X0, FL, FL + 2.3, za - 0.015, za + 0.015)
    h.span(g, f.walnut, CUB - 0.03, CUB, FL + 2.1, FL + 2.3, za, zb)
    for (const [pa, pb] of [[za, za + 0.06], [zb - 0.06, zb]]) h.span(g, f.walnut, CUB - 0.03, CUB, FL, FL + 2.1, pa, pb)
    door(a, g, { name: `staff_${key}_cub_${i}`, label: shower ? 'Shower' : 'WC cubicle', hinge: [CUB - 0.015, za + 0.06], dir: [0, 1], swing: [1, 0], width: w - 0.12, height: 2.0, y: FL + 0.05, leaf: shower ? f.clearGlass : f.walnut, t: shower ? 0.012 : 0.03 })
    const cz = (za + zb) / 2
    if (shower) {
      h.span(g, f.stone, X0, X0 + 0.02, FL, FL + 2.3, za, zb)
      h.span(g, f.stoneDark, CUB + 0.05, X0 - 0.02, FL - 0.005, FL + 0.005, za + 0.05, zb - 0.05)
      h.cyl(g, 0.012, 0.012, 0.4, f.brass, X0 + 0.25, FL + 2.0, cz, 8).rotation.z = PI / 2
      h.cyl(g, 0.1, 0.1, 0.012, f.brass, X0 + 0.45, FL + 1.98, cz, 24)
      const run = toggle(g, `staff_${key}_shower_${i}`, 'Shower', false, () => {})
      run.position.set(X0 + 0.03, FL + 1.1, cz)
      h.cyl(run, 0.035, 0.035, 0.03, f.brass, 0.01, 0, 0, 16).userData.front = true
      const spray = new Mesh(new CylinderGeometry(0.09, 0.2, 1.9, 16, 1, true), x.water)
      spray.position.set(0.42, 0.0, 0)
      spray.visible = false
      run.add(spray)
      run.userData.toggle = (on: boolean) => (spray.visible = on)
      h.cyl(g, 0.03, 0.03, 0.15, x.polyWhite, X0 + 0.05, FL + 1.25, cz + w / 2 - 0.15, 12)
    } else {
      h.span(g, f.stone, X0, X0 + 0.22, FL, FL + 1.05, za + 0.05, zb - 0.05)
      wc(a, `staff_${key}_wc_${i}`, X0 + 0.22, cz, 1)
      h.cyl(g, 0.055, 0.055, 0.1, x.paper, X0 + 0.7, FL + 0.72, za + 0.08, 16).rotation.x = PI / 2
    }
    h.cyl(g, 0.045, 0.045, 0.01, a.lit.downlight, (CUB + X0) / 2, FL + 2.94, cz, 12)
  }
  info(a, { min: new Vector3(X0, FL, z0), max: new Vector3(PART, FL + 2.3, z1) }, { title: 'Staff washroom', kind: `Staff changing · ${gender}`, body: 'Two WC cubicles and two showers in honed stone with brass fittings, and two vanities under lit mirrors: for colleagues coming on and going off shift, especially the kitchen and banquet teams.', specs: ['2 WCs, 2 showers, 2 basins'] }, `${key}_washroom`)
  // Ceilings: plaster over the lockers, a lower one over the wet area.
  ceiling(a, { x0: PART, x1: X1, z0, z1 }, r.ceiling, f.soffit, 1.6)
  a.h.plate(g, rectPts(X0, PART, z0, z1), [], FL + 2.95, f.ceiling)
  lamp(a, (lx0 + lx1) / 2, FL + 2.5, zc, 3.5, 6.0, '#fff2e0')
  lamp(a, (X0 + PART) / 2, FL + 2.4, zc, 2.6, 4.5, '#fff6ea')
}

export function buildStaffLadies(a: Area) {
  room(a, STAFF_L, 'Ladies')
}
export function buildStaffGents(a: Area) {
  room(a, STAFF_G, 'Gents')
}
