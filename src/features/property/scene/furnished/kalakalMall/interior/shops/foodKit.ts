import { RepeatWrapping, type MeshStandardMaterial } from 'three'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { ribbed } from './cinemaArt'
import { gameMaterials } from './gameArt'

/*
 * What the fourth floor's food court and the third floor's food units are built from: the
 * finishes a real food hall uses (quarry tile and stainless behind the counter, terrazzo and
 * large-format porcelain in front of it, glazed metro tile, lime plaster, timber battens, honed
 * stone counter tops) and the lit artwork that dresses them — the fascia band over each counter,
 * the run of menu boards above it, price cards, and the hall's own wayfinding.
 *
 * The palette is set per outlet from a small recipe (see ./foodCourt.ts), so fifteen kitchens
 * share one construction and one standard of detail without any two reading the same.
 */

const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const SERIF = '"Cormorant Garamond", "Playfair Display", Georgia, serif'

export const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- small canvas helpers ---------- */

export function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 700, font = SANS, spacing = 0) {
  let s = size
  for (;;) {
    g.font = `${weight} ${s}px ${font}`
    const w = g.measureText(text).width + spacing * Math.max(0, text.length - 1)
    if (w <= max || s < 7) break
    s -= 1
  }
  if (!spacing) {
    g.fillText(text, x, y)
    return s
  }
  const total = g.measureText(text).width + spacing * (text.length - 1)
  const align = g.textAlign
  g.textAlign = 'left'
  let cx = align === 'center' ? x - total / 2 : x
  for (const ch of text) {
    g.fillText(ch, cx, y)
    cx += g.measureText(ch).width + spacing
  }
  g.textAlign = align
  return s
}

/* ---------- surface painters ---------- */

/** Glazed metro tile in brick bond, 0.6 m a repeat: grout lines and a little glaze variation. */
export const metroTile = (colour: string, grout: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = grout
  g.fillRect(0, 0, w, h)
  const rows = 6
  const th = h / rows
  const tw = w / 3
  for (let j = 0; j < rows; j++) {
    const off = (j % 2) * (tw / 2)
    for (let i = -1; i <= 3; i++) {
      const x = i * tw + off
      const y = j * th
      const k = 0.88 + r() * 0.24
      g.fillStyle = colour
      g.globalAlpha = 1
      g.fillRect(x + w / 220, y + w / 220, tw - w / 110, th - w / 110)
      // The glaze: a soft sheen down the tile and a darker foot.
      const gr = g.createLinearGradient(x, y, x, y + th)
      gr.addColorStop(0, `rgba(255,255,255,${0.22 * k})`)
      gr.addColorStop(0.45, 'rgba(255,255,255,0.04)')
      gr.addColorStop(1, `rgba(0,0,0,${0.16 * k})`)
      g.fillStyle = gr
      g.fillRect(x + w / 220, y + w / 220, tw - w / 110, th - w / 110)
    }
  }
  g.globalAlpha = 1
}

/** Terrazzo, 1.2 m a repeat: a ground of cement with chips of stone through it. */
export const terrazzo = (ground: string, chips: string[], seed: number, density = 2200): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < density; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)]
    g.globalAlpha = 0.5 + r() * 0.5
    const x = r() * w
    const y = r() * h
    const s = w * (0.004 + r() * 0.016)
    g.beginPath()
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + r()
      const rr = s * (0.6 + r() * 0.8)
      if (k) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
      else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
    }
    g.closePath()
    g.fill()
  }
  g.globalAlpha = 1
}

/** Big matt floor tile with a grout joint, 0.6 m a tile. */
export const floorTile = (colour: string, grout: string, seed: number, per = 2): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = grout
  g.fillRect(0, 0, w, h)
  const s = w / per
  for (let i = 0; i < per; i++)
    for (let j = 0; j < per; j++) {
      g.fillStyle = colour
      g.fillRect(i * s + w / 300, j * s + w / 300, s - w / 150, s - w / 150)
      g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.05})`
      g.fillRect(i * s + w / 300, j * s + w / 300, s - w / 150, s - w / 150)
    }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
}

/** A chequered floor, 0.6 m a square. */
export const chequer = (a: string, b: string): Paint => (g, w, h) => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = (i + j) % 2 ? a : b
      g.fillRect((i * w) / 4, (j * h) / 4, w / 4, h / 4)
    }
  g.strokeStyle = 'rgba(0,0,0,.12)'
  g.lineWidth = w / 300
  for (let i = 0; i <= 4; i++) {
    g.beginPath()
    g.moveTo((i * w) / 4, 0)
    g.lineTo((i * w) / 4, h)
    g.moveTo(0, (i * h) / 4)
    g.lineTo(w, (i * h) / 4)
    g.stroke()
  }
}

/** A speckled stone counter top, 1.2 m a repeat. */
export const stoneTop = (base: string, fleck: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.6 ? fleck : 'rgba(255,255,255,.25)'
    g.globalAlpha = 0.2 + r() * 0.5
    g.fillRect(r() * w, r() * h, 2 + r() * 2, 2)
  }
  g.globalAlpha = 1
}

/** Lime plaster with a trowelled cloud, 2 m a repeat. */
export const limewash = (base: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.07)'
    const x = r() * w
    const y = r() * h
    g.beginPath()
    g.ellipse(x, y, w * (0.03 + r() * 0.12), w * (0.02 + r() * 0.07), r() * 7, 0, 7)
    g.fill()
  }
}

/** Brushed stainless, 0.6 m a repeat. */
export const brushedSteel = (base: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2400; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.02 + r() * 0.06})`
    g.lineWidth = 1
    const y = r() * h
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(w, y + (r() - 0.5) * 2)
    g.stroke()
  }
}

