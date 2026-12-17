import { Color, MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'

/*
 * The finishes Starbucks adds to the hotel's palette for its café in the cup. Its own design
 * language, kept apart from the lobby's cream marble and gilt: warm terrazzo underfoot on the
 * ground floor and wide oak above, the house green in a hand-glazed tile on the counter and the
 * wall behind the bar, walnut, blackened steel, aged copper, saddle and green leather, and lit
 * amber glass. Everything that would look printed is painted at a true size and laid in metres.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** Terrazzo: a warm grey ground with marble chips in four sizes and tones, and a few glass ones. */
const terrazzo: Paint = (g, w, h) => {
  const r = rng(1971)
  g.fillStyle = '#b7afa3'
  g.fillRect(0, 0, w, h)
  // A cloudy ground, so no two metres read alike.
  for (let i = 0; i < 90; i++) {
    const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 40 + r() * 140)
    gr.addColorStop(0, `rgba(${r() < 0.5 ? '255,250,240' : '120,110,96'},.08)`)
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
  }
  const tones = ['#f1ece3', '#e6dfd2', '#8c8378', '#5b544c', '#3a3531', '#b98d6a', '#9c6b4a', '#d9cbb4', '#58705f']
  for (const [n, s] of [[5200, 1.6], [2200, 3.2], [700, 6.0], [140, 10.5]] as const)
    for (let i = 0; i < n; i++) {
      g.fillStyle = tones[Math.floor(r() * tones.length)]
      const x = r() * w
      const y = r() * h
      const k = s * (0.5 + r())
      g.beginPath()
      // An angular chip: a jittered polygon.
      const sides = 4 + Math.floor(r() * 3)
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2 + r() * 0.6
        const rr = k * (0.6 + r() * 0.5)
        if (j === 0) g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
        else g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
      }
      g.closePath()
      g.fill()
    }
}

/**
 * The house green in a hand-glazed tile: 75 × 300 mm laid vertically in stack bond, each tile its
 * own depth of glaze, pooled darker at its edges, with a pale joint.
 */
const greenTile: Paint = (g, w, h) => {
  const r = rng(1912)
  g.fillStyle = '#d9d3c6'
  g.fillRect(0, 0, w, h)
  const cols = 8
  const rows = 2
  const tw = w / cols
  const th = h / rows
  const j = Math.max(1.5, w / 260)
  for (let i = 0; i < cols; i++)
    for (let k = 0; k < rows; k++) {
      const x = i * tw + j / 2
      const y = k * th + j / 2
      const base = [24 + r() * 16, 62 + r() * 18, 50 + r() * 14]
      const gr = g.createLinearGradient(x, y, x + tw, y + th)
      gr.addColorStop(0, `rgb(${base[0] + 12},${base[1] + 16},${base[2] + 12})`)
      gr.addColorStop(0.5, `rgb(${base[0]},${base[1]},${base[2]})`)
      gr.addColorStop(1, `rgb(${base[0] - 8},${base[1] - 10},${base[2] - 8})`)
      g.fillStyle = gr
      g.fillRect(x, y, tw - j, th - j)
      // The glaze pooled darker round the edge, a lighter run down the middle.
      g.strokeStyle = 'rgba(8,24,18,.45)'
      g.lineWidth = j * 1.6
      g.strokeRect(x + j, y + j, tw - 3 * j, th - 3 * j)
      g.fillStyle = 'rgba(255,255,255,.06)'
      g.fillRect(x + tw * 0.3, y + th * 0.05, tw * 0.22, th * 0.9)
    }
}

