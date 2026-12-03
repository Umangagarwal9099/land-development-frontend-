import type { Object3D } from 'three'
import { slab } from '../../kalakalMall/solids'
import type { Point2 } from '../../../../../../api/types'
import { signLine, type SignCtx } from '../ctx'
import { LEFT } from '../plan'
import {
  B, CEIL, CEILING, COFFERS, COL, DIRECTORY, DRAPES, ENTRY, FL, H, LIFTS, RECEPTION, bayFrontZ,
} from './plan'
import { PASSAGE } from '../ground/plan'
import { rectPts, type Hall, type P2 } from './parts'

/*
 * The Grand Lobby's shell: the one floor that runs through hall, lounge and bar, the three walls
 * that make the hall (the lift wall, the feature wall and the colonnade that replaced the wall to
 * the lounge), the two ceilings, and the lining of the bay under the drum.
 *
 * THE LIFT WALL, read off the reference and fitted to what the shell gives:
 *
 *   · a field of book-matched warm marble to 3.10 m, in four pieces — the two guest lifts and the
 *     stair down to the basements are built into this wall and nothing here moves them;
 *   · a bronze architrave round each of the three openings, standing 55 mm proud, with a lit onyx
 *     reveal outside it, a call panel at 1.12 m and a floor indicator over the head;
 *   · a bronze fascia over the field with a continuous warm line under it — the long lit line the
 *     reference runs across the back of its hall;
 *   · fluted walnut from there to a lit shadow gap at the ceiling.
 *
 * THE FEATURE WALL is the reference's own: 5.2 m of book-matched marble standing proud in a
 * bronze reveal, lit from a cove at its head and from a shadow gap at its foot, the house's
 * monogram and name on it in lit channel letters, and the reception desk in front of it.
 */

const PI = Math.PI

/** The room in plan: the hall and the bay under the drum, as one outline. */
export function lobbyOutline(): P2[] {
  const out: P2[] = [[H.north, H.back], [H.north, H.front], [H.south, H.front], [H.south, B.front]]
  // Round the bay's south-east corner, which is the podium's own.
  const seg = 10
  for (let i = 0; i <= seg; i++) {
    const x = B.cornerFrom - ((B.cornerFrom - B.south) * i) / seg
    out.push([x, bayFrontZ(x)])
  }
  out.push([B.south, B.back])
  return out
}

/* ---------- the floor ---------- */

/**
 * One floor through the whole room: 60 mm of large-format polished cream marble, with a dark
 * border inlay set in 0.55 m from the walls — the frame the reference draws round its rugs — and
 * a band of the same dark stone across the threshold inside the doors.
 */
export function buildFloor(h: Hall, g: Object3D) {
  const { f } = h
  slab(g, lobbyOutline() as Point2[], FL - 0.06, FL, [f.floor, f.travertine], [], false)
  // The border inlay: a 0.3 m band round the hall, and another round the bay.
  const band = (x0: number, x1: number, z0: number, z1: number, t = 0.3) => {
    h.span(g, f.floorInlay, x0, x1, FL - 0.01, FL + 0.0015, z0, z0 + t)
    h.span(g, f.floorInlay, x0, x1, FL - 0.01, FL + 0.0015, z1 - t, z1)
    h.span(g, f.floorInlay, x0, x0 + t, FL - 0.01, FL + 0.0015, z0 + t, z1 - t)
    h.span(g, f.floorInlay, x1 - t, x1, FL - 0.01, FL + 0.0015, z0 + t, z1 - t)
  }
  band(H.south + 0.55, H.north - 0.55, H.back + 0.55, H.front - 0.55)
  band(B.south + 0.6, H.south - 0.6, B.back + 0.6, 33.4)
  // The threshold inside the sliding doors.
  h.span(g, f.floorInlay, -2.0, 2.0, FL - 0.01, FL + 0.0015, ENTRY.band.z0, ENTRY.band.z1)
}

/* ---------- the lift wall ---------- */

/** The three openings in the back wall, as the shell and the basements built them. */
function openings() {
  return [
    ...LIFTS.doors.map((x) => ({ x, w: LIFTS.doorW })),
    { x: LIFTS.stair, w: LIFTS.stairW },
  ].sort((a, b) => a.x - b.x)
}

