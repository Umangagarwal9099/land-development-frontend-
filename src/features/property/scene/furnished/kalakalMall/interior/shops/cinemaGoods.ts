import {
  BoxGeometry, CircleGeometry, CylinderGeometry, Group, LatheGeometry, PlaneGeometry, RingGeometry, SphereGeometry,
  TorusGeometry, Vector2, type Material, type Object3D,
} from 'three'
import { ledChannel, neonRun, panel } from './gameArt'
import { cinemaSign, menuBoard, posterArt, showtimeBoard, type CinemaMaterials, type Film } from './cinemaArt'
import { at, mbox, mesh, PI } from './kit'

/*
 * The things a cinema is fitted out with, each built facing local +z and then placed and turned:
 * the reclining seats and their tables and lamps, the stepped platforms and their brass-nosed
 * aisle steps, the screen wall with its masking, speakers and subwoofer, the padded acoustic
 * bays, the two houses' feature walls, the acoustic doors, the exit signs, and out in front the
 * box office, the candy bar with its warmers and dispensers, the poster lightboxes, the ticket
 * scanners, the queue line and the lobby's lounge.
 *
 * Sizes are the trade's: 1.36 m row pitch, 0.9 m seat centres, 0.22 m platform risers split into
 * two 0.11 m treads in the aisles, a 2.1 m door leaf, a 1.1 m counter top, a 0.7 m seat height.
 */

/* ---------- seating ---------- */

export interface SeatStyle {
  /** The quilted hide of the back, seat and headrest. */
  hide: Material
  /** The flat hide of the armrest tops and the outer bolsters. */
  trim: Material
  /** The seat's outer shell and its base. */
  timber: Material
  metal: Material
}

/**
 * One reclining cinema seat, its back at local z = 0 and facing +z: a timber outer shell, a
 * quilted hide back with a winged headrest, a deep seat cushion, wide armrests with a cup well
 * and the recline buttons in them, the footrest tucked under the front, and the row and seat
 * number on a plate at the aisle end.
 */
export function recliner(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, s: SeatStyle, w = 0.84) {
  const g = at(p, x, y, z, yaw)
  const hw = w / 2
  // The outer shell: a back panel and two side panels in timber, on a recessed plinth.
  mesh(g, new BoxGeometry(w, 1.0, 0.07), s.timber, 0, 0.5, 0.035)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.06, 0.7, 0.88), s.timber, sx * (hw - 0.03), 0.35, 0.45)
  mesh(g, new BoxGeometry(w - 0.06, 0.2, 0.82), cm.leatherNight, 0, 0.1, 0.46, false)
  mesh(g, new BoxGeometry(w - 0.02, 0.03, 0.86), s.metal, 0, 0.215, 0.46, false)
  // The seat cushion and its front roll, quilted at true scale.
  mbox(g, w - 0.17, 0.16, 0.62, s.hide, 0, 0.32, 0.5)
  mbox(g, w - 0.17, 0.13, 0.1, s.hide, 0, 0.35, 0.82, false)
  // The back: raked, quilted, a padded top roll and the winged headrest over it.
  const back = at(g, 0, 0.3, 0.13)
  back.rotation.x = 0.17
  mbox(back, w - 0.15, 0.6, 0.16, s.hide, 0, 0.3, 0.06)
  mesh(back, new CylinderGeometry(0.07, 0.07, w - 0.15, 10), s.trim, 0, 0.615, 0.05, false).rotation.z = PI / 2
  const head = at(back, 0, 0.68, 0.03)
  head.rotation.x = -0.12
  mbox(head, w - 0.32, 0.24, 0.15, s.hide, 0, 0.12, 0.02)
  for (const sx of [-1, 1]) {
    const wing = at(head, sx * (w / 2 - 0.19), 0.12, 0.05)
    wing.rotation.y = -sx * 0.22
    mesh(wing, new BoxGeometry(0.06, 0.22, 0.17), s.trim, 0, 0, 0, false)
  }
  // The armrests: a timber body, a hide top, a brass-ringed cup well and the recline buttons.
  for (const sx of [-1, 1]) {
    const arm = at(g, sx * (hw - 0.09), 0, 0)
    mesh(arm, new BoxGeometry(0.15, 0.2, 0.6), s.timber, 0, 0.5, 0.43)
    mesh(arm, new BoxGeometry(0.14, 0.05, 0.58), s.trim, 0, 0.615, 0.43, false)
    mesh(arm, new CylinderGeometry(0.043, 0.043, 0.05, 14), cm.leatherNight, 0, 0.615, 0.24, false)
    mesh(arm, new RingGeometry(0.042, 0.052, 18), s.metal, 0, 0.642, 0.24, false).rotation.x = -PI / 2
    for (let i = 0; i < 2; i++) mesh(arm, new BoxGeometry(0.03, 0.008, 0.02), cm.stepGlow, 0, 0.644, 0.58 - i * 0.04, false)
  }
  // The footrest, folded away under the front of the seat.
  mesh(g, new BoxGeometry(w - 0.22, 0.09, 0.18), s.trim, 0, 0.25, 0.9, false)
  return g
}

