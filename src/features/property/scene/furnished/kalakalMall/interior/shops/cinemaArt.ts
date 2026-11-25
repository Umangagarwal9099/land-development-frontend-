import { RepeatWrapping, type MeshStandardMaterial } from 'three'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { gameMaterials } from './gameArt'

/*
 * What the fourth floor's cinema is made of: the finishes a multiplex is actually built from
 * (diamond-quilted upholstery and wall padding, woven acoustic fabric over mineral wool, black
 * screen velour, ribbed timber, loop-pile patterned carpet, preserved moss panels) and the lit
 * artwork it is dressed with (film posters, the showtimes board, the concession menu, the
 * entrance marquee and what stands on the screens before a show).
 *
 * The two houses are deliberately different: Audi 1 is the Platinum house, charcoal quilting,
 * brass rings and cognac leather; Audi 2 is the Emerald house, a patterned wall with moss bays,
 * a terracotta ribbon of light and petrol-blue leather. Everything else — the concourse, the box
 * office, the candy bar, the lobby — is one dark stone and brass language with red light, so the
 * cinema reads as one operator's brand rather than two rooms that happen to be next door.
 */

const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const SERIF = '"Cormorant Garamond", "Playfair Display", Georgia, serif'

/* ---------- what is on ---------- */

export interface Film {
  title: string
  tag: string
  cert: string
  mins: number
  lang: string
  /** Poster colours: sky top, sky bottom, the figure, the title ink. */
  art: [string, string, string, string]
  times: string[]
  format: string
}

/** The week's programme. Audi 1 takes the first three, Audi 2 the rest. */
export const FILMS: Film[] = [
  { title: 'THE LAST MONSOON', tag: 'One river. Two families. No way back.', cert: 'UA', mins: 148, lang: 'Telugu · 4K Dolby Atmos', art: ['#2b3f63', '#c2703c', '#120d10', '#f6e3c0'], times: ['10:15', '13:40', '20:30'], format: 'DOLBY ATMOS' },
  { title: 'NEON HORIZON', tag: 'The city never asked to be saved.', cert: 'UA', mins: 132, lang: 'English · 4K Laser', art: ['#141a3a', '#8c2b6a', '#07070c', '#8ef0ff'], times: ['11:05', '17:20'], format: '4K LASER' },
  { title: 'KAALA SAMUDRA', tag: 'A debt the sea came back for.', cert: 'A', mins: 156, lang: 'Telugu · 4K Dolby Atmos', art: ['#0d1c22', '#1f5f63', '#05080a', '#e8c66a'], times: ['16:45', '23:05'], format: 'DOLBY ATMOS' },
  { title: 'EMBER & ASH', tag: 'Everything she built, she burned first.', cert: 'UA', mins: 121, lang: 'Hindi · 4K Laser', art: ['#3a1410', '#d2822a', '#140a07', '#ffe0a8'], times: ['10:40', '14:05', '21:15'], format: '4K LASER' },
  { title: 'THE QUIET ORBIT', tag: 'Ninety minutes of air. Eleven of them matter.', cert: 'U', mins: 109, lang: 'English · 4K Dolby Atmos', art: ['#070b1c', '#2b4a86', '#02030a', '#dfe9ff'], times: ['12:30', '18:50'], format: 'DOLBY ATMOS' },
  { title: 'SILVER LINE EXPRESS', tag: 'Eight coaches. Forty minutes. One confession.', cert: 'UA', mins: 118, lang: 'Tamil · 4K Laser', art: ['#1a1c20', '#6d7f8c', '#0a0b0d', '#f2f2ee'], times: ['15:35', '22:10'], format: '4K LASER' },
]

export const COMBOS: [string, number][] = [
  ['Salted popcorn · regular', 220],
  ['Caramel popcorn · large', 340],
  ['Cheese popcorn · large', 360],
  ['Nachos with cheese dip', 330],
  ['Veg puff & masala chai', 210],
  ['Couple combo · 2 large popcorn, 2 drinks', 820],
  ['Family combo · 2 large popcorn, 4 drinks, nachos', 1180],
  ['Cold coffee · regular', 240],
]