/** One opening's bronze architrave, its lit reveal, its call panel and its floor indicator. */
function portal(h: Hall, g: Object3D, x: number, w: number, lift: boolean) {
  const { f } = h
  const z0 = H.back
  const z1 = H.back + LIFTS.frame.proud
  const a = x - w / 2
  const b = x + w / 2
  const t = LIFTS.frame.w
  const top = LIFTS.frame.top
  // The architrave: two legs and a head, in dark bronze.
  for (const [p, q] of [[a - t, a], [b, b + t]]) h.span(g, f.bronze, p, q, FL, top, z0, z1)
  h.span(g, f.bronze, a - t, b + t, LIFTS.head, top, z0, z1)
  // A lit onyx reveal outside it, which is what makes the opening read as a portal and not a hole.
  for (const [p, q] of [[a - t - 0.07, a - t], [b + t, b + t + 0.07]]) h.span(g, f.onyx, p, q, FL + 0.22, top - 0.1, z0, z0 + 0.03)
  if (!lift) return
  // The call panel, and the floor indicator over the head.
  const at = b + t + 0.19
  h.span(g, f.bronze, at - 0.055, at + 0.055, LIFTS.callAt - 0.1, LIFTS.callAt + 0.1, z0, z0 + 0.018)
  h.span(g, f.lamp, at - 0.02, at + 0.02, LIFTS.callAt - 0.02, LIFTS.callAt + 0.02, z0 + 0.018, z0 + 0.026)
  h.span(g, f.bronze, x - 0.26, x + 0.26, LIFTS.indicator - 0.1, LIFTS.indicator + 0.1, z0, z0 + 0.02)
  h.span(g, f.lamp, x - 0.2, x + 0.2, LIFTS.indicator - 0.055, LIFTS.indicator + 0.055, z0 + 0.02, z0 + 0.028)
}

/**
 * The wall the doors face: the lift wall. Its field is laid in the pieces the three openings
 * leave, so the stone reads as one book-matched slab run across the back of the room.
 */
export function buildLiftWall(h: Hall, g: Object3D) {
  const { f } = h
  const z0 = H.back
  const op = openings()
  // The stone field between the openings, each piece carried a little past the architrave.
  let at = H.south
  for (const o of op) {
    const a = o.x - o.w / 2 - LIFTS.frame.w
    h.span(g, f.stone, at, a, FL, LIFTS.field, z0, z0 + 0.04)
    at = o.x + o.w / 2 + LIFTS.frame.w
  }
  h.span(g, f.stone, at, H.north, FL, LIFTS.field, z0, z0 + 0.04)
  // Over each opening, between its head and the fascia.
  for (const o of op) h.span(g, f.stone, o.x - o.w / 2 - LIFTS.frame.w, o.x + o.w / 2 + LIFTS.frame.w, LIFTS.frame.top, LIFTS.field, z0, z0 + 0.04)
  for (const o of op) portal(h, g, o.x, o.w, o.x !== LIFTS.stair)

  // A skirting of dark stone under the field, and the lit fascia over it.
  h.span(g, f.stoneDark, H.south, H.north, FL, FL + 0.12, z0, z0 + 0.05)
  h.span(g, f.led, H.south, H.north, FL + 0.12, FL + 0.13, z0 + 0.04, z0 + 0.052)
  h.spill(g, (H.south + H.north) / 2, z0 + 0.05, H.north - H.south, 0.32, FL + 0.003, 0, 1)
  h.span(g, f.led, H.south, H.north, LIFTS.field, LIFTS.field + 0.035, z0 + 0.04, z0 + 0.085)
  h.span(g, f.bronze, H.south, H.north, LIFTS.field + 0.035, LIFTS.fascia, z0, z0 + 0.085)
  // Fluted walnut from the fascia to the lit shadow gap at the ceiling.
  h.panel(g, f.fluted(H.north - H.south), H.south, H.north, LIFTS.fascia, LIFTS.coveFrom, z0, z0 + 0.035)
  h.span(g, f.led, H.south, H.north, LIFTS.coveFrom, LIFTS.coveFrom + 0.05, z0 + 0.035, z0 + 0.075)
  h.span(g, f.plaster, H.south, H.north, LIFTS.coveFrom + 0.05, CEIL, z0, z0 + 0.03)
}

