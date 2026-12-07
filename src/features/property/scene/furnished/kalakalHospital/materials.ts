import { DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../kit'
import type { Lighting } from '../shared'
import { rng, type Paint } from '../textures'
import { hotelMaterials } from '../kalakalHotel/materials'

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })
const SANS = (px: number, weight = 700) => `${weight} ${Math.round(px)}px Helvetica, Arial, sans-serif`

/* ---------- interiors seen through the glass ---------- */

/**
 * An empty room seen through a window, on the master plan: bare walls, a plain ceiling with a
 * light panel and its glow down the wall, the floor; nothing in it. `panels` light panels across
 * the width, `deep` how far the back wall is (a darker floor band and a softer wash).
 */
const empty = (seed: number, panels: number, deep: boolean): Paint => (g, w, h) => {
  const r = rng(seed)
  const wall = g.createLinearGradient(0, 0, 0, h)
  wall.addColorStop(0, deep ? '#d2d1cc' : '#e2e1dc')
  wall.addColorStop(1, deep ? '#bebdb7' : '#d0cec7')
  g.fillStyle = wall
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#efeeea'
  g.fillRect(0, 0, w, h * 0.1)
  for (let i = 0; i < panels; i++) {
    const x = ((i + 0.5) / panels) * w
    const pw = (w / panels) * 0.4
    g.fillStyle = '#ffffff'
    g.fillRect(x - pw / 2, h * 0.035, pw, h * 0.03)
    const glow = g.createRadialGradient(x, h * 0.12, 2, x, h * 0.12, h * (deep ? 0.35 : 0.45))
    glow.addColorStop(0, `rgba(255,248,234,${0.3 + r() * 0.15})`)
    glow.addColorStop(1, 'rgba(255,248,234,0)')
    g.fillStyle = glow
    g.fillRect(x - h * 0.5, 0, h, h * 0.6)
  }
  g.fillStyle = deep ? '#a9a8a2' : '#b9b8b2'
  g.fillRect(0, h * 0.82, w, h * 0.18)
  // The room's corners, a little shadowed.
  for (const [x0, dir] of [[0, 1], [w, -1]] as const) {
    const sh = g.createLinearGradient(x0, 0, x0 + dir * 30, 0)
    sh.addColorStop(0, 'rgba(60,60,58,.25)')
    sh.addColorStop(1, 'rgba(60,60,58,0)')
    g.fillStyle = sh
    g.fillRect(Math.min(x0, x0 + dir * 30), 0, 30, h)
  }
}

/* ---------- signs and paving ---------- */

/** The wayfinding panel on the monolith at the gate: deep navy, warm white rows with brass rules and arrows. */
const directory: Paint = (g, w, h) => {
  g.fillStyle = '#1e2b42'
  g.fillRect(0, 0, w, h)
  const rows: [string, string][] = [
    ['MAIN ENTRANCE', '→'],
    ['JUNIOR SCHOOL', '↑'],
    ['ADMISSIONS', '→'],
    ['STUDENT DROP-OFF', '→'],
    ['PARKING', '←'],
  ]
  rows.forEach(([text, arrow], i) => {
    const y = h * (0.13 + i * 0.18)
    g.fillStyle = 'rgba(201,169,110,.45)'
    g.fillRect(w * 0.06, y + h * 0.07, w * 0.88, 2)
    g.fillStyle = '#f4efe6'
    g.font = SANS(h * 0.062, 600)
    g.textAlign = 'left'
    g.textBaseline = 'middle'
    g.fillText(text, w * 0.08, y)
    g.fillStyle = '#c9a96e'
    g.font = SANS(h * 0.085)
    g.textAlign = 'right'
    g.fillText(arrow, w * 0.92, y)
  })
}

/**
 * The school's crest, filling its shield's box: a deep navy field inside a brass border, an open
 * book in warm white under a brass star, and a laurel of two sprays under it. The shield's
 * outline is the geometry's (see building.ts crest), drawn here only for the border.
 */
