import {
  BoxGeometry, CylinderGeometry, Group, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2,
  type Material, type Object3D,
} from 'three'
import type { Paint } from '../../../textures'
import { bowlScore, fit, ledChannel, liveScreen, panel, type GameMaterials } from './gameArt'
import { at, mesh, PI } from './kit'

/*
 * The bowling end of the third floor: the lanes themselves and everything the game needs, built
 * to the trade's own sizes — ten pins 381 mm tall on their spots 305 mm apart, a 1056 mm lane
 * between two 235 mm gutters, 217 mm balls on a return rack, the ball return between each pair,
 * the masking unit that hides the pinsetter, the overhead scoring monitors, the settees in the
 * pit behind the approach and the counter where shoes are hired.
 *
 * The lanes are the boutique length a mall alley is built to (15.6 m from the foul line to the
 * head pin rather than the 18.29 m of a tournament house); everything across the lane, which is
 * what the eye measures, is full size.
 */

/** Across a lane: the playing surface, each gutter, and the two together. */
export const LANE_W = 1.056
export const GUTTER_W = 0.235
export const LANE_PITCH = LANE_W + GUTTER_W * 2
/** The ball return between a pair of lanes. */
export const RETURN_W = 0.46
/** The lane bed stands this far proud of the hall floor; the gutters are recessed into it. */
export const LANE_Y = 0.09
/** Along the lane: the foul line, the head pin and the back of the pin deck. */
export const FOUL = 1.15
export const HEAD_PIN = 16.75
export const DECK_BACK = 17.65
/** Pin spacing and the row pitch of the triangle. */
const PIN_SPACING = 0.305
const ROW = PIN_SPACING * Math.cos(PI / 6)

/* ---------- the pin and the ball ---------- */

/** A ten-pin: 381 mm tall, lathed to the regulation silhouette, with its two neck stripes. */
export function pin(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, yaw = 0) {
  const g = at(p, x, y, z, yaw)
  const prof: [number, number][] = [
    [0, 0], [0.0255, 0], [0.0265, 0.012], [0.0255, 0.03], [0.034, 0.07], [0.0515, 0.12],
    [0.0605, 0.17], [0.0587, 0.2], [0.0455, 0.24], [0.0355, 0.272], [0.0315, 0.3],
    [0.0345, 0.33], [0.0385, 0.355], [0.0355, 0.374], [0.026, 0.381], [0, 0.381],
  ]
  mesh(g, new LatheGeometry(prof.map(([r, h]) => new Vector2(r, h)), 18), gm.whitePlastic, 0, 0, 0)
  const stripe = gm.std({ color: '#c4262e', roughness: 0.3 }, 0.4)
  mesh(g, new CylinderGeometry(0.0362, 0.0345, 0.018, 16), stripe, 0, 0.286, 0, false)
  mesh(g, new CylinderGeometry(0.0325, 0.0318, 0.016, 16), stripe, 0, 0.258, 0, false)
  return g
}

/** A bowling ball: 217 mm, with its three drilled holes. */
export function ball(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, colour: string, swirl = false) {
  const g = at(p, x, y, z)
  const mat = swirl
    ? gm.std({ color: colour, roughness: 0.08, metalness: 0.35 }, 1.1)
    : gm.std({ color: colour, roughness: 0.06 }, 1.0)
  mesh(g, new SphereGeometry(0.1085, 20, 14), mat)
  // The three drilled holes, in their span across the top of the ball.
  for (const [hx, hz] of [[0, 0.056], [-0.032, -0.022], [0.032, -0.022]])
    mesh(g, new CylinderGeometry(0.0135, 0.0135, 0.05, 8), gm.charcoal, hx, 0.085, hz, false)
  return g
}

/* ---------- one lane ---------- */

export interface LaneSpec {
  /** Centre line of the playing surface. */
  z: number
  index: number
  /** Where the pins stand (none while the game is between frames). */
  standing?: number[]
}

/** The ten pin spots of a lane, as (x, z) offsets from the head pin. */
export function pinSpots(): [number, number][] {
  const out: [number, number][] = []
  for (let row = 0; row < 4; row++)
    for (let i = 0; i <= row; i++) out.push([row * ROW, (i - row / 2) * PIN_SPACING])
  return out
}

/**
 * One lane: the approach, the foul line, the boards with their dots and arrows, the gutters and
 * the kickbacks, the pin deck and its ten pins, and the pit behind them.
 */
