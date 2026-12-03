import { Group, MathUtils, type Material, type Mesh, type MeshStandardMaterial, type Object3D } from 'three'
import { info, toggle } from '../ground/interact'
import { bar, clock, disc, fitText, liveScreen, mover, tube, type L1, type Motion } from './parts'

/*
 * The gym's equipment, built to the sizes of the commercial machines a five-star house buys
 * (a 2.1 m treadmill with a 1.55 × 0.56 m belt, a 2.0 m cross-trainer, a selectorised station with
 * a 100 kg stack in 15 plates) in each machine's own frame: the user stands at +z and faces −z,
 * where the console is. Every cardio machine starts and stops from its console — the belt runs,
 * the pedals go round, the screen counts time, distance and calories — and every strength
 * station lifts its stack at the weight chosen on its card.
 */

const PI = Math.PI
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif'

/* ---------- the consoles ---------- */

type Kind = 'Treadmill' | 'Cross-trainer' | 'Upright bike' | 'Recumbent bike' | 'Stair climber' | 'Rower'

/** A cardio console's picture: standby, or the workout running (time, speed, distance, calories, heart rate). */
function consolePaint(kind: Kind, state: { on: boolean; t: number; speed: number }) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    const grad = g.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#0d1720')
    grad.addColorStop(1, '#05080b')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    if (!state.on) {
      g.fillStyle = 'rgba(214,181,122,.9)'
      fitText(g, 'TERRANOVA', w / 2, h * 0.36, w * 0.8, h * 0.13, 300, SANS)
      g.fillStyle = 'rgba(230,236,240,.7)'
      fitText(g, kind.toUpperCase(), w / 2, h * 0.55, w * 0.8, h * 0.08, 500, SANS)
      g.fillStyle = '#62d27a'
      fitText(g, 'Tap the console to start', w / 2, h * 0.78, w * 0.85, h * 0.08, 500, SANS)
      return
    }
    const t = state.t
    const km = (state.speed * t) / 3600
    const kcal = Math.round(t * (kind === 'Treadmill' ? 0.19 : 0.14))
    const hr = Math.round(96 + Math.min(52, t * 0.9) + Math.sin(t * 0.7) * 3)
    const cells: [string, string][] = [
      ['TIME', clock(t)],
      [kind === 'Rower' ? '/500 M' : kind === 'Stair climber' ? 'FLOORS' : 'KM/H', kind === 'Rower' ? '2:05' : kind === 'Stair climber' ? String(Math.floor(t / 9)) : state.speed.toFixed(1)],
      ['DISTANCE', kind === 'Rower' ? `${Math.round(km * 1000)} m` : `${km.toFixed(2)} km`],
      ['KCAL', String(kcal)],
    ]
    cells.forEach(([label, value], i) => {
      const cx = (w / 4) * (i + 0.5)
      g.fillStyle = 'rgba(160,180,196,.85)'
      fitText(g, label, cx, h * 0.17, w / 4 - 6, h * 0.075, 600, SANS)
      g.fillStyle = '#f2f5f7'
      fitText(g, value, cx, h * 0.36, w / 4 - 6, h * 0.15, 300, SANS)
    })
    // The workout profile: bars, the one being run lit.
    const n = 24
    const now = Math.floor(t / 10) % n
    for (let i = 0; i < n; i++) {
      const bh = h * (0.12 + 0.22 * (0.5 + 0.5 * Math.sin(i * 0.55) * Math.cos(i * 0.23)))
      g.fillStyle = i === now ? '#62d27a' : i < now ? 'rgba(98,210,122,.45)' : 'rgba(120,140,160,.35)'
      g.fillRect(w * 0.06 + (i * w * 0.88) / n, h * 0.86 - bh, (w * 0.88) / n - 2, bh)
    }
    g.fillStyle = '#ff6b6b'
    g.textAlign = 'right'
    g.font = `600 ${h * 0.08}px ${SANS}`
    g.fillText(`♥ ${hr}`, w * 0.95, h * 0.95)
  }
}

/**
 * The console every cardio machine shares: a tilted housing, its screen, a key strip and the
 * green start key, all in a `switch_` that starts and stops the machine. `step` runs the
 * machine's moving parts while it is on.
 */
function cardioConsole(a: L1, p: Object3D, name: string, kind: Kind, at: [number, number, number], tilt: number, width: number, speed: number, step: (dt: number, on: boolean) => boolean) {
  const { h, x } = a
  const state = { on: false, t: 0, speed, acc: 0 }
  const screen = liveScreen(a, 320, 192, (g, w, hh) => consolePaint(kind, state)(g, w, hh))
  const motion: Motion = {
    tick: (dt) => {
      if (state.on) {
        state.t += dt
        state.acc += dt
        if (state.acc > 0.25) {
          state.acc = 0
          screen.draw(state.t)
        }
      }
      return step(dt, state.on) || state.on
    },
  }
  // Wired after its parts exist: `toggle` runs its callback once as it is made.
  const sw = toggle(p, `gym_${name}`, kind, false, () => {})
  sw.position.set(...at)
  sw.rotation.x = -tilt
  const body = h.soft(sw, width, 0.36, 0.08, 0.03, a.p.plastic, 0, 0, 0)
  body.userData.front = true
  h.box(sw, width * 0.62, 0.21, 0.004, screen.mat, 0, 0.04, 0.042)
  h.box(sw, width * 0.62, 0.05, 0.006, a.p.black, 0, -0.12, 0.042)
  for (let i = 0; i < 6; i++) h.box(sw, 0.026, 0.026, 0.006, a.p.plasticGrey, -width * 0.25 + i * width * 0.1, -0.12, 0.046)
  h.box(sw, 0.06, 0.035, 0.008, x.indicator, width * 0.38, -0.12, 0.046)
  const led = h.box(sw, 0.012, 0.012, 0.004, x.iron, -width * 0.4, 0.15, 0.044)
  // A brushed bezel and the maker's plate.
  h.box(sw, width + 0.01, 0.012, 0.09, a.p.satin, 0, 0.18, 0)
  sw.userData.toggle = (on: boolean) => {
    state.on = on
    if (on) state.t = 0
    screen.draw(0)
    led.material = on ? x.indicator : x.iron
    a.anim.run(motion)
  }
  return sw
}

