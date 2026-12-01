import { Group, type Object3D } from 'three'
import { BED, ENTRY, LOUNGE, MEDIA, S } from './plan'
import { arcRing, type Room } from './parts'
import { buildMiniFridge } from './appliances'

/*
 * What stands in a Deluxe Room, piece by piece, as the client's reference photograph has it:
 *
 *   the bed      low and broadside against the fluted walnut wall, on a lit plinth that makes it
 *                float, under a channel-tufted headboard, with floating nightstands either side
 *                and a hanging alabaster globe over each
 *   the media    a warm stone wall facing the foot of the bed: a floating console under a
 *   wall         television in a back-lit recess, and a lit display unit of open shelves beside it
 *   the lounge   a curved cream sofa on a round rug facing the glass, a cluster of round tables
 *                before it — white marble and dark timber at three heights — a swivel chair with
 *                its own drum table, a writing console on the wall, and palms in the corners
 *   the entry    a wardrobe run with an open niche down one side of the dressing passage, a
 *                luggage bench and a minibar cabinet down the other
 *
 * Every piece is built flat into the room's group: no sub-grouping is kept, because the whole
 * room is merged to one mesh a material and then instanced across the six bays.
 */

const PI = Math.PI

/* ---------- the bed ---------- */

export function buildBed(r: Room, g: Object3D) {
  const { f } = r
  const p = BED.plinth
  const m = BED.mattress
  const face = S.v0 + 0.045 // the fluted wall's face

  // The plinth, with a warm line in the shadow gap under it: the bed floats, as in the reference.
  r.span(g, f.walnut, p.u0, p.u1, 0.05, p.h, p.v0, p.v1)
  r.span(g, f.led, p.u0 + 0.05, p.u1 - 0.05, 0.012, 0.045, p.v0 + 0.05, p.v1 - 0.05)
  // A dark base above it, set in all round, so the pale bed appears to float on the plinth.
  r.span(g, f.walnut, p.u0 + 0.10, p.u1 - 0.10, p.h, 0.32, p.v0 + 0.09, p.v1 - 0.10)

  // Mattress, then a thick duvet with the sheet turned back over it, and a runner at the foot.
  const w = m.u1 - m.u0
  const d = m.v1 - m.v0
  const cu = (m.u0 + m.u1) / 2
  r.soft(g, w, 0.30, d, 0.05, f.bedding, cu, 0.47, (m.v0 + m.v1) / 2)
  // The duvet hangs over the sides and the foot, so none of the mattress shows.
  r.soft(g, w + 0.20, 0.34, d - 0.46, 0.07, f.bedding, cu, 0.60, m.v0 + 0.46 + (d - 0.46) / 2)
  r.soft(g, w + 0.21, 0.09, 0.30, 0.035, f.sheet, cu, 0.765, m.v0 + 0.52)
  // A folded runner across the foot, with its near edge turned over.
  r.soft(g, w + 0.24, 0.07, 0.56, 0.03, f.throwBronze, cu, 0.80, m.v1 - 0.44)
  r.soft(g, w + 0.24, 0.26, 0.07, 0.03, f.throwBronze, cu, 0.68, m.v1 - 0.17)

  // Pillows standing against the headboard: two big, two in front of them, two small cushions.
  for (const s2 of [-1, 1]) {
    r.soft(g, 0.84, 0.54, 0.23, 0.11, f.bedding, cu + s2 * 0.45, 0.93, m.v0 + 0.21).rotation.x = -0.26
    r.soft(g, 0.72, 0.44, 0.20, 0.10, f.sheet, cu + s2 * 0.43, 0.85, m.v0 + 0.44).rotation.x = -0.2
  }
  r.soft(g, 0.38, 0.36, 0.16, 0.07, f.throwBronze, cu - 0.27, 0.80, m.v0 + 0.64).rotation.x = -0.14
  r.soft(g, 0.34, 0.33, 0.15, 0.07, f.taupe, cu + 0.27, 0.79, m.v0 + 0.64).rotation.x = -0.14

  // The channel-tufted headboard, in a slim bronze surround against the fluted wall.
  const h = BED.head
  const n = Math.round((h.u1 - h.u0) / 0.30)
  const cw = (h.u1 - h.u0) / n
  for (let i = 0; i < n; i++)
    r.soft(g, cw - 0.014, h.y1 - h.y0, h.t, 0.05, f.cream, h.u0 + cw * (i + 0.5), (h.y0 + h.y1) / 2, face + h.t / 2)
  for (const u of [h.u0 - 0.03, h.u1]) r.span(g, f.bronze, u, u + 0.03, h.y0 - 0.03, h.y1 + 0.03, face, face + h.t + 0.01)
  r.span(g, f.bronze, h.u0 - 0.03, h.u1 + 0.03, h.y1, h.y1 + 0.03, face, face + h.t + 0.01)

  // Floating nightstands, lit beneath, and a hanging globe over each.
  BED.stands.forEach((st, i) => {
    const su = (st.u0 + st.u1) / 2
    const sv = face + BED.standDepth / 2
    r.span(g, f.walnut, st.u0, st.u1, BED.standTop - 0.22, BED.standTop, face, face + BED.standDepth)
    r.panel(g, f.flutedWalnut(st.u1 - st.u0), st.u0, st.u1, BED.standTop - 0.22, BED.standTop, face + BED.standDepth - 0.02, face + BED.standDepth)
    r.span(g, f.led, st.u0 + 0.04, st.u1 - 0.04, BED.standTop - 0.245, BED.standTop - 0.225, face + 0.04, face + BED.standDepth - 0.04)
    r.box(g, 0.22, 0.012, 0.02, f.brass, su, BED.standTop - 0.11, face + BED.standDepth + 0.008)
    // One carries a candle cluster, the other a book and a small bowl.
    if (i === 0) r.candles(g, su, sv, BED.standTop, 0.8)
    else {
      r.books(g, su - 0.07, sv, BED.standTop, 2)
      r.object(g, su + 0.14, sv - 0.02, BED.standTop, 0.14, true)
    }
    // The globe and its cord up to the ceiling.
    r.sphere(g, 0.115, f.lamp, su, BED.pendant, sv - 0.03)
    r.cyl(g, 0.004, 0.004, S.ceiling - BED.pendant - 0.1, f.bronze, su, (S.ceiling + BED.pendant + 0.1) / 2, sv - 0.03, 6)
  })

  // The worn rug under the bed.
  const rg = BED.rug
  r.panel(g, f.rugBed, rg.u0, rg.u1, 0.002, 0.016, rg.v0, rg.v1)
}

