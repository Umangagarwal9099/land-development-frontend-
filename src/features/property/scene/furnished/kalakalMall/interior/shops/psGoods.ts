import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, type Material, type Object3D,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { face, slab } from './apple'
import { button, lathe, live, play, tube } from './cafe'
import { at, mesh, PI } from './kit'

/*
 * The PlayStation store in unit 1-09: what it is made of and what it sells. The PlayStation
 * symbol (Font Awesome's "playstation" brand icon, CC BY 4.0) for the lit signs; the dark
 * finishes of the room (black paint, navy panels, polished blue-grey concrete, the blue neon);
 * and the devices, each built to its real size and facing +z with its base at y = 0: PS5 Slim
 * and PS5 Pro, the DualSense in its colours and the DualSense Edge, PS VR2, PlayStation Portal,
 * the Pulse Elite headset and Pulse Explore earbuds, WH-1000XM5 headphones and WF-1000XM5 earbuds,
 * the ULT Field 1 speaker, the Alpha 7 IV camera, the INZONE M9 monitor, BRAVIA TVs, game cases.
 */

export const PS_PATH =
  'M570.9 372.3c-11.3 14.2-38.8 24.3-38.8 24.3L327 470.2v-54.3l150.9-53.8c17.1-6.1 19.8-14.8 5.8-19.4-13.9-4.6-39.1-3.3-56.2 2.9L327 381.1v-56.4c23.2-7.8 47.1-13.6 75.7-16.8 40.9-4.5 90.9.6 130.2 15.5 44.2 14 49.2 34.7 38 48.9zm-224.4-92.5v-139c0-16.3-3-31.3-18.3-35.6-11.7-3.8-19 7.1-19 23.4v347.9l-93.8-29.8V32c39.9 7.4 98 24.9 129.2 35.4C424.1 94.7 451 128.7 451 205.2c0 74.5-46 102.8-104.5 74.6zM43.2 410.2c-45.4-12.8-53-39.5-32.3-54.8 19.1-14.2 51.7-24.9 51.7-24.9l134.5-47.8v54.5l-96.8 34.6c-17.1 6.1-19.7 14.8-5.8 19.4 13.9 4.6 39.1 3.3 56.2-2.9l46.4-16.9v48.8c-51.6 9.3-101.4 7.3-153.9-10z'
const PS_VIEW = { w: 576, h: 512, x0: 0, y0: 32, y1: 480 }
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

/** Paints the symbol into a canvas, its height `h` px, centred on (x, y). */
export function drawPS(g: CanvasRenderingContext2D, x: number, y: number, h: number, colour: string) {
  const k = h / (PS_VIEW.y1 - PS_VIEW.y0)
  g.save()
  g.translate(x - (PS_VIEW.w * k) / 2, y - h / 2 - PS_VIEW.y0 * k)
  g.scale(k, k)
  g.fillStyle = colour
  g.fill(new Path2D(PS_PATH))
  g.restore()
}

let psShapes: Shape[] | null = null
/** The symbol as shapes `h` tall, centred, in the xy plane. */
export function psShapes3(h: number) {
  if (!psShapes) psShapes = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${PS_PATH}"/></svg>`).paths.flatMap((p) => p.toShapes())
  const k = h / (PS_VIEW.y1 - PS_VIEW.y0)
  return psShapes.map((s) => {
    const pts = s.extractPoints(8)
    const tr = (v: Vector2) => new Vector2((v.x - PS_VIEW.w / 2) * k, ((PS_VIEW.y0 + PS_VIEW.y1) / 2 - v.y) * k)
    const out = new Shape(pts.shape.map(tr).reverse())
    for (const hole of pts.holes) out.holes.push(new Shape(hole.map(tr).reverse()))
    return out
  })
}

/* ---------- materials ---------- */

export function psMaterials(e: FloorCtx) {
  const { k, m } = e
  const env = m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.6) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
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
  const lit = (color: string, i = 2.5) => std({ color, emissive: color, emissiveIntensity: i, roughness: 0.4 }, 0)
  return {
    std, phys, canvas, tex, lit,
    concrete: std({ map: tex(1024, 1024, concrete, 3), roughness: 0.22, color: '#8a97ac' }, 0.7),
    blackPaint: std({ color: '#0b0d12', roughness: 0.92 }, 0.05),
    wall: std({ color: '#151a26', roughness: 0.85 }, 0.1),
    navy: std({ color: '#0e1a38', roughness: 0.55 }, 0.25),
    counter: std({ color: '#0c0e13', roughness: 0.35 }, 0.5),
    counterTop: std({ color: '#d8dde6', roughness: 0.22 }, 0.6),
    truss: std({ color: '#16181d', metalness: 0.6, roughness: 0.45 }, 0.4),
    chrome: std({ color: '#e7eaee', metalness: 1, roughness: 0.06 }, 1.4),
    alu: std({ color: '#b9bec5', metalness: 0.9, roughness: 0.3 }, 1.0),
    glass: phys({ color: '#eef3f8', roughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }, 1.2),
    neon: lit('#2f7cff', 3.2),
    neonGlow: mark(new MeshStandardMaterial({ color: '#000000', metalness: 1, roughness: 1, emissive: '#2f6cff', emissiveIntensity: 0.6, transparent: true, opacity: 0.25, blending: AdditiveBlending, depthWrite: false })),
    signWhite: lit('#f4f8ff', 1.8),
    blueLed: lit('#3a86ff', 2.6),
    whiteLed: lit('#ffffff', 2.2),
    /* devices */
    psWhite: std({ color: '#f2f2ef', roughness: 0.32 }, 0.5),
    psWhiteMatte: std({ color: '#eeeeea', roughness: 0.6 }, 0.3),
    psBlack: std({ color: '#121316', roughness: 0.18 }, 0.9),
    psBlackMatte: std({ color: '#16171a', roughness: 0.55 }, 0.4),
    rubber: std({ color: '#1b1c1f', roughness: 0.85 }, 0.05),
    greyPad: std({ color: '#5a5d63', roughness: 0.9 }, 0.05),
    lens: phys({ color: '#0a0c10', roughness: 0.05, clearcoat: 1 }, 1.4),
    cushion: std({ color: '#1e1f22', roughness: 0.75 }, 0.1),
    fabric: std({ map: tex(256, 256, mesh3, 0.02), color: '#2a2c30', roughness: 0.95 }, 0.02),
    blackScreen: std({ color: '#050608', roughness: 0.05, metalness: 0.2 }, 1.4),
    shell: (color: string, rough = 0.32) => std({ color, roughness: rough }, 0.5),
  }
}
export type PsMaterials = ReturnType<typeof psMaterials>

