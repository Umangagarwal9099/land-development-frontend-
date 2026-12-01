import { Color, DoubleSide, LinearFilter, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters, type Texture } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { herringboneOf, jacuzziFinishes } from './jacuzziFinishes'

/*
 * The Luxury Suite with Jacuzzi's finishes, read off the client's reference photograph:
 *
 *   plaster    warm ivory, the light pooling from the coves at the top of every wall; every
 *              moulding carved — acanthus friezes, rinceaux round the dome, arabesque pilaster
 *              panels, leafy capitals, a rosette medallion. The carving is relief (a normal map
 *              and an occlusion map from the same height painting), so it costs no geometry.
 *   floor      dark walnut herringbone, oiled, a soft sheen
 *   gilt       water gilding: warm, soft, brushed — carved where the reference is carved
 *   lacquer    black, deep
 *   fabric     ivory velvet (deeply tufted, in geometry), champagne silk drapes, ivory bedding
 *              with a broad gold-embroidered border
 *   rug        an ivory Tabriz: a dense field of scrolling vines and palmettes in gold, taupe and
 *              sage, a lobed medallion with corner spandrels, a wide main border, two guards
 *   crystal    faceted, flat-shaded drops that glint, catching the room's reflections
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/* ---------- carving: height paintings (white is proud) ---------- */

/** One acanthus leaf: a lobed blade with a midrib, drawn about (x, y) pointing along `a`. */
function acanthus(g: CanvasRenderingContext2D, x: number, y: number, s: number, a: number) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.fillStyle = 'rgba(255,255,255,.85)'
  g.beginPath()
  g.moveTo(0, 0)
  for (let k = 0; k <= 5; k++) {
    const t = k / 5
    const ww = s * 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (k % 2 ? 0.75 : 1)
    g.quadraticCurveTo(ww * 1.2, -s * t + s * 0.08, ww, -s * t)
  }
  for (let k = 5; k >= 0; k--) {
    const t = k / 5
    const ww = s * 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (k % 2 ? 0.75 : 1)
    g.quadraticCurveTo(-ww * 1.2, -s * t + s * 0.08, -ww, -s * t)
  }
  g.fill()
  g.strokeStyle = 'rgba(70,70,70,.6)'
  g.lineWidth = Math.max(1, s * 0.04)
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(0, -s * 0.9)
  g.stroke()
  g.restore()
}

/** Softens a height painting so the relief reads as carved plaster, not cut card. */
const soften = (g: CanvasRenderingContext2D, w: number, h: number, px: number) => {
  const copy = document.createElement('canvas')
  copy.width = w
  copy.height = h
  copy.getContext('2d')!.drawImage(g.canvas, 0, 0)
  g.clearRect(0, 0, w, h)
  g.filter = `blur(${px}px)`
  g.drawImage(copy, 0, 0)
  g.filter = 'none'
}

