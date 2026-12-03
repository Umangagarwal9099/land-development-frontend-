/*
 * Terranova Hotel — Phase 1 space programme: the floor-wise division of the approved shell into
 * functional zones and rooms, as plain data (no three.js), shared by the blocking model
 * (./blocking.ts) and the property's floor and room lists.
 *
 * Frame as in ./plan.ts: +x north, +z east (the HMDA road the hotel faces), metres, origin at the
 * plot centre. No interiors, no furniture, no finishes: only boundaries, partitions, labels and
 * areas. The shell, the façades and the heights are exactly as built.
 *
 * THE SHELL THIS PLAN FITS INSIDE (./plan.ts, unchanged)
 *
 *   podium          G, L1, L2 — about 1,746 m² a floor, 4.0 m floor to floor. The front wing
 *                   (z 7.8 → the bowed façade) is 26.3 m wide between the south wall at x −11.9
 *                   and the north wall at x 14.4; the rear wing (z −26.0 → 7.8) is 31.9 m wide,
 *                   its south wall stepping out to x −17.5. The lobby runs double height to +7.7.
 *   rising shell    over the podium the silver shell climbs to the north, so the main block
 *                   carries two more, narrowing floors — the "sky wing": L3 (+12.15) about 290 m²
 *                   and L4 (+16.15) about 150 m², each only where there is headroom under the
 *                   shell. Above L4 the shell is left as the sky suite's sloping glass ceiling.
 *   podium roof     flat at +12.65 over the rear wing's south half: 456 m² of usable roof.
 *   drum            three floors on the podium roof, +12.15 / +15.65 / +19.15; 121 m² on the
 *                   lower, set-back floor, then 163 m²; 14.4 m across, centred (−3.6, 29.6).
 *   tower block     four floors behind the drum, +12.15 / +15.65 / +19.15 / +22.65, 228 m² each;
 *                   15 × 17 m rounded, centred (−4.0, 16.5).
 *   Starbucks cup   the giant coffee cup at the north end of the front is let to Starbucks on two
 *                   floors and stands in a notch in the podium: outside this programme.
 *   basements       B1 and B2 are car parking and plant, already planned (./basement.ts).
 *
 * WHAT THAT MEANS FOR THE PROGRAMME
 *
 *   The massing gives about 5,240 m² on the three podium floors and only about 1,850 m² above
 *   them. A hotel of this shape is an ultra-luxury house of few keys and very large public floors,
 *   not a large-inventory hotel: 36 keys, 211 m² of built area a key. Guest rooms therefore begin
 *   at L2; the ground floor takes arrival, dining and events and L1 the wellness, recreation and
 *   meeting group.
 *
 * ZONING PRINCIPLES APPLIED
 *
 *   aspect      The plot is narrow (37.9 m) and deep (103.8 m). The good faces are east (the road
 *               and the forecourt) and west (the pool deck); the north face has the 4.5 m service
 *               lane and the rear south face only 1.2 m to the boundary wall. So: suites east and
 *               west, deluxe rooms north, standard rooms on the rear south face, and no habitable
 *               room at all on the rear south face at ground and first floor, where the
 *               back-of-house and the spa's windowless rooms sit instead.
 *   bands       Every floor is read as five bands across its width, so rooms, corridors and
 *               services stack: south rooms 8.8 m deep | guest corridor 2.6 m | interior service
 *               spine | guest corridor 2.6 m | north rooms 9.0 m deep. The south corridor jogs at
 *               the step in the south wall (z 7.8) through the cross corridor that hinges the two
 *               wings together.
 *   separation  Guests move on the two 2.6 m corridors and through cores A and B; staff move on
 *               the service corridor against the rear south band, the interior spine and core C,
 *               which lands in the kitchen block's receiving bay on the north service lane. The two never share
 *               a corridor, a lift or a stair.
 *   grouping    Spa, sauna, steam, salon, relaxation, gym, yoga, games and the kids' club are all
 *               on L1 over the rear wing, directly above the pool deck they look onto. Dining sits
 *               over the main kitchen, which is between the all-day restaurant (east) and the
 *               banquet hall (west). Administration is beside reception.
 *
 * PHASE 4 REVISION (the ground floor's back of house and events)
 *
 *   The pre-function foyer is gone: its 6 m are the banquet hall's own entrance zone, so the hall
 *   runs 24.0 × 20.5 m from the pool deck's glass to the kitchen. The receiving dock, waste room
 *   and service entry are gone as separate spaces: they are now part of the kitchen block, on the
 *   north service lane, behind their own doors. Guests reach the hall by a gallery of their own
 *   along the kitchen block's south side (G-28), off the cross corridor; staff by the service
 *   corridor and the kitchen. From the lobby, a passage through core A's west bay (off the lounge)
 *   leads to the south corridor, the offices, the washrooms and on to the gallery.
 *   escape      The main stair in core A's west bay (G → L6), the service stair in core C (B2 → L6)
 *               and the rear escape stair at the south-west corner (G → L2): every floor has two
 *               ways down. (Core B holds its two lifts only; there was no room for a stair.) The longest travel to a stair on
 *               any floor is about 30 m, at the rear north corner.
 *
 * TWO THINGS THE SHELL FORCED (flagged for the client, no shell changed)
 *
 *   1. Of the two lifts built in the lobby's back wall, only the south one (x −2.6) stands inside
 *      the tower block's footprint; the north one (x +2.6) does not. The client chose to run both
 *      to the fourth floor (the north shaft enclosed above the podium roof) and the south one on
 *      to the sixth, inside the tower: so no third, tower lift. Core A's west bay takes the main
 *      stair, G → L6, the floors' second protected escape stair.
 *   2. The banquet hall has only 4.0 m floor to floor (about 3.4 m clear). A hall of 369 m² wants
 *      6 m. Leaving out the L1 slab over it would give 7.9 m, but that is a structural change and
 *      is left for the client to approve; the plan as drawn keeps the slab.
 */

