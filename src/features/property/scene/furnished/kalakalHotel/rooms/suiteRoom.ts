import type { Material, Object3D } from 'three'
import { arcRing, rectPts, type Room } from './parts'
import { seeded, spray } from './premiumRoom'
import {
  add, buttoned, contact, drapeOver, fall, group, lathe, oct, pillow, put, sweep, torus,
  type Wall,
} from './luxuryRoom'
import type { SuiteFinishes } from './suiteFinishes'
import type { SuiteLayout } from './suitePlan'
import { buildMiniFridge, buildWallTv } from './appliances'

/*
 * One Luxury Suite without Jacuzzi — the bedroom and its bathroom — built in the room's own
 * (u, y, v) frame. See ./suitePlan.ts for the setting-out and the reference it follows.
 *
 * u runs from the corridor wall to the bed wall; v across, the glass on the v1 side. So the bed's
 * arched alcove and the window wall meet in a corner, as the photograph has them.
 *
 * The craft helpers (channel tufting, cloth that falls in folds, swept metal, filled pillows,
 * contact shadows) come from ./luxuryRoom, so the two suites are built the same way.
 */

const PI = Math.PI
type F = SuiteFinishes
type L = SuiteLayout
type V3 = [number, number, number]

/* ---------- the shell ---------- */

/** Skirting and the deep plain cornice along a wall. */
function mouldings(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, l: L) {
  const S = l.S
  if (a1 - a0 < 0.05) return
  put(r, g, w, f.moulding, a0, a1, 0, S.skirt, 0, 0.02)
  put(r, g, w, f.moulding, a0, a1, S.skirt - 0.03, S.skirt, 0, 0.03)
  const fy = S.frieze
  put(r, g, w, f.moulding, a0, a1, fy, fy + 0.04, 0, 0.035)
  put(r, g, w, f.moulding, a0, a1, fy + 0.04, fy + 0.11, 0, 0.075)
  put(r, g, w, f.moulding, a0, a1, fy + 0.11, fy + 0.17, 0, 0.12)
  put(r, g, w, f.moulding, a0, a1, fy + 0.17, S.tray, 0, 0.155)
}

/** A quiet recessed wall panel: a slim moulded frame, as the reference's walls carry. */
function panel(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, y0: number, y1: number) {
  const b = 0.035
  put(r, g, w, f.moulding, a0, a1, y1 - b, y1, 0, 0.014)
  put(r, g, w, f.moulding, a0, a1, y0, y0 + b, 0, 0.014)
  put(r, g, w, f.moulding, a0, a0 + b, y0, y1, 0, 0.014)
  put(r, g, w, f.moulding, a1 - b, a1, y0, y1, 0, 0.014)
}

function panels(r: Room, f: F, g: Object3D, w: Wall, from: number, to: number, l: L) {
  const S = l.S
  if (to - from < 0.7) return
  const n = Math.max(1, Math.round((to - from) / 1.5))
  const pw = (to - from) / n
  for (let i = 0; i < n; i++) panel(r, f, g, w, from + i * pw + 0.16, from + (i + 1) * pw - 0.16, S.skirt + 0.2, S.frieze - 0.26)
}

/**
 * The bed wall: a tall arched alcove, its head a half-round, lined with blue-grey velvet in deep
 * vertical channels, inside a cream reveal edged in gold.
 */
function alcove(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const a = l.alcove
  const vc = l.vc
  const face = S.u1
  // The arch: its crown kept below the frieze so cream wall still shows above it, and its
  // springing never lower than door height.
  const crown = Math.min(a.crown, S.frieze - 0.14)
  const rad = Math.min(a.half, crown - 1.05)
  const spring = crown - rad

  // The velvet lining: deep vertical channels filling the arch, tight against one another.
  const n = Math.max(7, Math.round((rad * 2) / 0.26))
  const cw = (rad * 2) / n
  for (let i = 0; i < n; i++) {
    const cv = vc - rad + cw * (i + 0.5)
    const dv = Math.abs(cv - vc) / rad
    const top = spring + Math.sqrt(Math.max(0, 1 - dv * dv)) * rad - 0.015
    r.soft(g, 0.08, top - 0.05, cw - 0.004, 0.032, f.blue, face - 0.055, (0.05 + top) / 2, cv)
  }
  // A plain back behind them, so no gap shows through to the wall.
  r.span(g, f.blueDeep, face - 0.018, face - 0.006, 0, crown, vc - rad, vc + rad)
  r.span(g, f.d.stoneDark, face - 0.085, face - 0.03, 0, 0.05, vc - rad, vc + rad)

  // The surround: a cream moulding swept just outside the channels, with a slim gold line inside
  // it. Both stand clear of the velvet rather than cutting through it.
  const ring = (radius: number, u: number): V3[] =>
    Array.from({ length: 29 }, (_, i) => {
      const t = (i / 28) * PI
      return [u, spring + Math.sin(t) * radius, vc - Math.cos(t) * radius] as V3
    })
  sweep(g, `sAlcBand${l.key}`, ring(rad + 0.06, face - 0.022), () => 0.055, f.moulding, 56, 10)
  sweep(g, `sAlcGold${l.key}`, ring(rad + 0.012, face - 0.062), () => 0.011, f.gold, 56, 8)
  for (const s2 of [-1, 1]) {
    r.span(g, f.moulding, face - 0.077, face, 0, spring, vc + s2 * (rad + 0.06) - 0.055, vc + s2 * (rad + 0.06) + 0.055)
    r.span(g, f.gold, face - 0.073, face - 0.051, 0.03, spring, vc + s2 * (rad + 0.012) - 0.011, vc + s2 * (rad + 0.012) + 0.011)
  }
}

