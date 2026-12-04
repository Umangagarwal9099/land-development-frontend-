import {
  CatmullRomCurve3, CircleGeometry, ExtrudeGeometry, Group, Shape, SphereGeometry, TubeGeometry, Vector3,
  type BufferAttribute, type Material, type Mesh, type Object3D,
} from 'three'
import { buildMiniFridge, buildWallTv } from './appliances'
import { add, cached, contact, drapeOver, fall, grid, group, lathe, oct, torus } from './luxuryRoom'
import { arcRing, rectPts, Room, type P2 } from './parts'
import { seeded, spray } from './premiumRoom'
import type { StandardFinishes } from './standardFinishes'
import { bathPlan, bedPlan, type StandardLayout } from './standardPlan'

/*
 * One Standard Room — the bedroom and its bathroom — built in the room's own (u, y, v) frame. See
 * ./standardPlan.ts for the setting-out and the reference photograph it follows. Every piece goes
 * flat into the template group on the shared palette and casts no shadow; ./standard.ts merges
 * the lot to a mesh a material and lays it in all seven bays.
 *
 * The craft helpers (cloth that falls in folds, swept tube, filled and piped pillows, faceted
 * crystal, contact shadows) are the suites' own, from ./luxuryRoom. Cached geometry is keyed
 * `st…` and carries every layout value it is built from, so no other room can pick it up.
 */

const PI = Math.PI
type F = StandardFinishes
type L = StandardLayout
type V3 = [number, number, number]

/** A frame of its own inside the room — the wardrobe run, the minibar, the bathroom. */
function frame(r: Room, u: number, v: number, rot: number) {
  const g = new Group()
  g.position.set(u, 0, v)
  g.rotation.y = rot
  r.g.add(g)
  return { g, r: new Room(r.k, r.f, g) }
}

/** A recessed downlight: a warm lens in a slim satin-nickel trim. */
function downlight(r: Room, f: F, g: Object3D, u: number, v: number, y: number) {
  r.cyl(g, 0.036, 0.036, 0.01, f.downlight, u, y - 0.012, v, 14)
  r.cyl(g, 0.05, 0.048, 0.016, f.nickelSatin, u, y - 0.006, v, 16)
}

/**
 * A swept tube along a smooth curve: a rolled upholstery edge, a welt, a cushion's piping. Built
 * with three's TubeGeometry, so its faces wind outwards and it shades from outside — the shared
 * suite sweep winds inwards, which on a single-sided fabric shows the tube inside-out (black).
 */
const tubes = new Map<string, TubeGeometry>()
function tube(p: Object3D, key: string, pts: V3[], radius: number, mat: Material, seg = 48, sides = 8, closed = false) {
  let geo = tubes.get(key)
  if (!geo) tubes.set(key, (geo = new TubeGeometry(new CatmullRomCurve3(pts.map(([a, b, c]) => new Vector3(a, b, c)), closed), seg, radius, sides, closed)))
  return add(p, geo, mat)
}

/**
 * `Room.ribbon` and `Room.drape` give each face a normal opposite to its winding, so a double-sided
 * fabric on them is unlit from both sides. Turning the normal round makes it agree.
 */
function facing(m: Mesh) {
  const n = m.geometry.attributes.normal as BufferAttribute
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i))
  return m
}

/**
 * A filled cushion: square in face, full in the middle, pinched thin at the seams and corners —
 * the suites' pillow at a resolution a cushion needs, with its piping as a true tube if asked.
 */
function cushion(p: Object3D, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number, tilt: number, pipe?: Material) {
  const geo = cached(`stCush${w}|${h}|${d}`, () => {
    const g = new SphereGeometry(1, 22, 16)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const sx = Math.sign(pos.getX(i)) * Math.abs(pos.getX(i)) ** 0.3
      const sy = Math.sign(pos.getY(i)) * Math.abs(pos.getY(i)) ** 0.3
      const full = 0.16 + 0.84 * (1 - sx ** 4) * (1 - sy ** 4)
      pos.setXYZ(i, (sx * w) / 2, (sy * h) / 2, (pos.getZ(i) * d * full) / 2)
    }
    g.computeVertexNormals()
    return g
  })
  const pg = group(p, x, y, z)
  pg.rotation.x = tilt
  add(pg, geo, mat)
  if (pipe) {
    const a = w / 2 - 0.022
    const b = h / 2 - 0.022
    tube(pg, `stPipe${w}|${h}`, [[-a, -b, 0], [0, -b - 0.004, 0], [a, -b, 0], [a + 0.004, 0, 0], [a, b, 0], [0, b + 0.004, 0], [-a, b, 0], [-a - 0.004, 0, 0]], 0.0065, pipe, 56, 5, true)
  }
  return pg
}

/**
 * A hanging curtain in soft folds: a smooth surface down a wavy plan line, at x = u, across
 * v0 → v1, from y0 to y1 — indexed, so its normals run smoothly round each fold. The folds deepen
 * a little towards the hem, as a weighted curtain falls.
 */
function curtain(p: Object3D, key: string, u: number, v0: number, v1: number, y0: number, y1: number, folds: number, amp: number, mat: Material) {
  const nx = folds * 8
  const geo = cached(`stCurtain${key}|${(v1 - v0).toFixed(3)}|${(y1 - y0).toFixed(3)}|${folds}|${amp}`, () => grid(nx, 6, (i, j) => {
    const t = i / nx
    const h = j / 6
    const depth = amp * (0.8 + 0.2 * (1 - h)) * Math.sin(t * folds * PI * 2)
    return { p: [depth, (y1 - y0) * h, (v1 - v0) * t], uv: [(v1 - v0) * t, (y1 - y0) * h] }
  }))
  return add(p, geo, mat, u, y0, v0)
}

/** A petal: a small flat hexagon, cupped round a bloom by its turn. */
const petal = () => cached('stPetal', () => new CircleGeometry(1, 6))

/** A white rose: a round heart and two rings of cupped petals, the outer more open. */
function rose(r: Room, f: F, g: Object3D, x: number, y: number, z: number, s: number, turn: number) {
  r.bead(g, s * 0.42, f.petal, x, y + s * 0.1, z).scale.set(1, 0.85, 1)
  for (const [n, rad, size, open, rise] of [[5, 0.32, 0.5, -0.35, 0.12], [6, 0.62, 0.62, -0.95, -0.05]] as const)
    for (let k = 0; k < n; k++) {
      const a = turn + (k / n) * PI * 2 + rad
      const m = add(g, petal(), f.petal, x + Math.cos(a) * s * rad, y + s * rise, z + Math.sin(a) * s * rad)
      m.scale.setScalar(s * size)
      m.rotation.set(open, PI / 2 - a, 0, 'YXZ')
    }
}

/** A loose posy of white roses in a clear glass vase, with a little greenery. */
function posy(r: Room, f: F, g: Object3D, u: number, y: number, v: number, s: number, seed: number) {
  lathe(g, `stVase${s}`, [[0, 0], [0.05 * s, 0], [0.058 * s, 0.02 * s], [0.062 * s, 0.16 * s], [0.056 * s, 0.2 * s], [0, 0.2 * s]], f.vessel, u, y, v, 20)
  r.cyl(g, 0.05 * s, 0.05 * s, 0.12 * s, f.water, u, y + 0.07 * s, v, 16)
  const rand = seeded(seed)
  const top = y + 0.2 * s
  for (let q = 0; q < Math.round(7 * s); q++) spray(g, f.pf, (q % 2) as 0 | 1, 0.12 * s, 0.2 * s, u, top, v, q * 0.9, 1.05 + (q % 3) * 0.2)
  // The heads gathered into a low dome over the mouth of the vase.
  const n = Math.round(11 * s)
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + rand() * 0.3
    const d = Math.sqrt((i + 0.5) / n) * 0.11 * s
    const rs = 0.034 * Math.sqrt(s) * (0.85 + rand() * 0.3)
    rose(r, f, g, u + Math.cos(a) * d, top + 0.06 * s + (0.11 * s - d) * 0.55, v + Math.sin(a) * d, rs, rand() * PI)
  }
}

