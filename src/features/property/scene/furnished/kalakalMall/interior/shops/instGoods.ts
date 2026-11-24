import {
  BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry,
  SRGBColorSpace, TorusGeometry, Vector2, type Material, type Object3D,
} from 'three'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { tube } from './cafe'
import { at, mesh, PI } from './kit'

/*
 * The instruments of Encore Music (2-03), modelled to their real dimensions: acoustic and classical
 * guitars (dreadnought outline, spruce top, rosette, bridge and saddle, frets placed by the
 * twelfth-root rule on the true scale length, six strings from saddle to nut, tuners), solid-body
 * electrics in three outlines (S-type, single-cut, T-type) with their pickups, bridges, knobs and
 * scratchplates, a four-string bass, violin and ukulele; a five-piece drum kit with cymbals; a
 * digital piano with all 88 keys; amplifiers, a speaker cabinet, studio monitors, a mixer, a
 * microphone, headphones, a turntable and records, pedals and strings. Each stands on local y = 0,
 * its front to +z. And the sound: every demo is synthesised in the browser (a plucked string by
 * Karplus-Strong, a piano by partials, drums by noise and swept sines, a bowed violin).
 */

const SCRIPT = '"Yellowtail", "Brush Script MT", cursive'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

/* ---------- materials ---------- */

const spruce: Paint = (g, w, h) => {
  g.fillStyle = '#d8b57a'
  g.fillRect(0, 0, w, h)
  const r = rng(1201)
  for (let i = 0; i < 140; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '150,110,60' : '240,215,170'},${0.05 + r() * 0.1})`
    g.fillRect(r() * w, 0, 0.6 + r() * 1.6, h)
  }
}
const darkWood = (base: string, seed: number): Paint => (g, w, h) => {
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  const r = rng(seed)
  for (let i = 0; i < 200; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '20,10,5' : '140,90,50'},${0.08 + r() * 0.14})`
    g.lineWidth = 0.6 + r() * 1.6
    g.beginPath()
    const x = r() * w
    g.moveTo(x, 0)
    g.bezierCurveTo(x + (r() - 0.5) * 12, h * 0.3, x + (r() - 0.5) * 12, h * 0.7, x + (r() - 0.5) * 6, h)
    g.stroke()
  }
}
/** A sunburst: the colour at the centre darkening to the edge, over the wood's figure. */
const burst = (centre: string, edge: string, figure = true): Paint => (g, w, h) => {
  if (figure) spruce(g, w, h)
  const gr = g.createRadialGradient(w / 2, h * 0.4, w * 0.08, w / 2, h * 0.42, w * 0.62)
  gr.addColorStop(0, centre)
  gr.addColorStop(0.55, centre)
  gr.addColorStop(0.8, edge.replace(')', ',.85)').replace('rgb', 'rgba'))
  gr.addColorStop(1, edge)
  g.globalAlpha = figure ? 0.78 : 1
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  g.globalAlpha = 1
}