/** A two-seat recliner sofa for a back row: one shell, two seats, one shared plinth. */
export function twinSofa(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, s: SeatStyle, w = 1.68) {
  const g = at(p, x, y, z, yaw)
  for (const sx of [-1, 1]) recliner(cm, g, (sx * w) / 4, 0, 0, 0, s, w / 2 - 0.03)
  mesh(g, new BoxGeometry(w, 0.07, 0.8), s.timber, 0, 0.055, 0.46, false)
  return g
}

/** The timber table between two seats: a drinks well, a tray top and a brass rail. */
export function seatTable(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, s: SeatStyle, d = 0.5) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.26, 0.56, 0.1), s.timber, 0, 0.28, 0.2, false)
  mesh(g, new BoxGeometry(0.3, 0.06, d), s.timber, 0, 0.61, 0.26)
  mesh(g, new BoxGeometry(0.31, 0.012, d + 0.01), s.metal, 0, 0.646, 0.26, false)
  mesh(g, new CylinderGeometry(0.038, 0.038, 0.04, 14), cm.leatherNight, 0, 0.634, 0.12, false)
  mesh(g, new RingGeometry(0.037, 0.047, 16), s.metal, 0, 0.656, 0.12, false).rotation.x = -PI / 2
  return g
}

/** A paper cup with a lid and a straw, left on a table between the seats. */
export function drinkCup(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, tint: Material) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.042, 0.033, 0.14, 14), tint, 0, 0.07, 0, false)
  mesh(g, new CylinderGeometry(0.046, 0.046, 0.016, 14), cm.whitePlastic, 0, 0.148, 0, false)
  const straw = at(g, 0.012, 0.155, 0)
  straw.rotation.z = 0.2
  mesh(straw, new CylinderGeometry(0.005, 0.005, 0.12, 6), cm.gloss('#c42b33'), 0, 0.06, 0, false)
  return g
}

/** A tub of popcorn, striped, heaped over the rim. */
export function popcornTub(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, r = 0.07, h = 0.17) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(r, r * 0.72, h, 16), cm.gloss('#e8e3d8'), 0, h / 2, 0, false)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    mesh(g, new BoxGeometry(0.012, h, 0.012), cm.gloss('#c42b33'), Math.cos(a) * r * 0.88, h / 2, Math.sin(a) * r * 0.88, false)
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2
    const rr = r * (0.25 + (i % 3) * 0.28)
    mesh(g, new SphereGeometry(0.022, 7, 5), cm.gloss('#f0d58a'), Math.cos(a) * rr, h + 0.014 + (i % 2) * 0.014, Math.sin(a) * rr, false)
  }
  return g
}

/* ---------- light fittings ---------- */

/** The small shaded lamp that stands on a seat table: a brass stem under a lit drum. */
export function tableLamp(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, kind: 'drum' | 'cube') {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.05, 0.062, 0.02, 16), cm.brass, 0, 0.01, 0, false)
  mesh(g, new CylinderGeometry(0.009, 0.009, 0.24, 8), cm.brass, 0, 0.13, 0, false)
  if (kind === 'drum') {
    // A small shade: a closed cone, warm within, with a brass collar and finial.
    mesh(g, new CylinderGeometry(0.058, 0.078, 0.125, 20), cm.shade, 0, 0.3, 0, false)
    mesh(g, new CylinderGeometry(0.06, 0.06, 0.008, 20), cm.brass, 0, 0.366, 0, false)
    mesh(g, new SphereGeometry(0.014, 10, 7), cm.brass, 0, 0.378, 0, false)
  } else {
    // A caned lantern: a warm core behind a brass cage.
    mesh(g, new BoxGeometry(0.095, 0.13, 0.095), cm.shade, 0, 0.305, 0, false)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.01, 0.14, 0.01), cm.brass, sx * 0.05, 0.305, sz * 0.05, false)
    for (const dy of [0.241, 0.369]) {
      for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.11, 0.01, 0.01), cm.brass, 0, dy, sx * 0.05, false)
      for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.01, 0.01, 0.11), cm.brass, sz * 0.05, dy, 0, false)
    }
    mesh(g, new BoxGeometry(0.115, 0.012, 0.115), cm.brass, 0, 0.378, 0, false)
  }
  return g
}