/** A reed diffuser: a clear glass bottle and a fan of dark reeds. */
function diffuser(r: Room, f: F, g: Object3D, u: number, y: number, v: number) {
  lathe(g, 'stDiffuser', [[0, 0], [0.04, 0], [0.045, 0.012], [0.045, 0.09], [0.02, 0.11], [0.012, 0.13], [0, 0.13]], f.vessel, u, y, v, 18)
  r.cyl(g, 0.038, 0.038, 0.06, f.water, u, y + 0.035, v, 12)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2
    const lean = 0.16 + (i % 3) * 0.05
    const reed = r.cyl(g, 0.0022, 0.0022, 0.3, f.reed, u + Math.sin(a) * 0.03, y + 0.26, v + Math.cos(a) * 0.03, 4)
    reed.rotation.set(Math.cos(a) * lean, 0, -Math.sin(a) * lean)
  }
}

/** A short stack of books in greys and stone, spines out. */
function books(r: Room, f: F, g: Object3D, u: number, v: number, y: number, n: number) {
  for (let i = 0; i < n; i++) r.box(g, 0.25 - i * 0.014, 0.03, 0.18 - i * 0.01, i % 2 ? f.bookDark : f.book, u + i * 0.006, y + 0.015 + i * 0.032, v + i * 0.004)
}

/** A pillar candle in a clear glass hurricane. */
function hurricane(r: Room, f: F, g: Object3D, u: number, y: number, v: number, h = 0.16) {
  lathe(g, `stHurricane${h}`, [[0, 0], [0.05, 0], [0.052, 0.01], [0.05, h], [0.046, h], [0.047, 0.012], [0, 0.012]], f.vessel, u, y, v, 20)
  r.cyl(g, 0.035, 0.035, h * 0.45, f.wax, u, y + 0.012 + h * 0.225, v, 14)
  r.cyl(g, 0.012, 0.016, 0.024, f.flame, u, y + 0.024 + h * 0.45, v, 8)
}

/* ---------- the shell ---------- */

function shell(r: Room, f: F, g: Object3D, L: L) {
  const S = L.S
  const H = S.ceiling
  const D = L.depth
  const W = L.width
  const b = L.bath
  const t = L.wallT
  const door = L.door
  const pass = L.pass
  const bend = b.u1 + t
  const split = b.v0 - t

  // Washed oak everywhere but the bathroom, which lays its own stone; the slab under it all.
  r.span(g, f.floor, b.u1, S.u1 + 0.04, -0.02, 0, S.v0, S.v1)
  r.span(g, f.floor, S.u0, b.u1, -0.02, 0, S.v0, b.v0)
  r.span(g, f.d.stoneDark, 0, D, -0.06, -0.02, 0, W)

  // Corridor wall round the room door; the two party walls.
  r.span(g, f.wall, 0, S.u0, 0, H, 0, door.v0)
  r.span(g, f.wall, 0, S.u0, 0, H, door.v1, W)
  r.span(g, f.wall, 0, S.u0, door.h, H, door.v0, door.v1)
  r.span(g, f.wall, 0, D, 0, H, 0, S.v0)
  r.span(g, f.wall, 0, D, 0, H, S.v1, W)

  // The bathroom block: its wall to the entry (with its door), and its end wall to the bedroom.
  const bd = L.bathDoor
  r.span(g, f.wall, S.u0, bd.u0, 0, H, split, b.v0)
  r.span(g, f.wall, bd.u1, bend, 0, H, split, b.v0)
  r.span(g, f.wall, bd.u0, bd.u1, bd.h, H, split, b.v0)
  r.span(g, f.wall, b.u1, bend, 0, H, b.v0, S.v1)

  // Skirting: a painted board, slightly proud, round the bedroom's plain walls.
  const F0 = L.uc - (L.feature.panel + L.feature.mirror + L.feature.strip)
  const F1 = L.uc + (L.feature.panel + L.feature.mirror + L.feature.strip)
  r.span(g, f.skirt, L.wardrobe.u0 + L.wardrobe.len, S.u1 - 0.02, 0, S.skirt, S.v0, S.v0 + 0.012)
  r.span(g, f.skirt, bend, F0 - 0.005, 0, S.skirt, S.v1 - 0.012, S.v1)
  r.span(g, f.skirt, F1 + 0.005, S.u1 - 0.02, 0, S.skirt, S.v1 - 0.012, S.v1)
  r.span(g, f.skirt, bend, bend + 0.012, 0, S.skirt, split, S.v1 - 0.012)

  // The bedroom ceiling: a flat band at tray height with downlights round a recessed tray. The
  // whole of it stands above the level's plan cut (2.90), so the plan view never slices it.
  const C = L.bedroom
  const T = L.trayRect
  const tray: P2[] = rectPts(T.u0, T.u1, T.v0, T.v1)
  r.plate(g, rectPts(C.u0, C.u1, S.v0, S.v1), [tray], S.tray, f.ceiling)
  facing(r.ribbon(g, [[T.u0, T.v1], [T.u1, T.v1], [T.u1, T.v0], [T.u0, T.v0]], S.tray, H, f.ceilingFace))
  r.plate(g, tray, [], H, f.ceiling)
  // A slim shadow reveal where the tray's sides meet the band.
  for (const [u0, u1, v0, v1] of [[T.u0, T.u1, T.v0 - 0.012, T.v0], [T.u0, T.u1, T.v1, T.v1 + 0.012], [T.u0 - 0.012, T.u0, T.v0, T.v1], [T.u1, T.u1 + 0.012, T.v0, T.v1]])
    r.span(g, f.d.stoneDark, u0, u1, S.tray - 0.004, S.tray, v0, v1)
  const vA = S.v0 + 0.27
  const vB = S.v1 - 0.27
  const lights: P2[] = [
    [L.uc - 1.42, vB], [L.uc, vB], [L.uc + 1.42, vB],
    [L.uc - 1.55, vA], [L.uc, vA], [L.uc + 1.55, vA],
    [C.u1 - 0.26, S.v0 + 1.25], [C.u1 - 0.26, S.v1 - 1.25],
    [C.u0 + 0.26, (T.v0 + T.v1) / 2 + 0.45],
  ]
  for (const [u, v] of lights) downlight(r, f, g, u, v, S.tray)

  // The entry: a lower ceiling and a bulkhead where the room opens up, three downlights.
  const ph = S.entryCeiling
  r.plate(g, rectPts(pass.u0, pass.u1, pass.v0, pass.v1), [], ph, f.ceiling)
  r.span(g, f.wall, pass.u1 - 0.06, pass.u1, ph, S.tray + 0.01, pass.v0, pass.v1)
  for (const u of [0.55, 1.5, 2.45]) downlight(r, f, g, u, (pass.v0 + pass.v1) / 2 + 0.25, ph)

  // The room door: a tall white lacquer leaf in a painted frame, a nickel lever.
  r.span(g, f.lacquerWhite, 0.05, 0.10, 0.015, door.h - 0.02, door.v0 + 0.03, door.v1 - 0.03)
  for (const v of [door.v0, door.v1 - 0.03]) r.span(g, f.skirt, 0.03, 0.17, 0, door.h, v, v + 0.03)
  r.span(g, f.skirt, 0.03, 0.17, door.h - 0.03, door.h, door.v0, door.v1)
  r.cyl(g, 0.026, 0.026, 0.016, f.nickel, 0.108, 1.04, door.v1 - 0.12, 14).rotation.z = PI / 2
  r.box(g, 0.018, 0.018, 0.14, f.nickel, 0.125, 1.04, door.v1 - 0.17)

  // The tall mirror on the bathroom block's end wall, in a slim polished-nickel frame.
  const m = L.tallMirror
  const mb = 0.018
  r.span(g, f.mirror, bend, bend + 0.02, m.y0 + mb, m.y1 - mb, m.v0 + mb, m.v1 - mb)
  for (const [y0, y1, v0, v1] of [[m.y0, m.y0 + mb, m.v0, m.v1], [m.y1 - mb, m.y1, m.v0, m.v1], [m.y0 + mb, m.y1 - mb, m.v0, m.v0 + mb], [m.y0 + mb, m.y1 - mb, m.v1 - mb, m.v1]])
    r.span(g, f.nickel, bend, bend + 0.03, y0, y1, v0, v1)
}

/* ---------- the bed wall ---------- */