const spiral = (g: CanvasRenderingContext2D, cx: number, cy: number, r0: number, dir: number) => {
  g.beginPath()
  for (let t = 0; t < 1; t += 0.04) {
    const r = r0 * (1 - t)
    const a = t * Math.PI * 3 * dir
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  g.stroke()
}

/** A running acanthus frieze: a scrolling vine, leaves curling off it, a bead-and-reel below. */
const frieze: Paint = (g, w, h) => {
  g.fillStyle = '#5a5a5a'
  g.fillRect(0, 0, w, h)
  const n = 2
  const unit = w / n
  g.strokeStyle = '#e8e8e8'
  for (let i = 0; i < n; i++) {
    const x0 = i * unit
    g.lineWidth = h * 0.07
    g.beginPath()
    g.moveTo(x0, h * 0.5)
    g.bezierCurveTo(x0 + unit * 0.25, h * 0.1, x0 + unit * 0.25, h * 0.9, x0 + unit * 0.5, h * 0.5)
    g.bezierCurveTo(x0 + unit * 0.75, h * 0.1, x0 + unit * 0.75, h * 0.9, x0 + unit, h * 0.5)
    g.stroke()
    for (const [cx, cy, dir] of [[x0 + unit * 0.22, h * 0.42, 1], [x0 + unit * 0.72, h * 0.58, -1]] as const) {
      g.lineWidth = h * 0.05
      spiral(g, cx, cy, h * 0.2, dir)
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(cx, cy, h * 0.05, 0, Math.PI * 2)
      g.fill()
    }
    for (let k = 0; k < 4; k++) acanthus(g, x0 + unit * (0.1 + k * 0.25), h * (k % 2 ? 0.75 : 0.3), h * 0.32, (k % 2 ? 1 : -1) * 0.9 + Math.PI / 2)
  }
  g.fillStyle = '#f0f0f0'
  g.fillRect(0, 0, w, h * 0.06)
  for (let x = 0; x < w; x += h * 0.16) {
    g.beginPath()
    g.ellipse(x + h * 0.05, h * 0.92, h * 0.045, h * 0.035, 0, 0, Math.PI * 2)
    g.fill()
    g.fillRect(x + h * 0.11, h * 0.905, h * 0.03, h * 0.03)
  }
  soften(g, w, h, 1.2)
}

/** A candelabrum arabesque for the pilaster faces: urns, scrolls and leaves stacked up the shaft. */
const arabesque: Paint = (g, w, h) => {
  g.fillStyle = '#5a5a5a'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#ffffff'
  g.lineWidth = w * 0.06
  g.strokeRect(w * 0.08, w * 0.08, w * 0.84, h - w * 0.16)
  const cx = w / 2
  g.lineWidth = w * 0.05
  g.beginPath()
  g.moveTo(cx, h * 0.92)
  g.lineTo(cx, h * 0.08)
  g.stroke()
  for (let k = 0; k < 6; k++) {
    const y = h * (0.86 - k * 0.14)
    if (k % 2 === 0) {
      g.fillStyle = '#f2f2f2'
      g.beginPath()
      g.ellipse(cx, y, w * 0.16, w * 0.12, 0, 0, Math.PI * 2)
      g.fill()
    }
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(cx, y)
      g.bezierCurveTo(cx + s * w * 0.3, y - w * 0.1, cx + s * w * 0.32, y - w * 0.4, cx + s * w * 0.14, y - w * 0.38)
      g.stroke()
      acanthus(g, cx + s * w * 0.12, y - w * 0.05, w * 0.22, s * 1.1)
    }
  }
  soften(g, w, h, 1)
}

/** A leafy capital: two rows of acanthus under corner volutes and an abacus. */
const capital: Paint = (g, w, h) => {
  g.fillStyle = '#5a5a5a'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#eeeeee'
  g.fillRect(0, 0, w, h * 0.16)
  g.strokeStyle = '#ffffff'
  g.lineWidth = h * 0.06
  for (const s of [0.1, 0.9]) spiral(g, w * s, h * 0.32, h * 0.18, s < 0.5 ? 1 : -1)
  for (let k = 0; k < 4; k++) acanthus(g, w * (0.2 + k * 0.2), h * 0.98, h * 0.55, 0)
  for (let k = 0; k < 3; k++) acanthus(g, w * (0.3 + k * 0.2), h * 0.98, h * 0.75, 0)
  soften(g, w, h, 1)
}

/** The ceiling medallion: a rosette of acanthus round a boss, in rings of beads. */
const medallion: Paint = (g, w, h) => {
  g.fillStyle = '#5a5a5a'
  g.fillRect(0, 0, w, h)
  const cx = w / 2
  const cy = h / 2
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2
    acanthus(g, cx + Math.cos(a) * w * 0.12, cy + Math.sin(a) * w * 0.12, w * 0.3, a + Math.PI / 2)
  }
  for (let k = 0; k < 16; k++) {
    const a = ((k + 0.5) / 16) * Math.PI * 2
    acanthus(g, cx + Math.cos(a) * w * 0.1, cy + Math.sin(a) * w * 0.1, w * 0.2, a + Math.PI / 2)
  }
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.arc(cx, cy, w * 0.08, 0, Math.PI * 2)
  g.fill()
  for (const rr of [0.44, 0.48])
    for (let k = 0; k < 64; k++) {
      const a = (k / 64) * Math.PI * 2
      g.beginPath()
      g.arc(cx + Math.cos(a) * w * rr, cy + Math.sin(a) * w * rr, w * 0.012, 0, Math.PI * 2)
      g.fill()
    }
  soften(g, w, h, 1.5)
}

