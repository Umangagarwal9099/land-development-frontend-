import type { Point2 } from '../../../../../../api/types'
import { BLOCK, DRUM, L1, L2, L3, L4, SLAB, STAIR } from '../plan'
import { XAB, XG, XN, ZF, ZR1, type Op, type R } from '../ground/plan'

/*
 * Terranova Square — the first floor's fit-out, its geometry.
 *
 * The space plan (../planning.ts, `officeFloor(1)`) is followed room for room: four tenant suites
 * along the rear façade (small, medium, large, medium), the staff pantry beside the core, the
 * shared corridor in front of them, and along the front façade the shared reception and meeting
 * room at the south end, then the discussion room, the conference room and the two washrooms off
 * the lift lobby approach. Its lines are kept; where the plan leaves a 100–200 mm gap between two
 * rooms the partition stands on the gap's centre line.
 *
 * Three fixed parts of the building, drawn after the plan, are fitted round, not moved:
 *
 *   the ramp drum. The helical ramp's drum stands into the block as far as z −0.8, where the plan
 *   ends its corridor. The corridor has no wall on that side in the plan, so it runs up to the
 *   drum's curved wall, and the two crescents left between the drum and the front rooms become
 *   part of the circulation: a lounge either side, under the same ceiling.
 *
 *   the lift shafts. The ground floor's two passenger lifts (../ground: x 12.4–16.7, z −4.95 to
 *   −1.525) rise through this floor where the plan draws the corridor's east end and the front of
 *   the pantry. The lifts open north-east onto the lift lobby approach, as on the ground floor.
 *   The pantry, which the plan enters from the corridor over what is now the shaft, is entered by
 *   a one-metre passage west of the shaft; to make room for it the medium east suite gives up a
 *   550 × 2,950 mm strip of its corner by its door (1.6 m² of its 62 m²), the passage opening into
 *   the pantry past the shaft's back wall.
 *
 *   the north strip. Between the pantry and the north façade the plan allocates nothing (the
 *   existing core's zone starts at the stair). It holds the floor's electrical and data room and
 *   the housekeeping store, both off the pantry.
 *
 * Frame: +x north, +z east (the road), metres; rectangles give walls' centre lines, or a façade's
 * inner face where they meet one.
 */

export type { R, Op }

/** The finished floor: a raised screed over the deck (the deck's own edges stand 50 mm proud). */
export const FL = L1 + 0.065
export const SOFFIT = L2 - SLAB
export const WT = 0.15
/** Full height from the floor to the slab over it (the level-1 cut is 2.585 m over the floor). */
export const TOP = SOFFIT - FL

/**
 * The office floors fitted from this module: the first and the second, planned alike
 * (`officeFloor(1)`, `officeFloor(2)`), 3.2 m apart, so one geometry serves both; what differs
 * is the floor's height, its numbering and its tenants.
 */
