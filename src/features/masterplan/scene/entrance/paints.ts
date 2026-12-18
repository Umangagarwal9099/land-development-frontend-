import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'
import { rng } from '../../../property/scene/furnished/textures'

/*
 * The Kallakal main gate's finishes, matched to the architect's render: rust-orange laterite with
 * its pitted face, dark grey slate shingles, a warm timber-slat soffit, grey granite setts, a
 * terracotta jaali, laser-cut black steel gates and the red and brass lettering. Painted on
 * canvases at load (no downloads); the tiled ones map one canvas to `tile` metres of surface.
 */

type Paint = (g: CanvasRenderingContext2D, w: number, h: number) => void

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
const rgb = (r: number, g: number, b: number, a = 1) => `rgba(${clamp(r)},${clamp(g)},${clamp(b)},${a})`

function texture(w: number, h: number, paint: Paint, colour = true): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!, w, h)
  const t = new CanvasTexture(c)
  if (colour) t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** A finish repeating every `tile` metres over metric UVs. */
function tiled(size: number, tile: number, paint: Paint): Texture {
  const t = texture(size, size, paint)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(1 / tile, 1 / tile)
  return t
}

/** Laterite: 400 × 200 mm blocks, rust orange, deeply pitted; 1.2 m to the canvas. */
export const LATERITE_TILE = 1.2
const laterite: Paint = (g, w, h) => {
  const r = rng(7021)
  const cols = 3
  const rows = 6
  const bw = w / cols
  const bh = h / rows
  const joint = 4
  g.fillStyle = '#6a3018'
  g.fillRect(0, 0, w, h)
  for (let row = 0; row < rows; row++) {
    const off = row % 2 ? bw / 2 : 0
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + off
      const y = row * bh
      const k = r()
      const base: [number, number, number] = k < 0.3 ? [178, 84, 44] : k < 0.6 ? [168, 76, 40] : k < 0.85 ? [186, 94, 52] : [156, 70, 38]
      const d = (r() - 0.5) * 12
      g.save()
      g.beginPath()
      g.rect(x + joint / 2, y + joint / 2, bw - joint, bh - joint)
      g.clip()
      g.fillStyle = rgb(base[0] + d, base[1] + d * 0.7, base[2] + d * 0.5)
      g.fillRect(x, y, bw, bh)
      // Mottling: ochre and deep-red patches across the block.
      for (let i = 0; i < 16; i++) {
        const px = x + r() * bw
        const py = y + r() * bh
        const rad = 10 + r() * 30
        const gr = g.createRadialGradient(px, py, 0, px, py, rad)
        gr.addColorStop(0, r() < 0.5 ? 'rgba(120,44,20,.28)' : 'rgba(220,130,70,.22)')
        gr.addColorStop(1, 'rgba(0,0,0,0)')
        g.fillStyle = gr
        g.fillRect(px - rad, py - rad, rad * 2, rad * 2)
      }
      // The vesicular face: dark pits with a lit lip, and pale inclusions.
      for (let i = 0; i < 520; i++) {
        const px = x + r() * bw
        const py = y + r() * bh
        const t = r()
        const rx = 0.8 + r() * 3.2
        const ry = 0.6 + r() * 2.2
        if (t < 0.55) {
          g.fillStyle = `rgba(52,20,10,${0.35 + r() * 0.4})`
          g.beginPath()
          g.ellipse(px, py, rx, ry, r() * 3, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = 'rgba(236,150,96,.25)'
          g.fillRect(px - rx, py + ry, rx * 2, 1)
        } else if (t < 0.85) {
          g.fillStyle = `rgba(214,118,64,${0.3 + r() * 0.3})`
          g.beginPath()
          g.ellipse(px, py, rx, ry, r() * 3, 0, Math.PI * 2)
          g.fill()
        } else {
          g.fillStyle = `rgba(236,196,150,${0.2 + r() * 0.3})`
          g.fillRect(px, py, 1 + r() * 2, 1 + r() * 2)
        }
      }
      g.fillStyle = 'rgba(255,190,140,.14)'
      g.fillRect(x, y + joint / 2, bw, 2)
      g.fillStyle = 'rgba(40,12,4,.3)'
      g.fillRect(x, y + bh - joint / 2 - 3, bw, 3)
      g.restore()
    }
  }
}

