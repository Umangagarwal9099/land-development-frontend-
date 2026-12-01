import { LEVELS, type Rect } from '../program'

/*
 * Terranova Hotel — the Premium Room (without Jacuzzi), measured plans. Plain data, no three.js,
 * so the property list can name the rooms without pulling the model in.
 *
 * WHICH ROOMS. The space programme (../program.ts) has four 'premium' keys, all fitted:
 *
 *      2-26, 2-27   second floor, front wing's south band: 8.80 deep × 4.50 wide, the corridor
 *                   (x −3.1) on the north, the window on the south façade (x −11.9)
 *      2-36         second floor, off the lift lobby: 6.40 × 5.60, window north
 *      3-02         third level, sky wing: 7.40 × 4.40, window north (≥ 4.9 m under the shell)
 *
 * One design, approved on 2-26, in every one of them: the same feature wall, bed, furniture,
 * finishes and bathroom, at the same real sizes. Nothing is scaled; where a room is a different
 * shape the pieces are set out from its walls instead (see the three LAYOUTS below).
 *
 * THE REFERENCE (client's photograph): a pale, warm bedroom — bed centred on a feature wall of a
 * limewashed plaster panel flanked by narrow plaster strips and vertical fluted light-oak panels,
 * every joint a warm LED reveal; a large abstract canvas over the bed; a cluster of slim brass
 * tube pendants; a cream upholstered bed with a two-panel headboard, white linen, taupe cushions
 * and a taupe throw; an upholstered bench with a fringed throw at its foot; two-drawer oak
 * nightstands with ceramic lamps; a large textured cream rug on wide pale oak; a bouclé lounge
 * chair and a travertine drum table by full-height black-framed glazing hung with sheers; an olive
 * tree in a stone planter; and a lit dressing area off to the side. The reference room is double
 * height; this shell gives 3.05 m clear, so the feature wall runs the full storey.
 *
 * LOCAL FRAME, as the deluxe rooms: u 0 → depth from the corridor wall to the glass, v 0 → width
 * across, y up from the finished floor. The bed wall is always the party wall at v = v1, so from
 * the foot of the bed the window is on the left — as in the photograph.
 */

export const FLOOR_LIFT = 0.02

/** Every premium (no jacuzzi) space in the programme, in order. */
export const PREMIUM_SPACES: { id: string; level: number; y: number; rect: Rect }[] = LEVELS.flatMap((lv) =>
  lv.spaces.filter((s) => s.cat === 'premium').map((s) => ({ id: s.id, level: lv.level, y: lv.y, rect: s.rects[0] })),
)

export const premiumMeshName = (id: string) => {
  const sp = PREMIUM_SPACES.find((s) => s.id === id)!
  return `room_hotel_${sp.level}_premium_${id.replace('-', '_')}`
}

type UV = [u: number, v: number]

export interface PremiumLayout {
  key: string
  depth: number
  width: number
  S: { u0: number; u1: number; v0: number; v1: number; ceiling: number; entryCeiling: number; bathCeiling: number; skirt: number }
  wallT: number
  /** The room door, in the corridor wall at u = 0. */
  door: { v0: number; v1: number; h: number }
  /** The bathroom's interior, and which of its long walls the door is in. */
  bath: { u0: number; u1: number; v0: number; v1: number; doorSide: 'v0' | 'v1' }
  bathDoor: { u0: number; u1: number; h: number }
  /** The entry under the lower ceiling. */
  pass: { u0: number; u1: number; v0: number; v1: number }
  /**
   * The wardrobe and the minibar, each built along its own wall in a frame of its own: `at` is
   * where its run starts, `rot` the turn about y that takes the run's x onto the room, `len` its
   * length (the wall is at the frame's z = 0, the front at z = depth).
   */
  wardrobe: { at: UV; rot: number; len: number; depth: number; h: number }
  minibar: { at: UV; rot: number; len: number; depth: number }
  /** The bed's centre line along the feature wall. */
  uc: number
  chair: { u: number; v: number; face: UV }
  table: { u: number; v: number; r: number; h: number }
  olive: { u: number; v: number; potR: number; potH: number; h: number }
  view: { from: [number, number, number]; to: [number, number, number] }
}

