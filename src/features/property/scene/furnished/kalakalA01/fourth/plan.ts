import type { Point2 } from '../../../../../../api/types'
import { STAIR } from '../plan'
import {
  EAST, NORTH, REAR, SOUTH, WT, X1, X5, XAB, XD, XG, XN, ZF, ZM, ZR1, arcX, drumArc, type Op, type R,
} from '../first/plan'

/*
 * Terranova Square — the fourth floor's fit-out, its geometry: the food court.
 *
 * The space plan (../planning.ts, `foodCourt`) is followed zone for zone: five restaurant outlets
 * along the rear façade, each with its ordering frontage on the service route in front of it;
 * the common dining area and the dining & flexible seating area across the middle of the floor;
 * the shared dishwashing room, the storage and the drinking-water station beside the core; the
 * customers' circulation from the lifts along the front; the two washrooms on the front façade;
 * the front dining & lounge zone in the south-east corner and the flexible seating zone beside the
 * lifts. Its lines are kept; where it leaves a gap between two zones the partition stands on the
 * gap's centre line.
 *
 * The building's fixed parts are met as on the floors below:
 *
 *   the ramp drum. Its curved wall stands into the floor as far as z −0.8, where the plan ends
 *   the dining; the two crescents beside it join the circulation.
 *
 *   the lift shafts (x 12.4–16.7, z −4.95 to −1.525) rise through where the plan draws the waste
 *   room, most of the storage room and a corner of the dishwashing room, and the lifts open onto
 *   the strip of the waste room left in front of them. That strip stays the lift landing; the
 *   storage room keeps the 1 m behind the shafts; the dishwashing room keeps all but the corner
 *   the shaft takes; and the waste room moves into the unallocated north strip beside the core
 *   (as the floors below put their electrical room and housekeeping store there), entered from the
 *   service route, with the floor's electrical and data room beside it.
 *
 *   the service route. The plan's staff route runs along the outlets' fronts, between their
 *   counters and the dining, so it is also where the outlets are ordered from: a 1.9 m concourse
 *   in a darker stone, the counters on one side and the dining on the other.
 *
 * Frame: +x north, +z east (the road), metres.
 */

/* ---------- lines ---------- */

/** The outlets' party walls, from the south. */
export const XO = [-11.3, -4.3, 2.7, 9.7] as const
/** The outlets' counter line (the service route's back edge), and the route's front edge. */
export const ZS = -7.9
export const ZK = -6.0
/** The dining | the customers' corridor and the drum's foot. */
export const ZC = -0.8
/** The common dining | the dining & flexible seating. */
export const XDM = -2.0
/** The dishwashing room | the water station; dishwashing | storage; the ladies' | the flexible seating. */
export const ZW = -3.0
export const XDS = 12.95
export const XL4 = 10.7
/** The gents' | the ladies' (the line of the third floor's meeting room and boardroom). */
export const XM = 6.3
/** The waste room | the electrical room, in the north strip. */
export const ZE4 = -6.95

/** The finished ceiling everywhere the public goes, and in the kitchens. */
export const CH = 2.66

/* ---------- zones ---------- */

export const OUTLETS: R[] = [
  { x0: SOUTH, x1: XO[0], z0: REAR, z1: ZS },
  { x0: XO[0], x1: XO[1], z0: REAR, z1: ZS },
  { x0: XO[1], x1: XO[2], z0: REAR, z1: ZS },
  { x0: XO[2], x1: XO[3], z0: REAR, z1: ZS },
  { x0: XO[3], x1: X5, z0: REAR, z1: ZS },
]
export const CONCOURSE: R = { x0: SOUTH, x1: X5, z0: ZS, z1: ZK }
export const DINING_MAIN: R = { x0: SOUTH, x1: XDM, z0: ZK, z1: ZC }
export const DINING_EAST: R = { x0: XDM, x1: XO[3], z0: ZK, z1: ZC }
export const DINING_FRONT: R = { x0: SOUTH, x1: X1, z0: ZC, z1: EAST }
export const CORRIDOR: R = { x0: XD, x1: XG, z0: ZC, z1: ZM }
export const WATER: R = { x0: XO[3], x1: XG, z0: ZW, z1: ZC }
export const DISHWASH: R[] = [
  { x0: XO[3], x1: XG, z0: ZK, z1: ZW },
  { x0: XG, x1: XDS, z0: ZK, z1: ZR1 },
]
export const STORAGE: R = { x0: XDS, x1: X5, z0: ZK, z1: ZR1 }
export const GENTS4: R = { x0: XD, x1: XM, z0: ZM, z1: EAST }
export const LADIES4: R = { x0: XM, x1: XL4, z0: ZM, z1: EAST }
export const WASTE: R = { x0: X5, x1: NORTH, z0: REAR, z1: ZE4 }
export const ELECTRICAL4: R[] = [
  { x0: X5, x1: NORTH, z0: ZE4, z1: ZR1 },
  { x0: XN, x1: NORTH, z0: ZR1, z1: STAIR.z0 },
]
/** The flexible seating beside the lifts, reaching the lift lobby's edge. */
export const FRONT_EAST_PTS: Point2[] = [[XL4, ZM], [XG, ZM], [XG, ZM - WT / 2], [X5, ZM - WT / 2], [X5, EAST], [XL4, EAST]]
export const FRONT_EAST: R = { x0: XL4, x1: X5, z0: ZM, z1: EAST }

