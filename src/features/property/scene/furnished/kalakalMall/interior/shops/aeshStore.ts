import {
  AdditiveBlending, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry,
  RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, type Material, type Object3D,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import { stoneMaterial } from '../stone'
import type { Unit } from '../units'
import { brushCup, compact, creamJar, foundation, lipGloss, mascara, nailPolish, palette, perfume, perfumeBox, pumpBottle, serum, toner } from './beauty'
import { beautyMaterials, type BeautyMaterials, type LabelSpec } from './beautyArt'
import { button, decal, info, lathe, tube } from './cafe'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, swingLeaf, type Shop } from './kit'

/*
 * Aesh Beauty & Cosmetics, unit 1-11: on the first floor's front gallery between the link and
 * Tim Hortons, 6.6 m of frontage and 3.3 m deep. Built from the two references (the storefront
 * and the interior), seen from the door:
 *
 *   outside   a fascia of lilac marble veined in violet, "Aesh Beauty & Cosmetics" lit in white
 *             with a pink glow and LUXURY CURATION under it; glass between lilac marble pilasters
 *   left      the shelving wall: gold frames, lit glass shelves before pink-lit backs, full of
 *             skincare, foundation, perfume and boxes; under it lilac lacquer drawers with a white
 *             marble top and three black tester units of lipsticks and eyeshadow
 *   ahead     the feature wall of gold chamfered frames, lit niches of campaign pictures and
 *             products round the great lit panel "Aesh · Beauty & Cosmetics"; the white marble
 *             cash counter with gold trim before it
 *   right     the makeup vanity: lilac drawers, a white top, two arched gold mirrors lit round
 *             their edges, two pink velvet bar stools on gold frames
 *   centre    the tiered island in fluted white marble and gold, its lit decks of products; over
 *             it the cascading crystal chandelier in the raised ceiling's pink-lit tray
 *   walls     pink-lilac glitter; underfoot white terrazzo with pink chips
 *
 * Interactive: every display has a card with its shades or sizes and a model to turn, and adds
 * to the bag; the cash counter's screen and terminal show the bag and take payment; book a
 * makeover at the vanity, join the Aesh Circle at the lit panel; the drawers, the island's
 * cupboards and the vanity's drawers open, the mirrors' lights have touch sensors, the stools
 * pull out; two switches by the door work the store lights and the chandelier and displays.
 */

const FZ = 9.8
const ZB = 13.13
const XW = 4.675
const XE = 11.225
const DX0 = 6.85
const DX1 = 9.05
const C0 = 3.15
const C1 = 3.4
const HOUSE = 'AESH'
const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

/* ---------- the bag ---------- */

const bag: { name: string; price: number }[] = []
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
let circle = false

function payCard(): Omit<EquipmentInfo, 'place'> {
  const total = bag.reduce((a, l) => a + l.price, 0)
  const off = circle ? Math.round(total * 0.1) : 0
  return {
    title: bag.length ? `Your bag · ${bag.length}` : 'Cash Counter',
    kind: 'Aesh · Checkout',
    body: bag.length ? 'Gift wrapping is free. Pay by card, UPI or cash.' : 'Your bag is empty: tap any display and add a shade or size, then pay here.',
    specs: bag.length ? [...bag.map((l) => `${l.name} · ${rupees(l.price)}`), ...(off ? [`Aesh Circle 10% · −${rupees(off)}`] : []), `Total ${rupees(total - off)} (incl. GST)`] : ['Free gift wrapping', 'Samples with every purchase'],
    action: bag.length ? { label: `Pay ${rupees(total - off)}`, run: () => { bag.length = 0; return `Paid ${rupees(total - off)}. Your bag is being wrapped, with three samples inside. Thank you!` } } : undefined,
  }
}

/** A display's card: what it is, its shades or sizes, a model to turn, add to bag. */
function shopCard(name: string, kind: string, body: string, specs: string[], options: [string, number][], model?: () => Object3D): Omit<EquipmentInfo, 'place'> {
  const lbl = (o: [string, number]) => `${o[0]} · ${rupees(o[1])}`
  return {
    title: name, kind, body, specs, inspect: model,
    choices: { label: options.length > 3 ? 'Shade' : 'Choose', options: options.map(lbl) },
    action: {
      label: 'Add to bag',
      run: (pick) => {
        const o = options.find((q) => lbl(q) === pick) ?? (options.length === 1 ? options[0] : null)
        if (!o) return 'Choose one first.'
        bag.push({ name: `${name} · ${o[0]}`, price: o[1] })
        return `Added ${name} (${o[0]}), ${rupees(o[1])}. ${bag.length} in your bag: pay at the cash counter.`
      },
    },
  }
}

/* ---------- finishes ---------- */

/** Pink-lilac glitter: a fine sparkle of brighter flecks over a soft mottle. */
const glitter = (base: string): Paint => (g, w, h) => {
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  const r = rng(13)
  for (let i = 0; i < 26000; i++) {
    const v = r()
    g.fillStyle = v < 0.5 ? 'rgba(255,255,255,.22)' : v < 0.8 ? 'rgba(255,220,250,.35)' : 'rgba(90,40,90,.12)'
    g.fillRect(r() * w, r() * h, 1 + (r() < 0.1 ? 1 : 0), 1)
  }
}
/** The flecks alone, for the metalness: only they catch the light. */
const flecks: Paint = (g, w, h) => {
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  const r = rng(13)
  for (let i = 0; i < 26000; i++) {
    const v = r()
    g.fillStyle = v < 0.8 ? '#ffffff' : '#000'
    g.fillRect(r() * w, r() * h, 1 + (r() < 0.1 ? 1 : 0), 1)
  }
}
/** White or lilac marble with soft veins: violet over lilac, grey over white. */
const marble = (base: string, vein: string, seed: number): Paint => (g, w, h) => {
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  const r = rng(seed)
  for (let i = 0; i < 60; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 40 + r() * 160
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(120,90,130,.06)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  for (let v = 0; v < 9; v++) {
    let x = r() * w
    let y = -20
    const dx = (r() - 0.3) * 14
    g.strokeStyle = vein
    for (let pass = 0; pass < 2; pass++) {
      g.lineWidth = pass ? 1 : 3 + r() * 5
      g.globalAlpha = pass ? 0.9 : 0.25
      g.beginPath()
      g.moveTo(x, y)
      let xx = x
      let yy = y
      const rr = rng(seed * 10 + v)
      while (yy < h + 20) {
        xx += dx + (rr() - 0.5) * 30
        yy += 20 + rr() * 20
        g.lineTo(xx, yy)
      }
      g.stroke()
    }
    x += 1
    y += 1
  }
  g.globalAlpha = 1
}
/** White terrazzo with pink, grey and white chips. */
const terrazzoPink: Paint = (g, w, h) => {
  g.fillStyle = '#efe9ea'
  g.fillRect(0, 0, w, h)
  const r = rng(41)
  const chips = ['#e6b8cf', '#d79ab9', '#bdb7bb', '#ffffff', '#f2d0df', '#9d8f97']
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)]
    const s = 1 + r() * (r() < 0.1 ? 7 : 3)
    g.beginPath()
    g.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.5), r() * PI, 0, PI * 2)
    g.fill()
  }
}
/** Fluting: soft vertical grooves, for the island's marble panels (a bump map). */
const flutes: Paint = (g, w, h) => {
  const n = 8
  for (let i = 0; i < n; i++) {
    const gr = g.createLinearGradient((i * w) / n, 0, ((i + 1) * w) / n, 0)
    gr.addColorStop(0, '#000')
    gr.addColorStop(0.2, '#aaa')
    gr.addColorStop(0.5, '#fff')
    gr.addColorStop(0.8, '#aaa')
    gr.addColorStop(1, '#000')
    g.fillStyle = gr
    g.fillRect((i * w) / n, 0, w / n, h)
  }
}