/* ---------- the feature wall and the walls that close the hall ---------- */

/**
 * The north wall: the café's party wall, and on it the reference's feature wall — a book-matched
 * marble panel in a bronze reveal, lit at its head and its foot, the monogram and the house's
 * name on it in channel letters, with fluted walnut full height either side.
 */
export function buildFeatureWall(h: Hall, g: Object3D, ctx: SignCtx) {
  const { f } = h
  const p = RECEPTION.panel
  const face = H.north - p.proud
  // The party wall itself, and the plaster over the panel.
  h.span(g, f.travertine, H.north, H.northWall, FL - 0.06, CEIL, H.back, H.front).userData.party = true
  h.span(g, f.plaster, face, H.north, p.top + 0.18, CEIL, p.z0, p.z1)
  // The panel, standing proud in a bronze reveal, over a dark stone skirting.
  h.span(g, f.stone, face, H.north, FL + 0.12, p.top, p.z0, p.z1)
  h.span(g, f.stoneDark, face, H.north, FL, FL + 0.12, p.z0, p.z1)
  for (const [a, b] of [[p.z0 - 0.05, p.z0], [p.z1, p.z1 + 0.05]]) h.span(g, f.bronze, face, H.north, FL, p.top + 0.18, a, b)
  // The shadow gap at its foot and the cove at its head, both lit.
  h.span(g, f.led, face - 0.012, face, FL + 0.12, FL + 0.132, p.z0, p.z1)
  h.spill(g, face, (p.z0 + p.z1) / 2, p.z1 - p.z0, 0.42, FL + 0.003, -1, 0)
  h.span(g, f.bronze, face - 0.09, face, p.top, p.top + 0.05, p.z0, p.z1)
  h.span(g, f.led, face - 0.085, face - 0.005, p.top + 0.05, p.top + 0.09, p.z0, p.z1)
  // Fluted walnut either side, full height.
  for (const r of RECEPTION.fluting) {
    h.panel(g, f.fluted(r.z1 - r.z0), H.north - 0.04, H.north, FL + 0.12, CEIL, r.z0, r.z1)
    h.span(g, f.stoneDark, H.north - 0.04, H.north, FL, FL + 0.12, r.z0, r.z1)
  }
  buildName(h, g, ctx, face)
  // The directory, etched in bronze on the panel by the doors.
  h.panel(g, f.directory, DIRECTORY.x - 0.012, DIRECTORY.x, DIRECTORY.y0, DIRECTORY.y1, DIRECTORY.z - DIRECTORY.w / 2, DIRECTORY.z + DIRECTORY.w / 2)
}

/** The monogram and the house's name on the feature wall, in lit channel letters. */
function buildName(h: Hall, g: Object3D, ctx: SignCtx, face: number) {
  const { f } = h
  const n = RECEPTION.name
  const tone = { face: '#d9b473', emissive: '#ffd9a0', intensity: 1.25, side: '#8a6a3c', weight: 500 }
  const line = signLine(ctx, 'TERRANOVA', n.cap, n.depth, tone)
  // The letters are built facing +z; turned to face the room, out of the wall's face.
  line.rotation.y = -PI / 2
  line.position.set(face - n.depth, n.baseline, n.z)
  g.add(line)
  // The monogram over it: a T in a brushed brass square, as the reference sets its mark.
  const m = RECEPTION.mark
  const s = m.size
  const mark = signLine(ctx, 'T', s * 0.46, n.depth, tone)
  mark.rotation.y = -PI / 2
  mark.position.set(face - n.depth, m.y - s * 0.23, m.z)
  g.add(mark)
  const t = 0.022
  const x0 = face - 0.028
  const x1 = face - 0.008
  for (const z of [m.z - s / 2, m.z + s / 2 - t]) h.span(g, f.brass, x0, x1, m.y - s / 2, m.y + s / 2, z, z + t)
  for (const y of [m.y - s / 2, m.y + s / 2 - t]) h.span(g, f.brass, x0, x1, y, y + t, m.z - s / 2, m.z + s / 2)
}

