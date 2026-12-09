import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3, type Material, type Object3D } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { rect, slab } from '../../kalakalMall/solids'
import { cabinetDoor, door, doublePair, drawer, info, lamp, lightSwitch, toggle, type Area } from '../../kalakalHotel/ground/interact'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import type { SchoolFinishes } from './finishes'
import { TOP, WALLS, WT, type Op, type R } from './plan'

/*
 * What every room of the school's ground floor is built from: the hotel's area builder (its
 * shapes, its operable doors, drawers, switches and cards, its light circuits) with the school's
 * finishes, and the furniture a school is furnished with. Every piece is drawn at the size the
 * real product is made: a 450 mm adult seat, a 350 mm pre-primary seat, a 740 mm desk, a 530 mm
 * pre-primary table, 900 mm counters, 2.1 m doors.
 */

export interface SA extends Area {
  s: SchoolFinishes
  /** The area's LED panels, on its light circuit (its switch dims them with its lamps). */
  panel: MeshStandardMaterial
}

export const PI = Math.PI

/** The area's own copy of a lit finish, on its circuit. */
export function onCircuit(a: SA, m: MeshStandardMaterial) {
  const o = a.lighting.glow(m.clone(), 0.55)
  a.circuit.glows.push(o)
  return o
}

/* ---------- the architecture ---------- */

/** A full-height partition along a plan line, its openings cut (a hatch keeps the wall under its sill). */
export function partition(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, ops: Op[] = [], mat: Material = a.s.paint, t = WT, top = TOP) {
  const { h, g } = a
  const piece = (u0: number, u1: number, y0: number, y1: number) => {
    if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return
    if (axis === 'x') h.span(g, mat, at - t / 2, at + t / 2, a.fl + y0, a.fl + y1, u0, u1)
    else h.span(g, mat, u0, u1, a.fl + y0, a.fl + y1, at - t / 2, at + t / 2)
  }
  let u = from
  for (const [o0, o1, head, sill] of [...ops].sort((p, q) => p[0] - q[0])) {
    piece(u, o0, -0.06, top)
    piece(o0, o1, head, top)
    if (sill) piece(o0, o1, -0.06, sill)
    u = o1
  }
  piece(u, to, -0.06, top)
}

/** Every partition of the plan (./plan.ts WALLS), in the walls' paint. */
export function buildPartitions(a: SA) {
  for (const w of WALLS) partition(a, w.axis, w.at, w.from, w.to, w.ops ?? [], a.s.paint, w.t ?? WT)
}

/** A floor finish over a rectangle (40 mm over the slab, so it reads at the doors' thresholds). */
export function floorOf(a: SA, mat: Material, ...rs: R[]) {
  for (const r of rs) slab(a.g, rect(r.x0, r.x1, r.z0, r.z1) as Point2[], a.fl - 0.04, a.fl, [mat, a.s.paint], [], false)
}

/** A skirting round a room, 100 mm, in front of its walls; `gaps` are door openings left clear. */
export function skirting(a: SA, r: R, mat: Material, gaps: { side: 'x0' | 'x1' | 'z0' | 'z1'; at: [number, number] }[] = [], h = 0.1) {
  const t = 0.012
  const i = WT / 2
  const sides: { side: 'x0' | 'x1' | 'z0' | 'z1'; from: number; to: number }[] = [
    { side: 'x0', from: r.z0 + i, to: r.z1 - i },
    { side: 'x1', from: r.z0 + i, to: r.z1 - i },
    { side: 'z0', from: r.x0 + i, to: r.x1 - i },
    { side: 'z1', from: r.x0 + i, to: r.x1 - i },
  ]
  for (const s of sides) {
    let u = s.from
    const cuts = gaps.filter((g) => g.side === s.side).map((g) => g.at).sort((p, q) => p[0] - q[0])
    const runs: [number, number][] = []
    for (const [c0, c1] of cuts) {
      runs.push([u, c0])
      u = c1
    }
    runs.push([u, s.to])
    for (const [u0, u1] of runs) {
      if (u1 - u0 < 0.05) continue
      if (s.side === 'x0') a.h.span(a.g, mat, r.x0 + i, r.x0 + i + t, a.fl, a.fl + h, u0, u1)
      if (s.side === 'x1') a.h.span(a.g, mat, r.x1 - i - t, r.x1 - i, a.fl, a.fl + h, u0, u1)
      if (s.side === 'z0') a.h.span(a.g, mat, u0, u1, a.fl, a.fl + h, r.z0 + i, r.z0 + i + t)
      if (s.side === 'z1') a.h.span(a.g, mat, u0, u1, a.fl, a.fl + h, r.z1 - i - t, r.z1 - i)
    }
  }
}

