import { Color, DoubleSide, LinearFilter, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters, type Texture } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'

/*
 * The Deluxe Room's finishes — one palette, built once and shared by every deluxe room in the
 * hotel, so the six rooms cost one set of materials and one set of textures between them.
 *
 * The schedule, read off the client's reference photograph:
 *
 *   floor        wide-plank warm oak, laid down the length of the room
 *   walls        warm off-white polished plaster; fluted walnut behind the bed; a warm stone
 *                panel behind the television
 *   joinery      dark walnut with bronze reveals; fluted oak to the wardrobe
 *   upholstery   cream bouclé to the sofa, the chairs and the headboard; stone linen bedding
 *                under a bronze throw
 *   curtains     heavy taupe drapes over a sheer
 *   bathroom     book-matched warm marble, walnut vanity, dark bronze fittings
 *   light        warm LED in every cove, under the bed plinth, the joinery and the shelves, with
 *                a fibre-optic star panel in the middle of the ceiling tray
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** A finish given the relief of its own grain or flutes. */
const withRelief = (m: MeshStandardMaterial, normal: Texture, strength: number) => {
  m.normalMap = normal
  m.normalScale = new Vector2(strength, strength)
  return m
}

/* ---------- painted surfaces ---------- */

/** The star panel at the middle of the ceiling tray: a deep warm-grey field of fibre-optic points. */
const starPanel: Paint = (g, w, h) => {
  const r = rng(4411)
  const bg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.62)
  bg.addColorStop(0, '#3b332b')
  bg.addColorStop(1, '#241f1b')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 1400; i++) {
    const x = r() * w
    const y = r() * h
    const s = 0.5 + r() * 1.6
    const a = 0.25 + r() * 0.75
    const halo = g.createRadialGradient(x, y, 0, x, y, s * 3.6)
    halo.addColorStop(0, `rgba(255,243,222,${a})`)
    halo.addColorStop(1, 'rgba(255,243,222,0)')
    g.fillStyle = halo
    g.beginPath()
    g.arc(x, y, s * 3.6, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = `rgba(255,250,238,${Math.min(1, a + 0.2)})`
    g.beginPath()
    g.arc(x, y, s * 0.5, 0, Math.PI * 2)
    g.fill()
  }
}

/**
 * The city at night beyond the glass: a dark horizon, towers in silhouette with lit windows, and
 * the glow of the streets below. Painted once and hung on a plane just outside the window.
 */
const cityNight: Paint = (g, w, h) => {
  const r = rng(7731)
  // The horizon sits low: most of the window is night sky, as it is in the reference.
  const HZ = 0.74
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#05080d')
  sky.addColorStop(0.45, '#0a1018')
  sky.addColorStop(HZ - 0.10, '#1b2029')
  sky.addColorStop(HZ, '#3b3225')
  sky.addColorStop(1, '#0d0f12')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // Three bands of towers, each nearer, darker and taller, with small lit windows.
  const bands: [string, number, number, number, number][] = [
    ['#2a3340', 0.055, 0.14, 26, 0.18],
    ['#161d27', 0.085, 0.21, 34, 0.34],
    ['#0a0e14', 0.11, 0.28, 46, 0.5],
  ]
  bands.forEach(([tint, minH, maxH, maxW, lit], band) => {
    let x = -30
    while (x < w) {
      const bw = 12 + r() * maxW
      const bh = h * (minH + r() * (maxH - minH))
      const top = h * HZ - bh
      g.fillStyle = tint
      g.fillRect(x, top, bw, bh + h * 0.04)
      const cols = Math.max(1, Math.floor(bw / 7))
      const rows = Math.max(2, Math.floor(bh / 9))
      for (let c = 0; c < cols; c++)
        for (let q = 0; q < rows; q++) {
          if (r() > lit) continue
          g.fillStyle = r() > 0.84 ? 'rgba(186,214,255,.8)' : `rgba(255,206,142,${0.35 + r() * 0.55})`
          g.fillRect(x + 2.5 + c * 7, top + 4 + q * 9, 3, 4)
        }
      // A red beacon on the taller ones.
      if (band === 2 && bh > h * 0.22) {
        g.fillStyle = 'rgba(255,90,70,.85)'
        g.fillRect(x + bw / 2 - 1.5, top - 3, 3, 3)
      }
      x += bw + 3 + r() * 8
    }
  })
  // The glow of the streets below the skyline, and scattered lights in it.
  const glow = g.createLinearGradient(0, h * (HZ - 0.06), 0, h)
  glow.addColorStop(0, 'rgba(255,168,88,0)')
  glow.addColorStop(0.35, 'rgba(255,158,78,.34)')
  glow.addColorStop(1, 'rgba(255,140,60,.08)')
  g.fillStyle = glow
  g.fillRect(0, h * (HZ - 0.06), w, h * (1 - HZ + 0.06))
  for (let i = 0; i < 420; i++) {
    const x = r() * w
    const y = h * (HZ + 0.01 + r() * 0.24)
    g.fillStyle = `rgba(255,${(190 + r() * 55) | 0},${(120 + r() * 60) | 0},${0.25 + r() * 0.6})`
    g.fillRect(x, y, 1.6 + r() * 3, 1.4)
  }
}

