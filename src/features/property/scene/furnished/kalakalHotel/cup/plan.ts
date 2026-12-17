import type { P2 } from '../lobby/parts'
import { arcRing } from '../lobby/parts'
import { CUP, CUP_BANDS, CUP_FLOOR, cupR, GL } from '../plan'

/*
 * Starbucks in the giant cup — the interior, measured. Everything here is read off the shell that
 * ../starbucks.ts builds and the hotel's notch round it, none of which this fit-out changes:
 *
 *   the cup      centred (9.8, 35.4); glazed on bronze mullions from −108° to +124° round its
 *                front (angle 0 faces the road, +90° north); the remaining 128° at the back is
 *                the notch wall it shares with the hotel's Lobby Café (G-27) — solid, no openings
 *   ground       +0.15 to the sleeve's soffit at +3.95: 9.2 m across at the floor, 3.78 m clear,
 *                entered by the sliding doors on the axis
 *   upper floor  the floor plate the shell already carries at +5.0, hidden behind the sleeve band;
 *                its glass starts 0.6 m up (+5.6) and runs to +12.6, the ceiling at +12.4: one tall
 *                room, 9.6 m across at its sill rising to 10.6 m, under the lettered band
 *
 * So the café is two floors, as the space programme lets it (program.ts: "let to Starbucks on two
 * floors"), joined by a stair of its own. Nothing else connects them: the shell has no lift, and
 * none is added.
 *
 * The plan, in the cup's own polar frame (a = 0 on the axis to the road, increasing to the north;
 * r from the centre):
 *
 *   ground   the counter in an arc round the back, from the north glass to the back's south end:
 *            pastry case, order point, espresso bar, hand-off; behind it the staff aisle and the
 *            back bar against the solid wall, the menu boards over it; a merchandise wall closing
 *            the counter's north end, a grab-and-go chiller beside it; a window bar of four high
 *            stools on the north glass; a round high table for four; the stair rising round the
 *            south glass from the hand-off's end to the front, a store under its low end and a
 *            lit merchandise plinth under its high one
 *   stair    a curved stair of 27 risers, 1.2 m wide, on a 3.85 m walk line, with a half-landing
 *            after the fourteenth; solid walnut on a plastered helicoid, bronze stringers, glass
 *            balustrades either side under walnut handrails lit from beneath
 *   upper    the stair arrives at the front-south glass; a banquette before a full-height walnut
 *            feature wall carrying the siren, behind which (in the back's solid segment) the back
 *            room and store; a community table under a cluster of hand-blown glass pendants; two
 *            pairs of leather lounge chairs at the front glass; a laptop bar of three seats on the
 *            north glass; the void round the stair guarded by glass
 */

const PI = Math.PI
export const TAU = PI * 2
export const { x: CX, z: CZ } = CUP

/** A plan point at angle a, radius r from the cup's axis. */
export const P = (a: number, r: number): P2 => [CX + r * Math.sin(a), CZ + r * Math.cos(a)]
/** The yaw that turns a group's local +z to face along angle a (outwards from the axis). */
export const OUT = (a: number) => a
/** The yaw that turns a group's local +z to face the axis from angle a. */
export const IN = (a: number) => a + PI
/** The yaw that turns a group's local +z along the circle towards increasing a. */
export const ALONG = (a: number) => a + PI / 2

/**
 * An annular sector between radii r0 and r1, from angle a0 to a1, as a plan outline (for plates,
 * solids and ribbons). The lobby's `arcRing` works in its own angle (x = cx − r·cos b): b = a + π/2.
 */
export const sector = (r0: number, r1: number, a0: number, a1: number, seg = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r1 / 0.2))): P2[] =>
  arcRing(CX, CZ, r0, r1, a0 + PI / 2, a1 + PI / 2, seg)

/** A full circle of radius r as a plan outline. */
export const circle = (r: number, n = 96): P2[] => Array.from({ length: n }, (_, i) => P((i / n) * TAU, r))

/* ---------- the shell, as it stands ---------- */