export function instMaterials(e: FloorCtx) {
  const env = e.m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.5) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const canvas = (w: number, h: number, paint: Paint) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d')!, w, h)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  /** A body-top texture laid on a shape w × h (metres) centred on x, from y = 0. */
  const topTex = (paint: Paint, w: number, h: number) => {
    const t = canvas(256, 320, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / w, 1 / h)
    t.offset.set(0.5, 0)
    return t
  }
  const finishes = new Map<string, Material>()
  /** A gloss finish on a body: a solid colour, a burst, or natural spruce. */
  const finish = (kind: string, w: number, h: number) => {
    const key = `${kind}|${w}|${h}`
    let m = finishes.get(key)
    if (m) return m
    const [type, a, b] = kind.split(':')
    const map = type === 'natural' ? topTex(spruce, w, h) : type === 'burst' ? topTex(burst(a, b), w, h) : type === 'solidburst' ? topTex(burst(a, b, false), w, h) : undefined
    m = phys({ map, color: type === 'solid' ? a : '#ffffff', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06 }, 0.9)
    finishes.set(key, m)
    return m
  }
  const wood = (base: string, seed: number, gloss = true) => {
    const t = canvas(256, 256, darkWood(base, seed))
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / 0.12, 1 / 0.4)
    return phys({ map: t, roughness: gloss ? 0.25 : 0.55, clearcoat: gloss ? 0.8 : 0, clearcoatRoughness: 0.1 }, 0.6)
  }
  return {
    std,
    phys,
    canvas,
    finish,
    rosewood: wood('#4a2a1a', 31),
    mahogany: wood('#6b3a22', 32),
    maple: phys({ color: '#e2c28e', roughness: 0.3, clearcoat: 0.6 }, 0.4),
    ebony: std({ color: '#1a1512', roughness: 0.4 }, 0.3),
    rosewoodBoard: std({ color: '#3a2216', roughness: 0.5 }, 0.2),
    bone: std({ color: '#efe8d6', roughness: 0.35 }, 0.3),
    nickel: std({ color: '#d7d9dc', metalness: 1, roughness: 0.18 }, 1.2),
    chrome: std({ color: '#eceef1', metalness: 1, roughness: 0.06 }, 1.5),
    gold: std({ color: '#d9b56c', metalness: 1, roughness: 0.2 }, 1.2),
    string: std({ color: '#cfd2d4', metalness: 1, roughness: 0.25 }, 1.0),
    bronzeString: std({ color: '#c99a5a', metalness: 1, roughness: 0.3 }, 1.0),
    black: std({ color: '#111111', roughness: 0.4 }, 0.4),
    blackGloss: phys({ color: '#0c0c0c', roughness: 0.15, clearcoat: 1 }, 1.0),
    white: std({ color: '#f2f0ea', roughness: 0.35 }, 0.3),
    tort: std({ color: '#3a1a0e', roughness: 0.3 }, 0.4),
    hole: std({ color: '#0a0806', roughness: 0.9 }, 0),
    head: phys({ color: '#efece4', roughness: 0.6, sheen: 0.3 }, 0.1),
    cymbal: std({ color: '#c99a45', metalness: 1, roughness: 0.32 }, 1.1),
    tolex: std({ color: '#141414', roughness: 0.8 }, 0.1),
    grille: std({ map: (() => { const t = canvas(64, 64, (g, w, h) => { g.fillStyle = '#2a2622'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a443c'; for (let i = 0; i < w; i += 4) for (let j = (i / 4) % 2 ? 0 : 2; j < h; j += 4) g.fillRect(i, j, 2, 2) }); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(12, 12); return t })(), roughness: 0.9 }, 0.02),
    tan: std({ color: '#c9b48a', roughness: 0.85 }, 0.05),
    cone: std({ color: '#f2efe8', roughness: 0.6 }, 0.1),
    rubber: std({ color: '#191919', roughness: 0.8 }, 0.05),
    vinyl: phys({ color: '#0d0d0e', roughness: 0.25, clearcoat: 0.6 }, 0.8),
  }
}
export type IM = ReturnType<typeof instMaterials>

/* ---------- guitars ---------- */

/** A closed outline through points (a smooth spline), as a Shape. */
function outline(pts: [number, number][]) {
  const s = new Shape()
  s.moveTo(pts[0][0], pts[0][1])
  s.splineThru(pts.slice(1).concat([pts[0]]).map(([x, y]) => new Vector2(x, y)))
  return s
}
/** Mirror a right-hand half (from bottom centre up to top centre) into a closed loop. */
const symmetric = (right: [number, number][]): [number, number][] => [...right, ...right.slice(1, -1).reverse().map(([x, y]): [number, number] => [-x, y])]
const OUT = {
  dread: symmetric([[0, 0], [0.12, 0.012], [0.185, 0.07], [0.2, 0.15], [0.19, 0.23], [0.148, 0.29], [0.142, 0.315], [0.152, 0.37], [0.145, 0.44], [0.105, 0.49], [0.04, 0.505], [0, 0.505]]),
  classical: symmetric([[0, 0], [0.11, 0.012], [0.17, 0.07], [0.182, 0.14], [0.17, 0.21], [0.13, 0.27], [0.125, 0.3], [0.138, 0.36], [0.128, 0.43], [0.09, 0.475], [0.035, 0.485], [0, 0.485]]),
  uke: symmetric([[0, 0], [0.06, 0.006], [0.09, 0.04], [0.098, 0.08], [0.085, 0.12], [0.07, 0.145], [0.075, 0.18], [0.065, 0.215], [0.035, 0.235], [0, 0.238]]),
  violin: symmetric([[0, 0], [0.06, 0.006], [0.095, 0.04], [0.102, 0.09], [0.092, 0.125], [0.06, 0.148], [0.058, 0.19], [0.086, 0.214], [0.083, 0.27], [0.058, 0.33], [0, 0.356]]),
  strat: [[0, 0], [0.1, 0.012], [0.155, 0.06], [0.166, 0.13], [0.14, 0.2], [0.112, 0.25], [0.118, 0.3], [0.14, 0.35], [0.132, 0.4], [0.105, 0.43], [0.075, 0.395], [0.04, 0.375], [-0.04, 0.38], [-0.075, 0.41], [-0.11, 0.47], [-0.148, 0.44], [-0.152, 0.37], [-0.126, 0.3], [-0.12, 0.25], [-0.15, 0.2], [-0.168, 0.13], [-0.158, 0.06], [-0.1, 0.012]] as [number, number][],
  lp: [[0, 0], [0.11, 0.012], [0.163, 0.07], [0.17, 0.15], [0.142, 0.22], [0.123, 0.27], [0.128, 0.31], [0.11, 0.35], [0.075, 0.365], [0.06, 0.4], [0.04, 0.42], [-0.04, 0.428], [-0.085, 0.415], [-0.118, 0.375], [-0.126, 0.31], [-0.12, 0.27], [-0.142, 0.22], [-0.17, 0.15], [-0.163, 0.07], [-0.11, 0.012]] as [number, number][],
  tele: [[0, 0], [0.11, 0.01], [0.158, 0.06], [0.163, 0.15], [0.14, 0.25], [0.128, 0.3], [0.1, 0.33], [0.07, 0.34], [0.05, 0.38], [0.035, 0.4], [-0.035, 0.405], [-0.09, 0.4], [-0.13, 0.36], [-0.15, 0.3], [-0.163, 0.15], [-0.158, 0.06], [-0.11, 0.01]] as [number, number][],
  pbass: [[0, 0], [0.11, 0.013], [0.168, 0.07], [0.178, 0.15], [0.15, 0.22], [0.12, 0.27], [0.126, 0.32], [0.15, 0.38], [0.14, 0.44], [0.11, 0.47], [0.075, 0.43], [0.04, 0.41], [-0.04, 0.415], [-0.08, 0.45], [-0.115, 0.53], [-0.158, 0.5], [-0.16, 0.42], [-0.13, 0.33], [-0.128, 0.27], [-0.16, 0.21], [-0.18, 0.14], [-0.17, 0.065], [-0.11, 0.013]] as [number, number][],
}

export type GuitarKind = 'acoustic' | 'classical' | 'strat' | 'lp' | 'tele' | 'bass' | 'uke'
export interface GuitarSpec {
  kind: GuitarKind
  /** 'natural', 'burst:#centre:#edge', 'solid:#hex', 'solidburst:...'. */
  finish: string
  guard?: Material
  hardware?: Material
  /** Fretboard maple instead of rosewood. */
  mapleBoard?: boolean
}

/**
 * A guitar standing on its end, origin at the bottom of the body, the neck up +y, the top facing
 * +z. Frets lie on the true scale by the twelfth-root rule; strings run from saddle to nut.
 */
export function guitar(M: IM, p: Object3D, spec: GuitarSpec) {
  const g = new Group()
  p.add(g)
  const k = spec.kind
  const acoustic = k === 'acoustic' || k === 'classical' || k === 'uke'
  const out = k === 'acoustic' ? OUT.dread : k === 'classical' ? OUT.classical : k === 'uke' ? OUT.uke : k === 'strat' ? OUT.strat : k === 'lp' ? OUT.lp : k === 'tele' ? OUT.tele : OUT.pbass
  const bodyLen = Math.max(...out.map((q) => q[1]))
  const bodyW = Math.max(...out.map((q) => q[0])) - Math.min(...out.map((q) => q[0]))
  const depth = k === 'acoustic' ? 0.11 : k === 'classical' ? 0.095 : k === 'uke' ? 0.065 : k === 'lp' ? 0.052 : 0.045
  const scale = k === 'bass' ? 0.864 : k === 'uke' ? 0.33 : k === 'lp' ? 0.628 : k === 'classical' ? 0.65 : k === 'acoustic' ? 0.645 : 0.648
  // Where the neck joins the body: the 14th fret on an acoustic, 12th on a classical, 21st/16th on electrics.
  const joinFret = k === 'acoustic' ? 14 : k === 'classical' || k === 'uke' ? 12 : k === 'lp' ? 16 : k === 'bass' ? 18 : 21
  const fretPos = (n: number) => scale * (1 - Math.pow(2, -n / 12))
  const joinY = k === 'lp' ? 0.42 : k === 'tele' ? 0.4 : k === 'strat' ? 0.375 : k === 'bass' ? 0.41 : bodyLen - 0.005
  const saddleY = joinY - (scale - fretPos(joinFret))
  const nutY = saddleY + scale
  const strings = k === 'bass' ? 4 : k === 'uke' ? 4 : 6
  const shape = outline(out)
  const bevel = acoustic ? 0.004 : 0.008
  const bodyGeo = new ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 })
  bodyGeo.translate(0, 0, -depth / 2 + bevel)
  const fin = spec.finish
  const finMat = M.finish(fin, bodyW, bodyLen)
  // The body: for an acoustic the sides and back in rosewood/mahogany and a separate top; for
  // an electric the finish all over.
  mesh(g, bodyGeo, acoustic ? (k === 'acoustic' ? M.rosewood : M.mahogany) : finMat)
  const topZ = depth / 2 + 0.0005
  if (acoustic) {
    const top = mesh(g, new ShapeGeometry(shape, 24), finMat, 0, 0, topZ, false)
    void top
    // Binding round the top's edge.
    const pts = shape.getSpacedPoints(80)
    for (let i = 0; i < pts.length - 1; i++) tube(g, [pts[i].x, pts[i].y, topZ - 0.001], [pts[i + 1].x, pts[i + 1].y, topZ - 0.001], 0.0022, M.bone, 3)
    // Soundhole and rosette.
    const hy = k === 'uke' ? 0.16 : k === 'classical' ? 0.32 : 0.34
    const hr = k === 'uke' ? 0.025 : 0.045
    mesh(g, new CylinderGeometry(hr, hr, 0.002, 40), M.hole, 0, hy, topZ + 0.0002, false).rotation.x = PI / 2
    for (const [rr, w] of [[hr + 0.006, 0.0015], [hr + 0.012, 0.003], [hr + 0.019, 0.0012]] as const) mesh(g, new TorusGeometry(rr, w, 4, 48), k === 'classical' ? M.mahogany : M.ebony, 0, hy, topZ + 0.0004, false)
    // Pickguard (steel-string), bridge and saddle.
    if (k === 'acoustic') {
      const pg = outline([[0.03, hy - 0.06], [0.11, hy - 0.05], [0.13, hy + 0.01], [0.1, hy + 0.06], [0.05, hy + 0.03]])
      mesh(g, new ShapeGeometry(pg, 12), spec.guard ?? M.tort, 0, 0, topZ + 0.0006, false)
    }
    const bw = k === 'uke' ? 0.07 : 0.17
    const b = mesh(g, new BoxGeometry(bw, 0.03, 0.008), M.ebony, 0, saddleY - 0.008, topZ + 0.004)
    void b
    mesh(g, new BoxGeometry(bw * 0.45, 0.003, 0.012), M.bone, 0, saddleY, topZ + 0.008, false)
    if (k === 'acoustic') for (let i = 0; i < 6; i++) mesh(g, new CylinderGeometry(0.003, 0.003, 0.004, 8), M.bone, -0.025 + i * 0.01, saddleY - 0.014, topZ + 0.009, false).rotation.x = PI / 2
  } else {
    // Scratchplate, pickups, bridge and knobs of the kind.
    const guard = spec.guard ?? M.white
    const pz = topZ + 0.0015
    if (k === 'strat' || k === 'bass') {
      const pg = outline(k === 'strat'
        ? [[-0.02, 0.13], [0.1, 0.12], [0.12, 0.2], [0.09, 0.27], [0.06, 0.36], [0.03, 0.39], [-0.04, 0.39], [-0.08, 0.38], [-0.12, 0.32], [-0.11, 0.25], [-0.07, 0.2]]
        : [[0.01, 0.2], [0.09, 0.22], [0.1, 0.3], [0.06, 0.4], [-0.04, 0.4], [-0.09, 0.42], [-0.12, 0.38], [-0.09, 0.3], [-0.05, 0.26]])
      mesh(g, new ShapeGeometry(pg, 16), guard, 0, 0, pz, false)
    }
    if (k === 'lp') {
      const pg = outline([[0.04, 0.27], [0.1, 0.28], [0.11, 0.34], [0.07, 0.38], [0.04, 0.36]])
      mesh(g, new ShapeGeometry(pg, 10), guard, 0, 0, pz + 0.006, false)
    }
    const hw = spec.hardware ?? M.chrome
    const coil = (y: number, tilt = 0, cover = M.white) => {
      const c = mesh(g, new BoxGeometry(0.07, 0.017, 0.006), cover, 0, y, pz + 0.003)
      c.rotation.z = tilt
      for (let i = 0; i < 6; i++) mesh(g, new CylinderGeometry(0.0022, 0.0022, 0.002, 8), M.nickel, -0.025 + i * 0.01, y + Math.sin(tilt) * (-0.025 + i * 0.01), pz + 0.0065, false).rotation.x = PI / 2
    }
    const humbucker = (y: number) => {
      mesh(g, new BoxGeometry(0.07, 0.038, 0.008), hw, 0, y, pz + 0.004)
      for (const dy of [-0.009, 0.009]) for (let i = 0; i < 6; i++) mesh(g, new CylinderGeometry(0.002, 0.002, 0.002, 8), M.nickel, -0.025 + i * 0.01, y + dy, pz + 0.0085, false).rotation.x = PI / 2
    }
    if (k === 'strat') {
      coil(saddleY + 0.04, 0.12)
      coil(saddleY + 0.1)
      coil(saddleY + 0.155)
      mesh(g, new BoxGeometry(0.075, 0.035, 0.008), hw, 0, saddleY - 0.008, pz + 0.004)
      for (const [x, y] of [[0.075, 0.17], [0.095, 0.13], [0.105, 0.09]]) mesh(g, new CylinderGeometry(0.009, 0.01, 0.012, 16), M.white, x, y, pz + 0.006, false).rotation.x = PI / 2
    } else if (k === 'lp') {
      humbucker(saddleY + 0.035)
      humbucker(saddleY + 0.14)
      mesh(g, new BoxGeometry(0.085, 0.01, 0.012), hw, 0, saddleY, pz + 0.008)
      mesh(g, new BoxGeometry(0.085, 0.012, 0.012), hw, 0, saddleY - 0.03, pz + 0.008)
      for (const [x, y] of [[0.075, 0.13], [0.115, 0.1], [0.08, 0.07], [0.12, 0.05]]) mesh(g, new CylinderGeometry(0.011, 0.012, 0.016, 16), spec.hardware === M.gold ? M.gold : M.blackGloss, x, y, pz + 0.008, false).rotation.x = PI / 2
      // Cream binding round the top.
      const pts = shape.getSpacedPoints(80)
      for (let i = 0; i < pts.length - 1; i++) tube(g, [pts[i].x, pts[i].y, topZ - 0.002], [pts[i + 1].x, pts[i + 1].y, topZ - 0.002], 0.0024, M.bone, 3)
    } else if (k === 'tele') {
      const pg = outline([[-0.06, 0.18], [0.02, 0.2], [0.05, 0.3], [0.03, 0.37], [-0.05, 0.37], [-0.1, 0.32], [-0.1, 0.22]])
      mesh(g, new ShapeGeometry(pg, 12), guard, 0, 0, pz, false)
      mesh(g, new BoxGeometry(0.08, 0.075, 0.004), hw, 0, saddleY + 0.01, pz + 0.002)
      coil(saddleY + 0.025, 0.12, M.black)
      coil(saddleY + 0.14, 0, M.chrome)
      mesh(g, new BoxGeometry(0.03, 0.12, 0.004), hw, 0.09, 0.13, pz + 0.002).rotation.z = 0.35
    } else if (k === 'bass') {
      const sp = mesh(g, new BoxGeometry(0.035, 0.018, 0.008), M.black, -0.018, saddleY + 0.13, pz + 0.004)
      sp.rotation.z = 0.05
      mesh(g, new BoxGeometry(0.035, 0.018, 0.008), M.black, 0.018, saddleY + 0.11, pz + 0.004)
      mesh(g, new BoxGeometry(0.07, 0.04, 0.006), hw, 0, saddleY - 0.008, pz + 0.003)
      for (const [x, y] of [[0.09, 0.15], [0.1, 0.11]]) mesh(g, new CylinderGeometry(0.01, 0.011, 0.012, 16), M.chrome, x, y, pz + 0.006, false).rotation.x = PI / 2
    }
  }
  // The neck and fretboard, nut, frets and markers.
  const board = spec.mapleBoard ? M.maple : M.rosewoodBoard
  const wNut = k === 'bass' ? 0.042 : k === 'classical' ? 0.052 : k === 'uke' ? 0.035 : 0.043
  const wEnd = wNut + (k === 'classical' ? 0.008 : 0.013)
  const bStart = joinY - (acoustic ? 0.09 : 0.06)
  const bLen = nutY - bStart
  const boardZ = topZ + (acoustic ? 0.003 : 0.006)
  const bshape = new Shape()
  bshape.moveTo(-wEnd / 2, 0)
  bshape.lineTo(wEnd / 2, 0)
  bshape.lineTo(wNut / 2, bLen)
  bshape.lineTo(-wNut / 2, bLen)
  bshape.closePath()
  const bgeo = new ExtrudeGeometry(bshape, { depth: 0.006, bevelEnabled: false })
  mesh(g, bgeo, board, 0, bStart, boardZ - 0.003)
  // The neck behind it, rounded.
  const neck = mesh(g, new CylinderGeometry(1, 1, nutY - joinY + 0.04, 16, 1, false, PI / 2, PI), spec.mapleBoard || k === 'strat' || k === 'tele' ? M.maple : M.mahogany, 0, (nutY + joinY) / 2 - 0.02, boardZ - 0.003)
  neck.scale.set((wNut + wEnd) / 4, 1, 0.02)
  mesh(g, new BoxGeometry(wNut, 0.005, 0.008), M.bone, 0, nutY + 0.0025, boardZ + 0.004, false)
  const frets = k === 'classical' || k === 'uke' ? 18 : k === 'bass' ? 20 : 21
  for (let n = 1; n <= frets; n++) {
    const y = nutY - fretPos(n)
    if (y < bStart + 0.004) break
    const w = wNut + (wEnd - wNut) * ((nutY - y) / bLen)
    mesh(g, new BoxGeometry(w, 0.0018, 0.0016), M.nickel, 0, y, boardZ + 0.0035, false)
    if (!(k === 'classical') && [3, 5, 7, 9, 15, 17].includes(n)) mesh(g, new CylinderGeometry(0.003, 0.003, 0.001, 12), spec.mapleBoard ? M.black : M.bone, 0, y + (fretPos(n) - fretPos(n - 1)) / 2, boardZ + 0.0031, false).rotation.x = PI / 2
    if (n === 12 && k !== 'classical') for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.003, 0.003, 0.001, 12), spec.mapleBoard ? M.black : M.bone, sx * 0.01, y + (fretPos(12) - fretPos(11)) / 2, boardZ + 0.0031, false).rotation.x = PI / 2
  }
  // The headstock and its tuners.
  const hs = at(g, 0, nutY + 0.005, boardZ - 0.004, 0)
  const tilted = acoustic || k === 'lp'
  if (tilted) hs.rotation.x = -0.24
  const hLen = k === 'bass' ? 0.21 : k === 'uke' ? 0.1 : k === 'strat' || k === 'tele' ? 0.19 : 0.185
  const inline = k === 'strat' || k === 'tele' || k === 'bass'
  const headMat = acoustic || k === 'lp' ? M.blackGloss : spec.mapleBoard || k !== 'bass' ? M.maple : M.maple
  if (inline) {
    const hsh = outline(k === 'tele'
      ? [[-0.022, 0], [0.022, 0], [0.03, 0.03], [0.035, 0.17], [0.02, 0.19], [-0.02, 0.19], [-0.03, 0.17]]
      : [[-0.022, 0], [0.022, 0], [0.028, 0.04], [0.025, 0.12], [0.04, 0.16], [0.042, 0.2], [0.015, 0.21], [-0.03, 0.18], [-0.035, 0.1], [-0.03, 0.03]])
    mesh(hs, new ExtrudeGeometry(hsh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), headMat, 0, 0, -0.012)
  } else {
    const w0 = k === 'uke' ? 0.045 : 0.075
    const hsh = outline([[-wNut / 2, 0], [wNut / 2, 0], [w0 / 2, hLen * 0.3], [w0 / 2 + 0.005, hLen], [0, hLen + 0.01], [-w0 / 2 - 0.005, hLen], [-w0 / 2, hLen * 0.3]])
    mesh(hs, new ExtrudeGeometry(hsh, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), headMat, 0, 0, -0.013)
    if (k === 'classical' || k === 'uke') for (const sx of [-1, 1]) mesh(hs, new BoxGeometry(0.014, hLen * 0.6, 0.016), M.hole, sx * 0.014, hLen * 0.55, -0.005, false)
  }
  const pegs = strings
  for (let i = 0; i < pegs; i++) {
    let x: number
    let y: number
    let side: number
    if (inline) {
      side = 1
      x = -0.03
      y = 0.04 + i * (k === 'bass' ? 0.042 : 0.026)
    } else {
      const per = pegs / 2
      side = i < per ? -1 : 1
      x = side * ((k === 'uke' ? 0.045 : 0.075) / 2 + 0.004)
      y = hLen * 0.25 + (i % per) * (hLen * 0.6) / Math.max(1, per - 1)
    }
    if (inline) {
      // A post through the face, the key beside it.
      mesh(hs, new CylinderGeometry(0.004, 0.005, 0.012, 10), M.chrome, x + 0.008, y, 0.006, false).rotation.x = PI / 2
      const key = mesh(hs, new BoxGeometry(k === 'bass' ? 0.03 : 0.016, 0.012, 0.004), M.chrome, x - (k === 'bass' ? 0.018 : 0.014), y, -0.012, false)
      void key
    } else {
      const shaft = mesh(hs, new CylinderGeometry(0.0025, 0.0025, 0.022, 8), M.nickel, x + side * 0.008, y, -0.005, false)
      shaft.rotation.z = PI / 2
      const btn = mesh(hs, new CylinderGeometry(0.008, 0.008, 0.004, 14), k === 'classical' || k === 'uke' ? M.bone : M.nickel, x + side * 0.02, y, -0.005, false)
      btn.rotation.z = PI / 2
      btn.scale.set(1, 1, 1.3)
    }
  }
  // The strings from the saddle to the nut, spreading to their spacing at each end.
  const sp0 = k === 'bass' ? 0.019 : k === 'uke' ? 0.01 : k === 'classical' ? 0.0118 : 0.0105
  const sp1 = (wNut - 0.008) / (strings - 1)
  const zS = acoustic ? topZ + 0.012 : topZ + 0.013
  for (let i = 0; i < strings; i++) {
    const c = i - (strings - 1) / 2
    const r = k === 'bass' ? 0.0011 - i * 0.00012 : 0.0007 - i * 0.00006
    tube(g, [c * sp0, saddleY, zS], [c * sp1, nutY, boardZ + 0.008], Math.max(0.00035, r), k === 'classical' || k === 'uke' ? M.bone : acoustic ? M.bronzeString : M.string, 3)
  }
  g.userData.len = nutY + hLen
  return g
}

/** A small black A-frame guitar stand; the guitar leans back onto its yoke. Origin at its foot. */
export function guitarStand(M: IM, p: Object3D) {
  const g = new Group()
  p.add(g)
  for (const sx of [-1, 1]) tube(g, [sx * 0.14, 0, 0.12], [sx * 0.02, 0.05, -0.02], 0.006, M.black, 6)
  tube(g, [0, 0.0, -0.18], [0, 0.6, -0.12], 0.007, M.black, 6)
  mesh(g, new BoxGeometry(0.32, 0.02, 0.05), M.black, 0, 0.04, 0.1)
  mesh(g, new TorusGeometry(0.03, 0.006, 6, 16, PI), M.rubber, 0, 0.6, -0.11, false).rotation.z = PI
  return g
}

/* ---------- violin ---------- */

export function violin(M: IM, p: Object3D, varnish: string) {
  const g = new Group()
  p.add(g)
  const shape = outline(OUT.violin)
  const ribs = 0.032
  const geo = new ExtrudeGeometry(shape, { depth: ribs, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.003, bevelSegments: 4, curveSegments: 12 })
  geo.translate(0, 0, -ribs / 2)
  const v = M.phys({ color: varnish, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }, 0.7)
  mesh(g, geo, v)
  const tz = ribs / 2 + 0.006
  // F-holes, the bridge, the tailpiece and chinrest.
  for (const sx of [-1, 1]) {
    const f = mesh(g, new BoxGeometry(0.004, 0.07, 0.002), M.hole, sx * 0.03, 0.17, tz + 0.001, false)
    f.rotation.z = sx * 0.12
  }
  mesh(g, new BoxGeometry(0.042, 0.003, 0.03), M.maple, 0, 0.175, tz + 0.015, false)
  mesh(g, new BoxGeometry(0.04, 0.11, 0.006), M.ebony, 0, 0.07, tz + 0.006)
  mesh(g, new CylinderGeometry(0.04, 0.042, 0.012, 20), M.ebony, 0.03, 0.012, tz + 0.008, false).rotation.x = PI / 2
  // Neck, fingerboard, pegbox and scroll.
  mesh(g, new BoxGeometry(0.025, 0.13, 0.02), v, 0, 0.356 + 0.065, 0.0)
  mesh(g, new BoxGeometry(0.03, 0.27, 0.006), M.ebony, 0, 0.356 - 0.03, tz + 0.012)
  mesh(g, new BoxGeometry(0.022, 0.07, 0.025), v, 0, 0.52, -0.004)
  const sc = mesh(g, new TorusGeometry(0.014, 0.008, 8, 20, PI * 1.6), v, 0, 0.565, -0.004)
  sc.rotation.y = PI / 2
  for (let i = 0; i < 4; i++) {
    const pg = mesh(g, new CylinderGeometry(0.003, 0.004, 0.05, 8), M.ebony, 0, 0.495 + (i % 2) * 0.025 + Math.floor(i / 2) * 0.012, -0.004, false)
    pg.rotation.z = PI / 2
  }
  for (let i = 0; i < 4; i++) tube(g, [-0.009 + i * 0.006, 0.12, tz + 0.009], [-0.0075 + i * 0.005, 0.486, tz + 0.016], 0.0004, M.string, 3)
  g.userData.len = 0.59
  return g
}

/* ---------- drums ---------- */

/** A drum shell with heads and hoops, its axis along local y, centred. */
function drum(M: IM, p: Object3D, r: number, h: number, wrap: Material, lugs = 8) {
  const g = new Group()
  p.add(g)
  mesh(g, new CylinderGeometry(r, r, h, 48, 1, true), wrap, 0, 0, 0)
  for (const sy of [-1, 1]) {
    mesh(g, new CylinderGeometry(r - 0.002, r - 0.002, 0.002, 48), M.head, 0, sy * (h / 2 + 0.002), 0, false)
    mesh(g, new TorusGeometry(r + 0.003, 0.005, 6, 48), M.chrome, 0, sy * (h / 2), 0, false).rotation.x = PI / 2
  }
  for (let i = 0; i < lugs; i++) {
    const a = (i / lugs) * PI * 2
    mesh(g, new BoxGeometry(0.012, Math.min(0.06, h * 0.5), 0.016), M.chrome, Math.cos(a) * (r + 0.006), 0, Math.sin(a) * (r + 0.006), false).rotation.y = -a
  }
  return g
}
/** A cymbal: a shallow cone with its bell, lathe-turned bronze. */
export function cymbal(M: IM, p: Object3D, r: number) {
  return mesh(p, new LatheGeometry([new Vector2(0.004, 0.026), new Vector2(0.035, 0.024), new Vector2(0.045, 0.014), new Vector2(r * 0.5, 0.008), new Vector2(r, 0), new Vector2(r, -0.002), new Vector2(r * 0.5, 0.006), new Vector2(0.045, 0.012), new Vector2(0.035, 0.022), new Vector2(0.004, 0.024)], 48), M.cymbal, 0, 0, 0)
}
function standTo(M: IM, p: Object3D, x: number, z: number, h: number) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2
    tube(p, [x, 0.25, z], [x + Math.cos(a) * 0.25, 0, z + Math.sin(a) * 0.25], 0.008, M.chrome, 6)
  }
  tube(p, [x, 0, z], [x, h, z], 0.011, M.chrome, 8)
}

