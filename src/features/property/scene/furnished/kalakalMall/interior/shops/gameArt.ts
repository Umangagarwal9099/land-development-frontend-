import {
  AdditiveBlending, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry,
  RepeatWrapping, SRGBColorSpace, TubeGeometry, Vector3, type Material, type Object3D,
} from 'three'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { at, mesh, PI } from './kit'

/*
 * What the third floor's gaming and entertainment hall is made of: its finishes (loop-pile arcade
 * carpet, bowling maple and oak battens, soft play matting, resin and terrazzo), its light (neon
 * tube runs on real curves, LED channels, lit sign panels) and its screens, each painted into a
 * canvas once and shared — attract screens, racing and shooting and rhythm games, the bowling
 * scoring grid, the prize counter's boards and the kids' play panels.
 *
 * The palette is deliberately narrower than a neon arcade's: deep indigo and graphite ground,
 * magenta / cyan / amber light used as accents and signage rather than as wallpaper, and warm oak
 * and bronze through the bowling end, so the floor reads as a premium family entertainment centre
 * rather than a games den.
 */

const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

/* ---------- painters ---------- */

/** Loop-pile carpet: a deep ground, a woven speckle and a faint large-scale geometric figure. */
const loopPile = (ground: string, fleck: string, figure: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  // The woven figure: long chevrons, barely lighter than the ground.
  g.strokeStyle = figure
  g.lineWidth = w / 42
  g.globalAlpha = 0.5
  for (let i = -4; i < 12; i++) {
    g.beginPath()
    for (let j = 0; j <= 8; j++) {
      const x = (j / 8) * w
      const y = ((i + (j % 2) * 0.5) / 8) * h
      if (j) g.lineTo(x, y)
      else g.moveTo(x, y)
    }
    g.stroke()
  }
  g.globalAlpha = 1
  // The pile: fine flecks of the accent and of light and shade.
  for (let i = 0; i < 14000; i++) {
    const t = r()
    g.fillStyle = t < 0.08 ? fleck : t < 0.54 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.12)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
}

/** Bowling maple: fine boards along the lane, with the grain and the butt joints. */
const laneBoards: Paint = (g, w, h) => {
  const r = rng(41)
  const boards = 39
  for (let i = 0; i < boards; i++) {
    const t = 0.88 + r() * 0.14
    const y = (i / boards) * h
    g.fillStyle = `rgb(${Math.round(226 * t)},${Math.round(185 * t)},${Math.round(126 * t)})`
    g.fillRect(0, y, w, h / boards + 1)
    // The grain, drawn along the board.
    g.strokeStyle = `rgba(120,78,36,${0.1 + r() * 0.14})`
    g.lineWidth = 1
    for (let j = 0; j < 7; j++) {
      const yy = y + (j / 7) * (h / boards) + r() * 2
      g.beginPath()
      g.moveTo(0, yy)
      for (let x = 0; x <= w; x += w / 8) g.lineTo(x, yy + (r() - 0.5) * 2.2)
      g.stroke()
    }
    g.fillStyle = 'rgba(86,54,22,.3)'
    g.fillRect(0, y, w, 1)
  }
}

/** Vertical timber battens: warm oak with a shadow gap between each. */
const battens = (base: [number, number, number], n: number, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  const [cr, cg, cb] = base
  const bw = w / n
  for (let i = 0; i < n; i++) {
    const t = 0.92 + r() * 0.16
    g.fillStyle = `rgb(${Math.round(cr * t)},${Math.round(cg * t)},${Math.round(cb * t)})`
    g.fillRect(i * bw, 0, bw, h)
    const gr = g.createLinearGradient(i * bw, 0, (i + 1) * bw, 0)
    gr.addColorStop(0, 'rgba(0,0,0,.55)')
    gr.addColorStop(0.16, 'rgba(255,255,255,.1)')
    gr.addColorStop(0.7, 'rgba(255,255,255,.03)')
    gr.addColorStop(1, 'rgba(0,0,0,.6)')
    g.fillStyle = gr
    g.fillRect(i * bw, 0, bw, h)
    g.strokeStyle = `rgba(118,80,42,${0.035 + r() * 0.035})`
    g.lineWidth = 1
    for (let j = 0; j < 3; j++) {
      const x = i * bw + bw * (0.25 + r() * 0.5)
      g.beginPath()
      g.moveTo(x, 0)
      for (let y = 0; y <= h; y += h / 6) g.lineTo(x + (r() - 0.5) * 2, y)
      g.stroke()
    }
  }
}

/** Black acoustic ribs: felt between slim vertical ribs. */
const ribs: Paint = (g, w, h) => {
  const n = 18
  const bw = w / n
  g.fillStyle = '#0d0e12'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < n; i++) {
    const gr = g.createLinearGradient(i * bw, 0, i * bw + bw * 0.62, 0)
    gr.addColorStop(0, '#000000')
    gr.addColorStop(0.45, '#2a2d36')
    gr.addColorStop(1, '#14161c')
    g.fillStyle = gr
    g.fillRect(i * bw, 0, bw * 0.62, h)
  }
}

