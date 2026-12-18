import { LV, SLAB } from '../plan'
import { LBN, NW, SF, SW, XA, XB, XC, XD, XE, XF, XG, ZC, ZD, ZS, ZWC, ZX } from '../program'

/*
 * Terranova Hotel — Phase 6: the first floor's recreation, meeting and spa rooms, measured.
 *
 * Ten areas of the space programme (../program.ts), fitted out on the plan as drawn, and the
 * corridors that join them to the lifts so the floor can be walked:
 *
 *   1-14  Luxury Gym                       x 5.4 → 14.4,   z −26.0 → −12.0   9.0 × 14.0 m
 *   1-16  Indoor Games Area                x 5.4 → 14.4,   z −6.0 → 3.0      9.0 × 9.0 m
 *   1-17  Kids' Activity Area              x 5.4 → 14.4,   z 3.0 → 7.8       9.0 × 4.8 m
 *   1-26  Private Dining Room              x 9.4 → 14.4,   z 15.0 → 19.4     5.0 × 4.4 m
 *   1-24  Guest Washrooms, Ladies | Gents  x 5.4 → 9.4,    z 10.4 → 19.4     4.0 × 9.0 m
 *   1-19  Meeting Room 1                   x −11.9 → −3.1, z 10.4 → 15.0     8.8 × 4.6 m
 *   1-20  Meeting Room 2                   x −11.9 → −3.1, z 15.0 → 19.4     8.8 × 4.4 m
 *   1-T1…3 Spa Treatment Suites            x −17.5 → −8.7, z −21.5 → −8.0    8.8 × 4.5 m each
 *   1-04  Spa Changing · Ladies            x −17.5 → −8.7, z −2.0 → 3.0      8.8 × 5.0 m
 *   1-05  Spa Changing · Gents             x −17.5 → −8.7, z 3.0 → 7.8       8.8 × 4.8 m
 *
 * The routes. Guests arrive by core B's lifts, whose first-floor lobby opens onto the cross
 * corridor (it was closed on all sides while the floor was only a plan), and from there:
 *
 *   north    the rear north corridor (1-13): the gym at its far end, the games room, the kids' club
 *   front    the south corridor (1-21): the two meeting rooms; the north corridor (1-23): the
 *            washrooms, and at its end the Private Dining foyer (1-30) to the dining room's door
 *   spa      the spa corridor (1-06): the three treatment suites and both changing rooms
 *
 * One change the plan needed: the Private Dining Room had no way in — the washrooms stand between
 * it and the north corridor, core B on its other side — so its door is in its east wall, off a
 * foyer of 1.3 m taken from the back of the Executive Lounge (1-28), which is otherwise left alone.
 *
 * Every number is in the hotel's frame (+x north, +z east, metres), as ../plan.ts sets out.
 */

/** Finished floor (20 mm over the slab, as on the ground floor), and the slab soffit over the floor. */
export const FL1 = LV[1] + 0.02
export const SOFFIT1 = LV[2] - SLAB
/** Partition walls: 150 mm, centred on the plan's lines. */
export const WT = 0.15
/**
 * Ceilings, over the finished floor. None is under 2.9 m: the level rail cuts the first floor at
 * 2.90 m over the slab to look down into it, and a ceiling lower than that would lid its room.
 * None reaches 3.5 m either: the slab's soffit is 3.53 m over the floor.
 */
export const CORR_CEIL = 2.95

type R = { x0: number; x1: number; z0: number; z1: number }

/* ---------- the corridors ---------- */

/** The cross corridor (1-18), from the front wing's south wall to core B's lift lobby. */
export const CROSS1: R = { x0: SF, x1: 9.25, z0: ZS, z1: ZX }
/** The spa corridor (1-06), from the cross corridor to the linen store's door. */
export const SPA_CORR: R = { x0: XA, x1: XB, z0: -21.5, z1: ZS }
/** The rear north corridor (1-13): the gym, the yoga studio, the games room, the kids' club off it. */
export const NORTH_R: R = { x0: XE, x1: XF, z0: ZWC, z1: ZS }
/** The south corridor (1-21): the meeting rooms. */
export const SOUTH1: R = { x0: XC, x1: XD, z0: ZX, z1: ZD }
/** The north corridor (1-23): the washrooms, and the foyer at its end. */
export const NORTH_F: R = { x0: XE, x1: XF, z0: ZX, z1: ZD }
/** The Private Dining foyer (1-30), across the Executive Lounge's back. */
export const FOYER: R = { x0: LBN, x1: NW, z0: ZD, z1: 20.7 }

