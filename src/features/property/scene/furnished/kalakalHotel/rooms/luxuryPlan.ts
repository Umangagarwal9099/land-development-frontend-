import { BACK_BLOCK, DRUM, superellipse } from '../plan'
import { LEVELS, type Rect } from '../program'

/*
 * Terranova Hotel — the Luxury Suite with Jacuzzi, measured plan (bedroom phase). Plain data.
 *
 * WHICH ROOMS. The programme has eleven 'suiteJ' keys, in five kinds of shell:
 *
 *      2-11              second floor, west end: 11.50 × 9.00, glass onto the pool deck
 *      2-37              second floor, south-east front corner, cut by the bowed façade
 *      3-10, 3-11, 4-08,
 *      5-04, 6-02        the tower block's rounded plan (6-02 the penthouse)
 *      4-04, 4-05, 5-01  the drum's circle (5-01 the presidential suite, the whole floor)
 *      4-03              the sky suite under the rising glass shell
 *
 * The master room is 2-11: a big rectangle with a wall of glass at one end, as the reference is.
 *
 * THE REFERENCE (client's photograph), read element by element:
 *
 *   room        long and very tall; the bed against the left long wall, the glass across the far
 *               end, a commode on the right wall towards the glass
 *   ceiling     a deep cornice with a carved acanthus frieze and dentils; a recessed round dome,
 *               lit round its rim, its border carved with rinceaux, a carved medallion at its
 *               crown; a few downlights in the field
 *   chandelier  a large crystal chandelier of tiers of candle arms in a waterfall of drops
 *   walls       ivory boiserie: fluted, arabesque-carved pilasters with leafy capitals, moulded
 *               panels with carved corners, a dado rail, a tall skirting
 *   bed         king, a tall camel-backed headboard deep-buttoned in ivory velvet within a carved
 *               gilt frame, turned gilt posts with finials and a carved crest; ivory bedding with a
 *               gold-embroidered border, a gold runner falling down both sides, many shams; a long
 *               deep-buttoned bench on carved gilt cabriole legs at its foot
 *   case goods  black lacquer nightstands and commode, carved gilt mounts; porcelain urn lamps
 *               with pleated ivory shades
 *   pictures    a large old master in a carved gilt frame between candle sconces; a portrait over
 *               a console towards the glass
 *   glass       tall arched French windows and door, each dressed in champagne silk swags with
 *               tails, full drapes tied back and pooled; a stone balustrade and trees beyond
 *   seating     two ivory bergères, one with its ottoman, round a carved gilt pedestal table
 *   floor       dark walnut herringbone; a large ivory-and-gold Tabriz under the bed and the room,
 *               a second at the window seats
 *
 * THE ONE THING THE SHELL WILL NOT GIVE: the reference room is about 5.5 m high; this floor is
 * 4.0 m floor to floor. The cornice is taken as high as the slab allows (3.30 m) and the dome to
 * 3.50 m; everything else is at the reference's proportions.
 *
 * LOCAL FRAME: u from the corridor wall (z −17.0) to the glass (z −26.0), v across from the
 * service-corridor wall (x −6.1) to the deluxe band's party wall (x +5.4).
 */

export const LUXURY_SPACES: { id: string; level: number; y: number; rect: Rect }[] = LEVELS.flatMap((lv) =>
  lv.spaces.filter((s) => s.cat === 'suiteJ').map((s) => ({ id: s.id, level: lv.level, y: lv.y, rect: s.rects[0] })),
)

export const luxuryMeshName = (id: string) => {
  const sp = LUXURY_SPACES.find((s) => s.id === id)!
  return `room_hotel_${sp.level}_suitej_${id.replace('-', '_')}`
}

export const LFLOOR_LIFT = 0.02

