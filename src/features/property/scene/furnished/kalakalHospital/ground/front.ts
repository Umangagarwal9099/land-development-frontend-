import { Group, type Material } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import {
  ADMISSIONS, ADMISSIONS_FRONT, CEIL, CORE_FACE, DROPOFF, FEE, FRONT_CORR, JUNIOR_CORR, JUNIOR_ENTRY, LIFT_DOORS, LIFT_LOBBY, LINK, LOBBY, SOUTH_CORR, STAFF_ENTRY, WT, XA, XB, XD, XN, ZF, ZK, ZP, type R,
} from './plan'
import {
  PI, armchair, bookcase, box3, card, clock, desk, doorway, floorOf, light, linear, monitor, onWall, partition, plainCeiling, plant, roundTable, sofa, switchBy, tallCupboard, taskChair, tileCeiling, toggle, visitorChair, type SA,
} from './parts'

/*
 * Arrival and circulation: the main entrance lobby and reception, the admissions office, the
 * junior school's entrance, the student drop-off, the two passenger lifts, the staff entrance and
 * the corridors that join them to every room.
 *
 * The lobby is the school's front door and is finished as one: large-format honed porcelain, a
 * ceiling of light oak baffles, the main core's face clad in fluted oak with the crest and name in
 * brass on navy over the reception desk, and a parents' lounge in the link's daylight. The
 * corridors are polished terrazzo with an oak crash rail, felt display boards for the children's
 * work, and linear light down their length.
 */

/* ---------- corridors ---------- */

/** A run of oak crash rail on a corridor wall, `n` the wall's face into the corridor; `skip` the doorways. */
export function rail(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, n: 1 | -1, skip: [number, number][] = []) {
  const o = at + n * (WT / 2)
  let u = from
  for (const [s0, s1] of [...skip].sort((p, q) => p[0] - q[0])) {
    run(u, s0 - 0.12)
    u = s1 + 0.12
  }
  run(u, to)
  function run(u0: number, u1: number) {
    if (u1 - u0 < 0.2) return
    const [o0, o1] = [Math.min(o, o + n * 0.03), Math.max(o, o + n * 0.03)]
    if (axis === 'x') {
      a.h.span(a.g, a.s.oak, o0, o1, a.fl + 0.9, a.fl + 1.05, u0, u1)
      a.h.span(a.g, a.s.terrazzoDark, Math.min(o, o + n * 0.012), Math.max(o, o + n * 0.012), a.fl, a.fl + 0.1, u0, u1)
    } else {
      a.h.span(a.g, a.s.oak, u0, u1, a.fl + 0.9, a.fl + 1.05, o0, o1)
      a.h.span(a.g, a.s.terrazzoDark, u0, u1, a.fl, a.fl + 0.1, Math.min(o, o + n * 0.012), Math.max(o, o + n * 0.012))
    }
  }
}

/** A felt display board in an oak frame on a corridor wall: notices, or children's work pinned to it. */
export function board(a: SA, axis: 'x' | 'z', at: number, u: number, w: number, n: 1 | -1, face: Material, y = 1.65, hgt = 0.95) {
  onWall(a, a.s.oak, axis, at, u, y, w + 0.06, hgt + 0.06, n, 0.02)
  onWall(a, face, axis, at, u, y, w, hgt, n, 0.026)
}

/** Children's paintings pinned along a board. */
export function gallery(a: SA, axis: 'x' | 'z', at: number, u0: number, u1: number, n: 1 | -1, y = 1.35) {
  board(a, axis, at, (u0 + u1) / 2, u1 - u0, n, a.s.feltNavy, y, 0.8)
  const k = Math.floor((u1 - u0) / 0.5)
  for (let i = 0; i < k; i++) onWall(a, a.s.art[i % a.s.art.length], axis, at, u0 + 0.27 + i * ((u1 - u0 - 0.04) / k), y + (i % 2 ? 0.08 : -0.06), 0.36, 0.27, n, 0.03)
}

/** A bench against a wall: an oak seat on steel frames. */
export function bench(a: SA, x: number, z: number, ry: number, w: number) {
  const g = a.h.at(x, z, ry, a.fl)
  a.h.box(g, w, 0.04, 0.4, a.s.oak, 0, 0.44, 0)
  for (const s of [-1, 1]) {
    a.h.box(g, 0.04, 0.42, 0.04, a.s.charcoal, s * (w / 2 - 0.12), 0.21, 0.15)
    a.h.box(g, 0.04, 0.42, 0.04, a.s.charcoal, s * (w / 2 - 0.12), 0.21, -0.15)
    a.h.box(g, 0.04, 0.04, 0.34, a.s.charcoal, s * (w / 2 - 0.12), 0.4, 0)
  }
  return g
}