export function lane(gm: GameMaterials, p: Object3D, spec: LaneSpec, approachX: number) {
  const g = at(p, 0, 0, spec.z)
  const half = LANE_W / 2
  const end = DECK_BACK + 0.1
  const Y = LANE_Y
  // The bed the run stands on, the gutters cut into it either side of the playing surface.
  mesh(g, new BoxGeometry(end - approachX, Y, LANE_W), gm.charcoal, (approachX + end) / 2, Y / 2, 0, false)
  for (const s of [-1, 1]) {
    const gz = s * (half + GUTTER_W / 2)
    mesh(g, new BoxGeometry(end - approachX, Y - 0.055, GUTTER_W), gm.greyPlastic, (approachX + end) / 2, (Y - 0.055) / 2, gz, false)
    mesh(g, new BoxGeometry(end - approachX, 0.055, 0.016), gm.charcoal, (approachX + end) / 2, Y - 0.0275, s * (half + GUTTER_W), false)
    mesh(g, new BoxGeometry(end - approachX, 0.055, 0.012), gm.charcoal, (approachX + end) / 2, Y - 0.0275, s * half, false)
  }
  // The approach, in a slightly duller maple than the oiled lane.
  const ap = mesh(g, new PlaneGeometry(FOUL - approachX, LANE_W + GUTTER_W * 2), gm.approach, (approachX + FOUL) / 2, Y + 0.002, 0)
  ap.rotation.x = -PI / 2
  ap.receiveShadow = true
  // The approach dots, 3 m back from the foul line.
  for (let i = -3; i <= 3; i++) if (i) mesh(g, new CylinderGeometry(0.011, 0.011, 0.004, 8), gm.charcoal, FOUL - 3.0, Y + 0.004, i * 0.1335, false)
  // The lane itself, oiled maple, with the foul line, the targeting dots and the seven arrows.
  const bed = mesh(g, new PlaneGeometry(end - FOUL, LANE_W), gm.lane, (FOUL + end) / 2, Y + 0.004, 0)
  bed.rotation.x = -PI / 2
  bed.receiveShadow = true
  mesh(g, new PlaneGeometry(0.03, LANE_W + GUTTER_W * 2), gm.charcoal, FOUL, Y + 0.006, 0, false).rotation.x = -PI / 2
  for (let i = -3; i <= 3; i++) if (i) mesh(g, new CylinderGeometry(0.009, 0.009, 0.003, 8), gm.bronze, FOUL + 2.1, Y + 0.006, i * 0.1335, false)
  for (let i = -3; i <= 3; i++) {
    const arrow = mesh(g, new PlaneGeometry(0.28, 0.035), gm.bronze, FOUL + 4.6 + Math.abs(i) * 0.26, Y + 0.006, i * 0.1335, false)
    arrow.rotation.x = -PI / 2
    arrow.rotation.z = i ? Math.sign(i) * 0.12 : 0
  }
  // The pin spots, and the pins standing on them.
  const live = new Group()
  live.name = `live_pins_${spec.index}`
  g.add(live)
  pinSpots().forEach(([dx, dz], i) => {
    mesh(g, new CylinderGeometry(0.03, 0.03, 0.003, 10), gm.greyPlastic, HEAD_PIN + dx, Y + 0.007, dz, false)
    if (!spec.standing || spec.standing.includes(i)) pin(gm, live, HEAD_PIN + dx, Y + 0.008, dz)
  })
  return { g, live }
}

/* ---------- the ball return ---------- */

/**
 * The ball return between a pair of lanes: the hood over the subway, the rack of balls at the
 * approach end, and the scoring console on its pedestal.
 */