/** 2-11: 9.00 deep (corridor → glass) × 11.50 wide. */
export const LX = (() => {
  const depth = 9.0
  const width = 11.5
  const S = { u0: 0.15, u1: depth - 0.18, v0: 0.10, v1: width - 0.10, tray: 3.30, ceiling: 3.50, skirt: 0.20, dado: 0.88, frieze: 2.84 }
  const uc = 4.70
  return {
    key: 'west', depth, width, S, wallT: 0.15,
    door: { v0: 5.40, v1: 6.90, h: 2.62 },
    /** The jacuzzi bathroom: reserved for the next phase (walls and its door only). */
    bath: { u0: S.u0, u1: 4.20, v0: 7.55, v1: S.v1 },
    bathDoor: { v0: 9.00, v1: 9.95, h: 2.45 },
    uc,
    bed: {
      head: { half: 1.20, y0: 0.32, y1: 1.62, crest: 1.98, depth: 0.09 },
      length: 2.30,
      frame: { half: 1.06, h: 0.42 },
      mattress: { half: 0.99, top: 0.72 },
    },
    bench: { half: 0.86, v0: 2.86, v1: 3.36, h: 0.48 },
    stands: [-1, 1].map((s) => ({ uc: uc + s * 1.70, w: 0.72, d: 0.48, h: 0.70 })),
    pilasters: { v0: [2.35, 7.05], v1: [5.05, 7.75] },
    painting: { u: 1.20, y: 2.02, w: 1.10, h: 1.38 },
    sconces: [0.34, 2.02],
    console: { u0: 7.35, u1: 8.25, d: 0.40, h: 0.80 },
    smallPainting: { u: 7.80, y: 1.88, w: 0.52, h: 0.70 },
    /** The arched French windows and door in the glass wall: centre v, clear width, head height. */
    windows: [{ v: 2.85, w: 1.30, top: 2.72 }, { v: 5.75, w: 1.70, top: 2.80 }, { v: 8.65, w: 1.30, top: 2.72 }],
    chairs: [{ u: 7.72, v: 4.42 }, { u: 7.72, v: 7.08 }],
    chairFace: [5.6, 5.75] as [number, number],
    ottoman: { u: 6.98, v: 4.20 },
    table: { u: 8.02, v: 5.75, r: 0.38, h: 0.68 },
    commode: { u0: 5.55, u1: 7.25, d: 0.54, h: 0.98 },
    rug: { u0: 1.40, u1: 6.90, v0: 0.95, v1: 7.25 },
    rug2: { u0: 6.95, u1: 8.62, v0: 3.55, v1: 7.95 },
    dome: { u: 4.90, v: 5.00, r: 2.30 },
    /** The stem's foot: the bowl hangs just under it and the bottom finial clears head height. */
    chandelier: { y: 2.46 },
    view: { from: [0.55, 1.75, 7.15] as [number, number, number], to: [8.8, 1.45, 4.3] as [number, number, number] },
  }
})()
/**
 * A suite laid out round, to its shell's circle (5-01, the drum's top floor): the circle's centre
 * and the radius of the room's inner face in the local frame, the half-width of the flat bay the
 * bed stands against, where the bathroom block's front wall stands, the box the room viewer clips
 * to, and the room's lamps.
 */
export interface RoundSpec {
  c: [u: number, v: number]
  R: number
  bedHalf: number
  bf: number
  /** A room against a straight party wall on v = S.v0 (the bed on it): the drum's halves, the tower's suites. */
  party?: boolean
  /**
   * For those: the curved outer wall's inner face in the local frame, sampled finely, from the
   * party wall's far end round to the entrance wall.
   */
  outline?: [u: number, v: number][]
  box: { u0: number; u1: number; v0: number; v1: number }
  lamps: [u: number, y: number, v: number, intensity: number, distance: number, colour: string][]
}
export type LuxuryLayout = typeof LX & { round?: RoundSpec }

/* ----------------------------------------------------------------------------------------------
 * The same room, set out to another shell.
 *
 * Every other suite stands in a shell that is curved (the tower block's rounded plan, the drum's
 * circle) or cut (the bowed façade), so none of them is the clean rectangle 2-11 is. Each one is
 * therefore given the largest rectangle that fits inside its own shell — computed on a 5 cm grid
 * against the shell outlines in ../plan.ts — and the approved design is set out inside it.
 *
 * Nothing is scaled: the bed, its headboard, the bench, the nightstands, the bergères, the
 * commode and every moulding keep the sizes 2-11 has. What changes is where they stand, and how
 * many windows the glass wall carries. The suite is entered from the edge that gives the deeper
 * of the two axes, so the sequence stays: door, entry beside the reserved bathroom, then the
 * bedroom with the bed on a long wall and the glass across the far end.
 */