/** Polished concrete: soft cloud, fine aggregate, a few trowel marks. */
const concrete: Paint = (g, w, h) => {
  g.fillStyle = '#c8cdd4'
  g.fillRect(0, 0, w, h)
  const r = rng(91)
  for (let i = 0; i < 140; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 30 + r() * 120
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + r() * 0.08})`
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
}
/** Speaker fabric: a fine knit. */
const mesh3: Paint = (g, w, h) => {
  g.fillStyle = '#888'
  g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < w; x += 4) {
    g.fillStyle = '#b8b8b8'
    g.fillRect(x, y, 2, 2)
  }
}

/* ---------- screens ---------- */

export type Scene = 'home' | 'jungle' | 'race' | 'space' | 'off'
const TILES = ['ASTRO BOT', 'Gran Turismo 7', "Marvel's Spider-Man 2", 'God of War Ragnarök', 'Ghost of Tsushima', 'Horizon Forbidden West']

/** A screen's picture: the PS5 home screen, three demo scenes, or off. */
export const screenPaint = (scene: Scene, seed = 1): Paint => (g, w, h) => {
  const r = rng(seed)
  if (scene === 'off') {
    g.fillStyle = '#050608'
    g.fillRect(0, 0, w, h)
    return
  }
  if (scene === 'home') {
    const gr = g.createLinearGradient(0, 0, w, h)
    gr.addColorStop(0, '#0b1f4a')
    gr.addColorStop(1, '#05091a')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,255,255,.9)'
    g.font = `600 ${h * 0.035}px ${SANS}`
    g.fillText('Games      Media', w * 0.06, h * 0.08)
    drawPS(g, w * 0.94, h * 0.07, h * 0.05, '#ffffff')
    TILES.forEach((_t, i) => {
      const s = i === 0 ? h * 0.2 : h * 0.15
      const x = w * 0.06 + (i === 0 ? 0 : h * 0.24 + (i - 1) * (h * 0.17))
      const y = h * 0.16
      const hue = [210, 15, 350, 30, 45, 160][i]
      const tg = g.createLinearGradient(x, y, x + s, y + s)
      tg.addColorStop(0, `hsl(${hue},70%,45%)`)
      tg.addColorStop(1, `hsl(${hue + 30},60%,18%)`)
      g.fillStyle = tg
      g.fillRect(x, y, s, s)
      if (i === 0) {
        g.strokeStyle = '#ffffff'
        g.lineWidth = 3
        g.strokeRect(x - 3, y - 3, s + 6, s + 6)
      }
    })
    g.fillStyle = '#ffffff'
    g.font = `700 ${h * 0.07}px ${SANS}`
    g.fillText(TILES[0], w * 0.06, h * 0.55)
    g.font = `500 ${h * 0.03}px ${SANS}`
    g.fillStyle = 'rgba(255,255,255,.75)'
    g.fillText('Play     ·     Game Help     ·     Trophies 34%', w * 0.06, h * 0.62)
    g.fillStyle = '#ffffff'
    g.fillRect(w * 0.06, h * 0.67, w * 0.1, h * 0.06)
    g.fillStyle = '#0b1f4a'
    g.font = `700 ${h * 0.03}px ${SANS}`
    g.fillText('Play', w * 0.09, h * 0.71)
    return
  }
  // A demo scene: sky, distance layers, light, foreground.
  const sky = scene === 'jungle' ? ['#9fc7c0', '#2f5e4f'] : scene === 'race' ? ['#f2a65a', '#3b1d4a'] : ['#0a0f2a', '#020309']
  const gr = g.createLinearGradient(0, 0, 0, h)
  gr.addColorStop(0, sky[0])
  gr.addColorStop(1, sky[1])
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  if (scene === 'space') {
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(255,255,255,${r()})`
      g.fillRect(r() * w, r() * h, 1.5, 1.5)
    }
    const pg = g.createRadialGradient(w * 0.68, h * 0.62, 0, w * 0.68, h * 0.62, h * 0.45)
    pg.addColorStop(0, '#6fb3ff')
    pg.addColorStop(0.7, '#1f3f8a')
    pg.addColorStop(1, 'rgba(10,20,50,0)')
    g.fillStyle = pg
    g.beginPath()
    g.arc(w * 0.68, h * 0.62, h * 0.42, 0, PI * 2)
    g.fill()
    g.strokeStyle = 'rgba(200,220,255,.5)'
    g.lineWidth = 3
    g.beginPath()
    g.ellipse(w * 0.68, h * 0.62, h * 0.7, h * 0.12, -0.3, 0, PI * 2)
    g.stroke()
    return
  }
  for (let layer = 0; layer < 4; layer++) {
    const base = h * (0.45 + layer * 0.14)
    const shade = scene === 'jungle' ? `rgba(${20 + layer * 6},${60 - layer * 10},${50 - layer * 8},${0.45 + layer * 0.17})` : `rgba(${60 - layer * 12},${20 + layer * 2},${50 - layer * 8},${0.5 + layer * 0.15})`
    g.fillStyle = shade
    g.beginPath()
    g.moveTo(0, h)
    for (let x = 0; x <= w; x += w / 40) g.lineTo(x, base - (Math.sin(x / (w / 5) + layer * 2) * 0.5 + 0.5) * h * 0.12 - r() * h * (scene === 'jungle' ? 0.05 : 0.01))
    g.lineTo(w, h)
    g.fill()
  }
  if (scene === 'jungle') {
    // Shafts of light through the canopy.
    for (let i = 0; i < 5; i++) {
      const x = w * (0.2 + i * 0.15)
      const lg = g.createLinearGradient(x, 0, x + w * 0.1, h)
      lg.addColorStop(0, 'rgba(255,250,220,.35)')
      lg.addColorStop(1, 'rgba(255,250,220,0)')
      g.fillStyle = lg
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x + w * 0.04, 0)
      g.lineTo(x + w * 0.16, h)
      g.lineTo(x + w * 0.08, h)
      g.fill()
    }
  } else {
    // The road, a car's tail lights on it.
    g.fillStyle = '#1b1220'
    g.beginPath()
    g.moveTo(w * 0.35, h)
    g.lineTo(w * 0.48, h * 0.6)
    g.lineTo(w * 0.52, h * 0.6)
    g.lineTo(w * 0.75, h)
    g.fill()
    g.fillStyle = '#ff3b3b'
    g.fillRect(w * 0.47, h * 0.78, w * 0.025, h * 0.012)
    g.fillRect(w * 0.53, h * 0.78, w * 0.025, h * 0.012)
  }
  g.fillStyle = 'rgba(255,255,255,.85)'
  g.font = `600 ${h * 0.03}px ${SANS}`
  g.fillText('DEMO', w * 0.04, h * 0.94)
}