/**
 * A suspended ceiling of 600 mm mineral tiles over a room at `height`, with flush 600 × 600 LED
 * panels on a grid (`every` tiles apart) and the panels' light on the room's circuit.
 */
export function tileCeiling(a: SA, r: R, height: number, every = 3, inset = WT / 2) {
  const y = a.fl + height
  const x0 = r.x0 + inset
  const x1 = r.x1 - inset
  const z0 = r.z0 + inset
  const z1 = r.z1 - inset
  a.h.plate(a.g, rectPts(x0, x1, z0, z1), [], y, a.s.ceilingTile)
  const nx = Math.max(1, Math.floor((x1 - x0) / (0.6 * every)))
  const nz = Math.max(1, Math.floor((z1 - z0) / (0.6 * every)))
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const cx = x0 + ((i + 0.5) * (x1 - x0)) / nx
      const cz = z0 + ((j + 0.5) * (z1 - z0)) / nz
      a.h.span(a.g, a.panel, cx - 0.29, cx + 0.29, y - 0.012, y - 0.004, cz - 0.29, cz + 0.29)
      a.h.span(a.g, a.s.white, cx - 0.305, cx + 0.305, y - 0.006, y - 0.001, cz - 0.305, cz + 0.305)
    }
}

/** A smooth plasterboard ceiling with recessed downlights on a grid. */
export function plainCeiling(a: SA, r: R, height: number, spacing = 1.6, inset = WT / 2) {
  const y = a.fl + height
  const x0 = r.x0 + inset
  const x1 = r.x1 - inset
  const z0 = r.z0 + inset
  const z1 = r.z1 - inset
  a.h.plate(a.g, rectPts(x0, x1, z0, z1), [], y, a.s.ceilingPlain)
  const nx = Math.max(1, Math.round((x1 - x0) / spacing))
  const nz = Math.max(1, Math.round((z1 - z0) / spacing))
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) downlight(a, x0 + ((i + 0.5) * (x1 - x0)) / nx, z0 + ((j + 0.5) * (z1 - z0)) / nz, y)
}

export function downlight(a: SA, x: number, z: number, y: number) {
  a.h.cyl(a.g, 0.055, 0.055, 0.01, a.lit.downlight, x, y - 0.012, z, 16)
  a.h.cyl(a.g, 0.068, 0.068, 0.008, a.s.white, x, y - 0.005, z, 16)
}

/** A linear LED profile in a ceiling, from (x0, z0) to (x1, z1) (one of them equal). */
export function linear(a: SA, x0: number, z0: number, x1: number, z1: number, y: number, w = 0.06) {
  const along = x1 - x0 > z1 - z0
  if (along) a.h.span(a.g, a.panel, x0, x1, y - 0.012, y - 0.002, z0 - w / 2, z0 + w / 2)
  else a.h.span(a.g, a.panel, x0 - w / 2, x0 + w / 2, y - 0.012, y - 0.002, z0, z1)
}

/** A light in the room: the room's real lamp, on its circuit and in its light zone. */
export function light(a: SA, x: number, z: number, height: number, intensity = 5, distance = 9) {
  return lamp(a, x, a.fl + height, z, intensity, distance, '#fff1dc')
}

export interface Doorway {
  /** 'x': in a wall along z at x = at; 'z': in a wall along x at z = at. */
  axis: 'x' | 'z'
  at: number
  from: number
  to: number
  /** The side it opens into (+1 or −1 across the wall), which is the room's side. */
  into: 1 | -1
  name: string
  label: string
  /** Hinge at the `from` end (default) or the `to` end. */
  hingeAtEnd?: boolean
  double?: boolean
  head?: number
  leaf?: Material
  /** A full glass leaf (an office) or a vision panel (a classroom), or none (a washroom). */
  glass?: 'full' | 'vision' | 'none'
  /** The room sign beside the door on the corridor side. */
  sign?: [num: string, name: string]
}

