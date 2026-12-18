import { Color, DoubleSide, LinearFilter, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, Vector2, type Material, type MeshStandardMaterialParameters, type Texture } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { premiumFinishes } from './premiumFinishes'

/*
 * The jacuzzi bathrooms' finishes (see ./jbathPlan.ts for the two schemes). Stone is painted at a
 * true scale and laid in metres, so a 2.6 m wall shows one book-matched slab and a floor its tile
 * joints at their real size. One palette a Kit, shared by every jacuzzi bathroom.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/* ---------- stone ---------- */


/**
 * A veined marble: a clouded ground, a few long flowing veins on a shared drift (each a soft halo
 * under a fine thread, with hair-line branches), and fine speckle. `book` mirrors the right half,
 * as a book-matched pair of slabs.
 */
function marble(seed: number, ground: [string, string, string], halo: string, thread: string, accent: string | null, veins: number, book = false): Paint {
  return (g, w, h) => {
    const r = rng(seed)
    const half = book ? w / 2 : w
    const base = g.createLinearGradient(0, 0, half, h)
    base.addColorStop(0, ground[0])
    base.addColorStop(0.5, ground[1])
    base.addColorStop(1, ground[2])
    g.fillStyle = base
    g.fillRect(0, 0, half, h)
    for (let i = 0; i < 90; i++) {
      const x = r() * half
      const y = r() * h
      const rad = h * (0.06 + r() * 0.22)
      const c = g.createRadialGradient(x, y, 0, x, y, rad)
      c.addColorStop(0, r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(90,80,70,.05)')
      c.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = c
      g.beginPath()
      g.arc(x, y, rad, 0, Math.PI * 2)
      g.fill()
    }
    const path = (x0: number, y0: number, len: number) => {
      const pts: [number, number][] = [[x0, y0]]
      let a = 1.0 + (r() - 0.5) * 0.6
      for (let i = 0; i < len; i++) {
        a += (r() - 0.5) * 0.55
        const [x, y] = pts[pts.length - 1]
        pts.push([x + Math.cos(a) * half * 0.075, y + Math.sin(a) * h * 0.075])
      }
      return pts
    }
    const stroke = (pts: [number, number][], width: number, colour: string) => {
      g.strokeStyle = colour
      g.lineWidth = width
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
      g.stroke()
    }
    for (let i = 0; i < veins; i++) {
      const main = path(-half * 0.2 + r() * half * 0.9, -h * 0.15 + r() * h * 0.5, 18)
      g.filter = 'blur(9px)'
      stroke(main, 26 + r() * 22, halo)
      if (accent && r() < 0.7) {
        g.filter = 'blur(2.5px)'
        stroke(main, 4 + r() * 5, accent)
      }
      g.filter = 'blur(0.7px)'
      stroke(main, 1.4 + r() * 2.4, thread)
      for (let b = 0; b < 5; b++) {
        const at = main[2 + Math.floor(r() * (main.length - 4))]
        const br = path(at[0], at[1], 4 + Math.floor(r() * 5))
        g.filter = 'blur(0.5px)'
        stroke(br, 0.6 + r() * 1.1, thread)
      }
    }
    g.filter = 'none'
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(80,70,60,.08)'
      g.fillRect(r() * half, r() * h, 1.2, 1.2)
    }
    if (book) {
      g.save()
      g.translate(w, 0)
      g.scale(-1, 1)
      g.drawImage(g.canvas, 0, 0, half, h, 0, 0, half, h)
      g.restore()
    }
  }
}

/** Tile joints over a stone: `nx` × `ny` tiles across the canvas, a fine grout line round each. */
function tiled(stone: Paint, nx: number, ny: number, grout: string, jitter = 6): Paint {
  return (g, w, h) => {
    stone(g, w, h)
    const r = rng(nx * 31 + ny)
    const tw = w / nx
    const th = h / ny
    // Each tile a shade apart, as stone tiles cut from different blocks are.
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const t = (r() - 0.5) * jitter
        g.fillStyle = t > 0 ? `rgba(255,255,255,${t / 100})` : `rgba(0,0,0,${-t / 100})`
        g.fillRect(i * tw, j * th, tw, th)
      }
    g.fillStyle = grout
    for (let i = 0; i <= nx; i++) g.fillRect(i * tw - 1.5, 0, 3, h)
    for (let j = 0; j <= ny; j++) g.fillRect(0, j * th - 1.5, w, 3)
  }
}