/* ---------- small canvas helpers ---------- */

/** Centres a line, shrinking it until it fits. */
function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 800, font = SANS, spacing = 0) {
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

const vgrad = (g: CanvasRenderingContext2D, w: number, h: number, top: string, bottom: string) => {
  const gr = g.createLinearGradient(0, 0, 0, h)
  gr.addColorStop(0, top)
  gr.addColorStop(1, bottom)
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
}

/** A rolling hill / skyline silhouette along the foot of a poster. */
function silhouette(g: CanvasRenderingContext2D, w: number, h: number, ink: string, seed: number, kind: 'hills' | 'city' | 'sea') {
  const r = rng(seed)
  g.fillStyle = ink
  g.beginPath()
  g.moveTo(0, h)
  if (kind === 'city') {
    let x = 0
    while (x < w) {
      const bw = w * (0.03 + r() * 0.06)
      const bh = h * (0.12 + r() * 0.3)
      g.lineTo(x, h - bh)
      g.lineTo(x + bw, h - bh)
      x += bw
    }
  } else if (kind === 'sea') {
    for (let i = 0; i <= 24; i++) g.lineTo((i / 24) * w, h * 0.72 + Math.sin(i * 0.9 + seed) * h * 0.012)
  } else {
    for (let i = 0; i <= 18; i++) g.lineTo((i / 18) * w, h * (0.62 + Math.sin(i * 0.7 + seed) * 0.08 + r() * 0.03))
  }
  g.lineTo(w, h)
  g.closePath()
  g.fill()
}

/* ---------- surface painters ---------- */

/**
 * Diamond quilting, 0.16 m a repeat: the fold catching light on one side and shading on the
 * other, with a button at every crossing. Seats, headboards and the padded wall bays all use it.
 */
export const quilted = (ground: string, strength = 0.5): Paint => (g, w, h) => {
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  const n = 2
  g.lineWidth = w / 120
  for (let i = -n; i <= 2 * n; i++) {
    for (const dir of [1, -1]) {
      const o = (i * w) / n
      const gr = g.createLinearGradient(0, 0, w / n, 0)
      gr.addColorStop(0, `rgba(255,255,255,${0.3 * strength})`)
      gr.addColorStop(0.5, `rgba(0,0,0,${0.5 * strength})`)
      gr.addColorStop(1, `rgba(255,255,255,${0.3 * strength})`)
      g.strokeStyle = gr
      g.beginPath()
      g.moveTo(o - w, dir > 0 ? -w : 2 * w)
      g.lineTo(o + 2 * w, dir > 0 ? 2 * w : -w)
      g.stroke()
    }
  }
  // Buttons at the crossings, and the soft swell between them.
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const x = (i * w) / n
      const y = (j * h) / n
      const gr = g.createRadialGradient(x, y, 0, x, y, w / (n * 2.6))
      gr.addColorStop(0, `rgba(0,0,0,${0.3 * strength})`)
      gr.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = gr
      g.beginPath()
      g.arc(x, y, w / (n * 2.6), 0, 7)
      g.fill()
    }
}

/** Woven acoustic fabric over mineral wool: a tight weave with a faint slub. */
export const acousticWeave = (ground: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  const step = Math.max(2, Math.round(w / 128))
  for (let y = 0; y < h; y += step) {
    g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.03})`
    g.fillRect(0, y, w, step / 2)
  }
  for (let x = 0; x < w; x += step) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.04})`
    g.fillRect(x, 0, step / 2, h)
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'
    g.fillRect(r() * w, r() * h, step, step)
  }
}

/** Screen velour: deep black pile that eats light, with the faintest nap. */
export const velourPaint = (ground: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.2)'
    g.fillRect(r() * w, r() * h, 2, 3)
  }
}

