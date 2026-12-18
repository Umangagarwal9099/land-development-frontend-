import { DoubleSide, Group, MeshPhysicalMaterial, MeshStandardMaterial, type Material, type MeshStandardMaterialParameters, type Object3D } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'
import { cabinetDoor, door, info, lamp, toggle } from '../ground/interact'
import { architrave, wallX, wallZ } from '../ground/shell'
import { bake, mover, tube, type L1 } from '../first/parts'

/*
 * The service and wellness kit for the hotel's remaining areas (L1 spa spine, L2 service core and
 * corridors, L3 sky wing, drum and roof): the finishes the existing palettes lack — painted block,
 * epoxy, galvanised duct, coloured pipe, plant casings, sauna timber, steam mosaic, roof deck — and
 * the fixtures built from them, each proportioned from manufacturers' catalogue sizes (a 600 × 1000 mm
 * 42U rack, a 2.0 × 1.4 m AHU section, 1.8 m linen shelving at 450 mm pitch, and so on).
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })

const noise = (base: string, fleck: string, n: number, seed: number, joint?: { w: number; h: number; c: string }): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${fleck},${0.05 + r() * 0.16})`
    const s = 1 + r() * 3
    g.fillRect(r() * w, r() * h, s, s)
  }
  if (joint) {
    g.strokeStyle = joint.c
    g.lineWidth = 2
    for (let y = 0; y <= h; y += joint.h) g.strokeRect(-2, y, w + 4, 0.01)
    for (let y = 0, row = 0; y < h; y += joint.h, row++) for (let x = (row % 2) * joint.w / 2; x <= w; x += joint.w) {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x, y + joint.h)
      g.stroke()
    }
  }
}
/** Boards: timber in planks with grain, for the sauna, the roof deck, the yoga floor. */
const boards = (tones: string[], seam: string, pitch: number, seed: number, grain = 0.12): Paint => (g, w, h) => {
  const r = rng(seed)
  const n = Math.round(h / pitch)
  for (let i = 0; i < n; i++) {
    g.fillStyle = tones[Math.floor(r() * tones.length)]
    g.fillRect(0, i * pitch, w, pitch)
    for (let k = 0; k < 26; k++) {
      g.strokeStyle = `rgba(60,36,18,${grain * r()})`
      g.lineWidth = 1 + r() * 1.5
      const y = i * pitch + r() * pitch
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 6, w * 0.6, y + (r() - 0.5) * 6, w, y + (r() - 0.5) * 4)
      g.stroke()
    }
    g.fillStyle = seam
    g.fillRect(0, i * pitch, w, 2)
    const cut = r() * w
    g.fillRect(cut, i * pitch, 2, pitch)
  }
}
/** Small square mosaic, in two or three tones with grout, for the steam room. */
const mosaic = (tones: string[], grout: string, cell: number, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = grout
  g.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    g.fillStyle = tones[Math.floor(r() * tones.length)]
    g.fillRect(x + 1.5, y + 1.5, cell - 3, cell - 3)
  }
}
const stripes = (a: string, b: string): Paint => (g, w, h) => {
  g.fillStyle = a
  g.fillRect(0, 0, w, h)
  g.fillStyle = b
  for (let x = -h; x < w; x += 64) {
    g.beginPath()
    g.moveTo(x, h)
    g.lineTo(x + 32, h)
    g.lineTo(x + 32 + h, 0)
    g.lineTo(x + h, 0)
    g.fill()
  }
}
/** A grid of panels with pressed bolts: GRP sectional water tanks. */
const tankPanels: Paint = (g, w, h) => {
  g.fillStyle = '#6d8796'
  g.fillRect(0, 0, w, h)
  const c = w / 4
  for (let y = 0; y < h; y += c) for (let x = 0; x < w; x += c) {
    const gr = g.createRadialGradient(x + c / 2, y + c / 2, 4, x + c / 2, y + c / 2, c * 0.7)
    gr.addColorStop(0, 'rgba(255,255,255,.12)')
    gr.addColorStop(1, 'rgba(0,0,0,.18)')
    g.fillStyle = gr
    g.fillRect(x, y, c, c)
    g.fillStyle = 'rgba(30,40,46,.55)'
    for (let k = 4; k < c; k += c / 8) {
      g.fillRect(x + k, y + 2, 3, 3)
      g.fillRect(x + 2, y + k, 3, 3)
    }
  }
}
const grassPaint: Paint = (g, w, h) => {
  const r = rng(77)
  g.fillStyle = '#4d6b34'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 26000; i++) {
    g.strokeStyle = `rgba(${90 + r() * 60},${120 + r() * 60},${50 + r() * 30},.5)`
    const x = r() * w
    const y = r() * h
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 4)
    g.stroke()
  }
}
/** Grating: the plant deck's walkways. */
const gratePaint: Paint = (g, w, h) => {
  g.fillStyle = '#2b2d2e'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#9aa0a3'
  for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 3, h)
  for (let y = 0; y < h; y += 40) g.fillRect(0, y, w, 3)
}

export type ServiceFinishes = ReturnType<typeof serviceFinishes>

