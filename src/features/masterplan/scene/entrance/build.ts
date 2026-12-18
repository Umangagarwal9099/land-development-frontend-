import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { crown, join, limb, solid, treeMaterial } from '../../../../stage/outdoor/trees'
import { rng } from '../../../property/scene/furnished/textures'
import { cabinInterior, finishes, gateTexture, letters } from './paints'

/*
 * Kallakal's main gate, from the architect's render. A laterite security tower stands on the
 * avenue's centre line between two 6 m openings closed by laser-cut black steel sliding gates;
 * laterite piers with black fins and grey concrete wings close the sides. Over it all, a 23 m
 * hipped roof in dark slate on a timber-slat soffit with downlights, the red TERRANOVA letters
 * standing on its front slope. The tower's front: a terracotta jaali carrying the brass
 * "Terranova Infra LLP", the cabin's window beneath, sconces either side. Before it, a granite-sett
 * forecourt with a fountain in a planter of pink flowers, clipped hedges along both sides with
 * ground lights, a golden-shower tree on one side and a jacaranda on the other.
 *
 * Model frame: x across the avenue, +z out towards the road (the render's viewpoint), y up; the
 * gate line is z = 0. Static parts are merged, one mesh per material: about 25 draw calls.
 */

/** Soffit height, the fascia over it, and the roof (half-width, front and back eaves, pitch). */
const EAVE = 5.0
const FASCIA = 0.35
const ROOF = { x: 11.7, front: 3.2, back: -4.2, pitch: (22 * Math.PI) / 180 }
/** The tower (half-width, back, front face of its jambs). */
const TOWER = { x: 1.75, back: -2.6, front: 1.6 }
/** Each opening runs from the tower to the pier. */
const PIER = 7.75
const GATE_H = 2.15
/** Paving: across, and from inside the gate out to the road. */
const PAVE = { x: 10.6, z0: -6, z1: 12 }

/** The footprint, for the plan's amenity polygon: local z from the roof's back to the forecourt's front. */
export const ENTRANCE_FOOTPRINT = { x: 11.8, z0: ROOF.back, z1: PAVE.z1 }

/** Static geometry gathered by material, merged at the end. */
class Parts {
  private by = new Map<Material, BufferGeometry[]>()
  private flags = new Map<Material, { cast: boolean }>()

  /** Adds a geometry; `metric` replaces its UVs with metres on its faces' planes. */
  add(geo: BufferGeometry, mat: Material, metric = true, cast = true) {
    let g = geo.index ? geo.toNonIndexed() : geo
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name)
    if (!g.getAttribute('normal')) g.computeVertexNormals()
    if (metric) metricUV(g)
    let list = this.by.get(mat)
    if (!list) this.by.set(mat, (list = []))
    list.push(g)
    if (!this.flags.has(mat)) this.flags.set(mat, { cast })
    return g
  }

  box(mat: Material, [x0, x1]: [number, number], [y0, y1]: [number, number], [z0, z1]: [number, number], cast = true) {
    const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0)
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    return this.add(g, mat, true, cast)
  }

  /** Mirrored across the tower's centre line, for the symmetrical sides. */
  boxPair(mat: Material, [x0, x1]: [number, number], y: [number, number], z: [number, number], cast = true) {
    this.box(mat, [x0, x1], y, z, cast)
    this.box(mat, [-x1, -x0], y, z, cast)
  }

  /** A round bar from `a` to `b`. */
  bar(mat: Material, a: Vector3, b: Vector3, r: number, segments = 8) {
    const dir = b.clone().sub(a)
    const g = new CylinderGeometry(r, r, dir.length(), segments)
    g.translate(0, dir.length() / 2, 0)
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()))
    g.translate(a.x, a.y, a.z)
    return this.add(g, mat)
  }

  build(root: Group) {
    for (const [mat, list] of this.by) {
      const merged = mergeGeometries(list)
      list.forEach((g) => g.dispose())
      if (!merged) continue
      merged.computeBoundingSphere()
      const mesh = new Mesh(merged, mat)
      mesh.castShadow = this.flags.get(mat)!.cast
      mesh.receiveShadow = true
      root.add(mesh)
    }
  }
}