function featureWall(r: Room, f: F, g: Object3D, L: L) {
  const S = L.S
  const top = S.tray
  const wall = S.v1
  const { panel, mirror, strip, proud } = L.feature
  const uc = L.uc
  const trim = 0.012

  // The centre panel: grey woven fabric stretched over a board, in a polished-nickel trim.
  r.span(g, f.panel, uc - panel + trim, uc + panel - trim, 0, top - trim, wall - proud, wall)
  for (const s of [-1, 1]) r.span(g, f.nickel, uc + s * panel - trim, uc + s * panel + trim, 0, top, wall - proud - 0.004, wall)
  r.span(g, f.nickel, uc - panel, uc + panel, top - trim * 2, top, wall - proud - 0.004, wall)

  // Either side a tall smoked-mirror strip in nickel, then a narrow panel of the wall's own paint.
  for (const s of [-1, 1]) {
    const a = uc + s * panel
    const b = uc + s * (panel + mirror)
    const c = uc + s * (panel + mirror + strip)
    r.span(g, f.smoke, Math.min(a, b) + trim, Math.max(a, b) - trim, 0, top, wall - 0.018, wall)
    r.span(g, f.nickel, b - trim, b + trim, 0, top, wall - 0.026, wall)
    if (s > 0) r.span(g, f.wall, b + trim, c, 0, top, wall - 0.024, wall)
    else r.span(g, f.wall, c, b - trim, 0, top, wall - 0.024, wall)
    r.span(g, f.nickel, c - 0.006, c + 0.006, 0, top, wall - 0.026, wall)
  }

  // The canvas over the bed, in a thin silver float frame standing off the fabric.
  const a = L.feature.art
  const face = wall - proud
  r.span(g, f.nickelSatin, uc - a.w / 2 - 0.022, uc + a.w / 2 + 0.022, a.y0 - 0.022, a.y1 + 0.022, face - 0.042, face - 0.004)
  r.span(g, f.d.stoneDark, uc - a.w / 2 - 0.008, uc + a.w / 2 + 0.008, a.y0 - 0.008, a.y1 + 0.008, face - 0.044, face - 0.036)
  r.panel(g, f.art, uc - a.w / 2, uc + a.w / 2, a.y0, a.y1, face - 0.048, face - 0.012)
}

/* ---------- the bed ---------- */

function bed(r: Room, f: F, g: Object3D, L: L) {
  const B = L.bed
  const hd = B.head
  const P = bedPlan(L)
  const top = B.mattress.top
  // The bed's own frame: x across the bed, z from the headboard into the room (towards v0).
  const bg = group(g, L.uc, 0, P.face, PI)

  // The headboard: a grey velvet panel with rounded shoulders, a rolled edge round it, and deep
  // vertical channels filling it.
  const R = hd.shoulder
  const outline = (inset: number) => {
    const half = hd.half - inset
    const y1 = hd.y1 - inset
    const rr = R - inset
    const s = new Shape()
    s.moveTo(-half, 0.04)
    s.lineTo(half, 0.04)
    s.lineTo(half, y1 - rr)
    s.absarc(half - rr, y1 - rr, rr, 0, PI / 2, false)
    s.lineTo(-half + rr, y1)
    s.absarc(-half + rr, y1 - rr, rr, PI / 2, PI, false)
    s.closePath()
    return s
  }
  add(bg, cached(`stHeadBack${hd.half}|${hd.y1}|${R}`, () =>
    new ExtrudeGeometry(outline(0), { depth: 0.034, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 12 })), f.velvetDeep, 0, 0, 0.01)
  const rim: V3[] = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    // Up the left side, round the shoulders and across, down the right.
    const len = 2 * (hd.y1 - R - 0.06) + PI * R + 2 * (hd.half - R)
    let s = t * len
    let x: number
    let y: number
    const side = hd.y1 - R - 0.06
    if (s < side) [x, y] = [-hd.half, 0.06 + s]
    else if ((s -= side) < (PI / 2) * R) {
      const q = PI - s / R
      ;[x, y] = [-hd.half + R + R * Math.cos(q), hd.y1 - R + R * Math.sin(q)]
    } else if ((s -= (PI / 2) * R) < 2 * (hd.half - R)) [x, y] = [-hd.half + R + s, hd.y1]
    else if ((s -= 2 * (hd.half - R)) < (PI / 2) * R) {
      const q = PI / 2 - s / R
      ;[x, y] = [hd.half - R + R * Math.cos(q), hd.y1 - R + R * Math.sin(q)]
    } else {
      s -= (PI / 2) * R
      ;[x, y] = [hd.half, hd.y1 - R - s]
    }
    rim.push([x, y, 0.062])
  }
  tube(bg, `stHeadRim${hd.half}|${hd.y1}|${R}`, rim, 0.03, f.velvet, 120, 10)
  const n = Math.round((hd.half * 2 - 0.08) / 0.15)
  const cw = (hd.half * 2 - 0.08) / n
  const shoulder = (x: number) => {
    const e = Math.abs(x) - (hd.half - R)
    return e <= 0 ? hd.y1 : hd.y1 - R + Math.sqrt(Math.max(0, R * R - e * e))
  }
  for (let i = 0; i < n; i++) {
    const x = -hd.half + 0.04 + cw * (i + 0.5)
    const y1 = Math.min(shoulder(x - cw / 2), shoulder(x + cw / 2)) - 0.045
    r.soft(bg, cw - 0.01, y1 - 0.08, hd.depth - 0.035, 0.05, f.velvet, x, (0.08 + y1) / 2, 0.035 + (hd.depth - 0.035) / 2)
  }

  // The base: a grey velvet box on a recessed plinth, a welt seam round it at mid height.
  const z0 = hd.depth + 0.01
  const z1 = z0 + B.frame.len
  const fh = B.frame.half
  r.span(bg, f.d.stoneDark, -fh + 0.08, fh - 0.08, 0, 0.05, z0 + 0.08, z1 - 0.08)
  r.soft(bg, fh * 2, B.frame.h - 0.05, B.frame.len, 0.05, f.velvet, 0, 0.05 + (B.frame.h - 0.05) / 2, (z0 + z1) / 2)
  const welt: V3[] = [[-fh - 0.002, 0.2, z0 + 0.02], [-fh - 0.002, 0.2, z1 - 0.06], [-fh + 0.03, 0.2, z1 + 0.001], [fh - 0.03, 0.2, z1 + 0.001], [fh + 0.002, 0.2, z1 - 0.06], [fh + 0.002, 0.2, z0 + 0.02]]
  tube(bg, `stWelt${fh}|${B.frame.len}`, welt, 0.006, f.velvetDeep, 60, 6)

  // Mattress; the duvet over it, falling to the frame at the sides and the foot; the top sheet
  // turned back over it under the pillows.
  const mw = B.mattress.half * 2
  r.soft(bg, mw, top - B.frame.h, B.frame.len - 0.08, 0.06, f.linen, 0, (B.frame.h + top) / 2, (z0 + z1) / 2 + 0.02)
  const dz0 = z0 + 0.62
  const dz1 = z1 - 0.05
  add(bg, drapeOver(`stDuvet${mw}|${dz1 - dz0}`, mw - 0.04, 0.07, 0.27, dz1 - dz0, 7, 0.026), f.linen, 0, top + 0.04, dz0)
  add(bg, fall(`stDuvetFoot${mw}`, mw + 0.1, 0.07, 0.27, 6, 0.02), f.linen, 0, top + 0.04, dz1)
  add(bg, drapeOver(`stTurn${mw}`, mw - 0.03, 0.08, 0.2, 0.3, 5, 0.018), f.linen, 0, top + 0.062, dz0 - 0.02)

  // The chunky knit throw, laid a little askew across the lower half, its fringed ends hanging
  // down both sides past the frame.
  const tw = mw + 0.2
  const tr = 0.085
  const tl = 0.8
  const tdrop = 0.4
  const tg = group(bg, 0, top + 0.072, z1 - 1.02, 0.1)
  add(tg, drapeOver(`stThrow${tw}|${tl}`, tw, tr, tdrop, tl, 4, 0.024), f.knit, 0, 0, 0)
  const hem = -tr - tdrop
  for (const s of [-1, 1]) {
    const x = s * (tw / 2 + tr + 0.02)
    r.panel(tg, f.fringe, x - 0.002, x + 0.002, hem - 0.09, hem + 0.005, 0.02, tl - 0.02)
  }

  // Pillows, three rows deep, as the reference has them: white Euro shams, grey textured squares,
  // ivory cushions piped in grey, a grey lumbar in front.
  for (const s of [-1, 1]) {
    cushion(bg, 0.66, 0.64, 0.22, f.linen, s * 0.45, top + 0.33, z0 + 0.14, -0.22, f.linen)
    cushion(bg, 0.54, 0.52, 0.2, f.cushionGrey, s * 0.41, top + 0.27, z0 + 0.34, -0.24)
    cushion(bg, 0.42, 0.4, 0.16, f.cushionIvory, s * 0.24, top + 0.21, z0 + 0.5, -0.2, f.velvetDeep).rotation.z = s * 0.05
  }
  cushion(bg, 0.56, 0.3, 0.15, f.velvetDeep, 0, top + 0.16, z0 + 0.64, -0.16, f.velvetDeep)

  contact(g, f.contact, L.uc, (P.frame.v0 + P.face) / 2, fh * 2 + 0.45, B.frame.len + 0.45)
}

