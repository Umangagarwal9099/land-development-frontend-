import type { Point2 } from '../../../../../../api/types'
import { BLOCK, DRUM, GL, L1, LIFT, MEET_T, MEET_X, SLAB, STAIR } from '../plan'

/*
 * Terranova Square — the ground floor's fit-out, its geometry.
 *
 * The space plan (../planning.ts, level G) places the main lobby, a public corridor along the
 * glass with security and the lift lobby off it, washrooms and the electrical room behind it, a
 * service corridor and a store at the back. It was drawn before the building's own fixed parts
 * were laid over it, and three of them decide where the rooms can actually go:
 *
 *   the vehicle ramps. Both car ramps run down from the portals in the south end through a
 *   walled, roofed tunnel 8.2 m wide from x −15.1 to 4.1 (../basement.ts). The plan's service
 *   corridor and its store crossed it, so the ground floor west of x 4.2 is the tunnel, a
 *   2.4 m strip of service rooms behind it on the rear wall, and a front strip before it.
 *
 *   the drum. The glazed drum's front half is the entrance lobby; its back half, inside the
 *   block, holds the two lifts and the stair down to the basements (../basement.ts access). So
 *   the lobby the plan drew there is the basement core, and the real lobby is the drum. Its
 *   curved wall is opened at the ground storey either side of the core (a bulkhead carries it),
 *   so two portals in the lobby's back wall lead north to the visitor lounge and south to the
 *   café behind the shopfront the façade signs CAFÉ BREW.
 *
 *   the north core. The stair tower is the building's only stair to the upper floors, so the
 *   passenger lifts stand beside it, behind the lift lobby the plan put there, and the stair
 *   opens off the same lobby.
 *
 * Everything else follows the plan: the public corridor and visitor lounge along the glass,
 * security in the third bay, the lift lobby in the fourth, washrooms behind the corridor, and a
 * rear corridor (the plan's service corridor) to the business centre and the plant rooms.
 *
 * Frame: +x north, +z east (the road), metres; rectangles give their walls' centre lines, or a
 * façade's inner face where they meet one.
 */

export type R = { x0: number; x1: number; z0: number; z1: number }
export type Op = [from: number, to: number, head: number, sill?: number]

/** The finished floor (15 mm over the slab, level with the basement lifts' sills) and the slab over it. */
export const FL = GL + 0.015
export const SOFFIT = L1 - SLAB
export const WT = 0.15
export const TOP = SOFFIT - FL

/** The façades' inner faces. */
export const EAST = 4.47
export const REAR = BLOCK.z0 + 0.25
export const NORTH = BLOCK.x1 - 0.25
export const SOUTH = BLOCK.x0 + 0.25

/* ---------- lines ---------- */

/** The ramp tunnel's walls: its north side, its south side (the rear strip), its east end. 250 mm. */
export const ZT = -1.575
export const ZS = -9.625
export const XT = 4.175
export const TW = 0.25
/** The front band's back partition, north of the tunnel; its face on the band is the tunnel's (−1.45). */
export const ZF = -1.525
/** Behind the washrooms and lift shafts; the rear corridor's two sides. */
export const ZR1 = -4.95
export const ZK1 = -8.35
export const ZK0 = -9.95
/** The connector from the public corridor back to the rear corridor (its north wall). */
export const XJ = 5.95
/** Ladies | Gents; Gents | lift A; between the lifts; lift B | the north rooms. */
export const XW = 9.15
export const XG = 12.4
export const XAB = 14.55
export const XN = 16.7
/** Accessible WC | meeting room. */
export const XA = 8.0
/** The drum's back half (the basement core) between its walls. */
export const XCW = -10.675
export const XCE = -0.525
/** The security room, in the façade's third bay. */
export const SEC = { x0: 9.69, x1: XG, z0: 1.3, z1: EAST }
/** The face of the lobby's back wall (the basement core's doors stand in it). */
export const WALL_FACE = BLOCK.z1 + 0.15

/* ---------- rooms ---------- */