/**
 * The Platinum house's wall art: three overlapping brass rings on a dark ground with a slim
 * uplight in the largest, as the reference's side wall carries.
 */
export function brassRings(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, scale = 1) {
  const g = at(p, x, y, z, yaw)
  const ring = (r: number, dx: number, dy: number, t: number) => {
    const m = mesh(g, new TorusGeometry(r * scale, t * scale, 8, 44), cm.brass, dx * scale, dy * scale, 0.04, false)
    m.raycast = () => {}
    return m
  }
  ring(0.54, 0, 0, 0.018)
  ring(0.38, 0.2, -0.16, 0.014)
  ring(0.24, -0.26, 0.2, 0.012)
  // The lamp slung in the big ring: a small brass cone with a lit mouth.
  const lamp = at(g, 0.02 * scale, -0.34 * scale, 0.07)
  lamp.rotation.x = -0.5
  mesh(lamp, new CylinderGeometry(0.035, 0.055, 0.11, 14), cm.brass, 0, 0, 0, false)
  mesh(lamp, new CircleGeometry(0.05, 14), cm.shade, 0, -0.054, 0, false).rotation.x = PI / 2
  return g
}

/**
 * The Emerald house's feature: a ribbed terracotta ribbon that turns back on itself down the
 * wall, each loop outlined in warm light, as the reference's hairpin run of light does.
 */
export function waveLight(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, loops: number, pitch: number, drop: number) {
  const g = at(p, x, y, z, yaw)
  const r = pitch / 2
  for (let i = 0; i < loops; i++) {
    const cx = i * pitch + r
    // The two legs of the hairpin and the half-round that joins them.
    for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.16, drop, 0.12), cm.ribClay, cx + sx * r, -drop / 2 - r * 0.2, 0.06, false)
    const bend = mesh(g, new TorusGeometry(r, 0.08, 8, 26, PI), cm.ribClay, cx, -r * 0.2, 0.06, false)
    bend.rotation.z = 0
    bend.scale.set(1, 1, 1.5)
    // The light run that outlines it.
    const pts: [number, number, number][] = []
    for (let k = 0; k <= 14; k++) {
      const a = (k / 14) * PI
      pts.push([cx - Math.cos(a) * (r + 0.1), -r * 0.2 + Math.sin(a) * (r + 0.1), 0.125])
    }
    neonRun(cm, g, [[cx - r - 0.1, -drop - r * 0.2, 0.125], ...pts, [cx + r + 0.1, -drop - r * 0.2, 0.125]], '#ffd9a0', false, 0.016)
  }
  return g
}

/** A recessed aisle light in a riser: a slim brass trim with a warm lens behind it. */
export function aisleLight(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.11, 0.06, 0.016), cm.brass, 0, 0, 0.008, false)
  const lens = mesh(g, new BoxGeometry(0.08, 0.034, 0.022), cm.stepGlow, 0, 0, 0.012, false)
  lens.raycast = () => {}
  return g
}

/** A lit EXIT box over a door, both faces, in the green the code asks for. */
export function exitSign(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, running = true) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.42, 0.17, 0.05), cm.blackSteel, 0, 0, 0, false)
  const art = panel(cm, `exit_${running ? 'run' : 'plain'}`, 256, 104, (c, w, h) => {
    c.fillStyle = '#0d1a12'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#2fc46a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#eafff2'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `800 ${h * 0.55}px "Manrope Variable", Arial, sans-serif`
    c.fillText('EXIT', w * 0.62, h * 0.54)
    // The running figure through a doorway.
    c.fillRect(w * 0.08, h * 0.16, w * 0.04, h * 0.68)
    c.beginPath()
    c.arc(w * 0.2, h * 0.3, h * 0.08, 0, 7)
    c.fill()
    c.save()
    c.translate(w * 0.2, h * 0.52)
    c.rotate(0.2)
    c.fillRect(-w * 0.025, -h * 0.14, w * 0.05, h * 0.3)
    c.restore()
    c.fillRect(w * 0.23, h * 0.62, w * 0.03, h * 0.22)
    c.fillRect(w * 0.15, h * 0.66, w * 0.03, h * 0.18)
  }, 2.0)
  for (const s of [-1, 1]) mesh(g, new PlaneGeometry(0.38, 0.14), art, 0, 0, s * 0.027, false).rotation.y = s > 0 ? 0 : PI
  return g
}