/** UVs in metres on each face's dominant plane, so tiled finishes come out at true scale. */
function metricUV(g: BufferGeometry) {
  const pos = g.getAttribute('position')
  const nor = g.getAttribute('normal')
  const uv = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i))
    const ny = Math.abs(nor.getY(i))
    const nz = Math.abs(nor.getZ(i))
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    if (ny >= nx && ny >= nz) uv.set([x, z], i * 2)
    else if (nx >= nz) uv.set([z, y], i * 2)
    else uv.set([x, y], i * 2)
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2))
}

/** Triangles with given UVs, flat-shaded. */
function triangles(points: [Vector3, [number, number]][]) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(points.flatMap(([p]) => [p.x, p.y, p.z])), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(points.flatMap(([, uv]) => uv)), 2))
  g.computeVertexNormals()
  return g
}

function materials() {
  const lat = finishes.laterite()
  const setts = finishes.setts()
  return {
    laterite: new MeshStandardMaterial({ map: lat, bumpMap: lat, bumpScale: 2.5, roughness: 0.93 }),
    shingles: new MeshStandardMaterial({ map: finishes.shingles(), bumpMap: finishes.shingles(), bumpScale: 1.5, roughness: 0.78, metalness: 0.05 }),
    fascia: new MeshStandardMaterial({ color: '#2e2f32', roughness: 0.55, metalness: 0.2 }),
    timber: new MeshStandardMaterial({ map: finishes.timber(), roughness: 0.6 }),
    steel: new MeshStandardMaterial({ color: '#151515', roughness: 0.42, metalness: 0.55 }),
    gate: new MeshStandardMaterial({ map: gateTexture(PIER - TOWER.x, GATE_H), alphaTest: 0.5, side: DoubleSide, roughness: 0.45, metalness: 0.5 }),
    setts: new MeshStandardMaterial({ map: setts, bumpMap: setts, bumpScale: 2, roughness: 0.88 }),
    concrete: new MeshStandardMaterial({ map: finishes.concrete(), roughness: 0.9 }),
    kerb: new MeshStandardMaterial({ color: '#c9c6bd', roughness: 0.85 }),
    granite: new MeshStandardMaterial({ color: '#19191b', roughness: 0.22, metalness: 0.1 }),
    soil: new MeshStandardMaterial({ color: '#3a2a1c', roughness: 1 }),
    water: new MeshStandardMaterial({ color: '#173b45', roughness: 0.04, metalness: 0.35, envMapIntensity: 1.4 }),
    spray: new MeshStandardMaterial({ color: '#ffffff', emissive: '#d8ecf2', emissiveIntensity: 0.35, transparent: true, opacity: 0.5, roughness: 0.15, depthWrite: false }),
    glow: new MeshStandardMaterial({ color: '#fff1d6', emissive: '#ffd9a0', emissiveIntensity: 2.4 }),
    glass: new MeshStandardMaterial({ color: '#1b2226', roughness: 0.04, metalness: 0.85, transparent: true, opacity: 0.3, depthWrite: false }),
    cabin: new MeshBasicMaterial({ map: cabinInterior() }),
    shadow: new MeshStandardMaterial({ color: '#2a120a', roughness: 1 }),
    jaali: new MeshStandardMaterial({ map: finishes.jaali(), alphaTest: 0.5, side: DoubleSide, roughness: 0.9 }),
  }
}

type Mats = ReturnType<typeof materials>

let built: Group | null = null

/** The gate, built once and shared by every view of the plan. */
export function buildEntrance(): Group {
  if (built) return built
  const root = new Group()
  root.name = 'kallakal_entrance'
  const m = materials()
  const p = new Parts()
  structure(p, m)
  roof(p, m)
  tower(p, m, root)
  gates(p, m, root)
  forecourt(p, m)
  p.build(root)
  roofLetters(root)
  root.add(planting())
  built = root
  return root
}

