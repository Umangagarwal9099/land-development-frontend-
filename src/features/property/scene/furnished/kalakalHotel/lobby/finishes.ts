import {
  AdditiveBlending, Color, DoubleSide, LinearFilter, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Vector2,
  type MeshStandardMaterialParameters,
} from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, rugPaint, type Paint } from '../../textures'

/*
 * The Grand Lobby's finishes — one palette for the hall, the lounge and the bar, so the three
 * read as the single room the brief asks for.
 *
 * The schedule, read off the client's reference photograph:
 *
 *   floor      large-format polished cream marble, mirror-bright, with a dark border inlay
 *   walls      book-matched warm marble to the feature wall and the lift wall; fluted walnut
 *              either side of them; honed travertine to the upper band
 *   piers      dark veined marble, honed, on a bronze base
 *   joinery    dark walnut and brushed bronze; polished brass to the lit rings and the letters
 *   light      a warm LED line in every cove and reveal, recessed downlights in the fields,
 *              back-lit onyx behind the bar and in the lift wall's reveals
 *   soft       cream bouclé to the sofas and tub chairs, linen and bronze-silk cushions, heavy
 *              sand drapes over a sheer at the lounge's glass, hand-knotted wool rugs
 *
 * The palette is the lobby's own: it is built with the model (the lobby is seen through the
 * storefront from the forecourt, so it cannot be deferred like a guest room), and the model hands
 * it the building's sky separately — see ./index.ts — so that each finish keeps the strength of
 * reflection it was given instead of the one-size setting the model-wide pass would apply.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

/* ---------- painted surfaces ---------- */


/**
 * Polished marble, painted rather than taken from the shared library: a lobby's walls and floor
 * are seen from a metre away and the library's finishes are drawn for façades, where a vein is a
 * line. This one is built the way the stone is — a clouded ground, two or three strong veins
 * wandering across it with their own branches, and a drift of hair veins between them.
 */
const marble = (ground: string, cloud: [string, string], vein: string, hair: string, seed: number, veins = 3): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = ground
  g.fillRect(0, 0, w, h)
  // The clouding: broad soft patches, lighter and darker than the ground.
  for (let i = 0; i < 26; i++) {
    const x = r() * w
    const y = r() * h
    const rad = w * (0.14 + r() * 0.3)
    const grad = g.createRadialGradient(x, y, 0, x, y, rad)
    grad.addColorStop(0, `rgba(${cloud[r() < 0.5 ? 0 : 1]},${0.1 + r() * 0.16})`)
    grad.addColorStop(1, `rgba(${cloud[0]},0)`)
    g.fillStyle = grad
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  // A vein and its branches: a wandering line, its width falling away as it splits.
  const run = (x: number, y: number, dx: number, dy: number, width: number, colour: string, depth: number) => {
    g.strokeStyle = colour
    g.lineWidth = width
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(x, y)
    let px = x
    let py = y
    const steps = 9
    for (let i = 0; i < steps; i++) {
      const nx = px + dx / steps + (r() - 0.5) * w * 0.07
      const ny = py + dy / steps + (r() - 0.5) * h * 0.07
      g.quadraticCurveTo(px + dx / steps / 2, py + dy / steps / 2, nx, ny)
      px = nx
      py = ny
      // Every vein throws off finer ones as it goes.
      if (depth > 0 && r() < 0.4) run(px, py, dx * (0.2 + r() * 0.3), dy * (0.2 + r() * 0.3) * (r() < 0.5 ? -1 : 1), width * 0.45, colour, depth - 1)
    }
    g.stroke()
  }
  for (let i = 0; i < veins; i++) {
    const y = h * (0.12 + (i / veins) * 0.8 + r() * 0.1)
    const lean = (r() - 0.5) * h * 0.5
    run(-w * 0.05, y, w * 1.1, lean, 2.2 + r() * 3.4, vein, 2)
    // A pale shoulder alongside the strong veins, as polished stone shows.
    run(-w * 0.05, y + 5, w * 1.1, lean, 1.2, hair, 1)
  }
  for (let i = 0; i < 26; i++) {
    const y = r() * h
    run(r() * w * 0.4, y, w * (0.3 + r() * 0.5), (r() - 0.5) * h * 0.3, 0.5 + r(), hair, 0)
  }
}

