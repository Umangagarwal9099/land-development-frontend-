import { Group, LatheGeometry, Mesh, RingGeometry, Vector2, type Material, type Object3D } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import {
  box3, card, cabinetDoor, desk, door, doorway, lowCupboard, monitor, onWall, switchBy, taskChair, tallCupboard, toggle, visitorChair,
} from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import {
  ACCESSIBLE, BMO, BOARDROOM, CEIL, CONNECTOR, DOORS, GENTS, LADIES, MEETING, NORTH, PANTRY, REAR, REAR_CORR, WT, XA, XJ, XN, XT, XW, ZF, ZK0, ZK1, ZR1,
  type R,
} from './plan'
import { PI, artwork, downlight, floorOf, lining, pendant, skirt, tree, type GA } from './parts'

/*
 * The business centre and the rooms behind the front band:
 *
 *   washrooms   Ladies and Gents off the lounge: honed charcoal porcelain floors, warm porcelain
 *               walls to the ceiling, floor-to-ceiling walnut cubicles whose doors open, wall-hung
 *               WCs with lids that lift, quartz vanities with sensor taps under backlit mirrors,
 *               hand dryers; the accessible WC off the corridor with its grab rails and alarm;
 *   meeting     an eight-seat meeting room and a ten-seat boardroom, screens that switch on,
 *               booking panels at their doors;
 *   BMO         the building management office: two workstations, the facility manager's desk,
 *               the BMS screens, files, and the building's north fire exit;
 *   pantry      the staff pantry on the rear corridor;
 *   corridors   the walnut-lined way back from the lounge and the rear corridor along the rooms.
 */


/* ---------- sanitary pieces ---------- */

const BASIN = new LatheGeometry(
  [
    new Vector2(0, 0.006), new Vector2(0.07, 0.009), new Vector2(0.13, 0.025), new Vector2(0.17, 0.057), new Vector2(0.19, 0.09),
    new Vector2(0.205, 0.095), new Vector2(0.195, 0.073), new Vector2(0.16, 0.038), new Vector2(0.1, 0.016), new Vector2(0, 0.012),
  ],
  32,
)

/** A wall-hung WC on a concealed cistern, its lid on a hinge that lifts; faces local +z from (x, z). */
export function wc(a: GA, x: number, z: number, ry: number, name: string) {
  const { h, x: m } = a
  const g = h.at(x, z, ry, a.fl)
  a.g.add(g)
  h.box(g, 0.24, 0.14, 0.015, a.f.brass, 0, 1.0, 0.008)
  h.soft(g, 0.36, 0.3, 0.54, 0.12, m.porcelain, 0, 0.35, 0.27)
  h.soft(g, 0.37, 0.025, 0.46, 0.1, m.porcelain, 0, 0.51, 0.3)
  const seat = new Mesh(new RingGeometry(0.14, 0.19, 40), m.porcelain)
  seat.position.set(0, 0.53, 0.3)
  seat.rotation.x = -PI / 2
  seat.scale.y = 1.14
  g.add(seat)
  const lid = new Group()
  lid.name = `door_a01_${name}_lid`
  lid.userData.label = 'Toilet lid'
  lid.userData.verbs = ['Lift', 'Lower']
  lid.userData.axis = 'x'
  lid.userData.openAngle = -1.55
  lid.position.set(0, 0.54, 0.07)
  g.add(lid)
  h.soft(lid, 0.37, 0.025, 0.46, 0.1, m.porcelain, 0, 0, 0.23).userData.front = true
  // The paper holder and a spray beside it.
  h.cyl(g, 0.055, 0.055, 0.1, m.paper, 0.38, 0.72, 0.45, 16).rotation.z = PI / 2
  h.box(g, 0.14, 0.02, 0.06, a.f.brass, 0.38, 0.79, 0.45)
  return g
}

/** A sensor tap over a basin at (x, z) on a counter at y, its spout reaching along (dx, dz). */
export function tap(a: GA, name: string, x: number, z: number, y: number, ry: number) {
  const { h, x: m, f } = a
  const t = toggle(a.g, name, 'Sensor tap', false, () => {})
  t.position.set(x, y, z)
  t.rotation.y = ry
  h.cyl(t, 0.018, 0.022, 0.26, f.brass, 0, 0.13, 0, 12)
  h.box(t, 0.03, 0.03, 0.16, f.brass, 0, 0.25, 0.07).userData.front = true
  const stream = h.cyl(t, 0.005, 0.007, 0.2, m.water, 0, 0.13, 0.14, 10)
  stream.visible = false
  t.userData.toggle = (on: boolean) => (stream.visible = on)
}

export interface Vanity {
  /** The wall it stands on: 'x' a wall along z at x = face, 'z' along x at z = face; n into the room. */
  axis: 'x' | 'z'
  face: number
  n: 1 | -1
  from: number
  to: number
  basins: number
}