/** Soft play matting: large rounded tiles in quiet pastels, with a fine rubber speckle. */
const playTiles: Paint = (g, w, h) => {
  const r = rng(63)
  const tones = ['#eef1e6', '#dfe9df', '#f2e7dd', '#e4ecf1']
  const n = 2
  const s = w / n
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      g.fillStyle = tones[(i + j * n) % tones.length]
      g.beginPath()
      g.roundRect(i * s + 3, j * s + 3, s - 6, s - 6, s * 0.08)
      g.fill()
    }
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.05)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
}

/** Terrazzo for the prize counter: pale ground, chips of brass, teal and plum. */
const terrazzo: Paint = (g, w, h) => {
  const r = rng(77)
  g.fillStyle = '#efece6'
  g.fillRect(0, 0, w, h)
  const chips = ['#b9a07a', '#2f6f6a', '#5c3b57', '#cfc7ba', '#8c8578']
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)]
    g.globalAlpha = 0.5 + r() * 0.45
    const x = r() * w
    const y = r() * h
    const s = 2 + r() * 9
    g.beginPath()
    g.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * PI, 0, 7)
    g.fill()
  }
  g.globalAlpha = 1
}

/** Dark poured resin: a soft cloud and a fine sparkle, for the simulation arena. */
const resin: Paint = (g, w, h) => {
  const r = rng(83)
  g.fillStyle = '#1b2130'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 40 + r() * 150
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(90,120,170,.07)' : 'rgba(0,0,0,.1)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(150,190,255,${0.05 + r() * 0.12})`
    g.fillRect(r() * w, r() * h, 1.4, 1.4)
  }
}

/** Safety netting: a fine square mesh of cord, used as an alpha map on the play frame and the cages. */
const netting: Paint = (g, w, h) => {
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#fff'
  g.lineWidth = Math.max(2.5, w / 90)
  const n = 10
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * w
    g.beginPath()
    g.moveTo(t, 0)
    g.lineTo(t, h)
    g.moveTo(0, t)
    g.lineTo(w, t)
    g.stroke()
  }
}

/** Brushed metal for the machines' trim. */
const brushed: Paint = (g, w, h) => {
  const r = rng(29)
  g.fillStyle = '#9aa0a8'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2400; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.07})`
    g.lineWidth = 1
    const y = r() * h
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(w, y + (r() - 0.5) * 3)
    g.stroke()
  }
}

/* ---------- materials ---------- */

