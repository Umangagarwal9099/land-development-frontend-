import type { Point2 } from '../../../../../../api/types'
import { STAIR } from '../plan'
import {
  EAST, NORTH, REAR, SOUTH, WT, X1, X5, XAB, XD, XG, XN, XP, ZF, ZM, ZO, ZQ, ZR1, arcX, drumArc, type Op, type R,
} from '../first/plan'

/*
 * Terranova Square — the third floor's fit-out, its geometry.
 *
 * The space plan (../planning.ts, `companyFloor()`) gives the whole floor to one company: along
 * the rear façade two open offices (west and centre), the departmental office, then HR and
 * administration with the pantry behind the two washrooms; the company's internal corridor in
 * front of them; and on the front façade the team room at the south end, the reception and the
 * small meeting room behind it north of the drum, the conference room, the managing director's
 * cabin and the executive cabins off the hall to the lifts. Its lines are kept; where it leaves a
 * gap between two rooms the partition stands on the gap's centre line.
 *
 * The fixed parts of the building are met as on the floors below:
 *
 *   the ramp drum. As below, the corridor runs up to the drum's curved wall and the two crescents
 *   beside it are part of the circulation.
 *
 *   the lift shafts (x 12.4–16.7, z −4.95 to −1.525) rise through where the plan draws the front
 *   of the ladies' washroom and the corridor's east end. The ladies' room keeps the part of its
 *   allocation behind the shafts, and a passage one metre wide west of shaft A — the same line as
 *   the floors below — leads from the corridor past it to the pantry, which the plan puts behind
 *   the washrooms with no other way in. The passage takes a 350 mm strip off the gents' east side
 *   and, behind the shafts, 1.15 m off the ladies' west end.
 *
 *   HR and administration, behind the gents, has no wall on the corridor; it is entered from the
 *   departmental office beside it.
 *
 *   the north strip, unallocated as below, holds the electrical and data room and the
 *   housekeeping store, entered from the pantry.
 *
 * Frame: +x north, +z east (the road), metres.
 */

/* ---------- lines ---------- */

/** Along the rear: open office west | open office centre | departmental | HR and gents | pantry and ladies. */
export const XA = -11.1
export const XB = -2.1
export const XH = 6.9
export const XK = 11.6
/** HR and the pantry | the washrooms. */
export const ZH = -7.3
/** The passage | the ladies', behind the shafts. */
export const XLW = 12.75
/** Housekeeping | the electrical room, in the north strip. */
export const ZE3 = -9.2
/** On the front: reception and meeting | conference | MD | executive cabin A | B. */
export const XM = 6.3
export const XCE = 10.5
export const XEX = 13.4
export const XEX2 = 14.85

/* ---------- rooms ---------- */

export const OPEN_W: R = { x0: SOUTH, x1: XA, z0: REAR, z1: ZO }
export const OPEN_C: R = { x0: XA, x1: XB, z0: REAR, z1: ZO }
export const DEPT: R = { x0: XB, x1: XH, z0: REAR, z1: ZO }
export const HR: R = { x0: XH, x1: XK, z0: REAR, z1: ZH }
export const PANTRY3: R = { x0: XK, x1: X5, z0: REAR, z1: ZH }
export const GENTS3: R = { x0: XH, x1: XP, z0: ZH, z1: ZO }
export const PASSAGE3: R[] = [
  { x0: XP, x1: XG, z0: ZR1, z1: ZO },
  { x0: XP, x1: XLW, z0: ZH, z1: ZR1 },
]
export const LADIES3: R = { x0: XLW, x1: X5, z0: ZH, z1: ZR1 }
export const ELECTRICAL3: R[] = [
  { x0: X5, x1: NORTH, z0: ZE3, z1: ZR1 },
  { x0: XN, x1: NORTH, z0: ZR1, z1: STAIR.z0 },
]
export const HOUSEKEEPING3: R = { x0: X5, x1: NORTH, z0: REAR, z1: ZE3 }
export const TEAM: R = { x0: SOUTH, x1: X1, z0: ZQ, z1: EAST }
export const RECEPTION3: R = { x0: XD, x1: XM, z0: ZQ, z1: ZM }
export const MEETING3: R = { x0: XD, x1: XM, z0: ZM, z1: EAST }
export const CONFERENCE3: R = { x0: XM, x1: XCE, z0: ZM, z1: EAST }
export const CEO: R = { x0: XCE, x1: XEX, z0: ZM, z1: EAST }
export const EXECUTIVE: R = { x0: XEX, x1: X5, z0: ZM, z1: EAST }

/* ---------- openings ---------- */

const D = 2.25