/** Core B's lift lobby on this floor: its west wall is opened onto the cross corridor here. */
export const COREB_OPEN = { z0: 8.4, z1: 10.2, head: 2.6 }

/* ---------- the north band: gym, games, kids ---------- */

/**
 * The Luxury Gym (1-14): glass on two sides, west onto the pool deck and north over the lane.
 *
 *   z −25.9 … −22.6   cardio row facing the pool: 4 treadmills, 2 cross-trainers, a stair climber
 *   z −22.6 … −21.3   aisle
 *   z −21.3 … −19.8   bikes and the rower
 *   z −19.0 … −15.8   selectorised strength line (x 5.6 … 11.2)  |  functional zone (x 11.4 … 14.3)
 *   z −15.0 … −12.1   free weights before the mirror wall      |  welcome, towels and water by the door
 */
export const GYM = {
  x0: XF, x1: NW, z0: -26.0, z1: -12.0,
  ceiling: 3.3,
  door: { z0: -14.25, z1: -12.65 },
  cardio: { z: -24.15, treadmills: [6.45, 7.65, 8.85, 10.05], ellipticals: [11.35, 12.55], climber: 13.65 },
  bikes: { z: -20.55, upright: [6.6, 7.7], recumbent: 8.95, rower: 11.6, airBike: 13.4 },
  strength: { z: -17.4, x: [6.45, 8.25, 10.15] },
  cable: { x: 13.95, z: -17.4 },
  functional: { x0: 11.45, x1: 14.3, z0: -19.0, z1: -12.1 },
  weights: { x0: 7.3, x1: 11.25, z0: -15.0, z1: -12.1 },
  welcome: { x0: 5.55, x1: 7.05, z0: -15.2, z1: -12.1 },
}

/**
 * The Indoor Games Area (1-16): a private club room in four zones.
 *
 *   billiards       an 8-ft table on the glass, its table-tennis top racked on the wall beside it
 *   tables          air hockey and foosball, between the billiards and the arcade
 *   arcade          two walnut cabinets on the kids' club wall, by the door
 *   lounge          a console lounge and a games table on the yoga studio's wall
 */
export const GAMES = {
  x0: XF, x1: NW, z0: -6.0, z1: 3.0,
  ceiling: 3.2,
  door: { z0: -0.8, z1: 0.8 },
  pool: { x: 12.1, z: -3.2 },
  hockey: { x: 12.4, z: 1.45 },
  foos: { x: 9.4, z: 1.45 },
  arcade: [6.62, 7.46],
  lounge: { x: 7.4, z: -3.35 },
  boardTable: { x: 6.6, z: -1.5 },
}

/** The Kids' Activity Area (1-17): soft play on the glass, making and building in the middle. */
export const KIDS = {
  x0: XF, x1: NW, z0: 3.0, z1: ZS,
  ceiling: 3.0,
  door: { z0: 5.85, z1: 6.85 },
  soft: { x0: 10.6, x1: 14.25, z0: 3.1, z1: 7.7 },
}

/* ---------- the front wing ---------- */

/** The Private Dining Room (1-26), its door off the foyer; glass on the north. */
export const PDR = {
  x0: XG, x1: NW, z0: ZC, z1: ZD,
  ceiling: 3.05, tray: 3.42,
  door: { x0: 9.75, x1: 10.85 },
}

/** The washrooms, over the ground floor's (so the drainage stacks): Ladies south, Gents north of them. */
export const LADIES1: R = { x0: XF, x1: XG, z0: ZX, z1: 14.6 }
export const GENTS1: R = { x0: XF, x1: XG, z0: 14.6, z1: ZD }
export const WC_DOORS = { ladies: { z0: 10.65, z1: 11.55 }, gents: { z0: 18.25, z1: 19.15 } }