/** Panel corners and the ornament on gilt mounts: a small rosette of leaves. */
const rosette: Paint = (g, w, h) => {
  g.fillStyle = '#5a5a5a'
  g.fillRect(0, 0, w, h)
  for (let k = 0; k < 8; k++) acanthus(g, w / 2, h / 2, w * 0.42, (k / 8) * Math.PI * 2)
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.arc(w / 2, h / 2, w * 0.1, 0, Math.PI * 2)
  g.fill()
  soften(g, w, h, 1)
}

/* ---------- colour paintings ---------- */

/** Warm ivory plaster lit from the coves: lighter towards the cornice, a touch deeper below. */
const litPlaster: Paint = (g, w, h) => {
  const r = rng(4711)
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#f4ead8')
  grad.addColorStop(0.35, '#ebdfca')
  grad.addColorStop(1, '#d8c9b0')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '170,152,126'},.035)`
    g.fillRect(r() * w, r() * h, 3 + r() * 6, 3 + r() * 6)
  }
}

/** Ivory Tabriz: dense scrolling field, lobed medallion, spandrels, a wide border, two guards. */
const tabriz: Paint = (g, w, h) => {
  const r = rng(1881)
  const IVORY = '#e9dfcb'
  const GOLD = ['rgba(170,128,64,', 'rgba(140,106,62,', 'rgba(192,152,86,']
  const TAUPE = 'rgba(140,118,94,'
  const SAGE = 'rgba(128,136,104,'
  g.fillStyle = IVORY
  g.fillRect(0, 0, w, h)
  const palmette = (x: number, y: number, s: number, a: number, c: string) => {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    g.fillStyle = c + '.95)'
    g.beginPath()
    g.moveTo(0, s * 0.3)
    for (let k = 0; k <= 6; k++) {
      const t = (k / 6) * Math.PI - Math.PI
      g.quadraticCurveTo(Math.cos(t) * s * 0.8, Math.sin(t) * s * 0.9 - s * 0.1, Math.cos(t + Math.PI / 12) * s * 0.6, Math.sin(t + Math.PI / 12) * s * 0.7)
    }
    g.closePath()
    g.fill()
    g.fillStyle = TAUPE + '.6)'
    g.beginPath()
    g.ellipse(0, 0, s * 0.22, s * 0.3, 0, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
  const rosetteC = (x: number, y: number, s: number, c: string) => {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      g.fillStyle = c + '.92)'
      g.beginPath()
      g.ellipse(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.42, s * 0.2, a, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = TAUPE + '.8)'
    g.beginPath()
    g.arc(x, y, s * 0.28, 0, Math.PI * 2)
    g.fill()
  }
  const leaf = (x: number, y: number, s: number, a: number) => {
    g.fillStyle = SAGE + '.45)'
    g.beginPath()
    g.ellipse(x, y, s, s * 0.32, a, 0, Math.PI * 2)
    g.fill()
  }
  const vine = (x0: number, y0: number, x1: number, y1: number) => {
    g.strokeStyle = GOLD[1] + '.8)'
    g.lineWidth = 2.2
    g.beginPath()
    g.moveTo(x0, y0)
    g.bezierCurveTo(x0 + (r() - 0.5) * 80, y0 + (r() - 0.5) * 80, x1 + (r() - 0.5) * 80, y1 + (r() - 0.5) * 80, x1, y1)
    g.stroke()
  }
  const B = w * 0.14
  g.save()
  g.beginPath()
  g.rect(B, B, w - 2 * B, h - 2 * B)
  g.clip()
  const step = 34
  for (let y = B; y < h - B + step; y += step)
    for (let x = B + ((y / step) % 2) * (step / 2); x < w - B + step; x += step) {
      vine(x, y, x + step, y + step * 0.6)
      if (r() < 0.35) palmette(x, y, 9 + r() * 4, r() * Math.PI * 2, GOLD[Math.floor(r() * 3)])
      else if (r() < 0.6) rosetteC(x, y, 7 + r() * 3, GOLD[Math.floor(r() * 3)])
      leaf(x + 10, y - 6, 7, r() * Math.PI)
      leaf(x - 8, y + 9, 6, r() * Math.PI)
    }
  const cx = w / 2
  const cy = h / 2
  const lobed = (rx: number, ry: number, lobes: number, fill: string) => {
    g.fillStyle = fill
    g.beginPath()
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2
      const m = 1 + 0.1 * Math.max(0, Math.cos(a * lobes))
      g.lineTo(cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m)
    }
    g.fill()
  }
  lobed(w * 0.2, h * 0.17, 12, 'rgba(176,138,80,.85)')
  lobed(w * 0.17, h * 0.145, 12, IVORY)
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2
    palmette(cx + Math.cos(a) * w * 0.13, cy + Math.sin(a) * h * 0.11, 7, a + Math.PI / 2, GOLD[k % 3])
  }
  lobed(w * 0.08, h * 0.07, 8, 'rgba(176,136,80,.6)')
  rosetteC(cx, cy, 16, TAUPE)
  for (const s of [-1, 1]) {
    palmette(cx, cy + s * h * 0.21, 16, s < 0 ? 0 : Math.PI, GOLD[0])
    rosetteC(cx, cy + s * h * 0.25, 9, GOLD[2])
  }
  // Corner spandrels: a cluster of ornament tucked into each corner of the field, drawn as a
  // quarter fan. (Drawn as full discs they read as pale blots on the pile.)
  for (const [x, y, sx, sy] of [[B, B, 1, 1], [w - B, B, -1, 1], [B, h - B, 1, -1], [w - B, h - B, -1, -1]] as const) {
    g.save()
    g.beginPath()
    g.moveTo(x, y)
    g.arc(x, y, w * 0.13, sy < 0 ? (sx < 0 ? Math.PI / 2 : 0) : sx < 0 ? Math.PI : -Math.PI / 2, sy < 0 ? (sx < 0 ? Math.PI : Math.PI / 2) : sx < 0 ? (3 * Math.PI) / 2 : 0)
    g.closePath()
    g.clip()
    g.fillStyle = 'rgba(196,164,112,.3)'
    g.fillRect(x - w * 0.14, y - w * 0.14, w * 0.28, w * 0.28)
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2
      palmette(x + Math.cos(a) * w * 0.075 * sx, y + Math.sin(a) * w * 0.075 * sy, 6.5, a, GOLD[k % 3])
    }
    rosetteC(x + sx * w * 0.035, y + sy * w * 0.035, 9, GOLD[1])
    g.restore()
  }
  g.restore()
  const band = (inset: number, width: number, fill: string) => {
    g.fillStyle = fill
    g.fillRect(inset, inset, w - 2 * inset, width)
    g.fillRect(inset, h - inset - width, w - 2 * inset, width)
    g.fillRect(inset, inset, width, h - 2 * inset)
    g.fillRect(w - inset - width, inset, width, h - 2 * inset)
  }
  band(0, w * 0.015, '#dcd0ba')
  band(w * 0.015, w * 0.02, 'rgba(176,142,92,1)')
  band(w * 0.035, w * 0.08, '#d8c6a4')
  band(w * 0.115, w * 0.02, 'rgba(176,142,92,1)')
  band(w * 0.135, w * 0.005, '#b89a6a')
  const along = (pos: number, horiz: boolean) => {
    for (let t = w * 0.06; t < (horiz ? w : h) - w * 0.06; t += 30) {
      const x = horiz ? t : pos
      const y = horiz ? pos : t
      rosetteC(x, y, 8, GOLD[Math.floor(t / 30) % 3])
      palmette(horiz ? x + 15 : x, horiz ? y : y + 15, 6, horiz ? Math.PI / 2 : 0, GOLD[1])
    }
  }
  along(w * 0.075, true)
  along(h - w * 0.075, true)
  along(w * 0.075, false)
  along(w - w * 0.075, false)
  for (let x = w * 0.02; x < w - w * 0.02; x += 12) for (const y of [w * 0.025, h - w * 0.025, w * 0.125, h - w * 0.125]) rosetteC(x, y, 2.5, GOLD[2])
  for (let i = 0; i < 16000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '252,246,234' : '140,122,96'},.06)`
    g.fillRect(r() * w, r() * h, 2, 1)
  }
}

