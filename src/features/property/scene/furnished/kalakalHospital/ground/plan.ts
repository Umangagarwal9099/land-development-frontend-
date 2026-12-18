import { GL, L1 } from '../plan'
import { XA, XB, XC, XD, XL, XN, XS, ZB, ZF, ZK, ZP, ZR } from '../program'

/*
 * Terranova International School — the ground floor's fit-out, its geometry. Every room is the
 * approved space plan's (../program.ts, level G) to the centimetre: the partitions stand on its
 * lines, 150 mm thick, the doors where the plan opens a room to a corridor. This file adds only
 * what a plan leaves open — where along a wall each door stands, how high each ceiling hangs, the
 * stairs' flights — and the two places the shell needed a finer answer than the plan's lines:
 *
 *   the main core's west wall stands at x 2.28 (the plan's line is 2.0): the basement lift's
 *   shaft wall is at 2.3, and the 1.2 m the plan left between it and the link's glass is the only
 *   way from the main doors into the school, so the passage gets the full 1.5 m the shaft allows.
 *
 *   the admissions office's glass steps round the basement stair's door (ADMISSIONS_FRONT), and
 *   the electrical room opens off the hall's back rather than Stair 2, whose wall there carries
 *   the half landing.
 *
 *   the two fire stairs (Stair 1, Stair 2) and the main stair are built as real dog-leg flights to
 *   the first floor, and the first floor's slab is open over their flights (../shell.ts).
 */

export type R = { x0: number; x1: number; z0: number; z1: number }

/** The finished floor (20 mm over the structural slab), and the slab over the storey. */
export const FL = GL + 0.02
export const SOFFIT = L1 - 0.3
/** Partitions: 150 mm, from the slab to the slab over. */
export const WT = 0.15
export const TOP = SOFFIT - FL

/** The rooms, from the plan. */
export const LOBBY: R = { x0: 0.8, x1: 8.4, z0: ZK, z1: 12.8 }
export const LINK: R = { x0: XL, x1: 2.28, z0: 2.2, z1: 8.8 }
export const FEE: R = { x0: 2.28, x1: 3.8, z0: 2.2, z1: 5.0 }
export const ADMISSIONS: R = { x0: 8.4, x1: XN, z0: ZK, z1: 12.8 }
export const PRINCIPAL: R = { x0: XD, x1: XN, z0: 2.2, z1: ZK }
export const ACCOUNTS: R = { x0: 3.8, x1: XD, z0: 1.4, z1: 5.0 }
export const VP: R = { x0: 6.7, x1: XD, z0: ZF, z1: 1.4 }
export const MEDICAL: R = { x0: 3.8, x1: 6.7, z0: ZF, z1: 1.4 }
export const DROPOFF: R = { x0: XD, x1: XN, z0: ZF, z1: 2.2 }
export const JUNIOR_ENTRY: R = { x0: XS, x1: XL, z0: 8.6, z1: 11.8 }
export const JUNIOR_CORR: R = { x0: XB, x1: XL, z0: ZF, z1: 8.6 }
export const NURSERY: R = { x0: XS, x1: XB, z0: 2.5, z1: 8.6 }
export const LKG: R = { x0: XS, x1: XB, z0: ZF, z1: 2.5 }
export const UKG: R = { x0: XS, x1: XA, z0: -13.2, z1: ZF }
export const JUNIOR_WC: R = { x0: XS, x1: XA, z0: -18.0, z1: -13.2 }
export const HALL: R = { x0: XB, x1: XC, z0: ZR, z1: -9.2 }
export const CANTEEN: R = { x0: XC, x1: XN, z0: ZR, z1: ZP }
export const KITCHEN: R = { x0: 4.9, x1: XN, z0: ZB, z1: ZR }
export const ELECTRICAL: R = { x0: 1.9, x1: 4.9, z0: ZB, z1: ZR }
export const STAFF_ENTRY: R = { x0: XA, x1: XB, z0: ZB, z1: ZR }
export const STAFF_WC: R = { x0: XB, x1: -1.7, z0: -9.2, z1: ZP }
export const BOYS_WC: R = { x0: -1.7, x1: 2.3, z0: -9.2, z1: ZP }
export const WATER: R = { x0: 2.3, x1: 3.9, z0: -9.2, z1: ZP }
export const GIRLS_WC: R = { x0: 3.9, x1: XC, z0: -9.2, z1: ZP }
export const SOUTH_CORR: R = { x0: XA, x1: XB, z0: ZR, z1: ZP }
export const FRONT_CORR: R = { x0: XA, x1: XN, z0: ZP, z1: ZF }
export const LIFT_LOBBY: R = { x0: XL, x1: 3.8, z0: ZF, z1: -1.15 }
export const LIFTS: R = { x0: XL, x1: 3.8, z0: -1.15, z1: 2.2 }
export const MAIN_CORE: R = { x0: 2.28, x1: XD, z0: 5.0, z1: ZK }
export const STAIR1: R = { x0: XS, x1: XA, z0: ZB, z1: -18.0 }
export const STAIR2: R = { x0: XB, x1: 1.9, z0: ZB, z1: ZR }

