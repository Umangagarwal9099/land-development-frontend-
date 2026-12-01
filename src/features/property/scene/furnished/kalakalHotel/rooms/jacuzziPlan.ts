import { LEVELS, type Rect } from '../program'

/*
 * Terranova Hotel — the Premium Room with Jacuzzi, measured plan (bedroom phase). Plain data.
 *
 * WHICH ROOMS. The programme has three 'premiumJ' keys:
 *
 *      2-33         second floor, 9.00 deep × 4.40 wide, off the north corridor, window north
 *      3-05, 3-06   third level, sky wing: 7.40 × 6.50 each, off the wing corridor, window north
 *
 * The first room for approval is 3-05: its proportions are the reference's. 3-06 is the same
 * shape; 2-33 gets the approved design set out to its own walls afterwards.
 *
 * THE REFERENCE (client's photograph): a warm taupe-and-cream suite-bedroom, lit for evening —
 * a coffered ceiling with warm LED coves and downlights; a looping LED ring chandelier; a bed wall
 * of taupe upholstered panels with brass inlays, a half-moon back-lit roundel over the bed and
 * linked-ring sconces on brass strips either side; a cream channel-tufted bed with white linen,
 * taupe cushions and a chocolate throw spilling off the foot; cream lacquer nightstands; a large
 * beige rug on herringbone oak; a curved cream sofa round a fluted drum coffee table with a white
 * marble top; a blush velvet tub chair and a small gold side table; an open walk-in closet, lit,
 * with an island dresser, framed by bronze-mirror pilasters; a vanity with a round back-lit mirror
 * and an upholstered stool; sheers and taupe drapes at the window.
 *
 * LOCAL FRAME as the other rooms: u from the corridor wall to the glass, v across, y up.
 *
 *      u 0.15 → 3.15   the jacuzzi bathroom (v 0.10 → 3.15, reserved: walls and a closed door
 *                      only in this phase) and the walk-in closet (v 3.30 → 6.40), which the room
 *                      door opens into and which opens wide onto the bedroom
 *      u 3.30 → 7.22   the bedroom: bed on the party wall at v = 6.40, the sofa group in front of
 *                      its foot, the vanity on the bathroom wall, the glass at the far end
 */

export const JACUZZI_SPACES: { id: string; level: number; y: number; rect: Rect }[] = LEVELS.flatMap((lv) =>
  lv.spaces.filter((s) => s.cat === 'premiumJ').map((s) => ({ id: s.id, level: lv.level, y: lv.y, rect: s.rects[0] })),
)

export const jacuzziMeshName = (id: string) => {
  const sp = JACUZZI_SPACES.find((s) => s.id === id)!
  return `room_hotel_${sp.level}_premiumj_${id.replace('-', '_')}`
}

export const JFLOOR_LIFT = 0.02

/** The 7.40 × 6.50 room of 3-05 and 3-06. */
export const JL = (() => {
  const depth = 7.4
  const width = 6.5
  const S = { u0: 0.15, u1: depth - 0.18, v0: 0.10, v1: width - 0.10, ceiling: 3.05, tray: 2.92, skirt: 0.08 }
  const uc = 5.30
  return {
    key: 'wing', depth, width, S, wallT: 0.15,
    door: { v0: 3.40, v1: 4.40, h: 2.40 },
    /** The jacuzzi bathroom's interior: reserved for the next phase. */
    bath: { u0: S.u0, u1: 3.15, v0: S.v0, v1: 3.15 },
    bathDoor: { u0: 1.20, u1: 2.00, h: 2.20 },
    /** The walk-in closet, open onto the bedroom at u = 3.30. */
    closet: { u0: S.u0, u1: 3.30, v0: 3.30, v1: S.v1, ceiling: 2.92 },
    /** Its lit shelving: along the bed's party wall and along the corridor wall. */
    shelvesBack: { u0: 0.72, u1: 3.05, depth: 0.55 },
    shelvesSide: { v0: 4.62, depth: 0.55 },
    island: { u0: 1.40, u1: 2.55, v0: 4.80, v1: 5.32, h: 0.92 },
    /** What the two closet runs hold, bay by bay. */
    closetBays: { back: ['hang', 'shelves', 'hang'] as ('hang' | 'shelves')[], side: ['shelves', 'hang'] as ('hang' | 'shelves')[] },
    /** The bronze-mirror pilasters framing the closet opening. */
    pilasters: [{ v0: 3.30, v1: 3.56 }, { v0: 6.14, v1: S.v1 }],
    roomU0: 3.30,
    uc,
    bed: {
      frame: { half: 1.05, v0: S.v1 - 2.42, v1: S.v1 - 0.22, h: 0.36 },
      mattress: { half: 0.97, top: 0.64 },
      head: { half: 1.25, y0: 0.32, y1: 1.38, t: 0.13 },
    },
    /** The panelled bed wall. */
    wall: { u0: 3.40, u1: S.u1 - 0.10, proud: 0.06, panel: 0.62 },
    stands: [-1, 1].map((s) => ({ uc: uc + s * 1.55, w: 0.52, d: 0.44, h: 0.58 })),
    sconces: [-1, 1].map((s) => uc + s * 1.42),
    roundel: { u: uc, y: 2.06, r: 0.42 },
    rug: { u0: 3.60, u1: 7.02, v0: 0.95, v1: 5.30 },
    coffee: { u: 5.42, v: 2.58, r: 0.50, h: 0.40 },
    sofa: { u: 5.42, v: 2.58, r0: 0.92, r1: 1.72, half: 0.70 },
    chair: { u: 6.52, v: 3.32 },
    side: { u: 4.30, v: 2.86, r: 0.20, h: 0.55 },
    chandelier: { u: 5.40, v: 3.35, y: 2.42 },
    vanity: { v0: 0.55, v1: 1.95, depth: 0.50, top: 0.76 },
    /** The bronze-mirror pilaster beside the vanity (left out where the closet's own stands there). */
    vanityPilaster: true,
    mirror: { v: 1.25, y: 1.58, r: 0.46 },
    stool: { u: 3.98, v: 1.25 },
    vase: { u: 6.95, v: 0.42 },
    window: { v0: S.v0, v1: S.v1, pocket: 0.26 },
    view: { from: [7.0, 1.6, 1.3] as [number, number, number], to: [3.2, 1.1, 5.4] as [number, number, number] },
  }
})()
export type JacuzziLayout = typeof JL

