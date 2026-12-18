/*
 * Terranova Hotel — the jacuzzi bathrooms, measured setting-out. Plain data, no three.js.
 *
 * WHICH ROOMS. Every key the programme allocates a jacuzzi to, and no other:
 *
 *      Premium Room with Jacuzzi    2-33 (the 'narrow' bay), 3-05 and 3-06 (the 'wing' bay)
 *      Luxury Suite with Jacuzzi    2-11, 2-37, 3-10, 3-11, 4-03, 4-04, 4-05, 4-08, 5-01, 5-04, 6-02
 *
 * Both categories reserved the bathroom's space when their bedrooms were fitted (walls, a door
 * opening, nothing inside). Nothing here moves a wall: each bathroom is set out inside exactly the
 * outline its shell already built.
 *
 * DESIGN, by category — each in its bedroom's own language:
 *
 *   Premium with Jacuzzi ('taupe')  the bedroom is taupe, cream and brushed brass. Walls in book-
 *        matched warm-grey marble with soft white veining, a honed darker floor in large format,
 *        smoked-oak floating vanity, brushed-brass fittings, a backlit mirror. A 1.6–1.75 m drop-in
 *        whirlpool in an alcove at the back, the shower beside it behind one frameless screen.
 *   Luxury Suite with Jacuzzi ('classic')  the bedroom is French classical in cream and gilt.
 *        Calacatta Oro to floor and walls with an Emperador border and a dado listello, a cream
 *        lacquer panelled vanity with undermounted basins and cross-handle taps, a gilt-framed
 *        mirror between shaded sconces, polished-gold fittings. A 1.7–1.9 m whirlpool in a
 *        panelled marble surround, under a lit bulkhead.
 *
 * Every bathroom has: the whirlpool (jets, headrests, a deck filler, hand shower, a touch panel and
 * underwater light), a walk-in shower (rain head, thermostat, hand shower, a lit niche, a linear
 * drain), a vanity, a wall-hung WC with a health faucet, a heated towel rail, robe hooks, a lit
 * ceiling with an extract grille. Clear routes stay clear: nothing stands in a door's swing.
 *
 * THE BATH FRAME. Each bathroom is set out in a frame of its own:
 *   x   from the bathroom's back wall (x = 0) to the wall its door is in (x = X)
 *   z   across, from its side wall (z = 0) towards the far side (a wall, or the façade's curve)
 * A wall is named 'x0' (the back), 'X' (the door wall), 'z0' (the side) or 'Z' (the far side, only
 * where it is straight); positions along a wall are its z (x0, X) or its x (z0, Z).
 */

export type BWall = 'x0' | 'X' | 'z0' | 'Z'
export type BathStyle = 'taupe' | 'classic'

export interface JBathSpec {
  key: string
  style: BathStyle
  /** Back wall → door wall. */
  X: number
  /** The far side, where it is a straight wall ('Z' fixtures stand on it). */
  Z: number
  /** The floor's outline in the bath frame (the shell's own, so the stone meets its walls). */
  outline: [number, number][]
  H: number
  door: { z0: number; z1: number; h: number; hinge: 'z0' | 'z1' }
  /** The whirlpool, along a wall: its deck from a0 to a1, `depth` out from the wall. */
  tub: { wall: BWall; a0: number; a1: number; depth: number; head: 'a0' | 'a1' | 'both'; basin?: number }
  /** The shower: against the back wall, glazed on its x1 face; the door at its z0 or z1 end. */
  shower: { x1: number; z0: number; z1: number; door: 'z0' | 'z1'; bench?: boolean }
  /** A full-height marble wall between the tub's end and the shower, where they meet. */
  partition?: { x0: number; x1: number; z0: number; z1: number }
  vanity: { wall: BWall; a0: number; a1: number; depth: number; basins: 1 | 2 }
  wc: { wall: BWall; a: number }
  towel: { wall: BWall; a: number }
  robe: { wall: BWall; a: number }
  /** Where the room's one bathroom lamp hangs. */
  lamp: [x: number, y: number, z: number]
}

const rect = (X: number, Z: number): [number, number][] => [[0, 0], [X, 0], [X, Z], [0, Z]]

/* ---------- the Premium Rooms with Jacuzzi ---------- */

/*
 * Their bathroom is entered from the walk-in closet (the door wall is v = bath.v1) and backs onto
 * the party wall (v = v0). The frame is turned so x runs v0 → v1 and z runs from the wall to the
 * bedroom (u = bath.u1) back to the corridor (u = u0): room u = bath.u1 − z, v = bath.v0 + x.
 */