/** A recessed fire extinguisher cabinet with its red cylinder behind glass. */
export function extinguisher(a: SA, axis: 'x' | 'z', at: number, u: number, n: 1 | -1) {
  onWall(a, a.s.white, axis, at, u, 0.95, 0.32, 0.8, n, 0.02)
  const o = at + n * (WT / 2 + 0.1)
  const [x, z] = axis === 'x' ? [o, u] : [u, o]
  a.h.cyl(a.g, 0.08, 0.08, 0.5, a.x.produceRed, x, a.fl + 0.85, z, 16)
  a.h.cyl(a.g, 0.03, 0.03, 0.08, a.s.charcoal, x, a.fl + 1.14, z, 10)
}

/** The illuminated exit sign over a door. */
function exitSign(a: SA, axis: 'x' | 'z', at: number, u: number, n: 1 | -1) {
  onWall(a, a.s.exitSign, axis, at, u, 2.45, 0.36, 0.14, n, 0.03)
}

export function buildCorridors(a: SA) {
  const { s } = a
  floorOf(a, s.terrazzo, SOUTH_CORR, FRONT_CORR, LIFT_LOBBY, JUNIOR_CORR, STAFF_ENTRY)
  const H = CEIL.corridor
  for (const r of [SOUTH_CORR, FRONT_CORR, LIFT_LOBBY, JUNIOR_CORR, STAFF_ENTRY]) {
    a.h.plate(a.g, rectPts(r.x0 + WT / 2, r.x1 - WT / 2, r.z0 + WT / 2, r.z1 - WT / 2), [], a.fl + H, s.ceilingPlain)
  }
  // A line of light down the middle of each run.
  linear(a, (SOUTH_CORR.x0 + SOUTH_CORR.x1) / 2, SOUTH_CORR.z0 + 0.4, (SOUTH_CORR.x0 + SOUTH_CORR.x1) / 2, SOUTH_CORR.z1 - 0.2, a.fl + H)
  linear(a, FRONT_CORR.x0 + 0.3, (FRONT_CORR.z0 + FRONT_CORR.z1) / 2, FRONT_CORR.x1 - 0.4, (FRONT_CORR.z0 + FRONT_CORR.z1) / 2, a.fl + H)
  linear(a, (JUNIOR_CORR.x0 + JUNIOR_CORR.x1) / 2, JUNIOR_CORR.z0 + 0.3, (JUNIOR_CORR.x0 + JUNIOR_CORR.x1) / 2, JUNIOR_CORR.z1 - 0.3, a.fl + H)
  linear(a, LIFT_LOBBY.x0 + 0.4, (LIFT_LOBBY.z0 + LIFT_LOBBY.z1) / 2, LIFT_LOBBY.x1 - 0.4, (LIFT_LOBBY.z0 + LIFT_LOBBY.z1) / 2, a.fl + H)
  linear(a, (STAFF_ENTRY.x0 + STAFF_ENTRY.x1) / 2, STAFF_ENTRY.z0 + 0.6, (STAFF_ENTRY.x0 + STAFF_ENTRY.x1) / 2, STAFF_ENTRY.z1 - 0.3, a.fl + H)
  for (const [x, z] of [[-5.7, -17], [-5.7, -10], [-1, -4.7], [7, -4.7], [12, -4.7], [-3.45, 2], [-5.7, -23]]) light(a, x, z, H - 0.15, 3.2, 7)

  // Crash rail and skirting along every corridor wall, broken at the doors.
  rail(a, 'x', XA, -18.0, ZP, 1, [[-14.5, -13.5], [-7.4, -6.4]])
  rail(a, 'x', XA, -20.4, -18.0, 1, [[-19.95, -18.95]])
  rail(a, 'x', XB, -20.4, -9.2, -1, [[-18.8, -16.9], [-12.4, -10.5]])
  rail(a, 'x', XB, -9.2, ZP, -1)
  rail(a, 'z', ZP, XB, 2.3, 1, [[-3.65, -2.75], [-0.3, 0.7]])
  rail(a, 'z', ZP, 3.9, XN, 1, [[5.3, 6.3], [9.8, 11.6]])
  rail(a, 'z', ZF, 3.8, XD, -1, [[8.4, 9.4]])
  rail(a, 'z', ZF, XA, XB, -1)
  rail(a, 'x', XB, ZF, 8.6, 1, [[0.6, 1.6], [6.9, 7.9]])

  // Display: the children's work along the junior corridor; notices and achievements elsewhere.
  gallery(a, 'x', XB, -2.6, -0.1, 1)
  gallery(a, 'x', XB, 2.2, 5.9, 1)
  gallery(a, 'x', XA, -12.8, -8.0, 1)
  board(a, 'x', XB, -14.6, 2.6, -1, a.s.notices)
  board(a, 'z', ZF, 6.0, 2.2, -1, a.s.notices2)
  board(a, 'z', ZP, 12.6, 1.6, 1, a.s.notices)
  clock(a, 'z', ZP, 4.6, 2.55, 1)
  clock(a, 'x', XA, -4.6, 2.55, 1)
  // Places to sit: a bench outside the hall, one by the lifts.
  bench(a, -6.3, -15.7, PI / 2, 1.6)
  bench(a, 12.7, ZP + WT / 2 + 0.22, 0, 1.6)
  extinguisher(a, 'x', XB, -14.0, -1)
  extinguisher(a, 'z', ZP, 8.4, 1)
  extinguisher(a, 'x', XB, -1.9, 1)
  exitSign(a, 'x', XA, -19.45, 1)
  exitSign(a, 'x', XB, -22.2, -1)
  // The staff entrance: a biometric attendance terminal by the door, a notice board, coat hooks.
  const se = STAFF_ENTRY
  onWall(a, a.x.plastic, 'x', XA, -23.6, 1.35, 0.16, 0.22, 1, 0.05)
  onWall(a, a.x.screenSheet, 'x', XA, -23.6, 1.39, 0.11, 0.08, 1, 0.056)
  board(a, 'x', XA, -22.0, 1.4, 1, a.s.notices2)
  for (let i = 0; i < 5; i++) a.h.span(a.g, a.s.charcoal, XB - WT / 2 - 0.08, XB - WT / 2, a.fl + 1.72, a.fl + 1.75, -25.2 + i * 0.25, -25.2 + i * 0.25 + 0.03)
  a.h.span(a.g, a.s.entranceMat, se.x0 + 0.2, se.x1 - 0.2, a.fl, a.fl + 0.008, se.z0 + 0.1, se.z0 + 1.4)
  card(a, box3(XA, a.fl + 1.2, -23.8, XA + 0.15, a.fl + 1.5, -23.4), 'Staff Attendance Terminal', 'Staff entrance · Biometric', 'Face and fingerprint attendance for the teaching and support staff, at the staff door from the car park; it posts to the office\'s payroll.', ['Face + fingerprint', 'Linked to Administration & Accounts'], 'attendance')
}