/** Rubber feet and levellers under a frame, at each (x, z). */
function feet(a: L1, p: Object3D, pts: [number, number][]) {
  for (const [fx, fz] of pts) a.h.cyl(p, 0.035, 0.04, 0.03, a.p.rubberBlack, fx, 0.015, fz, 12)
}

/* ---------- cardio ---------- */

/** A commercial treadmill, 2.1 × 0.88 m, the belt running when it is started. */
export function treadmill(a: L1, x: number, z: number, ry: number, n: number) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  // The deck: a black frame, aluminium side platforms, the belt between them over the motor's hood.
  h.soft(g, 0.84, 0.13, 1.86, 0.03, p.frame, 0, 0.095, 0.12)
  for (const s of [-1, 1]) {
    h.span(g, p.satin, s < 0 ? -0.43 : 0.29, s < 0 ? -0.29 : 0.43, 0.16, 0.2, -0.62, 1.04)
    h.span(g, p.rubberBlack, s < 0 ? -0.42 : 0.3, s < 0 ? -0.3 : 0.42, 0.2, 0.203, -0.6, 1.02)
  }
  const belt = (p.belt as MeshStandardMaterial).clone()
  belt.map = belt.map!.clone()
  belt.map.repeat.set(1, 3)
  belt.map.needsUpdate = true
  h.panel(g, belt, -0.285, 0.285, 0.17, 0.205, -0.6, 1.0).name = `anim_belt_${n}`
  disc(a, g, 0.04, 0.6, p.plastic, 0, 0.18, 1.01)
  h.soft(g, 0.86, 0.32, 0.44, 0.07, p.plastic, 0, 0.22, -0.84)
  h.box(g, 0.5, 0.03, 0.005, p.accent, 0, 0.3, -0.618)
  // The uprights, raked forward, and the handrails.
  for (const s of [-1, 1]) {
    tube(g, [s * 0.395, 0.3, -0.78], [s * 0.41, 1.12, -0.97], 0.034, p.frame)
    tube(g, [s * 0.41, 1.06, -0.9], [s * 0.42, 1.0, -0.4], 0.017, p.satin)
    tube(g, [s * 0.42, 1.0, -0.62], [s * 0.42, 1.0, -0.42], 0.021, p.rubberBlack)
  }
  tube(g, [-0.41, 1.08, -0.92], [0.41, 1.08, -0.92], 0.018, p.satin)
  for (const s of [-1, 1]) tube(g, [s * 0.12, 1.08, -0.92], [s * 0.26, 1.08, -0.92], 0.022, p.knurl)
  // Wheels at the front for moving it, feet at the back.
  for (const s of [-1, 1]) disc(a, g, 0.04, 0.03, p.rubberBlack, s * 0.4, 0.04, -0.98)
  feet(a, g, [[-0.38, 1.0], [0.38, 1.0]])
  const beltState = { v: 0 }
  cardioConsole(a, g, `treadmill_${n}`, 'Treadmill', [0, 1.33, -1.0], 0.42, 0.8, 11.0, (dt, on) => {
    // The belt spins up and runs down rather than snapping.
    const want = on ? 3.05 : 0
    beltState.v += (want - beltState.v) * Math.min(1, dt * 1.6)
    if (belt.map) belt.map.offset.y = (belt.map.offset.y + (beltState.v * dt * 3) / 1.6) % 1
    return beltState.v > 0.02
  })
  info(a, g, {
    title: 'Treadmill',
    kind: 'Cardio · Commercial treadmill',
    body: 'A commercial running machine on a cushioned deck: a 3.0 kW AC motor, 0.8–20 km/h, 0–15 % incline, a 1.55 × 0.56 m belt over shock-absorbing elastomers, touch heart-rate grips and a 16″ touchscreen console with workouts and scenic routes. Tap the console to start and stop the belt.',
    specs: ['Belt 1,550 × 560 mm', '0.8–20 km/h · 0–15 % incline', 'User up to 180 kg', '2.5 m safety zone behind'],
  }, `treadmill_${n}`)
  return g
}