/**
 * Wide-plank oak, laid down the length of the room: boards run along the canvas's x, which is the
 * room's depth once the floor's UVs are read in metres, so the boards run away from the door the
 * way they do in the reference — not across it, which a plank finish drawn the other way gives.
 */
const oakBoards: Paint = (g, w, h) => {
  const r = rng(4019)
  const n = 5
  const bh = h / n
  for (let b = 0; b < n; b++) {
    const tone = r() * 22 - 11
    g.fillStyle = `rgb(${[162, 124, 87].map((v) => Math.max(0, Math.min(255, v + tone))).join(',')})`
    g.fillRect(0, b * bh, w, bh)
    // Grain running the length of the board.
    for (let i = 0; i < 80; i++) {
      const y = b * bh + r() * bh
      g.strokeStyle = `rgba(${r() < 0.62 ? '74,50,30' : '236,208,172'},${0.05 + r() * 0.12})`
      g.lineWidth = 0.6 + r() * 2.2
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= w; x += 48) g.lineTo(x, y + Math.sin(x * 0.012 + i) * 3 * r())
      g.stroke()
    }
    // The joint between boards, and one staggered end joint in each.
    g.fillStyle = 'rgba(56,37,21,.6)'
    g.fillRect(0, b * bh, w, 1.6)
    g.fillRect(r() * w, b * bh, 1.6, bh)
  }
}

/**
 * Warm book-matched marble for the bathroom: a pale cloudy ground, broad soft veins running on a
 * diagonal with feathered edges, and a few hairlines branching off them — then the left half
 * mirrored onto the right, which is how a slab is actually book-matched.
 */
const bookMarble: Paint = (g, w, h) => {
  const r = rng(6102)
  const half = w / 2
  const base = g.createLinearGradient(0, 0, half, h)
  base.addColorStop(0, '#f3ece0')
  base.addColorStop(0.5, '#eae0d1')
  base.addColorStop(1, '#e0d4c1')
  g.fillStyle = base
  g.fillRect(0, 0, half, h)
  for (let i = 0; i < 70; i++) {
    const x = r() * half
    const y = r() * h
    const rad = h * (0.08 + r() * 0.22)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.55 ? '255,252,246' : '192,180,162'},.17)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  const vein = (x0: number, y0: number, width: number, colour: string) => {
    g.strokeStyle = colour
    g.lineWidth = width
    g.lineCap = 'round'
    g.beginPath()
    let x = x0
    let y = y0
    g.moveTo(x, y)
    for (let i = 0; i < 9; i++) {
      const nx = x + half * (0.1 + r() * 0.1)
      const ny = y + h * (0.08 + r() * 0.14)
      g.quadraticCurveTo(x + (nx - x) * 0.4 + (r() - 0.5) * 40, y + (ny - y) * 0.7, nx, ny)
      x = nx
      y = ny
    }
    g.stroke()
  }
  for (let i = 0; i < 5; i++) {
    const x0 = -half * 0.2 + r() * half * 1.1
    const y0 = -h * 0.25 + r() * h * 0.5
    vein(x0, y0, 16 + r() * 16, 'rgba(154,136,112,.08)')
    vein(x0 + 3, y0 + 3, 3 + r() * 4, 'rgba(134,116,94,.24)')
    for (let b = 0; b < 3; b++) vein(x0 + r() * half * 0.4, y0 + r() * h * 0.4, 1 + r() * 1.6, 'rgba(140,122,100,.2)')
  }
  // Book-match: the painted half mirrored onto the other.
  g.save()
  g.translate(w, 0)
  g.scale(-1, 1)
  g.drawImage(g.canvas, 0, 0, half, h, 0, 0, half, h)
  g.restore()
}

