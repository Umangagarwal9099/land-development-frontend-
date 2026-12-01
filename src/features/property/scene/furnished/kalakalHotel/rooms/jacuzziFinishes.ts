import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, Vector2, type MeshStandardMaterialParameters, type Texture } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { premiumFinishes } from './premiumFinishes'

/*
 * The Premium Room with Jacuzzi's finishes, read off the client's reference — warm taupe, cream
 * and brass, lit for evening:
 *
 *   floor        herringbone oak, mid-warm, satin
 *   walls        warm greige plaster; the bed wall in taupe upholstered panels with brass inlays
 *   joinery      cream lacquer (nightstands, vanity, island dresser), satin; closet in warm oak
 *   metal        polished brass; bronze-tinted mirror to the pilasters
 *   upholstery   cream velvet sofa and bed, blush velvet tub chair, cocoa cushions and throw
 *   stone        white marble tops
 *
 * One palette a Kit; it shares the premium and deluxe palettes' textures and metals.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/**
 * Herringbone oak, blocks 5:1, laid at 45° so the courses run along the room. The tile is one
 * period of the pattern's lattice — (T, T) and (L, −L) in the blocks' own frame, which a 45° turn
 * puts on the canvas axes when the tile is L·√2 square — so it repeats without a seam.
 */
export const herringboneOf = (tone0: [number, number, number], ground: string, seed = 2601): Paint => (g, w, h) => {
  const r = rng(seed)
  const L = w / Math.SQRT2
  const T = L / 5
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  g.save()
  g.translate(w / 2, h / 2)
  g.rotate(Math.PI / 4)
  const block = (x: number, y: number, bw: number, bh: number, along: boolean) => {
    const tone = r() * 28 - 14
    const base = tone0.map((v) => Math.max(0, Math.min(255, v + tone)))
    g.fillStyle = `rgb(${base.join(',')})`
    g.fillRect(x, y, bw, bh)
    for (let i = 0; i < 7; i++) {
      g.strokeStyle = `rgba(${r() < 0.6 ? '110,78,50' : '232,204,166'},${0.05 + r() * 0.08})`
      g.lineWidth = 0.6 + r()
      g.beginPath()
      if (along) {
        const yy = y + r() * bh
        g.moveTo(x, yy)
        g.lineTo(x + bw, yy + (r() - 0.5) * 2)
      } else {
        const xx = x + r() * bw
        g.moveTo(xx, y)
        g.lineTo(xx + (r() - 0.5) * 2, y + bh)
      }
      g.stroke()
    }
    g.strokeStyle = 'rgba(64,44,28,.6)'
    g.lineWidth = 1.1
    g.strokeRect(x, y, bw, bh)
  }
  for (let a = -40; a <= 40; a++)
    for (let b = -8; b <= 8; b++) {
      const x = a * T + b * L
      const y = a * T - b * L
      if (Math.abs(x) > w * 1.6 || Math.abs(y) > w * 1.6) continue
      block(x, y, L, T, true)
      block(x, y + T, T, L, false)
    }
  g.restore()
}

const herringbone = herringboneOf([178, 141, 104], '#6a4d33')