/** 3-05 and 3-06: 3.05 × 3.00. */
const WING: JBathSpec = {
  key: 'jwing', style: 'taupe', X: 3.05, Z: 3.0, outline: rect(3.05, 3.0), H: 2.62,
  door: { z0: 1.15, z1: 1.95, h: 2.2, hinge: 'z0' },
  tub: { wall: 'x0', a0: 0, a1: 1.75, depth: 0.85, head: 'a0' },
  partition: { x0: 0, x1: 1.22, z0: 1.75, z1: 1.85 },
  shower: { x1: 1.22, z0: 1.85, z1: 3.0, door: 'z0' },
  vanity: { wall: 'z0', a0: 1.0, a1: 2.38, depth: 0.52, basins: 1 },
  wc: { wall: 'Z', a: 1.95 },
  towel: { wall: 'X', a: 2.5 },
  robe: { wall: 'X', a: 0.62 },
  lamp: [1.7, 2.05, 1.5],
}

/** 2-33: 2.00 × 3.00. */
const NARROW: JBathSpec = {
  key: 'jnarrow', style: 'taupe', X: 2.0, Z: 3.0, outline: rect(2.0, 3.0), H: 2.62,
  door: { z0: 1.15, z1: 1.95, h: 2.2, hinge: 'z0' },
  tub: { wall: 'x0', a0: 0, a1: 1.6, depth: 0.8, head: 'a0' },
  partition: { x0: 0, x1: 1.1, z0: 1.6, z1: 1.7 },
  shower: { x1: 1.1, z0: 1.7, z1: 3.0, door: 'z0' },
  vanity: { wall: 'z0', a0: 0.86, a1: 1.8, depth: 0.48, basins: 1 },
  wc: { wall: 'Z', a: 1.55 },
  towel: { wall: 'X', a: 0.55 },
  robe: { wall: 'X', a: 2.5 },
  lamp: [1.2, 2.05, 1.5],
}

export const PREMIUM_J_BATHS: Record<string, JBathSpec> = { wing: WING, narrow: NARROW }

/* ---------- the Luxury Suites with Jacuzzi ---------- */

/*
 * Their bathroom block stands at the corridor end of the suite; its door is in the block's front
 * wall (u = bath.u1). The frame is a plain translation: x = u − bath.u0, z = v − bath.v0.
 */

/** 2-11: 4.05 × 3.85, the door central on the front wall. */
const WEST: JBathSpec = {
  key: 'lwest', style: 'classic', X: 4.05, Z: 3.85, outline: rect(4.05, 3.85), H: 2.62,
  door: { z0: 1.45, z1: 2.4, h: 2.45, hinge: 'z1' },
  tub: { wall: 'x0', a0: 1.35, a1: 3.85, depth: 0.95, head: 'both', basin: 1.9 },
  partition: { x0: 0, x1: 1.35, z0: 1.25, z1: 1.35 },
  shower: { x1: 1.35, z0: 0, z1: 1.25, door: 'z1' },
  vanity: { wall: 'z0', a0: 1.55, a1: 3.55, depth: 0.58, basins: 2 },
  wc: { wall: 'Z', a: 1.85 },
  towel: { wall: 'X', a: 0.9 },
  robe: { wall: 'X', a: 3.25 },
  lamp: [2.1, 2.05, 1.9],
}

/** 2-37: 3.17 × 3.02. */
const FRONT: JBathSpec = {
  key: 'lfront', style: 'classic', X: 3.17, Z: 3.02, outline: rect(3.17, 3.02), H: 2.62,
  door: { z0: 0.8, z1: 1.75, h: 2.45, hinge: 'z0' },
  tub: { wall: 'x0', a0: 1.32, a1: 3.02, depth: 0.85, head: 'a1' },
  partition: { x0: 0, x1: 1.2, z0: 1.22, z1: 1.32 },
  shower: { x1: 1.2, z0: 0, z1: 1.22, door: 'z1' },
  vanity: { wall: 'Z', a0: 1.0, a1: 2.42, depth: 0.55, basins: 1 },
  wc: { wall: 'z0', a: 1.75 },
  towel: { wall: 'X', a: 2.4 },
  robe: { wall: 'X', a: 0.38 },
  lamp: [1.6, 2.05, 1.5],
}

/** 4-03, the sky suite: 4.05 × 2.69, long and narrow. */
const SKY: JBathSpec = {
  key: 'lsky', style: 'classic', X: 4.05, Z: 2.69, outline: rect(4.05, 2.69), H: 2.62,
  door: { z0: 0.66, z1: 1.61, h: 2.45, hinge: 'z0' },
  tub: { wall: 'Z', a0: 0, a1: 1.8, depth: 0.85, head: 'a0' },
  partition: { x0: 0, x1: 1.2, z0: 1.74, z1: 1.84 },
  shower: { x1: 1.2, z0: 0, z1: 1.74, door: 'z1' },
  vanity: { wall: 'Z', a0: 1.98, a1: 3.78, depth: 0.55, basins: 2 },
  wc: { wall: 'z0', a: 1.75 },
  towel: { wall: 'X', a: 2.2 },
  robe: { wall: 'X', a: 0.33 },
  lamp: [2.0, 2.05, 1.35],
}