/**
 * The rug under the bed: a faded, worn pattern, as the reference's is — a warm ground, a soft
 * medallion, a double border, and the whole of it rubbed back with blotches and scuffs.
 */
const wornRug: Paint = (g, w, h) => {
  const r = rng(913)
  g.fillStyle = '#cdc1ab'
  g.fillRect(0, 0, w, h)
  // A faint medallion and its spandrels.
  const med = g.createRadialGradient(w / 2, h / 2, w * 0.05, w / 2, h / 2, w * 0.42)
  med.addColorStop(0, 'rgba(154,135,108,.30)')
  med.addColorStop(0.55, 'rgba(176,159,131,.18)')
  med.addColorStop(1, 'rgba(176,159,131,0)')
  g.fillStyle = med
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2
    const rad = w * (0.18 + (i % 3) * 0.07)
    g.fillStyle = `rgba(150,130,104,${0.1 + r() * 0.12})`
    g.beginPath()
    g.ellipse(w / 2 + Math.cos(a) * rad, h / 2 + Math.sin(a) * rad * 0.8, w * 0.035, w * 0.018, a, 0, Math.PI * 2)
    g.fill()
  }
  // Borders.
  for (const [inset, width, alpha] of [[0.045, 0.012, 0.3], [0.075, 0.004, 0.22], [0.10, 0.02, 0.16]] as const) {
    g.strokeStyle = `rgba(140,120,94,${alpha})`
    g.lineWidth = w * width
    g.strokeRect(w * inset, h * inset, w * (1 - inset * 2), h * (1 - inset * 2))
  }
  // Worn back: blotches of lighter and darker, and a scatter of scuffs.
  for (let i = 0; i < 160; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.02 + r() * 0.1)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.55 ? '232,224,208' : '150,134,112'},.17)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '245,238,224' : '138,122,100'},.1)`
    g.fillRect(r() * w, r() * h, 2.5, 1.4)
  }
}

/* ---------- surface relief, for the fabrics and the timber ---------- */

/** Bouclé: a dense field of tiny looped knots. */
const boucleRelief: Paint = (g, w, h) => {
  const r = rng(71)
  g.fillStyle = '#808080'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 1.2 + r() * 2.4
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, 'rgba(255,255,255,.55)')
    c.addColorStop(1, 'rgba(0,0,0,.25)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
}

/** Bedding: the soft creases a made bed actually has. */
const creaseRelief: Paint = (g, w, h) => {
  g.fillStyle = '#808080'
  g.fillRect(0, 0, w, h)
  const r = rng(73)
  for (let i = 0; i < 46; i++) {
    const x = r() * w
    const y = r() * h
    const len = 60 + r() * 220
    const a = (r() - 0.5) * 0.9
    g.save()
    g.translate(x, y)
    g.rotate(a)
    const c = g.createLinearGradient(0, -10, 0, 10)
    c.addColorStop(0, 'rgba(0,0,0,0)')
    c.addColorStop(0.5, `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.28)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.fillRect(-len / 2, -10, len, 20)
    g.restore()
  }
}

/** Brushed metal: fine parallel scratches. */
const brushed: Paint = (g, w, h) => {
  const r = rng(74)
  g.fillStyle = '#c8c8c8'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,60,60'},${0.06 + r() * 0.12})`
    g.fillRect(0, r() * h, w, 0.6 + r())
  }
}

