import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import type { Lv } from './plan'

/*
 * The office floors' own finishes (the first and the second), over the ground floor's (stone, walnut, bronze, brass, the
 * carpets and paints): a honed limestone porcelain for the common floor, wide-plank oak in the
 * receptions and cabins, carpet planks laid ashlar in the work areas, and the screens, boards and
 * signs an occupied office floor is full of — each tenant's work on its monitors, the floor's
 * directory, the booking panels, the lift's position indicator.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })
const FONT = 'Manrope Variable, Helvetica, Arial, sans-serif'

/** Honed limestone-look porcelain, 1200 × 600, laid in a half bond: a soft cloud, fossil flecks, hairline joints. */
const limestone: Paint = (g, w, h) => {
  const r = rng(6101)
  g.fillStyle = '#d6cfc2'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 70; i++) {
    const x = r() * w
    const y = r() * h
    const rad = (0.05 + r() * 0.2) * w
    const grd = g.createRadialGradient(x, y, 0, x, y, rad)
    const tone = r() < 0.5 ? '232,226,214' : '190,180,164'
    grd.addColorStop(0, `rgba(${tone},${0.1 + r() * 0.12})`)
    grd.addColorStop(1, `rgba(${tone},0)`)
    g.fillStyle = grd
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '150,138,118' : '240,236,226'},${0.12 + r() * 0.2})`
    const s = 0.8 + r() * 2.2
    g.fillRect(r() * w, r() * h, s, s * (0.4 + r()))
  }
  // Two rows of 1200 × 600 tiles per 1.2 m, the second row offset by half a tile.
  g.strokeStyle = 'rgba(120,110,96,.45)'
  g.lineWidth = 1.4
  for (const y of [0, h / 2]) {
    g.beginPath()
    g.moveTo(0, y + 0.7)
    g.lineTo(w, y + 0.7)
    g.stroke()
  }
  for (const [x, y0, y1] of [[0, 0, h / 2], [w / 2, h / 2, h]]) {
    g.beginPath()
    g.moveTo(x + 0.7, y0)
    g.lineTo(x + 0.7, y1)
    g.stroke()
  }
}

/** Engineered oak, 190 mm boards in random lengths, brushed and oiled. */
const oakPlanks = (seed: number, base: [number, number, number]): Paint => (g, w, h) => {
  const r = rng(seed)
  const boards = 8
  const bw = w / boards
  for (let i = 0; i < boards; i++) {
    let y = -r() * h
    while (y < h) {
      const len = h * (0.35 + r() * 0.5)
      const t = 0.86 + r() * 0.24
      g.fillStyle = `rgb(${Math.round(base[0] * t)},${Math.round(base[1] * t)},${Math.round(base[2] * t)})`
      g.fillRect(i * bw, y, bw, len)
      for (let k = 0; k < 26; k++) {
        g.fillStyle = `rgba(${r() < 0.5 ? '90,62,36' : '255,240,214'},${0.04 + r() * 0.07})`
        g.fillRect(i * bw + r() * bw, y, 0.6 + r() * 1.4, len)
      }
      if (r() < 0.4) {
        g.fillStyle = 'rgba(80,52,30,.18)'
        g.beginPath()
        g.ellipse(i * bw + r() * bw, y + r() * len, 2 + r() * 3, 5 + r() * 7, 0, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = 'rgba(60,40,24,.35)'
      g.fillRect(i * bw, y, bw, 1.2)
      y += len
    }
    g.fillStyle = 'rgba(60,40,24,.4)'
    g.fillRect(i * bw, 0, 1.2, h)
  }
}

/** Carpet planks, 250 × 1000, laid ashlar: a loop pile with a faint tonal stripe, each plank a shade apart. */
const carpetPlanks = (base: [number, number, number], seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  const pw = w / 4
  const ph = h / 4
  for (let row = 0; row < 4; row++)
    for (let col = -1; col < 5; col++) {
      const x = col * pw + (row % 2 ? pw / 2 : 0)
      const t = 0.93 + r() * 0.12
      g.fillStyle = `rgb(${Math.round(base[0] * t)},${Math.round(base[1] * t)},${Math.round(base[2] * t)})`
      g.fillRect(x, row * ph, pw, ph)
    }
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.07)'
    g.fillRect(r() * w, r() * h, 1.1, 1.1)
  }
  for (let y = 0; y < h; y += 3) {
    g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`
    g.fillRect(0, y, w, 1)
  }
  g.strokeStyle = 'rgba(0,0,0,.22)'
  g.lineWidth = 1
  for (let row = 0; row < 4; row++) {
    g.beginPath()
    g.moveTo(0, row * ph + 0.5)
    g.lineTo(w, row * ph + 0.5)
    g.stroke()
    for (let col = 0; col < 5; col++) {
      const x = col * pw + (row % 2 ? pw / 2 : 0) + 0.5
      g.beginPath()
      g.moveTo(x, row * ph)
      g.lineTo(x, (row + 1) * ph)
      g.stroke()
    }
  }
}

/* ---------- screens ---------- */