/** Taupe upholstery panels: a fine linen weave seen at a distance — soft, slightly mottled. */
const panelCloth: Paint = (g, w, h) => {
  const r = rng(77)
  g.fillStyle = '#ab9d8e'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '196,182,166' : '120,104,88'},.12)`
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1)
  }
  // The soft pillowing each panel has across its width.
  const sh = g.createLinearGradient(0, 0, w, 0)
  sh.addColorStop(0, 'rgba(60,46,34,.28)')
  sh.addColorStop(0.12, 'rgba(255,255,255,0)')
  sh.addColorStop(0.5, 'rgba(255,246,232,.10)')
  sh.addColorStop(0.88, 'rgba(255,255,255,0)')
  sh.addColorStop(1, 'rgba(60,46,34,.28)')
  g.fillStyle = sh
  g.fillRect(0, 0, w, h)
}

/** The big rug: beige, a soft tonal medallion and border, worn back like the reference's. */
const beigeRug: Paint = (g, w, h) => {
  const r = rng(5150)
  g.fillStyle = '#c8b9a5'
  g.fillRect(0, 0, w, h)
  const med = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.45)
  med.addColorStop(0, 'rgba(150,132,110,.18)')
  med.addColorStop(1, 'rgba(150,132,110,0)')
  g.fillStyle = med
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    g.fillStyle = 'rgba(140,122,100,.12)'
    g.beginPath()
    g.ellipse(w / 2 + Math.cos(a) * w * 0.26, h / 2 + Math.sin(a) * h * 0.22, w * 0.03, w * 0.012, a, 0, Math.PI * 2)
    g.fill()
  }
  for (const [inset, lw, a] of [[0.04, 0.014, 0.28], [0.07, 0.004, 0.2]] as const) {
    g.strokeStyle = `rgba(130,112,92,${a})`
    g.lineWidth = w * lw
    g.strokeRect(w * inset, h * inset, w * (1 - 2 * inset), h * (1 - 2 * inset))
  }
  for (let i = 0; i < 200; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.02 + r() * 0.08)
    const c = g.createRadialGradient(x, y, 0, x, y, rad)
    c.addColorStop(0, `rgba(${r() < 0.5 ? '228,218,204' : '150,134,114'},.14)`)
    c.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
  }
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '240,232,220' : '140,124,104'},.1)`
    g.fillRect(r() * w, r() * h, 2.4, 1.2)
  }
}