function shell(r: Room, f: F, g: Object3D, l: L) {
  if (l.curved) return curvedShell(r, f, g, l)
  const S = l.S
  const b = l.bath
  const t = l.wallT
  const door = l.door
  const top = S.ceiling
  const bf = b.v1 + t
  const bs = b.u1 + t

  // Cream marble to the bedroom; the bathroom lays its own, a shade different in scale.
  r.span(g, f.floor, b.u1, S.u1 + 0.1, -0.02, 0, S.v0, S.v1 + 0.1)
  r.span(g, f.floor, S.u0, b.u1, -0.02, 0, bf - t, S.v1 + 0.1)
  r.span(g, f.d.stoneDark, 0, l.depth, -0.06, -0.02, 0, l.width)

  // The corridor wall round the door, the two side walls, the bed wall.
  if (l.doorOn === 'u0') {
    r.span(g, f.wall, 0, S.u0, 0, top, 0, door.a0)
    r.span(g, f.wall, 0, S.u0, 0, top, door.a1, l.width)
    r.span(g, f.wall, 0, S.u0, door.h, top, door.a0, door.a1)
  } else {
    r.span(g, f.wall, 0, door.a0, 0, top, 0, S.v0)
    r.span(g, f.wall, door.a1, l.depth, 0, top, 0, S.v0)
    r.span(g, f.wall, door.a0, door.a1, door.h, top, 0, S.v0)
  }
  if (l.doorOn === 'u0') r.span(g, f.wall, 0, l.depth, 0, top, 0, S.v0)
  r.span(g, f.wall, S.u1, l.depth, 0, top, 0, l.width)

  // The bathroom block: its long wall to the room, and its end wall with the door in it.
  const bd = l.bathDoor
  r.span(g, f.wall, S.u0, b.u1 + t, 0, top, b.v1, bf)
  r.span(g, f.wall, b.u1, bs, 0, top, S.v0, bd.v0)
  r.span(g, f.wall, b.u1, bs, 0, top, bd.v1, b.v1)
  r.span(g, f.wall, b.u1, bs, bd.h, top, bd.v0, bd.v1)
  r.plate(g, rectPts(b.u0, b.u1, b.v0, b.v1), [], 2.45, f.ceiling)

  // The walls as the room sees them.
  const W = {
    v0: { along: 'u', at: S.v0, into: 1 } as Wall,
    v1: { along: 'u', at: S.v1, into: -1 } as Wall,
    u0: { along: 'v', at: S.u0, into: 1 } as Wall,
    u1: { along: 'v', at: S.u1, into: -1 } as Wall,
    bathSide: { along: 'u', at: bf, into: 1 } as Wall,
    bathEnd: { along: 'v', at: bs, into: 1 } as Wall,
  }
  mouldings(r, f, g, W.v0, bs, S.u1, l)
  mouldings(r, f, g, W.v1, S.u0, S.u1, l)
  mouldings(r, f, g, W.u0, bf, S.v1, l)
  mouldings(r, f, g, W.u1, S.v0, S.v1, l)
  mouldings(r, f, g, W.bathSide, S.u0, bs, l)
  mouldings(r, f, g, W.bathEnd, S.v0, bf, l)
  panels(r, f, g, W.v0, bs + 0.1, S.u1 - 0.1, l)
  if (l.doorOn === 'u0') panels(r, f, g, W.u0, bf + 0.1, door.a0 - 0.3, l)
  panels(r, f, g, W.bathSide, S.u0 + 0.1, bs - 0.1, l)
  panels(r, f, g, W.bathEnd, S.v0 + 0.1, bf - 0.1, l)
  panels(r, f, g, W.u1, S.v0 + 0.1, l.vc - l.alcove.half - 0.3, l)

  // The doors: tall cream leaves in slim architraves, with gold levers.
  if (l.doorOn === 'u0') doorway(r, f, g, W.u0, door.a0, door.a1, door.h, 2)
  else doorway(r, f, g, W.v0, door.a0, door.a1, door.h, 2)
  doorway(r, f, g, W.bathEnd, bd.v0, bd.v1, bd.h, 1)

  // The ceiling: a flat field, a shallow cove round it, and recessed downlights.
  const H = S.tray
  const hole: [number, number][] = [[S.u0 + 0.5, S.v0 + 0.5], [S.u1 - 0.5, S.v0 + 0.5], [S.u1 - 0.5, S.v1 - 0.5], [S.u0 + 0.5, S.v1 - 0.5]]
  r.plate(g, [[S.u0, S.v0], [S.u1, S.v0], [S.u1, S.v1], [S.u0, S.v1]], [hole], H, f.ceiling)
  r.ribbon(g, hole, H, H + 0.14, f.ceilingFace)
  r.ribbon(g, hole.map(([a, c]) => [a + 0.05, c + 0.05] as [number, number]), H + 0.012, H + 0.05, f.led)
  r.plate(g, hole, [], H + 0.14, f.ceiling)
  for (const [u, v] of [[S.u1 - 0.9, S.v0 + 0.8], [S.u1 - 0.9, S.v1 - 0.8], [S.u0 + 1.0, S.v1 - 0.8], [(S.u0 + S.u1) / 2, S.v0 + 0.8]]) {
    r.cyl(g, 0.034, 0.034, 0.01, f.downlight, u, H - 0.008, v, 12)
    r.cyl(g, 0.046, 0.046, 0.012, f.gold, u, H - 0.004, v, 12)
  }

  alcove(r, f, g, l)
  chandelier(r, f, g, l)
}

/**
 * The bed's own frame turned onto the party wall: everything set out against the bed wall at
 * u = S.u1 (the bed, its alcove, the olive) lands on v = S.v0 with its centre line at u = bedU,
 * and the glass side of it towards the curve. See makeTowerCurved in ./suitePlan.ts.
 */
function bedFrame(g: Object3D, l: L) {
  return l.curved ? group(g, l.curved.bedU - l.vc, 0, l.S.u1 + l.S.v0, PI / 2) : g
}

/** The shell of a suite laid to the tower's curve: straight walls where they are, glass on the curve. */
function curvedShell(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const C = l.curved!
  const out = C.outline
  const b = l.bath
  const t = l.wallT
  const door = l.door
  const top = S.ceiling
  const bf = b.v1 + t
  const bs = b.u1 + t
  const [uP] = out[0]
  const vE = out[out.length - 1][1]
  const room: [number, number][] = [[0, 0], ...out]
  const bathPoly = rectPts(b.u0, b.u1, b.v0, b.v1)

  // Cream marble to the bedroom, round the bathroom; the bathroom lays its own.
  r.plate(g, room, [bathPoly], 0, f.floor, true)
  r.plate(g, room, [], -0.03, f.d.stoneDark, true)

  // The entrance wall round the door, the party wall.
  r.span(g, f.wall, 0, S.u0, 0, top, 0, door.a0)
  r.span(g, f.wall, 0, S.u0, 0, top, door.a1, vE + 0.3)
  r.span(g, f.wall, 0, S.u0, door.h, top, door.a0, door.a1)
  r.span(g, f.wall, 0, uP + 0.3, 0, top, 0, S.v0)

  // The bathroom block, as in the rectangular suites.
  const bd = l.bathDoor
  r.span(g, f.wall, S.u0, b.u1 + t, 0, top, b.v1, bf)
  r.span(g, f.wall, b.u1, bs, 0, top, S.v0, bd.v0)
  r.span(g, f.wall, b.u1, bs, 0, top, bd.v1, b.v1)
  r.span(g, f.wall, b.u1, bs, bd.h, top, bd.v0, bd.v1)
  r.plate(g, bathPoly, [], 2.45, f.ceiling)

  const W = {
    v0: { along: 'u', at: S.v0, into: 1 } as Wall,
    u0: { along: 'v', at: S.u0, into: 1 } as Wall,
    bathSide: { along: 'u', at: bf, into: 1 } as Wall,
    bathEnd: { along: 'v', at: bs, into: 1 } as Wall,
  }
  const half = l.alcove.half + 0.06
  mouldings(r, f, g, W.v0, bs, uP - 0.05, l)
  mouldings(r, f, g, W.u0, bf, vE - 0.05, l)
  mouldings(r, f, g, W.bathSide, S.u0, bs, l)
  mouldings(r, f, g, W.bathEnd, S.v0, bf, l)
  panels(r, f, g, W.v0, bs + 0.1, C.bedU - half - 0.3, l)
  if (uP - 0.3 - (C.bedU + half + 0.3) > 0.5) panels(r, f, g, W.v0, C.bedU + half + 0.3, uP - 0.3, l)
  panels(r, f, g, W.u0, bf + 0.1, door.a0 - 0.3, l)
  panels(r, f, g, W.bathSide, S.u0 + 0.1, bs - 0.1, l)
  panels(r, f, g, W.bathEnd, S.v0 + 0.1, bf - 0.1, l)
  doorway(r, f, g, W.u0, door.a0, door.a1, door.h, 2)
  doorway(r, f, g, W.bathEnd, bd.v0, bd.v1, bd.h, 1)

  // The ceiling: a flat field over the whole curve, the cove opening following it.
  const H = S.tray
  const cove = C.cove
  r.plate(g, room, [cove], H, f.ceiling)
  r.ribbon(g, [...cove, cove[0]], H, H + 0.14, f.ceilingFace)
  r.plate(g, cove, [], H + 0.14, f.ceiling)
  for (const [u, v] of [[C.bedU - 2.0, S.v0 + 0.3], [C.bedU + 1.9, S.v0 + 0.3], [S.u0 + 0.3, S.v1 - 0.8], [bs + 0.3, bf + 0.3]]) {
    r.cyl(g, 0.034, 0.034, 0.01, f.downlight, u, H - 0.008, v, 12)
    r.cyl(g, 0.046, 0.046, 0.012, f.gold, u, H - 0.004, v, 12)
  }

  alcove(r, f, bedFrame(g, l), l)
  chandelier(r, f, g, l)
}