/** A screen material that can be repainted. */
export function liveScreen(pm: PsMaterials, w: number, h: number, scene: Scene, seed: number, glow = 1.0) {
  const tex = pm.canvas(w, h, screenPaint(scene, seed))
  const mat = pm.std({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: glow, roughness: 0.12 }, 0.4)
  return {
    mat,
    show(sc: Scene) {
      const g = (tex.image as HTMLCanvasElement).getContext('2d')!
      screenPaint(sc, seed)(g, w, h)
      tex.needsUpdate = true
    },
  }
}

/* ---------- PS5 Slim and PS5 Pro, standing upright ---------- */

/**
 * The console standing on its round stand: a black gloss core between white covers, the
 * covers split near the top (glossy above, matte below); on the front the disc slot (Slim
 * disc), two USB-C ports, the power and eject buttons and the light bars. The Pro is taller
 * and slimmer, three black stripes across its covers. Its power button lights it.
 */
export function ps5(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, pro = false, name = 'ps5') {
  const g = at(p, x, y, z, yaw)
  const H = pro ? 0.388 : 0.358
  const D = 0.216
  const W = pro ? 0.089 : 0.096
  const base = 0.018
  // The stand: a black disc.
  mesh(g, new CylinderGeometry(0.05, 0.055, base, 32), pm.psBlackMatte, 0, base / 2, 0)
  const core = W * 0.45
  const c = mesh(g, slab(D, H, core, 0.01, 0.003), pm.psBlack, 0, base + H / 2, 0)
  c.rotation.y = PI / 2
  const split = H * 0.72
  for (const sx of [-1, 1]) {
    const cx = sx * (core / 2 + (W - core) / 4)
    const t = (W - core) / 2
    const lower = mesh(g, slab(D + 0.004, split, t, 0.016, 0.003), pm.psWhiteMatte, cx, base + split / 2, 0)
    lower.rotation.y = PI / 2
    const upper = mesh(g, slab(D + 0.004, H - split - 0.002, t, 0.016, 0.003), pm.psWhite, cx, base + split + 0.002 + (H - split - 0.002) / 2, 0)
    upper.rotation.y = PI / 2
    if (pro) for (let i = 0; i < 3; i++) mesh(g, new BoxGeometry(t + 0.002, 0.006, D + 0.006), pm.psBlack, cx, base + H * (0.42 + i * 0.05), 0, false)
  }
  // The front of the core: disc slot, ports, buttons.
  const fz = D / 2 + 0.0005
  if (!pro) mesh(g, new BoxGeometry(0.004, 0.13, 0.002), pm.rubber, 0, base + H * 0.55, fz, false)
  for (const dy of [0.05, 0.07]) mesh(g, slab(0.009, 0.0035, 0.002, 0.0015, 0), pm.rubber, 0, base + dy, fz, false)
  const light = pm.std({ color: '#cfe3ff', emissive: '#7fb2ff', emissiveIntensity: 0, roughness: 0.3 }, 0.2)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.0015, H * 0.6, 0.0015), light, sx * (core / 2 + 0.001), base + H * 0.6, fz - 0.002, false)
  let on = false
  let onPower: ((on: boolean) => void) | null = null
  const pw = button(g, `${name}_power`, 'Power button', 'Switch the console on or off', 0, base + 0.03, fz + 0.001, () => {
    on = !on
    play({ dur: 1.6, step: (q) => (light.emissiveIntensity = on ? (q < 0.6 ? 1.8 * Math.abs(Math.sin(q * 15)) : 1.6) : 1.6 * (1 - q)) }, g)
    onPower?.(on)
  }, 'ps')
  mesh(pw, new BoxGeometry(0.012, 0.004, 0.002), pm.psBlackMatte, 0, 0, 0, false)
  return { g, setPower: (f: (on: boolean) => void) => (onPower = f), height: base + H }
}

/* ---------- DualSense, DualSense Edge, PlayStation Portal ---------- */

/** The controller's outline seen from above (mm, x right, y towards the player). */
function padOutline(scale = 1) {
  // Right half, clockwise from the top centre: shoulder, the long grip, back up the inside of the grip.
  const half: [number, number][] = [[0, -36], [30, -39], [56, -37], [72, -28], [79, -10], [80, 12], [79, 34], [75, 54], [67, 68], [56, 72], [46, 66], [40, 50], [34, 34], [24, 25], [0, 23]]
  const pts = [...half, ...half.slice(1, -1).reverse().map(([a, b]) => [-a, b] as [number, number])]
  const s = new Shape()
  const v = pts.map(([a, b]) => new Vector2(a * 0.001 * scale, -b * 0.001 * scale))
  s.moveTo(v[0].x, v[0].y)
  s.splineThru([...v.slice(1), v[0]])
  return s
}
const padGeos = new Map<string, BufferGeometry>()
const padGeo = (key: string, make: () => BufferGeometry) => {
  let gg = padGeos.get(key)
  if (!gg) padGeos.set(key, (gg = make()))
  return gg
}

