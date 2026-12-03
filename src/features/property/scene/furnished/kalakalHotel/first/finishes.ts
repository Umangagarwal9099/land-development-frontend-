import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'

/*
 * The finishes the first floor adds to the lobby's and the ground floor's palettes, which it
 * shares (the stone, walnut, bronze and the lit finishes run on from them without a seam):
 *
 *   gym        charcoal rubber sports floor in 1 m tiles, thicker tiles under the free weights,
 *              matt black powder-coat and satin steel frames, black upholstery, knurled chrome
 *   games      a club carpet, blue-steel billiard cloth, oxblood leather, felt for the card table
 *   kids       cushioned vinyl and padded play in muted sage, terracotta, mustard, blush and sky
 *   meetings   charcoal carpet tile, felt acoustic panels, white glass for writing
 *   spa        warm limestone, oiled teak, cream treatment-table upholstery, terry towelling
 *   washrooms  a grey veined marble of their own, so they are not the ground floor's again
 *
 * Painted once a session and laid at a true size (metric UVs), as everything in the hotel is.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** Speckled rubber in square tiles, with a fine joint. */
const rubberTile = (ground: string, fleck: [string, string], joint: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 16000; i++) {
    g.fillStyle = `rgba(${r() < 0.82 ? fleck[0] : fleck[1]},${0.35 + r() * 0.4})`
    const s = 0.8 + r() * 1.6
    g.fillRect(r() * w, r() * h, s, s)
  }
  g.strokeStyle = joint
  g.lineWidth = Math.max(1, w / 400)
  g.strokeRect(0.5, 0.5, w - 1, h - 1)
}

/** A loop-pile carpet with a quiet pattern, in two tones. */
const carpetPaint = (ground: string, tone: string, line: string, seed: number, motif: 'stripe' | 'lattice' | 'plain'): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? tone : '0,0,0'},${0.06 + r() * 0.12})`
    g.fillRect(r() * w, r() * h, 1.4, 1.4)
  }
  g.strokeStyle = line
  if (motif === 'stripe') {
    g.lineWidth = w / 220
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.5) * w) / 6
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x, h)
      g.stroke()
    }
  } else if (motif === 'lattice') {
    g.lineWidth = w / 260
    const n = 4
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const cx = ((i + 0.5) * w) / n
        const cy = ((j + 0.5) * h) / n
        const s = w / n / 2
        g.beginPath()
        g.moveTo(cx, cy - s)
        g.lineTo(cx + s, cy)
        g.lineTo(cx, cy + s)
        g.lineTo(cx - s, cy)
        g.closePath()
        g.stroke()
        g.beginPath()
        g.arc(cx, cy, s * 0.18, 0, Math.PI * 2)
        g.stroke()
      }
  }
}

/** A grey marble with a few wandering veins, for the washrooms. */
const greyMarble = (seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = '#b9b6b1'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 30; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.1 + r() * 0.3)
    const grad = g.createRadialGradient(x, y, 0, x, y, rad)
    grad.addColorStop(0, `rgba(${r() < 0.5 ? '226,224,220' : '140,136,130'},${0.12 + r() * 0.18})`)
    grad.addColorStop(1, 'rgba(180,176,170,0)')
    g.fillStyle = grad
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  const vein = (x: number, y: number, dx: number, dy: number, width: number, depth: number) => {
    g.strokeStyle = `rgba(250,250,248,${0.5 - depth * 0.12})`
    g.lineWidth = width
    g.beginPath()
    g.moveTo(x, y)
    for (let i = 0; i < 60; i++) {
      dx += (r() - 0.5) * 0.5
      dy += (r() - 0.5) * 0.5
      const n = Math.hypot(dx, dy) || 1
      x += (dx / n) * w * 0.02
      y += (dy / n) * h * 0.02
      g.lineTo(x, y)
      if (depth < 2 && r() < 0.04) vein(x, y, dy, -dx, width * 0.5, depth + 1)
    }
    g.stroke()
  }
  for (let i = 0; i < 4; i++) vein(r() * w, r() * h, r() - 0.5, r() - 0.5, 2 + r() * 3, 0)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(90,86,80,${r() * 0.12})`
    g.fillRect(r() * w, r() * h, 2, 2)
  }
}