/**
 * A doorway: its frame (powder-coated steel, 50 mm, on both faces), its leaf on a hinge the viewer
 * swings, a vision panel, a kick plate, and the room's sign beside it on the corridor side.
 */
export function doorway(a: SA, d: Doorway) {
  const { h, g, s } = a
  const head = d.head ?? 2.2
  const fw = 0.05
  const t = WT / 2 + 0.012
  const lo = Math.min(d.from, d.to)
  const hi = Math.max(d.from, d.to)
  // The frame: jambs and head, proud of both faces.
  for (const side of [-1, 1]) {
    const o0 = d.at + side * (WT / 2) - (side < 0 ? 0.012 : 0)
    const o1 = o0 + 0.012
    if (d.axis === 'x') {
      h.span(g, s.charcoal, o0, o1, a.fl, a.fl + head + fw, lo - fw, lo)
      h.span(g, s.charcoal, o0, o1, a.fl, a.fl + head + fw, hi, hi + fw)
      h.span(g, s.charcoal, o0, o1, a.fl + head, a.fl + head + fw, lo, hi)
    } else {
      h.span(g, s.charcoal, lo - fw, lo, a.fl, a.fl + head + fw, o0, o1)
      h.span(g, s.charcoal, hi, hi + fw, a.fl, a.fl + head + fw, o0, o1)
      h.span(g, s.charcoal, lo, hi, a.fl + head, a.fl + head + fw, o0, o1)
    }
  }
  // The reveals: the frame's lining through the wall.
  if (d.axis === 'x') {
    h.span(g, s.charcoal, d.at - t, d.at + t, a.fl, a.fl + head, lo - 0.012, lo)
    h.span(g, s.charcoal, d.at - t, d.at + t, a.fl, a.fl + head, hi, hi + 0.012)
    h.span(g, s.charcoal, d.at - t, d.at + t, a.fl + head - 0.012, a.fl + head, lo, hi)
  } else {
    h.span(g, s.charcoal, lo - 0.012, lo, a.fl, a.fl + head, d.at - t, d.at + t)
    h.span(g, s.charcoal, hi, hi + 0.012, a.fl, a.fl + head, d.at - t, d.at + t)
    h.span(g, s.charcoal, lo, hi, a.fl + head - 0.012, a.fl + head, d.at - t, d.at + t)
  }
  const leafMat = d.leaf ?? s.oak
  const swing: [number, number] = d.axis === 'x' ? [d.into, 0] : [0, d.into]
  const width = hi - lo - 0.01
  const at = d.at + d.into * (WT / 2 - 0.03)
  const glass = d.glass ?? 'vision'
  const spec = {
    name: d.name,
    label: d.label,
    swing,
    height: head - 0.012,
    y: a.fl + 0.006,
    leaf: leafMat,
    t: 0.045,
    handle: a.f.steel,
    vision: glass === 'vision' ? a.f.clearGlass : undefined,
  }
  const hingeEnd = d.hingeAtEnd ? hi - 0.005 : lo + 0.005
  const dir: [number, number] = d.axis === 'x' ? [0, d.hingeAtEnd ? -1 : 1] : [d.hingeAtEnd ? -1 : 1, 0]
  const hinge: [number, number] = d.axis === 'x' ? [at, hingeEnd] : [hingeEnd, at]
  const leaves: Group[] = []
  if (d.double) {
    const start: [number, number] = d.axis === 'x' ? [at, lo + 0.005] : [lo + 0.005, at]
    doublePair(a, g, { ...spec, hinge: start, dir: d.axis === 'x' ? [0, 1] : [1, 0], width })
  } else {
    leaves.push(door(a, g, { ...spec, hinge, dir, width }))
  }
  if (glass === 'full')
    for (const l of leaves) {
      // An office's leaf: a slim oak frame round clear glass, the hotel's leaf swapped out.
      for (const c of [...l.children]) if ((c as Mesh).material === leafMat) l.remove(c)
      const W = width
      const H = head - 0.012
      a.h.box(l, W - 0.01, 0.1, 0.045, leafMat, W / 2, 0.05, 0)
      a.h.box(l, W - 0.01, 0.08, 0.045, leafMat, W / 2, H - 0.04, 0)
      a.h.box(l, 0.08, H, 0.045, leafMat, 0.04, H / 2, 0)
      a.h.box(l, 0.08, H, 0.045, leafMat, W - 0.05, H / 2, 0)
      const pane = a.h.box(l, W - 0.16, H - 0.18, 0.012, a.f.clearGlass, W / 2, H / 2 + 0.01, 0)
      pane.userData.front = true
    }
  if (glass === 'vision' && !d.double)
    for (const l of leaves) a.h.box(l, width - 0.06, 0.22, 0.003, a.s.charcoal, width / 2, 0.14, (0.045 / 2 + 0.002) * (l.userData.openAngle > 0 ? -1 : 1))
  // The sign, on the corridor side, on the latch side of the door, at 1.5 m.
  if (d.sign) {
    const side = -d.into
    const plate = a.s.sign(d.sign[0], d.sign[1])
    const latch = d.hingeAtEnd ? lo - 0.32 : hi + 0.32
    const o = d.at + side * (WT / 2 + 0.006)
    if (d.axis === 'x') {
      const m = a.h.box(g, 0.32, 0.12, 0.008, plate, o, a.fl + 1.5, latch)
      m.rotation.y = side > 0 ? PI / 2 : -PI / 2
    } else {
      const m = a.h.box(g, 0.32, 0.12, 0.008, plate, latch, a.fl + 1.5, o)
      m.rotation.y = side > 0 ? 0 : PI
    }
  }
  return leaves
}

