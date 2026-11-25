import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry,
  type Object3D,
} from 'three'
import type { Paint } from '../../../textures'
import { ledChannel, liveScreen, neonRun, type GameMaterials } from './gameArt'
import { at, mesh, PI } from './kit'

/*
 * The virtual reality and simulation arena, and the racing simulators: the headsets and their
 * controllers on charging stands, the free-roam floor with its tracking trusses and cable reels,
 * the two-seat motion platform on its actuators, the enclosed flight capsule, and the racing rigs
 * built the way a sim rig is — an aluminium-profile frame, a bucket seat with a harness, a direct
 * drive wheel base, a pedal plate and three screens on a stand.
 *
 * Everything faces local +z with its base at y = 0, and everything that moves (a pod's platform,
 * a rig's wheel, a capsule's canopy) is its own live_ group so the floor's merge leaves it whole.
 */

/* ---------- headsets ---------- */

/** A VR headset: the visor, its facial interface and the halo strap. */
export function vrHeadset(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, tint = '#2f7cff') {
  const g = at(p, x, y, z, yaw)
  // The visor: a rounded block with a dark glass face and two camera eyes.
  const visor = mesh(g, new BoxGeometry(0.19, 0.095, 0.1), gm.whitePlastic, 0, 0, 0)
  visor.scale.set(1, 1, 1)
  mesh(g, new BoxGeometry(0.175, 0.07, 0.012), gm.screenOff, 0, 0.002, 0.052, false)
  for (const s of [-1, 1]) mesh(g, new SphereGeometry(0.008, 10, 8), gm.lit(tint, 0.8), s * 0.058, 0.012, 0.054, false)
  // The facial interface and the foam.
  mesh(g, new BoxGeometry(0.155, 0.08, 0.055), gm.rubber, 0, -0.004, -0.07, false)
  mesh(g, new BoxGeometry(0.14, 0.072, 0.012), gm.std({ color: '#3a3f47', roughness: 0.95 }, 0.02), 0, -0.004, -0.1, false)
  // The halo strap round the head.
  const strap = at(g, 0, 0.014, -0.075)
  mesh(strap, new TorusGeometry(0.093, 0.009, 7, 22), gm.whitePlastic, 0, 0, 0).rotation.x = PI / 2 - 0.12
  mesh(strap, new BoxGeometry(0.1, 0.03, 0.03), gm.whitePlastic, 0, 0.01, -0.095, false)
  mesh(strap, new CylinderGeometry(0.018, 0.018, 0.016, 12), gm.greyPlastic, 0, 0.01, -0.108, false).rotation.x = PI / 2
  return g
}

/** A hand controller: the grip, the ring of tracking lights and the thumbstick. */
export function vrController(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, tilt = 0, tint = '#2f7cff') {
  const g = at(p, x, y, z, yaw)
  g.rotation.x = tilt
  mesh(g, new CapsuleGeometry(0.021, 0.075, 4, 10), gm.whitePlastic, 0, 0, 0)
  mesh(g, new SphereGeometry(0.026, 12, 9), gm.whitePlastic, 0, 0.065, 0.004)
  mesh(g, new CylinderGeometry(0.008, 0.01, 0.014, 8), gm.greyPlastic, 0, 0.085, 0.016, false)
  mesh(g, new TorusGeometry(0.036, 0.006, 6, 18), gm.lit(tint, 0.7), 0, 0.058, -0.01, false).rotation.set(PI / 2 - 0.4, 0, 0)
  return g
}

