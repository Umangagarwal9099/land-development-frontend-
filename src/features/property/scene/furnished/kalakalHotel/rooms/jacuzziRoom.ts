import { BufferGeometry, CylinderGeometry, Group, Mesh, TorusGeometry, type Material, type Object3D } from 'three'
import { arcRing, rectPts, roundedRect, type Room } from './parts'
import type { JacuzziFinishes } from './jacuzziFinishes'
import type { JacuzziLayout } from './jacuzziPlan'
import { downlight, lathe, pillow, seeded, spray } from './premiumRoom'
import { buildMiniFridge, buildWallTv } from './appliances'

/*
 * One Premium Room with Jacuzzi — the bedroom, the walk-in closet and the reserved bathroom
 * shell — built in its own (u, y, v) frame. See ./jacuzziPlan.ts for the setting-out and the
 * reference. The bathroom's interior (the jacuzzi) is the next phase: here it is walls, a floor,
 * a ceiling and a closed door, so its space stays exactly as allocated.
 */

const PI = Math.PI
type F = JacuzziFinishes
type L = JacuzziLayout

const geos = new Map<string, BufferGeometry>()
const cached = (key: string, make: () => BufferGeometry) => {
  let g = geos.get(key)
  if (!g) geos.set(key, (g = make()))
  return g
}
const add = (p: Object3D, geo: BufferGeometry, mat: Material, u: number, y: number, v: number) => {
  const m = new Mesh(geo, mat)
  m.position.set(u, y, v)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

/** A ring: a torus standing in the u-y plane (turn it to lie flat or tilt it). */
function ring(p: Object3D, R: number, tube: number, mat: Material, u: number, y: number, v: number, seg = 64) {
  return add(p, cached(`t${R}|${tube}|${seg}`, () => new TorusGeometry(R, tube, 8, seg)), mat, u, y, v)
}

/** A fluted drum: a cylinder whose side is reeded with `n` rounded flutes. */
function flutedDrum(p: Object3D, r: number, h: number, n: number, mat: Material, u: number, y: number, v: number) {
  const geo = cached(`fl${r}|${h}|${n}`, () => {
    const g = new CylinderGeometry(r, r, h, n * 6, 1, false)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const rr = Math.hypot(x, z)
      if (rr < r * 0.5) continue
      const a = Math.atan2(z, x)
      const k = 1 - 0.035 * (1 - Math.abs(Math.cos((a * n) / 2)))
      pos.setX(i, x * k)
      pos.setZ(i, z * k)
    }
    g.computeVertexNormals()
    return g
  })
  return add(p, geo, mat, u, y, v)
}

/* ---------- the shell ---------- */

/** A coffered tray: a perimeter band at the tray height, the field raised above it, lit at the step. */
function tray(r: Room, f: F, g: Object3D, u0: number, u1: number, v0: number, v1: number, inset: number, low: number, high: number) {
  const hole = roundedRect(u0 + inset, u1 - inset, v0 + inset, v1 - inset, 0.04, 2)
  r.plate(g, rectPts(u0, u1, v0, v1), [hole], low, f.ceiling)
  r.plate(g, hole, [], high, f.ceiling)
  r.ribbon(g, roundedRect(u0 + inset + 0.04, u1 - inset - 0.04, v0 + inset + 0.04, v1 - inset - 0.04, 0.04, 2), low + 0.004, low + 0.03, f.led)
  r.ribbon(g, hole, low, high, f.ceilingStep)
}