/* ---------- the screen ---------- */

/**
 * The screen wall of an auditorium, built against the wall at local z = 0 and facing +z (into the
 * room): the black velour surround and splay, the top and side masking, the perforated screen in
 * its frame, the three screen channels and the subwoofers standing behind it, and the stage lip.
 */
export function screenWall(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, wall: number, back: number, imgW: number, imgH: number, sill: number, live: Material) {
  const g = at(p, x, y, z, yaw)
  const frameW = imgW + 0.5
  const frameH = imgH + 0.42
  const top = sill + imgH
  // The void behind the screen, lined in velour, with the splayed returns either side.
  mesh(g, new BoxGeometry(wall, 0.06, 0.5), cm.velour, 0, top + 0.55, 0.25, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.06, top + 0.55, 0.5), cm.velour, (sx * (wall - 0.06)) / 2, (top + 0.55) / 2, 0.25, false)
  // The lining behind the screen stops short of the doors at either end of the wall.
  mesh(g, new BoxGeometry(back, top + 0.6, 0.04), cm.velour, 0, (top + 0.6) / 2, 0.02, false)
  mesh(g, new BoxGeometry(wall, top + 0.6 - 2.5, 0.04), cm.velour, 0, 2.5 + (top + 0.6 - 2.5) / 2, 0.02, false)
  // The surround: a deep velour border round the image, on its own frame.
  const B = 0.25
  mesh(g, new BoxGeometry(frameW + 2 * B, B, 0.1), cm.velour, 0, sill + imgH + B / 2 + 0.21, 0.5, false)
  mesh(g, new BoxGeometry(frameW + 2 * B, B, 0.1), cm.velour, 0, sill - B / 2 - 0.21, 0.5, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(B, frameH + 2 * B, 0.1), cm.velour, (sx * (frameW + B)) / 2, sill + imgH / 2, 0.5, false)
  // The adjustable side masking, drawn in to the image's edge.
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.25, frameH, 0.06), cm.velour, sx * (imgW / 2 + 0.125), sill + imgH / 2, 0.47, false)
  mesh(g, new BoxGeometry(frameW, 0.21, 0.06), cm.velour, 0, sill + imgH + 0.105, 0.47, false)
  mesh(g, new BoxGeometry(frameW, 0.21, 0.06), cm.velour, 0, sill - 0.105, 0.47, false)
  // The screen: a perforated white surface on its frame, a hair proud of the masking.
  mesh(g, new BoxGeometry(imgW + 0.1, imgH + 0.1, 0.04), cm.screenFace, 0, sill + imgH / 2, 0.44, false)
  const face = mesh(g, new PlaneGeometry(imgW, imgH), live, 0, sill + imgH / 2, 0.462, false)
  face.name = 'live_cinema_screen'
  // The three screen channels behind it, and a pair of subwoofers on the floor.
  for (const sx of [-1, 0, 1]) {
    const sp = at(g, sx * (imgW / 2 - 0.35), 0, 0.2)
    mesh(sp, new BoxGeometry(0.46, 1.5, 0.34), cm.blackSteel, 0, sill + 0.7, 0, false)
    for (let i = 0; i < 3; i++) mesh(sp, new CylinderGeometry(0.15, 0.15, 0.05, 16), cm.rubber, 0, sill + 0.3 + i * 0.42, 0.18, false).rotation.x = PI / 2
  }
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.62, 0.6, 0.5), cm.blackSteel, sx * (imgW / 2 + 0.1), 0.3, 0.26, false)
  // The stage lip under the screen, in velour with a brass edge.
  mesh(g, new BoxGeometry(back, sill - 0.42, 0.1), cm.velour, 0, (sill - 0.42) / 2, 0.52, false)
  mesh(g, new BoxGeometry(back, 0.02, 0.12), cm.brass, 0, sill - 0.43, 0.52, false)
  return g
}

/** A surround speaker on a side or rear wall: a black cabinet angled down at the seats. */
export function surroundSpeaker(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, tilt = -0.18) {
  const g = at(p, x, y, z, yaw)
  g.rotation.x = tilt
  mesh(g, new BoxGeometry(0.3, 0.42, 0.2), cm.blackSteel, 0, 0, 0.1, false)
  mesh(g, new CylinderGeometry(0.1, 0.1, 0.03, 14), cm.rubber, 0, -0.07, 0.2, false).rotation.x = PI / 2
  mesh(g, new CylinderGeometry(0.035, 0.035, 0.03, 10), cm.greyPlastic, 0, 0.13, 0.2, false).rotation.x = PI / 2
  return g
}