/* ---------- lit artwork ---------- */

export interface MenuSection {
  head: string
  items: [string, number][]
}

/** One lit menu board over a counter: a heading, a column of dishes and their prices. */
export const menuBoard = (section: MenuSection, bg: string, ink: string, accent: string): Paint => (g, w, h) => {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = accent
  g.fillRect(w * 0.06, h * 0.165, w * 0.88, Math.max(2, h * 0.01))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = accent
  fitText(g, section.head.toUpperCase(), w / 2, h * 0.095, w * 0.86, h * 0.1, 800, SANS, w * 0.01)
  const n = section.items.length
  section.items.forEach((it, i) => {
    const y = h * (0.26 + (i * 0.68) / Math.max(1, n - 0.1))
    g.textAlign = 'left'
    g.fillStyle = ink
    fitText(g, it[0], w * 0.08, y, w * 0.62, h * 0.075, 500, SANS)
    g.textAlign = 'right'
    g.fillStyle = accent
    fitText(g, rupees(it[1]), w * 0.92, y, w * 0.24, h * 0.075, 700, SANS)
  })
}

/** The lit fascia band over a counter: the outlet's name, its cuisine and its unit number. */
export const fasciaArt = (brand: string, tag: string, unit: string, bg: string, ink: string, accent: string, script = false): Paint => (g, w, h) => {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = accent
  g.fillRect(0, h - Math.max(2, h * 0.06), w, Math.max(2, h * 0.06))
  g.fillRect(0, 0, w, Math.max(2, h * 0.03))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = ink
  fitText(g, brand.toUpperCase(), w / 2, h * 0.42, w * 0.86, h * 0.44, script ? 600 : 800, script ? SERIF : SANS, w * 0.008)
  g.fillStyle = accent
  fitText(g, `${tag}  ·  ${unit}`, w / 2, h * 0.76, w * 0.8, h * 0.17, 600, SANS, w * 0.004)
}

/** A small lit panel: a dish and its price, or an offer, propped on a counter. */
export const priceCard = (line: string, sub: string, bg: string, ink: string, accent: string): Paint => (g, w, h) => {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.strokeStyle = accent
  g.lineWidth = Math.max(2, h * 0.04)
  g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = ink
  fitText(g, line, w / 2, h * 0.4, w * 0.82, h * 0.3, 800, SANS)
  g.fillStyle = accent
  fitText(g, sub, w / 2, h * 0.72, w * 0.82, h * 0.2, 600, SANS)
}

/** The food court's own wayfinding: a board of what is where. */
export const directoryArt = (title: string, lines: [string, string][]): Paint => (g, w, h) => {
  g.fillStyle = '#1d1a17'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c8a04e'
  g.fillRect(0, 0, w, Math.max(2, h * 0.012))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#f4ead8'
  fitText(g, title.toUpperCase(), w / 2, h * 0.07, w * 0.88, h * 0.062, 800, SANS, w * 0.006)
  const cols = 2
  lines.forEach(([no, name], i) => {
    const c = Math.floor(i / Math.ceil(lines.length / cols))
    const r2 = i % Math.ceil(lines.length / cols)
    const x = w * (0.06 + c * 0.47)
    const y = h * (0.16 + r2 * 0.093)
    g.textAlign = 'left'
    g.fillStyle = '#c8a04e'
    fitText(g, no, x, y, w * 0.08, h * 0.05, 700, SANS)
    g.fillStyle = 'rgba(244,234,216,.88)'
    fitText(g, name, x + w * 0.075, y, w * 0.36, h * 0.05, 500, SANS)
  })
}

/* ---------- materials ---------- */

/**
 * The food court's finishes. Built on the entertainment floor's set, so the same lit-material
 * cache, neon runs, LED channels and painted panels are available here.
 */