export interface PadColour { name: string; shell: string; face: string; swatch: string }
export const PAD_COLOURS: PadColour[] = [
  { name: 'White', shell: '#f1f1ee', face: '#141518', swatch: '#f1f1ee' },
  { name: 'Midnight Black', shell: '#1a1b1f', face: '#101114', swatch: '#1a1b1f' },
  { name: 'Cosmic Red', shell: '#b3122c', face: '#141518', swatch: '#b3122c' },
  { name: 'Starlight Blue', shell: '#3f78c8', face: '#141518', swatch: '#3f78c8' },
  { name: 'Galactic Purple', shell: '#6a3aa0', face: '#141518', swatch: '#6a3aa0' },
  { name: 'Volcanic Red', shell: '#8e1a1f', face: '#141518', swatch: '#8e1a1f' },
]

/**
 * A DualSense lying face up: the shell with its grips, the black face, the touchpad ringed by
 * its light bar, two sticks, the D-pad and the four action buttons, the PS, create, options and
 * mute buttons, the shoulder buttons and triggers. The Edge adds swappable stick caps and back
 * buttons. 160 × 106 mm, 66 mm deep.
 */
export function dualsense(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, col: PadColour, edge = false) {
  const g = at(p, x, y, z, yaw)
  const T = 0.03
  const body = padGeo('body', () => {
    const e = new ExtrudeGeometry(padOutline(), { depth: T - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 6, curveSegments: 6, steps: 1 })
    e.rotateX(-PI / 2)
    e.translate(0, 0.01, 0)
    return e
  })
  mesh(g, body, pm.shell(col.shell), 0, 0, 0)
  const faceGeo = padGeo('face', () => {
    const s = new Shape()
    const pts: [number, number][] = [[-62, -30], [-26, -32], [-26, -6], [26, -6], [26, -32], [62, -30], [70, -14], [70, 10], [56, 26], [30, 28], [20, 20], [-20, 20], [-30, 28], [-56, 26], [-70, 10], [-70, -14]]
    pts.forEach(([a, b], i) => (i ? s.lineTo(a * 0.001, -b * 0.001) : s.moveTo(a * 0.001, -b * 0.001)))
    s.closePath()
    const e = new ExtrudeGeometry(s, { depth: 0.0015, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0015, bevelSegments: 2 })
    e.rotateX(-PI / 2)
    return e
  })
  const top = T + 0.0003
  mesh(g, faceGeo, pm.std({ color: col.face, roughness: 0.35 }, 0.5), 0, top - 0.0015, 0, false)
  // The touchpad and the light bar round it.
  const tp = mesh(g, slab(0.052, 0.03, 0.003, 0.004, 0.001), pm.shell(col.shell === '#1a1b1f' ? '#1d1e22' : '#f3f3f0', 0.45), 0, top + 0.0005, -0.019, false)
  tp.rotation.x = -PI / 2
  const bar = pm.std({ color: '#9cc4ff', emissive: '#3c8bff', emissiveIntensity: 1.4, roughness: 0.3 }, 0.2)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.0015, 0.001, 0.028), bar, sx * 0.027, top + 0.001, -0.02, false)
  // The sticks: a post, a ring, a concave cap with a grippy rim.
  for (const sx of [-1, 1]) {
    const s = at(g, sx * 0.021, top, 0.013)
    mesh(s, new CylinderGeometry(0.009, 0.011, 0.006, 20), pm.rubber, 0, 0.003, 0, false)
    mesh(s, new CylinderGeometry(0.004, 0.004, 0.008, 12), pm.psBlackMatte, 0, 0.008, 0, false)
    lathe(s, [[0.001, 0.0125], [0.008, 0.012], [0.0095, 0.0135], [0.0095, 0.016], [0.009, 0.0165], [0.008, 0.0155], [0.001, 0.0145]], edge ? pm.psBlackMatte : pm.rubber, 0, 0, 0, 24, false)
    mesh(s, new TorusGeometry(0.0088, 0.0008, 6, 24), pm.psBlackMatte, 0, 0.016, 0, false).rotation.x = PI / 2
  }
  // The D-pad: four arrows round a hub.
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    const b = mesh(g, slab(0.008, 0.009, 0.003, 0.0015, 0.0005), pm.psBlackMatte, -0.052 + Math.sin(a) * 0.009, top + 0.0015, 0.004 - Math.cos(a) * 0.009, false)
    b.rotation.x = -PI / 2
    b.rotation.z = a
  }
  // The action buttons, each with its symbol.
  const sym = symbolMat(pm)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    const bx = 0.052 + Math.sin(a) * 0.011
    const bz = 0.004 - Math.cos(a) * 0.011
    mesh(g, new CylinderGeometry(0.0048, 0.0048, 0.003, 20), pm.psBlackMatte, bx, top + 0.0015, bz, false)
    const d = mesh(g, new PlaneGeometry(0.0062, 0.0062), sym[i], bx, top + 0.0031, bz, false)
    d.rotation.x = -PI / 2
  }
  // The PS button, create and options, mute.
  const ps = mesh(g, new CylinderGeometry(0.0045, 0.0045, 0.002, 20), pm.psBlackMatte, 0, top + 0.001, 0.008, false)
  void ps
  const logo = psDecal(pm)
  const ld = mesh(g, new PlaneGeometry(0.008, 0.007), logo, 0, top + 0.0021, 0.008, false)
  ld.rotation.x = -PI / 2
  mesh(g, slab(0.007, 0.0025, 0.002, 0.001, 0), pm.std({ color: '#e07a1f', emissive: '#ff7a1a', emissiveIntensity: 0.0, roughness: 0.4 }, 0.1), 0, top + 0.001, 0.016, false).rotation.x = -PI / 2
  for (const sx of [-1, 1]) mesh(g, slab(0.0035, 0.007, 0.002, 0.0012, 0), pm.psBlackMatte, sx * 0.034, top + 0.001, -0.027, false).rotation.x = -PI / 2
  // Shoulders and triggers along the back edge.
  for (const sx of [-1, 1]) {
    const l1 = mesh(g, slab(0.03, 0.008, 0.008, 0.003, 0.001), pm.psBlackMatte, sx * 0.055, T * 0.6, -0.04, false)
    l1.rotation.x = 0.2
    const l2 = mesh(g, slab(0.026, 0.012, 0.018, 0.004, 0.002), pm.shell(col.shell), sx * 0.056, T * 0.25, -0.042, false)
    l2.rotation.x = 0.5
  }
  if (edge) for (const sx of [-1, 1]) mesh(g, slab(0.012, 0.022, 0.004, 0.003, 0.001), pm.psBlackMatte, sx * 0.05, 0.0, 0.03, false).rotation.x = -PI / 2
  return g
}