/** A five-piece kit facing +z (the drummer at −z): kick, snare, two toms, floor tom, hi-hat, crash, ride, throne. */
export function drumKit(M: IM, p: Object3D, wrapHex: string) {
  const g = new Group()
  p.add(g)
  const wrap = M.phys({ color: wrapHex, roughness: 0.15, clearcoat: 1, metalness: 0.3 }, 1.0)
  const kick = drum(M, g, 0.28, 0.42, wrap, 10)
  kick.rotation.x = PI / 2
  kick.position.set(0, 0.29, 0)
  // The kick's front head carries a port and a band.
  mesh(g, new TorusGeometry(0.065, 0.004, 6, 30), M.black, 0, 0.24, 0.215, false)
  for (const sx of [-1, 1]) tube(g, [sx * 0.24, 0.12, 0.1], [sx * 0.33, 0, 0.18], 0.006, M.chrome, 6)
  // Pedal.
  mesh(g, new BoxGeometry(0.08, 0.02, 0.26), M.black, 0, 0.012, -0.36)
  // Toms on the kick, the floor tom on its legs.
  for (const [x, r, h] of [[-0.13, 0.13, 0.2], [0.14, 0.15, 0.22]] as const) {
    const t = drum(M, g, r, h, wrap, 6)
    t.position.set(x, 0.72, -0.02)
    t.rotation.x = -0.35
    t.rotation.z = -Math.sign(x) * 0.15
  }
  tube(g, [0, 0.57, 0], [0, 0.66, -0.02], 0.012, M.chrome, 6)
  const ft = drum(M, g, 0.2, 0.36, wrap, 8)
  ft.position.set(0.48, 0.48, -0.32)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2 + 0.4
    tube(g, [0.48 + Math.cos(a) * 0.21, 0.45, -0.32 + Math.sin(a) * 0.21], [0.48 + Math.cos(a) * 0.24, 0, -0.32 + Math.sin(a) * 0.24], 0.006, M.chrome, 6)
  }
  // Snare on its stand.
  standTo(M, g, -0.32, -0.32, 0.58)
  const sn = drum(M, g, 0.178, 0.14, M.chrome, 10)
  sn.position.set(-0.32, 0.64, -0.32)
  sn.rotation.x = -0.12
  // Hi-hat, crash and ride.
  standTo(M, g, -0.58, -0.25, 0.9)
  const hh = at(g, -0.58, 0.82, -0.25, 0)
  cymbal(M, hh, 0.178)
  const hh2 = cymbal(M, hh, 0.178)
  hh2.position.y = 0.03
  hh2.rotation.x = PI
  standTo(M, g, -0.48, 0.15, 1.2)
  const cr = at(g, -0.48, 1.22, 0.15, 0)
  cr.rotation.x = 0.3
  cymbal(M, cr, 0.2)
  standTo(M, g, 0.7, 0.05, 1.05)
  const rd = at(g, 0.7, 1.07, 0.05, 0)
  rd.rotation.z = 0.25
  cymbal(M, rd, 0.255)
  // The throne.
  standTo(M, g, 0.02, -0.65, 0.5)
  mesh(g, new CylinderGeometry(0.17, 0.16, 0.09, 24), M.rubber, 0.02, 0.54, -0.65)
  g.userData.wrap = wrap
  return g
}