/* ---------- the media wall ---------- */

export function buildMediaWall(r: Room, g: Object3D) {
  const { f } = r
  const face = S.v1 - MEDIA.panel.proud
  const c = MEDIA.console
  const back = face - c.depth

  // The floating console: a walnut carcass with a stone top, lit underneath.
  r.span(g, f.walnut, c.u0, c.u1, c.y0, c.y1, back, face)
  r.span(g, f.stone, c.u0 - 0.02, c.u1 + 0.02, c.y1, c.y1 + 0.03, back - 0.02, face)
  r.span(g, f.led, c.u0 + 0.06, c.u1 - 0.06, c.y0 - 0.025, c.y0 - 0.005, back + 0.06, face - 0.02)
  // Drawer lines and slim bronze pulls.
  for (let i = 1; i < 3; i++) r.span(g, f.bronze, c.u0 + (i * (c.u1 - c.u0)) / 3 - 0.004, c.u0 + (i * (c.u1 - c.u0)) / 3 + 0.004, c.y0, c.y1, back - 0.004, back)
  for (let i = 0; i < 3; i++) r.box(g, 0.26, 0.014, 0.018, f.brass, c.u0 + ((i + 0.5) * (c.u1 - c.u0)) / 3, c.y1 - 0.08, back - 0.012)

  // The back-lit recess, and the television standing in it.
  const n = MEDIA.niche
  r.span(g, f.stoneDark, n.u0, n.u1, n.y0, n.y1, face + 0.002, face + n.depth)
  for (const [a, b, p, q] of [[n.u0, n.u1, n.y1 - 0.03, n.y1], [n.u0, n.u1, n.y0, n.y0 + 0.03]] as const)
    r.span(g, f.led, a, b, p, q, face - 0.004, face + 0.02)
  for (const u of [n.u0, n.u1 - 0.03]) r.span(g, f.led, u, u + 0.03, n.y0, n.y1, face - 0.004, face + 0.02)
  const tv = MEDIA.tv
  r.span(g, f.steel, tv.u - tv.w / 2 - 0.02, tv.u + tv.w / 2 + 0.02, tv.y - tv.h / 2 - 0.02, tv.y + tv.h / 2 + 0.02, face - 0.05, face - 0.02)
  r.panel(g, f.screenFace, tv.u - tv.w / 2, tv.u + tv.w / 2, tv.y - tv.h / 2, tv.y + tv.h / 2, face - 0.062, face - 0.05)

  // The lit display unit beside it: open shelves of small objects, as the reference has.
  const sh = MEDIA.shelves
  const sb = face - sh.depth
  r.span(g, f.walnut, sh.u0, sh.u1, 0, sh.y1 + 0.04, face - 0.03, face)
  for (const u of [sh.u0, sh.u1 - 0.035]) r.span(g, f.walnut, u, u + 0.035, 0, sh.y1 + 0.04, sb, face)
  r.span(g, f.walnut, sh.u0, sh.u1, sh.y1, sh.y1 + 0.04, sb, face)
  for (let i = 0; i < sh.n; i++) {
    const y = sh.y0 + (i * (sh.y1 - sh.y0 - 0.1)) / (sh.n - 1)
    r.span(g, f.walnut, sh.u0 + 0.035, sh.u1 - 0.035, y, y + 0.03, sb, face)
    r.span(g, f.led, sh.u0 + 0.045, sh.u1 - 0.045, y + 0.03, y + 0.045, sb + 0.01, sb + 0.04)
    const cu = (sh.u0 + sh.u1) / 2
    if (i === 0) r.books(g, cu, sb + 0.14, y + 0.03, 3)
    else if (i === 1) r.object(g, cu - 0.08, sb + 0.14, y + 0.03, 0.20, true)
    else if (i === 2) {
      r.object(g, cu + 0.10, sb + 0.13, y + 0.03, 0.15, false)
      r.candle(g, cu - 0.14, sb + 0.15, y + 0.03, 0.04, 0.09)
    } else r.foliage(g, cu, sb + 0.14, y + 0.03, 0.7)
  }

  // Dressed on the console: flowers, a tray of candles, a bowl of leaves.
  const cv = back + c.depth / 2
  r.flowers(g, c.u0 + 0.30, cv - 0.02, c.y1 + 0.03, 0.28)
  r.tray(g, c.u0 + 0.86, cv, c.y1 + 0.03, 0.36, 0.24)
  r.candles(g, c.u0 + 0.86, cv, c.y1 + 0.06, 0.9)
  r.object(g, c.u1 - 0.22, cv, c.y1 + 0.03, 0.17, true)
}

