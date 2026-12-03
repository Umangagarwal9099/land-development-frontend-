import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'

/*
 * The finishes the back of house and the banquet hall add to the Grand Lobby's palette (which they
 * share, so the stone, timber and bronze run on from the lobby without a seam): kitchen steel and
 * tile, office carpet and glass, washroom porcelain, banquet linen, crystal and silk.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** A square tile with a joint, `n` tiles a side, on a ground. */
const tiles = (ground: string, joint: string, n: number, seed: number, speck = 0.06): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${speck})`
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  g.strokeStyle = joint
  g.lineWidth = Math.max(1.5, w / 180)
  for (let i = 0; i <= n; i++) {
    g.beginPath()
    g.moveTo((i * w) / n, 0)
    g.lineTo((i * w) / n, h)
    g.moveTo(0, (i * h) / n)
    g.lineTo(w, (i * h) / n)
    g.stroke()
  }
}

/** Office carpet tile: a fine loop pile in charcoal and taupe, laid quarter-turned. */
const carpet: Paint = (g, w, h) => {
  const r = rng(808)
  g.fillStyle = '#4a4744'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '120,112,100' : '28,26,24'},.35)`
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
  g.strokeStyle = 'rgba(0,0,0,.25)'
  g.lineWidth = 1
  for (let i = 0; i <= 2; i++) {
    g.beginPath()
    g.moveTo((i * w) / 2, 0)
    g.lineTo((i * w) / 2, h)
    g.moveTo(0, (i * h) / 2)
    g.lineTo(w, (i * h) / 2)
    g.stroke()
  }
}

/** Herringbone oak, for the dance floor. */
const herringbone: Paint = (g, w, h) => {
  const r = rng(919)
  g.fillStyle = '#8a6440'
  g.fillRect(0, 0, w, h)
  const bw = w / 8
  const bl = bw * 4
  for (let row = -2; row < 12; row++)
    for (let col = -2; col < 10; col++) {
      const x = col * bw * 2
      const y = row * bw * 2 + (col % 2) * bw
      for (const flip of [0, 1]) {
        g.save()
        g.translate(x + flip * bw, y)
        g.rotate(flip ? -Math.PI / 4 : Math.PI / 4)
        const tone = 120 + r() * 40
        g.fillStyle = `rgb(${tone},${tone * 0.74},${tone * 0.48})`
        g.fillRect(0, 0, bl, bw)
        g.strokeStyle = 'rgba(40,24,10,.5)'
        g.lineWidth = 1
        g.strokeRect(0, 0, bl, bw)
        g.restore()
      }
    }
}

/** The LED wall behind the stage: a warm floral wedding visual. */
const ledVisual: Paint = (g, w, h) => {
  const r = rng(1212)
  const grad = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h / 2, w * 0.6)
  grad.addColorStop(0, '#f7e2c2')
  grad.addColorStop(0.55, '#c99c6a')
  grad.addColorStop(1, '#3b2618')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    const x = r() * w
    const y = r() * h
    const s = 6 + r() * 22
    g.fillStyle = `rgba(255,${(230 + r() * 25) | 0},${(220 + r() * 30) | 0},${0.15 + r() * 0.4})`
    g.beginPath()
    g.arc(x, y, s, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = 'rgba(80,50,26,.9)'
  g.font = `italic 600 ${h * 0.12}px Georgia, serif`
  g.textAlign = 'center'
  g.fillText('Ananya & Rohan', w / 2, h * 0.5)
  g.font = `500 ${h * 0.05}px Helvetica, Arial, sans-serif`
  g.fillText('TERRANOVA  ·  THE GRAND BALLROOM', w / 2, h * 0.64)
}

