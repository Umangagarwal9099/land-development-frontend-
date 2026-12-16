import { Group, type Material, type Object3D } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { signLine, type LetterTone } from '../../kalakalHotel/ctx'
import { box3, card, door, drawer, monitor, onWall, taskChair } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { PI, floorOf, type GA } from '../ground/parts'
import type { A01FirstFinishes } from './finishes'
import { WT, type Lv, type R } from './plan'

/*
 * What the first floor is built from: the ground floor's area (the hotel's true-scale builder,
 * operable doors, drawers, switches and cards, the school's furniture) with the pieces an office
 * floor needs on top: the façade's glazing seen from inside, frameless glass partitions with
 * glass doors, workstation benches with screens and monitors, executive desks, conference
 * tables, task chairs that slide back from their desks, roller blinds, a phone booth.
 *
 * Proportions are the real products': 1,600 × 800 benching desks at 740 mm, 1,800 × 900
 * executive desks, 450 mm seats, 2,250 mm door heads, 1,100 mm conference tables.
 */

export interface FA extends GA {
  q: A01FirstFinishes
  /** The floor being fitted: its height, numbering and tenants. */
  lv: Lv
}

export { PI }

export const BRASS: LetterTone = { face: '#c7a46c', emissive: '#ffcf8a', intensity: 0.32, side: '#8c6c40', weight: 600 }

/* ---------- the shell ---------- */

/**
 * The façade from inside along a plan line: floor-to-ceiling glass (one pane, the timber screen
 * beyond it), slim black mullions at the screen's 1.8 m rhythm, a stone sill upstand and a
 * ceiling head. `n` is the side the room is on.
 */
export function facade(a: FA, axis: 'x' | 'z', at: number, from: number, to: number, ceil: number, n: 1 | -1) {
  const { h, g, p, f } = a
  const y = a.fl
  const s = (u0: number, u1: number, d0: number, d1: number, y0: number, y1: number, m: Material) => {
    const [o0, o1] = [at + n * d0, at + n * d1].sort((q, w) => q - w)
    if (axis === 'x') h.span(g, m, o0, o1, y + y0, y + y1, u0, u1)
    else h.span(g, m, u0, u1, y + y0, y + y1, o0, o1)
  }
  s(from, to, -0.004, 0.004, 0.1, ceil, p.facadeGlass)
  s(from, to, 0, 0.06, 0, 0.1, f.stoneDark)
  s(from, to, -0.01, 0.05, ceil - 0.06, ceil, p.blackSteel)
  const n0 = Math.max(1, Math.round((to - from) / 1.8))
  for (let i = 0; i <= n0; i++) {
    const u = from + ((to - from) * i) / n0
    s(Math.max(from, u - 0.025), Math.min(to, u + 0.025), -0.01, 0.07, 0.1, ceil, p.blackSteel)
  }
}

/** A solid stretch of an outer wall (where the drum's black return stands outside it). */
export function blank(a: FA, axis: 'x' | 'z', at: number, from: number, to: number, ceil: number, n: 1 | -1, mat: Material) {
  const [o0, o1] = [at, at + n * 0.03].sort((q, w) => q - w)
  if (axis === 'x') a.h.span(a.g, mat, o0, o1, a.fl, a.fl + ceil, from, to)
  else a.h.span(a.g, mat, from, to, a.fl, a.fl + ceil, o0, o1)
}

/** Linear LED lights recessed in a ceiling at `y` (world), running along x or z, on the area's circuit. */
export function slot(a: FA, axis: 'x' | 'z', u0: number, u1: number, v: number, y: number, w = 0.05) {
  const { h, g, p } = a
  if (axis === 'x') {
    h.span(g, a.panel, u0, u1, y - 0.008, y - 0.002, v - w / 2, v + w / 2)
    h.span(g, p.blackSteel, u0 - 0.01, u1 + 0.01, y - 0.003, y - 0.001, v - w / 2 - 0.012, v + w / 2 + 0.012)
  } else {
    h.span(g, a.panel, v - w / 2, v + w / 2, y - 0.008, y - 0.002, u0, u1)
    h.span(g, p.blackSteel, v - w / 2 - 0.012, v + w / 2 + 0.012, y - 0.003, y - 0.001, u0 - 0.01, u1 + 0.01)
  }
}