/** A front-drive cross-trainer, 2.0 × 0.75 m: the pedals ride their ellipse and the arms swing. */
export function crossTrainer(a: L1, x: number, z: number, ry: number, n: number) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  // The base: a spine beam with a stabiliser at each end, the rear rails the rollers ride on.
  bar(g, [0, 0.07, -0.95], [0, 0.07, 0.85], 0.1, p.frame, 0.08)
  tube(g, [-0.36, 0.05, 0.85], [0.36, 0.05, 0.85], 0.04, p.frame)
  tube(g, [-0.34, 0.05, -0.92], [0.34, 0.05, -0.92], 0.04, p.frame)
  for (const s of [-1, 1]) h.span(g, p.satin, s * 0.13 - 0.03, s * 0.13 + 0.03, 0.08, 0.13, 0.15, 0.82)
  feet(a, g, [[-0.34, 0.85], [0.34, 0.85], [-0.32, -0.92], [0.32, -0.92]])
  // The drive under its shroud at the front, and the mast to the console.
  h.soft(g, 0.42, 0.66, 0.56, 0.16, p.plastic, 0, 0.42, -0.66)
  h.box(g, 0.2, 0.02, 0.004, p.accent, 0, 0.62, -0.378)
  tube(g, [0, 0.6, -0.66], [0, 1.28, -0.83], 0.04, p.frame)
  tube(g, [-0.2, 1.12, -0.84], [0.2, 1.12, -0.84], 0.016, p.satin)
  // Each side: a pedal arm from the crank to its roller, a foot plate on it; a moving handle.
  const arms: { arm: Group; handle: Group; phase: number }[] = []
  for (const s of [-1, 1]) {
    const arm = mover('cross_arm')
    arm.position.set(s * 0.13, 0.42, -0.55)
    g.add(arm)
    h.span(arm, p.frame, -0.025, 0.025, -0.03, 0.03, 0, 1.06)
    h.soft(arm, 0.17, 0.035, 0.38, 0.015, p.rubberBlack, 0, 0.045, 0.72)
    h.span(arm, p.satin, -0.09, 0.09, 0.03, 0.05, 0.52, 0.54)
    disc(a, arm, 0.04, 0.05, p.rubberBlack, 0, -0.02, 1.06)
    const handle = mover('cross_handle')
    handle.position.set(s * 0.27, 0.98, -0.62)
    g.add(handle)
    tube(handle, [0, -0.55, 0.05], [0, 0.62, -0.08], 0.022, p.frame)
    tube(handle, [0, 0.42, -0.06], [0, 0.66, 0.04], 0.025, p.rubberBlack)
    arms.push({ arm, handle, phase: s < 0 ? 0 : PI })
  }
  const crank = { a: 0, v: 0 }
  const pose = () => {
    for (const { arm, handle, phase } of arms) {
      const t = crank.a + phase
      const cy = 0.42 + 0.13 * Math.sin(t)
      const cz = -0.55 + 0.13 * Math.cos(t)
      arm.position.y = cy
      arm.position.z = cz
      // The roller end stays on its rail (y 0.14), so the arm pitches as the crank turns.
      const dy = 0.14 - cy
      arm.rotation.x = Math.asin(MathUtils.clamp(-dy / 1.06, -1, 1))
      handle.rotation.x = 0.28 * Math.sin(t)
    }
  }
  pose()
  cardioConsole(a, g, `cross_${n}`, 'Cross-trainer', [0, 1.38, -0.86], 0.5, 0.56, 9.5, (dt, on) => {
    crank.v += ((on ? 5.2 : 0) - crank.v) * Math.min(1, dt * 1.8)
    crank.a += crank.v * dt
    pose()
    return crank.v > 0.05
  })
  info(a, g, {
    title: 'Cross-trainer',
    kind: 'Cardio · Elliptical',
    body: 'A low-impact elliptical with a 53 cm stride, moving arms and a self-generating eddy-current brake: no plug, no noise. Twenty-five resistance levels, contact heart rate on the static grips. Tap the console to start.',
    specs: ['Stride 530 mm', '25 resistance levels', 'Self-powered', 'User up to 180 kg'],
  }, `cross_${n}`)
  return g
}

/** A stair climber: a revolving staircase between handrails, its treads going round when started. */
export function stairClimber(a: L1, x: number, z: number, ry: number) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  h.soft(g, 0.86, 0.14, 1.5, 0.03, p.frame, 0, 0.07, 0.05)
  for (const s of [-1, 1]) {
    // The side housings the staircase turns between.
    h.soft(g, 0.08, 1.2, 1.15, 0.03, p.plastic, s * 0.36, 0.66, 0.0)
    tube(g, [s * 0.38, 1.26, -0.45], [s * 0.38, 1.26, 0.55], 0.02, p.satin)
    tube(g, [s * 0.38, 1.26, 0.55], [s * 0.38, 0.95, 0.68], 0.02, p.satin)
  }
  tube(g, [-0.38, 1.26, -0.45], [0.38, 1.26, -0.45], 0.02, p.satin)
  // Six treads on the incline, their aluminium faces up.
  const steps = mover('climber_steps')
  g.add(steps)
  const N = 6
  const run = (k: number) => {
    const f = ((k % N) + N) % N
    return { y: 0.2 + f * 0.19, z: 0.5 - f * 0.17 }
  }
  const treads: Mesh[] = []
  for (let i = 0; i < N; i++) {
    const t = h.span(steps, p.satin, -0.3, 0.3, -0.015, 0.015, -0.13, 0.13) as Mesh
    h.span(t, p.rubberBlack, -0.29, 0.29, 0.015, 0.02, -0.12, 0.12)
    treads.push(t)
  }
  const state = { s: 0, v: 0 }
  const pose = () => treads.forEach((t, i) => {
    const pos = run(i + state.s)
    t.position.set(0, pos.y, pos.z)
  })
  pose()
  h.soft(g, 0.86, 0.5, 0.2, 0.05, p.plastic, 0, 1.4, -0.62)
  tube(g, [0, 0.2, -0.6], [0, 1.25, -0.62], 0.05, p.frame)
  cardioConsole(a, g, 'climber', 'Stair climber', [0, 1.62, -0.6], 0.35, 0.62, 0, (dt, on) => {
    state.v += ((on ? 1.1 : 0) - state.v) * Math.min(1, dt * 2)
    state.s = (state.s + state.v * dt) % N
    pose()
    return state.v > 0.02
  })
  info(a, g, { title: 'Stair climber', kind: 'Cardio · Revolving staircase', body: 'A revolving staircase of 203 mm steps at 24–162 steps a minute, for the hardest of the cardio workouts in the least floor area. Tap the console to start it.', specs: ['Step 203 mm', '24–162 steps/min', 'Footprint 1.5 × 0.86 m'] }, 'climber')
  return g
}