export function ballReturn(gm: GameMaterials, p: Object3D, z: number, approachX: number, colours: string[]) {
  const g = at(p, 0, LANE_Y, z)
  // The capping along the lanes, dark and low, with a line of light down each side.
  mesh(g, new BoxGeometry(HEAD_PIN + 0.8 - FOUL, 0.14, RETURN_W), gm.charcoal, (FOUL + HEAD_PIN + 0.8) / 2, 0.07, 0)
  for (const s of [-1, 1]) ledChannel(gm, g, [FOUL, 0.142, s * (RETURN_W / 2 - 0.04)], [HEAD_PIN + 0.4, 0.142, s * (RETURN_W / 2 - 0.04)], '#2f7cff', false, 0.026)
  // The return unit at the approach end: the dark drum housing, its brushed hood and side light.
  const unit = at(g, FOUL - 0.95, 0, 0)
  mesh(unit, new BoxGeometry(1.5, 0.5, RETURN_W + 0.06), gm.glossBlack, 0, 0.25, 0)
  mesh(unit, new BoxGeometry(1.42, 0.06, RETURN_W + 0.12), gm.darkTimber, 0, 0.52, 0, false)
  for (const sx of [-1, 1]) mesh(unit, new BoxGeometry(0.05, 0.4, RETURN_W + 0.1), gm.brushed, sx * 0.74, 0.3, 0, false)
  for (const sz of [-1, 1]) ledChannel(gm, unit, [-0.66, 0.08, sz * (RETURN_W / 2 + 0.03)], [0.66, 0.08, sz * (RETURN_W / 2 + 0.03)], '#2f7cff', true, 0.026)
  // The cowl over the ball lift, where the ball comes back up.
  const cowl = mesh(unit, new BoxGeometry(0.44, 0.34, RETURN_W + 0.12), gm.glossBlack, -0.52, 0.68, 0, false)
  cowl.rotation.z = 0.16
  // The rails that hold the balls, and the balls on them.
  for (const s of [-1, 1]) mesh(unit, new CylinderGeometry(0.012, 0.012, 1.4, 8), gm.chrome, 0, 0.62, s * 0.085, false).rotation.z = PI / 2
  colours.forEach((c, i) => ball(gm, unit, -0.56 + i * 0.225, 0.68, 0, c, i % 2 === 0))
  // The ball lift's cowl at the pin end.
  mesh(g, new BoxGeometry(0.7, 0.62, RETURN_W + 0.06), gm.glossBlack, HEAD_PIN + 0.6, 0.31, 0, false)
  // The scoring console on its pedestal, facing the bowlers.
  const con = at(g, approachX + 0.75, 0, 0)
  mesh(con, new CylinderGeometry(0.07, 0.11, 0.78, 12), gm.brushed, 0, 0.39, 0)
  mesh(con, new BoxGeometry(0.46, 0.06, 0.34), gm.glossBlack, 0, 0.8, 0)
  const scr = at(con, 0, 0.84, 0)
  scr.rotation.x = -0.9
  mesh(scr, new BoxGeometry(0.44, 0.3, 0.03), gm.glossBlack, 0, 0, 0, false)
  const live = liveScreen(gm, 512, 320, bowlScore('LANE', [['X'], ['9', '/'], ['8', '1']], 48, false), 1.3)
  mesh(scr, new PlaneGeometry(0.4, 0.26), live.mat, 0, 0, 0.018, false)
  return { g, console: con, live }
}

/* ---------- the pin end ---------- */

/**
 * The masking unit: the lit graphic wall that hides the pinsetters, with the lane numbers on it
 * and the pin-deck lights washing down over the pins.
 */
export function maskingUnit(gm: GameMaterials, p: Object3D, z0: number, z1: number, x: number, y: number, h: number, art: Paint, key: string) {
  const g = at(p, x, y, (z0 + z1) / 2)
  const w = z1 - z0
  mesh(g, new BoxGeometry(0.18, h, w), gm.charcoal, 0.09, h / 2, 0, false)
  const face = mesh(g, new PlaneGeometry(w, h - 0.1), panel(gm, key, 1024, 384, art, 1.25), -0.002, h / 2, 0, false)
  face.rotation.y = -PI / 2
  // The light trough that washes down onto the pin deck.
  mesh(g, new BoxGeometry(0.3, 0.12, w), gm.charcoal, -0.14, h, 0, false)
  ledChannel(gm, g, [-0.26, h - 0.005, z0 - (z0 + z1) / 2 + 0.05], [-0.26, h - 0.005, z1 - (z0 + z1) / 2 - 0.05], '#fff0d2', true, 0.05)
  return g
}

/* ---------- the house: seating, racks, counter ---------- */

/** A curved settee for the pit behind the approach: a tan leather tub on a dark plinth. */
export function settee(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, len: number, hide: Material) {
  const g = at(p, x, 0, z, yaw)
  mesh(g, new BoxGeometry(0.78, 0.12, len), gm.darkTimber, 0, 0.06, 0)
  mesh(g, new BoxGeometry(0.72, 0.3, len - 0.06), hide, 0, 0.27, 0)
  mesh(g, new BoxGeometry(0.74, 0.1, len - 0.04), hide, 0, 0.44, 0)
  // The raked back, buttoned in two bands.
  const back = at(g, -0.3, 0.42, 0)
  back.rotation.z = -0.12
  mesh(back, new BoxGeometry(0.14, 0.52, len - 0.04), hide, 0, 0.26, 0)
  mesh(back, new BoxGeometry(0.16, 0.05, len - 0.04), gm.darkTimber, 0.01, 0.54, 0, false)
  for (let i = 0; i < Math.round(len / 0.5); i++) mesh(back, new BoxGeometry(0.01, 0.4, 0.02), gm.bronze, 0.072, 0.26, -len / 2 + 0.25 + i * 0.5, false)
  return g
}