/** The round picture beside the bed: a soft mountain horizon under a low sun, in the room's tones. */
const roundArt: Paint = (g, w, h) => {
  const r = rng(2024)
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#ded2bd')
  sky.addColorStop(0.55, '#c9b393')
  sky.addColorStop(1, '#8f7a5c')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  const sun = g.createRadialGradient(w * 0.62, h * 0.34, 4, w * 0.62, h * 0.34, w * 0.2)
  sun.addColorStop(0, 'rgba(255,241,214,.95)')
  sun.addColorStop(1, 'rgba(255,241,214,0)')
  g.fillStyle = sun
  g.fillRect(0, 0, w, h)
  // Three ridges, each flatter and darker than the one behind it.
  const ridges: [number, string][] = [[0.52, '#8a7a63'], [0.66, '#6d5f4c'], [0.80, '#4b4134']]
  for (const [base, col] of ridges) {
    g.fillStyle = col
    g.beginPath()
    g.moveTo(0, h)
    g.lineTo(0, h * base)
    for (let x = 0; x <= w; x += w / 12) g.lineTo(x, h * base - Math.sin(x / w * 5 + base * 9) * h * 0.07 - r() * h * 0.02)
    g.lineTo(w, h)
    g.closePath()
    g.fill()
  }
}

/** The television, dark but not dead: a faint warm reflection of the room across its glass. */
const screenFace: Paint = (g, w, h) => {
  g.fillStyle = '#0a0b0d'
  g.fillRect(0, 0, w, h)
  const sheen = g.createLinearGradient(0, 0, w, h)
  sheen.addColorStop(0, 'rgba(120,110,96,.22)')
  sheen.addColorStop(0.45, 'rgba(26,26,28,0)')
  sheen.addColorStop(1, 'rgba(90,82,70,.16)')
  g.fillStyle = sheen
  g.fillRect(0, 0, w, h)
}

/** The leaf atlas: a palm frond on the left half, a broad tropical leaf on the right. */
const leafAtlas: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const half = w / 2
  // Frond: a midrib with leaflets down both sides, narrowing to the tip.
  g.save()
  g.translate(half / 2, h)
  g.strokeStyle = '#6d7e52'
  g.lineWidth = half * 0.022
  g.beginPath()
  g.moveTo(0, 0)
  g.quadraticCurveTo(half * 0.10, -h * 0.55, half * 0.04, -h * 0.97)
  g.stroke()
  for (let i = 0; i < 26; i++) {
    const t = i / 25
    const y = -h * (0.08 + t * 0.88)
    const x = half * (0.10 * Math.sin(t * Math.PI * 0.9))
    const len = half * 0.42 * Math.sin(Math.min(1, t * 1.25) * Math.PI) ** 0.6
    for (const s of [-1, 1]) {
      g.fillStyle = s > 0 ? '#8a9c66' : '#7b8c5a'
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + s * len * 0.6, y - h * 0.035, x + s * len, y - h * 0.075)
      g.quadraticCurveTo(x + s * len * 0.55, y + h * 0.006, x, y + h * 0.012)
      g.closePath()
      g.fill()
    }
  }
  g.restore()
  // Broad leaf: a single blade with a pale midrib.
  g.save()
  g.translate(half * 1.5, h)
  g.fillStyle = '#819264'
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-half * 0.34, -h * 0.34, -half * 0.30, -h * 0.80, 0, -h * 0.96)
  g.bezierCurveTo(half * 0.30, -h * 0.80, half * 0.34, -h * 0.34, 0, 0)
  g.fill()
  g.strokeStyle = 'rgba(190,200,160,.55)'
  g.lineWidth = half * 0.016
  g.beginPath()
  g.moveTo(0, -h * 0.03)
  g.lineTo(0, -h * 0.92)
  g.stroke()
  g.restore()
}

/* ---------- the palette ---------- */

/**
 * Every finish a deluxe room is built from. One instance serves all six rooms: the textures are
 * painted once, the materials counted once by the merge, and the day-to-night switch drives the
 * coves and the lamps through `lighting`.
 */
export function deluxeFinishes(k: Kit, lighting: Lighting): DeluxePalette {
  // One palette a model: the premium rooms build on the same textures and materials.
  let f = palettes.get(k)
  if (!f) palettes.set(k, (f = makeDeluxeFinishes(k, lighting)))
  return f
}