/** Ceiling heights over the finished floor (the level-G cut is 2.73 m over it: all stand above). */
export const CEIL = {
  corridor: 3.0,
  lobby: 3.6,
  room: 3.2,
  office: 3.0,
  hall: 4.1,
  canteen: 3.3,
  wet: 2.85,
  kitchen: 3.0,
}

/** A doorway in a wall: from, to (along the wall), its head over the floor, and a sill for a hatch. */
export type Op = [from: number, to: number, head: number, sill?: number]

const D = 2.2 // a door's head
const DD = 2.4 // a double door's

/**
 * Every partition, on the plan's lines. `x` walls run along z at that x; `z` walls along x.
 * The openings are the doors (and two hatches) the plan's corridors need.
 */
export const WALLS: { axis: 'x' | 'z'; at: number; from: number; to: number; ops?: Op[]; t?: number }[] = [
  // Along z.
  { axis: 'x', at: XA, from: ZB, to: ZF, ops: [[-19.95, -18.95, D], [-14.5, -13.5, D], [-7.4, -6.4, D]] },
  { axis: 'x', at: XB, from: ZB, to: ZP, ops: [[-22.7, -21.7, D], [-18.8, -16.9, DD], [-12.4, -10.5, DD]] },
  { axis: 'x', at: XB, from: ZF, to: 8.6, ops: [[0.6, 1.6, D], [6.9, 7.9, D]] },
  { axis: 'x', at: XL, from: -1.15, to: 2.2 },
  { axis: 'x', at: (XL + 3.8) / 2, from: -1.15, to: 2.2 },
  { axis: 'x', at: -1.7, from: -9.2, to: ZP },
  { axis: 'x', at: 1.9, from: ZB, to: ZR },
  { axis: 'x', at: 2.355, from: 5.0, to: ZK },
  { axis: 'x', at: 2.3, from: -9.2, to: ZP },
  { axis: 'x', at: 3.8, from: ZF, to: 5.0, ops: [[-3.45, -2.25, D], [2.45, 3.45, D], [3.75, 4.8, 2.1, 0.95]] },
  { axis: 'x', at: 3.9, from: -9.2, to: ZP },
  { axis: 'x', at: 4.9, from: ZB, to: ZR },
  { axis: 'x', at: 6.7, from: ZF, to: 1.4 },
  { axis: 'x', at: XC, from: ZR, to: ZP },
  { axis: 'x', at: XD, from: ZF, to: ZK },
  // Along x.
  { axis: 'z', at: ZR, from: XB, to: XN, ops: [[3.0, 4.0, D], [8.3, 11.3, 2.1, 0.9], [12.4, 13.35, D]] },
  { axis: 'z', at: -18.0, from: XS, to: XA },
  { axis: 'z', at: -13.2, from: XS, to: XA },
  { axis: 'z', at: -9.2, from: XB, to: XC },
  { axis: 'z', at: ZP, from: XB, to: 2.3, ops: [[-3.65, -2.75, D], [-0.3, 0.7, D]] },
  { axis: 'z', at: ZP, from: 3.9, to: XN, ops: [[5.3, 6.3, D], [9.8, 11.6, DD]] },
  { axis: 'z', at: ZF, from: XS, to: XB },
  { axis: 'z', at: ZF, from: 3.8, to: XD, ops: [[8.4, 9.4, D]] },
  { axis: 'z', at: -1.15, from: XL, to: 3.8, ops: [[-1.3, -0.1, 2.25], [1.7, 2.9, 2.25]] },
  { axis: 'z', at: 1.4, from: 3.8, to: XD },
  { axis: 'z', at: 2.2, from: XL, to: 3.8 },
  { axis: 'z', at: 2.2, from: XD, to: XN },
  { axis: 'z', at: 2.5, from: XS, to: XB },
  { axis: 'z', at: 5.0, from: 2.28, to: XD },
  { axis: 'z', at: 8.6, from: XS, to: XB },
  { axis: 'z', at: ZK, from: XD, to: XN, ops: [[12.4, 13.35, D]] },
]