const crest: Paint = (g, w, h) => {
  g.fillStyle = '#c4a46a'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1e2b42'
  g.beginPath()
  shieldPath(g, w * 0.5, h * 0.045, w * 0.86, h * 0.91)
  g.fill()
  const star = (cx: number, cy: number, r: number) => {
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rr = i % 2 ? r * 0.42 : r
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
    }
    g.closePath()
    g.fill()
  }
  g.fillStyle = '#d9bd84'
  star(w * 0.5, h * 0.24, w * 0.1)
  // The open book: two pages curving from the spine.
  g.fillStyle = '#f4efe6'
  for (const s of [-1, 1]) {
    g.beginPath()
    g.moveTo(w * 0.5, h * 0.58)
    g.quadraticCurveTo(w * (0.5 + s * 0.12), h * 0.5, w * (0.5 + s * 0.27), h * 0.53)
    g.lineTo(w * (0.5 + s * 0.27), h * 0.42)
    g.quadraticCurveTo(w * (0.5 + s * 0.12), h * 0.39, w * 0.5, h * 0.47)
    g.closePath()
    g.fill()
  }
  g.strokeStyle = '#1e2b42'
  g.lineWidth = Math.max(1, w * 0.008)
  for (const s of [-1, 1])
    for (let i = 1; i <= 3; i++) {
      g.beginPath()
      g.moveTo(w * (0.5 + s * 0.04), h * (0.47 + i * 0.022))
      g.quadraticCurveTo(w * (0.5 + s * 0.13), h * (0.42 + i * 0.022), w * (0.5 + s * 0.23), h * (0.44 + i * 0.022))
      g.stroke()
    }
  // The laurel: leaves along two rising arcs under the book.
  g.fillStyle = '#c9a96e'
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const t = i / 6
      g.save()
      g.translate(w * (0.5 + s * (0.06 + t * 0.2)), h * (0.78 - t * 0.12 - t * t * 0.06))
      g.rotate(s * (0.5 + t * 0.6))
      g.beginPath()
      g.ellipse(0, 0, w * 0.035, w * 0.014, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
}

/** Anything a heater shield can be traced on: a canvas, or a three.js Shape. */
interface Tracer {
  moveTo(x: number, y: number): unknown
  lineTo(x: number, y: number): unknown
  quadraticCurveTo(a: number, b: number, c: number, d: number): unknown
}

/** A heater shield: its straight top from (cx − w/2, y) to (cx + w/2, y), its point at y + h. */
export function shieldPath(g: Tracer, cx: number, y: number, w: number, h: number) {
  g.moveTo(cx - w / 2, y)
  g.lineTo(cx + w / 2, y)
  g.lineTo(cx + w / 2, y + h * 0.45)
  g.quadraticCurveTo(cx + w / 2, y + h * 0.85, cx, y + h)
  g.quadraticCurveTo(cx - w / 2, y + h * 0.85, cx - w / 2, y + h * 0.45)
  g.lineTo(cx - w / 2, y)
}

/** The basement ramp's sign: white on blue. */
const basementSign: Paint = (g, w, h) => {
  g.fillStyle = '#1d4f91'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ffffff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = SANS(h * 0.5, 800)
  g.fillText('P', h * 0.5, h * 0.52)
  g.font = SANS(h * 0.28)
  g.textAlign = 'left'
  g.fillText('BASEMENT PARKING  ·  2.4 m', h * 1.0, h * 0.52)
}

/** Tactile warning paving at the kerbs: yellow, a grid of domes. */
const tactile: Paint = (g, w, h) => {
  g.fillStyle = '#e1b324'
  g.fillRect(0, 0, w, h)
  const n = 6
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = ((i + 0.5) / n) * w
      const y = ((j + 0.5) / n) * h
      const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, w / n / 3)
      gr.addColorStop(0, '#f6d86a')
      gr.addColorStop(1, '#b88d12')
      g.fillStyle = gr
      g.beginPath()
      g.arc(x, y, w / n / 3, 0, 7)
      g.fill()
    }
  g.fillStyle = 'rgba(0,0,0,.25)'
  g.fillRect(0, 0, w, 2)
  g.fillRect(0, 0, 2, h)
}

/* ---------- materials ---------- */

/**
 * The school's finishes: the hotel's palette (itself the mall's: paving, asphalt, planting, lamps,
 * the GRC and composite), warmed to an ivory white, with charcoal-bronze window frames, neutral
 * grey solar glass, warm timber at the entrance, and the school's colours on its signs: deep navy
 * and brushed brass. The empty rooms painted behind the glass on the master plan.
 */