const CALACATTA = marble(4417, ['#f6f3ec', '#f1ece3', '#ece6dc'], 'rgba(196,170,120,.13)', 'rgba(120,108,92,.3)', 'rgba(190,150,80,.14)', 5, true)
const CALACATTA_FLOOR = tiled(marble(4431, ['#f3efe7', '#efe9df', '#e9e3d8'], 'rgba(190,165,118,.12)', 'rgba(118,106,92,.28)', 'rgba(186,148,82,.12)', 4), 2, 2, 'rgba(150,140,124,.55)')
const EMPERADOR = marble(5120, ['#5a4232', '#4e392b', '#453226'], 'rgba(150,120,95,.25)', 'rgba(214,190,160,.55)', null, 9)
const CLASSIC_SHOWER = tiled(marble(4460, ['#efeae1', '#ebe5db', '#e6dfd4'], 'rgba(185,160,115,.14)', 'rgba(118,106,92,.4)', null, 4), 4, 4, 'rgba(140,130,116,.6)')
const TAUPE = marble(6131, ['#b7aa9b', '#ad9f90', '#a49686'], 'rgba(236,228,216,.16)', 'rgba(238,232,222,.34)', 'rgba(120,104,90,.14)', 5, true)
const TAUPE_FLOOR = tiled(marble(6150, ['#8e8173', '#867969', '#7e7262'], 'rgba(220,210,196,.1)', 'rgba(222,214,200,.24)', null, 3), 1, 2, 'rgba(70,62,54,.7)', 4)
const TAUPE_SHOWER = tiled(marble(6170, ['#9a8d7e', '#918474', '#897c6d'], 'rgba(220,210,196,.12)', 'rgba(222,214,200,.4)', null, 3), 5, 5, 'rgba(66,58,50,.7)')

/** Smoked rift oak, the premium vanity: long straight grain, dark, oiled. */
const SMOKED_OAK: Paint = (g, w, h) => {
  const r = rng(8811)
  g.fillStyle = '#5a4a3c'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    const y = r() * h
    g.strokeStyle = r() < 0.55 ? `rgba(40,30,22,${0.08 + r() * 0.14})` : `rgba(140,118,94,${0.05 + r() * 0.1})`
    g.lineWidth = 0.5 + r() * 2.2
    g.beginPath()
    g.moveTo(0, y)
    for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 1.6)
    g.stroke()
  }
}

/* ---------- water ---------- */

/** A height field of small, irregular ripples (the normal map's source): soft overlapping rings. */
const RIPPLES: Paint = (g, w, h) => {
  const r = rng(301)
  g.fillStyle = '#808080'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 6 + r() * 26
    for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      const c = g.createRadialGradient(x + dx, y + dy, rad * 0.2, x + dx, y + dy, rad)
      c.addColorStop(0, `rgba(255,255,255,${0.12 + r() * 0.1})`)
      c.addColorStop(0.55, 'rgba(0,0,0,.14)')
      c.addColorStop(1, 'rgba(128,128,128,0)')
      g.fillStyle = c
      g.beginPath()
      g.arc(x + dx, y + dy, rad, 0, Math.PI * 2)
      g.fill()
    }
  }
}

/** Whirlpool foam: clusters of small white bubbles, transparent between. */
const FOAM: Paint = (g, w, h) => {
  const r = rng(77)
  g.clearRect(0, 0, w, h)
  for (let c = 0; c < 46; c++) {
    const cx = r() * w
    const cy = r() * h
    const n = 10 + Math.floor(r() * 30)
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 60
      const y = cy + (r() - 0.5) * 60
      const rad = 1.5 + r() * 5
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const grad = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad)
        grad.addColorStop(0, 'rgba(255,255,255,0.15)')
        grad.addColorStop(0.75, 'rgba(255,255,255,0.85)')
        grad.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = grad
        g.beginPath()
        g.arc(x + dx, y + dy, rad, 0, Math.PI * 2)
        g.fill()
      }
    }
  }
}

/** Falling water: fine broken streaks down the canvas, for the rain head and the spouts. */
const STREAKS: Paint = (g, w, h) => {
  const r = rng(905)
  g.clearRect(0, 0, w, h)
  for (let i = 0; i < 220; i++) {
    const x = r() * w
    const y = r() * h
    const len = 20 + r() * 80
    const grad = g.createLinearGradient(0, y, 0, y + len)
    grad.addColorStop(0, 'rgba(255,255,255,0)')
    grad.addColorStop(0.5, `rgba(255,255,255,${0.35 + r() * 0.5})`)
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(x, y, 1 + r() * 1.4, len)
    if (y + len > h) g.fillRect(x, y - h, 1.2, len)
  }
}

