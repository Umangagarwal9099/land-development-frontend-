import { Color, DoubleSide, LinearFilter, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { luxuryFinishes } from './luxuryFinishes'

/*
 * The Standard Room's finishes, read off the client's reference photograph — cool greige, soft
 * grey and polished nickel, white linen, a pale washed floor:
 *
 *   floor      pale washed oak planks, 190 mm, long lengths, matt lacquer
 *   walls      a light greige paint, flat; the bed wall's panel a grey woven fabric in a nickel trim
 *   mirror     smoked mirror strips either side of the bed, and a tall mirror on the side wall
 *   upholstery a light grey velvet (headboard, bed frame, bench, tub chair); white sateen bedding;
 *              a chunky grey knit throw; grey and ivory textured cushions
 *   joinery    light grey lacquer, reeded to the drawer fronts; white lacquer dresser
 *   stone      white marble with soft grey veins — the dresser top, the bathroom walls and vanity
 *   metal      polished nickel: trims, legs, lamp necks, the chandelier, the bathroom fittings
 *
 * One palette a Kit, shared by every standard room. The fabric reliefs, the olive atlas and the
 * contact shadows come from the palettes the other rooms already built.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/** Pale washed oak planks along the canvas x (the room's depth when laid in metres). */
const washedOak: Paint = (g, w, h) => {
  const r = rng(7311)
  const n = 4
  const bh = h / n
  for (let b = 0; b < n; b++) {
    const tone = r() * 14 - 7
    g.fillStyle = `rgb(${[214, 205, 192].map((v, i) => Math.round(v + tone - i * 0.5)).join(',')})`
    g.fillRect(0, b * bh, w, bh)
    // Long straight grain, washed out, with a few darker flecks of the oak's ray.
    for (let i = 0; i < 80; i++) {
      const y = b * bh + r() * bh
      g.strokeStyle = `rgba(${r() < 0.6 ? '160,148,132' : '238,234,226'},${0.05 + r() * 0.08})`
      g.lineWidth = 0.5 + r() * 1.8
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= w; x += 40) g.lineTo(x, y + Math.sin(x * 0.008 + i) * 2.2 * r())
      g.stroke()
    }
    for (let i = 0; i < 2; i++) {
      const cx = r() * w
      const cy = b * bh + bh * (0.3 + r() * 0.4)
      g.strokeStyle = 'rgba(150,138,122,.09)'
      g.lineWidth = 1.2
      for (let k = 0; k < 5; k++) {
        g.beginPath()
        g.ellipse(cx, cy, 70 + k * 30, bh * (0.1 + k * 0.05), 0, Math.PI * 0.6, Math.PI * 1.4)
        g.stroke()
      }
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(150,136,118,.12)'
      g.fillRect(r() * w, b * bh + r() * bh, 6 + r() * 14, 1)
    }
    // The board joints: a fine shadow along each board, a butt joint somewhere along it.
    g.fillStyle = 'rgba(120,110,98,.5)'
    g.fillRect(0, b * bh, w, 1.4)
    g.fillRect(r() * w, b * bh, 1.4, bh)
  }
}