/** A quartz vanity on a floating walnut cabinet, undermount basins, brass sensor taps, a backlit mirror. */
export function vanity(a: GA, key: string, v: Vanity, label: string) {
  const { h, g, f, p, x: m } = a
  const y = a.fl
  const top = y + 0.85
  const front = v.face + v.n * 0.55
  const [o0, o1] = [v.face, front].sort((q, r) => q - r)
  const box = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, mat: Material) =>
    v.axis === 'x' ? h.span(g, mat, d0, d1, y0, y1, u0, u1) : h.span(g, mat, u0, u1, y0, y1, d0, d1)
  box(v.from, v.to, top - 0.03, top, o0, o1, p.quartz)
  box(v.from + 0.02, v.to - 0.02, top - 0.3, top - 0.03, Math.min(v.face, front - v.n * 0.03), Math.max(v.face, front - v.n * 0.03), f.walnut)
  box(v.from + 0.05, v.to - 0.05, top - 0.32, top - 0.3, Math.min(v.face, front - v.n * 0.1), Math.max(v.face, front - v.n * 0.1), a.lit.led)
  // The mirror, lit round its edge.
  const [m0, m1] = [v.face, v.face + v.n * 0.03].sort((q, r) => q - r)
  box(v.from + 0.04, v.to - 0.04, top + 0.22, top + 1.25, m0, m1, a.lit.led)
  const [n0, n1] = [v.face + v.n * 0.03, v.face + v.n * 0.035].sort((q, r) => q - r)
  box(v.from + 0.06, v.to - 0.06, top + 0.24, top + 1.23, n0, n1, f.mirror)
  for (let i = 0; i < v.basins; i++) {
    const u = v.from + ((i + 0.5) * (v.to - v.from)) / v.basins
    const at = v.face + v.n * 0.3
    const bowl = new Mesh(BASIN, m.porcelain)
    if (v.axis === 'x') bowl.position.set(at, top - 0.1, u)
    else bowl.position.set(u, top - 0.1, at)
    bowl.scale.y = 0.95
    g.add(bowl)
    const tx = v.axis === 'x' ? v.face + v.n * 0.07 : u
    const tz = v.axis === 'x' ? u : v.face + v.n * 0.07
    tap(a, `a01_${key}_tap_${i}`, tx, tz, top, v.axis === 'x' ? (v.n > 0 ? PI / 2 : -PI / 2) : v.n > 0 ? 0 : PI)
    const sx = v.axis === 'x' ? v.face + v.n * 0.08 : u + 0.22
    const sz = v.axis === 'x' ? u + 0.22 : v.face + v.n * 0.08
    h.cyl(g, 0.03, 0.03, 0.16, f.ceramicDark, sx, top + 0.08, sz, 16)
    h.cyl(g, 0.006, 0.006, 0.05, f.brass, sx, top + 0.18, sz, 6)
  }
  const lo = new Vector2(Math.min(o0, o1), v.from)
  card(a, v.axis === 'x' ? box3(lo.x, top - 0.32, v.from, Math.max(o0, o1), top + 0.1, v.to) : box3(v.from, top - 0.32, lo.x, v.to, top + 0.1, Math.max(o0, o1)), 'Vanity', label, 'A white quartz counter on a floating walnut cabinet lit beneath, undermount ceramic basins and brushed-brass sensor taps, a backlit mirror over it, soap and hand lotion in stoneware.', [`${v.basins} basins, sensor taps`, 'Mirror backlit 3,000 K'], `${key}_vanity`)
}

/** A hand dryer on a wall at u, the blade kind, switched by putting hands in it. */
export function dryer(a: GA, key: string, axis: 'x' | 'z', at: number, u: number, n: 1 | -1) {
  const { h, x: m } = a
  const o = at + n * (WT / 2 + 0.1)
  const [x, z] = axis === 'x' ? [o, u] : [u, o]
  const d = toggle(a.g, `a01_${key}_dryer`, 'Hand dryer', false, () => {})
  d.position.set(x, a.fl + 1.05, z)
  d.rotation.y = axis === 'x' ? (n > 0 ? PI / 2 : -PI / 2) : n > 0 ? 0 : PI
  h.soft(d, 0.3, 0.66, 0.2, 0.05, m.steel, 0, 0, 0)
  h.box(d, 0.22, 0.02, 0.1, m.blackGlass, 0, -0.08, 0.06).userData.front = true
}

/* ---------- the washrooms ---------- */

interface Washroom {
  key: string
  label: string
  sign: [string, string]
  r: R
  door: [number, number]
  cubicles: { x0: number; n: number; cw: number }
  vanity: Vanity
  urinals?: { face: number; z: number[] }
  dryer: [axis: 'x' | 'z', at: number, u: number, n: 1 | -1]
}