/** A touch panel's icons: power, jets, light, temperature — fine lines on black glass. */
const PANEL: Paint = (g, w, h) => {
  g.fillStyle = '#0b0b0c'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,236,200,.9)'
  g.lineWidth = 2
  const cy = h / 2
  const step = w / 4
  // power
  g.beginPath()
  g.arc(step * 0.5, cy, 9, -Math.PI * 0.3, Math.PI * 1.3)
  g.moveTo(step * 0.5, cy - 12)
  g.lineTo(step * 0.5, cy - 2)
  g.stroke()
  // jets: three rising arcs
  for (let i = 0; i < 3; i++) {
    g.beginPath()
    g.arc(step * 1.5, cy + 8, 4 + i * 4, Math.PI * 1.15, Math.PI * 1.85)
    g.stroke()
  }
  // light: a bulb
  g.beginPath()
  g.arc(step * 2.5, cy - 2, 7, 0, Math.PI * 2)
  g.moveTo(step * 2.5 - 4, cy + 8)
  g.lineTo(step * 2.5 + 4, cy + 8)
  g.stroke()
  // temperature: 38°
  g.fillStyle = 'rgba(255,236,200,.95)'
  g.font = 'bold 18px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('38°', step * 3.5, cy)
}

/* ---------- the palette ---------- */

export interface BathStyleSet {
  wall: Material
  floor: Material
  shower: Material
  border: Material
  top: Material
  /** The fittings' finish: brushed brass (taupe) or polished gold (classic). */
  metal: Material
  cabinet: Material
  /** The vanity's moulding and plinth, or its toe recess. */
  trim: Material
  pillow: Material
  towel: Material
  ceiling: Material
}

const palettes = new WeakMap<Kit, ReturnType<typeof make>>()

export function jbathFinishes(k: Kit, lighting: Lighting) {
  let p = palettes.get(k)
  if (!p) palettes.set(k, (p = make(k, lighting)))
  return p
}