export type SuiteKey = 'small' | 'medium_w' | 'large' | 'medium_e'
export interface Tenant {
  key: SuiteKey
  /** The suite's number (101, 201 …). */
  num: string
  /** Its name, and its trade, as on the directory. */
  name: string
  trade: string
}
/** A line of a company floor's directory: its code, its name, the room key it leads to, the way there. */
export interface Place {
  num: string
  name: string
  key: string
  way: string
}
export interface Lv {
  n: 1 | 2 | 3 | 4
  /** For names: l1, l2. */
  tag: string
  /** For room codes (1-PN, 2-PN) and the lift indicator. */
  num: string
  /** Level 1, Level 2. */
  word: string
  /** First, Second. */
  ord: string
  fl: number
  tenants: Tenant[]
  /** A single company's floor (the third): its name and line, and its directory in place of tenants. */
  company?: { name: string; line: string }
  places?: Place[]
}
export const LEVELS: Record<1 | 2 | 3 | 4, Lv> = {
  1: {
    n: 1, tag: 'l1', num: '1', word: 'Level 1', ord: 'First', fl: L1 + 0.065,
    tenants: [
      { key: 'small', num: '101', name: 'Halden & Rao', trade: 'Advocates' },
      { key: 'medium_w', num: '102', name: 'Studio Verde', trade: 'Architects' },
      { key: 'large', num: '103', name: 'Meridian Capital', trade: 'Wealth advisory' },
      { key: 'medium_e', num: '104', name: 'Kinetic Labs', trade: 'Software' },
    ],
  },
  2: {
    n: 2, tag: 'l2', num: '2', word: 'Level 2', ord: 'Second', fl: L2 + 0.065,
    tenants: [
      { key: 'small', num: '201', name: 'Iyer & Menon', trade: 'Chartered accountants' },
      { key: 'medium_w', num: '202', name: 'Kestrel Films', trade: 'Film & media' },
      { key: 'large', num: '203', name: 'Arcadia Infra', trade: 'Real estate & infrastructure' },
      { key: 'medium_e', num: '204', name: 'Maison Sutra', trade: 'Fashion house' },
    ],
  },
  3: {
    n: 3, tag: 'l3', num: '3', word: 'Level 3', ord: 'Third', fl: L3 + 0.065, tenants: [],
    company: { name: 'Halcyon Group', line: 'Infrastructure · Consumer · Technology' },
    places: [
      { num: '3-RC', name: 'Reception', key: 'reception', way: 'turn left out of the lobby; the reception desk faces you across the hall — about 9 m.' },
      { num: '3-CR', name: 'Boardroom', key: 'conference', way: 'turn left; the boardroom\'s glass doors are on your right off the hall — about 4 m.' },
      { num: '3-MD', name: 'Managing Director', key: 'ceo', way: 'the managing director\'s office is beside the lifts, on your right as you step out.' },
      { num: '3-EX', name: 'Executive Cabins', key: 'executive', way: 'the two executive cabins open off this lobby, facing the lifts.' },
      { num: '3-OC', name: 'Projects & Operations', key: 'open_centre', way: 'turn left and follow the corridor past the drum; the studio is on your left — about 20 m.' },
      { num: '3-OW', name: 'Finance & Accounts', key: 'open_west', way: 'turn left and follow the corridor to its far end; finance is on your left — about 28 m.' },
      { num: '3-DO', name: 'Strategy & Legal', key: 'department', way: 'turn left; its glass doors are on your left just past the shafts — about 8 m.' },
      { num: '3-HR', name: 'HR & Administration', key: 'hr', way: 'through Strategy & Legal (3-DO); HR\'s door is at the back on its right — about 14 m.' },
      { num: '3-TR', name: 'Team Room', key: 'team_room', way: 'turn left and follow the corridor past the drum to the far end; it is on your right — about 30 m.' },
      { num: '3-PN', name: 'Pantry', key: 'pantry', way: 'turn left; take the passage on your left by the lift shafts and go to its end — about 9 m.' },
    ],
  },
  4: {
    n: 4, tag: 'l4', num: '4', word: 'Level 4', ord: 'Fourth', fl: L4 + 0.065, tenants: [],
    company: { name: 'Terranova Food Hall', line: 'Five kitchens · one dining hall · about 100 seats' },
    places: [
      { num: '4-01', name: 'Sarhad Grill', key: 'outlet_1', way: 'turn left along the corridor and cross the dining hall to the kitchens on the far side; it is the last on the left — about 33 m.' },
      { num: '4-02', name: 'Kaveri Mess', key: 'outlet_2', way: 'turn left, cross the dining hall to the kitchens; second from the far end — about 26 m.' },
      { num: '4-03', name: "Nizam's Deg", key: 'outlet_3', way: 'turn left, cross the dining hall; the middle kitchen of the five — about 19 m.' },
      { num: '4-04', name: 'Paper Lantern', key: 'outlet_4', way: 'turn left past the water station; the second kitchen across the hall — about 12 m.' },
      { num: '4-05', name: 'Ember & Crust', key: 'outlet_5', way: 'turn left past the water station; the first kitchen across the hall, by the service doors — about 9 m.' },
      { num: '4-DH', name: 'Dining Hall', key: 'dining_main', way: 'turn left along the corridor; the hall opens on your right — about 12 m.' },
      { num: '4-WC', name: 'Washrooms', key: 'gents', way: 'turn left; the gents\' and ladies\' doors are on your left along the corridor — about 6 m.' },
      { num: '4-WS', name: 'Water & Tray Return', key: 'water', way: 'turn left; the water station is on your right beside the lift shafts — about 3 m.' },
    ],
  },
}

/** The façades' inner faces (the glass, behind the timber screen). */
export const SOUTH = BLOCK.x0 + 0.25
export const NORTH = BLOCK.x1 - 0.25
export const REAR = BLOCK.z0 + 0.25
export const EAST = BLOCK.z1 - 0.25

/* ---------- lines ---------- */