function aeshMaterials(e: FloorCtx, b: BeautyMaterials) {
  const { k, m } = e
  const env = m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  return {
    std,
    glitter: std({ map: tex(1024, 1024, glitter('#cf9cc7'), 0.8), metalnessMap: tex(1024, 1024, flecks, 0.8), metalness: 0.8, roughness: 0.42 }, 0.9),
    lilacMarble: std({ map: tex(1024, 1024, marble('#e3d2e8', '#7b5a92', 7), 1.6), roughness: 0.12 }, 0.75),
    whiteMarble: stoneMaterial(k, 'statuario', env, { roughness: 0.1, reflect: 0.75, repeat: 1.4 }),
    fluted: std({ map: tex(1024, 1024, marble('#f3eff2', '#a9a1a8', 9), 1.2), bumpMap: tex(256, 64, flutes, 0.4, 1), bumpScale: 2.5, roughness: 0.18 }, 0.7),
    terrazzo: std({ map: tex(1024, 1024, terrazzoPink, 1.0), roughness: 0.16 }, 0.6),
    lilac: std({ color: '#c79ad3', roughness: 0.3 }, 0.55),
    lilacDeep: std({ color: '#b07fc0', roughness: 0.32 }, 0.5),
    ceiling: std({ color: '#f7f2f5', roughness: 0.9 }, 0.05),
    velvet: mark(new MeshPhysicalMaterial({ color: '#e58fb5', roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: '#ffe3f0', envMap: env, envMapIntensity: 0.12 })),
    gold: b.gold,
    black: b.blackGloss,
    glass: b.clearGlass,
    pinkLed: std({ color: '#ffd1ea', emissive: '#ff8fd0', emissiveIntensity: 2.2, roughness: 0.4 }, 0),
    whiteLed: std({ color: '#ffffff', emissive: '#fff4fb', emissiveIntensity: 2.0, roughness: 0.4 }, 0),
    pinkBack: std({ color: '#f6d6ea', emissive: '#ffc2e4', emissiveIntensity: 0.55, roughness: 0.8 }, 0.05),
    crystal: mark(new MeshPhysicalMaterial({ color: '#fbf6ff', roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.7, envMap: env, envMapIntensity: 2.2, iridescence: 0.6, iridescenceIOR: 1.3 })),
    mirror: b.mirror,
    tex,
  }
}
type A = ReturnType<typeof aeshMaterials>

/** A rectangle with chamfered corners, w × h, centred. */
function chamfer(w: number, h: number, c: number) {
  const s = new Shape()
  s.moveTo(-w / 2 + c, -h / 2)
  s.lineTo(w / 2 - c, -h / 2)
  s.lineTo(w / 2, -h / 2 + c)
  s.lineTo(w / 2, h / 2 - c)
  s.lineTo(w / 2 - c, h / 2)
  s.lineTo(-w / 2 + c, h / 2)
  s.lineTo(-w / 2, h / 2 - c)
  s.lineTo(-w / 2, -h / 2 + c)
  s.closePath()
  return s
}

/* ---------- the crystal chandelier ---------- */

/**
 * The cascading chandelier: a gold ring canopy at the ceiling, three tiers of rings, and some
 * four hundred strands of cut crystal hanging from them, longest at the middle so the whole
 * falls in a soft cone; lit from within.
 */
function chandelier(a: A, p: Object3D, x: number, y: number, z: number, lit: Material) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.2, 0.2, 0.03, 32), a.gold, 0, -0.015, 0)
  const rings = [0.75, 0.55, 0.35]
  rings.forEach((r, i) => {
    mesh(g, new TorusGeometry(r, 0.008, 6, 64), a.gold, 0, -0.1 - i * 0.12, 0, false).rotation.x = PI / 2
    for (let j = 0; j < 4; j++) {
      const ang = (j * PI) / 2 + i * 0.3
      tube(g, [Math.cos(ang) * r, -0.1 - i * 0.12, Math.sin(ang) * r], [Math.cos(ang) * 0.15, -0.03, Math.sin(ang) * 0.15], 0.003, a.gold, 4)
    }
  })
  const rr = rng(77)
  const beads: BufferGeometry[] = []
  const bead = new IcosahedronGeometry(0.011, 0)
  const drop = new IcosahedronGeometry(0.018, 0)
  drop.scale(0.8, 1.6, 0.8)
  rings.forEach((r, i) => {
    const n = Math.round(r * 190)
    for (let j = 0; j < n; j++) {
      const ang = (j / n) * PI * 2 + rr() * 0.02
      const len = 0.45 + i * 0.25 + rr() * 0.15
      const sx = Math.cos(ang) * r
      const sz = Math.sin(ang) * r
      const top = -0.1 - i * 0.12
      const count = Math.round(len / 0.032)
      for (let q = 0; q < count; q++) {
        const b = bead.clone()
        b.translate(sx, top - 0.02 - q * 0.032, sz)
        beads.push(b)
      }
      const d = drop.clone()
      d.translate(sx, top - 0.04 - count * 0.032, sz)
      beads.push(d)
    }
  })
  const merged = mergeGeometries(beads.map((b) => (b.deleteAttribute('uv'), b)))
  if (merged) mesh(g, merged, a.crystal, 0, 0, 0, false)
  // The light inside: a warm core.
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * PI * 2
    mesh(g, new SphereGeometry(0.02, 12, 8), lit, Math.cos(ang) * 0.25, -0.35, Math.sin(ang) * 0.25, false)
  }
  return g
}

/* ---------- small fixtures ---------- */

/** An arched (stadium) mirror in a gold rim, a glow round it, its touch sensor. */
function archMirror(a: A, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, name: string, glows: MeshStandardMaterial[]) {
  const g = at(p, x, y, z, yaw)
  const stad = (ww: number, hh: number) => {
    const r = ww / 2
    const s = new Shape()
    s.moveTo(-r, -hh / 2 + r)
    s.absarc(0, -hh / 2 + r, r, PI, 2 * PI, false)
    s.lineTo(r, hh / 2 - r)
    s.absarc(0, hh / 2 - r, r, 0, PI, false)
    s.closePath()
    return s
  }
  const fr = stad(w + 0.03, h + 0.03)
  fr.holes.push(stad(w, h))
  mesh(g, new ExtrudeGeometry(fr, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 32 }), a.gold, 0, h / 2, 0.008)
  mesh(g, new ShapeGeometry(stad(w, h), 32), a.mirror, 0, h / 2, 0.02, false)
  const halo = new MeshStandardMaterial({ color: '#000', metalness: 1, roughness: 1, emissive: '#ffd6ee', emissiveIntensity: 1.4, transparent: true, blending: AdditiveBlending, depthWrite: false })
  halo.userData.interior = true
  const ring = stad(w + 0.07, h + 0.07)
  ring.holes.push(stad(w + 0.032, h + 0.032))
  const hm = mesh(g, new ShapeGeometry(ring, 32), halo, 0, h / 2, 0.034, false)
  hm.raycast = () => {}
  glows.push(halo)
  let on = true
  const t = button(g, `${name}_touch`, 'Mirror light sensor', 'Switch the mirror light', 0, 0.08, 0.021, () => {
    on = !on
    hm.visible = on
  }, 'aesh')
  mesh(t, new CylinderGeometry(0.012, 0.012, 0.001, 20), a.whiteLed, 0, 0, 0, false).rotation.x = PI / 2
  return g
}

/** A pink velvet bar stool on a gold frame with a low back, faces +z. Pulls out. */
function barStool(s: Shop, a: A, p: Object3D, x: number, z: number, yaw: number, name: string) {
  const { k } = s.e
  const holder = at(p, x, s.y, z, yaw)
  const d = new Group()
  d.name = `drawer_aesh_${name}`
  d.userData.label = 'Bar stool'
  d.userData.slide = [0, 0, -0.25]
  holder.add(d)
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tube(d, [sx * 0.18, 0, sz * 0.17], [sx * 0.15, 0.63, sz * 0.14], 0.011, a.gold)
  for (const yy of [0.25]) mesh(d, new TorusGeometry(0.19, 0.008, 6, 4), a.gold, 0, yy, 0, false).rotation.set(PI / 2, 0, PI / 4)
  k.soft(d, 0.4, 0.09, 0.38, 0.035, a.velvet, 0, 0.68, 0)
  for (const sx of [-1, 1]) tube(d, [sx * 0.15, 0.68, -0.15], [sx * 0.15, 0.95, -0.17], 0.01, a.gold)
  const back = k.soft(d, 0.38, 0.22, 0.06, 0.025, a.velvet, 0, 0.9, -0.17)
  back.rotation.x = -0.12
  s.e.shade.rect(x, s.y + 0.012, z, 0.42, 0.42, yaw, 0.3)
  return holder
}