function washroom(a: GA, w: Washroom) {
  const { h, g, f, p } = a
  const y = a.fl
  const { r } = w
  const x0 = r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  floorOf(a, p.wetFloor, r)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + CEIL.wet, a.s.ceilingPlain)
  for (const u of [x0 + 0.6, (x0 + x1) / 2, x1 - 0.6]) downlight(a, u, z1 - 0.8, y + CEIL.wet)
  for (let i = 0; i < w.cubicles.n; i++) downlight(a, w.cubicles.x0 + (i + 0.5) * w.cubicles.cw, z0 + 0.75, y + CEIL.wet)
  lamp(a, (x0 + x1) / 2, y + CEIL.wet - 0.25, (z0 + z1) / 2, 5.5, 6, '#fff0dc')
  const d = { axis: 'z' as const, at: ZF, from: w.door[0], to: w.door[1], into: -1 as const }
  doorway(a, { ...d, name: `a01_${w.key}`, label: w.label, glass: 'none', leaf: f.walnut, sign: w.sign })
  switchBy(a, d, `${w.label} lights`)
  // Porcelain to the ceiling on all four walls, the door's gap left.
  // Book-matched marble to the ceiling on all four walls, the door's gap left.
  const T = 0.01
  const wall = f.stone
  h.span(g, wall, x0, x0 + T, y, y + CEIL.wet, z0, z1)
  h.span(g, wall, x1 - T, x1, y, y + CEIL.wet, z0, z1)
  h.span(g, wall, x0, x1, y, y + CEIL.wet, z0, z0 + T)
  for (const [u0, u1] of [[x0, w.door[0] - 0.06], [w.door[1] + 0.06, x1]]) if (u1 - u0 > 0.02) h.span(g, wall, u0, u1, y, y + CEIL.wet, z1 - T, z1)
  h.span(g, wall, w.door[0] - 0.06, w.door[1] + 0.06, y + 2.3, y + CEIL.wet, z1 - T, z1)

  // The cubicles: walnut to the ceiling, 1.5 m deep, a door in each.
  const { x0: c0, n, cw } = w.cubicles
  const fz = z0 + 1.55
  for (let i = 0; i <= n; i++) {
    const px = c0 + i * cw
    if (px > x0 + 0.02 && px < x1 - 0.02) h.span(g, a.s.oak, px - 0.015, px + 0.015, y + 0.1, y + CEIL.wet, z0 + T, fz)
  }
  for (let i = 0; i < n; i++) {
    const cx = c0 + (i + 0.5) * cw
    const dw = 0.66
    const d0 = cx - dw / 2
    h.span(g, a.s.oak, c0 + i * cw + 0.015, d0, y + 0.1, y + CEIL.wet, fz - 0.015, fz + 0.015)
    h.span(g, a.s.oak, d0 + dw, c0 + (i + 1) * cw - 0.015, y + 0.1, y + CEIL.wet, fz - 0.015, fz + 0.015)
    h.span(g, a.s.oak, d0, d0 + dw, y + 2.15, y + CEIL.wet, fz - 0.015, fz + 0.015)
    door(a, g, { name: `a01_${w.key}_cub_${i}`, label: 'Cubicle', hinge: [d0, fz], dir: [1, 0], swing: [0, -1], width: dw, height: 2.04, y: y + 0.1, leaf: a.s.oak, t: 0.03, handle: f.brass })
    wc(a, cx, z0 + T, 0, `${w.key}_${i}`)
  }
  // Urinals on the end wall behind privacy screens.
  if (w.urinals)
    for (const [i, uz] of w.urinals.z.entries()) {
      const ux = w.urinals.face
      h.soft(g, 0.2, 0.62, 0.36, 0.09, a.x.porcelain, ux - 0.1, y + 0.75, uz)
      h.cyl(g, 0.01, 0.01, 0.3, a.f.brass, ux - 0.02, y + 1.22, uz, 8)
      if (i < w.urinals.z.length - 1) h.span(g, a.s.oak, ux - 0.48, ux, y + 0.45, y + 1.65, uz + 0.34, uz + 0.37)
    }
  vanity(a, w.key, w.vanity, w.sign[1])
  dryer(a, w.key, ...w.dryer)
  card(a, box3(c0, y, z0, c0 + n * cw, y + 2.2, fz + 0.03), 'Cubicles', w.sign[1], 'Floor-to-ceiling walnut cubicles, each with a wall-hung WC on a concealed cistern, a soft-close seat, a brass flush plate and paper holder, its own extract and a hook on the door.', [`${n} cubicles`, 'Full-height for privacy'], `${w.key}_cubicles`)
}

export function buildWashroom(a: GA, which: 'ladies' | 'gents') {
  if (which === 'ladies')
    washroom(a, {
    key: 'ladies', label: 'Ladies', sign: ['G-WL', 'Ladies'], r: LADIES, door: DOORS.ladies,
    cubicles: { x0: LADIES.x0 + WT / 2, n: 3, cw: 0.98 },
    vanity: { axis: 'x', face: XW - WT / 2 - 0.01, n: -1, from: -3.25, to: -1.75, basins: 2 },
    dryer: ['z', ZF, 8.0, -1],
  })
  else
    washroom(a, {
    key: 'gents', label: 'Gents', sign: ['G-WG', 'Gents'], r: GENTS, door: DOORS.gents,
    cubicles: { x0: GENTS.x0 + WT / 2, n: 2, cw: 0.98 },
    vanity: { axis: 'z', face: ZF - WT / 2 - 0.01, n: -1, from: 10.65, to: 12.2, basins: 2 },
    urinals: { face: GENTS.x1 - WT / 2 - 0.01, z: [-4.45, -3.75, -3.05] },
    dryer: ['x', GENTS.x0, -2.95, 1],
  })
}

/* ---------- the accessible WC ---------- */