export function serviceFinishes(k: Kit, lighting: Lighting) {
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const paint = (color: string, rough = 0.85) => std({ color, roughness: rough, envMapIntensity: 0.35 })
  return {
    /* --- back of house --- */
    block: std({ map: metric(512, 512, noise('#e4e1da', '120,115,105', 9000, 11, { w: 220, h: 110, c: 'rgba(120,115,105,.22)' }), 0.9, 0.9), roughness: 0.92, envMapIntensity: 0.3 }),
    paintWall: paint('#e8e5df', 0.9),
    epoxy: new MeshPhysicalMaterial({ map: metric(512, 512, noise('#8b928f', '40,45,44', 7000, 12), 2, 2), roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.45 }),
    epoxyGreen: new MeshPhysicalMaterial({ map: metric(512, 512, noise('#5f7468', '30,40,34', 7000, 13), 2, 2), roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.4 }),
    vinyl: std({ map: metric(512, 512, noise('#a9a59b', '70,66,60', 12000, 14), 1.5, 1.5), roughness: 0.6, envMapIntensity: 0.3 }),
    concrete: std({ map: metric(512, 512, noise('#a6a39b', '60,58,52', 14000, 15), 2.5, 2.5), roughness: 0.95, envMapIntensity: 0.2 }),
    hazard: std({ map: k.tex.painted(256, 32, stripes('#e3b21a', '#1c1c1c')), roughness: 0.6 }),
    yellow: std({ color: '#e0b11c', roughness: 0.55 }),
    red: std({ color: '#b3261e', roughness: 0.45, metalness: 0.1 }),
    pipeGreen: std({ color: '#3b6e4e', roughness: 0.45, metalness: 0.15 }),
    pipeBlue: std({ color: '#2f5c93', roughness: 0.45, metalness: 0.15 }),
    lagging: std({ color: '#d9d6cf', roughness: 0.55, metalness: 0.45, envMapIntensity: 0.6 }),
    galv: std({ color: '#aeb3b4', roughness: 0.42, metalness: 0.75, envMapIntensity: 0.8 }),
    panelGrey: std({ color: '#d4d6d2', roughness: 0.45, metalness: 0.15, envMapIntensity: 0.5 }),
    rack: std({ color: '#18191b', roughness: 0.5, metalness: 0.35 }),
    perforated: std({ color: '#222326', roughness: 0.55, metalness: 0.4, transparent: true, opacity: 0.88 }),
    ahu: std({ color: '#c8ccca', roughness: 0.4, metalness: 0.35, envMapIntensity: 0.6 }),
    frp: std({ color: '#8f9da3', roughness: 0.55, metalness: 0.05 }),
    tank: std({ map: metric(512, 512, tankPanels, 2.0, 2.0), roughness: 0.6 }),
    grate: std({ map: metric(256, 256, gratePaint, 0.4, 0.4), roughness: 0.6, metalness: 0.5 }),
    steelShelf: std({ color: '#d8dadb', roughness: 0.35, metalness: 0.6, envMapIntensity: 0.7 }),
    hdpe: std({ color: '#2d4f6c', roughness: 0.6 }),
    wcTile: std({ map: metric(512, 512, noise('#f1efea', '150,145,135', 2000, 16, { w: 128, h: 64, c: 'rgba(150,145,135,.35)' }), 1.2, 0.6), roughness: 0.3, envMapIntensity: 0.4 }),
    /* --- linen --- */
    white: std({ color: '#f3f1ec', roughness: 0.95, envMapIntensity: 0.2 }),
    cream: std({ color: '#e6dccb', roughness: 0.95, envMapIntensity: 0.2 }),
    sage: std({ color: '#9aa58f', roughness: 0.95, envMapIntensity: 0.2 }),
    taupe: std({ color: '#8d7f71', roughness: 0.95, envMapIntensity: 0.2 }),
    laundry: std({ color: '#3b4250', roughness: 0.95 }),
    /* --- wellness --- */
    aspen: std({ map: metric(512, 512, boards(['#d8b07c', '#d3a874', '#dcb684', '#cfa36c'], 'rgba(90,60,30,.55)', 64, 21), 1.0, 0.75), roughness: 0.75, envMapIntensity: 0.25 }),
    sauna: std({ map: metric(512, 512, boards(['#b98a55', '#b2834f', '#c2945e'], 'rgba(70,45,20,.6)', 48, 22), 1.0, 0.56), roughness: 0.78, envMapIntensity: 0.2 }),
    stones: std({ color: '#3a3836', roughness: 0.9 }),
    stonesHot: lighting.glow(std({ color: '#3a3532', emissive: '#ff5a1a', emissiveIntensity: 0.0, roughness: 0.9 }), 0.5),
    steamTile: std({ map: metric(512, 512, mosaic(['#5f7b80', '#6f8c90', '#56706f', '#7b9699'], '#c9cfcb', 32, 23), 0.4, 0.4), roughness: 0.25, envMapIntensity: 0.6 }),
    steam: new MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, depthWrite: false, roughness: 1, side: DoubleSide }),
    yogaOak: std({ map: metric(512, 512, boards(['#c9a57a', '#c29e72', '#ceac83', '#bd986b'], 'rgba(80,55,30,.35)', 42, 24, 0.08), 1.6, 1.3), roughness: 0.55, envMapIntensity: 0.35 }),
    mat: std({ color: '#7b8c78', roughness: 0.95 }),
    matClay: std({ color: '#a8735a', roughness: 0.95 }),
    matSand: std({ color: '#cdbb9c', roughness: 0.95 }),
    leatherBlack: std({ color: '#1d1c1b', roughness: 0.45, envMapIntensity: 0.5 }),
    /* --- the roof --- */
    deck: std({ map: metric(512, 512, boards(['#8a6446', '#7f5b3f', '#94704f', '#866044'], 'rgba(30,18,10,.8)', 36, 25, 0.1), 2.0, 2.0), roughness: 0.7, envMapIntensity: 0.25 }),
    paver: std({ map: metric(512, 512, noise('#cfc6b6', '110,100,90', 6000, 26, { w: 256, h: 128, c: 'rgba(90,82,72,.6)' }), 1.2, 0.6), roughness: 0.75, envMapIntensity: 0.25 }),
    grass: std({ map: metric(512, 512, grassPaint, 1.5, 1.5), roughness: 0.95, envMapIntensity: 0.1 }),
    gravel: std({ map: metric(512, 512, noise('#bdb6aa', '70,66,60', 30000, 27), 0.8, 0.8), roughness: 0.95, envMapIntensity: 0.1 }),
    cushion: std({ color: '#e9e3d6', roughness: 0.95, envMapIntensity: 0.15 }),
    cushionGrey: std({ color: '#8d8a84', roughness: 0.95, envMapIntensity: 0.15 }),
    rope: std({ color: '#7a7266', roughness: 0.9 }),
    fire: glow({ color: '#ff8a3a', emissive: '#ff7a2a', emissiveIntensity: 2.2, transparent: true, opacity: 0.85, depthWrite: false }, 1),
    /* --- signals --- */
    green: glow({ color: '#1c8a43', emissive: '#22c55e', emissiveIntensity: 1.4 }, 1),
    amber: glow({ color: '#a86a10', emissive: '#f59e0b', emissiveIntensity: 1.2 }, 1),
    blueLed: glow({ color: '#1e3a8a', emissive: '#60a5fa', emissiveIntensity: 1.3 }, 1),
    exit: glow({ color: '#178a46', emissive: '#22c55e', emissiveIntensity: 1.1 }, 1),
    warm: glow({ color: '#ffe2bd', emissive: '#ffd9a8', emissiveIntensity: 1.6 }, 0.9),
  }
}

/* ======================================================================================
 * The fixtures. `a` is the area; every piece lands in `p` (default the area's group).
 * ==================================================================================== */

export type SA = L1 & { s: ServiceFinishes }
type R = { x0: number; x1: number; z0: number; z1: number }
const PI = Math.PI

/** A group turned to face `ry` at (x, z) on the area's floor. */
export const place = (a: SA, x: number, z: number, ry = 0, p: Object3D = a.g, y = a.fl) => {
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  p.add(g)
  return g
}

/** A floor of a given finish over a rectangle: 20 mm proud of the slab. */
export function lay(a: SA, mat: Material, r: R, t = 0.02) {
  a.h.span(a.g, mat, r.x0, r.x1, a.fl - t, a.fl, r.z0, r.z1)
}

/** A flat ceiling with a slot of LED at its edge: a plaster or tile ceiling. */
export function lid(a: SA, mat: Material, r: R, h: number) {
  a.h.span(a.g, mat, r.x0, r.x1, a.fl + h, a.fl + h + 0.02, r.z0, r.z1)
}