/** An upright bike (or, with `recumbent`, a step-through recumbent), its cranks turning when started. */
export function bike(a: L1, x: number, z: number, ry: number, n: number, recumbent = false) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  const L = recumbent ? 0.82 : 0.55
  tube(g, [-0.3, 0.04, L], [0.3, 0.04, L], 0.035, p.frame)
  tube(g, [-0.28, 0.04, -0.52], [0.28, 0.04, -0.52], 0.035, p.frame)
  feet(a, g, [[-0.28, L], [0.28, L], [-0.26, -0.52], [0.26, -0.52]])
  bar(g, [0, 0.06, -0.52], [0, 0.06, L], 0.09, p.frame, 0.07)
  // The flywheel housing and the crank at the front.
  h.soft(g, 0.2, 0.56, 0.6, 0.18, p.plastic, 0, recumbent ? 0.36 : 0.42, recumbent ? -0.34 : -0.22)
  h.box(g, 0.004, 0.06, 0.24, p.accent, 0.101, recumbent ? 0.4 : 0.46, recumbent ? -0.34 : -0.22)
  const cy = recumbent ? 0.36 : 0.36
  const cz = recumbent ? -0.28 : -0.06
  const crank = mover('bike_crank')
  crank.position.set(0, cy, cz)
  g.add(crank)
  for (const s of [-1, 1]) {
    const arm = new Group()
    arm.rotation.x = s < 0 ? 0 : PI
    arm.position.x = s * 0.12
    crank.add(arm)
    h.span(arm, p.satin, -0.012, 0.012, -0.02, 0.17, -0.015, 0.015)
    h.span(arm, p.rubberBlack, s * 0.03 - 0.05, s * 0.03 + 0.05, 0.155, 0.185, -0.055, 0.055)
  }
  if (recumbent) {
    // A walk-through frame: the seat on its slide, a back rest, side handles.
    h.soft(g, 0.46, 0.09, 0.42, 0.04, p.pad, 0, 0.52, 0.52)
    const back = new Group()
    back.position.set(0, 0.55, 0.74)
    back.rotation.x = -0.35
    g.add(back)
    h.soft(back, 0.44, 0.58, 0.08, 0.04, p.pad, 0, 0.32, 0)
    tube(g, [0, 0.06, 0.52], [0, 0.48, 0.52], 0.035, p.frame)
    for (const s of [-1, 1]) tube(g, [s * 0.27, 0.5, 0.35], [s * 0.27, 0.5, 0.6], 0.016, p.rubberBlack)
    for (const s of [-1, 1]) tube(g, [s * 0.22, 0.48, 0.45], [s * 0.27, 0.5, 0.45], 0.014, p.frame)
    tube(g, [0, 0.3, -0.5], [0, 0.95, -0.62], 0.035, p.frame)
  } else {
    tube(g, [0, 0.06, 0.28], [0, 0.88, 0.36], 0.035, p.frame)
    const saddle = new Group()
    saddle.position.set(0, 0.92, 0.38)
    g.add(saddle)
    h.soft(saddle, 0.16, 0.06, 0.28, 0.03, p.pad, 0, 0, 0)
    h.soft(saddle, 0.24, 0.06, 0.14, 0.03, p.pad, 0, 0, 0.08)
    tube(g, [0, 0.06, -0.38], [0, 1.0, -0.4], 0.035, p.frame)
    tube(g, [-0.24, 1.02, -0.36], [0.24, 1.02, -0.36], 0.016, p.rubberBlack)
    for (const s of [-1, 1]) tube(g, [s * 0.24, 1.02, -0.36], [s * 0.2, 1.12, -0.12], 0.016, p.rubberBlack)
  }
  const st = { v: 0 }
  cardioConsole(a, g, `bike_${n}`, recumbent ? 'Recumbent bike' : 'Upright bike', recumbent ? [0, 1.02, -0.64] : [0, 1.17, -0.44], 0.45, 0.42, 26.0, (dt, on) => {
    st.v += ((on ? 7.5 : 0) - st.v) * Math.min(1, dt * 1.8)
    crank.rotation.x -= st.v * dt
    return st.v > 0.05
  })
  info(a, g, recumbent
    ? { title: 'Recumbent bike', kind: 'Cardio · Recumbent cycle', body: 'A step-through recumbent with a supported back and a sliding seat: easy on the back and the knees, and the one guests recovering from travel choose. Self-powered, 25 levels. Tap the console to pedal.', specs: ['Step-through frame', '25 resistance levels', 'Self-powered'] }
    : { title: 'Upright bike', kind: 'Cardio · Upright cycle', body: 'A commercial upright bike with a four-way adjustable saddle, multi-grip bars and a self-generating brake. Tap the console to pedal.', specs: ['Saddle 4-way adjustable', '25 resistance levels', 'Self-powered'] }, `bike_${n}`)
  return g
}