export function buildAccessible(a: GA) {
  const { h, g, f, p } = a
  const y = a.fl
  const r = ACCESSIBLE
  const x0 = r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  floorOf(a, p.wetFloor, r)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + CEIL.wet, a.s.ceilingPlain)
  downlight(a, (x0 + x1) / 2, -7.4, y + CEIL.wet)
  downlight(a, (x0 + x1) / 2, -5.9, y + CEIL.wet)
  lamp(a, (x0 + x1) / 2, y + 2.4, -6.6, 4.5, 5, '#fff0dc')
  const d = { axis: 'x' as const, at: XJ, from: DOORS.accessible[0], to: DOORS.accessible[1], into: 1 as const }
  doorway(a, { ...d, name: 'a01_accessible', label: 'Accessible WC', glass: 'none', leaf: f.walnut, sign: ['G-WA', 'Accessible WC'], hingeAtEnd: true })
  switchBy(a, { ...d, hingeAtEnd: true }, 'Lights')
  for (const [u0, u1, v0, v1] of [[x0, x0 + 0.01, z0, DOORS.accessible[0] - 0.06], [x0, x0 + 0.01, DOORS.accessible[1] + 0.06, z1], [x1 - 0.01, x1, z0, z1], [x0, x1, z0, z0 + 0.01], [x0, x1, z1 - 0.01, z1]])
    h.span(g, f.stone, u0, u1, y, y + CEIL.wet, v0, v1)
  // The WC 450 mm off the side wall, a fixed rail on the wall and a hinged rail on the open side.
  wc(a, x1 - 0.5, z0 + 0.01, 0, 'accessible')
  h.span(g, f.brass, x1 - 0.06, x1 - 0.02, y + 0.68, y + 0.72, z0 + 0.15, z0 + 0.95)
  const rail = new Group()
  rail.name = 'door_a01_accessible_rail'
  rail.userData.label = 'Hinged grab rail'
  rail.userData.verbs = ['Lift', 'Lower']
  rail.userData.axis = 'x'
  rail.userData.openAngle = -1.5
  rail.position.set(x1 - 0.85, y + 0.72, z0 + 0.06)
  g.add(rail)
  h.box(rail, 0.035, 0.035, 0.8, f.brass, 0, 0, 0.4).userData.front = true
  // A basin reachable from the WC, a tilted mirror, the alarm cord.
  vanity(a, 'accessible', { axis: 'x', face: x1, n: -1, from: -6.1, to: -5.4, basins: 1 }, 'Accessible WC')
  h.cyl(g, 0.004, 0.004, 1.9, a.s.flagSaffron, x0 + 0.3, y + 1.15, z0 + 0.3, 6)
  h.box(g, 0.04, 0.04, 0.04, a.x.produceRed, x0 + 0.3, y + 0.18, z0 + 0.3)
  card(a, box3(x1 - 1.0, y, z0, x1, y + 1.2, z0 + 1.0), 'Accessible WC', 'Ground Floor (G-WA)', 'A wheelchair-accessible WC with a 1.5 m turning circle: the WC set 450 mm off the wall, a fixed rail beside it and a hinged rail on the open side, a basin reachable from the seat, an alarm cord to the security room, a baby-changing shelf.', ['Turning circle 1.5 m', 'Alarm to Security', 'Baby changing'], 'accessible')
}

/* ---------- the meeting room and the boardroom ---------- */

function meetingShell(a: GA, r: R, wall: Material, h0: number) {
  const { h, g } = a
  const y = a.fl
  const x0 = r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  floorOf(a, a.p.carpet, r)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + h0, a.s.ceilingPlain)
  for (const [u0, u1, v0, v1] of [[x0, x0 + 0.012, z0, z1], [x1 - 0.012, x1, z0, z1], [x0, x1, z1 - 0.012, z1]]) h.span(g, wall, u0, u1, y, y + h0, v0, v1)
  return { x0, x1, z0, z1 }
}

/** A conference chair: a high leather back on a polished five-star base. Faces local +z. */
export function confChair(a: GA, p: Object3D, x: number, z: number, ry: number, seat: Material) {
  const c = taskChair(a, p, x, z, ry, seat)
  // Swap the mesh back for a leather one.
  for (const o of [...c.children]) if ((o as Mesh).material === a.x.mesh) (o as Mesh).material = seat
  return c
}

/** A screen on a wall with its own switch; `slide` is what it shows. */
export function wallScreen(a: GA, key: string, axis: 'x' | 'z', at: number, u: number, n: 1 | -1, w: number, slide: Material) {
  const { h, x: m } = a
  onWall(a, a.p.blackSteel, axis, at, u, 1.55, w + 0.04, w * 0.5625 + 0.04, n, 0.05)
  const on = onWall(a, slide, axis, at, u, 1.55, w, w * 0.5625, n, 0.056)
  const off = onWall(a, m.blackGlass, axis, at, u, 1.55, w, w * 0.5625, n, 0.0562)
  off.visible = false
  const o = at + n * (WT / 2 + 0.06)
  const s = toggle(a.g, `a01_${key}_screen`, 'Screen', true, (v) => {
    on.visible = v
    off.visible = !v
  })
  if (axis === 'x') s.position.set(o, a.fl + 1.55 - w * 0.29, u + w / 2 - 0.08)
  else s.position.set(u + w / 2 - 0.08, a.fl + 1.55 - w * 0.29, o)
  h.box(s, 0.03, 0.012, 0.03, m.indicator, 0, 0, 0).userData.front = true
}