/**
 * Cinema carpet, 3 m a repeat: a dark ground, a woven speckle and a large figure — a Greek key
 * for the Platinum house and the concourse, a scrolled wave for the Emerald house.
 */
export const cinemaCarpet = (ground: string, fleck: string, figure: string, seed: number, style: 'key' | 'wave'): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  g.strokeStyle = figure
  g.lineWidth = w / 52
  g.globalAlpha = 0.65
  if (style === 'key') {
    const c = w / 4
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * c
        const y = j * c
        g.beginPath()
        g.moveTo(x + c * 0.16, y + c * 0.84)
        g.lineTo(x + c * 0.16, y + c * 0.16)
        g.lineTo(x + c * 0.84, y + c * 0.16)
        g.lineTo(x + c * 0.84, y + c * 0.6)
        g.lineTo(x + c * 0.42, y + c * 0.6)
        g.lineTo(x + c * 0.42, y + c * 0.4)
        g.stroke()
      }
  } else {
    for (let i = 0; i < 7; i++) {
      g.beginPath()
      for (let j = 0; j <= 40; j++) {
        const x = (j / 40) * w
        const y = (i / 6) * h + Math.sin((j / 40) * Math.PI * 3 + i) * (h / 18)
        if (j) g.lineTo(x, y)
        else g.moveTo(x, y)
      }
      g.stroke()
    }
  }
  g.globalAlpha = 1
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.5 ? fleck : 'rgba(0,0,0,.3)'
    g.globalAlpha = 0.25 + r() * 0.35
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  g.globalAlpha = 1
}

/** The Emerald house's wall paper: a lattice of linked lozenges, tone on tone, 0.9 m a repeat. */
export const monogram = (ground: string, ink: string): Paint => (g, w, h) => {
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  const n = 4
  const c = w / n
  g.strokeStyle = ink
  g.lineWidth = w / 150
  for (let i = -1; i <= n; i++)
    for (let j = -1; j <= n; j++) {
      const x = i * c + (j % 2 ? c / 2 : 0)
      const y = j * c
      for (const s of [0.46, 0.3]) {
        g.beginPath()
        g.moveTo(x + c / 2, y + c / 2 - c * s)
        g.lineTo(x + c / 2 + c * s, y + c / 2)
        g.lineTo(x + c / 2, y + c / 2 + c * s)
        g.lineTo(x + c / 2 - c * s, y + c / 2)
        g.closePath()
        g.stroke()
      }
      g.beginPath()
      g.arc(x + c / 2, y + c / 2, c * 0.1, 0, 7)
      g.stroke()
    }
}

/** A preserved-moss panel: cushions of reindeer moss in three greens, packed tight. */
export const mossPaint = (seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = '#20301f'
  g.fillRect(0, 0, w, h)
  const tones = ['#4d6b3c', '#637f49', '#3d5a33', '#7a9159', '#2f4a2b']
  for (let i = 0; i < 1400; i++) {
    const x = r() * w
    const y = r() * h
    const s = w * (0.012 + r() * 0.03)
    g.fillStyle = tones[Math.floor(r() * tones.length)]
    g.beginPath()
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2
      const rr = s * (0.7 + r() * 0.6)
      if (k) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
      else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
    }
    g.closePath()
    g.fill()
  }
  // The shade between the cushions.
  for (let i = 0; i < 500; i++) {
    g.fillStyle = 'rgba(0,0,0,.25)'
    g.beginPath()
    g.arc(r() * w, r() * h, w * 0.006, 0, 7)
    g.fill()
  }
}

/** Half-round ribs: `n` across the repeat, in a base colour (the terracotta ribbon, timber slats). */
export const ribbed = (base: [number, number, number], n: number, depth = 0.6): Paint => (g, w, h) => {
  const [cr, cg, cb] = base
  g.fillStyle = `rgb(${cr},${cg},${cb})`
  g.fillRect(0, 0, w, h)
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const x = i * fw
    const gr = g.createLinearGradient(x, 0, x + fw, 0)
    gr.addColorStop(0, `rgba(0,0,0,${0.45 * depth})`)
    gr.addColorStop(0.32, `rgba(255,255,255,${0.2 * depth})`)
    gr.addColorStop(0.6, `rgba(255,255,255,${0.05 * depth})`)
    gr.addColorStop(1, `rgba(0,0,0,${0.52 * depth})`)
    g.fillStyle = gr
    g.fillRect(x, 0, fw, h)
  }
}