/* ---------- piers, fins and wings ---------- */

function structure(p: Parts, m: Mats) {
  // The tower's laterite body, up into the soffit.
  p.box(m.laterite, [-TOWER.x, TOWER.x], [0, EAVE], [TOWER.back, 1.3])
  // Its jambs, framing the recessed front.
  p.boxPair(m.laterite, [1.25, TOWER.x], [0, EAVE], [1.3, TOWER.front])
  // The plinth under the window.
  p.box(m.laterite, [-1.25, 1.25], [0, 0.42], [1.3, TOWER.front - 0.08])
  // The piers at the openings' far ends.
  p.boxPair(m.laterite, [PIER, 9.2], [0, EAVE], [-0.9, 0.9])
  // Black fins between the piers.
  for (let i = 0; i < 6; i++) {
    const x = 9.28 + i * 0.11
    p.boxPair(m.steel, [x, x + 0.04], [0, EAVE], [-0.55, 0.55])
  }
  // The outer piers, set back, and the grey concrete wings beyond.
  p.boxPair(m.laterite, [9.9, 11.0], [0, EAVE], [-1.9, 0.3])
  p.boxPair(m.concrete, [11.0, 11.5], [0, 4.3], [-2.4, -0.3])
  // Sconces: on the tower's jambs and the piers' fronts.
  for (const [x, z] of [
    [1.5, TOWER.front],
    [8.47, 0.9],
    [10.45, 0.3],
  ] as const)
    for (const s of [-1, 1]) sconce(p, m, s * x, 2.75, z)
}

/** A black cylinder wall light washing up and down. */
function sconce(p: Parts, m: Mats, x: number, y: number, z: number) {
  const body = new CylinderGeometry(0.055, 0.055, 0.46, 12)
  body.translate(x, y, z + 0.1)
  p.add(body, m.steel)
  p.box(m.steel, [x - 0.02, x + 0.02], [y - 0.05, y + 0.05], [z, z + 0.05])
  for (const e of [-1, 1]) {
    const lens = new CylinderGeometry(0.045, 0.045, 0.012, 12)
    lens.translate(x, y + e * 0.236, z + 0.1)
    p.add(lens, m.glow, true, false)
  }
}

/* ---------- roof ---------- */

function roof(p: Parts, m: Mats) {
  const { x: A, front: zf, back: zb, pitch } = ROOF
  const y0 = EAVE + FASCIA
  const half = (zf - zb) / 2
  const zc = (zf + zb) / 2
  const R = A - half
  const yr = y0 + half * Math.tan(pitch)
  const slope = 1 / Math.cos(pitch)
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
  // Front and back slopes: u along the eaves, v up the slope; the hips: u along their eave.
  const front = (x: number, z: number) => [x, (zf - z) * slope] as [number, number]
  const back = (x: number, z: number) => [-x, (z - zb) * slope] as [number, number]
  const right = (x: number, z: number) => [-z, (A - x) * slope] as [number, number]
  const left = (x: number, z: number) => [z, (x + A) * slope] as [number, number]
  const P = (uv: (x: number, z: number) => [number, number], x: number, y: number, z: number): [Vector3, [number, number]] => [v(x, y, z), uv(x, z)]
  p.add(
    triangles([
      P(front, -A, y0, zf), P(front, A, y0, zf), P(front, R, yr, zc),
      P(front, -A, y0, zf), P(front, R, yr, zc), P(front, -R, yr, zc),
      P(back, A, y0, zb), P(back, -A, y0, zb), P(back, -R, yr, zc),
      P(back, A, y0, zb), P(back, -R, yr, zc), P(back, R, yr, zc),
      P(right, A, y0, zf), P(right, A, y0, zb), P(right, R, yr, zc),
      P(left, -A, y0, zb), P(left, -A, y0, zf), P(left, -R, yr, zc),
    ]),
    m.shingles,
    false,
  )
  // Ridge and hip caps.
  p.box(m.fascia, [-R, R], [yr - 0.03, yr + 0.07], [zc - 0.1, zc + 0.1])
  for (const sx of [-1, 1])
    for (const ez of [zf, zb]) p.bar(m.fascia, v(sx * A, y0 + 0.02, ez), v(sx * R, yr + 0.03, zc), 0.055, 6)
  // The deep fascia all round, and the timber soffit under it.
  p.box(m.fascia, [-A, A], [EAVE, y0], [zf - 0.12, zf])
  p.box(m.fascia, [-A, A], [EAVE, y0], [zb, zb + 0.12])
  p.boxPair(m.fascia, [A - 0.12, A], [EAVE, y0], [zb, zf])
  p.box(m.timber, [-A + 0.12, A - 0.12], [EAVE - 0.03, EAVE], [zb + 0.12, zf - 0.12], false)
  // Recessed downlights in rows across the soffit.
  for (let x = -10.8; x <= 10.81; x += 1.8)
    for (const z of [2.4, -0.6, -3.5]) {
      const ax = Math.abs(x)
      const overTower = ax < TOWER.x + 0.2 && z > TOWER.back && z < TOWER.front
      const overPier = ax > PIER - 0.2 && z > -2 && z < 1
      if (overTower || overPier) continue
      const g = new CylinderGeometry(0.07, 0.07, 0.02, 14)
      g.translate(x, EAVE - 0.035, z)
      p.add(g, m.glow, true, false)
      const ring = new CylinderGeometry(0.095, 0.095, 0.012, 14)
      ring.translate(x, EAVE - 0.03, z)
      p.add(ring, m.fascia, true, false)
    }
}

