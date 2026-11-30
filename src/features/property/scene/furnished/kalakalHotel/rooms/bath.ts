import type { Object3D } from 'three'
import { BATH, ENTRY, S } from './plan'
import { rectPts, type Room } from './parts'

/*
 * The Deluxe Room's bathroom, in the room's own language: the same warm stone, walnut and dark
 * bronze, the same hidden warm light. 3.00 × 3.15 m, off the dressing passage.
 *
 * No bathtub, as the brief sets out. Instead:
 *
 *   shower    1.40 × 1.50 m, walk-in behind two frameless screens that leave the corner open, with
 *             a square rain head overhead, a hand shower and a thermostatic mixer on the wall, a
 *             lit niche for bottles, a marble bench and a bronze channel drain
 *   vanity    1.25 m of floating walnut under a marble counter, a shallow stone basin, a tall
 *             bronze mixer, a back-lit mirror over it and a warm line under the counter
 *   WC        wall-hung, in its own bay behind a stub wall, on a duct with a bronze flush plate
 *   fittings  heated towel ladder with two towels, robe hooks, amenity tray and bottles, folded
 *             towels, a bowl of leaves, a bath mat and a bin
 */

const PI = Math.PI

export function buildBath(r: Room, g: Object3D) {
  const { f } = r
  const b = ENTRY.bath
  const H = S.bathCeiling

  /* ---------- surfaces ---------- */

  // Marble floor, with the shower tray dropped and laid in a smaller tile.
  r.span(g, f.marble, b.u0, b.u1, -0.02, 0, b.v0, b.v1)
  const sh = BATH.shower
  r.span(g, f.marbleTile, sh.u0, sh.u1, -0.02, -0.012, sh.v0, sh.v1)
  r.span(g, f.bronze, sh.u0 + 0.05, sh.u1 - 0.05, -0.012, -0.004, sh.v1 - 0.06, sh.v1 - 0.02)

  // Book-matched marble to the wet walls, warm plaster elsewhere, a walnut band at the door.
  r.span(g, f.marble, b.u0, b.u0 + 0.02, 0, H, b.v0, b.v1)
  r.span(g, f.marble, b.u0, b.u1, 0, H, b.v0, b.v0 + 0.02)
  r.span(g, f.marble, b.u1 - 0.02, b.u1, 0, H, b.v0, b.v1)
  r.span(g, f.plaster, b.u0, b.u1, 0, H, b.v1 - 0.02, b.v1)

  // Ceiling, with three downlights and a slot over the shower.
  r.plate(g, rectPts(b.u0, b.u1, b.v0, b.v1), [], H, f.ceiling)
  for (const [u, v] of [[1.00, 2.40], [2.20, 2.40], [2.45, 0.95]])
    r.cyl(g, 0.042, 0.048, 0.016, f.downlight, u, H - 0.012, v, 12)
  r.span(g, f.downlight, sh.u0 + 0.24, sh.u1 - 0.24, H - 0.015, H - 0.002, sh.v1 - 0.44, sh.v1 - 0.34)

  buildShower(r, g)
  buildVanity(r, g)
  buildWC(r, g)
  buildFittings(r, g)
}

/* ---------- the shower ---------- */