/* ---------- lit artwork ---------- */

/** A film poster, as a one-sheet in a lightbox: sky, silhouette, title, billing block. */
export const posterArt = (f: Film, seed: number): Paint => (g, w, h) => {
  const [top, bottom, ink, title] = f.art
  vgrad(g, w, h, top, bottom)
  // A low sun or a cold moon behind the figure.
  const sun = g.createRadialGradient(w * 0.5, h * 0.52, 0, w * 0.5, h * 0.52, w * 0.46)
  sun.addColorStop(0, 'rgba(255,245,220,.75)')
  sun.addColorStop(0.45, 'rgba(255,220,170,.18)')
  sun.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = sun
  g.fillRect(0, 0, w, h)
  silhouette(g, w, h, ink, seed, seed % 3 === 0 ? 'city' : seed % 3 === 1 ? 'hills' : 'sea')
  // A lone figure on the skyline.
  g.fillStyle = ink
  const fx = w * 0.5
  const fy = h * 0.74
  g.beginPath()
  g.ellipse(fx, fy - h * 0.052, w * 0.016, w * 0.019, 0, 0, 7)
  g.fill()
  g.fillRect(fx - w * 0.018, fy - h * 0.035, w * 0.036, h * 0.075)
  g.fillRect(fx - w * 0.03, fy + h * 0.035, w * 0.012, h * 0.055)
  g.fillRect(fx + w * 0.018, fy + h * 0.035, w * 0.012, h * 0.055)
  // The title, the line and the billing block.
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = title
  fitText(g, f.title, w / 2, h * 0.845, w * 0.88, h * 0.072, 800, SANS, w * 0.006)
  g.fillStyle = 'rgba(255,255,255,.72)'
  fitText(g, f.tag, w / 2, h * 0.9, w * 0.84, h * 0.028, 500, SERIF)
  g.fillStyle = 'rgba(255,255,255,.5)'
  fitText(g, `${f.lang}  ·  ${f.cert}  ·  ${Math.floor(f.mins / 60)}h ${f.mins % 60}m`, w / 2, h * 0.95, w * 0.8, h * 0.024, 600, SANS)
  g.strokeStyle = 'rgba(255,255,255,.18)'
  g.lineWidth = Math.max(1, w / 220)
  g.strokeRect(w * 0.02, h * 0.015, w * 0.96, h * 0.97)
}

/** The showtimes board behind the box office: what is on, in which house, at what time. */
export const showtimeBoard = (films: Film[], house: string): Paint => (g, w, h) => {
  vgrad(g, w, h, '#141115', '#07060a')
  g.fillStyle = '#d2322f'
  g.fillRect(0, 0, w, h * 0.055)
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillStyle = '#ffffff'
  fitText(g, `NOW SHOWING  ·  ${house}`, w * 0.03, h * 0.028, w * 0.94, h * 0.038, 800, SANS, w * 0.004)
  films.forEach((f, i) => {
    const y = h * (0.14 + i * 0.29)
    g.fillStyle = 'rgba(255,255,255,.05)'
    g.fillRect(w * 0.025, y - h * 0.1, w * 0.95, h * 0.24)
    g.fillStyle = '#f4ead8'
    g.textAlign = 'left'
    fitText(g, f.title, w * 0.05, y - h * 0.035, w * 0.6, h * 0.062, 800, SANS)
    g.fillStyle = 'rgba(255,255,255,.45)'
    fitText(g, `${f.lang}  ·  ${f.cert}  ·  ${f.format}`, w * 0.05, y + h * 0.045, w * 0.6, h * 0.03, 600, SANS)
    g.textAlign = 'right'
    g.fillStyle = '#e8b44a'
    fitText(g, f.times.join('    '), w * 0.95, y - h * 0.03, w * 0.32, h * 0.05, 700, SANS)
    g.fillStyle = 'rgba(255,255,255,.4)'
    fitText(g, `${Math.floor(f.mins / 60)}h ${f.mins % 60}m`, w * 0.95, y + h * 0.045, w * 0.3, h * 0.028, 600, SANS)
  })
}