/** The curtain wall laid along the curve, a straight run of it to each chord of about 1.5 m. */
function curvedGlass(r: Room, f: F, g: Object3D, l: L) {
  const out = l.curved!.outline
  const cum = [0]
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]))
  const total = cum[cum.length - 1]
  const pointAt = (d: number): [number, number] => {
    let i = 1
    while (i < out.length - 1 && cum[i] < d) i++
    const k = (d - cum[i - 1]) / Math.max(1e-9, cum[i] - cum[i - 1])
    return [out[i - 1][0] + k * (out[i][0] - out[i - 1][0]), out[i - 1][1] + k * (out[i][1] - out[i - 1][1])]
  }
  const n = Math.max(1, Math.round(total / 1.5))
  const pts = Array.from({ length: n + 1 }, (_, i) => pointAt((total * i) / n))
  const ref: [number, number] = [3.0, 2.0]
  for (let i = 1; i < pts.length; i++) {
    let [p1, p2] = [pts[i - 1], pts[i]]
    const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]
    // Local u along the chord, local +v out through the glass: a proper turn, so the chord is
    // taken whichever way round puts the room on its −v side.
    if (-(p2[1] - p1[1]) * (mid[0] - ref[0]) + (p2[0] - p1[0]) * (mid[1] - ref[1]) < 0) [p1, p2] = [p2, p1]
    const fw = Math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    const tu = (p2[0] - p1[0]) / fw
    const tv = (p2[1] - p1[1]) / fw
    const fl: L = { ...l, key: `${l.key}${i}`, curved: undefined, S: { ...l.S, u0: 0, u1: fw, v1: 0 } }
    glassWall(r, f, group(g, p1[0], 0, p1[1], Math.atan2(-tv, tu)), fl)
  }
}

/** A doorway: a cream panelled leaf in a slim architrave, with a gold lever. */
function doorway(r: Room, f: F, g: Object3D, w: Wall, a0: number, a1: number, h: number, leaves: number) {
  const lw = (a1 - a0) / leaves
  for (let k = 0; k < leaves; k++) {
    const c0 = a0 + k * lw
    const c1 = c0 + lw
    put(r, g, w, f.lacquer, c0 + 0.004, c1 - 0.004, 0.005, h - 0.005, -0.018, 0.022)
    for (const [y0, y1] of [[0.18, 0.92], [1.06, h - 0.2]]) panel(r, f, g, { ...w, at: w.at + w.into * 0.022 }, c0 + 0.08, c1 - 0.08, y0, y1)
    const hx = leaves === 2 ? (k === 0 ? c1 - 0.07 : c0 + 0.07) : c1 - 0.09
    put(r, g, w, f.gold, hx - 0.016, hx + 0.016, 0.95, 1.12, 0.022, 0.032)
    put(r, g, w, f.gold, hx - 0.008, hx + 0.008, 1.0, 1.02, 0.032, 0.08)
  }
  put(r, g, w, f.moulding, a0 - 0.085, a0, 0, h + 0.085, 0, 0.038)
  put(r, g, w, f.moulding, a1, a1 + 0.085, 0, h + 0.085, 0, 0.038)
  put(r, g, w, f.moulding, a0 - 0.085, a1 + 0.085, h, h + 0.085, 0, 0.038)
}

/* ---------- the chandelier ---------- */

/** A tiered crystal chandelier on a long gold stem, as the reference hangs over the room. */
function chandelier(r: Room, f: F, g: Object3D, l: L) {
  const { u, v, y } = l.chandelier
  const top = l.S.tray + 0.13
  const rand = seeded(23)
  const drop = (x: number, yy: number, z: number, s: number, long = 1) => add(g, oct(), f.crystal, x, yy, z).scale.set(s, s * long, s * 0.7)
  lathe(g, 'sCanopy', [[0, 0], [0.12, 0], [0.1, 0.045], [0.03, 0.07], [0, 0.07]], f.gold, u, top - 0.07, v, 24)
  r.cyl(g, 0.012, 0.012, top - 0.07 - (y + 0.52), f.gold, u, (top - 0.07 + y + 0.52) / 2, v, 8)
  lathe(g, 'sStem', [[0, 0], [0.045, 0.02], [0.06, 0.07], [0.03, 0.12], [0.025, 0.36], [0.04, 0.44], [0.02, 0.52], [0, 0.52]], f.gold, u, y, v, 18)
  // Three rings of candle arms, widest at the bottom, as a tiered chandelier hangs.
  const tiers: [number, number, number][] = [[0.46, y + 0.12, 12], [0.33, y + 0.30, 9], [0.19, y + 0.45, 6]]
  for (const [R, yy, n] of tiers) {
    torus(g, R * 0.52, 0.011, f.gold, u, yy - 0.035, v, 36).rotation.x = PI / 2
    torus(g, R, 0.012, f.gold, u, yy + 0.02, v, 48).rotation.x = PI / 2
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2
      const arm = group(g, u, yy, v, -a)
      sweep(arm, `sArm${R}`, [[0.03, -0.02, 0], [R * 0.4, -0.08, 0], [R * 0.85, -0.05, 0], [R, 0.02, 0]], (t) => 0.008 - t * 0.003, f.gold, 18, 8)
      const cx = u + Math.cos(a) * R
      const cz = v + Math.sin(a) * R
      lathe(g, 'sCup', [[0, 0], [0.016, 0], [0.034, 0.016], [0.03, 0.024], [0, 0.024]], f.gold, cx, yy + 0.03, cz, 12)
      r.cyl(g, 0.01, 0.01, 0.1, f.porcelain, cx, yy + 0.11, cz, 8)
      add(g, oct(), f.bulb, cx, yy + 0.175, cz).scale.set(0.011, 0.022, 0.011)
      for (let q = 0; q < 3; q++) drop(cx, yy - 0.02 - q * 0.03, cz, 0.008)
    }
  }
  // The cascade: long strands of drops falling from the top ring to a point, the reference's
  // most obvious feature.
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * PI * 2 + rand() * 0.05
    for (let q = 0; q < 14; q++) {
      const t = q / 13
      const R = 0.2 + 0.26 * Math.sin(t * PI * 0.75) - 0.16 * t
      drop(u + Math.cos(a) * R, y + 0.5 - t * 0.86, v + Math.sin(a) * R, 0.0095 + rand() * 0.003, 1.35)
    }
  }
  lathe(g, 'sBowl', [[0, 0], [0.09, 0.025], [0.17, 0.08], [0.19, 0.11], [0, 0.09]], f.gold, u, y - 0.4, v, 28)
  lathe(g, 'sFinial', [[0, 0], [0.028, 0.03], [0.036, 0.07], [0.018, 0.11], [0, 0.13]], f.crystal, u, y - 0.52, v, 12)
}