const shellOf = (depth: number, width: number) => ({
  u0: 0.15, u1: depth - 0.18, v0: 0.10, v1: width - 0.10,
  ceiling: 3.05, entryCeiling: 2.62, bathCeiling: 2.62, skirt: 0.08,
})

/**
 * 8.80 × 4.50 (2-26, 2-27) — the approved room. Entry across the corridor end: the dressing
 * passage on one side, the bathroom on the other; the bedroom beyond, bed on the party wall,
 * chair, drum table and olive at the glass.
 */
const SOUTH: PremiumLayout = (() => {
  const S = shellOf(8.8, 4.5)
  return {
    key: 'south', depth: 8.8, width: 4.5, S, wallT: 0.15,
    door: { v0: 0.62, v1: 1.62, h: 2.40 },
    bath: { u0: S.u0, u1: 2.95, v0: 2.05, v1: S.v1, doorSide: 'v0' },
    bathDoor: { u0: 1.05, u1: 1.80, h: 2.20 },
    pass: { u0: S.u0, u1: 3.10, v0: S.v0, v1: 1.90 },
    wardrobe: { at: [0.62, S.v0], rot: 0, len: 2.30, depth: 0.60, h: 2.42 },
    minibar: { at: [2.91, 1.90], rot: Math.PI, len: 0.99, depth: 0.40 },
    uc: 5.35,
    chair: { u: 7.62, v: 1.12, face: [5.55, 2.7] },
    table: { u: 8.17, v: 0.52, r: 0.21, h: 0.50 },
    olive: { u: 8.05, v: 3.86, potR: 0.31, potH: 0.58, h: 2.55 },
    view: { from: [4.35, 1.55, 0.32], to: [6.05, 1.30, 4.40] },
  }
})()

/**
 * 7.40 × 4.40 (3-02) — the same entry; the bedroom is 4.1 m long, which the feature wall fills,
 * so the olive, the chair and the drum table move to the window corner opposite the bed.
 */
const SKY: PremiumLayout = (() => {
  const S = shellOf(7.4, 4.4)
  const uc = 5.14
  return {
    key: 'sky', depth: 7.4, width: 4.4, S, wallT: 0.15,
    door: { v0: 0.62, v1: 1.62, h: 2.40 },
    bath: { u0: S.u0, u1: 2.95, v0: 2.05, v1: S.v1, doorSide: 'v0' },
    bathDoor: { u0: 1.05, u1: 1.80, h: 2.20 },
    pass: { u0: S.u0, u1: 3.10, v0: S.v0, v1: 1.90 },
    wardrobe: { at: [0.62, S.v0], rot: 0, len: 2.30, depth: 0.60, h: 2.42 },
    minibar: { at: [2.91, 1.90], rot: Math.PI, len: 0.99, depth: 0.40 },
    uc,
    chair: { u: 6.27, v: 0.88, face: [uc, 2.8] },
    table: { u: 6.95, v: 1.42, r: 0.21, h: 0.50 },
    olive: { u: 6.88, v: 0.46, potR: 0.29, potH: 0.56, h: 2.45 },
    view: { from: [uc - 0.95, 1.55, 0.3], to: [uc + 0.7, 1.3, S.v1] },
  }
})()

/**
 * 6.40 × 5.60 (2-36) — too shallow for an entry across its whole width, so the bathroom takes
 * the corner by the door, the entry runs beside it with the wardrobe on the corridor wall and
 * the minibar on the bathroom wall, and the bed wall is the long party wall. The chair, table and
 * olive stand at the glass beside the bathroom.
 */
const LOBBY: PremiumLayout = (() => {
  const S = shellOf(6.4, 5.6)
  const uc = 4.12
  return {
    key: 'lobby', depth: 6.4, width: 5.6, S, wallT: 0.15,
    door: { v0: 2.62, v1: 3.62, h: 2.40 },
    bath: { u0: S.u0, u1: 2.95, v0: S.v0, v1: 2.30, doorSide: 'v1' },
    bathDoor: { u0: 1.05, u1: 1.80, h: 2.20 },
    pass: { u0: S.u0, u1: 1.40, v0: 2.45, v1: S.v1 },
    wardrobe: { at: [S.u0, S.v1 - 0.03], rot: Math.PI / 2, len: 1.70, depth: 0.60, h: 2.42 },
    minibar: { at: [1.95, 2.45], rot: 0, len: 1.0, depth: 0.40 },
    uc,
    chair: { u: 5.22, v: 1.45, face: [uc, 4.2] },
    table: { u: 4.5, v: 1.15, r: 0.21, h: 0.50 },
    olive: { u: 5.82, v: 0.48, potR: 0.29, potH: 0.56, h: 2.45 },
    view: { from: [uc - 0.25, 1.55, 0.45], to: [uc + 0.75, 1.3, S.v1] },
  }
})()