export function buildMeeting(a: GA) {
  const { h, g, f, p, s } = a
  const y = a.fl
  const { x0, z0, z1 } = meetingShell(a, MEETING, p.paintGreige, CEIL.room)
  // The screen wall: walnut, the screen on it, a credenza under it.
  h.span(g, f.walnut, x0, x0 + 0.02, y, y + CEIL.room, z0, z1)
  wallScreen(a, 'meeting', 'x', XA + 0.02, -6.65, 1, 1.4, p.meetingSlide)
  lowCupboard(a, g, 'a01_meeting_credenza', x0 + 0.02, -6.65, PI / 2, 1.8, 0.62, f.walnut, f.stoneTop, 3, 'Credenza')
  // Acoustic panels on the corridor wall.
  for (let i = 0; i < 3; i++) h.span(g, p.acoustic, 8.5 + i * 0.8, 9.25 + i * 0.8, y + 0.9, y + 2.3, z1 - 0.04, z1)
  artwork(a, p.art[2], 'z', ZR1, 11.45, 1.6, 1.2, 0.85, -1)
  // The table: oak on two black steel frames, eight chairs.
  const tg = h.at(10.35, -6.65, 0, y)
  g.add(tg)
  h.soft(tg, 2.4, 0.04, 1.1, 0.01, s.oak, 0, 0.74, 0)
  for (const sx of [-0.85, 0.85]) h.box(tg, 0.08, 0.72, 0.8, p.blackSteel, sx, 0.36, 0)
  h.box(tg, 0.3, 0.01, 0.12, a.x.blackGlass, 0, 0.765, 0)
  for (const sx of [-0.75, 0, 0.75]) {
    confChair(a, g, 10.35 + sx, -6.65 - 0.85, 0, p.leatherBlack)
    confChair(a, g, 10.35 + sx, -6.65 + 0.85, PI, p.leatherBlack)
  }
  confChair(a, g, 11.85, -6.65, -PI / 2, p.leatherBlack)
  for (const [px, pz] of [[9.75, -6.65], [10.95, -6.65]]) pendant(a, px, pz, CEIL.room, 0.9, 0.2)
  for (const u of [8.8, 11.9]) downlight(a, u, -5.6, y + CEIL.room)
  lamp(a, 10.35, y + 2.5, -6.65, 6, 7, '#fff0dc')
  // The door from the rear corridor, the booking panel outside it.
  const d = { axis: 'z' as const, at: ZK1, from: DOORS.meeting[0], to: DOORS.meeting[1], into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...d, name: 'a01_meeting', label: 'Meeting room', glass: 'full', leaf: f.walnut, sign: ['G-MR', 'Meeting Room'] })
  switchBy(a, d, 'Lights')
  onWall(a, p.bookingMeeting, 'z', ZK1, DOORS.meeting[1] + 0.27, 1.35, 0.2, 0.15, -1, 0.02)
  const book = card(a, box3(DOORS.meeting[1] + 0.15, y + 1.25, ZK1 - 0.12, DOORS.meeting[1] + 0.39, y + 1.45, ZK1 - 0.06), 'Room Booking', 'Meeting Room (G-MR)', 'The room\'s panel: green when free, red when booked. Book it here, from the app, or through reception.', ['8 seats', 'Screen, camera and speakerphone'], 'meeting_booking')
  book.userData.info.choices = { label: 'Slot', options: ['Now, 30 min', 'Now, 1 hour', '14:00–15:00', '16:00–17:00'] }
  book.userData.info.action = { label: 'Book', run: (c: string | null) => `Meeting Room booked — ${c ?? 'now, 30 min'}. The panel turns red when it starts.` }
  card(a, box3(9.15, y, -7.3, 11.55, y + 0.8, -6.0), 'Meeting Room', 'Business Centre (G-MR)', 'An eight-seat room for tenants and visitors: an oak table with power in its spine, a 65″ screen with a camera and speakerphone for calls, acoustic panels, a walnut credenza with water and glasses.', ['8 seats', '65″ screen, video calls', 'Book from the door, the app or reception'], 'meeting')
}