/** Dark grey slate shingles, 330 mm wide at 160 mm exposure; 1 m to the canvas, ridge at the top. */
export const SHINGLE_TILE = 0.96
const shingles: Paint = (g, w, h) => {
  const r = rng(7103)
  const rows = 6
  const per = 3
  const rh = h / rows
  const tw = w / per
  g.fillStyle = '#2c2d30'
  g.fillRect(0, 0, w, h)
  for (let row = 0; row < rows; row++) {
    const off = row % 2 ? tw / 2 : 0
    for (let col = -1; col <= per; col++) {
      const x = col * tw + off
      const y = row * rh
      const v = 86 + (r() - 0.5) * 22
      const grad = g.createLinearGradient(0, y, 0, y + rh)
      grad.addColorStop(0, rgb(v - 14, v - 12, v - 8))
      grad.addColorStop(1, rgb(v + 6, v + 7, v + 10))
      g.fillStyle = grad
      g.fillRect(x + 2, y, tw - 4, rh)
      for (let i = 0; i < 90; i++) {
        g.fillStyle = r() < 0.5 ? `rgba(30,30,34,${0.15 + r() * 0.2})` : `rgba(170,172,178,${0.08 + r() * 0.12})`
        g.fillRect(x + r() * tw, y + r() * rh, 1 + r() * 2, 1)
      }
    }
    // The course above throws a shadow along each row's top; its lip catches the light.
    const sh = g.createLinearGradient(0, row * rh, 0, row * rh + rh * 0.25)
    sh.addColorStop(0, 'rgba(10,10,12,.8)')
    sh.addColorStop(1, 'rgba(10,10,12,0)')
    g.fillStyle = sh
    g.fillRect(0, row * rh, w, rh * 0.25)
    g.fillStyle = 'rgba(190,192,198,.22)'
    g.fillRect(0, (row + 1) * rh - 3, w, 2)
  }
}

/** Teak-stained timber slats, 90 mm with 12 mm shadow gaps, running front to back; 1 m to the canvas. */
export const TIMBER_TILE = 1.02
const timber: Paint = (g, w, h) => {
  const r = rng(7207)
  const n = 10
  const sw = w / n
  g.fillStyle = '#2a170c'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < n; i++) {
    const x = i * sw
    const v = r()
    const base: [number, number, number] = v < 0.33 ? [178, 112, 64] : v < 0.66 ? [166, 102, 56] : [188, 122, 72]
    g.fillStyle = rgb(...base)
    g.fillRect(x, 0, sw - sw * 0.12, h)
    // Grain along the slat.
    for (let k = 0; k < 26; k++) {
      const gx = x + r() * (sw * 0.88)
      g.strokeStyle = `rgba(${r() < 0.5 ? '96,52,24' : '222,160,104'},${0.12 + r() * 0.2})`
      g.lineWidth = 0.6 + r() * 1.4
      g.beginPath()
      g.moveTo(gx, 0)
      for (let y = 0; y <= h; y += h / 8) g.lineTo(gx + Math.sin(y * 0.02 + k) * 2.2, y)
      g.stroke()
    }
  }
}

