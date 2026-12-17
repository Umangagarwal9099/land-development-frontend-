import { BACK_BLOCK, superellipse } from '../plan'
import { LEVELS, type Rect } from '../program'
import { localOutline, TOWER_FACE } from './luxuryPlan'

/*
 * Terranova Hotel — the Luxury Suite WITHOUT Jacuzzi, measured plans. Plain data, no three.js.
 *
 * WHICH ROOMS. The programme has five 'suite' keys:
 *
 *      2-38   second floor, over the lobby, facing the forecourt and the road
 *      2-39   second floor, beside the Starbucks cup, which notches this corner badly
 *      4-09, 5-05, 6-03   the tower block's rounded plan, east side
 *
 * None of them is a clean rectangle: 2-38 and 2-39 are cut by the bowed façade (and 2-39 by the
 * giant coffee cup as well), and the tower rooms by the block's rounded corners. Each is therefore
 * given the largest rectangle that fits inside its own shell, measured on a 5 cm grid, and the one
 * approved design is set out inside it.
 *
 * THE REFERENCE (client's photograph), read element by element:
 *
 *   composition  the bed stands in a tall arched alcove on one wall; the exterior wall beside it
 *                is a full-height glazed curtain wall with silver mullions and a sea view; the sitting group
 *                stands in front of those windows, on a large patterned rug
 *   bed wall     a cream arched surround with a slim gold reveal, filled with a blue-grey velvet
 *                panel in deep vertical channels, from the skirting to the crown of the arch
 *   bed          cream upholstered, a tall vertical channel-tufted headboard, white bedding, a
 *                blue-grey throw folded across the foot, blue-grey and cream cushions
 *   beside it    cream reeded night cabinets with slim gold pulls and white flowers, and a slim
 *                gold-and-crystal pendant hanging on a long cord over each
 *   at the foot  a cream bouclé bench on slim gold legs
 *   sitting      a curved cream bouclé sofa with blue-grey cushions, a round white marble table on
 *                a gold drum, a blue-grey velvet swivel chair, and a small gold side table
 *   light        a tiered crystal chandelier on a long gold stem, hung high over the room
 *   surfaces     cream marble floor, cream plaster walls in quiet panels, a deep cornice, and a
 *                large blue-and-cream patterned rug
 *   planting     an olive tree in a pale planter beside the bed, outside its footprint
 *
 * The reference room is double height. The podium gives 4.0 m floor to floor and the tower only
 * 3.5, so the arch is taken as high as each slab allows and the rest is kept at the reference's
 * proportions.
 *
 * LOCAL FRAME. u runs from the corridor wall to the bed wall; v across, with the glass on the v1
 * side — so the bed wall and the window wall meet in a corner, as the photograph has them.
 */

export const SUITE_SPACES: { id: string; level: number; y: number; rect: Rect }[] = LEVELS.flatMap((lv) =>
  lv.spaces.filter((s) => s.cat === 'suite').map((s) => ({ id: s.id, level: lv.level, y: lv.y, rect: s.rects[0] })),
)

export const suiteMeshName = (id: string) => {
  const sp = SUITE_SPACES.find((s) => s.id === id)!
  return `room_hotel_${sp.level}_suite_${id.replace('-', '_')}`
}

export const SFLOOR_LIFT = 0.02

interface Shape {
  key: string
  /** Which wall the suite is entered through. */
  doorOn?: 'u0' | 'v0'
  /** Corridor wall to bed wall. */
  depth: number
  /** Across, the glass on the v1 side. */
  width: number
  /** The flat ceiling; the arch and the cove rise above it. */
  tray?: number
}