/** Recessed LED panels (600 × 600 or 1200 × 300) on a grid: the back-of-house ceiling light. */
export function ledPanels(a: SA, r: R, h: number, pitch = 2.4, long = false) {
  const nx = Math.max(1, Math.round((r.x1 - r.x0) / pitch))
  const nz = Math.max(1, Math.round((r.z1 - r.z0) / pitch))
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = r.x0 + ((i + 0.5) * (r.x1 - r.x0)) / nx
    const z = r.z0 + ((j + 0.5) * (r.z1 - r.z0)) / nz
    a.h.box(a.g, long ? 1.2 : 0.6, 0.012, long ? 0.3 : 0.6, a.lit.downlight, x, a.fl + h - 0.006, z)
  }
}

/** Battens (IP65 linear fittings) hung from the slab: a plant room's light. */
export function battens(a: SA, r: R, y: number, alongZ = true, pitch = 2.6) {
  const n = Math.max(1, Math.round(((alongZ ? r.x1 - r.x0 : r.z1 - r.z0)) / pitch))
  for (let i = 0; i < n; i++) {
    const u = (alongZ ? r.x0 : r.z0) + ((i + 0.5) * (alongZ ? r.x1 - r.x0 : r.z1 - r.z0)) / n
    const m0 = (alongZ ? r.z0 : r.x0) + 0.8
    const m1 = (alongZ ? r.z1 : r.x1) - 0.8
    for (let v = m0; v + 1.5 <= m1 + 0.01; v += Math.max(1.6, (m1 - m0) / Math.max(1, Math.round((m1 - m0) / 3)))) {
      const c = v + 0.75
      if (alongZ) {
        a.h.span(a.g, a.s.panelGrey, u - 0.04, u + 0.04, a.fl + y - 0.06, a.fl + y, c - 0.75, c + 0.75)
        a.h.span(a.g, a.lit.led, u - 0.03, u + 0.03, a.fl + y - 0.066, a.fl + y - 0.06, c - 0.72, c + 0.72)
      } else {
        a.h.span(a.g, a.s.panelGrey, c - 0.75, c + 0.75, a.fl + y - 0.06, a.fl + y, u - 0.04, u + 0.04)
        a.h.span(a.g, a.lit.led, c - 0.72, c + 0.72, a.fl + y - 0.066, a.fl + y - 0.06, u - 0.03, u + 0.03)
      }
    }
  }
}

/** A plain wall lining (paint, tile, stone) on one face of a plan line, between u0 and u1. */
export function line(a: SA, mat: Material, axis: 'x' | 'z', at: number, from: number, to: number, face: 1 | -1, y0 = 0, y1 = 3.0, t = 0.012) {
  const o0 = at + face * 0.075
  const o1 = o0 + face * t
  const [p0, p1] = [Math.min(o0, o1), Math.max(o0, o1)]
  if (axis === 'z') a.h.span(a.g, mat, p0, p1, a.fl + y0, a.fl + y1, from, to)
  else a.h.span(a.g, mat, from, to, a.fl + y0, a.fl + y1, p0, p1)
}

/** A sign on a wall face: a plate painted with a word (and a line under it). */
export function sign(a: SA, axis: 'x' | 'z', at: number, u: number, y: number, face: 1 | -1, word: string, sub = '', w = 0.38) {
  const m = a.x.plate(word, sub)
  if (axis === 'z') a.h.box(a.g, 0.006, w * 0.32, w, m, at + face * 0.081, a.fl + y, u)
  else a.h.box(a.g, w, w * 0.32, 0.006, m, u, a.fl + y, at + face * 0.081)
}

/** A green running-man exit sign, lit, over a door. */
export function exitSign(a: SA, axis: 'x' | 'z', at: number, u: number, face: 1 | -1, y = 2.45) {
  const g = place(a, axis === 'z' ? at + face * 0.1 : u, axis === 'z' ? u : at + face * 0.1, axis === 'z' ? PI / 2 : 0, a.g, a.fl + y)
  a.h.box(g, 0.36, 0.14, 0.03, a.s.panelGrey, 0, 0, 0)
  a.h.box(g, 0.33, 0.11, 0.032, a.s.exit, 0, 0, 0)
}

/** A doorway: architrave, operable leaf, an optional sign — the leaf a `door_` the viewer swings. */
export function doorway(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, into: 1 | -1, o: { name: string; label: string; leaf: Material; head?: number; frame?: Material; vision?: boolean; kick?: boolean; word?: string; sub?: string; double?: boolean; handle?: Material }) {
  const head = o.head ?? 2.25
  architrave(a, o.frame ?? a.f.bronze, axis, at, from, to, head)
  const w = to - from - 0.02
  const spec = (hx: number, hz: number, dx: number, dz: number, width: number, n: string) => door(a, a.g, {
    name: n, label: o.label, hinge: [hx, hz], dir: [dx, dz], swing: axis === 'z' ? [into, 0] : [0, into], width, height: head - 0.01, y: a.fl,
    leaf: o.leaf, vision: o.vision ? a.f.innerGlass : undefined, kick: o.kick ? a.x.steel : undefined, handle: o.handle,
  })
  if (o.double) {
    if (axis === 'z') {
      spec(at, from + 0.01, 0, 1, w / 2, `${o.name}_l`)
      spec(at, to - 0.01, 0, -1, w / 2, `${o.name}_r`)
    } else {
      spec(from + 0.01, at, 1, 0, w / 2, `${o.name}_l`)
      spec(to - 0.01, at, -1, 0, w / 2, `${o.name}_r`)
    }
  } else if (axis === 'z') spec(at, from + 0.01, 0, 1, w, o.name)
  else spec(from + 0.01, at, 1, 0, w, o.name)
  if (o.word) for (const f of [-1, 1] as const) if (f === -into) sign(a, axis, at, to + 0.32, 1.55, f, o.word, o.sub ?? '', 0.34)
}

/** Full-height partitions on the plan's lines, with openings. */
export const wz = (a: SA, mat: Material, x: number, z0: number, z1: number, ops: [number, number, number][] = [], top = 3.53) => wallZ(a, mat, x, z0, z1, ops, 0.15, top)
export const wx = (a: SA, mat: Material, z: number, x0: number, x1: number, ops: [number, number, number][] = [], top = 3.53) => wallX(a, mat, z, x0, x1, ops, 0.15, top)

/* ---------- storage ---------- */

/**
 * Steel shelving: a run of 900 mm bays, uprights and shelves, its back to a wall. `u` runs along
 * the wall, `face` the side it is loaded from. `fill(bay, level, g)` stocks it (in local coords).
 */
