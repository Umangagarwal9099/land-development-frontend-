import type { Object3D } from 'three'
import { BAY, BED, ENTRY, MEDIA, S, WINDOW } from './plan'
import { rectPts, roundedRect, type Room } from './parts'

/*
 * The Deluxe Room's shell: its floor, its walls, the layered cove ceiling the client's reference
 * is built around, and the wall of glass at the end of it.
 *
 * THE CEILING, read off the reference from the outside in:
 *
 *   · a flat plaster field at 3.05 m, dotted with small recessed downlights;
 *   · a continuous warm LED line tracing a big rounded rectangle — it is the upstand between the
 *     field and the tray below it, lit, which is how the line in the photograph is made;
 *   · the tray itself, 150 mm lower, in the same plaster;
 *   · a second lit upstand tracing a smaller rounded rectangle;
 *   · and inside that, recessed back up again, the fibre-optic star panel.
 *
 * The dressing passage and the bathroom keep ceilings of their own, lower, so the room opens up
 * as you walk out of the entry — the move the reference photograph is composed on.
 */

const PI = Math.PI
/**
 * How far the cove tray drops below the ceiling field. The whole ceiling has to stand clear above
 * the level rail's section cut (2.90 m over this floor), so that choosing the second floor looks
 * straight down into the rooms and no tray is sliced through.
 */
const STEP = 0.13

/* ---------- floor and walls ---------- */

export function buildFloor(r: Room, g: Object3D) {
  const { f } = r
  // Wide-plank oak over the room and the dressing passage; the bathroom lays its own stone, so
  // the boards stop at its walls rather than running under them.
  const b = ENTRY.bath
  r.span(g, f.floor, b.u1 + ENTRY.wallT, S.u1, -0.02, 0, S.v0, S.v1)
  r.span(g, f.floor, S.u0, b.u1 + ENTRY.wallT, -0.02, 0, b.v1, S.v1)
  // The slab edge under it, seen when the floor is looked at from below on the level rail.
  r.span(g, f.stoneDark, 0, BAY.depth, -0.06, -0.02, 0, BAY.width)
}

/** Skirting with a shadow gap, round every plastered wall (the fluted and stone walls run down). */
function skirting(r: Room, g: Object3D) {
  const { f } = r
  const h = S.skirt
  const run = (u0: number, u1: number, v0: number, v1: number) => {
    r.span(g, f.walnut, u0, u1, 0.012, h, v0, v1)
    r.span(g, f.bronze, u0, u1, 0, 0.012, v0, v1)
  }
  // The party wall beyond the fluted panel, and the one beyond the media wall.
  run(BED.wall.u1, S.u1 - 0.1, S.v0, S.v0 + 0.018)
  run(MEDIA.panel.u1, S.u1 - 0.1, S.v1 - 0.018, S.v1)
  // The dressing passage, where the wardrobe does not cover the wall.
  run(ENTRY.pass.u0, ENTRY.wardrobe.u0, S.v1 - 0.018, S.v1)
  run(ENTRY.wardrobe.u1, ENTRY.pass.u1, S.v1 - 0.018, S.v1)
  // The bedroom's end wall, either side of the round picture.
  const u = ENTRY.bath.u1 + ENTRY.wallT
  run(u, u + 0.018, S.v0, ENTRY.bath.v1)
}

export function buildWalls(r: Room, g: Object3D) {
  const { f } = r
  const H = S.ceiling
  const d = ENTRY.door

  // The corridor wall, in three pieces round the room door.
  r.span(g, f.plaster, 0, S.u0, 0, H, 0, d.v0)
  r.span(g, f.plaster, 0, S.u0, 0, H, d.v1, BAY.width)
  r.span(g, f.plaster, 0, S.u0, d.h, H, d.v0, d.v1)
  // The party walls either side, full height.
  r.span(g, f.plaster, 0, BAY.depth, 0, H, 0, S.v0)
  r.span(g, f.plaster, 0, BAY.depth, 0, H, S.v1, BAY.width)

  // The bathroom block: its wall to the bedroom, and its wall to the dressing passage.
  const b = ENTRY.bath
  const t = ENTRY.wallT
  r.span(g, f.plaster, b.u1, b.u1 + t, 0, H, 0, b.v1 + t)
  r.span(g, f.plaster, 0, b.u1, 0, S.bathCeiling + 0.16, b.v1, b.v1 + t)
  // The reveal over the bathroom door, and the two jambs beside it.
  const bd = ENTRY.bathDoor
  r.span(g, f.walnut, bd.u0 - 0.04, bd.u1 + 0.04, bd.h, bd.h + 0.05, b.v1 - 0.01, b.v1 + t + 0.01)
  for (const u of [bd.u0 - 0.04, bd.u1]) r.span(g, f.walnut, u, u + 0.04, 0, bd.h + 0.05, b.v1 - 0.01, b.v1 + t + 0.01)

  // The fluted walnut wall the bed stands against, floor to ceiling, in a bronze reveal.
  const w = BED.wall
  r.panel(g, f.flutedWalnut(w.u1 - w.u0), w.u0, w.u1, 0, H, S.v0, S.v0 + 0.045)
  for (const u of [w.u0 - 0.014, w.u1]) r.span(g, f.walnut, u, u + 0.014, 0, H, S.v0, S.v0 + 0.05)
  // A warm line along its foot: the floor glow under the bed in the reference.
  r.span(g, f.led, w.u0, w.u1, 0.012, 0.04, S.v0 + 0.045, S.v0 + 0.07)

  // The warm stone panel behind the television, likewise in a reveal.
  const p = MEDIA.panel
  r.span(g, f.stone, p.u0, p.u1, 0, H, S.v1 - p.proud, S.v1)
  for (const u of [p.u0 - 0.014, p.u1]) r.span(g, f.walnut, u, u + 0.014, 0, H, S.v1 - p.proud - 0.005, S.v1)

  skirting(r, g)
  buildDoors(r, g)
  roundArt(r, g)
}