/** A water rower in walnut: the seat slides and the handle draws when it is started. */
export function rower(a: L1, x: number, z: number, ry: number) {
  const { h, p, f, x: m } = a
  const g = h.at(x, z, ry, a.fl)
  // The tank at the front, in a walnut cradle; the twin walnut rails back to the rear leg.
  h.cyl(g, 0.265, 0.265, 0.22, p.glassClear, 0, 0.15, -0.78, 32)
  h.cyl(g, 0.255, 0.255, 0.13, m.water, 0, 0.11, -0.78, 32)
  h.cyl(g, 0.06, 0.06, 0.24, p.frame, 0, 0.16, -0.78, 16)
  for (const s of [-1, 1]) {
    h.span(g, f.walnut, s * 0.29 - 0.02, s * 0.29 + 0.02, 0.0, 0.34, -1.06, -0.5)
    h.span(g, f.walnut, s * 0.08 - 0.025, s * 0.08 + 0.025, 0.28, 0.36, -0.52, 1.36)
  }
  h.span(g, f.walnut, -0.31, 0.31, 0.3, 0.36, -0.56, -0.48)
  h.span(g, f.walnut, -0.2, 0.2, 0.0, 0.36, 1.3, 1.38)
  // The footboard, raked, with its straps.
  const foot = new Group()
  foot.position.set(0, 0.4, -0.38)
  foot.rotation.x = -0.75
  g.add(foot)
  h.span(foot, f.walnut, -0.2, 0.2, -0.01, 0.01, -0.14, 0.14)
  for (const s of [-1, 1]) h.span(foot, p.rubberBlack, s * 0.1 - 0.06, s * 0.1 + 0.06, 0.01, 0.03, -0.02, 0.06)
  // The monitor on its post, the seat on its rollers, the handle on its strap.
  tube(g, [0, 0.36, -0.55], [0, 0.82, -0.62], 0.02, p.frame)
  const seat = mover('rower_seat')
  g.add(seat)
  h.soft(seat, 0.3, 0.06, 0.26, 0.03, p.pad, 0, 0.42, 0)
  h.span(seat, f.walnut, -0.13, 0.13, 0.36, 0.39, -0.12, 0.12)
  const handle = mover('rower_handle')
  g.add(handle)
  tube(handle, [-0.25, 0.0, 0], [0.25, 0.0, 0], 0.016, f.walnut)
  h.span(handle, p.rubberBlack, -0.005, 0.005, -0.005, 0.005, -0.4, 0)
  const st = { t: 0, v: 0 }
  const pose = () => {
    const c = 0.5 - 0.5 * Math.cos(st.t)
    seat.position.z = 0.15 + 0.62 * c
    handle.position.set(0, 0.5 + 0.18 * Math.sin(Math.min(PI, st.t % (2 * PI))) * 0.2, -0.45 + 0.95 * Math.pow(c, 0.8))
  }
  pose()
  cardioConsole(a, g, 'rower', 'Rower', [0, 0.86, -0.63], 0.6, 0.24, 0, (dt, on) => {
    st.v += ((on ? 2.4 : 0) - st.v) * Math.min(1, dt * 2)
    st.t += st.v * dt
    pose()
    return st.v > 0.03
  })
  info(a, g, { title: 'Water rower', kind: 'Cardio · Rowing machine', body: 'A rowing machine in solid American walnut whose resistance is a paddle turning in a tank of water: it sounds and feels like a scull on the water, and it is silent between strokes. Tap the monitor to row.', specs: ['Solid walnut, 2.1 m', 'Water flywheel, 17 l', 'Folds upright to store'] }, 'rower')
  return g
}

/* ---------- strength ---------- */

/**
 * A selectorised weight stack: two guide rods in a frame, fifteen plates and a top plate on its
 * stem, a brass pin in the plate chosen, a smoked shroud in front. Returns the parts that lift.
 */
function stack(a: L1, p: Object3D, x: number, z: number, top: number) {
  const { h } = a
  const q = a.p
  for (const s of [-1, 1]) bar(p, [x + s * 0.21, 0, z], [x + s * 0.21, top, z], 0.07, q.frame, 0.07)
  h.span(p, q.frame, x - 0.25, x + 0.25, top - 0.06, top + 0.02, z - 0.06, z + 0.06)
  h.span(p, q.frame, x - 0.25, x + 0.25, 0.0, 0.06, z - 0.2, z + 0.2)
  for (const s of [-1, 1]) tube(p, [x + s * 0.09, 0.06, z], [x + s * 0.09, top - 0.06, z], 0.0095, q.satin, 8)
  const plates = mover('stack_plates')
  p.add(plates)
  const lifted = mover('stack_top')
  p.add(lifted)
  for (let i = 0; i < 15; i++) {
    const y = 0.08 + i * 0.033
    h.span(plates, q.rubberBlack, x - 0.16, x + 0.16, y, y + 0.03, z - 0.075, z + 0.075)
    h.box(plates, 0.03, 0.012, 0.002, q.accent, x + 0.12, y + 0.015, z + 0.076)
  }
  // The top plate and selector stem that rise with the plates picked up.
  h.span(lifted, q.satin, x - 0.16, x + 0.16, 0.08 + 15 * 0.033, 0.11 + 15 * 0.033, z - 0.075, z + 0.075)
  tube(lifted, [x, 0.08 + 15 * 0.033, z], [x, top - 0.12, z], 0.006, a.x.iron, 6)
  // The smoked shroud over its face.
  h.span(p, a.p.glassClear, x - 0.22, x + 0.22, 0.08, top - 0.08, z + 0.11, z + 0.115)
  return { plates, lifted }
}

/** Lifts a stack: the chosen plates and the top plate rise and fall for a set of reps. */
function lifter(a: L1, s: ReturnType<typeof stack>, extra: (k: number) => void) {
  const moving = mover('stack_moving')
  s.plates.parent!.add(moving)
  const st = { t: 0, reps: 0, plates: 0 }
  const motion: Motion = {
    tick: (dt) => {
      st.t += dt
      const k = Math.max(0, Math.sin((st.t / 3.2) * PI * 2 - PI / 2) * 0.5 + 0.5)
      s.lifted.position.y = 0.32 * k
      moving.position.y = 0.32 * k
      extra(k)
      if (st.t > 3.2 * st.reps) {
        // Done: set the plates back on the stack.
        s.lifted.position.y = 0
        moving.position.y = 0
        while (moving.children.length) s.plates.add(moving.children[0])
        extra(0)
        return false
      }
      return true
    },
  }
  return (plates: number, reps: number) => {
    while (moving.children.length) s.plates.add(moving.children[0])
    // The top `plates` plates (by height) go with the pin.
    const sorted = [...s.plates.children].sort((p, q) => q.position.y - p.position.y)
    for (const c of sorted.slice(0, plates * 2)) moving.add(c)
    st.t = 0
    st.reps = reps
    st.plates = plates
    a.anim.run(motion)
  }
}

export type StationKind = 'chest' | 'lat' | 'leg'