let syms: MeshStandardMaterial[] | null = null
/** The four symbols, each on a transparent decal. */
function symbolMat(pm: PsMaterials) {
  if (!syms)
    syms = (['tri', 'circle', 'cross', 'square'] as const).map((k) => {
      const t = pm.canvas(64, 64, (g, w, h) => {
        g.clearRect(0, 0, w, h)
        g.strokeStyle = '#c9ccd2'
        g.lineWidth = 5
        g.beginPath()
        if (k === 'tri') { g.moveTo(w / 2, h * 0.2); g.lineTo(w * 0.8, h * 0.75); g.lineTo(w * 0.2, h * 0.75); g.closePath() }
        if (k === 'circle') g.arc(w / 2, h / 2, w * 0.28, 0, PI * 2)
        if (k === 'cross') { g.moveTo(w * 0.25, h * 0.25); g.lineTo(w * 0.75, h * 0.75); g.moveTo(w * 0.75, h * 0.25); g.lineTo(w * 0.25, h * 0.75) }
        if (k === 'square') g.rect(w * 0.25, h * 0.25, w * 0.5, h * 0.5)
        g.stroke()
      })
      return pm.std({ map: t, transparent: true, alphaTest: 0.3, roughness: 0.4 }, 0.2)
    })
  return syms
}
let psd: MeshStandardMaterial | null = null
function psDecal(pm: PsMaterials) {
  if (!psd) {
    const t = pm.canvas(128, 112, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      drawPS(g, w / 2, h / 2, h * 0.8, '#c9ccd2')
    })
    psd = pm.std({ map: t, transparent: true, alphaTest: 0.3, roughness: 0.4 }, 0.2)
  }
  return psd
}

/** PlayStation Portal: an 8" screen held between the two halves of a DualSense. Its screen switches on. */
export function portal(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, name: string) {
  const g = at(p, x, y, z, yaw)
  // Lying on its back, the screen up.
  mesh(g, slab(0.212, 0.124, 0.014, 0.012, 0.004), pm.psBlack, 0, 0.012, 0, false).rotation.x = -PI / 2
  const scr = liveScreen(pm, 512, 300, 'off', 5, 0.9)
  let on = false
  const b = button(g, `${name}_screen`, 'Portal screen', 'Wake the screen', 0, 0.0195, 0, () => {
    on = !on
    scr.show(on ? 'home' : 'off')
  }, 'ps')
  const sc = mesh(b, face(0.192, 0.112, 0.008), scr.mat, 0, 0, 0, false)
  sc.rotation.x = -PI / 2
  for (const sx of [-1, 1]) {
    const half = at(g, sx * 0.135, 0, 0.01)
    const grip = mesh(half, slab(0.07, 0.11, 0.03, 0.03, 0.008), pm.psWhite, 0, 0.016, 0)
    grip.rotation.x = -PI / 2
    const fp = mesh(half, new CylinderGeometry(0.011, 0.012, 0.008, 20), pm.rubber, sx * -0.006, 0.034, 0.012)
    void fp
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2
      mesh(half, new CylinderGeometry(0.0045, 0.0045, 0.003, 16), pm.psBlackMatte, sx * 0.01 + Math.sin(a) * 0.01, 0.032, -0.022 - Math.cos(a) * 0.01, false)
    }
  }
  return g
}

/* ---------- PS VR2 ---------- */

/** The PS VR2 headset on a display head-stand: the white visor with its black front, the halo band, the scope adjuster, the cable. */
export function psvr2(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  // The stand: a black column and a soft head form.
  mesh(g, new CylinderGeometry(0.07, 0.08, 0.012, 32), pm.psBlackMatte, 0, 0.006, 0)
  mesh(g, new CylinderGeometry(0.012, 0.012, 0.2, 12), pm.psBlackMatte, 0, 0.11, 0)
  const head = mesh(g, new SphereGeometry(0.075, 24, 18), pm.psBlackMatte, 0, 0.27, 0)
  head.scale.set(0.85, 1.0, 1.05)
  // The halo band: an ellipse ring tilted down at the back.
  const halo = mesh(g, new TorusGeometry(0.095, 0.012, 12, 48), pm.psWhite, 0, 0.3, -0.01)
  halo.rotation.x = PI / 2 - 0.35
  halo.scale.set(0.85, 1.15, 1)
  const inner = mesh(g, new TorusGeometry(0.09, 0.008, 10, 48), pm.cushion, 0, 0.296, -0.01, false)
  inner.rotation.x = PI / 2 - 0.35
  inner.scale.set(0.85, 1.15, 1)
  // The adjuster dial at the back.
  mesh(g, new CylinderGeometry(0.022, 0.022, 0.012, 24), pm.psWhite, 0, 0.33, -0.11).rotation.x = PI / 2 - 0.35
  // The visor: white shell, black glossy front, the tracking cameras.
  const vg = at(g, 0, 0.27, 0.095)
  mesh(vg, slab(0.17, 0.085, 0.07, 0.03, 0.01), pm.psWhite, 0, 0, 0)
  mesh(vg, slab(0.15, 0.06, 0.01, 0.022, 0.003), pm.psBlack, 0, 0.002, 0.036)
  for (const [cx, cy] of [[-0.055, 0.015], [0.055, 0.015], [-0.065, -0.02], [0.065, -0.02]]) mesh(vg, new CylinderGeometry(0.004, 0.004, 0.002, 12), pm.lens, cx, cy, 0.042, false).rotation.x = PI / 2
  const cable = new CatmullRomCurve3([new Vector3(0.05, 0.32, -0.1), new Vector3(0.1, 0.2, -0.14), new Vector3(0.12, 0.03, -0.12), new Vector3(0.2, 0.004, -0.05)])
  mesh(g, new TubeGeometry(cable, 24, 0.0025, 8), pm.psBlackMatte, 0, 0, 0, false)
  return g
}

/* ---------- headphones and earbuds ---------- */

export interface PhoneColour { name: string; body: string; pad: string; swatch: string }

