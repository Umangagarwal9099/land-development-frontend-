import { BufferGeometry, Float32BufferAttribute, LatheGeometry, Group, Mesh, SphereGeometry, Vector2, type Material, type Object3D } from 'three'
import { arcRing, rectPts, Room, type P2 } from './parts'
import type { PremiumFinishes } from './premiumFinishes'
import { bathPlan, bedPlan, FEATURE, FEATURE_HALF, type PremiumLayout } from './premiumPlan'
import { buildMiniFridge, buildWallTv } from './appliances'

/*
 * One Premium Room (without Jacuzzi), built in its own (u, y, v) frame — see ./premiumPlan.ts for
 * the setting-out and the reference it follows. Every piece goes flat into the template group on
 * the shared palette and casts no shadow; ./premium.ts merges the lot to a mesh a material.
 */

const PI = Math.PI
type P = PremiumFinishes

/* ---------- small shared shapes ---------- */

const lathes = new Map<string, BufferGeometry>()
/** A turned piece from a profile of (radius, height) points: lamp bases, vases, basins, planters. */
export function lathe(p: Object3D, key: string, profile: [number, number][], mat: Material, u: number, y: number, v: number, seg = 28) {
  let geo = lathes.get(key)
  if (!geo) lathes.set(key, (geo = new LatheGeometry(profile.map(([r, h]) => new Vector2(r, h)), seg)))
  const m = new Mesh(geo, mat)
  m.position.set(u, y, v)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

const cards = new Map<string, BufferGeometry>()
/** An olive spray: one alpha-tested card from half the atlas, normals bent up so it never goes black. */
export function spray(p: Object3D, f: P, half: 0 | 1, w: number, len: number, u: number, y: number, v: number, az: number, tilt: number) {
  const key = `${half}|${w.toFixed(3)}|${len.toFixed(3)}`
  let geo = cards.get(key)
  if (!geo) {
    geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, w / 2, 0, len, -w / 2, 0, len], 3))
    const n = [0, 0.86, 0.51]
    geo.setAttribute('normal', new Float32BufferAttribute([...n, ...n, ...n, ...n], 3))
    geo.setAttribute('uv', new Float32BufferAttribute([half * 0.5, 0, half * 0.5 + 0.5, 0, half * 0.5 + 0.5, 1, half * 0.5, 1], 2))
    geo.setIndex([0, 1, 2, 0, 2, 3])
    cards.set(key, geo)
  }
  const m = new Mesh(geo, f.olive)
  m.position.set(u, y, v)
  m.rotation.set(tilt, az, 0, 'YXZ')
  m.castShadow = false
  p.add(m)
  return m
}

const pillows = new Map<string, BufferGeometry>()
/**
 * A filled pillow or cushion: square in face, full in the middle and pinched thin at the seams
 * and corners, the way a feather insert fills its cover — not a rounded box.
 */