export const LAYOUTS = { south: SOUTH, sky: SKY, lobby: LOBBY }

/**
 * The fitted rooms: the layout each takes, and which way it is laid — `south` rooms have their
 * corridor at x1 and their glass at x0, so they are turned π (x = x1 − u, z = z1 − v); `north`
 * rooms run x = x0 + u, z = z0 + v.
 */
export const PREMIUM_ROOMS: { id: string; layout: PremiumLayout; facing: 'south' | 'north' }[] = [
  { id: '2-26', layout: SOUTH, facing: 'south' },
  { id: '2-27', layout: SOUTH, facing: 'south' },
  { id: '2-36', layout: LOBBY, facing: 'north' },
  { id: '3-02', layout: SKY, facing: 'north' },
]
export const PREMIUM_FITTED = PREMIUM_ROOMS.map((r) => r.id)

/* ---------- what follows from a layout ---------- */

/** The feature wall behind the bed: half-widths from the bed's centre out. */
export const FEATURE = {
  panel: 1.08, strip: 0.36, oak: 0.52,
  proudPanel: 0.06, proudStrip: 0.03, proudOak: 0.045,
  art: { w: 0.84, y0: 1.56, y1: 2.78 },
}
export const FEATURE_HALF = FEATURE.panel + FEATURE.strip + FEATURE.oak

/** The bed and what stands round it, set out from the feature wall at v1. */
export function bedPlan(L: PremiumLayout) {
  const w = L.S.v1
  const uc = L.uc
  return {
    frame: { half: 1.05, v0: w - 2.42, v1: w - 0.24, h: 0.34 },
    mattress: { half: 0.97, top: 0.62 },
    head: { half: 1.17, y0: 0.30, y1: 1.30, t: 0.15 },
    stands: [-1, 1].map((s) => ({ uc: uc + s * 1.52, w: 0.58, d: 0.44, h: 0.56 })),
    bench: { half: 0.74, v0: w - 2.96, v1: w - 2.48, h: 0.45 },
    rug: { u0: uc - 1.85, u1: uc + 1.85, v0: Math.max(L.S.v0 + 0.28, w - 3.92), v1: w - 0.78 },
    pendants: { u: uc, v: w - 1.10, spreadU: 0.48, spreadV: 0.26, n: 19, min: 0.34, max: 1.0 },
  }
}

/** The bathroom's fittings, in its own frame: x along it from the corridor wall, z from its door wall. */
export function bathPlan(L: PremiumLayout) {
  const bw = L.bath.u1 - L.bath.u0
  const bd = L.bath.v1 - L.bath.v0
  return {
    bw, bd,
    door: { x0: L.bathDoor.u0 - L.bath.u0, x1: L.bathDoor.u1 - L.bath.u0, h: L.bathDoor.h },
    shower: { x0: bw - 1.09, x1: bw },
    screen: { x: bw - 1.09, z0: 0.73, h: 2.05 },
    rose: { x: bw - 0.53, z: bd - 0.85, s: 0.30 },
    vanity: { x0: 0.21, x1: 1.51, depth: 0.52, body: 0.50, top: 0.86 },
    mirror: { x0: 0.27, x1: 1.45, y0: 1.08, y1: 2.08 },
    wc: { z: 0.53, depth: 0.56, w: 0.37, seat: 0.42 },
    towel: { z0: 0.97, z1: Math.min(1.57, bd - 0.62), y0: 0.80, y1: 1.62 },
  }
}

export const sheersOf = (L: PremiumLayout) => [
  { v0: L.S.v0 + 0.02, v1: L.S.v0 + 0.68 },
  { v0: L.S.v1 - 0.78, v1: L.S.v1 - 0.02 },
]
