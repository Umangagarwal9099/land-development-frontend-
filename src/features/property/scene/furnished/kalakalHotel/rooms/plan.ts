import { LEVELS, type Rect } from '../program'

/*
 * Terranova Hotel — the Deluxe Room's measured plan.
 *
 * The Phase 1 space programme (../program.ts) puts the deluxe rooms in the rear north band of the
 * second floor: six identical bays between the north guest corridor (x = 5.4) and the north wall
 * (x = 14.4), 9.00 m deep and 5.6333 m wide, 50.7 m² gross each, their windows onto the north
 * service lane. This file turns one of those bays into a measured room plan — and nothing else:
 * no three.js, so the layout can be checked on its own (clearances, areas, nothing overlapping).
 *
 * LOCAL FRAME. Every number below is in the bay's own frame, which the model places at the bay's
 * south-west corner, so it reads like a drawn plan:
 *
 *      u   0 → 9.00    depth, from the corridor wall to the window wall
 *      v   0 → 5.6333  across, from one party wall to the other
 *      y   0           the finished floor (the level's slab + 20 mm)
 *
 * THE PLAN, as laid out from the client's reference photograph (a dark, warm, layered-cove room
 * with the bed against a fluted timber wall, the media wall opposite it, and the lounge at a wall
 * of glass):
 *
 *      u 0.15 → 3.15   entry: the bathroom on one side of a dressing passage, the wardrobe run on
 *                      the other, so the room is not seen from the corridor door
 *      u 3.35 → 6.60   bedroom: the bed broadside against the fluted walnut wall at v = 0.10, the
 *                      media wall facing its foot at v = 5.43, 2.6 m of clear floor between them
 *      u 6.60 → 8.82   lounge: the curved sofa and the round tables on their rug, the writing
 *                      console on the media wall's line, and the glass with the city beyond it
 *
 * The reference's own room is much the larger — the plan keeps its sequence, its proportions and
 * every piece in it, at the size the shell actually gives.
 */

/** The level the deluxe rooms stand on, and the floor they stand at. */
export const DELUXE_LEVEL = 2
const level = LEVELS.find((l) => l.level === DELUXE_LEVEL)!
/** How far the room's floor finish is laid over the level's structural floor. */
export const FLOOR_LIFT = 0.02
export const DELUXE_Y = level.y + FLOOR_LIFT

/** The bays, in plan: one entry a room, in the programme's order (2-19 … 2-24). */
export const DELUXE_BAYS: { id: string; rect: Rect }[] = level.spaces
  .filter((s) => s.cat === 'deluxe')
  .map((s) => ({ id: s.id, rect: s.rects[0] }))

/**
 * A room's hotspot is named for its floor and the programme's room number. Kept here, with the
 * plan, so the property data can name them without importing the model (and three.js) with them.
 */
export const deluxeMeshName = (id: string) => `room_hotel_${DELUXE_LEVEL}_deluxe_${id.replace('-', '_')}`
export const DELUXE_MESH_NAMES = DELUXE_BAYS.map((b) => deluxeMeshName(b.id))

/** The bay every room is built in: 9.00 m deep (u) × 5.6333 m wide (v). */
export const BAY = {
  depth: DELUXE_BAYS[0].rect[1] - DELUXE_BAYS[0].rect[0],
  width: DELUXE_BAYS[0].rect[3] - DELUXE_BAYS[0].rect[2],
}

/* ---------- the shell of one room ---------- */

/** Inner faces of the room's four walls, and the heights it is built to. */
export const S = {
  /** The corridor wall's inner face, and how thick it is. */
  u0: 0.15,
  /** The window wall's inner face: the curtain wall and its lining. */
  u1: BAY.depth - 0.18,
  /** The party walls' inner faces. */
  v0: 0.10,
  v1: BAY.width - 0.10,
  /** The structural soffit the false ceilings hang from. */
  soffit: 3.55,
  /** The bedroom and lounge ceiling: the layered cove tray hangs in it. */
  ceiling: 3.05,
  /** The dressing passage's lower ceiling, and the bathroom's. */
  entryCeiling: 2.62,
  bathCeiling: 2.72,
  /** Skirting, and the shadow gap under it. */
  skirt: 0.09,
}

/** The bathroom, the dressing passage and the wall between them and the bedroom. */
export const ENTRY = {
  /** The bathroom's interior. */
  bath: { u0: S.u0, u1: 3.15, v0: S.v0, v1: 3.25 },
  /** The wall between the bathroom and the bedroom, and between it and the passage. */
  wallT: 0.20,
  /** The dressing passage: open to the bedroom at its far end. */
  pass: { u0: S.u0, u1: 3.35, v0: 3.45, v1: S.v1 },
  /** The room door, in the corridor wall. */
  door: { v0: 3.95, v1: 4.95, h: 2.40 },
  /** The bathroom door, in the passage wall. */
  bathDoor: { u0: 0.50, u1: 1.40, h: 2.30 },
  /** The wardrobe run along the passage's outer wall. */
  wardrobe: { u0: 0.55, u1: 2.85, depth: 0.62, h: 2.40 },
  /** The luggage bench and the minibar cabinet, against the bathroom wall. */
  bench: { u0: 0.45, u1: 1.35, depth: 0.50, h: 0.42 },
  minibar: { u0: 1.75, u1: 2.95, depth: 0.45, h: 0.80 },
}