/** The room door, closed in its frame, and the bathroom door standing open. */
function buildDoors(r: Room, g: Object3D) {
  const { f } = r
  const d = ENTRY.door
  // Room door: a tall walnut leaf, flush in a bronze frame, with a lever and a privacy latch.
  r.span(g, f.walnut, 0.05, 0.10, 0.015, d.h - 0.02, d.v0 + 0.03, d.v1 - 0.03)
  for (const v of [d.v0, d.v1 - 0.035]) r.span(g, f.bronze, 0.04, 0.115, 0, d.h, v, v + 0.035)
  r.span(g, f.bronze, 0.04, 0.115, d.h - 0.035, d.h, d.v0, d.v1)
  r.box(g, 0.055, 0.03, 0.14, f.brass, 0.135, 1.04, d.v0 + 0.19)
  r.box(g, 0.03, 0.05, 0.05, f.brass, 0.12, 1.32, d.v0 + 0.16)

  // Bathroom door: a reeded-glass leaf in a walnut frame, standing open into the bathroom.
  const bd = ENTRY.bathDoor
  const leaf = r.at(bd.u1, ENTRY.bath.v1 + 0.10, -PI / 2 + 0.28)
  const w = bd.u1 - bd.u0
  r.box(leaf, 0.045, bd.h, w, f.walnut, 0, bd.h / 2, -w / 2)
  r.box(leaf, 0.02, bd.h - 0.4, w - 0.14, f.screen, 0, bd.h / 2 + 0.03, -w / 2)
  r.box(leaf, 0.05, 0.028, 0.13, f.brass, 0.03, 1.04, -w + 0.12)
}

/** The round picture beside the bed, on the bathroom wall, with a lit halo behind it. */
function roundArt(r: Room, g: Object3D) {
  const { f } = r
  const a = BED.art
  const u = ENTRY.bath.u1 + ENTRY.wallT
  // Discs standing against the wall: the halo behind, the bronze rim, then the picture itself.
  const face = (radius: number, t: number, at: number, mat: typeof f.art) => {
    const c = r.cyl(g, radius, radius, t, mat, u + at + t / 2, a.y, a.v, 44)
    c.rotation.z = PI / 2
    return c
  }
  face(a.r + 0.085, 0.014, 0.006, f.lamp)
  face(a.r + 0.02, 0.05, 0.02, f.bronze)
  face(a.r, 0.014, 0.068, f.art)
}

/* ---------- the ceiling ---------- */

/** The rounded rectangles the two coves trace, and the star panel inside them. */
function trays() {
  const u0 = BED.wall.u0
  const u1 = S.u1
  const outer = roundedRect(u0 + 0.52, u1 - 0.52, S.v0 + 0.52, S.v1 - 0.52, 0.80, 6)
  const inner = roundedRect(u0 + 1.07, u1 - 1.07, S.v0 + 1.07, S.v1 - 1.07, 0.60, 6)
  return { u0, u1, outer, inner }
}