/* ---------- openings ---------- */

const D = 2.25

export const DOORS4 = {
  gents: [4.85, 5.65] as [number, number],
  ladies: [9.1, 9.95] as [number, number],
  dishwash: [10.05, 10.95] as [number, number],
  storage: [13.35, 14.15] as [number, number],
  /** The tray-return hatch from the water station into the dishwashing room. */
  hatch: [10.3, 11.5] as [number, number],
  waste: [-7.85, -7.05] as [number, number],
  electrical: [-6.85, -6.1] as [number, number],
}
/** Where the hatch's opening starts and stops. */
export const HATCH = { sill: 0.9, head: 1.3 }

/** The partitions that are plain walls, to the slab (rooms line their faces). */
export const WALLS4: { axis: 'x' | 'z'; at: number; from: number; to: number; ops?: Op[] }[] = [
  // The outlets' party walls, from the rear glass to the counter line.
  ...XO.map((x) => ({ axis: 'x' as const, at: x, from: REAR, to: ZS })),
  // The north strip, with the waste room's and the electrical room's doors on the service route.
  { axis: 'x', at: X5, from: REAR, to: ZR1, ops: [[...DOORS4.waste, D], [...DOORS4.electrical, D]] },
  { axis: 'z', at: ZE4, from: X5, to: NORTH },
  // The back of house beside the core: its front on the service route, the water station's alcove.
  { axis: 'z', at: ZK, from: XO[3] - WT / 2, to: X5, ops: [[...DOORS4.dishwash, D], [...DOORS4.storage, D]] },
  { axis: 'x', at: XO[3], from: ZK, to: ZC },
  { axis: 'z', at: ZW, from: XO[3], to: XG, ops: [[...DOORS4.hatch, HATCH.head]] },
  { axis: 'x', at: XDS, from: ZK, to: ZR1 },
  // The shafts, as below.
  { axis: 'z', at: ZR1, from: XG - WT / 2, to: XN + WT / 2 },
  { axis: 'x', at: XG, from: ZR1, to: ZF },
  { axis: 'x', at: XAB, from: ZR1, to: ZF },
  { axis: 'x', at: XN, from: ZR1 + WT / 2, to: STAIR.z0 },
  { axis: 'z', at: STAIR.z0 - WT / 2 + 0.075, from: XN - WT / 2, to: STAIR.x0 + 0.1 },
  // The washrooms on the front, and the core's wall beside the flexible seating.
  { axis: 'x', at: XD, from: ZM - WT / 2, to: EAST },
  { axis: 'x', at: XM, from: ZM, to: EAST },
  { axis: 'x', at: XL4, from: ZM - WT / 2, to: EAST },
  { axis: 'z', at: ZM, from: XD, to: XL4, ops: [[...DOORS4.gents, D], [...DOORS4.ladies, D]] },
  { axis: 'x', at: X5, from: ZM - WT / 2, to: EAST },
]

/** The crescents either side of the drum, between the dining, the corridor and the front. */
export function crescents(): Point2[] {
  const [xw, xe] = arcX(EAST)
  return [
    [X1, ZC],
    [XD, ZC],
    [XD, EAST],
    [xe, EAST],
    ...drumArc().slice(1, -1),
    [xw, EAST],
    [X1, EAST],
  ]
}