export function foodMaterials(e: FloorCtx) {
  const gm = gameMaterials(e)
  const { k } = e
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const tiles = new Map<string, MeshStandardMaterial>()
  /** Glazed wall tile, cached by colour. */
  const tile = (colour: string, grout = '#d9d4cb', seed = 3) => {
    let m = tiles.get(colour)
    if (!m) tiles.set(colour, (m = gm.std({ map: tex(512, 512, metroTile(colour, grout, seed), 0.6), roughness: 0.18 }, 0.7)))
    return m
  }
  const washes = new Map<string, MeshStandardMaterial>()
  /** Lime-plastered wall, cached by colour. */
  const wash = (colour: string, seed = 7) => {
    let m = washes.get(colour)
    if (!m) washes.set(colour, (m = gm.std({ map: tex(512, 512, limewash(colour, seed), 2), roughness: 0.88 }, 0.08)))
    return m
  }
  const foods = new Map<string, MeshStandardMaterial>()
  /** A matt food colour, cached: curries, breads, fruit, batter. */
  const food = (colour: string, rough = 0.68) => {
    const key = `${colour}|${rough}`
    let m = foods.get(key)
    if (!m) foods.set(key, (m = gm.std({ color: colour, roughness: rough }, 0.12)))
    return m
  }
  const battens = new Map<string, MeshStandardMaterial>()
  /** Timber battens, cached by colour. */
  const batten = (base: [number, number, number], n = 12, metres = 1.2) => {
    const key = base.join(',') + n
    let m = battens.get(key)
    if (!m) battens.set(key, (m = gm.std({ map: tex(512, 256, ribbed(base, n, 0.55), metres, metres), roughness: 0.5 }, 0.25)))
    return m
  }
  return {
    ...gm,
    tex, tile, wash, food, batten,
    /* floors */
    quarry: gm.std({ map: tex(512, 512, floorTile('#5d4a42', '#3a2f2a', 11, 2), 0.6), roughness: 0.62 }, 0.12),
    kitchenTile: gm.std({ map: tex(512, 512, floorTile('#8e8a82', '#5d5a55', 12, 3), 0.6), roughness: 0.5 }, 0.2),
    terrazzoPale: gm.std({ map: tex(1024, 1024, terrazzo('#e9e4da', ['#b9ab93', '#8d8275', '#d8c4a6', '#6f6a62', '#c9b9a4'], 21), 1.2), roughness: 0.22 }, 0.55),
    terrazzoWarm: gm.std({ map: tex(1024, 1024, terrazzo('#e3d6c4', ['#a8784e', '#7c6244', '#d9c49e', '#5f564a'], 22), 1.2), roughness: 0.24 }, 0.5),
    terrazzoDark: gm.std({ map: tex(1024, 1024, terrazzo('#3a3734', ['#9a8f7e', '#6e665c', '#c0b19a', '#4d4844'], 23), 1.2), roughness: 0.2 }, 0.6),
    diningFloor: gm.std({ map: tex(1024, 1024, floorTile('#cfc7ba', '#a69c8e', 31, 2), 1.2), roughness: 0.16 }, 0.7),
    diningBorder: gm.std({ map: tex(512, 512, floorTile('#4a443d', '#332f2a', 32, 1), 0.6), roughness: 0.16 }, 0.7),
    chequerFloor: gm.std({ map: tex(512, 512, chequer('#efe9df', '#2f2b28'), 1.2), roughness: 0.2 }, 0.6),
    /* counters and stone */
    counterStone: gm.std({ map: tex(512, 512, stoneTop('#2e2b2a', '#8e8578', 41), 1.2), roughness: 0.12 }, 0.85),
    counterPale: gm.std({ map: tex(512, 512, stoneTop('#ddd5c7', '#9b9183', 42), 1.2), roughness: 0.14 }, 0.8),
    counterGreen: gm.std({ map: tex(512, 512, stoneTop('#2b3d36', '#7e9183', 43), 1.2), roughness: 0.12 }, 0.85),
    /* metals */
    inox: gm.std({ map: tex(512, 512, brushedSteel('#9ba1a7', 51), 0.6), metalness: 0.9, roughness: 0.36 }, 0.85),
    inoxDark: gm.std({ map: tex(512, 512, brushedSteel('#5a6066', 52), 0.6), metalness: 0.85, roughness: 0.45 }, 0.7),
    copper: gm.std({ color: '#a4652f', metalness: 0.85, roughness: 0.34 }, 1.0),
    /* lit */
    warmStrip: gm.lit('#ffd9a0', 1.1),
    coolStrip: gm.lit('#e8f0ff', 0.9),
    heatLamp: gm.lit('#ffb45a', 1.4),
    /* soft */
    canvasAwning: gm.std({ color: '#efe6d6', roughness: 0.92 }, 0.04),
  }
}

export type FoodMaterials = ReturnType<typeof foodMaterials>