/* ---------- the glass wall ---------- */

function glassWall(r: Room, f: F, g: Object3D, l: L) {
  if (l.curved) return curvedGlass(r, f, g, l)
  const S = l.S
  const v = S.v1
  const u0 = S.u0
  const u1 = S.u1
  const head = Math.min(S.ceiling - 0.46, S.tray - 0.08)
  const mid = Math.min(head - 0.42, 1.72)
  const silverDepth = 0.11
  // Full-height vision glass, with the same 1.5 m mullion rhythm and mid-storey transom as the
  // hotel's curtain wall. A silver spandrel sits below the ceiling band.
  r.span(g, f.glass, u0, u1, 0.05, head, v + 0.035, v + 0.055)
  r.span(g, f.silver, u0, u1, head, S.ceiling, v + 0.025, v + 0.095)
  r.span(g, f.silver, u0, u1, 0.02, 0.09, v + 0.015, v + 0.105)
  r.span(g, f.silver, u0, u1, mid - 0.035, mid + 0.035, v + 0.015, v + 0.105)
  for (let u = u0 + 1.5; u < u1 - 0.03; u += 1.5)
    r.span(g, f.silver, u - 0.0275, u + 0.0275, 0.05, head, v + 0.005, v + silverDepth)
  for (const u of [u0, u1 - 0.055]) r.span(g, f.silver, u, u + 0.055, 0.05, S.ceiling, v + 0.005, v + silverDepth)

  // Blue-grey curtains stay open at the sides so the exterior glass remains clear and visible.
  // Their gentle wave is modeled in the wall plane, with only narrow panels at each mullion.
  const foldedPanel = (a0: number, a1: number, yTop: number, depth: number, amplitude: number, folds: number, mat: Material, key: string) => {
    const line: [number, number][] = []
    const steps = folds * 8
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      line.push([a0 + (a1 - a0) * t, depth + Math.sin(t * folds * Math.PI * 2) * amplitude])
    }
    r.ribbon(g, line, 0.03, yTop, mat, false).name = key
  }
  // Slim gold track and gathered blue-grey curtains at the mullions.
  r.span(g, f.gold, u0, u1, head + 0.06, head + 0.085, v - 0.24, v - 0.19)
  const bays = Math.ceil((u1 - u0) / 1.5)
  for (let i = 0; i < bays; i++) {
    const a0 = u0 + (u1 - u0) * (i / bays)
    const a1 = u0 + (u1 - u0) * ((i + 1) / bays)
    const panelW = Math.min(0.26, (a1 - a0) * 0.2)
    foldedPanel(a0 + 0.03, a0 + panelW, head + 0.045, v - 0.20, 0.055, 8, f.drape, `suite_drape_${l.key}_${i}_a`)
    foldedPanel(a1 - panelW, a1 - 0.03, head + 0.045, v - 0.20, 0.055, 8, f.drape, `suite_drape_${l.key}_${i}_b`)
    // A small gold tie-back sits on each outer curtain panel at waist height.
    for (const u of [a0 + panelW * 0.52, a1 - panelW * 0.52])
      r.span(g, f.gold, u - 0.018, u + 0.018, 0.98, 1.025, v - 0.27, v - 0.13)
  }
}

/* ---------- the bed ---------- */