function makeSuite({ key, depth, width, tray = 3.30, doorOn = 'u0' }: Shape) {
  const S = {
    u0: 0.15, u1: depth - 0.15, v0: 0.10, v1: width - 0.15,
    tray, ceiling: tray + 0.16, skirt: 0.16, frieze: tray - 0.30,
  }
  const wallT = 0.15
  // The bathroom: a block in the corner at the corridor end, away from the glass.
  const bw = Math.min(3.40, Math.max(2.35, width * 0.44))
  const bd = Math.min(3.60, Math.max(2.70, depth * 0.36))
  const bath = { u0: S.u0, u1: bd, v0: S.v0, v1: S.v0 + bw }
  /*
   * Where the suite is entered. The tower rooms are entered from the end wall beside the
   * bathroom (doorOn 'u0'); the two front rooms have their corridor on the long wall opposite
   * the glass, so they are entered there instead ('v0').
   */
  const strip0 = doorOn === 'u0' ? bath.v1 + wallT : bath.u1 + wallT
  const strip1 = doorOn === 'u0' ? S.v1 : S.u1
  const doorW = Math.min(1.40, (strip1 - strip0) * 0.5)
  const doorC = (strip0 + strip1) / 2
  const bathDoorW = Math.min(0.92, bw * 0.3)
  const bathDoorC = bath.v0 + bw * 0.6

  // The bed, centred on the free part of the bed wall (the glass side of the room).
  const vc = (Math.max(S.v0, bath.v1 - 0.4) + S.v1) / 2
  const headHalf = 1.12
  const bedLen = 2.26

  const n = Math.min(3, Math.max(1, Math.round((depth - 2.2) / 3.1)))
  // Exterior curtain-wall bays run along the v1 façade wall.
  const wFrom = S.u0 + 0.9
  const wTo = S.u1 - 1.5
  const windows = Array.from({ length: n }, (_, i) => ({
    u: wFrom + ((wTo - wFrom) * (i + 0.5)) / n,
    w: Math.min(1.55, (wTo - wFrom) / n - 0.55),
    top: Math.min(2.86, S.frieze - 0.08),
  }))

  // The sitting group, in front of the windows.
  // Set the lounge by each room's footprint, leaving a clear route to the bathroom door.
  const narrow = width < 5.6
  const su = key === 'cup' ? 7.1 : key === 'tower' ? 5.2 : (wFrom + wTo) / 2
  const sofa = {
    u: su, v: S.v1 - (key === 'tower' ? 0.8 : narrow ? 1.15 : 1.55),
    r0: narrow ? 0.78 : 0.95, r1: narrow ? 1.42 : 1.78, half: narrow ? 0.64 : 0.72,
  }
  const table = { u: su, v: S.v1 - (narrow ? 0.65 : 0.95), r: narrow ? 0.38 : 0.46, h: 0.37 }
  const oliveR = 0.30
  const olive = {
    // At the bed's foot, outside its footprint, with room to walk past it.
    u: S.u1 - bedLen - oliveR - 0.35,
    v: width < 5.6 ? S.v0 + oliveR + 0.15 : S.v1 - oliveR - 0.35,
    potR: oliveR, potH: 0.56, h: 2.35,
  }
  const chair = narrow
    ? { u: su - 0.9, v: S.v1 - 1.0 }
    : { u: su - 1.62, v: S.v1 - 1.8 }

  return {
    key, depth, width, S, wallT,
    doorOn,
    /** The opening's extent along its own wall: across v for 'u0', across u for 'v0'. */
    door: { a0: doorC - doorW / 2, a1: doorC + doorW / 2, h: 2.42 },
    bath,
    /** The bathroom door, in the block's end wall: a span across the room, so v, not u. */
    bathDoor: { v0: bathDoorC - bathDoorW / 2, v1: bathDoorC + bathDoorW / 2, h: 2.26 },
    vc,
    /** The arched alcove on the bed wall: its half width, its springing and its crown. */
    alcove: { half: Math.min(2.05, (S.v1 - Math.max(S.v0, bath.v1 - 0.4)) / 2 - 0.25), spring: 1.86, crown: Math.min(S.tray - 0.14, 2.96), proud: 0.08 },
    bed: {
      head: { half: headHalf, y0: 0.30, y1: 1.46, depth: 0.14 },
      length: bedLen,
      frame: { half: 1.00, h: 0.38 },
      mattress: { half: 0.94, top: 0.66 },
    },
    bench: { half: 0.82, u0: S.u1 - bedLen - 0.72, u1: S.u1 - bedLen - 0.24, h: 0.46 },
    stands: [-1, 1].map((k) => ({ vc: vc + k * 1.58, w: 0.60, d: 0.44, h: 0.62 })),
    pendants: [-1, 1].map((k) => ({ v: vc + k * 1.58, u: S.u1 - 0.52 })),
    sofa,
    table,
    chair,
    side: { u: su - 2.25, v: S.v1 - (narrow ? 1.4 : 1.7), r: 0.26, h: 0.56 },
    olive,
    windows,
    rug: {
      u0: Math.max(bd + wallT + 0.25, S.u1 - bedLen - 3.9), u1: S.u1 - 0.55,
      v0: Math.max(bath.v1 + wallT + 0.2, vc - 3.2), v1: S.v1 - 0.25,
    },
    commode: { v0: Math.max(S.v0 + 0.3, bath.v1 + 0.35), v1: Math.max(S.v0 + 0.3, bath.v1 + 0.35) + 1.5, d: 0.46, h: 0.86 },
    chandelier: { u: su + 0.35, v: (Math.max(S.v0, bath.v1 - 0.4) + S.v1) / 2, y: Math.min(S.tray - 0.42, 2.52) },
    view: doorOn === 'u0'
      ? { from: [0.65, 1.68, doorC] as [number, number, number], to: [S.u1, 1.25, vc] as [number, number, number] }
      : { from: [doorC, 1.68, 0.6] as [number, number, number], to: [S.u1, 1.25, S.v1] as [number, number, number] },
  }
}
type P2 = [number, number]
/** A suite laid to the tower's curve (see makeTowerCurved). */
export interface CurvedSuite {
  /** The glass line, party wall (v = 0) round to the entrance wall (u = 0). */
  outline: P2[]
  /** The cove's opening in the ceiling, inset from the walls and the glass. */
  cove: P2[]
  /** Where the bed's centre line meets the party wall, in u. */
  bedU: number
  /** The room viewer's box. */
  box: { u0: number; u1: number; v0: number; v1: number }
}
export type SuiteLayout = ReturnType<typeof makeSuite> & { curved?: CurvedSuite }