/** The main core's face on the lobby: the basement lift's doors and the stair door (../basement.ts). */
export const CORE_FACE = { z: ZK, t: 0.2, lift: { x: 3.3, w: 1.2, h: 2.29 }, stair: { x: 8.9, w: 1.05, h: 2.15 } }

/**
 * The admissions office's glass front on the lobby, and its door. The basement stair's door (at
 * x 8.9 in the main core's face) would open inside the office on the plan's line, so the glass
 * steps round it: along x 8.4 from z 10.2 to the front, and back to the core along z 10.2. The
 * 1.3 × 1.25 m it leaves the lobby is the stair door's landing.
 */
export const ADMISSIONS_FRONT = { x: 8.4, z: 10.2, x1: XD, door: [11.05, 12.05] as [number, number] }

/** The two passenger lifts' landing doors, facing the lift lobby. */
export const LIFT_DOORS = [{ x: -0.7 }, { x: 2.3 }]
export const LIFT_DIVIDER_X = (LIFT_DOORS[0].x + LIFT_DOORS[1].x) / 2
export const LIFT_CAR = { z: -0.325, w: 1.6, d: 1.5, door: '-z' as const }
export const PASSENGER_LIFT_WELLS = LIFT_DOORS.map(({ x }) => ({
  x0: x - LIFT_CAR.w / 2 - 0.2,
  x1: x + LIFT_CAR.w / 2 + 0.2,
  z0: -1.125,
  z1: 0.625,
}))

/**
 * The stairs: dog-leg flights from the ground to the first floor, 28 risers of 171 mm. `entry` is
 * the landing at the door, the flights run away from it (the first on `lane` 0, the second back
 * on lane 1), and the half landing is at the far end.
 */
export interface Stair {
  key: string
  name: string
  r: R
  /** The flights run along this axis, away from the entry landing at the `from` end. */
  axis: 'x' | 'z'
  dir: 1 | -1
  /** Start of the flights (the entry landing's far edge) along the axis, the going, the landing. */
  start: number
  going: number
  /** The two lanes across the axis: [from, to] each. */
  lanes: [[number, number], [number, number]]
  risers: number
}

const RISE = L1 - FL

export const STAIRS: Stair[] = [
  { key: 'stair1', name: 'Stair 1', r: STAIR1, axis: 'z', dir: -1, start: -20.25, going: 0.27, lanes: [[-8.65, -6.85], [-11.45, -9.65]], risers: 28 },
  { key: 'stair2', name: 'Stair 2', r: STAIR2, axis: 'x', dir: 1, start: -2.95, going: 0.255, lanes: [[-22.35, -20.55], [-25.6, -23.8]], risers: 28 },
  { key: 'main_stair', name: 'Main Stair', r: { x0: 4.6, x1: 9.5, z0: 5.2, z1: 8.75 }, axis: 'x', dir: -1, start: 9.15, going: 0.27, lanes: [[7.0, 8.5], [5.4, 6.9]], risers: 28 },
]
export const riserOf = (s: Stair) => RISE / s.risers

export const STAIR_LANDING_DEPTH = 0.75

/** The plan rectangle a stair's flights and half landing take, which the first floor's slab leaves open. */
export function stairWell(s: Stair): R {
  const end = s.axis === 'x'
    ? (s.dir > 0 ? s.r.x1 - 0.08 : s.r.x0 + 0.08)
    : (s.dir > 0 ? s.r.z1 - 0.08 : s.r.z0 + 0.08)
  const axisMin = s.axis === 'x' ? s.r.x0 : s.r.z0
  const axisMax = s.axis === 'x' ? s.r.x1 : s.r.z1
  const entry = Math.max(axisMin, Math.min(axisMax, s.start - s.dir * STAIR_LANDING_DEPTH))
  const lo = Math.min(entry, end)
  const hi = Math.max(entry, end)
  const across = [Math.min(...s.lanes.flat()), Math.max(...s.lanes.flat())]
  return s.axis === 'x' ? { x0: lo, x1: hi, z0: across[0], z1: across[1] } : { x0: across[0], x1: across[1], z0: lo, z1: hi }
}

export { XA, XB, XC, XD, XL, XN, XS, ZB, ZF, ZK, ZP, ZR }