function bed(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const B = l.bed
  const hd = B.head
  const vc = l.vc
  const face = S.u1 - 0.085
  // The bed's own frame: x across the bed (along v), z from the headboard into the room (along −u).
  const bg = group(g, face, 0, vc, -PI / 2)

  // The headboard: tall, in deep vertical channels, on a slim cream frame.
  r.soft(bg, hd.half * 2 + 0.05, hd.y1 - hd.y0 + 0.05, 0.05, 0.02, f.boucleDeep, 0, (hd.y0 + hd.y1) / 2, -0.015)
  const n = Math.max(6, Math.round((hd.half * 2) / 0.235))
  const cw = (hd.half * 2) / n
  for (let i = 0; i < n; i++)
    r.soft(bg, cw - 0.012, hd.y1 - hd.y0, hd.depth - 0.04, 0.045, f.boucle, -hd.half + cw * (i + 0.5), (hd.y0 + hd.y1) / 2, 0.02 + (hd.depth - 0.04) / 2)
  r.soft(bg, hd.half * 2, hd.y0 + 0.02, 0.09, 0.02, f.boucleDeep, 0, (hd.y0 + 0.02) / 2, 0.03)

  // The base: a cream upholstered box on slim gold legs, with a shadow gap under it.
  const z0 = 0.08
  const z1 = z0 + B.length
  r.soft(bg, B.frame.half * 2, B.frame.h - 0.1, B.length, 0.04, f.boucleDeep, 0, 0.1 + (B.frame.h - 0.1) / 2, (z0 + z1) / 2)
  for (const [x, z] of [[-B.frame.half + 0.08, z1 - 0.08], [B.frame.half - 0.08, z1 - 0.08], [-B.frame.half + 0.08, z0 + 0.1], [B.frame.half - 0.08, z0 + 0.1]])
    r.cyl(bg, 0.016, 0.012, 0.1, f.gold, x, 0.05, z, 8)
  // Mattress, duvet rolling over its edges, the turned-down sheet.
  r.soft(bg, B.mattress.half * 2, B.mattress.top - B.frame.h, B.length - 0.06, 0.055, f.linen, 0, (B.frame.h + B.mattress.top) / 2, (z0 + z1) / 2)
  const dz0 = z0 + 0.52
  add(bg, drapeOver(`sDuvet${l.key}`, B.mattress.half * 2 - 0.06, 0.075, 0.3, z1 - dz0 + 0.02, 7, 0.028), f.linen, 0, B.mattress.top + 0.042, dz0)
  add(bg, fall(`sDuvetFoot${l.key}`, B.mattress.half * 2 + 0.05, 0.075, 0.3, 6, 0.022), f.linen, 0, B.mattress.top + 0.042, z1 - 0.055)
  add(bg, drapeOver(`sTurn${l.key}`, B.mattress.half * 2 - 0.05, 0.08, 0.2, 0.3, 5, 0.018), f.linenWarm, 0, B.mattress.top + 0.065, dz0 - 0.02)
  // The blue-grey throw, folded across the foot and falling down both sides.
  add(bg, drapeOver(`sThrow${l.key}`, B.mattress.half * 2 + 0.04, 0.085, 0.56, 0.6, 4, 0.038), f.throw, 0, B.mattress.top + 0.08, z1 - 0.86)

  // Pillows: two rows of white shams, then blue-grey and cream cushions.
  const pz = 0.3
  for (const s of [-1, 1]) {
    pillow(bg, f.linen, 0.64, 0.6, 0.22, f.linen, s * 0.44, B.mattress.top + 0.33, pz, 0.24)
    pillow(bg, f.linen, 0.62, 0.44, 0.19, f.linenWarm, s * 0.42, B.mattress.top + 0.24, pz + 0.22, 0.28)
    pillow(bg, f.gold, 0.42, 0.4, 0.16, f.blueChair, s * 0.28, B.mattress.top + 0.21, pz + 0.4, 0.22)
  }
  pillow(bg, f.gold, 0.46, 0.3, 0.15, f.boucle, 0, B.mattress.top + 0.19, pz + 0.44, 0.2)
  contact(g, f.contact, S.u1 - 0.085 - B.length / 2 - 0.1, vc, B.length + 0.5, B.frame.half * 2 + 0.5)

  // The night cabinets: cream reeded cases with slim gold pulls, on gold feet.
  for (const [i, s] of l.stands.entries()) {
    const v0 = s.vc - s.w / 2
    const v1 = s.vc + s.w / 2
    const u0 = S.u1 - s.d
    r.soft(g, s.d, s.h - 0.1, s.w, 0.02, f.lacquer, u0 + s.d / 2, 0.1 + (s.h - 0.1) / 2, s.vc)
    r.panel(g, f.reeded, u0 - 0.004, u0 + 0.01, 0.1, s.h - 0.02, v0 + 0.012, v1 - 0.012)
    r.span(g, f.lacquer, u0 - 0.014, S.u1 - 0.02, s.h - 0.03, s.h, v0 - 0.014, v1 + 0.014)
    for (const y of [0.3, 0.52]) r.span(g, f.gold, u0 - 0.02, u0 - 0.006, y - 0.008, y + 0.008, s.vc - 0.08, s.vc + 0.08)
    for (const vv of [v0 + 0.06, v1 - 0.06]) for (const uu of [u0 + 0.06, S.u1 - 0.1]) r.cyl(g, 0.014, 0.011, 0.1, f.gold, uu, 0.05, vv, 8)
    contact(g, f.contact, u0 + s.d / 2, s.vc, s.d + 0.26, s.w + 0.26)
    if (i === 0) bouquet(r, f, g, u0 + s.d * 0.5, s.h, s.vc, 0.5, 7)
    else {
      bouquet(r, f, g, u0 + s.d * 0.45, s.h, s.vc + 0.08, 0.42, 3)
      r.books(g, u0 + s.d * 0.55, s.vc - 0.16, s.h, 2)
    }
  }

  // The slim gold-and-crystal pendants hanging over each cabinet.
  for (const p of l.pendants) {
    const hang = Math.min(S.tray - 0.1, 2.5)
    r.cyl(g, 0.0035, 0.0035, S.tray - hang, f.gold, p.u, (S.tray + hang) / 2, p.v, 6)
    lathe(g, 'sPend', [[0, 0], [0.035, 0.02], [0.045, 0.1], [0.03, 0.2], [0.012, 0.26], [0, 0.27]], f.gold, p.u, hang - 0.3, p.v, 16)
    for (let q = 0; q < 10; q++) {
      const a = (q / 10) * PI * 2
      add(g, oct(), f.crystal, p.u + Math.cos(a) * 0.035, hang - 0.34, p.v + Math.sin(a) * 0.035).scale.set(0.011, 0.03, 0.009)
    }
    add(g, oct(), f.bulb, p.u, hang - 0.26, p.v).scale.set(0.016, 0.026, 0.016)
  }

  // The bench at the foot, cream bouclé on slim gold legs.
  const bn = l.bench
  const bu = (bn.u0 + bn.u1) / 2
  const seat = group(g, bu, bn.h - 0.07, vc)
  seat.rotation.x = -PI / 2
  r.soft(seat, bn.u1 - bn.u0, bn.half * 2, 0.07, 0.025, f.boucle, 0, 0, -0.02)
  buttoned(seat, f.boucle, `sBench${l.key}`, bn.half - 0.02, -(bn.u1 - bn.u0) / 2 + 0.02, () => (bn.u1 - bn.u0) / 2 - 0.02, 0.21, 0.26, 0.05, f.boucle)
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const lu = bu + t * ((bn.u1 - bn.u0) / 2 - 0.07)
    sweep(g, `sBenchLeg${l.key}`, [[lu, bn.h - 0.1, vc + s * (bn.half - 0.06)], [lu, 0.02, vc + s * (bn.half - 0.02)]], (q) => 0.016 - q * 0.005, f.gold, 10, 8)
  }
  contact(g, f.contact, bu, vc, (bn.u1 - bn.u0) + 0.25, bn.half * 2 + 0.25)

  r.panel(g, f.rug, l.rug.u0, l.rug.u1, 0.002, 0.016, l.rug.v0, l.rug.v1)
}

/** A loose bunch of white blooms in a pale vase. */
function bouquet(r: Room, f: F, g: Object3D, u: number, y: number, v: number, size: number, seed: number) {
  lathe(g, `sVase${size}`, [[0, 0], [0.07 * size, 0], [0.055 * size, 0.08 * size], [0.1 * size, 0.2 * size], [0.095 * size, 0.3 * size], [0.07 * size, 0.36 * size], [0, 0.36 * size]], f.porcelain, u, y, v, 24)
  const rand = seeded(seed)
  const topY = y + 0.36 * size
  for (let i = 0; i < Math.round(26 * size); i++) {
    const a = rand() * PI * 2
    const dd = Math.sqrt(rand()) * 0.2 * size
    const by = topY + 0.04 * size + (0.2 * size - dd) * 0.75 + rand() * 0.02
    r.bead(g, 0.034 * Math.sqrt(size), f.petal, u + Math.cos(a) * dd, by, v + Math.sin(a) * dd).scale.set(1, 0.78, 1)
  }
  for (let q = 0; q < Math.round(9 * size); q++) spray(g, f.lx.p, (q % 2) as 0 | 1, 0.15 * size, 0.26 * size, u, topY, v, q * 0.68, 0.9 + (q % 3) * 0.2)
}