/* ---------- the lifts ---------- */

/**
 * The two passenger lifts on the lift lobby: brushed-steel landing doors in a steel architrave, a
 * floor indicator over each, a call button beside it. Calling a lift opens its doors on the car
 * waiting at the ground: a steel and oak car with a mirror, a handrail and its panel.
 */
export function buildLifts(a: SA) {
  const { h, g, s, x } = a
  const zf = -1.15
  for (const [i, { x: cx }] of LIFT_DOORS.entries()) {
    const w = 1.2
    // The architrave and the indicator.
    for (const sx of [-1, 1]) h.span(g, x.steel, cx + sx * (w / 2) - (sx > 0 ? 0 : 0.08), cx + sx * (w / 2) + (sx > 0 ? 0.08 : 0), a.fl, a.fl + 2.33, zf - WT / 2 - 0.02, zf - WT / 2)
    h.span(g, x.steel, cx - w / 2 - 0.08, cx + w / 2 + 0.08, a.fl + 2.25, a.fl + 2.33, zf - WT / 2 - 0.02, zf - WT / 2)
    h.span(g, x.blackGlass, cx - 0.25, cx + 0.25, a.fl + 2.42, a.fl + 2.58, zf - WT / 2 - 0.01, zf - WT / 2)
    h.span(g, x.indicator, cx - 0.06, cx + 0.06, a.fl + 2.46, a.fl + 2.54, zf - WT / 2 - 0.013, zf - WT / 2 - 0.009)
    // The car behind, waiting at the ground: floor, walls, mirror, rail, panel and a light.
    const c0 = zf + WT / 2
    const c1 = c0 + 1.5
    const x0 = cx - 0.8
    const x1 = cx + 0.8
    h.span(g, s.terrazzoDark, x0, x1, a.fl - 0.02, a.fl, c0, c1)
    for (const [u0, u1] of [[x0 - 0.02, x0], [x1, x1 + 0.02]]) h.span(g, x.steel, u0, u1, a.fl, a.fl + 2.4, c0, c1)
    h.span(g, s.oak, x0, x1, a.fl, a.fl + 2.4, c1, c1 + 0.02)
    h.span(g, a.f.mirror, x0 + 0.2, x1 - 0.2, a.fl + 0.95, a.fl + 2.2, c1 - 0.005, c1)
    h.span(g, x.steel, x0 + 0.1, x1 - 0.1, a.fl + 0.9, a.fl + 0.94, c1 - 0.06, c1 - 0.02)
    h.span(g, s.ceilingPlain, x0, x1, a.fl + 2.4, a.fl + 2.42, c0, c1)
    h.span(g, a.panel, x0 + 0.3, x1 - 0.3, a.fl + 2.395, a.fl + 2.4, c0 + 0.3, c1 - 0.3)
    h.span(g, x.blackGlass, x1 - 0.005, x1, a.fl + 0.9, a.fl + 1.4, c0 + 0.2, c0 + 0.45)
    // The two landing leaves, which part when the lift is called.
    const leaves: Group[] = []
    for (const sx of [-1, 1]) {
      const leaf = new Group()
      leaf.name = `anim_school_lift_${i}_${sx}`
      leaf.position.set(cx + sx * (w / 4), a.fl, zf - 0.02)
      g.add(leaf)
      h.box(leaf, w / 2 - 0.005, 2.24, 0.03, x.steel, 0, 1.12, 0)
      leaves.push(leaf)
    }
    // The call button: a brushed plate with a lit push.
    const btn = toggle(g, `school_lift_${i}`, `Call Lift ${i + 1}`, false, (open) => {
      leaves.forEach((l, k) => (l.position.x = cx + (k === 0 ? -1 : 1) * (w / 4 + (open ? w / 2 - 0.04 : 0))))
    })
    btn.position.set(cx + w / 2 + 0.28, a.fl + 1.05, zf - WT / 2 - 0.01)
    h.box(btn, 0.09, 0.18, 0.012, x.steel, 0, 0, 0)
    h.box(btn, 0.03, 0.03, 0.012, x.indicator, 0, 0.03, -0.004).userData.front = true
    h.box(btn, 0.03, 0.03, 0.012, x.plasticLight, 0, -0.03, -0.004)
  }
  card(a, box3(LIFT_LOBBY.x0, a.fl, zf - 0.2, LIFT_LOBBY.x1, a.fl + 2.6, zf), 'Passenger Lifts 1 & 2', 'Lift lobby · 13-person lifts', 'Two passenger lifts serving the ground floor to the third, beside the main stair: for staff, visitors, deliveries of books and equipment, and any child who cannot take the stairs. Call either one from its button.', ['13 persons / 1,000 kg each', 'Car 1.6 × 1.5 m, 2.4 m clear', 'G · 1 · 2 · 3'], 'lifts')
}

