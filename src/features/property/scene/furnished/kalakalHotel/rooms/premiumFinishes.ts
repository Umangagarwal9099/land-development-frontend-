import { Color, DoubleSide, LinearFilter, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters, type Texture } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { deluxeFinishes } from './finishes'

/*
 * The Premium Room's finishes, read off the client's reference photograph — pale, warm, matt:
 *
 *   floor        wide pale oak boards, satin
 *   walls        warm limewash plaster; the bed wall's centre panel a shade deeper; vertical
 *                fluted light oak either side, with warm LED in every reveal
 *   joinery      light oak, rift-sawn, matt lacquer; polished brass pulls
 *   upholstery   cream bouclé (chair, bench, headboard, bed base); white linen bedding; taupe
 *                cushions and throw
 *   stone        honed cream travertine — the drum table, the planter, the bathroom
 *   metal        polished brass — the pendants, the taps, the lamp necks; black steel window frames
 *
 * One palette a Kit, shared by every premium room. The fabric reliefs are the deluxe palette's
 * own textures, so the two room types share them too.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** Wide pale oak boards, along the canvas x (the room's depth once laid in metres). */
const paleOak: Paint = (g, w, h) => {
  const r = rng(5120)
  const n = 4
  const bh = h / n
  for (let b = 0; b < n; b++) {
    const tone = r() * 16 - 8
    g.fillStyle = `rgb(${[208, 184, 152].map((v) => Math.round(v + tone)).join(',')})`
    g.fillRect(0, b * bh, w, bh)
    for (let i = 0; i < 70; i++) {
      const y = b * bh + r() * bh
      g.strokeStyle = `rgba(${r() < 0.6 ? '150,118,84' : '244,230,208'},${0.04 + r() * 0.09})`
      g.lineWidth = 0.6 + r() * 2
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= w; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 2.5 * r())
      g.stroke()
    }
    // A few soft cathedral figures, as rift-and-crown oak has.
    for (let i = 0; i < 2; i++) {
      const cx = r() * w
      const cy = b * bh + bh * (0.3 + r() * 0.4)
      g.strokeStyle = 'rgba(160,126,92,.10)'
      g.lineWidth = 1.4
      for (let k = 0; k < 5; k++) {
        g.beginPath()
        g.ellipse(cx, cy, 60 + k * 26, bh * (0.12 + k * 0.05), 0, Math.PI * 0.6, Math.PI * 1.4)
        g.stroke()
      }
    }
    g.fillStyle = 'rgba(120,92,64,.45)'
    g.fillRect(0, b * bh, w, 1.4)
    g.fillRect(r() * w, b * bh, 1.4, bh)
  }
}

/** Limewash: cloudy, brushed, a few tones of the same warm beige. */
const limewash = (base: [number, number, number], seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = `rgb(${base.join(',')})`
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.04 + r() * 0.16)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '252,246,236' : '190,176,156'},${0.02 + r() * 0.025})`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  // Brush strokes, crossing, very faint.
  for (let i = 0; i < 500; i++) {
    g.save()
    g.translate(r() * w, r() * h)
    g.rotate((r() - 0.5) * 1.6)
    g.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '170,156,136'},.02)`
    g.fillRect(-60, -3, 120, 6)
    g.restore()
  }
}

/** Fluted light oak: 30 mm half-round flutes, grain along them. One tile is 0.6 m wide. */
const flutedPale: Paint = (g, w, h) => {
  const r = rng(812)
  const n = 20
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#9c8466')
    grad.addColorStop(0.18, '#c7ad8c')
    grad.addColorStop(0.5, '#d9c2a2')
    grad.addColorStop(0.85, '#bba083')
    grad.addColorStop(1, '#8f775a')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
  for (let i = 0; i < 300; i++) {
    g.strokeStyle = `rgba(${r() < 0.6 ? '120,92,62' : '240,226,204'},${0.05 + r() * 0.08})`
    g.lineWidth = 0.5 + r()
    const x = r() * w
    g.beginPath()
    g.moveTo(x, 0)
    for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 1.5, y)
    g.stroke()
  }
}