function make(k: Kit, lighting: Lighting) {
  const pf = premiumFinishes(k, lighting)
  const d = pf.d
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const polished = (map: Texture, rough = 0.16, env = 0.7) =>
    new MeshPhysicalMaterial({ map, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: env })
  // Terry: white, matt, a soft sheen; lifted a little so warm light leaves it white, not tan.
  const towel = (c: string) => new MeshPhysicalMaterial({ color: c, roughness: 0.95, normalMap: d.cream.normalMap, normalScale: new Vector2(0.3, 0.3), sheen: 0.5, sheenRoughness: 0.8, sheenColor: new Color('#ffffff'), emissive: new Color('#2a2622'), envMapIntensity: 0.25 })
  const ripple = k.tex.normalPainted('jbath_ripple', 256, 256, RIPPLES, 3, 3)
  ripple.wrapS = ripple.wrapT = RepeatWrapping
  const foamMap = k.tex.painted(512, 512, FOAM)
  foamMap.wrapS = foamMap.wrapT = RepeatWrapping
  foamMap.repeat.set(2.4, 2.4)
  const streakMap = k.tex.painted(256, 512, STREAKS)
  streakMap.wrapS = streakMap.wrapT = RepeatWrapping
  streakMap.generateMipmaps = false
  streakMap.minFilter = LinearFilter

  const classic: BathStyleSet = {
    wall: polished(metric(1024, 1024, CALACATTA, 2.4, 2.6), 0.14, 0.55),
    floor: polished(metric(1024, 1024, CALACATTA_FLOOR, 1.2, 1.2), 0.12, 0.65),
    shower: std({ map: metric(512, 512, CLASSIC_SHOWER, 0.6, 0.6), roughness: 0.48, envMapIntensity: 0.4 }),
    border: polished(metric(512, 512, EMPERADOR, 0.9, 0.9), 0.14, 0.7),
    top: polished(metric(1024, 1024, CALACATTA, 1.6, 1.6), 0.1, 0.8),
    metal: std({ color: '#d1ab63', metalness: 1, roughness: 0.2, envMapIntensity: 1.5 }),
    cabinet: new MeshPhysicalMaterial({ color: '#efe6d6', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.4 }),
    trim: std({ color: '#e6dccb', roughness: 0.5, envMapIntensity: 0.3 }),
    pillow: new MeshPhysicalMaterial({ color: '#e9e2d6', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.3 }),
    towel: towel('#ffffff'),
    ceiling: std({ color: '#f3ede2', roughness: 0.92, envMapIntensity: 0.3, emissive: '#3b3226', emissiveIntensity: 1 }),
  }
  const taupe: BathStyleSet = {
    wall: polished(metric(1024, 1024, TAUPE, 2.4, 2.6), 0.2, 0.5),
    floor: std({ map: metric(1024, 1024, TAUPE_FLOOR, 1.2, 1.2), roughness: 0.42, envMapIntensity: 0.45 }),
    shower: std({ map: metric(512, 512, TAUPE_SHOWER, 0.5, 0.5), roughness: 0.6, envMapIntensity: 0.3 }),
    border: std({ map: metric(512, 512, TAUPE_FLOOR, 1.2, 1.2), roughness: 0.4, envMapIntensity: 0.4 }),
    top: polished(metric(1024, 1024, TAUPE, 1.6, 1.6), 0.18, 0.6),
    metal: pf.brassSatin,
    cabinet: std({ map: metric(512, 512, SMOKED_OAK, 1.2, 0.6), roughness: 0.55, envMapIntensity: 0.3 }),
    trim: std({ color: '#2b2520', roughness: 0.6 }),
    pillow: new MeshPhysicalMaterial({ color: '#6f6357', roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.3 }),
    towel: towel('#fbf8f2'),
    ceiling: std({ color: '#ece4d8', roughness: 0.94, envMapIntensity: 0.3, emissive: '#372e24', emissiveIntensity: 1 }),
  }

  return {
    pf,
    d,
    classic,
    taupe,
    /** The whirlpool's shell: gloss white acrylic. */
    acrylic: new MeshPhysicalMaterial({ color: '#f7f5f0', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9, side: DoubleSide }),
    porcelain: new MeshPhysicalMaterial({ color: '#f6f4ef', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9 }),
    chrome: std({ color: '#d8d8d6', metalness: 1, roughness: 0.12, envMapIntensity: 1.6 }),
    rubber: std({ color: '#1b1a19', roughness: 0.7 }),
    /** 10 mm toughened glass: nearly clear, a little green, as low-iron glass is not quite. */
    screen: new MeshPhysicalMaterial({ color: '#dfe9e6', roughness: 0.02, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 1.6, side: DoubleSide }),
    /** Its polished edge, which reads green. */
    glassEdge: std({ color: '#9fb9b1', roughness: 0.1, envMapIntensity: 1.2 }),
    mirror: d.mirror,
    drain: std({ color: '#7d7a75', metalness: 0.9, roughness: 0.35, envMapIntensity: 1 }),
    gap: std({ color: '#1e1b18', roughness: 0.9 }),
    downlight: d.downlight,
    grille: std({ color: '#e9e6df', roughness: 0.6 }),
    panel: std({ map: k.tex.painted(256, 64, PANEL), roughness: 0.08, metalness: 0.2, envMapIntensity: 1.2 }),
    bottle: new MeshPhysicalMaterial({ color: '#efe4d0', roughness: 0.25, clearcoat: 0.6, envMapIntensity: 0.6 }),
    bottleCap: std({ color: '#2c2824', roughness: 0.4, metalness: 0.4 }),
    robe: towel('#ffffff'),
    mat: towel('#f3eee6'),
    wax: d.wax,
    flame: d.flame,
    petal: d.petal,
    stem: d.stem,
    leaf: pf.olive,
    soil: d.soil,
    pot: std({ color: '#ece7de', roughness: 0.4, envMapIntensity: 0.5 }),
    /** The taupe bathroom's door leaf: the bedroom's cream lacquer. */
    lacquer: new MeshPhysicalMaterial({ color: '#ece3d5', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.4 }),
    bowlWater: std({ color: '#cfdede', roughness: 0.04, metalness: 0.1, envMapIntensity: 1.4 }),
    seat: new MeshPhysicalMaterial({ color: '#f4f2ed', roughness: 0.25, clearcoat: 0.6, envMapIntensity: 0.6 }),
    /* --- made fresh per bathroom (see ./jbathLive.ts): they move, or they dim with its switch --- */
    makeLed: () => lighting.glow(std({ color: '#fff6e8', emissive: '#ffd6a0', emissiveIntensity: 2.2, roughness: 0.5, side: DoubleSide }), 0.45),
    makeShade: () => lighting.glow(std({ color: '#fbf3e4', emissive: '#ffd9a6', emissiveIntensity: 1.1, roughness: 0.9, side: DoubleSide }), 0.2),
    makeWater: () => {
      const n = ripple.clone()
      n.needsUpdate = true
      return new MeshPhysicalMaterial({
        color: '#bfe0dc', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false,
        normalMap: n, normalScale: new Vector2(0.18, 0.18), envMapIntensity: 1.4, emissive: new Color('#000000'),
        clearcoat: 1, clearcoatRoughness: 0.02,
      })
    },
    makeFoam: () => {
      const m = foamMap.clone()
      m.needsUpdate = true
      return new MeshStandardMaterial({ map: m, transparent: true, opacity: 0.7, depthWrite: false, roughness: 0.6, color: '#ffffff' })
    },
    makeStreaks: () => {
      const m = streakMap.clone()
      m.needsUpdate = true
      return new MeshBasicMaterial({ map: m, transparent: true, opacity: 0.55, depthWrite: false, side: DoubleSide, color: '#e8f2f2' })
    },
  }
}

export type JBathFinishes = ReturnType<typeof make>