export function shelving(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, face: 1 | -1, o: { depth?: number; h?: number; levels?: number; mat?: Material; fill?: (g: Group, w: number, d: number, y: number, bay: number, lv: number) => void } = {}) {
  const d = o.depth ?? 0.5
  const ht = o.h ?? 2.0
  const lv = o.levels ?? 5
  const m = o.mat ?? a.s.steelShelf
  const n = Math.max(1, Math.round((to - from) / 0.95))
  const bw = (to - from) / n
  const ry = axis === 'z' ? (face > 0 ? PI / 2 : -PI / 2) : face > 0 ? 0 : PI
  const g = new Group()
  for (let i = 0; i < n; i++) {
    const u = from + (i + 0.5) * bw
    const c = axis === 'z' ? place(a, at + face * (0.09 + d / 2), u, ry, g) : place(a, u, at + face * (0.09 + d / 2), ry, g)
    // local: x along the run, z outward from the wall
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.h.box(c, 0.03, ht, 0.03, m, sx * (bw / 2 - 0.02), ht / 2, sz * (d / 2 - 0.02))
    for (let k = 0; k < lv; k++) {
      const y = 0.12 + (k * (ht - 0.2)) / (lv - 1)
      a.h.box(c, bw - 0.02, 0.025, d, m, 0, y, 0)
      o.fill?.(c, bw - 0.08, d - 0.06, y + 0.0125, i, k)
    }
  }
  a.g.add(g)
  return g
}

/** Folded linen in stacks: towels, sheets, robes — sizes in m, `n` stacks across a shelf. */
export function linen(a: SA, p: Object3D, w: number, d: number, y: number, mats: Material[], n = 3, high = 0.24, seed = 1) {
  const r = rng(seed)
  const sw = w / n
  for (let i = 0; i < n; i++) {
    const hh = high * (0.55 + r() * 0.45)
    const m = mats[Math.floor(r() * mats.length)]
    const x = -w / 2 + sw * (i + 0.5)
    const layers = Math.max(2, Math.round(hh / 0.05))
    for (let k = 0; k < layers; k++) a.h.box(p, sw - 0.04 - (k % 2) * 0.012, 0.044, d * 0.85 - (k % 2) * 0.01, m, x + (r() - 0.5) * 0.008, y + 0.024 + k * 0.048, (r() - 0.5) * 0.008)
  }
}

/** Labelled plastic tote boxes on a shelf. */
export function totes(a: SA, p: Object3D, w: number, d: number, y: number, mat: Material, n = 2) {
  const sw = w / n
  for (let i = 0; i < n; i++) {
    a.h.box(p, sw - 0.06, 0.22, d * 0.9, mat, -w / 2 + sw * (i + 0.5), y + 0.11, 0)
    a.h.box(p, 0.12, 0.05, 0.004, a.s.white, -w / 2 + sw * (i + 0.5), y + 0.15, d * 0.45 + 0.003)
  }
}

/** A housekeeping trolley (1.3 × 0.55 × 1.25 m): three shelves of linen, a laundry bag, a caddy. */
export function hkTrolley(a: SA, x: number, z: number, ry: number) {
  const g = place(a, x, z, ry)
  const { h, s } = a
  for (const sx of [-0.6, 0.6]) for (const sz of [-0.24, 0.24]) {
    h.box(g, 0.03, 1.15, 0.03, s.rack, sx, 0.65, sz)
    h.cyl(g, 0.05, 0.05, 0.04, a.p.rubberBlack, sx, 0.05, sz, 12).rotation.x = PI / 2
  }
  for (const y of [0.15, 0.55, 0.95]) {
    h.box(g, 1.24, 0.03, 0.52, s.hdpe, 0, y, 0)
    linen(a, g, 0.75, 0.46, y + 0.015, [s.white, s.white, s.cream], 3, 0.3, Math.round(x * 10 + y * 7))
  }
  h.box(g, 1.24, 0.03, 0.52, s.hdpe, 0, 1.25, 0)
  h.box(g, 0.3, 0.14, 0.2, s.panelGrey, 0.4, 1.33, 0)
  for (const k of [0, 1, 2]) h.cyl(g, 0.03, 0.03, 0.2, k ? a.p.plasticGrey : a.s.pipeBlue, 0.3 + k * 0.08, 1.45, 0, 10)
  // The laundry bag, on its hoop at one end; the bin at the other.
  h.soft(g, 0.42, 0.78, 0.46, 0.08, s.laundry, 0.82, 0.55, 0)
  h.box(g, 0.04, 0.02, 0.5, s.rack, 0.62, 0.96, 0)
  h.cyl(g, 0.16, 0.14, 0.62, a.p.plastic, -0.82, 0.33, 0, 16)
  return g
}

/** A bellman's luggage cart: a brass arch over a carpeted deck on four castors. */
export function luggageCart(a: SA, x: number, z: number, ry: number) {
  const g = place(a, x, z, ry)
  const { h } = a
  h.box(g, 1.1, 0.06, 0.6, a.f.walnut, 0, 0.24, 0)
  h.box(g, 1.06, 0.012, 0.56, a.x.carpet, 0, 0.276, 0)
  for (const sx of [-0.48, 0.48]) for (const sz of [-0.24, 0.24]) h.cyl(g, 0.06, 0.06, 0.035, a.p.rubberBlack, sx, 0.08, sz, 14).rotation.x = PI / 2
  for (const sx of [-0.52, 0.52]) {
    tube(g, [sx, 0.27, -0.26], [sx, 1.7, -0.26], 0.016, a.f.brass)
    tube(g, [sx, 0.27, 0.26], [sx, 1.7, 0.26], 0.016, a.f.brass)
  }
  for (let k = 0; k < 8; k++) {
    const t0 = (k / 8) * PI
    const t1 = ((k + 1) / 8) * PI
    for (const sz of [-0.26, 0.26]) tube(g, [0.52 * Math.cos(t0), 1.7 + 0.4 * Math.sin(t0), sz], [0.52 * Math.cos(t1), 1.7 + 0.4 * Math.sin(t1), sz], 0.016, a.f.brass, 8)
  }
  tube(g, [0, 2.1, -0.26], [0, 2.1, 0.26], 0.016, a.f.brass)
  return g
}

/** A suitcase or holdall: shell, wheels or straps, a handle. */
export function bag(a: SA, p: Object3D, x: number, y: number, z: number, w: number, ht: number, d: number, mat: Material, ry = 0) {
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = ry
  p.add(g)
  a.h.soft(g, w, ht, d, 0.03, mat, 0, ht / 2 + 0.03, 0)
  a.h.box(g, 0.12, 0.015, 0.025, a.p.rubberBlack, 0, ht + 0.045, 0)
  for (const sx of [-1, 1]) a.h.cyl(g, 0.025, 0.025, 0.02, a.p.rubberBlack, sx * (w / 2 - 0.04), 0.025, -d / 2 + 0.04, 10).rotation.z = PI / 2
  return g
}

/* ---------- electrical and IT ---------- */