/** Flat greige paint: almost plain, a faint roller stipple. */
const greige: Paint = (g, w, h) => {
  const r = rng(4410)
  g.fillStyle = '#cbc6bf'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '240,236,230' : '178,170,160'},.035)`
    g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4)
  }
}

/** The bed wall's woven grey fabric: a fine irregular slub, mostly vertical. */
const wovenGrey: Paint = (g, w, h) => {
  const r = rng(2219)
  g.fillStyle = '#aca8a3'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '200,197,192' : '146,142,137'},${0.06 + r() * 0.08})`
    g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 6 + r() * 30)
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '210,205,198' : '150,144,136'},.05)`
    g.fillRect(r() * w, r() * h, 8 + r() * 30, 1)
  }
}

/** Reeded light-grey lacquer: half-round reeds at 22 mm, for the nightstands' drawer fronts. */
const reededGrey: Paint = (g, w, h) => {
  const n = 24
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#a9a49e')
    grad.addColorStop(0.2, '#cdc8c2')
    grad.addColorStop(0.5, '#dcd8d3')
    grad.addColorStop(0.82, '#c4bfb9')
    grad.addColorStop(1, '#a29d97')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
}
const reededRelief: Paint = (g, w, h) => {
  const n = 24
  const fw = w / n
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * fw, 0, (i + 1) * fw, 0)
    grad.addColorStop(0, '#1a1a1a')
    grad.addColorStop(0.5, '#ffffff')
    grad.addColorStop(1, '#1a1a1a')
    g.fillStyle = grad
    g.fillRect(i * fw, 0, fw, h)
  }
}

/** White marble with soft grey veins drifting on the diagonal, and a slab joint. */
const greyVeinMarble: Paint = (g, w, h) => {
  const r = rng(9024)
  const base = g.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#f1f0ed')
  base.addColorStop(0.5, '#eae8e4')
  base.addColorStop(1, '#e4e2de')
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 70; i++) {
    const x = r() * w
    const y = r() * h
    const rad = h * (0.08 + r() * 0.24)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '255,255,253' : '206,205,202'},.07)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  // Veins: long flowing curves on a shared drift, each a soft halo under a fine dark thread,
  // with hair-line branches leaving it.
  const path = (x0: number, y0: number, len: number) => {
    const pts: [number, number][] = [[x0, y0]]
    let a = 0.55 + (r() - 0.5) * 0.5
    for (let i = 0; i < len; i++) {
      a += (r() - 0.5) * 0.5
      const [x, y] = pts[pts.length - 1]
      pts.push([x + Math.cos(a) * w * 0.07, y + Math.sin(a) * h * 0.07])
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
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2
      const my = (pts[i][1] + pts[i + 1][1]) / 2
      g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my)
    }
    g.stroke()
  }
  for (let i = 0; i < 5; i++) {
    const main = path(-w * 0.15 + r() * w * 0.6, -h * 0.1 + r() * h * 0.6, 16)
    g.filter = 'blur(6px)'
    stroke(main, 18 + r() * 14, 'rgba(150,150,152,.10)')
    g.filter = 'blur(0.6px)'
    stroke(main, 1.6 + r() * 2.2, 'rgba(112,112,116,.42)')
    for (let b = 0; b < 4; b++) {
      const at = main[2 + Math.floor(r() * (main.length - 4))]
      stroke(path(at[0], at[1], 4 + Math.floor(r() * 4)), 0.7 + r() * 0.9, 'rgba(126,126,130,.28)')
    }
  }
  g.filter = 'none'
  g.strokeStyle = 'rgba(170,170,168,.45)'
  g.lineWidth = 2
  g.strokeRect(0, 0, w, h)
}

/** Pale grey honed stone in a large format, 1200 × 600, for the bathroom floor. */
const paleStone: Paint = (g, w, h) => {
  const r = rng(6188)
  g.fillStyle = '#d2cfca'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '228,226,222' : '184,180,174'},${0.06 + r() * 0.08})`
    g.fillRect(r() * w, r() * h, 1.5 + r() * 3, 1.5 + r() * 3)
  }
  for (let i = 0; i < 18; i++) {
    const x = r() * w
    const y = r() * h
    const c = g.createRadialGradient(x, y, 0, x, y, 80 + r() * 140)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '220,218,214' : '196,193,188'},.08)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.fillRect(0, 0, w, h)
  }
  g.strokeStyle = 'rgba(150,146,140,.55)'
  g.lineWidth = 2
  g.strokeRect(0, 0, w, h)
  g.beginPath()
  g.moveTo(w / 2, 0)
  g.lineTo(w / 2, h)
  g.stroke()
}

/**
 * A chunky knit: columns of chained V stitches, each column ~30 mm, slightly irregular so the
 * pattern never reads as a printed grid. The same paint makes the relief.
 */