/**
 * Over-ear headphones on a stand: the headband (slim for the WH-1000XM5, a white halo over a
 * suspended band for the Pulse Elite), the yokes or sliders, oval ear cups with their cushions,
 * the power LED. Their power button switches the LED.
 */
export function headphones(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, style: 'xm5' | 'pulse', col: PhoneColour, name: string) {
  const g = at(p, x, y, z, yaw)
  // The stand: a black acrylic upright with a rounded saddle.
  mesh(g, slab(0.09, 0.012, 0.09, 0.02, 0.003), pm.psBlackMatte, 0, 0.006, 0).rotation.x = -PI / 2
  mesh(g, new BoxGeometry(0.012, 0.25, 0.03), pm.psBlackMatte, 0, 0.13, 0)
  const sad = mesh(g, new CylinderGeometry(0.04, 0.04, 0.035, 24, 1, false, -PI / 2, PI), pm.psBlackMatte, 0, 0.255, 0)
  sad.rotation.x = PI / 2
  sad.rotation.z = PI / 2
  const body = pm.shell(col.body, style === 'xm5' ? 0.55 : 0.35)
  const pad = pm.std({ color: col.pad, roughness: 0.75 }, 0.1)
  const R = 0.085
  const cy = 0.295 - R
  // The headband over the saddle.
  const band = mesh(g, new TorusGeometry(R, style === 'xm5' ? 0.008 : 0.006, 12, 48, PI), style === 'xm5' ? body : pad, 0, cy, 0)
  band.scale.set(1, 1.05, style === 'xm5' ? 2.6 : 3.2)
  if (style === 'pulse') {
    const halo = mesh(g, new TorusGeometry(R + 0.012, 0.005, 10, 48, PI), body, 0, cy, 0)
    halo.scale.set(1, 1.05, 1.6)
  }
  for (const sx of [-1, 1]) {
    // The slider and the cup, hanging at the band's ends.
    mesh(g, new CylinderGeometry(0.004, 0.004, 0.05, 10), pm.alu, sx * (R + 0.002), cy - 0.025, 0, false)
    const cup = at(g, sx * (R + 0.012), cy - 0.075, 0)
    cup.rotation.z = (sx * PI) / 2
    const shell = mesh(cup, new CylinderGeometry(0.035, 0.038, 0.026, 40), body, 0, 0, 0)
    shell.scale.set(1, 1, 1.32)
    const cush = mesh(cup, new TorusGeometry(0.03, 0.011, 12, 40), pad, 0, -0.016, 0, false)
    cush.rotation.x = PI / 2
    cush.scale.set(1, 1.32, 0.9)
    mesh(cup, new CylinderGeometry(0.026, 0.026, 0.004, 32), pm.fabric, 0, -0.012, 0, false).scale.set(1, 1, 1.32)
    if (style === 'pulse' && sx < 0) tube(cup, [0, 0.0, 0.04], [0.004, 0.035, 0.08], 0.003, body)
  }
  const ledMat = pm.std({ color: '#3a3d42', emissive: '#4fa3ff', emissiveIntensity: 0, roughness: 0.4 }, 0.1)
  mesh(g, new SphereGeometry(0.0018, 8, 6), ledMat, R + 0.035, cy - 0.1, 0.02, false)
  let on = false
  const pb = button(g, `${name}_power`, 'Power button', 'Switch on or off', R + 0.037, cy - 0.085, 0.025, () => {
    on = !on
    play({ dur: 1.2, step: (q) => (ledMat.emissiveIntensity = on ? 2 * Math.abs(Math.cos(q * 9)) + 0.5 : 0) }, g)
  }, 'ps')
  mesh(pb, new CylinderGeometry(0.0035, 0.0035, 0.003, 12), body, 0, 0, 0, false).rotation.x = PI / 2
  return g
}

/** An earbuds case, open-lid closed: a pebble (WF-1000XM5) or a rounded square (Pulse Explore). */
export function budsCase(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, style: 'xm5' | 'pulse', colour: string) {
  const g = at(p, x, y, z, yaw)
  const mat = pm.shell(colour, style === 'xm5' ? 0.5 : 0.3)
  if (style === 'xm5') {
    const c = mesh(g, new SphereGeometry(0.028, 32, 18), mat, 0, 0.018, 0)
    c.scale.set(1, 0.66, 0.6)
    mesh(g, new TorusGeometry(0.0275, 0.0005, 6, 48), pm.psBlackMatte, 0, 0.02, 0, false).scale.set(1, 0.6, 0.66)
  } else {
    mesh(g, slab(0.068, 0.054, 0.03, 0.022, 0.01), mat, 0, 0.015, 0).rotation.x = -PI / 2
    mesh(g, new BoxGeometry(0.06, 0.0006, 0.04), pm.psBlackMatte, 0, 0.022, 0, false)
  }
  return g
}

/* ---------- ULT Field 1 ---------- */

/** The ULT Field 1: a capsule wrapped in fabric, rubber end caps, a strap, its buttons and the ULT button. Plays when switched on. */
export function ultField(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, colour: string, name: string) {
  const g = at(p, x, y, z, yaw)
  const body = live(g, `${name}_body`, 'ps')
  const cap = mesh(body, slab(0.206, 0.081, 0.077, 0.036, 0.008), pm.std({ color: colour, map: pm.fabric.map, roughness: 0.95 }, 0.03), 0, 0.0405, 0)
  void cap
  for (const sx of [-1, 1]) mesh(body, slab(0.079, 0.083, 0.018, 0.036, 0.006), pm.shell(colour === '#1d1e22' ? '#222327' : colour, 0.6), sx * 0.096, 0.0405, 0, false).rotation.y = PI / 2
  mesh(body, slab(0.06, 0.006, 0.02, 0.003, 0.001), pm.shell('#3b3d42', 0.6), -0.04, 0.0825, 0, false).rotation.x = -PI / 2
  // The strap at one end.
  mesh(body, new TorusGeometry(0.02, 0.004, 8, 24), pm.rubber, 0.11, 0.06, 0, false).scale.set(0.6, 1, 1)
  const led = pm.std({ color: '#222', emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.4 }, 0.1)
  mesh(body, new SphereGeometry(0.0015, 8, 6), led, 0.02, 0.083, 0.01, false)
  let on = false
  const pb = button(g, `${name}_power`, 'Power button', 'Play music', 0.0, 0.083, 0.0, () => {
    on = !on
    led.emissiveIntensity = on ? 1.8 : 0
    if (on) play({ dur: 6, step: (q) => (body.position.y = Math.abs(Math.sin(q * 60)) * 0.0012 * (1 - q)), done: () => (body.position.y = 0) }, body)
  }, 'ps')
  mesh(pb, new CylinderGeometry(0.004, 0.004, 0.002, 12), pm.psBlackMatte, 0, 0, 0, false)
  return g
}