/** A monitor's face: a dark desktop with a spreadsheet or the hotel's PMS on it. */
const screenPaint = (kind: 'pms' | 'sheet'): Paint => (g, w, h) => {
  g.fillStyle = '#101820'
  g.fillRect(0, 0, w, h)
  g.fillStyle = kind === 'pms' ? '#1d3b56' : '#18402c'
  g.fillRect(0, 0, w, h * 0.09)
  g.fillStyle = 'rgba(230,236,240,.85)'
  for (let row = 0; row < 14; row++)
    for (let col = 0; col < (kind === 'sheet' ? 6 : 3); col++) {
      const cw = w / (kind === 'sheet' ? 6 : 3)
      g.fillStyle = `rgba(${row % 2 ? '200,210,220' : '160,176,190'},.${kind === 'sheet' ? 5 : 35})`
      g.fillRect(col * cw + 4, h * 0.13 + row * h * 0.06, cw * (0.45 + ((row * 7 + col * 3) % 5) / 10), h * 0.025)
    }
}

/** Washroom signs: a figure and the word, in brass on dark stone. */
const signPaint = (word: string): Paint => (g, w, h) => {
  g.fillStyle = '#2e2924'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#d6b57a'
  g.font = `500 ${h * 0.2}px Helvetica, Arial, sans-serif`
  g.textAlign = 'center'
  g.fillText(word, w / 2, h * 0.86)
  const cx = w / 2
  g.beginPath()
  g.arc(cx, h * 0.18, h * 0.08, 0, Math.PI * 2)
  g.fill()
  if (word === 'LADIES') {
    g.beginPath()
    g.moveTo(cx, h * 0.28)
    g.lineTo(cx - h * 0.14, h * 0.6)
    g.lineTo(cx + h * 0.14, h * 0.6)
    g.fill()
  } else {
    g.fillRect(cx - h * 0.08, h * 0.28, h * 0.16, h * 0.34)
  }
}

/** A plain word plate: room names on doors. */
export const platePaint = (word: string, sub = ''): Paint => (g, w, h) => {
  g.fillStyle = '#2e2924'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#d6b57a'
  g.textAlign = 'center'
  g.font = `500 ${h * (sub ? 0.3 : 0.38)}px Helvetica, Arial, sans-serif`
  g.fillText(word, w / 2, h * (sub ? 0.48 : 0.62))
  if (sub) {
    g.fillStyle = 'rgba(240,226,200,.7)'
    g.font = `400 ${h * 0.2}px Helvetica, Arial, sans-serif`
    g.fillText(sub, w / 2, h * 0.8)
  }
}

export type GroundFinishes = ReturnType<typeof groundFinishes>