/** The solid back: the notch wall shared with the hotel, between these angles (the glass is the rest). */
export const WALL = { a0: 2.16, a1: 4.40 }
/** Whether angle a falls on the glass rather than the solid back. */
export const onGlass = (a: number) => {
  const t = ((a % TAU) + TAU) % TAU
  return !(t > WALL.a0 && t < WALL.a1)
}
/** The front doors: a pair of sliding glass leaves on the chord either side of the axis. */
export const DOOR = { half: 0.235 }

/** Ground floor: finished floor (20 mm over the slab, as the hotel's), the ceiling, the shell's soffit. */
export const FL = GL + 0.02
export const CEIL = 3.8
export const SOFFIT = CUP_BANDS.sleeve[0] - 0.05
/** The inside face of the glass, a hair in from the cup's glass cone, at height y. */
export const glassIn = (y: number) => cupR(y) - 0.03
/** The ground floor's linings on the solid back (in front of the notch wall). */
export const RG = 4.56

/** Upper floor: the finished floor over the shell's plate, the sill the glass starts at, the ceiling. */
export const FL1 = CUP_FLOOR + 0.02
export const SILL = CUP_BANDS.upper[0] + 0.02
export const TOP = CUP_BANDS.upper[1] - 0.2
/** The inside face of the upper floor's sill wall. */
export const R1 = 4.74

/* ---------- ground: the counter ---------- */

/** The counter, customers' face to staff face, along the arc; its top over the finished floor. */
export const COUNTER = { a0: 1.8, a1: 3.35, r0: 2.5, r1: 3.2, top: 1.0 }
/** Its stations, by angle: the pastry case, the order point, the two espresso machines, the hand-off. */
export const STATIONS = { pastry: 2.085, till: 2.47, espresso: [2.78, 3.0] as const, handoff: 3.22 }
/** The back bar against the solid wall, and the staff aisle between it and the counter. */
export const BACKBAR = { a0: 1.98, a1: 3.35, r0: 3.95, r1: RG, top: 0.92 }
/** The merchandise wall closing the counter's north end, on a radial line. */
export const MERCH = { a: 1.775, r0: 3.24, r1: 4.5 }
/** The grab-and-go chiller against the north glass, beside it. */
export const CHILLER = { a: 1.56, r: 4.13 }
/** The window bar on the north glass, its stools on the room side. */
export const WINDOW_BAR = { a0: 0.36, a1: 1.36, r0: 4.1, top: 1.05, stools: [0.5, 0.77, 1.04, 1.3] as const, stoolR: 3.78 }
/** The round high table and its four stools. */
export const HIGH_TABLE = { x: 8.55, z: 36.35, r: 0.42 }

/* ---------- the stair ---------- */

/**
 * The curved stair, from the ground at angle a0 (by the hand-off) round the south glass to the
 * upper floor at a1 (over the front, south of the doors). Its 27 risers of 179.6 mm and 25 goings
 * of 285 mm on the walk line, with a half-landing (1.2 m on the walk line) after the fourteenth.
 */
export const STAIR = (() => {
  const a0 = 3.72
  const a1 = TAU - 0.4
  const r0 = 3.25
  const r1 = 4.45
  const rw = 3.85
  const risers = 27
  const firstFlight = 14
  const landing = 1.2
  const treads = risers - 2
  const run = (a1 - a0) * rw
  const going = (run - landing) / treads
  const rise = (FL1 - FL) / risers
  return { a0, a1, r0, r1, rw, risers, firstFlight, landing, going, rise, run }
})()

/** Walk-line distance s (0 at the first riser) to angle. */
export const stairA = (s: number) => STAIR.a0 + s / STAIR.rw

/**
 * Each step: its walk-line span and the height of its top. Steps 1–13 then the landing (14) on the
 * first flight; 15–26 on the second; the 27th riser lands on the upper floor.
 */
