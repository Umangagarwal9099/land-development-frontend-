import {
  BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, Path, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2,
  type Material, type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { metricBox } from '../../kalakalMall/solids'
import type { Kit } from '../../kit'
import type { DeluxeFinishes } from './finishes'

/*
 * The parts a deluxe room is built from: a thin wrapper over the shared Kit that works in the
 * room's own (u, y, v) frame, plus the few shapes the reference needs that the Kit has no word
 * for — the layered cove trays, the folds of a drape, a palm, a candle, a stem of flowers.
 *
 * Two rules hold throughout, both for the frame rate:
 *   · nothing in a room casts a shadow. The rooms are seen under a section cut or from inside,
 *     where the stage's sun never reaches them, so a shadow pass over 15,000 interior pieces
 *     would be paid for and never seen.
 *   · every piece is built from the shared palette and the Kit's cached geometry, so the whole
 *     room collapses into one mesh a material when it is merged (see ./index.ts).
 */

const PI = Math.PI
export type P2 = [u: number, v: number]

/** The room's builder: positions are (u, y, v) in the bay's own frame. */
export class Room {
  readonly k: Kit
  readonly f: DeluxeFinishes
  readonly g: Group

  constructor(k: Kit, f: DeluxeFinishes, g: Group) {
    this.k = k
    this.f = f
    this.g = g
  }

  /** A group of its own, placed and turned about y, to build a piece of furniture in. */
  at(u: number, v: number, ry = 0, y = 0) {
    const g = new Group()
    g.position.set(u, y, v)
    g.rotation.y = ry
    this.g.add(g)
    return g
  }

  /** A box whose faces each carry the whole of their material's image: a panel, a rug, a screen. */
  box(p: Object3D, w: number, h: number, d: number, mat: Material, u: number, y: number, v: number) {
    return this.k.box(p, w, h, d, mat, u, y, v, false)
  }

  /**
   * A box whose UVs are in metres, so a finish laid at a true size (the oak boards, the plaster,
   * the marble) covers a 9 m wall and a 90 mm reveal at the same scale. This is what a built
   * surface wants; `panel` is for the few finishes drawn to fit their piece.
   */
  mbox(p: Object3D, w: number, h: number, d: number, mat: Material, u: number, y: number, v: number) {
    const key = `m${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`
    let geo = metrics.get(key)
    if (!geo) metrics.set(key, (geo = metricBox(w, h, d)))
    const m = new Mesh(geo, mat)
    m.position.set(u, y, v)
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  /** A true-scale box given by the faces it runs between, which is how a plan is read. */
  span(p: Object3D, mat: Material, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number) {
    return this.mbox(p, u1 - u0, y1 - y0, v1 - v0, mat, (u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2)
  }

  /** The same, for a finish drawn to fit the piece: a fluted panel, a rug, the television. */
  panel(p: Object3D, mat: Material, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number) {
    return this.box(p, u1 - u0, y1 - y0, v1 - v0, mat, (u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2)
  }

  /**
   * Upholstery: a rounded box with smoothly curved normals (the Kit's bevelled extrusion shades
   * in facets, which is what made cushions read as plastic), its UVs in metres so the fabric's
   * weave lies at a true scale on every piece.
   */
  soft(p: Object3D, w: number, h: number, d: number, r: number, mat: Material, u: number, y: number, v: number) {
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
    m.position.set(u, y, v)
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  /**
   * A rolled edge swept round an arc — the padded top of a curved sofa back or a tub chair. The
   * arc is centred (cu, cv) and runs a ∈ [a0, a1] in the sofa's frame, u = cu − r·cos a.
   */
  roll(p: Object3D, cu: number, cv: number, y: number, r: number, tube: number, a0: number, a1: number, mat: Material) {
    const geo = new TorusGeometry(r, tube, 10, 40, a1 - a0)
    geo.rotateZ(PI - a1)
    geo.rotateX(PI / 2)
    const m = new Mesh(geo, mat)
    m.position.set(cu, y, cv)
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  cyl(p: Object3D, rt: number, rb: number, h: number, mat: Material, u: number, y: number, v: number, seg = 24) {
    const o = this.k.cyl(p, rt, rb, h, mat, u, y, v, seg)
    o.castShadow = false
    return o
  }

  sphere(p: Object3D, r: number, mat: Material, u: number, y: number, v: number) {
    const o = this.k.sphere(p, r, mat, u, y, v)
    o.castShadow = false
    return o
  }

  /** A small low-poly sphere — a bloom, a knob — where a full sphere would be hundreds of triangles. */
  bead(p: Object3D, r: number, mat: Material, u: number, y: number, v: number) {
    const key = `bead${r.toFixed(4)}`
    let geo = metrics.get(key)
    if (!geo) metrics.set(key, (geo = new SphereGeometry(r, 7, 5)))
    const m = new Mesh(geo, mat)
    m.position.set(u, y, v)
    m.castShadow = false
    p.add(m)
    return m
  }

  /** A flat plate at height `y`, from a plan outline with optional holes in it. */
  plate(p: Object3D, outline: P2[], holes: P2[][], y: number, mat: Material, up = false) {
    const sign = up ? -1 : 1
    const shape = new Shape(outline.map(([u, v]) => new Vector2(u, sign * v)))
    for (const h of holes) shape.holes.push(new Path(h.map(([u, v]) => new Vector2(u, sign * v))))
    const geo = new ShapeGeometry(shape)
    geo.rotateX(up ? -PI / 2 : PI / 2)
    const m = new Mesh(geo, mat)
    m.position.y = y
    m.castShadow = false
    m.receiveShadow = true
    p.add(m)
    return m
  }

  /**
   * A solid given by its plan outline, from `y0` to `y1`: a closed extrusion with its edges eased
   * by `round` (a padded upholstered edge, or a softened joinery arris).
   */
  solid(p: Object3D, outline: P2[], y0: number, y1: number, mat: Material, round = 0.02) {
    const b = Math.max(0.001, Math.min(round, (y1 - y0) / 2 - 0.001))
    const shape = new Shape(outline.map(([u, v]) => new Vector2(u, -v)))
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

  /** A vertical ribbon standing on a plan line: the side of a cove, or a hidden LED's reflector. */
  ribbon(p: Object3D, line: P2[], y0: number, y1: number, mat: Material, closed = true) {
    const pts = closed ? [...line, line[0]] : line
    const pos: number[] = []
    const nor: number[] = []
    const uv: number[] = []
    let run = 0
    for (let i = 0; i < pts.length - 1; i++) {
      const [au, av] = pts[i]
      const [bu, bv] = pts[i + 1]
      const dx = bu - au
      const dz = bv - av
      const len = Math.hypot(dx, dz) || 1e-6
      const nx = dz / len
      const nz = -dx / len
      const u0 = run / 2
      run += len
      const u1 = run / 2
      const quad: [number, number, number, number][] = [
        [au, y0, av, u0], [bu, y0, bv, u1], [bu, y1, bv, u1], [au, y0, av, u0], [bu, y1, bv, u1], [au, y1, av, u0],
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

  /** A hanging fabric with real folds: a ruled surface down a wavy plan line. */
  drape(p: Object3D, u: number, v0: number, v1: number, y0: number, y1: number, folds: number, amp: number, mat: Material) {
    const n = Math.max(8, folds * 4)
    const line: P2[] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      // The fabric gathers at the top and falls open at the hem, so the folds taper a little.
      line.push([u + amp * Math.sin(t * folds * PI * 2), v0 + (v1 - v0) * t])
    }
    return this.ribbon(p, line, y0, y1, mat, false)
  }

  /* ---------- the small things the reference is full of ---------- */

  /** A pillar candle in a glass, lit: the reference has them on every surface. */
  candle(p: Object3D, u: number, v: number, y: number, r = 0.045, h = 0.11) {
    this.cyl(p, r, r, h, this.f.wax, u, y + h / 2, v, 12)
    this.cyl(p, r * 0.42, r * 0.5, 0.035, this.f.flame, u, y + h + 0.015, v, 8)
  }

  /** A cluster of three candles of different heights, on a tray or a ledge. */
  candles(p: Object3D, u: number, v: number, y: number, s = 1) {
    this.candle(p, u, v, y, 0.048 * s, 0.14 * s)
    this.candle(p, u + 0.1 * s, v + 0.06 * s, y, 0.038 * s, 0.09 * s)
    this.candle(p, u - 0.08 * s, v + 0.07 * s, y, 0.034 * s, 0.065 * s)
  }

  /** A low bronze tray, which everything in the reference stands on. */
  tray(p: Object3D, u: number, v: number, y: number, w: number, d: number) {
    this.box(p, w, 0.012, d, this.f.bronze, u, y + 0.006, v)
    for (const [a, b, ww, dd] of [[0, -d / 2, w, 0.012], [0, d / 2, w, 0.012], [-w / 2, 0, 0.012, d], [w / 2, 0, 0.012, d]])
      this.box(p, ww, 0.022, dd, this.f.bronze, u + a, y + 0.023, v + b)
  }

  /** A turned vase with a few white stems standing in it. */
  flowers(p: Object3D, u: number, v: number, y: number, h = 0.26, stems = 7) {
    const { f } = this
    const mouth = y + h
    this.cyl(p, h * 0.3, h * 0.34, h * 0.68, f.ceramic, u, y + h * 0.34, v, 20)
    this.cyl(p, h * 0.22, h * 0.28, h * 0.32, f.ceramic, u, y + h * 0.84, v, 20)
    for (let i = 0; i < stems; i++) {
      const a = (i / stems) * PI * 2 + 0.4
      const lean = 0.07 + (i % 3) * 0.035
      const len = h * (0.85 + (i % 4) * 0.13)
      const tu = u + Math.sin(a) * lean
      const tv = v + Math.cos(a) * lean
      const stem = this.cyl(p, 0.0045, 0.0055, len, f.stem, (u + tu) / 2, mouth + len / 2, (v + tv) / 2, 5)
      stem.rotation.set(Math.cos(a) * lean * 2.2, 0, -Math.sin(a) * lean * 2.2)
      // A small head of petals on the tip of each.
      const ty = mouth + len
      for (let b = 0; b < 5; b++) {
        const pa = a + (b / 5) * PI * 2
        this.bead(p, 0.013, f.petal, tu + Math.sin(pa) * 0.013, ty, tv + Math.cos(pa) * 0.013).scale.set(1, 0.45, 1)
      }
      this.bead(p, 0.007, f.flame, tu, ty + 0.004, tv)
    }
  }

  /** A short stack of books, spines out. */
  books(p: Object3D, u: number, v: number, y: number, n = 3) {
    for (let i = 0; i < n; i++) this.box(p, 0.24 - i * 0.012, 0.028, 0.17 - i * 0.008, this.f.book, u + i * 0.006, y + 0.014 + i * 0.03, v + i * 0.004)
  }

  /** A turned ceramic object for a shelf or a console. */
  object(p: Object3D, u: number, v: number, y: number, h: number, dark = false) {
    const mat = dark ? this.f.ceramicDark : this.f.ceramic
    this.cyl(p, h * 0.3, h * 0.42, h * 0.55, mat, u, y + h * 0.28, v, 16)
    this.sphere(p, h * 0.3, mat, u, y + h * 0.72, v)
  }

  /**
   * A leaf card: a flat quad standing on its stalk, lying along +z, cut from one half of the leaf
   * atlas. Alpha-tested rather than transparent, so it merges with everything else in the room.
   */
  private card(p: Object3D, half: 0 | 1, w: number, len: number, u: number, y: number, v: number, az: number, tilt: number) {
    const key = `leaf${half}|${w.toFixed(3)}|${len.toFixed(3)}`
    let geo = cards.get(key)
    if (!geo) {
      const pos = [-w / 2, 0, 0, w / 2, 0, 0, w / 2, 0, len, -w / 2, 0, len]
      const uv = [half * 0.5, 0, half * 0.5 + 0.5, 0, half * 0.5 + 0.5, 1, half * 0.5, 1]
      geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
      // The normal is bent up and out along the frond rather than left flat, so a leaf seen
      // edge-on still catches the room's light instead of going black — the usual way foliage
      // cards are shaded.
      const n = [0, 0.86, 0.51]
      geo.setAttribute('normal', new Float32BufferAttribute([...n, ...n, ...n, ...n], 3))
      geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
      geo.setIndex([0, 1, 2, 0, 2, 3])
      cards.set(key, geo)
    }
    const m = new Mesh(geo, this.f.leaf)
    m.position.set(u, y, v)
    m.rotation.set(tilt, az, 0, 'YXZ')
    m.castShadow = false
    p.add(m)
    return m
  }

  /**
   * The tall leafy plant that stands in each window corner: a turned planter, a clump of stems
   * leaning out of it, and broad leaves set along the upper half of each stem — a dome of them,
   * from nearly flat at the bottom to upright at the crown. Cards, but enough of them at enough
   * angles to read as a plant from any side.
   */
  palm(p: Object3D, u: number, v: number, height: number, seed = 0) {
    const { f } = this
    const potR = 0.15 + height * 0.055
    const potH = 0.24 + height * 0.07
    this.cyl(p, potR, potR * 0.78, potH, f.planter, u, potH / 2, v, 24)
    this.cyl(p, potR * 1.04, potR * 1.02, 0.035, f.planter, u, potH - 0.018, v, 24)
    this.cyl(p, potR * 0.9, potR * 0.9, 0.03, f.soil, u, potH - 0.03, v, 20)

    const stems = 7
    const rise = height - potH
    const leafLen = height * 0.27
    for (let i = 0; i < stems; i++) {
      const az = seed + i * 2.399
      const tall = rise * (0.5 + ((i * 37) % 11) / 22)
      const out = height * 0.1 * (0.4 + (i % 3) * 0.3)
      const tipU = u + Math.sin(az) * out
      const tipV = v + Math.cos(az) * out
      const stem = this.cyl(p, 0.011, 0.018, tall, f.stem, (u + tipU) / 2, potH + tall / 2, (v + tipV) / 2, 6)
      stem.rotation.set(Math.cos(az) * (out / tall) * 1.6, 0, -Math.sin(az) * (out / tall) * 1.6)
      // Three leaves up the stem's top half: lowest arching out, highest standing up.
      for (let b = 0; b < 3; b++) {
        const t = 0.55 + b * 0.22
        const ly = potH + tall * t
        const lu = u + (tipU - u) * t
        const lv = v + (tipV - v) * t
        this.card(p, 1, leafLen * 0.62, leafLen * (1.05 - b * 0.14), lu, ly, lv, az + (b - 1) * 0.9, 0.12 + b * 0.42)
      }
    }
  }

  /** A low bowl of broad leaves, for a console or a bathroom counter. */
  foliage(p: Object3D, u: number, v: number, y: number, size = 1) {
    const { f } = this
    this.cyl(p, 0.1 * size, 0.08 * size, 0.1 * size, f.ceramicDark, u, y + 0.05 * size, v, 16)
    for (let i = 0; i < 7; i++) {
      const az = (i / 7) * PI * 2 + 0.4
      this.card(p, 1, 0.17 * size, 0.3 * size, u, y + 0.09 * size, v, az, 0.42 + (i % 2) * 0.3)
    }
  }
}

/** Leaf-card and true-scale box geometry, cached across every room. */
const cards = new Map<string, BufferGeometry>()
const metrics = new Map<string, BufferGeometry>()

/* ---------- plan shapes ---------- */

/** A rounded rectangle as a run of plan points: the shape every cove in the reference traces. */
export function roundedRect(u0: number, u1: number, v0: number, v1: number, r: number, seg = 5): P2[] {
  const rad = Math.max(0, Math.min(r, (u1 - u0) / 2 - 0.001, (v1 - v0) / 2 - 0.001))
  const out: P2[] = []
  const corner = (cu: number, cv: number, from: number) => {
    for (let i = 0; i <= seg; i++) {
      const a = from + (i / seg) * (PI / 2)
      out.push([cu + Math.cos(a) * rad, cv + Math.sin(a) * rad])
    }
  }
  corner(u1 - rad, v1 - rad, 0)
  corner(u0 + rad, v1 - rad, PI / 2)
  corner(u0 + rad, v0 + rad, PI)
  corner(u1 - rad, v0 + rad, (3 * PI) / 2)
  return out
}

/** A plain rectangle as plan points. */
export const rectPts = (u0: number, u1: number, v0: number, v1: number): P2[] =>
  [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]

/**
 * An arc ring in plan: the sector between two radii, as a closed outline wound so that `ribbon`
 * faces its sides outwards. `u = cu − r·cos a`, the frame the curved sofa is set out in, so that
 * its back is nearest the camera at a = 0 and it opens towards the window.
 */
export function arcRing(cu: number, cv: number, r0: number, r1: number, a0: number, a1: number, seg = 12): P2[] {
  const out: P2[] = []
  for (let i = seg; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / seg
    out.push([cu - r1 * Math.cos(a), cv + r1 * Math.sin(a)])
  }
  for (let i = 0; i <= seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg
    out.push([cu - r0 * Math.cos(a), cv + r0 * Math.sin(a)])
  }
  return out
}

/** A disc, for the round rugs and the round picture's halo. */
export function disc(u: number, v: number, r: number, seg = 36): P2[] {
  return Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * PI * 2
    return [u + Math.cos(a) * r, v + Math.sin(a) * r] as P2
  })
}