/** The duvet and runner's embroidered border: a broad band of gold scrollwork on ivory satin. */
const embroidery: Paint = (g, w, h) => {
  g.fillStyle = '#efe7d7'
  g.fillRect(0, 0, w, h)
  const band = (y0: number, y1: number) => {
    g.fillStyle = 'rgba(204,176,120,.35)'
    g.fillRect(0, y0, w, y1 - y0)
    g.strokeStyle = 'rgba(170,132,72,.9)'
    g.lineWidth = 2
    g.strokeRect(-2, y0, w + 4, y1 - y0)
    const hh = y1 - y0
    for (let x = 0; x < w; x += hh * 1.4) {
      g.beginPath()
      g.moveTo(x, y0 + hh * 0.5)
      g.bezierCurveTo(x + hh * 0.35, y0 + hh * 0.05, x + hh * 0.7, y0 + hh * 0.95, x + hh * 1.4, y0 + hh * 0.5)
      g.stroke()
      g.beginPath()
      g.arc(x + hh * 0.7, y0 + hh * 0.5, hh * 0.16, 0, Math.PI * 2)
      g.stroke()
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2
        g.beginPath()
        g.ellipse(x + hh * 0.7 + Math.cos(a) * hh * 0.24, y0 + hh * 0.5 + Math.sin(a) * hh * 0.24, hh * 0.08, hh * 0.035, a, 0, Math.PI * 2)
        g.stroke()
      }
    }
  }
  band(h * 0.12, h * 0.38)
  band(h * 0.62, h * 0.88)
}