/* ---------- the lounge at the window ---------- */

/**
 * The curved sofa. One continuous upholstered body swept round the arc — a lit bronze plinth, the
 * body above it, arms carried on past the back's ends — with the seat and back cushions set on it
 * as separate pieces, the way an upholsterer builds one. (Built segment by segment it read as a
 * row of bolsters, which is not what the reference shows.)
 */
function curvedSofa(r: Room) {
  const { f } = r
  const s = LOUNGE.sofa
  const R = s.r
  const deck = 0.76
  const inner = R - deck
  // The body's arc stops short of the arms, which lap over its ends and close them.
  const A = s.half + 0.06
  const ring = (r0: number, r1: number, a0: number, a1: number) => arcRing(s.u, s.v, r0, r1, a0, a1, 16)
  /** A point on the arc, at radius `rad` and angle `a`. */
  const on = (rad: number, a: number): [number, number] => [s.u - rad * Math.cos(a), s.v + rad * Math.sin(a)]

  // A bronze plinth, the upholstered body on it, and a low back rail standing on the body.
  r.solid(r.g, ring(inner + 0.06, R - 0.06, -A + 0.05, A - 0.05), 0.012, 0.10, f.bronze, 0.006)
  r.solid(r.g, ring(inner, R, -A, A), 0.10, 0.42, f.cream, 0.05)
  r.solid(r.g, ring(R - 0.22, R, -A, A), 0.38, 0.62, f.cream, 0.03)
  // The back's top is padded and rolled, as an upholsterer finishes it, not cut off flat.
  r.roll(r.g, s.u, s.v, 0.60, R - 0.11, 0.11, -A, A, f.cream)
  // A welt along the foot of the body, where the cover meets the plinth.
  r.roll(r.g, s.u, s.v, 0.105, R - 0.004, 0.012, -A, A, f.creamDeep)

  // Rolled arms at both ends, standing above the rail.
  for (const sgn of [-1, 1]) {
    const a = sgn * (A + 0.06)
    const arm = r.at(...on(R - deck / 2, a), a - PI / 2)
    r.soft(arm, 0.30, 0.54, deck, 0.13, f.cream, 0, 0.37, 0)
  }

  // Seat cushions filling the deck, and deep back cushions standing well above the rail.
  const n = 3
  for (let i = 0; i < n; i++) {
    const a = -s.half + ((i + 0.5) * 2 * s.half) / n
    const cw = ((2 * s.half) / n) * (R - 0.48) * 0.97
    const seat = r.at(...on(R - 0.48, a), a - PI / 2)
    r.soft(seat, cw, 0.18, 0.54, 0.06, f.creamDeep, 0, 0.48, 0)
    const back = r.at(...on(R - 0.33, a), a - PI / 2)
    r.soft(back, cw - 0.02, 0.44, 0.2, 0.1, f.cream, 0, 0.74, -0.01).rotation.x = -0.16
  }
  // Two accent cushions in the corners of it.
  for (const [i, mat] of [[0, f.throwBronze], [2, f.taupe]] as const) {
    const a = -s.half + ((i + 0.5) * 2 * s.half) / n
    const c = r.at(...on(R - 0.50, a), a - PI / 2)
    r.soft(c, 0.38, 0.36, 0.16, 0.07, mat, 0, 0.66, 0.08).rotation.x = -0.22
  }
}