/** A plain plaster ceiling over a rectangle, inset to its walls' faces. */
export function ceil(a: FA, r: R, ht: number, mat: Material = a.f.ceiling) {
  a.h.plate(a.g, rectPts(r.x0 + WT / 2, r.x1 - WT / 2, r.z0 + WT / 2, r.z1 - WT / 2), [], a.fl + ht, mat)
}

/** A painted wall lining over a wall's face, from u0 to u1, with a shadow-gap skirting. */
export function paint(a: FA, axis: 'x' | 'z', face: number, u0: number, u1: number, ht: number, n: 1 | -1, mat: Material, skirtMat: Material = a.p.blackSteel) {
  const { h, g } = a
  const [o0, o1] = [face, face + n * 0.01].sort((q, w) => q - w)
  const [s0, s1] = [face, face + n * 0.014].sort((q, w) => q - w)
  if (u1 - u0 < 0.02) return
  if (axis === 'x') {
    h.span(g, mat, o0, o1, a.fl + 0.06, a.fl + ht, u0, u1)
    h.span(g, skirtMat, s0, s1, a.fl, a.fl + 0.06, u0, u1)
  } else {
    h.span(g, mat, u0, u1, a.fl + 0.06, a.fl + ht, o0, o1)
    h.span(g, skirtMat, u0, u1, a.fl, a.fl + 0.06, s0, s1)
  }
}

/* ---------- glass ---------- */

export interface GlassDoor {
  from: number
  to: number
  name: string
  label: string
  /** The side the leaf opens into, across the screen. */
  into: 1 | -1
  hingeAtEnd?: boolean
  double?: boolean
}

/**
 * A frameless glass partition to the ceiling in slim black-bronze channels, a frosted
 * manifestation band at eye level; a glass door in it on patch fittings, a pull handle.
 */