/**
 * The colonnade that took the place of the wall to the lounge: two piers of dark veined marble on
 * bronze bases under a 5.10 m head beam, which is the first floor's slab edge finished in stone,
 * with a lit reveal under it and the gallery's glass balustrade on top.
 */
export function buildColonnade(h: Hall, g: Object3D) {
  const { f } = h
  for (const p of COL.piers) {
    h.span(g, f.stoneDark, COL.x0, COL.x1, FL + 0.11, COL.head, p.z0, p.z1)
    h.span(g, f.bronze, COL.x0 - 0.015, COL.x1 + 0.015, FL, FL + 0.11, p.z0 - 0.015, p.z1 + 0.015)
    h.span(g, f.bronze, COL.x0 - 0.012, COL.x1 + 0.012, COL.head - 0.06, COL.head, p.z0 - 0.012, p.z1 + 0.012)
  }
  // The head beam over the whole line, in the feature wall's marble, its soffit lit.
  h.span(g, f.stone, COL.x0, COL.x1, COL.head, COL.top, H.back, H.front)
  h.span(g, f.bronze, COL.x1, COL.x1 + 0.012, COL.top - 0.04, COL.top, H.back, H.front)
  h.span(g, f.led, COL.x1 - 0.07, COL.x1 - 0.01, COL.head - 0.05, COL.head, COL.open.z0, COL.open.z1)
  h.span(g, f.led, COL.x0 + 0.01, COL.x0 + 0.07, COL.head - 0.05, COL.head, COL.open.z0, COL.open.z1)
  // The first floor's own floor beyond the beam, so the gallery reads as a floor and not a gap.
  h.plate(g, rectPts(COL.x0 - 2.6, COL.x0, H.back, H.front), [], COL.top, f.travertine, true)
  // Its balustrade: a bronze shoe and handrail with glass between.
  const x = COL.x1 - 0.1
  h.span(g, f.bronze, x - 0.05, x + 0.05, COL.top, COL.top + 0.08, H.back, H.front)
  h.panel(g, f.clearGlass, x - 0.008, x + 0.008, COL.top + 0.08, COL.top + COL.rail - 0.05, H.back, H.front)
  h.span(g, f.brass, x - 0.03, x + 0.03, COL.top + COL.rail - 0.05, COL.top + COL.rail, H.back, H.front)
  /*
   * What closes the gallery at its back. The first floor's business centre stands there and is
   * not built; without a face to it the hall would look straight out through the podium's own
   * curtain wall. So the gallery is given the screen that room would have: a plastered wall to
   * the hall's ceiling with two tall panes of glass in bronze frames, warm behind them.
   */
  const back = COL.x0 - 2.6
  h.span(g, f.plaster, back, back + 0.14, COL.top, CEIL, H.back, H.front)
  // And its two ends: the lift core's wall behind it, and the return at the storefront's line.
  h.span(g, f.plaster, back, COL.x1, COL.top, CEIL, H.back, H.back + 0.04)
  h.span(g, f.plaster, back, COL.x0, COL.top, CEIL, H.front - 0.04, H.front)
  for (const [z0, z1] of [[26.1, 28.6], [29.4, 31.9]]) {
    h.span(g, f.frosted, back + 0.02, back + 0.04, COL.top + 0.15, CEIL - 0.45, z0, z1)
    for (const z of [z0, z1 - 0.06]) h.span(g, f.bronze, back, back + 0.06, COL.top + 0.15, CEIL - 0.45, z, z + 0.06)
    h.span(g, f.bronze, back, back + 0.06, CEIL - 0.51, CEIL - 0.45, z0, z1)
    h.span(g, f.bronze, back, back + 0.06, COL.top + 0.15, COL.top + 0.21, z0, z1)
    h.span(g, f.led, back + 0.06, back + 0.1, COL.top + 0.21, COL.top + 0.26, z0 + 0.1, z1 - 0.1)
  }
}

/* ---------- the ceilings ---------- */