function nightstands(r: Room, f: F, g: Object3D, L: L) {
  const back = L.S.v1 - 0.02
  L.stands.forEach((s, i) => {
    const u0 = s.uc - s.w / 2
    const u1 = s.uc + s.w / 2
    const v0 = back - s.d
    const vm = (v0 + back) / 2
    // Light grey lacquer case on a recessed plinth; two reeded drawer fronts with a slim nickel
    // pull each; a nickel edge round the top.
    r.span(g, f.d.stoneDark, u0 + 0.03, u1 - 0.03, 0, 0.05, v0 + 0.03, back - 0.02)
    r.soft(g, s.w, s.h - 0.07, s.d, 0.012, f.lacquerGrey, s.uc, 0.05 + (s.h - 0.07) / 2, vm)
    const rows = [0.07, 0.31, s.h - 0.04]
    for (let k = 0; k < 2; k++) {
      const y0 = rows[k] + 0.006
      const y1 = rows[k + 1] - 0.006
      r.panel(g, f.reeded, u0 + 0.016, u1 - 0.016, y0, y1, v0 - 0.008, v0 + 0.002)
      r.span(g, f.nickel, s.uc - 0.07, s.uc + 0.07, y1 - 0.045, y1 - 0.033, v0 - 0.022, v0 - 0.008)
    }
    r.span(g, f.lacquerGrey, u0 - 0.006, u1 + 0.006, s.h - 0.024, s.h, v0 - 0.012, back)
    r.span(g, f.nickel, u0 - 0.008, u1 + 0.008, s.h - 0.03, s.h - 0.022, v0 - 0.014, back)
    contact(g, f.contact, s.uc, vm, s.w + 0.25, s.d + 0.25)

    // The lamp: a faceted crystal ovoid on a nickel foot and neck, a white linen drum shade, lit.
    const lu = s.uc + (i === 0 ? 0.05 : -0.05)
    const lv = back - 0.22
    r.cyl(g, 0.06, 0.065, 0.016, f.nickel, lu, s.h + 0.008, lv, 24)
    lathe(g, 'stLampBody', [[0, 0], [0.04, 0], [0.075, 0.035], [0.095, 0.1], [0.098, 0.15], [0.085, 0.215], [0.05, 0.27], [0.022, 0.29], [0, 0.29]], f.glassCut, lu, s.h + 0.016, lv, 12)
    r.cyl(g, 0.012, 0.016, 0.12, f.nickel, lu, s.h + 0.36, lv, 12)
    lathe(g, 'stShade', [[0.19, 0], [0.188, 0.002], [0.18, 0.27], [0.176, 0.27], [0.184, 0.002]], f.shade, lu, s.h + 0.42, lv, 40)
    r.cyl(g, 0.177, 0.177, 0.004, f.shade, lu, s.h + 0.688, lv, 32)

    // Dressed as the reference: white flowers in glass on the window side; a reed diffuser and
    // books on the other.
    const du = s.uc + (i === 0 ? -0.16 : 0.15)
    if (i === 1) posy(r, f, g, du, s.h, back - 0.24, 0.8, 31)
    else {
      diffuser(r, f, g, du + 0.03, s.h, back - 0.3)
      books(r, f, g, du, back - 0.12, s.h, 2)
    }
  })
}

function bench(r: Room, f: F, g: Object3D, L: L) {
  const b = L.bench
  const P = bedPlan(L).bench
  const uc = L.uc
  const vm = (P.v0 + P.v1) / 2
  const seat = 0.15
  // The seat in channels across its depth, over a plain apron, on four slim nickel legs.
  const n = Math.round((b.half * 2) / 0.12)
  const cw = (b.half * 2) / n
  for (let i = 0; i < n; i++) r.soft(g, cw - 0.004, seat, b.depth, 0.045, f.velvetPale, uc - b.half + cw * (i + 0.5), b.h - seat / 2, vm)
  r.soft(g, b.half * 2 - 0.02, 0.12, b.depth - 0.02, 0.02, f.velvet, uc, b.h - seat - 0.055, vm)
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {
    const lu = uc + su * (b.half - 0.05)
    const lv = vm + sv * (b.depth / 2 - 0.05)
    r.cyl(g, 0.011, 0.008, b.h - seat - 0.1, f.nickel, lu, (b.h - seat - 0.1) / 2, lv, 10)
    r.cyl(g, 0.014, 0.014, 0.01, f.nickel, lu, b.h - seat - 0.105, lv, 10)
  }
  contact(g, f.contact, uc, vm, b.half * 2 + 0.3, b.depth + 0.3)

  // The fringed grey throw folded over its window end, falling over the front and the back.
  const tu = uc + b.half - 0.32
  const tw = 0.5
  const tr = 0.03
  const drop = b.h - 0.17
  const ft = group(g, tu - tw / 2, b.h + 0.008, vm, PI / 2)
  add(ft, drapeOver(`stBenchThrow${b.depth}|${tw}|${drop}`, b.depth, tr, drop, tw, 3, 0.022), f.knit, 0, 0, 0)
  const hy = b.h + 0.008 - tr - drop
  for (const s of [-1, 1]) {
    const fv = vm + s * (b.depth / 2 + tr + 0.016)
    r.panel(g, f.fringe, tu - tw / 2 + 0.015, tu + tw / 2 - 0.015, hy - 0.1, hy + 0.005, fv - 0.002, fv + 0.002)
  }
  // A small grey cushion standing on it.
  cushion(g, 0.38, 0.32, 0.13, f.cushionGrey, uc - 0.35, b.h + 0.15, vm + 0.02, -0.12, f.velvetDeep)
}

/* ---------- the chandelier ---------- */

/**
 * A ring chandelier of crystal: a polished-nickel hoop hung on fine rods, and from it two rings of
 * strands of faceted drops and a deeper cluster inside, so the whole reads as a crown of crystal
 * deepening to the middle — the reference's most obvious piece.
 */
