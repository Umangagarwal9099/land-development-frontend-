import { BOW_CIRCLE, CUP, GL, LV, SLAB, cupR } from '../plan'
import { NW, RW, SF, SW, XA, XB, XC, XD, XE, XF, XG, XK, ZC, ZD, ZS, ZX } from '../program'

/*
 * Terranova Hotel — Phase 4: the ground floor's back of house and events, measured.
 *
 * Six areas from the space programme (../program.ts), fitted out, and the corridors that join them
 * to the Grand Lobby so they can be walked:
 *
 *   G-16  Administration & Accounts       x −11.9 → −3.1, z 10.4 → 15.0   8.8 × 4.6 m
 *   G-17  General Manager's cabin          x −11.9 → −3.1, z 15.0 → 19.4   8.8 × 4.4 m
 *   G-21  Guest washrooms, Ladies | Gents  x 5.4 → 9.4,    z 10.4 → 19.4   4.0 × 9.0 m
 *   G-11  Main kitchen block               x −3.5 → 14.4,  z −2.0 → 7.8    (with G-12's cold rooms)
 *   G-04  Banquet furniture & equipment    the L-shaped store off the service corridor
 *   G-01  Banquet & event hall             x −6.1 → 14.4,  z −26.0 → −2.0  20.5 × 24.0 m
 *
 * The client's revision: the pre-function foyer is the hall's own entrance zone now (its east
 * 6 m); the receiving dock, waste room and service entry are inside the kitchen block, on the
 * north service lane, behind their own doors. The routes:
 *
 *   guests   lobby lounge → a door in its back wall → core A's west bay → the south corridor
 *            (the offices off it) → the cross corridor → the north corridor (the washrooms) or
 *            the guest gallery (G-28) → the hall's entrance doors
 *   staff    the cross corridor → the kitchen; the service corridor → the store and the hall's
 *            two service doors; the kitchen → the hall's servery door
 *   goods    the north service lane → the receiving bay → the goods passage → the stores and
 *            the kitchen; waste out the other way, by the waste room's own door to the lane
 *
 * Every number below is in the hotel's frame (+x north, +z east, metres), as ../plan.ts sets out.
 */

/** Finished floor (20 mm over the slab, as in the lobby), and the slab soffit over the ground floor. */
export const FL = GL + 0.02
export const SOFFIT = LV[1] - SLAB
/** Partition walls: 150 mm, centred on the plan's lines. */
export const WT = 0.15

/* ---------- the cabins ---------- */

/*
 * Every ceiling height below is over the finished floor, and none is under 2.9 m: the level rail cuts
 * the ground floor at 2.90 m over the slab to look down into it, so a ceiling lower than that would
 * lid the room it should open.
 */
export const ADMIN = { x0: SF, x1: XC, z0: ZX, z1: ZC, ceiling: 2.95 }
export const GM = { x0: SF, x1: XC, z0: ZC, z1: ZD, ceiling: 2.95 }

/* ---------- the corridors ---------- */

/** The south corridor (G-18), the offices on its west side. */
export const SOUTH = { x0: XC, x1: XD, z0: ZX, z1: ZD }
/** The north corridor (G-20), the washrooms on its east side. */
export const NORTH = { x0: XE, x1: XF, z0: ZX, z1: ZD }
/** The cross corridor (G-15) the two corridors and the gallery all start from. */
export const CROSS = { x0: SF, x1: NW, z0: ZS, z1: ZX }
/** The guest gallery to the hall (G-28), and the staff service corridor beside it (G-10). */
export const GALLERY = { x0: XB, x1: XK, z0: -2.0, z1: ZS }
export const SERVICE = { x0: XA, x1: XB, z0: RW, z1: ZS }
/**
 * The passage through core A's west bay: from an open portal in the lounge's back wall — no door,
 * so the way on is seen from the lobby — down to a link across the core's back into the south
 * corridor's end. 2.5 m wide, and as finished as the lobby it leads from.
 */
export const PASSAGE = {
  leg: { x0: -6.6, x1: -4.1, z0: 21.6, z1: 25.0 },
  link: { x0: -6.6, x1: -1.5, z0: ZD, z1: 21.6 },
  /** The portal in the lounge's back wall, between the bar and the colonnade's first pier. */
  door: { x0: -6.05, x1: -4.5 },
  head: 2.9,
}
export const CORRIDOR_CEIL = 2.95

/* ---------- the washrooms ---------- */

export const LADIES = { x0: XF, x1: XG, z0: ZX, z1: 14.6 }
export const GENTS = { x0: XF, x1: XG, z0: 14.6, z1: ZD }
export const WC_CEIL = 2.95

/* ---------- the kitchen block ---------- */