/** The red TERRANOVA letters on the roof's front slope: a lit face and a darker body behind it. */
function roofLetters(root: Group) {
  const W = 8.8
  const H = 1.72
  const tex = letters('roof', 2048, 404, [['Terranova', 0.98, 0]], '#9a1d24')
  const face = new MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.42, metalness: 0.15, side: DoubleSide })
  const bodyTex = letters('roofBody', 2048, 404, [['Terranova', 0.98, 0]], '#5a0f14')
  const body = new MeshStandardMaterial({ map: bodyTex, alphaTest: 0.5, roughness: 0.6, side: DoubleSide })
  const z = ROOF.front - 0.55
  const y = EAVE + FASCIA + (ROOF.front - z) * Math.tan(ROOF.pitch) - 0.08 + H / 2
  const layers: BufferGeometry[] = []
  for (let i = 1; i <= 9; i++) {
    const g = new PlaneGeometry(W, H)
    g.translate(0, y, z - i * 0.01)
    layers.push(g)
  }
  const front = new PlaneGeometry(W, H)
  front.translate(0, y, z)
  const a = new Mesh(front, face)
  const b = new Mesh(mergeGeometries(layers)!, body)
  for (const mesh of [a, b]) {
    mesh.castShadow = true
    root.add(mesh)
  }
}

/* ---------- the tower's front ---------- */