/** The room's light switch beside its door, inside, facing into the room. */
export function switchBy(a: SA, d: Pick<Doorway, 'axis' | 'at' | 'from' | 'to' | 'into' | 'hingeAtEnd'>, label = 'Lights') {
  const lo = Math.min(d.from, d.to)
  const hi = Math.max(d.from, d.to)
  const u = d.hingeAtEnd ? lo - 0.2 : hi + 0.2
  const o = d.at + d.into * (WT / 2 + 0.01)
  if (d.axis === 'x') lightSwitch(a, o, u, a.fl + 1.2, d.into, 0, label)
  else lightSwitch(a, u, o, a.fl + 1.2, 0, d.into, label)
}

/** A plane on a wall: a picture, a board, a sign. `n` is the wall's outward normal into the room. */
export function onWall(a: SA, mat: Material, axis: 'x' | 'z', at: number, u: number, y: number, w: number, hgt: number, n: 1 | -1, t = 0.012, p: Object3D = a.g) {
  const o = at + n * (WT / 2 + t / 2)
  if (axis === 'x') {
    const m = a.h.box(p, w, hgt, t, mat, o, a.fl + y, u)
    m.rotation.y = n > 0 ? PI / 2 : -PI / 2
    return m
  }
  const m = a.h.box(p, w, hgt, t, mat, u, a.fl + y, o)
  m.rotation.y = n > 0 ? 0 : PI
  return m
}

/** A whiteboard in a slim aluminium frame with a pen tray, on a wall. */
export function whiteboard(a: SA, axis: 'x' | 'z', at: number, u: number, y: number, w: number, hgt: number, n: 1 | -1, face: Material) {
  onWall(a, a.f.steel, axis, at, u, y, w + 0.04, hgt + 0.04, n, 0.02)
  onWall(a, face, axis, at, u, y, w, hgt, n, 0.024)
  const o = at + n * (WT / 2 + 0.05)
  const ty = a.fl + y - hgt / 2 - 0.03
  if (axis === 'x') a.h.span(a.g, a.f.steel, Math.min(o, at + n * WT / 2), Math.max(o, at + n * WT / 2), ty - 0.015, ty + 0.015, u - w * 0.4, u + w * 0.4)
  else a.h.span(a.g, a.f.steel, u - w * 0.4, u + w * 0.4, ty - 0.015, ty + 0.015, Math.min(o, at + n * WT / 2), Math.max(o, at + n * WT / 2))
  // Markers in the tray, and the eraser.
  const pens = [a.s.laminateNavy, a.s.laminateSage, a.s.laminateClay]
  pens.forEach((m, i) => {
    const pu = u - w * 0.3 + i * 0.05
    const c = a.h.cyl(a.g, 0.009, 0.009, 0.13, m, 0, ty + 0.025, 0, 10)
    c.rotation.z = PI / 2
    if (axis === 'x') {
      c.rotation.set(PI / 2, 0, 0)
      c.position.set(at + n * (WT / 2 + 0.03), ty + 0.025, pu)
    } else {
      c.rotation.set(0, 0, PI / 2)
      c.position.set(pu, ty + 0.025, at + n * (WT / 2 + 0.03))
    }
  })
}