/** A low round table for the pit: a brass drum under a stone top. */
export function pitTable(gm: GameMaterials, p: Object3D, x: number, z: number, r = 0.3) {
  const g = at(p, x, 0, z)
  mesh(g, new CylinderGeometry(r * 0.5, r * 0.6, 0.46, 20), gm.bronze, 0, 0.23, 0)
  mesh(g, new CylinderGeometry(r, r, 0.035, 28), gm.std({ color: '#2b2a2e', roughness: 0.2 }, 0.7), 0, 0.47, 0)
  mesh(g, new CylinderGeometry(r + 0.004, r + 0.004, 0.012, 28), gm.brass, 0, 0.452, 0, false)
  return g
}

/** The house ball rack: a two-tier stand of balls by the approach. */
export function ballRack(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, len: number, colours: string[]) {
  const g = at(p, x, 0, z, yaw)
  mesh(g, new BoxGeometry(0.46, 0.06, len), gm.darkTimber, 0, 0.5, 0)
  mesh(g, new BoxGeometry(0.46, 0.06, len), gm.darkTimber, 0, 0.9, 0)
  for (const s of [-1, 1]) mesh(g, new BoxGeometry(0.08, 1.0, 0.08), gm.blackSteel, 0, 0.5, s * (len / 2 - 0.05))
  for (const s of [-1, 1]) for (const tier of [0.56, 0.96])
    mesh(g, new CylinderGeometry(0.01, 0.01, len - 0.1, 6), gm.chrome, s * 0.1, tier, 0, false).rotation.x = PI / 2
  colours.forEach((c, i) => {
    const tier = i % 2 ? 1.03 : 0.63
    ball(gm, g, 0, tier, -len / 2 + 0.2 + Math.floor(i / 2) * 0.24, c, i % 3 === 0)
  })
  // The shelf of house shoes under it.
  for (let i = 0; i < Math.floor(len / 0.22); i++) {
    const sx = -len / 2 + 0.16 + i * 0.22
    for (const s of [-1, 1]) {
      const sh = at(g, s * 0.09, 0.12, sx)
      sh.rotation.y = s > 0 ? 0 : PI
      mesh(sh, new BoxGeometry(0.09, 0.07, 0.26), gm.std({ color: i % 2 ? '#b03a33' : '#2f4f8a', roughness: 0.6 }, 0.2), 0, 0.035, 0, false)
      mesh(sh, new BoxGeometry(0.1, 0.014, 0.27), gm.whitePlastic, 0, 0.005, 0, false)
    }
  }
  return g
}

/** The scoring monitor hung over the lanes, one per lane, facing the bowlers. */
export function scoreMonitor(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, name: string, frames: string[][], total: number, up: boolean) {
  const g = at(p, x, y, z, -PI / 2)
  mesh(g, new BoxGeometry(1.1, 0.64, 0.06), gm.glossBlack, 0, 0, 0, false)
  const live = liveScreen(gm, 640, 360, bowlScore(name, frames, total, up), 1.4)
  for (const s of [-1, 1]) mesh(g, new PlaneGeometry(1.02, 0.56), live.mat, 0, 0, s * 0.032, false).rotation.y = s > 0 ? 0 : PI
  for (const s of [-1, 1]) mesh(g, new CylinderGeometry(0.008, 0.008, 0.5, 6), gm.blackSteel, s * 0.4, 0.57, 0, false)
  return { g, live }
}