export const KITCHEN = {
  /** The main kitchen: cooking, preparation, the pass and the wash-up. */
  main: { x0: XK, x1: XF, z0: -2.0, z1: ZS },
  /** Cold rooms (G-12): the walk-in freezer and chiller, entered from the kitchen. */
  freezer: { x0: XF, x1: XG, z0: -2.0, z1: 0.2 },
  chiller: { x0: XF, x1: XG, z0: 0.2, z1: 2.4 },
  /** The dry store, and the goods passage from the receiving bay to the kitchen. */
  dry: { x0: XF, x1: XG, z0: 2.4, z1: 6.2 },
  passage: { x0: XF, x1: XG, z0: 6.2, z1: ZS },
  /** Receiving and the waste room, on the north service lane. */
  receiving: { x0: XG, x1: NW, z0: 4.6, z1: ZS },
  waste: { x0: XG, x1: NW, z0: 2.4, z1: 4.6 },
  ceiling: 3.1,
}

/* ---------- the banquet store ---------- */

export const STORE = {
  a: { x0: -13.0, x1: XA, z0: RW, z1: -21.5 },
  b: { x0: -17.5, x1: XA, z0: -21.5, z1: -17.0 },
  door: { z0: -19.2, z1: -17.4 },
  ceiling: 3.0,
}

/* ---------- the south band: the bridal suite, the wine cellar, the staff changing rooms ---------- */

/**
 * The client's second revision: the banquet kitchen, the laundry and housekeeping make way for
 * rooms that serve the ballroom and its guests, and the staff get proper changing rooms. All four
 * open off the service corridor; the band's back is the podium's south face, 1.2 m from the
 * boundary wall, so none of them wants a window.
 */
export const BAND = { x0: SW + 0.15, x1: XA }
export const BRIDAL = { x0: SW, x1: XA, z0: -17.0, z1: -10.0, ceiling: 3.05, door: { z0: -14.2, z1: -12.6 } }
export const WINE = { x0: SW, x1: XA, z0: -10.0, z1: -4.0, ceiling: 3.0, door: { z0: -7.5, z1: -6.5 }, glass: -14.6 }
export const STAFF_L = { x0: SW, x1: XA, z0: -4.0, z1: 0.0, ceiling: 2.95, door: { z0: -2.45, z1: -1.55 } }
export const STAFF_G = { x0: SW, x1: XA, z0: 0.0, z1: 4.0, ceiling: 2.95, door: { z0: 1.55, z1: 2.45 } }

/* ---------- the café, the restaurant, the forecourt terrace ---------- */

/**
 * The Lobby Café (G-27): behind the reception's feature wall, from the restaurant's line (z 25.0)
 * out to the front — which for most of its width is the Starbucks cup, standing in its notch in
 * the façade. So the café's front is a curved wall round the cup, with the bowed glass front only
 * at its two ends: at the south end, by the lobby's doors, the café's own glass door onto the
 * forecourt.
 */
export const CAFE = { x0: 3.5, x1: NW - 0.07, z0: 25.0, ceiling: 3.2, dome: 3.48, door: { x0: 3.7, x1: 4.75 } }
/** The café's side of the wall round the cup. */
export const CUP_WALL = { x: CUP.x, z: CUP.z, r0: cupR(GL + 0.01) + 0.08, r1: cupR(GL + 0.01) + 0.24 }
/** The bowed front's line at x (the façade's glass), from the podium's own bow. */
export const bowZ = (x: number) => BOW_CIRCLE.z + Math.sqrt(Math.max(0, BOW_CIRCLE.r ** 2 - (x - BOW_CIRCLE.x) ** 2))
/** The café's front at x: the bowed glass, or the cup's wall where the cup stands in front of it. */
export function cafeFrontZ(x: number) {
  const front = x <= 3.5 ? 33.0 : bowZ(x)
  const dx = x - CUP_WALL.x
  const cup = Math.abs(dx) < CUP_WALL.r1 ? CUP_WALL.z - Math.sqrt(CUP_WALL.r1 ** 2 - dx * dx) : Infinity
  return Math.min(front - 0.06, cup)
}

/** The All-Day Restaurant (G-26): its main room, and the annex of buffet and live cooking. */
export const RESTAURANT = {
  main: { x0: 3.9, x1: NW - 0.07, z0: ZD, z1: 25.0 },
  annex: { x0: XG, x1: NW - 0.07, z0: ZC, z1: ZD },
  ceiling: 3.2,
}

/** The forecourt terrace: under the canopy, south of the entrance's path, before the lounge's glass. */
export const TERRACE = { x0: -10.3, x1: -3.7, z0: 35.0, z1: 40.5, column: { x: -7.0, z: 39.44 } }

/* ---------- core B, the staff cafeteria, the risers / pantry / staff WC ---------- */