export function buildLounge(r: Room, g: Object3D) {
  const { f } = r
  // The round rug the group stands on.
  r.cyl(g, LOUNGE.rug.r, LOUNGE.rug.r, 0.016, f.rugRound, LOUNGE.rug.u, 0.01, LOUNGE.rug.v, 56)
  curvedSofa(r)

  // The cluster of round tables: white marble and dark timber, at three heights.
  LOUNGE.tables.forEach((t, i) => {
    if (t.marble) {
      // A solid marble drum, as the reference's centre table is.
      r.cyl(g, t.r * 0.72, t.r * 0.78, t.h - 0.075, f.marble, t.u, (t.h - 0.075) / 2, t.v, 48)
      r.cyl(g, t.r * 0.74, t.r * 0.74, 0.012, f.bronze, t.u, t.h - 0.081, t.v, 48)
      r.cyl(g, t.r, t.r - 0.02, 0.05, f.marble, t.u, t.h - 0.05, t.v, 64)
      r.cyl(g, t.r - 0.012, t.r, 0.025, f.marble, t.u, t.h - 0.0125, t.v, 64)
    } else {
      // A dark timber pedestal on a disc foot.
      r.cyl(g, t.r * 0.62, t.r * 0.68, 0.02, f.walnut, t.u, 0.012, t.v, 24)
      r.cyl(g, t.r * 0.21, t.r * 0.25, t.h - 0.06, f.walnut, t.u, (t.h - 0.06) / 2, t.v, 16)
      r.cyl(g, t.r, t.r, 0.04, f.walnut, t.u, t.h - 0.02, t.v, 48)
      r.roll(g, t.u, t.v, t.h - 0.02, t.r, 0.006, -PI, PI, f.brass)
    }
    if (i === 0) {
      r.tray(g, t.u - 0.07, t.v + 0.04, t.h, 0.30, 0.22)
      r.candles(g, t.u - 0.07, t.v + 0.04, t.h + 0.03, 1)
      r.books(g, t.u + 0.2, t.v - 0.1, t.h, 2)
    } else if (i === 1) r.flowers(g, t.u, t.v, t.h, 0.24, 9)
    else r.candle(g, t.u, t.v, t.h, 0.05, 0.13)
  })

  // The swivel lounge chair: an upholstered barrel tub on a bronze swivel, as in the reference.
  const ch = LOUNGE.chair
  const c = r.at(ch.u, ch.v, ch.ry - PI / 2)
  const wrap = 2.15
  r.cyl(c, 0.25, 0.27, 0.025, f.bronze, 0, 0.013, 0, 40)
  r.cyl(c, 0.05, 0.065, 0.11, f.bronze, 0, 0.08, 0, 20)
  r.cyl(c, 0.36, 0.37, 0.26, f.cream, 0, 0.27, 0, 48)
  r.roll(c, 0, 0, 0.14, 0.36, 0.012, -PI, PI, f.creamDeep)
  r.solid(c, arcRing(0, 0, 0.30, 0.41, -wrap, wrap, 28), 0.14, 0.66, f.cream, 0.04)
  r.roll(c, 0, 0, 0.64, 0.355, 0.056, -wrap, wrap, f.cream)
  // The roll's two ends, rounded off.
  for (const sgn of [-1, 1]) r.sphere(c, 0.056, f.cream, -0.355 * Math.cos(sgn * wrap), 0.64, 0.355 * Math.sin(sgn * wrap))
  r.cyl(c, 0.30, 0.30, 0.12, f.creamDeep, 0.02, 0.46, 0, 40)
  r.roll(c, 0.02, 0, 0.46, 0.29, 0.03, -PI, PI, f.creamDeep)
  r.soft(c, 0.20, 0.30, 0.42, 0.09, f.cream, -0.2, 0.66, 0).rotation.z = 0.18
  r.soft(c, 0.12, 0.28, 0.34, 0.07, f.taupe, -0.08, 0.66, 0.04).rotation.z = 0.22
  const sd = LOUNGE.side
  r.cyl(g, sd.r * 0.96, sd.r * 0.9, sd.h - 0.03, f.walnut, sd.u, (sd.h - 0.03) / 2, sd.v, 40)
  r.roll(g, sd.u, sd.v, 0.06, sd.r * 0.92, 0.006, -Math.PI, Math.PI, f.brass)
  r.cyl(g, sd.r * 1.06, sd.r * 1.06, 0.03, f.marble, sd.u, sd.h + 0.015, sd.v, 28)
  r.candle(g, sd.u, sd.v, sd.h + 0.03, 0.05, 0.12)

  // The writing console on the media wall's line, and its chair.
  const d = LOUNGE.desk
  const dv0 = S.v1 - d.depth
  r.span(g, f.walnut, d.u0, d.u1, d.top - 0.04, d.top, dv0, S.v1)
  r.span(g, f.stoneDark, d.u0 + 0.12, d.u1 - 0.12, d.top - 0.18, d.top - 0.04, dv0 + 0.04, S.v1 - 0.03)
  for (const u of [d.u0 + 0.06, d.u1 - 0.09]) r.span(g, f.bronze, u, u + 0.03, 0, d.top - 0.04, dv0 + 0.06, dv0 + 0.1)
  r.span(g, f.led, d.u0 + 0.1, d.u1 - 0.1, d.top - 0.2, d.top - 0.185, dv0 + 0.08, S.v1 - 0.06)
  r.books(g, d.u0 + 0.3, dv0 + 0.24, d.top, 2)
  r.object(g, d.u1 - 0.26, dv0 + 0.22, d.top, 0.16, false)
  const dc = r.at(LOUNGE.deskChair.u, LOUNGE.deskChair.v, 0)
  for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
    const leg = r.cyl(dc, 0.016, 0.011, 0.44, f.walnut, a, 0.22, b, 10)
    leg.rotation.set(b > 0 ? 0.06 : -0.06, 0, a > 0 ? -0.06 : 0.06)
    r.cyl(dc, 0.0125, 0.0125, 0.025, f.brass, a * 1.07, 0.012, b * 1.07, 10)
  }
  r.span(dc, f.walnut, -0.2, 0.2, 0.40, 0.44, -0.19, 0.19)
  r.soft(dc, 0.47, 0.09, 0.46, 0.04, f.creamDeep, 0, 0.485, 0.01)
  // A curved, upholstered back on two walnut posts, its top edge rolled.
  const back = new Group()
  back.rotation.y = -PI / 2
  dc.add(back)
  r.solid(back, arcRing(0.25, 0, 0.45, 0.5, -0.5, 0.5, 14), 0.56, 0.86, f.cream, 0.02)
  r.roll(back, 0.25, 0, 0.84, 0.475, 0.025, -0.5, 0.5, f.cream)
  for (const sgn of [-1, 1]) r.cyl(dc, 0.014, 0.014, 0.16, f.walnut, sgn * 0.2, 0.5, -0.2, 8)
  // The floor lamp by the sofa, and the palms in the window corners.
  const lp = LOUNGE.lamp
  r.cyl(g, 0.17, 0.19, 0.025, f.bronze, lp.u, 0.013, lp.v, 24)
  r.cyl(g, 0.012, 0.012, 1.42, f.bronze, lp.u, 0.73, lp.v, 8)
  r.cyl(g, 0.20, 0.215, 0.30, f.lamp, lp.u, 1.55, lp.v, 28)
  LOUNGE.palms.forEach((p, i) => r.palm(g, p.u, p.v, p.h, i * 1.7))
}