/** The lit lane number plate on the masking unit, and its art. */
export const maskArt = (from: number, to: number, house: string): Paint => (g, w, h) => {
  const n = to - from + 1
  const gr = g.createLinearGradient(0, 0, w, h)
  gr.addColorStop(0, '#2a1430')
  gr.addColorStop(0.5, '#5a2430')
  gr.addColorStop(1, '#2a1430')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  // A sunburst behind the house name.
  g.save()
  g.translate(w / 2, h * 0.62)
  for (let i = 0; i < 24; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,188,60,.26)' : 'rgba(255,120,60,.14)'
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, w, (i / 24) * PI * 2, ((i + 1) / 24) * PI * 2)
    g.fill()
  }
  g.restore()
  g.textAlign = 'center'
  g.fillStyle = '#ffe9b8'
  g.shadowColor = '#ff8a3c'
  g.shadowBlur = h * 0.14
  fit(g, house.toUpperCase(), w / 2, h * 0.52, w * 0.62, h * 0.3)
  g.shadowBlur = 0
  // The lane numbers, evenly across the unit.
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * w
    g.fillStyle = 'rgba(0,0,0,.45)'
    g.beginPath()
    g.arc(x, h * 0.84, h * 0.11, 0, 7)
    g.fill()
    g.fillStyle = '#ffd98a'
    fit(g, String(from + i), x, h * 0.845, h * 0.16, h * 0.15)
  }
  g.textAlign = 'left'
}

/** A cluster of mirrored spheres on fine wires: the lounge's light over the settees. */
export function ballCluster(gm: GameMaterials, p: Object3D, x: number, z: number, top: number, drop: number, n = 9, seed = 1) {
  const g = at(p, x, 0, z)
  let s = seed * 7919
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < n; i++) {
    const dx = (r() - 0.5) * 0.52
    const dz = (r() - 0.5) * 0.52
    const y = top - 0.25 - r() * drop
    const rad = 0.045 + r() * 0.035
    mesh(g, new CylinderGeometry(0.0012, 0.0012, top - y, 4), gm.chrome, dx, (top + y) / 2, dz, false)
    mesh(g, new SphereGeometry(rad, 14, 10), gm.chrome, dx, y - rad, dz)
  }
  mesh(g, new CylinderGeometry(0.1, 0.1, 0.03, 16), gm.bronze, 0, top, 0, false)
  return g
}

/** A lit niche of trophies and old pins along the alley's back wall. */
export function trophyNiche(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, w: number, h: number) {
  const g = at(p, x, y, z)
  // A lit display case standing proud of the batten wall: a dark back in an oak surround.
  mesh(g, new BoxGeometry(w, h, 0.02), gm.std({ color: '#241c22', roughness: 0.9, emissive: '#2a1d14', emissiveIntensity: 0.8 }, 0.05), 0, h / 2, 0.005, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.04, h + 0.08, 0.28), gm.oakPlain, (sx * (w + 0.04)) / 2, h / 2, 0.14, false)
  mesh(g, new BoxGeometry(w + 0.12, 0.04, 0.28), gm.oakPlain, 0, h + 0.02, 0.14, false)
  mesh(g, new BoxGeometry(w + 0.12, 0.04, 0.28), gm.oakPlain, 0, -0.02, 0.14, false)
  mesh(g, new BoxGeometry(w, 0.025, 0.24), gm.oakPlain, 0, h * 0.46, 0.12, false)
  ledChannel(gm, g, [-w / 2 + 0.04, h - 0.02, 0.22], [w / 2 - 0.04, h - 0.02, 0.22], '#ffd9a0', true, 0.03)
  ledChannel(gm, g, [-w / 2 + 0.04, h * 0.46 - 0.02, 0.22], [w / 2 - 0.04, h * 0.46 - 0.02, 0.22], '#ffd9a0', true, 0.03)
  return g
}

/** A trophy: a brass cup on a dark plinth. */
export function trophy(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, h = 0.26) {
  const g = at(p, x, y, z)
  mesh(g, new BoxGeometry(0.09, 0.05, 0.09), gm.darkTimber, 0, 0.025, 0, false)
  mesh(g, new CylinderGeometry(0.02, 0.03, h * 0.3, 10), gm.brass, 0, 0.05 + h * 0.15, 0, false)
  mesh(g, new LatheGeometry([[0.001, 0], [0.05, 0.02], [0.062, 0.08], [0.058, 0.12], [0.054, 0.12], [0.056, 0.08], [0.044, 0.02], [0.001, 0.004]].map(([r, hh]) => new Vector2(r, hh)), 14), gm.brass, 0, 0.05 + h * 0.3, 0)
  for (const s of [-1, 1]) mesh(g, new TorusGeometry(0.022, 0.004, 5, 10, PI), gm.brass, s * 0.06, 0.12 + h * 0.3, 0, false).rotation.set(PI / 2, 0, s > 0 ? 0 : PI)
  return g
}