/** Grey granite setts, 90–170 × 110 mm in running courses; 2 m to the canvas. */
export const SETT_TILE = 2
const setts: Paint = (g, w, h) => {
  const r = rng(7309)
  const rows = 18
  const rh = h / rows
  const ppm = w / SETT_TILE
  g.fillStyle = '#3a3a3c'
  g.fillRect(0, 0, w, h)
  for (let row = 0; row < rows; row++) {
    let x = -r() * 0.1 * ppm
    while (x < w) {
      const sw = (0.09 + r() * 0.08) * ppm
      const v = 118 + (r() - 0.5) * 56
      const tint = (r() - 0.5) * 8
      const y = row * rh
      const gr = g.createRadialGradient(x + sw / 2, y + rh / 2, 1, x + sw / 2, y + rh / 2, Math.max(sw, rh) * 0.7)
      gr.addColorStop(0, rgb(v + 14, v + 14 + tint, v + 16 + tint))
      gr.addColorStop(1, rgb(v - 22, v - 22 + tint, v - 18 + tint))
      g.fillStyle = gr
      g.beginPath()
      g.roundRect(x + 2.5, y + 2.5, sw - 5, rh - 5, 4)
      g.fill()
      for (let i = 0; i < 26; i++) {
        g.fillStyle = r() < 0.5 ? `rgba(40,40,44,${0.2 + r() * 0.3})` : `rgba(226,226,230,${0.15 + r() * 0.25})`
        g.fillRect(x + 3 + r() * (sw - 6), y + 3 + r() * (rh - 6), 1 + r() * 1.5, 1 + r() * 1.5)
      }
      x += sw
    }
  }
}

/** Board-marked grey concrete; 2 m to the canvas. */
export const CONCRETE_TILE = 2
const concrete: Paint = (g, w, h) => {
  const r = rng(7411)
  g.fillStyle = '#9d9b97'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '80,80,78' : '200,198,192'},${0.04 + r() * 0.06})`
    g.fillRect(0, (i * h) / 12, w, h / 12)
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(60,60,58,${0.1 + r() * 0.2})` : `rgba(230,228,222,${0.1 + r() * 0.2})`
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2)
  }
}

/**
 * Terracotta breeze blocks, 200 mm square: a frame, an X of bars and a centre diamond, open between;
 * 0.4 m (two blocks) to the canvas. Its alpha is the cut-out.
 */
export const JAALI_TILE = 0.4
const jaali: Paint = (g, w) => {
  const r = rng(7517)
  const b = w / 2
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const x = i * b
      const y = j * b
      const v = (r() - 0.5) * 18
      g.fillStyle = rgb(176 + v, 82 + v * 0.6, 46 + v * 0.4)
      g.fillRect(x, y, b, b)
      // The openings: four triangles between the X's bars, each stopped by the centre diamond.
      const m = b * 0.1
      const bar = b * 0.07
      g.save()
      g.globalCompositeOperation = 'destination-out'
      const c = [x + b / 2, y + b / 2]
      const tri = (ax: number, ay: number, bx: number, by: number) => {
        g.beginPath()
        g.moveTo(ax, ay)
        g.lineTo(bx, by)
        g.lineTo(c[0], c[1])
        g.closePath()
        g.fill()
      }
      g.fillStyle = '#000'
      tri(x + m, y + m, x + b - m, y + m)
      tri(x + b - m, y + m, x + b - m, y + b - m)
      tri(x + b - m, y + b - m, x + m, y + b - m)
      tri(x + m, y + b - m, x + m, y + m)
      g.restore()
      // Bars of the X, and the centre diamond, back in clay.
      g.strokeStyle = rgb(170 + v, 78 + v * 0.6, 44 + v * 0.4)
      g.lineWidth = bar
      g.beginPath()
      g.moveTo(x + m, y + m)
      g.lineTo(x + b - m, y + b - m)
      g.moveTo(x + b - m, y + m)
      g.lineTo(x + m, y + b - m)
      g.stroke()
      g.fillStyle = rgb(184 + v, 90 + v * 0.6, 52 + v * 0.4)
      g.beginPath()
      g.moveTo(c[0], c[1] - b * 0.16)
      g.lineTo(c[0] + b * 0.16, c[1])
      g.lineTo(c[0], c[1] + b * 0.16)
      g.lineTo(c[0] - b * 0.16, c[1])
      g.closePath()
      g.fill()
      // Edge shading on the frame, so the block reads as cast clay.
      g.strokeStyle = 'rgba(60,20,8,.45)'
      g.lineWidth = 3
      g.strokeRect(x + m, y + m, b - 2 * m, b - 2 * m)
      g.strokeStyle = 'rgba(70,26,10,.6)'
      g.lineWidth = 2
      g.strokeRect(x + 1, y + 1, b - 2, b - 2)
    }
}