/** A charging stand: the headset on its horn with the two controllers in their cradles. */
export function headsetStand(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, tint = '#2f7cff') {
  const g = at(p, x, 0, z, yaw)
  mesh(g, new CylinderGeometry(0.17, 0.2, 0.03, 20), gm.blackSteel, 0, 0.015, 0)
  mesh(g, new CylinderGeometry(0.03, 0.035, 0.9, 12), gm.brushed, 0, 0.46, 0)
  mesh(g, new BoxGeometry(0.3, 0.025, 0.24), gm.glossBlack, 0, 0.92, 0, false)
  ledChannel(gm, g, [-0.13, 0.908, 0], [0.13, 0.908, 0], tint, true, 0.02)
  // The horn the headset hangs on.
  mesh(g, new BoxGeometry(0.05, 0.16, 0.05), gm.brushed, 0, 1.0, -0.04, false)
  mesh(g, new CylinderGeometry(0.035, 0.035, 0.16, 12), gm.greyPlastic, 0, 1.12, 0.02, false).rotation.x = PI / 2
  vrHeadset(gm, g, 0, 1.1, 0.04, 0, tint)
  for (const s of [-1, 1]) vrController(gm, g, s * 0.1, 0.94, 0.02, 0, 0.25, tint)
  return g
}

/* ---------- the free-roam floor ---------- */

/**
 * A free-roam VR floor: a marked play area with a low rail round it, the tracking trusses and
 * sensors over it, and the players' cable reels hanging from the grid.
 */
export function freeRoamPad(gm: GameMaterials, p: Object3D, x: number, z: number, w: number, d: number, top: number, tint = '#2f7cff') {
  const g = at(p, x, 0, z)
  // The play surface, in a darker resin with a lit border.
  const floor = mesh(g, new PlaneGeometry(w, d), gm.std({ color: '#111826', roughness: 0.35, metalness: 0.1 }, 0.5), 0, 0.012, 0)
  floor.rotation.x = -PI / 2
  floor.receiveShadow = true
  neonRun(gm, g, [[-w / 2, 0.016, -d / 2], [w / 2, 0.016, -d / 2], [w / 2, 0.016, d / 2], [-w / 2, 0.016, d / 2]], tint, true, 0.012)
  // The rail round three sides, glass in a steel shoe.
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0)
    const r = at(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0))
    mesh(r, new BoxGeometry(0.05, 0.08, len), gm.brushed, 0, 0.04, 0, false)
    mesh(r, new BoxGeometry(0.012, 0.78, len - 0.04), gm.glass, 0, 0.47, 0, false)
    mesh(r, new CylinderGeometry(0.022, 0.022, len, 10), gm.brushed, 0, 0.87, 0, false).rotation.x = PI / 2
  }
  rail(-w / 2, -d / 2, -w / 2, d / 2)
  rail(-w / 2, d / 2, w / 2, d / 2)
  rail(w / 2, d / 2, w / 2, -d / 2)
  // The tracking grid: two trusses with sensor heads, and the reels on their cables.
  for (const s of [-1, 1]) {
    const beam = at(g, s * (w / 2 - 0.3), top, 0)
    mesh(beam, new BoxGeometry(0.1, 0.1, d), gm.blackSteel, 0, -0.05, 0, false)
    for (let i = 0; i < 3; i++) {
      const head = at(beam, 0, -0.14, (i - 1) * (d / 3))
      head.rotation.set(0.6, 0, -s * 0.4)
      mesh(head, new BoxGeometry(0.1, 0.07, 0.07), gm.glossBlack, 0, 0, 0, false)
      mesh(head, new SphereGeometry(0.02, 10, 8), gm.lit(tint, 1.2), 0, 0, 0.04, false)
    }
  }
  for (let i = 0; i < 2; i++) {
    const rx = (i - 0.5) * (w * 0.4)
    mesh(g, new CylinderGeometry(0.004, 0.004, top - 2.3, 5), gm.blackSteel, rx, (top + 2.3) / 2, 0, false)
    mesh(g, new CylinderGeometry(0.07, 0.07, 0.1, 14), gm.glossBlack, rx, 2.25, 0, false).rotation.z = PI / 2
    mesh(g, new CylinderGeometry(0.003, 0.003, 0.9, 4), gm.greyPlastic, rx, 1.8, 0.02, false)
  }
  return g
}

/* ---------- the motion pod ---------- */

/**
 * A two-seat motion platform: the actuator base, the deck, two bucket seats with harnesses and
 * headsets on their hooks, under a curved screen.
 */
