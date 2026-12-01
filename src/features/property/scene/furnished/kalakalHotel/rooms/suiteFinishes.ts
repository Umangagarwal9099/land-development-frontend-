import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters, type Texture } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { luxuryFinishes } from './luxuryFinishes'

/*
 * The Luxury Suite without Jacuzzi's finishes, read off the client's reference photograph —
 * cream, blue-grey and soft gold, lit by daylight off the sea:
 *
 *   floor      cream marble in large slabs, honed with a quiet polish
 *   walls      warm cream plaster, quiet panel mouldings, a deep plain cornice
 *   alcove     blue-grey velvet in deep vertical channels, inside a cream arch with a gold reveal
 *   joinery    cream lacquer, reeded to the night cabinets, with slim gold pulls
 *   gold       soft brushed gold: pulls, legs, the arch reveal, the pendants and the chandelier
 *   fabric     cream bouclé (sofa, bench, bed), white linen bedding, blue-grey velvet (chair,
 *              cushions, throw, drapes)
 *   rug        a large blue-and-cream traditional rug, worn soft
 *   bathroom   the same cream marble, book-matched on the walls, with gold fittings
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** Cream marble in big slabs: a soft ground, drifting grey-gold veins, a feathered edge. */
const creamMarble: Paint = (g, w, h) => {
  const r = rng(8812)
  const base = g.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#f0e9dd')
  base.addColorStop(0.5, '#e8e0d2')
  base.addColorStop(1, '#ded5c6')
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 80; i++) {
    const x = r() * w
    const y = r() * h
    const rad = h * (0.08 + r() * 0.26)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '255,252,246' : '196,186,170'},.16)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  const vein = (x0: number, y0: number, width: number, colour: string, steps: number) => {
    g.strokeStyle = colour
    g.lineWidth = width
    g.lineCap = 'round'
    g.beginPath()
    let x = x0
    let y = y0
    g.moveTo(x, y)
    for (let i = 0; i < steps; i++) {
      const nx = x + w * (0.06 + r() * 0.1)
      const ny = y + h * (0.04 + r() * 0.12) * (r() < 0.3 ? -1 : 1)
      g.quadraticCurveTo(x + (nx - x) * 0.4 + (r() - 0.5) * 50, y + (ny - y) * 0.7, nx, ny)
      x = nx
      y = ny
    }
    g.stroke()
  }
  for (let i = 0; i < 7; i++) {
    const x0 = -w * 0.2 + r() * w * 1.1
    const y0 = -h * 0.2 + r() * h
    vein(x0, y0, 14 + r() * 16, 'rgba(168,156,136,.07)', 10)
    vein(x0 + 3, y0 + 2, 2.4 + r() * 3, 'rgba(146,132,110,.22)', 10)
    for (let b = 0; b < 2; b++) vein(x0 + r() * w * 0.3, y0 + r() * h * 0.3, 1 + r() * 1.4, 'rgba(150,138,116,.18)', 7)
  }
  // The slab joint, so a floor of big pieces reads as laid rather than poured.
  g.strokeStyle = 'rgba(176,166,150,.5)'
  g.lineWidth = 2
  g.strokeRect(0, 0, w, h)
}

/** Warm cream plaster, a touch brighter towards the cornice. */
const creamPlaster: Paint = (g, w, h) => {
  const r = rng(5521)
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#f3ece0')
  grad.addColorStop(0.45, '#ebe3d6')
  grad.addColorStop(1, '#ded5c6')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,250,242' : '178,166,150'},.03)`
    g.fillRect(r() * w, r() * h, 3 + r() * 7, 3 + r() * 7)
  }
}

/** Reeded cream lacquer: half-round reeds at 28 mm, for the night cabinets. */
const reeded: Paint = (g, w, h) => {
  const n = 22
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#d8cfbf')
    grad.addColorStop(0.22, '#efe8dc')
    grad.addColorStop(0.5, '#f6f0e6')
    grad.addColorStop(0.82, '#e4dccd')
    grad.addColorStop(1, '#cfc5b4')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
}
const reededRelief: Paint = (g, w, h) => {
  const n = 22
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#1c1c1c')
    grad.addColorStop(0.5, '#ffffff')
    grad.addColorStop(1, '#1c1c1c')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
}

