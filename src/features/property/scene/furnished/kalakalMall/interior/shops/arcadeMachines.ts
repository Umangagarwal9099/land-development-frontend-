import {
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, PlaneGeometry, Shape, SphereGeometry, TorusGeometry,
  type Material, type Object3D,
} from 'three'
import type { Paint } from '../../../textures'
import { arcadeButton, cardReader, joystick, ledChannel, liveScreen, marquee, panel, type GameMaterials } from './gameArt'
import { at, mesh, PI } from './kit'

/*
 * The amusement machines of the third floor's arcade, each built to the size the trade makes them
 * and facing local +z (the player's side), with its base at y = 0: the upright video cabinet, the
 * sit-down racer and the motorcycle racer, the light-gun cabinet, the dance platform, the
 * basketball lane, the alley roller, air hockey and foosball tables, and the crane (claw) machine.
 *
 * Every cabinet is the same family of parts — a plinth with a light line at the toe, side panels
 * cut to the machine's silhouette, a lit marquee over the screen, a control deck with real
 * joysticks and buttons, speaker grilles and the card reader — so a row of them reads as one
 * fit-out rather than a shelf of models.
 */

/* ---------- shared parts ---------- */

/** A side panel cut to a silhouette given as (depth, height) points, `t` thick, standing at ±x. */
function sidePanel(p: Object3D, pts: [number, number][], t: number, x: number, mat: Material) {
  const s = new Shape()
  pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)))
  s.closePath()
  const g = new ExtrudeGeometry(s, { depth: t, bevelEnabled: false })
  g.rotateY(PI / 2)
  const m = mesh(p, g, mat, x - (x > 0 ? 0 : t), 0, 0)
  m.receiveShadow = true
  return m
}

/** A speaker grille: a dark recess with a fine perforated face. */
function speaker(gm: GameMaterials, p: Object3D, w: number, h: number, x: number, y: number, z: number, tilt = 0) {
  const g = at(p, x, y, z)
  g.rotation.x = tilt
  mesh(g, new BoxGeometry(w, h, 0.012), gm.rubber, 0, 0, 0, false)
  mesh(g, new PlaneGeometry(w * 0.86, h * 0.8), gm.greyPlastic, 0, 0, 0.008, false)
  return g
}

/** The lit header board over a machine. */
function header(gm: GameMaterials, p: Object3D, key: string, paint: Paint, w: number, h: number, x: number, y: number, z: number, tilt = 0) {
  const g = at(p, x, y, z)
  g.rotation.x = tilt
  mesh(g, new BoxGeometry(w, h, 0.09), gm.glossBlack, 0, 0, -0.05, false)
  mesh(g, new PlaneGeometry(w - 0.03, h - 0.03), panel(gm, key, 512, 160, paint, 1.7), 0, 0, 0.002, false)
  return g
}

export interface CabArt {
  /** The machine's name on its marquee. */
  title: string
  sub?: string
  /** The cabinet's colour, and the light line and trim. */
  body: string
  accent: string
  /** What its screen shows. */
  scene: Paint
  motif?: Parameters<typeof marquee>[4]
}

/* ---------- the upright video cabinet ---------- */

/**
 * A modern upright: 0.76 m wide, 0.86 deep, 1.88 high. The sides are cut to the classic
 * silhouette, the monitor is tilted back behind its bezel, the control deck carries two players'
 * sticks and buttons, and the marquee and the toe line are lit.
 */
export function upright(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, art: CabArt, key: string, players = 2) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const W = 0.76
  const prof: [number, number][] = [
    [-0.42, 0], [-0.42, 1.88], [0.26, 1.88], [0.30, 1.50],
    [0.10, 1.09], [0.44, 0.97], [0.44, 0.90], [0.10, 0.84],
    [0.10, 0.09], [0.24, 0.09], [0.24, 0],
  ]
  const shell = gm.gloss(art.body)
  for (const s of [-1, 1]) sidePanel(g, prof, 0.022, (s * W) / 2, shell)
  // The carcase: back, lower front, the deck's underside and the top.
  mesh(g, new BoxGeometry(W - 0.044, 1.86, 0.02), gm.glossBlack, 0, 0.94, -0.41, false)
  mesh(g, new BoxGeometry(W - 0.044, 0.74, 0.02), shell, 0, 0.47, 0.095, false)
  mesh(g, new BoxGeometry(W - 0.044, 0.76, 0.5), gm.charcoal, 0, 0.47, -0.16, false)
  mesh(g, new BoxGeometry(W - 0.044, 0.02, 0.68), gm.charcoal, 0, 1.87, -0.07, false)
  // The plinth and its light line.
  mesh(g, new BoxGeometry(W, 0.1, 0.66), gm.glossBlack, 0, 0.05, -0.1)
  ledChannel(gm, g, [-W / 2 + 0.02, 0.1, 0.22], [W / 2 - 0.02, 0.1, 0.22], art.accent, true, 0.03)
  // The screen, tilted back in its bezel.
  const scr = at(g, 0, 1.3, 0.2)
  scr.rotation.x = -0.32
  mesh(scr, new BoxGeometry(W - 0.05, 0.56, 0.05), gm.glossBlack, 0, 0, -0.03, false)
  const live = liveScreen(gm, 512, 384, art.scene, 1.35)
  mesh(scr, new PlaneGeometry(0.62, 0.45), live.mat, 0, 0, 0.002, false)
  // The marquee, and the speakers beneath it.
  header(gm, g, `mq_${key}`, marquee(art.title, art.sub ?? '', art.body, art.accent, art.motif), W - 0.03, 0.3, 0, 1.655, 0.285, -0.15)
  for (const s of [-1, 1]) speaker(gm, g, 0.12, 0.09, (s * W) / 3.1, 1.47, 0.225, -0.3)
  // The control deck: sticks and buttons for one or two players.
  const deck = at(g, 0, 0.935, 0.27)
  deck.rotation.x = -0.18
  mesh(deck, new BoxGeometry(W - 0.03, 0.03, 0.33), gm.blackSteel, 0, 0, 0, false)
  mesh(deck, new PlaneGeometry(W - 0.06, 0.3), gm.gloss(art.accent), 0, 0.016, 0, false).rotation.x = -PI / 2
  const seats = players === 2 ? [-0.17, 0.17] : [0]
  for (const sx of seats) {
    joystick(gm, deck, sx - 0.07, 0.017, 0.03, art.accent)
    const cols = ['#e03a4e', '#f2b531', '#3ac1e0', '#8ae04a', '#e03a9e', '#ffffff']
    for (let i = 0; i < 6; i++) arcadeButton(gm, deck, sx + 0.04 + (i % 3) * 0.045, 0.018, 0.055 - Math.floor(i / 3) * 0.05, cols[i], 0.014)
    arcadeButton(gm, deck, sx, 0.018, -0.1, '#ffffff', 0.009)
  }
  cardReader(gm, g, 0.19, 0.74, 0.106)
  return { g, live }
}