/** A black acrylic tester unit tilted towards the customer: a grid of open lipsticks, or of eyeshadow pans. */
function tester(s: Shop, a: A, b: BeautyMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, kind: 'lips' | 'eyes' | 'face', shades: string[]) {
  const { k } = s.e
  const g = at(p, x, y, z, yaw)
  const W = 0.62
  const D = 0.36
  k.box(g, W, 0.11, 0.04, a.black, 0, 0.055, D / 2 - 0.02)
  k.box(g, W, 0.26, 0.04, a.black, 0, 0.13, -D / 2 + 0.02)
  for (const sx of [-1, 1]) k.box(g, 0.02, 0.2, D, a.black, sx * (W / 2 - 0.01), 0.1, 0)
  const tray = at(g, 0, 0.17, 0)
  tray.rotation.x = 0.4
  k.box(tray, W - 0.03, 0.012, D, a.black, 0, 0, 0)
  k.box(tray, W - 0.04, 0.003, 0.006, a.whiteLed, 0, 0.007, D / 2 - 0.01, false)
  const parts: Record<string, BufferGeometry[]> = {}
  const add = (key: string, geo: BufferGeometry) => (parts[key] ??= []).push(geo)
  if (kind === 'lips' || kind === 'face') {
    const cols = 8
    const rows = 4
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const px = -W / 2 + 0.05 + c * ((W - 0.1) / (cols - 1))
        const pz = -D / 2 + 0.06 + r * ((D - 0.12) / (rows - 1))
        const shade = shades[(r * cols + c) % shades.length]
        if (kind === 'lips') {
          const tubeG = new CylinderGeometry(0.0105, 0.0105, 0.05, 16)
          tubeG.translate(px, 0.031, pz)
          add('gold', tubeG)
          const bl = new CylinderGeometry(0.0085, 0.0085, 0.022, 14)
          bl.translate(px, 0.066, pz)
          const tip = new SphereGeometry(0.0085, 12, 6, 0, PI * 2, 0, PI / 2)
          tip.scale(1, 0.7, 1)
          tip.translate(px, 0.077, pz)
          add(shade, bl)
          add(shade, tip)
        } else {
          // Foundation and concealer swatch pots, open.
          const pot = new CylinderGeometry(0.016, 0.016, 0.014, 18)
          pot.translate(px, 0.013, pz)
          add('white', pot)
          const fill = new CylinderGeometry(0.0145, 0.0145, 0.002, 18)
          fill.translate(px, 0.021, pz)
          add(shade, fill)
        }
      }
  } else {
    // Eyeshadow: four quads of pans.
    for (let i = 0; i < 4; i++) {
      const pal = palette(s, b, tray, `aesh_pal_${i}_${Math.round(x * 10)}`, -W / 2 + 0.085 + i * 0.15, 0.006, -0.04, 0, shades.slice(i * 3).concat(shades).slice(0, 12), b.blackGloss, true)
      void pal
      for (let j = 0; j < 4; j++) {
        const br = new CylinderGeometry(0.003, 0.003, 0.12, 6)
        br.rotateZ(PI / 2)
        br.translate(-W / 2 + 0.085 + i * 0.15, 0.012, D / 2 - 0.07 + j * 0.012)
        add('black', br)
      }
    }
  }
  const mats: Record<string, Material> = { gold: a.gold, white: b.whiteGloss, black: b.blackGloss }
  for (const [key, geos] of Object.entries(parts)) {
    const merged = mergeGeometries(geos)
    if (merged) mesh(tray, merged, mats[key] ?? b.shade(key, 0.35), 0, 0.006, 0, false)
  }
  return g
}

/* ---------- the store ---------- */

