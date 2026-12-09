import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { shieldPath } from '../materials'

/*
 * The school's own finishes, over the hotel's shared palette (walnut, bronze, porcelain, chrome,
 * glass, which the areas also carry). Chosen as a school is specified, not a hotel: hard-wearing
 * and calm. Polished terrazzo in the lobby and corridors; oak-look acoustic vinyl in the
 * classrooms; sports maple in the hall; slip-resistant porcelain in the wet rooms; warm white
 * walls with light oak joinery and a navy and brass identity; mineral-fibre ceiling tiles with
 * flush LED panels.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** Polished terrazzo: marble chips in a warm grey binder, brass divider strips on a 1.2 m grid. */
const terrazzo = (ground: string, chips: string[], seed: number, strips = true): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)]
    const s = 0.8 + r() * r() * 5.5
    g.beginPath()
    const x = r() * w
    const y = r() * h
    g.moveTo(x, y)
    for (let k = 1; k < 5; k++) g.lineTo(x + (r() - 0.5) * s * 2, y + (r() - 0.5) * s * 2)
    g.closePath()
    g.fill()
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`
    g.fillRect(r() * w, r() * h, 1, 1)
  }
  if (strips) {
    g.strokeStyle = 'rgba(168,136,84,.9)'
    g.lineWidth = 2
    g.strokeRect(1, 1, w - 2, h - 2)
  }
}

/** Large-format porcelain, honed, 1200 × 600 laid stretcher bond. */
const porcelain = (ground: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.03 + r() * 0.05})` : `rgba(120,108,92,${0.03 + r() * 0.05})`
    g.beginPath()
    g.ellipse(r() * w, r() * h, 10 + r() * 60, 3 + r() * 12, r() * 3, 0, 7)
    g.fill()
  }
  g.strokeStyle = 'rgba(150,140,126,.7)'
  g.lineWidth = 1.5
  // Two courses of 1200 × 600 in a 1.2 m square: the second offset by half a tile.
  for (const y of [0, h / 2, h]) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(w, y)
    g.stroke()
  }
  for (const [x, y0, y1] of [[0, 0, h / 2], [w, 0, h / 2], [w / 2, h / 2, h]] as const) {
    g.beginPath()
    g.moveTo(x, y0)
    g.lineTo(x, y1)
    g.stroke()
  }
}

/** Oak-look acoustic vinyl plank: 1.2 m × 180 mm boards, staggered, a light Scandinavian oak. */
const planks = (seed: number, tone: [number, number, number]): Paint => (g, w, h) => {
  const r = rng(seed)
  const rows = 6
  const bh = h / rows
  for (let i = 0; i < rows; i++) {
    const off = (i * 0.37) % 1
    for (let s = -1; s < 2; s++) {
      const x0 = (s + off) * w
      const v = (r() - 0.5) * 18
      g.fillStyle = `rgb(${tone[0] + v},${tone[1] + v},${tone[2] + v * 0.8})`
      g.fillRect(x0, i * bh, w, bh)
      for (let k = 0; k < 26; k++) {
        g.strokeStyle = `rgba(120,90,60,${0.05 + r() * 0.08})`
        g.lineWidth = 0.6 + r()
        const y = i * bh + r() * bh
        g.beginPath()
        g.moveTo(x0, y)
        g.bezierCurveTo(x0 + w * 0.3, y + (r() - 0.5) * 4, x0 + w * 0.6, y + (r() - 0.5) * 4, x0 + w, y + (r() - 0.5) * 3)
        g.stroke()
      }
      g.fillStyle = 'rgba(90,70,50,.35)'
      g.fillRect(x0, i * bh, 1.2, bh)
    }
    g.fillStyle = 'rgba(90,70,50,.3)'
    g.fillRect(0, i * bh, w, 1)
  }
}