/* ---------- the sit-down racer ---------- */

/** A racing cabinet: a moulded seat on its pedestal, the wheel console, three screens in a hood. */
export function racingCab(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, art: CabArt, key: string, triple = false) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const shell = gm.gloss(art.body)
  // The base: a platform under the whole rig, with the light line round it.
  mesh(g, new BoxGeometry(1.0, 0.12, 1.92), gm.glossBlack, 0, 0.06, 0)
  ledChannel(gm, g, [-0.49, 0.12, 0.94], [0.49, 0.12, 0.94], art.accent, true, 0.03)
  for (const s of [-1, 1]) ledChannel(gm, g, [(s * 0.49), 0.12, -0.94], [s * 0.49, 0.12, 0.94], art.accent, true, 0.03)
  // The seat: a bucket on a pedestal, its back raked.
  const seat = at(g, 0, 0.12, 0.52)
  mesh(seat, new CylinderGeometry(0.17, 0.22, 0.34, 16), gm.blackSteel, 0, 0.17, 0)
  mesh(seat, new BoxGeometry(0.52, 0.09, 0.46), gm.leatherNight, 0, 0.38, 0.02)
  const back = at(seat, 0, 0.42, -0.2)
  back.rotation.x = 0.22
  mesh(back, new BoxGeometry(0.5, 0.62, 0.1), gm.leatherNight, 0, 0.29, 0)
  for (const s of [-1, 1]) mesh(back, new BoxGeometry(0.1, 0.5, 0.14), gm.gloss(art.accent), s * 0.2, 0.3, 0.06)
  mesh(back, new BoxGeometry(0.34, 0.2, 0.12), gm.leatherNight, 0, 0.68, 0.01)
  for (const s of [-1, 1]) speaker(gm, back, 0.1, 0.1, s * 0.11, 0.68, 0.075)
  // The console: the dash, the wheel on its column, the shifter and the pedals.
  const con = at(g, 0, 0.12, -0.42)
  mesh(con, new BoxGeometry(0.86, 0.52, 0.5), shell, 0, 0.26, -0.12)
  mesh(con, new BoxGeometry(0.9, 0.06, 0.56), gm.glossBlack, 0, 0.55, -0.1)
  const col = at(con, 0, 0.62, 0.1)
  col.rotation.x = 0.5
  mesh(col, new CylinderGeometry(0.035, 0.045, 0.2, 12), gm.blackSteel, 0, 0.08, 0).rotation.x = PI / 2
  const wheel = at(col, 0, 0.17, 0.11)
  wheel.name = `live_arc_${key}_wheel`
  wheel.rotation.x = PI / 2 - 0.5
  mesh(wheel, new TorusGeometry(0.135, 0.019, 8, 28), gm.rubber, 0, 0, 0)
  mesh(wheel, new CylinderGeometry(0.05, 0.05, 0.03, 14), gm.gloss(art.accent), 0, 0, 0).rotation.x = PI / 2
  for (const a of [PI * 0.1, PI * 0.9, PI * 1.5]) mesh(wheel, new BoxGeometry(0.1, 0.022, 0.012), gm.blackSteel, Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0).rotation.z = a
  mesh(con, new CylinderGeometry(0.012, 0.012, 0.2, 8), gm.chrome, 0.33, 0.68, -0.02)
  mesh(con, new SphereGeometry(0.03, 12, 8), gm.gloss(art.accent), 0.33, 0.79, -0.02)
  for (const s of [-1, 1]) {
    const pedal = at(con, s * 0.1, 0.12, 0.2)
    pedal.rotation.x = -0.35
    mesh(pedal, new BoxGeometry(0.08, 0.16, 0.02), gm.brushed, 0, 0.07, 0)
  }
  // The screens in their hood, and the marquee over them.
  const hood = at(g, 0, 0.12, -0.6)
  mesh(hood, new BoxGeometry(0.16, 1.1, 0.16), gm.glossBlack, -0.44, 0.55, 0.02, false)
  mesh(hood, new BoxGeometry(0.16, 1.1, 0.16), gm.glossBlack, 0.44, 0.55, 0.02, false)
  const live = liveScreen(gm, 640, 400, art.scene, 1.35)
  const face = (w: number, h: number, px: number, ry: number) => {
    const f = at(hood, px, 1.12, 0.1)
    f.rotation.y = ry
    mesh(f, new BoxGeometry(w + 0.06, h + 0.06, 0.05), gm.glossBlack, 0, 0, -0.03, false)
    mesh(f, new PlaneGeometry(w, h), live.mat, 0, 0, 0.001, false)
  }
  face(0.84, 0.5, 0, 0)
  if (triple) {
    face(0.42, 0.5, -0.63, 0.5)
    face(0.42, 0.5, 0.63, -0.5)
  }
  header(gm, g, `mq_${key}`, marquee(art.title, art.sub ?? '', art.body, art.accent, art.motif ?? 'wheel'), 0.9, 0.26, 0, 1.63, -0.52)
  cardReader(gm, g, 0.3, 0.52, -0.17)
  return { g, live, wheel }
}

/* ---------- the motorcycle racer ---------- */

