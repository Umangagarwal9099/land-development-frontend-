import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Trees for the outdoor view, built the way real-time foliage usually is: a trunk and limbs, a
 * dark inner leaf mass, and round it a few hundred cards, each a cut-out cluster of leaves. The
 * cards' normals point out from the crown's centre rather than off the card, so the whole crown
 * shades as one leafy volume, lit on the sun's side and in shadow on the other, instead of each
 * card flashing as it turns. Colours are baked into the vertices (darker deep in the crown and
 * underneath, where less light reaches). Drawn instanced: every tree of a kind is one draw call.
 */
export type TreeKind = 'canopy' | 'spreading' | 'columnar' | 'shrub'

export interface TreeSpot {
  kind: TreeKind
  x: number
  z: number
  /** Overall scale, 1 = the kind's usual size. */
  scale: number
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const BARK = new Color('#4f4336')

/**
 * A cut-out of a twig's worth of leaves in the upper half, and solid white in the lower half for
 * bark and the inner mass (solid at every mip level, so they never thin out with distance). The
 * leaves are painted in light, nearly neutral tones: the vertex colours give each tree its green.
 */
function leafTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size * 2
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, size, size, size)
  const rand = rng(1234)
  const greens = ['#e6edd2', '#d2dcb8', '#f2f4e0', '#c2cea4', '#dde6c4', '#cbd6ae']
  for (let i = 0; i < 150; i++) {
    // Leaves gather toward the middle of the card, thinning to its edges.
    const r = Math.sqrt(rand()) * size * 0.42
    const a = rand() * Math.PI * 2
    const x = size / 2 + Math.cos(a) * r
    const y = size / 2 + Math.sin(a) * r
    const len = 12 + rand() * 14
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rand() * Math.PI * 2)
    ctx.fillStyle = greens[Math.floor(rand() * greens.length)]
    ctx.beginPath()
    ctx.ellipse(0, 0, len / 2, len / 5, 0, 0, Math.PI * 2)
    ctx.fill()
    // The midrib catches the light.
    ctx.strokeStyle = 'rgba(255,255,240,0.45)'
    ctx.lineWidth = 0.8
    ctx.beginPath()
    ctx.moveTo(-len / 2, 0)
    ctx.lineTo(len / 2, 0)
    ctx.stroke()
    ctx.restore()
  }
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

let foliage: MeshStandardMaterial | null = null

/** One material for every tree: vertex colours over the leaf cut-out (bark samples a solid leaf). */
export function treeMaterial() {
  foliage ??= new MeshStandardMaterial({
    map: leafTexture(),
    alphaTest: 0.5,
    // Soft cut-out edges under multisampling, instead of a hard, shimmering stair-step.
    alphaToCoverage: true,
    side: DoubleSide,
    vertexColors: true,
    roughness: 0.88,
    envMapIntensity: 0.6,
  })
  // Trees stand outside any section cut of a building (see groundMaterial).
  foliage.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', '')
  }
  foliage.customProgramCacheKey = () => 'foliage'
  return foliage
}

/** A point in the texture's solid half, for bark and the inner mass. */
const SOLID_UV: [number, number] = [0.5, 0.25]

export function solid(g: BufferGeometry, color: (p: Vector3) => Color) {
  const n = g.index ? g.toNonIndexed() : g
  const pos = n.getAttribute('position')
  const uv = new Float32Array(pos.count * 2)
  const col = new Float32Array(pos.count * 3)
  const p = new Vector3()
  for (let i = 0; i < pos.count; i++) {
    uv.set(SOLID_UV, i * 2)
    p.fromBufferAttribute(pos, i)
    const c = color(p)
    col.set([c.r, c.g, c.b], i * 3)
  }
  n.setAttribute('uv', new BufferAttribute(uv, 2))
  n.setAttribute('color', new BufferAttribute(col, 3))
  return n
}