export function groundFinishes(k: Kit, lighting: Lighting) {
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const brushed = k.tex.finish('bronze', 1, 1)
  const plateCache = new Map<string, MeshStandardMaterial>()
  return {
    /* --- kitchen --- */
    /** Brushed stainless: worktables, equipment, hoods, shelving. */
    steel: std({ color: '#dfe2e3', metalness: 0.6, roughness: 0.34, roughnessMap: brushed, envMapIntensity: 1.2 }),
    steelDark: std({ color: '#8a8f92', metalness: 0.6, roughness: 0.4, envMapIntensity: 0.9 }),
    /** Cast-iron pan supports and burner heads, black enamel. */
    iron: std({ color: '#1c1c1d', metalness: 0.4, roughness: 0.6 }),
    /** Anti-slip quarry tile on the kitchen floor, and white glazed tile to its walls. */
    quarry: std({ map: metric(512, 512, tiles('#8a5a44', 'rgba(60,40,30,.8)', 4, 41, 0.08), 1.2, 1.2), roughness: 0.75 }),
    wallTile: std({ map: metric(512, 512, tiles('#eceae4', 'rgba(170,170,165,.9)', 8, 42, 0.02), 1.2, 1.2), roughness: 0.25, envMapIntensity: 0.4 }),
    whiteSheet: std({ color: '#eef0ef', roughness: 0.4 }),
    rubber: std({ color: '#2a2b2c', roughness: 0.9 }),
    polyBlue: std({ color: '#2f5f9a', roughness: 0.6 }),
    polyGreen: std({ color: '#3d7a45', roughness: 0.6 }),
    polyGrey: std({ color: '#6c7073', roughness: 0.6 }),
    polyWhite: std({ color: '#e8e8e4', roughness: 0.55 }),
    cutBoard: std({ color: '#e9e6df', roughness: 0.7 }),
    flameBlue: glow({ color: '#7fb6ff', emissive: '#3b86ff', emissiveIntensity: 2.2, roughness: 0.4 }, 1),
    heatLamp: glow({ color: '#ffb46b', emissive: '#ff7a2a', emissiveIntensity: 1.8, roughness: 0.4 }, 0.8),
    indicator: glow({ color: '#9effa2', emissive: '#3cd65a', emissiveIntensity: 1.6, roughness: 0.4 }, 1),
    indicatorRed: glow({ color: '#ff8a7a', emissive: '#e8321e', emissiveIntensity: 1.6, roughness: 0.4 }, 1),
    galvanised: std({ color: '#a8adb0', metalness: 0.75, roughness: 0.45 }),
    cardboard: std({ color: '#b48b5c', roughness: 0.95 }),
    produce: std({ color: '#7c9a3c', roughness: 0.8 }),
    produceRed: std({ color: '#b2392a', roughness: 0.7 }),
    produceOrange: std({ color: '#d68a2e', roughness: 0.7 }),
    /** The cold rooms' insulated panel, inside and out. */
    coldPanel: std({ color: '#e3e6e6', roughness: 0.45, metalness: 0.1 }),
    frost: std({ color: '#dfe9ee', roughness: 0.35 }),

    /* --- offices --- */
    carpet: std({ map: metric(512, 512, carpet, 1.0, 1.0), roughness: 1 }),
    glassPartition: new MeshPhysicalMaterial({ color: '#c8d4d6', roughness: 0.04, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 1 }),
    frosted: std({ color: '#eef0ee', roughness: 0.3, transparent: true, opacity: 0.75 }),
    blackGlass: std({ color: '#0d0f11', roughness: 0.08, metalness: 0.3, envMapIntensity: 1.2 }),
    plastic: std({ color: '#2a2c2e', roughness: 0.5 }),
    plasticLight: std({ color: '#d9d9d6', roughness: 0.5 }),
    mesh: std({ color: '#26272a', roughness: 0.8 }),
    paper: std({ color: '#f3f1ea', roughness: 0.95 }),
    folder: std({ color: '#38506a', roughness: 0.7 }),
    folderRed: std({ color: '#7a2f2a', roughness: 0.7 }),
    screenPms: glow({ map: k.tex.painted(512, 320, screenPaint('pms')), emissive: '#ffffff', emissiveMap: k.tex.painted(512, 320, screenPaint('pms')), emissiveIntensity: 0.7, roughness: 0.2 }, 0.8),
    screenSheet: glow({ map: k.tex.painted(512, 320, screenPaint('sheet')), emissive: '#ffffff', emissiveMap: k.tex.painted(512, 320, screenPaint('sheet')), emissiveIntensity: 0.7, roughness: 0.2 }, 0.8),
    blind: std({ color: '#d8d0c2', roughness: 0.9, side: DoubleSide }),

    /* --- washrooms --- */
    porcelain: new MeshPhysicalMaterial({ color: '#f5f4f0', roughness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 0.7 }),
    chrome: std({ color: '#d7dadc', metalness: 1, roughness: 0.08, envMapIntensity: 1.6 }),
    signLadies: std({ map: k.tex.painted(256, 384, signPaint('LADIES')), roughness: 0.5, metalness: 0.3 }),
    signGents: std({ map: k.tex.painted(256, 384, signPaint('GENTS')), roughness: 0.5, metalness: 0.3 }),
    water: new MeshPhysicalMaterial({ color: '#cfe8f0', roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false }),

    /* --- banquet --- */
    /** Champagne silk to the wall panels, a woven relief in it. */
    silk: new MeshPhysicalMaterial({ color: '#e2d0ad', roughness: 0.6, sheen: 1, sheenRoughness: 0.35, sheenColor: new Color('#fff0d4'), envMapIntensity: 0.2 }),
    /** White damask table linen, falling to the floor. */
    linenCloth: new MeshPhysicalMaterial({ color: '#f4f1ea', roughness: 0.85, sheen: 1, sheenRoughness: 0.45, sheenColor: new Color('#ffffff'), side: DoubleSide, envMapIntensity: 0.15 }),
    /** Ivory cushions on the gilt chairs, and the champagne sashes. */
    ivory: new MeshPhysicalMaterial({ color: '#efe6d4', roughness: 0.8, sheen: 1, sheenRoughness: 0.5, sheenColor: new Color('#fff6e8'), envMapIntensity: 0.15 }),
    gilt: std({ color: '#d6b26c', metalness: 0.55, roughness: 0.32, roughnessMap: brushed, envMapIntensity: 1.3 }),
    parquet: new MeshPhysicalMaterial({ map: metric(1024, 1024, herringbone, 2.4, 2.4), roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 0.6 }),
    /** Hand-cut crystal, faceted, catching the light. */
    crystal: std({ color: '#ffffff', metalness: 0.4, roughness: 0.04, envMapIntensity: 2.6, emissive: '#fff3df', emissiveIntensity: 0.55, flatShading: true }),
    ledWall: glow({ map: k.tex.painted(1024, 576, ledVisual), emissive: '#ffffff', emissiveMap: k.tex.painted(1024, 576, ledVisual), emissiveIntensity: 0.9, roughness: 0.3 }, 0.9),
    speaker: std({ color: '#18191a', roughness: 0.65 }),
    speakerGrille: std({ color: '#2a2b2d', roughness: 0.9, metalness: 0.2 }),
    rose: std({ color: '#f3e9e6', roughness: 0.85 }),
    roseBlush: std({ color: '#e7c4bc', roughness: 0.85 }),
    stageCarpet: std({ color: '#4a3a30', roughness: 1 }),

    /* --- café, restaurant, terrace --- */
    /** Emerald velvet for the café's banquettes, and a warm sand outdoor fabric for the terrace. */
    velvet: new MeshPhysicalMaterial({ color: '#2f5a4a', roughness: 0.8, sheen: 1, sheenRoughness: 0.35, sheenColor: new Color('#7fb39c'), envMapIntensity: 0.15 }),
    outdoor: new MeshPhysicalMaterial({ color: '#e6ddcc', roughness: 0.95, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new Color('#fff6e6'), envMapIntensity: 0.1 }),
    teak: std({ map: k.tex.finish('oak', 1, 1), color: '#a27a52', roughness: 0.75 }),
    rope: std({ color: '#c5b59b', roughness: 0.95 }),
    pastry: std({ color: '#c98a3e', roughness: 0.7 }),
    chocolate: std({ color: '#4a2a1c', roughness: 0.45 }),
    cream: std({ color: '#f3e6cf', roughness: 0.6 }),
    berry: std({ color: '#9e2a3b', roughness: 0.4 }),
    pistachio: std({ color: '#a6b872', roughness: 0.6 }),
    coffee: std({ color: '#3b2418', roughness: 0.3 }),
    /** A brass-on-dark name plate, painted once a name. */
    plate: (word: string, sub = '') => {
      const key = `${word}|${sub}`
      let m = plateCache.get(key)
      if (!m) plateCache.set(key, (m = std({ map: k.tex.painted(512, 160, platePaint(word, sub)), roughness: 0.5, metalness: 0.3 })))
      return m
    },
  }
}