/** A bike racer: the body astride its base, leaning on its mounts, the screen on a mast ahead. */
export function bikeCab(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, art: CabArt, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  mesh(g, new BoxGeometry(0.86, 0.14, 1.9), gm.glossBlack, 0, 0.07, 0)
  ledChannel(gm, g, [-0.42, 0.14, 0.93], [0.42, 0.14, 0.93], art.accent, true, 0.03)
  // The bike leans about its own long axis.
  const bike = at(g, 0, 0.14, 0.1)
  bike.name = `live_arc_${key}_bike`
  bike.rotation.z = -0.1
  const body = gm.gloss(art.body)
  mesh(bike, new BoxGeometry(0.22, 0.3, 0.9), body, 0, 0.44, -0.05)
  mesh(bike, new CylinderGeometry(0.1, 0.14, 0.5, 12), gm.blackSteel, 0, 0.25, 0.18)
  // The tank and the seat.
  const tank = mesh(bike, new SphereGeometry(0.17, 16, 10), body, 0, 0.66, -0.18)
  tank.scale.set(1, 0.7, 1.5)
  mesh(bike, new BoxGeometry(0.2, 0.08, 0.42), gm.leatherNight, 0, 0.66, 0.2)
  mesh(bike, new BoxGeometry(0.17, 0.16, 0.12), gm.leatherNight, 0, 0.74, 0.4)
  // The fairing, the screen and the lamp.
  const fair = at(bike, 0, 0.62, -0.5)
  fair.rotation.x = -0.25
  mesh(fair, new BoxGeometry(0.34, 0.4, 0.2), body, 0, 0.14, 0)
  mesh(fair, new BoxGeometry(0.24, 0.12, 0.06), gm.lit('#fff4dd', 1.4), 0, 0.06, 0.1, false)
  // The bars, the grips and the mirrors.
  const bars = at(bike, 0, 0.84, -0.32)
  mesh(bars, new CylinderGeometry(0.014, 0.014, 0.64, 10), gm.chrome, 0, 0, 0).rotation.z = PI / 2
  for (const s of [-1, 1]) {
    mesh(bars, new CylinderGeometry(0.019, 0.019, 0.12, 10), gm.rubber, s * 0.26, 0, 0).rotation.z = PI / 2
    mesh(bars, new CylinderGeometry(0.008, 0.008, 0.12, 6), gm.chrome, s * 0.2, 0.08, 0.02)
    mesh(bars, new BoxGeometry(0.09, 0.05, 0.012), gm.blackSteel, s * 0.2, 0.15, 0.02)
  }
  // The front wheel, cowled in the base, and the exhaust.
  mesh(bike, new CylinderGeometry(0.22, 0.22, 0.09, 18), gm.rubber, 0, 0.22, -0.6).rotation.z = PI / 2
  mesh(bike, new CylinderGeometry(0.05, 0.06, 0.4, 12), gm.chrome, 0.16, 0.3, 0.3).rotation.x = 1.5
  // The mast with the screen and the marquee.
  const mast = at(g, 0, 0.14, -1.0)
  mesh(mast, new BoxGeometry(0.5, 1.1, 0.18), gm.glossBlack, 0, 0.55, 0, false)
  const live = liveScreen(gm, 640, 400, art.scene, 1.35)
  mesh(mast, new BoxGeometry(0.96, 0.62, 0.07), gm.glossBlack, 0, 1.33, 0.02, false)
  mesh(mast, new PlaneGeometry(0.86, 0.52), live.mat, 0, 1.33, 0.057, false)
  header(gm, g, `mq_${key}`, marquee(art.title, art.sub ?? '', art.body, art.accent, art.motif ?? 'bolt'), 0.96, 0.26, 0, 1.92, -0.96)
  cardReader(gm, mast, 0.0, 0.42, 0.1)
  return { g, live, bike }
}

/* ---------- the light-gun cabinet ---------- */

/** A shooting cabinet: a wide screen in a deep hood, two guns on coiled leads in their holsters. */
export function shooterCab(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, art: CabArt, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const W = 1.34
  const shell = gm.gloss(art.body)
  const prof: [number, number][] = [[-0.46, 0], [-0.46, 2.0], [0.2, 2.0], [0.28, 1.6], [0.1, 1.2], [0.44, 1.06], [0.44, 0.98], [0.12, 0.92], [0.12, 0.1], [0.28, 0.1], [0.28, 0]]
  for (const s of [-1, 1]) sidePanel(g, prof, 0.026, (s * W) / 2, shell)
  mesh(g, new BoxGeometry(W - 0.05, 1.98, 0.02), gm.glossBlack, 0, 0.99, -0.45, false)
  mesh(g, new BoxGeometry(W - 0.05, 0.82, 0.5), gm.charcoal, 0, 0.5, -0.18, false)
  mesh(g, new BoxGeometry(W - 0.05, 0.8, 0.02), shell, 0, 0.5, 0.115, false)
  mesh(g, new BoxGeometry(W, 0.1, 0.72), gm.glossBlack, 0, 0.05, -0.1)
  ledChannel(gm, g, [-W / 2 + 0.03, 0.1, 0.26], [W / 2 - 0.03, 0.1, 0.26], art.accent, true, 0.03)
  const scr = at(g, 0, 1.4, 0.16)
  scr.rotation.x = -0.18
  mesh(scr, new BoxGeometry(W - 0.06, 0.66, 0.05), gm.glossBlack, 0, 0, -0.03, false)
  const live = liveScreen(gm, 768, 432, art.scene, 1.35)
  mesh(scr, new PlaneGeometry(1.16, 0.56), live.mat, 0, 0, 0.002, false)
  header(gm, g, `mq_${key}`, marquee(art.title, art.sub ?? '', art.body, art.accent, art.motif ?? 'target'), W - 0.06, 0.3, 0, 1.78, 0.235, -0.22)
  // The deck, with the guns in their holsters on coiled leads.
  const deck = at(g, 0, 1.0, 0.28)
  deck.rotation.x = -0.2
  mesh(deck, new BoxGeometry(W - 0.04, 0.03, 0.34), gm.blackSteel, 0, 0, 0, false)
  for (const s of [-1, 1]) {
    const hol = at(deck, s * 0.34, 0.02, 0)
    hol.rotation.set(-0.5, 0, s * 0.2)
    mesh(hol, new BoxGeometry(0.07, 0.16, 0.14), gm.rubber, 0, 0.06, 0, false)
    const gun = at(hol, 0, 0.2, 0.02)
    gun.rotation.x = -0.4
    mesh(gun, new BoxGeometry(0.045, 0.1, 0.07), gm.gloss(s > 0 ? '#2f6fe0' : '#d6353f'), 0, 0, 0)
    mesh(gun, new CylinderGeometry(0.016, 0.016, 0.2, 10), gm.gloss(s > 0 ? '#2f6fe0' : '#d6353f'), 0, 0.07, 0.07).rotation.x = PI / 2 - 0.2
    mesh(gun, new BoxGeometry(0.03, 0.02, 0.05), gm.blackSteel, 0, -0.02, 0.05)
    // The coiled lead back into the cabinet.
    for (let i = 0; i < 7; i++) mesh(gun, new TorusGeometry(0.022, 0.004, 5, 10), gm.rubber, 0, -0.1 - i * 0.012, -0.03 - i * 0.012, false).rotation.x = 0.4
    arcadeButton(gm, deck, s * 0.2, 0.018, -0.1, '#ffffff', 0.012)
  }
  cardReader(gm, g, 0.32, 0.78, 0.126)
  return { g, live }
}