/** Sports maple: narrow strips, a satin lacquer, and the court lines of the hall's badminton court. */
const maple: Paint = (g, w, h) => {
  const r = rng(77)
  const n = 16
  for (let i = 0; i < n; i++) {
    const v = (r() - 0.5) * 16
    g.fillStyle = `rgb(${214 + v},${180 + v},${132 + v * 0.7})`
    g.fillRect(0, (i * h) / n, w, h / n)
    for (let k = 0; k < 10; k++) {
      g.fillStyle = `rgba(140,100,60,${0.04 + r() * 0.06})`
      g.fillRect(0, (i * h) / n + r() * (h / n), w, 0.8)
    }
    g.fillStyle = 'rgba(120,88,54,.25)'
    g.fillRect(0, (i * h) / n, w, 0.8)
    g.fillRect(((i * 0.41) % 1) * w, (i * h) / n, 1, h / n)
  }
}

/** Mineral-fibre ceiling tile, 600 × 600: a fine fissured face, the grid's white T between. */
const tile600: Paint = (g, w, h) => {
  const r = rng(61)
  g.fillStyle = '#f1efea'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(150,146,138,${0.08 + r() * 0.16})`
    g.fillRect(r() * w, r() * h, 1 + r() * 2.5, 0.8)
  }
  g.fillStyle = '#fbfaf7'
  g.fillRect(0, 0, w, 4)
  g.fillRect(0, 0, 4, h)
  g.fillStyle = 'rgba(0,0,0,.12)'
  g.fillRect(0, 4, w, 1)
  g.fillRect(4, 0, 1, h)
}

/** Slip-resistant porcelain, 600 × 600, a speckled warm grey (wet rooms, the medical room). */
const wetTile = (ground: string, seed: number, n = 2): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
  g.strokeStyle = 'rgba(110,104,96,.6)'
  g.lineWidth = 1.5
  for (let i = 0; i <= n; i++) {
    g.beginPath()
    g.moveTo((i * w) / n, 0)
    g.lineTo((i * w) / n, h)
    g.moveTo(0, (i * h) / n)
    g.lineTo(w, (i * h) / n)
    g.stroke()
  }
}

/** Wall tile, 300 × 600 matt, laid vertical stack. */
const wallTile = (ground: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.04)`
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  g.strokeStyle = 'rgba(160,156,148,.8)'
  g.lineWidth = 1.2
  for (let i = 0; i <= 4; i++) {
    g.beginPath()
    g.moveTo((i * w) / 4, 0)
    g.lineTo((i * w) / 4, h)
    g.stroke()
  }
  for (let i = 0; i <= 2; i++) {
    g.beginPath()
    g.moveTo(0, (i * h) / 2)
    g.lineTo(w, (i * h) / 2)
    g.stroke()
  }
}

/** Needle-punch felt (pinboards, the hall's acoustic panels): a soft fleck. */
const felt = (ground: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'
    g.fillRect(r() * w, r() * h, 1, 1)
  }
}

/** A low-pile wool rug, a border and a soft field (the reading corners). */
const rug = (field: string, border: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = border
  g.fillRect(0, 0, w, h)
  g.fillStyle = field
  g.fillRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'
    g.fillRect(r() * w, r() * h, 1.2, 1.2)
  }
  g.strokeStyle = 'rgba(255,255,255,.35)'
  g.lineWidth = w * 0.006
  g.strokeRect(w * 0.09, h * 0.09, w * 0.82, h * 0.82)
}

const NAVY = '#1f2b40'
const BRASS = '#c7a46a'