export function gameMaterials(e: FloorCtx) {
  const { k, m, lighting } = e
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
  /**
   * A lit finish: it dims with daylight and with the hall's switches. Every finish that takes a
   * colour is cached by it, so a row of cabinets in the same red merges into one mesh.
   */
  const lits = new Map<string, MeshStandardMaterial>()
  /** Every lit finish made here, so the hall's switch can fade the lot (see gameZone hallLight). */
  const glowing: MeshStandardMaterial[] = []
  const lit = (color: string, i = 2.2) => {
    const key = `${color}|${i}`
    let m = lits.get(key)
    if (!m) {
      lits.set(key, (m = lighting.glow(std({ color, emissive: color, emissiveIntensity: i, roughness: 0.42 }, 0), 1)))
      glowing.push(m)
    }
    return m
  }
  const neons = new Map<string, MeshStandardMaterial>()
  const glows = new Map<string, MeshStandardMaterial>()

  const glosses = new Map<string, MeshStandardMaterial>()
  const gloss = (color: string) => {
    let m = glosses.get(color)
    if (!m) glosses.set(color, (m = std({ color, roughness: 0.22, metalness: 0.1 }, 0.7)))
    return m
  }
  const foams = new Map<string, MeshStandardMaterial>()
  const foam = (color: string) => {
    let m = foams.get(color)
    if (!m) foams.set(color, (m = std({ color, roughness: 0.62 }, 0.12)))
    return m
  }
  return {
    std, phys, canvas, tex, lit,
    /** Every lit finish of the hall, for its switch. */
    glowing,
    /** A neon tube's glass, cached by colour. */
    neon: (colour: string) => {
      let n = neons.get(colour)
      if (!n) neons.set(colour, (n = lit(colour, 3.0)))
      return n
    },
    /** The halo round a neon tube: additive, so it adds light without a grey skin. */
    halo: (colour: string) => {
      let n = glows.get(colour)
      if (!n) {
        glows.set(colour, (n = mark(lighting.glow(new MeshStandardMaterial({ color: '#000000', metalness: 1, roughness: 1, emissive: colour, emissiveIntensity: 0.7, transparent: true, opacity: 0.22, blending: AdditiveBlending, depthWrite: false }), 1))))
        glowing.push(n)
      }
      return n
    },
    /* floors */
    carpet: std({ map: tex(1024, 1024, loopPile('#191633', '#ff3f9a', '#2a2552', 11), 3), roughness: 0.96 }, 0.03),
    carpetWarm: std({ map: tex(1024, 1024, loopPile('#241a26', '#e8a33a', '#33263a', 13), 3), roughness: 0.96 }, 0.03),
    lane: std({ map: tex(512, 1024, laneBoards, 1.07, 2.4), roughness: 0.1, metalness: 0.05 }, 0.9),
    approach: std({ map: tex(512, 1024, laneBoards, 1.07, 2.4), roughness: 0.22 }, 0.5),
    resin: std({ map: tex(1024, 1024, resin, 4), roughness: 0.3, metalness: 0.08 }, 0.55),
    terrazzo: std({ map: tex(1024, 1024, terrazzo, 2), roughness: 0.22 }, 0.6),
    playMat: std({ map: tex(512, 512, playTiles, 2), roughness: 0.85 }, 0.04),
    darkTimber: std({ map: tex(512, 512, battens([86, 58, 38], 7, 17), 1.6), roughness: 0.45 }, 0.3),
    /* walls and ceilings */
    oakBatten: std({ map: tex(1024, 512, battens([176, 128, 76], 12, 19), 2.4, 2.6), roughness: 0.5 }, 0.3),
    oakPlain: std({ color: '#b0885a', roughness: 0.52 }, 0.25),
    ribPanel: std({ map: tex(512, 512, ribs, 1.2), roughness: 0.82 }, 0.1),
    graphite: std({ color: '#191c22', roughness: 0.84 }, 0.1),
    charcoal: std({ color: '#101218', roughness: 0.92 }, 0.05),
    plumWall: std({ color: '#231a33', roughness: 0.86 }, 0.08),
    cream: std({ color: '#efe9de', roughness: 0.82 }, 0.12),
    sage: std({ color: '#cfdac6', roughness: 0.86 }, 0.08),
    blackCeiling: std({ color: '#121318', roughness: 0.95 }, 0),
    /* metals and plastics */
    chrome: std({ color: '#e8ebef', metalness: 1, roughness: 0.07 }, 1.4),
    brushed: std({ map: tex(512, 512, brushed, 0.8), metalness: 0.9, roughness: 0.34 }, 1.0),
    brass: std({ color: '#c2a469', metalness: 0.85, roughness: 0.28 }, 1.1),
    bronze: std({ color: '#6a5541', metalness: 0.8, roughness: 0.4 }, 0.9),
    blackSteel: std({ color: '#15171c', metalness: 0.65, roughness: 0.42 }, 0.45),
    rubber: std({ color: '#1a1b1f', roughness: 0.9 }, 0.04),
    greyPlastic: std({ color: '#53585f', roughness: 0.6 }, 0.25),
    whitePlastic: std({ color: '#eceef0', roughness: 0.42 }, 0.4),
    gloss,
    glossBlack: std({ color: '#101115', roughness: 0.16, metalness: 0.2 }, 0.9),
    glossRed: gloss('#c42b33'),
    glossBlue: gloss('#1f49b5'),
    glossYellow: gloss('#e8b324'),
    glossTeal: gloss('#1d8f8a'),
    glossPlum: gloss('#5a2a6b'),
    /* upholstery */
    leatherTan: std({ color: '#a8794a', roughness: 0.5 }, 0.3),
    leatherOlive: std({ color: '#5d5f44', roughness: 0.55 }, 0.25),
    leatherNight: std({ color: '#22242c', roughness: 0.5 }, 0.3),
    feltTeal: std({ color: '#1f4a4f', roughness: 0.92 }, 0.04),
    /* glass */
    glass: phys({ color: '#e7eef2', roughness: 0.02, transparent: true, opacity: 0.15, depthWrite: false, side: DoubleSide }, 1.2),
    acrylic: phys({ color: '#dfeef2', roughness: 0.04, transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide }, 1.0),
    screenOff: std({ color: '#06070a', roughness: 0.06, metalness: 0.25 }, 1.3),
    /* soft play */
    netting: std({ color: '#8d99a6', alphaMap: tex(512, 512, netting, 0.4), transparent: true, alphaTest: 0.3, side: DoubleSide, roughness: 0.85 }, 0.1),
    foam,
  }
}

export type GameMaterials = ReturnType<typeof gameMaterials>

/* ---------- light ---------- */

/** A neon tube drawn along a run of points, with its halo. Both are ignored by taps. */
export function neonRun(gm: GameMaterials, p: Object3D, pts: [number, number, number][], colour: string, closed = false, r = 0.013) {
  const curve = new CatmullRomCurve3(pts.map((q) => new Vector3(...q)), closed, 'centripetal')
  const n = Math.max(24, Math.round(curve.getLength() * 14))
  const tube = mesh(p, new TubeGeometry(curve, n, r, 6, closed), gm.neon(colour), 0, 0, 0, false)
  tube.raycast = () => {}
  const halo = mesh(p, new TubeGeometry(curve, n, r * 3.6, 6, closed), gm.halo(colour), 0, 0, 0, false)
  halo.raycast = () => {}
  return tube
}