/* ---------- the dance platform ---------- */

/** A two-player dance machine: the lit stage, the cabinet of speakers and the big screen. */
export function danceMachine(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, art: CabArt, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  // The stage: two 3 × 3 pads of lit steel panels in a black frame.
  mesh(g, new BoxGeometry(2.1, 0.17, 1.26), gm.blackSteel, 0, 0.085, 0.42)
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const lit = (i + j) % 2 === 1
        const pad = mesh(g, new BoxGeometry(0.31, 0.02, 0.31), lit ? gm.lit(j === 1 && i === 1 ? '#ffffff' : art.accent, 0.9) : gm.brushed,
          s * 0.52 + (i - 1) * 0.33, 0.178, 0.42 + (j - 1) * 0.33, false)
        pad.receiveShadow = true
      }
  // The safety bar behind each pad.
  for (const s of [-1, 1]) {
    const bar = at(g, s * 0.52, 0.17, 0.96)
    for (const sx of [-0.33, 0.33]) mesh(bar, new CylinderGeometry(0.022, 0.022, 0.86, 10), gm.chrome, sx, 0.43, 0)
    mesh(bar, new CylinderGeometry(0.022, 0.022, 0.7, 10), gm.chrome, 0, 0.86, 0).rotation.z = PI / 2
  }
  // The cabinet: a tall black case with the screen, flanked by light towers of speakers.
  const cab = at(g, 0, 0, -0.42)
  mesh(cab, new BoxGeometry(1.5, 2.1, 0.5), gm.glossBlack, 0, 1.05, 0)
  const live = liveScreen(gm, 512, 512, art.scene, 1.4)
  mesh(cab, new PlaneGeometry(0.98, 0.78), live.mat, 0, 1.36, 0.253, false)
  mesh(cab, new BoxGeometry(1.1, 0.9, 0.04), gm.glossBlack, 0, 1.36, 0.24, false)
  for (const s of [-1, 1]) {
    const tower = at(cab, s * 0.95, 0, 0)
    mesh(tower, new BoxGeometry(0.38, 2.3, 0.42), gm.gloss(art.body), 0, 1.15, 0)
    for (let i = 0; i < 3; i++) speaker(gm, tower, 0.26, 0.26, 0, 0.6 + i * 0.5, 0.215)
    ledChannel(gm, tower, [0, 0.3, 0.23], [0, 2.1, 0.23], art.accent, true, 0.04)
    mesh(tower, new BoxGeometry(0.42, 0.1, 0.46), gm.lit(art.accent, 1.2), 0, 2.33, 0, false)
  }
  header(gm, g, `mq_${key}`, marquee(art.title, art.sub ?? '', art.body, art.accent, art.motif ?? 'note'), 1.5, 0.34, 0, 2.28, -0.18)
  // The pay and select deck between the two pads.
  const deck = at(cab, 0, 0.92, 0.3)
  deck.rotation.x = -0.4
  mesh(deck, new BoxGeometry(0.8, 0.03, 0.24), gm.blackSteel, 0, 0, 0, false)
  for (const s of [-1, 1]) {
    arcadeButton(gm, deck, s * 0.2 - 0.05, 0.018, 0, '#36e0ff', 0.018)
    arcadeButton(gm, deck, s * 0.2 + 0.05, 0.018, 0, '#ff3fa4', 0.018)
  }
  cardReader(gm, cab, 0.52, 0.82, 0.255)
  return { g, live }
}

/* ---------- the basketball lane ---------- */