function chandelier(r: Room, f: F, g: Object3D, L: L) {
  const { u, v, r: R, bottom } = L.chandelier
  const top = L.S.ceiling
  const ring = bottom + 0.4
  const rand = seeded(19)
  const drop = (x: number, y: number, z: number, s: number, long = 1) => add(g, oct(), f.crystal, x, y, z).scale.set(s, s * long, s * 0.75)

  r.cyl(g, 0.09, 0.07, 0.025, f.nickel, u, top - 0.0125, v, 28)
  // Four fine cables from the canopy, splayed out to the hoop.
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * PI * 2 + PI / 4
    const from = new Vector3(u + Math.cos(a) * 0.05, top - 0.025, v + Math.sin(a) * 0.05)
    const to = new Vector3(u + Math.cos(a) * R * 0.98, ring + 0.01, v + Math.sin(a) * R * 0.98)
    const c = r.cyl(g, 0.0018, 0.0018, from.distanceTo(to), f.nickel, (from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2, 4)
    c.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize())
  }
  torus(g, R, 0.014, f.nickel, u, ring, v, 64).rotation.x = PI / 2
  torus(g, R * 0.7, 0.009, f.nickel, u, ring + 0.06, v, 48).rotation.x = PI / 2
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI * 2
    const spoke = r.cyl(g, 0.004, 0.004, R * 0.3, f.nickel, u + Math.cos(a) * R * 0.85, ring + 0.03, v + Math.sin(a) * R * 0.85, 4)
    spoke.rotation.set(0, -a, PI / 2)
  }
  // A warm light hidden on the hoop's inner face, the crystal's sparkle.
  torus(g, R - 0.012, 0.005, f.bulb, u, ring - 0.008, v, 64).rotation.x = PI / 2

  // The outer ring of strands: two small beads and a long prism each.
  const outer = 44
  for (let i = 0; i < outer; i++) {
    const a = (i / outer) * PI * 2
    const x = u + Math.cos(a) * R
    const z = v + Math.sin(a) * R
    drop(x, ring - 0.03, z, 0.009)
    drop(x, ring - 0.058, z, 0.01)
    drop(x, ring - 0.14, z, 0.013, 5.2)
  }
  // The inner ring, longer, and the cluster in the middle, longest of all.
  const inner = 30
  for (let i = 0; i < inner; i++) {
    const a = (i / inner) * PI * 2 + 0.1
    const x = u + Math.cos(a) * R * 0.7
    const z = v + Math.sin(a) * R * 0.7
    for (let k = 0; k < 3; k++) drop(x, ring + 0.03 - k * 0.03, z, 0.009)
    drop(x, ring - 0.13, z, 0.014, 5.6)
  }
  for (let i = 0; i < 16; i++) {
    const a = rand() * PI * 2
    const d = 0.04 + Math.sqrt(rand()) * R * 0.38
    const x = u + Math.cos(a) * d
    const z = v + Math.sin(a) * d
    const len = 0.24 + rand() * 0.1
    for (let y = ring + 0.04; y > ring + 0.04 - len; y -= 0.032) drop(x, y, z, 0.0095)
    drop(x, ring - len - 0.07, z, 0.014, 5)
  }
}

/* ---------- the window ---------- */

function windowWall(r: Room, f: F, g: Object3D, L: L) {
  const S = L.S
  const u = S.u1
  const H = S.ceiling
  const v0 = S.v0
  const v1 = S.v1
  const { sill, head } = L.window

  r.span(g, f.marble, u - 0.02, u + 0.1, 0, sill, v0, v1)
  r.span(g, f.glass, u + 0.03, u + 0.05, sill, head, v0, v1)
  // Slim pale frames: two tall panes, a fixed light over them.
  for (const v of [v0, (v0 + v1) / 2, v1]) r.span(g, f.frame, u + 0.01, u + 0.07, sill, head, Math.max(v0, v - 0.025), Math.min(v1, v + 0.025))
  for (const y of [sill, 2.36, head - 0.04]) r.span(g, f.frame, u + 0.01, u + 0.07, y, y + 0.045, v0, v1)
  r.span(g, f.wall, u, u + 0.12, head, H, v0, v1)

  // The curtain pocket in the ceiling, its track, the sheers drawn across the whole window and
  // the grey drapes stacked at both ends.
  const pu = L.bedroom.u1
  r.plate(g, rectPts(pu, u + 0.02, v0, v1), [], H, f.ceiling)
  r.span(g, f.ceiling, pu - 0.04, pu, S.tray - 0.002, H, v0, v1)
  r.span(g, f.nickelSatin, pu + 0.06, pu + 0.075, H - 0.03, H - 0.012, v0, v1)
  r.span(g, f.nickelSatin, pu + 0.17, pu + 0.185, H - 0.03, H - 0.012, v0, v1)
  curtain(g, 'sheer', pu + 0.18, v0 + 0.03, v1 - 0.03, 0.012, H - 0.03, Math.round((v1 - v0) / 0.13), 0.026, f.sheer)
  for (const [a, b] of [[v0 + 0.02, v0 + 0.44], [v1 - 0.44, v1 - 0.02]]) curtain(g, 'drape', pu + 0.07, a, b, 0.008, H - 0.03, 5, 0.05, f.drape)
}

/* ---------- by the window ---------- */

function lounge(r: Room, f: F, g: Object3D, L: L) {
  // The grey velvet tub chair: a deep round body on four short legs, its back wrapping round
  // into the arms, a loose seat cushion and a small ivory cushion against the back.
  const ch = L.chair
  const ry = Math.atan2(-(ch.face[1] - ch.v), ch.face[0] - ch.u)
  const c = r.at(ch.u, ch.v, ry)
  const wrap = 2.1
  for (const a of [0.7, -0.7, PI - 0.7, PI + 0.7]) r.cyl(c, 0.012, 0.016, 0.07, f.nickelSatin, Math.cos(a) * 0.28, 0.035, Math.sin(a) * 0.28, 8)
  r.cyl(c, 0.38, 0.36, 0.26, f.velvetPale, 0, 0.2, 0, 48)
  r.roll(c, 0, 0, 0.09, 0.355, 0.035, -PI, PI, f.velvetPale)
  r.solid(c, arcRing(0, 0, 0.25, 0.4, -wrap, wrap, 30), 0.3, 0.7, f.velvetPale, 0.05)
  r.roll(c, 0, 0, 0.68, 0.325, 0.078, -wrap, wrap, f.velvetPale)
  for (const s of [-1, 1]) r.sphere(c, 0.078, f.velvetPale, -0.325 * Math.cos(s * wrap), 0.68, 0.325 * Math.sin(s * wrap))
  r.cyl(c, 0.29, 0.3, 0.11, f.velvet, 0.05, 0.385, 0, 40)
  r.roll(c, 0.05, 0, 0.43, 0.27, 0.04, -PI, PI, f.velvet)
  const cp = group(c, -0.13, 0, 0, PI / 2)
  cushion(cp, 0.36, 0.32, 0.13, f.cushionIvory, 0, 0.6, 0, -0.32, f.velvetDeep)
  contact(g, f.contact, ch.u, ch.v, 0.95, 0.95)

  // The small round table: a white marble top in a nickel rim on a slim nickel stem, an orchid and
  // a candle on it.
  const t = L.side
  r.cyl(g, t.r, t.r, 0.022, f.marble, t.u, t.h - 0.011, t.v, 40)
  torus(g, t.r, 0.008, f.nickel, t.u, t.h - 0.011, t.v, 48).rotation.x = PI / 2
  r.cyl(g, 0.016, 0.016, t.h - 0.03, f.nickel, t.u, (t.h - 0.03) / 2 + 0.01, t.v, 12)
  r.cyl(g, t.r * 0.62, t.r * 0.66, 0.014, f.nickel, t.u, 0.007, t.v, 32)
  contact(g, f.contact, t.u, t.v, t.r * 2.6, t.r * 2.6)
  orchid(r, f, g, t.u + 0.05, t.h, t.v - 0.03)
  hurricane(r, f, g, t.u - 0.09, t.h, t.v + 0.08, 0.12)

  // The olive tree in its white planter.
  const o = L.olive
  lathe(g, `stPlanter${o.potR}|${o.potH}`, [[0, 0], [o.potR * 0.7, 0], [o.potR * 0.92, o.potH * 0.2], [o.potR, o.potH * 0.62], [o.potR * 0.97, o.potH], [o.potR * 0.9, o.potH], [o.potR * 0.88, o.potH * 0.93], [0, o.potH * 0.93]], f.planter, o.u, 0, o.v, 36)
  r.cyl(g, o.potR * 0.86, o.potR * 0.86, 0.01, f.soil, o.u, o.potH * 0.94, o.v, 24)
  contact(g, f.contact, o.u, o.v, o.potR * 3, o.potR * 3)
  const rand = seeded(5)
  for (const [lean, az, len] of [[0.22, 0.5, 0.86], [-0.18, 2.5, 0.98], [0.07, 4.3, 1.08]] as const) {
    let pu = o.u
    let pv = o.v
    let py = o.potH - 0.02
    for (let k = 0; k < 2; k++) {
      const l = len * (k ? 0.45 : 0.55)
      const tilt = lean * (k ? 1.6 : 1)
      const du = Math.sin(tilt) * Math.cos(az) * l
      const dv = Math.sin(tilt) * Math.sin(az) * l
      const dy = Math.cos(tilt) * l
      const seg = r.cyl(g, k ? 0.013 : 0.019, k ? 0.019 : 0.026, l, f.bark, pu + du / 2, py + dy / 2, pv + dv / 2, 7)
      seg.rotation.set(Math.sin(tilt) * Math.sin(az), 0, -Math.sin(tilt) * Math.cos(az))
      pu += du
      pv += dv
      py += dy
    }
  }
  const base = o.potH + 0.78
  for (let i = 0; i < 130; i++) {
    const a = rand() * PI * 2
    const t2 = Math.sqrt(rand())
    const yy = base + (o.h - base) * t2
    const rr = 0.5 * Math.sin(PI * (0.15 + 0.8 * t2)) * (0.45 + rand() * 0.55)
    spray(g, f.pf, (i % 2) as 0 | 1, 0.28, 0.4, o.u + Math.cos(a) * rr, yy - 0.17, o.v + Math.sin(a) * rr, a + PI / 2 + (rand() - 0.5), 0.25 + rand() * 1.0)
  }
}