/** A room sign: navy, the number in brass, the name in white, a tactile strip. */
export const roomSign = (num: string, name: string): Paint => (g, w, h) => {
  g.fillStyle = NAVY
  g.fillRect(0, 0, w, h)
  g.fillStyle = BRASS
  g.fillRect(0, h - h * 0.06, w, h * 0.06)
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.fillStyle = BRASS
  g.font = `600 ${h * 0.26}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  g.fillText(num, w * 0.07, h * 0.3)
  g.fillStyle = '#f3efe6'
  let fs = h * 0.24
  g.font = `500 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  while (g.measureText(name).width > w * 0.86 && fs > 8) {
    fs -= 1
    g.font = `500 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  }
  g.fillText(name, w * 0.07, h * 0.64)
}

/** The school's identity on the lobby's feature wall: the crest over the name, brass on navy. */
const identity: Paint = (g, w, h) => {
  g.fillStyle = NAVY
  g.fillRect(0, 0, w, h)
  // A fine border.
  g.strokeStyle = 'rgba(199,164,106,.55)'
  g.lineWidth = 3
  g.strokeRect(w * 0.025, h * 0.06, w * 0.95, h * 0.88)
  const cx = w * 0.16
  const sh = h * 0.62
  const top = h * 0.19
  g.fillStyle = BRASS
  g.beginPath()
  shieldPath(g, cx, top, sh * 0.8, sh)
  g.fill()
  g.fillStyle = NAVY
  g.beginPath()
  shieldPath(g, cx, top + sh * 0.05, sh * 0.8 * 0.86, sh * 0.88)
  g.fill()
  // In the shield: an open book under a five-pointed star, in brass.
  g.fillStyle = BRASS
  const by = top + sh * 0.58
  const bw = sh * 0.26
  for (const side of [-1, 1]) {
    g.beginPath()
    g.moveTo(cx, by + sh * 0.04)
    g.quadraticCurveTo(cx + side * bw * 0.5, by - sh * 0.06, cx + side * bw, by - sh * 0.02)
    g.lineTo(cx + side * bw, by + sh * 0.14)
    g.quadraticCurveTo(cx + side * bw * 0.5, by + sh * 0.1, cx, by + sh * 0.18)
    g.closePath()
    g.fill()
  }
  g.beginPath()
  const sr = sh * 0.11
  const sy = top + sh * 0.3
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? sr * 0.42 : sr
    const t = -Math.PI / 2 + (i * Math.PI) / 5
    if (i) g.lineTo(cx + Math.cos(t) * r, sy + Math.sin(t) * r)
    else g.moveTo(cx + Math.cos(t) * r, sy + Math.sin(t) * r)
  }
  g.closePath()
  g.fill()
  g.fillStyle = BRASS
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.font = `600 ${h * 0.25}px "Didot", "Bodoni 72", Georgia, serif`
  g.fillText('TERRANOVA', w * 0.3, h * 0.4)
  g.font = `500 ${h * 0.11}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  const t = 'INTERNATIONAL  SCHOOL'
  g.fillText(t.split('').join(String.fromCharCode(8202)), w * 0.302, h * 0.66)
}

/** The canteen's menu board: a week's lunches, chalk on slate. */
const menu: Paint = (g, w, h) => {
  g.fillStyle = '#2b2f2e'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,.03)'
  for (let i = 0; i < 400; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 1)
  g.fillStyle = '#f1ece0'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `600 ${h * 0.1}px Georgia, serif`
  g.fillText("This Week's Lunch", w / 2, h * 0.12)
  g.textAlign = 'left'
  const rows = [
    ['MON', 'Rajma chawal · salad · fruit'],
    ['TUE', 'Veg pulao · raita · banana'],
    ['WED', 'Roti · paneer · dal · curd'],
    ['THU', 'Pasta primavera · soup'],
    ['FRI', 'Idli sambar · chutney · fruit'],
  ]
  rows.forEach(([d, m], i) => {
    const y = h * (0.3 + i * 0.13)
    g.fillStyle = '#e8c77d'
    g.font = `700 ${h * 0.06}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    g.fillText(d, w * 0.07, y)
    g.fillStyle = '#f1ece0'
    g.font = `400 ${h * 0.06}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    g.fillText(m, w * 0.22, y)
  })
}