interface Shape {
  key: string
  depth: number
  width: number
  /** Where the shell leaves less headroom than the podium floors (the sky suite). */
  tray?: number
}

function makeLayout({ key, depth, width, tray = 3.30 }: Shape): LuxuryLayout {
  const S = {
    u0: 0.15, u1: depth - 0.18, v0: 0.10, v1: width - 0.10,
    tray, ceiling: tray + 0.20, skirt: 0.20, dado: 0.88, frieze: tray - 0.46,
  }
  const wallT = 0.15
  // The reserved jacuzzi bathroom, at the corridor end on the far side of the width.
  const bw = Math.min(3.9, Math.max(2.5, width * 0.42))
  const bd = Math.min(4.2, Math.max(2.8, depth * 0.42))
  const bath = { u0: S.u0, u1: bd, v0: S.v1 - bw, v1: S.v1 }
  const bathDoorW = Math.min(0.95, bw * 0.4)
  const bathDoorC = bath.v0 + bw * 0.42
  // The room door, in the corridor wall beside the bathroom block.
  const strip0 = S.v0
  const strip1 = bath.v0 - wallT
  const doorW = Math.min(1.5, (strip1 - strip0) * 0.6)
  const doorC = (strip0 + strip1) / 2
  // The bed's centre line: clear of the bathroom block, so its length never meets it.
  const uc = bath.u1 + wallT + 1.35
  const bedV1 = S.v0 + 0.06 + 0.1 + 2.30

  const n = Math.min(4, Math.max(1, Math.round(width / 3.3)))
  const windows = Array.from({ length: n }, (_, i) => {
    const v = S.v0 + ((S.v1 - S.v0) * (i + 0.5)) / n
    const mid = n >= 3 && i === (n - 1) / 2
    // The head must stay clear of the entablature, which starts lower where the shell is lower.
    return { v, w: mid ? 1.70 : 1.30, top: Math.min(mid ? 2.80 : 2.72, S.frieze - 0.1) }
  })

  const tv = (S.v0 + S.v1) / 2
  const spread = Math.min(1.33, (width - 2.3) / 2)
  const table = { u: S.u1 - 0.80, v: tv, r: 0.38, h: 0.68 }
  const consoleU0 = Math.max(S.u1 - 1.47, uc + 2.06 + 0.12)
  const consoleU1 = Math.min(S.u1 - 0.12, consoleU0 + 0.90)
  const console = { u0: consoleU0, u1: consoleU1, d: 0.40, h: 0.80 }
  const chairs = [{ u: S.u1 - 1.10, v: tv - spread }, { u: S.u1 - 1.10, v: tv + spread }]
  const chairFace: [number, number] = [S.u1 - 3.2, tv]
  const firstChair = chairs[0]
  const faceU = chairFace[0] - firstChair.u
  const faceV = chairFace[1] - firstChair.v
  const faceLength = Math.hypot(faceU, faceV)
  const ottoman = {
    u: firstChair.u + (faceU / faceLength) * 0.85,
    v: firstChair.v + (faceV / faceLength) * 0.85,
  }
  // The commode on the far wall, between the bathroom block and the seating.
  const cu = (bath.u1 + wallT + S.u1 - 1.6) / 2
  const commode = { u0: cu - 0.85, u1: cu + 0.85, d: 0.54, h: 0.98 }
  const pu = Math.max(1.2, bath.u1 * 0.32)
  // The dome: centred on the bedroom's own open rectangle, so it never reaches over the
  // bathroom block, which carries a lower ceiling.
  const openU0 = bath.u1 + wallT
  const domeU = (openU0 + S.u1) / 2
  const domeR = Math.min(2.3, (S.u1 - openU0) / 2 - 0.15, (S.v1 - S.v0) / 2 - 0.15)

  return {
    key, depth, width, S, wallT,
    door: { v0: doorC - doorW / 2, v1: doorC + doorW / 2, h: 2.62 },
    bath,
    bathDoor: { v0: bathDoorC - bathDoorW / 2, v1: bathDoorC + bathDoorW / 2, h: 2.45 },
    uc,
    bed: {
      head: { half: 1.20, y0: 0.32, y1: 1.62, crest: 1.98, depth: 0.09 },
      length: 2.30,
      frame: { half: 1.06, h: 0.42 },
      mattress: { half: 0.99, top: 0.72 },
    },
    bench: { half: 0.86, v0: bedV1 + 0.30, v1: bedV1 + 0.80, h: 0.48 },
    stands: [-1, 1].map((k) => ({ uc: uc + k * 1.70, w: 0.72, d: 0.48, h: 0.70 })),
    pilasters: {
      v0: [Math.max(0.5, uc - 2.35)],
      v1: [commode.u0 - 0.5, commode.u1 + 0.5],
    },
    painting: { u: pu, y: 2.02, w: 1.10, h: 1.38 },
    sconces: [pu - 0.85, pu + 0.85],
    console,
    smallPainting: {
      u: (console.u0 + console.u1) / 2, y: 1.88, w: Math.min(0.52, console.u1 - console.u0 - 0.24), h: 0.70,
    },
    windows,
    chairs,
    chairFace,
    ottoman,
    table,
    commode,
    rug: {
      u0: Math.max(0.5, uc - 3.3), u1: Math.min(S.u1 - 2.0, uc + 2.4),
      v0: Math.max(S.v0 + 0.5, 0.95), v1: Math.min(S.v1 - 0.3, 7.25),
    },
    rug2: {
      u0: S.u1 - 1.9, u1: S.u1 - 0.2,
      v0: Math.max(S.v0 + 0.1, tv - 2.2), v1: Math.min(S.v1 - 0.1, tv + 2.2),
    },
    dome: { u: domeU, v: tv, r: domeR },
    chandelier: { y: 2.46 },
    view: { from: [0.55, 1.78, doorC], to: [S.u1, 1.35, tv] },
  }
}