/** An LV switchboard or distribution board: grey cabinet sections on a plinth, a hinged door each. */
export function switchboard(a: SA, axis: 'x' | 'z', at: number, from: number, face: 1 | -1, sections: number, o: { w?: number; h?: number; d?: number; label: string; word: string }) {
  const w = o.w ?? 0.8
  const ht = o.h ?? 2.1
  const d = o.d ?? 0.5
  const { h, s } = a
  for (let i = 0; i < sections; i++) {
    const u = from + (i + 0.5) * w
    const ry = axis === 'z' ? (face > 0 ? PI / 2 : -PI / 2) : face > 0 ? 0 : PI
    const g = axis === 'z' ? place(a, at + face * (0.09 + d / 2), u, ry) : place(a, u, at + face * (0.09 + d / 2), ry)
    h.box(g, w - 0.004, 0.1, d, a.p.rubberBlack, 0, 0.05, 0)
    h.box(g, w - 0.004, ht - 0.1, d - 0.03, s.panelGrey, 0, 0.1 + (ht - 0.1) / 2, -0.015)
    // The door in front, hinged on the left.
    const dg = new Group()
    dg.name = `door_hotel_panel_${a.zone}_${i}`
    dg.userData.label = `${o.label} ${i + 1}`
    dg.position.set(-w / 2 + 0.01, 0.12, d / 2 - 0.01)
    dg.userData.openAngle = -1.9
    g.add(dg)
    h.box(dg, w - 0.03, ht - 0.16, 0.02, s.panelGrey, (w - 0.03) / 2, (ht - 0.16) / 2, 0)
    h.box(dg, 0.03, 0.12, 0.03, s.rack, w - 0.08, (ht - 0.16) / 2, 0.02).userData.front = true
    for (const k of [0, 1, 2]) h.cyl(dg, 0.012, 0.012, 0.01, k === 0 ? s.green : k === 1 ? s.amber : a.x.indicatorRed as Material, 0.12 + k * 0.06, ht - 0.38, 0.012, 10).rotation.x = PI / 2
    h.box(dg, 0.16, 0.16, 0.012, s.rack, w / 2 - 0.0, ht - 0.52, 0.012)
    h.box(dg, 0.14, 0.14, 0.004, s.blueLed, w / 2, ht - 0.52, 0.02)
    h.box(dg, w * 0.55, 0.05, 0.004, a.x.plate(o.word, `Section ${i + 1}`), w / 2 - 0.02, ht - 0.26, 0.012)
    // Inside: breakers on DIN rails.
    for (let r = 0; r < 4; r++) {
      h.box(g, w - 0.12, 0.012, 0.02, a.x.steel, 0, 0.55 + r * 0.32, d / 2 - 0.1)
      for (let b = 0; b < 8; b++) h.box(g, 0.05, 0.09, 0.06, a.p.plastic, -w / 2 + 0.12 + b * ((w - 0.2) / 8), 0.6 + r * 0.32, d / 2 - 0.08)
    }
  }
}

/** A 42U network rack (600 × 1000 mm): patch panels, switches, a UPS — a perforated door that opens. */
export function itRack(a: SA, x: number, z: number, ry: number, n: number) {
  const g = place(a, x, z, ry)
  const { h, s } = a
  h.box(g, 0.6, 2.0, 1.0, s.rack, 0, 1.0, 0)
  h.box(g, 0.56, 0.06, 0.04, s.rack, 0, 2.03, 0.3)
  for (let u = 0; u < 22; u++) {
    const y = 0.25 + u * 0.075
    const kind = u < 4 ? 'ups' : u % 3 === 0 ? 'switch' : 'patch'
    h.box(g, 0.48, 0.07, 0.02, kind === 'ups' ? a.p.plasticGrey : s.rack, 0, y, 0.48)
    if (kind !== 'ups') for (let k = 0; k < 12; k++) h.box(g, 0.022, 0.016, 0.004, k % 4 === 0 ? s.green : kind === 'switch' ? s.amber : s.blueLed, -0.2 + k * 0.034, y, 0.492)
    if (kind === 'patch') for (let k = 0; k < 6; k++) tube(g, [-0.18 + k * 0.07, y - 0.01, 0.49], [-0.24, y - 0.05, 0.5], 0.004, k % 2 ? s.pipeBlue : s.yellow, 6)
  }
  const dg = new Group()
  dg.name = `door_hotel_rack_${a.zone}_${n}`
  dg.userData.label = 'Network rack door'
  dg.position.set(-0.29, 0.06, 0.51)
  dg.userData.openAngle = -1.8
  g.add(dg)
  h.box(dg, 0.58, 1.9, 0.015, s.perforated, 0.29, 0.95, 0)
  h.box(dg, 0.02, 0.18, 0.03, a.x.steel, 0.54, 1.0, 0.02).userData.front = true
  return g
}

/** A ladder cable tray along a line, hung from the slab on drop rods. */
export function cableTray(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, y: number, w = 0.3) {
  const { h, s } = a
  const sp = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Material) =>
    axis === 'z' ? h.span(a.g, m, at + o0, at + o1, a.fl + y0, a.fl + y1, u0, u1) : h.span(a.g, m, u0, u1, a.fl + y0, a.fl + y1, at + o0, at + o1)
  for (const o of [-w / 2, w / 2 - 0.02]) sp(from, to, y, y + 0.08, o, o + 0.02, s.galv)
  for (let u = from + 0.15; u < to; u += 0.3) sp(u, u + 0.03, y, y + 0.015, -w / 2, w / 2, s.galv)
  // Cables laid in it.
  sp(from, to, y + 0.015, y + 0.05, -w / 2 + 0.04, w / 2 - 0.08, a.p.rubberBlack)
  for (let u = from + 0.6; u < to; u += 1.5) sp(u, u + 0.01, y + 0.08, 3.5, -0.005, 0.005, s.galv)
}

/* ---------- mechanical ---------- */

/** A rectangular galvanised duct, flanged every 1.2 m, along a line at height y (its underside). */
export function duct(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, y: number, w: number, d: number, mat?: Material, hung = true) {
  const { h, s } = a
  const m = mat ?? s.galv
  const sp = (u0: number, u1: number, y0: number, y1: number, o: number, m2: Material) =>
    axis === 'z' ? h.span(a.g, m2, at - o, at + o, a.fl + y0, a.fl + y1, u0, u1) : h.span(a.g, m2, u0, u1, a.fl + y0, a.fl + y1, at - o, at + o)
  sp(from, to, y, y + d, w / 2, m)
  for (let u = from + 1.2; u < to - 0.1; u += 1.2) sp(u - 0.02, u + 0.02, y - 0.02, y + d + 0.02, w / 2 + 0.02, s.galv)
  if (hung) for (let u = from + 0.6; u < to; u += 2.4) sp(u - 0.01, u + 0.01, y + d, 3.5, 0.005, s.galv)
}

/** A pipe from a to b (heights from the floor), lagged or painted; with brackets if long. */
export function pipe(a: SA, from: [number, number, number], to: [number, number, number], r: number, mat: Material) {
  tube(a.g, [from[0], a.fl + from[1], from[2]], [to[0], a.fl + to[1], to[2]], r, mat, 14)
}