/* ---------- the lobby ---------- */

/** Fluted oak cladding on a wall along x at z (facing +z), from x0 to x1, to `top`. */
function fluted(a: SA, z: number, x0: number, x1: number, top: number, base = 0) {
  const n = Math.round((x1 - x0) / 0.06)
  a.h.span(a.g, a.s.oakDark, x0, x1, a.fl + base, a.fl + top, z, z + 0.012)
  for (let i = 0; i < n; i++) {
    const u = x0 + (i + 0.5) * ((x1 - x0) / n)
    a.h.cyl(a.g, 0.022, 0.022, top - base, a.s.oak, u, a.fl + (base + top) / 2, z + 0.02, 8)
  }
}

export function buildLobby(a: SA) {
  const { h, g, s, f, x } = a
  const landing: R = { x0: ADMISSIONS_FRONT.x, x1: XD, z0: ZK, z1: ADMISSIONS_FRONT.z }
  floorOf(a, s.porcelain, LOBBY, LINK, FEE, landing)
  // The entrance matting, recessed flush inside the main doors.
  h.span(g, s.entranceMat, 4.6, 7.6, a.fl - 0.002, a.fl + 0.004, 11.4, LOBBY.z1)
  // The ceilings: oak baffles over the lobby at 3.6 m, a plaster ceiling over the link.
  const H = CEIL.lobby
  h.plate(g, rectPts(LOBBY.x0, LOBBY.x1, ZK + 0.2, LOBBY.z1), [], a.fl + H + 0.12, s.paintNavy)
  for (let u = LOBBY.x0 + 0.1; u < LOBBY.x1 - 0.05; u += 0.14) h.span(g, s.oak, u - 0.02, u + 0.02, a.fl + H - 0.1, a.fl + H + 0.1, ZK + 0.2, LOBBY.z1)
  linear(a, LOBBY.x0 + 0.2, 10.9, LOBBY.x1 - 0.2, 10.9, a.fl + H - 0.1)
  linear(a, LOBBY.x0 + 0.2, 12.2, LOBBY.x1 - 0.2, 12.2, a.fl + H - 0.1)
  h.plate(g, rectPts(landing.x0, landing.x1, landing.z0, landing.z1), [], a.fl + H, s.ceilingPlain)
  plainCeiling(a, { x0: LINK.x0, x1: LINK.x1, z0: LINK.z0, z1: LINK.z1 }, 3.2, 1.5, 0.08)
  plainCeiling(a, FEE, 3.2, 1.4, 0.08)
  light(a, 3.0, 11.0, H - 0.3, 7, 10)
  light(a, 7.2, 11.0, H - 0.3, 5, 8)
  light(a, -0.5, 6.0, 2.9, 4, 8)

  // The main core's face on the lobby: its wall, with the basement lift's doors and the stair
  // door in it (built with the basement), clad in fluted oak between them over a stone base.
  const F = CORE_FACE
  const zf = F.z
  const lift: [number, number] = [F.lift.x - F.lift.w / 2, F.lift.x + F.lift.w / 2]
  const stair: [number, number] = [F.stair.x - F.stair.w / 2, F.stair.x + F.stair.w / 2]
  partition(a, 'z', zf - F.t / 2, 2.28, XD, [[lift[0], lift[1], F.lift.h], [stair[0], stair[1], F.stair.h]], s.paint, F.t)
  fluted(a, zf, lift[1] + 0.05, stair[0] - 0.05, H)
  h.span(g, s.oak, 2.28, lift[0], a.fl, a.fl + H, zf, zf + 0.012)
  h.span(g, s.oak, lift[0], lift[1], a.fl + F.lift.h, a.fl + H, zf, zf + 0.012)
  h.span(g, s.oak, stair[0], stair[1], a.fl + F.stair.h, a.fl + H, zf, zf + 0.012)
  h.span(g, s.oak, stair[1], XD - WT / 2, a.fl, a.fl + H, zf, zf + 0.012)
  h.span(g, x.steel, lift[0] - 0.05, lift[1] + 0.05, a.fl + F.lift.h, a.fl + F.lift.h + 0.06, zf, zf + 0.03)
  // The crest and the name over reception, on a navy panel with a brass edge, lit from above.
  h.span(g, f.brass, 4.25, 7.95, a.fl + 2.08, a.fl + 3.22, zf + 0.03, zf + 0.05)
  h.box(g, 3.66, 1.1, 0.02, s.identity, 6.1, a.fl + 2.65, zf + 0.06)
  linear(a, 4.3, zf + 0.25, 7.9, zf + 0.25, a.fl + H - 0.1, 0.04)

  // Reception: a 3.2 m desk of fluted oak under a solid-surface top, a lower section at its north
  // end for a wheelchair user or a child, two places behind it.
  const dk = a.h.at(6.1, 10.0, 0, a.fl)
  h.box(dk, 3.2, 0.06, 0.4, s.solid, 0, 1.08, 0.16)
  h.box(dk, 3.2, 0.03, 0.7, s.solid, 0, 0.75, -0.05)
  h.box(dk, 3.2, 0.06, 0.4, s.laminateNavy, 0, 0.03, 0.18)
  for (let i = 0; i < 60; i++) h.cyl(dk, 0.024, 0.024, 0.98, s.oak, -1.58 + i * (3.16 / 59), 0.57, 0.36, 8)
  h.box(dk, 3.2, 1.0, 0.02, s.oakDark, 0, 0.56, 0.33)
  h.span(dk, a.panel, -1.55, 1.55, 0.06, 0.075, 0.36, 0.4)
  h.box(dk, 0.9, 0.04, 0.42, s.solid, 1.35, 0.78, 0.3)
  for (const sx of [-0.7, 0.55]) {
    monitor(a, dk, sx, -0.15, 0.765, PI, x.screenPms, `reception_${sx}`)
    taskChair(a, g, 6.1 + sx, 9.5, 0, s.fabricNavy)
  }
  h.box(dk, 0.3, 0.02, 0.22, x.paper, -0.1, 1.12, 0.2)
  h.foliage(dk, 1.3, 0.15, 1.11, 0.8)
  card(a, box3(4.5, a.fl, 9.45, 7.7, a.fl + 1.12, 10.4), 'Reception', 'Main lobby · Reception desk', "The school's front desk, facing the main doors: visitors sign in here, parents are met, and the day's arrivals and late-comers are logged. Fluted oak under a seamless solid-surface top, with a lowered section at its north end for a wheelchair user or a child.", ['3.2 m, 1,080 mm counter', 'Lowered 780 mm section', 'Visitor sign-in · ID badges'], 'reception')

  // The parents' lounge in the link's daylight: a sofa with its back to the glass, two armchairs,
  // a low table, a rug; a trophy cabinet on the lifts' back wall.
  h.span(g, s.rugLobby, -1.95, 0.6, a.fl, a.fl + 0.008, 5.4, 8.5)
  sofa(a, g, -0.65, 8.0, PI, 2.2, s.fabricOat)
  armchair(a, g, -1.35, 6.0, 0.2, s.fabricNavy)
  armchair(a, g, 0.1, 6.0, -0.2, s.fabricNavy)
  roundTable(a, g, -0.65, 7.05, 0.42, 0.4, s.oakDark)
  h.books(g, -0.75, 7.0, a.fl + 0.4, 3)
  plant(a, 1.65, 8.3, 1.9, 3)
  // The trophy cabinet: glass-fronted, oak-framed, lit, full of cups and shields.
  const tc = a.h.at(-0.7, 2.2 + WT / 2, 0, a.fl)
  h.box(tc, 2.6, 2.1, 0.02, s.oakDark, 0, 1.15, 0.01)
  for (const sx of [-1, 1]) h.box(tc, 0.04, 2.1, 0.42, s.oak, sx * 1.28, 1.15, 0.21)
  h.box(tc, 2.6, 0.1, 0.44, s.oak, 0, 0.05, 0.22)
  h.box(tc, 2.6, 0.06, 0.44, s.oak, 0, 2.23, 0.22)
  for (const y of [0.62, 1.12, 1.62]) h.box(tc, 2.5, 0.012, 0.38, a.f.clearGlass, 0, y, 0.2)
  h.box(tc, 2.5, 2.08, 0.01, a.f.clearGlass, 0, 1.15, 0.425)
  h.span(tc, a.panel, -1.2, 1.2, 2.18, 2.19, 0.08, 0.36)
  const cups = [a.f.brass, x.gilt, x.steel]
  for (const [i, y] of [0.12, 0.632, 1.132, 1.632].entries())
    for (let k = 0; k < 5; k++) {
      const cx = -1.0 + k * 0.5 + (i % 2) * 0.1
      const m = cups[(k + i) % 3]
      if ((k + i) % 2) {
        h.cyl(tc, 0.035, 0.05, 0.05, s.charcoal, cx, y + 0.025, 0.2, 14)
        h.cyl(tc, 0.012, 0.012, 0.1, m, cx, y + 0.1, 0.2, 8)
        h.cyl(tc, 0.07, 0.03, 0.12, m, cx, y + 0.21, 0.2, 18)
      } else {
        h.box(tc, 0.16, 0.2, 0.02, s.oakDark, cx, y + 0.1, 0.15)
        h.cyl(tc, 0.05, 0.05, 0.004, m, cx, y + 0.12, 0.162, 18).rotation.x = PI / 2
      }
    }
  card(a, tc, 'Achievements Cabinet', 'Main lobby · Trophy cabinet', "The school's cups, shields and medals from inter-school sport, debate, music and science fairs, in a lit, glass-fronted oak cabinet where parents wait.", ['2.6 m, four glass shelves', 'LED lit'], 'trophies')
  // The fee counter in the alcove: its hatch onto Administration & Accounts, a ledge, a queue line.
  h.span(g, s.solid, 3.8 - WT / 2 - 0.28, 3.8 - WT / 2, a.fl + 0.94, a.fl + 0.98, 3.75, 4.8)
  onWall(a, s.sign('FEES', 'Fee Counter · Enquiries'), 'x', 3.8, 4.27, 2.35, 0.6, 0.22, -1, 0.012)
  // Plants by the main doors.
  plant(a, 1.4, 12.15, 2.1, 1)
  plant(a, 7.9, 9.7, 1.7, 2)
  switchBy(a, { axis: 'x', at: 2.355, from: 6.0, to: 6.2, into: -1 }, 'Lobby lights')
}