/** A recessed downlight in a soffit. */
function downlight(h: Hall, g: Object3D, x: number, z: number, y: number) {
  h.cyl(g, 0.055, 0.055, 0.014, h.f.downlight, x, y - 0.02, z, 14)
  h.cyl(g, 0.068, 0.065, 0.024, h.f.bronze, x, y - 0.01, z, 14)
}

/**
 * The hall's ceiling: a plaster soffit round the room, the field recessed above it behind a
 * continuous lit cove, two long light slots running front to back, and recessed downlights —
 * the reference's ceiling, at the height this shell actually gives.
 */
export function buildHallCeiling(h: Hall, g: Object3D) {
  const { f } = h
  const c = CEILING
  const field = rectPts(c.field.x0, c.field.x1, c.field.z0, c.field.z1)
  // The soffit, with the field cut out of it. It runs on over the first floor's gallery to the
  // screen at its back, so the gallery has the hall's ceiling and the hall has no edge to it.
  h.plate(g, rectPts(COL.x0 - 2.6, H.north, H.back, H.front), [field], c.soffit, f.soffit)
  // The cove: a lit upstand from the soffit to the field.
  h.ribbon(g, field, c.soffit - 0.02, CEIL - 0.02, f.led)
  h.plate(g, field, [], CEIL - 0.02, f.soffitField)
  // A slim bronze shadow line round the opening, so the step reads as detail and not a seam.
  h.ribbon(g, rectPts(c.field.x0 - 0.035, c.field.x1 + 0.035, c.field.z0 - 0.035, c.field.z1 + 0.035), c.soffit - 0.055, c.soffit, f.bronze)
  // The two light slots in the soffit: the lit face lies flush with the plaster, in a bronze
  // surround — recessed any further and the ceiling would show two dark bars instead.
  for (const s of c.slots) {
    for (const x of [s.x - 0.07, s.x + 0.045]) h.span(g, f.bronze, x, x + 0.025, c.soffit - 0.02, c.soffit, s.z0 - 0.05, s.z1 + 0.05)
    for (const z of [s.z0 - 0.05, s.z1 + 0.025]) h.span(g, f.bronze, s.x - 0.07, s.x + 0.07, c.soffit - 0.02, c.soffit, z, z + 0.025)
    h.span(g, f.slot, s.x - 0.045, s.x + 0.045, c.soffit - 0.012, c.soffit - 0.002, s.z0, s.z1)
  }
  // Downlights: a row across the soffit at the lift wall and at the storefront (the slots light
  // the long sides), a row over the gallery, and six in the field.
  for (let i = 0; i < 6; i++) {
    const x = H.south + 0.6 + (i * (H.north - H.south - 1.2)) / 5
    downlight(h, g, x, H.back + 0.45, c.soffit)
    downlight(h, g, x, H.front - 0.45, c.soffit)
  }
  for (let i = 0; i < 5; i++) downlight(h, g, COL.x0 - 1.3, H.back + 1.0 + i * 1.5, c.soffit)
  for (const x of [c.field.x0 + 0.5, c.field.x1 - 0.5])
    for (const z of [c.field.z0 + 0.7, (c.field.z0 + c.field.z1) / 2, c.field.z1 - 0.7]) downlight(h, g, x, z, CEIL - 0.02)
}

/**
 * The bay's ceiling, 3.45 m over the lounge and the bar: a plaster field with two coffers
 * recessed into it behind lit coves, downlights round them, and the curtain pocket at the glass.
 */