/** The meeting rooms off the south corridor; glass on the south face. Doors at their shared corner. */
export const MR1 = { x0: SF, x1: XC, z0: ZX, z1: ZC, ceiling: 3.0, door: { z0: 13.85, z1: 14.85 } }
export const MR2 = { x0: SF, x1: XC, z0: ZC, z1: ZD, ceiling: 3.05, door: { z0: 15.15, z1: 16.15 } }

/* ---------- the spa, on the rear south band ---------- */

/**
 * The three treatment suites, each 8.8 × 4.5 m with its own shower, vanity and changing niche by
 * the door. The first and third are couples' suites; the middle one is the signature suite, a
 * single table with a soaking bath and a daybed.
 */
export const SUITES = [
  { key: 'spa_suite_1', id: '1-T1', z0: -21.5, z1: -17.0, kind: 'couple' as const, name: 'Spa Suite 1 · Couples' },
  { key: 'spa_suite_2', id: '1-T2', z0: -17.0, z1: -12.5, kind: 'signature' as const, name: 'Spa Suite 2 · Signature' },
  { key: 'spa_suite_3', id: '1-T3', z0: -12.5, z1: -8.0, kind: 'couple' as const, name: 'Spa Suite 3 · Couples' },
]
export const SUITE = { x0: SW, x1: XA, ceiling: 3.0, doorW: 1.0 }

/** The spa's changing rooms, each off the spa corridor. */
export const CHANGE_L = { x0: SW, x1: XA, z0: -2.0, z1: 3.0, door: { z0: 1.75, z1: 2.7 }, ceiling: 2.95 }
export const CHANGE_G = { x0: SW, x1: XA, z0: 3.0, z1: ZS, door: { z0: 3.3, z1: 4.25 }, ceiling: 2.95 }

/* ---------- the doors to rooms not yet fitted (shut, with their names) ---------- */

export const SHUT_DOORS = {
  /** In the spa corridor's walls: the sauna and steam, the spa reception, the relaxation lounge, the linen store. */
  sauna: { x: XA, z0: -5.45, z1: -4.55, name: 'SAUNA · STEAM', sub: 'Vitality rooms' },
  reception: { x: XB, z0: -12.0, z1: -10.4, name: 'SPA RECEPTION', sub: 'Retail & consultation' },
  relax: { x: XB, z0: -16.5, z1: -14.9, name: 'RELAXATION LOUNGE', sub: 'Tea room' },
  linen: { z: -21.5, x0: -7.85, x1: -6.95, name: 'STAFF ONLY', sub: 'Spa linen · escape stair' },
  /** Off the rear north corridor: the yoga studio, the salon, the linen and plant rooms, the rear cross corridor. */
  yoga: { x: XF, z0: -9.8, z1: -8.2, name: 'YOGA · PILATES', sub: 'Meditation studio' },
  salon: { x: XE, z0: -5.4, z1: -4.5, name: 'SALON & BEAUTY', sub: '' },
  plant: { x: XE, z0: 4.6, z1: 5.5, name: 'PLANT ROOM', sub: 'Authorised staff' },
  rear: { z: ZWC, x0: 3.3, x1: 4.9, name: 'SPA', sub: 'Relaxation lounge · tea room' },
  /** In the foyer's wall: the Executive Lounge. */
  lounge: { z: 20.7, x0: 5.6, x1: 7.2, name: 'EXECUTIVE LOUNGE', sub: 'Residents & club guests' },
}

/* ---------- the record ---------- */

/** Programme spaces this fit-out stands in for, on the first floor: the blocking leaves them to it. */
export const FIRST_SPACE_IDS: ReadonlySet<string> = new Set([
  '1-04', '1-05', '1-06', '1-13', '1-01', '1-02', '1-03', '1-07', '1-08', '1-09', '1-10', '1-11', '1-12', '1-15', '1-14', '1-16', '1-17', '1-18', '1-19', '1-20', '1-21', '1-23', '1-24', '1-26', '1-30', '1-T1', '1-T2', '1-T3',
])
export const FIRST_LEVEL = 1

/** Below the games room's north end there is no first-floor slab (core C is not fitted below): one is laid. */
export const CORE_C_SLAB = { x0: XG, x1: NW, z0: -2.0, z1: 2.4 }

export { XA, XB, XC, XD, XE, XF, XG, NW, SF, SW, ZC, ZD, ZS, ZX }