/* ---------- admissions ---------- */

export function buildAdmissions(a: SA) {
  const { h, g, s, x } = a
  const R = ADMISSIONS
  const A = ADMISSIONS_FRONT
  floorOf(a, s.carpet, { x0: A.x, x1: 11.4, z0: A.z, z1: R.z1 }, { x0: XD, x1: XN, z0: ZK, z1: A.z }, { x0: 11.4, x1: XN, z0: A.z, z1: 10.8 })
  tileCeiling(a, { x0: A.x, x1: 11.4, z0: A.z, z1: R.z1 }, CEIL.office, 2, 0.08)
  tileCeiling(a, { x0: 11.4, x1: XN, z0: ZK, z1: 10.8 }, CEIL.office, 2, 0.08)
  h.plate(g, rectPts(XD, 11.4, ZK, A.z), [], a.fl + CEIL.office, s.ceilingTile)
  light(a, 11.2, 11.0, 2.8, 4, 7)
  // The glass front: a frameless screen in charcoal channels, the door in it.
  const gl = (axis: 'x' | 'z', at: number, from: number, to: number, skip?: [number, number]) => {
    const seg = (u0: number, u1: number) => {
      if (axis === 'x') {
        h.span(g, a.f.clearGlass, at - 0.006, at + 0.006, a.fl, a.fl + CEIL.office, u0, u1)
        h.span(g, s.charcoal, at - 0.03, at + 0.03, a.fl, a.fl + 0.06, u0, u1)
      } else {
        h.span(g, a.f.clearGlass, u0, u1, a.fl, a.fl + CEIL.office, at - 0.006, at + 0.006)
        h.span(g, s.charcoal, u0, u1, a.fl, a.fl + 0.06, at - 0.03, at + 0.03)
      }
    }
    if (skip) {
      seg(from, skip[0])
      seg(skip[1], to)
      if (axis === 'x') h.span(g, a.f.clearGlass, at - 0.006, at + 0.006, a.fl + 2.25, a.fl + CEIL.office, skip[0], skip[1])
    } else seg(from, to)
    if (axis === 'x') h.span(g, s.charcoal, at - 0.03, at + 0.03, a.fl + CEIL.office - 0.06, a.fl + CEIL.office, from, to)
    else h.span(g, s.charcoal, from, to, a.fl + CEIL.office - 0.06, a.fl + CEIL.office, at - 0.03, at + 0.03)
  }
  gl('x', A.x, A.z, R.z1, A.door)
  gl('z', A.z, A.x, XD)
  doorway(a, { axis: 'x', at: A.x, from: A.door[0], to: A.door[1], into: 1, name: 'admissions', label: 'Admissions Office', glass: 'full', head: 2.25, sign: ['G-02', 'Admissions'] })
  // Frosted manifestation band across the glass, at eye level.
  h.span(g, x.frosted, A.x + 0.008, A.x + 0.01, a.fl + 1.35, a.fl + 1.5, A.z + 0.05, A.door[0] - 0.05)
  h.span(g, x.frosted, A.x + 0.008, A.x + 0.01, a.fl + 1.35, a.fl + 1.5, A.door[1] + 0.05, R.z1 - 0.05)
  // The admissions officer's desk, facing the door; two chairs for a family.
  desk(a, g, 'admissions', 10.2, 11.5, -PI / 2, 1.4, 0.8, s.oak)
  taskChair(a, g, 10.95, 11.5, -PI / 2, s.fabricNavy)
  monitor(a, g, 9.95, 11.8, a.fl + 0.75, PI / 2 - 0.3, x.screenSheet, 'admissions')
  visitorChair(a, g, 9.25, 10.65, PI / 2 - 0.3, s.fabricSage)
  visitorChair(a, g, 9.25, 12.35, PI / 2 + 0.3, s.fabricSage)
  h.box(g, 0.21, 0.01, 0.3, x.paper, 10.0, a.fl + 0.755, 11.2)
  // Prospectus display and files in the north nook; a plant.
  tallCupboard(a, g, 'admissions_files', 13.58, 9.85, -PI / 2, 1.6, 2.1, s.laminate, 'Admissions files')
  bookcase(a, g, 11.0, ZK + WT / 2, 0, 1.2, 1.2, s.oak, 7)
  plant(a, 9.0, 12.3, 1.4, 4)
  card(a, box3(9.75, a.fl, 10.75, 10.65, a.fl + 1.0, 12.25), 'Admissions Desk', 'Admissions Office (G-02)', "Where families first sit down with the school: enquiries, campus tours, registration and interviews. It is also the principal's outer office, and the way into it.", ['Desk 1.6 m, oak top', 'Seats for a family of two'], 'desk')
  switchBy(a, { axis: 'x', at: A.x, from: A.door[0], to: A.door[1], into: 1 }, 'Office lights')
}