export function buildBayCeiling(h: Hall, g: Object3D) {
  const { f } = h
  const holes = COFFERS.map((c) => rectPts(c.x0, c.x1, c.z0, c.z1))
  const out: P2[] = [[COL.x0, B.back], [COL.x0, H.front], [H.south, H.front], [H.south, B.front]]
  const seg = 10
  for (let i = 0; i <= seg; i++) {
    const x = B.cornerFrom - ((B.cornerFrom - B.south) * i) / seg
    out.push([x, bayFrontZ(x)])
  }
  out.push([B.south, B.back])
  h.plate(g, out, holes, B.ceiling, f.soffit)
  // The beam's underside is the ceiling's line over the colonnade; north of it, past the hall's
  // storefront, the bay's ceiling runs to the glass.
  for (const c of COFFERS) {
    const pts = rectPts(c.x0, c.x1, c.z0, c.z1)
    h.ribbon(g, pts, B.ceiling - 0.02, B.ceiling + B.coffer, f.led)
    h.plate(g, pts, [], B.ceiling + B.coffer, f.soffitField)
    h.ribbon(g, rectPts(c.x0 - 0.03, c.x1 + 0.03, c.z0 - 0.03, c.z1 + 0.03), B.ceiling - 0.05, B.ceiling, f.bronze)
    for (const x of [c.x0 + 0.45, c.x1 - 0.45])
      for (let i = 0; i < 3; i++) downlight(h, g, x, c.z0 + 0.5 + (i * (c.z1 - c.z0 - 1.0)) / 2, B.ceiling + B.coffer - 0.01)
  }
  for (let i = 0; i < 5; i++) downlight(h, g, B.south + 0.55, 26.4 + i * 1.5, B.ceiling)
}

/* ---------- the bay's lining ---------- */

/**
 * The lounge and bar bay: the wall it shares with the lift core, the lining and skirting at the
 * glass, the slab edge over it, and the heavy drapes over a sheer at the south glazing.
 */
export function buildBay(h: Hall, g: Object3D) {
  const { f } = h
  // The core's wall behind the bar, panelled in fluted walnut, and its dark stone skirting.
  // An open portal in it, between the bar and the colonnade, to the passage that leads on to the
  // offices, the washrooms and the banquet hall (../ground): no door, its reveals lined in bronze
  // and its head lit, so the way on reads from the lobby.
  const [d0, d1] = [PASSAGE.door.x0, PASSAGE.door.x1]
  const head = FL + PASSAGE.head
  for (const [a, b] of [[d0, d0 + 0.02], [d1 - 0.02, d1]]) h.span(g, f.bronze, a, b, FL, head, B.back - 0.2, B.back + 0.03)
  h.span(g, f.bronze, d0, d1, head - 0.02, head, B.back - 0.2, B.back + 0.03)
  h.span(g, f.led, d0 + 0.05, d1 - 0.05, head - 0.025, head - 0.02, B.back - 0.15, B.back - 0.02)
  h.span(g, f.floorInlay, d0, d1, FL - 0.01, FL + 0.0015, B.back - 0.2, B.back + 0.1)
  for (const [a, b] of [[B.south, d0], [d1, H.south]]) h.span(g, f.travertine, a, b, FL - 0.06, B.slab, B.back - 0.2, B.back).userData.party = true
  h.span(g, f.travertine, d0, d1, head, B.slab, B.back - 0.2, B.back).userData.party = true
  for (const [a, b] of [[B.south, d0], [d1, COL.x0]]) {
    h.panel(g, f.fluted(b - a), a, b, FL + 0.12, B.ceiling, B.back, B.back + 0.03)
    h.span(g, f.stoneDark, a, b, FL, FL + 0.12, B.back, B.back + 0.04)
  }
  h.panel(g, f.fluted(d1 - d0), d0, d1, head, B.ceiling, B.back, B.back + 0.03)
  for (const [a, b] of [[d0 - 0.07, d0], [d1, d1 + 0.07]]) h.span(g, f.bronze, a, b, FL, head + 0.07, B.back, B.back + 0.05)
  h.span(g, f.bronze, d0 - 0.07, d1 + 0.07, head, head + 0.07, B.back, B.back + 0.05)
  buildBayGlazing(h, g)
  // A stone skirting at the foot of the south glazing; the curtain wall itself stays the window.
  h.span(g, f.stoneDark, B.south, B.south + 0.05, FL, FL + 0.12, B.back, LEFT.front - LEFT.r)
  // The curtain pocket in the ceiling at the glass, and what hangs out of it.
  const d = DRAPES
  h.span(g, f.bronze, B.south, B.south + 0.34, DRAPES.pocket, B.ceiling, d.south.z0 - 0.2, d.south.z1)
  h.drapeZ(g, d.south.x, d.south.z0, d.south.z0 + 1.5, FL + 0.02, d.head, 6, 0.05, f.drape)
  h.drapeZ(g, d.south.x + 0.1, d.south.z0 + 1.5, d.south.z1 - 0.2, FL + 0.02, d.head, 9, 0.025, f.sheer)
  // The bay's floor is the room's; its slab edge shows at the glass.
  h.span(g, f.travertine, B.south, H.south, B.slab - 0.45, B.slab, B.front - 0.1, B.front)
}