function buildShower(r: Room, g: Object3D) {
  const { f } = r
  const s = BATH.shower
  const sc = BATH.screens
  const H = S.bathCeiling

  // Two frameless screens: a slim bronze channel at the floor, a polished edge at the top, and a
  // single stay back to the wall. Nothing else — no posts, no frame.
  r.span(g, f.screen, sc.alongV.u0, sc.alongV.u1, 0.012, sc.h, s.v1 - 0.005, s.v1 + 0.005)
  r.span(g, f.bronze, sc.alongV.u0, sc.alongV.u1, 0, 0.022, s.v1 - 0.014, s.v1 + 0.014)
  r.span(g, f.brass, sc.alongV.u0, sc.alongV.u1, sc.h - 0.012, sc.h, s.v1 - 0.009, s.v1 + 0.009)
  r.span(g, f.screen, s.u1 - 0.005, s.u1 + 0.005, 0.012, sc.h, sc.alongU.v0, sc.alongU.v1)
  r.span(g, f.bronze, s.u1 - 0.014, s.u1 + 0.014, 0, 0.022, sc.alongU.v0, sc.alongU.v1)
  r.span(g, f.brass, s.u1 - 0.009, s.u1 + 0.009, sc.h - 0.012, sc.h, sc.alongU.v0, sc.alongU.v1)
  // The rain head on its arm, and the mixer and hand shower on the wall.
  const ro = BATH.rose
  r.span(g, f.brass, ro.u - ro.s / 2, ro.u + ro.s / 2, H - 0.05, H - 0.028, ro.v - ro.s / 2, ro.v + ro.s / 2)
  r.span(g, f.satin, ro.u - ro.s / 2 + 0.014, ro.u + ro.s / 2 - 0.014, H - 0.058, H - 0.05, ro.v - ro.s / 2 + 0.014, ro.v + ro.s / 2 - 0.014)
  r.cyl(g, 0.016, 0.016, 0.03, f.brass, ro.u, H - 0.015, ro.v, 10)
  const mv = BATH.mixer.v
  r.span(g, f.bronze, s.u0, s.u0 + 0.045, 1.02, 1.14, mv - 0.13, mv + 0.13)
  for (const o of [-0.08, 0.08]) r.cyl(g, 0.026, 0.026, 0.05, f.brass, s.u0 + 0.06, 1.08, mv + o, 12).rotation.z = PI / 2
  r.cyl(g, 0.012, 0.012, 0.52, f.bronze, s.u0 + 0.03, 1.55, mv + 0.26, 10)
  r.cyl(g, 0.022, 0.028, 0.14, f.brass, s.u0 + 0.06, 1.72, mv + 0.26, 12).rotation.x = 0.5

  // The lit niche for bottles, and the marble bench.
  const n = BATH.niche
  r.span(g, f.stoneDark, s.u0 + 0.02, s.u0 + n.depth, n.y0, n.y1, n.v0, n.v1)
  r.span(g, f.led, s.u0 + 0.02, s.u0 + n.depth, n.y1 - 0.022, n.y1 - 0.004, n.v0, n.v1)
  r.span(g, f.marble, s.u0 + 0.02, s.u0 + n.depth + 0.015, n.y0, n.y0 + 0.018, n.v0 - 0.015, n.v1 + 0.015)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.026, 0.028, 0.14 + i * 0.02, f.ceramic, s.u0 + 0.06, n.y0 + 0.09 + i * 0.01, n.v0 + 0.14 + i * 0.16, 12)
  const se = BATH.seat
  r.span(g, f.marble, se.u0, se.u1, se.h - 0.05, se.h, se.v0, se.v1)
  r.span(g, f.bronze, se.u0, se.u0 + 0.04, 0.02, se.h - 0.05, se.v0 + 0.04, se.v1 - 0.04)
  r.soft(g, 0.24, 0.07, 0.2, 0.03, f.bedding, se.u1 - 0.18, se.h + 0.035, (se.v0 + se.v1) / 2)
}

/* ---------- the vanity ---------- */

function buildVanity(r: Room, g: Object3D) {
  const { f } = r
  const v = BATH.vanity
  const b = BATH.basin
  const wall = ENTRY.bath.v0 + 0.02

  // Floating walnut carcass, fluted to the front, under a marble counter with a thick edge.
  r.span(g, f.walnut, v.u0, v.u1, v.body, v.top - 0.03, wall, wall + v.depth)
  r.panel(g, f.flutedWalnut(v.u1 - v.u0), v.u0, v.u1, v.body, v.top - 0.03, wall + v.depth - 0.02, wall + v.depth)
  r.span(g, f.marble, v.u0 - 0.02, v.u1 + 0.02, v.top - 0.03, v.top, wall, wall + v.depth + 0.02)
  r.span(g, f.led, v.u0 + 0.05, v.u1 - 0.05, v.body - 0.022, v.body - 0.004, wall + 0.06, wall + v.depth - 0.04)
  r.box(g, 0.3, 0.014, 0.02, f.brass, (v.u0 + v.u1) / 2, v.top - 0.13, wall + v.depth + 0.012)

  // A shallow stone basin standing on the counter, with a tall bronze mixer behind it.
  r.cyl(g, b.r, b.r * 0.86, b.h, f.marble, b.u, v.top + b.h / 2, wall + b.v, 32)
  r.cyl(g, b.r - 0.03, b.r - 0.03, 0.02, f.stoneDark, b.u, v.top + b.h - 0.008, wall + b.v, 28)
  r.cyl(g, 0.019, 0.022, 0.30, f.brass, b.u, v.top + 0.15, wall + 0.09, 14)
  r.box(g, 0.034, 0.034, 0.15, f.brass, b.u, v.top + 0.285, wall + 0.16)
  r.box(g, 0.022, 0.09, 0.022, f.brass, b.u + 0.10, v.top + 0.09, wall + 0.09)

  // The back-lit mirror, in a slim bronze frame with a warm halo behind it.
  const m = BATH.mirror
  r.span(g, f.lamp, m.u0 - 0.04, m.u1 + 0.04, m.y0 - 0.04, m.y1 + 0.04, wall - 0.004, wall + 0.012)
  r.span(g, f.mirror, m.u0, m.u1, m.y0, m.y1, wall + 0.012, wall + 0.028)
  for (const u of [m.u0 - 0.018, m.u1]) r.span(g, f.bronze, u, u + 0.018, m.y0 - 0.018, m.y1 + 0.018, wall + 0.01, wall + 0.032)
  for (const y of [m.y0 - 0.018, m.y1]) r.span(g, f.bronze, m.u0 - 0.018, m.u1 + 0.018, y, y + 0.018, wall + 0.01, wall + 0.032)

  // Dressed: an amenity tray with bottles, folded towels, a bowl of leaves.
  const cv = wall + v.depth - 0.16
  r.tray(g, v.u0 + 0.20, cv, v.top, 0.22, 0.16)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.019, 0.021, 0.085 + i * 0.015, f.ceramic, v.u0 + 0.15 + i * 0.05, v.top + 0.05, cv, 10)
  for (let i = 0; i < 2; i++) r.soft(g, 0.19, 0.055, 0.14, 0.02, f.bedding, v.u1 - 0.16, v.top + 0.03 + i * 0.055, cv - 0.02)
  r.foliage(g, v.u0 + 0.52, cv + 0.02, v.top, 0.62)
}