/* ---------- the junior school's entrance ---------- */

export function buildJuniorEntrance(a: SA) {
  const { h, g, s } = a
  const R = JUNIOR_ENTRY
  floorOf(a, s.porcelain, R)
  h.span(g, s.entranceMat, -8.6, -5.6, a.fl - 0.002, a.fl + 0.004, 10.6, R.z1)
  plainCeiling(a, R, 3.2, 1.6, 0.08)
  light(a, -7.1, 10.2, 2.9, 4, 8)
  // The wall to the Nursery: a low oak bench the length of it, cubbies for bags over it,
  // pegs for coats, and JUNIOR SCHOOL in the school's letters.
  const z = 8.6 + WT / 2
  const bx0 = -11.3
  const bx1 = -5.0
  h.span(g, s.oak, bx0, bx1, a.fl + 0.36, a.fl + 0.4, z, z + 0.38)
  for (let u = bx0 + 0.1; u < bx1; u += 1.05) h.span(g, s.charcoal, u, u + 0.04, a.fl, a.fl + 0.36, z + 0.05, z + 0.33)
  const n = 10
  for (let i = 0; i <= n; i++) h.span(g, s.birch, bx0 + (i * (bx1 - bx0)) / n - 0.01, bx0 + (i * (bx1 - bx0)) / n + 0.01, a.fl + 1.3, a.fl + 1.62, z, z + 0.3)
  h.span(g, s.birch, bx0, bx1, a.fl + 1.28, a.fl + 1.3, z, z + 0.3)
  h.span(g, s.birch, bx0, bx1, a.fl + 1.62, a.fl + 1.64, z, z + 0.3)
  const tray = [s.shellSage, s.shellSand, s.shellSky, s.shellClay]
  for (let i = 0; i < n; i++) {
    const u = bx0 + ((i + 0.5) * (bx1 - bx0)) / n
    h.span(g, tray[i % 4], u - 0.2, u + 0.2, a.fl + 1.31, a.fl + 1.5, z + 0.03, z + 0.26)
    h.cyl(g, 0.012, 0.012, 0.09, s.charcoal, u, a.fl + 1.12, z + 0.05, 8).rotation.x = PI / 2
  }
  onWall(a, s.sign('JUNIOR', 'Junior School · Pre-Primary'), 'z', 8.6, -8.15, 2.25, 1.6, 0.6, 1, 0.012)
  // A parents' bench on the other side and a plant.
  h.span(g, s.rugSand, -10.6, -7.8, a.fl, a.fl + 0.008, 9.4, 11.2)
  plant(a, -3.0, 11.2, 1.6, 5)
  card(a, box3(bx0, a.fl, z, bx1, a.fl + 1.7, z + 0.4), 'Cubbies & Bench', 'Junior School Entrance (G-08)', "The little ones' arrival: a low oak bench to sit and change shoes, a cubby each for bags and lunch boxes, and a peg for a jacket, all at a pre-primary child's height.", ['Bench 400 mm high', 'Ten cubbies, four colours'], 'cubbies')
}

/* ---------- the student drop-off ---------- */

export function buildDropOff(a: SA) {
  const { h, g, s } = a
  const R = DROPOFF
  floorOf(a, s.terrazzo, R)
  h.span(g, s.entranceMat, 12.2, XN - 0.05, a.fl - 0.002, a.fl + 0.004, -0.5, 2.1)
  plainCeiling(a, R, CEIL.corridor, 1.6, 0.08)
  light(a, 11.7, -0.6, 2.8, 4, 8)
  // Benches along its inner wall for children waiting to be collected, a clock and a notice board.
  bench(a, XD + WT / 2 + 0.22, -1.2, PI / 2, 2.0)
  board(a, 'x', XD, -1.2, 2.2, 1, s.notices2, 1.75, 0.8)
  clock(a, 'x', XD, 1.3, 2.5, 1)
  onWall(a, s.sign('DROP', 'Student Drop-off'), 'z', 2.2, 11.7, 2.3, 1.1, 0.4, -1, 0.012)
}