/**
 * 5-01, the presidential suite: the whole of the drum's top floor, so it is laid out round, to the
 * drum, not in the rectangle inside it. Its outer wall follows the circle in faceted bays of
 * boiserie, each with an arched French window onto the drum's glass; the bed stands against one
 * wider, solid bay on the south side; the entrance wall and the bathroom block stay straight
 * against the core. The dome is over the middle of the room, under the drum's own axis as near as
 * the bathroom block allows. Laid at turn 3 from (1.80, 25.00): plan x = 1.80 − v, z = 25.00 + u.
 */
function makeRound(): LuxuryLayout {
  const base = makeLayout({ key: 'presidentialRound', depth: 9.20, width: 10.80, tray: 2.80 })
  const c: [number, number] = [DRUM.z - 25.0, 1.80 - DRUM.x]
  const R = DRUM.r - 0.25
  const bedHalf = 2.30
  const bedline = c[1] - Math.sqrt(R * R - bedHalf * bedHalf)
  const S = { ...base.S, v0: bedline }
  const shift = bedline - base.S.v0
  const bath = { u0: S.u0, u1: 3.0, v0: 6.80, v1: c[1] + R }
  const bf = bath.u1 + base.wallT
  const uc = c[0]
  const table = { u: 10.30, v: c[1], r: 0.38, h: 0.68 }
  const chairs = [{ u: 10.0, v: c[1] - 1.33 }, { u: 10.0, v: c[1] + 1.33 }]
  const chairFace: [number, number] = [7.0, c[1]]
  const fu = chairFace[0] - chairs[0].u
  const fv = chairFace[1] - chairs[0].v
  const fl = Math.hypot(fu, fv)
  const commode = { u0: 9.45, u1: 11.15, d: 0.54, h: 0.98 }
  const dome = { u: 5.30, v: 5.00, r: 2.0 }
  return {
    ...base,
    S,
    bath,
    bathDoor: { v0: 7.95, v1: 8.90, h: 2.45 },
    uc,
    bench: { ...base.bench, v0: base.bench.v0 + shift, v1: base.bench.v1 + shift },
    stands: [-1, 1].map((k) => ({ uc: uc + k * 1.70, w: 0.72, d: 0.48, h: 0.70 })),
    pilasters: { v0: [], v1: [] },
    // Along the entrance wall, in plan v: the great painting left of the door, the console right.
    painting: { u: 1.35, y: 2.02, w: 1.10, h: 1.38 },
    sconces: [0.50, 2.20],
    console: { u0: 5.0, u1: 5.9, d: 0.40, h: 0.80 },
    smallPainting: { u: 5.45, y: 1.88, w: 0.52, h: 0.70 },
    // Along the bathroom block's front wall, in plan v.
    commode,
    chairs,
    chairFace,
    ottoman: { u: chairs[0].u + (fu / fl) * 0.85, v: chairs[0].v + (fv / fl) * 0.85 },
    table,
    rug: { u0: 2.0, u1: 7.2, v0: bedline + 0.55, v1: 4.4 },
    rug2: { u0: 8.5, u1: 11.0, v0: 3.4, v1: 7.4 },
    dome,
    view: { from: [0.70, 1.75, (base.door.v0 + base.door.v1) / 2], to: [11.0, 1.30, c[1]] },
    round: {
      c, R, bedHalf, bf,
      box: { u0: 0, u1: c[0] + R + 0.35, v0: c[1] - R - 0.35, v1: c[1] + R + 0.35 },
      lamps: [
        [dome.u, 2.2, dome.v, 6.5, 9.0, '#ffe6c4'],          // the crystal chandelier
        [uc, 2.2, bedline + 1.4, 4.0, 5.5, '#ffe2bc'],        // over the bed
        [table.u - 0.4, 2.3, table.v, 4.0, 6.0, '#fff0dc'],   // the far windows and the bergères
        [1.4, 2.3, 3.4, 3.0, 5.0, '#ffe4c4'],                 // the door, the painting, the console
        [bf + 1.2, 2.2, 10.3, 3.0, 5.0, '#ffe4c4'],           // the commode
        [7.2, 2.3, 9.8, 3.0, 5.5, '#fff0dc'],                 // the north windows
        [7.6, 2.3, 0.4, 3.0, 5.5, '#fff0dc'],                 // the south windows
      ],
    },
  }
}