/* ---------- the dressing passage ---------- */

export function buildDressing(r: Room, g: Object3D) {
  const { f } = r
  const w = ENTRY.wardrobe
  const v0 = S.v1 - w.depth

  // The wardrobe run: two door bays, an open niche between them, lit top and bottom.
  r.span(g, f.walnut, w.u0, w.u1, 0.08, w.h, v0, S.v1)
  r.span(g, f.bronze, w.u0, w.u1, 0, 0.08, v0 + 0.05, S.v1)
  r.span(g, f.led, w.u0 + 0.06, w.u1 - 0.06, 0.02, 0.05, v0 + 0.06, v0 + 0.12)
  r.span(g, f.led, w.u0 + 0.06, w.u1 - 0.06, w.h - 0.05, w.h - 0.02, v0 + 0.06, v0 + 0.12)
  const niche: [number, number] = [w.u0 + 1.12, w.u0 + 1.70]
  // Doors: fluted oak, except the one next to the niche, which is a full-height mirror.
  const doors: [number, number, boolean][] = [[w.u0, w.u0 + 0.56, false], [w.u0 + 0.56, niche[0], false], [niche[1], niche[1] + 0.60, true]]
  for (const [a, b, glassFront] of doors) {
    r.panel(g, glassFront ? f.mirror : f.flutedOak(b - a), a + 0.008, b - 0.008, 0.10, w.h - 0.02, v0 - 0.022, v0)
    r.box(g, 0.022, 1.0, 0.022, f.brass, b - 0.07, 1.30, v0 - 0.034)
  }
  // The open niche: a hanging rail with shirts on it, folded linen below, a safe at the bottom.
  r.span(g, f.stoneDark, niche[0], niche[1], 0.10, w.h - 0.02, v0 + 0.02, v0 + 0.05)
  r.cyl(g, 0.012, 0.012, niche[1] - niche[0] - 0.08, f.brass, (niche[0] + niche[1]) / 2, 1.86, v0 + 0.26, 10).rotation.z = PI / 2
  for (let i = 0; i < 5; i++) {
    const u = niche[0] + 0.1 + i * 0.09
    r.box(g, 0.02, 0.1, 0.1, f.brass, u, 1.80, v0 + 0.26)
    r.soft(g, 0.055, 0.56, 0.30, 0.03, i % 2 ? f.sheet : f.bedding, u, 1.46, v0 + 0.3)
  }
  r.span(g, f.walnut, niche[0], niche[1], 1.08, 1.12, v0 + 0.04, S.v1 - 0.02)
  for (let i = 0; i < 3; i++) r.span(g, f.bedding, niche[0] + 0.07, niche[1] - 0.07, 1.12 + i * 0.07, 1.17 + i * 0.07, v0 + 0.1, S.v1 - 0.08)
  r.span(g, f.led, niche[0] + 0.05, niche[1] - 0.05, 1.04, 1.07, v0 + 0.06, v0 + 0.1)
  r.span(g, f.steel, niche[0] + 0.1, niche[1] - 0.1, 0.18, 0.46, v0 + 0.1, v0 + 0.42)
  r.box(g, 0.06, 0.05, 0.012, f.brass, (niche[0] + niche[1]) / 2 + 0.12, 0.32, v0 + 0.098)

  // Opposite: the luggage bench and the minibar cabinet against the bathroom wall.
  const b = ENTRY.bench
  const bv = ENTRY.bath.v1 + ENTRY.wallT
  r.span(g, f.walnut, b.u0, b.u1, 0.26, b.h, bv, bv + b.depth)
  r.soft(g, b.u1 - b.u0 - 0.04, 0.09, b.depth - 0.05, 0.03, f.taupe, (b.u0 + b.u1) / 2, b.h + 0.03, bv + b.depth / 2)
  for (const [a, c] of [[b.u0 + 0.07, bv + 0.07], [b.u1 - 0.07, bv + 0.07], [b.u0 + 0.07, bv + b.depth - 0.07], [b.u1 - 0.07, bv + b.depth - 0.07]])
    r.cyl(g, 0.016, 0.014, 0.26, f.bronze, a, 0.13, c, 8)

  const mb = ENTRY.minibar
  r.span(g, f.walnut, mb.u0, mb.u1, 0.06, mb.h, bv, bv + mb.depth)
  r.span(g, f.stone, mb.u0 - 0.015, mb.u1 + 0.015, mb.h, mb.h + 0.03, bv, bv + mb.depth + 0.015)
  r.panel(g, f.flutedOak(mb.u1 - mb.u0), mb.u0 + 0.01, mb.u1 - 0.01, 0.10, mb.h - 0.02, bv + mb.depth, bv + mb.depth + 0.018)
  r.box(g, 0.24, 0.014, 0.02, f.brass, (mb.u0 + mb.u1) / 2, mb.h - 0.12, bv + mb.depth + 0.028)
  // The tray on it: a kettle, two glasses and a small bowl.
  const mv = bv + mb.depth / 2
  buildMiniFridge(r, g, { body: f.steel, bezel: f.stoneDark, door: f.stoneDark, handle: f.brass }, {
    u: mb.u0 + 0.28, v: bv + 0.015, width: 0.44, height: mb.h - 0.12, depth: mb.depth - 0.03, y: 0.08,
  })
  r.tray(g, mb.u0 + 0.30, mv, mb.h + 0.03, 0.34, 0.26)
  r.cyl(g, 0.055, 0.065, 0.17, f.satin, mb.u0 + 0.22, mb.h + 0.12, mv, 18)
  for (const o of [-0.06, 0.06]) r.cyl(g, 0.033, 0.028, 0.09, f.screen, mb.u0 + 0.42, mb.h + 0.08, mv + o, 14)
  r.object(g, mb.u1 - 0.22, mv, mb.h + 0.03, 0.14, true)
}