/** A butterfly valve with a red lever on a pipe at (x, y, z). */
export function valve(a: SA, x: number, y: number, z: number, r: number, axis: 'x' | 'y' | 'z') {
  const v = a.h.cyl(a.g, r + 0.03, r + 0.03, 0.08, a.s.panelGrey, x, a.fl + y, z, 16)
  if (axis === 'x') v.rotation.z = PI / 2
  if (axis === 'z') v.rotation.x = PI / 2
  a.h.box(a.g, 0.04, 0.04, 0.22, a.s.red, x, a.fl + y + r + 0.06, z)
}

/**
 * An air-handling unit: a sectioned casing on a steel base (intake, filters, coil, fan), along
 * local +x; access doors on the near face, one of which opens on the fan; a control panel with a
 * run switch that lights its lamps.
 */
export function ahu(a: SA, x: number, z: number, ry: number, len: number, w: number, ht: number, n: number, label: string) {
  const g = place(a, x, z, ry)
  const { h, s } = a
  h.box(g, len, 0.15, w, s.rack, 0, 0.075, 0)
  h.box(g, len, ht, w, s.ahu, 0, 0.15 + ht / 2, 0)
  const secs = [0.18, 0.18, 0.22, 0.42]
  let u = -len / 2
  const names = ['Mixing box', 'Filters G4 / F7', 'Cooling coil', 'EC fan section']
  secs.forEach((f, i) => {
    const sw = len * f
    h.box(g, 0.02, ht + 0.01, w + 0.01, s.panelGrey, u, 0.15 + ht / 2, 0)
    if (i < 3) {
      h.box(g, sw - 0.12, ht - 0.2, 0.012, s.ahu, u + sw / 2, 0.15 + ht / 2, w / 2 + 0.006)
      for (const sy of [0.3, ht - 0.3]) h.box(g, 0.05, 0.08, 0.03, s.rack, u + sw - 0.1, 0.15 + sy, w / 2 + 0.02)
    }
    h.box(g, Math.min(sw - 0.1, 0.36), 0.06, 0.004, a.x.plate(names[i].toUpperCase(), ''), u + sw / 2, 0.15 + ht - 0.15, w / 2 + 0.014)
    u += sw
  })
  // The fan section's door opens (on a hinge at its left), showing the fan wheel behind.
  const fx = len / 2 - len * secs[3]
  const dg = new Group()
  dg.name = `door_hotel_ahu_${a.zone}_${n}`
  dg.userData.label = `${label} · fan access door`
  dg.position.set(fx + 0.06, 0.2, w / 2 + 0.01)
  dg.userData.openAngle = -1.6
  g.add(dg)
  const dw = len * secs[3] - 0.12
  h.box(dg, dw, ht - 0.12, 0.03, s.ahu, dw / 2, (ht - 0.12) / 2, 0)
  for (const sy of [0.3, ht - 0.45]) h.box(dg, 0.05, 0.12, 0.04, s.rack, dw - 0.08, sy, 0.03).userData.front = true
  h.box(dg, 0.24, 0.24, 0.006, a.x.plate('DANGER', 'Isolate before opening'), dw / 2, ht * 0.7, 0.018)
  const fan = mover(`ahu_fan_${n}`)
  fan.position.set(fx + dw / 2 + 0.06, 0.15 + ht / 2, 0)
  g.add(fan)
  const blades = new Group()
  fan.add(blades)
  h.cyl(fan, Math.min(ht, w) * 0.38, Math.min(ht, w) * 0.38, 0.08, s.rack, 0, 0, w / 2 - 0.25, 28).rotation.x = PI / 2
  for (let b = 0; b < 7; b++) {
    const bl = a.h.box(blades, 0.05, Math.min(ht, w) * 0.33, 0.12, s.galv, 0, Math.min(ht, w) * 0.17, 0)
    bl.parent!.remove(bl)
    const arm = new Group()
    arm.rotation.z = (b / 7) * PI * 2
    arm.add(bl)
    blades.add(arm)
  }
  blades.position.z = w / 2 - 0.18
  // Flexible connections and the duct risers off its ends.
  h.box(g, 0.12, ht * 0.7, w * 0.7, a.p.rubberBlack, -len / 2 - 0.06, 0.15 + ht / 2, 0)
  // The control panel on its side, and its switch.
  const cp = new Group()
  cp.position.set(-len / 2 + 0.35, 1.25, w / 2 + 0.11)
  g.add(cp)
  h.box(cp, 0.4, 0.5, 0.16, s.panelGrey, 0, 0, -0.08)
  const lampG = mover(`ahu_lamps_${n}`)
  cp.add(lampG)
  const lamps = [h.cyl(lampG, 0.018, 0.018, 0.012, s.green, -0.1, 0.12, 0.004, 10), h.cyl(lampG, 0.018, 0.018, 0.012, a.x.indicatorRed as Material, 0.0, 0.12, 0.004, 10)]
  for (const l of lamps) l.rotation.x = PI / 2
  h.box(cp, 0.26, 0.08, 0.004, s.blueLed, 0, -0.03, 0.002)
  h.cyl(cp, 0.035, 0.035, 0.03, a.s.red, 0.12, -0.16, 0.01, 14).rotation.x = PI / 2
  let spinning = false
  const sw = toggle(cp, `ahu_${a.zone}_${n}`, `${label} · run / stop`, false, (on) => {
    lamps[0].material = on ? s.green : a.s.panelGrey
    lamps[1].material = on ? a.s.panelGrey : (a.x.indicatorRed as Material)
    if (on && !spinning) {
      spinning = true
      a.anim.run({ tick: (dt) => ((blades.rotation.z += dt * 9), spinning) })
    }
    if (!on) spinning = false
  })
  h.box(sw, 0.1, 0.1, 0.05, s.rack, -0.1, -0.16, 0.02)
  info(a, g, { title: label, kind: 'Air-handling unit', body: 'Double-skin sectional AHU: mixing box with dampers, G4 pre-filter and F7 bag filter, chilled-water cooling coil with stainless drain pan, and a direct-drive EC plug fan. Supply and return run up into the ceiling void; the fan door is interlocked to the isolator.', specs: [`${len.toFixed(1)} × ${w.toFixed(1)} × ${(ht + 0.15).toFixed(1)} m`, 'Chilled water 6/12 °C', 'EC fan, VSD control'] }, `ahu_${n}`)
  return g
}