/**
 * 9.00 × 4.40 (2-33) — the same room, set out along a longer, narrower bay. The entry keeps the
 * bathroom (now 3.00 × 2.00) beside the walk-in closet; the closet keeps both lit runs and its
 * island, shortened to fit; the bed stands on the same party wall, the vanity on the bathroom wall,
 * and the sofa group, tub chair and side table follow beyond the bed, towards the glass.
 */
export const J33: JacuzziLayout = (() => {
  const depth = 9.0
  const width = 4.4
  const S = { u0: 0.15, u1: depth - 0.18, v0: 0.10, v1: width - 0.10, ceiling: 3.05, tray: 2.92, skirt: 0.08 }
  const uc = 5.15
  const table = { u: 7.30, v: 1.95 }
  return {
    ...JL,
    key: 'narrow', depth, width, S,
    door: { v0: 2.35, v1: 3.35, h: 2.40 },
    bath: { u0: S.u0, u1: 3.15, v0: S.v0, v1: 2.10 },
    closet: { u0: S.u0, u1: 3.30, v0: 2.25, v1: S.v1, ceiling: 2.92 },
    shelvesSide: { v0: 3.45, depth: 0.55 },
    island: { u0: 1.75, u1: 2.70, v0: 3.00, v1: 3.46, h: 0.92 },
    closetBays: { back: ['hang', 'shelves', 'hang'], side: ['shelves'] },
    pilasters: [{ v0: 2.25, v1: 2.51 }, { v0: S.v1 - 0.26, v1: S.v1 }],
    uc,
    bed: {
      frame: { half: 1.05, v0: S.v1 - 2.42, v1: S.v1 - 0.22, h: 0.36 },
      mattress: { half: 0.97, top: 0.64 },
      head: { half: 1.25, y0: 0.32, y1: 1.38, t: 0.13 },
    },
    wall: { u0: 3.40, u1: uc + 1.82, proud: 0.06, panel: 0.62 },
    stands: [-1, 1].map((s) => ({ uc: uc + s * 1.55, w: 0.52, d: 0.44, h: 0.58 })),
    sconces: [-1, 1].map((s) => uc + s * 1.42),
    roundel: { u: uc, y: 2.06, r: 0.42 },
    rug: { u0: 3.95, u1: 8.40, v0: 0.42, v1: 3.62 },
    coffee: { ...table, r: 0.50, h: 0.40 },
    sofa: { ...table, r0: 0.92, r1: 1.72, half: 0.70 },
    chair: { u: 8.15, v: 3.20 },
    side: { u: 6.62, v: 2.66, r: 0.20, h: 0.55 },
    chandelier: { u: table.u, v: 2.65, y: 2.42 },
    vanityPilaster: false,
    vase: { u: 8.52, v: 4.00 },
    window: { v0: S.v0, v1: S.v1, pocket: 0.26 },
    view: { from: [8.45, 1.6, 0.55], to: [3.3, 1.1, 3.7] },
  }
})()

/** Every Premium Room with Jacuzzi, fitted to the approved design. */
export const JACUZZI_ROOMS: { id: string; layout: JacuzziLayout }[] = [
  { id: '2-33', layout: J33 },
  { id: '3-05', layout: JL },
  { id: '3-06', layout: JL },
]