const STATION: Record<StationKind, { title: string; kind: string; body: string; specs: string[] }> = {
  chest: { title: 'Chest press', kind: 'Strength · Selectorised station', body: 'A converging chest press: the arms travel on their own arcs to the natural line of a press, with a seat that sets itself to the guest\'s height. A 100 kg stack in 15 plates. Pick a weight on this card and lift.', specs: ['Stack 100 kg in 15 plates', 'Independent converging arms', 'Gas-assisted seat'] },
  lat: { title: 'Lat pulldown', kind: 'Strength · Selectorised station', body: 'A pulldown for the back and the arms: a wide bar on a cable from the top of the tower, thigh pads to hold the guest down. A 100 kg stack. Pick a weight on this card and pull.', specs: ['Stack 100 kg in 15 plates', 'Adjustable thigh pads', 'Wide, close and neutral grips'] },
  leg: { title: 'Seated leg press', kind: 'Strength · Selectorised station', body: 'A seated leg press with a reclining back and a wide foot plate: the safest way to load the legs heavily. A 135 kg stack. Pick a weight on this card and press.', specs: ['Stack 135 kg in 15 plates', 'Reclining back, 5 positions', 'Calf raise on the plate\'s lower edge'] },
}

/** A selectorised strength station of the given kind: the user sits at +z facing −z. */
export function station(a: L1, x: number, z: number, ry: number, kind: StationKind) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  const moves: ((k: number) => void)[] = []
  let s: ReturnType<typeof stack>
  if (kind === 'chest') {
    s = stack(a, g, 0, 0.78, 1.62)
    bar(g, [0, 0.03, -0.45], [0, 0.03, 0.78], 0.1, p.frame, 0.06)
    tube(g, [0, 0.06, 0.08], [0, 0.42, 0.1], 0.04, p.frame)
    h.soft(g, 0.42, 0.1, 0.42, 0.04, p.pad, 0, 0.5, 0.08)
    bar(g, [0, 0.06, 0.42], [0, 1.5, 0.5], 0.08, p.frame, 0.08)
    h.soft(g, 0.42, 0.66, 0.1, 0.04, p.pad, 0, 0.98, 0.38)
    for (const side of [-1, 1]) {
      const arm = mover('chest_arm')
      arm.position.set(side * 0.3, 1.52, 0.48)
      g.add(arm)
      tube(arm, [0, 0, 0], [side * 0.06, -0.36, -0.68], 0.03, p.frame)
      tube(arm, [side * 0.06, -0.36, -0.68], [side * 0.02, -0.56, -0.66], 0.017, p.rubberBlack)
      moves.push((k) => (arm.rotation.x = -0.45 * k))
    }
    tube(g, [-0.32, 1.52, 0.48], [0.32, 1.52, 0.48], 0.04, p.frame)
  } else if (kind === 'lat') {
    s = stack(a, g, 0, -0.55, 2.15)
    bar(g, [0, 2.12, -0.55], [0, 2.18, 0.05], 0.08, p.frame, 0.08)
    disc(a, g, 0.06, 0.03, p.satin, 0, 2.1, 0.02, 'x')
    bar(g, [0, 0.03, -0.55], [0, 0.03, 0.4], 0.1, p.frame, 0.06)
    tube(g, [0, 0.06, 0.2], [0, 0.42, 0.18], 0.04, p.frame)
    h.soft(g, 0.42, 0.1, 0.4, 0.04, p.pad, 0, 0.5, 0.18)
    tube(g, [0, 0.4, -0.18], [0, 0.76, -0.12], 0.035, p.frame)
    for (const side of [-1, 1]) {
      const pad = h.cyl(g, 0.065, 0.065, 0.26, p.pad, side * 0.16, 0.78, -0.08, 20)
      pad.rotation.z = PI / 2
    }
    const lat = mover('lat_bar')
    lat.position.set(0, 1.85, 0.02)
    g.add(lat)
    tube(lat, [0, 0.05, 0], [0, 0.32, 0], 0.003, a.x.iron, 4)
    tube(lat, [-0.6, -0.04, 0], [-0.22, 0.04, 0], 0.014, p.satin)
    tube(lat, [-0.22, 0.04, 0], [0.22, 0.04, 0], 0.014, p.satin)
    tube(lat, [0.22, 0.04, 0], [0.6, -0.04, 0], 0.014, p.satin)
    for (const side of [-1, 1]) tube(lat, [side * 0.42, -0.005, 0], [side * 0.6, -0.04, 0], 0.02, p.rubberBlack)
    moves.push((k) => (lat.position.y = 1.85 - 0.55 * k))
  } else {
    s = stack(a, g, 0.0, 0.98, 1.55)
    bar(g, [0, 0.03, -0.85], [0, 0.03, 0.98], 0.12, p.frame, 0.07)
    h.soft(g, 0.46, 0.1, 0.42, 0.04, p.pad, 0, 0.46, 0.2)
    const back = new Group()
    back.position.set(0, 0.5, 0.42)
    back.rotation.x = -0.5
    g.add(back)
    h.soft(back, 0.46, 0.78, 0.1, 0.04, p.pad, 0, 0.38, 0)
    tube(g, [0, 0.06, 0.25], [0, 0.42, 0.22], 0.045, p.frame)
    for (const side of [-1, 1]) {
      tube(g, [side * 0.3, 0.45, 0.1], [side * 0.3, 0.45, 0.42], 0.016, p.rubberBlack)
      tube(g, [side * 0.26, 0.42, 0.25], [side * 0.3, 0.45, 0.25], 0.014, p.frame)
    }
    const plate = mover('leg_plate')
    plate.position.set(0, 0.55, -0.62)
    g.add(plate)
    h.span(plate, p.satin, -0.32, 0.32, -0.3, 0.3, -0.03, 0.0)
    h.span(plate, p.rubberBlack, -0.3, 0.3, -0.28, 0.28, 0.0, 0.01)
    tube(plate, [0, -0.3, -0.03], [0, -0.52, -0.2], 0.04, p.frame)
    moves.push((k) => (plate.position.z = -0.62 - 0.32 * k))
  }
  feet(a, g, [[-0.25, kind === 'lat' ? -0.75 : kind === 'leg' ? 1.15 : 0.98], [0.25, kind === 'lat' ? -0.75 : kind === 'leg' ? 1.15 : 0.98]])
  const lift = lifter(a, s, (k) => moves.forEach((m) => m(k)))
  const def = STATION[kind]
  const top = kind === 'leg' ? 135 : 100
  const weights = Array.from({ length: 15 }, (_, i) => `${Math.round(((i + 1) * top) / 15)} kg`)
  info(a, g, {
    ...def,
    choices: { label: 'Weight', options: weights },
    action: {
      label: 'Lift 3 reps',
      run: (choice) => {
        const i = Math.max(0, weights.indexOf(choice ?? weights[3]))
        lift(i + 1, 3)
        return `${def.title}: three reps at ${weights[i]}. The pin is in plate ${i + 1}; take it steady on the way down.`
      },
    },
  }, `station_${kind}`)
  return g
}