type P2 = [number, number]

/**
 * A closed plan curve in a suite's local frame: the run of it with u ≥ u0 and v ≥ v0 (inside the
 * entrance wall and the party wall), ordered from the party wall round to the entrance wall.
 */
export function localOutline(curve: P2[], toLocal: (x: number, z: number) => P2, u0: number, v0: number): P2[] {
  const pts = curve.map(([x, z]) => toLocal(x, z))
  const n = pts.length
  const inside = pts.map(([u, v]) => u >= u0 && v >= v0)
  const s0 = inside.findIndex((k, i) => k && !inside[(i - 1 + n) % n])
  const run: P2[] = []
  for (let i = 0; i < n; i++) {
    const j = (s0 + i) % n
    if (!inside[j]) break
    run.push(pts[j])
  }
  if (Math.abs(run[0][1] - v0) > Math.abs(run[run.length - 1][1] - v0)) run.reverse()
  run[0] = [run[0][0], v0]
  run[run.length - 1] = [u0, run[run.length - 1][1]]
  return run
}

/** The drum's inner face, and the tower block's, sampled finely in plan. */
const DRUM_FACE: P2[] = Array.from({ length: 1440 }, (_, i) => {
  const a = (i / 1440) * Math.PI * 2
  return [DRUM.x + (DRUM.r - 0.25) * Math.cos(a), DRUM.z + (DRUM.r - 0.25) * Math.sin(a)]
})
export const TOWER_FACE = superellipse(BACK_BLOCK.x, BACK_BLOCK.z, BACK_BLOCK.hx - 0.3, BACK_BLOCK.hz - 0.3, 3.2, 1440) as P2[]

/**
 * A suite laid to its shell's curve: a straight party wall on v = S.v0 (the bed, the great
 * painting and the console on it), the straight entrance wall against the core with the bathroom
 * block in its far corner, and the shell's curve for the rest in windowed bays. The drum's two
 * halves (4-04, 4-05) and the tower block's suites (3-10, 3-11, 4-08, 5-04, the penthouse 6-02).
 */