/** The flutes' relief, for the normal map: a rounded ridge per flute. */
const flutedRelief: Paint = (g, w, h) => {
  const n = 20
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#202020')
    grad.addColorStop(0.5, '#ffffff')
    grad.addColorStop(1, '#202020')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
}

/** Rift oak for the joinery: fine straight grain, very light. */
const riftOak: Paint = (g, w, h) => {
  const r = rng(915)
  g.fillStyle = '#cdb293'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 520; i++) {
    const x = r() * w
    g.strokeStyle = `rgba(${r() < 0.6 ? '140,108,76' : '238,222,198'},${0.04 + r() * 0.08})`
    g.lineWidth = 0.4 + r() * 1.4
    g.beginPath()
    g.moveTo(x, 0)
    for (let y = 0; y <= h; y += 40) g.lineTo(x + Math.sin(y * 0.012 + i) * 2, y)
    g.stroke()
  }
}

/**
 * The canvas over the bed: a large abstract in sand, stone and putty — soft blocks of colour
 * dragged across one another, as the reference's is.
 */
const abstractCanvas: Paint = (g, w, h) => {
  const r = rng(3331)
  g.fillStyle = '#d6c7b0'
  g.fillRect(0, 0, w, h)
  const blocks: [number, number, number, number, string][] = [
    [0.0, 0.0, 1.0, 0.44, 'rgba(214,200,178,.9)'],
    [0.04, 0.40, 0.56, 0.30, 'rgba(176,156,128,.85)'],
    [0.5, 0.36, 0.5, 0.36, 'rgba(200,184,160,.85)'],
    [0.0, 0.66, 0.44, 0.34, 'rgba(150,130,106,.8)'],
    [0.38, 0.70, 0.62, 0.30, 'rgba(206,192,170,.85)'],
    [0.58, 0.05, 0.36, 0.24, 'rgba(188,170,146,.7)'],
    [0.12, 0.08, 0.3, 0.2, 'rgba(228,218,202,.6)'],
  ]
  for (const [x, y, bw, bh, c] of blocks) {
    g.fillStyle = c
    g.fillRect(x * w, y * h, bw * w, bh * h)
  }
  // Dry-brushed over: horizontal drags, flecks and a few hard edges.
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '240,232,218' : '130,112,90'},${0.04 + r() * 0.08})`
    g.fillRect(r() * w, r() * h, 20 + r() * 160, 1 + r() * 4)
  }
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = 'rgba(132,116,96,.35)'
    g.lineWidth = 1.5
    g.beginPath()
    const y = h * (0.38 + i * 0.15 + r() * 0.05)
    g.moveTo(w * r() * 0.2, y)
    g.lineTo(w * (0.6 + r() * 0.4), y + (r() - 0.5) * 10)
    g.stroke()
  }
}

/** The big rug: a cream high-low pile with a faint tonal pattern, mottled like the reference's. */
const textureRug: Paint = (g, w, h) => {
  const r = rng(4402)
  g.fillStyle = '#ddd3c3'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.02 + r() * 0.07)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '242,236,226' : '178,164,144'},.18)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '248,244,236' : '160,146,126'},.12)`
    g.fillRect(r() * w, r() * h, 2.4, 1.2)
  }
  // A worn tonal lattice, barely there.
  g.strokeStyle = 'rgba(176,160,138,.12)'
  g.lineWidth = 3
  for (let x = 0; x < w; x += w / 10) {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x + w / 20, h)
    g.stroke()
  }
  // A plain band all round.
  g.strokeStyle = 'rgba(200,188,170,.5)'
  g.lineWidth = w * 0.03
  g.strokeRect(w * 0.015, h * 0.015, w * 0.97, h * 0.97)
}