export const DOORS3 = {
  // On the corridor.
  openW: [-15.9, -14.3] as [number, number],
  openC: [-7.6, -6.0] as [number, number],
  dept: [1.1, 2.7] as [number, number],
  gents: [9.35, 10.25] as [number, number],
  passage: [11.36, 12.24] as [number, number],
  // Between the open offices; from the department to HR.
  openWC: [-6.0, -4.4] as [number, number],
  hr: [-8.3, -7.4] as [number, number],
  // The passage: the ladies', the pantry; the north strip off the pantry.
  ladies: [-6.55, -5.7] as [number, number],
  pantry: [11.72, 12.58] as [number, number],
  electrical: [-8.35, -7.5] as [number, number],
  housekeeping: [-11.0, -10.15] as [number, number],
  // The front.
  team: [-15.25, -13.75] as [number, number],
  meeting: [4.95, 5.85] as [number, number],
  conference: [6.55, 7.5] as [number, number],
  ceo: [10.68, 11.58] as [number, number],
  execA: [13.5, 14.3] as [number, number],
  execB: [15.38, 16.18] as [number, number],
}

/** The partitions that are plain walls, painted to the slab (rooms line their faces). */
export const WALLS3: { axis: 'x' | 'z'; at: number; from: number; to: number; ops?: Op[] }[] = [
  // The rear: between the departments, the washrooms and HR, the passage, the pantry.
  { axis: 'x', at: XB, from: REAR, to: ZO + WT / 2 },
  { axis: 'x', at: XH, from: REAR, to: ZO + WT / 2, ops: [[...DOORS3.hr, D]] },
  { axis: 'z', at: ZH, from: XH - WT / 2, to: X5 + WT / 2, ops: [[...DOORS3.pantry, D]] },
  { axis: 'x', at: XK, from: REAR, to: ZH },
  { axis: 'x', at: XP, from: ZH, to: ZO + WT / 2 },
  { axis: 'x', at: XLW, from: ZH, to: ZR1, ops: [[...DOORS3.ladies, D]] },
  // The north strip: its partition, with the pantry's doors; housekeeping | electrical.
  { axis: 'x', at: X5, from: REAR, to: ZR1, ops: [[...DOORS3.electrical, D], [...DOORS3.housekeeping, D]] },
  { axis: 'z', at: ZE3, from: X5, to: NORTH },
  // The shafts, as below.
  { axis: 'z', at: ZR1, from: XG - WT / 2, to: XN + WT / 2 },
  { axis: 'x', at: XG, from: ZR1, to: ZF },
  { axis: 'x', at: XAB, from: ZR1, to: ZF },
  { axis: 'x', at: XN, from: ZR1 + WT / 2, to: STAIR.z0 },
  { axis: 'z', at: STAIR.z0 - WT / 2 + 0.075, from: XN - WT / 2, to: STAIR.x0 + 0.1 },
  // The front: the team room's north wall, the reception's back, the meeting room, the cabins.
  { axis: 'x', at: X1, from: ZQ - WT / 2, to: EAST },
  { axis: 'x', at: XD, from: ZQ - WT / 2, to: EAST },
  { axis: 'z', at: ZM, from: XD, to: XM + WT / 2, ops: [[...DOORS3.meeting, D]] },
  { axis: 'x', at: XM, from: ZM, to: EAST },
  { axis: 'x', at: XCE, from: ZM, to: EAST },
  { axis: 'x', at: XEX, from: ZM, to: EAST },
  { axis: 'x', at: XEX2, from: ZM, to: EAST },
  { axis: 'x', at: X5, from: ZM, to: EAST },
  { axis: 'z', at: ZM, from: XCE - WT / 2, to: X5 + WT / 2, ops: [[...DOORS3.ceo, D], [...DOORS3.execA, D], [...DOORS3.execB, D]] },
]

/** The corridor's front on the rear rooms: their entrances (full-height glass portals and the gents' door). */
export const FRONT_OPS: Op[] = [
  [DOORS3.openW[0] - 0.5, DOORS3.openW[1] + 0.5, 2.6],
  [DOORS3.openC[0] - 0.5, DOORS3.openC[1] + 0.5, 2.6],
  [DOORS3.dept[0] - 0.5, DOORS3.dept[1] + 0.5, 2.6],
  [...DOORS3.gents, D],
  [...DOORS3.passage, D],
]

/**
 * The company's circulation: the corridor along the rear rooms, the crescents either side of the
 * drum, and the hall from the reception to the lifts.
 */
export function galleryOutline3(): Point2[] {
  const [xw, xe] = arcX(EAST)
  return [
    [SOUTH, ZO + WT / 2],
    [XG - WT / 2, ZO + WT / 2],
    [XG - WT / 2, ZF + WT / 2],
    [XG, ZF + WT / 2],
    [XG, ZM - WT / 2],
    [XM, ZM - WT / 2],
    [XM, ZQ - WT / 2],
    [XD - WT / 2, ZQ - WT / 2],
    [XD - WT / 2, EAST],
    [xe, EAST],
    ...drumArc().slice(1, -1),
    [xw, EAST],
    [X1 + WT / 2, EAST],
    [X1 + WT / 2, ZQ + WT / 2],
    [SOUTH, ZQ + WT / 2],
  ]
}