const palettes = new WeakMap<Kit, DeluxePalette>()
type DeluxePalette = ReturnType<typeof makeDeluxeFinishes>

function makeDeluxeFinishes(k: Kit, lighting: Lighting) {
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  /** A painted texture laid at a true size in metres, rather than per face. */
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const surfaceMap = (name: Parameters<Kit['finish']>[0], mw: number, mh: number) => {
    const t = k.tex.finish(name, 1, 1)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }

  const marbleMap = metric(1024, 1024, bookMarble, 2.4, 2.4)
  /** A relief map laid at a true size in metres. */
  const relief = (name: string, paint: Paint, m: number, size = 512) => k.tex.normalPainted(`deluxe_${name}`, size, size, paint, 1 / m, 1 / m)
  /**
   * Upholstery: physically based fabric — a woven relief, no specular glare, and sheen, the soft
   * light that rakes off a pile at grazing angles and is what makes cloth read as cloth.
   */
  const fabric = (color: string, pattern: Paint, name: string, m: number, sheen: string, strength = 0.55) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.92, metalness: 0,
      normalMap: relief(name, pattern, m), normalScale: new Vector2(strength, strength),
      sheen: 1, sheenRoughness: 0.55, sheenColor: new Color(sheen),
      envMapIntensity: 0.15,
    })
  const brushedMap = k.tex.painted(256, 256, brushed)
  const leaf = k.tex.painted(512, 512, leafAtlas)
  // No mipmaps on the cut-out foliage: a mipped canvas averages the transparent texels' black RGB
  // into the leaf's edges, which turns a frond into a dark smudge a couple of metres away.
  leaf.generateMipmaps = false
  leaf.minFilter = LinearFilter

  return {
    /* --- surfaces --- */
    /** Wide-plank warm oak, boards running the length of the room. */
    floor: new MeshPhysicalMaterial({ map: metric(1024, 512, oakBoards, 2.1, 1.05), normalMap: k.tex.normalPainted('deluxe_oak', 1024, 512, oakBoards, 1 / 2.1, 1 / 1.05), normalScale: new Vector2(0.35, 0.35), roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.32, envMapIntensity: 0.3 }),
    /** Warm off-white polished plaster: the walls, the reveals and the ceiling field. */
    plaster: std({ map: metric(512, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#ddd3c2')
      grad.addColorStop(1, '#cdc2ae')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      const r = rng(31)
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = `rgba(${r() < 0.5 ? '250,243,232' : '178,166,150'},.09)`
        g.fillRect(r() * w, r() * h, 2.6, 2.6)
      }
    }, 2.6, 2.6), roughness: 0.92 }),
    /** The ceiling's own plaster, a shade lighter so the coves read against it. */
    ceiling: std({ color: '#e4dbcc', roughness: 0.95 }),
    /** Fluted walnut: the wall the bed stands against, 25 mm flutes at true spacing. */
    flutedWalnut: (width: number) => withRelief(k.fluted('flutedWalnut', width), k.tex.normalFinish('flutedWalnut', width / 0.6, 1), 0.9),
    /** Fluted oak: the wardrobe doors. */
    flutedOak: (width: number) => withRelief(k.fluted('flutedOak', width), k.tex.normalFinish('flutedOak', width / 0.6, 1), 0.9),
    /** Solid dark walnut: the joinery carcasses, the door leaves, the bed plinth. */
    walnut: new MeshPhysicalMaterial({ map: surfaceMap('walnut', 1.6, 1.2), normalMap: k.tex.normalFinish('walnut', 1 / 1.6, 1 / 1.2), normalScale: new Vector2(0.3, 0.3), roughness: 0.52, clearcoat: 0.45, clearcoatRoughness: 0.35, envMapIntensity: 0.3 }),
    /** Honed travertine: the wall behind the television, the sills and the console tops. */
    stone: std({ map: surfaceMap('travertine', 1.6, 1.6), roughness: 0.46, metalness: 0.03, envMapIntensity: 0.3 }),
    stoneDark: std({ color: '#8d8378', roughness: 0.5 }),
    /** Warm book-matched marble: the bathroom's walls, floor and counter, and the lounge table. */
    marble: new MeshPhysicalMaterial({ map: marbleMap, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 0.45 }),
    /** The shower's floor, the same stone in a smaller tile. */
    marbleTile: std({ map: metric(1024, 1024, (g, w, h) => {
      const r = rng(55)
      g.fillStyle = '#ddd4c4'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 1200; i++) {
        g.strokeStyle = `rgba(${r() < 0.5 ? '255,252,246' : '172,160,142'},.22)`
        g.lineWidth = 0.6 + r() * 1.6
        g.beginPath()
        const x = r() * w
        const y = r() * h
        g.moveTo(x, y)
        g.bezierCurveTo(x + r() * 90 - 45, y + r() * 60, x + r() * 120 - 60, y + r() * 90, x + r() * 150 - 75, y + r() * 120)
        g.stroke()
      }
      g.strokeStyle = 'rgba(150,140,126,.65)'
      g.lineWidth = 2.4
      for (let i = 0; i <= 2; i++) {
        g.beginPath()
        g.moveTo((i * w) / 2, 0)
        g.lineTo((i * w) / 2, h)
        g.moveTo(0, (i * h) / 2)
        g.lineTo(w, (i * h) / 2)
        g.stroke()
      }
    }, 0.9, 0.9), roughness: 0.3 }),

    /* --- metal --- */
    /** Dark bronze: reveals, frames, the shower channel, the taps' bodies. */
    bronze: std({ color: '#4a3e31', metalness: 0.8, roughness: 0.42, roughnessMap: brushedMap, envMapIntensity: 0.9 }),
    /** Brushed bronze, brighter: the lever handles, the mixers, the towel ladder. */
    brass: std({ color: '#a8875a', metalness: 0.92, roughness: 0.34, roughnessMap: brushedMap, envMapIntensity: 1.2 }),
    /** Slim blackened steel: the window mullions and the picture frame. */
    steel: std({ color: '#2a2724', metalness: 0.55, roughness: 0.42, envMapIntensity: 0.7 }),
    mirror: std({ color: '#9aa3a7', metalness: 0.72, roughness: 0.09, envMapIntensity: 2.4 }),

    /* --- soft --- */
    /** Cream bouclé: the sofa, the lounge chairs and the headboard. */
    cream: fabric('#d9cebb', boucleRelief, 'boucle', 0.16, '#fff4e2', 0.32),
    /** A shade deeper, for the seat cushions and the ottoman. */
    creamDeep: fabric('#cbbfaa', boucleRelief, 'boucle', 0.16, '#fff1dc', 0.32),
    /** Stone linen bedding, and the sheet turned back over it. */
    bedding: fabric('#f1ece3', creaseRelief, 'crease', 1.4, '#ffffff', 0.4),
    sheet: fabric('#e6dfd2', boucleRelief, 'boucle', 0.5, '#ffffff', 0.12),
    /** The bronze throw across the foot of the bed, and the cushions that pick it up. */
    throwBronze: fabric('#7a6146', boucleRelief, 'boucle', 0.3, '#d8b98e', 0.28),
    taupe: fabric('#958169', boucleRelief, 'boucle', 0.16, '#e6d2b4', 0.32),
    /** Heavy drapes, and the sheer behind them. */
    drape: new MeshPhysicalMaterial({ color: '#57463a', roughness: 0.95, side: DoubleSide, normalMap: relief('boucle', boucleRelief, 0.6), normalScale: new Vector2(0.5, 0.5), sheen: 0.5, sheenRoughness: 0.7, sheenColor: new Color('#6e5a46'), envMapIntensity: 0.1 }),
    sheerFabric: new MeshPhysicalMaterial({ color: '#cdc2ae', roughness: 0.9, transparent: true, opacity: 0.11, side: DoubleSide, depthWrite: false }),
    /** The rugs: a worn pattern under the bed, a plain round one under the lounge. */
    rugBed: std({ map: k.tex.painted(1024, 1024, wornRug), roughness: 1 }),
    rugRound: std({ map: metric(512, 512, (g, w, h) => {
      const r = rng(2287)
      g.fillStyle = '#c3b7a0'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 5200; i++) {
        g.fillStyle = `rgba(${r() < 0.5 ? '226,218,202' : '150,138,118'},.13)`
        g.fillRect(r() * w, r() * h, 3.2, 1.6)
      }
    }, 0.9, 0.9), roughness: 1 }),
    bathMat: std({ color: '#d9d0c0', roughness: 1 }),

    /* --- glass and light --- */
    /** The window's vision glass, seen from inside: barely there, with the city beyond it. */
    glass: new MeshPhysicalMaterial({ color: '#9fb0b8', roughness: 0.02, ior: 1.52, transparent: true, opacity: 0.12, depthWrite: false }),
    /** The shower's frameless screens, a touch greener and more present. */
    screen: new MeshPhysicalMaterial({ color: '#bfd2cf', roughness: 0.03, ior: 1.52, transparent: true, opacity: 0.17, depthWrite: false }),
    /** Warm LED, in every cove and under every floating piece. */
    led: glow({ color: '#fff3dc', emissive: '#ffc98c', emissiveIntensity: 2.6, roughness: 0.5, side: DoubleSide }, 0.35),
    /** Alabaster globes, the floor lamp's shade and the picture's halo. */
    lamp: glow({ color: '#fff5e6', emissive: '#ffd6a0', emissiveIntensity: 1.9, roughness: 0.45 }, 0.25),
    /** Recessed downlights in the ceiling field. */
    downlight: glow({ color: '#fff6e8', emissive: '#ffd9a8', emissiveIntensity: 2.2, roughness: 0.35 }, 0.3),
    /** Candle flames, of which the reference has a great many. */
    flame: glow({ color: '#ffd9a0', emissive: '#ff9c3c', emissiveIntensity: 3.4, roughness: 0.4 }, 0.2),
    /** The fibre-optic star panel in the middle of the ceiling tray. */
    stars: glow({ map: metric(1024, 1024, starPanel, 3.4, 2.6), emissiveMap: metric(1024, 1024, starPanel, 3.4, 2.6), emissive: '#ffffff', emissiveIntensity: 0.95, roughness: 0.9 }, 0.22),
    /** The city at night, on a plane just outside the glass. */
    city: glow({ map: k.tex.painted(1024, 640, cityNight), emissiveMap: k.tex.painted(1024, 640, cityNight), emissive: '#ffffff', emissiveIntensity: 1.25, roughness: 1 }, 0.3),
    /** The round picture, and the television's face. */
    art: std({ map: k.tex.painted(512, 512, roundArt), roughness: 0.7 }),
    screenFace: std({ map: k.tex.painted(512, 288, screenFace), roughness: 0.14, metalness: 0.25 }),

    /* --- accessories and planting --- */
    ceramic: std({ color: '#cdc0ad', roughness: 0.55 }),
    ceramicDark: std({ color: '#3d3730', roughness: 0.5 }),
    wax: std({ color: '#efe6d6', roughness: 0.75 }),
    book: std({ color: '#7b6a55', roughness: 0.85 }),
    petal: std({ color: '#f2eee6', roughness: 0.9, side: DoubleSide }),
    stem: std({ color: '#5d6b45', roughness: 0.9 }),
    /**
     * Planting: frond cards cut from the atlas. The cut-out comes from the map's own alpha
     * channel with `alphaTest` — not from `alphaMap`, which three.js reads off the green channel
     * and which would therefore have thrown most of a green leaf away.
     */
    leaf: std({ map: leaf, alphaTest: 0.42, roughness: 0.85, side: DoubleSide, emissive: '#2b3620', emissiveIntensity: 0.5 }),
    trunk: std({ color: '#6a5847', roughness: 0.95 }),
    planter: std({ color: '#4e443a', roughness: 0.55, metalness: 0.1, envMapIntensity: 0.5 }),
    soil: std({ color: '#2c2823', roughness: 1 }),
    /** Chrome-free satin for the small fittings: the kettle, the bin, the flush plate. */
    satin: std({ color: '#b9b4ab', metalness: 0.6, roughness: 0.3, envMapIntensity: 0.9 }),
  }
}

export type DeluxeFinishes = DeluxePalette
