import { Vector3 } from 'three'
import type { Ctx } from '../../basement/build'
import { Lift, type Level } from '../../basement/access'
import { basementMaterials } from '../../basement/materials'
import type { AccessSpec, LiftSpec } from '../../basement/spec'
import type { Kit } from '../../kit'
import { HOTEL_BASEMENT } from '../basement'
import { info, lamp, type Area } from './interact'
import { CORE_B as C, CROSS, FL, WT } from './plan'
import { COREB_OPEN } from '../first/plan'

/*
 * Core B (G-22): the second pair of guest lifts, at the north end of the cross corridor, from the
 * ground to the fourth floor. They are the basement's lifts in every working part (basement/access):
 * call buttons that light, cars that ride their shafts with the walker in them, landing and car
 * doors that slide open only when the car stands level, displays that count the floors, a car
 * panel for every stop. Here they open through a dark marble portal in the corridor; on each floor
 * above, onto a small lift lobby before the guest-room corridors.
 */

/** Car size (as the core A cars), its centre from the corridor face, the shafts' walls. */
const W = 1.6
const D = 1.4
const FACE_O = 0.9
const T = 0.2
/** The stops above the ground: the same floors core A serves. */
const ABOVE = HOTEL_BASEMENT.access.above!.floors.filter((f) => !f.lifts)
const TOP = Math.max(...ABOVE.map((f) => f.y))
const CEIL = 2.8
const OPEN: [number, number][] = C.lifts.map((x) => [x - 0.6, x + 0.6])
const HEAD = 2.29

export interface CoreB {
  lifts: Lift[]
}