import type { Point2 } from '../../../../../api/types'
import { BACK_BLOCK, circle, DRUM, GL, PODIUM_ROOF, superellipse } from './plan'

export type Rect = [x0: number, x1: number, z0: number, z1: number]

/** What a space is used for: drives its colour on the plan and its line in the schedule. */
export type Cat =
  | 'lobby' | 'fnb' | 'event' | 'wellness' | 'recreation' | 'business' | 'admin'
  | 'standard' | 'premium' | 'premiumJ' | 'deluxe' | 'suite' | 'suiteJ'
  | 'boh' | 'core' | 'circulation' | 'wc' | 'plant' | 'terrace' | 'void'

/** The volume a space is cut out of. */
export type Shell = 'podium' | 'drum' | 'drumIn' | 'back'

export interface Space {
  id: string
  name: string
  cat: Cat
  rects: Rect[]
  /** Which volume to clip the rectangles to (default the podium's outline at this level). */
  shell?: Shell
  /** A space standing at a height of its own (the roof terrace at +12.65). */
  y?: number
  /** 1 when the space is a let-able guest room, for the key schedule. */
  keys?: number
  note?: string
}

export interface Level {
  /** Level on the viewer's rail: 0 = ground. */
  level: number
  label: string
  title: string
  /** Finished floor of the level's main plate. */
  y: number
  /** Height the model is cut at to look into this level. */
  cutY: number
  spaces: Space[]
}

/* ---------- plan lines ---------- */

/** x: the bands across the building, south (−) to north (+). */
export const SW = -17.5   // rear wing's south wall
export const SF = -11.9   // front wing's south wall
export const XA = -8.7    // rear wing: south rooms | service corridor
export const XB = -6.1    // rear wing: service corridor | interior spine
export const XC = -3.1    // front wing: south rooms | guest corridor
export const XD = -0.5    // front wing: guest corridor | interior spine
export const XE = 2.8     // interior spine | north guest corridor
export const XF = 5.4     // north guest corridor | north rooms
export const XG = 9.4     // north rooms: washrooms and stair lobby | core B
export const NW = 14.4    // north wall
export const XK = -3.5    // ground floor: the guest gallery | the kitchen block
/** The lobby hall's own walls, built with the shell. */
export const LBS = -4.0
export const LBN = 3.5
/**
 * Core A's west face. It fills the front-south bay, and has to: a tower reaching +22.65 m needs
 * two protected stairs, and the second can stand only in this bay. It takes the lifts in the
 * lobby's back wall, their lift lobby and the stair to the basements, and the main stair G → L6.
 */
export const CAW = SF

/** z: rear (west, −) to front (east, +). */
export const RW = -26.0   // rear wall, onto the pool deck
export const ZK = -21.5   // rear escape stair / corner store | the room run
export const ZW = -17.0   // west-facing rooms | rear cross corridor
export const ZWC = -14.4  // rear cross corridor | interior spine
export const ZS = 7.8     // the step in the south wall: rear wing | front wing
export const ZX = 10.4    // cross corridor's front face
export const ZC = 15.0
export const ZD = 19.4    // lift core's back wall
export const ZE = 25.0    // lift core's front wall / the lobby hall's back wall
export const FRONT = 36.0 // past the bowed façade: every rect is clipped to the real front
/** The tower block's own faces (its rounded plan is centred (−4.0, 16.5), 15 × 17 m). */
export const TW = -11.5
export const TN = 3.5
export const TZ0 = 8.2
/**
 * The drum's extent in plan. Its floors start at ZE, not at the circle's south edge: south of that
 * the tower block's core A stands in the same plan area, and the core wins — it is the only way up.
 */