function tower(p: Parts, m: Mats, root: Group) {
  const zf = TOWER.front
  // The cabin window: black steel frame, glass, the lit room behind.
  const [wy0, wy1] = [0.42, 1.95]
  p.box(m.steel, [-1.25, 1.25], [wy1, wy1 + 0.13], [1.3, zf - 0.04])
  p.box(m.steel, [-1.25, 1.25], [wy0, wy0 + 0.07], [1.3, zf - 0.06])
  p.boxPair(m.steel, [1.18, 1.25], [wy0, wy1], [1.3, zf - 0.06])
  p.box(m.steel, [-1.25, 1.25], [wy1 - 0.07, wy1], [1.3, zf - 0.06])
  const room = new PlaneGeometry(2.36, wy1 - wy0 - 0.14)
  room.translate(0, (wy0 + wy1) / 2, 1.305)
  p.add(room, m.cabin, false, false)
  const glass = new PlaneGeometry(2.36, wy1 - wy0 - 0.14)
  glass.translate(0, (wy0 + wy1) / 2, zf - 0.1)
  p.add(glass, m.glass, false, false)
  // The jaali above: a shadowed backing, then two layers of the cut-out clay screen.
  const jy0 = wy1 + 0.13
  const back = new PlaneGeometry(2.5, EAVE - jy0)
  back.translate(0, (jy0 + EAVE) / 2, 1.305)
  p.add(back, m.shadow, false, false)
  for (const z of [zf - 0.2, zf - 0.12]) {
    const screen = new PlaneGeometry(2.5, EAVE - jy0)
    screen.translate(0, (jy0 + EAVE) / 2, z)
    p.add(screen, m.jaali, true, false)
  }
  // The brass sign, standing just proud of the jaali.
  const sign = letters('tower', 1024, 640, [['Terranova', 0.3, 0.04], ['Infra', 0.22, 0.02], ['LLP', 0.17, 0]], '#efe2bf', '#7a5a2a')
  const signBody = letters('towerBody', 1024, 640, [['Terranova', 0.3, 0.04], ['Infra', 0.22, 0.02], ['LLP', 0.17, 0]], '#6e5426')
  const face = new MeshStandardMaterial({ map: sign, alphaTest: 0.5, roughness: 0.3, metalness: 0.55, emissive: '#3a2c14', emissiveMap: sign, emissiveIntensity: 0.6 })
  const body = new MeshStandardMaterial({ map: signBody, alphaTest: 0.5, roughness: 0.5, metalness: 0.4 })
  const W = 2.3
  const H = W * (640 / 1024)
  const cy = 3.55
  const layers: BufferGeometry[] = []
  for (let i = 1; i <= 3; i++) {
    const g = new PlaneGeometry(W, H)
    g.translate(0, cy, zf - 0.06 - i * 0.008)
    layers.push(g)
  }
  const front = new PlaneGeometry(W, H)
  front.translate(0, cy, zf - 0.05)
  root.add(new Mesh(front, face), new Mesh(mergeGeometries(layers)!, body))
}

/* ---------- gates ---------- */

function gates(p: Parts, m: Mats, root: Group) {
  const span = PIER - TOWER.x
  for (const s of [-1, 1]) {
    // Two skins of the cut sheet, 40 mm apart; u runs from the tower to the pier on both sides.
    for (const z of [-0.02, 0.02]) {
      const g = new PlaneGeometry(span, GATE_H)
      g.translate(s * (TOWER.x + span / 2), 0.1 + GATE_H / 2, z)
      if (s < 0) {
        const uv = g.getAttribute('uv')
        for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
      }
      p.add(g, m.gate, false)
    }
    // Leaf frames: stiles at both ends and where the leaves meet, a top rail, the bottom track.
    for (const u of [0.03, span / 2, span - 0.03]) {
      const x = s * (TOWER.x + u)
      p.box(m.steel, [x - 0.03, x + 0.03], [0.1, 0.1 + GATE_H], [-0.03, 0.03])
    }
    p.box(m.steel, s < 0 ? [-PIER, -TOWER.x] : [TOWER.x, PIER], [0.06, 0.11], [-0.06, 0.06])
  }
  void root
}

/* ---------- forecourt ---------- */