export function buildCoreB(a: Area, kit: Kit): CoreB {
  const { h, f, x, g } = a
  const m = basementMaterials(kit, a.lighting)
  const ctx = { k: kit, m, lighting: a.lighting } as unknown as Ctx
  const face = C.face
  const z0 = face
  const specs: LiftSpec[] = C.lifts.map((lx, i) => ({ x: lx, z: face + FACE_O, w: W, d: D, door: '-z', call: i === 0 ? -1 : 1, plate: ['13 PERSONS', '1000 kg · Terranova'] }))
  const access = { rect: { x0: C.lobby.x0, x1: C.lobby.x1, z0, z1: 15 }, face: '-z' } as unknown as AccessSpec

  // The shafts: their walls from the ground to the overrun over the fourth floor.
  const sz0 = face + FACE_O - D / 2 - 0.05
  const sz1 = face + FACE_O + D / 2 + 0.2
  const sx0 = C.lifts[0] - W / 2 - 0.2
  const sx1 = C.lifts[1] + W / 2 + 0.2
  const yTop = TOP + 2.95
  for (const wx of [sx0 - T, C.lifts[0] + W / 2 + 0.2, sx1]) h.span(g, f.plaster, wx, wx + T, FL - 0.06, yTop, sz0, sz1 + T)
  h.span(g, f.plaster, sx0 - T, sx1 + T, FL - 0.06, yTop, sz1, sz1 + T)
  h.span(g, f.plaster, sx0 - T, sx1 + T, yTop, yTop + 0.25, sz0, sz1 + T)
  // In each shaft's pit, a buffer; its walls darker below each landing (what is seen of them).
  for (const lx of C.lifts) h.span(g, x.steelDark, lx - 0.15, lx + 0.15, FL - 0.06, FL - 0.02, sz0 + 0.3, sz1 - 0.3)

  // The front wall above the ground: each storey's, with the two doorways, up to the overrun.
  const stops = [FL, ...ABOVE.map((s) => s.y)].sort((p, q) => p - q)
  for (let i = 0; i < stops.length; i++) {
    const y0 = i === 0 ? FL + 3.05 : stops[i]
    const y1 = i + 1 < stops.length ? stops[i + 1] : yTop
    if (i === 0) {
      h.span(g, f.plaster, C.lobby.x0 - 0.1, C.lobby.x1 + 0.1, y0, y1, face, face + WT)
      continue
    }
    let at = C.lobby.x0 - 0.1
    for (const [o0, o1] of OPEN) {
      h.span(g, f.plaster, at, o0, y0 - 0.2, y1, face, face + WT)
      h.span(g, f.plaster, o0, o1, y0 + HEAD, y1, face, face + WT)
      at = o1
    }
    h.span(g, f.plaster, at, C.lobby.x1 + 0.1, y0 - 0.2, y1, face, face + WT)
  }

  // The ground floor portal: dark marble piers between and beside the doors and a frieze over
  // them, a bronze reveal round each door's own steel frame, a lit name over the pair.
  const pz = face - 0.03
  const R = 0.71
  const top = FL + 2.85
  const cuts = C.lifts.map((lx) => [lx - R, lx + R])
  let at = C.lobby.x0 + 0.05
  for (const [c0, c1] of cuts) {
    h.span(g, f.stoneDark, at, c0, FL, top, face - 0.004, face)
    h.span(g, f.stoneDark, c0, c1, FL + 2.62, top, face - 0.004, face)
    at = c1
  }
  h.span(g, f.stoneDark, at, C.lobby.x1 - 0.05, FL, top, face - 0.004, face)
  for (const [c0, c1] of cuts) {
    h.span(g, f.bronze, c0 - 0.05, c0, FL, FL + 2.62, pz - 0.05, face)
    h.span(g, f.bronze, c1, c1 + 0.05, FL, FL + 2.62, pz - 0.05, face)
    h.span(g, f.bronze, c0 - 0.05, c1 + 0.05, FL + 2.62, FL + 2.67, pz - 0.05, face)
  }
  h.span(g, a.lit.led, C.lobby.x0 + 0.1, C.lobby.x1 - 0.1, top - 0.01, top, pz - 0.06, pz - 0.02)
  const cx = (C.lifts[0] + C.lifts[1]) / 2
  h.box(g, 1.2, 0.11, 0.01, x.plate('GUEST LIFTS', 'Floors 1 – 4'), cx, FL + 2.76, pz - 0.03)
  // Bronze planters of orchids at either end of the portal.
  for (const px of [C.lobby.x0 + 0.27, C.lobby.x1 - 0.27]) {
    h.cyl(g, 0.17, 0.13, 0.7, f.bronze, px, FL + 0.35, pz - 0.25, 24)
    h.cyl(g, 0.155, 0.155, 0.02, f.soil, px, FL + 0.69, pz - 0.25, 20)
    h.orchid(g, px, pz - 0.25, FL + 0.7, 1.0)
  }
  // A runner of the lobby's inlay before the doors.
  h.span(g, f.floorInlay, C.lobby.x0 + 0.3, C.lobby.x1 - 0.3, FL - 0.01, FL + 0.0015, CROSS.z1 - 1.6, CROSS.z1 - 1.45)
  lamp(a, cx, FL + 2.6, CROSS.z1 - 1.2, 4.0, 6.5, '#ffe3c0')

  // The lift lobby on each floor above: floor, walls round it, a lit ceiling, a sign, a seat.
  const L = C.lobby
  for (const s of ABOVE) {
    const y = s.y
    h.span(g, f.floor, L.x0 - 0.1, L.x1 + 0.1, y - 0.2, y, L.z0 - 0.1, face)
    // On the first floor the lobby's west side opens onto the cross corridor (first/plan.ts): the
    // spa, the gym and the meeting rooms are reached from it. Above, the lobby is closed.
    // L1 and L2 open onto their cross corridors (L2's fitted in ../service).
    if (s.level === 1 || s.level === 2) {
      const wx0 = L.x0 - 0.1 - WT
      const wx1 = L.x0 - 0.1
      h.span(g, f.plaster, wx0, wx1, y - 0.2, y + CEIL + 0.3, L.z0 - 0.1 - WT, COREB_OPEN.z0)
      h.span(g, f.plaster, wx0, wx1, y - 0.2, y + CEIL + 0.3, COREB_OPEN.z1, face + WT)
      h.span(g, f.plaster, wx0, wx1, y + COREB_OPEN.head, y + CEIL + 0.3, COREB_OPEN.z0, COREB_OPEN.z1)
      for (const zz of [COREB_OPEN.z0, COREB_OPEN.z1]) h.span(g, f.stoneDark, wx0 - 0.02, wx1 + 0.02, y, y + COREB_OPEN.head, zz - 0.04, zz + 0.04)
      h.span(g, f.stoneDark, wx0 - 0.02, wx1 + 0.02, y + COREB_OPEN.head, y + COREB_OPEN.head + 0.06, COREB_OPEN.z0 - 0.04, COREB_OPEN.z1 + 0.04)
    } else h.span(g, f.plaster, L.x0 - 0.1 - WT, L.x0 - 0.1, y - 0.2, y + CEIL + 0.3, L.z0 - 0.1 - WT, face + WT)
    h.span(g, f.plaster, L.x1 + 0.1, L.x1 + 0.1 + WT, y - 0.2, y + CEIL + 0.3, L.z0 - 0.1 - WT, face + WT)
    h.span(g, f.walnut, L.x0 - 0.1, L.x1 + 0.1, y - 0.2, y + CEIL + 0.3, L.z0 - 0.1 - WT, L.z0 - 0.1)
    h.span(g, f.ceiling, L.x0 - 0.1, L.x1 + 0.1, y + CEIL, y + CEIL + 0.02, L.z0 - 0.1, face)
    h.span(g, m.led, L.x0 + 0.4, L.x1 - 0.4, y + CEIL - 0.005, y + CEIL, (L.z0 + face) / 2 - 0.3, (L.z0 + face) / 2 + 0.3)
    let ax = L.x0
    for (const [o0, o1] of OPEN) {
      h.span(g, f.stoneDark, ax, o0 + 0.05, y, y + 2.75, face - 0.004, face)
      h.span(g, f.stoneDark, o0 + 0.05, o1 - 0.05, y + HEAD, y + 2.75, face - 0.004, face)
      ax = o1 - 0.05
    }
    h.span(g, f.stoneDark, ax, L.x1, y, y + 2.75, face - 0.004, face)
    h.box(g, 1.6, 0.2, 0.01, x.plate(`FLOOR ${s.name}`, HOTEL_BASEMENT.access.above!.label(s.level)), cx, y + 2.55, face - 0.03)
    h.span(g, f.stoneTop, cx - 0.6, cx + 0.6, y + 0.42, y + 0.46, L.z0 - 0.1, L.z0 + 0.35)
    h.soft(g, 1.1, 0.12, 0.4, 0.03, f.boucle, cx, y + 0.52, L.z0 + 0.12)
  }

  // The lifts, ground first in the car but listed from the top, as the controller wants.
  const levels: Level[] = [
    ...ABOVE.slice().sort((p, q) => q.y - p.y).map((s) => ({ level: s.level, y: s.y, name: s.name })),
    { level: 0, y: FL, name: 'G' },
  ]
  const lifts = specs.map((sp, i) => {
    const lift = new Lift(ctx, sp, access, levels, 2 + i, () => g)
    g.add(lift.car)
    lift.park(0)
    return lift
  })
  info(a, { min: new Vector3(C.lobby.x0, FL, CROSS.z1 - 0.6), max: new Vector3(C.lobby.x1, FL + 2.6, face) }, {
    title: 'Guest lifts · Core B',
    kind: 'Vertical transport',
    body: 'Two 13-person passenger lifts from the ground floor to the fourth, serving the restaurant, ballroom and the guest-room floors. Press the call button, step in when the doors open, and choose a floor on the car panel (or the number keys).',
    specs: ['2 × 1000 kg, 1.5 m/s', 'G · 1 · 2 · 3 · 4', 'Doors hold while someone stands in them'],
  }, 'coreb')
  return { lifts }
}