export const DZ1 = 37.0

/** Where the sky wing has headroom under the rising shell (checked against swooshY). */
export const WING = {
  L3: { x: 5.0, corridor: 7.0, z0: 6.0, z1: 28.0 },
  L4: { x: 8.0, z0: 8.5, z1: 28.0 },
}

/** Cores, the same footprint on every floor they serve. */
export const CORE_A: Rect = [CAW, LBN, ZD, ZE]      // 2 guest lifts + the basement stair + the main stair G → L6
export const CORE_B: Rect = [XG, NW, ZX, ZC]        // 2 guest lifts + fire stair, G → L4
export const CORE_C: Rect = [XG, NW, -2.0, 2.4]     // 2 service lifts + service stair, B2 → L6
export const STAIR_D: Rect = [SW, -13.0, RW, ZK]    // rear escape stair, G → L2

/* ---------- helpers ---------- */

/** Splits a band into `n` equal bays along z (the usual run of guest rooms). */
export function bays(x0: number, x1: number, z0: number, z1: number, n: number): Rect[] {
  return Array.from({ length: n }, (_, i) => [x0, x1, z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n] as Rect)
}

/** A run of guest rooms in one band: one space per bay, numbered from `from`. */
function run(prefix: string, name: string, cat: Cat, x0: number, x1: number, z0: number, z1: number, n: number, from: number): Space[] {
  return bays(x0, x1, z0, z1, n).map((r, i) => ({
    id: `${prefix}-${String(from + i).padStart(2, '0')}`, name, cat, rects: [r], keys: 1,
  }))
}

export const areaOf = (rects: Rect[]) => rects.reduce((a, [x0, x1, z0, z1]) => a + (x1 - x0) * (z1 - z0), 0)

const inPoly = ([x, z]: Point2, poly: Point2[]) => {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit
  }
  return hit
}
export { inPoly as insidePoly }

/**
 * A rectangle's area inside a shell, m². Rectangles wholly inside their shell — nearly all of
 * them — are measured exactly; one the shell's edge passes through (the bowed façade, the rounded
 * corner, the notch round the Starbucks cup, the drum and the tower block's rounded plan) is
 * measured on a 150 mm grid, because clipping a concave outline to a rectangle by half-planes
 * folds over itself round the notch and over-counts.
 */
export function clipArea([x0, x1, z0, z1]: Rect, shell: Point2[]) {
  let cuts = false
  for (let i = 0; i < shell.length && !cuts; i++) {
    const [ax, az] = shell[i]
    const [bx, bz] = shell[(i + 1) % shell.length]
    cuts = Math.min(ax, bx) < x1 && Math.max(ax, bx) > x0 && Math.min(az, bz) < z1 && Math.max(az, bz) > z0
  }
  if (!cuts) return inPoly([(x0 + x1) / 2, (z0 + z1) / 2], shell) ? (x1 - x0) * (z1 - z0) : 0
  const s = 0.15
  let a = 0
  for (let x = x0 + s / 2; x < x1; x += s) for (let z = z0 + s / 2; z < z1; z += s) if (inPoly([x, z], shell)) a += s * s
  return a
}

/** The polygon a space's rectangles are clipped to. */
export function shellPoly(shell: Shell, outline: (notch: number) => Point2[], notch: number): Point2[] {
  if (shell === 'drum') return circle(DRUM.x, DRUM.z, DRUM.r - 0.12)
  if (shell === 'drumIn') return circle(DRUM.x, DRUM.z, DRUM.rIn - 0.12)
  if (shell === 'back') return superellipse(BACK_BLOCK.x, BACK_BLOCK.z, BACK_BLOCK.hx - 0.2, BACK_BLOCK.hz - 0.2, 3.2, 96)
  return outline(notch)
}

/* ======================================================================================
 * GROUND FLOOR  +0.15 — arrival, dining and events
 * ==================================================================================== */