/** A white phalaenopsis in a white pot: broad leaves, two arching stems of flowers. */
function orchid(r: Room, f: F, g: Object3D, u: number, y: number, v: number) {
  lathe(g, 'stOrchidPot', [[0, 0], [0.05, 0], [0.065, 0.03], [0.07, 0.1], [0.064, 0.1], [0.06, 0.035], [0, 0.03]], f.porcelain, u, y, v, 24)
  r.cyl(g, 0.06, 0.06, 0.006, f.soil, u, y + 0.09, v, 16)
  for (let k = 0; k < 4; k++) {
    const a = k * 1.7 + 0.3
    const leaf = r.bead(g, 1, f.orchidLeaf, u + Math.cos(a) * 0.07, y + 0.105, v + Math.sin(a) * 0.07)
    leaf.scale.set(0.085, 0.012, 0.035)
    leaf.rotation.set(0, -a, 0.25)
  }
  for (const [az, h] of [[0.4, 0.42], [2.6, 0.36]] as const) {
    const sx = Math.cos(az)
    const sz = Math.sin(az)
    const stem = r.cyl(g, 0.003, 0.004, h, f.stem, u + sx * 0.02, y + 0.1 + h / 2, v + sz * 0.02, 5)
    stem.rotation.set(sz * 0.12, 0, -sx * 0.12)
    // The flowers run out along the stem's arching top, each five broad petals round a lip.
    for (let k = 0; k < 6; k++) {
      const t = k / 5
      const fx = u + sx * (0.04 + t * 0.16)
      const fz = v + sz * (0.04 + t * 0.16)
      const fy = y + 0.1 + h - t * t * 0.12
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * PI * 2 + 0.3
        const m = add(g, petal(), f.orchid, fx + Math.cos(pa) * 0.016 * -sz, fy + Math.sin(pa) * 0.016, fz + Math.cos(pa) * 0.016 * sx)
        m.scale.setScalar(p < 2 ? 0.02 : 0.016)
        m.rotation.set(0, Math.atan2(sx, sz), 0)
      }
      r.bead(g, 0.006, f.d.flame, fx + sx * 0.004, fy, fz + sz * 0.004)
    }
  }
}

/* ---------- opposite the bed ---------- */

function dresser(r: Room, f: F, g: Object3D, L: L) {
  const d = L.dresser
  const v0 = L.S.v0
  const front = v0 + d.depth
  // White lacquer case on a recessed plinth, three columns of three drawers with shadow gaps and
  // slim polished-nickel bar pulls, under a white marble top.
  r.span(g, f.d.stoneDark, d.u0 + 0.04, d.u1 - 0.04, 0, 0.07, v0, front - 0.04)
  r.span(g, f.lacquerWhite, d.u0, d.u1, 0.07, d.h - 0.03, v0, front - 0.012)
  const cols = 3
  const cwid = (d.u1 - d.u0) / cols
  const rows = [0.07, 0.29, 0.5, d.h - 0.03]
  for (let c = 0; c < cols; c++)
    for (let k = 0; k < 3; k++) {
      const a = d.u0 + c * cwid + 0.004
      const b = d.u0 + (c + 1) * cwid - 0.004
      const y0 = rows[k] + 0.004
      const y1 = rows[k + 1] - 0.004
      r.span(g, f.lacquerWhite, a, b, y0, y1, front - 0.012, front)
      const pm = (a + b) / 2
      r.span(g, f.nickel, pm - 0.09, pm + 0.09, y1 - 0.05, y1 - 0.038, front, front + 0.012)
      for (const x of [pm - 0.08, pm + 0.08]) r.span(g, f.nickel, x - 0.006, x + 0.006, y1 - 0.05, y1 - 0.038, front, front + 0.022)
    }
  r.span(g, f.marble, d.u0 - 0.015, d.u1 + 0.015, d.h - 0.03, d.h, v0, front + 0.02)
  contact(g, f.contact, (d.u0 + d.u1) / 2, (v0 + front) / 2, d.u1 - d.u0 + 0.3, d.depth + 0.3)

  // Dressed: a mirrored tray with a candle and the diffuser on the window end, white flowers in
  // glass at the other, a short stack of books.
  const tu = d.u0 + 0.3
  const tv = v0 + 0.26
  r.span(g, f.nickel, tu - 0.18, tu + 0.18, d.h, d.h + 0.012, tv - 0.12, tv + 0.12)
  r.span(g, f.smoke, tu - 0.17, tu + 0.17, d.h + 0.012, d.h + 0.014, tv - 0.11, tv + 0.11)
  hurricane(r, f, g, tu - 0.08, d.h + 0.014, tv + 0.02, 0.15)
  diffuser(r, f, g, tu + 0.09, d.h + 0.014, tv - 0.02)
  posy(r, f, g, d.u1 - 0.2, d.h, v0 + 0.25, 1.05, 44)
  books(r, f, g, L.uc + 0.15, v0 + 0.24, d.h, 3)

  // The round bouclé pouf beside it.
  const p = L.pouf
  r.cyl(g, p.r, p.r * 0.97, p.h - 0.06, f.boucle, p.u, 0.03 + (p.h - 0.06) / 2, p.v, 40)
  r.roll(g, p.u, p.v, p.h - 0.035, p.r - 0.03, 0.032, -PI, PI, f.boucle)
  r.roll(g, p.u, p.v, 0.03, p.r - 0.028, 0.03, -PI, PI, f.boucle)
  r.cyl(g, p.r - 0.03, p.r - 0.03, 0.03, f.boucle, p.u, p.h - 0.02, p.v, 36)
  contact(g, f.contact, p.u, p.v, p.r * 2.6, p.r * 2.6)
}

/* ---------- the entry: wardrobe and minibar ---------- */

/** The wardrobe run, in its own frame: x along the wall from 0 to len, the wall at z = 0. */
function wardrobe(r: Room, f: F, g: Object3D, len: number, depth: number, h: number, ceiling: number) {
  const front = depth
  const open: [number, number] = [len * 0.36, len * 0.68]
  r.span(g, f.lacquerGrey, 0, len, 0.06, h, 0, front - 0.02)
  r.span(g, f.d.stoneDark, 0.02, len - 0.02, 0, 0.06, 0, front - 0.05)
  r.span(g, f.wall, 0, len, h, ceiling, 0, front)
  // Light grey lacquer doors with a fine vertical reveal, tall nickel bar pulls, either side of a
  // lit open section for the luggage and the robes.
  const doors: [number, number][] = [[0, open[0] / 2], [open[0] / 2, open[0]], [open[1], len]]
  doors.forEach(([a, b], i) => {
    r.span(g, f.lacquerGrey, a + 0.004, b - 0.004, 0.065, h - 0.006, front - 0.022, front)
    const hu = i === 0 ? b - 0.06 : i === 1 ? a + 0.06 : a + 0.06
    r.cyl(g, 0.007, 0.007, 0.62, f.nickel, hu, 1.12, front + 0.026, 10)
    for (const y of [0.85, 1.39]) r.box(g, 0.01, 0.01, 0.026, f.nickel, hu, y, front + 0.012)
  })
  r.span(g, f.lacquerGrey, open[0], open[1], 0.06, h, 0, 0.02)
  for (const u of [open[0] + 0.012, open[1] - 0.012]) r.span(g, f.led, u - 0.005, u + 0.005, 0.1, h - 0.04, 0.02, 0.05)
  for (const y of [0.48, 1.98]) {
    r.span(g, f.lacquerGrey, open[0], open[1], y, y + 0.022, 0.02, front - 0.03)
    r.span(g, f.led, open[0] + 0.02, open[1] - 0.02, y - 0.008, y, front - 0.08, front - 0.05)
  }
  const cu = (open[0] + open[1]) / 2
  const w = open[1] - open[0]
  r.cyl(g, 0.01, 0.01, w - 0.04, f.nickel, cu, 1.9, 0.3, 10).rotation.z = PI / 2
  for (const du of [-0.12, 0.1]) {
    r.box(g, 0.03, 0.05, 0.36, f.lacquerWhite, cu + du, 1.86, 0.3)
    r.soft(g, 0.07, 0.9, 0.42, 0.04, f.linen, cu + du, 1.4, 0.3)
  }
  // A small hard-shell case and the safe below.
  r.soft(g, w - 0.14, 0.36, 0.24, 0.03, f.lacquerGrey, cu, 0.25, 0.3)
  r.span(g, f.tvFrame, cu - 0.2, cu + 0.2, 0.06, 0.08, 0.05, 0.45)
  r.span(g, f.d.steel, cu - 0.2, cu + 0.2, 0.5, 0.78, 0.04, 0.44)
  r.span(g, f.tvScreen, cu + 0.08, cu + 0.16, 0.66, 0.7, 0.44, 0.444)
}