/** A tiled finish's colour texture, cached: one upload however many materials use it. */
const cache = new Map<string, Texture>()
const once = (key: string, make: () => Texture) => {
  let t = cache.get(key)
  if (!t) cache.set(key, (t = make()))
  return t
}

export const finishes = {
  laterite: () => once('laterite', () => tiled(1024, LATERITE_TILE, laterite)),
  shingles: () => once('shingles', () => tiled(512, SHINGLE_TILE, shingles)),
  timber: () => once('timber', () => tiled(512, TIMBER_TILE, timber)),
  setts: () => once('setts', () => tiled(1024, SETT_TILE, setts)),
  concrete: () => once('concrete', () => tiled(512, CONCRETE_TILE, concrete)),
  jaali: () => once('jaali', () => tiled(256, JAALI_TILE, jaali)),
}

/* ---------- the gates ---------- */

/** Pixels per metre on the gate canvas. */
const GATE_PPM = 300

/**
 * One opening's pair of sliding leaves, laser-cut black steel, as in the render: the leaf by the
 * pier with a band of horizontal slots and a nest of L-shaped cuts turning towards the tower; the
 * leaf by the tower mostly solid, its own nest of cuts low down. u runs from the tower (0) to the
 * pier (1); alpha is the cut-out.
 */
export function gateTexture(width: number, height: number) {
  return once(`gate_${width}_${height}`, () =>
    texture(Math.round(width * GATE_PPM), Math.round(height * GATE_PPM), (g, w, h) => {
      const P = GATE_PPM
      // Canvas y runs down; heights here are from the bottom.
      const X = (m: number) => m * P
      const Y = (m: number) => h - m * P
      const slot = 0.028
      g.fillStyle = '#121212'
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = '#000'
      const hRun = (u0: number, u1: number, y: number) => g.fillRect(X(Math.min(u0, u1)), Y(y + slot), X(Math.abs(u1 - u0)), slot * P)
      const vRun = (u: number, y0: number, y1: number) => g.fillRect(X(u), Y(Math.max(y0, y1)), slot * P, X(Math.abs(y1 - y0)))
      const half = width / 2
      const top = height - 0.14
      // The pier's leaf: horizontal slots nearest the pier.
      for (let y = 0.28; y < top - 0.05; y += 0.14) hRun(width - 0.95, width - 0.12, y)
      // …and a nest of L cuts: down from the top near the pier, turning along the bottom towards the tower.
      for (let k = 0; k < 7; k++) {
        const u = width - 1.1 - k * 0.13
        const y = 0.16 + k * 0.13
        vRun(u, top, y)
        hRun(u + slot, half + 0.14, y)
      }
      // The tower's leaf: a smaller nest in its lower corner by the tower, turning towards the pier.
      for (let k = 0; k < 6; k++) {
        const u = 0.14 + k * 0.13
        const y = 0.16 + k * 0.13
        vRun(u, top, y)
        hRun(u, half - 0.6 - k * 0.0, y)
      }
      // Where the leaves meet.
      vRun(half - slot / 2, 0.02, height - 0.02)
      g.globalCompositeOperation = 'source-over'
      // Powder-coat sheen: a faint lighter band along the top.
      const sheen = g.createLinearGradient(0, 0, 0, h)
      sheen.addColorStop(0, 'rgba(90,90,90,.25)')
      sheen.addColorStop(0.3, 'rgba(40,40,40,0)')
      g.globalCompositeOperation = 'source-atop'
      g.fillStyle = sheen
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'source-over'
    }),
  )
}