/**
 * The tower's east suites, laid to the block's rounded corner rather than the rectangle inside it:
 * the glass follows the façade from the party wall round to core A. The approved design is kept
 * piece for piece, only turned so that the arched bed wall is the one straight wall long enough
 * for it, the party wall, and meets the curved glass in a corner as the photograph has it. The
 * bathroom keeps its corner by the door; the sitting group stands at the east glass.
 *
 * bed(), alcove() and the olive are built in their own (rectangular) frame and turned onto the
 * party wall (see suiteRoom.ts), so their setting-out below stays in that frame.
 */
function makeTowerCurved(): SuiteLayout {
  const base = makeSuite({ key: 'towerCurved', depth: 8.90, width: 5.90, tray: 2.80 })
  const S = base.S
  const toLocal = (x: number, z: number): P2 => [19.4 - z, x + 2.7]
  const outline = localOutline(TOWER_FACE, toLocal, 0, 0)
  const inner = superellipse(BACK_BLOCK.x, BACK_BLOCK.z, BACK_BLOCK.hx - 0.8, BACK_BLOCK.hz - 0.8, 3.2, 720) as P2[]
  const cove: P2[] = [[S.u0 + 0.5, S.v0 + 0.5], ...localOutline(inner, toLocal, S.u0 + 0.5, S.v0 + 0.5)]
  const maxU = Math.max(...outline.map((q) => q[0]))
  const maxV = Math.max(...outline.map((q) => q[1]))
  const bedU = 8.3
  // The bed's frame (u to the bed wall, v across) → the room's: u' = v − vc + bedU, v' = S.u1 + S.v0 − u.
  const back = (u2: number, v2: number): P2 => [S.u1 + S.v0 - v2, u2 - bedU + base.vc]
  const [ra, rb] = [back(bedU - 2.7, 0.7), back(bedU + 1.3, 4.0)]
  const su = 5.2
  return {
    ...base,
    sofa: { u: su, v: S.v1 - 0.8, r0: 0.78, r1: 1.42, half: 0.64 },
    table: { u: su, v: S.v1 - 0.65, r: 0.38, h: 0.37 },
    chair: { u: su - 0.9, v: S.v1 - 1.0 },
    side: { u: su + 1.25, v: S.v1 - 0.9, r: 0.26, h: 0.56 },
    rug: { u0: rb[0], u1: ra[0], v0: ra[1], v1: rb[1] },
    // No commode: its wall is the bed's now.
    commode: { ...base.commode, v1: 99 },
    chandelier: { u: 6.8, v: 3.1, y: base.chandelier.y },
    view: { from: [3.3, 1.7, 5.2], to: [bedU, 1.0, 0.8] },
    curved: { outline, cove, bedU, box: { u0: 0, u1: maxU + 0.1, v0: 0, v1: maxV + 0.1 } },
  }
}

/** The three shapes the five suites give, each the largest rectangle inside its own shell. */
export const SSHAPES = {
  lobby: makeSuite({ key: 'lobby', depth: 7.50, width: 7.75, doorOn: 'v0' }) as SuiteLayout,
  cup: makeSuite({ key: 'cup', depth: 10.90, width: 5.15, doorOn: 'v0' }) as SuiteLayout,
  tower: makeSuite({ key: 'tower', depth: 8.90, width: 5.10, tray: 2.80 }) as SuiteLayout,
  towerCurved: makeTowerCurved(),
}

/**
 * Every Luxury Suite without Jacuzzi: the rectangle it is built in, the plan corner its own
 * origin stands at, and the quarter turns that take local (u, v) onto the plan.
 */
export const SUITE_ROOMS: { id: string; layout: SuiteLayout; at: [x: number, z: number]; turn: 0 | 1 | 2 | 3 }[] = [
  // Second floor, over the lobby: u along +x from x0, v along +z from the corridor at z = 25.
  { id: '2-38', layout: SSHAPES.lobby, at: [-4.00, 25.00], turn: 0 },
  { id: '2-39', layout: SSHAPES.cup, at: [3.50, 25.00], turn: 0 },
  // The tower block's east suites, laid to its curve: u along −z from core A, v along +x.
  { id: '4-09', layout: SSHAPES.towerCurved, at: [-2.70, 19.40], turn: 1 },
  { id: '5-05', layout: SSHAPES.towerCurved, at: [-2.70, 19.40], turn: 1 },
  { id: '6-03', layout: SSHAPES.towerCurved, at: [-2.70, 19.40], turn: 1 },
]