/* ---------- keys ---------- */

/** A cabinet digital piano, 88 keys, facing +z, its keyboard front at z = 0.18. */
export function digitalPiano(M: IM, p: Object3D, body: Material) {
  const g = new Group()
  p.add(g)
  const W = 1.36
  const keysW = 52 * 0.0225
  mesh(g, new BoxGeometry(W, 0.2, 0.34), body, 0, 0.82, 0)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.03, 0.72, 0.4), body, sx * (W / 2 - 0.015), 0.36, 0)
  mesh(g, new BoxGeometry(W - 0.06, 0.6, 0.02), body, 0, 0.36, -0.15)
  mesh(g, new BoxGeometry(W, 0.06, 0.32), body, 0, 0.96, -0.02)
  // The music rest, the pedals.
  const mr = mesh(g, new BoxGeometry(0.7, 0.2, 0.012), body, 0, 1.08, -0.08)
  mr.rotation.x = -0.25
  for (let i = 0; i < 3; i++) mesh(g, new BoxGeometry(0.04, 0.012, 0.1), M.gold, -0.06 + i * 0.06, 0.06, 0.12, false)
  // The keys: 52 white, 36 black in the groups of two and three.
  const kb = at(g, -keysW / 2, 0.925, 0.03, 0)
  for (let i = 0; i < 52; i++) mesh(kb, new BoxGeometry(0.0215, 0.02, 0.15), M.white, 0.01125 + i * 0.0225, 0, 0.075, false)
  const blackAfter = [0, 2, 3, 5, 6] // within an octave of C D E F G A B: black after C, D, F, G, A
  for (let i = 0; i < 52; i++) {
    // The keyboard starts at A0: white index 0 = A, 1 = B, 2 = C...
    const note = (i + 5) % 7 // 0 = C
    if (i < 51 && blackAfter.includes(note)) mesh(kb, new BoxGeometry(0.012, 0.02, 0.095), M.blackGloss, 0.0225 * (i + 1), 0.012, 0.045, false)
  }
  mesh(g, new BoxGeometry(0.12, 0.012, 0.03), M.black, -0.5, 0.94, -0.06, false)
  return g
}