/** Core B's two guest lifts, opening south onto the cross corridor, ground to the fourth floor. */
export const CORE_B = {
  face: ZX - WT / 2,
  lifts: [10.75, 12.95],
  floors: [{ level: 1, y: LV[1], name: '1' }, { level: 2, y: LV[2], name: '2' }, { level: 3, y: LV[3], name: '3' }, { level: 4, y: LV[4], name: '4' }],
  /** The lift lobby on each floor above, before the doors. */
  lobby: { x0: XG + 0.1, x1: NW - 0.1, z0: 8.4, z1: ZX - WT / 2 },
}

/** The staff cafeteria and rest room (G-09), at the corridor's end by the staff changing rooms. */
export const CANTEEN = { x0: SW, x1: XA, z0: 4.0, z1: ZS, door: { z0: 5.4, z1: 6.4 }, ceiling: 2.95 }

/** G-19 between the corridors: two risers, the floor pantry, the staff WC. */
export const SERVICES = {
  x0: XD, x1: XE,
  risers: [{ z0: ZX, z1: 11.4, name: 'Electrical riser' }, { z0: 11.4, z1: 12.4, name: 'Plumbing & HVAC riser' }],
  pantry: { z0: 12.4, z1: 15.6, door: { z0: 13.3, z1: 14.2 } },
  wc: { z0: 15.6, z1: ZD, door: { z0: 17.9, z1: 18.8 } },
}

/**
 * Core A's main stair (G-23), in the bay west of the lounge passage: a dog-leg from the ground to
 * the sixth floor, entered from the passage's west wall just inside the lounge's portal. Its
 * landings are at the passage end (+z), its half landings against the offices (−z).
 */
export const MAIN_STAIR = { x0: -9.775, x1: -6.675, z0: 19.6, z1: 24.75, door: { z0: 23.75, z1: 24.65 } }

/** G-19's doorways, as corridor wall openings: the risers and the WC off the south corridor, the pantry off the north. */
export const SERVICES_DOORS: { south: [number, number, number][]; north: [number, number, number][] } = {
  south: [[10.55, 11.3, 2.2], [11.55, 12.3, 2.2], [SERVICES.wc.door.z0, SERVICES.wc.door.z1, 2.29]],
  north: [[SERVICES.pantry.door.z0, SERVICES.pantry.door.z1, 2.29]],
}

/* ---------- the banquet hall ---------- */

export const HALL = {
  x0: XB, x1: NW, z0: RW, z1: -2.0,
  /** The former pre-function foyer: the hall's entrance zone. */
  entrance: -8.0,
  /** The ceiling field, and the coffers recessed into it up to the slab's soffit (3.53 m over the floor). */
  ceiling: 3.2,
  coffer: 3.5,
  coffersX: [[-5.3, -1.1], [-0.5, 3.7], [4.3, 8.5]] as [number, number][],
  coffersZ: [[-25.3, -21.5], [-20.9, -17.1], [-16.5, -12.7], [-12.1, -8.3]] as [number, number][],
  /** The stage on the north wall, the dance floor before it. */
  stage: { x0: 10.9, x1: NW - 0.15, z0: -19.5, z1: -10.5, h: 0.6 },
  dance: { x0: 7.0, x1: 10.9, z0: -18.5, z1: -11.5 },
  /** Round tables of ten, 1.8 m across. */
  tables: [
    ...[-23.4, -20.2, -17.0, -13.8, -10.6].flatMap((z) => [-3.2, 0.0, 3.2].map((x) => ({ x, z }))),
    { x: 6.2, z: -23.4 }, { x: 6.2, z: -20.2 }, { x: 9.4, z: -23.4 },
  ],
  tableR: 0.9,
  /** The doors: the guests' pair from the gallery, the servery's from the kitchen, the two from the service corridor. */
  guestDoor: { x0: -5.75, x1: -3.85 },
  kitchenDoor: { x0: 3.6, x1: 5.0 },
  serviceDoors: [-20.4, -13.4],
  /** The buffet and beverage counters along the kitchen side of the entrance zone. */
  buffet: { x0: 5.8, x1: 13.9, z0: -2.85 },
}

/** Kitchen pieces that the plan keeps clear of the doors (for the record: x north, z east). */
export const KDOORS = {
  /** From the cross corridor (staff), and to the hall. */
  staff: { x0: -1.2, x1: -0.1 },
  /** Into the freezer and the chiller, in the kitchen's north wall. */
  freezer: { z0: -1.5, z1: -0.6 },
  chiller: { z0: 0.9, z1: 1.8 },
  /** Into the goods passage. */
  goods: { z0: 6.5, z1: 7.5 },
}

/** The programme spaces this fit-out stands in for, on the ground floor: the blocking leaves them to it. */
export const GROUND_SPACE_IDS: ReadonlySet<string> = new Set(['G-01', 'G-23', 'G-04', 'G-05', 'G-06', 'G-07', 'G-08', 'G-09', 'G-19', 'G-22', 'G-26', 'G-27', 'G-10', 'G-11', 'G-12', 'G-15', 'G-16', 'G-17', 'G-18', 'G-20', 'G-21', 'G-28'])