/** A drawing in a CAD program: a plan in white lines on charcoal, the tool palettes either side. */
const cad: Paint = (g, w, h) => {
  const r = rng(6201)
  g.fillStyle = '#1d2024'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#2b3036'
  g.fillRect(0, 0, w, h * 0.07)
  g.fillRect(0, 0, w * 0.06, h)
  g.fillRect(w * 0.82, 0, w * 0.18, h)
  for (let i = 0; i < 14; i++) {
    g.fillStyle = '#4a525b'
    g.fillRect(w * 0.012, h * (0.1 + i * 0.06), w * 0.036, h * 0.04)
  }
  g.strokeStyle = '#e8edf2'
  g.lineWidth = 2
  g.strokeRect(w * 0.12, h * 0.15, w * 0.62, h * 0.72)
  g.lineWidth = 1.2
  for (let i = 0; i < 9; i++) {
    const x = w * (0.12 + r() * 0.62)
    g.beginPath()
    g.moveTo(x, h * 0.15)
    g.lineTo(x, h * (0.3 + r() * 0.57))
    g.stroke()
    const y = h * (0.15 + r() * 0.72)
    g.beginPath()
    g.moveTo(w * 0.12, y)
    g.lineTo(w * (0.3 + r() * 0.44), y)
    g.stroke()
  }
  g.strokeStyle = '#d9a441'
  for (let i = 0; i < 6; i++) {
    g.beginPath()
    g.arc(w * (0.2 + r() * 0.5), h * (0.25 + r() * 0.5), w * 0.03, 0, Math.PI / 2)
    g.stroke()
  }
  g.fillStyle = '#5cb3e0'
  g.font = `500 ${Math.round(h * 0.035)}px ${FONT}`
  g.fillText('PLAN · LEVEL 02 · 1:100', w * 0.13, h * 0.93)
  for (let i = 0; i < 10; i++) {
    g.fillStyle = '#3a4149'
    g.fillRect(w * 0.84, h * (0.1 + i * 0.08), w * 0.14, h * 0.05)
  }
}

/** Code in an editor: a dark theme, the file tree, coloured lines. */
const code: Paint = (g, w, h) => {
  const r = rng(6202)
  g.fillStyle = '#16181d'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1e2128'
  g.fillRect(0, 0, w * 0.2, h)
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i === 4 ? '#3b4252' : 'rgba(0,0,0,0)'
    g.fillRect(0, h * (0.06 + i * 0.055), w * 0.2, h * 0.05)
    g.fillStyle = '#8b93a3'
    g.fillRect(w * (0.02 + (i % 3) * 0.015), h * (0.075 + i * 0.055), w * (0.06 + r() * 0.08), h * 0.018)
  }
  const cols = ['#c792ea', '#82aaff', '#c3e88d', '#f78c6c', '#89ddff', '#d6deeb']
  for (let i = 0; i < 26; i++) {
    let x = w * (0.24 + (Math.floor(r() * 4) * 0.025))
    const y = h * (0.05 + i * 0.035)
    g.fillStyle = '#4b5263'
    g.fillRect(w * 0.215, y, w * 0.012, h * 0.016)
    const n = 1 + Math.floor(r() * 4)
    for (let k = 0; k < n; k++) {
      const len = w * (0.03 + r() * 0.1)
      g.fillStyle = cols[Math.floor(r() * cols.length)]
      g.fillRect(x, y, len, h * 0.016)
      x += len + w * 0.012
    }
  }
}

/** A portfolio dashboard: a line chart rising, allocation bars, a table of figures. */
const chart: Paint = (g, w, h) => {
  const r = rng(6203)
  g.fillStyle = '#0f1a24'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c9a46a'
  g.font = `600 ${Math.round(h * 0.05)}px ${FONT}`
  g.textBaseline = 'middle'
  g.fillText('Portfolio · YTD +11.4%', w * 0.04, h * 0.07)
  g.strokeStyle = 'rgba(255,255,255,.08)'
  for (let i = 0; i < 6; i++) {
    g.beginPath()
    g.moveTo(w * 0.04, h * (0.18 + i * 0.09))
    g.lineTo(w * 0.62, h * (0.18 + i * 0.09))
    g.stroke()
  }
  g.strokeStyle = '#4fc3a1'
  g.lineWidth = 3
  g.beginPath()
  let v = 0.62
  for (let i = 0; i <= 40; i++) {
    v = Math.max(0.2, Math.min(0.68, v - 0.01 + (r() - 0.45) * 0.05))
    const x = w * (0.04 + (i / 40) * 0.58)
    if (i === 0) g.moveTo(x, h * v)
    else g.lineTo(x, h * v)
  }
  g.stroke()
  const alloc = [['Equity', 0.46, '#c9a46a'], ['Debt', 0.28, '#5d8fb8'], ['Gold', 0.12, '#d8c38f'], ['Cash', 0.14, '#7e8f99']] as const
  alloc.forEach(([n, f, c], i) => {
    g.fillStyle = '#9fb0bd'
    g.font = `500 ${Math.round(h * 0.035)}px ${FONT}`
    g.fillText(n, w * 0.67, h * (0.2 + i * 0.1))
    g.fillStyle = c
    g.fillRect(w * 0.78, h * (0.18 + i * 0.1), w * 0.18 * f * 2, h * 0.04)
  })
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.06)'
    g.fillRect(w * 0.04, h * (0.75 + i * 0.045), w * 0.92, h * 0.04)
    g.fillStyle = '#b8c4cc'
    g.fillRect(w * 0.06, h * (0.765 + i * 0.045), w * 0.2, h * 0.012)
    g.fillStyle = r() < 0.7 ? '#4fc3a1' : '#e07a6a'
    g.fillRect(w * 0.8, h * (0.765 + i * 0.045), w * 0.08, h * 0.012)
  }
}