/* ---------- amplification ---------- */

/** A guitar combo amp: tolex box, grille cloth, the control panel with its knobs, a strap handle. */
export function comboAmp(M: IM, p: Object3D, w: number, h: number, d: number, panel: Material, cloth: Material, knobs = 8) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(w, h, d), M.tolex, 0, h / 2, 0)
  mesh(g, new BoxGeometry(w - 0.05, h * 0.68, 0.01), cloth, 0, h * 0.38, d / 2 + 0.003, false)
  mesh(g, new BoxGeometry(w - 0.05, h * 0.16, 0.012), panel, 0, h * 0.84, d / 2 + 0.003)
  for (let i = 0; i < knobs; i++) {
    const kn = mesh(g, new CylinderGeometry(0.011, 0.012, 0.016, 16), M.black, -w / 2 + 0.07 + (i * (w - 0.14)) / Math.max(1, knobs - 1), h * 0.84, d / 2 + 0.014, false)
    kn.rotation.x = PI / 2
  }
  mesh(g, new BoxGeometry(0.14, 0.02, 0.03), M.black, 0, h + 0.01, 0, false)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new BoxGeometry(0.03, 0.03, 0.03), M.chrome, sx * (w / 2 - 0.01), 0.015, sz * (d / 2 - 0.01), false)
  return g
}
/** A 4×12 speaker cabinet, its grille cloth and corners. */
export function cab412(M: IM, p: Object3D, cloth: Material) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(0.76, 0.76, 0.36), M.tolex, 0, 0.38, 0)
  mesh(g, new BoxGeometry(0.7, 0.68, 0.01), cloth, 0, 0.38, 0.182, false)
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) mesh(g, new BoxGeometry(0.05, 0.05, 0.37), M.chrome, sx * 0.36, 0.38 + sy * 0.36, 0, false)
  return g
}
/** A studio monitor: a black box, the white woofer cone, the tweeter. */
export function monitor(M: IM, p: Object3D) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(0.17, 0.285, 0.22), M.black, 0, 0.1425, 0)
  const c = mesh(g, new CylinderGeometry(0.06, 0.035, 0.02, 32), M.cone, 0, 0.1, 0.105, false)
  c.rotation.x = -PI / 2
  mesh(g, new TorusGeometry(0.063, 0.004, 6, 32), M.black, 0, 0.1, 0.112, false)
  const tw = mesh(g, new SphereGeometry(0.014, 12, 8, 0, PI * 2, 0, PI / 2), M.nickel, 0, 0.225, 0.11, false)
  tw.rotation.x = PI / 2
  return g
}
/** A compact mixer: a sloped panel of knobs in channel strips, faders. */
export function mixer(M: IM, p: Object3D) {
  const g = new Group()
  p.add(g)
  const top = at(g, 0, 0.05, 0, 0)
  top.rotation.x = -0.2
  mesh(top, new BoxGeometry(0.33, 0.06, 0.3), M.black, 0, 0, 0)
  for (let c = 0; c < 6; c++)
    for (let r = 0; r < 5; r++) {
      const kn = mesh(top, new CylinderGeometry(0.006, 0.007, 0.012, 10), [M.white, M.black, M.black, M.black, M.chrome][r], -0.13 + c * 0.04, 0.035, -0.12 + r * 0.035, false)
      void kn
    }
  for (let c = 0; c < 8; c++) mesh(top, new BoxGeometry(0.006, 0.012, 0.012), M.white, -0.13 + c * 0.037, 0.035, 0.1, false)
  return g
}
/** A dynamic vocal microphone on a tripod boom stand. */
export function micStand(M: IM, p: Object3D) {
  const g = new Group()
  p.add(g)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * PI * 2
    tube(g, [0, 0.12, 0], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], 0.007, M.black, 6)
  }
  tube(g, [0, 0, 0], [0, 1.35, 0], 0.011, M.black, 8)
  tube(g, [0, 1.35, 0], [0, 1.5, 0.35], 0.008, M.black, 6)
  const mic = at(g, 0, 1.5, 0.38, 0)
  mic.rotation.x = -0.9
  mesh(mic, new CylinderGeometry(0.02, 0.012, 0.13, 16), M.black, 0, -0.065, 0)
  mesh(mic, new SphereGeometry(0.026, 18, 12), M.nickel, 0, 0.015, 0)
  return g
}
/** Studio headphones: a padded headband, swivel cups. */
export function headphones(M: IM, p: Object3D) {
  const g = new Group()
  p.add(g)
  const band = mesh(g, new TorusGeometry(0.085, 0.008, 8, 32, PI), M.black, 0, 0.09, 0)
  void band
  for (const sx of [-1, 1]) {
    const cup = mesh(g, new CylinderGeometry(0.045, 0.045, 0.035, 24), M.black, sx * 0.085, 0.07, 0)
    cup.rotation.z = PI / 2
    mesh(g, new TorusGeometry(0.036, 0.012, 8, 24), M.rubber, sx * 0.068, 0.07, 0, false).rotation.y = PI / 2
  }
  return g
}