/** A wall clock, 300 mm, its face towards the room (`n` the wall's normal into it). */
export function clock(a: SA, axis: 'x' | 'z', at: number, u: number, y: number, n: 1 | -1) {
  const o = at + n * (WT / 2 + 0.02)
  const g = new Group()
  if (axis === 'x') {
    g.position.set(o, a.fl + y, u)
    g.rotation.y = n > 0 ? PI / 2 : -PI / 2
  } else {
    g.position.set(u, a.fl + y, o)
    g.rotation.y = n > 0 ? 0 : PI
  }
  a.g.add(g)
  a.h.cyl(g, 0.155, 0.155, 0.04, a.s.charcoal, 0, 0, 0, 40).rotation.x = PI / 2
  const face = a.h.cyl(g, 0.145, 0.145, 0.002, a.s.clock, 0, 0, 0.021, 40)
  face.rotation.x = PI / 2
}

/* ---------- furniture ---------- */

/**
 * A moulded polypropylene shell chair on four powder-coated legs, the stacking classroom chair
 * every school buys; `k` scales it (1 = adult 450 mm seat; 0.78 = pre-primary 350 mm). Faces +z.
 */
export function shellChair(a: SA, p: Object3D, x: number, z: number, ry: number, shell: Material, k = 1, legs: Material = a.s.charcoal) {
  const { h } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  const sy = 0.45 * k
  for (const [lx, lz] of [[-0.19, 0.17], [0.19, 0.17], [-0.19, -0.17], [0.19, -0.17]]) {
    const height = sy - 0.02
    const leg = new Mesh(new CylinderGeometry(0.012 * k, 0.014 * k, height, 12), legs)
    leg.position.set(lx * k, height / 2 + 0.01, lz * k)
    leg.rotation.set(lz > 0 ? 0.1 : -0.1, 0, lx > 0 ? -0.08 : 0.08)
    c.add(leg)
  }
  for (const side of [-1, 1]) {
    h.box(c, 0.3 * k, 0.014 * k, 0.014 * k, legs, 0, sy - 0.05 * k, side * 0.17 * k)
    h.box(c, 0.014 * k, 0.014 * k, 0.28 * k, legs, side * 0.19 * k, sy - 0.05 * k, 0)
  }
  h.soft(c, 0.44 * k, 0.03, 0.42 * k, 0.012, shell, 0, sy, 0.01)
  const back = h.soft(c, 0.42 * k, 0.36 * k, 0.03, 0.012, shell, 0, sy + 0.2 * k, -0.2 * k)
  back.rotation.x = -0.14
  h.soft(c, 0.34 * k, 0.025 * k, 0.026, 0.01, shell, 0, sy + 0.045 * k, -0.2 * k)
  return c
}

/** A table: a top on four square steel legs (or oak), at height `ht`. */
export function table(a: SA, p: Object3D, x: number, z: number, w: number, d: number, ht: number, top: Material, legs: Material = a.s.charcoal, ry = 0, edge = 0.025) {
  const { h } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  h.soft(c, w, edge, d, 0.006, top, 0, ht - edge / 2, 0)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) h.box(c, 0.035, ht - edge, 0.035, legs, sx * (w / 2 - 0.06), (ht - edge) / 2, sz * (d / 2 - 0.06))
  h.box(c, w - 0.14, 0.05, 0.02, legs, 0, ht - edge - 0.025, -(d / 2 - 0.06))
  return c
}

/** A round table on a single column and disc base. */
export function roundTable(a: SA, p: Object3D, x: number, z: number, r: number, ht: number, top: Material, base: Material = a.s.charcoal) {
  const { h } = a
  h.cyl(p, r, r, 0.025, top, x, a.fl + ht - 0.0125, z, 40)
  h.cyl(p, 0.035, 0.035, ht - 0.03, base, x, a.fl + (ht - 0.03) / 2, z, 12)
  h.cyl(p, 0.24, 0.26, 0.02, base, x, a.fl + 0.01, z, 32)
}