/** A whiteboard, wiped but for a lesson's remains: the alphabet and a sum (pre-primary). */
const whiteboard = (lines: string[]): Paint => (g, w, h) => {
  g.fillStyle = '#f7f8f8'
  g.fillRect(0, 0, w, h)
  const grd = g.createLinearGradient(0, 0, w, h)
  grd.addColorStop(0, 'rgba(255,255,255,0)')
  grd.addColorStop(0.5, 'rgba(255,255,255,.5)')
  grd.addColorStop(1, 'rgba(220,224,226,.3)')
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  lines.forEach((t, i) => {
    g.fillStyle = i === 0 ? '#1f4f8a' : i % 2 ? '#2b2d30' : '#2f7a4a'
    g.font = `500 ${h * (i === 0 ? 0.13 : 0.1)}px "Chalkboard SE", "Comic Sans MS", "Marker Felt", sans-serif`
    g.fillText(t, w * 0.05, h * (0.18 + i * 0.17))
  })
}

/** The alphabet frieze over the pre-primary boards: a letter a card, in muted colours. */
const frieze: Paint = (g, w, h) => {
  const cols = ['#c98f6d', '#8fae9a', '#d9b26f', '#8aa6c1', '#b79bb8', '#a9b98a']
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const cw = w / letters.length
  g.clearRect(0, 0, w, h)
  for (let i = 0; i < letters.length; i++) {
    g.fillStyle = '#fbf8f2'
    g.fillRect(i * cw + 3, 2, cw - 6, h - 4)
    g.fillStyle = cols[i % cols.length]
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${h * 0.5}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    g.fillText(letters[i] + letters[i].toLowerCase(), i * cw + cw / 2, h * 0.52)
  }
}

/** Children's artwork on a pinboard: framed sheets of crayon and paint. */
export const artwork = (seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = '#f6f2e8'
  g.fillRect(0, 0, w, h)
  const cols = ['#d9774b', '#e7b84b', '#5a9bd4', '#6db36d', '#c85d8a', '#8a6fc0']
  // A sun, a house, a tree, grass: as every child paints them.
  g.fillStyle = cols[Math.floor(r() * 2)]
  g.beginPath()
  g.arc(w * (0.2 + r() * 0.6), h * 0.22, h * 0.1, 0, 7)
  g.fill()
  g.fillStyle = cols[2 + Math.floor(r() * 4)]
  const hx = w * (0.15 + r() * 0.3)
  g.fillRect(hx, h * 0.5, w * 0.3, h * 0.28)
  g.beginPath()
  g.moveTo(hx - w * 0.04, h * 0.5)
  g.lineTo(hx + w * 0.15, h * 0.34)
  g.lineTo(hx + w * 0.34, h * 0.5)
  g.fill()
  g.fillStyle = '#6db36d'
  g.fillRect(0, h * 0.78, w, h * 0.22)
  g.fillStyle = '#7a5a3a'
  g.fillRect(w * 0.75, h * 0.5, w * 0.04, h * 0.3)
  g.fillStyle = '#4f9a4f'
  g.beginPath()
  g.arc(w * 0.77, h * 0.45, h * 0.12, 0, 7)
  g.fill()
}

/** A wall clock face. */
const clockFace: Paint = (g, w, h) => {
  g.fillStyle = '#fbfaf7'
  g.fillRect(0, 0, w, h)
  g.translate(w / 2, h / 2)
  g.strokeStyle = '#222'
  for (let i = 0; i < 60; i++) {
    g.lineWidth = i % 5 ? 1 : 3
    const a = (i / 60) * Math.PI * 2
    const r0 = i % 5 ? w * 0.44 : w * 0.4
    g.beginPath()
    g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0)
    g.lineTo(Math.sin(a) * w * 0.47, -Math.cos(a) * w * 0.47)
    g.stroke()
  }
  g.lineCap = 'round'
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(Math.sin(5.4) * w * 0.25, -Math.cos(5.4) * w * 0.25)
  g.stroke()
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(Math.sin(2.1) * w * 0.38, -Math.cos(2.1) * w * 0.38)
  g.stroke()
  g.setTransform(1, 0, 0, 1, 0, 0)
}