/** The floor: the same stone, in 1.2 m slabs with a fine joint between them. */
const marbleFloor: Paint = (g, w, h) => {
  marble('#e3dac9', ['236,229,215', '198,186,166'], 'rgba(150,134,110,.5)', 'rgba(248,243,233,.6)', 3301, 4)(g, w, h)
  g.strokeStyle = 'rgba(146,133,114,.55)'
  g.lineWidth = Math.max(1, w / 420)
  for (let i = 0; i <= 2; i++) {
    g.beginPath()
    g.moveTo((i * w) / 2, 0)
    g.lineTo((i * w) / 2, h)
    g.moveTo(0, (i * h) / 2)
    g.lineTo(w, (i * h) / 2)
    g.stroke()
  }
}

/** Back-lit onyx: warm amber bands shot through with lighter veins, glowing from behind. */
const onyx: Paint = (g, w, h) => {
  const r = rng(9101)
  const grad = g.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, '#d8a765')
  grad.addColorStop(0.45, '#f0cf9b')
  grad.addColorStop(0.75, '#c98f4e')
  grad.addColorStop(1, '#e7bd80')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) {
    const y = r() * h
    g.strokeStyle = `rgba(${r() < 0.5 ? '255,238,206' : '150,96,44'},${0.12 + r() * 0.3})`
    g.lineWidth = 1 + r() * 7
    g.beginPath()
    g.moveTo(0, y)
    for (let x = 0; x <= w; x += w / 8) g.lineTo(x, y + (r() - 0.5) * 34)
    g.stroke()
  }
}

/** A light spill's fall-off: white at the lit line (top), black a hand's breadth out. */
const spillFade: Paint = (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.25, '#8a8a8a')
  grad.addColorStop(1, '#000000')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
}

/** The lit slot in a ceiling soffit: a warm field, brightest down its middle. */
const slot: Paint = (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#f6e3c4')
  grad.addColorStop(0.5, '#fff6e6')
  grad.addColorStop(1, '#f6e3c4')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
}

/** A leaf atlas for the lobby's trees: a broad ficus leaf on the left, a smaller one on the right. */
const leaves: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const leaf = (cx: number, cw: number, tint: string, vein: string) => {
    const top = h * 0.04
    const bot = h * 0.97
    g.fillStyle = tint
    g.beginPath()
    g.moveTo(cx, bot)
    g.bezierCurveTo(cx - cw, bot - (bot - top) * 0.42, cx - cw * 0.82, top + (bot - top) * 0.18, cx, top)
    g.bezierCurveTo(cx + cw * 0.82, top + (bot - top) * 0.18, cx + cw, bot - (bot - top) * 0.42, cx, bot)
    g.fill()
    g.strokeStyle = vein
    g.lineWidth = Math.max(1, cw * 0.05)
    g.beginPath()
    g.moveTo(cx, bot)
    g.lineTo(cx, top + 2)
    g.stroke()
    g.lineWidth = Math.max(1, cw * 0.03)
    for (let i = 1; i < 7; i++) {
      const t = i / 7
      const y = bot - (bot - top) * t
      const s = cw * (0.78 - t * 0.6)
      g.beginPath()
      g.moveTo(cx, y)
      g.lineTo(cx - s, y - (bot - top) * 0.07)
      g.moveTo(cx, y)
      g.lineTo(cx + s, y - (bot - top) * 0.07)
      g.stroke()
    }
  }
  leaf(w * 0.25, w * 0.19, '#3f5c33', 'rgba(216,230,190,.5)')
  leaf(w * 0.75, w * 0.15, '#4a6a3a', 'rgba(216,230,190,.45)')
}

/** The screens on the reception desk: a dark panel with the house's muted welcome on it. */
const screenFace: Paint = (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#1d242c')
  grad.addColorStop(1, '#0d1117')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(214,180,118,.85)'
  g.font = `600 ${h * 0.13}px Helvetica, Arial, sans-serif`
  g.textAlign = 'center'
  g.fillText('TERRANOVA', w / 2, h * 0.47)
  g.fillStyle = 'rgba(226,222,214,.55)'
  g.font = `400 ${h * 0.075}px Helvetica, Arial, sans-serif`
  g.fillText('WELCOME  ·  BIENVENUE', w / 2, h * 0.64)
}

/** The lift wall's directory, etched into a bronze plate. */
const directory: Paint = (g, w, h) => {
  g.fillStyle = '#4b3f31'
  g.fillRect(0, 0, w, h)
  const lines = ['GUEST ROOMS', 'SPA & GYM', 'BANQUET', 'DINING', 'PARKING']
  const floors = ['2–6', '1', 'G', 'G', 'B1 B2']
  g.textBaseline = 'middle'
  lines.forEach((line, i) => {
    const y = h * (0.17 + i * 0.165)
    g.fillStyle = 'rgba(243,228,201,.92)'
    g.font = `500 ${h * 0.05}px Helvetica, Arial, sans-serif`
    g.textAlign = 'left'
    g.fillText(line, w * 0.1, y)
    g.textAlign = 'right'
    g.fillStyle = 'rgba(214,180,118,.95)'
    g.fillText(floors[i], w * 0.9, y)
    g.strokeStyle = 'rgba(243,228,201,.16)'
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(w * 0.1, y + h * 0.075)
    g.lineTo(w * 0.9, y + h * 0.075)
    g.stroke()
  })
}