/** A single broad gold border on ivory satin: the band the reference runs across the bed. */
const embroideryBand: Paint = (g, w, h) => {
  g.fillStyle = '#efe7d7'
  g.fillRect(0, 0, w, h)
  const y0 = h * 0.2
  const y1 = h * 0.8
  g.fillStyle = 'rgba(206,178,122,.4)'
  g.fillRect(0, y0, w, y1 - y0)
  g.strokeStyle = 'rgba(168,130,70,.95)'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(0, y0)
  g.lineTo(w, y0)
  g.moveTo(0, y1)
  g.lineTo(w, y1)
  g.stroke()
  const hh = y1 - y0
  g.lineWidth = 2.4
  for (let x = 0; x < w; x += hh * 0.9) {
    g.beginPath()
    g.moveTo(x, y0 + hh * 0.5)
    g.bezierCurveTo(x + hh * 0.22, y0 + hh * 0.12, x + hh * 0.45, y0 + hh * 0.88, x + hh * 0.9, y0 + hh * 0.5)
    g.stroke()
    g.beginPath()
    g.arc(x + hh * 0.45, y0 + hh * 0.5, hh * 0.12, 0, Math.PI * 2)
    g.stroke()
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2
      g.beginPath()
      g.ellipse(x + hh * 0.45 + Math.cos(a) * hh * 0.2, y0 + hh * 0.5 + Math.sin(a) * hh * 0.2, hh * 0.07, hh * 0.03, a, 0, Math.PI * 2)
      g.stroke()
    }
  }
}

/** A soft contact shadow: a blurred square, dark in the middle, clear at the edges. */
const shadowBlot: Paint = (g, w, h) => {
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  g.filter = `blur(${w * 0.08}px)`
  g.fillStyle = '#fff'
  g.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6)
  g.filter = 'none'
}