export function glazed(a: FA, axis: 'x' | 'z', at: number, from: number, to: number, ht: number, d?: GlassDoor, frame: Material = a.f.bronze) {
  const { h, g, f, p } = a
  const y = a.fl
  const span = (u0: number, u1: number, y0: number, y1: number, t: number, m: Material) => {
    if (u1 - u0 < 0.01) return
    if (axis === 'x') h.span(g, m, at - t, at + t, y0, y1, u0, u1)
    else h.span(g, m, u0, u1, y0, y1, at - t, at + t)
  }
  const pane = (u0: number, u1: number) => {
    span(u0, u1, y + 0.04, y + ht - 0.04, 0.005, f.clearGlass)
    span(u0 + 0.02, u1 - 0.02, y + 1.32, y + 1.42, 0.007, p.frostBand)
    span(u0 + 0.02, u1 - 0.02, y + 1.46, y + 1.475, 0.007, p.frostBand)
  }
  span(from, to, y, y + 0.04, 0.025, frame)
  span(from, to, y + ht - 0.04, y + ht, 0.025, frame)
  if (!d) {
    pane(from, to)
    // Butt joints between panes, every 1.2 m or so.
    const n = Math.max(1, Math.round((to - from) / 1.2))
    for (let i = 1; i < n; i++) span(from + ((to - from) * i) / n - 0.002, from + ((to - from) * i) / n + 0.002, y + 0.04, y + ht - 0.04, 0.006, p.blackSteel)
    return
  }
  pane(from, d.from - 0.01)
  pane(d.to + 0.01, to)
  // The transom over the door, and the door's frame posts.
  span(d.from - 0.01, d.to + 0.01, y + 2.25, y + 2.29, 0.025, frame)
  span(d.from - 0.01, d.to + 0.01, y + 2.29, y + ht - 0.04, 0.005, f.clearGlass)
  span(d.from - 0.02, d.from, y, y + 2.29, 0.025, frame)
  span(d.to, d.to + 0.02, y, y + 2.29, 0.025, frame)
  const leaves = d.double ? [[d.from, (d.from + d.to) / 2, false], [(d.from + d.to) / 2, d.to, true]] as const : [[d.from, d.to, d.hingeAtEnd ?? false]] as const
  leaves.forEach(([u0, u1, atEnd], i) => {
    const w = u1 - u0 - 0.006
    const hu = atEnd ? u1 - 0.003 : u0 + 0.003
    const dir: [number, number] = axis === 'x' ? [0, atEnd ? -1 : 1] : [atEnd ? -1 : 1, 0]
    const swing: [number, number] = axis === 'x' ? [d.into, 0] : [0, d.into]
    const hinge: [number, number] = axis === 'x' ? [at, hu] : [hu, at]
    const leaf = door(a, g, { name: `${d.name}${d.double ? `_${i}` : ''}`, label: d.label, hinge, dir, swing, width: w, height: 2.24, y: y + 0.005, leaf: f.clearGlass, t: 0.012, handle: frame })
    // Glass leaves: patch fittings top and bottom, a tall pull handle, the frosted band.
    for (const c of [...leaf.children]) if ((c as { material?: Material }).material === frame) leaf.remove(c)
    h.box(leaf, 0.16, 0.06, 0.03, frame, 0.09, 0.05, 0)
    h.box(leaf, 0.16, 0.06, 0.03, frame, 0.09, 2.19, 0)
    h.box(leaf, w - 0.04, 0.1, 0.014, p.frostBand, w / 2, 1.37, 0)
    for (const s of [-1, 1]) {
      const pull = h.box(leaf, 0.025, 0.9, 0.025, frame, w - 0.1, 1.05, s * 0.055)
      h.box(leaf, 0.02, 0.02, 0.05, frame, w - 0.1, 0.7, s * 0.03)
      h.box(leaf, 0.02, 0.02, 0.05, frame, w - 0.1, 1.4, s * 0.03)
      if (s > 0) pull.userData.front = true
    }
  })
}

/* ---------- furniture ---------- */

/**
 * A task chair that rolls back from its desk when tapped (and in again): the school's chair in a
 * group the viewer slides `back` metres along local −z.
 */
export function slideChair(a: FA, p: Object3D, name: string, x: number, z: number, ry: number, seat: Material, back = 0.45, label = 'Chair') {
  const g = new Group()
  g.name = `drawer_a01_${name}`
  g.userData.label = label
  g.userData.slide = [-Math.sin(ry) * back, 0, -Math.cos(ry) * back]
  p.add(g)
  const c = taskChair(a, g, x, z, ry, seat)
  c.children[c.children.length - 1].userData.front = true
  return g
}

/** An executive chair: a high upholstered back and arms on a polished five-star base. Faces local +z. */
export function execChair(a: FA, p: Object3D, x: number, z: number, ry: number, leather: Material) {
  const { h, f } = a
  const c = new Group()
  c.position.set(x, a.fl, z)
  c.rotation.y = ry
  p.add(c)
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * PI * 2
    const arm = h.box(c, 0.32, 0.025, 0.045, f.steel, Math.cos(t) * 0.16, 0.08, Math.sin(t) * 0.16)
    arm.rotation.y = -t
    h.sphere(c, 0.026, a.x.plastic, Math.cos(t) * 0.32, 0.03, Math.sin(t) * 0.32)
  }
  h.cyl(c, 0.028, 0.034, 0.32, f.steel, 0, 0.26, 0, 12)
  h.soft(c, 0.56, 0.1, 0.52, 0.04, leather, 0, 0.48, 0.02)
  const b = h.soft(c, 0.54, 0.72, 0.11, 0.05, leather, 0, 0.92, -0.25)
  b.rotation.x = -0.1
  h.soft(c, 0.3, 0.14, 0.06, 0.03, leather, 0, 1.18, -0.21).rotation.x = -0.1
  for (const s of [-1, 1]) {
    h.box(c, 0.03, 0.2, 0.03, f.steel, s * 0.27, 0.6, 0.06)
    h.soft(c, 0.07, 0.035, 0.32, 0.015, leather, s * 0.27, 0.71, 0.02)
  }
  return c
}