/** A woven relief for the upholstery, a few millimetres across. */
const weave: Paint = (g, w, h) => {
  const r = rng(515)
  g.fillStyle = '#8a8a8a'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 5200; i++) {
    const x = r() * w
    const y = r() * h
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.1)`
    g.beginPath()
    g.arc(x, y, 1.4 + r() * 2.4, 0, Math.PI * 2)
    g.fill()
  }
}

/** Creased heavy cloth, for the drapes. */
const crease: Paint = (g, w, h) => {
  const r = rng(77)
  g.fillStyle = '#8a8a8a'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) {
    const x = r() * w
    g.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.13)`
    g.lineWidth = 1 + r() * 4
    g.beginPath()
    g.moveTo(x, 0)
    g.bezierCurveTo(x + r() * 20 - 10, h * 0.4, x + r() * 20 - 10, h * 0.7, x + r() * 16 - 8, h)
    g.stroke()
  }
}

/* ---------- the palette ---------- */

export type LobbyFinishes = ReturnType<typeof lobbyFinishes>

export function lobbyFinishes(k: Kit, lighting: Lighting) {
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  /** A shared finish laid at a true size in metres (the lobby's surfaces all carry metric UVs). */
  const surface = (name: Parameters<Kit['finish']>[0], m: number, mz = m) => {
    const t = k.tex.finish(name, 1, 1)
    t.repeat.set(1 / m, 1 / mz)
    return t
  }
  const relief = (name: Parameters<Kit['tex']['normalFinish']>[0], m: number, mz = m) => k.tex.normalFinish(name, 1 / m, 1 / mz)
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const weaveMap = k.tex.normalPainted('lobby_weave', 256, 256, weave, 1 / 0.16, 1 / 0.16)
  /** Upholstery: woven relief, no specular glare, and the sheen that makes cloth read as cloth. */
  const cloth = (color: string, sheen: string, strength = 0.4) =>
    new MeshPhysicalMaterial({
      color, roughness: 0.93, metalness: 0,
      normalMap: weaveMap, normalScale: new Vector2(strength, strength),
      sheen: 1, sheenRoughness: 0.55, sheenColor: new Color(sheen), envMapIntensity: 0.15,
    })
  const bronzeMap = k.tex.finish('bronze', 1, 1)
  const leafMap = k.tex.painted(512, 512, leaves)
  // No mipmaps on the cut-out foliage: mipping averages the transparent texels' black into the
  // leaf edges and turns a crown into a dark smudge a few metres away.
  leafMap.generateMipmaps = false
  leafMap.minFilter = LinearFilter
  const onyxMap = metric(512, 512, onyx, 1.6, 1.2)
  /** Dark emperador: the piers, the reception desk, the low tables and the border inlay. */
  const darkMap = metric(1024, 1024, marble('#3f352c', ['92,78,62', '26,21,17'], 'rgba(214,190,150,.42)', 'rgba(170,146,112,.3)', 909, 4), 2.0, 2.0)

  return {
    /* --- the floor --- */
    /**
     * Large-format polished cream marble. Nearly smooth and strongly reflective: the mirrored
     * floor, with the chandelier and the lit walls lying in it, is the first thing the reference
     * photograph shows, and clearcoat over a low roughness is what gives it.
     */
    floor: new MeshPhysicalMaterial({
      map: metric(1024, 1024, marbleFloor, 2.4, 2.4), color: '#cfc5b2',
      roughness: 0.09, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.9,
    }),
    /** The dark border inlay that frames it, and the thresholds. */
    floorInlay: new MeshPhysicalMaterial({ map: darkMap, color: '#7a6752', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9 }),

    /* --- stone --- */
    /** Book-matched warm marble: the feature wall behind the desk and the lift wall's field. */
    stone: new MeshPhysicalMaterial({ map: metric(1024, 1024, marble('#ddd2bd', ['240,233,219', '196,183,160'], 'rgba(136,118,94,.45)', 'rgba(250,245,235,.5)', 777, 3), 2.6, 2.6), roughness: 0.34, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 0.4 }),
    /** Honed travertine: the upper bands, the ceiling fascias, the bay's lining. */
    travertine: std({ map: surface('travertine', 1.3), normalMap: relief('travertine', 1.3), normalScale: new Vector2(0.18, 0.18), color: '#d8cdb9', roughness: 0.55, envMapIntensity: 0.25 }),
    /** Dark veined marble, honed: the piers, the reception desk, the low tables. */
    stoneDark: new MeshPhysicalMaterial({ map: darkMap, roughness: 0.16, clearcoat: 0.9, clearcoatRoughness: 0.06, envMapIntensity: 0.75 }),
    /** The same stone, a shade warmer, for counter tops and the bar's slab. */
    stoneTop: new MeshPhysicalMaterial({ map: darkMap, color: '#b9ac9b', roughness: 0.13, clearcoat: 0.95, clearcoatRoughness: 0.04, envMapIntensity: 0.85 }),
    /** Warm off-white polished plaster: the ceiling fields and the soffits. */
    plaster: std({ map: surface('plaster', 2.6), color: '#ded5c6', roughness: 0.92 }),
    ceiling: std({ color: '#e4dbcd', roughness: 0.95 }),
    /**
     * The ceiling planes. Nothing in the pool lights a surface facing down, but in a real room the
     * coves and the pale floor throw a great deal back up onto it: a little warm self-light stands
     * in for that bounce, which is what keeps the reference's ceilings pale instead of brown.
     */
    soffit: glow({ map: surface('plaster', 2.6), color: '#e6ddcf', emissive: '#ffe3bd', emissiveIntensity: 0.16, roughness: 0.93 }, 0.05),
    soffitField: glow({ color: '#ece3d5', emissive: '#ffe1b8', emissiveIntensity: 0.22, roughness: 0.95 }, 0.05),

    /* --- timber --- */
    /** Fluted walnut, flutes at a true 25 mm: the panels either side of the feature wall. */
    fluted: (width: number) => {
      const m = k.fluted('flutedWalnut', width)
      m.normalMap = k.tex.normalFinish('flutedWalnut', width / 0.6, 1)
      m.normalScale = new Vector2(0.9, 0.9)
      m.envMapIntensity = 0.25
      return m
    },
    /** Solid dark walnut: the joinery, the bar's carcass, the door leaves. */
    walnut: new MeshPhysicalMaterial({ map: surface('walnut', 1.7, 1.2), normalMap: relief('walnut', 1.7, 1.2), normalScale: new Vector2(0.3, 0.3), roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.32, envMapIntensity: 0.3 }),

    /* --- metal --- */
    /** Dark bronze: the reveals, the architraves round the lifts, the bases. */
    bronze: std({ color: '#4a3d2f', metalness: 0.82, roughness: 0.4, roughnessMap: bronzeMap, envMapIntensity: 1.0 }),
    /** Polished brass, brighter: the rings of the chandelier, the letters, the handles. */
    brass: std({ color: '#b08d55', metalness: 0.94, roughness: 0.22, roughnessMap: bronzeMap, envMapIntensity: 1.6 }),
    /** Brushed stainless, as the storefront and the lift doors are. */
    steel: std({ color: '#cfd3d6', metalness: 0.78, roughness: 0.22, envMapIntensity: 1.1 }),
    mirror: std({ color: '#a9b0b4', metalness: 0.85, roughness: 0.055, envMapIntensity: 2.6 }),

    /* --- soft --- */
    /** Cream bouclé: the sofas and the tub chairs. */
    boucle: cloth('#ddd3c1', '#fff5e4'),
    /** A shade deeper, for the seat cushions and the ottomans. */
    boucleDeep: cloth('#cdc1ab', '#fff1dc'),
    /** Linen and bronze silk, for the cushions that lie on them. */
    linen: cloth('#e7dfd0', '#ffffff', 0.3),
    silkBronze: cloth('#8a6f4c', '#e6c79a', 0.25),
    leather: new MeshPhysicalMaterial({ color: '#6b4c33', roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.4 }),
    /** Heavy sand drapes over a sheer, at the lounge's glass. */
    drape: new MeshPhysicalMaterial({
      color: '#b49673', roughness: 0.9, side: DoubleSide,
      normalMap: k.tex.normalPainted('lobby_crease', 256, 512, crease, 1 / 0.9, 1 / 2.6), normalScale: new Vector2(0.45, 0.45),
      sheen: 1, sheenRoughness: 0.5, sheenColor: new Color('#f0dcbc'), envMapIntensity: 0.15,
    }),
    sheer: new MeshPhysicalMaterial({ color: '#ded3c0', roughness: 0.9, transparent: true, opacity: 0.13, side: DoubleSide, depthWrite: false }),
    /** The rugs: a pale hand-knotted wool in the hall, a warmer one in the lounge. */
    rugHall: std({ map: metric(512, 512, rugPaint('#cfc5b1', 'rgba(150,136,112,.5)', 404), 4.0, 4.0), roughness: 1 }),
    rugLounge: std({ map: metric(512, 512, rugPaint('#c6b79e', 'rgba(132,114,88,.5)', 405), 4.0, 4.0), roughness: 1 }),

    /* --- glass and light --- */
    /** The gallery's balustrade, and the screens behind the bar. */
    clearGlass: new MeshPhysicalMaterial({ color: '#b9c9cc', roughness: 0.03, ior: 1.52, transparent: true, opacity: 0.14, depthWrite: false }),
    /** Frosted glass lit from behind: the gallery screen's panes, a lit room beyond them. */
    frosted: glow({ color: '#e9dcc6', emissive: '#ffd9a6', emissiveIntensity: 0.42, roughness: 0.55 }, 0.2),
    /** The glazing at the lounge's windows, seen from inside: tinted, the forecourt dim beyond it. */
    innerGlass: new MeshPhysicalMaterial({ color: '#1d2a33', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.58, depthWrite: false, side: DoubleSide, envMapIntensity: 1.2 }),
    /** A soft pool of light thrown on the floor by a hidden line: under the desk, the bar, the wall. */
    spill: new MeshBasicMaterial({ color: '#ffcf96', alphaMap: k.tex.painted(64, 128, spillFade), transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }),
    /** Warm LED, in every cove, reveal and shadow gap. */
    led: glow({ color: '#f7e7cc', emissive: '#ffbe79', emissiveIntensity: 1.5, roughness: 0.5, side: DoubleSide }, 0.7),
    /** The lit slots in the ceiling soffits. */
    slot: glow({ map: metric(256, 64, slot, 0.2, 0.2), emissive: '#ffffff', emissiveMap: metric(256, 64, slot, 0.2, 0.2), emissiveIntensity: 1.1, roughness: 0.6 }, 0.7),
    /** Recessed downlights. */
    downlight: glow({ color: '#fff6e8', emissive: '#ffd9a8', emissiveIntensity: 1.9, roughness: 0.35 }, 0.7),
    /** The rings of the chandelier and the alabaster shades, lit from within. */
    lamp: glow({ color: '#fff5e6', emissive: '#ffd6a0', emissiveIntensity: 1.6, roughness: 0.45 }, 0.7),
    /** Back-lit onyx: the bar's back fitting and the reveals beside the lifts. */
    onyx: glow({ map: onyxMap, emissive: '#ffffff', emissiveMap: onyxMap, emissiveIntensity: 1.15, roughness: 0.42, envMapIntensity: 0.4 }, 0.3),
    /** The house's name and monogram, lit from inside their returns. */
    letter: glow({ color: '#d8b273', emissive: '#ffd9a0', emissiveIntensity: 1.5, roughness: 0.3, metalness: 0.5 }, 0.3),
    /** The screens on the desk, and the directory on the lift wall. */
    screen: glow({ map: k.tex.painted(512, 288, screenFace), emissive: '#ffffff', emissiveMap: k.tex.painted(512, 288, screenFace), emissiveIntensity: 0.65, roughness: 0.2, metalness: 0.2 }, 0.5),
    directory: glow({ map: k.tex.painted(384, 512, directory), emissive: '#ffffff', emissiveMap: k.tex.painted(384, 512, directory), emissiveIntensity: 0.5, roughness: 0.45, metalness: 0.5 }, 0.35),

    /* --- planting and the small things --- */
    leaf: std({ map: leafMap, alphaTest: 0.45, roughness: 0.78, side: DoubleSide, emissive: '#27351f', emissiveIntensity: 0.45 }),
    trunk: std({ color: '#6b5a48', roughness: 0.95 }),
    planter: std({ color: '#2e2a26', roughness: 0.42, metalness: 0.25, envMapIntensity: 0.7 }),
    soil: std({ color: '#2a2521', roughness: 1 }),
    ceramic: std({ color: '#d2c6b2', roughness: 0.5 }),
    ceramicDark: std({ color: '#2f2a25', roughness: 0.42, metalness: 0.1 }),
    petal: std({ color: '#f6f2ea', roughness: 0.85, side: DoubleSide }),
    stem: std({ color: '#55663f', roughness: 0.9 }),
    book: std({ color: '#7a6952', roughness: 0.85 }),
    bottle: new MeshPhysicalMaterial({ color: '#2d4038', roughness: 0.12, transmission: 0.35, thickness: 0.1, ior: 1.46, envMapIntensity: 1.0 }),
  }
}