/**
 * The bay's windows from inside. The podium's curtain wall is drawn to be seen from outside only
 * (its glass faces out, and nothing was ever meant to be behind it), so from the lounge it would
 * not be there at all. The fit-out gives it an inside: a tinted pane along the south face, round
 * the rounded corner and across the bowed front, with the mullions on the same 1.5 m module.
 */
function buildBayGlazing(h: Hall, g: Object3D) {
  const { f } = h
  // The run of glass: from the colonnade's foot at the front, round the corner, along the south.
  const out = lobbyOutline()
  const run = out.slice(2)
  h.ribbon(g, run, FL, B.ceiling, f.innerGlass, false)
  // Mullions on the module, walked along the run.
  let carry = 0.75
  for (let i = 0; i < run.length - 1; i++) {
    const [ax, az] = run[i]
    const [bx, bz] = run[i + 1]
    const len = Math.hypot(bx - ax, bz - az)
    let at = carry
    while (at < len) {
      const t = at / len
      h.cyl(g, 0.026, 0.026, B.ceiling - FL, f.bronze, ax + (bx - ax) * t, (FL + B.ceiling) / 2, az + (bz - az) * t, 8)
      at += 1.5
    }
    carry = at - len
  }
  // A stone sill along the front and round the corner, as along the south.
  for (let i = 0; i < run.length - 1; i++) {
    const [ax, az] = run[i]
    const [bx, bz] = run[i + 1]
    if (Math.abs(ax - bx) < 1e-3 && ax === B.south) continue
    h.span(g, f.stoneDark, Math.min(ax, bx) - 0.02, Math.max(ax, bx) + 0.02, FL, FL + 0.12, Math.min(az, bz) - 0.03, Math.max(az, bz))
  }
}

/**
 * The structure round the room, which nothing else builds: the second floor's slab over the hall
 * and its gallery, and the first floor's slab over the lounge and bar. Never seen from inside —
 * the ceilings hang under them — but they are what keeps the sun out. Every finish in the lobby
 * is kept out of the shadow pass (./parts.ts), so without these the stage's key light would shine
 * straight through the ceiling whenever the room view cuts the building away above it.
 */
export function buildStructure(h: Hall, g: Object3D) {
  const { f } = h
  // (From the lift wall's face: behind it the lift shafts run on up through this slab.)
  h.span(g, f.travertine, COL.x0 - 2.6, H.northWall, CEIL, CEIL + 0.45, H.back, H.front).castShadow = true
  const bay: P2[] = [[COL.x0, B.back], [COL.x0, H.front], [H.south, H.front], ...lobbyOutline().slice(3)]
  slab(g, bay as Point2[], B.soffit, B.slab - 0.03, f.travertine, [], true)
  // The party walls: the café's to the north, and the lift core's behind the bar.
  for (const o of g.children) if (o.userData.party) o.castShadow = true
}

/* ---------- the entrance ---------- */

/**
 * What the storefront needs on the inside: a stone reveal round the glass, the lit soffit over
 * the doors, and the mat recessed into the threshold.
 */
export function buildEntrance(h: Hall, g: Object3D) {
  const { f } = h
  const z = H.front
  // The reveal: a stone jamb each side of the glass, and the soffit over it to the ceiling.
  for (const [a, b] of [[H.south, H.south + 0.16], [H.north - 0.16, H.north]]) h.span(g, f.stoneDark, a, b, FL, CEILING.soffit, z - 0.26, z)
  h.span(g, f.led, H.south + 0.16, H.north - 0.16, CEILING.soffit - 0.05, CEILING.soffit, z - 0.26, z - 0.2)
  // The entrance mat, recessed in its bronze frame.
  h.span(g, f.bronze, -1.62, 1.62, FL - 0.012, FL + 0.002, 32.42, 33.0)
  h.span(g, f.ceramicDark, -1.56, 1.56, FL - 0.008, FL + 0.004, 32.46, 32.96)
}