/** The candy bar's menu board. */
export const menuBoard = (title: string, items: [string, number][]): Paint => (g, w, h) => {
  vgrad(g, w, h, '#17120f', '#090708')
  g.fillStyle = '#e8b44a'
  g.fillRect(w * 0.06, h * 0.145, w * 0.88, Math.max(1, h * 0.006))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#f4ead8'
  fitText(g, title, w / 2, h * 0.085, w * 0.86, h * 0.082, 800, SANS, w * 0.008)
  items.forEach((it, i) => {
    const y = h * (0.23 + i * 0.093)
    g.textAlign = 'left'
    g.fillStyle = 'rgba(244,234,216,.88)'
    fitText(g, it[0], w * 0.07, y, w * 0.68, h * 0.052, 600, SANS)
    g.textAlign = 'right'
    g.fillStyle = '#e8b44a'
    fitText(g, `₹ ${it[1]}`, w * 0.93, y, w * 0.2, h * 0.052, 700, SANS)
  })
}

/** The entrance marquee: the name in lit letters with the popcorn and the glasses beside it. */
export const marqueeArt = (name: string, sub: string): Paint => (g, w, h) => {
  g.clearRect(0, 0, w, h)
  g.fillStyle = '#0a0709'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#d2322f'
  g.lineWidth = Math.max(2, h * 0.035)
  g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16)
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  // The popcorn tub on the right: a striped carton with a heap over it.
  const tx = w * 0.845
  const tw = h * 0.44
  g.save()
  g.beginPath()
  g.moveTo(tx - tw / 2, h * 0.34)
  g.lineTo(tx + tw / 2, h * 0.34)
  g.lineTo(tx + tw * 0.36, h * 0.82)
  g.lineTo(tx - tw * 0.36, h * 0.82)
  g.closePath()
  g.clip()
  g.fillStyle = '#f3efe6'
  g.fillRect(tx - tw, h * 0.3, tw * 2, h * 0.6)
  g.fillStyle = '#d2322f'
  for (let i = -4; i < 5; i++) g.fillRect(tx + i * tw * 0.2, h * 0.3, tw * 0.1, h * 0.6)
  g.restore()
  g.fillStyle = '#f0d58a'
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    g.beginPath()
    g.arc(tx + Math.cos(a) * tw * (0.1 + (i % 3) * 0.14), h * 0.3 + Math.sin(a) * h * 0.07, tw * 0.1, 0, 7)
    g.fill()
  }
  // The 3D glasses left of the tub.
  const gx = w * 0.735
  g.strokeStyle = '#f3efe6'
  g.lineWidth = Math.max(2, h * 0.022)
  g.fillStyle = '#d2322f'
  g.beginPath()
  g.roundRect(gx - h * 0.2, h * 0.42, h * 0.17, h * 0.16, h * 0.03)
  g.fill()
  g.fillStyle = '#2f79c4'
  g.beginPath()
  g.roundRect(gx + h * 0.02, h * 0.42, h * 0.17, h * 0.16, h * 0.03)
  g.fill()
  g.beginPath()
  g.moveTo(gx - h * 0.03, h * 0.5)
  g.lineTo(gx + h * 0.02, h * 0.5)
  g.stroke()
  // The name and its strapline.
  g.fillStyle = '#f6e9cf'
  const size = fitText(g, name, w * 0.055, h * 0.44, w * 0.62, h * 0.4, 800, SANS, h * 0.03)
  g.fillStyle = '#d2322f'
  g.fillRect(w * 0.055, h * 0.66, w * 0.3, Math.max(2, h * 0.02))
  g.fillStyle = 'rgba(246,233,207,.72)'
  g.font = `600 ${size * 0.3}px ${SANS}`
  fitText(g, sub, w * 0.055, h * 0.78, w * 0.62, size * 0.3, 600, SANS, h * 0.012)
}