const chunkyKnit: Paint = (g, w, h) => {
  const r = rng(551)
  g.fillStyle = '#6f6d6a'
  g.fillRect(0, 0, w, h)
  const cols = 6
  const rows = 7
  const cw = w / cols
  const rh = h / rows
  for (let c = 0; c < cols; c++)
    for (let k = 0; k < rows; k++) {
      const x = c * cw + cw / 2
      const y = k * rh
      const tone = 150 + Math.round(r() * 18)
      for (const s of [-1, 1]) {
        g.save()
        g.translate(x + s * cw * 0.21, y + rh * 0.5)
        g.rotate(s * 0.5)
        const grad = g.createRadialGradient(-s * cw * 0.05, -rh * 0.1, 0, 0, 0, rh * 0.66)
        grad.addColorStop(0, `rgb(${tone + 34},${tone + 33},${tone + 31})`)
        grad.addColorStop(0.65, `rgb(${tone},${tone - 1},${tone - 3})`)
        grad.addColorStop(1, 'rgba(96,94,90,0)')
        g.fillStyle = grad
        g.beginPath()
        g.ellipse(0, 0, cw * 0.27, rh * 0.64, 0, 0, Math.PI * 2)
        g.fill()
        g.restore()
      }
    }
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '230,226,220' : '90,86,80'},.06)`
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1)
  }
}

/** The bench throw's and the bed throw's fringe: twisted tassels on a transparent ground. */
const fringe: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const r = rng(77)
  for (let x = 0; x < w; x += 7) {
    const t = 140 + r() * 26
    g.strokeStyle = `rgba(${t},${t - 4},${t - 9},1)`
    g.lineWidth = 3.6
    g.beginPath()
    g.moveTo(x + 3, 0)
    g.lineTo(x + 3 + (r() - 0.5) * 4, h * (0.72 + r() * 0.28))
    g.stroke()
  }
}

/** The big rug: grey and ivory, an abstract of cloudy washes and dragged streaks in a high-low pile. */
const greyRug: Paint = (g, w, h) => {
  const r = rng(6630)
  g.fillStyle = '#b9b7b3'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 220; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.03 + r() * 0.09)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.55 ? '236,234,230' : '118,116,112'},.32)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  // Dragged streaks, the high-low pile's pattern: short, mostly along the rug's length.
  for (let i = 0; i < 2400; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '242,240,236' : '104,102,98'},${0.08 + r() * 0.14})`
    g.fillRect(r() * w, r() * h, 8 + r() * 46, 1 + r() * 3)
  }
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '246,244,240' : '110,106,100'},.1)`
    g.fillRect(r() * w, r() * h, 2.2, 1.2)
  }
}

/**
 * The canvas over the bed: a stormy abstract in greys — pale sky, a dark band of ground dragged
 * across the lower middle, white and silver breaking through it, a few fine gold threads.
 */
const greyAbstract: Paint = (g, w, h) => {
  const r = rng(8123)
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#d6d6d4')
  sky.addColorStop(0.45, '#c3c3c1')
  sky.addColorStop(1, '#d0cfcc')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // Broad cloudy washes.
  for (let i = 0; i < 90; i++) {
    const x = r() * w
    const y = r() * h * 0.55
    const rad = w * (0.05 + r() * 0.14)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '238,238,236' : '150,150,150'},.2)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.fillRect(0, 0, w, h)
  }
  // The dark band: dragged horizontal strokes of charcoal and slate.
  for (let i = 0; i < 900; i++) {
    const y = h * (0.48 + (r() - 0.5) * 0.22 + Math.sin((i / 900) * 7) * 0.03)
    g.fillStyle = `rgba(${r() < 0.6 ? '58,60,64' : '104,106,110'},${0.09 + r() * 0.16})`
    g.fillRect(r() * w - 40, y, 40 + r() * 220, 1 + r() * 6)
  }
  // White and silver breaking through it.
  for (let i = 0; i < 380; i++) {
    const y = h * (0.44 + (r() - 0.5) * 0.24)
    g.fillStyle = `rgba(${r() < 0.6 ? '250,250,250' : '196,198,202'},${0.1 + r() * 0.3})`
    g.fillRect(r() * w, y, 10 + r() * 120, 1 + r() * 3)
  }
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = `rgba(196,168,110,${0.35 + r() * 0.3})`
    g.lineWidth = 1 + r()
    g.beginPath()
    const x = r() * w
    const y = h * (0.42 + r() * 0.14)
    g.moveTo(x, y)
    g.lineTo(x + 30 + r() * 120, y + (r() - 0.5) * 8)
    g.stroke()
  }
  // A paler foreground.
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '228,228,226' : '170,170,168'},.08)`
    g.fillRect(r() * w, h * (0.62 + r() * 0.38), 20 + r() * 120, 1 + r() * 4)
  }
}

export function standardFinishes(k: Kit, lighting: Lighting) {
  let p = palettes.get(k)
  if (!p) palettes.set(k, (p = make(k, lighting)))
  return p
}
const palettes = new WeakMap<Kit, ReturnType<typeof make>>()