/**
 * An executive desk: a walnut top with a leather writing inlay on a bronze sled frame, a
 * drawer pedestal, and the desk's things (a laptop, a lamp, a pad). The user sits at local −z.
 */
export function execDesk(a: FA, p: Object3D, name: string, x: number, z: number, ry: number, w: number, d: number, top: Material, inlay: Material, screen?: Material) {
  const { h, f } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  h.soft(g, w, 0.045, d, 0.01, top, 0, 0.735, 0)
  h.box(g, w * 0.5, 0.003, d * 0.5, inlay, -w * 0.08, 0.759, -d * 0.08)
  for (const s of [-1, 1]) {
    h.box(g, 0.04, 0.7, 0.04, f.bronze, s * (w / 2 - 0.08), 0.36, d / 2 - 0.1)
    h.box(g, 0.04, 0.7, 0.04, f.bronze, s * (w / 2 - 0.08), 0.36, -d / 2 + 0.1)
    h.box(g, 0.04, 0.04, d - 0.16, f.bronze, s * (w / 2 - 0.08), 0.02, 0)
    h.box(g, 0.04, 0.04, d - 0.16, f.bronze, s * (w / 2 - 0.08), 0.69, 0)
  }
  h.box(g, w - 0.2, 0.3, 0.02, top, 0, 0.53, d / 2 - 0.05)
  // The pedestal under the right hand, its drawers run out towards the sitter.
  const px = w / 2 - 0.36
  h.box(g, 0.44, 0.56, d - 0.2, top, px, 0.36, 0.04)
  for (let i = 0; i < 2; i++) drawer(a, g, `${name}_${i}`, i === 0 ? 'Desk drawer' : 'File drawer', [px, 0.56 - i * 0.26, -0.03], [0.4, 0.22, d - 0.3], top, [0, -1], 0.3)
  // A laptop open, a pad and pen, a lamp.
  const lt = h.at(-w * 0.12, -0.05, 0, 0.758)
  g.add(lt)
  h.box(lt, 0.33, 0.012, 0.23, a.x.steel, 0, 0.006, 0)
  const lid = h.box(lt, 0.33, 0.22, 0.008, a.x.steel, 0, 0.11, 0.115)
  lid.rotation.x = -0.25
  if (screen) {
    const sc = h.box(lt, 0.3, 0.19, 0.002, screen, 0, 0.11, 0.111)
    sc.rotation.x = -0.25
    sc.position.z = 0.11
  }
  h.box(g, 0.21, 0.006, 0.3, a.x.paper, w * 0.22, 0.761, -0.08)
  h.cyl(g, 0.004, 0.004, 0.14, a.f.brass, w * 0.27, 0.766, -0.05, 6).rotation.x = PI / 2
  h.cyl(g, 0.07, 0.08, 0.015, f.bronze, -w / 2 + 0.2, 0.765, d / 2 - 0.15, 20)
  h.cyl(g, 0.008, 0.008, 0.38, f.bronze, -w / 2 + 0.2, 0.95, d / 2 - 0.15, 6)
  h.cyl(g, 0.09, 0.12, 0.13, f.linen, -w / 2 + 0.2, 1.17, d / 2 - 0.15, 20)
  h.cyl(g, 0.1, 0.11, 0.01, a.lit.lamp, -w / 2 + 0.2, 1.11, d / 2 - 0.15, 16)
  return g
}

export interface Bench {
  /** The bench's centre, and its turn: at 0 it runs along x, desks either side of the spine
   *  (a single bench's desks on local +z, its spine on local z 0, as against a wall). */
  x: number
  z: number
  ry: number
  /** Desks per side, and their width along the bench. */
  n: number
  w?: number
  d?: number
  /** Desks on one side only (facing +normal), as against a wall. */
  single?: boolean
  top: Material
  leg: Material
  screen: Material
  seat: Material
  /** What the monitors show, by desk. */
  shows: Material[]
  name: string
  /** Two monitors a desk instead of one. */
  dual?: boolean
}

