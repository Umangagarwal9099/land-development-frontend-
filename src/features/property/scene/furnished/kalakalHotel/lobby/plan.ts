import { GL, LEFT, LV, MAIN, SLAB, frontZ } from '../plan'

/*
 * Terranova Hotel — the measured plan of the Grand Lobby.
 *
 * Phase 3 of the interiors: the main entrance and the grand lobby, fitted out from the client's
 * reference photograph. The brief asks for the Grand Lobby, the Lobby Lounge and the Lobby Bar to
 * read as ONE room, and for the guest lifts to belong to its architecture. So the two programme
 * spaces (../program.ts, G-24 Grand Lobby & Reception and G-25 Lobby Lounge & Bar) are fitted as a
 * single space: the wall that stood between them comes down and a colonnade of stone piers under a
 * deep head beam takes its place, so one floor, one ceiling language and one palette run through.
 *
 * No three.js here, so the layout can be read and checked on its own: every face, every clearance
 * and every piece of furniture is a number in the hotel's own frame (+x north, +z east, metres,
 * origin at the plot centre), exactly as ../plan.ts sets the shell out.
 *
 * WHAT THE SHELL GIVES (nothing here moves it)
 *
 *   the nave      the double-height hall behind the canopy: between the back wall at z = 25.0 and
 *                 the storefront at z = 33.0, from the colonnade line at x = −4.0 to the café's
 *                 party wall at x = 3.5, open to the slab soffit at +7.70. 8.0 × 7.34 m.
 *   the lifts     two guest lifts and the stair to the two basements are built into that back
 *                 wall and open straight into the hall: doors 1.30 m wide at x = ∓2.6 and the
 *                 stair's 1.10 m door between them at x = 0, all 2.43 m high (../basement.ts).
 *                 Their positions are fixed — the basements are built to them — so the back wall
 *                 is read as what it is, a lift wall, and given the finish that deserves.
 *   the south bay the ground floor of the block under the drum: x −11.90 → −4.0, from the same
 *                 back wall out to the bowed glass front at z = 34.5 and its rounded corner, under
 *                 the first floor's slab at +4.15. 3.28 m clear — low, beside a hall of 7.5 m, so
 *                 it takes the lounge and the bar, the quiet half of the room.
 *
 * HOW THE REFERENCE WAS FITTED TO IT
 *
 *   The photograph is of a room wider than it is deep: a long feature wall carrying the house's
 *   name over the reception desk, lit passages at either end of it, two matched seating groups on
 *   a pale marble floor, a cascade of lit rings between them, and trees in dark planters against
 *   stone piers. This shell is the other way about — narrow and deep — and its back wall is spoken
 *   for by the lifts. So the composition is turned a quarter: the feature wall and the reception
 *   desk stand on the long north wall, where the hall gives them the reference's own 5.2 m of
 *   panel under 7.5 m of height; the lift wall closes the view from the doors, portals in bronze
 *   either side of the stair, which is the reference's own rhythm of a panel between lit openings;
 *   the first seating group sits under the rings on the entrance axis and its pair stands through
 *   the colonnade in the lounge, so the two still read together; and the bar takes the lounge's
 *   back wall. Every piece in the photograph is here, at the size this building actually gives.
 */

/** The finished floor: 20 mm of stone over the lobby's slab. */
export const FL = GL + 0.02
/** The nave's ceiling: the second floor's slab soffit, as the shell builds it. */
export const CEIL = LV[2] - SLAB

/** The programme spaces this fit-out stands in for; the blocking model leaves them to it. */
export const LOBBY_SPACE_IDS: ReadonlySet<string> = new Set(['G-24', 'G-25'])
/** The level it stands on (the ground floor), and the hotspot the viewer opens it by. */
export const LOBBY_LEVEL = 0
export const LOBBY_ZONE = 'amenity_entrance'

/* ---------- the walls of the room ---------- */

/** The hall: the faces of its four walls, in the shell's own frame. */
export const H = {
  /** The lift wall's face (the back wall's lobby side, as the shell builds it). */
  back: 25.0,
  /** The storefront's glass line. */
  front: MAIN.front,
  /** The colonnade line, which was the wall between the hall and the bay. */
  south: -4.0,
  /**
   * The café's party wall. Its lobby face is set at 3.40 and not further in: the north guest
   * lift's opening reaches x = 3.25, and its architrave has to land between the two.
   */
  north: 3.40,
  northWall: 3.5,
}