/** Large-format cream porcelain in a travertine look, 1200 × 600, for the bathroom. */
const bathTile: Paint = (g, w, h) => {
  const r = rng(6610)
  g.fillStyle = '#e4d9c7'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '248,242,230' : '186,170,146'},${0.05 + r() * 0.1})`
    g.fillRect(r() * w, r() * h, 10 + r() * 90, 0.8 + r() * 2.4)
  }
  for (let i = 0; i < 140; i++) {
    g.fillStyle = 'rgba(176,158,130,.18)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 2 + r() * 8, 1 + r() * 2, 0, 0, Math.PI * 2)
    g.fill()
  }
  g.strokeStyle = 'rgba(170,156,136,.7)'
  g.lineWidth = 2
  g.strokeRect(0, 0, w, h)
  g.beginPath()
  g.moveTo(0, h / 2)
  g.lineTo(w, h / 2)
  g.stroke()
}

/**
 * The garden beyond the glass by day: a pale warm sky, a line of trees, an olive grove and a
 * lawn, softened as if seen through a sheer. Hung on a plane well outside the glass.
 */
const garden: Paint = (g, w, h) => {
  const r = rng(707)
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#d9e2e6')
  sky.addColorStop(0.55, '#f1ebdf')
  sky.addColorStop(0.72, '#efe4cf')
  sky.addColorStop(1, '#b7b28e')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // Distant tree line, then nearer canopies, then the lawn.
  const canopy = (base: number, rMin: number, rMax: number, col: string, n: number) => {
    for (let i = 0; i < n; i++) {
      const x = r() * w
      const rad = rMin + r() * (rMax - rMin)
      g.fillStyle = col
      g.beginPath()
      g.ellipse(x, base - rad * 0.6, rad, rad * 0.8, 0, 0, Math.PI * 2)
      g.fill()
    }
  }
  g.filter = 'blur(3px)'
  canopy(h * 0.64, 6, 16, 'rgba(150,160,126,.5)', 420)
  canopy(h * 0.69, 10, 26, 'rgba(112,126,88,.55)', 260)
  g.fillStyle = '#a7ad7d'
  g.fillRect(0, h * 0.70, w, h * 0.30)
  const lawn = g.createLinearGradient(0, h * 0.7, 0, h)
  lawn.addColorStop(0, 'rgba(255,248,220,.25)')
  lawn.addColorStop(1, 'rgba(80,90,50,.2)')
  g.fillStyle = lawn
  g.fillRect(0, h * 0.7, w, h * 0.3)
  // Two nearer trunks and canopies.
  for (const x of [w * 0.22, w * 0.74]) {
    g.fillStyle = '#6d6553'
    g.fillRect(x - 5, h * 0.38, 10, h * 0.34)
    for (let i = 0; i < 160; i++) {
      const a = r() * Math.PI * 2
      const d = Math.sqrt(r()) * 95
      g.fillStyle = `rgba(${100 + r() * 40},${116 + r() * 34},${80 + r() * 30},.6)`
      g.beginPath()
      g.ellipse(x + Math.cos(a) * d * 1.2, h * 0.3 + Math.sin(a) * d * 0.7, 8 + r() * 12, 6 + r() * 9, 0, 0, Math.PI * 2)
      g.fill()
    }
  }
  g.filter = 'none'
  // Haze.
  g.fillStyle = 'rgba(255,250,238,.28)'
  g.fillRect(0, 0, w, h)
}

/** Olive sprays: slim silvery leaves along fine twigs, on a transparent ground (two variants). */
const oliveAtlas: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const r = rng(99)
  const half = w / 2
  for (let s = 0; s < 2; s++) {
    g.save()
    g.translate(half * s + half / 2, h)
    g.strokeStyle = '#6a5d4a'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(half * 0.05, -h * 0.5, (s ? -1 : 1) * half * 0.06, -h * 0.98)
    g.stroke()
    // Side twigs.
    for (let t = 0; t < 7; t++) {
      const y = -h * (0.12 + t * 0.12)
      const side = t % 2 ? 1 : -1
      g.lineWidth = 1.6
      g.beginPath()
      g.moveTo(0, y)
      g.lineTo(side * half * 0.32, y - h * 0.09)
      g.stroke()
    }
    // Leaves: narrow lances, grey-green above, silver beneath.
    for (let i = 0; i < 110; i++) {
      const t = 0.08 + r() * 0.9
      const y = -h * t
      const x = (r() - 0.5) * half * 0.8 * Math.sin(t * Math.PI) + half * 0.03
      const a = (r() - 0.5) * 2.2 + (x > 0 ? 0.6 : -0.6)
      const len = h * (0.085 + r() * 0.04)
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.fillStyle = r() < 0.65 ? `rgb(${108 + r() * 20},${118 + r() * 18},${86 + r() * 14})` : `rgb(${156 + r() * 20},${164 + r() * 16},${140 + r() * 14})`
      g.beginPath()
      g.moveTo(0, 0)
      g.quadraticCurveTo(len * 0.17, -len * 0.5, 0, -len)
      g.quadraticCurveTo(-len * 0.17, -len * 0.5, 0, 0)
      g.fill()
      g.restore()
    }
    g.restore()
  }
}

/** The bench throw's fringe: a row of tassels on a transparent ground. */
const fringe: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const r = rng(12)
  for (let x = 0; x < w; x += 5) {
    g.strokeStyle = `rgba(${150 + r() * 20},${132 + r() * 18},${112 + r() * 14},1)`
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(x + 2, 0)
    g.lineTo(x + 2 + (r() - 0.5) * 3, h * (0.75 + r() * 0.25))
    g.stroke()
  }
}

export function premiumFinishes(k: Kit, lighting: Lighting) {
  let p = palettes.get(k)
  if (!p) palettes.set(k, (p = make(k, lighting)))
  return p
}
const palettes = new WeakMap<Kit, ReturnType<typeof make>>()

function make(k: Kit, lighting: Lighting) {
  const d = deluxeFinishes(k, lighting)
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const relief = (name: string, w: number, h: number, paint: Paint, mw: number, mh: number) =>
    k.tex.normalPainted(`premium_${name}`, w, h, paint, 1 / mw, 1 / mh)
  /** Fabric on the deluxe palette's own relief maps, in a colour of this room's. */
  const fabric = (color: string, normal: Texture | null, sheen: string, strength: number) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.94, metalness: 0,
      normalMap: normal, normalScale: new Vector2(strength, strength),
      sheen: 1, sheenRoughness: 0.6, sheenColor: new Color(sheen), envMapIntensity: 0.12,
    })
  const boucle = d.cream.normalMap
  const crease = d.bedding.normalMap
  const travertineMap = k.tex.finish('travertine', 1, 1)
  travertineMap.repeat.set(1 / 1.2, 1 / 1.2)
  const olive = k.tex.painted(512, 512, oliveAtlas)
  olive.generateMipmaps = false
  olive.minFilter = LinearFilter
  const fringeMap = k.tex.painted(256, 64, fringe)
  fringeMap.generateMipmaps = false
  fringeMap.minFilter = LinearFilter
  /** A fluted oak panel `width` metres across. */
  const fluteCache = new Map<string, MeshStandardMaterial>()
  const fluted = (width: number) => {
    const key = width.toFixed(3)
    let m = fluteCache.get(key)
    if (!m) {
      const map = k.tex.painted(512, 256, flutedPale)
      map.repeat.set(width / 0.6, 1)
      const nm = k.tex.normalPainted('premium_flutes', 256, 64, flutedRelief, width / 0.6, 1)
      m = std({ map, normalMap: nm, normalScale: new Vector2(1.1, 1.1), roughness: 0.62, envMapIntensity: 0.25 })
      fluteCache.set(key, m)
    }
    return m
  }

  return {
    d,
    /* --- built surfaces --- */
    floor: new MeshPhysicalMaterial({
      map: metric(1024, 512, paleOak, 2.4, 0.95),
      normalMap: relief('oak', 512, 256, paleOak, 2.4, 0.95), normalScale: new Vector2(0.25, 0.25),
      roughness: 0.55, clearcoat: 0.18, clearcoatRoughness: 0.5, envMapIntensity: 0.25,
    }),
    plaster: std({ map: metric(512, 512, limewash([226, 216, 200], 61), 2.2, 2.2), roughness: 0.95 }),
    /** The bed wall's centre panel: the same limewash, a shade deeper and more clouded. */
    panel: std({ map: metric(512, 512, limewash([216, 203, 184], 62), 1.6, 1.6), roughness: 0.96 }),
    ceiling: std({ color: '#ece5d9', roughness: 0.96 }),
    fluted,
    oak: std({ map: metric(512, 512, riftOak, 0.9, 0.9), roughness: 0.6, envMapIntensity: 0.25 }),
    /** The olive's planter: a cream cast stone, softly pitted. */
    stone: std({ color: '#ddd3c3', roughness: 0.9, normalMap: boucle, normalScale: new Vector2(0.35, 0.35) }),
    travertine: std({ map: travertineMap, color: '#f4ece0', roughness: 0.62, envMapIntensity: 0.2 }),
    bathTile: new MeshPhysicalMaterial({ map: metric(1024, 512, bathTile, 1.2, 0.6), roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.25, envMapIntensity: 0.3 }),
    /** The shower floor: the same stone, honed, in a smaller module. */
    showerTile: std({ map: metric(1024, 512, bathTile, 0.6, 0.3), roughness: 0.6 }),

    /* --- metal --- */
    brass: std({ color: '#c49a5c', metalness: 0.95, roughness: 0.26, envMapIntensity: 1.3 }),
    brassSatin: std({ color: '#b48d58', metalness: 0.9, roughness: 0.42, envMapIntensity: 1.0 }),
    frame: std({ color: '#1d1c1a', metalness: 0.5, roughness: 0.45, envMapIntensity: 0.5 }),
    mirror: d.mirror,
    satin: d.satin,

    /* --- soft --- */
    boucle: fabric('#e9e1d4', boucle, '#fffaf0', 0.42),
    boucleDeep: fabric('#ddd3c4', boucle, '#fff6e8', 0.38),
    linen: fabric('#f6f3ee', crease, '#ffffff', 0.35),
    linenWarm: fabric('#ece6dc', crease, '#ffffff', 0.3),
    taupe: fabric('#b3a28d', boucle, '#efe2cf', 0.3),
    taupeDeep: fabric('#9d8a74', boucle, '#e6d6c0', 0.3),
    throwKnit: fabric('#a8957d', boucle, '#eadbc4', 0.9),
    fringe: std({ map: fringeMap, alphaTest: 0.4, side: DoubleSide, roughness: 1 }),
    sheer: new MeshPhysicalMaterial({ color: '#f1ebe0', roughness: 0.95, side: DoubleSide, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new Color('#fff8ec'), emissive: '#fff4e2', emissiveIntensity: 0.18, envMapIntensity: 0.1 }),
    rug: std({ map: k.tex.painted(1024, 1024, textureRug), normalMap: boucle, normalScale: new Vector2(0.5, 0.5), roughness: 1 }),

    /* --- glass and light --- */
    glass: d.glass,
    screen: new MeshPhysicalMaterial({ color: '#d6e2df', roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false }),
    led: glow({ color: '#fff4e0', emissive: '#ffcf96', emissiveIntensity: 2.4, roughness: 0.5, side: DoubleSide }, 0.45),
    shade: glow({ color: '#fbf6ee', emissive: '#ffe2bc', emissiveIntensity: 0.9, roughness: 0.9 }, 0.15),
    tube: glow({ color: '#fff2d8', emissive: '#ffcc88', emissiveIntensity: 3.2, roughness: 0.4 }, 0.4),
    downlight: d.downlight,
    garden: glow({ map: k.tex.painted(1024, 512, garden), emissiveMap: k.tex.painted(1024, 512, garden), emissive: '#ffffff', emissiveIntensity: 1.05, roughness: 1 }, 1.0),
    art: std({ map: k.tex.painted(512, 768, abstractCanvas), normalMap: d.cream.normalMap, normalScale: new Vector2(0.18, 0.18), roughness: 0.92 }),

    /* --- accessories and planting --- */
    ceramic: std({ color: '#e2d8c8', roughness: 0.7, normalMap: boucle, normalScale: new Vector2(0.6, 0.6) }),
    ceramicWhite: std({ color: '#f3efe8', roughness: 0.32 }),
    stoneware: std({ color: '#cbbba3', roughness: 0.75 }),
    olive: std({ map: olive, alphaTest: 0.45, side: DoubleSide, roughness: 0.8, emissive: '#3a4030', emissiveIntensity: 0.45 }),
    bark: std({ color: '#7d705d', roughness: 0.95 }),
    book: std({ color: '#c9bba4', roughness: 0.85 }),
    bookDark: std({ color: '#8c7c67', roughness: 0.85 }),
  }
}

export type PremiumFinishes = ReturnType<typeof make>