function forecourt(p: Parts, m: Mats) {
  // Granite setts from inside the gate to the road, a concrete apron along the road edge.
  p.box(m.setts, [-PAVE.x, PAVE.x], [0, 0.1], [PAVE.z0, PAVE.z1 - 0.6], false)
  p.box(m.kerb, [-PAVE.x, PAVE.x], [0, 0.11], [PAVE.z1 - 0.6, PAVE.z1], false)
  // Kerbs along the hedges.
  p.boxPair(m.kerb, [PAVE.x - 0.15, PAVE.x], [0, 0.26], [1.0, PAVE.z1 - 0.6], false)
  // Ground lights at the hedges' foot.
  for (let z = 1.8; z < PAVE.z1 - 1; z += 2.2)
    for (const s of [-1, 1]) {
      const x = s * (PAVE.x + 0.12)
      p.box(m.steel, [x - 0.05, x + 0.05], [0.26, 0.56], [z - 0.05, z + 0.05])
      p.box(m.glow, [x - 0.052, x + 0.052], [0.46, 0.52], [z - 0.052, z + 0.052], false)
    }
  // Post lamps along the avenue inside the gate.
  for (const s of [-1, 1])
    for (const z of [-9, -20]) {
      const x = s * 6.2
      p.bar(m.steel, new Vector3(x, 0, z), new Vector3(x, 4.2, z), 0.05)
      p.box(m.steel, [x - 0.16, x + 0.16], [4.2, 4.26], [z - 0.16, z + 0.16])
      p.box(m.glow, [x - 0.13, x + 0.13], [4.26, 4.5], [z - 0.13, z + 0.13], false)
      p.box(m.steel, [x - 0.18, x + 0.18], [4.5, 4.56], [z - 0.18, z + 0.18])
    }

  // The fountain: a black granite pool in a raised planter edged in black steel.
  const P = { x: 3.3, z0: 2.3, z1: 8.4 }
  const POOL = { x: 2.0, z0: 2.5, z1: 6.2 }
  const t = 0.04
  p.box(m.steel, [-P.x, P.x], [0, 0.44], [P.z1 - t, P.z1])
  p.box(m.steel, [-P.x, P.x], [0, 0.44], [P.z0, P.z0 + t])
  p.boxPair(m.steel, [P.x - t, P.x], [0, 0.44], [P.z0, P.z1])
  p.box(m.soil, [-P.x + t, P.x - t], [0.1, 0.38], [P.z0 + t, P.z1 - t], false)
  const r = 0.18
  p.box(m.granite, [-POOL.x, POOL.x], [0, 0.58], [POOL.z0, POOL.z0 + r])
  p.box(m.granite, [-POOL.x, POOL.x], [0, 0.58], [POOL.z1 - r, POOL.z1])
  p.boxPair(m.granite, [POOL.x - r, POOL.x], [0, 0.58], [POOL.z0, POOL.z1])
  p.box(m.water, [-POOL.x + r, POOL.x - r], [0.1, 0.46], [POOL.z0 + r, POOL.z1 - r], false)
  // Jets: bubbler plumes of white water, two pairs at the back and a pair at the front.
  const jr = rng(77)
  for (const [x, z, h] of [
    [-1.35, 3.0, 1.35],
    [-0.85, 3.25, 1.1],
    [0.85, 3.25, 1.1],
    [1.35, 3.0, 1.35],
    [-0.45, 5.4, 0.75],
    [0.45, 5.4, 0.75],
  ] as const) {
    // The column: a slim core, beads of spray round it, widening and breaking at the top.
    const core = new CylinderGeometry(0.03, 0.022, h, 8, 1, true)
    core.translate(x, 0.46 + h / 2, z)
    p.add(core, m.spray, true, false)
    for (let i = 0; i < 26; i++) {
      const k = jr()
      const spread = 0.025 + 0.11 * Math.pow(k, 2.2)
      const a = jr() * Math.PI * 2
      const g = new IcosahedronGeometry(0.022 + 0.03 * jr() * (0.4 + k), 0)
      g.scale(1, 1.8, 1)
      g.translate(x + Math.cos(a) * spread, 0.46 + k * h * 1.04, z + Math.sin(a) * spread)
      p.add(g, m.spray, true, false)
    }
    const foam = new CylinderGeometry(0.14, 0.2, 0.025, 16)
    foam.translate(x, 0.465, z)
    p.add(foam, m.spray, true, false)
  }
}

/* ---------- planting ---------- */

const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z)

/**
 * A clipped box of foliage (a hedge, a flower bed): a solid core in the deep tone, and leaf cards
 * scattered over its top and sides, tilted a little off the face, their normals the face's, coloured
 * from `deep` low down to `lit` on top. Uses the tree material's leaf cut-out (its upper half).
 */