/** A pastoral old master: golden sky, wooded masses, a river valley and a group of figures. */
const oilLandscape: Paint = (g, w, h) => {
  const r = rng(1702)
  const sky = g.createLinearGradient(0, 0, 0, h * 0.6)
  sky.addColorStop(0, '#56646c')
  sky.addColorStop(0.5, '#c4ae7a')
  sky.addColorStop(1, '#e0cc96')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '240,226,190' : '150,146,130'},.12)`
    g.beginPath()
    g.ellipse(r() * w, r() * h * 0.4, 20 + r() * 40, 8 + r() * 14, 0, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#7a775f'
  g.beginPath()
  g.moveTo(0, h * 0.62)
  for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.6 - Math.sin(x * 0.02) * 18 - r() * 6)
  g.lineTo(w, h)
  g.lineTo(0, h)
  g.fill()
  for (const [cx, spread] of [[w * 0.14, w * 0.26], [w * 0.86, w * 0.2]] as const)
    for (let i = 0; i < 220; i++) {
      g.fillStyle = `rgba(${28 + r() * 30},${34 + r() * 30},${18 + r() * 20},.6)`
      g.beginPath()
      g.ellipse(cx + (r() - 0.5) * spread, h * (0.15 + r() * 0.7), 8 + r() * 20, 6 + r() * 14, 0, 0, Math.PI * 2)
      g.fill()
    }
  g.fillStyle = '#4c472c'
  g.fillRect(0, h * 0.8, w, h * 0.2)
  const robes = ['#7a2a22', '#e8dcc4', '#3d4a62', '#8a6a34', '#d8c8a8', '#5a3a2a', '#c8b48a']
  for (let i = 0; i < 7; i++) {
    const x = w * (0.32 + i * 0.055) + (r() - 0.5) * 8
    const y = h * (0.79 + (i % 2) * 0.02)
    g.fillStyle = robes[i]
    g.beginPath()
    g.moveTo(x - 7, y + 22)
    g.quadraticCurveTo(x - 8, y + 2, x, y)
    g.quadraticCurveTo(x + 8, y + 2, x + 7, y + 22)
    g.fill()
    g.fillStyle = '#d6b896'
    g.beginPath()
    g.arc(x, y - 3, 4, 0, Math.PI * 2)
    g.fill()
  }
  const vig = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.8)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(20,14,6,.6)')
  g.fillStyle = vig
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(120,90,30,.12)'
  g.fillRect(0, 0, w, h)
}

/** A portrait: a lady in blue silk against a dark ground. */
const oilPortrait: Paint = (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#2c2a22')
  bg.addColorStop(1, '#4a4030')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#4a6178'
  g.beginPath()
  g.moveTo(w * 0.15, h)
  g.quadraticCurveTo(w * 0.2, h * 0.5, w * 0.5, h * 0.42)
  g.quadraticCurveTo(w * 0.8, h * 0.5, w * 0.85, h)
  g.fill()
  g.fillStyle = '#d9bd9c'
  g.beginPath()
  g.ellipse(w * 0.5, h * 0.3, w * 0.11, h * 0.1, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#2a1e14'
  g.beginPath()
  g.ellipse(w * 0.5, h * 0.22, w * 0.14, h * 0.08, 0, 0, Math.PI * 2)
  g.fill()
  const vig = g.createRadialGradient(w / 2, h * 0.4, w * 0.2, w / 2, h / 2, w * 0.8)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(10,8,4,.6)')
  g.fillStyle = vig
  g.fillRect(0, 0, w, h)
}

/** Beyond the glass: a stone balustrade, lawns and full summer trees under a soft sky. */
const terrace: Paint = (g, w, h) => {
  const r = rng(910)
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#c9d6de')
  sky.addColorStop(0.5, '#ecede6')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  g.filter = 'blur(2px)'
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${70 + r() * 40},${96 + r() * 34},${52 + r() * 26},.55)`
    g.beginPath()
    g.ellipse(r() * w, h * (0.3 + r() * 0.3), 8 + r() * 18, 6 + r() * 12, 0, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#87935f'
  g.fillRect(0, h * 0.58, w, h * 0.42)
  g.filter = 'none'
  const top = h * 0.68
  g.fillStyle = '#ebe6dc'
  g.fillRect(0, top, w, h * 0.04)
  g.fillRect(0, h * 0.92, w, h * 0.08)
  for (let x = 8; x < w; x += 20) {
    g.fillStyle = '#e2dccf'
    g.beginPath()
    g.moveTo(x, top + h * 0.04)
    g.quadraticCurveTo(x - 7, top + h * 0.12, x - 3, h * 0.84)
    g.lineTo(x + 3, h * 0.84)
    g.quadraticCurveTo(x + 7, top + h * 0.12, x, top + h * 0.04)
    g.fill()
    g.fillRect(x - 5, h * 0.84, 10, h * 0.08)
    g.fillStyle = 'rgba(110,100,86,.25)'
    g.fillRect(x + 2, top + h * 0.06, 3, h * 0.2)
  }
}