/** The medical room's eye chart. */
const eyeChart: Paint = (g, w, h) => {
  g.fillStyle = '#fbfbf8'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#111'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D']
  rows.forEach((t, i) => {
    g.font = `700 ${h * (0.15 - i * 0.019)}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    g.fillText(t, w / 2, h * (0.1 + i * 0.125))
  })
}

/** A projected slide, for the hall's screen. */
const slide: Paint = (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, h)
  grd.addColorStop(0, '#1f2b40')
  grd.addColorStop(1, '#2f4566')
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  g.fillStyle = BRASS
  shieldPath(g, w * 0.5, h * 0.12, h * 0.22, h * 0.28)
  g.fill()
  g.fillStyle = '#f3efe6'
  g.textAlign = 'center'
  g.font = `600 ${h * 0.09}px Georgia, serif`
  g.fillText('Annual Day Rehearsal', w / 2, h * 0.6)
  g.font = `400 ${h * 0.05}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  g.fillText('Grades I – V · 2:30 pm · Multipurpose Hall', w / 2, h * 0.73)
}

/** An interactive panel's lesson: a phonics card for pre-primary. */
const lesson = (letter: string, word: string, bg: string): Paint => (g, w, h) => {
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#fbf8f2'
  g.fillRect(w * 0.05, h * 0.08, w * 0.42, h * 0.84)
  g.fillStyle = '#1f2b40'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 ${h * 0.5}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  g.fillText(letter + letter.toLowerCase(), w * 0.26, h * 0.48)
  g.fillStyle = '#fbf8f2'
  g.font = `600 ${h * 0.13}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  g.fillText(word, w * 0.74, h * 0.78)
  g.fillStyle = '#e7b84b'
  g.beginPath()
  g.arc(w * 0.74, h * 0.38, h * 0.2, 0, 7)
  g.fill()
  g.strokeStyle = '#c98f2d'
  g.lineWidth = h * 0.02
  g.beginPath()
  g.arc(w * 0.74, h * 0.38, h * 0.2, 0, 7)
  g.stroke()
}

/** A notice board's pinned sheets. */
const notices = (seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = '#2c3a52'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 400; i++) {
    g.fillStyle = 'rgba(255,255,255,.04)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  const cols = ['#f6f3ea', '#f2e5c4', '#e2ecef', '#f6f3ea']
  for (let i = 0; i < 7; i++) {
    const sw = w * (0.16 + r() * 0.08)
    const sh = sw * 1.35
    const x = (i % 4) * w * 0.245 + w * 0.03 + r() * w * 0.02
    const y = (i < 4 ? 0.06 : 0.52) * h + r() * h * 0.04
    g.fillStyle = cols[i % cols.length]
    g.fillRect(x, y, sw, Math.min(sh, h * 0.42))
    g.fillStyle = 'rgba(40,40,40,.55)'
    for (let k = 0; k < 7; k++) g.fillRect(x + sw * 0.1, y + sh * 0.12 + k * sh * 0.07, sw * (0.5 + r() * 0.3), 2)
    g.fillStyle = '#b8453a'
    g.beginPath()
    g.arc(x + sw / 2, y + 6, 4, 0, 7)
    g.fill()
  }
}

export type SchoolFinishes = ReturnType<typeof schoolFinishes>

export function schoolFinishes(k: Kit, lighting: Lighting) {
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const surface = (name: Parameters<Kit['finish']>[0], m: number, mz = m) => {
    const t = k.tex.finish(name, 1, 1)
    t.repeat.set(1 / m, 1 / mz)
    return t
  }
  const painted = (w: number, h: number, paint: Paint, rough = 0.6) => std({ map: k.tex.painted(w, h, paint), roughness: rough })
  const signs = new Map<string, MeshStandardMaterial>()
  const plastic = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4 })
  return {
    /* --- floors --- */
    terrazzo: new MeshPhysicalMaterial({ map: metric(1024, 1024, terrazzo('#d9d3c8', ['#f3efe8', '#b9aea0', '#8d8478', '#e6dccb', '#a5998a', '#c9b79c'], 31), 1.2, 1.2), roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.18 }),
    terrazzoDark: new MeshPhysicalMaterial({ map: metric(512, 512, terrazzo('#4a4844', ['#8a857c', '#2c2a28', '#a39b8f', '#625d56'], 32, false), 1.2, 1.2), roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
    porcelain: new MeshPhysicalMaterial({ map: metric(1024, 1024, porcelain('#ddd6ca', 33), 1.2, 1.2), roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.2 }),
    vinylOak: std({ map: metric(1024, 1024, planks(34, [206, 178, 140]), 1.2, 1.08), roughness: 0.55 }),
    maple: new MeshPhysicalMaterial({ map: metric(1024, 1024, maple, 1.2, 1.2), roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.25 }),
    stageOak: new MeshPhysicalMaterial({ map: metric(1024, 1024, planks(35, [150, 112, 76]), 1.2, 1.08), roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    wetFloor: std({ map: metric(512, 512, wetTile('#c9c3b9', 36), 1.2, 1.2), roughness: 0.6 }),
    clinicFloor: std({ map: metric(512, 512, wetTile('#d7d8d3', 37, 4), 1.2, 1.2), roughness: 0.45 }),
    kitchenFloor: std({ map: metric(512, 512, wetTile('#8d8a84', 38, 4), 1.2, 1.2), roughness: 0.7 }),
    carpet: std({ map: metric(512, 512, felt('#4c5262', 39), 0.5, 0.5), roughness: 1 }),
    entranceMat: std({ map: metric(256, 256, felt('#2f3236', 40), 0.3, 0.3), roughness: 1 }),
    rugSage: std({ map: k.tex.painted(512, 512, rug('#a8b79f', '#6f8571', 41)), roughness: 1 }),
    rugSand: std({ map: k.tex.painted(512, 512, rug('#dcc8a4', '#a98d64', 42)), roughness: 1 }),
    rugSky: std({ map: k.tex.painted(512, 512, rug('#a9bdcc', '#5f7f99', 43)), roughness: 1 }),
    rugLobby: std({ map: k.tex.painted(512, 512, rug('#c9c1b4', '#1f2b40', 44)), roughness: 1 }),

    /* --- walls --- */
    paint: std({ color: '#f1ede6', roughness: 0.93 }),
    paintSage: std({ color: '#b7c3ad', roughness: 0.93 }),
    paintSand: std({ color: '#e2d3b8', roughness: 0.93 }),
    paintSky: std({ color: '#bccbd6', roughness: 0.93 }),
    paintClay: std({ color: '#d7b49b', roughness: 0.93 }),
    paintNavy: std({ color: '#24314a', roughness: 0.9 }),
    tileWall: std({ map: metric(512, 512, wallTile('#efece6', 45), 1.2, 1.2), roughness: 0.35 }),
    tileAccent: std({ map: metric(512, 512, wallTile('#9fb2a6', 46), 1.2, 1.2), roughness: 0.35 }),
    /** Light oak veneer: doors, slatted walls, joinery. */
    oak: new MeshPhysicalMaterial({ map: surface('oak', 1.2, 1.2), color: '#e8d2b4', roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.35 }),
    oakDark: new MeshPhysicalMaterial({ map: surface('oak', 1.2, 1.2), color: '#b08a63', roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.3 }),
    /** Birch plywood with its laminated edge (children's furniture, cubbies). */
    birch: std({ map: surface('oak', 0.9, 0.9), color: '#f3e3c8', roughness: 0.6 }),
    /** Matt white high-pressure laminate (casework faces, cubicles). */
    laminate: std({ color: '#f2f0ea', roughness: 0.45 }),
    laminateSage: std({ color: '#a9b8a0', roughness: 0.45 }),
    laminateSand: std({ color: '#dbc9a8', roughness: 0.45 }),
    laminateSky: std({ color: '#a6bccb', roughness: 0.45 }),
    laminateClay: std({ color: '#d09c7f', roughness: 0.45 }),
    laminateNavy: std({ color: '#26334c', roughness: 0.45 }),
    /** Solid surface (the reception and counter tops). */
    solid: new MeshPhysicalMaterial({ color: '#f4f2ee', roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
    /** Powder-coated steel, the school's frames and legs. */
    charcoal: std({ color: '#2f3134', roughness: 0.45, metalness: 0.55 }),
    white: std({ color: '#f5f5f2', roughness: 0.5, metalness: 0.1 }),
    feltNavy: std({ map: metric(256, 256, felt('#26334c', 47), 0.4, 0.4), roughness: 1 }),
    feltGrey: std({ map: metric(256, 256, felt('#8e8f8c', 48), 0.4, 0.4), roughness: 1 }),
    feltSage: std({ map: metric(256, 256, felt('#93a58e', 49), 0.4, 0.4), roughness: 1 }),
    feltSand: std({ map: metric(256, 256, felt('#cdb995', 50), 0.4, 0.4), roughness: 1 }),
    cork: std({ map: metric(256, 256, felt('#b48b5e', 51), 0.3, 0.3), roughness: 0.95 }),
    velvetNavy: new MeshPhysicalMaterial({ color: '#1e2a44', roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: new Color('#5d74a6'), side: DoubleSide }),

    /* --- ceilings and light --- */
    ceilingTile: std({ map: metric(512, 512, tile600, 0.6, 0.6), roughness: 0.95 }),
    ceilingPlain: std({ color: '#f4f2ed', roughness: 0.95 }),
    ledPanel: glow({ color: '#ffffff', emissive: '#fff4e2', emissiveIntensity: 1.25, roughness: 0.4 }, 0.55),
    ledLine: glow({ color: '#ffffff', emissive: '#ffefd6', emissiveIntensity: 1.6, roughness: 0.4 }, 0.6),

    /* --- upholstery and plastics --- */
    fabricNavy: new MeshPhysicalMaterial({ color: '#2a3650', roughness: 0.92, sheen: 1, sheenRoughness: 0.5, sheenColor: new Color('#6a7da3') }),
    fabricOat: new MeshPhysicalMaterial({ color: '#d7ccb9', roughness: 0.94, sheen: 1, sheenRoughness: 0.55, sheenColor: new Color('#fff3dc') }),
    fabricSage: new MeshPhysicalMaterial({ color: '#8fa18a', roughness: 0.93, sheen: 1, sheenRoughness: 0.55, sheenColor: new Color('#d9ead2') }),
    fabricRust: new MeshPhysicalMaterial({ color: '#b5734f', roughness: 0.93, sheen: 1, sheenRoughness: 0.55, sheenColor: new Color('#f3c9a6') }),
    leatherTan: new MeshPhysicalMaterial({ color: '#8a5f3d', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
    vinylTeal: new MeshPhysicalMaterial({ color: '#3f6f70', roughness: 0.5, clearcoat: 0.2 }),
    shellSage: plastic('#9fb39a'),
    shellSand: plastic('#d8c3a0'),
    shellSky: plastic('#9db6c9'),
    shellClay: plastic('#cf9b80'),
    shellNavy: plastic('#2c3a55'),
    shellWhite: plastic('#eeece6'),
    shellGrey: plastic('#6f7378'),

    /* --- pictures, signs and screens --- */
    identity: glow({ map: k.tex.painted(1024, 320, identity), emissive: '#ffffff', emissiveMap: k.tex.painted(1024, 320, identity), emissiveIntensity: 0.12, roughness: 0.5 }, 0),
    whiteboardABC: std({ map: k.tex.painted(1024, 384, whiteboard(['Aa  Bb  Cc  Dd', '2 + 3 = 5', 'cat · sun · ball', 'Today: Thursday'])), roughness: 0.12 }),
    whiteboardUKG: std({ map: k.tex.painted(1024, 384, whiteboard(['Phonics: sh · ch · th', '7 + 5 = 12', 'ship · chair · three', 'Show & Tell at 11'])), roughness: 0.12 }),
    whiteboardNursery: std({ map: k.tex.painted(1024, 384, whiteboard(['Colours & Shapes', '1  2  3  4  5', 'red · blue · yellow', 'Story time at 10'])), roughness: 0.12 }),
    whiteboardBlank: std({ map: k.tex.painted(512, 256, whiteboard([])), roughness: 0.12 }),
    frieze: std({ map: k.tex.painted(2048, 96, frieze), roughness: 0.7, transparent: true }),
    menu: painted(768, 512, menu, 0.9),
    clock: painted(256, 256, clockFace, 0.3),
    eyeChart: painted(256, 512, eyeChart, 0.7),
    notices: painted(1024, 512, notices(52), 0.85),
    notices2: painted(1024, 512, notices(53), 0.85),
    slide: glow({ map: k.tex.painted(1024, 576, slide), emissive: '#ffffff', emissiveMap: k.tex.painted(1024, 576, slide), emissiveIntensity: 0.9, roughness: 0.6 }, 0.6),
    lessonB: glow({ map: k.tex.painted(768, 432, lesson('B', 'Ball', '#5f8fb3')), emissive: '#ffffff', emissiveMap: k.tex.painted(768, 432, lesson('B', 'Ball', '#5f8fb3')), emissiveIntensity: 0.85, roughness: 0.3 }, 0.6),
    lessonS: glow({ map: k.tex.painted(768, 432, lesson('S', 'Sun', '#7fa37a')), emissive: '#ffffff', emissiveMap: k.tex.painted(768, 432, lesson('S', 'Sun', '#7fa37a')), emissiveIntensity: 0.85, roughness: 0.3 }, 0.6),
    lessonO: glow({ map: k.tex.painted(768, 432, lesson('O', 'Orange', '#c98f6d')), emissive: '#ffffff', emissiveMap: k.tex.painted(768, 432, lesson('O', 'Orange', '#c98f6d')), emissiveIntensity: 0.85, roughness: 0.3 }, 0.6),
    screenWhite: std({ color: '#f4f4f2', roughness: 0.85, side: DoubleSide }),
    art: [0, 1, 2, 3, 4, 5].map((i) => painted(256, 192, artwork(60 + i), 0.85)),
    /** A sign plate, painted once per wording. */
    sign: (num: string, name: string) => {
      const key = `${num}|${name}`
      let m = signs.get(key)
      if (!m) signs.set(key, (m = std({ map: k.tex.painted(320, 120, roomSign(num, name)), roughness: 0.45, metalness: 0.2 })))
      return m
    },
    flagSaffron: std({ color: '#ec8a3a', roughness: 0.8, side: DoubleSide }),
    flagWhite: std({ color: '#f6f4ef', roughness: 0.8, side: DoubleSide }),
    flagGreen: std({ color: '#1f7a3a', roughness: 0.8, side: DoubleSide }),
    flagBlue: std({ color: '#1d2d8a', roughness: 0.6 }),
    vinylMint: new MeshPhysicalMaterial({ color: '#cfe0da', roughness: 0.45, clearcoat: 0.2 }),
    curtainMint: new MeshPhysicalMaterial({ color: '#bcd3cb', roughness: 0.9, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new Color('#eef7f3'), side: DoubleSide }),
    /* --- kitchen, medical, services --- */
    panelGrey: std({ color: '#c9ccca', roughness: 0.5, metalness: 0.3 }),
    cableTray: std({ color: '#9da2a4', roughness: 0.5, metalness: 0.6 }),
    redGlow: glow({ color: '#ff6b5e', emissive: '#e8321e', emissiveIntensity: 1.4, roughness: 0.4 }, 1),
    greenGlow: glow({ color: '#a8f0b0', emissive: '#2fd06a', emissiveIntensity: 1.4, roughness: 0.4 }, 1),
    exitSign: glow({ color: '#ffffff', emissive: '#2fd06a', emissiveIntensity: 0.9, roughness: 0.4 }, 0.9),
    normals: new Vector2(1, 1),
  }
}

export { NAVY, BRASS }