/** A straight LED channel: an aluminium profile with a lit lens in it, facing `down` or up. */
export function ledChannel(gm: GameMaterials, p: Object3D, a: [number, number, number], b: [number, number, number], colour: string, down = true, w = 0.035) {
  const [x0, y0, z0] = a
  const [x1, y1, z1] = b
  const len = Math.hypot(x1 - x0, z1 - z0) || Math.abs(y1 - y0)
  const g = at(p, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0))
  mesh(g, new PlaneGeometry(w, len), gm.brushed, 0, w / 2, 0, false).rotation.x = down ? PI / 2 : -PI / 2
  const lens = mesh(g, new PlaneGeometry(w * 0.72, len), gm.neon(colour), 0, 0.001, 0, false)
  lens.rotation.x = down ? PI / 2 : -PI / 2
  lens.raycast = () => {}
  return g
}

/* ---------- screens and signs ---------- */

const CACHE = new Map<string, MeshStandardMaterial>()

/** A lit screen or sign panel, painted once and shared by key. */
export function panel(gm: GameMaterials, key: string, w: number, h: number, paint: Paint, glow = 1.5) {
  let mat = CACHE.get(key)
  if (!mat) {
    const t = gm.canvas(w, h, paint)
    CACHE.set(key, (mat = gm.std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: glow, roughness: 0.14 }, 0.3)))
  }
  return mat
}

/** Clears the painted-screen cache (the hall is rebuilt from scratch on a reload). */
export function resetPanels() {
  CACHE.clear()
}

/** A repaintable screen: its own canvas, so it can change as it is played. */
export function liveScreen(gm: GameMaterials, w: number, h: number, paint: Paint, glow = 1.5) {
  const t = gm.canvas(w, h, paint)
  const mat = gm.std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: glow, roughness: 0.14 }, 0.3)
  return {
    mat,
    paint(next: Paint) {
      const c = t.image as HTMLCanvasElement
      next(c.getContext('2d')!, c.width, c.height)
      t.needsUpdate = true
    },
  }
}

/* ---------- screen painters ---------- */

const bg = (g: CanvasRenderingContext2D, w: number, h: number, top: string, bottom: string) => {
  const gr = g.createLinearGradient(0, 0, 0, h)
  gr.addColorStop(0, top)
  gr.addColorStop(1, bottom)
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
}

/** Centres a line of text, shrinking it until it fits. */
export function fit(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 800, font = SANS) {
  let s = size
  g.font = `${weight} ${s}px ${font}`
  while (g.measureText(text).width > max && s > 6) {
    s -= 1
    g.font = `${weight} ${s}px ${font}`
  }
  g.fillText(text, x, y)
  return s
}

/** An attract screen: the game's name over a field of light, with "INSERT CARD" below. */
export const attract = (title: string, sub: string, a: string, b: string, seed = 1): Paint => (g, w, h) => {
  const r = rng(seed)
  bg(g, w, h, '#05060c', a)
  // A perspective grid running to the horizon.
  g.strokeStyle = b
  g.globalAlpha = 0.5
  g.lineWidth = 2
  for (let i = -8; i <= 8; i++) {
    g.beginPath()
    g.moveTo(w / 2 + i * w * 0.06, h * 0.52)
    g.lineTo(w / 2 + i * w * 0.5, h)
    g.stroke()
  }
  for (let i = 1; i < 9; i++) {
    const y = h * 0.52 + (h * 0.48 * i * i) / 64
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(w, y)
    g.stroke()
  }
  g.globalAlpha = 1
  for (let i = 0; i < 60; i++) {
    g.fillStyle = r() < 0.5 ? a : b
    g.globalAlpha = 0.2 + r() * 0.6
    g.fillRect(r() * w, r() * h * 0.5, 2, 2)
  }
  g.globalAlpha = 1
  g.textAlign = 'center'
  g.fillStyle = '#ffffff'
  g.shadowColor = b
  g.shadowBlur = w * 0.06
  fit(g, title.toUpperCase(), w / 2, h * 0.3, w * 0.88, h * 0.18)
  g.shadowBlur = 0
  g.fillStyle = b
  fit(g, sub.toUpperCase(), w / 2, h * 0.42, w * 0.8, h * 0.075, 700)
  g.fillStyle = '#ffffff'
  g.globalAlpha = 0.85
  fit(g, 'TAP CARD TO PLAY', w / 2, h * 0.93, w * 0.6, h * 0.065, 700)
  g.globalAlpha = 1
  g.textAlign = 'left'
}