export function motionPod(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, tint = '#2f7cff') {
  const g = at(p, x, 0, z, yaw)
  // The fixed base and its three actuators.
  mesh(g, new CylinderGeometry(0.72, 0.8, 0.16, 20), gm.glossBlack, 0, 0.08, 0)
  ledChannel(gm, g, [-0.6, 0.162, 0.52], [0.6, 0.162, 0.52], tint, true, 0.03)
  const deck = at(g, 0, 0.16, 0)
  deck.name = 'vr_pod'
  deck.rotation.x = -0.05
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2
    mesh(deck, new CylinderGeometry(0.05, 0.06, 0.34, 10), gm.brushed, Math.cos(a) * 0.5, 0.17, Math.sin(a) * 0.5)
  }
  mesh(deck, new BoxGeometry(1.5, 0.1, 1.2), gm.blackSteel, 0, 0.39, 0)
  mesh(deck, new BoxGeometry(1.56, 0.04, 1.26), gm.brushed, 0, 0.45, 0, false)
  // Two seats, each with a harness and a headset hook.
  for (const s of [-1, 1]) {
    const seat = at(deck, s * 0.36, 0.47, -0.05)
    mesh(seat, new BoxGeometry(0.46, 0.09, 0.44), gm.leatherNight, 0, 0.05, 0.04)
    const back = at(seat, 0, 0.09, -0.19)
    back.rotation.x = 0.2
    mesh(back, new BoxGeometry(0.44, 0.66, 0.11), gm.leatherNight, 0, 0.33, 0)
    for (const t of [-1, 1]) mesh(back, new BoxGeometry(0.09, 0.56, 0.15), gm.gloss(tint), t * 0.175, 0.33, 0.05)
    mesh(back, new BoxGeometry(0.3, 0.18, 0.12), gm.leatherNight, 0, 0.72, 0.01)
    for (const t of [-1, 1]) {
      const strap = at(back, t * 0.1, 0.52, 0.06)
      strap.rotation.x = 0.12
      strap.rotation.z = -t * 0.2
      mesh(strap, new BoxGeometry(0.055, 0.5, 0.01), gm.std({ color: '#c4342f', roughness: 0.9 }, 0.02), 0, -0.25, 0, false)
    }
    vrHeadset(gm, seat, 0, 0.82, 0.14, PI, tint)
  }
  // The curved screen the queue watches, on its frame behind the pod.
  const scr = at(g, 0, 0, -1.3)
  for (const s of [-1, 1]) mesh(scr, new BoxGeometry(0.1, 2.5, 0.1), gm.blackSteel, s * 1.25, 1.25, 0, false)
  mesh(scr, new BoxGeometry(2.6, 0.12, 0.12), gm.blackSteel, 0, 2.5, 0, false)
  const live = liveScreen(gm, 768, 384, vrFeed('ORBITAL RESCUE', tint), 1.3)
  mesh(scr, new BoxGeometry(2.46, 1.42, 0.06), gm.glossBlack, 0, 1.5, 0.01, false)
  mesh(scr, new PlaneGeometry(2.36, 1.32), live.mat, 0, 1.5, 0.045, false)
  return { g, deck, live }
}