/** A tapered cylinder from `a` to `b`. */
export function limb(a: Vector3, b: Vector3, r0: number, r1: number, segments = 6) {
  const dir = b.clone().sub(a)
  const g = new CylinderGeometry(r1, r0, dir.length(), segments, 1, true)
  g.translate(0, dir.length() / 2, 0)
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()))
  g.translate(a.x, a.y, a.z)
  return solid(g, (p) => BARK.clone().multiplyScalar(0.7 + 0.04 * p.y))
}

export interface CrownSpec {
  /** Ellipsoid the leaves fill: centre and radii. */
  centre: [number, number, number]
  radii: [number, number, number]
  cards: number
  cardSize: [number, number]
  /** Leaf tones, deep inside to sunlit outside. */
  deep: string
  lit: string
  seed: number
  /** Inner mass, as a fraction of the radii. */
  core?: number
}

/**
 * The crown: an opaque inner mass so it never reads as see-through, and cards scattered through
 * the outer shell of the ellipsoid, each facing a random way, with normals bent outward.
 */
export function crown(s: CrownSpec) {
  const rand = rng(s.seed)
  const [cx, cy, cz] = s.centre
  const [rx, ry, rz] = s.radii
  const cDeep = new Color(s.deep)
  const cLit = new Color(s.lit)
  const shade = (p: Vector3) => {
    // Up and outward: more light. Low and inside: less.
    const ex = (p.x - cx) / rx
    const ey = (p.y - cy) / ry
    const ez = (p.z - cz) / rz
    const out = Math.min(1, Math.hypot(ex, ey, ez))
    const t = Math.min(1, Math.max(0, 0.15 + out * 0.5 + ey * 0.35))
    return cDeep.clone().lerp(cLit, t)
  }

  const parts: BufferGeometry[] = []
  const core = s.core ?? 0.55
  const ico = new IcosahedronGeometry(1, 2)
  // Lumpy, so where it shows between the cards it reads as more leaves, not a ball.
  const ip = ico.getAttribute('position')
  for (let i = 0; i < ip.count; i++) {
    const x = ip.getX(i)
    const y = ip.getY(i)
    const z = ip.getZ(i)
    const k = 1 + 0.22 * Math.sin(x * 5.1 + 1.3) * Math.sin(y * 4.3 + 0.7) * Math.sin(z * 5.7 + 2.1)
    ip.setXYZ(i, x * k, y * k, z * k)
  }
  ico.scale(rx * core, ry * core, rz * core)
  ico.translate(cx, cy, cz)
  parts.push(solid(ico, (p) => shade(p).multiplyScalar(0.55)))

  const pos: number[] = []
  const nor: number[] = []
  const uvs: number[] = []
  const col: number[] = []
  const q = new Quaternion()
  const corner = new Vector3()
  const centre = new Vector3()
  const normal = new Vector3()
  for (let i = 0; i < s.cards; i++) {
    // A point in the outer shell, denser toward the top.
    const u = rand() * 2 - 1
    const th = rand() * Math.PI * 2
    const v = Math.sqrt(1 - u * u)
    const shell = 0.5 + Math.pow(rand(), 0.5) * 0.55
    const dir = new Vector3(v * Math.cos(th), Math.abs(u) * (u < -0.3 ? -0.8 : 1), v * Math.sin(th)).normalize()
    centre.set(cx + dir.x * rx * shell, cy + dir.y * ry * shell, cz + dir.z * rz * shell)
    q.setFromAxisAngle(new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), rand() * Math.PI * 2)
    const w = s.cardSize[0] * (0.75 + rand() * 0.5)
    const h = s.cardSize[1] * (0.75 + rand() * 0.5)
    // The leaves are the texture's upper half.
    const corners: [number, number, number, number][] = [
      [-w / 2, -h / 2, 0, 0.5],
      [w / 2, -h / 2, 1, 0.5],
      [w / 2, h / 2, 1, 1],
      [-w / 2, h / 2, 0, 1],
    ]
    const c = shade(centre).multiplyScalar(0.9 + rand() * 0.2)
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const [x, y, uu, vv] = corners[k]
      corner.set(x, y, 0).applyQuaternion(q).add(centre)
      // Normal: out from the crown's centre (ellipsoid-corrected), as if the crown were one surface.
      normal.set((corner.x - cx) / (rx * rx), (corner.y - cy) / (ry * ry), (corner.z - cz) / (rz * rz)).normalize()
      pos.push(corner.x, corner.y, corner.z)
      nor.push(normal.x, normal.y, normal.z)
      uvs.push(uu, vv)
      col.push(c.r, c.g, c.b)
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

export const join = (gs: BufferGeometry[]) => {
  const g = mergeGeometries(gs.map((p) => (p.index ? p.toNonIndexed() : p)))!
  gs.forEach((p) => p.dispose())
  g.computeBoundingSphere()
  return g
}

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** A broad, rounded shade tree, about 9 m (neem, peepal): street trees and the bulk of the planting. */
function canopyTree() {
  return join([
    limb(v(0, 0, 0), v(0.15, 3.4, -0.05), 0.3, 0.2, 7),
    limb(v(0.15, 3.2, -0.05), v(1.6, 5.4, 0.6), 0.16, 0.07),
    limb(v(0.15, 3.2, -0.05), v(-1.5, 5.6, -0.4), 0.16, 0.07),
    limb(v(0.15, 3.3, -0.05), v(0.2, 6.6, -1.2), 0.15, 0.06),
    limb(v(0.15, 3.0, -0.05), v(-0.3, 5.2, 1.5), 0.13, 0.06),
    ...crown({ centre: [0, 6.0, 0], radii: [3.2, 2.6, 3.0], cards: 300, cardSize: [1.8, 1.8], deep: '#1a2b14', lit: '#5f7a3a', seed: 11 }),
  ])
}

/** A wide umbrella on a short trunk (rain tree, gulmohar): parks and open land. */
function spreadingTree() {
  return join([
    limb(v(0, 0, 0), v(-0.2, 2.8, 0.1), 0.36, 0.24, 7),
    limb(v(-0.2, 2.6, 0.1), v(2.8, 4.9, 0.5), 0.18, 0.08),
    limb(v(-0.2, 2.6, 0.1), v(-3.0, 5.0, -0.3), 0.18, 0.08),
    limb(v(-0.2, 2.7, 0.1), v(0.4, 5.1, 2.8), 0.16, 0.07),
    limb(v(-0.2, 2.7, 0.1), v(0.1, 5.2, -2.9), 0.16, 0.07),
    ...crown({ centre: [0, 5.6, 0], radii: [4.6, 1.9, 4.3], cards: 380, cardSize: [1.9, 1.6], deep: '#1c2d15', lit: '#667f3f', seed: 23, core: 0.5 }),
  ])
}

/** The tall, narrow mast tree (Polyalthia, 'Ashoka'): the classic avenue planting, about 11 m. */
function columnarTree() {
  return join([
    limb(v(0, 0, 0), v(0, 9.5, 0), 0.17, 0.06, 6),
    ...crown({ centre: [0, 6.0, 0], radii: [1.35, 4.9, 1.35], cards: 220, cardSize: [1.0, 1.4], deep: '#122312', lit: '#4a6831', seed: 37, core: 0.62 }),
  ])
}

/** A low clipped shrub, about 1.2 m, for medians and verges. */
function shrub() {
  return join(crown({ centre: [0, 0.65, 0], radii: [0.85, 0.6, 0.85], cards: 34, cardSize: [0.7, 0.7], deep: '#1b2e16', lit: '#5d7a3a', seed: 51, core: 0.7 }))
}

let geometries: Record<TreeKind, BufferGeometry> | null = null

/** One geometry per kind, built once and shared by every view of the plan. */
export function treeGeometries() {
  geometries ??= { canopy: canopyTree(), spreading: spreadingTree(), columnar: columnarTree(), shrub: shrub() }
  return geometries
}