/** Natural oak slats on a black acoustic felt: the gym's and the meeting rooms' feature walls. */
const slatPaint: Paint = (g, w, h) => {
  const r = rng(515)
  g.fillStyle = '#1b1a18'
  g.fillRect(0, 0, w, h)
  const n = 8
  for (let i = 0; i < n; i++) {
    const x0 = (i * w) / n + w / n / 4
    const sw = w / n / 2
    const tone = 150 + r() * 20
    const grad = g.createLinearGradient(x0, 0, x0 + sw, 0)
    grad.addColorStop(0, `rgb(${tone * 0.8},${tone * 0.62},${tone * 0.44})`)
    grad.addColorStop(0.5, `rgb(${tone},${tone * 0.78},${tone * 0.56})`)
    grad.addColorStop(1, `rgb(${tone * 0.75},${tone * 0.58},${tone * 0.4})`)
    g.fillStyle = grad
    g.fillRect(x0, 0, sw, h)
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `rgba(90,62,38,${0.08 + r() * 0.12})`
      g.lineWidth = 1
      const xx = x0 + r() * sw
      g.beginPath()
      g.moveTo(xx, 0)
      g.lineTo(xx + (r() - 0.5) * 4, h)
      g.stroke()
    }
  }
}

/** Ribbed acoustic felt, for panels: fine vertical grooves. */
const feltPaint = (base: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.05)`
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
  g.fillStyle = 'rgba(0,0,0,.18)'
  for (let i = 0; i < 16; i++) g.fillRect((i * w) / 16, 0, w / 160, h)
}

/** Cushioned play vinyl: a warm cream speckle, laid in 2 m sheets. */
const playVinyl: Paint = (g, w, h) => {
  const r = rng(616)
  g.fillStyle = '#e8e0d2'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) {
    const c = ['196,150,120', '150,170,148', '214,182,110', '160,180,196'][(r() * 4) | 0]
    g.fillStyle = `rgba(${c},${0.25 + r() * 0.3})`
    g.fillRect(r() * w, r() * h, 1.6, 1.6)
  }
}

/** The treadmill belt: a black ribbed rubber, its ribs running across it (so it reads as moving). */
const beltPaint: Paint = (g, w, h) => {
  g.fillStyle = '#1d1e20'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,.07)'
  for (let i = 0; i < 32; i++) g.fillRect(0, (i * h) / 32, w, h / 128)
  g.fillStyle = 'rgba(255,255,255,.04)'
  for (let i = 0; i < 240; i++) g.fillRect((i * 37) % w, (i * 53) % h, 2, 2)
}

/** A wood grain for billiard cues, game-table frames and the kids' birch ply. */
const birchPaint: Paint = (g, w, h) => {
  const r = rng(717)
  g.fillStyle = '#dcc7a6'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = `rgba(150,112,72,${0.05 + r() * 0.1})`
    g.lineWidth = 1 + r() * 2
    const y = r() * h
    g.beginPath()
    g.moveTo(0, y)
    g.bezierCurveTo(w / 3, y + (r() - 0.5) * 20, (2 * w) / 3, y + (r() - 0.5) * 20, w, y + (r() - 0.5) * 10)
    g.stroke()
  }
}

export type FirstFinishes = ReturnType<typeof firstFinishes>

export function firstFinishes(k: Kit, lighting: Lighting) {
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const sheen = (color: string, sh: string, rough = 0.9) =>
    new MeshPhysicalMaterial({ color, roughness: rough, sheen: 1, sheenRoughness: 0.5, sheenColor: new Color(sh), envMapIntensity: 0.12 })
  const vinyl = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.45, envMapIntensity: 0.25 })
  const brushed = k.tex.finish('bronze', 1, 1)
  const oakRelief = k.tex.normalFinish('oak', 1 / 1.4, 1 / 1.4)
  return {
    /* --- the gym --- */
    rubber: std({ map: metric(512, 512, rubberTile('#2f3134', ['150,152,156', '86,120,150'], 'rgba(0,0,0,.6)', 811), 1.0, 1.0), roughness: 0.92 }),
    rubberHeavy: std({ map: metric(512, 512, rubberTile('#232426', ['120,122,126', '150,120,80'], 'rgba(0,0,0,.75)', 812), 1.0, 1.0), roughness: 0.95 }),
    functional: std({ map: metric(512, 512, rubberTile('#4f5249', ['150,156,140', '200,190,160'], 'rgba(0,0,0,.4)', 813), 1.0, 1.0), roughness: 0.95 }),
    /** Matt black powder-coat: every frame on the floor. */
    frame: std({ color: '#1c1d1f', metalness: 0.35, roughness: 0.48, envMapIntensity: 0.6 }),
    /** Satin silver steel: guide rods, uprights, plate posts. */
    satin: std({ color: '#c4c8cb', metalness: 0.85, roughness: 0.3, roughnessMap: brushed, envMapIntensity: 1.1 }),
    knurl: std({ color: '#b8bcbf', metalness: 0.9, roughness: 0.45, envMapIntensity: 1.0 }),
    /** Black upholstery on the benches and machines: a faint clearcoat, as vinyl over foam has. */
    pad: new MeshPhysicalMaterial({ color: '#202123', roughness: 0.62, clearcoat: 0.3, clearcoatRoughness: 0.5, envMapIntensity: 0.3 }),
    padTan: new MeshPhysicalMaterial({ color: '#8a6a4c', roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.45, envMapIntensity: 0.3 }),
    /** Black rubber: dumbbell heads, plates, the feet of every machine, grips. */
    rubberBlack: std({ color: '#151516', roughness: 0.85 }),
    plastic: std({ color: '#2b2d30', roughness: 0.45, metalness: 0.1 }),
    plasticGrey: std({ color: '#8d9196', roughness: 0.5 }),
    belt: std({ map: k.tex.painted(256, 512, beltPaint), roughness: 0.9 }),
    accent: std({ color: '#b3925f', metalness: 0.8, roughness: 0.3, envMapIntensity: 1.2 }),
    slats: std({ map: metric(512, 512, slatPaint, 0.8, 1.0), roughness: 0.7 }),
    oakLight: new MeshPhysicalMaterial({ map: (() => { const t = k.tex.finish('oak', 1, 1); t.repeat.set(1 / 1.4, 1 / 1.4); return t })(), normalMap: oakRelief, normalScale: new Vector2(0.25, 0.25), color: '#e2cfb4', roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.3 }),
    towel: sheen('#f4f2ec', '#ffffff', 0.98),
    towelGrey: sheen('#9a968f', '#d8d4cc', 0.98),
    terry: sheen('#efe8dc', '#fff8ec', 0.98),

    /* --- games --- */
    carpetClub: std({ map: metric(512, 512, carpetPaint('#2b2f2c', '120,128,110', 'rgba(160,140,96,.28)', 901, 'lattice'), 1.6, 1.6), roughness: 1 }),
    cloth: new MeshPhysicalMaterial({ color: '#2c4f63', roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#7aa4bb'), envMapIntensity: 0.05 }),
    clothGreen: new MeshPhysicalMaterial({ color: '#2e5440', roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#83b398'), envMapIntensity: 0.05 }),
    oxblood: new MeshPhysicalMaterial({ color: '#5a1f1c', roughness: 0.48, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.35 }),
    cognac: new MeshPhysicalMaterial({ color: '#8a5530', roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.35 }),
    birch: std({ map: metric(512, 512, birchPaint, 1.2, 1.2), roughness: 0.6 }),
    ivoryBall: new MeshPhysicalMaterial({ color: '#f6f1e4', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.8 }),
    tableBlue: std({ color: '#163a5e', roughness: 0.35, envMapIntensity: 0.5 }),
    hockeyDeck: std({ color: '#f1f2f0', roughness: 0.2, envMapIntensity: 0.6 }),
    gloss: (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.1, envMapIntensity: 0.6 }),

    /* --- kids --- */
    playFloor: std({ map: metric(512, 512, playVinyl, 2.0, 2.0), roughness: 0.75 }),
    sage: vinyl('#9fb39a'),
    terracotta: vinyl('#c98b6b'),
    mustard: vinyl('#d8b25e'),
    blush: vinyl('#e4bcac'),
    sky: vinyl('#9fbccc'),
    creamPad: vinyl('#efe6d6'),
    feltSage: std({ map: metric(256, 256, feltPaint('#8fa58c', 921), 0.6, 0.6), roughness: 1 }),
    feltSand: std({ map: metric(256, 256, feltPaint('#cbb898', 922), 0.6, 0.6), roughness: 1 }),
    feltTaupe: std({ map: metric(256, 256, feltPaint('#8a7f72', 923), 0.6, 0.6), roughness: 1 }),
    feltSlate: std({ map: metric(256, 256, feltPaint('#4c5458', 924), 0.6, 0.6), roughness: 1 }),
    net: std({ color: '#e9e3d6', roughness: 0.9, transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false }),

    /* --- meetings --- */
    carpetBoard: std({ map: metric(512, 512, carpetPaint('#3a3b3d', '140,140,136', 'rgba(150,130,100,.18)', 931, 'stripe'), 1.0, 1.0), roughness: 1 }),
    carpetWarm: std({ map: metric(512, 512, carpetPaint('#6c6255', '170,160,140', 'rgba(60,50,40,.15)', 932, 'plain'), 1.0, 1.0), roughness: 1 }),
    whiteGlass: new MeshPhysicalMaterial({ color: '#f4f4f1', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.7 }),
    meshChair: std({ color: '#2a2b2d', roughness: 0.85 }),
    aluminium: std({ color: '#b7bbbe', metalness: 0.85, roughness: 0.28, envMapIntensity: 1.1 }),

    /* --- spa --- */
    tableVinyl: new MeshPhysicalMaterial({ color: '#e6dccb', roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new Color('#fff4e2'), envMapIntensity: 0.2 }),
    pebble: std({ color: '#3a3936', roughness: 0.4, envMapIntensity: 0.4 }),
    pebbleLight: std({ color: '#cfc7ba', roughness: 0.45, envMapIntensity: 0.3 }),
    wax: std({ color: '#f1e8d8', roughness: 0.7 }),
    flame: glow({ color: '#ffd38a', emissive: '#ffb347', emissiveIntensity: 2.4, roughness: 0.5 }, 1),
    amberGlass: new MeshPhysicalMaterial({ color: '#7a4a1e', roughness: 0.12, transparent: true, opacity: 0.85, envMapIntensity: 0.8 }),
    petal: std({ color: '#d8848c', roughness: 0.8 }),

    /* --- the washrooms --- */
    greyMarble: new MeshPhysicalMaterial({ map: metric(1024, 1024, greyMarble(941), 1.8, 1.8), roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 0.55 }),
    greyMarbleHoned: std({ map: metric(1024, 1024, greyMarble(942), 1.8, 1.8), roughness: 0.42, envMapIntensity: 0.3 }),
    lacquer: new MeshPhysicalMaterial({ color: '#3d3a36', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.5 }),

    /* --- everywhere --- */
    black: std({ color: '#0c0c0d', roughness: 0.3, metalness: 0.2 }),
    white: std({ color: '#f2f1ee', roughness: 0.5 }),
    glassClear: new MeshPhysicalMaterial({ color: '#d6e2e4', roughness: 0.04, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 1 }),
    /** A day factor for a lit finish made here (a screen, a sign). */
    glowing: (p: MeshStandardMaterialParameters, day = 0.6) => glow(p, day),
  }
}