/* ---------- the WC bay and the fittings ---------- */

function buildWC(r: Room, g: Object3D) {
  const { f } = r
  const w = BATH.wc
  const d = BATH.duct
  const sc = BATH.screen

  // The duct the pan hangs off, with a bronze flush plate, and the stub wall that screens the bay.
  r.span(g, f.marble, w.u1 - d.t, w.u1, 0, d.h, d.v0, d.v1)
  r.span(g, f.stone, w.u1 - d.t - 0.015, w.u1, d.h, d.h + 0.025, d.v0 - 0.015, d.v1 + 0.015)
  r.span(g, f.brass, w.u1 - d.t - 0.008, w.u1 - d.t, 0.92, 1.05, (d.v0 + d.v1) / 2 - 0.09, (d.v0 + d.v1) / 2 + 0.09)
  r.span(g, f.marble, sc.u0, sc.u1, 0, sc.h, sc.v, sc.v + sc.t)
  r.span(g, f.stone, sc.u0 - 0.015, sc.u1, sc.h, sc.h + 0.025, sc.v - 0.015, sc.v + sc.t + 0.015)

  // The pan: wall-hung, rimless, with a soft-close seat and lid.
  const cv = (w.v0 + w.v1) / 2
  r.soft(g, w.u1 - d.t - w.u0, 0.30, w.v1 - w.v0, 0.10, f.ceramic, (w.u0 + w.u1 - d.t) / 2, w.seat - 0.14, cv)
  r.soft(g, w.u1 - d.t - w.u0 - 0.02, 0.035, w.v1 - w.v0 - 0.03, 0.02, f.ceramic, (w.u0 + w.u1 - d.t) / 2, w.seat + 0.015, cv)
  r.soft(g, w.u1 - d.t - w.u0 - 0.02, 0.028, w.v1 - w.v0 - 0.03, 0.02, f.ceramicDark, (w.u0 + w.u1 - d.t) / 2 + 0.02, w.seat + 0.06, cv)
  // Paper holder and brush beside it.
  // Paper holder on the screening wall, where it is reached from the pan.
  r.cyl(g, 0.030, 0.030, 0.11, f.ceramic, sc.u0 + 0.34, 0.80, sc.v + sc.t + 0.07, 14).rotation.z = PI / 2
  r.box(g, 0.12, 0.012, 0.012, f.brass, sc.u0 + 0.34, 0.80, sc.v + sc.t + 0.012)
}

function buildFittings(r: Room, g: Object3D) {
  const { f } = r
  const b = ENTRY.bath
  const t = BATH.towels

  // Heated towel ladder on the passage wall, with two towels over it.
  for (const u of [t.u0, t.u1]) r.cyl(g, 0.011, 0.011, t.y1 - t.y0, f.brass, u, (t.y0 + t.y1) / 2, b.v1 - 0.05, 10)
  for (let i = 0; i < 4; i++) {
    const y = t.y0 + 0.06 + (i * (t.y1 - t.y0 - 0.12)) / 3
    r.cyl(g, 0.011, 0.011, t.u1 - t.u0, f.brass, (t.u0 + t.u1) / 2, y, b.v1 - 0.05, 10).rotation.z = PI / 2
  }
  for (const [u, y, w] of [[t.u0 + 0.20, t.y1 - 0.02, 0.34], [t.u1 - 0.20, t.y1 - 0.30, 0.30]] as const) {
    r.soft(g, w, 0.46, 0.055, 0.02, f.bedding, u, y - 0.23, b.v1 - 0.082)
    r.soft(g, w, 0.46, 0.055, 0.02, f.bedding, u, y - 0.23, b.v1 - 0.028)
  }
  // Robe hooks by the door, a bath mat, and a bin in the corner.
  for (const u of [0.42, 0.56]) r.box(g, 0.022, 0.07, 0.05, f.brass, u, 1.72, b.v1 - 0.045)
  const m = BATH.mat
  r.soft(g, m.u1 - m.u0, 0.022, m.v1 - m.v0, 0.009, f.bathMat, (m.u0 + m.u1) / 2, 0.011, (m.v0 + m.v1) / 2)
  r.cyl(g, 0.095, 0.085, 0.27, f.satin, b.u1 - 0.22, 0.135, b.v1 - 0.24, 18)
  r.cyl(g, 0.098, 0.098, 0.02, f.bronze, b.u1 - 0.22, 0.28, b.v1 - 0.24, 18)
}