/** The minibar cabinet with its tea tray, a fridge in it, and a lit mirror over it, in its own frame. */
function minibar(r: Room, f: F, g: Object3D, len: number, depth: number) {
  r.span(g, f.d.stoneDark, 0.03, len - 0.03, 0, 0.06, 0, depth - 0.04)
  r.span(g, f.lacquerGrey, 0, len, 0.06, 0.84, 0, depth)
  r.panel(g, f.reeded, len * 0.5, len - 0.01, 0.08, 0.82, depth, depth + 0.012)
  r.span(g, f.marble, -0.01, len + 0.01, 0.84, 0.87, 0, depth + 0.025)
  r.span(g, f.nickel, len * 0.75 - 0.09, len * 0.75 + 0.09, 0.74, 0.752, depth + 0.012, depth + 0.026)
  const tz = depth - 0.2
  r.span(g, f.nickel, len - 0.46, len - 0.06, 0.87, 0.882, tz - 0.14, tz + 0.14)
  r.cyl(g, 0.055, 0.065, 0.17, f.nickel, len - 0.16, 0.967, tz, 18)
  for (const o of [-0.06, 0.06]) r.cyl(g, 0.032, 0.027, 0.09, f.porcelain, len - 0.36, 0.927, tz + o, 14)
  r.span(g, f.led, 0.06, len - 0.06, 1.18, 2.02, 0.004, 0.012)
  r.span(g, f.mirror, 0.09, len - 0.09, 1.21, 1.99, 0.012, 0.03)
  for (const y of [1.2, 2.0]) r.span(g, f.nickel, 0.08, len - 0.08, y - 0.006, y + 0.006, 0.012, 0.034)
  buildMiniFridge(r, g, { body: f.d.steel, bezel: f.tvFrame, door: f.tvFrame, handle: f.nickel }, {
    u: 0.25, v: 0.01, width: 0.42, height: 0.68, depth: depth - 0.02, y: 0.08,
  })
}

function entry(r: Room, f: F, L: L) {
  const w = L.wardrobe
  const a = frame(r, w.u0, L.S.v0, 0)
  wardrobe(a.r, f, a.g, w.len, w.depth, w.h, L.S.entryCeiling)
  const m = L.minibar
  const b = frame(r, m.u1, L.pass.v1, PI)
  minibar(b.r, f, b.g, m.len, m.depth)
}

/* ---------- the bathroom, in its own frame ---------- */

/**
 * x runs along the bathroom from the corridor wall (0 → bw), z from the wall with the door in it
 * (0 → bd), the party wall. The walk-in shower takes the far end behind a fixed screen; the
 * vanity the party wall; the WC and a heated towel ladder the corridor wall.
 */
