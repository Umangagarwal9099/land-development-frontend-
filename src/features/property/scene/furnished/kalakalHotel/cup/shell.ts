import { BufferGeometry, Float32BufferAttribute, Mesh, Vector3, type Material, type Object3D } from 'three'
import type { Area } from '../ground/interact'
import type { CupFinishes } from './finishes'
import {
  CEIL, circle, CX, CZ, DOOR, FL, FL1, glassIn, P, R1, RG, sector, SILL, SOFFIT, TAU, TOP, VOID, WALL,
} from './plan'

/*
 * The café's shell inside the cup: what the exterior never built because nobody was meant to stand
 * in it. The floors (terrazzo below, oak above, the upper one carrying the stair's opening), the
 * ground floor's ceiling of radial oak slats round a lit drum, the upper floor's ribbed timber
 * ceiling round a lit oculus; linings on the solid back and the upper floor's sill wall; an inner
 * face to the cup's glass (whose own face looks only outwards, so from inside the street would
 * otherwise show with no glass in front of it); and bronze fins where glass meets the back.
 */

const PI = Math.PI

/**
 * A wall on the circle: from angle a0 to a1, radius r0 at y0 to r1 at y1 (a cone, so it follows
 * the cup's taper), facing the axis (`inward`) or away from it. UVs in metres: round, then up.
 */