export const STEPS: { s0: number; s1: number; y: number; landing: boolean }[] = (() => {
  const { going: g, rise, firstFlight, landing, risers } = STAIR
  const out: { s0: number; s1: number; y: number; landing: boolean }[] = []
  for (let k = 1; k < firstFlight; k++) out.push({ s0: (k - 1) * g, s1: k * g, y: FL + k * rise, landing: false })
  const l0 = (firstFlight - 1) * g
  out.push({ s0: l0, s1: l0 + landing, y: FL + firstFlight * rise, landing: true })
  for (let k = firstFlight + 1; k < risers; k++) {
    const s0 = l0 + landing + (k - firstFlight - 1) * g
    out.push({ s0, s1: s0 + g, y: FL + k * rise, landing: false })
  }
  return out
})()

/**
 * The underside of the stair along its walk line: a plastered helicoid 210 mm under the line of
 * the steps' backs, flat under the landing. Everything of the stair sits on or above it.
 */
export function soffitAt(s: number) {
  const { going: g, rise, firstFlight, landing } = STAIR
  const l0 = (firstFlight - 1) * g
  const flat = FL + firstFlight * rise - 0.21
  if (s <= l0 + landing) return Math.min(FL + (rise * s) / g - 0.21, flat)
  return flat + (rise * (s - l0 - landing)) / g
}

/** The height of the step under walk-line distance s (the floor before the first riser). */
export function stepAt(s: number) {
  if (s < 0) return FL
  for (const st of STEPS) if (s >= st.s0 && s < st.s1) return st.y
  return FL1
}

/** The handrails' height along the walk line: 0.96 m over the steps' nosings, 1.14 m over the landing. */
export const railAt = (s: number) => soffitAt(s) + 1.35

/**
 * Where the stair passes through the upper floor: an opening in the plate (and in the ground
 * floor's ceiling) from where a walker's head would meet the ceiling, round to the top step;
 * across from the stair's inside edge to the sill wall. Guarded by glass on the upper floor.
 */
export const VOID = { a0: 4.25, a1: STAIR.a1, r0: 3.15, r1: R1 }

/** The store closed in under the stair's low end, and the merchandise plinth under its high end. */
export const UNDER = { store: { a0: 3.98, a1: 4.86 }, plinth: { a0: 5.2, a1: 5.78 } }

/* ---------- upper floor ---------- */

/**
 * The back room: the solid back's segment behind a straight partition at z = 32.2, a store and
 * the staff's preparation room (sinks, ice, dishwasher, shelving, lockers, the safe). Its door is
 * at the partition's north end.
 */
export const BACK_ROOM = (() => {
  const z = 32.2
  const half = Math.sqrt(R1 * R1 - (CZ - z) ** 2)
  return { z, x0: CX - half, x1: CX + half, door: { x0: 11.72, x1: 12.62 }, ceiling: 2.7, t: 0.12 }
})()
/** The banquette along the feature wall, and its three tables. */
export const BANQUETTE = { x0: 6.95, x1: 11.4, z0: BACK_ROOM.z + BACK_ROOM.t / 2 + 0.06, depth: 0.62, tables: [7.65, 9.15, 10.65] as const }
/** The community table under the pendants. */
export const COMMUNITY = { x: 9.95, z: 36.05, len: 2.5, w: 0.92 }
/** The lounge pairs at the front glass: centre (angle, radius) of each pair's table. */
export const LOUNGE = [
  { a: 0.22, r: 3.62 },
  { a: 0.93, r: 3.55 },
] as const
/** The laptop bar on the north glass. */
export const LAPTOP = { a0: 1.36, a1: 2.12, r0: 4.2, top: 0.74, seats: [1.5, 1.75, 2.0] as const, seatR: 3.72 }

/* ---------- hotspots ---------- */

/** The light zones, which are also the room hotspots' names. */
export const ZONE_G = 'room_hotel_0_starbucks'
export const ZONE_1 = 'room_hotel_1_starbucks_upper'
/** Whether a plan point is inside the cup. */
export const inCup = (x: number, z: number) => Math.hypot(x - CX, z - CZ) < glassIn(GL) + 0.05