/** A racing game in play: the road, the horizon, the rev counter and the lap board. */
export const raceScene = (seed = 1, night = false): Paint => (g, w, h) => {
  const r = rng(seed)
  bg(g, w, h, night ? '#0a0f22' : '#6fa8d8', night ? '#182a4a' : '#cfe3ef')
  const hz = h * 0.42
  // Hills and a skyline.
  g.fillStyle = night ? '#0c1226' : '#8aa9b8'
  g.beginPath()
  g.moveTo(0, hz)
  for (let x = 0; x <= w; x += w / 24) g.lineTo(x, hz - 10 - r() * h * 0.08)
  g.lineTo(w, hz)
  g.fill()
  // The road: a trapezium with the kerbs and dashes.
  g.fillStyle = night ? '#15171d' : '#44474d'
  g.beginPath()
  g.moveTo(w * 0.5 - w * 0.07, hz)
  g.lineTo(w * 0.5 + w * 0.07, hz)
  g.lineTo(w * 1.25, h)
  g.lineTo(-w * 0.25, h)
  g.fill()
  for (let i = 0; i < 9; i++) {
    const t = i / 9
    const y = hz + (h - hz) * t * t
    const hw = w * 0.07 + (w * 0.6 - w * 0.07) * t * t
    g.fillStyle = i % 2 ? '#d94f4f' : '#f2f2f2'
    g.fillRect(w / 2 - hw - w * 0.03, y, w * 0.03, (h - hz) * 0.06 + 2)
    g.fillRect(w / 2 + hw, y, w * 0.03, (h - hz) * 0.06 + 2)
    if (i % 2) {
      g.fillStyle = '#f0ead8'
      g.fillRect(w / 2 - w * 0.008 - hw * 0.02, y, w * 0.016 + hw * 0.04, (h - hz) * 0.05)
    }
  }
  // The car ahead, and ours at the foot.
  g.fillStyle = '#d6202c'
  g.fillRect(w * 0.44, hz + (h - hz) * 0.26, w * 0.1, h * 0.07)
  g.fillStyle = '#1a1c22'
  g.fillRect(w * 0.455, hz + (h - hz) * 0.26, w * 0.07, h * 0.025)
  g.fillStyle = '#2e6fd8'
  g.beginPath()
  g.moveTo(w * 0.3, h)
  g.lineTo(w * 0.36, h * 0.8)
  g.lineTo(w * 0.64, h * 0.8)
  g.lineTo(w * 0.7, h)
  g.fill()
  // HUD: the rev arc, the gear, the lap and the position.
  g.strokeStyle = 'rgba(255,255,255,.3)'
  g.lineWidth = h * 0.03
  g.beginPath()
  g.arc(w * 0.86, h * 0.84, h * 0.12, PI * 0.8, PI * 2.2)
  g.stroke()
  g.strokeStyle = '#49ff9b'
  g.beginPath()
  g.arc(w * 0.86, h * 0.84, h * 0.12, PI * 0.8, PI * 1.75)
  g.stroke()
  g.fillStyle = '#ffffff'
  g.textAlign = 'center'
  fit(g, '4', w * 0.86, h * 0.89, w * 0.1, h * 0.14)
  g.textAlign = 'left'
  g.fillStyle = 'rgba(0,0,0,.45)'
  g.fillRect(w * 0.03, h * 0.04, w * 0.3, h * 0.17)
  g.fillStyle = '#ffd23f'
  fit(g, 'LAP 2/3', w * 0.05, h * 0.12, w * 0.26, h * 0.075, 800)
  g.fillStyle = '#ffffff'
  fit(g, 'POS 2/8   01:12.84', w * 0.05, h * 0.19, w * 0.28, h * 0.055, 700)
}

/** A light-gun game in play: a dark corridor, targets and the crosshair. */
export const shooterScene = (seed = 3): Paint => (g, w, h) => {
  const r = rng(seed)
  bg(g, w, h, '#060a12', '#16263a')
  g.strokeStyle = 'rgba(90,150,210,.3)'
  g.lineWidth = 2
  for (let i = -6; i <= 6; i++) {
    g.beginPath()
    g.moveTo(w / 2, h * 0.45)
    g.lineTo(w / 2 + i * w * 0.3, h * 1.1)
    g.stroke()
    g.beginPath()
    g.moveTo(w / 2, h * 0.45)
    g.lineTo(w / 2 + i * w * 0.3, -h * 0.2)
    g.stroke()
  }
  for (let i = 0; i < 4; i++) {
    const x = w * (0.2 + r() * 0.6)
    const y = h * (0.45 + r() * 0.3)
    const s = w * (0.03 + r() * 0.05)
    g.fillStyle = '#d14b3a'
    g.beginPath()
    g.ellipse(x, y, s, s * 1.4, 0, 0, 7)
    g.fill()
    g.fillStyle = '#f6c94a'
    g.fillRect(x - s * 0.4, y - s * 1.1, s * 0.8, s * 0.5)
  }
  // The crosshair.
  g.strokeStyle = '#49ff9b'
  g.lineWidth = 3
  g.beginPath()
  g.arc(w * 0.56, h * 0.56, w * 0.05, 0, 7)
  g.moveTo(w * 0.56 - w * 0.08, h * 0.56)
  g.lineTo(w * 0.56 - w * 0.02, h * 0.56)
  g.moveTo(w * 0.56 + w * 0.02, h * 0.56)
  g.lineTo(w * 0.56 + w * 0.08, h * 0.56)
  g.stroke()
  g.fillStyle = 'rgba(0,0,0,.5)'
  g.fillRect(0, 0, w, h * 0.13)
  g.fillStyle = '#ff5f5f'
  fit(g, 'HP ████████░░', w * 0.04, h * 0.095, w * 0.4, h * 0.07, 800)
  g.textAlign = 'right'
  g.fillStyle = '#ffd23f'
  fit(g, 'SCORE 148,900', w * 0.96, h * 0.095, w * 0.44, h * 0.07, 800)
  g.textAlign = 'left'
}