/** The arena's spectator feed: a player's view, with the mission HUD over it. */
export const vrFeed = (title: string, tint: string): Paint => (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, w * 0.7)
  gr.addColorStop(0, '#1b3a6a')
  gr.addColorStop(1, '#05070f')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  // A planet, a station and some stars.
  g.fillStyle = '#2a4a7a'
  g.beginPath()
  g.arc(w * 0.74, h * 0.78, h * 0.42, 0, 7)
  g.fill()
  g.fillStyle = 'rgba(255,255,255,.1)'
  g.beginPath()
  g.arc(w * 0.68, h * 0.7, h * 0.12, 0, 7)
  g.fill()
  g.fillStyle = '#cfd8e8'
  for (let i = 0; i < 90; i++) g.fillRect((i * 97) % w, (i * 61) % (h * 0.8), 2, 2)
  g.fillStyle = '#8f9aab'
  g.fillRect(w * 0.2, h * 0.36, w * 0.2, h * 0.07)
  g.fillRect(w * 0.27, h * 0.26, w * 0.05, h * 0.26)
  // The HUD.
  g.strokeStyle = tint
  g.lineWidth = 3
  g.globalAlpha = 0.8
  g.strokeRect(w * 0.04, h * 0.08, w * 0.92, h * 0.84)
  for (const [cx, cy] of [[w * 0.04, h * 0.08], [w * 0.96, h * 0.08], [w * 0.04, h * 0.92], [w * 0.96, h * 0.92]]) {
    g.beginPath()
    g.arc(cx, cy, h * 0.03, 0, 7)
    g.stroke()
  }
  g.globalAlpha = 1
  g.fillStyle = tint
  g.font = `800 ${h * 0.09}px "Manrope Variable", Arial`
  g.fillText(title, w * 0.07, h * 0.2)
  g.fillStyle = '#ffffff'
  g.font = `700 ${h * 0.06}px "Manrope Variable", Arial`
  g.fillText('PLAYER 1 · 2 OF 4 · 04:38 LEFT', w * 0.07, h * 0.88)
}

/* ---------- the flight capsule ---------- */

/** An enclosed flight simulator: the capsule on its yaw ring, its canopy, stick and throttle. */
export function flightSim(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, tint = '#2f7cff') {
  const g = at(p, x, 0, z, yaw)
  mesh(g, new CylinderGeometry(0.95, 1.05, 0.22, 24), gm.glossBlack, 0, 0.11, 0)
  ledChannel(gm, g, [-0.8, 0.222, 0.6], [0.8, 0.222, 0.6], tint, true, 0.032)
  const pod = at(g, 0, 0.22, 0)
  pod.name = 'vr_flight'
  pod.rotation.x = -0.04
  // The hull: a faceted fuselage on the ring, with a nose cone, side strakes and a tail fin.
  mesh(pod, new BoxGeometry(0.86, 0.66, 1.5), gm.whitePlastic, 0, 0.62, -0.05)
  const nose = mesh(pod, new CylinderGeometry(0.06, 0.44, 0.62, 10), gm.whitePlastic, 0, 0.6, 0.98)
  nose.rotation.x = PI / 2
  nose.scale.set(1.5, 1, 1)
  const tail = mesh(pod, new CylinderGeometry(0.16, 0.42, 0.5, 10), gm.whitePlastic, 0, 0.62, -1.02)
  tail.rotation.x = -PI / 2
  tail.scale.set(1.6, 1, 1)
  for (const sx of [-1, 1]) {
    const wing = mesh(pod, new BoxGeometry(0.62, 0.07, 0.46), gm.gloss(tint), sx * 0.62, 0.42, -0.3)
    wing.rotation.z = sx * 0.12
  }
  mesh(pod, new BoxGeometry(0.06, 0.52, 0.44), gm.gloss(tint), 0, 1.1, -1.0)
  for (const sx of [-1, 1]) mesh(pod, new BoxGeometry(0.03, 0.12, 1.3), gm.gloss(tint), sx * 0.44, 0.84, -0.1, false)
  // The canopy, hinged at its back so the front lifts clear.
  const canopy = at(pod, 0, 1.0, -0.68)
  canopy.name = 'door_vr_canopy'
  canopy.userData.axis = 'x'
  canopy.userData.openAngle = -0.85
  canopy.userData.label = 'Capsule canopy'
  const dome = mesh(canopy, new SphereGeometry(0.46, 18, 12, 0, PI * 2, 0, PI / 2), gm.glass, 0, 0, 0.78, false)
  dome.scale.set(1, 0.7, 1.7)
  mesh(canopy, new TorusGeometry(0.46, 0.015, 6, 22), gm.brushed, 0, 0, 0.78, false).rotation.x = PI / 2
  // The seat, stick and throttle inside.
  const seat = at(pod, 0, 0.62, -0.1)
  mesh(seat, new BoxGeometry(0.42, 0.08, 0.4), gm.leatherNight, 0, 0, 0.05, false)
  const back = at(seat, 0, 0.04, -0.17)
  back.rotation.x = 0.22
  mesh(back, new BoxGeometry(0.4, 0.56, 0.1), gm.leatherNight, 0, 0.28, 0, false)
  mesh(seat, new CylinderGeometry(0.018, 0.022, 0.22, 8), gm.blackSteel, 0, 0.11, 0.3, false)
  mesh(seat, new SphereGeometry(0.035, 10, 8), gm.rubber, 0, 0.23, 0.3, false)
  mesh(seat, new BoxGeometry(0.05, 0.05, 0.16), gm.blackSteel, 0.24, 0.1, 0.22, false).rotation.x = 0.4
  const live = liveScreen(gm, 512, 256, vrFeed('SKY RUNNER', '#49d0ff'), 1.2)
  mesh(pod, new PlaneGeometry(0.62, 0.3), live.mat, 0, 0.78, 0.44, false).rotation.x = -0.4
  return { g, pod, canopy, live }
}