/** What stands on a screen before the show: the house slate. */
export const slateArt = (house: string, film: Film): Paint => (g, w, h) => {
  vgrad(g, w, h, '#0b1220', '#05070d')
  const halo = g.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.5)
  halo.addColorStop(0, 'rgba(120,180,255,.22)')
  halo.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = halo
  g.fillRect(0, 0, w, h)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#e9f2ff'
  fitText(g, 'TERRANOVA CINEMAS', w / 2, h * 0.36, w * 0.74, h * 0.15, 800, SANS, w * 0.01)
  g.fillStyle = 'rgba(233,242,255,.45)'
  fitText(g, `${house}  ·  ${film.format}`, w / 2, h * 0.52, w * 0.6, h * 0.07, 600, SANS, w * 0.006)
  g.fillStyle = '#e8b44a'
  fitText(g, film.title, w / 2, h * 0.68, w * 0.68, h * 0.09, 800, SANS)
  g.fillStyle = 'rgba(233,242,255,.35)'
  fitText(g, 'Please switch your phone to silent', w / 2, h * 0.84, w * 0.5, h * 0.05, 500, SERIF)
}

/** What stands on the other screen: a frame of the trailer running before the show. */
export const stillArt = (f: Film, seed: number): Paint => (g, w, h) => {
  const [top, bottom, ink] = f.art
  vgrad(g, w, h, top, bottom)
  const sun = g.createRadialGradient(w * 0.64, h * 0.46, 0, w * 0.64, h * 0.46, w * 0.42)
  sun.addColorStop(0, 'rgba(255,238,205,.85)')
  sun.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = sun
  g.fillRect(0, 0, w, h)
  silhouette(g, w, h, ink, seed, 'hills')
  // Haze bands over the middle distance.
  const r = rng(seed + 9)
  for (let i = 0; i < 7; i++) {
    g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`
    g.fillRect(0, h * (0.45 + i * 0.03), w, h * 0.012)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = 'rgba(255,255,255,.9)'
  fitText(g, f.title, w / 2, h * 0.86, w * 0.6, h * 0.1, 800, SANS, w * 0.008)
}

/** A lit sign in the cinema's own language: red rule, cream type on near-black. */
export const cinemaSign = (line: string, sub?: string): Paint => (g, w, h) => {
  g.fillStyle = '#0c090b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#d2322f'
  g.fillRect(0, h - Math.max(2, h * 0.055), w, Math.max(2, h * 0.055))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#f6e9cf'
  fitText(g, line, w / 2, sub ? h * 0.38 : h * 0.45, w * 0.9, sub ? h * 0.4 : h * 0.52, 800, SANS, w * 0.008)
  if (sub) {
    g.fillStyle = 'rgba(246,233,207,.6)'
    fitText(g, sub, w / 2, h * 0.73, w * 0.88, h * 0.2, 600, SANS, w * 0.004)
  }
}

/** The seat plan a booking prints: the house, the row and the seats taken. */
export const ticketArt = (house: string, film: Film, time: string, seats: string): Paint => (g, w, h) => {
  g.fillStyle = '#f5f0e6'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#d2322f'
  g.fillRect(0, 0, w, h * 0.16)
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillStyle = '#ffffff'
  fitText(g, 'TERRANOVA CINEMAS', w * 0.04, h * 0.08, w * 0.9, h * 0.1, 800, SANS, w * 0.004)
  g.fillStyle = '#17120f'
  fitText(g, film.title, w * 0.04, h * 0.33, w * 0.92, h * 0.16, 800, SANS)
  g.fillStyle = 'rgba(23,18,15,.6)'
  fitText(g, `${house}  ·  ${time}  ·  ${film.cert}`, w * 0.04, h * 0.52, w * 0.9, h * 0.1, 600, SANS)
  g.fillStyle = '#17120f'
  fitText(g, seats, w * 0.04, h * 0.72, w * 0.9, h * 0.14, 800, SANS)
  for (let i = 0; i < 28; i++) {
    g.fillStyle = i % 3 ? '#17120f' : 'rgba(23,18,15,.4)'
    g.fillRect(w * (0.04 + i * 0.033), h * 0.86, w * 0.012, h * 0.1)
  }
}

/** The front of house's floor: a near-black marble with warm gold veining and a faint cloud. */
export const foyerMarble: Paint = (g, w, h) => {
  const r = rng(131)
  g.fillStyle = '#171418'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(${36 + r() * 16},${32 + r() * 14},${38 + r() * 14},${0.16 + r() * 0.16})`
    const x = r() * w
    const y = r() * h
    g.beginPath()
    g.ellipse(x, y, w * (0.03 + r() * 0.08), w * (0.02 + r() * 0.05), r() * 7, 0, 7)
    g.fill()
  }
  // The veins: long gold threads that branch once or twice.
  const vein = (x: number, y: number, len: number, a: number, width: number, depth: number) => {
    g.strokeStyle = `rgba(${150 + r() * 30},${124 + r() * 24},${80 + r() * 22},${0.3 - depth * 0.08})`
    g.lineWidth = width
    g.beginPath()
    g.moveTo(x, y)
    let cx = x
    let cy = y
    let ca = a
    for (let i = 0; i < 14; i++) {
      ca += (r() - 0.5) * 0.7
      cx += Math.cos(ca) * (len / 14)
      cy += Math.sin(ca) * (len / 14)
      g.lineTo(cx, cy)
    }
    g.stroke()
    if (depth < 2) for (let k = 0; k < 2; k++) vein(x + Math.cos(a) * len * 0.4, y + Math.sin(a) * len * 0.4, len * 0.45, a + (r() - 0.5) * 1.6, width * 0.6, depth + 1)
  }
  for (let i = 0; i < 5; i++) vein(r() * w, r() * h, w * (0.5 + r() * 0.6), r() * 7, w / 700, 0)
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.05)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
}