/* ---------- the record player and records ---------- */

/** A direct-drive turntable; returns the platter (to spin) and the group. */
export function turntable(M: IM, p: Object3D) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(0.45, 0.11, 0.35), M.black, 0, 0.055, 0)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new CylinderGeometry(0.03, 0.035, 0.03, 16), M.rubber, sx * 0.18, -0.012, sz * 0.13, false)
  const platter = new Group()
  platter.position.set(-0.05, 0.11, 0.0)
  g.add(platter)
  mesh(platter, new CylinderGeometry(0.15, 0.15, 0.02, 64), M.nickel, 0, 0.01, 0)
  for (let i = 0; i < 4; i++) mesh(platter, new BoxGeometry(0.006, 0.004, 0.004), M.white, Math.cos((i / 4) * PI * 2) * 0.148, 0.012, Math.sin((i / 4) * PI * 2) * 0.148, false)
  mesh(platter, new CylinderGeometry(0.15, 0.15, 0.002, 64), M.vinyl, 0, 0.022, 0)
  mesh(platter, new CylinderGeometry(0.045, 0.045, 0.0022, 32), M.std({ color: '#d1452f', roughness: 0.6 }, 0.1), 0, 0.023, 0, false)
  mesh(platter, new CylinderGeometry(0.0035, 0.0035, 0.02, 8), M.chrome, 0, 0.03, 0, false)
  // The tonearm on its base, the counterweight, the headshell; the start button and pitch slider.
  mesh(g, new CylinderGeometry(0.03, 0.035, 0.02, 24), M.nickel, 0.16, 0.12, -0.08)
  tube(g, [0.16, 0.14, -0.08], [0.06, 0.14, 0.09], 0.004, M.chrome, 8)
  mesh(g, new CylinderGeometry(0.016, 0.016, 0.03, 16), M.nickel, 0.17, 0.14, -0.12, false).rotation.x = PI / 2
  mesh(g, new BoxGeometry(0.018, 0.008, 0.03), M.black, 0.055, 0.138, 0.1, false)
  mesh(g, new BoxGeometry(0.03, 0.006, 0.02), M.white, -0.19, 0.112, 0.14, false)
  mesh(g, new BoxGeometry(0.01, 0.006, 0.08), M.nickel, 0.19, 0.112, 0.1, false)
  return { g, platter }
}