/* ---------- Alpha 7 IV ---------- */

/** The Alpha 7 IV with the FE 28-70 mm: body, grip, viewfinder hump, dials, the shutter (a button: it takes a picture), the lens. */
export function alpha7(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, name: string) {
  const g = at(p, x, y, z, yaw)
  const b = pm.psBlackMatte
  mesh(g, slab(0.131, 0.08, 0.05, 0.008, 0.003), b, 0, 0.05, 0)
  mesh(g, slab(0.035, 0.09, 0.07, 0.012, 0.006), pm.rubber, 0.05, 0.048, 0.012)
  mesh(g, slab(0.05, 0.03, 0.05, 0.01, 0.004), b, -0.01, 0.1, -0.003)
  mesh(g, new BoxGeometry(0.04, 0.008, 0.012), b, -0.01, 0.112, -0.03)
  for (const [dx, r] of [[-0.05, 0.012], [0.035, 0.011], [0.055, 0.009]]) {
    const d = mesh(g, new CylinderGeometry(r, r, 0.009, 24), pm.alu, dx, 0.094, 0.0, false)
    void d
  }
  // The lens: mount, zoom and focus rings, the front element.
  const lens = at(g, -0.012, 0.05, 0.025)
  lens.rotation.x = PI / 2
  lathe(lens, [[0.03, 0], [0.032, 0.004], [0.032, 0.03], [0.034, 0.032], [0.034, 0.07], [0.033, 0.083], [0.03, 0.085], [0.024, 0.08], [0.001, 0.08]], b, 0, 0, 0, 40)
  mesh(lens, new CylinderGeometry(0.0345, 0.0345, 0.024, 40, 1, true), pm.rubber, 0, 0.045, 0, false)
  mesh(lens, new CylinderGeometry(0.023, 0.023, 0.002, 32), pm.lens, 0, 0.082, 0, false)
  mesh(lens, new TorusGeometry(0.0335, 0.0006, 6, 40), pm.std({ color: '#b07a2a', roughness: 0.4 }, 0.4), 0, 0.068, 0, false).rotation.x = PI / 2
  // The rear screen; the shutter takes a picture of the store and shows it.
  const scr = liveScreen(pm, 256, 170, 'off', 7, 0.8)
  const rs = mesh(g, face(0.072, 0.048, 0.003), scr.mat, -0.01, 0.048, -0.0255, false)
  rs.rotation.y = PI
  const sh = button(g, `${name}_shutter`, 'Shutter button', 'Take a picture', 0.05, 0.094, 0.025, () => {
    scr.show('jungle')
    play({ dur: 4, step: () => {}, done: () => scr.show('off') }, g)
  }, 'ps')
  mesh(sh, new CylinderGeometry(0.0055, 0.0055, 0.004, 20), pm.alu, 0, 0, 0, false)
  return g
}

/* ---------- game cases ---------- */

const GAMES: { title: string; hue: number }[] = [
  { title: 'ASTRO BOT', hue: 210 }, { title: 'Gran Turismo 7', hue: 20 }, { title: "Marvel's Spider-Man 2", hue: 355 },
  { title: 'God of War Ragnarök', hue: 200 }, { title: 'Ghost of Tsushima', hue: 40 }, { title: 'Horizon Forbidden West', hue: 170 },
]
export const GAME_LIST = GAMES.map((g) => g.title)

let caseMats: MeshStandardMaterial[] | null = null
/** A PS5 game case standing face out: the blue header band with PS5, abstract cover art and the title. 135 × 170 × 14 mm. */
export function gameCase(pm: PsMaterials, p: Object3D, i: number, x: number, y: number, z: number, yaw: number) {
  if (!caseMats)
    caseMats = GAMES.map((gm, j) => {
      const t = pm.canvas(270, 340, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, w, h)
        gr.addColorStop(0, `hsl(${gm.hue},60%,40%)`)
        gr.addColorStop(1, `hsl(${gm.hue + 40},50%,12%)`)
        g.fillStyle = gr
        g.fillRect(0, 0, w, h)
        const r = rng(j + 3)
        for (let k = 0; k < 8; k++) {
          g.fillStyle = `hsla(${gm.hue + r() * 60},70%,${30 + r() * 40}%,.35)`
          g.beginPath()
          g.arc(r() * w, h * 0.2 + r() * h * 0.7, 20 + r() * 70, 0, PI * 2)
          g.fill()
        }
        g.fillStyle = '#0a4ac4'
        g.fillRect(0, 0, w, h * 0.09)
        g.fillStyle = '#ffffff'
        g.font = `700 ${h * 0.05}px ${SANS}`
        g.fillText('PS5', w * 0.05, h * 0.066)
        drawPS(g, w * 0.92, h * 0.045, h * 0.05, '#ffffff')
        g.font = `800 ${h * 0.065}px ${SANS}`
        g.textAlign = 'center'
        const words = gm.title.split(' ')
        const mid = Math.ceil(words.length / 2)
        g.fillText(words.slice(0, mid).join(' '), w / 2, h * 0.78)
        g.fillText(words.slice(mid).join(' '), w / 2, h * 0.86)
      })
      return pm.std({ map: t, roughness: 0.3 }, 0.4)
    })
  const blue = pm.shell('#0a4ac4', 0.4)
  const c = new Mesh(new BoxGeometry(0.135, 0.17, 0.014), [blue, blue, blue, blue, caseMats[i % caseMats.length], blue])
  c.position.set(x, y + 0.085, z)
  c.rotation.y = yaw
  c.castShadow = true
  p.add(c)
  return c
}

/* ---------- monitor and TV ---------- */