/** The roundel over the bed: copper on the left half, cream on the right, softly brushed. */
const roundel: Paint = (g, w, h) => {
  const r = rng(808)
  const left = g.createLinearGradient(0, 0, w / 2, h)
  left.addColorStop(0, '#b0784e')
  left.addColorStop(1, '#7c4f31')
  g.fillStyle = left
  g.fillRect(0, 0, w / 2, h)
  g.fillStyle = '#e4d8c6'
  g.fillRect(w / 2, 0, w / 2, h)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '90,60,40'},.06)`
    g.fillRect(r() * w, r() * h, 30 + r() * 80, 1)
  }
}

export function jacuzziFinishes(k: Kit, lighting: Lighting) {
  let p = palettes.get(k)
  if (!p) palettes.set(k, (p = make(k, lighting)))
  return p
}
const palettes = new WeakMap<Kit, ReturnType<typeof make>>()

function make(k: Kit, lighting: Lighting) {
  const pf = premiumFinishes(k, lighting)
  const d = pf.d
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const boucle = d.cream.normalMap
  const crease = d.bedding.normalMap
  /** Velvet: deep sheen, almost no specular — the pile catches light at grazing angles. */
  const velvet = (color: string, sheen: string, normal: Texture | null = boucle, s = 0.18) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.88, metalness: 0, normalMap: normal, normalScale: new Vector2(s, s),
      sheen: 1, sheenRoughness: 0.35, sheenColor: new Color(sheen), envMapIntensity: 0.12,
    })
  const lacquer = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 0.35 })

  return {
    p: pf,
    d,
    floor: new MeshPhysicalMaterial({
      map: metric(1024, 1024, herringbone, 0.85, 0.85),
      normalMap: k.tex.normalPainted('jacuzzi_herring', 512, 512, herringbone, 1 / 0.85, 1 / 0.85), normalScale: new Vector2(0.3, 0.3),
      roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.3,
    }),
    plaster: std({ color: '#d4c8b7', map: pf.plaster.map, roughness: 0.94 }),
    ceiling: std({ color: '#efe7da', roughness: 0.95 }),
    /** The coffer's step: seen from either side as the eye moves under it. */
    ceilingStep: std({ color: '#efe7da', roughness: 0.95, side: DoubleSide }),
    /** One upholstered wall panel, the cloth drawn to fit it with its soft pillowed edges. */
    panelCloth: new MeshPhysicalMaterial({ map: k.tex.painted(256, 512, panelCloth), roughness: 0.92, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new Color('#e2d2bf'), normalMap: boucle, normalScale: new Vector2(0.12, 0.12), envMapIntensity: 0.1 }),
    lacquer: lacquer('#ece3d5'),
    oak: std({ color: '#a08670', map: pf.oak.map, roughness: 0.55, envMapIntensity: 0.3 }),
    marble: d.marble,
    brass: pf.brass,
    brassSatin: pf.brassSatin,
    bronzeMirror: std({ color: '#6a5140', metalness: 0.85, roughness: 0.14, envMapIntensity: 1.6 }),
    mirror: pf.mirror,
    darkGap: d.stoneDark,

    bedFabric: velvet('#e4d9c8', '#fff6e6', boucle, 0.25),
    sofa: velvet('#e9e0d2', '#fff8ec', boucle, 0.3),
    sofaDeep: velvet('#ddd2c2', '#fff4e4', boucle, 0.28),
    blush: velvet('#b0968c', '#e8cfc4'),
    cocoa: velvet('#86695a', '#d6b8a2'),
    taupe: velvet('#a8927f', '#e8d6c2'),
    throwCocoa: new MeshPhysicalMaterial({ color: '#7a6050', roughness: 0.95, normalMap: crease, normalScale: new Vector2(0.6, 0.6), sheen: 1, sheenRoughness: 0.5, sheenColor: new Color('#c9a990'), envMapIntensity: 0.1 }),
    linen: pf.linen,
    linenWarm: pf.linenWarm,
    drape: new MeshPhysicalMaterial({ color: '#9e8a76', roughness: 0.95, side: DoubleSide, sheen: 0.8, sheenRoughness: 0.45, sheenColor: new Color('#d8c3aa'), normalMap: boucle, normalScale: new Vector2(0.4, 0.4), envMapIntensity: 0.1 }),
    sheer: pf.sheer,
    rug: std({ map: k.tex.painted(1024, 1024, beigeRug), normalMap: boucle, normalScale: new Vector2(0.45, 0.45), roughness: 1 }),
    roundel: std({ map: k.tex.painted(512, 512, roundel), metalness: 0.35, roughness: 0.45, envMapIntensity: 0.6 }),

    led: pf.led,
    /** The chandelier's rings and the sconces' links: a warm diffused LED in a brass channel. */
    ring: glow({ color: '#fff2dc', emissive: '#ffd39c', emissiveIntensity: 3.0, roughness: 0.4 }, 0.45),
    halo: glow({ color: '#fff0d6', emissive: '#ffc57e', emissiveIntensity: 2.2, roughness: 0.6, side: DoubleSide }, 0.4),
    downlight: d.downlight,
    garden: pf.garden,
    glass: d.glass,

    /** The closet's contents: garments in the room's tones, bags, shoes and boxes. */
    clothes: ['#efe9df', '#d9cfc0', '#b8a998', '#8f8070', '#3c3631', '#c9b7a3', '#e6dcd0', '#5e534a'].map((c) => velvet(c, '#ffffff', crease, 0.4)),
    leather: ['#2e2824', '#8a6a4f', '#c9b39a', '#5b4636'].map((c) => new MeshPhysicalMaterial({ color: c, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.4 })),
    box: std({ color: '#efe8dc', roughness: 0.7 }),

    ceramic: pf.ceramicWhite,
    stoneware: pf.stoneware,
    petal: std({ color: '#e8b9b0', roughness: 0.9, side: DoubleSide }),
    petalDeep: std({ color: '#d4968d', roughness: 0.9 }),
    petalWhite: d.petal,
    stem: d.stem,
    bark: pf.bark,
    olive: pf.olive,
    book: d.book,
    bookLight: pf.book,
    perfume: new MeshPhysicalMaterial({ color: '#f1e2c8', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.55, envMapIntensity: 1.2 }),
  }
}

export type JacuzziFinishes = ReturnType<typeof make>