/** A brief in a word processor: a white page, the heading, paragraphs. */
const doc: Paint = (g, w, h) => {
  const r = rng(6204)
  g.fillStyle = '#e9ebee'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#2c4a73'
  g.fillRect(0, 0, w, h * 0.06)
  g.fillStyle = '#ffffff'
  g.fillRect(w * 0.22, h * 0.1, w * 0.56, h * 0.9)
  g.fillStyle = '#1f2328'
  g.font = `700 ${Math.round(h * 0.04)}px Georgia, serif`
  g.textBaseline = 'middle'
  g.fillText('WRITTEN SUBMISSIONS', w * 0.27, h * 0.17)
  for (let i = 0; i < 20; i++) {
    if (i % 6 === 5) continue
    g.fillStyle = '#5b6168'
    g.fillRect(w * 0.27, h * (0.24 + i * 0.035), w * (i % 6 === 4 ? 0.2 + r() * 0.2 : 0.44), h * 0.012)
  }
}

/** A slide on a meeting room's screen. */
const slide = (title: string, sub: string, accent: string, dark = false): Paint => (g, w, h) => {
  g.fillStyle = dark ? '#14181c' : '#f4f2ee'
  g.fillRect(0, 0, w, h)
  g.fillStyle = accent
  g.fillRect(w * 0.07, h * 0.16, w * 0.06, h * 0.012)
  g.fillStyle = dark ? '#f1ede6' : '#1f2326'
  g.font = `700 ${Math.round(h * 0.09)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(title, w * 0.07, h * 0.3)
  g.fillStyle = dark ? '#9aa3aa' : '#6b7075'
  g.font = `500 ${Math.round(h * 0.045)}px ${FONT}`
  g.fillText(sub, w * 0.07, h * 0.41)
  for (let i = 0; i < 3; i++) {
    g.fillStyle = dark ? 'rgba(255,255,255,.07)' : '#e4e0d8'
    g.fillRect(w * (0.07 + i * 0.3), h * 0.55, w * 0.26, h * 0.3)
    g.fillStyle = accent
    g.font = `700 ${Math.round(h * 0.07)}px ${FONT}`
    g.fillText(['48%', '3.2×', '12'][i], w * (0.09 + i * 0.3), h * 0.66)
    g.fillStyle = dark ? '#9aa3aa' : '#6b7075'
    g.font = `500 ${Math.round(h * 0.035)}px ${FONT}`
    g.fillText(['Faster approvals', 'Return on spend', 'Markets live'][i], w * (0.09 + i * 0.3), h * 0.77)
  }
}

/** The floor's directory: its tenants and rooms, the way to each. */
const directory = (lv: Lv): Paint => (g, w, h) => {
  g.fillStyle = '#16181b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c9a46a'
  g.font = `600 ${Math.round(w * 0.055)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(lv.word.toUpperCase(), w * 0.08, h * 0.07)
  g.fillStyle = '#8d949b'
  g.font = `500 ${Math.round(w * 0.032)}px ${FONT}`
  g.fillText(lv.company ? `${lv.company.name} · Terranova Square` : 'Multi-tenant offices · Terranova Square', w * 0.08, h * 0.115)
  const rows: [string, string, string][] = lv.places ? [...lv.places.map((p) => [p.num, p.name, '←'] as [string, string, string]), ...(lv.places.some((p) => p.key === 'gents') ? [] : [['WC', 'Washrooms', '←'] as [string, string, string]])] : [
    ...lv.tenants.map((t) => [t.num, t.name.length > 16 ? t.name : `${t.name} · ${t.trade.split(' ')[0]}`, '←'] as [string, string, string]),
    [`${lv.num}-RC`, 'Reception & Waiting', '←'],
    [`${lv.num}-MR`, 'Meeting Room', '←'],
    [`${lv.num}-DR`, 'Discussion Room', '←'],
    [`${lv.num}-CR`, 'Conference Room', '←'],
    [`${lv.num}-PN`, 'Pantry & Refreshment', '←'],
    ['WC', 'Washrooms', '↑'],
  ]
  const step = Math.min(0.077, 0.78 / rows.length)
  rows.forEach(([num, name, arrow], i) => {
    const y = h * (0.19 + i * step)
    g.fillStyle = 'rgba(255,255,255,.05)'
    g.fillRect(w * 0.06, y - h * 0.03, w * 0.88, h * 0.062)
    g.fillStyle = '#c9a46a'
    g.font = `600 ${Math.round(w * 0.038)}px ${FONT}`
    g.fillText(num, w * 0.09, y)
    g.fillStyle = '#eef0f1'
    g.font = `500 ${Math.round(w * 0.04)}px ${FONT}`
    g.fillText(name, w * 0.27, y)
    g.fillStyle = '#c9a46a'
    g.fillText(arrow, w * 0.86, y)
  })
}

/** A lift's position indicator. */
const indicator = (text: string): Paint => (g, w, h) => {
  g.fillStyle = '#060707'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ffb347'
  g.font = `700 ${Math.round(h * 0.7)}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, w / 2, h / 2 + h * 0.04)
}

/** A meeting room's booking panel. */
const booking = (room: string, free: boolean): Paint => (g, w, h) => {
  g.fillStyle = '#0f1214'
  g.fillRect(0, 0, w, h)
  const c = free ? '#2fbf71' : '#e0574f'
  g.fillStyle = c
  g.fillRect(0, 0, w, h * 0.08)
  g.fillStyle = '#eef1f2'
  g.font = `600 ${Math.round(h * 0.11)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(room, w * 0.08, h * 0.26)
  g.fillStyle = c
  g.font = `700 ${Math.round(h * 0.15)}px ${FONT}`
  g.fillText(free ? 'Available' : 'In use', w * 0.08, h * 0.5)
  g.fillStyle = '#9aa1a6'
  g.font = `500 ${Math.round(h * 0.08)}px ${FONT}`
  g.fillText(free ? 'Next: 15:00 – 16:00' : 'Until 12:30', w * 0.08, h * 0.74)
}

/** A whiteboard written on: a sprint plan for the tech tenant, a sketch for the studio. */
const board = (lines: string[], sketch: boolean, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = '#f7f7f4'
  g.fillRect(0, 0, w, h)
  g.textBaseline = 'middle'
  g.font = `600 ${Math.round(h * 0.075)}px "Marker Felt", "Comic Sans MS", sans-serif`
  lines.forEach((t, i) => {
    g.fillStyle = i === 0 ? '#1d4f91' : i % 3 === 0 ? '#c0392b' : '#24292e'
    g.fillText(t, w * 0.05, h * (0.14 + i * 0.13))
  })
  if (sketch) {
    g.strokeStyle = '#1d4f91'
    g.lineWidth = 3
    for (let i = 0; i < 4; i++) {
      const x = w * (0.58 + (i % 2) * 0.18)
      const y = h * (0.15 + Math.floor(i / 2) * 0.35)
      g.strokeRect(x, y, w * 0.14, h * 0.25)
      g.beginPath()
      g.moveTo(x + w * 0.14, y + h * 0.12)
      g.lineTo(x + w * 0.18, y + h * 0.12)
      g.stroke()
    }
  } else {
    // Sticky notes in columns: to do, doing, done.
    const cols = ['#ffe680', '#ffb3c1', '#a8e6cf', '#9ad0ff']
    for (let c = 0; c < 3; c++)
      for (let k = 0; k < 3 + Math.floor(r() * 2); k++) {
        g.fillStyle = cols[Math.floor(r() * cols.length)]
        g.fillRect(w * (0.55 + c * 0.15), h * (0.12 + k * 0.17), w * 0.11, h * 0.13)
      }
  }
}

/** A pin-up board: drawings, photographs and swatches pinned to cork. */
const pinup = (seed = 6301, ground = '#b48b5e', papers = ['#cfc3ab', '#8f9a8c', '#d9c7a8', '#5e6a69']): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(90,60,30,.15)' : 'rgba(255,230,190,.12)'
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
  for (let i = 0; i < 16; i++) {
    const pw = w * (0.12 + r() * 0.1)
    const ph = pw * (0.7 + r() * 0.5)
    const x = r() * (w - pw)
    const y = r() * (h - ph)
    g.fillStyle = r() < 0.6 ? '#f6f4ef' : papers[Math.floor(r() * papers.length)]
    g.fillRect(x, y, pw, ph)
    g.strokeStyle = 'rgba(40,40,40,.6)'
    g.lineWidth = 1
    for (let k = 0; k < 6; k++) {
      g.beginPath()
      g.moveTo(x + r() * pw, y + r() * ph)
      g.lineTo(x + r() * pw, y + r() * ph)
      g.stroke()
    }
    g.fillStyle = '#c0392b'
    g.beginPath()
    g.arc(x + pw / 2, y + 4, 3, 0, 7)
    g.fill()
  }
}

/** A row of the wayfinding sign: a room's number and name, an arrow. */
const wayRow = (num: string, name: string, arrow: string): Paint => (g, w, h) => {
  g.fillStyle = '#26282b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c9a46a'
  g.font = `600 ${Math.round(h * 0.42)}px ${FONT}`
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.fillText(num, w * 0.04, h * 0.52)
  // The name after the code, clear of a long one ("3-MD").
  const nx = Math.max(w * 0.2, w * 0.04 + g.measureText(num).width + w * 0.03)
  g.fillStyle = '#efe9df'
  g.font = `500 ${Math.round(h * 0.42)}px ${FONT}`
  g.fillText(name, nx, h * 0.52)
  g.fillStyle = '#c9a46a'
  g.textAlign = 'right'
  g.fillText(arrow, w * 0.96, h * 0.52)
}

/** A tenant's logo panel: a mark and the name, lit from behind. */
const logo = (name: string, sub: string, ink: string, ground: string, mark: 'ring' | 'leaf' | 'bars' | 'k' | 'square' | 'eye' | 'arch' | 'needle' | 'sun'): Paint => (g, w, h) => {
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  g.strokeStyle = ink
  g.fillStyle = ink
  g.lineWidth = h * 0.035
  const cx = w * 0.16
  const cy = h * 0.5
  const s = h * 0.26
  if (mark === 'ring') {
    g.beginPath()
    g.arc(cx, cy, s, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.moveTo(cx - s * 0.5, cy + s * 0.4)
    g.lineTo(cx, cy - s * 0.5)
    g.lineTo(cx + s * 0.5, cy + s * 0.4)
    g.stroke()
  } else if (mark === 'leaf') {
    g.beginPath()
    g.ellipse(cx, cy, s * 0.5, s, Math.PI / 5, 0, Math.PI * 2)
    g.fill()
  } else if (mark === 'bars') {
    for (let i = 0; i < 4; i++) g.fillRect(cx - s + i * s * 0.55, cy + s - s * (0.6 + i * 0.45), s * 0.36, s * (0.6 + i * 0.45))
  } else if (mark === 'square') {
    g.strokeRect(cx - s * 0.8, cy - s * 0.8, s * 1.6, s * 1.6)
    g.fillRect(cx - s * 0.35, cy - s * 0.35, s * 0.7, s * 0.7)
  } else if (mark === 'eye') {
    g.beginPath()
    g.ellipse(cx, cy, s, s * 0.55, 0, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.arc(cx, cy, s * 0.28, 0, Math.PI * 2)
    g.fill()
  } else if (mark === 'arch') {
    g.beginPath()
    g.moveTo(cx - s * 0.8, cy + s)
    g.lineTo(cx - s * 0.8, cy)
    g.arc(cx, cy, s * 0.8, Math.PI, 0)
    g.lineTo(cx + s * 0.8, cy + s)
    g.stroke()
    g.beginPath()
    g.moveTo(cx - s * 0.35, cy + s)
    g.lineTo(cx - s * 0.35, cy + s * 0.1)
    g.arc(cx, cy + s * 0.1, s * 0.35, Math.PI, 0)
    g.lineTo(cx + s * 0.35, cy + s)
    g.stroke()
  } else if (mark === 'sun') {
    // A sun on the horizon: a half disc over a line, rays above it.
    g.beginPath()
    g.arc(cx, cy + s * 0.35, s * 0.62, Math.PI, 0)
    g.fill()
    g.fillRect(cx - s * 1.05, cy + s * 0.45, s * 2.1, h * 0.03)
    for (let i = 0; i < 7; i++) {
      const t = Math.PI + (i + 0.5) * (Math.PI / 7)
      g.beginPath()
      g.moveTo(cx + Math.cos(t) * s * 0.82, cy + s * 0.35 + Math.sin(t) * s * 0.82)
      g.lineTo(cx + Math.cos(t) * s * 1.08, cy + s * 0.35 + Math.sin(t) * s * 1.08)
      g.stroke()
    }
  } else if (mark === 'needle') {
    g.beginPath()
    g.moveTo(cx - s * 0.7, cy + s)
    g.lineTo(cx + s * 0.7, cy - s)
    g.stroke()
    g.beginPath()
    g.ellipse(cx + s * 0.5, cy - s * 0.72, s * 0.14, s * 0.07, -Math.PI / 4, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.arc(cx - s * 0.1, cy + s * 0.2, s * 0.55, Math.PI * 0.2, Math.PI * 1.4)
    g.stroke()
  } else {
    g.beginPath()
    g.moveTo(cx - s * 0.6, cy - s)
    g.lineTo(cx - s * 0.6, cy + s)
    g.moveTo(cx + s * 0.7, cy - s)
    g.lineTo(cx - s * 0.5, cy)
    g.lineTo(cx + s * 0.7, cy + s)
    g.stroke()
  }
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.font = `600 ${Math.round(h * 0.22)}px ${FONT}`
  g.fillText(name, w * 0.32, h * 0.43, w * 0.64)
  g.font = `500 ${Math.round(h * 0.1)}px ${FONT}`
  g.globalAlpha = 0.75
  g.fillText(sub, w * 0.32, h * 0.68, w * 0.64)
  g.globalAlpha = 1
}

/** A spreadsheet of fees and dates: the law firm's second screens. */
const sheet: Paint = (g, w, h) => {
  const r = rng(6205)
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#217346'
  g.fillRect(0, 0, w, h * 0.07)
  g.strokeStyle = '#d7dadd'
  for (let i = 0; i < 18; i++) {
    g.beginPath()
    g.moveTo(0, h * (0.1 + i * 0.05))
    g.lineTo(w, h * (0.1 + i * 0.05))
    g.stroke()
  }
  for (let c = 0; c < 7; c++) {
    g.beginPath()
    g.moveTo(w * (0.06 + c * 0.14), h * 0.07)
    g.lineTo(w * (0.06 + c * 0.14), h)
    g.stroke()
    for (let i = 0; i < 17; i++) {
      if (r() < 0.25) continue
      g.fillStyle = c === 0 ? '#1f2328' : '#5b6168'
      g.fillRect(w * (0.07 + c * 0.14), h * (0.115 + i * 0.05), w * (0.04 + r() * 0.07), h * 0.015)
    }
  }
}

/** An editor's timeline: the viewer above, tracks of clips below (the film company's screens). */
const timeline: Paint = (g, w, h) => {
  const r = rng(6401)
  g.fillStyle = '#1b1c1f'
  g.fillRect(0, 0, w, h)
  // The viewer: a still of a hillside at dusk.
  const vx = w * 0.3
  const vw = w * 0.4
  const vh = h * 0.45
  const sky = g.createLinearGradient(0, h * 0.04, 0, h * 0.04 + vh)
  sky.addColorStop(0, '#f0a36b')
  sky.addColorStop(0.6, '#7b5f7a')
  sky.addColorStop(1, '#2a2b3a')
  g.fillStyle = sky
  g.fillRect(vx, h * 0.04, vw, vh)
  g.fillStyle = '#1d2027'
  g.beginPath()
  g.moveTo(vx, h * 0.04 + vh)
  for (let i = 0; i <= 10; i++) g.lineTo(vx + (vw * i) / 10, h * 0.04 + vh * (0.62 + r() * 0.2))
  g.lineTo(vx + vw, h * 0.04 + vh)
  g.fill()
  // Bins either side, the tracks under.
  for (let i = 0; i < 6; i++) {
    g.fillStyle = ['#3a4d6b', '#55406b', '#3f6b55'][i % 3]
    g.fillRect(w * 0.02, h * (0.06 + i * 0.07), w * 0.24, h * 0.05)
  }
  const tracks = ['#4c7bd9', '#4c7bd9', '#7a5cc9', '#3fae7a', '#3fae7a']
  tracks.forEach((c, t) => {
    let x = w * 0.08
    while (x < w * 0.98) {
      const cw = w * (0.04 + r() * 0.12)
      g.fillStyle = c
      g.globalAlpha = 0.85
      g.fillRect(x, h * (0.56 + t * 0.085), Math.min(cw, w * 0.98 - x), h * 0.065)
      x += cw + w * (r() < 0.3 ? 0.02 : 0.004)
    }
  })
  g.globalAlpha = 1
  g.fillStyle = '#e8483f'
  g.fillRect(w * 0.47, h * 0.53, 2, h * 0.45)
}

/** A garment flat on a design screen: a jacket drawn in line, with a palette (the fashion house). */
const garment: Paint = (g, w, h) => {
  g.fillStyle = '#fbfaf7'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#2a2a2a'
  g.lineWidth = 2
  const cx = w * 0.42
  g.beginPath()
  g.moveTo(cx - w * 0.06, h * 0.12)
  g.lineTo(cx - w * 0.2, h * 0.22)
  g.lineTo(cx - w * 0.24, h * 0.72)
  g.lineTo(cx - w * 0.17, h * 0.74)
  g.lineTo(cx - w * 0.14, h * 0.38)
  g.lineTo(cx - w * 0.14, h * 0.88)
  g.lineTo(cx + w * 0.14, h * 0.88)
  g.lineTo(cx + w * 0.14, h * 0.38)
  g.lineTo(cx + w * 0.17, h * 0.74)
  g.lineTo(cx + w * 0.24, h * 0.72)
  g.lineTo(cx + w * 0.2, h * 0.22)
  g.lineTo(cx + w * 0.06, h * 0.12)
  g.lineTo(cx, h * 0.5)
  g.closePath()
  g.stroke()
  for (let i = 0; i < 3; i++) {
    g.beginPath()
    g.arc(cx + w * 0.01, h * (0.56 + i * 0.1), 4, 0, 7)
    g.stroke()
  }
  ;['#b5835a', '#e7dccb', '#3d4a3f', '#7d2e2e', '#1f2833'].forEach((c, i) => {
    g.fillStyle = c
    g.fillRect(w * 0.78, h * (0.14 + i * 0.14), w * 0.14, h * 0.1)
  })
}

export type A01FirstFinishes = ReturnType<typeof a01FirstFinishes>

export function a01FirstFinishes(k: Kit, lighting: Lighting, lv: Lv) {
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const screen = (w: number, h: number, paint: Paint, intensity = 0.85) => {
    const t = k.tex.painted(w, h, paint)
    return glow({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: intensity, roughness: 0.25, metalness: 0.1 }, 0.6)
  }
  // A tenant's own signs and screens are painted only on its floor; elsewhere a plain stand-in.
  const none = std({ color: '#222222' })
  const on = <M,>(n: 1 | 2 | 3 | 4, make: () => M): M => (lv.n === n ? make() : (none as M))
  const l2 = lv.n === 2
  const l3 = lv.n === 3
  return {
    /* --- floors --- */
    limestone: new MeshPhysicalMaterial({ map: metric(1024, 1024, limestone, 2.4, 1.2), roughness: 0.34, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.45 }),
    oak: new MeshPhysicalMaterial({ map: metric(1024, 1024, oakPlanks(6111, [188, 150, 108]), 1.52, 3.2), roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.4, envMapIntensity: 0.3 }),
    oakSmoked: new MeshPhysicalMaterial({ map: metric(1024, 1024, oakPlanks(6112, [128, 96, 68]), 1.52, 3.2), roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.3 }),
    carpetSlate: std({ map: metric(512, 512, carpetPlanks([78, 82, 88], 6121), 1.0, 1.0), roughness: 1 }),
    carpetStone: std({ map: metric(512, 512, carpetPlanks([132, 124, 114], 6122), 1.0, 1.0), roughness: 1 }),
    carpetCharcoal: std({ map: metric(512, 512, carpetPlanks([58, 58, 60], 6123), 1.0, 1.0), roughness: 1 }),
    carpetMoss: std({ map: metric(512, 512, carpetPlanks([88, 96, 82], 6124), 1.0, 1.0), roughness: 1 }),

    /* --- walls, glass, joinery --- */
    paintLinen: std({ color: '#ece6db', roughness: 0.92 }),
    paintStone: std({ color: '#d9d2c5', roughness: 0.9 }),
    paintSlate: std({ color: '#55606a', roughness: 0.88 }),
    paintOlive: std({ color: '#8b8e74', roughness: 0.9 }),
    /** The third floor's pantry joinery: a deep green lacquer, satin. */
    lacquerGreen: std({ color: '#2e4a3d', roughness: 0.32 }),
    frosted: new MeshPhysicalMaterial({ color: '#f1efea', roughness: 0.55, transmission: 0, transparent: true, opacity: 0.82, side: DoubleSide }),
    deskWhite: new MeshPhysicalMaterial({ color: '#f2f1ed', roughness: 0.38, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
    deskGrey: std({ color: '#6c6f72', roughness: 0.5, metalness: 0.2 }),
    linoleum: std({ color: '#3f4a45', roughness: 0.6 }),
    feltScreen: new MeshPhysicalMaterial({ color: '#6c6a66', roughness: 0.98, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#cfc8bb') }),
    feltSage: new MeshPhysicalMaterial({ color: '#7d8a76', roughness: 0.98, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#d3e0c9') }),
    feltNavy: new MeshPhysicalMaterial({ color: '#2f3b52', roughness: 0.98, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#8899bb') }),
    feltRust: new MeshPhysicalMaterial({ color: '#9a5b3c', roughness: 0.98, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#efc09f') }),
    leatherOx: new MeshPhysicalMaterial({ color: '#4b2f22', roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
    leatherTaupe: new MeshPhysicalMaterial({ color: '#8f7f6d', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45 }),
    cork: std({ map: k.tex.painted(1024, 512, pinup()), roughness: 0.95 }),
    swatch: ['#c9b59a', '#8f9a8c', '#5e6a69', '#d7c3a4', '#a47b5b', '#e6e0d4', '#39414a', '#b9a07c'].map((c) => std({ color: c, roughness: 0.7 })),

    /* --- screens and signs --- */
    cad: screen(768, 432, cad, 0.8),
    code: screen(768, 432, code, 0.8),
    chart: screen(768, 432, chart, 0.8),
    doc: screen(768, 432, doc, 0.75),
    sheet: screen(768, 432, sheet, 0.75),
    slideMeeting: screen(1024, 576, l3 ? slide('Supplier Review · Q4', `Halcyon Group · Meeting Room`, '#8a7a5a') : l2 ? slide('Vendor Review', `${lv.word} · Meeting Room`, '#6f8a76') : slide('Client Onboarding', `${lv.word} · Meeting Room`, '#a5875a'), 0.8),
    slideConference: screen(1024, 576, l3 ? slide('Board Meeting · FY27 Plan', 'Halcyon Group · Boardroom', '#c9a46a', true) : l2 ? slide('Annual Plan FY27', `${lv.word} · Conference Room`, '#b0703f', true) : slide('Q3 Growth Plan', `${lv.word} · Conference Room`, '#3d6f8f', true), 0.8),
    slideDiscussion: screen(1024, 576, l3 ? slide('Programme Review · Wk 50', 'Halcyon Group · Team Room', '#5f7f6a') : l2 ? slide('Stand-up · Week 50', `${lv.word} · Discussion Room`, '#4f6d8f') : slide('Interview · Design Lead', `${lv.word} · Discussion Room`, '#7e8a7b'), 0.8),
    directory: screen(512, 900, directory(lv), 0.75),
    liftAt: screen(128, 96, indicator(lv.num), 1.0),
    timeline: on(2, () => screen(768, 432, timeline, 0.8)),
    garment: on(2, () => screen(768, 432, garment, 0.75)),
    /* --- the first floor's tenants --- */
    slideMeridian: on(1, () => screen(1024, 576, slide('Investment Committee', 'Meridian Capital · Boardroom', '#c9a46a', true), 0.8)),
    slideKinetic: on(1, () => screen(1024, 576, slide('Sprint 42 Demo', 'Kinetic Labs · Huddle', '#4fc3a1', true), 0.8)),
    boardSprint: on(1, () => std({ map: k.tex.painted(1024, 512, board(['Sprint 42', 'Payments API → v3', 'Onboarding flow', 'Fix: login timeout', 'Demo Fri 4 pm'], false, 6311)), roughness: 0.15 })),
    boardStudio: on(1, () => std({ map: k.tex.painted(1024, 512, board(['Villa Kallakal', 'Massing options A–D', 'Client review Thu', 'Site visit 9 am'], true, 6312)), roughness: 0.15 })),
    booking: (room: string, free = true) => screen(256, 192, booking(room, free), 0.8),
    wayRow: (num: string, name: string, arrow: string) => screen(640, 96, wayRow(num, name, arrow), 0.55),
    logoHalden: on(1, () => screen(1024, 320, logo('HALDEN & RAO', 'ADVOCATES & SOLICITORS', '#c9a46a', '#1f2124', 'ring'), 0.45)),
    logoVerde: on(1, () => screen(1024, 320, logo('studio verde', 'architecture · interiors · landscape', '#2f3a2e', '#e9e5dc', 'leaf'), 0.35)),
    logoMeridian: on(1, () => screen(1024, 320, logo('MERIDIAN CAPITAL', 'WEALTH · ADVISORY · FAMILY OFFICE', '#d8bf8a', '#13202b', 'bars'), 0.45)),
    logoKinetic: on(1, () => screen(1024, 320, logo('kinetic labs', 'software for moving money', '#f1f3f2', '#1b4d45', 'k'), 0.45)),
    /* --- the second floor's tenants --- */
    logoIyer: on(2, () => screen(1024, 320, logo('IYER & MENON', 'CHARTERED ACCOUNTANTS · EST. 1998', '#1f3a33', '#f1ece2', 'square'), 0.35)),
    logoKestrel: on(2, () => screen(1024, 320, logo('KESTREL FILMS', 'FILM · BRAND · DOCUMENTARY', '#f0b45a', '#121314', 'eye'), 0.45)),
    logoArcadia: on(2, () => screen(1024, 320, logo('ARCADIA INFRA', 'REAL ESTATE · INFRASTRUCTURE', '#d9c39a', '#1d2a24', 'arch'), 0.45)),
    logoSutra: on(2, () => screen(1024, 320, logo('maison sutra', 'atelier · ready-to-wear · bridal', '#5a3a2c', '#efe6dc', 'needle'), 0.35)),
    slideArcadia: on(2, () => screen(1024, 576, slide('Terranova Phase II', 'Arcadia Infra · Boardroom', '#c9a46a', true), 0.8)),
    slideKestrel: on(2, () => screen(1024, 576, slide('Monsoon · Rough Cut 3', 'Kestrel Films · Screening', '#f0b45a', true), 0.8)),
    boardShots: on(2, () => std({ map: k.tex.painted(1024, 512, board(['Shoot day 3 — Kallakal', 'Sc 12 drone, dawn', 'Sc 14 market, 10 am', 'Grade review Thu', 'Deliver Fri'], false, 6411)), roughness: 0.15 })),
    /* --- the third floor's company --- */
    logoHalcyon: on(3, () => screen(1024, 320, logo('HALCYON GROUP', 'INFRASTRUCTURE · CONSUMER · TECHNOLOGY', '#d9c39a', '#16211d', 'sun'), 0.45)),
    logoHalcyonLight: on(3, () => screen(1024, 320, logo('HALCYON GROUP', 'INFRASTRUCTURE · CONSUMER · TECHNOLOGY', '#1d2b26', '#efe9de', 'sun'), 0.35)),
    boardOps: on(3, () => std({ map: k.tex.painted(1024, 512, board(['Programme · Wk 50', 'Hyderabad ring road — pkg 4', 'Warehouse Kallakal — slab 3', 'Retail fit-outs: 6 of 9', 'Risks → Fri review'], false, 6511)), roughness: 0.15 })),
    boardTeam: on(3, () => std({ map: k.tex.painted(1024, 512, board(['FY27 offsite', 'Goals: margin +2 pts', 'Hiring: 14 roles', 'Values workshop Thu'], true, 6512)), roughness: 0.15 })),
    boardDeal: on(3, () => std({ map: k.tex.painted(1024, 512, board(['Project Kite — DD', 'Data room open', 'SPA draft v4', 'Board note Tue'], false, 6513)), roughness: 0.15 })),
    slideHR: on(3, () => screen(1024, 576, slide('Welcome · New Joiners', 'Halcyon Group · People', '#6f8a76'), 0.8)),
    moodboard: on(2, () => std({ map: k.tex.painted(1024, 512, pinup(6412, '#e9e2d6', ['#b5835a', '#e7dccb', '#3d4a3f', '#7d2e2e', '#1f2833', '#d9b8a0'])), roughness: 0.9 })),
  }
}