/* ---------- materials ---------- */

/**
 * The cinema's finishes. It builds on the entertainment floor's set (the same lit-material cache,
 * neon tubes, LED channels and painted screens) and adds what a cinema needs on top of it.
 */
export function cinemaMaterials(e: FloorCtx) {
  const gm = gameMaterials(e)
  const { k } = e
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const quilts = new Map<string, MeshStandardMaterial>()
  /** Quilted hide, cached by colour: the seats, the padded bays, the doors. */
  const quilt = (colour: string, rough = 0.44) => {
    const key = `${colour}|${rough}`
    let m = quilts.get(key)
    if (!m) quilts.set(key, (m = gm.std({ map: tex(256, 256, quilted(colour), 0.24), roughness: rough }, 0.35)))
    return m
  }
  return {
    ...gm,
    tex,
    quilt,
    /* floors */
    carpetPlatinum: gm.std({ map: tex(1024, 1024, cinemaCarpet('#1b1c26', '#4a4256', '#3b3c52', 61, 'key'), 3), roughness: 0.97 }, 0.02),
    carpetEmerald: gm.std({ map: tex(1024, 1024, cinemaCarpet('#2a1e1b', '#5a4030', '#4a3327', 62, 'wave'), 3), roughness: 0.97 }, 0.02),
    carpetFoyer: gm.std({ map: tex(1024, 1024, cinemaCarpet('#231a1d', '#5a3a3f', '#3f2a2f', 63, 'key'), 3), roughness: 0.96 }, 0.03),
    foyerStone: gm.std({ map: tex(1024, 1024, foyerMarble, 1.8), roughness: 0.07, metalness: 0.05 }, 1.0),
    /* auditorium linings */
    quiltCharcoal: quilt('#3d4350'),
    quiltCognac: quilt('#8a5230'),
    quiltTan: quilt('#a87446'),
    quiltPetrol: quilt('#27596b'),
    quiltTeal: quilt('#2e6e78'),
    acousticCharcoal: gm.std({ map: tex(512, 512, acousticWeave('#333740', 71), 1.2), roughness: 0.96 }, 0.03),
    acousticOlive: gm.std({ map: tex(512, 512, acousticWeave('#4a4634', 72), 1.2), roughness: 0.96 }, 0.03),
    acousticWine: gm.std({ map: tex(512, 512, acousticWeave('#3a2026', 73), 1.2), roughness: 0.96 }, 0.02),
    monogramWall: gm.std({ map: tex(512, 512, monogram('#5a4c3b', '#8a7558'), 0.9), roughness: 0.86 }, 0.08),
    moss: gm.std({ map: tex(512, 512, mossPaint(81), 1.1), roughness: 1 }, 0.02),
    ribClay: gm.std({ map: tex(512, 256, ribbed([186, 92, 48], 10, 0.7), 0.9, 0.9), roughness: 0.52 }, 0.2),
    ribWalnut: gm.std({ map: tex(512, 256, ribbed([74, 48, 33], 12, 0.6), 1.1, 1.1), roughness: 0.52 }, 0.22),
    slatOak: gm.std({ map: tex(512, 256, ribbed([150, 108, 64], 14, 0.55), 1.2, 1.2), roughness: 0.5 }, 0.25),
    velour: gm.std({ map: tex(256, 256, velourPaint('#0a0a0c', 91), 0.6), roughness: 1 }, 0),
    velourWine: gm.std({ map: tex(256, 256, velourPaint('#3a1016', 92), 0.6), roughness: 1 }, 0.02),
    /* the screen itself: a perforated white gain surface in its frame */
    screenFace: gm.std({ color: '#d9dbd6', roughness: 0.82 }, 0.05),
    /* upholstery and timber */
    leatherCognac: gm.std({ color: '#8f5530', roughness: 0.46 }, 0.3),
    leatherPetrol: gm.std({ color: '#285c6c', roughness: 0.46 }, 0.3),
    leatherNight: gm.std({ color: '#1e2026', roughness: 0.48 }, 0.3),
    velvetWine: gm.std({ color: '#6e1f28', roughness: 0.92 }, 0.04),
    velvetRust: gm.std({ color: '#9b4524', roughness: 0.9 }, 0.05),
    walnut: gm.std({ color: '#4d3425', roughness: 0.42 }, 0.35),
    walnutDark: gm.std({ color: '#33231a', roughness: 0.4 }, 0.4),
    champagne: gm.std({ color: '#c3a978', metalness: 0.85, roughness: 0.3 }, 1.1),
    /* stone and plaster */
    neroStone: gm.std({ color: '#151418', roughness: 0.1, metalness: 0.06 }, 0.95),
    creamStone: gm.std({ color: '#e7ded0', roughness: 0.16 }, 0.8),
    /** The counters' top: a warm honed stone that does not blow out under the foyer's lights. */
    counterStone: gm.std({ color: '#b9ac97', roughness: 0.3 }, 0.55),
    plasterDark: gm.std({ color: '#1b1a1e', roughness: 0.9 }, 0.05),
    plasterWarm: gm.std({ color: '#2a2225', roughness: 0.88 }, 0.06),
    /* light */
    shade: gm.lit('#ffe6bd', 1.2),
    shadeCool: gm.lit('#e6ecff', 0.9),
    stepGlow: gm.lit('#ffcf93', 0.85),
    exitGreen: gm.lit('#2fc46a', 2.2),
  }
}

export type CinemaMaterials = ReturnType<typeof cinemaMaterials>