const G: Space[] = [
  /* --- events at the rear, opening west onto the pool deck --- */
  { id: 'G-01', name: 'Banquet & Event Hall', cat: 'event', rects: [[XB, NW, RW, -2.0]], note: 'With the former pre-function foyer as its entrance zone: 220 at banquet rounds, 450 in theatre layout; 20 m of glazing onto the pool deck for outdoor functions' },
  /* --- the rear south band: back-of-house, on the face with 1.2 m to the boundary --- */
  { id: 'G-03', name: 'Rear Escape Stair', cat: 'core', rects: [STAIR_D] },
  { id: 'G-04', name: 'Banquet Furniture & Equipment Store', cat: 'boh', rects: [[-13.0, XA, RW, ZK], [SW, XA, ZK, -17.0]] },
  { id: 'G-05', name: 'Bridal Suite & VIP Green Room', cat: 'event', rects: [[SW, XA, -17.0, -10.0]], note: 'Across the service corridor from the ballroom\'s service doors: for brides, performers and keynote speakers' },
  { id: 'G-06', name: 'Wine Cellar & Tasting Room', cat: 'fnb', rects: [[SW, XA, -10.0, -4.0]] },
  { id: 'G-07', name: 'Staff Changing & Washroom · Ladies', cat: 'boh', rects: [[SW, XA, -4.0, 0.0]] },
  { id: 'G-08', name: 'Staff Changing & Washroom · Gents', cat: 'boh', rects: [[SW, XA, 0.0, 4.0]] },
  { id: 'G-09', name: 'Staff Cafeteria & Rest Room', cat: 'boh', rects: [[SW, XA, 4.0, ZS]] },
  { id: 'G-10', name: 'Service Corridor', cat: 'circulation', rects: [[XA, XB, RW, ZS]] },
  /* --- the middle: the kitchen block between the banquet hall and the cross corridor --- */
  { id: 'G-28', name: 'Guest Gallery to the Banquet Hall', cat: 'circulation', rects: [[XB, XK, -2.0, ZS]] },
  { id: 'G-11', name: 'Main Kitchen, Food Preparation, Receiving & Waste', cat: 'boh', rects: [[XK, XF, -2.0, ZS], [XF, NW, 2.4, ZS]], note: 'Receiving bay and waste room on the north service lane, each behind its own door' },
  { id: 'G-12', name: 'Kitchen Cold Rooms', cat: 'boh', rects: [[XF, XG, -2.0, 2.4]] },
  { id: 'G-13', name: 'Core C · Service Lifts & Service Stair', cat: 'core', rects: [CORE_C] },
  /* --- the cross corridor that hinges the two wings --- */
  { id: 'G-15', name: 'Cross Corridor', cat: 'circulation', rects: [[SF, NW, ZS, ZX]] },
  /* --- the front wing --- */
  { id: 'G-16', name: 'Administration & Accounts', cat: 'admin', rects: [[SF, XC, ZX, ZC]] },
  { id: 'G-17', name: 'General Manager, Sales & Front Office Back-of-House', cat: 'admin', rects: [[SF, XC, ZC, ZD]] },
  { id: 'G-18', name: 'South Corridor', cat: 'circulation', rects: [[XC, XD, ZX, ZD]] },
  { id: 'G-19', name: 'Risers, Pantry & Staff WC', cat: 'boh', rects: [[XD, XE, ZX, ZD]] },
  { id: 'G-20', name: 'North Corridor', cat: 'circulation', rects: [[XE, XF, ZX, ZD]] },
  { id: 'G-21', name: 'Guest Washrooms · Ladies, Gents & Accessible', cat: 'wc', rects: [[XF, XG, ZX, ZD]] },
  { id: 'G-22', name: 'Core B · Guest Lifts & Fire Stair', cat: 'core', rects: [CORE_B] },
  /* --- arrival --- */
  { id: 'G-23', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', rects: [CORE_A], note: 'The two guest lifts in the lobby\'s back wall (B2 → L4, the south one on to L6) and the stair down to B1 and B2; in the west bay, off the lounge passage, the main stair G → L6' },
  { id: 'G-24', name: 'Grand Lobby & Reception', cat: 'lobby', rects: [[LBS, LBN, ZE, FRONT]], note: 'Double height to +7.7, behind the canopy and the storefront' },
  { id: 'G-25', name: 'Lobby Lounge & Bar', cat: 'fnb', rects: [[SF, LBS, ZE, FRONT]], note: 'Under the drum, opening off the lobby' },
  { id: 'G-26', name: 'All-day Restaurant', cat: 'fnb', rects: [[LBN, NW, ZD, ZE], [XG, NW, ZC, ZD]] },
  { id: 'G-27', name: 'Lobby Café & Forecourt Seating', cat: 'fnb', rects: [[LBN, NW, ZE, FRONT]], note: 'Beside the Starbucks cup, which is let separately' },
]

/* ======================================================================================
 * FIRST FLOOR  +4.15 — spa, wellness, recreation and meetings
 * ==================================================================================== */