/**
 * A run of benching desks back to back: a shared steel frame, a felt screen along the spine, a
 * cable tray, a monitor (or two) on an arm, a task chair, a mobile pedestal under each.
 */
export function bench(a: FA, p: Object3D, b: Bench) {
  const { h, x: m } = a
  const w = b.w ?? 1.6
  const d = b.d ?? 0.8
  const g = h.at(b.x, b.z, b.ry, a.fl)
  p.add(g)
  const L = w * b.n
  const sides = b.single ? [1] : [-1, 1]
  // Local frame: the bench runs along local x; side s sits at local z = s·(d + 0.45), facing −s.
  for (const s of sides) h.box(g, L, 0.025, d, b.top, 0, 0.735, s * (d / 2 + 0.01))
  const legs = b.n + 1
  for (let i = 0; i < legs; i++) {
    const lx = -L / 2 + (i * L) / b.n + (i === 0 ? 0.03 : i === b.n ? -0.03 : 0)
    const depth = b.single ? d : 2 * d
    const cz = b.single ? d / 2 : 0
    h.box(g, 0.04, 0.72, 0.04, b.leg, lx, 0.36, cz - depth / 2 + 0.06)
    h.box(g, 0.04, 0.72, 0.04, b.leg, lx, 0.36, cz + depth / 2 - 0.06)
    h.box(g, 0.04, 0.04, depth - 0.1, b.leg, lx, 0.7, cz)
  }
  // The spine: a felt screen 400 mm over the tops, and a cable tray under.
  h.box(g, L - 0.04, 0.42, 0.03, b.screen, 0, 0.96, b.single ? 0.02 : 0)
  h.box(g, L - 0.1, 0.08, 0.16, m.steelDark, 0, 0.62, b.single ? 0.1 : 0)
  for (const s of sides)
    for (let i = 0; i < b.n; i++) {
      const cx = -L / 2 + w * (i + 0.5)
      const dz = s * (d / 2 + 0.01)
      const k = i + (s > 0 ? 0 : b.n)
      const show = b.shows[k % b.shows.length]
      const mz = s * 0.14
      const face = s > 0 ? 0 : PI
      const pair = b.dual ? [-0.31, 0.31] : [0]
      for (const [j, ox] of pair.entries()) {
        const mon = monitor(a, g, cx + ox, mz, 0.75, face, j === 0 ? show : b.shows[(k + 1) % b.shows.length], `${b.name}_${k}_${j}`)
        mon.rotation.y = s > 0 ? 0 : PI
        // The monitor's own keyboard sits at the desk's front edge.
        if (j > 0) for (const c of mon.children.slice(-2)) mon.remove(c)
      }
      // A mobile pedestal under the outer end.
      h.box(g, 0.42, 0.56, 0.55, b.top === a.q.deskWhite ? a.q.deskGrey : b.leg, cx + w / 2 - 0.3, 0.3, dz + s * 0.05)
      for (let r = 0; r < 3; r++) h.box(g, 0.4, 0.005, 0.01, m.steelDark, cx + w / 2 - 0.3, 0.2 + r * 0.17, dz + s * 0.33)
      // Its things: a mug, a notebook, a plant on one in three.
      if ((k * 7) % 3 === 0) h.cyl(g, 0.04, 0.035, 0.1, a.f.ceramic, cx - w / 2 + 0.2, 0.8, dz + s * 0.25, 14)
      if ((k * 5) % 4 === 1) h.box(g, 0.2, 0.015, 0.28, a.q.swatch[k % 8], cx + 0.35, 0.756, dz + s * 0.2)
      if (k % 4 === 2) h.cyl(g, 0.06, 0.05, 0.1, a.f.ceramicDark, cx - w / 2 + 0.15, 0.8, dz - s * 0.15, 14)
      // The chair, pulled up to the desk; it rolls back.
      // (The chair stands at the floor's height on its own; the bench's group is already there.)
      slideChair(a, g, `${b.name}_chair_${k}`, cx - 0.1, s * (d + 0.32), s > 0 ? PI : 0, b.seat).children[0].position.y = 0
    }
  return g
}