export function buildBoardroom(a: GA) {
  const { h, g, f, p } = a
  const y = a.fl
  const { x0, x1, z0, z1 } = meetingShell(a, BOARDROOM, p.paintWarm, CEIL.board)
  // Walnut on the screen wall and the corridor wall, linen acoustic on the long walls.
  h.span(g, f.walnut, x1 - 0.02, x1, y, y + CEIL.board, z0, z1)
  wallScreen(a, 'boardroom', 'x', XN - 0.02, -6.65, -1, 1.9, p.boardSlide)
  lowCupboard(a, g, 'a01_board_credenza', x1 - 0.02, -6.65, -PI / 2, 2.2, 0.62, f.walnut, f.stoneTop, 4, 'Credenza')
  for (let i = 0; i < 4; i++) h.span(g, p.acoustic, 12.7 + i * 0.95, 13.55 + i * 0.95, y + 0.8, y + 2.4, z1 - 0.04, z1)
  // The table: walnut with a stone inlay on a bronze plinth, ten leather chairs.
  const TX = 14.25
  const TZ = -6.45
  const tg = h.at(TX, TZ, 0, y)
  g.add(tg)
  h.soft(tg, 3.2, 0.05, 1.25, 0.012, f.walnut, 0, 0.735, 0)
  h.box(tg, 2.4, 0.006, 0.5, f.stoneTop, 0, 0.763, 0)
  h.box(tg, 2.2, 0.7, 0.55, f.bronze, 0, 0.35, 0)
  for (const sx of [-1.2, -0.6, 0, 0.6, 1.2]) {
    confChair(a, g, TX + sx, TZ - 0.9, 0, p.leatherCognac)
    confChair(a, g, TX + sx, TZ + 0.9, PI, p.leatherCognac)
  }
  // A linear pendant over the table, a coffee tray on the credenza.
  h.span(g, f.bronze, TX - 1.4, TX + 1.4, y + 2.3, y + 2.36, TZ - 0.05, TZ + 0.05)
  h.span(g, a.lit.led, TX - 1.38, TX + 1.38, y + 2.295, y + 2.3, TZ - 0.04, TZ + 0.04)
  for (const u of [TX - 1.1, TX + 1.1]) h.cyl(g, 0.004, 0.004, CEIL.board - 2.36, f.brass, u, y + (2.36 + CEIL.board) / 2, TZ, 6)
  for (const u of [12.9, 15.9]) downlight(a, u, -5.6, y + CEIL.board)
  lamp(a, TX, y + 2.4, TZ, 6.5, 7, '#fff0dc')
  h.tray(g, x1 - 0.32, -6.2, y + 0.62, 0.36, 0.24)
  h.orchid(g, x1 - 0.32, -7.2, y + 0.62, 0.9)
  tree(a, x0 + 0.4, z1 - 0.4, 1.7, 41)
  const d = { axis: 'z' as const, at: ZK1, from: DOORS.boardroom[0], to: DOORS.boardroom[1], into: 1 as const }
  doorway(a, { ...d, name: 'a01_boardroom', label: 'Boardroom', glass: 'full', leaf: f.walnut, double: true, sign: ['G-BR', 'Boardroom'] })
  switchBy(a, { ...d, hingeAtEnd: true }, 'Lights')
  onWall(a, p.bookingBoard, 'z', ZK1, DOORS.boardroom[1] + 0.62, 1.35, 0.2, 0.15, -1, 0.02)
  const book = card(a, box3(DOORS.boardroom[1] + 0.5, y + 1.25, ZK1 - 0.12, DOORS.boardroom[1] + 0.74, y + 1.45, ZK1 - 0.06), 'Room Booking', 'Boardroom (G-BR)', 'The boardroom\'s panel. Tenants book it by the hour; catering from Café Brew can be added.', ['10 seats', 'Catering on request'], 'board_booking')
  book.userData.info.choices = { label: 'Slot', options: ['Now, 1 hour', '10:00–12:00', '14:00–16:00', 'Full day'] }
  book.userData.info.action = { label: 'Book', run: (c: string | null) => `Boardroom booked — ${c ?? 'now, 1 hour'}. Reception will confirm catering.` }
  card(a, box3(12.9, y, -7.3, 15.9, y + 0.8, -6.0), 'Boardroom', 'Business Centre (G-BR)', 'A ten-seat boardroom for tenants\' board meetings and client presentations: a walnut table with a stone inlay on a bronze plinth, cognac leather chairs, an 85″ screen with a room camera, walnut and linen-wrapped acoustic walls.', ['10 seats', '85″ screen, room camera', 'Ceiling microphones'], 'boardroom')
}

/* ---------- the building management office ---------- */

export function buildBMO(a: GA) {
  const { h, g, f, p, s } = a
  const y = a.fl
  const r = BMO
  const x0 = r.x0 + WT / 2
  const x1 = NORTH
  const z0 = r.z0 + WT / 2
  const z1 = r.z1
  floorOf(a, p.carpetWarm, r)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + CEIL.room, a.s.ceilingTile)
  for (const v of [-7.2, -5.0, -2.8]) h.span(g, a.panel, 17.6, 19.0, y + CEIL.room - 0.012, y + CEIL.room - 0.002, v - 0.3, v + 0.3)
  lamp(a, 18.3, y + 2.5, -6.2, 3.5, 7, '#f8f2ea')
  lamp(a, 18.3, y + 2.5, -3.0, 3, 6, '#f8f2ea')
  for (const [u0, u1, v0, v1] of [[x0, x0 + 0.012, z0, z1], [x1 - 0.012, x1, z0, -3.85], [x1 - 0.012, x1, -2.55, z1], [x0, x1, z1 - 0.012, z1]]) h.span(g, p.paintGreige, u0, u1, y, y + CEIL.room, v0, v1)
  const d = { axis: 'z' as const, at: ZK1, from: DOORS.bmo[0], to: DOORS.bmo[1], into: 1 as const }
  doorway(a, { ...d, name: 'a01_bmo', label: 'Building management office', glass: 'full', leaf: f.walnut, sign: ['G-BMO', 'Building Management'] })
  switchBy(a, d, 'Lights')
  // The fire exit to the north road: a steel door that opens outwards, the push bar inside.
  const ex = door(a, g, { name: 'a01_bmo_exit', label: 'Fire exit', hinge: [x1 - 0.02, DOORS.bmoExit[0] + 0.03], dir: [0, 1], swing: [1, 0], width: DOORS.bmoExit[1] - DOORS.bmoExit[0] - 0.06, height: 2.15, y: y + 0.005, leaf: p.gunmetal, t: 0.05, handle: a.x.steel })
  h.box(ex, DOORS.bmoExit[1] - DOORS.bmoExit[0] - 0.3, 0.05, 0.05, a.x.steel, 0.55, 1.0, 0.06)
  h.span(g, p.blackSteel, x1 - 0.02, x1, y, y + 2.2, DOORS.bmoExit[0] - 0.05, DOORS.bmoExit[0])
  h.span(g, p.blackSteel, x1 - 0.02, x1, y, y + 2.2, DOORS.bmoExit[1], DOORS.bmoExit[1] + 0.05)
  h.span(g, p.blackSteel, x1 - 0.02, x1, y + 2.15, y + 2.2, DOORS.bmoExit[0], DOORS.bmoExit[1])
  onWall(a, a.s.exitSign, 'x', x1 + WT / 2, (DOORS.bmoExit[0] + DOORS.bmoExit[1]) / 2, 2.45, 0.36, 0.14, -1, 0.03)
  // Two workstations facing the south wall, their storage; the manager's desk at the north end.
  for (const [i, dz] of [-6.55, -4.95].entries()) {
    desk(a, g, `a01_bmo_${i}`, x0 + 0.42, dz, -PI / 2, 1.4, 0.75, s.oak)
    monitor(a, g, x0 + 0.2, dz - 0.3, y + 0.75, PI / 2, i === 0 ? p.bms : a.x.screenPms, `a01_bmo_${i}_a`)
    monitor(a, g, x0 + 0.2, dz + 0.32, y + 0.75, PI / 2, i === 0 ? p.cctv : p.bms, `a01_bmo_${i}_b`)
    taskChair(a, g, x0 + 1.15, dz, -PI / 2, p.woolCharcoal)
  }
  desk(a, g, 'a01_bmo_fm', 18.35, -2.35, PI, 1.6, 0.8, f.walnut, f.walnut)
  monitor(a, g, 18.1, -2.15, y + 0.76, 0, a.x.screenPms, 'a01_bmo_fm')
  taskChair(a, g, 18.35, -1.95, PI, p.leatherBlack)
  for (const vx of [17.9, 18.8]) visitorChair(a, g, vx, -3.25, PI, p.woolCamel)
  h.box(g, 0.3, 0.02, 0.22, a.x.paper, 18.7, y + 0.77, -2.4)
  // Files, keys and the plan chest along the north wall.
  for (const [i, cz] of [-8.0, -7.15, -6.3].entries()) tallCupboard(a, g, `a01_bmo_files_${i}`, x1 - 0.02, cz + 0.4, -PI / 2, 0.8, 2.0, p.gunmetal, 'Files')
  lowCupboard(a, g, 'a01_bmo_keys', x1 - 0.02, -4.75, -PI / 2, 1.2, 1.0, p.gunmetal, s.oak, 2, 'Key cabinet')
  // The BMS screen on the south wall, the building's plan framed beside it.
  onWall(a, p.bms, 'x', XN, -3.55, 1.55, 1.2, 0.68, 1, 0.04)
  onWall(a, p.blackSteel, 'x', XN, -3.55, 1.55, 1.24, 0.72, 1, 0.03)
  artwork(a, p.art[1], 'z', BMO.z1 + WT / 2 - 0.012, 17.4, 1.7, 0.6, 0.8, -1)
  tree(a, 19.5, -1.95, 1.4, 42)
  card(a, box3(x0, y, -7.25, x0 + 1.5, y + 1.3, -4.25), 'Building Management Office', 'Ground Floor (G-BMO)', 'Where the building is run from: the facility manager and two engineers, the building-management system (lifts, HVAC, power, water, fire) on screen, the permits, keys and drawings. Tenants\' requests come here.', ['BMS, CCTV and access control', 'Help desk 8:00–20:00', 'North fire exit'], 'bmo')
}