export function buildCeiling(r: Room, g: Object3D) {
  const { f } = r
  const H = S.ceiling
  const { u0, u1, outer, inner } = trays()
  const field = rectPts(u0, u1, S.v0, S.v1)

  // 1 · the flat field, with the tray cut out of it
  r.plate(g, field, [outer], H, f.ceiling)
  // 2 · the lit upstand that traces the outer cove — the continuous warm line in the reference
  r.ribbon(g, outer, H - STEP, H, f.led)
  // 3 · the tray, 130 mm below the field
  r.plate(g, outer, [inner], H - STEP, f.ceiling)
  // 4 · the second lit upstand, round the star panel
  r.ribbon(g, inner, H - STEP, H - 0.02, f.led)
  // 5 · the star panel, recessed back up into the slab
  r.plate(g, inner, [], H - 0.02, f.stars)

  // Recessed downlights: a line down each side of the field, and four in the tray's corners.
  const dl = (u: number, v: number) => {
    r.cyl(g, 0.052, 0.052, 0.014, f.downlight, u, H - 0.020, v, 14)
    r.cyl(g, 0.065, 0.062, 0.022, f.bronze, u, H - 0.010, v, 14)
  }
  for (let i = 0; i < 6; i++) {
    const u = u0 + 0.34 + (i * (u1 - u0 - 0.9)) / 5
    dl(u, S.v0 + 0.26)
    dl(u, S.v1 - 0.26)
  }
  for (const u of [u0 + 0.3, u1 - 0.3]) for (let i = 1; i < 4; i++) dl(u, S.v0 + (i * (S.v1 - S.v0)) / 4)
  for (const [u, v] of [[u0 + 1.5, S.v0 + 0.85], [u1 - 1.5, S.v0 + 0.85], [u0 + 1.5, S.v1 - 0.85], [u1 - 1.5, S.v1 - 0.85]])
    dl(u, v)

  // The dressing passage and its bulkhead, lower, with a warm line where the room opens up.
  const p = ENTRY.pass
  const ph = S.entryCeiling
  r.plate(g, rectPts(p.u0, p.u1, p.v0, p.v1), [], ph, f.ceiling)
  r.span(g, f.plaster, p.u1 - 0.06, p.u1, ph, H, p.v0, p.v1)
  r.span(g, f.led, p.u1 - 0.065, p.u1 - 0.005, ph, ph + 0.05, p.v0, p.v1)
  r.span(g, f.led, p.u0, p.u1 - 0.06, ph - 0.05, ph, p.v0, p.v0 + 0.055)
  for (const u of [0.75, 1.75, 2.75]) dl2(r, g, u, (p.v0 + p.v1) / 2, ph)
}

function dl2(r: Room, g: Object3D, u: number, v: number, y: number) {
  r.cyl(g, 0.048, 0.048, 0.014, r.f.downlight, u, y - 0.020, v, 14)
  r.cyl(g, 0.060, 0.058, 0.022, r.f.bronze, u, y - 0.010, v, 14)
}

/* ---------- the window wall ---------- */

export function buildWindow(r: Room, g: Object3D) {
  const { f } = r
  const w = WINDOW
  const u = S.u1
  const v0 = S.v0
  const v1 = S.v1
  const head = w.head

  // Keep the exterior glazing clear: the hotel facade and its real surroundings show through it.
  r.span(g, f.stone, u - 0.02, u + 0.12, 0, w.sill, v0, v1)

  // Vision glass in slim blackened mullions: four panes, with a head and a jamb each side.
  const step = (v1 - v0) / w.panes
  r.span(g, f.glass, u + 0.03, u + 0.055, w.sill, head, v0, v1)
  for (let i = 0; i <= w.panes; i++) {
    const v = v0 + i * step
    r.span(g, f.steel, u + 0.015, u + 0.075, w.sill, head, v - w.mullion / 2, v + w.mullion / 2)
  }
  r.span(g, f.steel, u + 0.015, u + 0.075, head - 0.06, head, v0, v1)
  r.span(g, f.steel, u + 0.015, u + 0.075, w.sill, w.sill + 0.05, v0, v1)

  // The curtain pocket in the ceiling, and the drapes and sheer hanging out of it.
  const po = w.pocket
  const soffit = S.ceiling - 0.27
  r.plate(g, rectPts(po.u0, u, v0, v1), [], soffit, f.stoneDark)
  r.span(g, f.plaster, po.u0 - 0.05, po.u0, soffit, S.ceiling, v0, v1)
  r.span(g, f.bronze, po.u0 - 0.055, po.u0 - 0.005, soffit + 0.015, soffit + 0.05, v0, v1)
  // Sheers are stacked at the jambs so the glass stays visible from inside the room.
  r.drape(g, w.sheerU, v0 + 0.04, v0 + 0.42, 0.02, soffit - 0.01, 7, 0.022, f.sheerFabric)
  r.drape(g, w.sheerU, v1 - 0.42, v1 - 0.04, 0.02, soffit - 0.01, 7, 0.022, f.sheerFabric)
  for (const d of w.drapes) r.drape(g, w.drapeU, d.v0, d.v1, 0.015, soffit - 0.01, 5, 0.045, f.drape)
}