/* ---------- the sitting group ---------- */

function sitting(r: Room, f: F, g: Object3D, l: L) {
  const s = l.sofa
  // The curved bouclé sofa, wrapped round the table and facing the windows.
  const so = group(g, s.u, 0, s.v, -PI / 2)
  const A = s.half
  const ring = (a: number, b: number) => arcRing(0, 0, a, b, -A, A, 22)
  r.solid(so, ring(s.r0 + 0.06, s.r1 - 0.06), 0.0, 0.07, f.d.stoneDark, 0.005)
  r.solid(so, ring(s.r0, s.r1), 0.07, 0.38, f.boucle, 0.055)
  r.roll(so, 0, 0, 0.11, s.r0 + 0.02, 0.04, -A, A, f.boucle)
  r.solid(so, ring(s.r1 - 0.23, s.r1), 0.36, 0.72, f.boucle, 0.05)
  r.roll(so, 0, 0, 0.70, s.r1 - 0.115, 0.115, -A, A, f.boucle)
  r.solid(so, ring(s.r0 + 0.02, s.r1 - 0.21), 0.38, 0.5, f.boucleDeep, 0.05)
  r.roll(so, 0, 0, 0.45, s.r0 + 0.05, 0.05, -A, A, f.boucleDeep)
  for (const sg of [-1, 1]) {
    const a = sg * A
    const mr = (s.r0 + s.r1) / 2
    const x = -mr * Math.cos(a)
    const z = mr * Math.sin(a)
    const er = (s.r1 - s.r0) / 2
    r.cyl(so, er, er, 0.36, f.boucle, x, 0.25, z, 28)
    r.roll(so, x, z, 0.44, er - 0.05, 0.05, -PI, PI, f.boucleDeep)
    r.cyl(so, er - 0.05, er - 0.05, 0.09, f.boucleDeep, x, 0.44, z, 28)
  }
  for (const [a, mat, w] of [[-0.42, f.blueChair, 0.46], [-0.1, f.boucleDeep, 0.4], [0.34, f.blueChair, 0.46]] as const) {
    const p = group(so, -(s.r1 - 0.34) * Math.cos(a), 0, (s.r1 - 0.34) * Math.sin(a), Math.atan2(Math.cos(a), -Math.sin(a)))
    pillow(p, f.gold, w, w - 0.04, 0.16, mat, 0, 0.7, 0, -0.3)
  }
  contact(g, f.contact, s.u, s.v, s.r1 * 2.1, s.r1 * 1.5, -PI / 2)

  // The round white marble table on a gold drum.
  const t = l.table
  r.cyl(g, t.r, t.r, 0.05, f.marble, t.u, t.h - 0.025, t.v, 48)
  torus(g, t.r, 0.012, f.gold, t.u, t.h - 0.05, t.v, 56).rotation.x = PI / 2
  r.cyl(g, t.r * 0.52, t.r * 0.56, t.h - 0.06, f.gold, t.u, (t.h - 0.06) / 2, t.v, 36)
  r.cyl(g, t.r * 0.62, t.r * 0.62, 0.02, f.goldDeep, t.u, 0.01, t.v, 36)
  contact(g, f.contact, t.u, t.v, t.r * 2.6, t.r * 2.6)
  bouquet(r, f, g, t.u - 0.08, t.h, t.v + 0.04, 0.7, 11)
  r.books(g, t.u + 0.2, t.v - 0.12, t.h, 2)

  // The blue-grey velvet swivel chair.
  const ch = l.chair
  const c = r.at(ch.u, ch.v, Math.atan2(-(t.v - ch.v), t.u - ch.u))
  r.cyl(c, 0.3, 0.32, 0.03, f.gold, 0, 0.015, 0, 32)
  r.cyl(c, 0.07, 0.08, 0.12, f.gold, 0, 0.09, 0, 18)
  r.cyl(c, 0.44, 0.42, 0.28, f.blueChair, 0, 0.29, 0, 44)
  r.roll(c, 0, 0, 0.16, 0.42, 0.045, -PI, PI, f.blueChair)
  r.solid(c, arcRing(0, 0, 0.3, 0.46, -2.0, 2.0, 28), 0.3, 0.72, f.blueChair, 0.06)
  r.roll(c, 0, 0, 0.70, 0.38, 0.09, -2.0, 2.0, f.blueChair)
  for (const sg of [-1, 1]) r.sphere(c, 0.09, f.blueChair, -0.38 * Math.cos(sg * 2.0), 0.70, 0.38 * Math.sin(sg * 2.0))
  r.cyl(c, 0.34, 0.35, 0.12, f.blueDeep, 0.04, 0.4, 0, 40)
  r.roll(c, 0.04, 0, 0.46, 0.32, 0.045, -PI, PI, f.blueDeep)
  contact(g, f.contact, ch.u, ch.v, 1.0, 1.0)

  // A small round side table on a gold base.
  const sd = l.side
  r.cyl(g, sd.r, sd.r, 0.035, f.marble, sd.u, sd.h - 0.018, sd.v, 36)
  torus(g, sd.r, 0.01, f.gold, sd.u, sd.h - 0.035, sd.v, 40).rotation.x = PI / 2
  r.cyl(g, 0.035, 0.04, sd.h - 0.05, f.gold, sd.u, (sd.h - 0.05) / 2, sd.v, 16)
  r.cyl(g, sd.r * 0.7, sd.r * 0.7, 0.018, f.gold, sd.u, 0.009, sd.v, 32)
  contact(g, f.contact, sd.u, sd.v, sd.r * 2.6, sd.r * 2.6)
  r.books(g, sd.u, sd.v, sd.h, 2)

  // The olive tree in its pale planter, beside the bed and outside its footprint.
  const o = l.olive
  const og = bedFrame(g, l)
  lathe(og, `sPlanter${o.potR}`, [[0, 0], [o.potR * 0.74, 0], [o.potR * 0.92, o.potH * 0.26], [o.potR, o.potH * 0.72], [o.potR * 0.97, o.potH], [o.potR * 0.9, o.potH], [o.potR * 0.88, o.potH * 0.94], [0, o.potH * 0.94]], f.lacquer, o.u, 0, o.v, 32)
  r.cyl(og, o.potR * 0.86, o.potR * 0.86, 0.01, f.d.soil, o.u, o.potH * 0.95, o.v, 20)
  contact(og, f.contact, o.u, o.v, o.potR * 3, o.potR * 3)
  const rand = seeded(13)
  for (const [lean, az, len] of [[0.2, 0.7, 0.86], [-0.16, 2.7, 1.0], [0.07, 4.5, 1.1]] as const) {
    let pu = o.u
    let pv = o.v
    let py = o.potH - 0.02
    for (let q = 0; q < 2; q++) {
      const ln = len * (q ? 0.45 : 0.55)
      const tilt = lean * (q ? 1.6 : 1)
      const du = Math.sin(tilt) * Math.cos(az) * ln
      const dv = Math.sin(tilt) * Math.sin(az) * ln
      const dy = Math.cos(tilt) * ln
      const seg = r.cyl(og, q ? 0.013 : 0.019, q ? 0.019 : 0.027, ln, f.bark, pu + du / 2, py + dy / 2, pv + dv / 2, 7)
      seg.rotation.set(Math.sin(tilt) * Math.sin(az), 0, -Math.sin(tilt) * Math.cos(az))
      pu += du
      pv += dv
      py += dy
    }
  }
  const base = o.potH + 0.8
  for (let i = 0; i < 130; i++) {
    const a = rand() * PI * 2
    const t2 = Math.sqrt(rand())
    const yy = base + (o.h - base) * t2
    const rr = 0.54 * Math.sin(PI * (0.15 + 0.8 * t2)) * (0.45 + rand() * 0.55)
    spray(og, f.lx.p, (i % 2) as 0 | 1, 0.28, 0.4, o.u + Math.cos(a) * rr, yy - 0.17, o.v + Math.sin(a) * rr, a + PI / 2 + (rand() - 0.5), 0.25 + rand() * 1.0)
  }

  // A low cream commode against the wall opposite the windows, reeded, with flowers on it.
  const cm = l.commode
  if (cm.v1 < l.S.v1 - 0.6) {
    const cu = l.S.v0 + cm.d / 2
    const mid = (cm.v0 + cm.v1) / 2
    r.soft(g, cm.d, cm.h - 0.1, cm.v1 - cm.v0, 0.02, f.lacquer, cu, 0.1 + (cm.h - 0.1) / 2, mid)
    r.panel(g, f.reeded, cu + cm.d / 2 - 0.006, cu + cm.d / 2 + 0.008, 0.12, cm.h - 0.03, cm.v0 + 0.015, cm.v1 - 0.015)
    r.span(g, f.marble, cu - cm.d / 2 - 0.015, cu + cm.d / 2 + 0.015, cm.h - 0.03, cm.h, cm.v0 - 0.015, cm.v1 + 0.015)
    for (const y of [0.38, 0.62]) r.span(g, f.gold, cu + cm.d / 2 + 0.008, cu + cm.d / 2 + 0.022, y - 0.008, y + 0.008, mid - 0.16, mid + 0.16)
    for (const vv of [cm.v0 + 0.08, cm.v1 - 0.08]) for (const uu of [cu - cm.d / 2 + 0.07, cu + cm.d / 2 - 0.07]) r.cyl(g, 0.014, 0.011, 0.11, f.gold, uu, 0.055, vv, 8)
    contact(g, f.contact, cu, mid, cm.d + 0.3, cm.v1 - cm.v0 + 0.3)
    bouquet(r, f, g, cu, cm.h, mid, 0.75, 17)
  }
}