/** A basketball machine: the netted lane, the backboard and hoop, the ball return and the header. */
export function basketball(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, colour: string, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const W = 0.96
  const L = 2.35
  const body = gm.gloss(colour)
  const FRONT = L / 2
  // The cabinet at the player's end: a dark base, the coloured front panel, the sloped ball trough.
  mesh(g, new BoxGeometry(W, 0.58, 0.54), gm.glossBlack, 0, 0.29, FRONT - 0.27)
  mesh(g, new BoxGeometry(W - 0.03, 0.3, 0.03), body, 0, 0.72, FRONT + 0.008, false)
  mesh(g, new BoxGeometry(W - 0.03, 0.42, 0.03), body, 0, 0.3, FRONT + 0.008, false)
  mesh(g, new BoxGeometry(W - 0.06, 0.02, 0.44), gm.blackSteel, 0, 0.6, FRONT - 0.3, false)
  // The trough the balls sit in: a shallow tray with a front lip.
  const tray = at(g, 0, 0.6, FRONT - 0.3)
  tray.rotation.x = -0.1
  mesh(tray, new BoxGeometry(W - 0.08, 0.025, 0.42), gm.greyPlastic, 0, 0, 0, false)
  for (const sx of [-1, 1]) mesh(tray, new BoxGeometry(0.03, 0.09, 0.42), body, (sx * (W - 0.08)) / 2, 0.05, 0, false)
  mesh(tray, new BoxGeometry(W - 0.08, 0.07, 0.03), body, 0, 0.04, 0.2, false)
  ledChannel(gm, g, [-W / 2 + 0.03, 0.06, FRONT + 0.001], [W / 2 - 0.03, 0.06, FRONT + 0.001], colour, true, 0.03)
  // The lane: a dark felt bed sloping up to the hoop end, between low rails.
  const lane = at(g, 0, 0.1, -0.12)
  lane.rotation.x = -0.09
  mesh(lane, new BoxGeometry(W - 0.1, 0.05, L - 0.56), gm.feltTeal, 0, 0.08, 0)
  for (const sx of [-1, 1]) mesh(lane, new BoxGeometry(0.05, 0.16, L - 0.56), gm.glossBlack, (sx * (W - 0.1)) / 2, 0.16, 0, false)
  // The frame and the netted cage: slim posts, netting on both sides and over the top.
  for (const sx of [-1, 1]) {
    for (const zz of [-L / 2 + 0.07, FRONT - 0.56]) mesh(g, new CylinderGeometry(0.018, 0.018, 2.42, 8), gm.blackSteel, (sx * W) / 2, 1.21, zz, false)
    const net = mesh(g, new PlaneGeometry(L - 0.6, 1.72), gm.netting, (sx * W) / 2, 1.5, -0.12, false)
    net.rotation.y = (sx * PI) / 2
    net.raycast = () => {}
  }
  const top = mesh(g, new PlaneGeometry(W, L - 0.6), gm.netting, 0, 2.4, -0.12, false)
  top.rotation.x = PI / 2
  top.raycast = () => {}
  mesh(g, new BoxGeometry(W + 0.04, 0.05, 0.05), gm.blackSteel, 0, 2.42, -L / 2 + 0.07, false)
  mesh(g, new BoxGeometry(W + 0.04, 0.05, 0.05), gm.blackSteel, 0, 2.42, FRONT - 0.56, false)
  // The backboard, rim and net at the far end, on its own panel.
  mesh(g, new BoxGeometry(W, 1.5, 0.06), gm.charcoal, 0, 1.4, -L / 2 + 0.02, false)
  const board = at(g, 0, 1.62, -L / 2 + 0.09)
  board.rotation.x = 0.1
  mesh(board, new BoxGeometry(0.88, 0.6, 0.035), gm.whitePlastic, 0, 0, 0)
  for (const [bw, bh, by] of [[0.9, 0.62, 0]] as const) mesh(board, new BoxGeometry(bw, bh, 0.015), body, 0, by, -0.02, false)
  // The target square, drawn as four bars so it reads as an outline.
  for (const [dx, dy, sw, sh] of [[0, 0.1, 0.34, 0.022], [0, -0.1, 0.34, 0.022], [-0.16, 0, 0.022, 0.22], [0.16, 0, 0.022, 0.22]] as const)
    mesh(board, new BoxGeometry(sw, sh, 0.012), gm.gloss('#d8352c'), dx, dy, 0.024, false)
  mesh(board, new TorusGeometry(0.115, 0.01, 7, 18), gm.gloss('#e04a2a'), 0, -0.19, 0.14, false).rotation.x = PI / 2
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2
    const cord = mesh(board, new CylinderGeometry(0.0022, 0.0016, 0.21, 4), gm.whitePlastic, Math.cos(a) * 0.1, -0.29, 0.14 + Math.sin(a) * 0.1, false)
    cord.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12)
  }
  // The return ramp back to the trough.
  const ramp = at(g, 0, 0.5, -0.3)
  ramp.rotation.x = 0.2
  mesh(ramp, new BoxGeometry(W - 0.16, 0.025, L - 1.1), gm.greyPlastic, 0, 0, 0, false)
  // Three balls waiting in the trough.
  for (let i = 0; i < 3; i++)
    mesh(g, new SphereGeometry(0.1, 14, 10), gm.std({ color: i === 1 ? '#e2832c' : '#d2622a', roughness: 0.72 }, 0.1), (i - 1) * 0.26, 0.72, FRONT - 0.29)
  // The score header over the cabinet.
  header(gm, g, `mq_${key}`, marquee('Hoop Fever', 'Beat the clock', colour, '#ffd23f', 'ball'), W + 0.1, 0.3, 0, 2.62, FRONT - 0.33)
  for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.016, 0.016, 0.22, 6), gm.blackSteel, (sx * W) / 2, 2.5, FRONT - 0.42, false)
  cardReader(gm, g, 0.3, 0.42, FRONT + 0.03)
  return g
}

/* ---------- the alley roller ---------- */

/** An alley roller (skee-ball): the ball lane, the ramp and the scoring rings, netted overhead. */
export function alleyRoller(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, colour: string, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const W = 0.74
  const L = 2.6
  const FRONT = L / 2
  const body = gm.gloss(colour)
  // The lane runs the length of the machine on a dark carcase, its sides in the house colour.
  mesh(g, new BoxGeometry(W, 0.68, L - 0.1), gm.glossBlack, 0, 0.34, -0.05)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.06, 0.2, L - 0.1), body, (sx * W) / 2, 0.78, -0.05, false)
  mesh(g, new BoxGeometry(W - 0.1, 0.03, L - 0.2), gm.oakPlain, 0, 0.69, -0.05)
  ledChannel(gm, g, [-W / 2 + 0.02, 0.07, FRONT - 0.055], [W / 2 - 0.02, 0.07, FRONT - 0.055], colour, true, 0.028)
  // The throwing end: the ball return gully and the card reader.
  mesh(g, new BoxGeometry(W - 0.1, 0.05, 0.3), gm.greyPlastic, 0, 0.72, FRONT - 0.22, false)
  for (let i = 0; i < 4; i++) mesh(g, new SphereGeometry(0.05, 12, 9), gm.std({ color: '#c9a227', roughness: 0.5 }, 0.3), -0.2 + i * 0.135, 0.78, FRONT - 0.22)
  // The jump ramp and the target face at the far end, raised on the back of the carcase.
  const ramp = at(g, 0, 0.7, -L / 2 + 0.78)
  ramp.rotation.x = -0.42
  mesh(ramp, new BoxGeometry(W - 0.12, 0.03, 0.5), gm.oakPlain, 0, 0, 0)
  const face = at(g, 0, 0.84, -L / 2 + 0.34)
  face.rotation.x = -0.55
  mesh(face, new BoxGeometry(W, 0.04, 0.84), gm.feltTeal, 0, 0, 0)
  const ring = (r: number, px: number, pz: number, c: string, score: boolean) => {
    mesh(face, new TorusGeometry(r, 0.016, 6, 20), gm.gloss(c), px, 0.028, pz, false).rotation.x = PI / 2
    if (score) mesh(face, new CylinderGeometry(r - 0.016, r - 0.016, 0.012, 16), gm.charcoal, px, 0.014, pz, false)
  }
  ring(0.17, 0, 0.2, '#d8d2c4', true)
  ring(0.11, 0, -0.08, '#e8b324', true)
  ring(0.065, 0, -0.26, '#e04a2a', true)
  for (const s2 of [-1, 1]) ring(0.05, s2 * 0.25, -0.32, '#2f8fd8', true)
  // The back panel the target sits against, and the netted hood over it.
  mesh(g, new BoxGeometry(W + 0.06, 1.5, 0.08), gm.glossBlack, 0, 1.3, -L / 2 + 0.02, false)
  for (const sx of [-1, 1]) {
    mesh(g, new CylinderGeometry(0.016, 0.016, 1.5, 8), gm.blackSteel, (sx * W) / 2, 1.3, -L / 2 + 0.66, false)
    const side = mesh(g, new PlaneGeometry(0.72, 1.0), gm.netting, (sx * W) / 2, 1.58, -L / 2 + 0.36, false)
    side.rotation.y = (sx * PI) / 2
    side.raycast = () => {}
  }
  const hood = mesh(g, new PlaneGeometry(W, 0.7), gm.netting, 0, 2.06, -L / 2 + 0.37, false)
  hood.rotation.x = PI / 2
  hood.raycast = () => {}
  header(gm, g, `mq_${key}`, marquee('Alley Roller', 'Roll · Score · Win', colour, '#36e0ff', 'ball'), W + 0.06, 0.28, 0, 2.08, -L / 2 + 0.06)
  cardReader(gm, g, 0.24, 0.42, FRONT - 0.054)
  return g
}