export function luxuryFinishes(k: Kit, lighting: Lighting) {
  let p = palettes.get(k)
  if (!p) palettes.set(k, (p = make(k, lighting)))
  return p
}
const palettes = new WeakMap<Kit, ReturnType<typeof make>>()

function make(k: Kit, lighting: Lighting) {
  const jf = jacuzziFinishes(k, lighting)
  const pf = jf.p
  const d = jf.d
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  /** Carved plaster: the height painting as relief and as occlusion, laid at `mw × mh` metres. */
  const carved = (name: string, w: number, h: number, paint: Paint, mw: number, mh: number, color: string, extra: MeshStandardMaterialParameters = {}) =>
    std({
      color, roughness: 0.6, aoMap: metric(w, h, paint, mw, mh), aoMapIntensity: 0.22,
      normalMap: k.tex.normalPainted(`lux_${name}`, w, h, paint, 1 / mw, 1 / mh), normalScale: new Vector2(2.2, 2.2),
      envMapIntensity: 0.25, ...extra,
    })
  const giltCarved = (name: string, w: number, h: number, paint: Paint, mw: number, mh: number) =>
    carved(name, w, h, paint, mw, mh, '#cfa65a', { metalness: 0.7, roughness: 0.3, envMapIntensity: 1.4, aoMapIntensity: 0.35 })
  const boucle = d.cream.normalMap
  // Walnut, but light enough to read as timber under the five lamps a room is lit by: at the
  // reference's near-black value the floor rendered flat black in the viewer.
  const parquet = herringboneOf([104, 70, 45], '#2b1d12', 3303)
  const velvet = (color: string, normal: Texture | null = boucle, s = 0.18) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.82, normalMap: normal, normalScale: new Vector2(s, s),
      sheen: 1, sheenRoughness: 0.38, sheenColor: new Color('#fffaf0'), envMapIntensity: 0.12,
    })
  const shadowMap = k.tex.painted(128, 128, shadowBlot)
  shadowMap.generateMipmaps = false
  shadowMap.minFilter = LinearFilter

  return {
    p: pf,
    d,
    floor: new MeshPhysicalMaterial({
      map: metric(1024, 1024, parquet, 0.7, 0.7),
      normalMap: k.tex.normalPainted('luxury_parquet2', 512, 512, parquet, 1 / 0.7, 1 / 0.7), normalScale: new Vector2(0.25, 0.25),
      roughness: 0.44, clearcoat: 0.4, clearcoatRoughness: 0.32, envMapIntensity: 0.6,
    }),
    /** The walls: lit plaster, one tile the full height of the room. */
    wall: std({ map: metric(256, 512, litPlaster, 2.4, 3.3), roughness: 0.9 }),
    moulding: std({ color: '#f2e9da', roughness: 0.55, envMapIntensity: 0.25 }),
    ceiling: std({ color: '#f3ebdd', roughness: 0.92 }),
    domeFace: std({ color: '#f5eee2', roughness: 0.9, side: DoubleSide }),
    frieze: carved('frieze', 512, 128, frieze, 0.8, 0.2, '#f2e9da'),
    friezeRing: carved('friezeR', 512, 128, frieze, 0.8, 0.2, '#f2e9da', { side: DoubleSide }),
    arabesque: carved('arab', 128, 512, arabesque, 1, 1, '#f2e9da'),
    capital: carved('cap', 256, 128, capital, 1, 1, '#f2e9da'),
    medallion: carved('med', 512, 512, medallion, 1, 1, '#f4ece0', { side: DoubleSide }),
    rosette: carved('ros', 128, 128, rosette, 1, 1, '#f2e9da'),
    gilt: std({ color: '#cfa65a', metalness: 0.72, roughness: 0.3, roughnessMap: d.bronze.roughnessMap, envMapIntensity: 1.4 }),
    giltDark: std({ color: '#a8823f', metalness: 0.68, roughness: 0.42, envMapIntensity: 1.1 }),
    giltCarved: giltCarved('giltFrieze', 512, 128, frieze, 0.4, 0.1),
    giltRosette: giltCarved('giltRos', 128, 128, rosette, 1, 1),
    lacquer: new MeshPhysicalMaterial({ color: '#1d1813', roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.0 }),
    marbleTop: d.marble,

    velvet: velvet('#efe7d9', boucle, 0.12),
    damask: velvet('#ebe1cf', boucle, 0.3),
    silk: new MeshPhysicalMaterial({ color: '#f4efe6', roughness: 0.62, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.3, sheenColor: new Color('#ffffff'), envMapIntensity: 0.18, side: DoubleSide }),
    silkWarm: new MeshPhysicalMaterial({ color: '#ece2d0', roughness: 0.55, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.3, sheenColor: new Color('#fff4e0'), envMapIntensity: 0.2, side: DoubleSide }),
    embroidered: new MeshPhysicalMaterial({ map: metric(512, 256, embroidery, 0.9, 0.62), roughness: 0.5, sheen: 1, sheenRoughness: 0.3, sheenColor: new Color('#ffe9c4'), envMapIntensity: 0.25, side: DoubleSide }),
    /** The runner's cloth: one border per repeat, the repeat set to the runner's own length. */
    runnerBand: new MeshPhysicalMaterial({ map: metric(512, 256, embroideryBand, 0.9, 0.62), roughness: 0.5, sheen: 1, sheenRoughness: 0.3, sheenColor: new Color('#ffe9c4'), envMapIntensity: 0.25, side: DoubleSide }),
    taupeVelvet: velvet('#c8b8a0'),
    drape: new MeshPhysicalMaterial({ color: '#dfcfb4', roughness: 0.6, side: DoubleSide, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.3, sheenColor: new Color('#fff0d4'), envMapIntensity: 0.2 }),
    sheer: pf.sheer,
    rug: std({ map: k.tex.painted(2048, 1536, tabriz), normalMap: boucle, normalScale: new Vector2(0.35, 0.35), roughness: 1 }),
    paintingGroup: std({ map: k.tex.painted(512, 640, oilLandscape), roughness: 0.5, envMapIntensity: 0.3 }),
    paintingPortrait: std({ map: k.tex.painted(384, 512, oilPortrait), roughness: 0.5, envMapIntensity: 0.3 }),
    terrace: glow({ map: k.tex.painted(1024, 512, terrace), emissiveMap: k.tex.painted(1024, 512, terrace), emissive: '#ffffff', emissiveIntensity: 1.0, roughness: 1 }, 1.0),
    glass: d.glass,
    /** Soft contact shadows under every piece that stands on the floor. */
    contact: new MeshBasicMaterial({ color: '#1a120a', alphaMap: shadowMap, transparent: true, opacity: 0.5, depthWrite: false }),

    crystal: std({ color: '#ffffff', metalness: 0.5, roughness: 0.04, envMapIntensity: 3.0, emissive: '#fff6ea', emissiveIntensity: 0.75, flatShading: true }),
    bulb: glow({ color: '#fff4dc', emissive: '#ffd49a', emissiveIntensity: 3.2, roughness: 0.3 }, 0.35),
    shade: pf.shade,
    led: pf.led,
    downlight: d.downlight,
    porcelain: pf.ceramicWhite,
    petal: d.petal,
    leaf: pf.olive,
  }
}

export type LuxuryFinishes = ReturnType<typeof make>