function makeCurved(key: string, curve: P2[], toLocal: (x: number, z: number) => P2): LuxuryLayout {
  const base = makeLayout({ key, depth: 9.20, width: 5.80, tray: 2.80 })
  const S = base.S
  const outline = localOutline(curve, toLocal, S.u0, S.v0)
  const maxU = Math.max(...outline.map((q) => q[0]))
  const maxV = Math.max(...outline.map((q) => q[1]))
  // Where the bathroom block's front meets the curve.
  const bath = { u0: S.u0, u1: 3.0, v0: 2.60, v1: maxV }
  const bf = bath.u1 + base.wallT
  let vB = maxV
  for (let i = outline.length - 1; i > 0; i--) {
    const [ua, va] = outline[i - 1]
    const [ub, vb] = outline[i]
    if ((ua - bf) * (ub - bf) <= 0 && ua !== ub) {
      vB = va + ((bf - ua) / (ub - ua)) * (vb - va)
      break
    }
  }
  const strip1 = bath.v0 - base.wallT
  const doorW = Math.min(1.5, (strip1 - S.v0) * 0.6)
  const doorC = (S.v0 + strip1) / 2
  const uc = bf + 1.35
  const tv = Math.min(4.2, Math.max(2.6, maxV / 2 - 0.3))
  const um = Math.min(8.9, maxU - 2.0)
  const table = { u: um, v: tv, r: 0.38, h: 0.68 }
  const chairs = [{ u: um - 0.6, v: tv - 1.2 }, { u: um - 0.6, v: tv + 1.2 }]
  const chairFace: [number, number] = [um - 2.9, tv]
  const fu = chairFace[0] - chairs[0].u
  const fv = chairFace[1] - chairs[0].v
  const fl = Math.hypot(fu, fv)
  const dome = { u: 6.6, v: tv + 0.3, r: maxV > 7.5 ? 2.0 : 1.7 }
  return {
    ...base,
    bath,
    door: { v0: doorC - doorW / 2, v1: doorC + doorW / 2, h: 2.62 },
    bathDoor: { v0: 2.90, v1: 3.85, h: 2.45 },
    uc,
    stands: [-1, 1].map((k) => ({ uc: uc + k * 1.70, w: 0.72, d: 0.48, h: 0.70 })),
    pilasters: { v0: [Math.max(0.5, uc - 2.35), 9.6], v1: [] },
    painting: { u: 1.2, y: 2.02, w: 1.10, h: 1.38 },
    sconces: [0.35, 2.05],
    console: { u0: 7.0, u1: 7.9, d: 0.40, h: 0.80 },
    smallPainting: { u: 7.45, y: 1.88, w: 0.52, h: 0.70 },
    // Along the bathroom block's front wall, in v.
    commode: { u0: 4.0, u1: Math.min(5.7, vB - 0.35), d: 0.54, h: 0.98 },
    chairs,
    chairFace,
    ottoman: { u: chairs[0].u + (fu / fl) * 0.85, v: chairs[0].v + (fv / fl) * 0.85 },
    table,
    rug: { u0: 3.3, u1: 7.0, v0: 0.7, v1: Math.min(4.2, maxV - 1.0) },
    rug2: { u0: um - 1.4, u1: um + 0.6, v0: tv - 1.6, v1: tv + 1.6 },
    dome,
    // From the window end behind the table, looking back at the bed: the door stands too close to
    // the bed's side to show the room.
    view: { from: [um + 0.5, 1.75, tv + 0.4], to: [uc, 0.95, 1.1] },
    round: {
      c: [0, 0], R: 0, bedHalf: 0, bf, party: true, outline,
      box: { u0: 0, u1: maxU + 0.4, v0: 0, v1: maxV + 0.4 },
      lamps: [
        [dome.u, 2.2, dome.v, 6.0, 8.0, '#ffe6c4'],
        [uc, 2.2, 1.6, 4.0, 5.5, '#ffe2bc'],
        [table.u - 0.4, 2.3, table.v, 4.0, 6.0, '#fff0dc'],
        [1.2, 2.3, 1.3, 3.0, 5.0, '#ffe4c4'],
        [bf + 1.2, 2.2, 5.0, 3.0, 5.0, '#ffe4c4'],
        [maxU - 1.5, 2.3, maxV - 1.2, 3.0, 5.5, '#fff0dc'],
      ],
    },
  }
}