/** Coir matting for the entrance well: a coarse brown weave. */
const coir: Paint = (g, w, h) => {
  const r = rng(404)
  g.fillStyle = '#6e5a42'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 16000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '160,130,92' : '40,30,20'},.35)`
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1)
  }
}

/** Wide-plank oak, for the upper floor: 190 mm boards in random lengths, an oiled matt finish. */
const planks: Paint = (g, w, h) => {
  const r = rng(208)
  const boards = 8
  const bw = w / boards
  for (let i = 0; i < boards; i++) {
    let y = -r() * h * 0.6
    while (y < h) {
      const len = h * (0.35 + r() * 0.5)
      const tone = 150 + r() * 26
      g.fillStyle = `rgb(${tone},${tone * 0.76},${tone * 0.52})`
      g.fillRect(i * bw, y, bw, len)
      // Grain: long faint lines down the board.
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(${r() < 0.5 ? '90,60,35' : '235,205,160'},.12)`
        g.lineWidth = 0.6 + r() * 1.4
        const x = i * bw + r() * bw
        g.beginPath()
        g.moveTo(x, y)
        g.bezierCurveTo(x + r() * 6 - 3, y + len * 0.3, x + r() * 6 - 3, y + len * 0.7, x + r() * 4 - 2, y + len)
        g.stroke()
      }
      g.fillStyle = 'rgba(40,26,14,.55)'
      g.fillRect(i * bw, y + len - 1, bw, 1.5)
      y += len
    }
    g.fillStyle = 'rgba(40,26,14,.5)'
    g.fillRect(i * bw, 0, 1.2, h)
  }
}

export type CupFinishes = ReturnType<typeof cupFinishes>

export function cupFinishes(k: Kit, lighting: Lighting) {
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    t.anisotropy = 8
    return t
  }
  const surface = (name: Parameters<Kit['finish']>[0], m: number, mz = m) => {
    const t = k.tex.finish(name, 1, 1)
    t.repeat.set(1 / m, 1 / mz)
    return t
  }
  const tile = metric(1024, 512, greenTile, 0.6, 0.6)
  return {
    terrazzo: new MeshPhysicalMaterial({ map: metric(1024, 1024, terrazzo, 1.4, 1.4), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 0.5 }),
    planks: new MeshPhysicalMaterial({ map: metric(1024, 1024, planks, 1.52, 2.4), roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.35 }),
    coir: std({ map: metric(256, 256, coir, 0.4, 0.4), roughness: 1 }),
    /** The house green, glazed: the counter's front and the wall behind the bar. */
    greenTile: new MeshPhysicalMaterial({ map: tile, roughness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.1, envMapIntensity: 0.8 }),
    /** Deep green plaster, matt: the feature wall's ground behind its fins. */
    greenPlaster: std({ map: surface('plaster', 2.6), color: '#2b4a3f', roughness: 0.92 }),
    oak: new MeshPhysicalMaterial({ map: surface('oak', 1.4, 1.0), color: '#d9b68c', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.3 }),
    blackSteel: std({ color: '#1d1c1b', metalness: 0.55, roughness: 0.42, envMapIntensity: 0.7 }),
    copper: std({ color: '#b06a3c', metalness: 0.92, roughness: 0.3, envMapIntensity: 1.2 }),
    leatherGreen: new MeshPhysicalMaterial({ color: '#2a4a3c', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45, envMapIntensity: 0.35 }),
    leatherSaddle: new MeshPhysicalMaterial({ color: '#8a5a34', roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.4 }),
    wool: new MeshPhysicalMaterial({ color: '#b9ab94', roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#f2e6d2'), envMapIntensity: 0.1 }),
    rug: std({ map: metric(512, 512, coir, 0.25, 0.25), color: '#d8cfc0', roughness: 1 }),
    /** Hand-blown amber glass, lit from within: the pendants. */
    amber: glow({ color: '#b8743a', emissive: '#ff8a2e', emissiveIntensity: 0.75, roughness: 0.15, metalness: 0.05 }, 0.5),
    /** The step lights in the stringer and the line of light under the handrails. */
    stepLight: glow({ color: '#fff1da', emissive: '#ffc98a', emissiveIntensity: 1.6, roughness: 0.4 }, 0.7),
    /** Plaster for the stair's underside: a warm glow standing in for bounce, as the lobby's soffits. */
    soffit: glow({ map: surface('plaster', 2.6), color: '#e9e1d4', emissive: '#ffe3bd', emissiveIntensity: 0.12, roughness: 0.92 }, 0.05),
    bronzeDark: std({ color: '#3b3128', metalness: 0.8, roughness: 0.38, envMapIntensity: 1.0 }),
  }
}