export function pillow(p: Object3D, w: number, h: number, d: number, mat: Material, u: number, y: number, v: number, tilt: number) {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`
  let geo = pillows.get(key)
  if (!geo) {
    geo = new SphereGeometry(1, 28, 20)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const yy = pos.getY(i)
      const z = pos.getZ(i)
      const sx = Math.sign(x) * Math.abs(x) ** 0.28
      const sy = Math.sign(yy) * Math.abs(yy) ** 0.28
      const fill = 0.18 + 0.82 * (1 - sx * sx * sx * sx) * (1 - sy * sy * sy * sy)
      pos.setXYZ(i, (sx * w) / 2, (sy * h) / 2, (z * d * fill) / 2)
    }
    geo.computeVertexNormals()
    pillows.set(key, geo)
  }
  const m = new Mesh(geo, mat)
  m.position.set(u, y, v)
  m.rotation.x = tilt
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

/** A seeded random, so every room comes out the same. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

/** A recessed downlight: a warm disc in a slim trim. */
export function downlight(r: Room, f: P, g: Object3D, u: number, v: number, y: number) {
  r.cyl(g, 0.040, 0.040, 0.012, f.downlight, u, y - 0.016, v, 14)
  r.cyl(g, 0.055, 0.052, 0.02, f.ceiling, u, y - 0.008, v, 14)
}


/** A frame of its own inside the room — a wardrobe run, the bathroom — and a Room that builds in it. */
function frame(r: Room, u: number, v: number, rot: number, mirrorZ = false) {
  const g = new Group()
  g.position.set(u, 0, v)
  g.rotation.y = rot
  if (mirrorZ) g.scale.z = -1
  r.g.add(g)
  return { g, r: new Room(r.k, r.f, g) }
}

/** The bathroom block: the bath's interior and the walls round it, as a plan rectangle. */
function blocks(L: PremiumLayout) {
  const b = L.bath
  const t = L.wallT
  const high = b.doorSide === 'v0'
  // The bathroom block runs to one party wall; the entry is the band beside it.
  const bathBlock = { u1: b.u1 + t, v0: high ? b.v0 - t : 0, v1: high ? L.width : b.v1 + t }
  const split = high ? bathBlock.v0 : bathBlock.v1
  return { bathBlock, split, high }
}

/* ---------- shell ---------- */

function shell(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const S = L.S
  const H = S.ceiling
  const D = L.depth
  const W = L.width
  const b = L.bath
  const t = L.wallT
  const door = L.door
  const pass = L.pass
  const { bathBlock, split, high } = blocks(L)

  // Pale oak everywhere but the bathroom, which lays its own stone.
  r.span(g, f.floor, b.u1, S.u1 + 0.04, -0.02, 0, S.v0, S.v1)
  if (high) r.span(g, f.floor, S.u0, b.u1, -0.02, 0, S.v0, b.v0)
  else r.span(g, f.floor, S.u0, b.u1, -0.02, 0, b.v1, S.v1)
  r.span(g, f.d.stoneDark, 0, D, -0.06, -0.02, 0, W)

  // Corridor wall round the room door; the two party walls.
  r.span(g, f.plaster, 0, S.u0, 0, H, 0, door.v0)
  r.span(g, f.plaster, 0, S.u0, 0, H, door.v1, W)
  r.span(g, f.plaster, 0, S.u0, door.h, H, door.v0, door.v1)
  r.span(g, f.plaster, 0, D, 0, H, 0, S.v0)
  r.span(g, f.plaster, 0, D, 0, H, S.v1, W)

  // The bathroom block's wall to the entry (with its door) and its wall to the bedroom.
  const dv0 = high ? b.v0 - t : b.v1
  const dv1 = dv0 + t
  const bd = L.bathDoor
  r.span(g, f.plaster, S.u0, bd.u0, 0, H, dv0, dv1)
  r.span(g, f.plaster, bd.u1, b.u1 + t, 0, H, dv0, dv1)
  r.span(g, f.plaster, bd.u0, bd.u1, bd.h, H, dv0, dv1)
  r.span(g, f.plaster, b.u1, bathBlock.u1, 0, H, high ? b.v0 : bathBlock.v0, high ? S.v1 : b.v1)

  // Skirting: a slim oak board on a shadow gap round the bedroom's plastered walls.
  const skirt = (u0: number, u1: number, v0: number, v1: number) => {
    if (u1 - u0 < 0.05 && v1 - v0 < 0.05) return
    r.span(g, f.oak, u0, u1, 0.012, S.skirt, v0, v1)
  }
  const lowEnd = high ? pass.u1 : bathBlock.u1
  const highEnd = high ? bathBlock.u1 : pass.u1
  skirt(lowEnd, S.u1 - 0.02, S.v0, S.v0 + 0.014)
  skirt(Math.max(highEnd, L.wardrobe.rot ? L.wardrobe.depth + S.u0 : 0), L.uc - FEATURE_HALF - 0.01, S.v1 - 0.014, S.v1)
  skirt(L.uc + FEATURE_HALF + 0.01, S.u1 - 0.02, S.v1 - 0.014, S.v1)
  skirt(bathBlock.u1, bathBlock.u1 + 0.014, high ? split : S.v0, high ? S.v1 : split)

  // The bedroom ceiling: a flat field round the entry and the bathroom block, with downlights
  // and a wall-washer slot over the bed wall.
  const pocketU = S.u1 - 0.26
  const corners: P2[] = [[lowEnd, S.v0], [pocketU, S.v0], [pocketU, S.v1], [highEnd, S.v1], [highEnd, split], [lowEnd, split]]
  // The two blocks may end at the same line, which leaves a step of no width: drop repeated points.
  const outline = corners.filter((p, i) => {
    const q = corners[(i + corners.length - 1) % corners.length]
    return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6
  })
  r.plate(g, outline, [], H, f.ceiling)
  r.span(g, f.led, L.uc - FEATURE_HALF, L.uc + FEATURE_HALF, H - 0.012, H - 0.002, S.v1 - 0.12, S.v1 - 0.07)
  const inside = (u: number, v: number) =>
    u > (v < split ? lowEnd : highEnd) + 0.3 && u < pocketU - 0.25 && v > S.v0 + 0.3 && v < S.v1 - 0.3
  const lights: [number, number][] = []
  for (const du of [-1.6, 0, 1.6]) lights.push([L.uc + du, Math.max(S.v0 + 0.75, S.v1 - 3.55)])
  for (const du of [-1.6, 1.6]) lights.push([L.uc + du, S.v1 - 1.85])
  for (const k of [1, 2]) lights.push([S.u1 - 0.67, S.v0 + ((S.v1 - S.v0) * k) / 3])
  for (const [u, v] of lights) if (inside(u, v)) downlight(r, f, g, u, v, H)

  // The entry: a lower ceiling, a bulkhead where the room opens up, a warm line along it.
  const ph = S.entryCeiling
  r.plate(g, rectPts(pass.u0, pass.u1, pass.v0, pass.v1), [], ph, f.ceiling)
  r.span(g, f.plaster, pass.u1 - 0.06, pass.u1, ph, H, pass.v0, pass.v1)
  r.span(g, f.led, pass.u1 - 0.065, pass.u1 - 0.005, ph - 0.004, ph + 0.03, pass.v0, pass.v1)
  const mid = (pass.v0 + pass.v1) / 2
  if (pass.u1 - pass.u0 > 2) for (const u of [0.55, 1.55, 2.55]) downlight(r, f, g, u, mid + (high ? 0.4 : 0), ph)
  else for (let k = 0; k < 3; k++) downlight(r, f, g, (pass.u0 + pass.u1) / 2 + 0.15, pass.v0 + 0.5 + k * ((pass.v1 - pass.v0 - 1) / 2), ph)

  // The room door: a tall oak leaf in a slim frame, with a brass lever.
  r.span(g, f.oak, 0.05, 0.10, 0.015, door.h - 0.02, door.v0 + 0.03, door.v1 - 0.03)
  for (const v of [door.v0, door.v1 - 0.03]) r.span(g, f.oak, 0.03, 0.17, 0, door.h, v, v + 0.03)
  r.span(g, f.oak, 0.03, 0.17, door.h - 0.03, door.h, door.v0, door.v1)
  r.box(g, 0.05, 0.022, 0.13, f.brass, 0.13, 1.04, door.v1 - 0.16)
  r.cyl(g, 0.028, 0.028, 0.02, f.brass, 0.11, 1.04, door.v1 - 0.10, 14).rotation.z = PI / 2
}

/* ---------- the bed wall ---------- */

function featureWall(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const H = L.S.ceiling
  const { panel, strip, oak } = FEATURE
  const uc = L.uc
  const wall = L.S.v1
  const gap = 0.008
  // The centre panel, its plaster strips and the fluted oak beyond them — each standing off the
  // wall by its own amount, with a warm LED slot in every joint.
  r.span(g, f.panel, uc - panel + gap, uc + panel - gap, 0, H, wall - FEATURE.proudPanel, wall)
  for (const s of [-1, 1]) {
    const a = uc + s * panel
    const b = uc + s * (panel + strip)
    const c = uc + s * (panel + strip + oak)
    r.span(g, f.plaster, Math.min(a, b) + gap, Math.max(a, b) - gap, 0, H, wall - FEATURE.proudStrip, wall)
    const lo = Math.min(b, c) + gap
    const hi = Math.max(b, c) - gap
    r.panel(g, f.fluted(hi - lo), lo, hi, 0, H, wall - FEATURE.proudOak, wall)
    for (const u of [a, b, c]) r.span(g, f.led, u - 0.006, u + 0.006, 0.01, H - 0.01, wall - 0.018, wall - 0.004)
  }

  // The canvas over the bed: an abstract in sand and stone, in a slim brass float frame.
  const a = FEATURE.art
  const face = wall - FEATURE.proudPanel
  r.span(g, f.brassSatin, uc - a.w / 2 - 0.03, uc + a.w / 2 + 0.03, a.y0 - 0.03, a.y1 + 0.03, face - 0.045, face - 0.005)
  r.span(g, f.d.stoneDark, uc - a.w / 2 - 0.015, uc + a.w / 2 + 0.015, a.y0 - 0.015, a.y1 + 0.015, face - 0.047, face - 0.04)
  r.panel(g, f.art, uc - a.w / 2, uc + a.w / 2, a.y0, a.y1, face - 0.05, face - 0.015)
}

/* ---------- the bed and what stands round it ---------- */

function bed(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const B = bedPlan(L)
  const uc = L.uc
  const fr = B.frame
  const m = B.mattress
  const face = L.S.v1 - FEATURE.proudPanel
  const hd = B.head

  // The upholstered base on a recessed shadow plinth, the mattress on it.
  r.span(g, f.d.stoneDark, uc - fr.half + 0.06, uc + fr.half - 0.06, 0, 0.04, fr.v0 + 0.06, fr.v1 - 0.04)
  r.soft(g, fr.half * 2, fr.h - 0.035, fr.v1 - fr.v0, 0.05, f.boucleDeep, uc, 0.035 + (fr.h - 0.035) / 2, (fr.v0 + fr.v1) / 2)
  r.soft(g, m.half * 2, m.top - fr.h, fr.v1 - fr.v0 - 0.10, 0.06, f.linen, uc, (fr.h + m.top) / 2, (fr.v0 + fr.v1) / 2 + 0.03)

  // The duvet, falling over the sides, the top sheet turned back over it.
  const dv0 = fr.v0 - 0.02
  const dv1 = fr.v1 - 0.62
  r.soft(g, m.half * 2 + 0.12, 0.2, dv1 - dv0, 0.08, f.linen, uc, m.top - 0.05, (dv0 + dv1) / 2)
  for (const s of [-1, 1]) r.soft(g, 0.05, 0.3, dv1 - dv0 - 0.06, 0.025, f.linen, uc + s * (m.half + 0.065), m.top - 0.24, (dv0 + dv1) / 2)
  r.soft(g, m.half * 2 + 0.13, 0.07, 0.32, 0.035, f.linenWarm, uc, m.top + 0.06, dv1 - 0.1)
  // The taupe throw: a runner folded across the bed a little up from the foot, the white duvet
  // showing below it, its ends falling down both sides.
  const tv0 = fr.v0 + 0.22
  const tv1 = fr.v0 + 0.78
  r.soft(g, m.half * 2 + 0.17, 0.045, tv1 - tv0, 0.022, f.throwKnit, uc, m.top + 0.07, (tv0 + tv1) / 2)
  for (const s of [-1, 1]) r.soft(g, 0.04, 0.3, tv1 - tv0 - 0.02, 0.018, f.throwKnit, uc + s * (m.half + 0.09), m.top - 0.07, (tv0 + tv1) / 2).rotation.z = s * 0.04

  // Pillows against the headboard: white Euro shams, taupe squares, small cream cushions and a
  // lumbar — the reference's layering, three rows deep.
  const pv = face - hd.t
  for (const s of [-1, 1]) {
    pillow(g, 0.70, 0.64, 0.24, f.linen, uc + s * 0.47, m.top + 0.33, pv - 0.14, 0.2)
    pillow(g, 0.56, 0.52, 0.2, f.taupe, uc + s * 0.43, m.top + 0.26, pv - 0.33, 0.2)
    pillow(g, 0.44, 0.42, 0.17, f.boucle, uc + s * 0.25, m.top + 0.2, pv - 0.50, 0.18).rotation.z = s * 0.06
  }
  pillow(g, 0.58, 0.32, 0.16, f.taupeDeep, uc, m.top + 0.15, pv - 0.63, 0.16)

  // The headboard: two deep upholstered panels side by side on a backing frame, from the floor.
  r.soft(g, hd.half * 2 + 0.06, hd.y1 - hd.y0 + 0.08, 0.05, 0.02, f.boucleDeep, uc, (hd.y0 + hd.y1) / 2 + 0.02, face - 0.025)
  for (const s of [-1, 1])
    r.soft(g, hd.half - 0.01, hd.y1 - hd.y0, hd.t - 0.04, 0.07, f.boucle, uc + s * (hd.half / 2), (hd.y0 + hd.y1) / 2, face - 0.05 - (hd.t - 0.04) / 2)
  r.soft(g, hd.half * 2, hd.y0 + 0.02, 0.1, 0.02, f.boucleDeep, uc, (hd.y0 + 0.02) / 2, face - 0.06)

  nightstands(r, f, g, L)
  bench(r, f, g, L)
  pendants(r, f, g, L)

  const rg = B.rug
  r.panel(g, f.rug, rg.u0, rg.u1, 0.002, 0.018, rg.v0, rg.v1)
}

function nightstands(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const face = L.S.v1 - FEATURE.proudPanel
  bedPlan(L).stands.forEach((s, i) => {
    const u0 = s.uc - s.w / 2
    const u1 = s.uc + s.w / 2
    const v0 = face - s.d
    // Rift-oak carcass on a recessed plinth, two drawers with a finger groove under each front.
    r.span(g, f.d.stoneDark, u0 + 0.03, u1 - 0.03, 0, 0.05, v0 + 0.03, face - 0.02)
    r.span(g, f.oak, u0, u1, 0.05, s.h, v0, face - 0.01)
    const rows = [0.05, 0.30, s.h - 0.02]
    for (let k = 0; k < 2; k++) {
      const y0 = rows[k] + 0.01
      const y1 = rows[k + 1] - 0.012
      r.span(g, f.oak, u0 + 0.012, u1 - 0.012, y0, y1, v0 - 0.006, v0)
      r.span(g, f.d.stoneDark, u0 + 0.03, u1 - 0.03, y1 - 0.016, y1 - 0.004, v0 - 0.007, v0 - 0.002)
    }
    r.span(g, f.oak, u0, u1, s.h - 0.02, s.h, v0 - 0.008, face - 0.01)

    // The lamp: a textured ceramic jar, a brass neck and a linen drum shade, lit.
    const lu = s.uc + (i === 0 ? 0.06 : -0.06)
    const lv = face - 0.24
    lathe(g, 'jar', [[0, 0], [0.065, 0], [0.08, 0.02], [0.118, 0.09], [0.128, 0.17], [0.112, 0.26], [0.07, 0.315], [0.04, 0.33], [0.036, 0.35], [0, 0.35]], f.ceramic, lu, s.h, lv, 32)
    r.cyl(g, 0.012, 0.012, 0.12, f.brass, lu, s.h + 0.41, lv, 10)
    lathe(g, 'shade', [[0.18, 0], [0.175, 0.001], [0.162, 0.25], [0.158, 0.25], [0.173, 0.001]], f.shade, lu, s.h + 0.43, lv, 40)
    r.cyl(g, 0.16, 0.16, 0.004, f.shade, lu, s.h + 0.678, lv, 32)

    // Dressed as the reference: greenery and a candle on the window side, white flowers and
    // books on the other.
    const du = s.uc + (i === 0 ? -0.16 : 0.15)
    if (i === 1) {
      lathe(g, 'bud', [[0, 0], [0.05, 0], [0.068, 0.06], [0.06, 0.13], [0.03, 0.17], [0.034, 0.19], [0, 0.19]], f.stoneware, du, s.h, face - 0.20, 20)
      for (let k = 0; k < 7; k++) spray(g, f, (k % 2) as 0 | 1, 0.16, 0.28, du, s.h + 0.17, face - 0.2, k * 0.9, 0.45 + (k % 3) * 0.2)
      r.candle(g, du + 0.04, face - 0.36, s.h, 0.03, 0.08)
    } else {
      r.books(g, du - 0.02, face - 0.34, s.h, 2)
      r.flowers(g, du + 0.02, face - 0.18, s.h, 0.2, 9)
    }
  })
}

function bench(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const uc = L.uc
  const b = bedPlan(L).bench
  const cv = (b.v0 + b.v1) / 2
  r.span(g, f.d.stoneDark, uc - b.half + 0.05, uc + b.half - 0.05, 0, 0.05, b.v0 + 0.05, b.v1 - 0.05)
  r.soft(g, b.half * 2, b.h - 0.04, b.v1 - b.v0, 0.07, f.boucle, uc, 0.04 + (b.h - 0.04) / 2, cv)
  r.span(g, f.boucleDeep, uc - b.half + 0.05, uc + b.half - 0.05, b.h - 0.004, b.h + 0.002, b.v0 + 0.05, b.v1 - 0.05)
  // The fringed taupe throw, folded over the bench and falling down the front.
  const tu0 = uc - 0.34
  const tu1 = uc + 0.08
  r.soft(g, tu1 - tu0, 0.022, b.v1 - b.v0 + 0.02, 0.01, f.throwKnit, (tu0 + tu1) / 2, b.h + 0.012, cv)
  r.soft(g, tu1 - tu0, 0.36, 0.022, 0.01, f.throwKnit, (tu0 + tu1) / 2, b.h - 0.17, b.v0 - 0.012)
  r.panel(g, f.fringe, tu0 + 0.01, tu1 - 0.01, 0.0, 0.1, b.v0 - 0.016, b.v0 - 0.012)
  // A low tray with a small olive in a pot, and a candle.
  const tu = uc + 0.42
  r.span(g, f.oak, tu - 0.17, tu + 0.17, b.h + 0.002, b.h + 0.022, cv - 0.12, cv + 0.12)
  lathe(g, 'pot', [[0, 0], [0.05, 0], [0.065, 0.05], [0.062, 0.1], [0.055, 0.11], [0, 0.11]], f.stoneware, tu - 0.04, b.h + 0.022, cv, 20)
  for (let k = 0; k < 6; k++) spray(g, f, (k % 2) as 0 | 1, 0.14, 0.24, tu - 0.04, b.h + 0.12, cv, k * 1.05, 0.35 + (k % 3) * 0.25)
  r.candle(g, tu + 0.09, cv + 0.03, b.h + 0.022, 0.03, 0.07)
}

/** The cluster of slim brass tube pendants over the bed, each on its own cord, lit at the foot. */
function pendants(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const p = bedPlan(L).pendants
  const H = L.S.ceiling
  const rand = seeded(41)
  r.span(g, f.brassSatin, p.u - p.spreadU - 0.04, p.u + p.spreadU + 0.04, H - 0.014, H - 0.002, p.v - 0.035, p.v + 0.035)
  for (let i = 0; i < p.n; i++) {
    const t = (i + 0.5) / p.n
    const u = p.u + (t * 2 - 1) * p.spreadU + (rand() - 0.5) * 0.06
    const v = p.v + (rand() * 2 - 1) * p.spreadV * Math.sqrt(1 - (t * 2 - 1) ** 2)
    // Longest in the middle, as the reference's cluster hangs: a soft V.
    const drop = p.min + (p.max - p.min) * (0.35 + 0.65 * (1 - Math.abs(t * 2 - 1))) * (0.75 + rand() * 0.25)
    const len = 0.3 + rand() * 0.14
    const tip = H - drop
    r.cyl(g, 0.0022, 0.0022, H - tip - len, f.frame, u, (H + tip + len) / 2, v, 4)
    r.cyl(g, 0.012, 0.012, len, f.brass, u, tip + len / 2, v, 10)
    r.cyl(g, 0.0095, 0.0095, 0.012, f.tube, u, tip - 0.003, v, 10)
  }
}

/* ---------- the window and the lounge corner ---------- */

function windowWall(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const S = L.S
  const u = S.u1
  const H = S.ceiling
  const v0 = S.v0
  const v1 = S.v1
  const sill = 0.04
  const transom = 2.42
  const panes = Math.max(2, Math.round((v1 - v0) / 1.45))

  // Keep the exterior view visible through the clear glass.
  r.span(g, f.travertine, u - 0.02, u + 0.1, 0, sill, v0, v1)
  r.span(g, f.glass, u + 0.03, u + 0.05, sill, H + 0.08, v0, v1)
  // Slim black steel frames: tall panes with a transom high up, as the reference's.
  const step = (v1 - v0) / panes
  for (let i = 0; i <= panes; i++) {
    const v = v0 + i * step
    r.span(g, f.frame, u + 0.01, u + 0.07, sill, H + 0.08, Math.max(v0, v - 0.025), Math.min(v1, v + 0.025))
  }
  r.span(g, f.frame, u + 0.01, u + 0.07, transom, transom + 0.05, v0, v1)
  r.span(g, f.frame, u + 0.01, u + 0.07, sill, sill + 0.04, v0, v1)

  // The curtain pocket, and the sheers drawn back to both ends of the glass.
  const pu = u - 0.26
  r.plate(g, rectPts(pu, u + 0.02, v0, v1), [], H + 0.1, f.ceiling)
  r.span(g, f.plaster, pu - 0.04, pu, H - 0.002, H + 0.1, v0, v1)
  r.span(g, f.brassSatin, pu + 0.08, pu + 0.1, H + 0.07, H + 0.09, v0, v1)
  // Sheers stack at the jambs, leaving the window wall open.
  r.drape(g, pu + 0.13, v0 + 0.04, v0 + 0.42, 0.01, H + 0.08, 7, 0.03, f.sheer)
  r.drape(g, pu + 0.13, v1 - 0.42, v1 - 0.04, 0.01, H + 0.08, 7, 0.03, f.sheer)
}

function lounge(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  // The bouclé lounge chair: a deep, round, low body with its back wrapping round into the arms.
  const ch = L.chair
  const ry = Math.atan2(-(ch.face[1] - ch.v), ch.face[0] - ch.u)
  const c = r.at(ch.u, ch.v, ry)
  const wrap = 2.05
  r.cyl(c, 0.34, 0.36, 0.03, f.d.stoneDark, 0, 0.015, 0, 36)
  r.cyl(c, 0.42, 0.40, 0.28, f.boucle, 0, 0.17, 0, 48)
  r.roll(c, 0, 0, 0.06, 0.38, 0.04, -PI, PI, f.boucle)
  r.solid(c, arcRing(0, 0, 0.27, 0.45, -wrap, wrap, 30), 0.26, 0.66, f.boucle, 0.06)
  r.roll(c, 0, 0, 0.64, 0.36, 0.09, -wrap, wrap, f.boucle)
  for (const s of [-1, 1]) r.sphere(c, 0.09, f.boucle, -0.36 * Math.cos(s * wrap), 0.64, 0.36 * Math.sin(s * wrap))
  r.cyl(c, 0.32, 0.33, 0.13, f.boucleDeep, 0.05, 0.37, 0, 40)
  r.roll(c, 0.05, 0, 0.43, 0.30, 0.045, -PI, PI, f.boucleDeep)

  // The travertine drum table beside it, a bowl and a book on it.
  const t = L.table
  r.cyl(g, t.r, t.r, t.h - 0.006, f.travertine, t.u, (t.h - 0.006) / 2, t.v, 40)
  r.cyl(g, t.r - 0.004, t.r - 0.004, 0.006, f.travertine, t.u, t.h - 0.003, t.v, 40)
  r.books(g, t.u - 0.04, t.v + 0.03, t.h, 1)
  lathe(g, 'bowl', [[0, 0], [0.04, 0], [0.075, 0.025], [0.09, 0.05], [0.084, 0.052], [0.068, 0.03], [0, 0.012]], f.stoneware, t.u + 0.05, t.h + 0.028, t.v - 0.02, 24)

  // The olive tree in its stone planter.
  const o = L.olive
  lathe(g, `planter${o.potR}`, [[0, 0], [o.potR * 0.72, 0], [o.potR * 0.9, o.potH * 0.25], [o.potR, o.potH * 0.7], [o.potR * 0.98, o.potH], [o.potR * 0.9, o.potH], [o.potR * 0.88, o.potH * 0.93], [0, o.potH * 0.93]], f.stone, o.u, 0, o.v, 36)
  r.cyl(g, o.potR * 0.86, o.potR * 0.86, 0.01, f.d.soil, o.u, o.potH * 0.94, o.v, 24)
  const rand = seeded(7)
  // Three slender, leaning stems, each in two kinked lengths, as a nursery olive is trained.
  const stems: [number, number, number][] = [[0.24, 0.6, 0.9], [-0.2, 2.6, 1.05], [0.08, 4.4, 1.15]]
  for (const [lean, az, len] of stems) {
    let pu = o.u
    let pv = o.v
    let py = o.potH - 0.02
    for (let k = 0; k < 2; k++) {
      const l = len * (k ? 0.45 : 0.55)
      const tilt = lean * (k ? 1.6 : 1)
      const du = Math.sin(tilt) * Math.cos(az) * l
      const dv = Math.sin(tilt) * Math.sin(az) * l
      const dy = Math.cos(tilt) * l
      const seg = r.cyl(g, k ? 0.014 : 0.02, k ? 0.02 : 0.028, l, f.bark, pu + du / 2, py + dy / 2, pv + dv / 2, 7)
      seg.rotation.set(Math.sin(tilt) * Math.sin(az), 0, -Math.sin(tilt) * Math.cos(az))
      pu += du
      pv += dv
      py += dy
    }
  }
  // The crown: dense sprays radiating from a rounded volume.
  const top = o.h
  const base = o.potH + 0.85
  for (let i = 0; i < 150; i++) {
    const a = rand() * PI * 2
    const t2 = Math.sqrt(rand())
    const yy = base + (top - base) * t2
    const rr = 0.58 * Math.sin(PI * (0.15 + 0.8 * t2)) * (0.45 + rand() * 0.55)
    spray(g, f, (i % 2) as 0 | 1, 0.3, 0.42, o.u + Math.cos(a) * rr, yy - 0.18, o.v + Math.sin(a) * rr, a + PI / 2 + (rand() - 0.5), 0.25 + rand() * 1.0)
  }
}

/* ---------- the entry: wardrobe and minibar ---------- */

/** The wardrobe run, in its own frame: x along the wall from 0 to len, the wall at z = 0. */
function wardrobe(r: Room, f: P, g: Object3D, len: number, depth: number, h: number, ceiling: number) {
  const front = depth
  const open: [number, number] = [len * 0.27, len * 0.62]
  r.span(g, f.oak, 0, len, 0.06, h, 0, front - 0.02)
  r.span(g, f.d.stoneDark, 0.02, len - 0.02, 0, 0.06, 0, front - 0.05)
  r.span(g, f.plaster, 0, len, h, ceiling, 0, front)
  // Fluted oak doors either side of a lit open section.
  const doors: [number, number][] = [[0, open[0]], [open[1], open[1] + (len - open[1]) / 2], [open[1] + (len - open[1]) / 2, len]]
  doors.forEach(([a, b], i) => {
    r.panel(g, f.fluted(b - a - 0.012), a + 0.006, b - 0.006, 0.065, h - 0.006, front - 0.022, front)
    const hu = i === 1 ? b - 0.05 : a + 0.05
    r.cyl(g, 0.008, 0.008, 0.5, f.brass, hu, 1.15, front + 0.025, 10)
    for (const y of [0.92, 1.38]) r.box(g, 0.012, 0.012, 0.025, f.brass, hu, y, front + 0.012)
  })
  // The open section: oak lining, warm light down both sides and under each shelf, as the
  // reference's lit dressing shelves.
  r.span(g, f.oak, open[0], open[1], 0.06, h, 0, 0.02)
  for (const u of [open[0] + 0.012, open[1] - 0.012]) r.span(g, f.led, u - 0.006, u + 0.006, 0.1, h - 0.04, 0.02, 0.05)
  for (const y of [0.42, 0.84, 2.02]) {
    r.span(g, f.oak, open[0], open[1], y, y + 0.025, 0.02, front - 0.03)
    r.span(g, f.led, open[0] + 0.02, open[1] - 0.02, y - 0.008, y, front - 0.08, front - 0.05)
  }
  // A hanging rail with two robes, folded linen and boxes on the shelves.
  const cu = (open[0] + open[1]) / 2
  const w = open[1] - open[0]
  r.cyl(g, 0.01, 0.01, w - 0.04, f.brass, cu, 1.92, 0.3, 10).rotation.z = PI / 2
  for (const du of [-0.14, 0.12].map((d) => d * Math.min(1, w / 0.8))) {
    r.box(g, 0.03, 0.05, 0.36, f.oak, cu + du, 1.88, 0.3)
    r.soft(g, 0.07, 0.9, 0.42, 0.04, f.linen, cu + du, 1.42, 0.3)
  }
  const q = w / 0.8
  for (let i = 0; i < 3; i++) r.soft(g, 0.32 * q, 0.06, 0.3, 0.02, i % 2 ? f.linenWarm : f.linen, cu - 0.16 * q, 0.475 + i * 0.062, 0.3)
  r.span(g, f.taupe, cu + 0.04 * q, cu + 0.34 * q, 0.445, 0.6, 0.12, 0.44)
  r.span(g, f.boucle, cu - 0.3 * q, cu - 0.02 * q, 0.865, 1.0, 0.1, 0.45)
  r.span(g, f.taupeDeep, cu + 0.04 * q, cu + 0.32 * q, 2.045, 2.2, 0.1, 0.45)
  r.span(g, f.d.steel, cu + 0.06 * q, cu + 0.32 * q, 0.87, 1.08, 0.08, 0.42)
}

/** The minibar cabinet with its tea tray and a back-lit mirror over it, in its own frame. */
function minibar(r: Room, f: P, g: Object3D, len: number, depth: number) {
  r.span(g, f.d.stoneDark, 0.03, len - 0.03, 0, 0.06, 0, depth - 0.04)
  r.span(g, f.oak, 0, len, 0.06, 0.84, 0, depth)
  r.panel(g, f.fluted(len - 0.02), 0.01, len - 0.01, 0.08, 0.82, depth, depth + 0.02)
  r.span(g, f.travertine, -0.01, len + 0.01, 0.84, 0.87, 0, depth + 0.03)
  r.box(g, 0.2, 0.012, 0.018, f.brass, len / 2, 0.74, depth + 0.03)
  const tz = depth - 0.2
  r.span(g, f.oak, len - 0.46, len - 0.06, 0.87, 0.89, tz - 0.14, tz + 0.14)
  r.cyl(g, 0.055, 0.065, 0.17, f.satin, len - 0.16, 0.975, tz, 18)
  for (const o of [-0.06, 0.06]) r.cyl(g, 0.032, 0.027, 0.09, f.screen, len - 0.36, 0.935, tz + o, 14)
  r.span(g, f.led, 0.06, len - 0.06, 1.18, 2.02, 0.004, 0.012)
  r.span(g, f.mirror, 0.09, len - 0.09, 1.21, 1.99, 0.012, 0.03)
  buildMiniFridge(r, g, { body: f.d.steel, bezel: f.d.stoneDark, door: f.d.stoneDark, handle: f.brass }, {
    u: 0.25, v: 0.01, width: 0.42, height: 0.68, depth: depth - 0.02, y: 0.08,
  })
}

function entry(r: Room, f: P, L: PremiumLayout) {
  const w = L.wardrobe
  const a = frame(r, w.at[0], w.at[1], w.rot)
  wardrobe(a.r, f, a.g, w.len, w.depth, w.h, L.S.entryCeiling)
  const m = L.minibar
  const b = frame(r, m.at[0], m.at[1], m.rot)
  minibar(b.r, f, b.g, m.len, m.depth)
}

/* ---------- the bathroom, in its own frame ---------- */

/**
 * x runs along the bathroom from the corridor wall (0 → bw), z from the wall with the door in it
 * (0 → bd). The shower takes the far end, the vanity the wall opposite the door, the WC the
 * corridor wall. A room whose bathroom door is on its v1 side builds this mirrored.
 */
function bathroom(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  const B = bathPlan(L)
  const { bw, bd } = B
  const H = L.S.bathCeiling
  const c = 0.02
  const t = L.wallT
  const d = B.door
  const sx0 = B.shower.x0

  // Floor: large-format stone; the shower a step down in a smaller tile, a brass linear drain.
  r.span(g, f.bathTile, 0, sx0, -0.02, 0, 0, bd)
  r.span(g, f.showerTile, sx0, bw, -0.03, -0.012, 0, bd)
  r.span(g, f.brassSatin, bw - 0.1, bw - 0.05, -0.012, -0.006, 0.08, bd - 0.08)
  // Walls clad full height, round the door on its own wall.
  r.span(g, f.bathTile, 0, c, 0, H, 0, bd)
  r.span(g, f.bathTile, bw - c, bw, 0, H, 0, bd)
  r.span(g, f.bathTile, 0, bw, 0, H, bd - c, bd)
  r.span(g, f.bathTile, 0, d.x0, 0, H, 0, c)
  r.span(g, f.bathTile, d.x1, bw, 0, H, 0, c)
  r.span(g, f.bathTile, d.x0, d.x1, d.h, H, 0, c)
  // Ceiling, downlights and a lit slot over the shower.
  r.plate(g, rectPts(0, bw, 0, bd), [], H, f.ceiling)
  for (const [x, z] of [[0.55, 0.55], [0.85, bd - 0.8], [bw - 0.55, 0.5]]) downlight(r, f, g, x, z, H)
  r.span(g, f.led, sx0 + 0.14, bw - 0.14, H - 0.012, H - 0.002, bd - 0.16, bd - 0.1)

  // The door: oak linings through the wall, the leaf standing open into the bathroom.
  for (const x of [d.x0 - 0.03, d.x1]) r.span(g, f.oak, x, x + 0.03, 0, d.h + 0.03, -t - 0.012, 0.012)
  r.span(g, f.oak, d.x0 - 0.03, d.x1 + 0.03, d.h, d.h + 0.03, -t - 0.012, 0.012)
  const leaf = r.at(d.x1, 0.01, -PI / 2 - 0.38)
  const lw = d.x1 - d.x0 - 0.01
  r.box(leaf, lw, d.h - 0.01, 0.04, f.oak, lw / 2, (d.h - 0.01) / 2, 0)
  r.box(leaf, 0.12, 0.02, 0.05, f.brass, lw - 0.1, 1.02, 0.03)

  // The shower: one fixed frameless screen in brass channel, a stay to the far wall, a square
  // rain head on a ceiling arm, a thermostatic mixer and a hand shower on the far wall, a lit niche.
  const s = B.screen
  r.span(g, f.screen, s.x - 0.005, s.x + 0.005, 0.012, s.h, s.z0, bd - c)
  r.span(g, f.brassSatin, s.x - 0.014, s.x + 0.014, 0, 0.024, s.z0, bd - c)
  r.span(g, f.brass, s.x - 0.008, s.x + 0.008, s.h - 0.01, s.h, s.z0, bd - c)
  r.span(g, f.brass, s.x - 0.015, s.x + 0.015, 0.012, s.h, s.z0 - 0.012, s.z0 + 0.004)
  r.cyl(g, 0.008, 0.008, bw - c - s.x, f.brass, (s.x + bw - c) / 2, s.h - 0.03, s.z0 + 0.25, 8).rotation.z = PI / 2
  const ro = B.rose
  r.span(g, f.brass, ro.x - ro.s / 2, ro.x + ro.s / 2, H - 0.13, H - 0.11, ro.z - ro.s / 2, ro.z + ro.s / 2)
  r.cyl(g, 0.012, 0.012, 0.11, f.brass, ro.x, H - 0.055, ro.z, 10)
  r.cyl(g, 0.035, 0.035, 0.008, f.brass, ro.x, H - 0.004, ro.z, 16)
  const wx = bw - c
  r.span(g, f.brass, wx - 0.012, wx, 0.98, 1.22, ro.z - 0.07, ro.z + 0.07)
  for (const y of [1.04, 1.16]) r.cyl(g, 0.024, 0.024, 0.04, f.brass, wx - 0.03, y, ro.z, 14).rotation.z = PI / 2
  r.cyl(g, 0.01, 0.01, 0.62, f.brass, wx - 0.03, 1.55, ro.z - 0.25, 8)
  r.cyl(g, 0.02, 0.026, 0.15, f.brass, wx - 0.06, 1.78, ro.z - 0.25, 12).rotation.z = 0.5
  const nx0 = sx0 + 0.28
  const nx1 = bw - 0.18
  const wall = bd - c
  r.span(g, f.showerTile, nx0, nx1, 1.05, 1.42, wall - 0.002, wall + 0.001)
  r.span(g, f.led, nx0, nx1, 1.4, 1.415, wall - 0.08, wall - 0.002)
  r.span(g, f.travertine, nx0 - 0.01, nx1 + 0.01, 1.03, 1.05, wall - 0.1, wall)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.026, 0.028, 0.15 + i * 0.02, f.ceramicWhite, nx0 + 0.1 + i * 0.11, 1.05 + 0.08 + i * 0.01, wall - 0.05, 12)

  // The vanity: floating rift oak with a travertine top, a stone vessel basin and a tall brass
  // mixer, a warm line under it, and a back-lit mirror over it.
  const v = B.vanity
  const vf = wall - v.depth
  r.span(g, f.oak, v.x0, v.x1, v.body, v.top - 0.03, vf, wall)
  const mid = (v.x0 + v.x1) / 2
  for (const [a, z] of [[v.x0, mid], [mid, v.x1]]) {
    r.span(g, f.oak, a + 0.006, z - 0.006, v.body + 0.006, v.top - 0.036, vf - 0.008, vf)
    r.span(g, f.d.stoneDark, a + 0.03, z - 0.03, v.top - 0.06, v.top - 0.048, vf - 0.009, vf - 0.002)
  }
  r.span(g, f.travertine, v.x0 - 0.01, v.x1 + 0.01, v.top - 0.03, v.top, vf - 0.015, wall)
  r.span(g, f.led, v.x0 + 0.05, v.x1 - 0.05, v.body - 0.014, v.body - 0.004, vf + 0.04, wall - 0.04)
  const bx = mid
  const bz = vf + 0.26
  lathe(g, 'basin', [[0, 0.005], [0.12, 0], [0.19, 0.03], [0.215, 0.09], [0.21, 0.12], [0.195, 0.12], [0.185, 0.04], [0.11, 0.022], [0, 0.026]], f.ceramicWhite, bx, v.top, bz, 40)
  r.cyl(g, 0.017, 0.02, 0.32, f.brass, bx, v.top + 0.16, wall - 0.06, 14)
  r.cyl(g, 0.013, 0.013, 0.16, f.brass, bx, v.top + 0.31, wall - 0.13, 10).rotation.x = PI / 2
  r.cyl(g, 0.016, 0.016, 0.1, f.brass, bx + 0.12, v.top + 0.05, wall - 0.06, 10)
  const m = B.mirror
  r.span(g, f.led, m.x0 - 0.03, m.x1 + 0.03, m.y0 - 0.03, m.y1 + 0.03, wall - 0.008, wall)
  r.span(g, f.mirror, m.x0, m.x1, m.y0, m.y1, wall - 0.03, wall - 0.008)
  r.span(g, f.brassSatin, m.x0 - 0.006, m.x1 + 0.006, m.y0 - 0.006, m.y0, wall - 0.032, wall - 0.008)
  // Dressed: an amenity tray, folded hand towels, a small olive in a pot.
  r.span(g, f.oak, v.x0 + 0.06, v.x0 + 0.32, v.top, v.top + 0.015, wall - 0.2, wall - 0.04)
  for (let i = 0; i < 3; i++) r.cyl(g, 0.019, 0.021, 0.09 + i * 0.015, f.ceramicWhite, v.x0 + 0.11 + i * 0.07, v.top + 0.06 + i * 0.007, wall - 0.12, 10)
  for (let i = 0; i < 2; i++) r.soft(g, 0.2, 0.05, 0.16, 0.02, f.linen, v.x1 - 0.17, v.top + 0.026 + i * 0.05, wall - 0.14)
  lathe(g, 'pot', [[0, 0], [0.05, 0], [0.065, 0.05], [0.062, 0.1], [0.055, 0.11], [0, 0.11]], f.stoneware, v.x1 - 0.45, v.top, wall - 0.1, 20)
  for (let k = 0; k < 5; k++) spray(g, f, (k % 2) as 0 | 1, 0.12, 0.2, v.x1 - 0.45, v.top + 0.1, wall - 0.1, k * 1.25, 0.4 + (k % 2) * 0.3)

  // The WC: wall-hung on a stone-topped duct against the corridor wall, a brass flush plate.
  const wc = B.wc
  const dx = c + 0.16
  r.span(g, f.bathTile, c, dx, 0, 1.08, wc.z - 0.4, wc.z + 0.4)
  r.span(g, f.travertine, c, dx + 0.02, 1.08, 1.11, wc.z - 0.41, wc.z + 0.41)
  r.span(g, f.brass, dx, dx + 0.006, 0.9, 1.02, wc.z - 0.11, wc.z + 0.11)
  const pan = r.at(dx + wc.depth / 2, wc.z, 0)
  r.soft(pan, wc.depth, 0.3, wc.w, 0.13, f.ceramicWhite, 0, wc.seat - 0.16, 0)
  r.soft(pan, wc.depth - 0.03, 0.026, wc.w - 0.01, 0.012, f.ceramicWhite, 0.01, wc.seat + 0.006, 0)
  r.soft(pan, wc.depth - 0.05, 0.022, wc.w - 0.03, 0.01, f.ceramicWhite, 0.015, wc.seat + 0.034, 0)
  // Paper holder on the door wall, beside the pan.
  r.span(g, f.brass, dx + 0.3, dx + 0.32, 0.66, 0.72, c, c + 0.04)
  r.cyl(g, 0.055, 0.055, 0.1, f.linen, dx + 0.36, 0.69, c + 0.07, 16).rotation.z = PI / 2

  // A heated brass towel ladder on the corridor wall, two towels over it; robe hooks; a mat.
  const tw = B.towel
  const tx = c + 0.05
  for (const z of [tw.z0, tw.z1]) r.cyl(g, 0.011, 0.011, tw.y1 - tw.y0, f.brass, tx, (tw.y0 + tw.y1) / 2, z, 10)
  for (let i = 0; i < 5; i++) {
    const y = tw.y0 + 0.05 + (i * (tw.y1 - tw.y0 - 0.1)) / 4
    r.cyl(g, 0.01, 0.01, tw.z1 - tw.z0, f.brass, tx, y, (tw.z0 + tw.z1) / 2, 10).rotation.x = PI / 2
  }
  const tz = (tw.z0 + tw.z1) / 2
  const tl = tw.z1 - tw.z0
  r.soft(g, 0.06, 0.5, tl * 0.7, 0.02, f.linen, tx + 0.01, tw.y1 - 0.28, tz - 0.04)
  r.soft(g, 0.06, 0.36, tl * 0.63, 0.02, f.linenWarm, tx + 0.045, tw.y1 - 0.48, tz + 0.03)
  for (const x of [d.x1 + 0.25, d.x1 + 0.4]) r.box(g, 0.022, 0.07, 0.05, f.brass, x, 1.72, c + 0.025)
  r.soft(g, 0.5, 0.02, 0.62, 0.008, f.linen, sx0 - 0.32, 0.01, 0.42)
}

/** Builds a whole room into `g`, to the given layout. */
export function buildPremiumRoom(r: Room, f: P, g: Object3D, L: PremiumLayout) {
  shell(r, f, g, L)
  buildWallTv(r, g, f.frame, f.d.stoneDark, {
    axis: 'v', at: L.S.v0, center: L.uc, y: 1.55, width: 1.35, height: 0.76,
  })
  featureWall(r, f, g, L)
  bed(r, f, g, L)
  windowWall(r, f, g, L)
  lounge(r, f, g, L)
  entry(r, f, L)
  const b = L.bath
  const bf = b.doorSide === 'v0' ? frame(r, b.u0, b.v0, 0) : frame(r, b.u0, b.v1, 0, true)
  bathroom(bf.r, f, bf.g, L)
}