/** The INZONE M9: a 27" panel on its tripod stand, the screen live. */
export function inzone(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, scr: Material) {
  const g = at(p, x, y, z, yaw)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3 + PI / 2
    tube(g, [0, 0.12, -0.03], [Math.cos(a) * 0.13, 0.005, -0.03 + Math.sin(a) * 0.12], 0.006, pm.psWhite)
  }
  mesh(g, new BoxGeometry(0.03, 0.3, 0.02), pm.psWhite, 0, 0.25, -0.04)
  mesh(g, slab(0.615, 0.36, 0.03, 0.006, 0.003), pm.psBlack, 0, 0.42, -0.012)
  mesh(g, slab(0.615, 0.36, 0.006, 0.006, 0.002), pm.psWhite, 0, 0.42, -0.03)
  mesh(g, face(0.598, 0.336, 0.002), scr, 0, 0.422, 0.0035, false)
  return g
}

/** A BRAVIA TV (w wide), wall-mounted: hairline aluminium bezel, a thin black body. Returns the screen mesh. */
export function bravia(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, scr: Material) {
  const g = at(p, x, y, z, yaw)
  const h = (w * 9) / 16
  mesh(g, slab(w + 0.012, h + 0.012, 0.03, 0.004, 0.002), pm.psBlack, 0, 0, 0.015)
  mesh(g, new BoxGeometry(w + 0.014, h + 0.014, 0.004), pm.alu, 0, 0, 0.002)
  const s = mesh(g, new PlaneGeometry(w, h), scr, 0, 0, 0.0305, false)
  const logo = pm.canvas(256, 64, (cx, cw, ch) => {
    cx.clearRect(0, 0, cw, ch)
    cx.fillStyle = '#c9ccd2'
    cx.textAlign = 'center'
    cx.font = `700 ${ch * 0.6}px ${SANS}`
    cx.fillText('SONY', cw / 2, ch * 0.75)
  })
  mesh(g, new PlaneGeometry(0.06, 0.015), pm.std({ map: logo, transparent: true, alphaTest: 0.3 }, 0.2), 0, -h / 2 - 0.0, 0.031, false)
  return { g, screen: s, h }
}

/* ---------- the store's fixtures ---------- */

/** A neon tube along a closed or open curve of points, with a faint wide glow round it. */
export function neon(pm: PsMaterials, p: Object3D, pts: Vector3[], closed: boolean) {
  const curve = new CatmullRomCurve3(pts, closed, 'centripetal')
  const n = Math.max(40, Math.round(curve.getLength() * 30))
  mesh(p, new TubeGeometry(curve, n, 0.011, 8, closed), pm.neon, 0, 0, 0, false)
  const glow = mesh(p, new TubeGeometry(curve, n, 0.045, 8, closed), pm.neonGlow, 0, 0, 0, false)
  glow.raycast = () => {}
}

/** A lit PlayStation symbol, `h` tall, facing ±z, hung on two fine cables `drop` long. */
export function psSign(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, h: number, drop: number) {
  const g = at(p, x, y, z, yaw)
  const geo = new ExtrudeGeometry(psShapes3(h), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 8 })
  geo.translate(0, 0, -0.015)
  mesh(g, geo, pm.signWhite, 0, 0, 0, false)
  for (const dx of [-h * 0.3, h * 0.3]) mesh(g, new CylinderGeometry(0.0012, 0.0012, drop, 4), pm.truss, dx, h / 2 + drop / 2, 0, false)
  return g
}

/** A box truss along local x, `len` long, 0.3 m square: four chords and zig-zag lacing. */
export function truss(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, len: number) {
  const g = at(p, x, y, z, yaw)
  const s = 0.15
  const parts: BufferGeometry[] = []
  const rod = (a: Vector3, b: Vector3, r: number) => {
    const c = new CylinderGeometry(r, r, a.distanceTo(b), 6)
    c.translate(0, a.distanceTo(b) / 2, 0)
    const dir = b.clone().sub(a).normalize()
    const q = new Mesh()
    q.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir)
    q.position.copy(a)
    q.updateMatrix()
    c.applyMatrix4(q.matrix)
    parts.push(c)
  }
  const corners: [number, number][] = [[-s, -s], [s, -s], [s, s], [-s, s]]
  for (const [cy, cz] of corners) rod(new Vector3(-len / 2, cy, cz), new Vector3(len / 2, cy, cz), 0.022)
  const bay = 0.3
  for (let i = 0; i < len / bay - 0.01; i++) {
    const x0 = -len / 2 + i * bay
    const x1 = Math.min(len / 2, x0 + bay)
    for (let f = 0; f < 4; f++) {
      const [ay, az] = corners[f]
      const [by, bz] = corners[(f + 1) % 4]
      rod(i % 2 ? new Vector3(x0, ay, az) : new Vector3(x0, by, bz), i % 2 ? new Vector3(x1, by, bz) : new Vector3(x1, ay, az), 0.01)
    }
  }
  const merged = mergeGeometries(parts)
  if (merged) mesh(g, merged, pm.truss, 0, 0, 0, false)
  return g
}

/** An industrial pendant: a chrome dome on a jointed arm hung from above, lit beneath. */
export function domePendant(pm: PsMaterials, p: Object3D, x: number, y: number, z: number, drop: number, tilt: number, lightMat: Material) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.006, 0.006, drop, 8), pm.chrome, 0, drop / 2, 0, false)
  const arm = at(g, 0, 0, 0)
  arm.rotation.z = tilt
  mesh(arm, new CylinderGeometry(0.008, 0.008, 0.22, 8), pm.chrome, 0, -0.11, 0)
  mesh(arm, new SphereGeometry(0.014, 12, 8), pm.chrome, 0, -0.22, 0, false)
  const sh = at(arm, 0, -0.24, 0)
  sh.rotation.z = -tilt
  lathe(sh, [[0.001, 0.03], [0.03, 0.03], [0.05, 0.015], [0.1, -0.03], [0.15, -0.1], [0.175, -0.17], [0.18, -0.2], [0.176, -0.2], [0.17, -0.17], [0.145, -0.1], [0.095, -0.035], [0.045, 0.005], [0.001, 0.01]], pm.chrome, 0, 0, 0, 48)
  mesh(sh, new CylinderGeometry(0.06, 0.06, 0.005, 24), lightMat, 0, -0.03, 0, false)
  return g
}