/** The projector, bracketed off the back wall of a small house, with its port hood. */
export function projectorHead(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(1.0, 0.26, 0.22), cm.blackSteel, 0, 0.4, -0.04, false)
  mesh(g, new BoxGeometry(0.92, 0.46, 0.74), cm.glossBlack, 0, 0.1, 0.34, false)
  mesh(g, new CylinderGeometry(0.1, 0.13, 0.2, 18), cm.blackSteel, 0, 0.08, 0.78, false).rotation.x = PI / 2
  mesh(g, new CircleGeometry(0.085, 18), cm.shadeCool, 0, 0.08, 0.885, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.06, 0.34, 0.06), cm.blackSteel, sx * 0.4, 0.28, 0.1, false)
  mesh(g, new BoxGeometry(0.1, 0.02, 0.03), cm.gloss('#2fc46a'), 0.3, 0.3, 0.7, false)
  return g
}

/* ---------- walls, doors and signs ---------- */

/**
 * A padded acoustic bay: fabric or quilted hide set back in a reveal with a slim metal frame and
 * a light line down one side. `w` runs along local x, `h` up; the face sits at local z = 0.
 */
export function acousticBay(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, face: Material, frame: Material, led?: string) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, h, 0.07), face, 0, h / 2, -0.035, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.035, h, 0.09), frame, (sx * w) / 2, h / 2, -0.03, false)
  mesh(g, new BoxGeometry(w + 0.07, 0.035, 0.09), frame, 0, h, -0.03, false)
  mesh(g, new BoxGeometry(w + 0.07, 0.05, 0.09), frame, 0, 0.025, -0.03, false)
  if (led) {
    for (const sx of [-1, 1]) {
      mesh(g, new BoxGeometry(0.035, h - 0.1, 0.04), cm.brushed, (sx * (w + 0.11)) / 2, h / 2, -0.02, false)
      mesh(g, new BoxGeometry(0.016, h - 0.14, 0.01), cm.lit(led, 0.7), (sx * (w + 0.11)) / 2, h / 2, 0.002, false).raycast = () => {}
    }
  }
  return g
}

/**
 * An acoustic door into an auditorium: a heavy padded leaf on its hinge at local (0, 0, 0),
 * running along local +x with its face in the x–y plane, a quilted hide face with a brass push
 * plate and a small porthole, and a stop and seal round it.
 */
export function audiDoor(cm: CinemaMaterials, p: Object3D, name: string, w: number, h: number, hide: Material, openAngle: number) {
  const leaf = new Group()
  leaf.name = `door_${name}`
  leaf.userData.label = 'Auditorium door'
  leaf.userData.openAngle = openAngle
  p.add(leaf)
  mesh(leaf, new BoxGeometry(w, h, 0.08), cm.walnutDark, w / 2, h / 2, 0)
  for (const s of [-1, 1]) mesh(leaf, new BoxGeometry(w - 0.1, h - 0.1, 0.03), hide, w / 2, h / 2, s * 0.053, false)
  // The porthole, and the brass pull and push plate.
  for (const s of [-1, 1]) {
    mesh(leaf, new TorusGeometry(0.11, 0.015, 8, 22), cm.brass, w / 2, h * 0.74, s * 0.056, false).rotation.y = PI / 2
    mesh(leaf, new CircleGeometry(0.1, 20), cm.glass, w / 2, h * 0.74, s * 0.056, false).rotation.y = s > 0 ? 0 : PI
    mesh(leaf, new BoxGeometry(0.1, 0.42, 0.012), cm.brass, w - 0.16, h * 0.46, s * 0.047, false)
  }
  mesh(leaf, new CylinderGeometry(0.016, 0.016, 0.5, 10), cm.brass, w - 0.16, h * 0.46, 0.07, false)
  mesh(leaf, new BoxGeometry(w, 0.05, 0.1), cm.brass, w / 2, 0.025, 0, false)
  return leaf
}

/** A lit poster lightbox: a slim bronze case with the one-sheet behind glass. */
export function posterBox(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, film: Film, seed: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w + 0.1, h + 0.1, 0.09), cm.bronze, 0, 0, -0.045, false)
  mesh(g, new PlaneGeometry(w, h), panel(cm, `poster_${film.title}`, 512, 768, posterArt(film, seed), 1.25), 0, 0, 0.004, false)
  mesh(g, new BoxGeometry(w + 0.02, h + 0.02, 0.012), cm.glass, 0, 0, 0.014, false)
  // The light line that washes the case from above.
  ledChannel(cm, g, [-w / 2, h / 2 + 0.06, 0.05], [w / 2, h / 2 + 0.06, 0.05], '#ffd9a0', true, 0.025)
  return g
}