const ALBUMS: [string, string, string, string][] = [
  ['Blue Hours', 'The Harbour Quartet', '#1f3a5f', '#e9d7a6'],
  ['Neon Monsoon', 'Kavya & The Tides', '#d2452f', '#1a1a1a'],
  ['Slow Fire', 'Mara Devlin', '#e9c46a', '#2a2a2a'],
  ['Night Train to Goa', 'Saffron Street', '#2a9d8f', '#f4f1de'],
  ['Paper Moons', 'Ilse Varga Trio', '#f4f1de', '#3d405b'],
  ['Raga for Rain', 'Arjun Sen', '#5c3c92', '#f0c040'],
  ['Copper Sky', 'The Low Rivers', '#b5651d', '#f6efe0'],
  ['Static Hearts', 'NOVA', '#111111', '#ff4f7b'],
]
export const albums = ALBUMS
let sleeveTex: CanvasTexture | null = null
/** One atlas of record sleeves, 4 × 2. */
export function sleeveAtlas() {
  if (sleeveTex) return sleeveTex
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')!
  ALBUMS.forEach(([title, artist, bg, ink], i) => {
    const x = (i % 4) * 256
    const y = Math.floor(i / 4) * 256
    g.fillStyle = bg
    g.fillRect(x, y, 256, 256)
    const r = rng(500 + i)
    g.save()
    g.beginPath()
    g.rect(x, y, 256, 256)
    g.clip()
    g.fillStyle = ink
    g.globalAlpha = 0.85
    const kind = i % 4
    if (kind === 0) for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 128, y + 120, 20 + k * 16, 0, PI * 2); g.lineWidth = 3; g.strokeStyle = ink; g.stroke() }
    if (kind === 1) for (let k = 0; k < 7; k++) g.fillRect(x + 20 + k * 32, y + 60 + r() * 40, 18, 100 + r() * 60)
    if (kind === 2) { g.beginPath(); g.moveTo(x + 40, y + 200); g.lineTo(x + 128, y + 40); g.lineTo(x + 216, y + 200); g.closePath(); g.fill() }
    if (kind === 3) for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(x + r() * 256, y + r() * 200, 3 + r() * 10, 0, PI * 2); g.fill() }
    g.globalAlpha = 1
    g.restore()
    g.fillStyle = ink
    g.font = `700 22px ${SANS}`
    g.textAlign = 'left'
    g.fillText(title.toUpperCase(), x + 16, y + 226, 224)
    g.font = `500 15px ${SANS}`
    g.fillText(artist, x + 16, y + 246, 224)
  })
  sleeveTex = new CanvasTexture(c)
  sleeveTex.colorSpace = SRGBColorSpace
  return sleeveTex
}
/** A record sleeve, 31 cm square, standing; its front +z, its art from the atlas. */
export function sleeve(M: IM, p: Object3D, i: number, mat: Material) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(0.31, 0.31, 0.004), M.black, 0, 0.155, 0)
  const pl = new PlaneGeometry(0.31, 0.31)
  const uv = pl.getAttribute('uv')
  const u0 = (i % 4) * 0.25
  const v0 = 1 - (Math.floor(i / 4) + 1) * 0.5
  for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * 0.25, v0 + uv.getY(k) * 0.5)
  mesh(g, pl, mat, 0, 0.155, 0.0025, false)
  return g
}

/* ---------- small things ---------- */

/** A stompbox: a die-cast box, three knobs, the footswitch, the jacks. */
export function pedal(M: IM, p: Object3D, hex: string) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(0.073, 0.055, 0.129), M.phys({ color: hex, roughness: 0.35, clearcoat: 0.4 }, 0.5), 0, 0.0275, 0)
  for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.008, 0.009, 0.012, 14), M.black, -0.022 + i * 0.022, 0.062, -0.04, false)
  mesh(g, new CylinderGeometry(0.009, 0.009, 0.014, 14), M.chrome, 0, 0.062, 0.035, false)
  return g
}
/** A packet of guitar strings. */
export function strings(M: IM, p: Object3D, hex: string) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(0.115, 0.115, 0.008), M.std({ color: hex, roughness: 0.5 }, 0.2), 0, 0.0575, 0)
  return g
}

/* ---------- the neon ---------- */

/** "Music" in a script, as neon tubes: a white core and a soft halo, on a texture. */
export function neonTexture(text: string) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 384
  const g = c.getContext('2d')!
  g.clearRect(0, 0, c.width, c.height)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `400 250px ${SCRIPT}`
  g.shadowColor = 'rgba(255,240,220,.9)'
  g.shadowBlur = 40
  g.strokeStyle = '#fff6ea'
  g.lineWidth = 14
  g.strokeText(text, c.width / 2, c.height / 2)
  g.shadowBlur = 0
  g.strokeStyle = '#ffffff'
  g.lineWidth = 7
  g.strokeText(text, c.width / 2, c.height / 2)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

/* ---------- sound ---------- */