function make(k: Kit, lighting: Lighting) {
  const lx = luxuryFinishes(k, lighting)
  const d = lx.d
  const pf = lx.p
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const boucle = d.cream.normalMap
  const crease = d.bedding.normalMap
  const velvet = (color: string, s = 0.12, sheen = '#f4f2ee') =>
    new MeshPhysicalMaterial({
      color, roughness: 0.82, normalMap: boucle, normalScale: new Vector2(s, s),
      sheen: 1, sheenRoughness: 0.4, sheenColor: new Color(sheen), envMapIntensity: 0.12,
    })
  const fringeMap = k.tex.painted(256, 64, fringe)
  fringeMap.generateMipmaps = false
  fringeMap.minFilter = LinearFilter
  const marbleMap = (mw: number) => metric(1024, 1024, greyVeinMarble, mw, mw)

  return {
    lx,
    d,
    pf,
    /* --- built surfaces --- */
    floor: new MeshPhysicalMaterial({
      map: metric(1024, 512, washedOak, 3.0, 0.76),
      normalMap: k.tex.normalPainted('standard_oak', 512, 256, washedOak, 1 / 3.0, 1 / 0.76), normalScale: new Vector2(0.22, 0.22),
      roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.45, envMapIntensity: 0.28,
    }),
    wall: std({ map: metric(512, 512, greige, 2.0, 2.0), roughness: 0.92, envMapIntensity: 0.5 }),
    ceiling: std({ color: '#f1f0ee', roughness: 0.95, envMapIntensity: 0.5 }),
    ceilingFace: std({ color: '#f1f0ee', roughness: 0.95, side: DoubleSide, envMapIntensity: 0.5 }),
    /** The bed wall's panel: grey woven fabric, stretched. */
    panel: std({
      map: metric(512, 512, wovenGrey, 0.8, 0.8),
      normalMap: k.tex.normalPainted('standard_weave', 256, 256, wovenGrey, 1 / 0.8, 1 / 0.8), normalScale: new Vector2(0.25, 0.25),
      roughness: 0.95, envMapIntensity: 0.5,
    }),
    skirt: std({ color: '#e6e3de', roughness: 0.5, envMapIntensity: 0.25 }),
    /** Smoked mirror: a warm grey reflection, a little dimmed. */
    smoke: std({ color: '#8f8c88', metalness: 0.6, roughness: 0.14, envMapIntensity: 0.7 }),
    /** Clear mirror, held down: with only the sky to reflect, a full-strength one reads as a blue panel. */
    mirror: std({ color: '#c8cbcb', metalness: 0.55, roughness: 0.08, envMapIntensity: 0.55 }),

    /* --- metal --- */
    nickel: std({ color: '#dadcde', metalness: 0.95, roughness: 0.16, envMapIntensity: 1.5 }),
    nickelSatin: std({ color: '#bcbab6', metalness: 0.9, roughness: 0.34, roughnessMap: d.bronze.roughnessMap, envMapIntensity: 1.1 }),
    frame: std({ color: '#e9e7e3', metalness: 0.3, roughness: 0.4, envMapIntensity: 0.5 }),
    tvFrame: std({ color: '#1c1c1d', metalness: 0.5, roughness: 0.35, envMapIntensity: 0.6 }),
    tvScreen: std({ color: '#0d0e10', metalness: 0.2, roughness: 0.12, envMapIntensity: 1.0 }),

    /* --- joinery --- */
    lacquerGrey: new MeshPhysicalMaterial({ color: '#cfcbc5', roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 0.35 }),
    reeded: std({
      map: metric(512, 256, reededGrey, 0.5, 0.5),
      normalMap: k.tex.normalPainted('standard_reed', 256, 64, reededRelief, 1 / 0.5, 1 / 0.5), normalScale: new Vector2(1.0, 1.0),
      roughness: 0.42, envMapIntensity: 0.35,
    }),
    lacquerWhite: new MeshPhysicalMaterial({ color: '#efeeeb', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.4 }),
    marble: new MeshPhysicalMaterial({ map: marbleMap(1.0), roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.1, envMapIntensity: 0.7 }),
    /** The bathroom walls: the same marble, honed, in big slabs. */
    marbleWall: new MeshPhysicalMaterial({ map: marbleMap(1.4), roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 0.5 }),
    bathFloor: std({ map: metric(1024, 512, paleStone, 1.2, 0.6), roughness: 0.55, envMapIntensity: 0.3 }),
    showerFloor: std({ map: metric(1024, 512, paleStone, 0.6, 0.3), roughness: 0.7 }),

    /* --- soft --- */
    velvet: velvet('#b9b7b4'),
    velvetDeep: velvet('#a29f9b'),
    /** The bench and the chair, a shade lighter than the bed. */
    velvetPale: velvet('#c4c2bf'),
    linen: new MeshPhysicalMaterial({ color: '#f5f4f1', roughness: 0.64, normalMap: crease, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.32, sheenColor: new Color('#ffffff'), envMapIntensity: 0.16, side: DoubleSide }),
    linenGrey: new MeshPhysicalMaterial({ color: '#e5e3df', roughness: 0.62, normalMap: crease, normalScale: new Vector2(0.3, 0.3), sheen: 1, sheenRoughness: 0.34, sheenColor: new Color('#ffffff'), envMapIntensity: 0.16, side: DoubleSide }),
    knit: new MeshPhysicalMaterial({
      map: metric(512, 512, chunkyKnit, 0.3, 0.26),
      normalMap: k.tex.normalPainted('standard_knit', 256, 256, chunkyKnit, 1 / 0.3, 1 / 0.26), normalScale: new Vector2(1.1, 1.1),
      roughness: 0.95, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new Color('#d8d4ce'), envMapIntensity: 0.08, side: DoubleSide,
    }),
    fringe: std({ map: fringeMap, alphaTest: 0.4, side: DoubleSide, roughness: 1 }),
    /** Cushions: a grey nubbly weave and an ivory one. */
    cushionGrey: velvet('#9e9b97', 0.42, '#e4e2de'),
    cushionIvory: velvet('#e9e7e3', 0.38, '#ffffff'),
    boucle: velvet('#dcdad6', 0.38, '#ffffff'),
    drape: new MeshPhysicalMaterial({ color: '#a8a39d', roughness: 0.86, side: DoubleSide, normalMap: crease, normalScale: new Vector2(0.35, 0.35), sheen: 0.8, sheenRoughness: 0.5, sheenColor: new Color('#e2ded8'), envMapIntensity: 0.1 }),
    /** The sheers: drawn across the glass and lit by the day behind them. */
    sheer: lighting.glow(new MeshPhysicalMaterial({ color: '#f2f1ee', roughness: 0.95, side: DoubleSide, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new Color('#ffffff'), emissive: '#fbfaf6', emissiveIntensity: 0.1, envMapIntensity: 0.1 }) as unknown as MeshStandardMaterial, 3.2),
    rug: std({ map: k.tex.painted(1024, 1024, greyRug), normalMap: boucle, normalScale: new Vector2(0.55, 0.55), roughness: 1, envMapIntensity: 0.35 }),
    art: std({ map: k.tex.painted(768, 512, greyAbstract), normalMap: boucle, normalScale: new Vector2(0.16, 0.16), roughness: 0.9 }),

    /* --- glass and light --- */
    glass: d.glass,
    screen: new MeshPhysicalMaterial({ color: '#dfe6e6', roughness: 0.03, transparent: true, opacity: 0.15, depthWrite: false }),
    crystal: lx.crystal,
    /** Cut glass for the lamp bases: faceted, clear-grey, catching the light on its facets. */
    glassCut: std({ color: '#dfe3e4', metalness: 0.45, roughness: 0.04, envMapIntensity: 1.7, emissive: '#ffffff', emissiveIntensity: 0.06, flatShading: true }),
    /** Clear glass vessels: a vase, a diffuser — glossy, a little grey, opaque so they merge. */
    vessel: std({ color: '#dfe3e3', metalness: 0.3, roughness: 0.05, envMapIntensity: 2.2, emissive: '#f3f4f2', emissiveIntensity: 0.15 }),
    water: std({ color: '#c9d2d2', metalness: 0.2, roughness: 0.05, envMapIntensity: 1.6 }),
    bulb: lx.bulb,
    led: glow({ color: '#fff6ea', emissive: '#ffe3c0', emissiveIntensity: 2.2, roughness: 0.5, side: DoubleSide }, 0.45),
    shade: glow({ color: '#fbfaf7', emissive: '#ffe9cc', emissiveIntensity: 0.85, roughness: 0.9 }, 0.15),
    downlight: d.downlight,
    contact: lx.contact,

    /* --- accessories and planting --- */
    porcelain: pf.ceramicWhite,
    planter: std({ color: '#efede9', roughness: 0.55, normalMap: boucle, normalScale: new Vector2(0.5, 0.5), envMapIntensity: 0.3 }),
    petal: std({ color: '#f6f4f0', roughness: 0.85, side: DoubleSide }),
    orchid: std({ color: '#fbfaf8', roughness: 0.6, side: DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.05 }),
    orchidLeaf: std({ color: '#3f5a33', roughness: 0.45, envMapIntensity: 0.4 }),
    stem: d.stem,
    reed: std({ color: '#3a332c', roughness: 0.8 }),
    leaf: pf.olive,
    bark: pf.bark,
    soil: d.soil,
    wax: d.wax,
    flame: d.flame,
    book: std({ color: '#b9b4ad', roughness: 0.85 }),
    bookDark: std({ color: '#5f5b56', roughness: 0.85 }),
  }
}

export type StandardFinishes = ReturnType<typeof make>