/** A lit sign panel in the cinema's language, on a slim black case. */
export function litSign(cm: CinemaMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, w: number, h: number, line: string, sub?: string) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w + 0.06, h + 0.06, 0.05), cm.glossBlack, 0, 0, -0.026, false)
  mesh(g, new PlaneGeometry(w, h), panel(cm, `sign_${key}`, 768, Math.round((768 * h) / w), cinemaSign(line, sub), 1.5), 0, 0, 0.002, false)
  return g
}

/** The showtimes board behind the box office. */
export function showtimesPanel(cm: CinemaMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, w: number, h: number, films: Film[], house: string) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w + 0.08, h + 0.08, 0.06), cm.glossBlack, 0, 0, -0.032, false)
  mesh(g, new PlaneGeometry(w, h), panel(cm, `times_${key}`, 1024, Math.round((1024 * h) / w), showtimeBoard(films, house), 1.35), 0, 0, 0.002, false)
  return g
}

/** The candy bar's menu board. */
export function menuPanel(cm: CinemaMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, w: number, h: number, title: string, items: [string, number][]) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w + 0.08, h + 0.08, 0.06), cm.glossBlack, 0, 0, -0.032, false)
  mesh(g, new PlaneGeometry(w, h), panel(cm, `menu_${key}`, 768, Math.round((768 * h) / w), menuBoard(title, items), 1.4), 0, 0, 0.002, false)
  return g
}

/* ---------- front of house ---------- */

/**
 * A counter: a stone-topped body with a recessed plinth, a brass reveal and a lit toe line,
 * running along local x with its serving face towards +z.
 */
export function counter(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, len: number, depth: number, body: Material, top: Material, colour = '#ffb88a') {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(len, 0.94, depth - 0.1), body, 0, 0.59, -0.05)
  mesh(g, new BoxGeometry(len - 0.12, 0.12, depth - 0.16), cm.blackSteel, 0, 0.06, -0.05, false)
  mesh(g, new BoxGeometry(len + 0.06, 0.055, depth), top, 0, 1.09, 0)
  mesh(g, new BoxGeometry(len + 0.01, 0.018, depth - 0.06), cm.brass, 0, 1.0, 0.02, false)
  ledChannel(cm, g, [-len / 2 + 0.06, 0.13, depth / 2 - 0.08], [len / 2 - 0.06, 0.13, depth / 2 - 0.08], colour, true, 0.03)
  return g
}

/** A till on a counter: a screen on a stem, a card reader and a receipt printer. */
export function tillPoint(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new CylinderGeometry(0.06, 0.08, 0.1, 14), cm.brushed, 0, 0.05, 0, false)
  const screen = at(g, 0, 0.1, 0)
  screen.rotation.x = -0.32
  mesh(screen, new BoxGeometry(0.3, 0.22, 0.03), cm.glossBlack, 0, 0.14, 0, false)
  mesh(screen, new PlaneGeometry(0.27, 0.19), cm.lit('#2b3f63', 1.0), 0, 0.14, 0.018, false)
  mesh(g, new BoxGeometry(0.09, 0.03, 0.14), cm.glossBlack, 0.22, 0.015, 0.04, false)
  mesh(g, new BoxGeometry(0.14, 0.11, 0.17), cm.greyPlastic, -0.24, 0.055, 0.02, false)
  return g
}