/* ---------- the pantry ---------- */

export function buildPantry(a: GA) {
  const { h, g, f, p, s, x: m } = a
  const y = a.fl
  const r = PANTRY
  const x0 = r.x0 + WT / 2
  const x1 = NORTH
  const z0 = REAR
  const z1 = r.z1 - WT / 2
  floorOf(a, p.wetFloor, r)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + CEIL.corridor, a.s.ceilingPlain)
  downlight(a, 17.6, -11.0, y + CEIL.corridor)
  downlight(a, 19.0, -11.0, y + CEIL.corridor)
  lamp(a, 18.3, y + 2.3, -11.0, 2.5, 5, '#fff0dc')
  for (const [u0, u1, v0, v1] of [[x0, x0 + 0.012, z0, z1], [x1 - 0.012, x1, z0, z1], [x0, x1, z0, z0 + 0.012]]) h.span(g, p.paintSage, u0, u1, y, y + CEIL.corridor, v0, v1)
  const d = { axis: 'z' as const, at: ZK0, from: DOORS.pantry[0], to: DOORS.pantry[1], into: -1 as const }
  doorway(a, { ...d, name: 'a01_pantry', label: 'Staff pantry', glass: 'vision', leaf: f.walnut, sign: ['G-PN', 'Staff Pantry'] })
  switchBy(a, d, 'Lights')
  // The kitchenette on the back wall: base units, quartz, a sink, the appliances, wall units.
  const kz = z0 + 0.012
  h.span(g, s.laminateSage, x0 + 0.02, x1 - 0.72, y + 0.1, y + 0.87, kz, kz + 0.58)
  h.span(g, s.charcoal, x0 + 0.02, x1 - 0.72, y, y + 0.1, kz, kz + 0.52)
  h.span(g, p.quartz, x0 + 0.02, x1 - 0.7, y + 0.87, y + 0.9, kz, kz + 0.62)
  h.span(g, p.wetWall, x0 + 0.02, x1 - 0.7, y + 0.9, y + 1.5, kz, kz + 0.008)
  for (let i = 0; i < 4; i++) cabinetDoor(a, g, `a01_pantry_base_${i}`, 'Cupboard', [x0 + 0.04 + i * 0.6 + (i % 2 ? 0.58 : 0), y + 0.12, kz + 0.582], i % 2 ? [-1, 0] : [1, 0], [0, 1], 0.57, 0.72, s.laminateSage)
  for (let i = 0; i < 3; i++) cabinetDoor(a, g, `a01_pantry_wall_${i}`, 'Wall cupboard', [x0 + 0.1 + i * 0.7, y + 1.55, kz + 0.352], [1, 0], [0, 1], 0.68, 0.7, s.laminateSage)
  h.span(g, s.laminateSage, x0 + 0.1, x0 + 2.2, y + 1.55, y + 2.25, kz, kz + 0.35)
  h.span(g, m.steel, 17.25, 17.75, y + 0.86, y + 0.9, kz + 0.1, kz + 0.5)
  tap(a, 'a01_pantry_tap', 17.5, kz + 0.06, y + 0.9, 0)
  h.box(g, 0.5, 0.3, 0.38, m.steel, 18.35, y + 1.06, kz + 0.25)
  h.box(g, 0.44, 0.24, 0.005, m.blackGlass, 18.32, y + 1.06, kz + 0.443)
  h.box(g, 0.28, 0.4, 0.36, m.blackGlass, 18.85, y + 1.1, kz + 0.22)
  h.cyl(g, 0.07, 0.08, 0.22, m.steel, 17.95, y + 1.01, kz + 0.3, 18)
  // The tall fridge at the end, its door opens.
  h.span(g, m.steel, x1 - 0.7, x1 - 0.02, y, y + 1.85, kz, kz + 0.66)
  cabinetDoor(a, g, 'a01_pantry_fridge', 'Fridge', [x1 - 0.04, y + 0.05, kz + 0.665], [-1, 0], [0, 1], 0.64, 1.75, m.steel)
  // A small table and two chairs.
  h.cyl(g, 0.35, 0.35, 0.03, p.quartz, 19.2, y + 0.735, -10.55, 32)
  h.cyl(g, 0.03, 0.03, 0.72, p.blackSteel, 19.2, y + 0.36, -10.55, 10)
  h.cyl(g, 0.22, 0.24, 0.02, p.blackSteel, 19.2, y + 0.01, -10.55, 24)
  visitorChair(a, g, 19.2, -11.15, 0, p.woolCamel)
  visitorChair(a, g, 18.6, -10.55, PI / 2, p.woolCamel)
  card(a, box3(x0, y, kz, x1, y + 2.25, kz + 0.66), 'Staff Pantry', 'Ground Floor (G-PN)', 'For the building\'s staff — security, housekeeping, the management office: a sink, microwave, coffee machine and kettle, a tall fridge, lockable wall cupboards, a table for two.', ['Fridge, microwave, coffee', 'RO water'], 'pantry')
}