export const CAFE: R = { x0: SOUTH, x1: XCW, z0: ZT, z1: EAST }
export const LOUNGE: R = { x0: XCE, x1: XG, z0: ZT, z1: EAST }
export const LIFT_LOBBY: R = { x0: XG, x1: STAIR.x0, z0: ZF, z1: EAST }
export const LADIES: R = { x0: XJ, x1: XW, z0: ZR1, z1: ZF }
export const GENTS: R = { x0: XW, x1: XG, z0: ZR1, z1: ZF }
export const SHAFT_A: R = { x0: XG, x1: XAB, z0: ZR1, z1: ZF }
export const SHAFT_B: R = { x0: XAB, x1: XN, z0: ZR1, z1: ZF }
export const ACCESSIBLE: R = { x0: XJ, x1: XA, z0: ZK1, z1: ZR1 }
export const MEETING: R = { x0: XA, x1: XG, z0: ZK1, z1: ZR1 }
export const BOARDROOM: R = { x0: XG, x1: XN, z0: ZK1, z1: ZR1 }
export const BMO: R = { x0: XN, x1: NORTH, z0: ZK1, z1: STAIR.z0 }
export const CONNECTOR: R = { x0: XT, x1: XJ, z0: ZK1, z1: ZF }
export const REAR_CORR: R = { x0: XT, x1: NORTH, z0: ZK0, z1: ZK1 }
export const SERVICE_LOBBY: R = { x0: XT, x1: XJ, z0: REAR, z1: ZK0 }
export const AHU: R = { x0: XJ, x1: XW, z0: REAR, z1: ZK0 }
export const JANITOR: R = { x0: XW, x1: 10.65, z0: REAR, z1: ZK0 }
export const ELECTRICAL: R = { x0: 10.65, x1: 14.1, z0: REAR, z1: ZK0 }
export const IT: R = { x0: 14.1, x1: XN, z0: REAR, z1: ZK0 }
export const PANTRY: R = { x0: XN, x1: NORTH, z0: REAR, z1: ZK0 }
/** The strip behind the tunnel: goods-in and the facility store, the waste room, the car-park office. */
export const GOODS: R = { x0: -3.45, x1: XT, z0: REAR, z1: ZS }
export const STORE: R = { x0: -8.3, x1: -3.45, z0: REAR, z1: ZS }
export const WASTE: R = { x0: -11.45, x1: -8.3, z0: REAR, z1: ZS }
export const PARKING: R = { x0: SOUTH, x1: -11.45, z0: REAR, z1: ZS }
/** The basement core: closed, its shafts and stair the basement's own. */
export const CORE: R = { x0: XCW, x1: XCE, z0: ZT, z1: BLOCK.z1 - 0.3 }
/** The ramp tunnel, walled and closed at the ground. */
export const TUNNEL: R = { x0: SOUTH, x1: XT, z0: ZS, z1: ZT }

/** Ceiling heights over the finished floor (the level-G cut is 2.635 m over it: all stand above). */
export const CEIL = {
  lobby: 3.6,
  coffer: 3.84,
  band: 3.12,
  room: 2.9,
  board: 2.95,
  wet: 2.75,
  corridor: 2.8,
  service: 3.2,
}

const D = 2.25 // a door's head
const DD = 2.4 // a pair's

/** Doors, as [from, to] along their wall. */
export const DOORS = {
  ladies: [6.25, 7.2] as [number, number],
  gents: [9.45, 10.4] as [number, number],
  accessible: [-6.75, -5.75] as [number, number],
  meeting: [11.2, 12.15] as [number, number],
  boardroom: [12.7, 14.3] as [number, number],
  bmo: [17.15, 18.1] as [number, number],
  service: [-11.5, -10.5] as [number, number],
  ahu: [8.05, 8.95] as [number, number],
  janitor: [9.5, 10.35] as [number, number],
  electrical: [12.95, 13.95] as [number, number],
  it: [14.4, 15.3] as [number, number],
  pantry: [17.3, 18.25] as [number, number],
  store: [-11.3, -10.4] as [number, number],
  waste: [-11.3, -10.4] as [number, number],
  parking: [-17.2, -16.3] as [number, number],
  security: [10.0, 10.95] as [number, number],
  stair: [-1.3, -0.3] as [number, number],
  bmoExit: [-3.8, -2.6] as [number, number],
}

/** The two passenger lifts, their door centres on the lobby's back wall, and their openings. */
export const LIFTS = [{ x: (XG + XAB) / 2 }, { x: (XAB + XN) / 2 }]
export const LIFT_OPENING = { w: 1.1, h: 2.3 }

/**
 * Every partition. `x` walls run along z at that x; `z` walls along x. Openings are the doors;
 * `t` a thicker wall (the tunnel's).
 */