/* ---------- the racing simulator rig ---------- */

/**
 * A racing simulator: a bolted aluminium-profile frame, a bucket seat and harness, a direct
 * drive wheel base with a round rim, a pedal plate, a sequential shifter and three screens.
 */
export function simRig(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, colour: string, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `sim_${key}`
  const prof = gm.std({ color: '#b6bbc2', metalness: 0.8, roughness: 0.38 }, 0.9)
  // The frame: two side rails on feet, a cross member at each end, raked uprights at the front.
  for (const s of [-1, 1]) {
    mesh(g, new BoxGeometry(0.06, 0.06, 1.62), prof, s * 0.3, 0.1, 0.05)
    mesh(g, new BoxGeometry(0.1, 0.03, 0.2), gm.blackSteel, s * 0.3, 0.015, 0.78, false)
    mesh(g, new BoxGeometry(0.1, 0.03, 0.2), gm.blackSteel, s * 0.3, 0.015, -0.7, false)
    const up = at(g, s * 0.3, 0.13, -0.7)
    up.rotation.x = -0.18
    mesh(up, new BoxGeometry(0.06, 0.52, 0.06), prof, 0, 0.26, 0)
  }
  mesh(g, new BoxGeometry(0.66, 0.06, 0.06), prof, 0, 0.1, 0.78)
  mesh(g, new BoxGeometry(0.66, 0.06, 0.06), prof, 0, 0.1, -0.68)
  mesh(g, new BoxGeometry(0.66, 0.06, 0.06), prof, 0, 0.56, -0.78)
  // The seat on its sliders, raked: a dark shell with coloured bolsters and a five-point harness.
  const shell = gm.std({ color: '#1b1d23', roughness: 0.42 }, 0.5)
  const seat = at(g, 0, 0.13, 0.26)
  mesh(seat, new BoxGeometry(0.48, 0.09, 0.5), shell, 0, 0.09, 0.04)
  mesh(seat, new BoxGeometry(0.34, 0.06, 0.44), gm.leatherNight, 0, 0.155, 0.04, false)
  for (const s of [-1, 1]) mesh(seat, new BoxGeometry(0.08, 0.1, 0.42), gm.gloss(colour), s * 0.2, 0.17, 0.04, false)
  const back = at(seat, 0, 0.13, -0.21)
  back.rotation.x = 0.26
  mesh(back, new BoxGeometry(0.46, 0.8, 0.09), shell, 0, 0.4, 0)
  mesh(back, new BoxGeometry(0.3, 0.62, 0.05), gm.leatherNight, 0, 0.34, 0.055, false)
  for (const s of [-1, 1]) {
    const bolster = mesh(back, new BoxGeometry(0.09, 0.56, 0.15), shell, s * 0.185, 0.32, 0.07)
    bolster.rotation.z = -s * 0.03
    mesh(back, new BoxGeometry(0.022, 0.5, 0.16), gm.gloss(colour), s * 0.235, 0.32, 0.07, false)
  }
  // The headrest, with the shoulder cut-outs the harness runs through.
  mesh(back, new BoxGeometry(0.42, 0.22, 0.17), shell, 0, 0.88, 0.03)
  mesh(back, new BoxGeometry(0.26, 0.17, 0.08), gm.leatherNight, 0, 0.88, 0.1, false)
  const webbing = gm.std({ color: '#8e2a24', roughness: 0.95 }, 0.02)
  for (const s of [-1, 1]) {
    const strap = at(back, s * 0.1, 0.72, 0.082)
    strap.rotation.z = -s * 0.16
    mesh(strap, new BoxGeometry(0.038, 0.46, 0.006), webbing, 0, -0.23, 0, false)
    const lap = at(seat, s * 0.16, 0.2, 0.06)
    lap.rotation.set(-0.2, 0, -s * 0.9)
    mesh(lap, new BoxGeometry(0.05, 0.22, 0.008), webbing, 0, -0.1, 0, false)
  }
  mesh(seat, new BoxGeometry(0.09, 0.07, 0.03), gm.brushed, 0, 0.21, 0.02, false)
  // The wheel base and rim, the pedal plate and the shifter.
  const base = at(g, 0, 0.6, -0.72)
  base.rotation.x = 0.18
  mesh(base, new BoxGeometry(0.17, 0.17, 0.2), gm.glossBlack, 0, 0, 0)
  const wheel = at(base, 0, 0, 0.14)
  wheel.name = `live_sim_${key}_wheel`
  mesh(wheel, new TorusGeometry(0.145, 0.018, 8, 26), gm.rubber, 0, 0, 0).rotation.y = PI / 2
  mesh(wheel, new CylinderGeometry(0.055, 0.055, 0.035, 14), gm.glossBlack, 0, 0, 0).rotation.z = PI / 2
  for (const a of [PI * 0.15, PI * 0.85, PI * 1.5]) mesh(wheel, new BoxGeometry(0.014, 0.09, 0.02), gm.blackSteel, 0.01, Math.sin(a) * 0.08, Math.cos(a) * 0.08).rotation.x = -a
  for (const s of [-1, 1]) mesh(wheel, new BoxGeometry(0.012, 0.03, 0.06), gm.gloss(colour), 0.02, s * 0.06, -0.1, false)
  const plate = at(g, 0, 0.14, -0.56)
  plate.rotation.x = 0.3
  mesh(plate, new BoxGeometry(0.42, 0.02, 0.3), gm.brushed, 0, 0, 0, false)
  for (let i = 0; i < 3; i++) {
    const pedal = at(plate, (i - 1) * 0.13, 0.03, -0.02)
    pedal.rotation.x = -0.35
    mesh(pedal, new BoxGeometry(0.075, 0.14, 0.018), gm.blackSteel, 0, 0.06, 0, false)
  }
  mesh(g, new BoxGeometry(0.1, 0.1, 0.12), gm.glossBlack, 0.4, 0.5, -0.1, false)
  mesh(g, new CylinderGeometry(0.012, 0.014, 0.18, 8), gm.chrome, 0.4, 0.6, -0.1, false)
  mesh(g, new SphereGeometry(0.032, 12, 8), gm.gloss(colour), 0.4, 0.7, -0.1, false)
  // Three screens on their stand.
  const live = liveScreen(gm, 768, 384, raceSimScene(colour), 1.3)
  const stand = at(g, 0, 0, -1.02)
  mesh(stand, new BoxGeometry(0.9, 0.06, 0.26), gm.blackSteel, 0, 0.03, 0, false)
  mesh(stand, new BoxGeometry(0.08, 0.72, 0.08), gm.blackSteel, 0, 0.4, 0, false)
  const face = (w: number, px: number, ry: number) => {
    const f = at(stand, px, 1.08, 0.04)
    f.rotation.y = ry
    mesh(f, new BoxGeometry(w + 0.03, 0.44, 0.035), gm.glossBlack, 0, 0, -0.02, false)
    mesh(f, new PlaneGeometry(w, 0.4), live.mat, 0, 0, 0.001, false)
  }
  face(0.68, 0, 0)
  face(0.5, -0.56, 0.62)
  face(0.5, 0.56, -0.62)
  return { g, live, wheel }
}