let ctx: AudioContext | null = null
const audio = () => {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}
const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)
/** A plucked string by Karplus-Strong, rendered to a buffer; `bright` 0…1. */
function pluck(a: AudioContext, f: number, dur: number, bright = 0.5, gain = 0.3) {
  const sr = a.sampleRate
  const n = Math.floor(sr * dur)
  const buf = a.createBuffer(1, n, sr)
  const d = buf.getChannelData(0)
  const period = Math.max(2, Math.round(sr / f))
  const ring = new Float32Array(period)
  const r = rng(Math.round(f))
  for (let i = 0; i < period; i++) ring[i] = (r() * 2 - 1) * gain
  let idx = 0
  const damp = 0.994 + bright * 0.005
  for (let i = 0; i < n; i++) {
    const next = (idx + 1) % period
    const v = (ring[idx] + ring[next]) * 0.5 * damp
    d[i] = ring[idx]
    ring[idx] = v
    idx = next
  }
  return buf
}
function playBuf(a: AudioContext, buf: AudioBuffer, at2: number, gain = 1, dest?: AudioNode) {
  const s = a.createBufferSource()
  s.buffer = buf
  const gn = a.createGain()
  gn.gain.value = gain
  s.connect(gn).connect(dest ?? a.destination)
  s.start(at2)
}
/** Strums a chord (MIDI notes, low to high). */
export function strum(notes: number[], opts: { bright?: number; dist?: boolean; down?: number } = {}) {
  const a = audio()
  const t0 = a.currentTime + 0.05
  let dest: AudioNode = a.destination
  if (opts.dist) {
    const ws = a.createWaveShaper()
    const curve = new Float32Array(1024)
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1
      curve[i] = Math.tanh(x * 6) * 0.6
    }
    ws.curve = curve
    const lp = a.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3800
    ws.connect(lp).connect(a.destination)
    dest = ws
  }
  notes.forEach((m, i) => playBuf(a, pluck(a, freq(m), 3, opts.bright ?? 0.5), t0 + i * (opts.down ?? 0.03), opts.dist ? 1.4 : 0.9, dest))
}
/** A short progression strummed: G, C, D, G on an acoustic; a riff on an electric; a bass line. */
export function guitarDemo(kind: GuitarKind) {
  const a = audio()
  if (kind === 'bass') {
    const line = [40, 40, 43, 45, 40, 47, 45, 43]
    line.forEach((m, i) => setTimeout(() => playBuf(a, pluck(a, freq(m), 1.2, 0.2, 0.5), a.currentTime + 0.02), i * 280))
    return
  }
  const chords = kind === 'uke' ? [[67, 60, 64, 69], [67, 60, 64, 67], [69, 64, 67, 72]] : [[43, 47, 50, 55, 59, 67], [48, 52, 55, 60, 64], [50, 57, 62, 66], [43, 47, 50, 55, 59, 67]]
  const dist = kind === 'strat' || kind === 'lp' || kind === 'tele'
  const seq = dist ? [[40, 47, 52], [40, 47, 52], [43, 50, 55], [45, 52, 57]] : chords
  seq.forEach((c, i) => setTimeout(() => strum(c, { bright: dist ? 0.8 : kind === 'classical' ? 0.2 : 0.55, dist, down: dist ? 0.008 : 0.035 }), i * (dist ? 450 : 750)))
}
/** A piano phrase: partials with a struck attack and a long decay. */
export function pianoDemo() {
  const a = audio()
  const notes = [60, 64, 67, 72, 67, 64, 65, 69, 72, 77, 72, 69, 67, 71, 74, 79]
  notes.forEach((m, i) => {
    const t = a.currentTime + 0.05 + i * 0.22
    for (const [h, amp] of [[1, 0.35], [2, 0.14], [3, 0.07], [4, 0.03]] as const) {
      const o = a.createOscillator()
      o.frequency.value = freq(m) * h * (1 + 0.0005 * h * h)
      const gn = a.createGain()
      gn.gain.setValueAtTime(0, t)
      gn.gain.linearRampToValueAtTime(amp * 0.35, t + 0.005)
      gn.gain.exponentialRampToValueAtTime(0.0005, t + 1.8 / h)
      o.connect(gn).connect(a.destination)
      o.start(t)
      o.stop(t + 2)
    }
  })
}
/** Two bars of a rock beat: kick, snare, hats; a crash to start. */
export function drumDemo() {
  const a = audio()
  const noise = a.createBuffer(1, a.sampleRate, a.sampleRate)
  const nd = noise.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const hit = (t: number, type: 'kick' | 'snare' | 'hat' | 'crash') => {
    if (type === 'kick') {
      const o = a.createOscillator()
      o.frequency.setValueAtTime(140, t)
      o.frequency.exponentialRampToValueAtTime(45, t + 0.15)
      const gn = a.createGain()
      gn.gain.setValueAtTime(0.9, t)
      gn.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
      o.connect(gn).connect(a.destination)
      o.start(t)
      o.stop(t + 0.4)
      return
    }
    const s = a.createBufferSource()
    s.buffer = noise
    const f = a.createBiquadFilter()
    f.type = type === 'snare' ? 'bandpass' : 'highpass'
    f.frequency.value = type === 'snare' ? 1800 : type === 'hat' ? 8000 : 5000
    const gn = a.createGain()
    const len = type === 'snare' ? 0.2 : type === 'hat' ? 0.05 : 1.6
    gn.gain.setValueAtTime(type === 'crash' ? 0.35 : type === 'snare' ? 0.6 : 0.25, t)
    gn.gain.exponentialRampToValueAtTime(0.001, t + len)
    s.connect(f).connect(gn).connect(a.destination)
    s.start(t)
    s.stop(t + len + 0.05)
  }
  const t0 = a.currentTime + 0.05
  const step = 0.15
  hit(t0, 'crash')
  for (let i = 0; i < 16; i++) {
    const t = t0 + i * step
    hit(t, 'hat')
    if (i % 8 === 0 || i % 8 === 3 || i % 8 === 5) hit(t, 'kick')
    if (i % 4 === 2) hit(t, 'snare')
  }
}
/** A bowed phrase: sawtooth through a body filter, vibrato, a slow bow attack. */
export function violinDemo() {
  const a = audio()
  const notes = [67, 69, 71, 72, 74, 72, 71, 67]
  notes.forEach((m, i) => {
    const t = a.currentTime + 0.05 + i * 0.42
    const o = a.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = freq(m)
    const vib = a.createOscillator()
    vib.frequency.value = 5.5
    const vg = a.createGain()
    vg.gain.value = freq(m) * 0.006
    vib.connect(vg).connect(o.frequency)
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 2200
    f.Q.value = 0.8
    const gn = a.createGain()
    gn.gain.setValueAtTime(0, t)
    gn.gain.linearRampToValueAtTime(0.18, t + 0.12)
    gn.gain.setValueAtTime(0.18, t + 0.32)
    gn.gain.linearRampToValueAtTime(0, t + 0.42)
    o.connect(f).connect(gn).connect(a.destination)
    o.start(t)
    vib.start(t)
    o.stop(t + 0.45)
    vib.stop(t + 0.45)
  })
}
/** A record: a few bars of an electric piano and a walking bass, with a little crackle. */
export function recordDemo(bars = 4) {
  const a = audio()
  const prog = [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]]
  const bass = [45, 48, 50, 52, 50, 53, 55, 57, 43, 47, 50, 52, 48, 52, 55, 57]
  for (let b = 0; b < bars; b++) {
    const t = a.currentTime + 0.1 + b * 1.6
    for (const m of prog[b % 4]) {
      const o = a.createOscillator()
      o.type = 'triangle'
      o.frequency.value = freq(m)
      const gn = a.createGain()
      gn.gain.setValueAtTime(0, t)
      gn.gain.linearRampToValueAtTime(0.06, t + 0.02)
      gn.gain.exponentialRampToValueAtTime(0.002, t + 1.5)
      o.connect(gn).connect(a.destination)
      o.start(t)
      o.stop(t + 1.6)
    }
    for (let q = 0; q < 4; q++) playBuf(a, pluck(a, freq(bass[(b * 4 + q) % bass.length]), 0.5, 0.1, 0.4), t + q * 0.4, 0.8)
  }
  // Crackle.
  const n = a.createBuffer(1, a.sampleRate * bars * 1.6, a.sampleRate)
  const d = n.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() < 0.0006 ? (Math.random() - 0.5) * 0.5 : (Math.random() - 0.5) * 0.004
  playBuf(a, n, a.currentTime + 0.05, 0.6)
}