/** Between the suites, from the south: small | medium | large | medium | pantry | north strip. */
export const X1 = -13.3
export const X2 = -5.6
export const X3 = 4.8
export const X4 = 11.8
export const X5 = 16.3
/** The pantry passage's west wall, where the medium east suite gives up its corner, and how deep. */
export const XP = 11.25
export const ZN = -5.95
/** The suites' corridor fronts; the reception's front; the front rooms' back wall. */
export const ZO = -3.0
export const ZQ = -0.7
export const ZM = 1.65
/** The front rooms, from the drum north: discussion | conference | gents | ladies. */
export const XD = 1.95
export const XC = 5.7
export const XW = 9.5
export const XL = 12.9
/** Electrical & data | housekeeping, in the north strip. */
export const ZE = -7.0

export { XAB, XG, XN, ZF, ZR1 }

/* ---------- rooms ---------- */

export const SMALL: R = { x0: SOUTH, x1: X1, z0: REAR, z1: ZO }
export const MEDIUM_W: R = { x0: X1, x1: X2, z0: REAR, z1: ZO }
export const LARGE: R = { x0: X2, x1: X3, z0: REAR, z1: ZO }
export const MEDIUM_E: R = { x0: X3, x1: X4, z0: REAR, z1: ZO }
/** The corner the medium east suite gives the pantry passage. */
export const NOTCH: R = { x0: XP, x1: X4, z0: ZN, z1: ZO }
export const PANTRY: R = { x0: X4, x1: X5, z0: REAR, z1: ZR1 }
/** The passage from the corridor, and the alcove where it opens into the pantry. */
export const PASSAGE: R = { x0: XP, x1: XG, z0: ZR1, z1: ZO }
export const ALCOVE: R = { x0: XP, x1: X4, z0: ZN, z1: ZR1 }
export const ELECTRICAL: R[] = [
  { x0: X5, x1: NORTH, z0: ZE, z1: ZR1 },
  { x0: XN, x1: NORTH, z0: ZR1, z1: STAIR.z0 },
]
export const HOUSEKEEPING: R = { x0: X5, x1: NORTH, z0: REAR, z1: ZE }
export const RECEPTION: R = { x0: SOUTH, x1: X1, z0: ZQ, z1: ZM }
export const MEETING: R = { x0: SOUTH, x1: X1, z0: ZM, z1: EAST }
export const DISCUSSION: R = { x0: XD, x1: XC, z0: ZM, z1: EAST }
export const CONFERENCE: R = { x0: XC, x1: XW, z0: ZM, z1: EAST }
export const GENTS: R = { x0: XW, x1: XL, z0: ZM, z1: EAST }
export const LADIES: R = { x0: XL, x1: X5, z0: ZM, z1: EAST }
export const LIFT_LOBBY: R = { x0: XG, x1: STAIR.x0, z0: ZF, z1: ZM }
export const SHAFT_A: R = { x0: XG, x1: XAB, z0: ZR1, z1: ZF }
export const SHAFT_B: R = { x0: XAB, x1: XN, z0: ZR1, z1: ZF }
/** The stair's landing at this level, inside the tower by its door. */
export const LANDING: R = { x0: STAIR.x0 + 0.25, x1: STAIR.x1 - 0.25, z0: STAIR.z0 + 0.25, z1: STAIR.z0 + 1.45 }

/** Ceiling heights over the finished floor (the cut is 2.585 m over it: all stand above). */
export const CEIL = {
  gallery: 2.66,
  coffer: 2.8,
  suite: 2.74,
  cabin: 2.74,
  room: 2.72,
  wet: 2.64,
  service: 2.66,
}

/* ---------- the drum ---------- */

/** The cladding's face on the drum's curved wall, and its angles inside the block (0 east, +90 north). */
export const DRUM_FACE = DRUM.r + 0.05
const RAD = Math.PI / 180
export const polar = (t: number, r: number): Point2 => [DRUM.x + r * Math.sin(t * RAD), DRUM.z + r * Math.cos(t * RAD)]
/** The angle at which a circle of radius r round the drum's centre reaches depth z (north side; the south is 360 − it). */
export const angleAt = (z: number, r = DRUM_FACE) => Math.acos((z - DRUM.z) / r) / RAD
export const T_NORTH = angleAt(EAST)
export const T_SOUTH = 360 - T_NORTH
/** Where the drum's circle crosses depth z, south and north of its centre. */
export const arcX = (z: number, r = DRUM_FACE) => {
  const h = Math.sqrt(Math.max(0, r * r - (z - DRUM.z) ** 2))
  return [DRUM.x - h, DRUM.x + h] as const
}
/** The drum's face from the front façade on the north round the back to the front on the south. */
export function drumArc(r = DRUM_FACE, step = 3): Point2[] {
  const out: Point2[] = []
  for (let t = T_NORTH; t < T_SOUTH - 1e-6; t += step) out.push(polar(t, r))
  out.push(polar(T_SOUTH, r))
  return out
}