/** A conference table: a top with a stone inlay and a power box in its spine, on two bronze pedestals. */
export function confTable(a: FA, p: Object3D, x: number, z: number, ry: number, len: number, w: number, top: Material, inlay?: Material) {
  const { h, f, x: m } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  h.soft(g, len, 0.045, w, 0.012, top, 0, 0.735, 0)
  if (inlay) h.box(g, len - 0.6, 0.004, w * 0.36, inlay, 0, 0.759, 0)
  for (const sx of [-1, 1]) {
    h.box(g, 0.5, 0.68, w * 0.45, f.bronze, sx * len * 0.28, 0.35, 0)
    h.box(g, 0.7, 0.02, w * 0.6, f.bronze, sx * len * 0.28, 0.01, 0)
  }
  h.box(g, 0.32, 0.008, 0.12, m.blackGlass, 0, 0.762, 0)
  return g
}

let blinds = 0

/**
 * A motorised roller blind on the inside of the glass, along a plan line: the cassette under the
 * ceiling, the fabric and its bottom rail, which run down to the sill (and back up) when tapped.
 * The fabric is scaled, not slid, so nothing of it ever stands above the ceiling.
 */
export function blind(a: FA, name: string, axis: 'x' | 'z', at: number, from: number, to: number, ceilH: number, n: 1 | -1, down = false) {
  const { h, g, p, x: m } = a
  const top = a.fl + ceilH - 0.1
  const drop = ceilH - 0.45
  const o = at + n * 0.09
  const box = (q: Object3D, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, mat: Material) => {
    const [o0, o1] = [o + n * d0, o + n * d1].sort((q1, q2) => q1 - q2)
    return axis === 'x' ? h.span(q, mat, o0, o1, y0, y1, u0, u1) : h.span(q, mat, u0, u1, y0, y1, o0, o1)
  }
  box(g, from, to, top, top + 0.1, -0.045, 0.045, p.blackSteel)
  const b = new Group()
  b.name = `switch_a01_${name}_blind_${blinds++}`
  b.userData.label = 'Roller blind'
  g.add(b)
  const fabric = box(b, from + 0.03, to - 0.03, top - drop, top, -0.004, 0.004, m.blind)
  const rail = box(b, from + 0.03, to - 0.03, top - drop - 0.03, top - drop, -0.012, 0.012, p.blackSteel)
  rail.userData.front = true
  const set = (on: boolean) => {
    const k = on ? 1 : 0.02
    fabric.scale.y = k
    fabric.position.y = top - (drop * k) / 2
    rail.position.y = top - drop * k - 0.015
  }
  b.userData.on = down
  b.userData.toggle = set
  set(down)
  return b
}