function shell(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const H = S.ceiling
  const t = l.wallT
  const b = l.bath
  const c = l.closet
  const door = l.door

  // Herringbone oak to the bedroom and the closet; screed in the reserved bathroom.
  r.span(g, f.floor, l.roomU0 - 0.15, S.u1 + 0.04, -0.02, 0, S.v0, S.v1)
  r.span(g, f.floor, S.u0, l.roomU0 - 0.15, -0.02, 0, c.v0, S.v1)
  r.span(g, f.darkGap, S.u0, b.u1, -0.02, -0.002, b.v0, b.v1)
  r.span(g, f.darkGap, 0, l.depth, -0.06, -0.02, 0, l.width)

  // Corridor wall round the door; the party walls.
  r.span(g, f.plaster, 0, S.u0, 0, H, 0, door.v0)
  r.span(g, f.plaster, 0, S.u0, 0, H, door.v1, l.width)
  r.span(g, f.plaster, 0, S.u0, door.h, H, door.v0, door.v1)
  r.span(g, f.plaster, 0, l.depth, 0, H, 0, S.v0)
  r.span(g, f.plaster, 0, l.depth, 0, H, S.v1, l.width)
  // The room door: a cream lacquer leaf in a brass-edged frame.
  r.span(g, f.lacquer, 0.05, 0.10, 0.015, door.h - 0.02, door.v0 + 0.03, door.v1 - 0.03)
  for (const v of [door.v0, door.v1 - 0.03]) r.span(g, f.brassSatin, 0.03, 0.17, 0, door.h, v, v + 0.03)
  r.span(g, f.brassSatin, 0.03, 0.17, door.h - 0.03, door.h, door.v0, door.v1)
  r.box(g, 0.05, 0.022, 0.14, f.brass, 0.13, 1.04, door.v0 + 0.17)

  // The reserved bathroom: its wall to the closet (with a closed door) and its wall to the bedroom.
  const bd = l.bathDoor
  r.span(g, f.plaster, S.u0, bd.u0, 0, H, b.v1, b.v1 + t)
  r.span(g, f.plaster, bd.u1, b.u1 + t, 0, H, b.v1, b.v1 + t)
  r.span(g, f.plaster, bd.u0, bd.u1, bd.h, H, b.v1, b.v1 + t)
  r.span(g, f.lacquer, bd.u0 + 0.01, bd.u1 - 0.01, 0.01, bd.h - 0.005, b.v1 + t - 0.05, b.v1 + t - 0.01)
  for (const u of [bd.u0 - 0.03, bd.u1]) r.span(g, f.brassSatin, u, u + 0.03, 0, bd.h + 0.03, b.v1 - 0.01, b.v1 + t + 0.012)
  r.span(g, f.brassSatin, bd.u0 - 0.03, bd.u1 + 0.03, bd.h, bd.h + 0.03, b.v1 - 0.01, b.v1 + t + 0.012)
  r.box(g, 0.14, 0.022, 0.05, f.brass, bd.u1 - 0.13, 1.04, b.v1 + t + 0.02)
  r.span(g, f.plaster, b.u1, b.u1 + t, 0, H, 0, b.v1 + t)
  r.plate(g, rectPts(b.u0, b.u1, b.v0, b.v1), [], 2.62, f.ceiling)

  // The closet opening: bronze-mirror pilasters each side, lit up their faces, a bulkhead over.
  const pu0 = c.u1 - 0.17
  const pu1 = c.u1 + 0.05
  const open = 2.60
  for (const p of l.pilasters) {
    r.span(g, f.bronzeMirror, pu0, pu1, 0, c.ceiling, p.v0, p.v1)
    const mv = (p.v0 + p.v1) / 2
    r.span(g, f.led, pu1, pu1 + 0.006, 0.08, c.ceiling - 0.08, mv - 0.008, mv + 0.008)
    r.span(g, f.brass, pu1 - 0.004, pu1 + 0.004, 0, c.ceiling, p.v0, p.v0 + 0.012)
    r.span(g, f.brass, pu1 - 0.004, pu1 + 0.004, 0, c.ceiling, p.v1 - 0.012, p.v1)
  }
  r.span(g, f.plaster, pu0, pu1, open, H, l.pilasters[0].v1, l.pilasters[1].v0)
  r.span(g, f.led, pu1 - 0.01, pu1, open - 0.012, open, l.pilasters[0].v1, l.pilasters[1].v0)

  // Skirting on the plastered walls of the bedroom.
  r.span(g, f.oak, l.roomU0, S.u1 - 0.02, 0.012, S.skirt, S.v0, S.v0 + 0.014)

  // Ceilings: a coffered tray over the bedroom, a smaller lit one over the closet.
  const pocketU = S.u1 - l.window.pocket
  tray(r, f, g, l.roomU0, pocketU, S.v0, S.v1, 0.55, S.tray, H)
  for (let i = 0; i < 4; i++) {
    const u = l.roomU0 + 0.5 + (i * (pocketU - l.roomU0 - 1.0)) / 3
    downlight(r, f.p, g, u, S.v0 + 0.28, S.tray)
    downlight(r, f.p, g, u, S.v1 - 0.28, S.tray)
  }
  for (let i = 1; i < 4; i++) downlight(r, f.p, g, pocketU - 0.28, S.v0 + (i * (S.v1 - S.v0)) / 4, S.tray)
  tray(r, f, g, c.u0, pu0, c.v0, c.v1, 0.4, c.ceiling - 0.13, c.ceiling)
  for (const u of [0.9, 1.75, 2.6]) downlight(r, f.p, g, u, c.v0 + 0.2, c.ceiling - 0.13)
}

/* ---------- the window ---------- */

function windowWall(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const u = S.u1
  const H = S.ceiling
  const v0 = S.v0
  const v1 = S.v1
  // Leave the exterior view unobstructed behind the clear glazing.
  r.span(g, f.marble, u - 0.02, u + 0.1, 0, 0.04, v0, v1)
  r.span(g, f.glass, u + 0.03, u + 0.05, 0.04, H + 0.08, v0, v1)
  const panes = 4
  for (let i = 0; i <= panes; i++) {
    const v = v0 + (i * (v1 - v0)) / panes
    r.span(g, f.d.steel, u + 0.01, u + 0.07, 0.04, H + 0.08, Math.max(v0, v - 0.025), Math.min(v1, v + 0.025))
  }
  r.span(g, f.d.steel, u + 0.01, u + 0.07, 2.45, 2.5, v0, v1)
  // The curtain pocket: taupe drapes stacked at both ends, a sheer drawn most of the way across.
  const pu = u - l.window.pocket
  r.plate(g, rectPts(pu, u + 0.02, v0, v1), [], H + 0.1, f.ceiling)
  r.span(g, f.ceiling, pu - 0.03, pu, S.tray - 0.002, H + 0.1, v0, v1)
  r.span(g, f.brassSatin, pu + 0.06, pu + 0.08, H + 0.07, H + 0.09, v0, v1)
  // Open sheers gathered at both ends leave the glass visible.
  r.drape(g, pu + 0.17, v0 + 0.04, v0 + 0.42, 0.01, H + 0.08, 7, 0.022, f.sheer)
  r.drape(g, pu + 0.17, v1 - 0.42, v1 - 0.04, 0.01, H + 0.08, 7, 0.022, f.sheer)
  r.drape(g, pu + 0.09, v0 + 0.02, v0 + 0.62, 0.01, H + 0.08, 7, 0.05, f.drape)
  r.drape(g, pu + 0.09, v1 - 0.62, v1 - 0.02, 0.01, H + 0.08, 7, 0.05, f.drape)
  // A tall stoneware vase of branches in the window corner, as the reference has.
  const vs = l.vase
  lathe(g, 'jvase', [[0, 0], [0.1, 0], [0.13, 0.12], [0.135, 0.3], [0.1, 0.5], [0.06, 0.58], [0.065, 0.62], [0, 0.62]], f.stoneware, vs.u, 0, vs.v, 28)
  const rand = seeded(19)
  for (let i = 0; i < 9; i++) {
    const a = rand() * PI * 2
    const lean = 0.12 + rand() * 0.2
    const len = 0.7 + rand() * 0.5
    const stem = r.cyl(g, 0.005, 0.008, len, f.bark, vs.u + Math.cos(a) * lean * len * 0.5, 0.6 + len / 2, vs.v + Math.sin(a) * lean * len * 0.5, 5)
    stem.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean)
    for (let k = 0; k < 3; k++) {
      const tt = 0.45 + k * 0.25
      spray(g, f.p, (k % 2) as 0 | 1, 0.18, 0.28, vs.u + Math.cos(a) * lean * len * tt, 0.6 + len * tt, vs.v + Math.sin(a) * lean * len * tt, a + k, 0.3 + k * 0.35)
    }
  }
}

