import { LEVELS, type Rect } from '../program'

/*
 * Terranova Hotel — the Standard Room, measured plan. Plain data, no three.js, so the property
 * list can name the rooms without pulling the model in.
 *
 * WHICH ROOMS. The space programme (../program.ts) has seven 'standard' keys, 2-03 … 2-09: the
 * second floor's rear south band, x −17.5 → −8.7 (8.80 deep), z −21.5 → +7.8 cut into seven equal
 * bays (4.186 wide). The service corridor is on the north (x −8.7), the glass on the rear south
 * face (x −17.5). One design, in all seven, laid by a matrix each — nothing differs between them.
 *
 * THE REFERENCE (client's photograph), read element by element — a cool greige-and-silver room:
 *
 *   bed wall     a full-height panel of grey fabric in a slim nickel trim behind the bed, a large
 *                abstract in greys, white and silver over it in a thin silver frame; either side a
 *                tall strip of smoked mirror in nickel, then a narrow grey panel
 *   bed          a grey velvet headboard in vertical channels with rounded shoulders, a grey
 *                upholstered frame, a white duvet over the sides, a chunky grey knit throw with
 *                fringed ends laid across it on the diagonal, white Euro shams, grey textured and
 *                white pillows and a grey lumbar
 *   beside it    light-grey nightstands with reeded drawer fronts and a nickel edge; crystal-glass
 *                lamps on nickel necks with white drum shades; white flowers, a reed diffuser
 *   at the foot  a grey velvet bench in channels on slim nickel legs, a fringed grey throw over it
 *                and a small cushion on it
 *   overhead     a white tray ceiling with downlights round it, and a ring chandelier of hanging
 *                crystal drops in the middle of the room
 *   window       full height, white sheers drawn across it and glowing, grey drapes stacked at the
 *                sides from a ceiling pocket
 *   by the glass a grey velvet tub chair with a cushion, a small round nickel-and-glass table with an
 *                orchid and a candle, and an olive tree in a white planter
 *   floor        pale washed-oak planks; a large grey-and-ivory abstract rug under the bed
 *   opposite     a white lacquer dresser under a white marble top, flowers and candles on a tray,
 *                and a round bouclé pouf beside it; a tall mirror in nickel on the side wall
 *
 * A room has to work, so it also has what every room of this hotel has: an entry with a wardrobe
 * and a minibar with its fridge, a television over the dresser, and the bathroom. The bathroom is
 * not in the photograph and follows its palette: grey-veined white marble, pale grey stone, light
 * grey lacquer and polished nickel. No bathtub and no jacuzzi.
 *
 * LOCAL FRAME, as the premium rooms: u 0 → depth from the corridor wall to the glass, v 0 → width,
 * y up from the finished floor. The bed wall is the party wall at v = v1, so from the foot of the
 * bed the window is on the left — as in the photograph.
 */

export const STANDARD_FLOOR_LIFT = 0.02

/** Every standard space in the programme, in order. */
export const STANDARD_SPACES: { id: string; level: number; y: number; rect: Rect }[] = LEVELS.flatMap((lv) =>
  lv.spaces.filter((s) => s.cat === 'standard').map((s) => ({ id: s.id, level: lv.level, y: lv.y, rect: s.rects[0] })),
)

export const standardMeshName = (id: string) => {
  const sp = STANDARD_SPACES.find((s) => s.id === id)!
  return `room_hotel_${sp.level}_standard_${id.replace('-', '_')}`
}

/** The bay every standard room fits: the band's depth, and one seventh of its length. */
const BAY = (() => {
  const [x0, x1, z0, z1] = STANDARD_SPACES[0].rect
  return { depth: x1 - x0, width: z1 - z0 }
})()

const D = BAY.depth
const W = BAY.width
const S = { u0: 0.15, u1: D - 0.18, v0: 0.10, v1: W - 0.10, ceiling: 3.05, tray: 2.92, entryCeiling: 2.62, bathCeiling: 2.55, skirt: 0.09 }

/** The bed's centre line along the bed wall, and the room's own centre (the chandelier, the tray). */
const uc = 5.30
const bedroom = { u0: 3.10, u1: S.u1 - 0.26 }