/* ---------- air hockey ---------- */

/** An air hockey table: 2.44 × 1.37 m, with its scoring arch, mallets and puck. */
export function airHockey(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const L = 2.44
  const W = 1.37
  // The cabinet and legs.
  mesh(g, new BoxGeometry(W, 0.56, L), gm.glossBlack, 0, 0.5, 0)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.1, 0.22, 0.1), gm.brushed, sx * (W / 2 - 0.1), 0.11, sz * (L / 2 - 0.12), false)
  // The playfield: a white deck with the centre line and faceoff circles, inside the rails.
  const deck = panel(gm, 'ah_deck', 512, 896, (c, w, h) => {
    c.fillStyle = '#f2f4f7'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#d6322f'
    c.lineWidth = w * 0.02
    c.beginPath()
    c.moveTo(0, h / 2)
    c.lineTo(w, h / 2)
    c.stroke()
    c.beginPath()
    c.arc(w / 2, h / 2, w * 0.2, 0, 7)
    c.stroke()
    c.strokeStyle = '#2f6fd8'
    for (const y of [h * 0.18, h * 0.82]) {
      c.beginPath()
      c.arc(w / 2, y, w * 0.15, 0, 7)
      c.stroke()
    }
    c.fillStyle = 'rgba(0,0,0,.12)'
    for (let i = 0; i < 26; i++) for (let j = 0; j < 46; j++) c.fillRect((i + 0.5) * (w / 26), (j + 0.5) * (h / 46), 2, 2)
  }, 0.25)
  mesh(g, new PlaneGeometry(W - 0.18, L - 0.18), deck, 0, 0.79, 0, false).rotation.x = -PI / 2
  // The rails, with the goal mouths at each end.
  for (const s of [-1, 1]) {
    mesh(g, new BoxGeometry(0.09, 0.09, L), gm.gloss('#1b6fb5'), (s * (W - 0.09)) / 2, 0.825, 0, false)
    for (const [a, b] of [[-0.5, -0.16], [0.16, 0.5]])
      mesh(g, new BoxGeometry(W * (b - a), 0.09, 0.09), gm.gloss('#1b6fb5'), W * (a + b) / 2, 0.825, (s * (L - 0.09)) / 2, false)
    mesh(g, new BoxGeometry(W * 0.32, 0.07, 0.06), gm.charcoal, 0, 0.8, (s * (L - 0.06)) / 2, false)
  }
  // The scoring arch over the middle.
  const arch = at(g, 0, 0, 0)
  for (const s of [-1, 1]) mesh(arch, new CylinderGeometry(0.03, 0.03, 0.78, 10), gm.brushed, (s * (W - 0.1)) / 2, 1.16, 0, false)
  mesh(arch, new BoxGeometry(W + 0.1, 0.3, 0.16), gm.glossBlack, 0, 1.64, 0, false)
  for (const s of [-1, 1])
    mesh(arch, new PlaneGeometry(0.34, 0.2), panel(gm, 'ah_score', 256, 128, (c, w, h) => {
      c.fillStyle = '#05070c'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ff5f3a'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `800 ${h * 0.8}px "Manrope Variable", Arial`
      c.fillText('05', w / 2, h * 0.54)
    }, 1.8), 0, 1.64, (s * 0.082), false).rotation.y = s > 0 ? 0 : PI
  // The puck and two mallets.
  const puck = mesh(g, new CylinderGeometry(0.041, 0.041, 0.01, 18), gm.gloss('#d6322f'), 0.18, 0.796, -0.3)
  puck.name = `live_arc_${key}_puck`
  for (const s of [-1, 1]) {
    const mal = at(g, s * 0.2, 0.795, s * (L / 2 - 0.42))
    mal.name = `live_arc_${key}_mal${s > 0 ? 'a' : 'b'}`
    mesh(mal, new CylinderGeometry(0.049, 0.049, 0.016, 18), gm.gloss(s > 0 ? '#2f6fd8' : '#d6322f'), 0, 0.008, 0)
    mesh(mal, new CylinderGeometry(0.02, 0.026, 0.035, 12), gm.gloss(s > 0 ? '#2f6fd8' : '#d6322f'), 0, 0.03, 0)
    mesh(mal, new CylinderGeometry(0.031, 0.031, 0.012, 14), gm.gloss(s > 0 ? '#2f6fd8' : '#d6322f'), 0, 0.052, 0)
  }
  cardReader(gm, g, 0, 0.58, L / 2 + 0.001)
  return { g, puck }
}

/* ---------- foosball ---------- */