/* ---------- the bed wall ---------- */

function bedWall(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const w = l.wall
  const face = S.v1 - w.proud
  const uc = l.uc
  const top = S.tray - 0.02
  // Taupe upholstered panels, symmetrical about the bed, with brass inlays at the joints and the
  // two brass strips that carry the sconces.
  const sc = l.sconces.map((s) => s - uc)
  const joints = [w.u0, uc - 0.70, uc + sc[0] - 0.03, uc + sc[0] + 0.03, uc - 0.70, uc + 0.70, uc + sc[1] - 0.03, uc + sc[1] + 0.03, w.u1]
  const cuts = [...new Set(joints.map((j) => +j.toFixed(3)))].sort((a, b) => a - b)
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i]
    const b = cuts[i + 1]
    const strip = Math.abs((a + b) / 2 - l.sconces[0]) < 0.05 || Math.abs((a + b) / 2 - l.sconces[1]) < 0.05
    if (strip) {
      r.span(g, f.brass, a, b, 0.02, top, face - 0.012, S.v1)
      continue
    }
    r.panel(g, f.panelCloth, a + 0.006, b - 0.006, 0.02, top, face, S.v1)
    r.span(g, f.brassSatin, b - 0.004, b + 0.004, 0.02, top, face + 0.004, S.v1)
  }
  r.span(g, f.darkGap, w.u0, w.u1, 0, 0.02, face + 0.02, S.v1)
  r.span(g, f.led, w.u0, w.u1, S.tray - 0.014, S.tray - 0.004, face - 0.08, face - 0.02)

  // The roundel over the bed: a copper-and-cream disc on a warm halo, a brass bar lit beneath.
  const rd = l.roundel
  const disc = (rad: number, th: number, at: number, mat: Material) => {
    const m = r.cyl(g, rad, rad, th, mat, rd.u, rd.y, face - at - th / 2, 64)
    m.rotation.x = PI / 2
    return m
  }
  disc(rd.r + 0.05, 0.01, 0.004, f.halo)
  disc(rd.r, 0.03, 0.02, f.roundel)
  r.span(g, f.brass, rd.u - rd.r - 0.22, rd.u + rd.r * 0.55, rd.y - 0.014, rd.y + 0.014, face - 0.09, face - 0.05)
  r.span(g, f.halo, rd.u - rd.r - 0.2, rd.u + rd.r * 0.5, rd.y - 0.02, rd.y - 0.014, face - 0.085, face - 0.055)

  // The linked-ring sconces: two lit ovals chained on each strip.
  for (const su of l.sconces) {
    for (const [y, rot] of [[1.38, 0], [1.6, 0.0]] as const) {
      const m = ring(g, 0.07, 0.011, f.ring, su, y, face - 0.05, 40)
      m.scale.set(1, 1.55, 1)
      m.rotation.z = rot
      const b = ring(g, 0.07, 0.006, f.brass, su, y, face - 0.035, 40)
      b.scale.set(1.08, 1.6, 1)
    }
    r.span(g, f.brass, su - 0.02, su + 0.02, 1.2, 1.24, face - 0.05, face)
  }
}

/* ---------- the bed ---------- */