/** What the sim rigs show: a circuit from the cockpit, with the wheel and the delta. */
export const raceSimScene = (accent: string): Paint => (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h)
  gr.addColorStop(0, '#9fc4e2')
  gr.addColorStop(0.42, '#dfe9ee')
  gr.addColorStop(0.43, '#3c4049')
  gr.addColorStop(1, '#23262c')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  // The track curving away, with kerbs and a grandstand.
  g.fillStyle = '#2b2e34'
  g.beginPath()
  g.moveTo(w * 0.42, h * 0.43)
  g.lineTo(w * 0.58, h * 0.43)
  g.lineTo(w * 1.1, h)
  g.lineTo(-w * 0.1, h)
  g.fill()
  for (let i = 0; i < 7; i++) {
    const t = i / 7
    const y = h * 0.43 + (h * 0.57) * t * t
    const hw = w * 0.08 + w * 0.5 * t * t
    g.fillStyle = i % 2 ? '#d64b43' : '#f0f0ee'
    g.fillRect(w * 0.5 - hw - w * 0.025, y, w * 0.025, h * 0.05 + 2)
    g.fillRect(w * 0.5 + hw, y, w * 0.025, h * 0.05 + 2)
  }
  g.fillStyle = '#6b7a52'
  g.fillRect(0, h * 0.43, w, h * 0.04)
  g.fillStyle = '#8b94a2'
  g.fillRect(w * 0.06, h * 0.28, w * 0.26, h * 0.15)
  // The car ahead and the cockpit's wheel rim.
  g.fillStyle = accent
  g.fillRect(w * 0.45, h * 0.49, w * 0.09, h * 0.07)
  g.fillStyle = '#15171c'
  g.fillRect(w * 0.46, h * 0.49, w * 0.07, h * 0.025)
  g.fillStyle = '#101216'
  g.beginPath()
  g.ellipse(w * 0.5, h * 1.22, w * 0.34, h * 0.42, 0, PI, 0)
  g.fill()
  g.strokeStyle = '#2a2e36'
  g.lineWidth = h * 0.05
  g.beginPath()
  g.arc(w * 0.5, h * 1.0, w * 0.22, PI * 1.15, PI * 1.85)
  g.stroke()
  // The HUD strip.
  g.fillStyle = 'rgba(0,0,0,.55)'
  g.fillRect(w * 0.3, h * 0.86, w * 0.4, h * 0.11)
  g.fillStyle = '#49ff9b'
  g.font = `800 ${h * 0.08}px "Manrope Variable", Arial`
  g.fillText('-0.284', w * 0.33, h * 0.945)
  g.fillStyle = '#ffffff'
  g.fillText('P3', w * 0.62, h * 0.945)
}