/** The lounge and bar bay under the drum. */
export const B = {
  /** The podium's south face, and the lining inside it. */
  south: LEFT.x0 + 0.06,
  /** It shares the hall's back wall and colonnade line. */
  back: H.back,
  north: H.south,
  /** The bowed front of the block under the drum, and where its corner starts to turn. */
  front: LEFT.front - 0.06,
  cornerFrom: LEFT.x0 + LEFT.r,
  /** The first floor's slab over it, its soffit, and the false ceiling under that. */
  slab: LV[1],
  soffit: LV[1] - SLAB,
  ceiling: 3.45,
  /** The coffers recessed into that ceiling. */
  coffer: 0.17,
}

/** The bay's front, inside the glass, at x (the rounded south-east corner included). */
export const bayFrontZ = (x: number) => frontZ(x) - 0.06

/** The colonnade between them: two piers and the 5.10 m opening they frame. */
export const COL = {
  /** The piers: 0.76 m across the line, 1.45 and 1.45 m deep. */
  x0: H.south - 0.38,
  x1: H.south + 0.38,
  piers: [
    { z0: H.back, z1: 26.45 },
    { z0: 31.55, z1: H.front },
  ],
  /** The opening between them. */
  open: { z0: 26.45, z1: 31.55 },
  /** The head beam over it: the first floor's slab edge, finished. */
  head: B.ceiling,
  top: B.slab,
  /** The gallery rail on top of it, where the first floor looks into the void. */
  rail: 1.10,
}

/* ---------- the lift wall ---------- */

/**
 * The guest lifts and the basement stair, as the shell and the basements built them: the openings
 * in the back wall, their width and their head. Nothing here moves them.
 */
export const LIFTS = {
  doors: [-2.6, 2.6],
  doorW: 1.30,
  stair: 0.0,
  stairW: 1.10,
  head: GL + 2.43,
  /** The bronze architrave round each opening, and how far it stands proud of the wall. */
  frame: { w: 0.12, top: 2.86, proud: 0.055 },
  /** The wall's own courses: the stone field, the lit fascia over it, the fluted band above. */
  field: 3.10,
  fascia: 3.34,
  /** The shadow gap at the ceiling, lit. */
  coveFrom: CEIL - 0.22,
  /** The call panels and the floor indicators over the doors. */
  callAt: 1.12,
  indicator: 2.98,
}

/* ---------- the reception ---------- */

/** The feature wall on the north side, the house's name on it, and the desk in front. */
export const RECEPTION = {
  /** The book-matched stone panel: 5.2 m of it, standing 60 mm proud in a bronze reveal. */
  panel: { z0: 26.40, z1: 31.60, top: 6.60, proud: 0.06 },
  /** The fluted walnut either side of it, full height. */
  fluting: [{ z0: H.back, z1: 26.40 }, { z0: 31.60, z1: H.front }],
  /** The name and the monogram over the desk, in lit channel letters. */
  name: { z: 29.0, baseline: 3.62, cap: 0.40, depth: 0.05 },
  mark: { z: 29.0, y: 5.00, size: 0.92 },
  /** The desk: 4.70 m of stone, the staff side of it 1.0 m clear of the wall. */
  desk: { x0: 1.60, x1: 2.32, z0: 26.80, z1: 31.50, top: 1.10, plinth: 0.14 },
  /** The working counter behind it, and the credenza against the wall. */
  counter: { x0: 2.32, x1: 2.78, top: 0.76 },
  credenza: { x0: 3.00, x1: H.north, z0: 27.20, z1: 31.10, top: 0.92 },
}

/* ---------- what stands on the floor ---------- */

/** The hall's seating group, under the rings, on the entrance axis. */
export const GROUP = {
  rug: { x0: -3.90, x1: -0.30, z0: 27.90, z1: 31.30 },
  sofa: { x: -3.30, z: 29.60, len: 2.60, facing: 1 as const },
  chairs: [{ x: -1.00, z: 28.95 }, { x: -1.00, z: 30.30 }],
  table: { x: -2.25, z: 29.62, r: 0.58, h: 0.34 },
  side: [{ x: -3.35, z: 27.95 }, { x: -3.35, z: 31.25 }],
}