/** A rhythm game: the note lanes and the judgement. */
export const rhythmScene = (seed = 5): Paint => (g, w, h) => {
  const r = rng(seed)
  bg(g, w, h, '#1a0a2a', '#07060f')
  const lanes = 4
  for (let i = 0; i < lanes; i++) {
    const x = w * 0.18 + (i * w * 0.64) / lanes
    const lw = (w * 0.64) / lanes - 6
    g.fillStyle = 'rgba(255,255,255,.05)'
    g.fillRect(x, 0, lw, h)
    for (let j = 0; j < 4; j++) {
      const y = r() * h * 0.85
      g.fillStyle = ['#ff3fa4', '#36e0ff', '#ffd23f', '#7cff6b'][i]
      g.beginPath()
      g.roundRect(x + 4, y, lw - 8, h * 0.035, h * 0.018)
      g.fill()
    }
  }
  g.fillStyle = 'rgba(255,255,255,.75)'
  g.fillRect(w * 0.16, h * 0.85, w * 0.68, 4)
  g.textAlign = 'center'
  g.fillStyle = '#ffd23f'
  g.shadowColor = '#ff3fa4'
  g.shadowBlur = w * 0.05
  fit(g, 'PERFECT', w / 2, h * 0.62, w * 0.5, h * 0.12)
  g.shadowBlur = 0
  g.fillStyle = '#ffffff'
  fit(g, 'COMBO 42', w / 2, h * 0.74, w * 0.3, h * 0.06, 700)
  g.textAlign = 'left'
}

/** The bowling scoring grid for one lane: the frames, the marks and the running total. */
export const bowlScore = (name: string, frames: string[][], total: number, up: boolean): Paint => (g, w, h) => {
  g.fillStyle = '#0a0c14'
  g.fillRect(0, 0, w, h)
  const head = h * 0.2
  g.fillStyle = up ? '#2d7bff' : '#1b2030'
  g.fillRect(0, 0, w, head)
  g.fillStyle = '#ffffff'
  g.textBaseline = 'middle'
  fit(g, name.toUpperCase(), w * 0.03, head / 2, w * 0.5, head * 0.6, 800)
  g.textAlign = 'right'
  fit(g, up ? 'YOUR TURN' : `TOTAL ${total}`, w * 0.97, head / 2, w * 0.42, head * 0.55, 700)
  g.textAlign = 'left'
  const n = 10
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const x = i * fw
    g.strokeStyle = '#2a3042'
    g.lineWidth = 2
    g.strokeRect(x, head, fw, h - head)
    g.fillStyle = '#5c6480'
    fit(g, String(i + 1), x + fw * 0.08, head + (h - head) * 0.18, fw * 0.4, (h - head) * 0.22, 700)
    const f = frames[i] ?? []
    g.fillStyle = '#e8ecf6'
    g.textAlign = 'center'
    for (let j = 0; j < f.length; j++) {
      const bx = x + fw * (0.42 + j * 0.3)
      g.strokeStyle = '#3a4258'
      g.strokeRect(bx - fw * 0.13, head + (h - head) * 0.06, fw * 0.26, (h - head) * 0.3)
      g.fillStyle = f[j] === 'X' || f[j] === '/' ? '#ffd23f' : '#e8ecf6'
      fit(g, f[j], bx, head + (h - head) * 0.22, fw * 0.24, (h - head) * 0.26, 800)
    }
    g.fillStyle = '#9fb0d8'
    if (f.length) fit(g, String(Math.min(total, 30 + i * 18)), x + fw * 0.5, h * 0.82, fw * 0.8, (h - head) * 0.3, 800)
    g.textAlign = 'left'
  }
  g.textBaseline = 'alphabetic'
}