/** A two- or three-seat sofa with a timber plinth, loose seat and back cushions. Faces +z. */
export function sofa(a: SA, p: Object3D, x: number, z: number, ry: number, w: number, fabric: Material, plinth: Material = a.s.oakDark) {
  const { h } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  const d = 0.88
  h.box(c, w - 0.04, 0.1, d - 0.06, plinth, 0, 0.05, 0)
  h.soft(c, w, 0.24, d, 0.04, fabric, 0, 0.22, 0)
  const seats = w > 1.9 ? 3 : 2
  const arm = 0.16
  const sw = (w - 2 * arm) / seats
  for (let i = 0; i < seats; i++) {
    const sx = -w / 2 + arm + sw * (i + 0.5)
    h.soft(c, sw - 0.01, 0.15, d - 0.3, 0.06, fabric, sx, 0.41, 0.06)
    const b = h.soft(c, sw - 0.02, 0.42, 0.18, 0.07, fabric, sx, 0.6, -d / 2 + 0.17)
    b.rotation.x = -0.1
  }
  h.soft(c, w, 0.5, 0.14, 0.05, fabric, 0, 0.55, -d / 2 + 0.07)
  for (const s of [-1, 1]) h.soft(c, arm, 0.34, d, 0.05, fabric, s * (w / 2 - arm / 2), 0.46, 0)
  return c
}

/** A lounge armchair on a timber frame. Faces +z. */
export function armchair(a: SA, p: Object3D, x: number, z: number, ry: number, fabric: Material, frame: Material = a.s.oakDark) {
  const { h } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  for (const [lx, lz] of [[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]]) h.box(c, 0.04, 0.22, 0.04, frame, lx, 0.11, lz)
  h.soft(c, 0.74, 0.12, 0.74, 0.03, frame, 0, 0.27, 0)
  h.soft(c, 0.62, 0.13, 0.62, 0.05, fabric, 0, 0.39, 0.04)
  const b = h.soft(c, 0.66, 0.46, 0.14, 0.06, fabric, 0, 0.6, -0.31)
  b.rotation.x = -0.15
  for (const s of [-1, 1]) h.soft(c, 0.1, 0.24, 0.66, 0.04, fabric, s * 0.34, 0.5, 0)
  return c
}

/** A task chair: five-star base on castors, gas lift, mesh back, upholstered seat. Faces +z. */
export function taskChair(a: SA, p: Object3D, x: number, z: number, ry: number, seat: Material) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * PI * 2
    const arm = h.box(c, 0.3, 0.03, 0.04, m.plastic, Math.cos(t) * 0.15, 0.085, Math.sin(t) * 0.15)
    arm.rotation.y = -t
    h.sphere(c, 0.025, m.plastic, Math.cos(t) * 0.3, 0.03, Math.sin(t) * 0.3)
  }
  h.cyl(c, 0.025, 0.03, 0.34, m.steelDark, 0, 0.27, 0, 12)
  h.soft(c, 0.5, 0.08, 0.48, 0.03, seat, 0, 0.48, 0.02)
  h.box(c, 0.05, 0.4, 0.04, m.plastic, 0, 0.6, -0.22)
  h.soft(c, 0.46, 0.52, 0.04, 0.02, m.mesh, 0, 0.86, -0.25).rotation.x = -0.12
  for (const s of [-1, 1]) {
    h.box(c, 0.04, 0.2, 0.04, m.plastic, s * 0.26, 0.6, 0)
    h.soft(c, 0.06, 0.03, 0.26, 0.01, m.plastic, s * 0.26, 0.71, 0.02)
  }
  return c
}

/** A visitor's chair: an upholstered shell on a cantilevered steel frame. Faces +z. */
export function visitorChair(a: SA, p: Object3D, x: number, z: number, ry: number, fabric: Material) {
  const { h, s } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  h.box(c, 0.03, 0.02, 0.5, s.charcoal, -0.22, 0.01, 0.02)
  h.box(c, 0.03, 0.02, 0.5, s.charcoal, 0.22, 0.01, 0.02)
  for (const sx of [-0.22, 0.22]) {
    h.box(c, 0.025, 0.45, 0.025, s.charcoal, sx, 0.23, 0.25)
    h.box(c, 0.025, 0.025, 0.3, s.charcoal, sx, 0.45, 0.1)
  }
  h.soft(c, 0.5, 0.08, 0.48, 0.03, fabric, 0, 0.48, 0.02)
  const b = h.soft(c, 0.48, 0.42, 0.06, 0.03, fabric, 0, 0.75, -0.22)
  b.rotation.x = -0.12
  return c
}