/** The blue-and-cream rug: a dense traditional field, a long medallion, a wide border, worn soft. */
const blueRug: Paint = (g, w, h) => {
  const r = rng(3310)
  const CREAM = '#e4dbc9'
  const BLUE = ['rgba(104,124,146,', 'rgba(84,104,126,', 'rgba(138,156,174,']
  const SAND = 'rgba(176,160,134,'
  g.fillStyle = CREAM
  g.fillRect(0, 0, w, h)
  const bloom = (x: number, y: number, s: number, c: string) => {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      g.fillStyle = c + '.65)'
      g.beginPath()
      g.ellipse(x + Math.cos(a) * s * 0.52, y + Math.sin(a) * s * 0.52, s * 0.4, s * 0.19, a, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = SAND + '.6)'
    g.beginPath()
    g.arc(x, y, s * 0.24, 0, Math.PI * 2)
    g.fill()
  }
  const B = w * 0.13
  g.save()
  g.beginPath()
  g.rect(B, B, w - 2 * B, h - 2 * B)
  g.clip()
  // The field: scrolling vines with blooms and small leaves, all over.
  const step = 30
  for (let y = B - step; y < h; y += step)
    for (let x = B - step + ((y / step) % 2) * (step / 2); x < w; x += step) {
      g.strokeStyle = BLUE[1] + '.45)'
      g.lineWidth = 1.8
      g.beginPath()
      g.moveTo(x, y)
      g.bezierCurveTo(x + 10, y - 12, x + 20, y + 14, x + step, y + 4)
      g.stroke()
      if (r() < 0.5) bloom(x, y, 8 + r() * 4, BLUE[Math.floor(r() * 3)])
      g.fillStyle = SAND + '.4)'
      g.beginPath()
      g.ellipse(x + 11, y - 7, 6, 2.4, 0.5, 0, Math.PI * 2)
      g.fill()
    }
  // A long lobed medallion down the middle, with pendants at each end.
  const cx = w / 2
  const cy = h / 2
  const lobed = (rx: number, ry: number, fill: string) => {
    g.fillStyle = fill
    g.beginPath()
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2
      const m = 1 + 0.09 * Math.max(0, Math.cos(a * 14))
      g.lineTo(cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m)
    }
    g.fill()
  }
  lobed(w * 0.22, h * 0.26, 'rgba(96,116,140,.5)')
  lobed(w * 0.19, h * 0.23, CREAM)
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2
    bloom(cx + Math.cos(a) * w * 0.145, cy + Math.sin(a) * h * 0.175, 8, BLUE[k % 3])
  }
  lobed(w * 0.07, h * 0.085, 'rgba(96,116,140,.45)')
  bloom(cx, cy, 20, BLUE[1])
  g.restore()
  // Borders: a guard, a wide main border on blue, a guard.
  const band = (inset: number, width: number, fill: string) => {
    g.fillStyle = fill
    g.fillRect(inset, inset, w - 2 * inset, width)
    g.fillRect(inset, h - inset - width, w - 2 * inset, width)
    g.fillRect(inset, inset, width, h - 2 * inset)
    g.fillRect(w - inset - width, inset, width, h - 2 * inset)
  }
  band(0, w * 0.014, '#d6ccb8')
  band(w * 0.014, w * 0.018, 'rgba(90,110,134,.9)')
  band(w * 0.032, w * 0.075, 'rgba(118,138,160,.8)')
  band(w * 0.107, w * 0.018, 'rgba(90,110,134,.9)')
  const along = (pos: number, horiz: boolean) => {
    for (let t = w * 0.05; t < (horiz ? w : h) - w * 0.05; t += 28) bloom(horiz ? t : pos, horiz ? pos : t, 9, 'rgba(226,218,200,')
  }
  along(w * 0.069, true)
  along(h - w * 0.069, true)
  along(w * 0.069, false)
  along(w - w * 0.069, false)
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '248,243,232' : '112,124,138'},.05)`
    g.fillRect(r() * w, r() * h, 2.2, 1.1)
  }
}

export function suiteFinishes(k: Kit, lighting: Lighting) {
  let p = palettes.get(k)
  if (!p) palettes.set(k, (p = make(k, lighting)))
  return p
}
const palettes = new WeakMap<Kit, ReturnType<typeof make>>()

function make(k: Kit, lighting: Lighting) {
  const lx = luxuryFinishes(k, lighting)
  const d = lx.d
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const boucle = d.cream.normalMap
  const velvet = (color: string, normal: Texture | null = boucle, s = 0.16) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.84, normalMap: normal, normalScale: new Vector2(s, s),
      sheen: 1, sheenRoughness: 0.42, sheenColor: new Color('#fff8ec'), envMapIntensity: 0.14,
    })

  return {
    lx,
    d,
    floor: new MeshPhysicalMaterial({
      map: metric(1024, 1024, creamMarble, 1.6, 1.6),
      normalMap: k.tex.normalPainted('suite_marble', 512, 512, creamMarble, 1 / 1.6, 1 / 1.6), normalScale: new Vector2(0.12, 0.12),
      roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 0.75,
    }),
    marble: new MeshPhysicalMaterial({
      map: metric(1024, 1024, creamMarble, 1.2, 1.2), roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.1, envMapIntensity: 0.8,
    }),
    wall: std({ map: metric(256, 512, creamPlaster, 2.4, 3.3), roughness: 0.9 }),
    moulding: std({ color: '#f3ece1', roughness: 0.6, envMapIntensity: 0.3 }),
    ceiling: std({ color: '#f4eee4', roughness: 0.92 }),
    ceilingFace: std({ color: '#f4eee4', roughness: 0.92, side: DoubleSide }),
    /** Soft brushed gold — pulls, legs, the arch reveal, the light fittings. */
    gold: std({ color: '#c9a768', metalness: 0.7, roughness: 0.3, roughnessMap: d.bronze.roughnessMap, envMapIntensity: 1.45 }),
    goldDeep: std({ color: '#a8863f', metalness: 0.65, roughness: 0.42, envMapIntensity: 1.1 }),
    /** Satin silver framing, matched to the hotel's exterior curtain wall. */
    silver: std({ color: '#b9c3c8', metalness: 0.72, roughness: 0.28, envMapIntensity: 0.85 }),
    reeded: std({
      map: metric(512, 256, reeded, 0.62, 0.62),
      normalMap: k.tex.normalPainted('suite_reed', 256, 64, reededRelief, 1 / 0.62, 1 / 0.62), normalScale: new Vector2(1.0, 1.0),
      roughness: 0.42, envMapIntensity: 0.4,
    }),
    lacquer: new MeshPhysicalMaterial({ color: '#efe8da', roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.26, envMapIntensity: 0.4 }),

    /** The alcove's blue-grey velvet, and the room's other blue pieces. */
    blue: velvet('#a8b8c9', boucle, 0.1),
    blueDeep: velvet('#8c9db1'),
    blueChair: velvet('#93a4b8'),
    boucle: velvet('#e9e1d2', boucle, 0.34),
    boucleDeep: velvet('#ddd3c2', boucle, 0.32),
    linen: new MeshPhysicalMaterial({ color: '#f6f2ea', roughness: 0.66, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.34, sheenColor: new Color('#ffffff'), envMapIntensity: 0.16, side: DoubleSide }),
    linenWarm: new MeshPhysicalMaterial({ color: '#ece5d8', roughness: 0.6, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.34, sheenColor: new Color('#fff6e8'), envMapIntensity: 0.18, side: DoubleSide }),
    throw: new MeshPhysicalMaterial({ color: '#9db0c6', roughness: 0.9, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.55, 0.55), sheen: 1, sheenRoughness: 0.5, sheenColor: new Color('#cfdae6'), envMapIntensity: 0.1, side: DoubleSide }),
    drape: new MeshPhysicalMaterial({ color: '#8b9cb0', roughness: 0.72, side: DoubleSide, normalMap: d.bedding.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.4, sheenColor: new Color('#d4dfea'), envMapIntensity: 0.16 }),
    sheer: lx.p.sheer,
    rug: std({ map: k.tex.painted(2048, 1536, blueRug), normalMap: boucle, normalScale: new Vector2(0.32, 0.32), roughness: 1 }),
    glass: d.glass,
    screen: new MeshPhysicalMaterial({ color: '#d4e2e0', roughness: 0.04, transparent: true, opacity: 0.15, depthWrite: false }),
    contact: lx.contact,

    crystal: lx.crystal,
    bulb: lx.bulb,
    led: lx.led,
    downlight: d.downlight,
    porcelain: lx.porcelain,
    chrome: std({ color: '#cfc6b6', metalness: 0.55, roughness: 0.3, envMapIntensity: 0.9 }),
    petal: std({ color: '#f4efe6', roughness: 0.9, side: DoubleSide }),
    leaf: lx.p.olive,
    bark: lx.p.bark,
    book: d.book,
  }
}

export type SuiteFinishes = ReturnType<typeof make>