function bed(r: Room, f: F, g: Object3D, l: L) {
  const B = l.bed
  const uc = l.uc
  const fr = B.frame
  const m = B.mattress
  const hd = B.head
  const face = l.S.v1 - l.wall.proud

  // Upholstered base on a shadow plinth; the mattress.
  r.span(g, f.darkGap, uc - fr.half + 0.06, uc + fr.half - 0.06, 0, 0.05, fr.v0 + 0.06, fr.v1 - 0.04)
  r.soft(g, fr.half * 2, fr.h - 0.045, fr.v1 - fr.v0, 0.06, f.bedFabric, uc, 0.045 + (fr.h - 0.045) / 2, (fr.v0 + fr.v1) / 2)
  r.soft(g, m.half * 2, m.top - fr.h, fr.v1 - fr.v0 - 0.1, 0.06, f.linen, uc, (fr.h + m.top) / 2, (fr.v0 + fr.v1) / 2 + 0.03)
  // Duvet over the sides, the top sheet turned back.
  const dv0 = fr.v0 - 0.02
  const dv1 = fr.v1 - 0.62
  r.soft(g, m.half * 2 + 0.12, 0.2, dv1 - dv0, 0.08, f.linen, uc, m.top - 0.05, (dv0 + dv1) / 2)
  for (const s of [-1, 1]) r.soft(g, 0.05, 0.3, dv1 - dv0 - 0.06, 0.025, f.linen, uc + s * (m.half + 0.065), m.top - 0.24, (dv0 + dv1) / 2)
  r.soft(g, m.half * 2 + 0.13, 0.07, 0.32, 0.035, f.linenWarm, uc, m.top + 0.06, dv1 - 0.1)
  // The cocoa throw: laid a little askew across the foot in soft folds, its ends falling down both
  // sides, the longer one on the room side. Built as overlapping lengths, each lifted and turned a
  // touch, so the cloth creases instead of lying as one flat board.
  const th = r.at(uc + 0.04, fr.v0 + 0.5, 0.06, 0)
  const tw = m.half * 2 + 0.17
  const folds = 5
  const rnd = seeded(23)
  for (let i = 0; i < folds; i++) {
    const x = -tw / 2 + ((i + 0.5) * tw) / folds
    const piece = r.soft(th, tw / folds + 0.08, 0.04, 0.6 + (rnd() - 0.5) * 0.06, 0.02, f.throwCocoa, x, m.top + 0.068 + (i % 2) * 0.01, (rnd() - 0.5) * 0.04)
    piece.rotation.set((rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.04)
  }
  for (const [sg, drop] of [[-1, 0.44], [1, 0.3]] as const) {
    for (let k = 0; k < 3; k++) {
      const piece = r.soft(th, 0.045, drop - k * 0.05, 0.2 + (k === 1 ? 0.04 : 0), 0.02, f.throwCocoa, sg * (m.half + 0.09 + k * 0.006), m.top + 0.06 - (drop - k * 0.05) / 2, -0.2 + k * 0.2)
      piece.rotation.set((k - 1) * 0.06, 0, sg * (0.03 + k * 0.02))
    }
  }

  // Pillows: white Euros, white standards, taupe squares and a cocoa lumbar.
  const pv = face - hd.t
  for (const s of [-1, 1]) {
    pillow(g, 0.72, 0.66, 0.24, f.linen, uc + s * 0.48, m.top + 0.34, pv - 0.14, 0.2)
    pillow(g, 0.66, 0.46, 0.2, f.linenWarm, uc + s * 0.46, m.top + 0.24, pv - 0.34, 0.22)
    pillow(g, 0.48, 0.46, 0.17, f.taupe, uc + s * 0.28, m.top + 0.22, pv - 0.5, 0.18).rotation.z = s * 0.06
  }
  pillow(g, 0.56, 0.3, 0.15, f.cocoa, uc, m.top + 0.15, pv - 0.64, 0.16)

  // The headboard: wide, tall, channel-tufted in cream velvet, on a slim backing.
  r.soft(g, hd.half * 2 + 0.04, hd.y1 - hd.y0 + 0.04, 0.04, 0.015, f.bedFabric, uc, (hd.y0 + hd.y1) / 2, face - 0.02)
  const n = 14
  const cw = (hd.half * 2) / n
  for (let i = 0; i < n; i++)
    r.soft(g, cw - 0.008, hd.y1 - hd.y0, hd.t - 0.04, 0.055, f.bedFabric, uc - hd.half + cw * (i + 0.5), (hd.y0 + hd.y1) / 2, face - 0.04 - (hd.t - 0.04) / 2)
  r.soft(g, hd.half * 2, hd.y0, 0.1, 0.02, f.bedFabric, uc, hd.y0 / 2, face - 0.06)

  // Cream lacquer nightstands: two drawers, brass bar pulls, a recessed plinth; dressed.
  l.stands.forEach((s, i) => {
    const u0 = s.uc - s.w / 2
    const u1 = s.uc + s.w / 2
    const v0 = face - s.d
    r.span(g, f.darkGap, u0 + 0.03, u1 - 0.03, 0, 0.06, v0 + 0.03, face - 0.02)
    r.soft(g, s.w, s.h - 0.06, s.d - 0.01, 0.02, f.lacquer, s.uc, 0.06 + (s.h - 0.06) / 2, v0 + (s.d - 0.01) / 2)
    for (const y of [0.33]) r.span(g, f.darkGap, u0 + 0.02, u1 - 0.02, y - 0.004, y + 0.004, v0 - 0.002, v0 + 0.004)
    for (const y of [0.2, 0.46]) r.span(g, f.brass, s.uc - 0.09, s.uc + 0.09, y - 0.008, y + 0.008, v0 - 0.022, v0 - 0.006)
    if (i === 0) {
      lathe(g, 'jbud', [[0, 0], [0.05, 0], [0.07, 0.07], [0.06, 0.16], [0.035, 0.21], [0.04, 0.23], [0, 0.23]], f.ceramic, s.uc - 0.08, s.h, face - 0.2, 24)
      for (let k = 0; k < 6; k++) spray(g, f.p, (k % 2) as 0 | 1, 0.18, 0.34, s.uc - 0.08, s.h + 0.2, face - 0.2, k * 1.05, 0.25 + (k % 3) * 0.15)
      r.books(g, s.uc + 0.1, face - 0.26, s.h, 2)
    } else {
      lathe(g, 'jpot', [[0, 0], [0.055, 0], [0.07, 0.06], [0.068, 0.12], [0, 0.12]], f.stoneware, s.uc + 0.08, s.h, face - 0.22, 22)
      for (let k = 0; k < 7; k++) spray(g, f.p, (k % 2) as 0 | 1, 0.16, 0.26, s.uc + 0.08, s.h + 0.11, face - 0.22, k * 0.9, 0.4 + (k % 3) * 0.2)
      r.candle(g, s.uc - 0.12, face - 0.3, s.h, 0.03, 0.08)
    }
  })

  r.panel(g, f.rug, l.rug.u0, l.rug.u1, 0.002, 0.018, l.rug.v0, l.rug.v1)
}

/* ---------- the sofa group and the chandelier ---------- */

function roses(r: Room, f: F, g: Object3D, u: number, y: number, v: number, n = 11) {
  lathe(g, 'jrosevase', [[0, 0], [0.06, 0], [0.075, 0.04], [0.07, 0.12], [0.055, 0.16], [0, 0.16]], f.mirror, u, y, v, 22)
  const rand = seeded(5)
  for (let i = 0; i < n; i++) {
    const a = rand() * PI * 2
    const d = Math.sqrt(rand()) * 0.09
    const bu = u + Math.cos(a) * d
    const bv = v + Math.sin(a) * d
    const by = y + 0.2 + (0.09 - d) * 0.6
    r.bead(g, 0.03, f.petal, bu, by, bv).scale.set(1, 0.75, 1)
    r.bead(g, 0.02, i % 3 ? f.petalDeep : f.petalWhite, bu, by + 0.016, bv)
  }
  for (let k = 0; k < 4; k++) spray(g, f.p, (k % 2) as 0 | 1, 0.12, 0.16, u, y + 0.15, v, k * 1.6, 1.1)
}

function lounge(r: Room, f: F, g: Object3D, l: L) {
  // The coffee table: a reeded cream drum under a thick white marble top.
  const c = l.coffee
  flutedDrum(g, c.r * 0.86, c.h - 0.05, 36, f.lacquer, c.u, (c.h - 0.05) / 2, c.v)
  r.cyl(g, c.r, c.r, 0.05, f.marble, c.u, c.h - 0.025, c.v, 64)
  roses(r, f, g, c.u - 0.12, c.h, c.v + 0.08)
  r.span(g, f.brassSatin, c.u + 0.08, c.u + 0.34, c.h, c.h + 0.012, c.v - 0.2, c.v + 0.02)
  r.candle(g, c.u + 0.2, c.v - 0.09, c.h + 0.012, 0.035, 0.08)
  r.books(g, c.u + 0.12, c.v + 0.26, c.h, 2)

  // The curved sofa, wrapped round the table on the window-wall side, open towards the bed.
  const s = l.sofa
  const so = new Group()
  so.position.set(s.u, 0, s.v)
  so.rotation.y = -PI / 2
  g.add(so)
  const A = s.half
  const R0 = s.r0
  const R1 = s.r1
  const ringOf = (a: number, b: number) => arcRing(0, 0, a, b, -A, A, 24)
  r.solid(so, ringOf(R0 + 0.06, R1 - 0.06), 0.0, 0.08, f.darkGap, 0.005)
  r.solid(so, ringOf(R0, R1), 0.08, 0.40, f.sofa, 0.06)
  r.roll(so, 0, 0, 0.12, R0 + 0.02, 0.04, -A, A, f.sofa)
  r.solid(so, ringOf(R1 - 0.24, R1), 0.38, 0.74, f.sofa, 0.05)
  r.roll(so, 0, 0, 0.72, R1 - 0.12, 0.12, -A, A, f.sofa)
  // A continuous seat cushion with a rolled front edge.
  r.solid(so, ringOf(R0 + 0.02, R1 - 0.22), 0.40, 0.52, f.sofaDeep, 0.05)
  r.roll(so, 0, 0, 0.47, R0 + 0.05, 0.05, -A, A, f.sofaDeep)
  // Rounded ends, closing the arc: a drum with a rolled top edge, flush with the seat.
  for (const sg of [-1, 1]) {
    const a = sg * A
    const mr = (R0 + R1) / 2
    const x = -mr * Math.cos(a)
    const z = mr * Math.sin(a)
    const er = (R1 - R0) / 2
    r.cyl(so, er, er, 0.38, f.sofa, x, 0.27, z, 32)
    r.roll(so, x, z, 0.46, er - 0.05, 0.05, -PI, PI, f.sofaDeep)
    r.cyl(so, er - 0.05, er - 0.05, 0.1, f.sofaDeep, x, 0.46, z, 32)
  }
  // Cushions leaning on the back, and a throw over one end.
  const cushion = (a: number, mat: Material, w: number, h: number) => {
    const p = new Group()
    p.position.set(-(R1 - 0.36) * Math.cos(a), 0, (R1 - 0.36) * Math.sin(a))
    p.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a))
    so.add(p)
    pillow(p, w, h, 0.17, mat, 0, 0.72, 0, -0.32)
  }
  cushion(-0.45, f.cocoa, 0.5, 0.46)
  cushion(-0.22, f.taupe, 0.44, 0.42)
  cushion(0.3, f.cocoa, 0.5, 0.46)

  // The blush velvet tub chair, turned to the table.
  const ch = l.chair
  const cg = r.at(ch.u, ch.v, Math.atan2(-(c.v - ch.v), c.u - ch.u))
  const wrap = 2.1
  r.cyl(cg, 0.3, 0.32, 0.03, f.brassSatin, 0, 0.015, 0, 36)
  r.cyl(cg, 0.4, 0.38, 0.3, f.blush, 0, 0.18, 0, 48)
  r.roll(cg, 0, 0, 0.06, 0.37, 0.035, -PI, PI, f.blush)
  r.solid(cg, arcRing(0, 0, 0.26, 0.42, -wrap, wrap, 30), 0.3, 0.7, f.blush, 0.06)
  r.roll(cg, 0, 0, 0.68, 0.34, 0.085, -wrap, wrap, f.blush)
  for (const sg of [-1, 1]) r.sphere(cg, 0.085, f.blush, -0.34 * Math.cos(sg * wrap), 0.68, 0.34 * Math.sin(sg * wrap))
  r.cyl(cg, 0.31, 0.32, 0.12, f.blush, 0.05, 0.39, 0, 40)
  r.roll(cg, 0.05, 0, 0.45, 0.29, 0.04, -PI, PI, f.blush)

  // The small side table: a marble disc on slim brass legs, a lower brass ring.
  const sd = l.side
  r.cyl(g, sd.r, sd.r, 0.025, f.marble, sd.u, sd.h - 0.0125, sd.v, 40)
  r.roll(g, sd.u, sd.v, sd.h - 0.026, sd.r - 0.01, 0.006, -PI, PI, f.brass)
  r.roll(g, sd.u, sd.v, 0.12, sd.r - 0.03, 0.006, -PI, PI, f.brass)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2 + 0.3
    r.cyl(g, 0.008, 0.008, sd.h - 0.03, f.brass, sd.u + Math.cos(a) * (sd.r - 0.03), (sd.h - 0.03) / 2, sd.v + Math.sin(a) * (sd.r - 0.03), 8)
  }
  r.candle(g, sd.u, sd.v, sd.h, 0.035, 0.09)

  // The chandelier: three looping LED rings, each in a brass channel, hung from a brass canopy.
  const cl = l.chandelier
  const H = l.S.ceiling
  r.cyl(g, 0.16, 0.16, 0.02, f.brass, cl.u, H - 0.01, cl.v, 40)
  const rings: [number, number, number, number][] = [[0.62, cl.y + 0.12, 0, 0], [0.52, cl.y, 0.5, 0.3], [0.46, cl.y + 0.06, -0.45, -0.6]]
  rings.forEach(([R, y, tx, tz]) => {
    for (const [tube, mat, dy] of [[0.016, f.ring, 0], [0.01, f.brass, 0.014]] as const) {
      const m = ring(g, R, tube, mat, cl.u, y + dy, cl.v, 96)
      m.rotation.set(PI / 2 + tx, 0, tz)
    }
  })
  for (const a of [0, 2.1, 4.2]) r.cyl(g, 0.0025, 0.0025, H - (cl.y + 0.12), f.brass, cl.u + Math.cos(a) * 0.5, (H + cl.y + 0.12) / 2, cl.v + Math.sin(a) * 0.5, 4)
}