export function ring(p: Object3D, mat: Material, a0: number, a1: number, r0: number, r1: number, y0: number, y1: number, inward = true, step = 0.15) {
  const rm = (r0 + r1) / 2
  const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * rm) / step))
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const slope = (r0 - r1) / Math.max(1e-6, y1 - y0)
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    const b = a0 + ((a1 - a0) * (i + 1)) / n
    const v = (ang: number, r: number, y: number) => [CX + r * Math.sin(ang), y, CZ + r * Math.cos(ang)]
    const quad = [v(a, r0, y0), v(b, r0, y0), v(b, r1, y1), v(a, r0, y0), v(b, r1, y1), v(a, r1, y1)]
    const us = [(a - a0) * rm, (b - a0) * rm, (b - a0) * rm, (a - a0) * rm, (b - a0) * rm, (a - a0) * rm]
    const vs = [y0, y0, y1, y0, y1, y1]
    // Wind so the front faces where it should: outward winding is a, b, b-up; inward the reverse.
    const order = inward ? [0, 2, 1, 3, 5, 4] : [0, 1, 2, 3, 4, 5]
    for (const k of order) {
      const q = quad[k]
      pos.push(q[0], q[1], q[2])
      const ang = k === 0 || k === 3 || k === 5 ? a : b
      const nn = new Vector3(Math.sin(ang), slope, Math.cos(ang)).normalize().multiplyScalar(inward ? -1 : 1)
      nor.push(nn.x, nn.y, nn.z)
      uv.push(us[k], vs[k])
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  const m = new Mesh(geo, mat)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

/**
 * A surface swept along a path of n + 1 stations, each giving two points (a section's two edges):
 * a stringer's face, a balustrade's glass, the stair's underside. `facing` says which way its
 * front should point at the first station (it is flipped to suit), and UVs run in metres.
 */
export function sweep(p: Object3D, mat: Material, n: number, at: (i: number) => [Vector3, Vector3], facing: Vector3) {
  const pos: number[] = []
  const uv: number[] = []
  let run = 0
  let prev = at(0)
  const across = prev[0].distanceTo(prev[1])
  for (let i = 1; i <= n; i++) {
    const cur = at(i)
    const len = prev[0].distanceTo(cur[0])
    const u0 = run
    const u1 = run + len
    run = u1
    const q = [prev[0], cur[0], cur[1], prev[0], cur[1], prev[1]]
    const qu = [[u0, 0], [u1, 0], [u1, across], [u0, 0], [u1, across], [u0, across]]
    for (let k = 0; k < 6; k++) {
      pos.push(q[k].x, q[k].y, q[k].z)
      uv.push(qu[k][0], qu[k][1])
    }
    prev = cur
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  // Flip the winding if the first face looks the wrong way.
  const n0 = new Vector3(geo.attributes.normal.getX(0), geo.attributes.normal.getY(0), geo.attributes.normal.getZ(0))
  if (n0.dot(facing) < 0) {
    const a = geo.attributes.position.array as Float32Array
    const t = geo.attributes.uv.array as Float32Array
    for (let i = 0; i < a.length; i += 9) {
      for (let c = 0; c < 3; c++) [a[i + 3 + c], a[i + 6 + c]] = [a[i + 6 + c], a[i + 3 + c]]
    }
    for (let i = 0; i < t.length; i += 6) for (let c = 0; c < 2; c++) [t[i + 2 + c], t[i + 4 + c]] = [t[i + 4 + c], t[i + 2 + c]]
    geo.computeVertexNormals()
  }
  const m = new Mesh(geo, mat)
  m.castShadow = false
  m.receiveShadow = true
  p.add(m)
  return m
}

/** A flat ring sector at height y, facing up or down: a sill, a cove's lip, a plate's edge. */
export function flatRing(a: Area, p: Object3D, mat: Material, r0: number, r1: number, a0: number, a1: number, y: number, up: boolean) {
  return a.h.plate(p, sector(r0, r1, a0, a1), [], y, mat, up)
}

/** A fin standing on a radial line at angle a, from r0 to r1, y0 to y1, `w` thick. */
export function radialFin(a: Area, p: Object3D, mat: Material, ang: number, r0: number, r1: number, y0: number, y1: number, w: number) {
  const [x, z] = P(ang, (r0 + r1) / 2)
  const g = a.h.at(x, z, ang - PI / 2, 0)
  p.add(g)
  return a.h.span(g, mat, -(r1 - r0) / 2, (r1 - r0) / 2, y0, y1, -w / 2, w / 2)
}

/** The glass's inner face, everywhere the cup is glazed between heights y0 and y1 (skipping the doors' chord below their head). */
function innerGlass(p: Object3D, mat: Material, y0: number, y1: number, doorHead?: number) {
  const from = WALL.a1 - TAU
  const to = WALL.a0
  const r = (y: number) => glassIn(y) - 0.005
  if (doorHead === undefined) {
    ring(p, mat, from, to, r(y0), r(y1), y0, y1, true, 0.25)
    return
  }
  ring(p, mat, from, -DOOR.half, r(y0), r(y1), y0, y1, true, 0.25)
  ring(p, mat, DOOR.half, to, r(y0), r(y1), y0, y1, true, 0.25)
  ring(p, mat, -DOOR.half, DOOR.half, r(doorHead), r(y1), doorHead, y1, true, 0.25)
}

/**
 * The floors, ceilings, linings and inner glass of both floors, and the slab between them with
 * the stair's opening. `g` is the ground floor's area, `u` the upper's.
 */
export function buildCupShell(g: Area, u: Area, cf: CupFinishes) {
  const { f, x } = g
  /* ---------- the ground floor ---------- */
  const rf = glassIn(FL) + 0.02
  g.h.plate(g.g, circle(rf), [], FL, cf.terrazzo, true)
  // A slab under it, so nothing shows beneath the finish from a low eye.
  g.h.solid(g.g, circle(rf - 0.01, 64), FL - 0.16, FL - 0.002, f.travertine, 0.004)
  // The entrance well inside the doors: coir in a bronze frame, flush with the terrazzo.
  const [mx, mz] = P(0, 4.0)
  g.h.span(g.g, cf.coir, mx - 1.0, mx + 1.0, FL - 0.004, FL + 0.003, mz - 0.55, mz + 0.42)
  for (const [x0, x1, z0, z1] of [[mx - 1.02, mx + 1.02, mz - 0.57, mz - 0.55], [mx - 1.02, mx - 1.0, mz - 0.57, mz + 0.42], [mx + 1.0, mx + 1.02, mz - 0.57, mz + 0.42]])
    g.h.span(g.g, f.brass, x0, x1, FL - 0.004, FL + 0.004, z0, z1)

  // The solid back's linings: the bar's green tile behind the back bar, oak slats beyond.
  ring(g.g, cf.greenTile, WALL.a0, 3.42, RG, RG, FL + 0.9, CEIL, true)
  ring(g.g, f.plaster, WALL.a0, 3.42, RG, RG, FL, FL + 0.9, true)
  ring(g.g, cf.blackSteel, 3.42, WALL.a1, RG + 0.02, RG + 0.02, FL, CEIL, true)
  for (let ang = 3.45; ang < WALL.a1 - 0.01; ang += 0.09 / RG) radialFin(g, g.g, cf.oak, ang, RG - 0.05, RG + 0.01, FL + 0.1, CEIL - 0.02, 0.045)
  // A bronze fin where glass meets the back, each side, full height.
  for (const ang of [WALL.a0, WALL.a1]) radialFin(g, g.g, f.bronze, ang, RG - 0.04, 4.86, FL, CEIL, 0.09)
  innerGlass(g.g, x.glassPartition, FL, CEIL, 2.75)
  // The skirting round the glass: a bronze kick 100 mm high.
  ring(g.g, f.bronze, WALL.a1 - TAU, -DOOR.half - 0.02, glassIn(FL) - 0.02, glassIn(FL) - 0.02, FL, FL + 0.1, true, 0.25)
  ring(g.g, f.bronze, DOOR.half + 0.02, WALL.a0, glassIn(FL) - 0.02, glassIn(FL) - 0.02, FL, FL + 0.1, true, 0.25)

  // The ceiling: plaster with a lit drum over the middle, radial oak slats round it, the stair's
  // opening cut through. Its edge meets the glass.
  const rc = glassIn(CEIL) - 0.005
  const hole = sector(VOID.r0, rc - 0.03, VOID.a0, VOID.a1)
  const drum = circle(2.2, 72)
  g.h.plate(g.g, circle(rc), [hole, drum], CEIL, f.soffit)
  g.h.ribbon(g.g, drum, CEIL, CEIL + 0.14, g.lit.led)
  // The drum's crown: warm plaster a hand's depth up, out of the slab's shadow, so it reads as a
  // soft lit dome over the room rather than a hot spot on the slab.
  g.h.plate(g.g, drum, [], CEIL + 0.13, cf.soffit).receiveShadow = false
  g.h.plate(g.g, circle(2.24, 72), [], CEIL + 0.14, f.soffitField)
  g.h.ring(g.g, CX, CZ, CEIL - 0.012, 2.2, 0.012, f.bronze, 96)
  for (let ang = 0; ang < TAU; ang += (2.5 * PI) / 180) {
    const inVoid = ang > VOID.a0 - 0.03 && ang < VOID.a1 + 0.02
    radialFin(g, g.g, cf.oak, ang, inVoid ? 2.28 : 2.28, inVoid ? VOID.r0 - 0.02 : rc - 0.02, CEIL - 0.07, CEIL - 0.005, 0.035)
  }
  // The opening's edge, from the ceiling up to the upper floor, in oak; the sleeve lined behind it.
  ring(u.g, cf.oak, VOID.a0, VOID.a1, VOID.r0, VOID.r0, CEIL, FL1, false)
  radialFin(g, u.g, cf.oak, VOID.a0, VOID.r0, R1, CEIL, FL1, 0.02)
  radialFin(g, u.g, cf.oak, VOID.a1, VOID.r0, R1, CEIL, FL1 - 0.03, 0.02)
  ring(u.g, f.plaster, VOID.a0 - 0.02, VOID.a1 + 0.02, R1, R1, SOFFIT - 0.15, SILL, true)

  // The slab between the floors: its underside casts the sun's shadow when a room view cuts the
  // cup above it (nothing inside casts one, for the frame rate).
  const slabUnder = u.h.plate(u.g, circle(rf + 0.1), [sector(VOID.r0, rf + 0.05, VOID.a0, VOID.a1)], SOFFIT, f.ceiling)
  slabUnder.castShadow = true

  /* ---------- the upper floor ---------- */
  u.h.plate(u.g, circle(R1 + 0.02), [sector(VOID.r0, R1 - 0.005, VOID.a0, VOID.a1)], FL1, cf.planks, true)
  // The sill wall: oak-panelled to the sill, a stone ledge on it at the glass.
  ring(u.g, cf.oak, VOID.a1, VOID.a0 + TAU, R1, R1, FL1, SILL, true)
  ring(u.g, cf.blackSteel, VOID.a1, VOID.a0 + TAU, R1 - 0.002, R1 - 0.002, FL1, FL1 + 0.08, true)
  flatRing(u, u.g, f.stoneTop, R1 - 0.08, glassIn(SILL) + 0.02, WALL.a1 - TAU, WALL.a0, SILL, true)
  ring(u.g, f.stoneTop, WALL.a1 - TAU, WALL.a0, R1 - 0.08, R1 - 0.08, SILL - 0.04, SILL, true)
  // The solid back above the sill: deep green plaster to the ceiling (the feature wall stands before most of it).
  ring(u.g, cf.greenPlaster, WALL.a0, WALL.a1, R1, glassIn(TOP) - 0.02, SILL, TOP, true)
  for (const ang of [WALL.a0, WALL.a1]) radialFin(u, u.g, f.bronze, ang, R1 - 0.05, glassIn(TOP) + 0.1, FL1, TOP, 0.09)
  innerGlass(u.g, x.glassPartition, SILL, TOP)

  // The ceiling: timber ribs radiating from a lit oculus, plaster between.
  const rt = glassIn(TOP) - 0.005
  const oculus = circle(1.35, 72)
  u.h.plate(u.g, circle(rt), [oculus], TOP, f.soffit)
  u.h.ribbon(u.g, oculus, TOP, TOP + 0.22, u.lit.led)
  u.h.plate(u.g, circle(1.4, 72), [], TOP + 0.22, f.soffitField)
  u.h.ring(u.g, CX, CZ, TOP - 0.015, 1.35, 0.02, f.brass, 96)
  for (let ang = 0; ang < TAU; ang += (6 * PI) / 180) radialFin(u, u.g, f.walnut, ang, 1.42, rt - 0.03, TOP - 0.16, TOP - 0.004, 0.06)
  u.h.ring(u.g, CX, CZ, TOP - 0.17, 3.3, 0.018, f.bronze, 128)
}