/** A phone booth: oak frame, felt-lined, a glass front with a door; a shelf, a stool and its light. */
export function booth(a: FA, name: string, x0: number, x1: number, z0: number, z1: number, felt: Material, where: string) {
  const { h, g, s } = a
  const y = a.fl
  const H = 2.25
  h.span(g, s.oak, x0, x1, y, y + 0.06, z0, z1)
  h.span(g, s.oak, x0, x1, y + H - 0.08, y + H, z0, z1)
  h.span(g, felt, x0, x1, y + 0.06, y + H - 0.08, z0, z0 + 0.06)
  h.span(g, felt, x0, x0 + 0.06, y + 0.06, y + H - 0.08, z0, z1)
  h.span(g, felt, x1 - 0.06, x1, y + 0.06, y + H - 0.08, z0, z1 - 0.7)
  h.span(g, a.f.clearGlass, x0 + 0.06, x1 - 0.06, y + 0.06, y + H - 0.08, z1 - 0.012, z1)
  for (const u of [x0 + 0.03, x1 - 0.03]) h.span(g, s.oak, u - 0.03, u + 0.03, y + 0.06, y + H - 0.08, z1 - 0.04, z1)
  h.span(g, s.oak, x1 - 0.06, x1, y + 0.06, y + H - 0.08, z1 - 0.7, z1 - 0.64)
  const leaf = new Group()
  leaf.name = `door_a01_${name}`
  leaf.userData.label = 'Phone booth'
  leaf.userData.openAngle = -1.4
  leaf.position.set(x1 - 0.03, y + 0.06, z1 - 0.04)
  g.add(leaf)
  h.box(leaf, 0.02, H - 0.16, 0.58, a.f.clearGlass, 0, (H - 0.14) / 2, -0.3)
  h.box(leaf, 0.04, H - 0.16, 0.04, s.oak, 0, (H - 0.14) / 2, -0.58)
  h.box(leaf, 0.03, 0.3, 0.02, a.f.brass, 0.03, 1.0, -0.5).userData.front = true
  h.span(g, s.oak, x0 + 0.06, x1 - 0.06, y + 1.02, y + 1.05, z0 + 0.06, z0 + 0.4)
  h.cyl(g, 0.17, 0.17, 0.06, a.p.woolCamel, (x0 + x1) / 2, y + 0.68, (z0 + z1) / 2 + 0.05, 20)
  h.cyl(g, 0.02, 0.02, 0.62, a.p.blackSteel, (x0 + x1) / 2, y + 0.33, (z0 + z1) / 2 + 0.05, 8)
  h.span(g, a.lit.led, x0 + 0.2, x1 - 0.2, y + H - 0.09, y + H - 0.08, z0 + 0.2, z1 - 0.2)
  card(a, box3(x0, y, z0, x1, y + H, z1), 'Phone Booth', where, 'A one-person booth for a private call: felt-lined, ventilated and lit when the door closes, a shelf for a laptop, power and USB-C.', ['30 dB speech reduction', 'Fan and light on occupancy'], `${name}_booth`)
}

/**
 * A suite's entrance on the corridor: a bronze portal round a glass frontage with a pair of glass
 * doors, the tenant's name in brass on a walnut fascia over it, the suite number beside it.
 * Built facing the corridor (+z) on the line z = at.
 */
export function portal(a: FA, at: number, from: number, to: number, doorSpan: [number, number], name: string, label: string, tenant: string, num: string, ceilH: number) {
  const { h, g, f } = a
  const y = a.fl
  const face = at + WT / 2
  glazed(a, 'z', at, from, to, 2.42, { from: doorSpan[0], to: doorSpan[1], name, label, into: -1, double: true })
  // The portal: bronze jambs and head proud of the wall, walnut fascia over the glass.
  for (const u of [from - 0.06, to]) h.span(g, f.bronze, u, u + 0.06, y, y + ceilH, at - WT / 2 - 0.02, face + 0.04)
  h.span(g, f.walnut, from, to, y + 2.42, y + ceilH, at - 0.03, face + 0.03)
  h.span(g, f.bronze, from, to, y + 2.42, y + 2.44, at - 0.04, face + 0.04)
  const sctx = { k: h.k, lighting: a.lighting }
  const sign = signLine(sctx, tenant, 0.085, 0.012, BRASS)
  sign.position.set((from + to) / 2, y + 2.48, face + 0.035)
  g.add(sign)
  onWall(a, a.p.sign(num, tenant.length > 18 ? tenant.split(' ')[0] : tenant), 'z', at, to + 0.32, 1.5, 0.32, 0.12, 1, 0.008)
}

/** A floor over a set of rectangles. */
export function floors(a: FA, mat: Material, ...rs: R[]) {
  floorOf(a, mat, ...rs)
}

/** The usual lamps of an office room: two or three along its long axis, on its circuit. */
export function lamps(a: FA, pts: [number, number][], ceilH: number, intensity = 5, distance = 8) {
  for (const [x, z] of pts) lamp(a, x, a.fl + ceilH - 0.3, z, intensity, distance, '#fff3e4')
}