function clipped([x0, x1]: [number, number], [y0, y1]: [number, number], [z0, z1]: [number, number], deep: string, lit: string, seed: number, density = 60, card = 0.3, bloom?: { colour: string; share: number }) {
  const rand = rng(seed)
  const cDeep = new Color(deep)
  const cLit = new Color(lit)
  const cBloom = bloom ? new Color(bloom.colour) : null
  const core = new BoxGeometry(x1 - x0 - 0.06, y1 - y0 - 0.04, z1 - z0 - 0.06)
  core.translate((x0 + x1) / 2, (y0 + y1 - 0.04) / 2, (z0 + z1) / 2)
  // The core in the deep tone, or where it blooms, blended towards the flowers (it shows between them).
  const coreTone = cBloom ? cDeep.clone().lerp(cBloom, bloom!.share * 0.75) : cDeep.clone().multiplyScalar(0.8)
  const parts: BufferGeometry[] = [solid(core, (p) => coreTone.clone().multiplyScalar(0.75 + 0.25 * Math.min(1, (p.y - y0) / Math.max(0.01, y1 - y0))))]
  const faces: { n: Vector3; area: number; at: () => Vector3 }[] = [
    { n: v3(0, 1, 0), area: (x1 - x0) * (z1 - z0), at: () => v3(x0 + rand() * (x1 - x0), y1, z0 + rand() * (z1 - z0)) },
    { n: v3(1, 0, 0), area: (y1 - y0) * (z1 - z0), at: () => v3(x1, y0 + rand() * (y1 - y0), z0 + rand() * (z1 - z0)) },
    { n: v3(-1, 0, 0), area: (y1 - y0) * (z1 - z0), at: () => v3(x0, y0 + rand() * (y1 - y0), z0 + rand() * (z1 - z0)) },
    { n: v3(0, 0, 1), area: (y1 - y0) * (x1 - x0), at: () => v3(x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0), z1) },
    { n: v3(0, 0, -1), area: (y1 - y0) * (x1 - x0), at: () => v3(x0 + rand() * (x1 - x0), y0 + rand() * (y1 - y0), z0) },
  ]
  const pos: number[] = []
  const nor: number[] = []
  const uvs: number[] = []
  const col: number[] = []
  const q = new Quaternion()
  const tilt = new Quaternion()
  const c = new Vector3()
  for (const f of faces) {
    const n = Math.round(f.area * density)
    for (let i = 0; i < n; i++) {
      const at = f.at().addScaledVector(f.n, (rand() - 0.35) * 0.08)
      q.setFromUnitVectors(v3(0, 0, 1), f.n)
      tilt.setFromAxisAngle(v3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), (rand() - 0.5) * 1.4)
      q.premultiply(tilt)
      const w = card * (0.75 + rand() * 0.5)
      const t = Math.min(1, Math.max(0, (at.y - y0) / Math.max(0.01, y1 - y0) * 0.7 + (f.n.y > 0 ? 0.35 : 0)))
      // A flower card where it blooms (more of them on top), a leaf card otherwise.
      const flower = cBloom && rand() < bloom!.share * (f.n.y > 0 ? 1 : 0.55)
      const k = (flower ? cBloom!.clone() : cDeep.clone().lerp(cLit, t)).multiplyScalar(0.88 + rand() * 0.24)
      const corners: [number, number, number, number][] = [
        [-w / 2, -w / 2, 0, 0.5],
        [w / 2, -w / 2, 1, 0.5],
        [w / 2, w / 2, 1, 1],
        [-w / 2, w / 2, 0, 1],
      ]
      for (const j of [0, 1, 2, 0, 2, 3]) {
        const [x, y, u, v] = corners[j]
        c.set(x, y, 0).applyQuaternion(q).add(at)
        pos.push(c.x, c.y, c.z)
        nor.push(f.n.x * 0.8, f.n.y * 0.8 + 0.2, f.n.z * 0.8)
        uvs.push(u, v)
        col.push(k.r, k.g, k.b)
      }
    }
  }
  const cards = new BufferGeometry()
  cards.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  cards.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  cards.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  cards.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  parts.push(cards)
  return parts
}