/** The cascade of lit rings over it: radius, how high it hangs, and how far it is tipped. */
export const RINGS = {
  at: { x: -1.60, z: 29.60 },
  top: CEIL - 0.06,
  rings: [
    { r: 1.72, y: 6.15, tilt: 0.00 },
    { r: 1.38, y: 5.52, tilt: 0.05 },
    { r: 1.06, y: 4.94, tilt: -0.04 },
    { r: 0.78, y: 4.44, tilt: 0.06 },
    { r: 0.52, y: 4.04, tilt: 0.00 },
  ],
}

/** The hall's ceiling: a lower perimeter soffit, the field recessed into it, and the slots in it. */
export const CEILING = {
  soffit: 7.25,
  field: { x0: -3.10, x1: 2.44, z0: 25.90, z1: 32.10 },
  /** The two light slots running front to back in the soffit. */
  slots: [{ x: -3.58, z0: 26.20, z1: 31.90 }, { x: 2.96, z0: 26.20, z1: 31.90 }],
}

/** The directory, etched in bronze on the fluted panel between the desk and the doors. */
export const DIRECTORY = { x: 3.355, z: 32.30, w: 0.52, y0: 1.30, y1: 2.02 }

/** The entrance: the threshold band inside the doors and the planters either side of them. */
export const ENTRY = {
  band: { z0: 32.30, z1: H.front, inset: 0.0 },
  planters: [{ x: -2.55, z: 32.25 }, { x: 2.15, z: 32.25 }],
}

/** Trees in dark planters, as the reference stands them against its piers. */
export const TREES = [
  { x: -3.12, z: 25.95, h: 3.30 },
  { x: -3.12, z: 32.40, h: 3.10 },
  { x: 2.85, z: 26.10, h: 2.90 },
  { x: -5.05, z: 33.85, h: 2.70 },
  { x: -10.95, z: 31.70, h: 2.60 },
]


/* ---------- the lounge and the bar ---------- */

/** The bar along the bay's back wall: back fitting, working aisle, counter and stools. */
export const BAR = {
  x0: -10.90,
  x1: -6.20,
  back: { z0: B.back, z1: B.back + 0.58, top: 2.55 },
  counter: { z0: 26.52, z1: 27.18, top: 1.08, nose: 0.26 },
  stools: [-10.30, -9.35, -8.40, -7.45, -6.60],
  stoolZ: 27.72,
}

/** The lounge groups in the bay: one facing the front glass, one in the turned corner. */
export const LOUNGE = {
  rug: { x0: -10.40, x1: -6.60, z0: 28.90, z1: 32.30 },
  sofa: { x: -10.00, z: 30.60, len: 2.40, facing: 1 as const },
  chairs: [{ x: -7.25, z: 29.95 }, { x: -7.25, z: 31.30 }],
  table: { x: -8.65, z: 30.62, r: 0.54, h: 0.33 },
  side: { x: -10.05, z: 28.95 },
  /** The pair of tub chairs and their drum table in the rounded corner. */
  corner: { table: { x: -9.70, z: 32.95, r: 0.33, h: 0.48 }, chairs: [{ x: -10.55, z: 32.45, ry: 1.04 }, { x: -9.05, z: 33.55, ry: -2.32 }] },
  /** The console against the south glass, with a lamp at each end. */
  console: { x: B.south + 0.03, z0: 27.60, z1: 30.60, depth: 0.42, top: 0.84 },
}

/** The coffers in the bay's ceiling: one over the bar, one over the lounge. */
export const COFFERS = [
  { x0: -10.95, x1: -6.15, z0: 25.60, z1: 27.60 },
  { x0: -10.95, x1: -5.20, z0: 28.60, z1: 32.60 },
]

/** The sheer and the heavy drape at the bay's glass, drawn back to the piers. */
export const DRAPES = {
  /** Along the south glass, inside the lining. */
  south: { x: B.south + 0.14, z0: 26.60, z1: 33.60 },
  pocket: 3.30,
  head: 3.26,
}

/**
 * The view the viewer opens the lobby on — the reference photograph's own composition: standing
 * in the colonnade's opening, the cascade of rings overhead, the feature wall with the house's
 * name square ahead, the desk under it and the pair of tub chairs before it.
 */
export const ENTRY_VIEW = {
  from: [-4.60, 1.55, 29.60] as [number, number, number],
  to: [3.40, 4.00, 29.35] as [number, number, number],
}