/** A cross-flow cooling tower: FRP casing on a steel frame, louvres, a fan cowl and fan on top. */
export function coolingTower(a: SA, x: number, z: number, n: number) {
  const g = place(a, x, z)
  const { h, s } = a
  for (const sx of [-1.1, 1.1]) for (const sz of [-1.1, 1.1]) h.box(g, 0.12, 0.5, 0.12, s.galv, sx, 0.25, sz)
  h.box(g, 2.5, 0.35, 2.5, s.frp, 0, 0.68, 0)
  h.box(g, 2.5, 2.0, 2.5, s.frp, 0, 1.85, 0)
  for (let k = 0; k < 9; k++) for (const sx of [-1, 1]) h.box(g, 0.02, 0.06, 2.3, s.rack, sx * 1.255, 1.1 + k * 0.17, 0).rotation.z = sx * 0.5
  h.cyl(g, 1.0, 1.1, 0.6, s.frp, 0, 3.15, 0, 32)
  const fan = mover(`ct_fan_${n}`)
  fan.position.set(0, 3.3, 0)
  g.add(fan)
  for (let b = 0; b < 6; b++) {
    const arm = new Group()
    arm.rotation.y = (b / 6) * PI * 2
    h.box(arm, 0.85, 0.02, 0.16, s.rack, 0.45, 0, 0)
    fan.add(arm)
  }
  h.ring(g, 0, 0, 3.45, 1.0, 0.025, s.galv, 32)
  for (let k = 0; k < 4; k++) tube(g, [-1.0 + k * 0.66, 3.45, -1.0], [-1.0 + k * 0.66, 3.45, 1.0], 0.008, s.galv, 6)
  // Ladder up the side, a guard round the top.
  for (const sz of [-0.2, 0.2]) tube(g, [1.32, 0.5, sz], [1.32, 3.9, sz], 0.02, s.yellow, 8)
  for (let y = 0.7; y < 3.8; y += 0.3) tube(g, [1.32, y, -0.2], [1.32, y, 0.2], 0.012, s.yellow, 6)
  let on = false
  toggle(g, `ct_${n}`, `Cooling tower CT-${n} · fan`, false, (v) => {
    if (v && !on) {
      on = true
      a.anim.run({ tick: (dt) => ((fan.rotation.y += dt * 6), on) })
    }
    if (!v) on = false
  })
  info(a, g, { title: `Cooling tower CT-${n}`, kind: 'Induced-draught, cross-flow', body: 'FRP cross-flow cooling tower rejecting the chillers\' heat: hot condenser water is sprayed over PVC fill behind the louvres, air drawn through it by the variable-speed fan on top. Stands on galvanised dunnage with a caged ladder; drift eliminators keep spray off the terrace.', specs: ['2.5 × 2.5 × 3.5 m', '≈ 150 TR each', 'VFD fan, 5.5 kW'] }, `ct_${n}`)
  return g
}

/** A GRP sectional water tank on steel beams, with a ladder and a manway. */
export function waterTank(a: SA, x0: number, x1: number, z0: number, z1: number, ht: number, word: string) {
  const { h, s } = a
  for (let u = z0 + 0.3; u < z1; u += 1.0) h.span(a.g, s.rack, x0, x1, a.fl, a.fl + 0.3, u - 0.08, u + 0.08)
  h.span(a.g, s.tank, x0, x1, a.fl + 0.3, a.fl + 0.3 + ht, z0, z1)
  h.span(a.g, s.galv, x0 + 0.3, x0 + 0.9, a.fl + 0.3 + ht, a.fl + 0.36 + ht, z0 + 0.3, z0 + 0.9)
  const ladderX = x1 + 0.15
  for (const zz of [z0 + 0.5, z0 + 0.9]) tube(a.g, [ladderX, a.fl, zz], [ladderX, a.fl + ht + 1.3, zz], 0.02, s.yellow, 8)
  for (let y = 0.3; y < ht + 1.0; y += 0.3) tube(a.g, [ladderX, a.fl + y, z0 + 0.5], [ladderX, a.fl + y, z0 + 0.9], 0.012, s.yellow, 6)
  h.box(a.g, 0.006, 0.18, 0.56, a.x.plate(word, 'Potable · do not enter'), x1 + 0.005, a.fl + 0.3 + ht - 0.4, (z0 + z1) / 2)
}

/** A safety guard rail: posts with top and mid rails and a toe board along a line. */
export function guardRail(a: SA, pts: [number, number][], ht = 1.1, mat?: Material) {
  const m = mat ?? a.s.yellow
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i]
    const [x1, z1] = pts[i + 1]
    const len = Math.hypot(x1 - x0, z1 - z0)
    const n = Math.max(1, Math.ceil(len / 1.5))
    for (let k = 0; k <= n; k++) {
      const t = k / n
      tube(a.g, [x0 + (x1 - x0) * t, a.fl, z0 + (z1 - z0) * t], [x0 + (x1 - x0) * t, a.fl + ht, z0 + (z1 - z0) * t], 0.022, m, 8)
    }
    for (const y of [ht, ht / 2]) tube(a.g, [x0, a.fl + y, z0], [x1, a.fl + y, z1], 0.02, m, 8)
    const t = 0.012
    if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) a.h.span(a.g, m, Math.min(x0, x1), Math.max(x0, x1), a.fl, a.fl + 0.15, z0 - t, z0 + t)
    else a.h.span(a.g, m, x0 - t, x0 + t, a.fl, a.fl + 0.15, Math.min(z0, z1), Math.max(z0, z1))
  }
}

/** Yellow-and-black hazard tape on the floor round a rectangle (a keep-clear zone). */
export function hazardFrame(a: SA, r: R, w = 0.075) {
  const y = a.fl + 0.002
  const { h, s } = a
  h.span(a.g, s.hazard, r.x0, r.x1, y, y + 0.002, r.z0, r.z0 + w)
  h.span(a.g, s.hazard, r.x0, r.x1, y, y + 0.002, r.z1 - w, r.z1)
  h.span(a.g, s.hazard, r.x0, r.x0 + w, y, y + 0.002, r.z0, r.z1)
  h.span(a.g, s.hazard, r.x1 - w, r.x1, y, y + 0.002, r.z0, r.z1)
}

/* ---------- staff facilities ---------- */