/* ---------- the vanity ---------- */

function vanity(r: Room, f: F, g: Object3D, l: L) {
  const vn = l.vanity
  const u0 = l.roomU0
  const u1 = u0 + vn.depth
  const top = vn.top
  // A cream lacquer desk: a drawer pedestal at one end, a slim drawer under the top, brass legs.
  r.soft(g, vn.depth, 0.05, vn.v1 - vn.v0, 0.012, f.lacquer, (u0 + u1) / 2, top - 0.025, (vn.v0 + vn.v1) / 2)
  const pv1 = vn.v0 + 0.44
  r.soft(g, vn.depth - 0.02, top - 0.07, pv1 - vn.v0, 0.015, f.lacquer, (u0 + u1) / 2 - 0.01, (top - 0.05) / 2 + 0.01, (vn.v0 + pv1) / 2)
  for (const y of [0.26, 0.5]) r.span(g, f.darkGap, u1 - 0.025, u1 - 0.018, y - 0.004, y + 0.004, vn.v0 + 0.02, pv1 - 0.02)
  for (const y of [0.14, 0.38, 0.62]) r.span(g, f.brass, u1 - 0.02, u1 - 0.006, y - 0.008, y + 0.008, (vn.v0 + pv1) / 2 - 0.07, (vn.v0 + pv1) / 2 + 0.07)
  r.soft(g, vn.depth - 0.03, 0.11, vn.v1 - pv1 - 0.03, 0.012, f.lacquer, (u0 + u1) / 2 - 0.01, top - 0.105, (pv1 + vn.v1) / 2)
  r.span(g, f.brass, u1 - 0.02, u1 - 0.006, top - 0.112, top - 0.096, (pv1 + vn.v1) / 2 - 0.09, (pv1 + vn.v1) / 2 + 0.09)
  for (const u of [u0 + 0.05, u1 - 0.05]) r.cyl(g, 0.012, 0.009, top - 0.16, f.brass, u, (top - 0.16) / 2, vn.v1 - 0.05, 10)
  // The round back-lit mirror.
  const m = l.mirror
  const disc = (rad: number, th: number, at: number, mat: Material) => {
    const d = r.cyl(g, rad, rad, th, mat, u0 + at + th / 2, m.y, m.v, 64)
    d.rotation.z = PI / 2
    return d
  }
  disc(m.r + 0.05, 0.01, 0.004, f.halo)
  disc(m.r, 0.02, 0.02, f.mirror)
  const rim = ring(g, m.r + 0.006, 0.008, f.brass, u0 + 0.035, m.y, m.v, 64)
  rim.rotation.y = PI / 2
  // Dressed: a tray of perfume, roses, a small picture frame.
  r.span(g, f.brassSatin, u0 + 0.12, u0 + 0.36, top, top + 0.012, vn.v1 - 0.55, vn.v1 - 0.25)
  for (let i = 0; i < 3; i++) {
    const pu = u0 + 0.18 + (i % 2) * 0.1
    const pv = vn.v1 - 0.5 + i * 0.09
    r.cyl(g, 0.028, 0.03, 0.09 + (i % 2) * 0.03, f.perfume, pu, top + 0.06, pv, 14)
    r.cyl(g, 0.012, 0.012, 0.025, f.brass, pu, top + 0.12 + (i % 2) * 0.015, pv, 10)
  }
  roses(r, f, g, u0 + 0.22, top, vn.v0 + 0.62, 9)
  const pf = r.at(u0 + 0.16, vn.v1 - 0.12, -0.35, top)
  r.box(pf, 0.02, 0.2, 0.16, f.brass, 0, 0.1, 0)
  r.box(pf, 0.006, 0.16, 0.12, f.roundel, 0.012, 0.1, 0)

  // A bronze-mirror pilaster beside it, lit up its face, as the reference has.
  if (l.vanityPilaster) {
    r.span(g, f.bronzeMirror, u0, u0 + 0.05, 0, l.S.tray - 0.02, vn.v1 + 0.22, vn.v1 + 0.5)
    r.span(g, f.led, u0 + 0.05, u0 + 0.056, 0.1, l.S.tray - 0.1, vn.v1 + 0.355, vn.v1 + 0.365)
    for (const v of [vn.v1 + 0.22, vn.v1 + 0.488]) r.span(g, f.brass, u0, u0 + 0.056, 0, l.S.tray - 0.02, v, v + 0.012)
  }

  // The stool: a round upholstered seat on a brass ring base.
  const st = l.stool
  r.cyl(g, 0.2, 0.22, 0.025, f.brass, st.u, 0.0125, st.v, 36)
  r.cyl(g, 0.05, 0.06, 0.2, f.brass, st.u, 0.12, st.v, 20)
  r.cyl(g, 0.24, 0.25, 0.2, f.sofa, st.u, 0.33, st.v, 40)
  r.roll(g, st.u, st.v, 0.43, 0.215, 0.035, -PI, PI, f.sofa)
  r.cyl(g, 0.215, 0.215, 0.06, f.sofa, st.u, 0.42, st.v, 40)
}