/* ---------- lettering ---------- */

const SERIF = 'Georgia, "Times New Roman", "Cormorant Garamond", serif'

/**
 * Lettering on a transparent canvas, `lines` stacked and centred: [text, size as a fraction of the
 * canvas height, gap after]. Used for the red roof letters and the brass sign on the tower.
 */
export function letters(key: string, w: number, h: number, lines: [string, number, number][], fill: string, edge?: string) {
  return once(`letters_${key}`, () =>
    texture(w, h, (g) => {
      const total = lines.reduce((s, [, size, gap]) => s + size + gap, 0)
      let y = (1 - total) / 2
      g.textAlign = 'center'
      g.textBaseline = 'top'
      for (const [text, size, gap] of lines) {
        g.font = `bold ${Math.round(size * h)}px ${SERIF}`
        // Fit the line to the width.
        const measured = g.measureText(text).width
        const scale = Math.min(1, (w * 0.98) / measured)
        g.save()
        g.translate(w / 2, y * h)
        g.scale(scale, 1)
        g.fillStyle = fill
        g.fillText(text, 0, 0)
        if (edge) {
          g.strokeStyle = edge
          g.lineWidth = Math.max(1, size * h * 0.02)
          g.strokeText(text, 0, 0)
        }
        g.restore()
        y += size + gap
      }
    }),
  )
}

/* ---------- the cabin, seen through its window ---------- */

/** The security cabin's interior as the window shows it: warm-lit walls, a desk, the far window. */
export function cabinInterior() {
  return once('cabin', () =>
    texture(512, 320, (g, w, h) => {
      const r = rng(7621)
      const wall = g.createLinearGradient(0, 0, 0, h)
      wall.addColorStop(0, '#f6d6a6')
      wall.addColorStop(0.6, '#e2b47c')
      wall.addColorStop(1, '#8a6040')
      g.fillStyle = wall
      g.fillRect(0, 0, w, h)
      // Ceiling light wash.
      const glow = g.createRadialGradient(w * 0.5, -20, 10, w * 0.5, -20, w * 0.8)
      glow.addColorStop(0, 'rgba(255,240,210,.9)')
      glow.addColorStop(1, 'rgba(255,240,210,0)')
      g.fillStyle = glow
      g.fillRect(0, 0, w, h)
      // The far window onto the avenue: daylight and a tree trunk.
      g.fillStyle = '#d9e6ea'
      g.fillRect(w * 0.6, h * 0.22, w * 0.26, h * 0.42)
      g.fillStyle = '#8fa07a'
      g.fillRect(w * 0.6, h * 0.48, w * 0.26, h * 0.16)
      g.fillStyle = '#6b5440'
      g.fillRect(w * 0.7, h * 0.3, w * 0.025, h * 0.34)
      g.strokeStyle = '#2a2622'
      g.lineWidth = 5
      g.strokeRect(w * 0.6, h * 0.22, w * 0.26, h * 0.42)
      // Desk with a monitor and a chair back.
      g.fillStyle = '#5b3c26'
      g.fillRect(w * 0.06, h * 0.66, w * 0.5, h * 0.08)
      g.fillStyle = '#3e2818'
      g.fillRect(w * 0.08, h * 0.74, w * 0.46, h * 0.26)
      g.fillStyle = '#1c1c1e'
      g.fillRect(w * 0.18, h * 0.46, w * 0.16, h * 0.2)
      g.fillStyle = '#4a6a86'
      g.fillRect(w * 0.19, h * 0.475, w * 0.14, h * 0.16)
      g.fillStyle = '#26221f'
      g.fillRect(w * 0.38, h * 0.5, w * 0.1, h * 0.2)
      for (let i = 0; i < 400; i++) {
        g.fillStyle = `rgba(80,50,30,${r() * 0.05})`
        g.fillRect(r() * w, r() * h, 2, 2)
      }
    }),
  )
}