/** A functional trainer: two adjustable pulley columns with stacks, joined by a pull-up frame. */
export function functionalTrainer(a: L1, x: number, z: number, ry: number) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  const left = stack(a, g, -0.62, 0.32, 2.1)
  const right = stack(a, g, 0.62, 0.32, 2.1)
  h.span(g, p.frame, -0.9, 0.9, 2.08, 2.16, 0.26, 0.38)
  tube(g, [-0.9, 2.3, 0.05], [0.9, 2.3, 0.05], 0.019, p.knurl)
  for (const sx of [-0.62, 0.62]) {
    bar(g, [sx, 2.12, 0.32], [sx, 2.3, 0.05], 0.06, p.frame, 0.06)
    // The pulley carriage on its column, a D-handle hanging from it.
    tube(g, [sx + Math.sign(sx) * 0.24, 0.06, 0.32], [sx + Math.sign(sx) * 0.24, 2.0, 0.32], 0.035, p.frame)
    h.span(g, p.satin, sx + Math.sign(sx) * 0.24 - 0.06, sx + Math.sign(sx) * 0.24 + 0.06, 1.12, 1.28, 0.22, 0.38)
    disc(a, g, 0.045, 0.03, p.rubberBlack, sx + Math.sign(sx) * 0.24, 1.2, 0.18, 'z')
    tube(g, [sx + Math.sign(sx) * 0.24, 1.15, 0.16], [sx + Math.sign(sx) * 0.24, 0.95, 0.12], 0.003, a.x.iron, 4)
    tube(g, [sx + Math.sign(sx) * 0.24 - 0.06, 0.93, 0.12], [sx + Math.sign(sx) * 0.24 + 0.06, 0.93, 0.12], 0.015, p.rubberBlack)
  }
  h.span(g, p.frame, -0.9, 0.9, 0.0, 0.05, 0.16, 0.48)
  const liftL = lifter(a, left, () => {})
  const liftR = lifter(a, right, () => {})
  const weights = Array.from({ length: 15 }, (_, i) => `${Math.round(((i + 1) * 90) / 15)} kg each side`)
  info(a, g, {
    title: 'Functional trainer', kind: 'Strength · Dual adjustable pulley',
    body: 'Two pulley columns, each adjustable from the floor to 2 m in 30 positions and each on its own 90 kg stack, joined by a frame with pull-up grips: presses, rows, flyes, chops and every cable exercise the trainers set. Pick a weight and pull.',
    specs: ['2 × 90 kg stacks', '30 pulley positions each side', 'Multi-grip pull-up bar'],
    choices: { label: 'Weight', options: weights },
    action: { label: 'Pull 3 reps', run: (choice) => {
      const i = Math.max(0, weights.indexOf(choice ?? weights[2]))
      liftL(i + 1, 3)
      liftR(i + 1, 3)
      return `Cable crossover: three reps at ${weights[i]}.`
    } },
  }, 'trainer')
  return g
}

/* ---------- free weights ---------- */

/** A hexagonal rubber dumbbell, its chrome handle knurled, sized to its weight, along local x. */
export function dumbbell(a: L1, p: Object3D, kg: number, x: number, y: number, z: number) {
  const { h } = a
  const r = 0.045 + Math.cbrt(kg) * 0.017
  const w = 0.03 + kg * 0.0022
  const handle = 0.13
  for (const s of [-1, 1]) {
    const head = h.cyl(p, r, r, w, a.p.rubberBlack, x + s * (handle / 2 + w / 2), y, z, 6)
    head.rotation.z = PI / 2
    const cap = h.cyl(p, r * 0.55, r * 0.55, 0.004, a.p.satin, x + s * (handle / 2 + w + 0.002), y, z, 6)
    cap.rotation.z = PI / 2
  }
  const bar_ = h.cyl(p, 0.016, 0.016, handle + 0.02, a.p.knurl, x, y, z, 10)
  bar_.rotation.z = PI / 2
  return { r, len: handle + 2 * w }
}

/** A two-tier dumbbell rack along local x, its pairs from the lightest at −x to the heaviest. */
export function dumbbellRack(a: L1, x: number, z: number, ry: number, len: number) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  const tiers = [{ y: 0.36, z: 0.12, tilt: 0.0 }, { y: 0.78, z: -0.08, tilt: 0.0 }]
  for (const s of [-1, 1]) {
    bar(g, [s * (len / 2 - 0.05), 0, 0.22], [s * (len / 2 - 0.05), 0.82, -0.02], 0.07, p.frame, 0.07)
    bar(g, [s * (len / 2 - 0.05), 0, 0.22], [s * (len / 2 - 0.05), 0, -0.2], 0.07, p.frame, 0.07)
  }
  for (const t of tiers) {
    for (const zz of [t.z - 0.09, t.z + 0.09]) tube(g, [-len / 2 + 0.05, t.y, zz], [len / 2 - 0.05, t.y, zz], 0.022, p.frame)
    h.span(g, p.rubberBlack, -len / 2 + 0.05, len / 2 - 0.05, t.y + 0.018, t.y + 0.025, t.z - 0.11, t.z + 0.11)
  }
  const lower = [12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35]
  const upper = [2.5, 4, 5, 6, 7.5, 8, 9, 10, 12.5]
  const place = (list: number[], t: (typeof tiers)[number]) => {
    let u = -len / 2 + 0.1
    for (const kg of list) {
      const r = 0.045 + Math.cbrt(kg) * 0.017
      const w = 0.13 + 2 * (0.03 + kg * 0.0022)
      for (let pair = 0; pair < 2; pair++) {
        // Each dumbbell lies across the tier (its handle along z), the pair side by side.
        const db = new Group()
        db.position.set(u + w / 2 + 0.01, t.y + 0.025 + r, t.z)
        db.rotation.y = PI / 2
        g.add(db)
        dumbbell(a, db, kg, 0, 0, 0)
        u += r * 2 + 0.015
      }
      u += 0.03
    }
  }
  place(lower, tiers[0])
  place(upper, tiers[1])
  info(a, g, { title: 'Dumbbells', kind: 'Free weights · Hex dumbbells', body: 'Rubber-encased hexagonal dumbbells with knurled chrome handles, in pairs from 2.5 to 35 kg on a two-tier rack. Return them to their places, lightest on the left.', specs: ['19 pairs, 2.5–35 kg', 'Rubber heads, chrome handles', 'Rack 2.8 m, two tiers'] }, 'dumbbells')
  return g
}