/** A popcorn warmer: a lit glass cabinet heaped with popcorn, on the counter. */
export function popcornWarmer(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 0.62) {
  const g = at(p, x, y, z, yaw)
  const d = 0.46
  mesh(g, new BoxGeometry(w, 0.12, d), cm.brushed, 0, 0.06, 0, false)
  // The glazed case: four brass corner posts, a brass head and a brushed back, glass between.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.03, 0.66, 0.03), cm.brass, (sx * (w - 0.03)) / 2, 0.45, (sz * (d - 0.03)) / 2, false)
  mesh(g, new BoxGeometry(w, 0.09, d), cm.brass, 0, 0.82, 0, false)
  mesh(g, new BoxGeometry(w + 0.04, 0.05, d + 0.04), cm.brass, 0, 0.885, 0, false)
  mesh(g, new BoxGeometry(w - 0.04, 0.64, 0.02), cm.brushed, 0, 0.45, -(d - 0.04) / 2, false)
  mesh(g, new BoxGeometry(w - 0.07, 0.62, 0.01), cm.glass, 0, 0.45, (d - 0.07) / 2, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.01, 0.62, d - 0.07), cm.glass, (sx * (w - 0.07)) / 2, 0.45, 0, false)
  // The kettle hung in the head, its lit underside, and the heap of corn in the bottom.
  mesh(g, new CylinderGeometry(0.1, 0.1, 0.15, 14), cm.brushed, 0, 0.66, 0, false)
  mesh(g, new CylinderGeometry(0.03, 0.03, 0.08, 8), cm.blackSteel, 0.11, 0.66, 0, false).rotation.z = PI / 2
  mesh(g, new BoxGeometry(w - 0.12, 0.015, d - 0.12), cm.lit('#ffdca8', 1.5), 0, 0.775, 0, false)
  const r = (n: number) => ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1
  for (let i = 0; i < 44; i++) mesh(g, new SphereGeometry(0.028, 6, 5), cm.gloss('#f0d58a'), (r(i) - 0.5) * (w - 0.18), 0.15 + r(i + 40) * 0.13, (r(i + 80) - 0.5) * (d - 0.16), false)
  return g
}

/** A drinks tower: a brushed dispenser with its nozzles and a drip tray. */
export function drinkTower(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, taps = 4) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.1 + taps * 0.16, 0.58, 0.34), cm.brushed, 0, 0.33, -0.04, false)
  mesh(g, new BoxGeometry(0.1 + taps * 0.16, 0.05, 0.26), cm.blackSteel, 0, 0.025, 0.08, false)
  for (let i = 0; i < taps; i++) {
    const tx = (i - (taps - 1) / 2) * 0.16
    mesh(g, new BoxGeometry(0.1, 0.16, 0.09), cm.glossBlack, tx, 0.2, 0.1, false)
    mesh(g, new CylinderGeometry(0.014, 0.014, 0.07, 8), cm.chrome, tx, 0.1, 0.1, false)
    mesh(g, new BoxGeometry(0.09, 0.07, 0.01), cm.gloss(['#c42b33', '#1f49b5', '#e8b324', '#1d8f8a'][i % 4]), tx, 0.36, 0.136, false)
  }
  return g
}

/** The nacho and hot-snack warmer: a lit cabinet with trays in it. */
export function snackWarmer(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.56, 0.42, 0.42), cm.brushed, 0, 0.21, 0, false)
  mesh(g, new BoxGeometry(0.46, 0.3, 0.02), cm.glass, 0, 0.23, 0.215, false)
  mesh(g, new BoxGeometry(0.44, 0.02, 0.3), cm.lit('#ffcf93', 1.3), 0, 0.37, 0, false)
  for (let i = 0; i < 2; i++) mesh(g, new BoxGeometry(0.4, 0.05, 0.26), cm.gloss('#d8a23c'), 0, 0.1 + i * 0.13, 0, false)
  return g
}

/** A ticket-scanning podium at an auditorium door: a stone pillar with a scanner and a light. */
export function scanPodium(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.42, 1.0, 0.42), cm.neroStone, 0, 0.5, 0)
  mesh(g, new BoxGeometry(0.46, 0.04, 0.46), cm.brass, 0, 1.02, 0, false)
  const head = at(g, 0, 1.04, 0.02)
  head.rotation.x = -0.45
  mesh(head, new BoxGeometry(0.3, 0.2, 0.05), cm.glossBlack, 0, 0.1, 0, false)
  mesh(head, new PlaneGeometry(0.22, 0.14), cm.lit('#2fc46a', 1.2), 0, 0.1, 0.028, false)
  ledChannel(cm, g, [-0.18, 0.08, 0.2], [0.18, 0.08, 0.2], '#ffb88a', true, 0.024)
  return g
}

/** A queue post: a brass stanchion with a velvet rope slung to the next. */
export function ropePost(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, span?: [number, number]) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.11, 0.13, 0.03, 18), cm.brass, 0, 0.015, 0, false)
  mesh(g, new CylinderGeometry(0.022, 0.022, 0.95, 10), cm.brass, 0, 0.49, 0, false)
  mesh(g, new SphereGeometry(0.04, 12, 8), cm.brass, 0, 0.98, 0, false)
  if (span) {
    const [dx, dz] = span
    const len = Math.hypot(dx, dz)
    const rope = at(g, dx / 2, 0.82, dz / 2, Math.atan2(dx, dz))
    mesh(rope, new CylinderGeometry(0.018, 0.018, len, 8), cm.velourWine, 0, -0.06, 0, false).rotation.x = PI / 2
    mesh(rope, new SphereGeometry(0.03, 8, 6), cm.velourWine, 0, -0.1, 0, false)
  }
  return g
}