/** Hedges, the fountain's flowers and the two flowering trees: leaf cards, one material, one draw. */
function planting() {
  const parts: BufferGeometry[] = []
  // Clipped hedges along both sides of the forecourt.
  for (const [i, sx] of [-1, 1].entries()) parts.push(...clipped(sx < 0 ? [-11.85, -10.7] : [10.7, 11.85], [0, 1.05], [1.0, PAVE.z1 - 0.7], '#1f3c17', '#86ad45', 900 + i, 70, 0.3))
  // The planter's flowering shrubs: a deep bed in front of the pool and narrower ones beside it,
  // pink and blush white over dark leaves.
  const BED = { x: 3.26, z0: 2.34, z1: 8.36 }
  parts.push(...clipped([-BED.x, BED.x], [0.36, 0.72], [6.25, BED.z1], '#2f4a1f', '#6f9440', 410, 220, 0.26, { colour: '#f0a8c6', share: 0.62 }))
  for (const [i, sx] of [-1, 1].entries()) parts.push(...clipped(sx < 0 ? [-BED.x, -2.02] : [2.02, BED.x], [0.36, 0.66], [BED.z0, 6.25], '#2f4a1f', '#6f9440', 420 + i, 220, 0.26, { colour: '#f4bcd3', share: 0.55 }))
  // Blush-white flowers dotted through the pink.
  parts.push(...crown({ centre: [0, 0.74, 7.3], radii: [3.0, 0.08, 0.95], cards: 90, cardSize: [0.16, 0.16], deep: '#e9cfd9', lit: '#fbf1f5', seed: 430, core: 0.01 }))
  // A golden-shower tree on one side, a jacaranda on the other.
  parts.push(
    limb(v3(-15.5, 0, 7), v3(-15.3, 3.6, 7.2), 0.32, 0.22, 8),
    limb(v3(-15.3, 3.3, 7.2), v3(-13.4, 6.2, 8.0), 0.18, 0.08),
    limb(v3(-15.3, 3.3, 7.2), v3(-17.4, 6.4, 6.4), 0.18, 0.08),
    limb(v3(-15.3, 3.4, 7.2), v3(-15.0, 7.6, 5.8), 0.16, 0.07),
    ...crown({ centre: [-15.4, 7.0, 7], radii: [4.0, 3.0, 3.8], cards: 420, cardSize: [1.7, 1.7], deep: '#1d3416', lit: '#7ea43d', seed: 61 }),
    ...crown({ centre: [-15.4, 7.3, 7], radii: [4.2, 3.1, 4.0], cards: 170, cardSize: [0.9, 0.9], deep: '#9a6a0c', lit: '#ffc72a', seed: 62, core: 0.01 }),
    limb(v3(16, 0, 5), v3(15.6, 3.0, 5.2), 0.34, 0.24, 8),
    limb(v3(15.6, 2.8, 5.2), v3(18.6, 6.4, 4.0), 0.2, 0.08),
    limb(v3(15.6, 2.8, 5.2), v3(13.2, 7.0, 6.4), 0.2, 0.08),
    limb(v3(15.6, 2.9, 5.2), v3(16.3, 8.4, 6.8), 0.17, 0.07),
    limb(v3(15.6, 2.9, 5.2), v3(15.0, 8.0, 2.6), 0.16, 0.07),
    ...crown({ centre: [15.9, 7.6, 5], radii: [4.6, 3.0, 4.3], cards: 460, cardSize: [1.6, 1.6], deep: '#5a2f73', lit: '#cf98ea', seed: 71, core: 0.45 }),
    ...crown({ centre: [15.9, 6.9, 5], radii: [3.6, 2.2, 3.4], cards: 90, cardSize: [1.2, 1.2], deep: '#1e3317', lit: '#5f7f34', seed: 72, core: 0.01 }),
  )
  const mesh = new Mesh(join(parts), treeMaterial())
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.name = 'entrance_planting'
  return mesh
}