/** A table football table: eight rods of players over the pitch, in a hardwood cabinet. */
export function foosball(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const L = 1.42
  const W = 0.76
  mesh(g, new BoxGeometry(W, 0.3, L), gm.darkTimber, 0, 0.78, 0)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.1, 0.64, 0.12), gm.darkTimber, sx * (W / 2 - 0.07), 0.32, sz * (L / 2 - 0.1))
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.06, 0.06, L - 0.3), gm.blackSteel, sx * (W / 2 - 0.07), 0.2, 0, false)
  // The pitch.
  const pitch = panel(gm, 'foos_pitch', 384, 704, (c, w, h) => {
    c.fillStyle = '#1f6b3c'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(255,255,255,.06)'
    for (let i = 0; i < 10; i++) if (i % 2) c.fillRect(0, (i * h) / 10, w, h / 10)
    c.strokeStyle = '#eef3ee'
    c.lineWidth = w * 0.012
    c.strokeRect(w * 0.04, h * 0.02, w * 0.92, h * 0.96)
    c.beginPath()
    c.moveTo(w * 0.04, h / 2)
    c.lineTo(w * 0.96, h / 2)
    c.stroke()
    c.beginPath()
    c.arc(w / 2, h / 2, w * 0.17, 0, 7)
    c.stroke()
    for (const y of [h * 0.02, h * 0.98]) c.strokeRect(w * 0.26, y === h * 0.02 ? y : y - h * 0.12, w * 0.48, h * 0.12)
  }, 0.2)
  mesh(g, new PlaneGeometry(W - 0.12, L - 0.08), pitch, 0, 0.9, 0, false).rotation.x = -PI / 2
  // Eight rods, the men on them, and the handles.
  const men = [[-0.42, 1, '#d6322f'], [-0.26, 2, '#1b4fb5'], [-0.1, 3, '#d6322f'], [0.06, 5, '#1b4fb5'], [0.22, 5, '#d6322f'], [0.38, 3, '#1b4fb5'], [0.52, 2, '#d6322f'], [0.66, 1, '#1b4fb5']] as const
  for (const [t, n, colour] of men) {
    const zc = -L / 2 + 0.1 + t * (L - 0.2) * 0.9 + 0.1
    mesh(g, new CylinderGeometry(0.009, 0.009, W + 0.42, 8), gm.chrome, 0, 0.98, zc, false).rotation.z = PI / 2
    for (const s of [-1, 1]) mesh(g, new CylinderGeometry(0.019, 0.019, 0.1, 10), gm.rubber, s * (W / 2 + 0.17), 0.98, zc, false).rotation.z = PI / 2
    for (let i = 0; i < n; i++) {
      const px = ((i - (n - 1) / 2) * (W - 0.2)) / Math.max(n, 2)
      const man = at(g, px, 0.98, zc)
      mesh(man, new BoxGeometry(0.03, 0.09, 0.028), gm.gloss(colour), 0, -0.045, 0, false)
      mesh(man, new BoxGeometry(0.052, 0.035, 0.03), gm.gloss(colour), 0, -0.012, 0, false)
      mesh(man, new SphereGeometry(0.017, 8, 6), gm.gloss('#e8c49a'), 0, 0.022, 0, false)
      mesh(man, new BoxGeometry(0.024, 0.05, 0.022), gm.charcoal, 0, -0.082, 0.004, false)
    }
  }
  mesh(g, new SphereGeometry(0.018, 10, 8), gm.whitePlastic, 0.1, 0.918, -0.2)
  cardReader(gm, g, 0, 0.62, L / 2 + 0.001)
  return g
}

/* ---------- the crane (claw) machine ---------- */

/** A crane machine: the lit glass case, the claw on its gantry, a heap of plush and the chute. */
export function clawMachine(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, colour: string, key: string, fill: (host: Object3D) => void) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const W = 0.86
  const D = 0.86
  const body = gm.gloss(colour)
  // The base, the console and the prize door.
  mesh(g, new BoxGeometry(W, 0.78, D), body, 0, 0.39, 0)
  mesh(g, new BoxGeometry(W + 0.04, 0.06, D + 0.04), gm.glossBlack, 0, 0.81, 0)
  ledChannel(gm, g, [-W / 2 + 0.02, 0.06, D / 2 + 0.005], [W / 2 - 0.02, 0.06, D / 2 + 0.005], colour, true, 0.03)
  mesh(g, new BoxGeometry(0.3, 0.26, 0.03), gm.charcoal, -0.22, 0.3, D / 2 + 0.002, false)
  mesh(g, new BoxGeometry(0.32, 0.03, 0.1), gm.blackSteel, 0.14, 0.56, D / 2 - 0.02, false)
  joystick(gm, g, 0.14, 0.575, D / 2 - 0.02, colour)
  arcadeButton(gm, g, 0.3, 0.575, D / 2 - 0.02, '#ffd23f', 0.022)
  cardReader(gm, g, -0.02, 0.62, D / 2 + 0.002)
  // The glass case: four posts, four panes and the lit canopy.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.05, 1.04, 0.05), body, (sx * (W - 0.05)) / 2, 1.36, (sz * (D - 0.05)) / 2, false)
  const glass = new Group()
  glass.name = `live_glass_${key}`
  g.add(glass)
  for (const s of [-1, 1]) {
    const a = mesh(glass, new PlaneGeometry(W - 0.08, 1.0), gm.glass, 0, 1.36, (s * D) / 2, false)
    a.rotation.y = s > 0 ? 0 : PI
    const b = mesh(glass, new PlaneGeometry(D - 0.08, 1.0), gm.glass, (s * W) / 2, 1.36, 0, false)
    b.rotation.y = (s * PI) / 2
  }
  glass.traverse((o) => ((o as Mesh).raycast = () => {}))
  // The canopy and the marquee.
  mesh(g, new BoxGeometry(W + 0.06, 0.26, D + 0.06), gm.glossBlack, 0, 2.0, 0, false)
  mesh(g, new PlaneGeometry(W - 0.04, 0.2), panel(gm, `mq_${key}`, 512, 160, marquee('Prize Crane', 'Three tries', colour, '#ffd23f', 'claw'), 1.7), 0, 2.0, D / 2 + 0.032, false)
  mesh(g, new BoxGeometry(W - 0.08, 0.03, D - 0.08), gm.lit('#fff3dc', 1.3), 0, 1.85, 0, false)
  // The gantry and the claw.
  const rail = at(g, 0, 1.78, 0)
  mesh(rail, new BoxGeometry(W - 0.12, 0.03, 0.03), gm.brushed, 0, 0, -0.2, false)
  const head = at(rail, 0.12, 0, -0.2)
  head.name = `live_arc_${key}_claw`
  mesh(head, new BoxGeometry(0.12, 0.06, 0.1), gm.brushed, 0, -0.03, 0, false)
  mesh(head, new CylinderGeometry(0.004, 0.004, 0.3, 6), gm.chrome, 0, -0.2, 0, false)
  const claw = at(head, 0, -0.36, 0)
  mesh(claw, new CylinderGeometry(0.03, 0.045, 0.05, 10), gm.brushed, 0, 0.02, 0, false)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2
    const finger = at(claw, Math.cos(a) * 0.03, -0.02, Math.sin(a) * 0.03)
    finger.rotation.y = -a
    finger.rotation.z = -0.5
    mesh(finger, new BoxGeometry(0.012, 0.09, 0.016), gm.chrome, 0, -0.045, 0, false)
  }
  // The heap of prizes.
  const heap = at(g, 0, 0.84, 0)
  fill(heap)
  return g
}