export function buildAeshStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const b = beautyMaterials(e)
  const a = aeshMaterials(e, b)
  const outline = clipped(e, u.rects[0])
  const place = `Floor 1 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const spec = (name: string, line: string, ground = '#f6eef4', ink = '#6b4a72'): LabelSpec => ({ name, line, ground, ink, house: HOUSE })

  const display = circuit()
  const glows: MeshStandardMaterial[] = [a.pinkLed, a.whiteLed, a.pinkBack]
  const led = onCircuit(s, lux.led as MeshStandardMaterial)

  /* ---------- floor, walls, the ceiling with its pink-lit tray ---------- */
  flat(g, outline, Y + 0.006, a.terrazzo, false, [], 'aesh_floor')
  mbox(g, 0.01, C1, ZB - FZ - 0.05, a.glitter, XW + 0.005, Y + C1 / 2, (FZ + ZB) / 2 - 0.02)
  mbox(g, 0.01, C1, ZB - FZ - 0.05, a.glitter, XE - 0.005, Y + C1 / 2, (FZ + ZB) / 2)
  const backX = Math.min(...outline.filter(([, z]) => z > 13.09).map(([x]) => x))
  mbox(g, XE - backX + 0.02, C1, 0.01, a.glitter, (backX - 0.02 + XE) / 2, Y + C1 / 2, ZB - 0.012)
  // The rounded corner at the west end of the back: glitter along each facet of the outline.
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i]
    const [bx, bz] = outline[(i + 1) % outline.length]
    if (Math.max(ax, bx) > 5.9 || Math.min(az, bz) < 12.7 || (Math.abs(ax - bx) < 1e-3 && Math.abs(ax - XW + 0.075) < 0.01)) continue
    const len = Math.hypot(bx - ax, bz - az)
    if (len < 0.01) continue
    const w = mbox(g, len + 0.02, C1, 0.01, a.glitter, (ax + bx) / 2, Y + C1 / 2, (az + bz) / 2)
    w.rotation.y = Math.atan2(-(bz - az), bx - ax)
  }
  {
    // The perimeter bulkhead, and the tray raised in its middle.
    const T = { x0: 5.35, x1: 10.45, z0: 10.35, z1: 12.55 }
    const holes = [[[T.x0, T.z0], [T.x1, T.z0], [T.x1, T.z1], [T.x0, T.z1]] as [number, number][]]
    flat(g, outline, Y + C0, a.ceiling, true, holes, 'aesh_bulkhead')
    const trayTex = a.std({ color: '#fbf3f8', emissive: '#ffc8e8', emissiveIntensity: 0.18, roughness: 0.9 }, 0.05)
    glows.push(trayTex)
    flat(g, [[T.x0, T.z0], [T.x1, T.z0], [T.x1, T.z1], [T.x0, T.z1]], Y + C1, trayTex, true, [], 'aesh_tray')
    // The tray's sides, and the pink cove light along its lip.
    k.box(g, T.x1 - T.x0, C1 - C0, 0.02, a.ceiling, (T.x0 + T.x1) / 2, Y + (C0 + C1) / 2, T.z0)
    k.box(g, T.x1 - T.x0, C1 - C0, 0.02, a.ceiling, (T.x0 + T.x1) / 2, Y + (C0 + C1) / 2, T.z1)
    for (const x of [T.x0, T.x1]) k.box(g, 0.02, C1 - C0, T.z1 - T.z0, a.ceiling, x, Y + (C0 + C1) / 2, (T.z0 + T.z1) / 2)
    for (const [x0, z0, x1, z1] of [[T.x0, T.z0, T.x1, T.z0], [T.x0, T.z1, T.x1, T.z1], [T.x0, T.z0, T.x0, T.z1], [T.x1, T.z0, T.x1, T.z1]]) {
      const len = Math.hypot(x1 - x0, z1 - z0)
      const strip = k.box(g, x1 === x0 ? 0.03 : len, 0.012, x1 === x0 ? len : 0.03, a.pinkLed, (x0 + x1) / 2, Y + C1 - 0.02, (z0 + z1) / 2, false)
      void strip
    }
    // Black linear slot lights in the bulkhead, as the reference.
    for (const [x, z, len, along] of [[7.9, 10.08, 4.8, 'x'], [7.9, 12.85, 4.8, 'x'], [5.05, 11.45, 1.8, 'z'], [10.8, 11.45, 2.4, 'z']] as const) {
      k.box(g, along === 'x' ? len : 0.07, 0.01, along === 'x' ? 0.07 : len, a.black, x, Y + C0 - 0.005, z, false)
      k.box(g, along === 'x' ? len - 0.04 : 0.03, 0.004, along === 'x' ? 0.03 : len - 0.04, led, x, Y + C0 - 0.011, z, false)
    }
  }

  /* ---------- the shelving wall on the east (the reference's left) ---------- */
  {
    const x0 = XE - 0.45
    const z0 = 10.0
    const z1 = ZB - 0.06
    const dep = XE - x0
    const xc = (x0 + XE) / 2
    // The lilac base: plinth, drawers with gold trims and pulls, the white marble top.
    k.box(g, dep - 0.04, 0.08, z1 - z0, a.black, xc + 0.02, Y + 0.04, (z0 + z1) / 2)
    k.box(g, dep - 0.03, 0.8, z1 - z0, a.lilac, xc + 0.015, Y + 0.48, (z0 + z1) / 2)
    k.soft(g, dep + 0.03, 0.035, z1 - z0 + 0.02, 0.005, a.whiteMarble, xc - 0.015, Y + 0.9, (z0 + z1) / 2)
    k.box(g, 0.006, 0.01, z1 - z0, a.gold, x0 - 0.031, Y + 0.877, (z0 + z1) / 2, false)
    const n = 4
    const w = (z1 - z0) / n
    for (let i = 0; i < n; i++) {
      for (let r = 0; r < 2; r++) {
        const d = new Group()
        d.name = `drawer_aesh_base_${i}_${r}`
        d.userData.label = 'Drawer'
        d.userData.slide = [-0.32, 0, 0]
        d.position.set(x0 - 0.012, Y + 0.3 + r * 0.38, z0 + w * (i + 0.5))
        g.add(d)
        k.soft(d, 0.022, 0.36, w - 0.012, 0.004, a.lilac, 0, 0, 0).userData.front = true
        k.box(d, 0.008, 0.33, w - 0.05, a.gold, -0.012, 0, 0, false)
        k.box(d, 0.009, 0.31, w - 0.07, a.lilac, -0.0125, 0, 0, false)
        k.box(d, 0.02, 0.012, 0.14, a.gold, -0.02, 0.12, 0)
        const c = new Group()
        c.name = 'contents'
        d.add(c)
        k.box(c, 0.36, 0.006, w - 0.05, b.whiteMatte, 0.2, -0.16, 0, false)
        for (let j = 0; j < 5; j++) perfumeBox(s, b, c, 0.2, -0.157, -w / 2 + 0.07 + j * ((w - 0.14) / 4), PI / 2, 0.06, 0.1, 0.05, b.cream, spec('Fleur de Lune', 'Eau de parfum 50 ml'))
      }
    }
    // The gold frame shelving over it: three bays of lit glass shelves before pink-lit backs.
    const sy0 = 1.0
    const sy1 = 2.95
    for (let i = 0; i <= 3; i++) k.box(g, 0.04, sy1 - sy0, 0.03, a.gold, x0 + 0.03, Y + (sy0 + sy1) / 2, z0 + ((z1 - z0) * i) / 3 + (i === 0 ? 0.015 : i === 3 ? -0.015 : 0))
    k.box(g, 0.04, 0.03, z1 - z0, a.gold, x0 + 0.03, Y + sy1, (z0 + z1) / 2)
    k.box(g, 0.02, sy1 - sy0, z1 - z0, a.pinkBack, XE - 0.015, Y + (sy0 + sy1) / 2, (z0 + z1) / 2)
    const levels = [1.38, 1.78, 2.18, 2.58]
    for (const h of levels) {
      k.box(g, dep - 0.06, 0.012, z1 - z0 - 0.06, a.glass, xc + 0.01, Y + h, (z0 + z1) / 2, false)
      k.box(g, 0.006, 0.014, z1 - z0 - 0.06, a.gold, x0 + 0.035, Y + h, (z0 + z1) / 2, false)
      k.box(g, 0.004, 0.004, z1 - z0 - 0.08, a.whiteLed, x0 + 0.05, Y + h + 0.36, (z0 + z1) / 2, false)
    }
    // The goods, a card for each bay of each shelf.
    const bayW = (z1 - z0) / 3
    const row = (h: number, bay: number, fill: (p: Object3D, w: number) => void, card: Omit<EquipmentInfo, 'place'>) => {
      const grp = at(g, xc + 0.02, Y + h + 0.006, z0 + bayW * (bay + 0.5), -PI / 2)
      fill(grp, bayW - 0.12)
      info(s, grp, card, 0.008)
    }
    const spread = (n2: number, w2: number, f: (x: number, i: number) => void) => { for (let i = 0; i < n2; i++) f(-w2 / 2 + (w2 * (i + 0.5)) / n2, i) }
    const glassPink = b.pinkGlass
    const frosted = b.frostedWhite
    row(sy0 - 0.05, 0, () => {}, shopCard('Testers', 'Try before you buy', 'Lipsticks, eyeshadows and complexion shades open to try on the counter below.', [], [['Free consultation', 0]]))
    row(1.38, 0, (p, w2) => spread(5, w2, (x, i) => creamJar(s, b, p, x, 0, 0, 0, i % 2 ? b.frostedPink : frosted, spec('Rose Cloud Cream', '50 ml'))), shopCard('Rose Cloud Cream', 'Skincare · Moisturiser', 'A whipped moisturiser with rose water, ceramides and squalane: plump, dewy skin all day.', ['50 ml jar', 'For all skin types'], [['50 ml', 2450], ['Travel 15 ml', 950]], () => { const p = new Group(); creamJar(s, b, p, 0, 0, 0, 0, b.frostedPink, spec('Rose Cloud Cream', '50 ml')); return p }))
    row(1.38, 1, (p, w2) => spread(6, w2, (x) => serum(s, b, p, x, 0, 0, 0, glassPink, spec('Glow Drops', 'Serum 30 ml'))), shopCard('Glow Drops Serum', 'Skincare · Serum', 'Niacinamide, peptides and peony extract in a light serum for a glassy glow.', ['30 ml, dropper', 'Morning and night'], [['30 ml', 2850]], () => { const p = new Group(); serum(s, b, p, 0, 0, 0, 0, glassPink, spec('Glow Drops', 'Serum 30 ml')); return p }))
    row(1.38, 2, (p, w2) => spread(5, w2, (x) => toner(s, b, p, x, 0, 0, 0, spec('Petal Essence', 'Toner 150 ml'))), shopCard('Petal Essence Toner', 'Skincare · Toner', 'A hydrating essence-toner with rose and hyaluronic acid that preps skin for serum.', ['150 ml'], [['150 ml', 1650]], () => { const p = new Group(); toner(s, b, p, 0, 0, 0, 0, spec('Petal Essence', 'Toner 150 ml')); return p }))
    const shades = ['#f1d3c0', '#e8c2a4', '#dcae8b', '#c9956f', '#ad7a55', '#8a5a3c']
    row(1.78, 0, (p, w2) => spread(6, w2, (x, i) => foundation(s, b, p, x, 0, 0, 0, b.liquid(shades[i]), spec('Satin Skin', 'Foundation 30 ml'))), shopCard('Satin Skin Foundation', 'Makeup · Foundation', 'A medium-coverage, satin-finish foundation that wears 24 hours without settling.', ['30 ml glass bottle with pump', 'SPF 15', 'Twenty shades'], [['110 Porcelain', 3250], ['220 Ivory', 3250], ['330 Beige', 3250], ['440 Honey', 3250], ['550 Caramel', 3250], ['660 Cocoa', 3250]], () => { const p = new Group(); foundation(s, b, p, 0, 0, 0, 0, b.liquid(shades[2]), spec('Satin Skin', 'Foundation 30 ml')); return p }))
    row(1.78, 1, (p, w2) => spread(5, w2, (x, i) => perfume(s, b, p, (['block', 'round', 'tall'] as const)[i % 3], x, 0, 0, 0, b.liquid(['#f6c7d8', '#f3e2b0', '#e8b6e6'][i % 3], 0.6), spec('Fleur de Lune', 'EDP 50 ml'))), shopCard('Fleur de Lune', 'Fragrance · Eau de parfum', 'Pink peony and pear over musk and sandalwood: soft, luminous and long-lasting.', ['Top: pear, pink pepper', 'Heart: peony, rose', 'Base: musk, sandalwood'], [['30 ml', 4950], ['50 ml', 6950], ['100 ml', 9950]], () => { const p = new Group(); perfume(s, b, p, 'block', 0, 0, 0, 0, b.liquid('#f6c7d8', 0.6), spec('Fleur de Lune', 'EDP 50 ml')); return p }))
    row(1.78, 2, (p, w2) => spread(5, w2, (x, i) => pumpBottle(s, b, p, x, 0, 0, 0, i % 2 ? frosted : b.frostedPink, spec('Velvet Cleanse', 'Cleanser 200 ml'))), shopCard('Velvet Cleansing Milk', 'Skincare · Cleanser', 'A gentle cleansing milk that melts makeup and leaves skin soft.', ['200 ml, pump'], [['200 ml', 1450]], () => { const p = new Group(); pumpBottle(s, b, p, 0, 0, 0, 0, frosted, spec('Velvet Cleanse', 'Cleanser 200 ml')); return p }))
    row(2.18, 0, (p, w2) => spread(6, w2, (x, i) => lipGloss(s, b, p, x, 0, 0, 0, b.shade(['#e88aa4', '#d95f7c', '#f2b3c2', '#c94a6a', '#e8a0a0', '#b8455c'][i], 0.2))), shopCard('Glass Lip Gloss', 'Makeup · Lips', 'A cushiony, non-sticky gloss with a mirror shine and a hint of colour.', ['6 ml'], [['Petal', 1450], ['Rosé', 1450], ['Blush', 1450], ['Berry', 1450], ['Coral', 1450], ['Wine', 1450]]))
    row(2.18, 1, (p, w2) => spread(6, w2, (x, i) => nailPolish(s, b, p, x, 0, 0, 0, b.shade(['#f2b3c8', '#d46a92', '#b33a62', '#ead7e8', '#c793d8', '#8e2c48'][i], 0.15))), shopCard('Gel-Shine Nail Colour', 'Nails', 'A long-wearing, gel-look nail colour that dries fast.', ['10 ml'], [['Ballet', 750], ['Peony', 750], ['Raspberry', 750], ['Pearl', 750], ['Lilac', 750], ['Bordeaux', 750]]))
    row(2.18, 2, (p, w2) => spread(5, w2, (x) => mascara(s, b, p, x, 0, 0, 0)), shopCard('Lash Lift Mascara', 'Makeup · Eyes', 'Lifts, lengthens and curls without clumping; washes off with warm water.', ['9 ml', 'Ophthalmologist-tested'], [['Black', 1850], ['Brown-black', 1850]]))
    row(2.58, 0, (p, w2) => spread(4, w2, (x) => perfumeBox(s, b, p, x, 0, 0, 0, 0.07, 0.12, 0.05, b.cream, spec('Fleur de Lune', 'EDP 50 ml'))), shopCard('Fleur de Lune, boxed', 'Fragrance · Gift', 'The 50 ml in its box, ready to wrap.', ['50 ml'], [['50 ml', 6950]]))
    row(2.58, 1, (p, w2) => spread(4, w2, (x, i) => compact(s, b, p, `aesh_cmp_${i}`, x, 0, 0, 0, b.shade(['#f0cdbd', '#e3b39e', '#d6a08a', '#c08872'][i], 0.8), false)), shopCard('Silk Pressed Powder', 'Makeup · Face', 'A finely milled pressed powder in a gold mirrored compact.', ['9 g'], [['Translucent', 2250], ['Light', 2250], ['Medium', 2250], ['Deep', 2250]]))
    row(2.58, 2, (p, w2) => spread(3, w2, (x) => brushCup(s, b, p, x, 0, 0, b.ceramicWhite)), shopCard('Brush Collection', 'Tools', 'Soft vegan brushes for foundation, powder, blush, eyeshadow and blending.', ['Synthetic fibres', 'Gold ferrules'], [['Single brush', 1250], ['Set of 6', 5950]]))
    // The tester units on the counter.
    const lips = ['#c2185b', '#d81b60', '#e57373', '#ad1457', '#f48fb1', '#8e2440', '#d4626e', '#b5525e', '#e39aa8', '#a33a4a', '#ff8a80', '#7d1f35']
    const eyes = ['#e8c5b3', '#c9917b', '#8d5a4a', '#5b3a33', '#d8b8d8', '#9b6fa3', '#f0dcc8', '#b98d6a', '#e0a8b8', '#704863', '#c7b29a', '#3d2a2a']
    const faces = ['#f1d3c0', '#e8c2a4', '#dcae8b', '#c9956f', '#ad7a55', '#8a5a3c', '#f3dccb', '#d3a283']
    const tz = (i: number) => z0 + 0.45 + i * ((z1 - z0 - 0.9) / 2)
    const t1 = tester(s, a, b, g, x0 + 0.2, Y + 0.918, tz(0), -PI / 2, 'lips', lips)
    info(s, t1, shopCard('Velvet Matte Lipstick', 'Tester · Lips', 'Thirty-two shades open to try: a soft-matte, comfortable lipstick that does not dry the lips. Choose your shade.', ['3.5 g, refillable gold case', 'Vitamin E and shea'], [['01 Rose Nude', 1650], ['02 Peony', 1650], ['03 Ruby', 1650], ['04 Berry', 1650], ['05 Coral', 1650], ['06 Wine', 1650]]), 0.01)
    const t2 = tester(s, a, b, g, x0 + 0.2, Y + 0.918, tz(1), -PI / 2, 'eyes', eyes)
    info(s, t2, shopCard('Eyeshadow Quads', 'Tester · Eyes', 'Four-pan palettes of mattes and shimmers to try with the brushes provided.', ['4 × 1.5 g'], [['Rosewood', 2950], ['Lilac Dusk', 2950], ['Bronze Silk', 2950], ['Smoky Plum', 2950]]), 0.01)
    const t3 = tester(s, a, b, g, x0 + 0.2, Y + 0.918, tz(2), -PI / 2, 'face', faces)
    info(s, t3, shopCard('Shade Finder', 'Tester · Complexion', 'Every foundation and concealer shade to swatch on the jaw; our artists will match you in two minutes.', ['32 swatches'], [['Satin Skin Foundation', 3250], ['Second Skin Concealer', 1950]]), 0.01)
    e.shade.rect(xc, Y + 0.012, (z0 + z1) / 2, dep + 0.1, z1 - z0, 0, 0.35)
  }

  /* ---------- the feature wall and the cash counter (the reference's back) ---------- */
  {
    const zw = ZB - 0.012
    const cw = 0.55
    const gap = 0.04
    const sw = 1.3
    const xc = 8.78
    k.box(g, 3.7, 1.18, 0.02, a.lilacMarble, xc, Y + 0.59, zw - 0.005)
    const frame = (cx: number, cy: number, w: number, h: number, fill: Material | null) => {
      const ring = chamfer(w, h, Math.min(w, h) * 0.16)
      ring.holes.push(chamfer(w - 0.05, h - 0.05, Math.min(w, h) * 0.16 - 0.015))
      mesh(g, new ExtrudeGeometry(ring, { depth: 0.04, bevelEnabled: false }), a.gold, cx, Y + cy, zw - 0.045).rotation.y = PI
      if (fill) {
        const fg = new ShapeGeometry(chamfer(w - 0.05, h - 0.05, Math.min(w, h) * 0.16 - 0.015))
        // Its picture across it: UVs from 0 to 1 over the frame's opening.
        const pos = fg.getAttribute('position')
        const uv = fg.getAttribute('uv')
        for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + (w - 0.05) / 2) / (w - 0.05), (pos.getY(i) + (h - 0.05) / 2) / (h - 0.05))
        mesh(g, fg, fill, cx, Y + cy, zw - 0.006, false).rotation.y = PI
      }
    }
    // The great lit panel.
    const sign = (() => {
      const t = b.canvas(1024, 1024, (cx, w, h) => {
        const gr = cx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7)
        gr.addColorStop(0, '#fffafd')
        gr.addColorStop(1, '#f3d6ea')
        cx.fillStyle = gr
        cx.fillRect(0, 0, w, h)
        cx.fillStyle = '#6b4a72'
        cx.textAlign = 'center'
        cx.font = `500 ${h * 0.2}px ${SERIF}`
        cx.fillText('Aesh', w / 2, h * 0.5)
        cx.font = `500 ${h * 0.075}px ${SERIF}`
        cx.fillText('Beauty & Cosmetics', w / 2, h * 0.64)
      })
      const m = a.std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.75, roughness: 0.4 }, 0.05)
      glows.push(m)
      return m
    })()
    frame(xc, 1.95, sw, sw, sign)
    // The niches: campaign pictures and lit shelves with products.
    const pics = [0, 1, 2, 3].map((i) => {
      const t = b.canvas(256, 256, (cx, w, h) => {
        const gr = cx.createLinearGradient(0, 0, w, h)
        gr.addColorStop(0, ['#f8dbe9', '#efd9f2', '#fde4ec', '#ead4f0'][i])
        gr.addColorStop(1, ['#e7a8c8', '#c9a3dc', '#f2b1c6', '#b991d0'][i])
        cx.fillStyle = gr
        cx.fillRect(0, 0, w, h)
        // A product still life: a bottle or a lipstick and a soft shadow.
        cx.fillStyle = 'rgba(80,40,80,.18)'
        cx.beginPath()
        cx.ellipse(w / 2, h * 0.84, w * 0.3, h * 0.05, 0, 0, PI * 2)
        cx.fill()
        cx.fillStyle = ['#f4f0f2', '#e9b8cf', '#d4af6a', '#f7e6ef'][i]
        if (i % 2) {
          cx.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.52)
          cx.fillStyle = '#c9364f'
          cx.fillRect(w * 0.44, h * 0.18, w * 0.12, h * 0.13)
        } else {
          cx.fillRect(w * 0.3, h * 0.36, w * 0.4, h * 0.46)
          cx.fillStyle = '#d4af6a'
          cx.fillRect(w * 0.44, h * 0.26, w * 0.12, h * 0.1)
        }
        cx.fillStyle = 'rgba(107,74,114,.85)'
        cx.textAlign = 'center'
        cx.font = `500 ${h * 0.08}px ${SERIF}`
        cx.fillText(['Rose Cloud', 'Velvet Matte', 'Fleur de Lune', 'Glow Drops'][i], w / 2, h * 0.12)
      })
      const m = a.std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.5 }, 0.05)
      glows.push(m)
      return m
    })
    const cols = [xc - sw / 2 - gap - cw * 1.5 - gap, xc - sw / 2 - gap - cw / 2, xc + sw / 2 + gap + cw / 2, xc + sw / 2 + gap + cw * 1.5 + gap]
    const rows = [1.65 + 0.005, 2.25 + 0.025]
    let pi = 0
    cols.forEach((cx, ci) => rows.forEach((cy, ri) => {
      const isPic = (ci + ri) % 2 === 0
      frame(cx, cy, cw, 0.58, isPic ? pics[pi++ % 4] : a.pinkBack)
      if (!isPic) {
        // A small lit glass shelf with a product on it.
        const sh = at(g, cx, Y + cy - 0.12, zw - 0.09, PI)
        k.box(sh, cw - 0.08, 0.01, 0.12, a.glass, 0, 0, 0, false)
        const key = (ci + ri) % 4
        if (key === 1) perfume(s, b, sh, 'round', 0, 0.005, 0, 0, b.liquid('#f3e2b0', 0.6), spec('Fleur de Lune', 'EDP 100 ml'), 1.2)
        else if (key === 3) creamJar(s, b, sh, 0, 0.005, 0, 0, b.frostedPink, spec('Rose Cloud Cream', '50 ml'), 0.04)
        else serum(s, b, sh, 0, 0.005, 0, 0, b.pinkGlass, spec('Glow Drops', 'Serum 30 ml'))
        info(s, sh, shopCard(key === 1 ? 'Fleur de Lune 100 ml' : key === 3 ? 'Rose Cloud Cream' : 'Glow Drops Serum', 'Feature niche', 'The season\'s hero, lit in the feature wall.', [], key === 1 ? [['100 ml', 9950]] : key === 3 ? [['50 ml', 2450]] : [['30 ml', 2850]]), 0.008)
      }
    }))
    // A row of slim frames across the top.
    for (let i = 0; i < 5; i++) frame(xc - 1.4 + i * 0.7, 2.86, 0.66, 0.24, a.pinkBack)
    // The panel's card, on the panel itself: join the Aesh Circle.
    const hit = new Mesh(new PlaneGeometry(sw - 0.1, sw - 0.1), new MeshStandardMaterial({ visible: false }))
    hit.position.set(xc, Y + 1.95, zw - 0.02)
    hit.rotation.y = PI
    g.add(hit)
    info(s, hit, {
      title: 'Aesh Beauty & Cosmetics', kind: 'Luxury curation',
      body: 'A curated house of makeup, skincare and fragrance. Join the Aesh Circle for 10% off today and every visit, birthday gifts and first access to new collections.',
      specs: ['Free makeovers at the vanity', 'Gift wrapping and samples', 'Shade matching in two minutes'],
      action: { label: circle ? 'Member' : 'Join the Aesh Circle', run: () => { circle = true; return 'Welcome to the Aesh Circle: 10% off is applied at the cash counter.' } },
    })

    // The cash counter: white marble, gold trims, the name on its front.
    const x0 = xc - 0.82
    const x1 = xc + 0.82
    const z0 = 12.0
    const z1 = 12.55
    k.box(g, x1 - x0 - 0.06, 0.08, z1 - z0 - 0.06, a.black, xc, Y + 0.04, (z0 + z1) / 2)
    k.box(g, x1 - x0, 0.92, z1 - z0, a.whiteMarble, xc, Y + 0.08 + 0.46, (z0 + z1) / 2)
    k.soft(g, x1 - x0 + 0.04, 0.04, z1 - z0 + 0.04, 0.006, a.whiteMarble, xc, Y + 1.02, (z0 + z1) / 2)
    for (const yy of [0.12, 0.98]) k.box(g, x1 - x0 + 0.01, 0.012, 0.006, a.gold, xc, Y + yy, z0 - 0.004, false)
    for (const xx of [x0, x1]) k.box(g, 0.012, 0.88, z1 - z0 + 0.01, a.gold, xx, Y + 0.54, (z0 + z1) / 2, false)
    const nm = b.canvas(1024, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#c9a25e'
      cx.textAlign = 'center'
      cx.font = `500 ${h * 0.55}px ${SERIF}`
      cx.fillText('Aesh', w / 2, h * 0.6)
      cx.font = `500 ${h * 0.14}px ${SANS}`
      cx.fillText('B E A U T Y   &   C O S M E T I C S', w / 2, h * 0.88)
    })
    decal(g, a.std({ map: nm, transparent: true, alphaTest: 0.3, metalness: 0.85, roughness: 0.25 }, 1.0), 0.9, 0.225, xc, Y + 0.6, z0 - 0.003, PI)
    // On it: the screen facing the staff with the customer's display, the card terminal, gift bags.
    const scr = b.canvas(384, 240, (cx, w, h) => {
      cx.fillStyle = '#fbf3f8'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#b07fc0'
      cx.fillRect(0, 0, w, 40)
      cx.fillStyle = '#ffffff'
      cx.font = `500 26px ${SERIF}`
      cx.fillText('Aesh · Your bag', 14, 28)
      cx.fillStyle = '#6b4a72'
      cx.font = `500 20px ${SANS}`
      cx.fillText('Tap to see your bag and pay', 14, h * 0.55)
    })
    const sm = a.std({ map: scr, emissiveMap: scr, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.3 }, 0.1)
    glows.push(sm)
    const mon = at(g, xc - 0.35, Y + 1.04, (z0 + z1) / 2, PI)
    k.box(mon, 0.16, 0.008, 0.12, b.whiteGloss, 0, 0.004, 0)
    k.box(mon, 0.03, 0.22, 0.015, b.whiteGloss, 0, 0.11, -0.03)
    k.soft(mon, 0.42, 0.28, 0.02, 0.008, b.whiteGloss, 0, 0.3, -0.005)
    const mb = button(mon, 'till', 'Customer screen', 'See your bag and pay', 0, 0.3, 0.0105, () => show(payCard()), 'aesh')
    mesh(mb, new PlaneGeometry(0.39, 0.24), sm, 0, 0, 0, false)
    const term = at(g, xc + 0.3, Y + 1.04, z0 + 0.12, PI)
    const tb = button(term, 'pay', 'Card terminal', 'Pay', 0, 0.03, 0, () => show(payCard()), 'aesh')
    k.soft(tb, 0.08, 0.03, 0.15, 0.01, b.blackGloss, 0, 0, 0).rotation.x = -0.3
    for (let i = 0; i < 2; i++) {
      const bg = at(g, xc + 0.6 - i * 0.09, Y + 1.04, (z0 + z1) / 2 + 0.05, PI + i * 0.3)
      k.box(bg, 0.16, 0.2, 0.07, a.lilac, 0, 0.1, 0)
      tube(bg, [-0.04, 0.2, 0], [0.04, 0.2, 0], 0.003, a.gold)
      mesh(bg, new TorusGeometry(0.04, 0.003, 6, 16, PI), a.gold, 0, 0.2, 0, false)
    }
    e.shade.rect(xc, Y + 0.012, (z0 + z1) / 2, x1 - x0 + 0.1, z1 - z0 + 0.1, 0, 0.4)
  }

  /* ---------- the makeup vanity on the west (the reference's right) ---------- */
  {
    const x0 = XW
    const x1 = XW + 0.5
    const z0 = 10.35
    const z1 = 12.45
    const xc = (x0 + x1) / 2
    k.box(g, x1 - x0, 0.86, z1 - z0, a.lilac, xc, Y + 0.08 + 0.43, (z0 + z1) / 2)
    k.box(g, x1 - x0 - 0.06, 0.08, z1 - z0 - 0.06, a.black, xc - 0.02, Y + 0.04, (z0 + z1) / 2)
    k.soft(g, x1 - x0 + 0.04, 0.035, z1 - z0 + 0.02, 0.005, a.whiteMarble, xc + 0.015, Y + 0.96, (z0 + z1) / 2)
    k.box(g, 0.006, 0.01, z1 - z0, a.gold, x1 + 0.036, Y + 0.937, (z0 + z1) / 2, false)
    for (let i = 0; i < 3; i++) {
      const w = (z1 - z0) / 3
      const d = new Group()
      d.name = `drawer_aesh_vanity_${i}`
      d.userData.label = 'Drawer'
      d.userData.slide = [0.3, 0, 0]
      d.position.set(x1 + 0.012, Y + 0.78, z0 + w * (i + 0.5))
      g.add(d)
      k.soft(d, 0.022, 0.18, w - 0.012, 0.004, a.lilac, 0, 0, 0).userData.front = true
      k.box(d, 0.02, 0.012, 0.14, a.gold, 0.02, 0, 0)
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, 0.36, 0.006, w - 0.05, b.whiteMatte, -0.2, -0.07, 0, false)
      for (let j = 0; j < 6; j++) {
        const br = mesh(c, new CylinderGeometry(0.004, 0.003, 0.17, 8), b.blackGloss, -0.2, -0.06, -w / 2 + 0.06 + j * 0.05, false)
        br.rotation.x = PI / 2
      }
    }
    const mirrorZ = [10.9, 11.9]
    mirrorZ.forEach((mz, i) => {
      const mg = archMirror(a, g, XW + 0.005, Y + 1.05, mz, PI / 2, 0.5, 1.15, `m${i}`, glows)
      info(s, mg, {
        title: `Makeover Seat ${i + 1}`, kind: 'Makeup vanity',
        body: 'Sit with one of our artists for a free 15-minute makeover, or a full look for an occasion. The mirror\'s light has a touch sensor at its foot.',
        specs: ['Free 15-minute makeover with any purchase', 'Full occasion look · ₹ 3,500', 'Lessons by appointment'],
        choices: { label: 'Book', options: ['Free makeover · today 4:30', 'Free makeover · today 5:15', 'Occasion look · ₹ 3,500 · tomorrow 11:00'] },
        action: { label: 'Book this seat', run: (pick) => { if (!pick) return 'Choose a time first.'; if (pick.includes('3,500')) bag.push({ name: 'Occasion makeup look', price: 3500 }); return `Booked: ${pick.split(' · ')[0]} at seat ${i + 1}, ${pick.split(' · ').pop()}. See you then!` } },
      })
      barStool(s, a, g, x1 + 0.45, mz, -PI / 2, `stool${i}`)
      // On the top: palettes, a compact, brushes in a cup, a tissue box.
      palette(s, b, g, `aesh_vpal_${i}`, xc + 0.08, Y + 0.978, mz - 0.33, PI / 2, ['#e8c5b3', '#c9917b', '#8d5a4a', '#d8b8d8', '#9b6fa3', '#f0dcc8', '#b98d6a', '#e0a8b8', '#704863', '#c7b29a', '#3d2a2a', '#f4d6c6'], b.blackGloss, true)
      brushCup(s, b, g, xc - 0.1, Y + 0.978, mz + 0.35, b.ceramicWhite)
    })
    lathe(g, [[0.001, 0], [0.05, 0], [0.05, 0.08], [0.001, 0.08]], b.ceramicWhite, xc - 0.06, Y + 0.978, 11.4, 4)
    e.shade.rect(xc, Y + 0.012, (z0 + z1) / 2, 0.6, z1 - z0, 0, 0.35)
  }

  /* ---------- the island and the chandelier ---------- */
  {
    const cx = 7.25
    const cz = 11.05
    const L = 1.5
    const W = 0.76
    k.box(g, L - 0.06, 0.08, W - 0.06, a.black, cx, Y + 0.04, cz)
    // The base: fluted white marble panels between gold corners, doors on the long sides.
    for (const sz of [-1, 1]) {
      for (const [i, sx] of [[0, -1], [1, 1]] as const) {
        const d = new Group()
        d.name = `door_aesh_island_${sz > 0 ? 'b' : 'f'}_${i}`
        d.userData.label = 'Cupboard door'
        d.userData.openAngle = sx * sz * 1.5
        d.position.set(cx + sx * (L / 2 - 0.02), Y + 0.08, cz + sz * (W / 2))
        d.rotation.y = sz > 0 ? 0 : PI
        g.add(d)
        const dw = L / 2 - 0.03
        mbox(d, dw, 0.7, 0.02, a.fluted, (-sx * sz * dw) / 2, 0.35, 0.0).userData.front = true
      }
    }
    for (const sx of [-1, 1]) mbox(g, 0.02, 0.7, W, a.fluted, cx + sx * L / 2, Y + 0.43, cz)
    k.box(g, L - 0.04, 0.7, W - 0.04, a.lilac, cx, Y + 0.43, cz)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(g, 0.03, 0.72, 0.03, a.gold, cx + sx * L / 2, Y + 0.44, cz + sz * W / 2)
    // Deck one at 0.8, deck two at 1.05, deck three at 1.25: white tops with gold edges, lit under their lips.
    const deck = (w: number, d: number, y0: number, h: number) => {
      k.box(g, w - 0.02, h, d - 0.02, a.lilac, cx, Y + y0 + h / 2, cz)
      k.soft(g, w, 0.03, d, 0.005, b.whiteGloss, cx, Y + y0 + h + 0.015, cz)
      k.box(g, w + 0.004, 0.008, d + 0.004, a.gold, cx, Y + y0 + h + 0.004, cz, false)
      k.box(g, w - 0.04, 0.006, d - 0.04, a.whiteLed, cx, Y + y0 + h - 0.006, cz, false)
    }
    deck(L, W, 0.78, 0.0)
    deck(1.05, 0.46, 0.81, 0.22)
    deck(0.6, 0.24, 1.06, 0.2)
    const ty = (lvl: number) => Y + [0.81, 1.06, 1.29][lvl]
    const items = (lvl: number, dz: number, n: number, width: number, f: (p: Object3D, x: number, i: number) => void, card: Omit<EquipmentInfo, 'place'>, yaw = 0) => {
      const grp = at(g, cx, ty(lvl), cz + dz, yaw)
      for (let i = 0; i < n; i++) f(grp, -width / 2 + (width * (i + 0.5)) / n, i)
      info(s, grp, card, 0.006)
    }
    const fShades = ['#f1d3c0', '#e8c2a4', '#dcae8b', '#c9956f', '#ad7a55']
    items(0, -0.3, 7, 1.3, (p, x, i) => foundation(s, b, p, x, 0, 0, 0, b.liquid(fShades[i % 5]), spec('Satin Skin', 'Foundation 30 ml')), shopCard('Satin Skin Foundation', 'Makeup · Foundation', 'The bestseller, shade by shade along the front of the island.', ['30 ml', 'SPF 15'], [['110 Porcelain', 3250], ['220 Ivory', 3250], ['330 Beige', 3250], ['440 Honey', 3250], ['550 Caramel', 3250]], () => { const p = new Group(); foundation(s, b, p, 0, 0, 0, 0, b.liquid(fShades[2]), spec('Satin Skin', 'Foundation 30 ml')); return p }))
    items(0, 0.3, 6, 1.3, (p, x, i) => lipGloss(s, b, p, x, 0, 0, 0, b.shade(['#e88aa4', '#d95f7c', '#f2b3c2', '#c94a6a', '#e8a0a0', '#b8455c'][i], 0.2)), shopCard('Glass Lip Gloss', 'Makeup · Lips', 'Mirror-shine gloss in six shades.', ['6 ml'], [['Petal', 1450], ['Rosé', 1450], ['Blush', 1450], ['Berry', 1450]]), PI)
    items(1, -0.12, 5, 0.9, (p, x, i) => perfume(s, b, p, (['round', 'block', 'tall'] as const)[i % 3], x, 0, 0, 0, b.liquid(['#f6c7d8', '#f3e2b0', '#e8b6e6'][i % 3], 0.6), spec('Fleur de Lune', 'EDP')), shopCard('Fleur de Lune Collection', 'Fragrance', 'Three flacons of the house scent: the round 30 ml, the block 50 ml and the tall 100 ml.', ['Eau de parfum'], [['30 ml', 4950], ['50 ml', 6950], ['100 ml', 9950]], () => { const p = new Group(); perfume(s, b, p, 'round', 0, 0, 0, 0, b.liquid('#f6c7d8', 0.6), spec('Fleur de Lune', 'EDP')); return p }))
    items(1, 0.12, 5, 0.9, (p, x, i) => compact(s, b, p, `aesh_isl_${i}`, x, 0, 0, PI, b.shade(['#f0cdbd', '#e3b39e', '#d6a08a', '#c08872', '#f4d9cf'][i], 0.8), i % 2 === 0), shopCard('Silk Pressed Powder', 'Makeup · Face', 'Gold mirrored compacts, open to show the powder.', ['9 g'], [['Translucent', 2250], ['Light', 2250], ['Medium', 2250]]))
    items(2, 0, 4, 0.5, (p, x) => serum(s, b, p, x, 0, 0, 0, b.pinkGlass, spec('Glow Drops', 'Serum 30 ml')), shopCard('Glow Drops Serum', 'Skincare · Serum', 'The hero serum at the top of the island.', ['30 ml'], [['30 ml', 2850], ['Duo 2 × 30 ml', 5200]]))
    e.shade.rect(cx, Y + 0.012, cz, L + 0.12, W + 0.12, 0, 0.45)
    // The chandelier in the tray over it.
    const core = a.std({ color: '#fff7fb', emissive: '#fff0f7', emissiveIntensity: 2.4, roughness: 0.3 }, 0)
    glows.push(core)
    const ch = chandelier(a, g, cx, Y + C1, cz, core)
    info(s, ch, { title: 'Crystal Chandelier', kind: 'Feature light', body: 'A cascade of more than two thousand cut crystals on three gold rings, longest at the centre so the whole falls in a soft cone, lit from within: the centrepiece over the island.', specs: ['1.5 m across, 1 m drop', 'K9 cut crystal, gold-finish rings', 'Warm white LED core, on the display switch'] }, 0.02)
  }

  /* ---------- the storefront on z = 9.8: lilac marble, glass, the lit name ---------- */
  {
    const glassTop = Y + e.glass
    const frame = a.gold
    box(s, 4.6, 11.3, Y + e.ceiling, e.soffit, FZ - 0.075, FZ + 0.075, e.m.wallPaint)
    const fasciaMarble = a.std({ map: a.lilacMarble.map, emissiveMap: a.lilacMarble.map, emissive: '#ffffff', emissiveIntensity: 0.32, roughness: 0.14 }, 0.75)
    glows.push(fasciaMarble)
    mbox(g, 6.7, e.ceiling - e.glass, 0.14, fasciaMarble, 7.95, (glassTop + Y + e.ceiling) / 2, FZ - 0.07)
    const nameT = b.canvas(2048, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.shadowColor = 'rgba(255,170,220,.95)'
      cx.shadowBlur = 22
      cx.fillStyle = '#ffffff'
      cx.textAlign = 'center'
      cx.font = `600 ${h * 0.56}px ${SERIF}`
      cx.fillText('Aesh Beauty & Cosmetics', w / 2, h * 0.58)
      cx.shadowBlur = 8
      cx.font = `500 ${h * 0.16}px ${SANS}`
      cx.fillText('L U X U R Y   C U R A T I O N', w / 2, h * 0.88)
    })
    const nmMat = a.std({ map: nameT, emissiveMap: nameT, emissive: '#ffffff', emissiveIntensity: 1.3, transparent: true, depthWrite: false }, 0)
    glows.push(nmMat)
    decal(g, nmMat, 4.6, 0.575, 7.95, (glassTop + Y + e.ceiling) / 2, FZ - 0.142, PI)
    k.box(g, 6.6, 0.008, 0.012, a.pinkLed, 7.95, glassTop + 0.008, FZ - 0.14, false)
    // Lilac marble pilasters at the ends and either side of the doors; slim gold frames.
    for (const [x0, x1] of [[4.6, 4.85], [DX0 - 0.2, DX0], [DX1, DX1 + 0.2], [11.05, 11.3]] as const) mbox(g, x1 - x0, e.glass, 0.18, a.lilacMarble, (x0 + x1) / 2, Y + e.glass / 2, FZ)
    box(s, 4.85, 11.05, glassTop - 0.05, glassTop, FZ - 0.03, FZ + 0.03, frame)
    box(s, DX0, DX1, Y + 2.68, Y + 2.73, FZ - 0.03, FZ + 0.03, frame)
    pane(s, g, 4.87, FZ, DX0 - 0.22, FZ, Y + 0.03, glassTop - 0.05)
    pane(s, g, DX1 + 0.22, FZ, 11.03, FZ, Y + 0.03, glassTop - 0.05)
    pane(s, g, DX0 + 0.01, FZ, DX1 - 0.01, FZ, Y + 2.73, glassTop - 0.05)
    for (const x of [4.86, DX0 - 0.21, DX1 + 0.21, 11.04]) box(s, x - 0.01, x + 0.01, Y, glassTop, FZ - 0.02, FZ + 0.02, frame)
    const left = at(g, DX0, Y, FZ + 0.06, 0)
    swingLeaf(s, left, 'aesh_l', 1.08, 2.64, frame, -(PI - 0.06), true)
    const right = at(g, DX1, Y, FZ + 0.06, PI)
    swingLeaf(s, right, 'aesh_r', 1.08, 2.64, frame, PI - 0.06, true)
    k.box(g, DX1 - DX0, 0.008, 0.22, a.gold, (DX0 + DX1) / 2, Y + 0.004, FZ, false)
    e.shade.foot(4.6, FZ - 0.09, 11.3, FZ - 0.09, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  for (const m of glows) display.glows.push(m)
  lamp(s, 7.25, Y + 2.6, 11.05, 6, 6, '#fff0f6')
  lamp(s, 10.2, Y + 2.9, 11.5, 6, 6, '#fff4f8')
  lamp(s, 5.6, Y + 2.9, 11.4, 5, 6, '#fff4f8')
  lamp(s, 8.8, Y + 2.9, 12.3, 3, 5, '#ffd9ec')
  {
    const sw = new Group()
    sw.position.set(XW + 0.012, Y + 1.2, 10.05)
    sw.rotation.y = PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'aesh', ['switch', 'switch'], { plate: a.gold, rocker: a.gold, dark: a.black, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_aesh_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_aesh_1') o.userData.label = 'Chandelier, shelves & signs'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