/** A staff WC: tiled walls, a wall-hung pan with a flush plate, a basin with a mirror, a grab rail. Pan on the back wall. */
export function staffWC(a: SA, r: R, back: 'x0' | 'x1' | 'z0' | 'z1', u: number) {
  const { h, s } = a
  lay(a, a.x.quarry, r)
  for (const [ax, at, f0, f1, fc] of [['z', r.x0, r.z0, r.z1, 1], ['z', r.x1, r.z0, r.z1, -1], ['x', r.z0, r.x0, r.x1, 1], ['x', r.z1, r.x0, r.x1, -1]] as const) line(a, s.wcTile, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, 2.1)
  lid(a, s.paintWall, r, 2.95)
  ledPanels(a, r, 2.95, 3)
  const into = back === 'x0' ? 1 : back === 'x1' ? -1 : back === 'z0' ? 1 : -1
  const wall = r[back]
  const ry = back === 'x0' ? PI / 2 : back === 'x1' ? -PI / 2 : back === 'z0' ? 0 : PI
  const at = (o: number, along: number) => (back.startsWith('x') ? place(a, wall + into * o, along, ry) : place(a, along, wall + into * o, ry))
  const pan = at(0.1, u)
  h.box(pan, 0.36, 0.38, 0.12, a.x.porcelain, 0, 0.6, 0.06)
  h.soft(pan, 0.36, 0.36, 0.54, 0.12, a.x.porcelain, 0, 0.32 + 0.06, 0.32)
  h.box(pan, 0.36, 0.025, 0.46, a.x.porcelain, 0, 0.42, 0.34)
  h.box(pan, 0.24, 0.16, 0.012, a.x.chrome, 0, 1.05, 0.005)
  tube(pan, [0.3, 0.7, 0.05], [0.3, 0.7, 0.65], 0.016, a.x.chrome, 10)
  h.cyl(pan, 0.06, 0.06, 0.11, a.s.white, -0.32, 0.7, 0.08, 14).rotation.z = PI / 2
  const bs = at(0.1, u + (Math.abs((back.startsWith('x') ? r.z1 - r.z0 : r.x1 - r.x0)) > 1.6 ? 0.85 : -0.0001) + (u > (back.startsWith('x') ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2) ? -0.85 : 0))
  h.soft(bs, 0.5, 0.14, 0.38, 0.05, a.x.porcelain, 0, 0.8, 0.2)
  h.cyl(bs, 0.012, 0.012, 0.16, a.x.chrome, 0, 0.92, 0.06, 10)
  h.box(bs, 0.5, 0.7, 0.008, a.f.mirror, 0, 1.45, 0.004)
  h.box(bs, 0.1, 0.18, 0.08, a.x.chrome, 0.38, 1.2, 0.04)
}

/**
 * A pantry run against a wall: base cupboards with a stainless top and a sink, a tall fridge,
 * wall cupboards over, a microwave and a boiler. Cupboards open.
 */
export function pantryRun(a: SA, axis: 'x' | 'z', at: number, from: number, to: number, face: 1 | -1, n: number, o: { fridge?: boolean; ice?: boolean } = {}) {
  const { h, s } = a
  const ry = axis === 'z' ? (face > 0 ? PI / 2 : -PI / 2) : face > 0 ? 0 : PI
  const len = to - from
  const mid = (from + to) / 2
  const g = axis === 'z' ? place(a, at + face * 0.375, mid, ry) : place(a, mid, at + face * 0.375, ry)
  // local: x along the run (−len/2 … len/2), +z out from the wall
  let x0 = -len / 2
  if (o.fridge) {
    h.box(g, 0.6, 1.85, 0.62, a.x.steel, x0 + 0.3, 0.925, 0)
    h.box(g, 0.02, 0.6, 0.03, a.x.steelDark, x0 + 0.55, 1.1, 0.32)
    x0 += 0.62
  }
  const run = len / 2 - x0
  h.box(g, run, 0.1, 0.55, a.p.rubberBlack, x0 + run / 2, 0.05, -0.02)
  h.box(g, run, 0.04, 0.62, a.x.steel, x0 + run / 2, 0.9, 0)
  const doors = Math.max(1, Math.floor(run / 0.6))
  const dw = run / doors
  for (let i = 0; i < doors; i++) {
    const hx = x0 + i * dw
    h.box(g, dw - 0.004, 0.76, 0.55, a.x.whiteSheet, hx + dw / 2, 0.48, -0.035)
    cabinetDoor(a, g, `pantry_${a.zone}_${n}_${i}`, 'Cupboard', [hx + 0.004, 0.11, 0.255], [1, 0], [0, 1], dw - 0.01, 0.74, s.panelGrey)
  }
  // The sink and its tap.
  const sx = x0 + Math.min(run - 0.35, 0.5)
  h.box(g, 0.45, 0.01, 0.38, a.x.steelDark, sx, 0.922, 0.02)
  tube(g, [sx, 0.92, -0.22], [sx, 1.18, -0.22], 0.012, a.x.chrome, 10)
  tube(g, [sx, 1.18, -0.22], [sx, 1.18, -0.06], 0.012, a.x.chrome, 10)
  // Wall cupboards and a splashback.
  h.box(g, run, 0.6, 0.012, a.x.wallTile, x0 + run / 2, 1.22, -0.305)
  h.box(g, run, 0.7, 0.34, a.x.whiteSheet, x0 + run / 2, 1.95, -0.14)
  for (let i = 0; i < doors; i++) h.box(g, dw - 0.01, 0.68, 0.012, s.panelGrey, x0 + i * dw + dw / 2, 1.95, 0.034)
  // A microwave and a water boiler.
  h.box(g, 0.48, 0.28, 0.36, a.x.steelDark, len / 2 - 0.35, 1.06, -0.08)
  h.box(g, 0.32, 0.2, 0.01, a.x.blackGlass, len / 2 - 0.4, 1.06, 0.105)
  h.box(g, 0.28, 0.42, 0.14, a.x.steel, len / 2 - 0.95, 1.43, -0.24)
  if (o.ice) {
    h.box(g, 0.56, 0.9, 0.6, a.x.steel, -len / 2 + 0.3, 0.45, 0.65 + 0.3)
  }
  return g
}

/** A small run of steel staff lockers (300 mm doors), each opening. */
export function lockers(a: SA, axis: 'x' | 'z', at: number, from: number, face: 1 | -1, n: number, mat?: Material) {
  const { h, s } = a
  const ry = axis === 'z' ? (face > 0 ? PI / 2 : -PI / 2) : face > 0 ? 0 : PI
  const len = n * 0.3
  const g = axis === 'z' ? place(a, at + face * 0.32, from + len / 2, ry) : place(a, from + len / 2, at + face * 0.32, ry)
  h.box(g, len, 1.8, 0.45, s.panelGrey, 0, 1.0, -0.02)
  h.box(g, len, 0.1, 0.45, a.p.rubberBlack, 0, 0.05, -0.02)
  for (let i = 0; i < n; i++) cabinetDoor(a, g, `locker_${a.zone}_${i}`, `Locker ${i + 1}`, [-len / 2 + i * 0.3 + 0.004, 0.11, 0.21], [1, 0], [0, 1], 0.29, 1.78, mat ?? s.panelGrey)
}

/** A real light, briefer. */
export const light = (a: SA, x: number, y: number, z: number, i = 3.0, d = 7.0, c?: string) => lamp(a, x, a.fl + y, z, i, d, c)

/** Bakes a group's meshes by material (a moving or toggled part). */
export const merge = (g: Group) => bake(g)

/** A planted pot: a stone or ceramic bowl with foliage. */
export function potted(a: SA, x: number, z: number, s = 1, y = a.fl, p: Object3D = a.g) {
  a.h.cyl(p, 0.22 * s, 0.17 * s, 0.42 * s, a.f.ceramicDark, x, y + 0.21 * s, z, 20)
  a.h.cyl(p, 0.2 * s, 0.2 * s, 0.02, a.f.soil, x, y + 0.41 * s, z, 16)
  a.h.foliage(p, x, z, y + 0.42 * s, 0.9 * s)
}
