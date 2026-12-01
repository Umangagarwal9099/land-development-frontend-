import {
  BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, Path, PlaneGeometry, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, Vector2, type Material, type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { metricBox } from '../../kalakalMall/solids'
import type { Kit } from '../../kit'
import type { LobbyFinishes } from './finishes'

/*
 * The parts the Grand Lobby is built from: a thin wrapper over the shared Kit that works in the
 * hotel's own frame (+x north, +z east, metres), plus the few shapes a lobby needs that the Kit
 * has no word for — a lit cove's upstand, a rolled sofa back, a hanging drape, a ficus.
 *
 * It is the guest rooms' ../rooms/parts.ts written for one room standing in the building's frame
 * rather than for a bay laid six times, and over the lobby's own palette. Two rules hold here too,
 * both for the frame rate:
 *   · nothing in the lobby casts a shadow. It is seen from inside, or through the storefront,
 *     where the stage's sun never reaches it, and a shadow pass over its pieces would be paid for
 *     and never seen.
 *   · every piece comes off the shared palette and the cached geometry, so the whole room
 *     collapses into one mesh a material when the model is merged.
 */

const PI = Math.PI
export type P2 = [x: number, z: number]

/** A small seeded generator, so the foliage is the same every time the model is built. */
function jitter(seed: number) {
  let v = (Math.abs(Math.round(seed)) % 2147483646) + 1
  return () => {
    v = (v * 16807) % 2147483647
    return (v - 1) / 2147483646
  }
}

/** Cached true-scale geometry, shared across the model. */
const metrics = new Map<string, BufferGeometry>()

/** The lobby's builder: every position is (x, y, z) in the hotel's frame. */
export class Hall {
  readonly k: Kit
  readonly f: LobbyFinishes
  readonly g: Group

  constructor(k: Kit, f: LobbyFinishes, g: Group) {
    this.k = k
    this.f = f
    this.g = g
  }

  /** A group of its own, placed and turned about y, to build a piece of furniture in. */
  at(x: number, z: number, ry = 0, y = 0) {
    const g = new Group()
    g.position.set(x, y, z)
    g.rotation.y = ry
    this.g.add(g)
    return g
  }

  /** A box whose faces each carry the whole of their material's image: a screen, a rug, a plate. */
  box(p: Object3D, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number) {
    const m = this.k.box(p, w, h, d, mat, x, y, z, false)
    m.receiveShadow = true
    return m
  }

  /**
   * A box whose UVs are in metres, so a finish laid at a true size covers a 9 m wall and a 90 mm
   * reveal at the same scale. This is what a built surface wants; `panel` is for the few finishes
   * drawn to fit their piece.
   */
  mbox(p: Object3D, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number) {
    const key = `m${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`
    let geo = metrics.get(key)
    if (!geo) metrics.set(key, (geo = metricBox(w, h, d)))
    const m = new Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  /** A true-scale box given by the faces it runs between, which is how a plan is read. */
  span(p: Object3D, mat: Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    return this.mbox(p, x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  }

  /** The same, for a finish drawn to fit the piece. */
  panel(p: Object3D, mat: Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    return this.box(p, x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
  }

  /**
   * Upholstery: a rounded box with smoothly curved normals, its UVs in metres so the weave lies
   * at a true scale on every piece.
   */
  soft(p: Object3D, w: number, h: number, d: number, r: number, mat: Material, x: number, y: number, z: number) {
    const rad = Math.max(0.004, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002))
    const seg = rad > 0.05 ? 3 : 2
    const key = `rb${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${rad.toFixed(3)}|${seg}`
    let geo = metrics.get(key)
    if (!geo) {
      geo = new RoundedBoxGeometry(w, h, d, seg, rad)
      const uv = geo.attributes.uv
      const per = uv.count / 6
      const spans = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
      for (let i = 0; i < uv.count; i++) {
        const f = Math.min(5, Math.floor(i / per))
        uv.setXY(i, uv.getX(i) * spans[f][0], uv.getY(i) * spans[f][1])
      }
      metrics.set(key, geo)
    }
    const m = new Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  cyl(p: Object3D, rt: number, rb: number, h: number, mat: Material, x: number, y: number, z: number, seg = 24) {
    const o = this.k.cyl(p, rt, rb, h, mat, x, y, z, seg)
    o.castShadow = false
    return o
  }

  sphere(p: Object3D, r: number, mat: Material, x: number, y: number, z: number) {
    const o = this.k.sphere(p, r, mat, x, y, z)
    o.castShadow = false
    return o
  }

  /** A small low-poly sphere — a bloom, a knob, a berry — where a full sphere is hundreds of triangles. */
  bead(p: Object3D, r: number, mat: Material, x: number, y: number, z: number) {
    const key = `bead${r.toFixed(4)}`
    let geo = metrics.get(key)
    if (!geo) metrics.set(key, (geo = new SphereGeometry(r, 7, 5)))
    const m = new Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = false
    p.add(m)
    return m
  }

  /** A flat plate at height `y` from a plan outline, with holes in it; `up` faces it skywards. */
  plate(p: Object3D, outline: P2[], holes: P2[][], y: number, mat: Material, up = false) {
    const sign = up ? -1 : 1
    const shape = new Shape(outline.map(([x, z]) => new Vector2(x, sign * z)))
    for (const h of holes) shape.holes.push(new Path(h.map(([x, z]) => new Vector2(x, sign * z))))
    const geo = new ShapeGeometry(shape)
    geo.rotateX(up ? -PI / 2 : PI / 2)
    const m = new Mesh(geo, mat)
    m.position.y = y
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  /** A vertical ribbon standing on a plan line: the side of a cove, or a hidden LED's reflector. */
  ribbon(p: Object3D, line: P2[], y0: number, y1: number, mat: Material, closed = true) {
    const pts = closed ? [...line, line[0]] : line
    const pos: number[] = []
    const nor: number[] = []
    const uv: number[] = []
    let run = 0
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i]
      const [bx, bz] = pts[i + 1]
      const dx = bx - ax
      const dz = bz - az
      const len = Math.hypot(dx, dz) || 1e-6
      const nx = dz / len
      const nz = -dx / len
      const u0 = run
      run += len
      const u1 = run
      const quad: [number, number, number, number][] = [
        [ax, y0, az, u0], [bx, y0, bz, u1], [bx, y1, bz, u1], [ax, y0, az, u0], [bx, y1, bz, u1], [ax, y1, az, u0],
      ]
      for (const [x, y, z, s] of quad) {
        pos.push(x, y, z)
        nor.push(nx, 0, nz)
        uv.push(s, (y - y0) / Math.max(1e-6, y1 - y0))
      }
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
    geo.setAttribute('normal', new Float32BufferAttribute(nor, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    const m = new Mesh(geo, mat)
    m.castShadow = false
    p.add(m)
    return m
  }

  /**
   * A solid given by its plan outline, from `y0` to `y1`: a closed extrusion with its edges eased
   * by `round` (an upholstered edge, or a softened joinery arris).
   */
  solid(p: Object3D, outline: P2[], y0: number, y1: number, mat: Material, round = 0.02) {
    const b = Math.max(0.001, Math.min(round, (y1 - y0) / 2 - 0.001))
    const shape = new Shape(outline.map(([x, z]) => new Vector2(x, -z)))
    const geo = new ExtrudeGeometry(shape, { depth: Math.max(0.001, y1 - y0 - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelOffset: -b * 0.8, bevelSegments: 3 })
    geo.rotateX(-PI / 2)
    geo.computeVertexNormals()
    const m = new Mesh(geo, mat)
    m.position.y = y0 + b
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  /**
   * A rolled edge swept round an arc — the padded top of a sofa back or a tub chair. The arc is
   * centred (cx, cz) and runs a ∈ [a0, a1], x = cx − r·cos a.
   */
  roll(p: Object3D, cx: number, cz: number, y: number, r: number, tube: number, a0: number, a1: number, mat: Material, seg = 36) {
    const geo = new TorusGeometry(r, tube, 8, seg, a1 - a0)
    geo.rotateZ(PI - a1)
    geo.rotateX(PI / 2)
    const m = new Mesh(geo, mat)
    m.position.set(cx, y, cz)
    m.castShadow = false
    p.add(m)
    return m
  }

  /** A full ring lying flat: the chandelier's lit hoops and the brass rims of the tables. */
  ring(p: Object3D, cx: number, cz: number, y: number, r: number, tube: number, mat: Material, seg = 64) {
    const geo = new TorusGeometry(r, tube, 8, seg)
    geo.rotateX(PI / 2)
    const m = new Mesh(geo, mat)
    m.position.set(cx, y, cz)
    m.castShadow = false
    p.add(m)
    return m
  }

  /** A hanging fabric with real folds, along x at a fixed z: a ruled surface down a wavy line. */
  drape(p: Object3D, z: number, x0: number, x1: number, y0: number, y1: number, folds: number, amp: number, mat: Material) {
    const n = Math.max(8, folds * 4)
    const line: P2[] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      line.push([x0 + (x1 - x0) * t, z + amp * Math.sin(t * folds * PI * 2)])
    }
    return this.ribbon(p, line, y0, y1, mat, false)
  }

  /**
   * A soft pool of light on the floor beside a hidden line of LED: `along` metres of it, centred
   * on (x, z), fading out over `depth` metres in the direction (fx, fz).
   */
  spill(p: Object3D, x: number, z: number, along: number, depth: number, y: number, fx: number, fz: number) {
    const key = `spill${along.toFixed(3)}|${depth.toFixed(3)}`
    let geo = metrics.get(key)
    if (!geo) {
      geo = new PlaneGeometry(along, depth)
      // Flat on the floor, its bright edge (the texture's top) at −z: the fade runs towards +z.
      geo.rotateX(-PI / 2)
      metrics.set(key, geo)
    }
    const m = new Mesh(geo, this.f.spill)
    m.position.set(x + (fx * depth) / 2, y, z + (fz * depth) / 2)
    m.rotation.y = Math.atan2(fx, fz)
    m.renderOrder = 1
    m.castShadow = false
    p.add(m)
    return m
  }

  /** The same, running along z at a fixed x: the drapes at the bay's south glass. */
  drapeZ(p: Object3D, x: number, z0: number, z1: number, y0: number, y1: number, folds: number, amp: number, mat: Material) {
    const n = Math.max(8, folds * 4)
    const line: P2[] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      line.push([x + amp * Math.sin(t * folds * PI * 2), z0 + (z1 - z0) * t])
    }
    return this.ribbon(p, line, y0, y1, mat, false)
  }

  /* ---------- the small things a lobby is full of ---------- */

  /** A low bronze tray, which everything on a lobby table stands on. */
  tray(p: Object3D, x: number, z: number, y: number, w: number, d: number) {
    this.box(p, w, 0.012, d, this.f.bronze, x, y + 0.006, z)
    for (const [a, b, ww, dd] of [[0, -d / 2, w, 0.012], [0, d / 2, w, 0.012], [-w / 2, 0, 0.012, d], [w / 2, 0, 0.012, d]])
      this.box(p, ww, 0.022, dd, this.f.bronze, x + a, y + 0.023, z + b)
  }

  /** A short stack of books, spines out. */
  books(p: Object3D, x: number, z: number, y: number, n = 3) {
    for (let i = 0; i < n; i++) this.box(p, 0.25 - i * 0.012, 0.03, 0.18 - i * 0.008, this.f.book, x + i * 0.006, y + 0.015 + i * 0.032, z + i * 0.004)
  }

  /** A turned ceramic object for a console or a shelf. */
  object(p: Object3D, x: number, z: number, y: number, h: number, dark = false) {
    const mat = dark ? this.f.ceramicDark : this.f.ceramic
    this.cyl(p, h * 0.3, h * 0.42, h * 0.55, mat, x, y + h * 0.28, z, 18)
    this.sphere(p, h * 0.3, mat, x, y + h * 0.72, z)
  }

  /** A shallow bowl, the sort that sits in the middle of a lobby table. */
  bowl(p: Object3D, x: number, z: number, y: number, r: number, dark = true) {
    const mat = dark ? this.f.ceramicDark : this.f.ceramic
    this.cyl(p, r, r * 0.55, r * 0.46, mat, x, y + r * 0.23, z, 28)
    this.cyl(p, r * 0.94, r * 0.94, 0.008, mat, x, y + r * 0.45, z, 28)
  }

  /** White phalaenopsis in a dark pot: the one flower every five-star reception desk carries. */
  orchid(p: Object3D, x: number, z: number, y: number, s = 1) {
    const { f } = this
    this.cyl(p, 0.085 * s, 0.075 * s, 0.14 * s, f.ceramicDark, x, y + 0.07 * s, z, 20)
    this.cyl(p, 0.078 * s, 0.078 * s, 0.02 * s, f.soil, x, y + 0.145 * s, z, 16)
    for (let i = 0; i < 2; i++) {
      const lean = (i ? 1 : -1) * 0.06 * s
      const h = (0.42 + i * 0.07) * s
      const stem = this.cyl(p, 0.005 * s, 0.007 * s, h, f.stem, x + lean * 0.5, y + 0.15 * s + h / 2, z, 6)
      stem.rotation.z = -lean * 2.4
      // The arching spray of blooms along the top of each stem.
      for (let b = 0; b < 5; b++) {
        const t = 0.55 + b * 0.11
        const bx = x + lean * (0.4 + t)
        const by = y + 0.15 * s + h * t
        const bz = z + (b % 2 ? 0.03 : -0.03) * s
        for (let q = 0; q < 5; q++) {
          const a = (q / 5) * PI * 2 + b
          this.bead(p, 0.021 * s, f.petal, bx + Math.cos(a) * 0.022 * s, by, bz + Math.sin(a) * 0.022 * s).scale.set(1, 0.4, 1)
        }
        this.bead(p, 0.011 * s, f.ceramic, bx, by + 0.004 * s, bz)
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + 0.6
      this.card(p, 1, 0.11 * s, 0.17 * s, x, y + 0.155 * s, z, a, 1.15)
    }
  }

  /**
   * A leaf card: a flat quad standing on its stalk, lying along +z, cut from one half of the leaf
   * atlas. Alpha-tested rather than transparent, so it merges with everything else in the room.
   */
  card(p: Object3D, half: 0 | 1, w: number, len: number, x: number, y: number, z: number, az: number, tilt: number) {
    const key = `leaf${half}|${w.toFixed(3)}|${len.toFixed(3)}`
    let geo = metrics.get(key)
    if (!geo) {
      const pos = [-w / 2, 0, 0, w / 2, 0, 0, w / 2, 0, len, -w / 2, 0, len]
      const uv = [half * 0.5, 0, half * 0.5 + 0.5, 0, half * 0.5 + 0.5, 1, half * 0.5, 1]
      geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
      // The normal is bent up and out along the leaf rather than left flat, so one seen edge-on
      // still catches the room's light instead of going black.
      const n = [0, 0.86, 0.51]
      geo.setAttribute('normal', new Float32BufferAttribute([...n, ...n, ...n, ...n], 3))
      geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
      geo.setIndex([0, 1, 2, 0, 2, 3])
      metrics.set(key, geo)
    }
    const m = new Mesh(geo, this.f.leaf)
    m.position.set(x, y, z)
    m.rotation.set(tilt, az, 0, 'YXZ')
    m.castShadow = false
    p.add(m)
    return m
  }

  /**
   * The clipped ficus that stands against each pier in the reference: a dark planter, a short
   * trunk dividing into three or four limbs, and a dome of broad leaves over the upper half of
   * each — cards, but enough of them at enough angles to read as a tree from any side.
   */
  tree(p: Object3D, x: number, z: number, height: number, seed = 0) {
    const { f } = this
    const potR = 0.24 + height * 0.045
    const potH = 0.42 + height * 0.055
    this.cyl(p, potR, potR * 0.86, potH, f.planter, x, potH / 2, z, 28)
    this.cyl(p, potR * 1.03, potR * 1.01, 0.04, f.planter, x, potH - 0.02, z, 28)
    this.cyl(p, potR * 0.9, potR * 0.9, 0.03, f.soil, x, potH - 0.035, z, 20)

    const rise = height - potH
    const trunkH = rise * 0.32
    this.cyl(p, 0.04, 0.065, trunkH, f.trunk, x, potH + trunkH / 2, z, 8)
    const base = potH + trunkH
    // The crown: an ellipsoid of small leaves, set on short twigs off five limbs.
    const cy = base + (height - base) * 0.55
    const ry = (height - base) * 0.5
    const rr = height * 0.2
    const limbs = 5
    for (let i = 0; i < limbs; i++) {
      const az = seed + (i * PI * 2) / limbs
      const out = rr * 0.55
      const tipX = x + Math.sin(az) * out
      const tipZ = z + Math.cos(az) * out
      const tall = cy + ry * 0.4 - base
      const limb = this.cyl(p, 0.014, 0.03, tall, f.trunk, (x + tipX) / 2, base + tall / 2, (z + tipZ) / 2, 6)
      limb.rotation.set(Math.cos(az) * (out / tall) * 1.7, 0, -Math.sin(az) * (out / tall) * 1.7)
    }
    const leafW = 0.1 + height * 0.01
    const leafL = leafW * 1.5
    const count = Math.round(330 + height * 70)
    const rnd = jitter(seed * 977 + 13)
    for (let i = 0; i < count; i++) {
      // Points spread over the crown (a golden-angle spiral), most near its skin, some inside.
      const t = (i + 0.5) / count
      const yy = 1 - 2 * t
      const ring = Math.sqrt(1 - yy * yy)
      const a = i * 2.39996 + seed
      const depth = 0.6 + rnd() * 0.42
      const lx = x + Math.cos(a) * ring * rr * depth
      const lz = z + Math.sin(a) * ring * rr * depth
      const ly = cy + yy * ry * depth
      // A ficus's leaves hang every way off their twigs: turned at random, tipped between
      // standing up and drooping, a little more droop the lower they hang.
      this.card(p, (i % 2) as 0 | 1, leafW * (0.8 + rnd() * 0.4), leafL * (0.8 + rnd() * 0.4), lx, ly, lz, rnd() * PI * 2, -0.7 + rnd() * 1.3 - yy * 0.25)
    }
  }

  /**
   * A clipped mound of box in a trough: cards set out over half an ellipsoid, each leaning down
   * the slope it stands on, which is how a hedge reads from every side at once.
   */
  mound(p: Object3D, x: number, z: number, y: number, rx: number, rz: number, height: number, leaf = 0.12) {
    const rnd = jitter(Math.round(x * 131 + z * 71))
    const count = Math.round(((rx + rz) / 2) * 420)
    for (let i = 0; i < count; i++) {
      // Over the upper half of an ellipsoid, a golden-angle spiral from its crown to its rim.
      const t = (i + 0.5) / count
      const up = 1 - t
      const ring = Math.sqrt(1 - up * up)
      const a = i * 2.39996
      const d = 0.82 + rnd() * 0.2
      this.card(p, (i % 2) as 0 | 1, leaf * (0.8 + rnd() * 0.4), leaf * 1.4, x + Math.cos(a) * ring * rx * d, y + up * height * d, z + Math.sin(a) * ring * rz * d, rnd() * PI * 2, -0.8 + rnd() * 1.4)
    }
  }

  /** A low bowl of broad leaves, for a console or a counter. */
  foliage(p: Object3D, x: number, z: number, y: number, size = 1) {
    this.cyl(p, 0.115 * size, 0.09 * size, 0.11 * size, this.f.ceramicDark, x, y + 0.055 * size, z, 18)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + 0.4
      this.card(p, 0, 0.18 * size, 0.32 * size, x, y + 0.1 * size, z, a, 0.5 + (i % 2) * 0.3)
    }
  }
}

/* ---------- plan shapes ---------- */

/** A plain rectangle as plan points. */
export const rectPts = (x0: number, x1: number, z0: number, z1: number): P2[] =>
  [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]

/** A rounded rectangle as a run of plan points: the shape every cove in the reference traces. */
export function roundedRect(x0: number, x1: number, z0: number, z1: number, r: number, seg = 5): P2[] {
  const rad = Math.max(0, Math.min(r, (x1 - x0) / 2 - 0.001, (z1 - z0) / 2 - 0.001))
  const out: P2[] = []
  const corner = (cx: number, cz: number, from: number) => {
    for (let i = 0; i <= seg; i++) {
      const a = from + (i / seg) * (PI / 2)
      out.push([cx + Math.cos(a) * rad, cz + Math.sin(a) * rad])
    }
  }
  corner(x1 - rad, z1 - rad, 0)
  corner(x0 + rad, z1 - rad, PI / 2)
  corner(x0 + rad, z0 + rad, PI)
  corner(x1 - rad, z0 + rad, (3 * PI) / 2)
  return out
}

/** A disc, for the round rugs and the drum tables. */
export function disc(x: number, z: number, r: number, seg = 36): P2[] {
  return Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * PI * 2
    return [x + Math.cos(a) * r, z + Math.sin(a) * r] as P2
  })
}

/**
 * An arc ring in plan: the sector between two radii, wound so that `ribbon` faces its sides
 * outwards. `x = cx − r·cos a`, the frame a curved sofa back is set out in.
 */
export function arcRing(cx: number, cz: number, r0: number, r1: number, a0: number, a1: number, seg = 12): P2[] {
  const out: P2[] = []
  for (let i = seg; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / seg
    out.push([cx - r1 * Math.cos(a), cz + r1 * Math.sin(a)])
  }
  for (let i = 0; i <= seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg
    out.push([cx - r0 * Math.cos(a), cz + r0 * Math.sin(a)])
  }
  return out
}