function bathroom(r: Room, f: F, g: Object3D, L: L) {
  const B = bathPlan(L)
  const { bw, bd } = B
  const H = L.S.bathCeiling
  const c = 0.02
  const t = L.wallT
  const d = B.door
  const sx0 = B.shower.x0
  const wall = bd - c

  // Floor: pale grey stone in large format; the shower a step down in a smaller module, with a
  // nickel linear drain along its far wall.
  r.span(g, f.bathFloor, 0, sx0, -0.02, 0, 0, bd)
  r.span(g, f.showerFloor, sx0, bw, -0.03, -0.012, 0, bd)
  r.span(g, f.nickelSatin, bw - 0.1, bw - 0.05, -0.012, -0.006, 0.08, bd - 0.08)
  // Walls in grey-veined white marble, full height, round the door on its own wall.
  r.span(g, f.marbleWall, 0, c, 0, H, 0, bd)
  r.span(g, f.marbleWall, bw - c, bw, 0, H, 0, bd)
  r.span(g, f.marbleWall, 0, bw, 0, H, bd - c, bd)
  r.span(g, f.marbleWall, 0, d.x0, 0, H, 0, c)
  r.span(g, f.marbleWall, d.x1, bw, 0, H, 0, c)
  r.span(g, f.marbleWall, d.x0, d.x1, d.h, H, 0, c)
  // Ceiling, downlights, a lit slot over the shower.
  r.plate(g, rectPts(0, bw, 0, bd), [], H, f.ceiling)
  for (const [x, z] of [[0.45, 0.5], [(B.vanity.x0 + B.vanity.x1) / 2, bd - 0.55], [sx0 - 0.3, 0.55]]) downlight(r, f, g, x, z, H)
  r.span(g, f.led, sx0 + 0.12, bw - 0.12, H - 0.012, H - 0.002, bd - 0.16, bd - 0.1)

  // The door: white lacquer linings through the wall, the leaf standing open into the bathroom.
  for (const x of [d.x0 - 0.004, d.x1 - 0.022]) r.span(g, f.skirt, x, x + 0.026, 0, d.h + 0.004, -t - 0.012, 0.012)
  r.span(g, f.skirt, d.x0 - 0.004, d.x1 + 0.004, d.h - 0.022, d.h + 0.004, -t - 0.012, 0.012)
  const leaf = r.at(d.x1, 0.01, -PI / 2 - 0.38)
  const lw = d.x1 - d.x0 - 0.01
  r.box(leaf, lw, d.h - 0.01, 0.04, f.lacquerWhite, lw / 2, (d.h - 0.01) / 2, 0)
  r.box(leaf, 0.13, 0.016, 0.05, f.nickel, lw - 0.1, 1.02, 0.03)

  // The shower: a fixed frameless screen in a nickel channel, a stay to the end wall, a round
  // rain head on a ceiling arm, a thermostatic mixer and a hand shower on its rail, a lit niche.
  const s = B.screen
  r.span(g, f.screen, s.x - 0.005, s.x + 0.005, 0.012, s.h, s.z0, wall)
  r.span(g, f.nickel, s.x - 0.013, s.x + 0.013, 0, 0.022, s.z0, wall)
  r.span(g, f.nickel, s.x - 0.012, s.x + 0.012, 0.012, s.h, wall - 0.03, wall)
  r.span(g, f.nickel, s.x - 0.008, s.x + 0.008, 0.012, s.h, s.z0 - 0.008, s.z0 + 0.004)
  r.cyl(g, 0.008, 0.008, bw - c - s.x, f.nickel, (s.x + bw - c) / 2, s.h - 0.03, s.z0 + 0.25, 8).rotation.z = PI / 2
  const ro = B.rose
  r.cyl(g, ro.r, ro.r, 0.014, f.nickel, ro.x, H - 0.12, ro.z, 32)
  r.cyl(g, ro.r - 0.01, ro.r - 0.01, 0.002, f.nickelSatin, ro.x, H - 0.128, ro.z, 32)
  r.cyl(g, 0.011, 0.011, 0.11, f.nickel, ro.x, H - 0.06, ro.z, 10)
  r.cyl(g, 0.03, 0.03, 0.008, f.nickel, ro.x, H - 0.004, ro.z, 16)
  const wx = bw - c
  r.cyl(g, 0.07, 0.07, 0.012, f.nickel, wx - 0.006, 1.1, ro.z, 24).rotation.z = PI / 2
  r.cyl(g, 0.024, 0.024, 0.05, f.nickel, wx - 0.03, 1.1, ro.z, 16).rotation.z = PI / 2
  r.cyl(g, 0.009, 0.009, 0.7, f.nickel, wx - 0.03, 1.5, ro.z - 0.32, 8)
  r.cyl(g, 0.02, 0.025, 0.16, f.nickel, wx - 0.06, 1.72, ro.z - 0.32, 12).rotation.z = 0.5
  const nx0 = sx0 + 0.22
  const nx1 = bw - 0.2
  r.span(g, f.marble, nx0 - 0.01, nx1 + 0.01, 1.03, 1.055, wall - 0.12, wall)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.026, 0.028, 0.15 + i * 0.02, i === 1 ? f.lacquerGrey : f.porcelain, nx0 + 0.1 + i * 0.11, 1.05 + 0.075 + i * 0.01, wall - 0.05, 12)

  // The vanity: a floating light grey case with a reeded front, as the nightstands, under a white
  // marble top with a white basin and a tall nickel mixer, a warm line under it; a back-lit mirror.
  const v = B.vanity
  const vf = wall - v.depth
  r.span(g, f.lacquerGrey, v.x0, v.x1, v.body, v.top - 0.03, vf + 0.01, wall)
  r.panel(g, f.reeded, v.x0 + 0.01, v.x1 - 0.01, v.body + 0.008, v.top - 0.038, vf, vf + 0.012)
  r.span(g, f.marble, v.x0 - 0.012, v.x1 + 0.012, v.top - 0.03, v.top, vf - 0.015, wall)
  r.span(g, f.led, v.x0 + 0.05, v.x1 - 0.05, v.body - 0.012, v.body - 0.004, vf + 0.04, wall - 0.04)
  const bx = (v.x0 + v.x1) / 2
  const bz = vf + 0.25
  const basin = lathe(g, 'stBasin', [[0, 0.005], [0.12, 0], [0.18, 0.025], [0.2, 0.08], [0.198, 0.11], [0.186, 0.11], [0.178, 0.035], [0.11, 0.02], [0, 0.024]], f.porcelain, bx, v.top, bz, 40)
  basin.scale.set(1.0, 0.9, 0.74)
  r.cyl(g, 0.016, 0.019, 0.3, f.nickel, bx, v.top + 0.15, wall - 0.06, 14)
  r.cyl(g, 0.012, 0.012, 0.15, f.nickel, bx, v.top + 0.295, wall - 0.13, 10).rotation.x = PI / 2
  r.cyl(g, 0.015, 0.015, 0.09, f.nickel, bx + 0.12, v.top + 0.045, wall - 0.06, 10)
  const m = B.mirror
  r.span(g, f.led, m.x0 - 0.025, m.x1 + 0.025, m.y0 - 0.025, m.y1 + 0.025, wall - 0.008, wall)
  r.span(g, f.mirror, m.x0, m.x1, m.y0, m.y1, wall - 0.03, wall - 0.008)
  for (const x of [m.x0 - 0.006, m.x1]) r.span(g, f.nickel, x, x + 0.006, m.y0 - 0.006, m.y1 + 0.006, wall - 0.032, wall - 0.008)
  for (const y of [m.y0 - 0.006, m.y1]) r.span(g, f.nickel, m.x0 - 0.006, m.x1 + 0.006, y, y + 0.006, wall - 0.032, wall - 0.008)
  // Dressed: an amenity tray, folded hand towels, a small posy.
  r.span(g, f.nickel, v.x0 + 0.05, v.x0 + 0.29, v.top, v.top + 0.012, wall - 0.19, wall - 0.05)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.018, 0.02, 0.09 + i * 0.015, i === 1 ? f.lacquerGrey : f.porcelain, v.x0 + 0.1 + i * 0.065, v.top + 0.057 + i * 0.007, wall - 0.12, 10)
  for (let i = 0; i < 2; i++) r.soft(g, 0.2, 0.05, 0.16, 0.02, i ? f.linenGrey : f.linen, v.x1 - 0.17, v.top + 0.026 + i * 0.05, wall - 0.14)

  // The WC: wall-hung on a marble-topped duct against the corridor wall, a nickel flush plate.
  const wc = B.wc
  const dx = c + 0.16
  r.span(g, f.marbleWall, c, dx, 0, 1.06, wc.z - 0.4, wc.z + 0.4)
  r.span(g, f.marble, c, dx + 0.02, 1.06, 1.09, wc.z - 0.41, wc.z + 0.41)
  r.span(g, f.nickel, dx, dx + 0.006, 0.88, 1.0, wc.z - 0.1, wc.z + 0.1)
  r.span(g, f.nickelSatin, dx + 0.006, dx + 0.008, 0.9, 0.98, wc.z - 0.004, wc.z + 0.004)
  const pan = r.at(dx + wc.depth / 2, wc.z, 0)
  r.soft(pan, wc.depth, 0.3, wc.w, 0.13, f.porcelain, 0, wc.seat - 0.16, 0)
  r.soft(pan, wc.depth - 0.03, 0.026, wc.w - 0.01, 0.012, f.porcelain, 0.01, wc.seat + 0.006, 0)
  r.soft(pan, wc.depth - 0.05, 0.022, wc.w - 0.03, 0.01, f.porcelain, 0.015, wc.seat + 0.034, 0)
  contact(g, f.contact, dx + wc.depth / 2, wc.z, wc.depth + 0.2, wc.w + 0.2)
  // Paper holder on the door wall beside the pan; robe hooks above it.
  r.span(g, f.nickel, dx + 0.3, dx + 0.32, 0.66, 0.72, c, c + 0.04)
  r.cyl(g, 0.055, 0.055, 0.1, f.linen, dx + 0.36, 0.69, c + 0.07, 16).rotation.z = PI / 2
  for (const x of [0.42, 0.58]) {
    r.cyl(g, 0.016, 0.016, 0.012, f.nickel, x, 1.72, c + 0.006, 12).rotation.x = PI / 2
    r.cyl(g, 0.007, 0.007, 0.05, f.nickel, x, 1.72, c + 0.035, 8).rotation.x = PI / 2
  }

  // The heated nickel towel ladder on the corridor wall, two towels over it; a bath mat.
  const tw = B.towel
  const tx = c + 0.05
  for (const z of [tw.z0, tw.z1]) r.cyl(g, 0.011, 0.011, tw.y1 - tw.y0, f.nickel, tx, (tw.y0 + tw.y1) / 2, z, 10)
  for (let i = 0; i < 5; i++) {
    const y = tw.y0 + 0.05 + (i * (tw.y1 - tw.y0 - 0.1)) / 4
    r.cyl(g, 0.009, 0.009, tw.z1 - tw.z0, f.nickel, tx, y, (tw.z0 + tw.z1) / 2, 10).rotation.x = PI / 2
  }
  const tz = (tw.z0 + tw.z1) / 2
  const tl = tw.z1 - tw.z0
  r.soft(g, 0.06, 0.5, tl * 0.7, 0.02, f.linen, tx + 0.01, tw.y1 - 0.28, tz - 0.04)
  r.soft(g, 0.06, 0.36, tl * 0.62, 0.02, f.linenGrey, tx + 0.045, tw.y1 - 0.47, tz + 0.03)
  r.soft(g, 0.5, 0.016, 0.7, 0.008, f.linen, sx0 - 0.36, 0.008, 0.55)
}

/** Builds the whole Standard Room — bedroom and bathroom — into `g`, to the layout. */
export function buildStandardRoom(r: Room, f: F, g: Object3D, L: L) {
  shell(r, f, g, L)
  featureWall(r, f, g, L)
  bed(r, f, g, L)
  nightstands(r, f, g, L)
  bench(r, f, g, L)
  chandelier(r, f, g, L)
  windowWall(r, f, g, L)
  lounge(r, f, g, L)
  dresser(r, f, g, L)
  buildWallTv(r, g, f.tvFrame, f.tvScreen, { axis: 'v', at: L.S.v0, center: L.uc, ...L.tv })
  const rug = L.rug
  r.panel(g, f.rug, rug.u0, rug.u1, 0.002, 0.016, rug.v0, rug.v1)
  entry(r, f, L)
  const bf = frame(r, L.bath.u0, L.bath.v0, 0)
  bathroom(bf.r, f, bf.g, L)
}