/* ---------- prizes ---------- */

const PLUSH = ['#e8734a', '#3f9e8c', '#f0b73f', '#5a7fc4', '#c05f8e', '#d8d2c4'] as const

/** A small plush toy: a bear, a bunny, a dino or a star, for the cranes and the prize shelves. */
export function plush(gm: GameMaterials, p: Object3D, kind: 'bear' | 'bunny' | 'dino' | 'star', x: number, y: number, z: number, yaw: number, colour: string, scale = 1) {
  const g = at(p, x, y, z, yaw)
  g.scale.setScalar(scale)
  const fur = gm.std({ color: colour, roughness: 0.95 }, 0.02)
  const pale = gm.std({ color: '#f3ead9', roughness: 0.95 }, 0.02)
  const dark = gm.std({ color: '#2a2420', roughness: 0.6 }, 0.1)
  const ball = (r: number, mat: Material, px: number, py: number, pz: number, sx = 1, sy = 1, sz = 1) => {
    const m = mesh(g, new SphereGeometry(r, 12, 9), mat, px, py, pz)
    m.scale.set(sx, sy, sz)
    return m
  }
  if (kind === 'star') {
    ball(0.085, fur, 0, 0.085, 0, 1, 1, 0.45)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2 - PI / 2
      ball(0.045, fur, Math.cos(a) * 0.1, 0.085 + Math.sin(a) * 0.1, 0, 1, 1, 0.42)
    }
    for (const s of [-1, 1]) ball(0.011, dark, s * 0.028, 0.1, 0.04)
    return g
  }
  ball(0.06, fur, 0, 0.062, 0, 1, 1.1, 0.9)
  ball(0.03, pale, 0, 0.06, 0.045, 1.1, 1, 0.45)
  for (const s of [-1, 1]) {
    ball(0.024, fur, s * 0.055, 0.07, 0.01, 0.8, 1.5, 0.8)
    ball(0.026, fur, s * 0.035, 0.016, 0.02, 1, 0.7, 1.3)
  }
  ball(0.05, fur, 0, 0.15, 0.008)
  ball(0.024, pale, 0, 0.142, 0.042, 1.1, 0.8, 0.8)
  ball(0.009, dark, 0, 0.148, 0.062, 1.3, 0.9, 0.8)
  for (const s of [-1, 1]) ball(0.0075, dark, s * 0.02, 0.166, 0.042)
  if (kind === 'bear') for (const s of [-1, 1]) {
    ball(0.019, fur, s * 0.04, 0.192, -0.004, 1, 1, 0.5)
    ball(0.011, pale, s * 0.04, 0.192, 0.002, 1, 1, 0.3)
  }
  if (kind === 'bunny') for (const s of [-1, 1]) {
    const ear = ball(0.018, fur, s * 0.022, 0.235, -0.006, 0.6, 2.6, 0.5)
    ear.rotation.z = s * 0.2
  }
  if (kind === 'dino') for (let i = 0; i < 4; i++) {
    const sp = mesh(g, new CylinderGeometry(0.001, 0.014, 0.03, 5), pale, 0, 0.1 + i * 0.03, -0.05 + i * 0.012)
    sp.rotation.x = -0.5
  }
  return g
}

/** Fills a crane machine (or a prize shelf) with a heap of plush. */
export function prizeHeap(gm: GameMaterials, host: Object3D, seed = 1, n = 11) {
  const kinds = ['bear', 'bunny', 'dino', 'star'] as const
  let s = seed * 9301
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * 0.56
    const z = (r() - 0.5) * 0.56
    plush(gm, host, kinds[Math.floor(r() * 4)], x, r() * 0.06, z, r() * PI * 2, PLUSH[Math.floor(r() * PLUSH.length)], 0.8 + r() * 0.35)
  }
}

/** A mallet-and-moles style redemption machine, low and wide, for the ticket run. */
export function whackMachine(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, colour: string, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `arc_${key}`
  const body = gm.gloss(colour)
  mesh(g, new BoxGeometry(0.86, 0.82, 0.74), body, 0, 0.41, 0)
  mesh(g, new BoxGeometry(0.9, 0.06, 0.78), gm.glossBlack, 0, 0.85, 0)
  ledChannel(gm, g, [-0.42, 0.08, 0.375], [0.42, 0.08, 0.375], colour, true, 0.03)
  // The deck of holes, with a few moles up.
  const deck = at(g, 0, 0.88, 0)
  for (let i = 0; i < 5; i++) {
    const px = ((i % 3) - 1) * 0.26
    const pz = (Math.floor(i / 3) - 0.5) * 0.26
    mesh(deck, new CylinderGeometry(0.075, 0.075, 0.03, 14), gm.charcoal, px, 0, pz, false)
    if (i % 2 === 0) {
      const mole = at(deck, px, 0.02, pz)
      mesh(mole, new SphereGeometry(0.06, 12, 8), gm.std({ color: '#8a6a4a', roughness: 0.9 }, 0.02), 0, 0.03, 0)
      for (const s of [-1, 1]) mesh(mole, new SphereGeometry(0.008, 8, 6), gm.charcoal, s * 0.02, 0.05, 0.05, false)
    }
  }
  // The mallet on its cord.
  const mal = at(g, 0.3, 0.92, 0.3)
  mal.rotation.z = 0.5
  mesh(mal, new CylinderGeometry(0.018, 0.018, 0.3, 10), gm.oakPlain, 0, 0.1, 0)
  mesh(mal, new CylinderGeometry(0.055, 0.055, 0.12, 12), gm.std({ color: '#d6322f', roughness: 0.75 }, 0.05), 0, 0.26, 0).rotation.z = PI / 2
  header(gm, g, `mq_${key}`, marquee('Mole Mania', 'Tickets galore', colour, '#7cff6b', 'bolt'), 0.9, 0.3, 0, 1.4, -0.2, 0.2)
  for (const s of [-1, 1]) mesh(g, new CylinderGeometry(0.02, 0.02, 0.56, 8), gm.blackSteel, s * 0.38, 1.16, -0.2, false)
  cardReader(gm, g, 0, 0.62, 0.374)
  // The ticket slot.
  mesh(g, new BoxGeometry(0.12, 0.012, 0.02), gm.charcoal, -0.28, 0.3, 0.372, false)
  return g
}