/** A monitor on a stand, switched on, facing +z from (x, y, z), keyboard and mouse before it. */
export function monitor(a: SA, p: Object3D, x: number, z: number, y: number, ry: number, screen: Material, name: string) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, y, z)
  c.rotation.y = ry
  p.add(c)
  h.box(c, 0.22, 0.012, 0.16, m.plastic, 0, 0.006, 0)
  h.box(c, 0.04, 0.3, 0.03, m.plastic, 0, 0.16, -0.04)
  h.box(c, 0.6, 0.36, 0.03, m.plastic, 0, 0.36, -0.01)
  const face = h.box(c, 0.57, 0.33, 0.004, screen, 0, 0.36, 0.006)
  const off = h.box(c, 0.57, 0.33, 0.004, m.blackGlass, 0, 0.36, 0.0062)
  off.visible = false
  const power = toggle(c, `${name}_screen`, 'Monitor', true, (on) => {
    face.visible = on
    off.visible = !on
  })
  h.box(power, 0.02, 0.02, 0.01, m.indicator, 0.27, 0.2, 0.01).userData.front = true
  h.box(c, 0.44, 0.02, 0.14, m.plastic, 0, 0.01, 0.3)
  h.soft(c, 0.06, 0.03, 0.1, 0.015, m.plastic, 0.3, 0.015, 0.3)
  return c
}

/**
 * An office desk: a top on steel panel legs, a modesty panel, and a three-drawer pedestal whose
 * drawers run out. The user sits at local −z, facing +z across it.
 */
export function desk(a: SA, p: Object3D, name: string, cx: number, cz: number, ry: number, w: number, d: number, top: Material, body: Material = a.s.laminate) {
  const { h, s } = a
  const g = new Group()
  g.position.set(cx, a.fl, cz)
  g.rotation.y = ry
  p.add(g)
  h.box(g, w, 0.03, d, top, 0, 0.735, 0)
  for (const sx of [-1, 1]) h.box(g, 0.03, 0.72, d - 0.08, s.charcoal, sx * (w / 2 - 0.05), 0.36, 0)
  h.box(g, w - 0.14, 0.34, 0.018, body, 0, 0.52, d / 2 - 0.07)
  const px = w / 2 - 0.3
  h.box(g, 0.42, 0.6, d - 0.18, body, px, 0.33, 0.02)
  for (let i = 0; i < 3; i++) {
    drawer(a, g, `${name}_${i}`, i === 0 ? 'Desk drawer' : 'Filing drawer', [px, 0.55 - i * 0.2, -0.07], [0.38, 0.17, d - 0.3], body, [0, -1], 0.3)
  }
  return g
}

/**
 * A run of low storage (a credenza, a teacher's cupboard): a carcass with hinged doors that
 * open, on a recessed plinth, its top in `top`. Its back is on (x, z), its doors face local +z.
 */
export function lowCupboard(a: SA, p: Object3D, name: string, x: number, z: number, ry: number, w: number, ht: number, body: Material, top: Material, doorsN = 2, label = 'Cupboard') {
  const { h, s } = a
  const g = new Group()
  g.position.set(x, a.fl, z)
  g.rotation.y = ry
  p.add(g)
  const d = 0.45
  h.box(g, w - 0.04, 0.08, d - 0.06, s.charcoal, 0, 0.04, d / 2 - 0.02)
  h.box(g, w, ht - 0.1, d - 0.02, body, 0, 0.08 + (ht - 0.1) / 2, d / 2 - 0.01)
  h.box(g, w + 0.01, 0.025, d + 0.01, top, 0, ht - 0.0125 + 0.0, d / 2)
  const dw = (w - 0.01) / doorsN
  for (let i = 0; i < doorsN; i++) {
    const left = i % 2 === 0
    const u0 = -w / 2 + 0.005 + i * dw
    cabinetDoor(a, g, `${name}_${i}`, label, [left ? u0 : u0 + dw, 0.085, d + 0.002], left ? [1, 0] : [-1, 0], [0, 1], dw - 0.006, ht - 0.12, body)
  }
  return g
}