/* ---------- the bathroom ---------- */

/**
 * The bathroom, in the bedroom's own materials: cream marble, cream lacquer and soft gold. A
 * walk-in shower behind a frameless screen, a floating vanity under a lit mirror, a wall-hung WC
 * and a heated towel bar. No bath and no jacuzzi, as the category requires.
 */
function bathroom(r: Room, f: F, g: Object3D, l: L) {
  const b = l.bath
  const H = 2.45
  const c = 0.02
  const bd = l.bathDoor
  const du = b.u1 - b.u0
  const dv = b.v1 - b.v0
  // The shower takes the far corner from the door; the vanity the long wall; the WC the corner.
  const sh = { u0: b.u0, u1: b.u0 + Math.min(1.5, du * 0.44), v0: b.v1 - Math.min(1.35, dv * 0.5), v1: b.v1 }

  // Marble floor and walls, the shower floor a step down with a gold channel.
  r.span(g, f.marble, b.u0, b.u1, -0.02, 0, b.v0, b.v1)
  r.span(g, f.marble, sh.u0, sh.u1, -0.03, -0.012, sh.v0, sh.v1)
  r.span(g, f.gold, sh.u1 - 0.09, sh.u1 - 0.04, -0.012, -0.006, sh.v0 + 0.1, sh.v1 - 0.1)
  r.span(g, f.marble, b.u0, b.u0 + c, 0, H, b.v0, b.v1)
  r.span(g, f.marble, b.u0, b.u1, 0, H, b.v1 - c, b.v1)
  r.span(g, f.marble, b.u0, b.u1, 0, H, b.v0, b.v0 + c)
  r.span(g, f.marble, b.u1 - c, b.u1, 0, H, b.v0, bd.v0)
  r.span(g, f.marble, b.u1 - c, b.u1, 0, H, bd.v1, b.v1)
  r.span(g, f.marble, b.u1 - c, b.u1, bd.h, H, bd.v0, bd.v1)
  for (const [u, v] of [[b.u0 + 0.6, b.v0 + 0.5], [b.u1 - 0.7, b.v1 - 0.5], [sh.u0 + 0.5, sh.v1 - 0.4]]) {
    r.cyl(g, 0.032, 0.032, 0.01, f.downlight, u, H - 0.008, v, 12)
    r.cyl(g, 0.042, 0.042, 0.012, f.gold, u, H - 0.004, v, 12)
  }
  r.plate(g, rectPts(b.u0, b.u1, b.v0, b.v1), [], H, f.ceiling)

  // The shower: one frameless screen in a gold channel, a square rain head, a mixer, a lit niche.
  r.span(g, f.screen, sh.u1 - 0.005, sh.u1 + 0.005, 0.012, 2.05, sh.v0 + 0.42, sh.v1 - c)
  r.span(g, f.gold, sh.u1 - 0.014, sh.u1 + 0.014, 0, 0.024, sh.v0 + 0.42, sh.v1 - c)
  r.span(g, f.gold, sh.u1 - 0.009, sh.u1 + 0.009, 2.04, 2.05, sh.v0 + 0.42, sh.v1 - c)
  r.span(g, f.screen, sh.u0 + c, sh.u1, 0.012, 2.05, sh.v0 - 0.005, sh.v0 + 0.005)
  r.span(g, f.gold, sh.u0 + c, sh.u1, 0, 0.024, sh.v0 - 0.014, sh.v0 + 0.014)
  const ru = sh.u0 + 0.5
  const rv = sh.v1 - 0.46
  r.span(g, f.gold, ru - 0.14, ru + 0.14, H - 0.12, H - 0.1, rv - 0.14, rv + 0.14)
  r.cyl(g, 0.012, 0.012, 0.1, f.gold, ru, H - 0.05, rv, 10)
  const wv = sh.v1 - c
  r.span(g, f.gold, ru - 0.07, ru + 0.07, 0.98, 1.2, wv - 0.012, wv)
  r.cyl(g, 0.01, 0.01, 0.56, f.gold, ru + 0.26, 1.52, wv - 0.03, 8)
  r.span(g, f.marble, sh.u0 + 0.22, sh.u1 - 0.18, 1.05, 1.4, wv - 0.08, wv - 0.002)
  r.span(g, f.led, sh.u0 + 0.22, sh.u1 - 0.18, 1.385, 1.4, wv - 0.08, wv - 0.01)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.024, 0.026, 0.13 + i * 0.02, f.porcelain, sh.u0 + 0.32 + i * 0.1, 1.12 + i * 0.01, wv - 0.045, 12)

  // The vanity: a floating cream case under a marble counter, with a vessel basin and gold taps.
  const vu0 = sh.u1 + 0.22
  const vu1 = Math.min(b.u1 - 0.3, vu0 + 1.3)
  const wall = b.v1 - c
  const vd = 0.5
  if (vu1 - vu0 > 0.6) {
    r.soft(g, vu1 - vu0, 0.36, vd, 0.02, f.lacquer, (vu0 + vu1) / 2, 0.64, wall - vd / 2)
    r.panel(g, f.reeded, vu0 + 0.01, vu1 - 0.01, 0.47, 0.8, wall - vd - 0.008, wall - vd + 0.004)
    r.span(g, f.marble, vu0 - 0.015, vu1 + 0.015, 0.82, 0.86, wall - vd - 0.02, wall)
    r.span(g, f.led, vu0 + 0.05, vu1 - 0.05, 0.455, 0.47, wall - vd + 0.05, wall - 0.05)
    const bu = (vu0 + vu1) / 2
    const bv = wall - vd * 0.52
    lathe(g, 'sBasin', [[0, 0.004], [0.11, 0], [0.17, 0.028], [0.19, 0.085], [0.185, 0.11], [0.172, 0.11], [0.165, 0.036], [0.1, 0.02], [0, 0.024]], f.porcelain, bu, 0.86, bv, 36)
    r.cyl(g, 0.015, 0.018, 0.28, f.gold, bu, 0.99, wall - 0.07, 14)
    r.cyl(g, 0.012, 0.012, 0.14, f.gold, bu, 1.12, wall - 0.13, 10).rotation.x = PI / 2
    // The mirror: a tall rounded panel on a lit back plate, in a slim gold frame.
    const mh0 = 1.02
    const mh1 = Math.min(H - 0.2, 2.1)
    r.span(g, f.led, vu0 - 0.02, vu1 + 0.02, mh0 - 0.03, mh1 + 0.03, wall - 0.008, wall)
    r.span(g, f.lx.d.mirror, vu0 + 0.03, vu1 - 0.03, mh0, mh1, wall - 0.028, wall - 0.008)
    for (const u of [vu0 + 0.018, vu1 - 0.03]) r.span(g, f.gold, u, u + 0.012, mh0 - 0.012, mh1 + 0.012, wall - 0.03, wall - 0.006)
    for (const y of [mh0 - 0.012, mh1]) r.span(g, f.gold, vu0 + 0.018, vu1 - 0.018, y, y + 0.012, wall - 0.03, wall - 0.006)
    // Dressed: a tray, folded towels, a small bloom.
    r.span(g, f.gold, vu0 + 0.08, vu0 + 0.3, 0.86, 0.872, wall - 0.26, wall - 0.08)
    for (let i = 0; i < 2; i++) r.soft(g, 0.18, 0.045, 0.14, 0.018, f.linen, vu1 - 0.16, 0.885 + i * 0.045, wall - 0.16)
    bouquet(r, f, g, vu0 + 0.19, 0.872, wall - 0.17, 0.34, 5)
  }

  // The WC: wall-hung on a marble-topped duct in the corner by the door.
  const wcu = b.u1 - 0.42
  const wcv = b.v0 + c + 0.42
  r.span(g, f.marble, wcu - 0.02, b.u1 - c, 0, 1.0, wcv - 0.42, wcv + 0.42)
  r.span(g, f.marble, wcu - 0.04, b.u1 - c, 1.0, 1.03, wcv - 0.44, wcv + 0.44)
  r.span(g, f.gold, wcu - 0.026, wcu - 0.02, 0.84, 0.95, wcv - 0.1, wcv + 0.1)
  const pan = group(g, wcu - 0.3, 0, wcv, -PI / 2)
  r.soft(pan, 0.54, 0.28, 0.36, 0.12, f.porcelain, 0, 0.26, 0)
  r.soft(pan, 0.5, 0.025, 0.34, 0.012, f.porcelain, 0.01, 0.41, 0)
  r.soft(pan, 0.47, 0.02, 0.31, 0.01, f.porcelain, 0.015, 0.435, 0)
  contact(g, f.contact, wcu - 0.3, wcv, 0.8, 0.7)

  // A heated gold towel bar with towels, robe hooks and a mat.
  const tu = b.u0 + c + 0.06
  for (const y of [1.12, 1.42]) r.cyl(g, 0.01, 0.01, 0.62, f.gold, tu, y, b.v0 + 0.62, 10).rotation.x = PI / 2
  r.soft(g, 0.055, 0.46, 0.34, 0.02, f.linen, tu + 0.015, 1.22, b.v0 + 0.52)
  r.soft(g, 0.055, 0.34, 0.3, 0.02, f.linenWarm, tu + 0.045, 1.3, b.v0 + 0.78)
  for (const u of [b.u1 - 0.5, b.u1 - 0.66]) r.box(g, 0.05, 0.06, 0.02, f.gold, u, 1.7, b.v0 + c + 0.02)
  r.soft(g, 0.46, 0.018, 0.6, 0.008, f.linen, sh.u1 + 0.4, 0.009, sh.v1 - 0.5)
}

/** Builds the whole suite — bedroom and bathroom — into `g`. */
export function buildSuiteRoom(r: Room, f: F, g: Object3D, l: L) {
  shell(r, f, g, l)
  // On a curved suite the bed has the party wall, so the screen stands on it short of the alcove.
  const tvAtBedFoot = l.curved ? 5.0 : l.S.u1 - l.bed.length / 2
  buildWallTv(r, g, f.silver, f.d.stoneDark, l.doorOn === 'u0'
    ? { axis: 'v', at: l.S.v0, center: tvAtBedFoot, y: 1.58, width: 1.3, height: 0.74 }
    : { axis: 'u', at: l.S.u0, center: l.vc, y: 1.58, width: 1.3, height: 0.74 })
  buildMiniFridge(r, g, { body: f.lacquer, bezel: f.silver, door: f.d.stoneDark, handle: f.gold }, {
    u: l.bath.u1 + l.wallT + 0.24, v: l.S.v0 + 0.02, width: 0.48, height: 0.68, depth: 0.44,
  })
  glassWall(r, f, g, l)
  bed(r, f, bedFrame(g, l), l)
  sitting(r, f, g, l)
  bathroom(r, f, g, l)
}