/** A board of lines: the prize counter's tariff, a leaderboard, a menu of packages. */
export const board = (title: string, lines: [string, string][], accent: string, foot?: string): Paint => (g, w, h) => {
  bg(g, w, h, '#0c0e16', '#141828')
  g.fillStyle = accent
  g.fillRect(0, 0, w, h * 0.16)
  g.fillStyle = '#ffffff'
  g.textBaseline = 'middle'
  fit(g, title.toUpperCase(), w * 0.05, h * 0.08, w * 0.9, h * 0.085, 800)
  const top = h * 0.24
  const step = (h * (foot ? 0.62 : 0.72)) / Math.max(lines.length, 1)
  lines.forEach(([a, b], i) => {
    const y = top + step * (i + 0.5)
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'transparent'
    g.fillRect(w * 0.04, y - step * 0.42, w * 0.92, step * 0.84)
    g.fillStyle = '#e9edf7'
    fit(g, a, w * 0.06, y, w * 0.62, step * 0.46, 600)
    g.textAlign = 'right'
    g.fillStyle = accent
    fit(g, b, w * 0.94, y, w * 0.26, step * 0.5, 800)
    g.textAlign = 'left'
  })
  if (foot) {
    g.fillStyle = 'rgba(255,255,255,.5)'
    fit(g, foot, w * 0.06, h * 0.94, w * 0.88, h * 0.05, 600)
  }
  g.textBaseline = 'alphabetic'
}

/** A machine's marquee: its name on a field of colour, with a motif. */
export const marquee = (title: string, sub: string, a: string, b: string, motif: 'bolt' | 'target' | 'ball' | 'wheel' | 'note' | 'claw' | 'none' = 'none'): Paint => (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h)
  gr.addColorStop(0, a)
  gr.addColorStop(1, b)
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,255,255,.25)'
  g.lineWidth = h * 0.04
  g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1)
  g.save()
  g.globalAlpha = 0.22
  g.fillStyle = '#ffffff'
  g.translate(w * 0.85, h * 0.5)
  const s = h * 0.36
  if (motif === 'bolt') {
    g.beginPath()
    g.moveTo(-s * 0.2, -s)
    g.lineTo(s * 0.5, -s * 0.1)
    g.lineTo(s * 0.05, -s * 0.1)
    g.lineTo(s * 0.3, s)
    g.lineTo(-s * 0.55, 0)
    g.lineTo(-s * 0.1, 0)
    g.closePath()
    g.fill()
  } else if (motif === 'target') {
    for (let i = 3; i > 0; i--) {
      g.beginPath()
      g.arc(0, 0, (s * i) / 3, 0, 7)
      g.fillStyle = i % 2 ? '#ffffff' : a
      g.fill()
    }
  } else if (motif === 'ball') {
    g.beginPath()
    g.arc(0, 0, s, 0, 7)
    g.fill()
    g.fillStyle = a
    for (const [dx, dy] of [[-s * 0.3, -s * 0.2], [s * 0.1, -s * 0.35], [s * 0.05, s * 0.1]]) {
      g.beginPath()
      g.arc(dx, dy, s * 0.14, 0, 7)
      g.fill()
    }
  } else if (motif === 'wheel') {
    g.lineWidth = s * 0.22
    g.strokeStyle = '#ffffff'
    g.beginPath()
    g.arc(0, 0, s * 0.8, 0, 7)
    g.stroke()
    g.beginPath()
    g.moveTo(-s * 0.8, 0)
    g.lineTo(s * 0.8, 0)
    g.moveTo(0, 0)
    g.lineTo(0, s * 0.8)
    g.stroke()
  } else if (motif === 'note') {
    g.beginPath()
    g.ellipse(-s * 0.2, s * 0.5, s * 0.4, s * 0.3, -0.4, 0, 7)
    g.fill()
    g.fillRect(s * 0.1, -s, s * 0.14, s * 1.5)
  } else if (motif === 'claw') {
    g.fillRect(-s * 0.08, -s, s * 0.16, s)
    for (const d of [-1, 1]) {
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(d * s * 0.6, s * 0.3)
      g.lineTo(d * s * 0.45, s * 0.75)
      g.lineTo(d * s * 0.15, s * 0.2)
      g.closePath()
      g.fill()
    }
  }
  g.restore()
  g.fillStyle = '#ffffff'
  g.shadowColor = 'rgba(0,0,0,.45)'
  g.shadowBlur = h * 0.08
  g.textBaseline = 'middle'
  fit(g, title.toUpperCase(), w * 0.05, h * (sub ? 0.4 : 0.5), w * 0.68, h * 0.42)
  if (sub) {
    g.shadowBlur = 0
    g.globalAlpha = 0.9
    fit(g, sub.toUpperCase(), w * 0.05, h * 0.72, w * 0.6, h * 0.2, 700)
    g.globalAlpha = 1
  }
  g.shadowBlur = 0
  g.textBaseline = 'alphabetic'
}