/** A tall cupboard of the same make (files, supplies), its doors facing local +z. */
export function tallCupboard(a: SA, p: Object3D, name: string, x: number, z: number, ry: number, w: number, ht: number, body: Material, label = 'Cupboard') {
  const { h, s } = a
  const g = new Group()
  g.position.set(x, a.fl, z)
  g.rotation.y = ry
  p.add(g)
  const d = 0.5
  h.box(g, w - 0.04, 0.08, d - 0.06, s.charcoal, 0, 0.04, d / 2 - 0.02)
  h.box(g, w, ht - 0.08, 0.02, body, 0, 0.08 + (ht - 0.08) / 2, 0.01)
  for (const sx of [-1, 1]) h.box(g, 0.02, ht - 0.08, d, body, sx * (w / 2 - 0.01), 0.08 + (ht - 0.08) / 2, d / 2)
  h.box(g, w, 0.02, d, body, 0, ht - 0.01, d / 2)
  // Shelves, box files on them.
  const n = Math.round(ht / 0.38)
  for (let i = 0; i < n; i++) {
    const y = 0.1 + (i * (ht - 0.12)) / n
    h.box(g, w - 0.04, 0.02, d - 0.04, body, 0, y, d / 2)
    const files = Math.floor((w - 0.08) / 0.085)
    for (let j = 0; j < files; j++) h.box(g, 0.075, 0.3, d - 0.14, j % 4 === 3 ? a.x.folderRed : a.x.folder, -w / 2 + 0.06 + j * 0.085, y + 0.16, d / 2 - 0.02)
  }
  const dw = (w - 0.01) / 2
  cabinetDoor(a, g, `${name}_l`, label, [-w / 2 + 0.005, 0.085, d + 0.002], [1, 0], [0, 1], dw - 0.006, ht - 0.1, body)
  cabinetDoor(a, g, `${name}_r`, label, [w / 2 - 0.005, 0.085, d + 0.002], [-1, 0], [0, 1], dw - 0.006, ht - 0.1, body)
  return g
}

/** An open bookcase of shelves with books, against a wall, its front local +z. */
export function bookcase(a: SA, p: Object3D, x: number, z: number, ry: number, w: number, ht: number, body: Material, seed = 1) {
  const { h } = a
  const g = new Group()
  g.position.set(x, a.fl, z)
  g.rotation.y = ry
  p.add(g)
  const d = 0.34
  h.box(g, w, ht, 0.02, body, 0, ht / 2, 0.01)
  for (const sx of [-1, 1]) h.box(g, 0.025, ht, d, body, sx * (w / 2 - 0.0125), ht / 2, d / 2)
  const shelves = Math.max(2, Math.round(ht / 0.36))
  const cols = [a.f.book, a.s.laminateNavy, a.s.laminateSage, a.x.folderRed, a.s.laminateSand, a.f.book, a.s.laminateSky]
  let r = seed * 9301 + 49297
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i <= shelves; i++) {
    const y = (i * (ht - 0.02)) / shelves
    h.box(g, w - 0.05, 0.022, d - 0.02, body, 0, y + 0.011, d / 2)
    if (i === shelves) break
    let u = -w / 2 + 0.05
    while (u < w / 2 - 0.12) {
      const bw = 0.022 + rnd() * 0.03
      const bh = 0.2 + rnd() * 0.1
      if (rnd() < 0.12) {
        u += 0.08
        continue
      }
      h.box(g, bw, bh, 0.2 + rnd() * 0.04, cols[Math.floor(rnd() * cols.length)], u + bw / 2, y + 0.022 + bh / 2, d / 2 - 0.02)
      u += bw + 0.002
    }
  }
  return g
}

/** A potted plant in a fibre-clay planter (the hotel's own plants). */
export function plant(a: SA, x: number, z: number, height: number, seed = 0) {
  a.h.tree(a.g, x, z, height, seed)
}

/** Makes a piece inspectable (the hotel's info card), placed in this area. */
export function card(a: SA, target: Object3D | { min: Vector3; max: Vector3 }, title: string, kind: string, body: string, specs: string[], name = 'piece') {
  return info(a, target, { title, kind, body, specs }, name)
}

export const box3 = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => ({ min: new Vector3(x0, y0, z0), max: new Vector3(x1, y1, z1) })

export { drawer, cabinetDoor, toggle, door }
