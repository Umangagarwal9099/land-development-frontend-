import { MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../kit'
import type { Lighting } from '../shared'
import { rng, type Paint } from '../textures'
import { hotelMaterials } from '../kalakalHotel/materials'

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/* ---------- painted surfaces ---------- */

/**
 * Half a metre across by two up of thermally modified pine, the screen's slats: tight straight
 * grain running the length, the odd knot and darker latewood streaks. Each slat is tinted on its
 * own (vertex colour), so no two read alike.
 */
const thermowood: Paint = (g, w, h) => {
  const r = rng(907)
  g.fillStyle = '#b07a48'
  g.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 1 + r() * 2) {
    const dark = r() < 0.45
    g.fillStyle = dark ? `rgba(110,66,34,${0.12 + r() * 0.22})` : `rgba(214,160,110,${0.08 + r() * 0.16})`
    // Grain lines wander a little along the board.
    let gx = x
    for (let y = 0; y < h; y += 8) {
      gx += (r() - 0.5) * 0.6
      g.fillRect(gx, y, dark ? 1.4 : 1, 8)
    }
  }
  for (let k = 0; k < 3; k++) {
    const x = r() * w
    const y = r() * h
    const gr = g.createRadialGradient(x, y, 0, x, y, 7)
    gr.addColorStop(0, 'rgba(70,40,20,.75)')
    gr.addColorStop(1, 'rgba(70,40,20,0)')
    g.fillStyle = gr
    g.beginPath()
    g.ellipse(x, y, 6, 14, 0, 0, 7)
    g.fill()
  }
  // Weathering: a slightly greyer, drier tone in patches.
  for (let k = 0; k < 20; k++) {
    g.fillStyle = `rgba(150,130,110,${0.04 + r() * 0.05})`
    g.fillRect(r() * w, r() * h, 8 + r() * 30, 40 + r() * 160)
  }
}

/** A neutral, unlit shell behind the screen; no parking markings or interior fit-out are shown. */
const deck: Paint = (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#565857')
  bg.addColorStop(1, '#3f4140')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
}

/** Shop fascia lightboxes: white names on charcoal, one shop per part of the canvas. */
export const SHOP_NAMES = ['CAFÉ BREW'] as const
const fascia: Paint = (g, w, h) => {
  g.fillStyle = '#1d1f22'
  g.fillRect(0, 0, w, h)
  const cw = w / SHOP_NAMES.length
  g.fillStyle = '#ffffff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 ${Math.round(h * 0.5)}px Manrope Variable, Helvetica, Arial, sans-serif`
  SHOP_NAMES.forEach((n, i) => g.fillText(n, cw * (i + 0.5), h * 0.54, cw * 0.86))
}

/** The lobby's directory board: levels and what is on them. */
const directory: Paint = (g, w, h) => {
  g.fillStyle = '#16181b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ffffff'
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  const rows = [['4', 'FOOD COURT'], ['3', 'COMPANY A'], ['2', 'OFFICES'], ['1', 'OFFICES'], ['G', 'LOBBY']]
  rows.forEach(([lv, what], i) => {
    const y = h * (0.1 + i * 0.18)
    g.font = `800 ${Math.round(h * 0.11)}px Helvetica, Arial, sans-serif`
    g.fillStyle = '#e1b12c'
    g.fillText(lv, w * 0.1, y)
    g.font = `600 ${Math.round(h * 0.08)}px Helvetica, Arial, sans-serif`
    g.fillStyle = '#ffffff'
    g.fillText(what, w * 0.32, y)
  })
}

/* ---------- materials ---------- */

/**
 * Plot A-01's existing exterior palette, plus the timber screen, the panels, the black of the drum
 * and a neutral empty shell behind the slats.
 */
export function a01Materials(k: Kit, lighting: Lighting) {
  const base = hotelMaterials(k, lighting)
  const tex = (w: number, h: number, paint: Paint) => k.tex.painted(w, h, paint)

  const wood = tex(256, 1024, thermowood)
  // UVs are in metres; the painted board is half a metre across and two long.
  wood.repeat.set(2, 0.5)
  const deckMap = tex(2048, 512, deck)
  deckMap.repeat.set(1 / 7.5, 1)
  const render = base.grc.clone()
  render.color.set('#e8d9bd')

  return {
    ...base,
    /** The screen's slats: thermowood, oiled, each slat tinted on its own. */
    slat: std({ map: wood, normalMap: k.tex.normalPainted('a01_wood', 256, 1024, thermowood, 2, 0.5), normalScale: new Vector2(0.35, 0.35), vertexColors: true, roughness: 0.72 }),
    /** Charcoal aluminium composite: the ground floor's fascia and piers, rails and corner fins. */
    charcoal: std({ color: '#2d2f32', metalness: 0.35, roughness: 0.42 }),
    /** Mid-grey composite infill panels among the slats, and the lift core. */
    greyPanel: std({ color: '#7f8387', metalness: 0.3, roughness: 0.45 }),
    /** The drum's crown and returns: deep black composite with a satin sheen. */
    black: std({ color: '#121315', metalness: 0.3, roughness: 0.36 }),
    /** Exposed concrete slab edges, a little weathered. */
    slabEdge: std({ color: '#a9a7a2', roughness: 0.88 }),
    /** Cream render on the stair tower. */
    render,
    /** Neutral unlit building shell behind the screen; the floor plan carries the proposed uses. */
    deck: std({ map: deckMap, roughness: 0.95 }),
    /** The ramp's LED strip and the lobby's backlit boards. */
    fascia: lighting.glow(std({ map: tex(2048, 128, fascia), emissive: '#ffffff', emissiveMap: tex(2048, 128, fascia), emissiveIntensity: 0.9, roughness: 0.4 }), 0.15),
    directory: lighting.glow(std({ map: tex(256, 512, directory), emissive: '#ffffff', emissiveMap: tex(256, 512, directory), emissiveIntensity: 0.8, roughness: 0.4 }), 0.3),
    /** Lobby floor: honed light terrazzo. */
    terrazzo: std({ color: '#d7d3cb', roughness: 0.3, metalness: 0.03 }),
    /** The ramp's deck: power-floated concrete with a green-grey sealer. */
    rampDeck: std({ color: '#8e958f', roughness: 0.7 }),
  }
}

export type A01Materials = ReturnType<typeof a01Materials>