/** A standee in the lobby: a shaped board of the film on its easel. */
export function standee(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, film: Film, seed: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(1.1, 0.06, 0.5), cm.glossBlack, 0, 0.03, 0, false)
  mesh(g, new BoxGeometry(1.06, 1.8, 0.05), cm.glossBlack, 0, 0.96, -0.02, false)
  mesh(g, new PlaneGeometry(1.0, 1.7), panel(cm, `poster_${film.title}`, 512, 768, posterArt(film, seed), 1.25), 0, 0.96, 0.012, false)
  const prop = at(g, 0, 0.1, -0.3)
  prop.rotation.x = 0.38
  mesh(prop, new BoxGeometry(0.3, 1.1, 0.04), cm.glossBlack, 0, 0.5, 0, false)
  return g
}

/* ---------- the lounge ---------- */

/** A tub chair in wine velvet on a brass base. */
export function loungeChair(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, cloth: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new CylinderGeometry(0.22, 0.26, 0.05, 20), cm.brass, 0, 0.025, 0, false)
  mesh(g, new CylinderGeometry(0.05, 0.05, 0.3, 12), cm.brass, 0, 0.17, 0, false)
  mesh(g, new CylinderGeometry(0.42, 0.38, 0.22, 26), cloth, 0, 0.42, 0)
  mesh(g, new CylinderGeometry(0.4, 0.4, 0.1, 26), cloth, 0, 0.56, 0, false)
  // The tub back: three quarters of a ring, open at the front.
  const back = mesh(g, new LatheGeometry([new Vector2(0.38, 0), new Vector2(0.44, 0.1), new Vector2(0.46, 0.34), new Vector2(0.4, 0.42)].map((v) => v), 26, -PI * 0.78, PI * 1.56), cloth, 0, 0.5, 0)
  back.material = cloth
  return g
}

/** A long lounge sofa: a wine velvet bench with bolster cushions on a brass plinth. */
export function loungeSofa(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, len: number, cloth: Material, cushion: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(len, 0.1, 0.86), cm.brass, 0, 0.05, 0, false)
  mesh(g, new BoxGeometry(len - 0.04, 0.26, 0.82), cloth, 0, 0.23, 0)
  mesh(g, new BoxGeometry(len - 0.1, 0.14, 0.76), cloth, 0, 0.43, 0.02, false)
  const back = at(g, 0, 0.36, -0.34)
  back.rotation.x = 0.14
  mesh(back, new BoxGeometry(len - 0.04, 0.5, 0.16), cloth, 0, 0.24, 0)
  for (let i = 0; i < Math.max(2, Math.round(len / 0.9)); i++) {
    const cx = -len / 2 + 0.45 + i * ((len - 0.9) / Math.max(1, Math.round(len / 0.9) - 1))
    mesh(g, new BoxGeometry(0.36, 0.34, 0.12), cushion, cx, 0.65, -0.26, false).rotation.x = 0.16
  }
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.14, 0.46, 0.82), cloth, (sx * len) / 2 - sx * 0.07, 0.33, 0, false)
  return g
}

/** A low drum table in the lounge: a stone top on a fluted brass drum. */
export function loungeTable(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, r = 0.42) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(r * 0.72, r * 0.78, 0.38, 22), cm.brass, 0, 0.19, 0)
  mesh(g, new CylinderGeometry(r, r, 0.05, 30), cm.neroStone, 0, 0.405, 0)
  mesh(g, new CylinderGeometry(r + 0.006, r + 0.006, 0.012, 30), cm.brass, 0, 0.376, 0, false)
  return g
}

/** A planter trough in ribbed timber with a brass rim, for the real planting to stand in. */
export function planterBox(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, w: number, d: number, h = 0.5) {
  const g = at(p, x, y, z)
  mesh(g, new BoxGeometry(w, h, d), cm.ribWalnut, 0, h / 2, 0)
  mesh(g, new BoxGeometry(w + 0.04, 0.04, d + 0.04), cm.brass, 0, h, 0, false)
  mesh(g, new BoxGeometry(w - 0.08, 0.06, d - 0.08), cm.std({ color: '#2a211a', roughness: 1 }, 0), 0, h - 0.03, 0, false)
  return g
}