/** A lit letter sign: the words in white on a dark field, for the zone portals. */
export const wordSign = (word: string, sub: string, accent: string): Paint => (g, w, h) => {
  g.clearRect(0, 0, w, h)
  g.fillStyle = '#0b0d14'
  g.beginPath()
  g.roundRect(0, 0, w, h, h * 0.18)
  g.fill()
  g.strokeStyle = accent
  g.lineWidth = h * 0.035
  g.beginPath()
  g.roundRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.14)
  g.stroke()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#ffffff'
  g.shadowColor = accent
  g.shadowBlur = h * 0.3
  fit(g, word.toUpperCase(), w / 2, h * (sub ? 0.42 : 0.5), w * 0.86, h * 0.44)
  g.shadowBlur = 0
  if (sub) {
    g.fillStyle = accent
    fit(g, sub.toUpperCase(), w / 2, h * 0.76, w * 0.8, h * 0.19, 700)
  }
  g.textAlign = 'left'
  g.textBaseline = 'alphabetic'
}

/** A kids' play panel: shapes and numbers a child turns, slides and matches. */
export const playPanel = (kind: 'shapes' | 'numbers' | 'animals', seed = 1): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = '#f6f1e6'
  g.fillRect(0, 0, w, h)
  const tones = ['#e8734a', '#3f9e8c', '#f0b73f', '#5a7fc4', '#c05f8e']
  if (kind === 'shapes') {
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) + 0.5) * (w / 3)
      const y = (Math.floor(i / 3) + 0.5) * (h / 3)
      const s = Math.min(w, h) * 0.1
      g.fillStyle = tones[i % tones.length]
      g.beginPath()
      if (i % 3 === 0) g.arc(x, y, s, 0, 7)
      else if (i % 3 === 1) g.rect(x - s, y - s, s * 2, s * 2)
      else {
        g.moveTo(x, y - s)
        g.lineTo(x + s, y + s)
        g.lineTo(x - s, y + s)
        g.closePath()
      }
      g.fill()
    }
  } else if (kind === 'numbers') {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (let i = 1; i <= 9; i++) {
      const x = ((i - 1) % 3 + 0.5) * (w / 3)
      const y = (Math.floor((i - 1) / 3) + 0.5) * (h / 3)
      g.fillStyle = tones[i % tones.length]
      g.beginPath()
      g.arc(x, y, Math.min(w, h) * 0.12, 0, 7)
      g.fill()
      g.fillStyle = '#fffdf7'
      fit(g, String(i), x, y, w * 0.2, h * 0.16)
    }
    g.textAlign = 'left'
    g.textBaseline = 'alphabetic'
  } else {
    for (let i = 0; i < 6; i++) {
      const x = ((i % 3) + 0.5) * (w / 3)
      const y = (Math.floor(i / 3) + 0.5) * (h / 2)
      const s = Math.min(w, h) * 0.13
      g.fillStyle = tones[i % tones.length]
      g.beginPath()
      g.arc(x, y, s, 0, 7)
      g.fill()
      g.beginPath()
      g.arc(x - s * 0.6, y - s * 0.7, s * 0.3, 0, 7)
      g.arc(x + s * 0.6, y - s * 0.7, s * 0.3, 0, 7)
      g.fill()
      g.fillStyle = '#2a2420'
      g.beginPath()
      g.arc(x - s * 0.35, y - s * 0.1, s * 0.1, 0, 7)
      g.arc(x + s * 0.35, y - s * 0.1, s * 0.1, 0, 7)
      g.fill()
      g.beginPath()
      g.arc(x, y + s * 0.3, s * 0.3, 0.2, PI - 0.2)
      g.lineWidth = s * 0.08
      g.strokeStyle = '#2a2420'
      g.stroke()
    }
  }
  g.globalAlpha = 0.07
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = r() < 0.5 ? '#000' : '#fff'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  g.globalAlpha = 1
}

/* ---------- small parts the machines share ---------- */

/** A round arcade push button: a chrome ring and a lit plastic cap. */
export function arcadeButton(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, colour: string, r = 0.016) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(r * 1.2, r * 1.2, 0.008, 12), gm.brushed, 0, 0, 0, false)
  mesh(g, new CylinderGeometry(r, r, 0.012, 12), gm.lit(colour, 1.1), 0, 0.007, 0, false)
  return g
}

/** A joystick: a chrome shaft on a dished plate with a ball top. */
export function joystick(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, colour: string) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.028, 0.03, 0.006, 16), gm.brushed, 0, 0, 0, false)
  mesh(g, new CylinderGeometry(0.0065, 0.0065, 0.055, 8), gm.chrome, 0, 0.03, 0)
  mesh(g, new CylinderGeometry(0.019, 0.019, 0.034, 14), gm.gloss(colour), 0, 0.068, 0)
  return g
}

/** The coin door and card reader every machine carries. */
export function cardReader(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, yaw = 0) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new PlaneGeometry(0.1, 0.13), gm.blackSteel, 0, 0, 0, false)
  mesh(g, new PlaneGeometry(0.07, 0.045), gm.lit('#2f7cff', 1.4), 0, 0.028, 0.002, false)
  mesh(g, new PlaneGeometry(0.05, 0.008), gm.lit('#49ff9b', 1.0), 0, -0.03, 0.002, false)
  return g
}