/** The shapes the other ten suites give, each the largest rectangle inside its own shell. */
export const LSHAPES = {
  front: makeLayout({ key: 'front', depth: 7.90, width: 7.20 }),
  // The tower block and the drum are 3.5 m floor to floor (BACK_BLOCK.floor, DRUM.floor), against
  // the podium's 4.0: their ceilings have to come down or the dome breaks through the slab above.
  // The tower block's suites, each from its corridor (or, on the top floor, its party) wall.
  towerWest: makeCurved('towerWest', TOWER_FACE, (x, z) => [19.4 - z, -5.3 - x]),
  towerEast: makeCurved('towerEast', TOWER_FACE, (x, z) => [19.4 - z, x + 2.7]),
  penthouse: makeCurved('penthouse', TOWER_FACE, (x, z) => [19.4 - z, -2.7 - x]),
  // The drum's two halves, each from the party wall between them (x −4.0).
  drumWest: makeCurved('drumWest', DRUM_FACE, (x, z) => [z - 25.0, -4.0 - x]),
  drumEast: makeCurved('drumEast', DRUM_FACE, (x, z) => [z - 25.0, x + 4.0]),
  presidential: makeRound(),
  sky: makeLayout({ key: 'sky', depth: 10.00, width: 6.40, tray: 3.10 }),
}

/**
 * Every Luxury Suite with Jacuzzi, with the rectangle it is built in and which way it is laid.
 * `corner` is the plan corner the room's own origin sits at, and `turn` the quarter turns that
 * take the local (u, v) frame onto the plan: local u runs from the corridor towards the glass.
 */
export const LUXURY_ROOMS: { id: string; layout: LuxuryLayout; at: [x: number, z: number]; turn: 1 | 3; axes?: [u: [number, number], v: [number, number]]; lift?: number }[] = [
  // Second floor: the master, and the south-east front corner under the drum.
  { id: '2-11', layout: LX, at: [-6.10, -17.00], turn: 1 },
  { id: '2-37', layout: LSHAPES.front, at: [-4.00, 25.00], turn: 3 },
  // The tower block, four suites of one shape, each entered from core A at z = 19.4.
  // The west ones are the east one mirrored about the corridor: `axes` give plan directions of
  // local u and v where a suite is laid mirrored (layOut turns its faces back).
  // The tower's third-level floor stands 0.4 m up, clear of the podium roof it rises through
  // (the blocking plan lifts the back shell the same).
  { id: '3-10', layout: LSHAPES.towerWest, at: [-5.30, 19.40], turn: 1, axes: [[0, -1], [-1, 0]], lift: 0.4 },
  { id: '3-11', layout: LSHAPES.towerEast, at: [-2.70, 19.40], turn: 1, lift: 0.4 },
  { id: '4-08', layout: LSHAPES.towerWest, at: [-5.30, 19.40], turn: 1, axes: [[0, -1], [-1, 0]] },
  { id: '5-04', layout: LSHAPES.towerWest, at: [-5.30, 19.40], turn: 1, axes: [[0, -1], [-1, 0]] },
  { id: '6-02', layout: LSHAPES.penthouse, at: [-2.70, 19.40], turn: 1, axes: [[0, -1], [-1, 0]] },
  // The drum, entered from core A at z = 25.
  { id: '4-04', layout: LSHAPES.drumWest, at: [-4.00, 25.00], turn: 3 },
  // 4-05 is 4-04 mirrored about their party wall (x −4.0): local v runs east from it.
  { id: '4-05', layout: LSHAPES.drumEast, at: [-4.00, 25.00], turn: 3, axes: [[0, 1], [1, 0]] },
  { id: '5-01', layout: LSHAPES.presidential, at: [1.80, 25.00], turn: 3 },
  // The sky suite, under the rising shell.
  { id: '4-03', layout: LSHAPES.sky, at: [14.40, 15.00], turn: 3 },
]