/** The tower suites (3-10, 3-11, 4-08, 5-04): 2.85 deep, the far side the tower's gentle curve. */
const TOWER: JBathSpec = {
  key: 'ltower', style: 'classic', X: 2.85, Z: 3.22, outline: [], H: 2.62,
  door: { z0: 0.3, z1: 1.25, h: 2.45, hinge: 'z0' },
  shower: { x1: 1.1, z0: 0, z1: 1.35, door: 'z1' },
  partition: { x0: 0, x1: 1.1, z0: 1.35, z1: 1.45 },
  tub: { wall: 'x0', a0: 1.45, a1: 3.22, depth: 0.85, head: 'a1', basin: 1.7 },
  vanity: { wall: 'Z', a0: 1.05, a1: 2.45, depth: 0.52, basins: 1 },
  wc: { wall: 'X', a: 2.05 },
  towel: { wall: 'z0', a: 1.6 },
  robe: { wall: 'z0', a: 2.25 },
  lamp: [1.5, 2.05, 1.6],
}

/** 6-02, the penthouse: 2.85 deep and 5.8 long. */
const PENTHOUSE: JBathSpec = {
  key: 'lpent', style: 'classic', X: 2.85, Z: 5.82, outline: [], H: 2.62,
  door: { z0: 0.3, z1: 1.25, h: 2.45, hinge: 'z0' },
  shower: { x1: 1.25, z0: 0, z1: 1.6, door: 'z1', bench: true },
  partition: { x0: 0, x1: 1.25, z0: 1.6, z1: 1.7 },
  tub: { wall: 'x0', a0: 1.7, a1: 3.6, depth: 0.95, head: 'both' },
  vanity: { wall: 'X', a0: 2.0, a1: 3.8, depth: 0.58, basins: 2 },
  wc: { wall: 'Z', a: 1.45 },
  towel: { wall: 'x0', a: 4.45 },
  robe: { wall: 'X', a: 4.55 },
  lamp: [1.5, 2.05, 2.9],
}

/** 4-04, the drum's west half: the far side cuts in steeply towards the back wall. */
const DRUM_W: JBathSpec = {
  key: 'ldrumw', style: 'classic', X: 2.85, Z: 2.34, outline: [], H: 2.62,
  door: { z0: 0.3, z1: 1.25, h: 2.45, hinge: 'z0' },
  tub: { wall: 'z0', a0: 0, a1: 1.6, depth: 0.8, head: 'a0' },
  partition: { x0: 0, x1: 1.1, z0: 0.8, z1: 0.9 },
  shower: { x1: 1.1, z0: 0.9, z1: 2.3, door: 'z0' },
  vanity: { wall: 'X', a0: 1.45, a1: 2.55, depth: 0.52, basins: 1 },
  wc: { wall: 'X', a: 3.05 },
  towel: { wall: 'z0', a: 1.9 },
  robe: { wall: 'z0', a: 2.5 },
  lamp: [1.6, 2.05, 1.7],
}

/** 4-05, the drum's east half. */
const DRUM_E: JBathSpec = {
  key: 'ldrume', style: 'classic', X: 2.85, Z: 3.14, outline: [], H: 2.62,
  door: { z0: 0.3, z1: 1.25, h: 2.45, hinge: 'z0' },
  shower: { x1: 1.15, z0: 0, z1: 1.25, door: 'z1' },
  partition: { x0: 0, x1: 1.15, z0: 1.25, z1: 1.35 },
  tub: { wall: 'x0', a0: 1.35, a1: 3.05, depth: 0.85, head: 'a1' },
  vanity: { wall: 'X', a0: 1.55, a1: 3.15, depth: 0.55, basins: 2 },
  wc: { wall: 'X', a: 3.72 },
  towel: { wall: 'z0', a: 1.6 },
  robe: { wall: 'z0', a: 2.45 },
  lamp: [1.6, 2.05, 2.0],
}

/** 5-01, the presidential suite. */
const PRESIDENTIAL: JBathSpec = {
  key: 'lpres', style: 'classic', X: 2.85, Z: 3.94, outline: [], H: 2.62,
  door: { z0: 1.15, z1: 2.1, h: 2.45, hinge: 'z0' },
  shower: { x1: 1.3, z0: 0, z1: 1.4, door: 'z1', bench: true },
  partition: { x0: 0, x1: 1.3, z0: 1.4, z1: 1.5 },
  tub: { wall: 'x0', a0: 1.5, a1: 3.4, depth: 0.95, head: 'both' },
  vanity: { wall: 'X', a0: 2.45, a1: 4.25, depth: 0.58, basins: 2 },
  wc: { wall: 'z0', a: 2.0 },
  towel: { wall: 'X', a: 0.55 },
  robe: { wall: 'X', a: 4.72 },
  lamp: [1.5, 2.05, 2.6],
}

/** By the suite layout's key. The curved ones take their outline from the shell at build time. */
export const LUXURY_J_BATHS: Record<string, JBathSpec> = {
  west: WEST, front: FRONT, sky: SKY,
  towerWest: TOWER, towerEast: TOWER, penthouse: PENTHOUSE,
  drumWest: DRUM_W, drumEast: DRUM_E, presidentialRound: PRESIDENTIAL,
}