export function hospitalMaterials(k: Kit, lighting: Lighting) {
  const base = hotelMaterials(k, lighting)
  const tex = (w: number, h: number, paint: Paint) => k.tex.painted(w, h, paint)
  const glowing = (w: number, h: number, paint: Paint, intensity: number, dayFactor: number) => {
    const map = tex(w, h, paint)
    return lighting.glow(std({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: intensity, roughness: 0.9 }), dayFactor)
  }
  const roomMat = glowing(512, 512, empty(1201, 1, false), 0.5, 0.12)
  // One room bay per repeat, each lit (or not) on its own.
  roomMat.vertexColors = true
  const tactileMap = tex(256, 256, tactile)
  tactileMap.repeat.set(1 / 0.3, 1 / 0.3)

  return {
    ...base,
    /** The cladding: GRC panels in a warm ivory white, the frame round the main block and the tower's walls. */
    wall: (() => {
      const m = base.grc.clone()
      m.color.set('#f4efe5')
      return m
    })(),
    /** The bands, fascias and canopy edges' composite, ivory to match. */
    band: std({ color: '#efeae0', metalness: 0.12, roughness: 0.36 }),
    /**
     * The curtain walls: neutral grey solar-control glass with a faint green cast, reflective by
     * day, the lit floors showing through at dusk. Each pane carries its own slight tint.
     */
    curtainGlass: new MeshPhysicalMaterial({ color: '#56676b', metalness: 0.2, roughness: 0.035, ior: 1.52, specularIntensity: 1, transparent: true, opacity: 0.72, depthWrite: false, vertexColors: true }),
    /** Spandrel glass at the floor lines: the same glass, opaque, backed dark. */
    spandrel: new MeshPhysicalMaterial({ color: '#2f383c', metalness: 0.25, roughness: 0.06, ior: 1.52, specularIntensity: 1 }),
    /** The punched and ribbon windows' glass: clearer, a cool reflection. */
    windowGlass: new MeshPhysicalMaterial({ color: '#5f6f73', metalness: 0.1, roughness: 0.03, ior: 1.52, specularIntensity: 1, transparent: true, opacity: 0.55, depthWrite: false }),
    /** Charcoal-bronze anodised mullions, transoms, window frames and their surrounds. */
    silver: std({ color: '#3d3a36', metalness: 0.6, roughness: 0.42 }),
    /** Warm timber: the entrance portal's cladding and the porte-cochère's soffit, mapped in metres. */
    timber: base.surface('teak', 1, 1),
    /** The school's navy: the name band's panel, the name board, the drop-off canopy's stripe. */
    navy: std({ color: '#1f2b40', metalness: 0.35, roughness: 0.4 }),
    /** Brushed brass trim. */
    brass: std({ color: '#b8965c', metalness: 0.85, roughness: 0.32 }),
    /** The crest's face, softly lit at night. */
    crest: glowing(512, 512, crest, 0.25, 0.05),
    /** Empty rooms painted behind the glass on the master plan: window bays, open floors, ground-floor halls. */
    room: roomMat,
    deep: glowing(1024, 512, empty(1213, 8, true), 0.4, 0.12),
    hall: glowing(2048, 512, empty(1223, 18, false), 0.6, 0.2),
    directory: glowing(512, 768, directory, 0.7, 0.25),
    basementSign: glowing(1024, 128, basementSign, 0.8, 0.3),
    /** Louvres to the plant rooms and the generator enclosures. */
    louvre: std({ color: '#8d9297', metalness: 0.55, roughness: 0.45 }),
    tactile: std({ map: tactileMap, roughness: 0.7 }),
    /** Expanded vermiculite cool-roof coating over the membrane, a little dirtied. */
    roofDeck: std({ color: '#a4a39d', roughness: 0.95 }),
    /** Glass balustrade on the podium garden's edge. */
    balustrade: new MeshPhysicalMaterial({ color: '#dfeeea', roughness: 0.02, transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide }),
  }
}

export type HospitalMaterials = ReturnType<typeof hospitalMaterials>