const L1: Space[] = [
  /* --- the spa, on the rear south band where no view is needed --- */
  { id: '1-01', name: 'Rear Escape Stair', cat: 'core', rects: [STAIR_D] },
  { id: '1-02', name: 'Spa Linen, Store & Therapists’ Room', cat: 'boh', rects: [[-13.0, XA, RW, ZK]] },
  ...bays(SW, XA, ZK, -8.0, 3).map((r, i) => ({ id: `1-T${i + 1}`, name: 'Spa Treatment Suite', cat: 'wellness' as Cat, rects: [r] })),
  { id: '1-03', name: 'Sauna, Steam & Vitality Rooms', cat: 'wellness', rects: [[SW, XA, -8.0, -2.0]] },
  { id: '1-04', name: 'Spa Changing, Lockers & Showers · Ladies', cat: 'wellness', rects: [[SW, XA, -2.0, 3.0]] },
  { id: '1-05', name: 'Spa Changing, Lockers & Showers · Gents', cat: 'wellness', rects: [[SW, XA, 3.0, ZS]] },
  { id: '1-06', name: 'Spa Corridor & Relaxation Gallery', cat: 'circulation', rects: [[XA, XB, RW, ZS]] },
  /* --- the west end, looking over the pool deck --- */
  { id: '1-07', name: 'Relaxation Lounge & Tea Room', cat: 'wellness', rects: [[XB, XF, RW, ZW]] },
  { id: '1-08', name: 'Rear Cross Corridor', cat: 'circulation', rects: [[XB, XF, ZW, ZWC]] },
  /* --- the interior spine --- */
  { id: '1-09', name: 'Spa Reception & Spa Retail', cat: 'wellness', rects: [[XB, XE, ZWC, -8.0]] },
  { id: '1-10', name: 'Salon & Beauty Services', cat: 'wellness', rects: [[XB, XE, -8.0, -2.0]] },
  { id: '1-11', name: 'Linen, Housekeeping & Risers', cat: 'boh', rects: [[XB, XE, -2.0, 2.0]] },
  { id: '1-12', name: 'AHU & Plant Room', cat: 'plant', rects: [[XB, XE, 2.0, ZS]] },
  { id: '1-13', name: 'North Corridor', cat: 'circulation', rects: [[XE, XF, ZWC, ZS]] },
  /* --- the north band: the recreation group --- */
  { id: '1-14', name: 'Luxury Gym', cat: 'recreation', rects: [[XF, NW, RW, -12.0]] },
  { id: '1-15', name: 'Yoga, Pilates & Meditation Studio', cat: 'recreation', rects: [[XF, NW, -12.0, -6.0]] },
  { id: '1-16', name: 'Indoor Games Area', cat: 'recreation', rects: [[XF, NW, -6.0, 3.0]], note: 'Billiards, table tennis, foosball, board and card tables, games lounge' },
  { id: '1-17', name: 'Kids’ Activity Area', cat: 'recreation', rects: [[XF, NW, 3.0, ZS]] },
  /* --- the cross corridor and the front wing --- */
  { id: '1-18', name: 'Cross Corridor', cat: 'circulation', rects: [[SF, NW, ZS, ZX]] },
  { id: '1-19', name: 'Meeting Room 1', cat: 'business', rects: [[SF, XC, ZX, ZC]] },
  { id: '1-20', name: 'Meeting Room 2', cat: 'business', rects: [[SF, XC, ZC, ZD]] },
  { id: '1-21', name: 'South Corridor', cat: 'circulation', rects: [[XC, XD, ZX, ZD]] },
  { id: '1-22', name: 'Risers, Floor Pantry & Staff WC', cat: 'boh', rects: [[XD, XE, ZX, ZD]] },
  { id: '1-23', name: 'North Corridor', cat: 'circulation', rects: [[XE, XF, ZX, ZD]] },
  { id: '1-24', name: 'Guest Washrooms · Ladies, Gents & Accessible', cat: 'wc', rects: [[XF, XG, ZX, ZD]] },
  { id: '1-25', name: 'Core B · Guest Lifts & Fire Stair', cat: 'core', rects: [CORE_B] },
  { id: '1-26', name: 'Private Dining Room', cat: 'fnb', rects: [[XG, NW, ZC, ZD]], note: 'Entered from the Private Dining foyer (1-30); served from the floor pantry' },
  /* --- the front --- */
  { id: '1-27', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', rects: [CORE_A] },
  { id: '1-28', name: 'Executive & VIP Guest Lounge', cat: 'lobby', rects: [[LBN, NW, 20.7, ZE], [LBN, NW, ZE, FRONT]] },
  /* The Private Dining Room's only way in (Phase 6): its door is off this foyer across the lounge's back. */
  { id: '1-30', name: 'Private Dining Foyer', cat: 'circulation', rects: [[LBN, NW, ZD, 20.7]] },
  { id: '1-29', name: 'Business Centre, Boardroom & Meeting Foyer', cat: 'business', rects: [[SF, LBS, ZE, FRONT]] },
  { id: 'void_lobby_1', name: 'Void over the Grand Lobby', cat: 'void', rects: [[LBS, LBN, ZE, FRONT]] },
]

/* ======================================================================================
 * SECOND FLOOR  +8.15 — guest rooms and suites, 21 keys
 * ==================================================================================== */

const L2: Space[] = [
  /* --- rear south band: the poorest aspect, so the standard rooms --- */
  { id: '2-01', name: 'Rear Escape Stair', cat: 'core', rects: [STAIR_D] },
  { id: '2-02', name: 'Floor Store & Stair Lobby', cat: 'boh', rects: [[-13.0, XA, RW, ZK]] },
  ...run('2', 'Normal / Standard Room', 'standard', SW, XA, ZK, ZS, 7, 3),
  { id: '2-10', name: 'Service Corridor', cat: 'circulation', rects: [[XA, XB, RW, ZS]] },
  /* --- the west end, over the pool deck: the best suite on the floor --- */
  { id: '2-11', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', rects: [[XB, XF, RW, ZW]], keys: 1, note: 'Pool-deck aspect, at the quiet end of both corridors' },
  { id: '2-12', name: 'Rear Cross Corridor', cat: 'circulation', rects: [[XB, XF, ZW, ZWC]] },
  /* --- the interior spine: the floor's service core --- */
  { id: '2-13', name: 'Housekeeping Pantry & Linen Store', cat: 'boh', rects: [[XB, XE, ZWC, -9.0]] },
  { id: '2-14', name: 'Luggage & Floor Store', cat: 'boh', rects: [[XB, XE, -9.0, -5.0]] },
  { id: '2-15', name: 'Electrical, IT & Riser Rooms', cat: 'boh', rects: [[XB, XE, -5.0, -1.5]] },
  { id: '2-16', name: 'Service Lift Lobby & Staff WC', cat: 'boh', rects: [[XB, XE, -1.5, 2.4]] },
  { id: '2-17', name: 'AHU & Plant Room', cat: 'plant', rects: [[XB, XE, 2.4, ZS]] },
  { id: '2-18', name: 'North Corridor', cat: 'circulation', rects: [[XE, XF, ZWC, ZS]] },
  /* --- rear north band: deluxe rooms over the service lane --- */
  ...run('2', 'Deluxe Room', 'deluxe', XF, NW, RW, ZS, 6, 19),
  /* --- the cross corridor and the front wing --- */
  { id: '2-25', name: 'Cross Corridor', cat: 'circulation', rects: [[SF, NW, ZS, ZX]] },
  ...run('2', 'Premium Room without Jacuzzi', 'premium', SF, XC, ZX, ZD, 2, 26),
  { id: '2-28', name: 'South Corridor', cat: 'circulation', rects: [[XC, XD, ZX, ZD]] },
  { id: '2-29', name: 'Risers, Floor Pantry & Staff WC', cat: 'boh', rects: [[XD, XE, ZX, ZD]] },
  { id: '2-30', name: 'North Corridor', cat: 'circulation', rects: [[XE, XF, ZX, ZD]] },
  { id: '2-31', name: 'Housekeeping, Risers & Stair Lobby', cat: 'boh', rects: [[XF, XG, ZX, ZC]] },
  { id: '2-32', name: 'Core B · Guest Lifts & Fire Stair', cat: 'core', rects: [CORE_B] },
  { id: '2-33', name: 'Premium Room with Jacuzzi', cat: 'premiumJ', rects: [[XF, NW, ZC, ZD]], keys: 1 },
  /* --- the front --- */
  { id: '2-34', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', rects: [CORE_A] },
  { id: '2-35', name: 'Floor Lounge & Lift Lobby', cat: 'circulation', rects: [[LBN, 8.0, ZD, ZE]] },
  { id: '2-36', name: 'Premium Room without Jacuzzi', cat: 'premium', rects: [[8.0, NW, ZD, ZE]], keys: 1 },
  { id: '2-37', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', rects: [[SF, LBS, ZE, FRONT]], keys: 1, note: 'South-east corner under the drum: the best front aspect' },
  { id: '2-38', name: 'Luxury Suite without Jacuzzi', cat: 'suite', rects: [[LBS, LBN, ZE, FRONT]], keys: 1, note: 'Over the lobby, facing the forecourt and the road' },
  { id: '2-39', name: 'Luxury Suite without Jacuzzi', cat: 'suite', rects: [[LBN, NW, ZE, FRONT]], keys: 1, note: 'Beside the Starbucks cup, which notches this corner' },
]

/* ======================================================================================
 * THIRD LEVEL  +12.15 — the sky wing, the drum, the tower block and the roof terrace
 * ==================================================================================== */

const L3: Space[] = [
  /* --- the sky wing, under the rising shell on the north side of the main block --- */
  { id: '3-01', name: 'Sky Wing Corridor', cat: 'circulation', rects: [[WING.L3.x, WING.L3.corridor, WING.L3.z0, WING.L3.z1]] },
  { id: '3-02', name: 'Premium Room without Jacuzzi', cat: 'premium', rects: [[WING.L3.corridor, NW, WING.L3.z0, ZX]], keys: 1 },
  { id: '3-03', name: 'Lift Lobby', cat: 'circulation', rects: [[WING.L3.corridor, XG, ZX, ZC]] },
  { id: '3-04', name: 'Core B · Guest Lifts & Fire Stair', cat: 'core', rects: [CORE_B] },
  ...run('3', 'Premium Room with Jacuzzi', 'premiumJ', WING.L3.corridor, NW, ZC, WING.L3.z1, 2, 5),
  /* --- the drum: the specialty restaurant, on its set-back lower floor --- */
  { id: '3-07', name: 'The Drum · Specialty Restaurant & Bar', cat: 'fnb', shell: 'drumIn', rects: [[-11.0, 4.0, ZE, DZ1]], note: 'Reached from core A; show kitchen and bar on its west side, served by core C' },
  /* --- the tower block behind the drum --- */
  { id: '3-08', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', shell: 'back', rects: [CORE_A] },
  { id: '3-09', name: 'Tower Corridor', cat: 'circulation', shell: 'back', rects: [[-5.3, -2.7, TZ0, ZD]] },
  { id: '3-10', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'back', rects: [[TW, -5.3, TZ0, ZD]], keys: 1 },
  { id: '3-11', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'back', rects: [[-2.7, TN, TZ0, ZD]], keys: 1 },
  /* --- the podium roof left over behind them --- */
  { id: '3-12', name: 'Roof Terrace & Sky Garden', cat: 'terrace', y: PODIUM_ROOF + 0.5, rects: [[SW, LBS, ZWC, ZS]], note: 'The flat podium roof west of the tower block, reached from it' },
  { id: '3-13', name: 'Roof Plant Deck · AHUs, Cooling Towers & Water Tanks', cat: 'plant', y: PODIUM_ROOF + 0.5, rects: [[SW, LBS, RW, ZWC]] },
]

/* ======================================================================================
 * FOURTH LEVEL  tower and drum +15.65, sky wing +16.15
 * ==================================================================================== */

const L4: Space[] = [
  /* --- the sky wing: one suite under the sloping glass, the shell left open above it --- */
  { id: '4-01', name: 'Risers, Floor Store & Stair Lobby', cat: 'boh', rects: [[WING.L4.x, NW, WING.L4.z0, ZX], [WING.L4.x, XG, ZX, ZC]] },
  { id: '4-02', name: 'Core B · Guest Lifts & Fire Stair', cat: 'core', rects: [CORE_B] },
  { id: '4-03', name: 'Sky Suite · Luxury Suite with Jacuzzi', cat: 'suiteJ', rects: [[WING.L4.x, NW, ZC, 25.0], [10.0, NW, 25.0, WING.L4.z1]], keys: 1, note: 'The shell rises to +24.6 over it: a sloping glass ceiling up to 8 m high' },
  /* --- the drum, now at its full 14.4 m --- */

  { id: '4-04', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'drum', rects: [[-11.0, LBS, ZE, DZ1]], keys: 1 },
  { id: '4-05', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'drum', rects: [[LBS, 4.0, ZE, DZ1]], keys: 1 },
  /* --- the tower block --- */
  { id: '4-06', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', shell: 'back', rects: [CORE_A] },
  { id: '4-07', name: 'Tower Corridor', cat: 'circulation', shell: 'back', rects: [[-5.3, -2.7, TZ0, ZD]] },
  { id: '4-08', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'back', rects: [[TW, -5.3, TZ0, ZD]], keys: 1 },
  { id: '4-09', name: 'Luxury Suite without Jacuzzi', cat: 'suite', shell: 'back', rects: [[-2.7, TN, TZ0, ZD]], keys: 1 },
]

/* ======================================================================================
 * FIFTH LEVEL  tower and drum +19.15
 * ==================================================================================== */

const L5: Space[] = [
  { id: '5-01', name: 'Presidential Suite with Jacuzzi', cat: 'suiteJ', shell: 'drum', rects: [[-11.0, 4.0, ZE, DZ1]], keys: 1, note: 'The whole of the drum’s top floor, under the silver blade' },
  { id: '5-02', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', shell: 'back', rects: [CORE_A] },
  { id: '5-03', name: 'Tower Corridor', cat: 'circulation', shell: 'back', rects: [[-5.3, -2.7, TZ0, ZD]] },
  { id: '5-04', name: 'Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'back', rects: [[TW, -5.3, TZ0, ZD]], keys: 1 },
  { id: '5-05', name: 'Luxury Suite without Jacuzzi', cat: 'suite', shell: 'back', rects: [[-2.7, TN, TZ0, ZD]], keys: 1 },
]

/* ======================================================================================
 * SIXTH LEVEL  tower +22.65 — the penthouse floor
 * ==================================================================================== */

const L6: Space[] = [
  { id: '6-01', name: 'Core A · Guest Lift Lobby & Main Stair', cat: 'core', shell: 'back', rects: [CORE_A] },
  { id: '6-02', name: 'Penthouse · Luxury Suite with Jacuzzi', cat: 'suiteJ', shell: 'back', rects: [[TW, -2.7, TZ0, ZD]], keys: 1 },
  { id: '6-03', name: 'Luxury Suite without Jacuzzi', cat: 'suite', shell: 'back', rects: [[-2.7, TN, TZ0, ZD]], keys: 1 },
]

/* ---------- the levels ---------- */

const T = (n: number) => PODIUM_ROOF + n * BACK_BLOCK.floor

export const LEVELS: Level[] = [
  { level: 0, label: 'G', title: 'Ground Floor · Arrival, Dining & Events', y: GL, cutY: GL + 2.9, spaces: G },
  { level: 1, label: '1', title: 'First Floor · Spa, Wellness, Recreation & Meetings', y: 4.15, cutY: 4.15 + 2.9, spaces: L1 },
  { level: 2, label: '2', title: 'Second Floor · Guest Rooms & Suites', y: 8.15, cutY: 8.15 + 2.9, spaces: L2 },
  { level: 3, label: '3', title: 'Third Level · Sky Wing, The Drum, Tower Suites & Roof Terrace', y: PODIUM_ROOF, cutY: PODIUM_ROOF + 2.9, spaces: L3 },
  { level: 4, label: '4', title: 'Fourth Level · Drum, Tower & Sky Suites', y: T(1), cutY: 16.15 + 2.5, spaces: L4 },
  { level: 5, label: '5', title: 'Fifth Level · Presidential Drum Suite & Tower Suites', y: T(2), cutY: T(2) + 2.9, spaces: L5 },
  { level: 6, label: '6', title: 'Sixth Level · Tower Penthouse Suites', y: T(3), cutY: T(3) + 2.9, spaces: L6 },
]

/** The floor a space stands on: the sky wing keeps the podium's rhythm, the drum and tower theirs. */
export function spaceY(level: Level, s: Space) {
  if (s.y !== undefined) return s.y
  if (level.level === 4 && !s.shell) return 16.15
  return level.y
}

/** How high a level's partitions run: to just under its slab, or the blocking height. */
export const PARTITION_H = 1.35

/* ---------- the schedule ---------- */

/** The guest-room categories, in the order the brief lists them. */
export const ROOM_CATS: { cat: Cat; name: string }[] = [
  { cat: 'suiteJ', name: 'Luxury Suite with Jacuzzi' },
  { cat: 'suite', name: 'Luxury Suite without Jacuzzi' },
  { cat: 'deluxe', name: 'Deluxe Room' },
  { cat: 'premiumJ', name: 'Premium Room with Jacuzzi' },
  { cat: 'premium', name: 'Premium Room without Jacuzzi' },
  { cat: 'standard', name: 'Normal / Standard Room' },
]

export const isGuestRoom = (c: Cat) => ROOM_CATS.some((r) => r.cat === c)

/** Plan colours by use, light enough to letter over. */
export const CAT_COLOUR: Record<Cat, string> = {
  lobby: '#d9b457',
  fnb: '#dd8f5c',
  event: '#b37bc4',
  wellness: '#4fb5a4',
  recreation: '#5f9ad6',
  business: '#8c9cba',
  admin: '#b3a68c',
  standard: '#9dc46e',
  premium: '#74bac8',
  premiumJ: '#4f9db0',
  deluxe: '#e0b55e',
  suite: '#e8955e',
  suiteJ: '#d4683f',
  boh: '#a09f99',
  core: '#616a74',
  circulation: '#d3ccbc',
  wc: '#8fb0bd',
  plant: '#827f74',
  terrace: '#a7bd86',
  void: '#00000000',
}

/** The legend, grouped as the schedule reads. */
export const LEGEND: { cat: Cat; name: string }[] = [
  { cat: 'lobby', name: 'Lobby & guest lounges' },
  { cat: 'fnb', name: 'Restaurants, bars & cafés' },
  { cat: 'event', name: 'Banquet & events' },
  { cat: 'wellness', name: 'Spa & wellness' },
  { cat: 'recreation', name: 'Gym, games & kids' },
  { cat: 'business', name: 'Meetings & business centre' },
  ...ROOM_CATS,
  { cat: 'admin', name: 'Administration' },
  { cat: 'boh', name: 'Back-of-house & service' },
  { cat: 'plant', name: 'Plant' },
  { cat: 'wc', name: 'Guest washrooms' },
  { cat: 'core', name: 'Lifts & stairs' },
  { cat: 'circulation', name: 'Corridors & lobbies' },
  { cat: 'terrace', name: 'Roof terrace' },
]