/** An adjustable bench: flat to upright, the back on a ladder. */
export function bench(a: L1, x: number, z: number, ry: number, n: number, incline = 0.5) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  bar(g, [0, 0.07, -0.6], [0, 0.07, 0.65], 0.09, p.frame, 0.07)
  tube(g, [-0.24, 0.035, -0.6], [0.24, 0.035, -0.6], 0.035, p.frame)
  tube(g, [-0.24, 0.035, 0.65], [0.24, 0.035, 0.65], 0.035, p.frame)
  for (const s of [-1, 1]) disc(a, g, 0.04, 0.03, p.rubberBlack, s * 0.18, 0.04, -0.62)
  bar(g, [0, 0.07, -0.25], [0, 0.4, -0.25], 0.06, p.frame, 0.06)
  h.soft(g, 0.28, 0.08, 0.38, 0.03, p.pad, 0, 0.45, -0.2)
  const back = new Group()
  back.position.set(0, 0.45, 0.0)
  back.rotation.x = -incline
  g.add(back)
  h.soft(back, 0.28, 0.08, 0.78, 0.03, p.pad, 0, 0.0, 0.42)
  bar(g, [0, 0.07, 0.45], [0, 0.07 + Math.sin(incline) * 0.45, 0.25], 0.05, p.frame, 0.05)
  info(a, g, { title: 'Adjustable bench', kind: 'Free weights · Bench', body: 'A commercial bench that sets flat, inclined in six steps or upright, with a three-position seat and wheels at its foot to move it.', specs: ['Back −10° to 85°', 'Rated to 450 kg'] }, `bench_${n}`)
  return g
}

/** A plate tree of Olympic bumper plates beside a rack of fixed barbells. */
export function plateTree(a: L1, x: number, z: number) {
  const { h, p } = a
  const g = h.at(x, z, 0, a.fl)
  h.span(g, p.frame, -0.32, 0.32, 0, 0.05, -0.32, 0.32)
  tube(g, [0, 0.05, 0], [0, 1.15, 0], 0.035, p.frame)
  const kg = [25, 20, 15, 10, 5, 2.5]
  kg.forEach((w, i) => {
    const side = i % 2 ? 1 : -1
    const y = 0.32 + Math.floor(i / 2) * 0.33
    tube(g, [0, y, 0], [side * 0.18, y + 0.03, 0], 0.025, p.satin)
    const r = w >= 10 ? 0.225 : 0.11 + w * 0.012
    disc(a, g, r, 0.04 + w * 0.0014, w >= 10 ? p.rubberBlack : p.plastic, side * 0.1, w >= 10 ? Math.max(y, r + 0.06) : y, 0)
  })
  info(a, g, { title: 'Bumper plates', kind: 'Free weights · Olympic plates', body: 'Olympic bumper plates in 2.5–25 kg, rubber over a steel hub so they can be set down without a sound, on a plate tree beside the barbells.', specs: ['2.5–25 kg', '50 mm hubs'] }, 'plates')
  return g
}

/** A vertical rack of fixed-weight barbells, their ends in rubber. */
export function barbellRack(a: L1, x: number, z: number, ry: number) {
  const { h, p } = a
  const g = h.at(x, z, ry, a.fl)
  for (const s of [-1, 1]) bar(g, [s * 0.4, 0, 0], [s * 0.4, 1.4, -0.08], 0.06, p.frame, 0.06)
  for (let i = 0; i < 6; i++) {
    const y = 0.25 + i * 0.21
    tube(g, [-0.42, y, 0.05], [0.42, y, 0.05], 0.014, p.satin)
    const kg = 10 + i * 5
    const r = 0.06 + kg * 0.0018
    for (const s of [-1, 1]) {
      const head = a.h.cyl(g, r, r, 0.05 + kg * 0.0012, p.rubberBlack, s * 0.35, y, 0.05 + r * 0.5, 16)
      head.rotation.z = PI / 2
    }
  }
  return g
}

/** A kettlebell of the given weight, its bell sized to it, standing on (x, y, z). */
export function kettlebell(a: L1, p: Object3D, kg: number, x: number, y: number, z: number, mat: Material) {
  const r = 0.07 + kg * 0.0024
  a.h.sphere(p, r, mat, x, y + r * 0.92, z).scale.y = 0.92
  tube(p, [x - r * 0.65, y + r * 1.55, z], [x - r * 0.55, y + r * 2.25, z], 0.012, mat, 8)
  tube(p, [x + r * 0.65, y + r * 1.55, z], [x + r * 0.55, y + r * 2.25, z], 0.012, mat, 8)
  tube(p, [x - r * 0.56, y + r * 2.25, z], [x + r * 0.56, y + r * 2.25, z], 0.013, mat, 8)
}

export { PI }