export const WALLS: { axis: 'x' | 'z'; at: number; from: number; to: number; ops?: Op[]; t?: number }[] = [
  // The tunnel: its north side behind the café, the core and the lounge; its south side; its end.
  { axis: 'z', at: ZT, from: SOUTH, to: XT + TW / 2, t: TW },
  { axis: 'z', at: ZS, from: SOUTH, to: XT + TW / 2, t: TW, ops: [[...DOORS.parking, D]] },
  { axis: 'x', at: XT, from: REAR, to: ZT + TW / 2, t: TW, ops: [[...DOORS.service, D]] },
  // The basement core's two sides, from the tunnel to the lobby's back wall.
  { axis: 'x', at: XCW, from: ZT + TW / 2, to: CORE.z1 },
  { axis: 'x', at: XCE, from: ZT + TW / 2, to: CORE.z1 },
  // The front band's back: washroom doors and the lifts' openings (the lifts build their own).
  {
    axis: 'z', at: ZF, from: XJ - WT / 2, to: STAIR.x0,
    ops: [[...DOORS.ladies, D], [...DOORS.gents, D], ...LIFTS.map((l) => [l.x - LIFT_OPENING.w / 2, l.x + LIFT_OPENING.w / 2, LIFT_OPENING.h] as Op)],
  },
  { axis: 'z', at: ZR1, from: XJ, to: XN },
  { axis: 'z', at: ZK1, from: XJ - WT / 2, to: NORTH, ops: [[...DOORS.meeting, D], [...DOORS.boardroom, DD], [...DOORS.bmo, D]] },
  { axis: 'z', at: ZK0, from: XJ - WT / 2, to: NORTH, ops: [[...DOORS.ahu, D], [...DOORS.janitor, D], [...DOORS.electrical, D], [...DOORS.it, D], [...DOORS.pantry, D]] },
  { axis: 'x', at: XJ, from: ZK1, to: ZF, ops: [[...DOORS.accessible, D]] },
  { axis: 'x', at: XJ, from: REAR, to: ZK0 },
  { axis: 'x', at: XW, from: ZR1, to: ZF },
  { axis: 'x', at: XW, from: REAR, to: ZK0 },
  { axis: 'x', at: 10.65, from: REAR, to: ZK0 },
  { axis: 'x', at: 14.1, from: REAR, to: ZK0 },
  { axis: 'x', at: XA, from: ZK1, to: ZR1 },
  { axis: 'x', at: XG, from: ZK1, to: ZF },
  { axis: 'x', at: XAB, from: ZR1, to: ZF },
  { axis: 'x', at: XN, from: REAR, to: ZK0 },
  { axis: 'x', at: XN, from: ZK1, to: ZF },
  // The strip behind the tunnel.
  { axis: 'x', at: GOODS.x0, from: REAR, to: ZS - TW / 2, ops: [[...DOORS.store, D]] },
  { axis: 'x', at: STORE.x0, from: REAR, to: ZS - TW / 2, ops: [[...DOORS.waste, D]] },
  { axis: 'x', at: WASTE.x0, from: REAR, to: ZS - TW / 2 },
]

/* ---------- the drum ---------- */

/** The drum's glass, seen from inside (its inner face), and the lobby's floor edge within it. */
export const GLASS_IN = DRUM.r - 0.05
/** Where the drum's circle crosses depth z, west and east of its centre (NaN where it does not). */
export const arcX = (z: number, r = DRUM.r) => {
  const h = Math.sqrt(r * r - (z - DRUM.z) ** 2)
  return [DRUM.x - h, DRUM.x + h] as const
}
/** The drum's circle at x: the depth of its back (inside the block) and of its front. */
export const arcZ = (x: number, r = DRUM.r) => {
  const h = Math.sqrt(Math.max(0, r * r - (x - DRUM.x) ** 2))
  return [DRUM.z - h, DRUM.z + h] as const
}

/** The lobby's floor: the drum in front of its back wall, as a plan polygon. */
export function lobbyOutline(r = GLASS_IN, step = 2): Point2[] {
  const [xa, xb] = arcX(WALL_FACE, r)
  const out: Point2[] = [[xa, WALL_FACE], [xb, WALL_FACE]]
  const t0 = (Math.atan2(xb - DRUM.x, WALL_FACE - DRUM.z) * 180) / Math.PI
  for (let t = t0 - step; t > -t0 + 1e-6; t -= step) out.push(polar(t, r))
  return out
}

const RAD = Math.PI / 180
/** A plan point at angle t (degrees; 0 east, +90 north) and radius r from the drum's centre. */
export const polar = (t: number, r: number): Point2 => [DRUM.x + r * Math.sin(t * RAD), DRUM.z + r * Math.cos(t * RAD)]

/** The two portals in the lobby's back wall: south to the café, north to the visitor lounge. */
export const PORTALS = {
  south: { x0: MEET_X.south + 0.18, x1: XCW - WT / 2 },
  north: { x0: XCE + WT / 2, x1: MEET_X.north - 0.18 },
  head: 2.7,
}

/** Where the drum's curved wall is opened at the ground storey (degrees round it), either side of the core. */
export const ARC_OPEN = {
  north: [MEET_T, 180 - (Math.asin((XCE - WT / 2 - DRUM.x) / DRUM.r) * 180) / Math.PI] as [number, number],
  south: [180 - (Math.asin((XCW + WT / 2 - DRUM.x) / DRUM.r) * 180) / Math.PI, 360 - MEET_T] as [number, number],
}

/** The four slim columns under the ramp's first turn (../building.ts), at radius 3.3. */
export const COLUMNS: Point2[] = [-115, -40, 40, 115].map((t) => polar(t, 3.3))

/** The reception desk, on the lobby's axis before the back wall, and the feature ring over the arrival. */
export const DESK = { x: DRUM.x, z: 7.1, w: 4.2, d: 0.95 }
export const RING = { x: DRUM.x, z: 10.35, r: 2.05 }

/** The grey lift core on the façade (a box inside the block's corner by the stair). */
export const GREY = { x0: LIFT.x0, x1: LIFT.x1, z0: LIFT.z0 }