/* ---------- the walk-in closet ---------- */

type Bay = 'hang' | 'shelves'

/** A run of open, lit closet bays in its own frame: x along the wall (0 → len), the wall at z = 0. */
function closetRun(r: Room, f: F, g: Object3D, len: number, depth: number, h: number, bays: Bay[], seed: number) {
  const rand = seeded(seed)
  const bw = len / bays.length
  const t = 0.022
  r.span(g, f.oak, 0, len, 0, h, 0, 0.018)
  r.span(g, f.oak, 0, len, h - t, h, 0, depth)
  r.span(g, f.oak, 0, len, 0, 0.1, 0.03, depth - 0.03)
  for (let i = 0; i <= bays.length; i++) {
    const x = Math.min(len - t, Math.max(0, i * bw - t / 2))
    r.span(g, f.oak, x, x + t, 0, h, 0, depth)
    if (i > 0 && i < bays.length) r.span(g, f.led, x - 0.006, x, 0.12, h - 0.06, depth - 0.07, depth - 0.05)
  }
  bays.forEach((bay, i) => {
    const x0 = i * bw + t / 2
    const x1 = (i + 1) * bw - t / 2
    const cx = (x0 + x1) / 2
    // The warm wash down the back of every bay.
    r.span(g, f.led, x0 + 0.02, x1 - 0.02, h - 0.05, h - 0.04, 0.02, 0.06)
    // Top shelf of handbags and boxes, a shoe shelf at the foot.
    const topY = h - 0.42
    r.span(g, f.oak, x0, x1, topY, topY + t, 0.018, depth)
    r.span(g, f.led, x0 + 0.02, x1 - 0.02, topY - 0.008, topY, depth - 0.06, depth - 0.04)
    let bx = x0 + 0.06
    while (bx < x1 - 0.2) {
      const bwid = 0.18 + rand() * 0.12
      const bh = 0.16 + rand() * 0.12
      const mat = rand() < 0.35 ? f.box : f.leather[Math.floor(rand() * f.leather.length)]
      r.soft(g, bwid, bh, 0.16 + rand() * 0.08, 0.02, mat, bx + bwid / 2, topY + t + bh / 2, depth * 0.5)
      bx += bwid + 0.04
    }
    r.span(g, f.oak, x0, x1, 0.22, 0.22 + t, 0.018, depth)
    let sx = x0 + 0.05
    while (sx < x1 - 0.12) {
      const mat = f.leather[Math.floor(rand() * f.leather.length)]
      for (const dz of [-0.05, 0.05]) r.soft(g, 0.09, 0.08, 0.26, 0.03, mat, sx + 0.045 + (dz > 0 ? 0.1 : 0), 0.22 + t + 0.04, depth * 0.5 + dz * 0.2)
      sx += 0.24
    }
    if (bay === 'hang') {
      r.cyl(g, 0.011, 0.011, x1 - x0 - 0.02, f.brass, cx, topY - 0.08, depth * 0.5, 10).rotation.z = PI / 2
      let gx = x0 + 0.06
      while (gx < x1 - 0.05) {
        const mat = f.clothes[Math.floor(rand() * f.clothes.length)]
        const long = 0.75 + rand() * 0.45
        r.box(g, 0.012, 0.05, 0.36, f.brass, gx, topY - 0.11, depth * 0.5)
        r.soft(g, 0.045, long, 0.42, 0.018, mat, gx, topY - 0.13 - long / 2, depth * 0.5)
        gx += 0.055 + rand() * 0.03
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const y = 0.62 + k * 0.38
        r.span(g, f.oak, x0, x1, y, y + t, 0.018, depth)
        r.span(g, f.led, x0 + 0.02, x1 - 0.02, y - 0.008, y, depth - 0.06, depth - 0.04)
        let fx = x0 + 0.05
        while (fx < x1 - 0.2) {
          const mat = f.clothes[Math.floor(rand() * f.clothes.length)]
          const fw = 0.24 + rand() * 0.06
          const stack = 2 + Math.floor(rand() * 3)
          for (let q = 0; q < stack; q++) r.soft(g, fw, 0.05, 0.3, 0.015, mat, fx + fw / 2, y + t + 0.026 + q * 0.052, depth * 0.5)
          fx += fw + 0.05
        }
      }
    }
  })
}