/* ---------- the corridors ---------- */

export function buildCorridors(a: GA) {
  const { h, g, f, p } = a
  const y = a.fl
  const J = CONNECTOR
  const K = REAR_CORR
  floorOf(a, p.carpetWarm, J, K)
  const cy = y + CEIL.corridor
  const jx0 = XT + WT / 2 + 0.05
  const jx1 = XJ - WT / 2
  h.plate(g, rectPts(jx0, jx1, ZK1, ZF), [], cy, a.s.ceilingPlain)
  h.plate(g, rectPts(jx0, NORTH, ZK0 + WT / 2, ZK1 - WT / 2), [], cy, a.s.ceilingPlain)
  for (let v = ZF - 0.8; v > ZK1; v -= 1.5) downlight(a, (jx0 + jx1) / 2, v, cy)
  for (let u = jx0 + 0.8; u < NORTH; u += 1.8) downlight(a, u, (ZK0 + ZK1) / 2, cy)
  lamp(a, (jx0 + jx1) / 2, y + 2.4, -4.6, 2.5, 6, '#fff0dc')
  lamp(a, 9.0, y + 2.4, (ZK0 + ZK1) / 2, 2.5, 7, '#fff0dc')
  lamp(a, 15.5, y + 2.4, (ZK0 + ZK1) / 2, 2.5, 7, '#fff0dc')
  // Walnut lining the connector, the walls of the corridor in greige over a bronze skirting.
  lining(a, f.walnut, 'x', XT + TW2, ZK1, ZF, 0, CEIL.corridor, 1, 0.02)
  lining(a, f.walnut, 'x', jx1, ZK1 + 0.08, DOORS.accessible[0] - 0.06, 0, CEIL.corridor, -1, 0.02)
  lining(a, f.walnut, 'x', jx1, DOORS.accessible[1] + 0.06, ZF, 0, CEIL.corridor, -1, 0.02)
  lining(a, f.walnut, 'x', jx1, DOORS.accessible[0] - 0.06, DOORS.accessible[1] + 0.06, 2.3, CEIL.corridor, -1, 0.02)
  skirt(a, f.bronze, 'z', ZK1 - WT / 2, XJ, NORTH, -1, [DOORS.meeting, DOORS.boardroom, DOORS.bmo].map(([u0, u1]) => [u0 - 0.06, u1 + 0.06] as [number, number]))
  skirt(a, f.bronze, 'z', ZK0 + WT / 2, XJ, NORTH, 1, [DOORS.ahu, DOORS.janitor, DOORS.electrical, DOORS.it, DOORS.pantry].map(([u0, u1]) => [u0 - 0.06, u1 + 0.06] as [number, number]))
  artwork(a, p.art[0], 'x', XT + TW2 - WT / 2 + 0.02, -4.4, 1.6, 0.8, 1.1, 1)
  onWall(a, a.s.exitSign, 'x', NORTH + WT / 2, (ZK0 + ZK1) / 2, 2.45, 0.36, 0.14, -1, 0.03)
}
const TW2 = 0.125