/** The bedroom: the bed broadside against the fluted wall, the media wall opposite. */
export const BED = {
  /** The fluted walnut wall the bed stands against. */
  wall: { u0: 3.35, u1: 7.10 },
  /** The bed's lit plinth, the mattress on it, and the headboard against the wall. */
  plinth: { u0: 3.95, u1: 6.20, v0: 0.24, v1: 2.45, h: 0.13 },
  mattress: { u0: 4.12, u1: 6.03, v0: 0.30, v1: 2.30, top: 0.68 },
  head: { u0: 3.85, u1: 6.30, y0: 0.42, y1: 1.72, t: 0.14 },
  /** The floating nightstands either side of it, and the pendants over them. */
  stands: [{ u0: 3.42, u1: 3.90 }, { u0: 6.25, u1: 6.73 }],
  standDepth: 0.42,
  standTop: 0.52,
  pendant: 1.70,
  /** The rug under the bed. */
  rug: { u0: 3.55, u1: 6.52, v0: 0.30, v1: 3.45 },
  /** The round picture on the bathroom wall, beside the bed's head. */
  art: { v: 1.60, y: 1.80, r: 0.58 },
}

/** The media wall facing the foot of the bed, on the party wall at v = 5.43. */
export const MEDIA = {
  panel: { u0: 3.40, u1: 6.52, proud: 0.05 },
  console: { u0: 3.72, u1: 5.64, depth: 0.39, y0: 0.30, y1: 0.58 },
  tv: { u: 4.68, w: 1.50, h: 0.85, y: 1.46 },
  niche: { u0: 3.86, u1: 5.50, y0: 0.92, y1: 2.02, depth: 0.07 },
  shelves: { u0: 5.82, u1: 6.48, y0: 0.72, y1: 2.26, depth: 0.30, n: 4 },
}

/** The lounge at the window, and the writing console beside it. */
export const LOUNGE = {
  /**
   * The curved sofa. Its arc turns about a point out towards the glass, so the sofa wraps round
   * the tables and faces the window: at the middle its back stands at u = 6.70, and its two ends
   * come forward to u = 7.15, 2.18 m apart.
   */
  sofa: { u: 8.25, v: 1.70, r: 1.55, half: 0.78 },
  rug: { u: 7.70, v: 1.70, r: 1.10 },
  tables: [
    { u: 8.02, v: 1.26, r: 0.42, h: 0.36, marble: true },
    { u: 8.14, v: 2.06, r: 0.27, h: 0.47, marble: false },
    { u: 7.70, v: 2.32, r: 0.21, h: 0.30, marble: false },
  ],
  chair: { u: 8.15, v: 3.55, ry: -2.25 },
  side: { u: 8.42, v: 4.30, r: 0.21, h: 0.50 },
  desk: { u0: 6.70, u1: 8.05, depth: 0.48, top: 0.74 },
  deskChair: { u: 7.35, v: 4.76 },
  lamp: { u: 7.62, v: 0.40 },
  palms: [{ u: 8.48, v: 0.56, h: 2.05 }, { u: 8.44, v: 4.98, h: 2.25 }],
}

/** The window wall: the glazing, its pocket and the drapes. */
export const WINDOW = {
  /** Panes between slim mullions, over a stone sill. */
  panes: 4,
  mullion: 0.055,
  sill: 0.10,
  head: S.ceiling,
  /** The city beyond, painted on a plane just outside the glass. */
  backdrop: 0.13,
  /** The curtain pocket in the ceiling, and where the drapes and the sheer hang. */
  pocket: { u0: 8.52, depth: 0.30 },
  drapeU: 8.66,
  sheerU: 8.76,
  drapes: [{ v0: 0.14, v1: 1.42 }, { v0: 4.26, v1: S.v1 - 0.02 }],
  sheer: { v0: 1.42, v1: 4.26 },
}

/** The bathroom, in the same local frame: shower, vanity, WC — no bathtub, as the brief sets out. */
export const BATH = {
  shower: { u0: S.u0, u1: 1.55, v0: S.v0, v1: 1.60 },
  /** The two frameless screens, each leaving the corner open to walk in by. */
  screens: { alongV: { u0: S.u0, u1: 1.00 }, alongU: { v0: S.v0, v1: 0.95 }, h: 2.10 },
  rose: { u: 0.80, v: 0.80, s: 0.26 },
  mixer: { v: 0.75 },
  niche: { v0: 0.45, v1: 1.15, y0: 1.05, y1: 1.45, depth: 0.09 },
  seat: { u0: S.u0, u1: 0.78, v0: 1.18, v1: 1.55, h: 0.45 },
  vanity: { u0: 1.80, u1: 3.05, depth: 0.52, body: 0.54, top: 0.86 },
  basin: { u: 2.42, v: 0.36, r: 0.20, h: 0.12 },
  mirror: { u0: 1.85, u1: 3.05, y0: 1.05, y1: 2.10 },
  wc: { u0: 2.58, u1: 3.15, v0: 1.90, v1: 2.52, seat: 0.42 },
  duct: { v0: 1.80, v1: 2.62, h: 1.15, t: 0.13 },
  /** The stub wall that screens the WC from the door. */
  screen: { v: 1.75, u0: 2.42, u1: 3.15, h: 1.15, t: 0.12 },
  towels: { u0: 1.90, u1: 2.62, y0: 0.88, y1: 1.62 },
  mat: { u0: 2.00, u1: 2.92, v0: 0.68, v1: 1.28 },
}

/** The hero view the room viewer opens on: from the dressing passage, down the room to the glass. */
export const ENTRY_VIEW = {
  from: [2.55, 1.62, 4.35] as [number, number, number],
  to: [7.60, 1.25, 2.20] as [number, number, number],
}