/* ---------- lockers and the staff desk ---------- */

/** A bank of kit lockers: numbered doors with digital locks. */
export function lockerBank(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, cols: number, rows = 3) {
  const g = at(p, x, 0, z, yaw)
  const w = cols * 0.34
  const h = rows * 0.52 + 0.12
  mesh(g, new BoxGeometry(w, h, 0.44), gm.graphite, 0, h / 2, 0)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const dx = (i - (cols - 1) / 2) * 0.34
      const dy = 0.12 + j * 0.52 + 0.26
      // The group stands at the hinge stile, so the leaf swings out of the opening.
      const door = at(g, dx - 0.155, dy, 0.225)
      door.name = `door_vr_locker_${i}_${j}`
      door.userData.openAngle = -1.2
      door.userData.label = `Locker ${i * rows + j + 1}`
      mesh(door, new BoxGeometry(0.31, 0.48, 0.02), gm.gloss(j === 1 ? '#2f7cff' : '#1b1e26'), 0.155, 0, 0, false)
      mesh(door, new BoxGeometry(0.05, 0.05, 0.012), gm.lit('#49ff9b', 0.9), 0.255, 0.17, 0.014, false)
      mesh(door, new BoxGeometry(0.015, 0.1, 0.014), gm.brushed, 0.275, 0, 0.014, false)
    }
  return g
}