export const SL = {
  key: 'standard',
  depth: D,
  width: W,
  S,
  wallT: 0.15,
  /** The room door, in the corridor wall at u = 0. */
  door: { v0: 0.62, v1: 1.57, h: 2.40 },
  /** The bathroom's interior: the corner by the door, on the bed wall's side. */
  bath: { u0: S.u0, u1: 2.95, v0: 2.05, v1: S.v1 },
  bathDoor: { u0: 1.05, u1: 1.80, h: 2.20 },
  /** The entry under the lower ceiling, between the wardrobe and the bathroom. */
  pass: { u0: S.u0, u1: 3.10, v0: S.v0, v1: 1.90 },
  wardrobe: { u0: 0.62, len: 2.30, depth: 0.60, h: 2.42 },
  minibar: { u1: 2.91, len: 0.99, depth: 0.40 },
  bedroom,
  uc,
  /** The tray: centred on the bedroom, a 0.5 m band of flat ceiling round it. */
  trayRect: { u0: bedroom.u0 + 0.52, u1: bedroom.u1 - 0.52, v0: S.v0 + 0.52, v1: S.v1 - 0.52 },
  chandelier: { u: (bedroom.u0 + bedroom.u1) / 2, v: (S.v0 + S.v1) / 2, r: 0.38, bottom: 2.24 },
  /** The feature wall, half-widths from the bed's centre: panel, mirror strip, grey strip. */
  feature: { panel: 1.24, mirror: 0.42, strip: 0.2, proud: 0.04, art: { w: 1.36, y0: 1.62, y1: 2.56 } },
  bed: {
    /** Upholstered frame, from the headboard into the room. */
    frame: { half: 0.97, len: 2.12, h: 0.36 },
    mattress: { half: 0.90, top: 0.64 },
    head: { half: 1.03, y1: 1.38, depth: 0.14, shoulder: 0.2 },
  },
  stands: [-1, 1].map((s) => ({ uc: uc + s * 1.42, w: 0.56, d: 0.44, h: 0.58 })),
  bench: { half: 0.72, depth: 0.42, h: 0.46, gap: 0.05 },
  rug: { u0: uc - 1.72, u1: uc + 1.72, v0: 0.86, v1: S.v1 - 0.72 },
  /** The dresser opposite the bed, on the v0 wall, and its pouf. */
  dresser: { u0: uc - 0.92, u1: uc + 0.92, depth: 0.46, h: 0.78 },
  pouf: { u: uc + 1.32, v: S.v0 + 0.36, r: 0.24, h: 0.42 },
  tv: { y: 1.6, width: 1.12, height: 0.64 },
  /** The tall mirror on the bathroom block's end wall, facing the window. */
  tallMirror: { v0: 2.42, v1: 3.12, y0: 0.12, y1: 2.12 },
  /** By the glass: the tub chair (facing into the room), its side table, the olive tree. */
  chair: { u: 7.86, v: 3.30, face: [5.6, 1.7] as [number, number] },
  side: { u: 7.24, v: 3.74, r: 0.2, h: 0.55 },
  olive: { u: 8.02, v: 0.56, potR: 0.27, potH: 0.5, h: 2.25 },
  window: { sill: 0.04, head: 2.86 },
  view: { from: [3.55, 1.58, 0.42] as [number, number, number], to: [6.6, 1.15, 3.6] as [number, number, number] },
}
export type StandardLayout = typeof SL

/** The fitted rooms: every standard key, all laid turned π (corridor at x1, glass at x0). */
export const STANDARD_ROOMS: { id: string; layout: StandardLayout }[] = STANDARD_SPACES.map((s) => ({ id: s.id, layout: SL }))
export const STANDARD_FITTED = STANDARD_ROOMS.map((r) => r.id)

/** The bed, set out from the bed wall at v1: the frame's ends, the bench's faces. */
export function bedPlan(L: StandardLayout) {
  const face = L.S.v1 - L.feature.proud
  const head = face - L.bed.head.depth
  const f1 = head - 0.01
  const f0 = f1 - L.bed.frame.len
  const b1 = f0 - L.bench.gap
  const b0 = b1 - L.bench.depth
  return { face, head, frame: { v0: f0, v1: f1 }, bench: { v0: b0, v1: b1 } }
}

/** The bathroom's fittings, in its own frame: x along it from the corridor wall, z from its door wall. */
export function bathPlan(L: StandardLayout) {
  const bw = L.bath.u1 - L.bath.u0
  const bd = L.bath.v1 - L.bath.v0
  return {
    bw, bd,
    door: { x0: L.bathDoor.u0 - L.bath.u0, x1: L.bathDoor.u1 - L.bath.u0, h: L.bathDoor.h },
    /** The walk-in shower across the far end, behind a fixed screen with a 0.62 m opening. */
    shower: { x0: bw - 1.0, x1: bw },
    screen: { x: bw - 1.0, z0: 0.66, h: 2.05 },
    rose: { x: bw - 0.5, z: bd - 0.72, r: 0.15 },
    vanity: { x0: 0.62, x1: 1.66, depth: 0.5, body: 0.46, top: 0.86 },
    mirror: { x0: 0.68, x1: 1.60, y0: 1.06, y1: 2.06 },
    wc: { z: 0.5, depth: 0.54, w: 0.36, seat: 0.42 },
    towel: { z0: 1.0, z1: Math.min(1.55, bd - 0.42), y0: 0.80, y1: 1.60 },
  }
}
