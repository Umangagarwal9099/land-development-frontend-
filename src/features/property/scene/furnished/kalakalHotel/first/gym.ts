import { Vector3 } from 'three'
import { cabinetDoor, doublePair, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import {
  bench, barbellRack, bike, crossTrainer, dumbbellRack, functionalTrainer, kettlebell, plateTree, rower, stairClimber, station, treadmill,
} from './gymKit'
import { bar, disc, liveScreen, tube, type L1 } from './parts'
import { GYM, WT } from './plan'
import { glazing } from './shell'

/*
 * The Luxury Gym (1-14): 9.0 × 14.0 m in the north-west corner of the first floor, glass on two
 * sides — west over the pool deck, north over the lane — and laid out as a hotel fitness centre is,
 * in bands from the glass:
 *
 *   the cardio line, facing the pool: four treadmills, two cross-trainers and a stair climber, with
 *   the 2 m safety zone behind the belts kept clear; the bikes and a walnut water rower behind it;
 *   a line of three selectorised stations; and before a mirror wall, the free weights (dumbbells to
 *   35 kg, two benches, plates and barbells). In the north-east corner, on a warm grey rubber, the
 *   functional zone: a dual-pulley trainer on the glass, a rig with suspension straps, kettlebells,
 *   medicine balls, plyo boxes and mats. By the door, the welcome station: towels, chilled water,
 *   fruit, and a bank of day lockers.
 *
 * Charcoal rubber sports flooring in 1 m tiles throughout (thicker under the weights), oak slats on
 * black felt to the solid walls, a plaster ceiling at 3.3 m with three long lit coffers.
 */

const PI = Math.PI

export function buildGym(a: L1) {
  const { h, f, p, g, x } = a
  const G = GYM
  const FL = a.fl
  const C = G.ceiling
  const x0 = G.x0 + WT / 2
  const z1 = G.z1 - WT / 2

  /* --- the floor: sports rubber, heavy tiles under the weights, warm grey under the functional zone --- */
  floor(a, p.rubber, { x0: G.x0, x1: G.x1, z0: G.z0, z1: G.weights.z0 }, { x0: G.x0, x1: G.weights.x0, z0: G.weights.z0, z1: G.z1 })
  floor(a, p.rubberHeavy, { x0: G.weights.x0, x1: G.functional.x0, z0: G.weights.z0, z1: G.z1 })
  // The functional zone's tiles sit 10 mm proud, edged in oak.
  floor(a, p.functional, { x0: G.functional.x0, x1: G.x1, z0: G.functional.z0, z1: G.z1 })
  h.span(g, p.functional, G.functional.x0, G.x1 - 0.05, FL, FL + 0.01, G.functional.z0, G.z1 - 0.1)
  h.span(g, p.oakLight, G.functional.x0 - 0.04, G.functional.x0, FL, FL + 0.012, G.functional.z0, G.z1 - 0.1)
  h.span(g, p.oakLight, G.functional.x0, G.x1 - 0.05, FL, FL + 0.012, G.functional.z0 - 0.04, G.functional.z0)
  // Painted lanes on the functional floor: a sprint lane and a mobility grid.
  for (const xx of [12.1, 13.6]) h.span(g, x.paper, xx - 0.025, xx + 0.025, FL + 0.0105, FL + 0.0112, -18.7, -14.6)

  /* --- the walls: the door wall and the yoga studio's --- */
  wallZ(a, f.plaster, G.x0, G.z0, G.z1, [[G.door.z0, G.door.z1, 2.45]])
  wallX(a, f.plaster, G.z1, G.x0, G.x1)
  glazing(a, 'x', G.z0 + 0.02, G.x0 + 0.08, G.x1 - 0.08, 1, C, p.frame)
  glazing(a, 'z', G.x1 - 0.02, G.z0 + 0.08, G.z1 - 0.08, -1, C, p.frame)
  // Sheer roller blinds at the head of the glass, rolled up.
  for (const [ax, at, a0, a1] of [['x', G.z0 + 0.14, G.x0 + 0.1, G.x1 - 0.1], ['z', G.x1 - 0.14, G.z0 + 0.1, G.z1 - 0.1]] as const) {
    if (ax === 'x') h.span(g, p.frame, a0, a1, FL + C - 0.16, FL + C - 0.06, at - 0.05, at + 0.05)
    else h.span(g, p.frame, at - 0.05, at + 0.05, FL + C - 0.16, FL + C - 0.06, a0, a1)
  }

  // The door wall (x 5.4): oak slats on black felt, mirror panels where the strength line works.
  const slatRun = (z0: number, z1: number) => h.panel(g, p.slats, x0, x0 + 0.04, FL + 0.12, FL + C - 0.05, z0, z1)
  slatRun(G.z0 + 0.1, -21.4)
  slatRun(-16.8, G.door.z0 - 0.35)
  h.span(g, f.stoneDark, x0, x0 + 0.05, FL, FL + 0.12, G.z0 + 0.1, G.door.z0 - 0.1)
  h.span(g, p.frame, x0, x0 + 0.03, FL + 0.12, FL + 2.45, -21.4, -18.9)
  h.span(g, f.mirror, x0 + 0.03, x0 + 0.035, FL + 0.16, FL + 2.41, -21.36, -18.94)
  // The yoga wall (z −12): a mirror the length of the free weights, slats either side.
  h.span(g, p.frame, G.weights.x0 - 0.05, G.weights.x1 + 0.05, FL + 0.1, FL + 2.5, z1 - 0.03, z1)
  h.span(g, f.mirror, G.weights.x0 - 0.01, G.weights.x1 + 0.01, FL + 0.14, FL + 2.46, z1 - 0.035, z1 - 0.03)
  h.panel(g, p.slats, G.weights.x1 + 0.1, G.x1 - 0.15, FL + 0.12, FL + C - 0.05, z1 - 0.04, z1)
  h.panel(g, p.slats, G.x0 + 1.85, G.weights.x0 - 0.1, FL + 0.12, FL + C - 0.05, z1 - 0.04, z1)
  h.span(g, f.stoneDark, G.x0 + 0.1, G.x1 - 0.1, FL, FL + 0.12, z1 - 0.05, z1)
  // The gym's name in brass letters over the mirror.
  h.box(g, 2.2, 0.16, 0.01, x.plate('TERRANOVA FITNESS', 'Open 24 hours · residents & guests'), (G.weights.x0 + G.weights.x1) / 2, FL + 2.72, z1 - 0.05)

  /* --- the door: a pair of glass leaves in bronze, opening out into the corridor --- */
  doublePair(a, g, { name: 'gym', label: 'Gym', hinge: [G.x0, G.door.z0], dir: [0, 1], swing: [-1, 0], width: G.door.z1 - G.door.z0, height: 2.44, y: FL, leaf: a.x.glassPartition, handle: f.bronze, t: 0.02 })
  for (const zz of [G.door.z0, G.door.z1]) h.span(g, f.bronze, G.x0 - WT / 2 - 0.02, G.x0 + WT / 2 + 0.02, FL, FL + 2.5, zz - (zz === G.door.z0 ? 0.05 : 0), zz + (zz === G.door.z1 ? 0.05 : 0))
  h.span(g, f.bronze, G.x0 - WT / 2 - 0.02, G.x0 + WT / 2 + 0.02, FL + 2.44, FL + 2.5, G.door.z0, G.door.z1)
  h.box(g, 0.006, 0.12, 0.5, x.plate('GYM', 'Fitness centre'), G.x0 - WT / 2 - 0.006, FL + 1.62, G.door.z0 - 0.45)
  lightSwitch(a, x0 + 0.03, G.door.z0 - 0.18, FL + 1.2, 1, 0, 'Gym lights')

  /* --- the ceiling: plaster at 3.3 m, three long lit coffers, downlights between --- */
  const coffers = [
    rectPts(G.x0 + 0.7, G.x1 - 0.7, -25.4, -22.8),
    rectPts(G.x0 + 0.7, G.functional.x0 - 0.3, -19.2, -15.8),
    rectPts(G.weights.x0, G.weights.x1, -14.6, -12.7),
  ]
  const raft = rectPts(G.functional.x0 + 0.25, G.x1 - 0.35, -18.6, -13.0)
  h.plate(g, rectPts(G.x0, G.x1, G.z0, G.z1), [...coffers, raft], FL + C, f.soffit)
  for (const c of coffers) {
    h.ribbon(g, c, FL + C - 0.01, FL + C + 0.14, a.lit.led)
    h.plate(g, c, [], FL + C + 0.14, f.soffitField)
  }
  // Long linear slots down the cardio coffer, over each machine's console.
  for (const lx of [6.45, 7.65, 8.85, 10.05, 11.35, 12.55, 13.65]) h.span(g, a.lit.led, lx - 0.02, lx + 0.02, FL + C + 0.12, FL + C + 0.135, -25.1, -23.1)
  for (const lx of [7.0, 8.8, 10.6]) h.span(g, a.lit.led, lx - 0.02, lx + 0.02, FL + C + 0.12, FL + C + 0.135, -18.9, -16.1)
  // An oak-slatted acoustic raft over the functional zone.
  h.plate(g, raft, [], FL + C + 0.12, p.feltSlate)
  for (let xx = G.functional.x0 + 0.32; xx < G.x1 - 0.4; xx += 0.11) h.span(g, p.oakLight, xx, xx + 0.05, FL + C - 0.02, FL + C + 0.11, -18.55, -13.05)
  for (const [dx, dz] of [[6.6, -21.9], [8.6, -21.9], [10.6, -21.9], [12.6, -21.9], [6.6, -15.0], [9.2, -15.2], [12.3, -12.6], [6.3, -13.2], [13.8, -19.6]] as [number, number][]) downlight(a, dx, dz, FL + C)
  // Ceiling speakers.
  for (const [sx, sz] of [[8.0, -21.0], [11.5, -21.0], [8.0, -14.4], [11.0, -15.4]] as [number, number][]) {
    h.cyl(g, 0.11, 0.11, 0.008, f.ceiling, sx, FL + C - 0.004, sz, 24)
    h.cyl(g, 0.1, 0.1, 0.009, x.speakerGrille, sx, FL + C - 0.005, sz, 24)
  }

  /* --- cardio, facing the pool --- */
  G.cardio.treadmills.forEach((tx, i) => treadmill(a, tx, G.cardio.z, 0, i + 1))
  G.cardio.ellipticals.forEach((ex, i) => crossTrainer(a, ex, G.cardio.z + 0.08, 0, i + 1))
  stairClimber(a, G.cardio.climber, G.cardio.z + 0.2, 0)
  G.bikes.upright.forEach((bx, i) => bike(a, bx, G.bikes.z, 0, i + 1))
  bike(a, G.bikes.recumbent, G.bikes.z - 0.15, 0, 3, true)
  bike(a, G.bikes.airBike, G.bikes.z, 0, 4)
  rower(a, G.bikes.rower, G.bikes.z + 0.2, 0)

  /* --- the strength line: users face the mirror wall --- */
  station(a, G.strength.x[0], G.strength.z, PI, 'chest')
  station(a, G.strength.x[1], G.strength.z - 0.15, PI, 'lat')
  station(a, G.strength.x[2], G.strength.z + 0.05, PI, 'leg')

  /* --- free weights before the mirror --- */
  dumbbellRack(a, 9.35, z1 - 0.42, PI, 2.9)
  bench(a, 8.05, -14.35, PI, 1, 0.55)
  bench(a, 9.75, -14.35, PI, 2, 0)
  plateTree(a, 11.05, -13.3)
  barbellRack(a, 10.95, -14.4, -PI / 2)
  // A rubber floor mat for dumbbell work in front of the rack.
  h.span(g, p.rubberBlack, 7.5, 10.4, FL, FL + 0.012, -13.45, -12.95)

  /* --- the functional zone --- */
  const F = G.functional
  functionalTrainer(a, 13.75, -17.6, PI / 2)
  // A rig on the yoga wall: two uprights, a pull-up bar, suspension straps hanging from it.
  const rig = h.at(12.75, z1 - 0.45, 0, FL)
  for (const s of [-1, 1]) {
    bar(rig, [s * 0.8, 0, 0], [s * 0.8, 2.6, 0], 0.08, p.frame, 0.08)
    bar(rig, [s * 0.8, 2.55, 0], [s * 0.8, 2.55, 0.38], 0.06, p.frame, 0.06)
  }
  tube(rig, [-0.8, 2.35, 0], [0.8, 2.35, 0], 0.016, p.knurl)
  tube(rig, [-0.8, 2.58, 0.2], [0.8, 2.58, 0.2], 0.03, p.frame)
  for (const s of [-1, 1]) {
    tube(rig, [s * 0.25, 2.55, 0.2], [s * 0.28, 1.25, 0.15], 0.008, p.mustard, 6)
    tube(rig, [s * 0.32, 1.25, 0.15], [s * 0.24, 1.25, 0.15], 0.014, p.rubberBlack)
  }
  info(a, rig, { title: 'Functional rig', kind: 'Functional training', body: 'A wall rig with a knurled pull-up bar and suspension straps for body-weight training: rows, presses, lunges and core work, at whatever angle the guest sets.', specs: ['Pull-up bar 1.6 m', 'Suspension trainer', 'Rated 300 kg'] }, 'rig')
  // Kettlebells on a two-tier rack against the glass.
  const kb = h.at(G.x1 - 0.42, -14.85, -PI / 2, FL)
  for (const ty of [0.12, 0.5]) {
    h.span(kb, p.frame, -0.75, 0.75, ty, ty + 0.03, -0.18, 0.18)
    h.span(kb, p.rubberBlack, -0.74, 0.74, ty + 0.03, ty + 0.035, -0.17, 0.17)
  }
  for (const s of [-1, 1]) bar(kb, [s * 0.74, 0, 0], [s * 0.74, 0.55, 0], 0.05, p.frame, 0.3)
  ;[8, 12, 16, 20, 24].forEach((kg, i) => kettlebell(a, kb, kg, -0.6 + i * 0.3, 0.535, 0, p.frame))
  ;[8, 12, 16, 20, 24].forEach((kg, i) => kettlebell(a, kb, kg, -0.6 + i * 0.3, 0.155, 0, kg > 14 ? p.frame : p.plastic))
  info(a, kb, { title: 'Kettlebells', kind: 'Functional training', body: 'Cast-iron competition kettlebells, 8 to 24 kg, every bell the same size whatever its weight so the technique does not change with the load.', specs: ['8 · 12 · 16 · 20 · 24 kg, in pairs'] }, 'kettlebells')
  // Plyo boxes stacked (soft foam, three heights), medicine balls, rolled mats, foam rollers.
  const box = (bx: number, bz: number, w: number, hh: number, d: number, y: number, mat = p.pad) => h.soft(g, w, hh, d, 0.04, mat, bx, FL + y + hh / 2, bz)
  box(G.x1 - 0.55, z1 - 1.1, 0.76, 0.3, 0.6, 0)
  box(G.x1 - 0.55, z1 - 1.1, 0.76, 0.45, 0.6, 0.3, p.padTan)
  box(G.x1 - 0.55, z1 - 1.1, 0.76, 0.6, 0.6, 0.75)
  const mb = h.at(13.0, -18.75, PI / 2, FL)
  for (const ty of [0.2, 0.62]) h.span(mb, p.frame, -0.26, 0.26, ty, ty + 0.025, -0.65, 0.65)
  for (const s of [-1, 1]) for (const zz of [-0.62, 0.62]) bar(mb, [s * 0.25, 0, zz], [s * 0.25, 0.9, zz], 0.035, p.frame, 0.035)
  for (let i = 0; i < 4; i++) {
    h.sphere(mb, 0.13, i % 2 ? p.rubberBlack : p.plastic, 0, 0.36, -0.45 + i * 0.3)
    h.sphere(mb, 0.11, p.rubberBlack, 0, 0.76, -0.45 + i * 0.3)
  }
  // Exercise mats laid out, and more rolled in a basket; foam rollers beside them.
  for (const [mx, mz] of [[12.2, -16.4], [12.2, -14.6]] as [number, number][]) {
    h.span(g, p.feltSlate, mx - 0.3, mx + 0.3, FL + 0.01, FL + 0.018, mz - 0.9, mz + 0.9)
  }
  const basket = h.at(F.x0 + 0.35, -16.9, 0, FL)
  h.cyl(basket, 0.26, 0.23, 0.55, f.bronze, 0, 0.275, 0, 24)
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * PI * 2
    h.cyl(basket, 0.065, 0.065, 0.66, i % 2 ? p.feltSlate : p.feltSage, Math.cos(t) * 0.13, 0.4, Math.sin(t) * 0.13, 14)
  }
  for (let i = 0; i < 3; i++) {
    const r = h.cyl(g, 0.075, 0.075, 0.9, p.pad, F.x0 + 0.5 + i * 0.18, FL + 0.075, -18.25, 18)
    r.rotation.x = PI / 2
  }
  info(a, { min: new Vector3(F.x0, FL, F.z0), max: new Vector3(13.4, FL + 1.0, F.z1 - 1.0) }, { title: 'Functional zone', kind: 'Functional training · Stretching', body: 'A warm grey performance floor laid 10 mm proud of the rest, for stretching, mobility, mat work and the trainers\' sessions: mats and foam rollers, medicine balls 2–10 kg, foam plyo boxes at 30, 45 and 60 cm.', specs: ['About 18 m²', 'Mats, rollers, medicine balls, plyo boxes'] }, 'functional')

  /* --- the welcome station by the door: towels, chilled water, fruit; the day lockers --- */
  const W = G.welcome
  const ws = h.at(W.x0, z1, 0, FL)
  // A walnut counter on the yoga wall with towel cubbies under a stone top.
  h.span(ws, f.walnut, 0.05, 1.5, 0, 0.92, -0.58, 0)
  h.span(ws, f.stoneTop, 0.03, 1.52, 0.92, 0.95, -0.6, 0)
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 2; r++) {
      const cx = 0.27 + c * 0.47
      const cy = 0.12 + r * 0.38
      h.span(ws, p.frame, cx - 0.2, cx + 0.2, cy, cy + 0.32, -0.6, -0.59)
      // The last cubby is the used-towel basket.
      if (c === 2 && r === 0) {
        h.span(ws, x.rope, cx - 0.18, cx + 0.18, cy + 0.01, cy + 0.28, -0.55, -0.1)
        h.soft(ws, 0.3, 0.08, 0.38, 0.04, p.towel, cx, cy + 0.28, -0.32)
        continue
      }
      for (let t = 0; t < 3; t++) {
        const roll = h.cyl(ws, 0.06, 0.06, 0.5, p.towel, cx - 0.12 + t * 0.12, cy + 0.07, -0.33, 14)
        roll.rotation.x = PI / 2
      }
      for (let t = 0; t < 2; t++) {
        const roll = h.cyl(ws, 0.06, 0.06, 0.5, p.towel, cx - 0.06 + t * 0.12, cy + 0.18, -0.33, 14)
        roll.rotation.x = PI / 2
      }
    }
  // The chilled water tower: brushed steel, a push tap that pours when pressed, glasses beside it.
  h.soft(ws, 0.34, 1.3, 0.36, 0.03, a.x.steel, 1.82, 0.65, -0.22)
  h.box(ws, 0.24, 0.3, 0.005, a.p.black, 1.82, 1.02, -0.038)
  const tap = toggle(ws, 'gym_water', 'Chilled water', false, () => {})
  tap.position.set(1.82, 1.14, -0.03)
  h.box(tap, 0.08, 0.04, 0.05, p.satin, 0, 0, 0).userData.front = true
  const pour = h.cyl(tap, 0.006, 0.006, 0.18, x.water, 0, -0.11, 0.0, 8)
  pour.visible = false
  tap.userData.toggle = (on: boolean) => (pour.visible = on)
  h.span(ws, p.frame, 1.66, 1.98, 0.84, 0.86, -0.18, 0.02)
  for (let i = 0; i < 4; i++) h.cyl(ws, 0.034, 0.03, 0.11, a.f.clearGlass, 0.3 + i * 0.09, 1.005, -0.12, 14)
  // A bowl of green apples, a stack of hand towels, a jug of cucumber water.
  h.cyl(ws, 0.16, 0.08, 0.08, f.ceramicDark, 0.75, 0.99, -0.3, 24)
  for (let i = 0; i < 6; i++) h.sphere(ws, 0.04, x.pistachio, 0.75 + Math.cos(i) * 0.07, 1.05 + (i > 3 ? 0.04 : 0), -0.3 + Math.sin(i) * 0.07)
  h.cyl(ws, 0.07, 0.065, 0.24, a.f.clearGlass, 1.2, 1.07, -0.3, 20)
  h.cyl(ws, 0.064, 0.064, 0.18, x.water, 1.2, 1.04, -0.3, 20)
  for (let i = 0; i < 4; i++) h.span(ws, p.towel, 1.3, 1.45, 0.95 + i * 0.025, 0.97 + i * 0.025, -0.5, -0.36)
  // A hand sanitiser on the wall over the counter's end.
  h.box(ws, 0.1, 0.22, 0.08, p.satin, 1.38, 1.35, -0.05)
  info(a, { min: new Vector3(W.x0, FL, z1 - 0.62), max: new Vector3(W.x0 + 2.05, FL + 1.5, z1) }, { title: 'Towel & water station', kind: 'Gym · Guest amenities', body: 'Rolled gym towels in walnut cubbies under a stone top, chilled and ambient filtered water from a steel tower (press the tap), glasses, cucumber water, green apples, hand towels and sanitiser, and a basket for used towels.', specs: ['Filtered chilled water', 'Fresh towels refreshed hourly'] }, 'welcome')

  // Day lockers on the door wall: twelve walnut doors on a keypad, each opening on its shelf.
  const L0 = -16.75
  const lw = 0.42
  const lockers = h.at(x0 + 0.01, L0, -PI / 2, FL)
  h.span(lockers, f.walnut, 0, 4 * lw, 0, 0.1, -0.46, 0)
  h.span(lockers, f.walnut, 0, 4 * lw, 2.04, 2.08, -0.46, 0)
  h.span(lockers, f.stoneTop, -0.01, 4 * lw + 0.01, 2.08, 2.1, -0.47, 0.0)
  for (let c = 0; c <= 4; c++) h.span(lockers, f.walnut, c * lw - 0.009, c * lw + 0.009, 0.1, 2.04, -0.46, 0)
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 3; r++) {
      const y = 0.11 + r * 0.645
      h.span(lockers, a.x.whiteSheet, c * lw + 0.012, (c + 1) * lw - 0.012, y - 0.01, y, -0.44, -0.02)
      if ((c + r) % 3 === 0) h.soft(lockers, 0.3, 0.12, 0.25, 0.05, p.towelGrey, c * lw + lw / 2, y + 0.07, -0.22)
      const d = cabinetDoor(a, lockers, `gym_locker_${c}_${r}`, `Day locker ${c * 3 + r + 1}`, [c * lw + 0.006, y + 0.005, -0.465], [1, 0], [0, -1], lw - 0.012, 0.625, f.walnut)
      // The keypad on its face.
      h.box(d, 0.05, 0.07, 0.006, p.black, lw - 0.08, 0.42, -0.012)
      h.box(d, 0.018, 0.006, 0.002, x.indicator, lw - 0.08, 0.465, -0.016)
    }
  info(a, { min: new Vector3(x0, FL, L0), max: new Vector3(x0 + 0.5, FL + 2.1, L0 + 4 * lw) }, { title: 'Day lockers', kind: 'Gym · Lockers', body: 'Twelve walnut day lockers, each with a keypad lock the guest sets with a four-digit code, for a phone, keys and a bag while they train. The full changing rooms are in the spa.', specs: ['12 lockers', 'Keypad locks', 'USB-C charging inside'] }, 'lockers')

  /* --- a screen on the slatted wall over the bikes: the class timetable and the news --- */
  const tv = liveScreen(a, 512, 288, (c, w, hh) => {
    c.fillStyle = '#0b0f14'
    c.fillRect(0, 0, w, hh)
    c.fillStyle = '#d6b57a'
    c.textAlign = 'left'
    c.font = `600 ${hh * 0.09}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    c.fillText('TODAY AT TERRANOVA FITNESS', w * 0.06, hh * 0.16)
    const rows = [['07:00', 'Sunrise yoga · studio'], ['08:30', 'HIIT circuit · functional zone'], ['12:30', 'Express strength · 30 min'], ['18:00', 'Spin & stretch'], ['19:30', 'Mobility & foam rolling']]
    rows.forEach(([t, n], i) => {
      c.fillStyle = 'rgba(214,181,122,.9)'
      c.font = `500 ${hh * 0.07}px "Helvetica Neue", Helvetica, Arial, sans-serif`
      c.fillText(t, w * 0.06, hh * (0.32 + i * 0.13))
      c.fillStyle = 'rgba(236,240,242,.88)'
      c.fillText(n, w * 0.24, hh * (0.32 + i * 0.13))
    })
  })
  const screen = toggle(g, 'gym_tv', 'Screen', true, () => {})
  const face = h.box(screen, 0.02, 0.74, 1.3, tv.mat, x0 + 0.06, FL + 2.0, -23.2)
  face.userData.front = true
  h.box(screen, 0.03, 0.78, 1.34, p.black, x0 + 0.045, FL + 2.0, -23.2)
  screen.userData.toggle = (on: boolean) => (face.material = on ? tv.mat : tv.off)

  /* --- light --- */
  lamp(a, 9.6, FL + 2.9, -23.8, 6.5, 9.5, '#fff1df')
  lamp(a, 8.6, FL + 2.9, -17.5, 5.5, 8.5, '#fff1df')
  lamp(a, 9.4, FL + 2.8, -13.6, 4.5, 7.0, '#fff1df')
  lamp(a, 12.9, FL + 2.8, -16.0, 4.5, 7.0, '#fff1df')
  void disc
}