function closet(r: Room, f: F, g: Object3D, l: L) {
  const S = l.S
  const sb = l.shelvesBack
  const ss = l.shelvesSide
  const h = l.closet.ceiling - 0.13
  // The back run on the bed's party wall, and the side run on the corridor wall, both open and lit.
  const back = new Group()
  back.position.set(sb.u1, 0, S.v1)
  back.rotation.y = PI
  g.add(back)
  closetRun(r, f, back, sb.u1 - sb.u0, sb.depth, h, l.closetBays.back, 3)
  const side = new Group()
  side.position.set(S.u0, 0, S.v1)
  side.rotation.y = PI / 2
  g.add(side)
  closetRun(r, f, side, S.v1 - ss.v0, ss.depth, h, l.closetBays.side, 9)

  // The island dresser: cream lacquer drawers both sides under a white marble top.
  const is = l.island
  const cu = (is.u0 + is.u1) / 2
  const cv = (is.v0 + is.v1) / 2
  r.span(g, f.darkGap, is.u0 + 0.04, is.u1 - 0.04, 0, 0.07, is.v0 + 0.04, is.v1 - 0.04)
  r.soft(g, is.u1 - is.u0, is.h - 0.11, is.v1 - is.v0, 0.015, f.lacquer, cu, 0.07 + (is.h - 0.11) / 2, cv)
  r.span(g, f.marble, is.u0 - 0.02, is.u1 + 0.02, is.h - 0.04, is.h, is.v0 - 0.02, is.v1 + 0.02)
  for (const v of [is.v0, is.v1]) {
    const out = v === is.v0 ? -1 : 1
    for (let k = 1; k < 4; k++) r.span(g, f.darkGap, is.u0 + 0.02, is.u1 - 0.02, 0.07 + k * 0.2 - 0.004, 0.07 + k * 0.2 + 0.004, v - 0.003 * out - 0.003, v + 0.003)
    for (let k = 0; k < 4; k++) for (const du of [-0.28, 0.28]) r.span(g, f.brass, cu + du - 0.08, cu + du + 0.08, 0.17 + k * 0.2 - 0.008, 0.17 + k * 0.2 + 0.008, v + (out > 0 ? 0.004 : -0.018), v + (out > 0 ? 0.018 : -0.004))
    for (let k = 1; k < 2; k++) r.span(g, f.darkGap, cu - 0.004, cu + 0.004, 0.07, is.h - 0.04, v - 0.004, v + 0.004)
  }
  roses(r, f, g, cu - 0.2, is.h, cv, 13)
  r.books(g, cu + 0.25, cv, is.h, 3)
}

/** Builds the whole room (bedroom, closet, reserved bathroom shell) into `g`. */
export function buildJacuzziRoom(r: Room, f: F, g: Object3D, l: L) {
  shell(r, f, g, l)
  buildWallTv(r, g, f.p.frame, f.d.stoneDark, {
    axis: 'v', at: l.S.v0, center: l.uc, y: 1.55, width: 1.35, height: 0.76,
  })
  buildMiniFridge(r, g, { body: f.lacquer, bezel: f.p.frame, door: f.d.stoneDark, handle: f.brass }, {
    u: l.roomU0 + 0.9, v: l.S.v0 + 0.02, width: 0.46, height: 0.68, depth: 0.44,
  })
  windowWall(r, f, g, l)
  bedWall(r, f, g, l)
  bed(r, f, g, l)
  lounge(r, f, g, l)
  vanity(r, f, g, l)
  closet(r, f, g, l)
}