/**
 * The common circulation: the corridor along the suites, the two crescents by the drum, and the
 * lift lobby approach, as one floor outline (the lift lobby itself is its own room, east of XG).
 */
export function galleryOutline(): Point2[] {
  const [, xe] = arcX(EAST)
  const [xw] = arcX(EAST)
  return [
    [SOUTH, ZO + WT / 2],
    [XG - WT / 2, ZO + WT / 2],
    [XG - WT / 2, ZF + WT / 2],
    [XG, ZF + WT / 2],
    [XG, ZM - WT / 2],
    [XD + WT / 2, ZM - WT / 2],
    [XD + WT / 2, EAST],
    [xe, EAST],
    ...drumArc().slice(1, -1),
    [xw, EAST],
    [X1 + WT / 2, EAST],
    [X1 + WT / 2, ZQ + WT / 2],
    [SOUTH, ZQ + WT / 2],
  ]
}

/* ---------- openings ---------- */

const D = 2.25

/** Doors, as [from, to] along their wall. */
export const DOORS = {
  // The suites' entrances: glass pairs in the corridor fronts.
  small: [-16.4, -14.8] as [number, number],
  mediumW: [-10.8, -9.2] as [number, number],
  large: [-1.2, 0.4] as [number, number],
  mediumE: [7.5, 9.1] as [number, number],
  pantry: [XP + 0.08, XG - 0.15] as [number, number],
  // The shared rooms.
  reception: [-15.25, -13.75] as [number, number],
  meeting: [-14.4, -13.5] as [number, number],
  discussion: [4.55, 5.45] as [number, number],
  conference: [5.95, 6.9] as [number, number],
  gents: [10.45, 11.35] as [number, number],
  ladies: [15.2, 16.1] as [number, number],
  electrical: [-6.85, -5.95] as [number, number],
  housekeeping: [-10.0, -9.1] as [number, number],
  stair: [-1.3, -0.3] as [number, number],
}

/** The partitions that are plain walls (rooms add their glass and linings to them). */
export const WALLS: { axis: 'x' | 'z'; at: number; from: number; to: number; ops?: Op[] }[] = [
  // Between the suites, from the rear façade to the corridor; the notch for the pantry passage.
  { axis: 'x', at: X1, from: REAR, to: ZO + WT / 2 },
  { axis: 'x', at: X2, from: REAR, to: ZO + WT / 2 },
  { axis: 'x', at: X3, from: REAR, to: ZO + WT / 2 },
  { axis: 'x', at: X4, from: REAR, to: ZN + WT / 2 },
  { axis: 'z', at: ZN, from: XP - WT / 2, to: X4 + WT / 2 },
  { axis: 'x', at: XP, from: ZN, to: ZO + WT / 2 },
  // The pantry's east wall, the north strip's partition, its wall north of the shaft.
  { axis: 'x', at: X5, from: REAR, to: ZR1, ops: [[...DOORS.electrical, D], [...DOORS.housekeeping, D]] },
  { axis: 'z', at: ZE, from: X5, to: NORTH },
  // The shafts: their backs, sides and the wall between them; the lifts' front is built with them.
  { axis: 'z', at: ZR1, from: XG - WT / 2, to: XN + WT / 2 },
  { axis: 'x', at: XG, from: ZR1, to: ZF },
  { axis: 'x', at: XAB, from: ZR1, to: ZF },
  { axis: 'x', at: XN, from: ZR1 + WT / 2, to: STAIR.z0 },
  { axis: 'z', at: STAIR.z0 - WT / 2 + 0.075, from: XN - WT / 2, to: STAIR.x0 + 0.1 },
  // The front rooms: their backs on the approach, the walls between them.
  { axis: 'x', at: X1, from: ZQ - WT / 2, to: EAST },
  { axis: 'z', at: ZM, from: SOUTH, to: X1, ops: [[...DOORS.meeting, D]] },
  { axis: 'x', at: XD, from: ZM - WT / 2, to: EAST },
  { axis: 'x', at: XC, from: ZM, to: EAST },
  { axis: 'x', at: XW, from: ZM, to: EAST },
  { axis: 'x', at: XL, from: ZM, to: EAST },
  { axis: 'x', at: X5, from: ZM, to: EAST },
  { axis: 'z', at: ZM, from: XW - WT / 2, to: X5 + WT / 2, ops: [[...DOORS.gents, D], [...DOORS.ladies, D]] },
]
