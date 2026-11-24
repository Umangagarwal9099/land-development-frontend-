import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Shape,
  SphereGeometry, SRGBColorSpace, TorusGeometry, type Material, type Object3D,
} from 'three'
import { rng, type Paint } from '../../../textures'
import type { FloorCtx } from '../shell'
import { tube } from './cafe'
import { at, mesh, PI } from './kit'

/*
 * The toys of the PAW Patrol shop (unit 2-08), built as the real merchandise is made: plush pups
 * sewn from soft short-pile fabric with embroidered-look eyes, each in his or her uniform vest,
 * hat and pup tag; a jointed teddy; the rescue vehicles in moulded plastic with a pup at the wheel;
 * retail window boxes with a mini pup inside behind clear film; and the PAW Patrol shield.
 * Everything is built facing +z with its base at y = 0, a 24 cm plush at scale 1.
 */

const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

export function pawMaterials(e: FloorCtx) {
  const { k, m } = e
  const env = m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const canvas = (w: number, h: number, paint: Paint) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d')!, w, h)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const pile = tex(256, 256, plushPile, 0.03)
  const cache = new Map<string, Material>()
  /** Plush fabric of a colour: short pile with a soft sheen. */
  const plush = (color: string) => {
    let mt = cache.get(color)
    if (!mt) cache.set(color, (mt = mark(new MeshPhysicalMaterial({ color, map: pile, roughness: 0.95, sheen: 1, sheenRoughness: 0.55, sheenColor: '#ffffff', envMap: env, envMapIntensity: 0.06 }))))
    return mt
  }
  /** Woven uniform fabric. */
  const felt = (color: string) => {
    const key = `felt|${color}`
    let mt = cache.get(key)
    if (!mt) cache.set(key, (mt = mark(new MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 0.4, sheenColor: '#ffffff', envMap: env, envMapIntensity: 0.08 }))))
    return mt
  }
  const plastic = (color: string, rough = 0.3) => {
    const key = `pl|${color}|${rough}`
    let mt = cache.get(key)
    if (!mt) cache.set(key, (mt = std({ color, roughness: rough }, 0.55)))
    return mt
  }
  return {
    std, canvas, tex, plush, felt, plastic,
    oak: std({ map: tex(1024, 1024, birch, 1.2, 2.4), roughness: 0.48 }, 0.3),
    oakEdge: std({ map: tex(512, 512, birch, 0.4, 0.4), roughness: 0.45 }, 0.3),
    plaster: std({ color: '#f4efe8', roughness: 0.92 }, 0.04),
    microcement: std({ map: tex(1024, 1024, cement, 3), roughness: 0.3 }, 0.45),
    warmLed: std({ color: '#fff2dc', emissive: '#ffd9a3', emissiveIntensity: 2.0, roughness: 0.5 }, 0),
    nose: std({ color: '#1a1412', roughness: 0.15 }, 0.6),
    rubber: std({ color: '#1d1d1f', roughness: 0.8 }, 0.1),
    chrome: std({ color: '#dfe2e6', metalness: 1, roughness: 0.1 }, 1.2),
    film: mark(new MeshPhysicalMaterial({ color: '#f5f8fb', roughness: 0.05, transparent: true, opacity: 0.14, depthWrite: false, side: DoubleSide, envMap: env, envMapIntensity: 1.2 })),
    card: std({ color: '#f3efe8', roughness: 0.8 }, 0.05),
    ceramic: std({ color: '#e4ddd2', roughness: 0.6 }, 0.2),
    leaf: mark(new MeshStandardMaterial({ color: '#7f9a5a', roughness: 0.7, side: DoubleSide, envMap: env, envMapIntensity: 0.15 })),
    stem: std({ color: '#5b5038', roughness: 0.9 }, 0.05),
  }
}
export type PawMaterials = ReturnType<typeof pawMaterials>

/** Short plush pile: a fine mottle of light and shade (multiplied over the colour). */
const plushPile: Paint = (g, w, h) => {
  g.fillStyle = '#e8e8e8'
  g.fillRect(0, 0, w, h)
  const r = rng(17)
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.08)'
    g.fillRect(r() * w, r() * h, 1, 1 + r() * 2)
  }
}
/** Pale birch-oak veneer, straight grain. */
const birch: Paint = (g, w, h) => {
  g.fillStyle = '#d6b88f'
  g.fillRect(0, 0, w, h)
  const r = rng(29)
  for (let i = 0; i < 260; i++) {
    const x = r() * w
    g.strokeStyle = `rgba(${r() < 0.5 ? '150,110,70' : '245,225,195'},${0.06 + r() * 0.1})`
    g.lineWidth = 0.6 + r() * 2.2
    g.beginPath()
    g.moveTo(x, 0)
    g.bezierCurveTo(x + (r() - 0.5) * 12, h * 0.3, x + (r() - 0.5) * 12, h * 0.7, x + (r() - 0.5) * 8, h)
    g.stroke()
  }
}
/** Warm microcement: soft clouds and trowel arcs. */
const cement: Paint = (g, w, h) => {
  g.fillStyle = '#e9e1d6'
  g.fillRect(0, 0, w, h)
  const r = rng(37)
  for (let i = 0; i < 120; i++) {
    const x = r() * w
    const y = r() * h
    const rad = 40 + r() * 160
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, r() < 0.5 ? 'rgba(120,100,80,.06)' : 'rgba(255,255,255,.12)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  g.strokeStyle = 'rgba(150,130,110,.05)'
  for (let i = 0; i < 40; i++) {
    g.lineWidth = 2 + r() * 6
    g.beginPath()
    g.arc(r() * w, r() * h, 60 + r() * 140, r() * PI * 2, r() * PI * 2 + 1)
    g.stroke()
  }
}

/* ---------- the pups ---------- */

export interface Pup {
  key: string
  name: string
  role: string
  coat: string
  /** Muzzle, chest and paws. */
  light: string
  ears: 'pointy' | 'floppy' | 'long' | 'small'
  earColor: string
  /** Spots in the coat (Marshall). */
  spots?: boolean
  uniform: string
  hat: 'police' | 'fire' | 'aviator' | 'hardhat' | 'cap' | 'dive' | 'snow'
  emblem: string
  phrase: string
}

export const PUPS: Pup[] = [
  { key: 'chase', name: 'Chase', role: 'Police and spy pup', coat: '#8a5a2e', light: '#dcb27c', ears: 'pointy', earColor: '#6e4421', uniform: '#2b4c9b', hat: 'police', emblem: '#2b4c9b', phrase: 'Chase is on the case!' },
  { key: 'marshall', name: 'Marshall', role: 'Fire and medic pup', coat: '#f3f0ea', light: '#f6f3ee', ears: 'floppy', earColor: '#f3f0ea', spots: true, uniform: '#c8302a', hat: 'fire', emblem: '#c8302a', phrase: 'I\'m fired up!' },
  { key: 'skye', name: 'Skye', role: 'Aviation pup', coat: '#d8b088', light: '#f1dcc3', ears: 'long', earColor: '#b98a5e', uniform: '#e98ab4', hat: 'aviator', emblem: '#e98ab4', phrase: 'This pup\'s gotta fly!' },
  { key: 'rubble', name: 'Rubble', role: 'Construction pup', coat: '#c89058', light: '#ecd1ac', ears: 'small', earColor: '#a36f3e', uniform: '#f0c21f', hat: 'hardhat', emblem: '#f0c21f', phrase: 'Rubble on the double!' },
  { key: 'rocky', name: 'Rocky', role: 'Recycling pup', coat: '#8f959c', light: '#d9dce0', ears: 'pointy', earColor: '#767c84', uniform: '#3f9b3f', hat: 'cap', emblem: '#3f9b3f', phrase: 'Don\'t lose it, reuse it!' },
  { key: 'zuma', name: 'Zuma', role: 'Water rescue pup', coat: '#7a4a28', light: '#a8724a', ears: 'floppy', earColor: '#6a3e20', uniform: '#f08a20', hat: 'dive', emblem: '#f08a20', phrase: 'Let\'s dive in!' },
  { key: 'everest', name: 'Everest', role: 'Snow rescue pup', coat: '#9aa1ab', light: '#f2f3f5', ears: 'pointy', earColor: '#7d848e', uniform: '#22a596', hat: 'snow', emblem: '#22a596', phrase: 'Off the trail, Everest won\'t fail!' },
]

const eyeTex = new Map<string, CanvasTexture>()
/** A stitched felt eye: a large brown iris with a dark pupil and two white highlights. */
function eyeMaterial(pm: PawMaterials, iris = '#5a3418') {
  let t = eyeTex.get(iris)
  if (!t) {
    t = pm.canvas(128, 128, (g, w, h) => {
      g.fillStyle = '#ffffff'
      g.fillRect(0, 0, w, h)
      g.fillStyle = iris
      g.beginPath()
      g.arc(w / 2, h * 0.55, w * 0.42, 0, PI * 2)
      g.fill()
      g.fillStyle = '#140b06'
      g.beginPath()
      g.arc(w / 2, h * 0.56, w * 0.24, 0, PI * 2)
      g.fill()
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(w * 0.62, h * 0.4, w * 0.1, 0, PI * 2)
      g.fill()
      g.beginPath()
      g.arc(w * 0.4, h * 0.7, w * 0.05, 0, PI * 2)
      g.fill()
    })
    eyeTex.set(iris, t)
  }
  return pm.std({ map: t, roughness: 0.25 }, 0.5)
}
const spotTex = new Map<string, CanvasTexture>()
function spotted(pm: PawMaterials, base: string) {
  let t = spotTex.get(base)
  if (!t) {
    t = pm.canvas(256, 256, (g, w, h) => {
      g.fillStyle = base
      g.fillRect(0, 0, w, h)
      const r = rng(5)
      g.fillStyle = '#1b1715'
      for (let i = 0; i < 26; i++) {
        g.beginPath()
        g.ellipse(r() * w, r() * h, 5 + r() * 9, 4 + r() * 7, r() * PI, 0, PI * 2)
        g.fill()
      }
    })
    spotTex.set(base, t)
  }
  return new MeshPhysicalMaterial({ map: t, roughness: 0.95, sheen: 1, sheenRoughness: 0.55, sheenColor: '#ffffff' })
}
const tagTex = new Map<string, CanvasTexture>()
/** A pup tag: a coloured disc with the paw print and a ring. */
function tagMaterial(pm: PawMaterials, color: string) {
  let t = tagTex.get(color)
  if (!t) {
    t = pm.canvas(128, 128, (g, w, h) => {
      g.fillStyle = '#e8c36a'
      g.beginPath()
      g.arc(w / 2, h / 2, w / 2, 0, PI * 2)
      g.fill()
      g.fillStyle = color
      g.beginPath()
      g.arc(w / 2, h / 2, w * 0.42, 0, PI * 2)
      g.fill()
      pawPrint(g, w / 2, h * 0.53, w * 0.42, '#ffffff')
    })
    tagTex.set(color, t)
  }
  return pm.std({ map: t, roughness: 0.25, metalness: 0.2 }, 0.7)
}
/** A paw print: a pad and four toes. */
export function pawPrint(g: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string) {
  g.fillStyle = ink
  g.beginPath()
  g.ellipse(x, y + s * 0.15, s * 0.28, s * 0.22, 0, 0, PI * 2)
  g.fill()
  for (const [dx, dy] of [[-0.3, -0.12], [-0.11, -0.3], [0.11, -0.3], [0.3, -0.12]]) {
    g.beginPath()
    g.ellipse(x + dx * s, y + dy * s, s * 0.1, s * 0.13, dx * 0.6, 0, PI * 2)
    g.fill()
  }
}

/**
 * A seated plush pup: a soft body and haunches, front legs with pale paws, a large round head
 * with a lighter muzzle, a glossy nose, felt eyes and brows, ears of the breed, a tail; the
 * uniform vest round the chest, the collar and pup tag, and the hat of the pup's job.
 * 24 cm tall at scale 1. Returns the group and the tag (to make it a button).
 */
export function plushPup(pm: PawMaterials, p: Object3D, pup: Pup, x: number, y: number, z: number, yaw: number, scale = 1) {
  const g = at(p, x, y, z, yaw)
  g.scale.setScalar(scale)
  const coat = pup.spots ? spotted(pm, pup.coat) : pm.plush(pup.coat)
  if (pup.spots) ((coat as MeshPhysicalMaterial).userData.interior = true)
  const light = pm.plush(pup.light)
  const ear = pup.spots ? coat : pm.plush(pup.earColor)
  const uni = pm.felt(pup.uniform)
  const sph = (par: Object3D, r: number, mat: Material, px: number, py: number, pz: number, sx = 1, sy = 1, sz = 1, seg = 20) => {
    const s = mesh(par, new SphereGeometry(r, seg, Math.round(seg * 0.7)), mat, px, py, pz)
    s.scale.set(sx, sy, sz)
    return s
  }
  // Body and haunches.
  sph(g, 0.055, coat, 0, 0.065, -0.005, 1.0, 1.15, 1.0)
  for (const sx of [-1, 1]) sph(g, 0.035, coat, sx * 0.04, 0.032, -0.018, 0.9, 0.8, 1.2)
  for (const sx of [-1, 1]) sph(g, 0.02, light, sx * 0.045, 0.012, 0.03, 1.1, 0.6, 1.5)
  // Front legs and paws.
  for (const sx of [-1, 1]) {
    mesh(g, new CapsuleGeometry(0.021, 0.04, 6, 14), coat, sx * 0.026, 0.045, 0.03)
    sph(g, 0.022, light, sx * 0.026, 0.012, 0.044, 1.05, 0.62, 1.3)
  }
  // The uniform vest round the chest, the collar and tag.
  // The vest: a band of the body's own shape, a little proud of it, from the shoulders to the belly.
  const vest = mesh(g, new SphereGeometry(0.0575, 28, 16, 0, PI * 2, PI * 0.18, PI * 0.42), uni, 0, 0.065, -0.005)
  vest.scale.set(1.0, 1.15, 1.0)
  mesh(g, new TorusGeometry(0.038, 0.007, 8, 28), uni, 0, 0.122, 0.0, false).rotation.x = PI / 2
  const tag = at(g, 0, 0.108, 0.047)
  tag.rotation.x = -0.25
  mesh(tag, new CylinderGeometry(0.014, 0.014, 0.004, 24), tagMaterial(pm, pup.emblem), 0, 0, 0, false).rotation.x = PI / 2
  // Tail.
  tube(g, [0, 0.03, -0.055], [0, 0.07, -0.085], 0.009, coat)
  // The head.
  const h = at(g, 0, 0.17, 0.008)
  sph(h, 0.058, coat, 0, 0, 0, 1.05, 0.95, 0.95, 28)
  sph(h, 0.032, light, 0, -0.02, 0.042, 1.15, 0.8, 0.9)
  sph(h, 0.011, pm.nose, 0, -0.008, 0.07, 1.25, 0.8, 0.9)
  // The mouth's stitched smile.
  const smile = mesh(h, new TorusGeometry(0.01, 0.0012, 4, 16, PI), pm.nose, 0, -0.03, 0.067, false)
  smile.rotation.z = PI
  for (const sx of [-1, 1]) {
    const eye = sph(h, 0.0165, eyeMaterial(pm), sx * 0.025, 0.012, 0.045, 1, 1.15, 0.6)
    eye.rotation.y = sx * -0.35
    const brow = mesh(h, new BoxGeometry(0.018, 0.003, 0.004), pm.plush(pup.earColor), sx * 0.026, 0.037, 0.048, false)
    brow.rotation.z = sx * -0.25
  }
  // Ears.
  for (const sx of [-1, 1]) {
    if (pup.ears === 'pointy') {
      const e2 = mesh(h, new CylinderGeometry(0.001, 0.022, 0.05, 4), ear, sx * 0.035, 0.055, -0.005)
      e2.rotation.set(0, PI / 4, sx * -0.35)
      e2.scale.set(1, 1, 0.45)
      const inner = mesh(h, new CylinderGeometry(0.001, 0.014, 0.034, 4), light, sx * 0.034, 0.05, 0.003, false)
      inner.rotation.set(0, PI / 4, sx * -0.35)
      inner.scale.set(1, 1, 0.3)
    } else if (pup.ears === 'small') {
      sph(h, 0.016, ear, sx * 0.045, 0.04, -0.005, 1, 0.8, 0.5)
    } else {
      const len = pup.ears === 'long' ? 0.07 : 0.055
      const e2 = sph(h, 0.022, ear, sx * 0.058, -0.005, -0.004, 0.55, len / 0.044, 0.9)
      e2.rotation.z = sx * 0.25
    }
  }
  // The hat of the pup's job.
  const hat = at(h, 0, 0.045, -0.004)
  const hc = pm.felt(pup.uniform)
  switch (pup.hat) {
    case 'police': {
      mesh(hat, new CylinderGeometry(0.045, 0.04, 0.03, 28), hc, 0, 0.015, 0)
      mesh(hat, new CylinderGeometry(0.046, 0.046, 0.008, 28), pm.felt('#1f2e5e'), 0, 0.004, 0, false)
      const visor = mesh(hat, new CylinderGeometry(0.03, 0.03, 0.004, 20, 1, false, -PI / 2, PI), pm.plastic('#14182a', 0.25), 0, 0.0, 0.03)
      visor.scale.set(1, 1, 0.8)
      mesh(hat, new CylinderGeometry(0.009, 0.009, 0.003, 16), tagMaterial(pm, pup.emblem), 0, 0.02, 0.043, false).rotation.x = PI / 2 - 0.2
      break
    }
    case 'fire':
    case 'hardhat': {
      const dome = mesh(hat, new SphereGeometry(0.045, 24, 12, 0, PI * 2, 0, PI / 2), pm.plastic(pup.uniform, 0.3), 0, 0, 0)
      dome.scale.y = 0.85
      const brim = mesh(hat, new CylinderGeometry(pup.hat === 'fire' ? 0.058 : 0.052, pup.hat === 'fire' ? 0.06 : 0.052, 0.005, 28), pm.plastic(pup.uniform, 0.3), 0, 0.0, pup.hat === 'fire' ? -0.006 : 0.004)
      void brim
      if (pup.hat === 'fire') mesh(hat, new BoxGeometry(0.02, 0.022, 0.006), pm.plastic('#e8c36a', 0.3), 0, 0.022, 0.04, false).rotation.x = -0.4
      break
    }
    case 'aviator':
    case 'dive':
    case 'snow': {
      const dome = mesh(hat, new SphereGeometry(0.05, 24, 12, 0, PI * 2, 0, PI / 2), pm.felt(pup.uniform), 0, -0.006, -0.002)
      dome.scale.set(1.05, 0.8, 1.05)
      if (pup.hat === 'aviator') for (const sx of [-1, 1]) mesh(hat, new TorusGeometry(0.012, 0.004, 8, 16), pm.plastic('#d24f8a', 0.2), sx * 0.016, 0.018, 0.038, false).rotation.x = -0.4
      if (pup.hat === 'snow') mesh(hat, new SphereGeometry(0.012, 12, 8), pm.plush('#eaf6f4'), 0, 0.035, 0)
      break
    }
    case 'cap': {
      const dome = mesh(hat, new SphereGeometry(0.046, 24, 12, 0, PI * 2, 0, PI / 2), hc, 0, -0.004, 0)
      dome.scale.y = 0.65
      const visor = mesh(hat, new CylinderGeometry(0.03, 0.03, 0.004, 20, 1, false, -PI / 2, PI), pm.felt(pup.uniform), 0, -0.004, 0.032)
      visor.scale.set(1, 1, 0.9)
      break
    }
  }
  return { g, tag }
}

/** A jointed plush teddy, seated: honey mohair, a pale muzzle and paw pads, a satin bow. */
export function teddy(pm: PawMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, scale = 1) {
  const g = at(p, x, y, z, yaw)
  g.scale.setScalar(scale)
  const fur = pm.plush('#b98a58')
  const pale = pm.plush('#e5cba5')
  const s = (r: number, mat: Material, px: number, py: number, pz: number, sx = 1, sy = 1, sz = 1) => {
    const m = mesh(g, new SphereGeometry(r, 20, 14), mat, px, py, pz)
    m.scale.set(sx, sy, sz)
    return m
  }
  s(0.055, fur, 0, 0.065, 0, 1, 1.15, 0.9)
  for (const sx of [-1, 1]) {
    s(0.028, fur, sx * 0.04, 0.025, 0.035, 0.9, 0.8, 1.4)
    s(0.016, pale, sx * 0.04, 0.025, 0.07, 0.9, 1, 0.3)
    s(0.022, fur, sx * 0.058, 0.08, 0.02, 0.8, 1.6, 0.8)
  }
  s(0.05, fur, 0, 0.165, 0.005)
  s(0.024, pale, 0, 0.155, 0.045, 1.1, 0.85, 0.8)
  s(0.008, pm.nose, 0, 0.162, 0.064, 1.3, 0.8, 0.8)
  for (const sx of [-1, 1]) {
    s(0.0065, pm.nose, sx * 0.02, 0.178, 0.045)
    s(0.018, fur, sx * 0.04, 0.205, -0.005, 1, 1, 0.5)
    s(0.011, pale, sx * 0.04, 0.205, 0.0, 1, 1, 0.3)
  }
  mesh(g, new TorusGeometry(0.03, 0.006, 6, 20), pm.felt('#c8302a'), 0, 0.118, 0.01, false).rotation.x = PI / 2
  return g
}

/* ---------- the rescue vehicles ---------- */

export interface Vehicle { key: string; name: string; pup: string; body: string; trim: string; kind: 'cruiser' | 'firetruck' | 'digger' | 'recycler' | 'helicopter' | 'hovercraft'; price: number }
export const VEHICLES: Vehicle[] = [
  { key: 'cruiser', name: 'Chase\'s Police Cruiser', pup: 'chase', body: '#2b4c9b', trim: '#f2f2ee', kind: 'cruiser', price: 2499 },
  { key: 'firetruck', name: 'Marshall\'s Fire Truck', pup: 'marshall', body: '#c8302a', trim: '#f2f2ee', kind: 'firetruck', price: 2799 },
  { key: 'digger', name: 'Rubble\'s Bulldozer', pup: 'rubble', body: '#f0c21f', trim: '#3a3a3c', kind: 'digger', price: 2499 },
  { key: 'recycler', name: 'Rocky\'s Recycling Truck', pup: 'rocky', body: '#3f9b3f', trim: '#e8e6e0', kind: 'recycler', price: 2499 },
]

/** A moulded rescue vehicle with chunky tyres and its pup at the wheel; its wheels turn when it rolls. */
export function vehicle(pm: PawMaterials, p: Object3D, v: Vehicle, x: number, y: number, z: number, yaw: number, scale = 1) {
  const g = at(p, x, y, z, yaw)
  g.scale.setScalar(scale)
  const body = pm.plastic(v.body, 0.25)
  const trim = pm.plastic(v.trim, 0.3)
  const L = v.kind === 'firetruck' ? 0.26 : 0.2
  const rb = (w: number, h: number, d: number, mat: Material, px: number, py: number, pz: number, r = 0.012) => {
    const s = new Shape()
    s.moveTo(-d / 2 + r, -h / 2)
    s.lineTo(d / 2 - r, -h / 2)
    s.quadraticCurveTo(d / 2, -h / 2, d / 2, -h / 2 + r)
    s.lineTo(d / 2, h / 2 - r)
    s.quadraticCurveTo(d / 2, h / 2, d / 2 - r, h / 2)
    s.lineTo(-d / 2 + r, h / 2)
    s.quadraticCurveTo(-d / 2, h / 2, -d / 2, h / 2 - r)
    s.lineTo(-d / 2, -h / 2 + r)
    s.quadraticCurveTo(-d / 2, -h / 2, -d / 2 + r, -h / 2)
    const e = new ExtrudeGeometry(s, { depth: w - 0.01, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 })
    e.translate(0, 0, -(w - 0.01) / 2)
    const m = mesh(g, e, mat, px, py, pz)
    m.rotation.y = PI / 2
    return m
  }
  rb(0.11, 0.045, L, body, 0, 0.05, 0)
  rb(0.1, 0.012, L + 0.01, trim, 0, 0.03, 0, 0.005)
  const wheels: Mesh[] = []
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const w = mesh(g, new CylinderGeometry(0.026, 0.026, 0.022, 20), pm.rubber, sx * 0.058, 0.026, sz * L * 0.32)
      w.rotation.z = PI / 2
      mesh(g, new CylinderGeometry(0.014, 0.014, 0.024, 16), trim, sx * 0.058, 0.026, sz * L * 0.32, false).rotation.z = PI / 2
      wheels.push(w)
    }
  // The pup in the seat, and what the vehicle carries.
  const pup = PUPS.find((q) => q.key === v.pup)!
  const seat = at(g, 0, 0.065, -0.01)
  plushPup(pm, seat, pup, 0, 0, 0, 0, 0.42)
  switch (v.kind) {
    case 'cruiser':
      for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.02, 0.012, 0.012), pm.plastic(sx < 0 ? '#2a6bff' : '#e8322a', 0.2), sx * 0.015, 0.08, -0.05, false)
      break
    case 'firetruck': {
      const ladder = at(g, 0, 0.09, -0.05)
      ladder.rotation.x = -0.25
      for (const sx of [-1, 1]) mesh(ladder, new BoxGeometry(0.006, 0.006, 0.2), pm.plastic('#d8d8d8', 0.3), sx * 0.02, 0, 0, false)
      for (let i = 0; i < 7; i++) mesh(ladder, new BoxGeometry(0.04, 0.004, 0.004), pm.plastic('#d8d8d8', 0.3), 0, 0, -0.09 + i * 0.03, false)
      break
    }
    case 'digger': {
      const blade = mesh(g, new CylinderGeometry(0.06, 0.06, 0.1, 16, 1, true, -PI / 4, PI / 2), trim, 0, 0.05, L / 2 + 0.03)
      blade.rotation.z = PI / 2
      ;(trim as MeshStandardMaterial).side = DoubleSide
      break
    }
    case 'recycler':
      rb(0.1, 0.05, 0.08, trim, 0, 0.1, -0.06, 0.01)
      break
    default:
      break
  }
  return { g, wheels }
}

/* ---------- retail boxes ---------- */

const boxFront = new Map<string, CanvasTexture>()
/**
 * A window box: the printed card front (the PAW Patrol blue, the shield, the pup's name, the age
 * mark) with a die-cut window and clear film, and a mini pup standing inside on its insert.
 */
export function windowBox(pm: PawMaterials, p: Object3D, pup: Pup, x: number, y: number, z: number, yaw: number, kind: 'plush' | 'figure' = 'plush') {
  const g = at(p, x, y, z, yaw)
  const W = 0.16
  const H = 0.2
  const D = 0.08
  const key = `${pup.key}|${kind}`
  let t = boxFront.get(key)
  if (!t) {
    t = pm.canvas(320, 400, (cx, w, h) => {
      const gr = cx.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, '#2f7fd8')
      gr.addColorStop(1, '#173f8a')
      cx.fillStyle = gr
      cx.fillRect(0, 0, w, h)
      // Clouds of the sky behind the window, the pup's colour as a band.
      cx.fillStyle = pup.uniform
      cx.fillRect(0, h * 0.78, w, h * 0.22)
      shield(cx, w * 0.5, h * 0.09, w * 0.34)
      // The window is transparent: cut out.
      cx.clearRect(w * 0.12, h * 0.2, w * 0.76, h * 0.54)
      cx.fillStyle = '#ffffff'
      cx.textAlign = 'center'
      cx.font = `800 ${h * 0.07}px ${SANS}`
      cx.fillText(pup.name.toUpperCase(), w / 2, h * 0.87)
      cx.font = `600 ${h * 0.035}px ${SANS}`
      cx.fillText(kind === 'plush' ? 'TAKE-ALONG PLUSH' : 'HERO PUP FIGURE', w / 2, h * 0.93)
      cx.fillStyle = '#ffffff'
      cx.beginPath()
      cx.arc(w * 0.88, h * 0.96, h * 0.03, 0, PI * 2)
      cx.fill()
      cx.fillStyle = '#173f8a'
      cx.font = `800 ${h * 0.025}px ${SANS}`
      cx.fillText('3+', w * 0.88, h * 0.968)
    })
    boxFront.set(key, t)
  }
  const front = pm.std({ map: t, transparent: true, alphaTest: 0.5, roughness: 0.4 }, 0.3)
  const side = pm.plastic('#1f5bb5', 0.5)
  // Back, sides, top and bottom; the printed front; the film over the window.
  mesh(g, new BoxGeometry(W, H, 0.003), pm.plastic('#2f7fd8', 0.6), 0, H / 2, -D / 2 + 0.0015)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.003, H, D), side, sx * (W / 2 - 0.0015), H / 2, 0)
  for (const yy of [0.0015, H - 0.0015]) mesh(g, new BoxGeometry(W, 0.003, D), side, 0, yy, 0)
  mesh(g, new PlaneGeometry(W, H), front, 0, H / 2, D / 2, false)
  const film = mesh(g, new PlaneGeometry(W * 0.76, H * 0.54), pm.film, 0, H * 0.53, D / 2 - 0.004, false)
  film.raycast = () => {}
  mesh(g, new BoxGeometry(W - 0.01, 0.02, D - 0.02), pm.card, 0, H * 0.27, 0, false)
  plushPup(pm, g, pup, 0, H * 0.28, -0.01, 0, 0.46)
  return g
}

/** The PAW Patrol shield painted at (x, y): the badge outline, PAW over the PATROL ribbon. */
export function shield(g: CanvasRenderingContext2D, x: number, y: number, w: number, tone?: { fill: string; ink: string; rim: string }) {
  const T = tone ?? { fill: '#f2f2ee', ink: '#d9282f', rim: '#1d3f8f' }
  const h = w * 0.62
  g.save()
  g.translate(x - w / 2, y - h / 2)
  const p = new Path2D()
  p.moveTo(w * 0.08, h * 0.05)
  p.quadraticCurveTo(w * 0.5, -h * 0.08, w * 0.92, h * 0.05)
  p.lineTo(w * 0.9, h * 0.55)
  p.quadraticCurveTo(w * 0.78, h * 0.9, w * 0.5, h * 1.0)
  p.quadraticCurveTo(w * 0.22, h * 0.9, w * 0.1, h * 0.55)
  p.closePath()
  g.fillStyle = T.rim
  g.fill(p)
  g.lineWidth = w * 0.05
  g.strokeStyle = T.rim
  g.stroke(p)
  g.scale(0.88, 0.86)
  g.translate(w * 0.068, h * 0.07)
  g.fillStyle = T.fill
  g.fill(p)
  g.restore()
  g.save()
  g.fillStyle = T.ink
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `900 ${h * 0.5}px ${SANS}`
  g.fillText('PAW', x, y - h * 0.08)
  // The ribbon.
  g.fillStyle = T.rim
  g.fillRect(x - w * 0.36, y + h * 0.18, w * 0.72, h * 0.2)
  g.fillStyle = T.fill
  g.font = `800 ${h * 0.15}px ${SANS}`
  g.fillText('PATROL', x, y + h * 0.285)
  g.restore()
}

/** A ceramic vase of leafy olive branches (the counter's, as the reference). */
export function branchVase(pm: PawMaterials, p: Object3D, x: number, y: number, z: number) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.06, 0.075, 0.2, 28), pm.ceramic, 0, 0.1, 0)
  mesh(g, new CylinderGeometry(0.04, 0.06, 0.04, 28), pm.ceramic, 0, 0.22, 0)
  const r = rng(8)
  const leaves = new Group()
  g.add(leaves)
  for (let i = 0; i < 9; i++) {
    const a = r() * PI * 2
    const lean = 0.15 + r() * 0.35
    const len = 0.35 + r() * 0.25
    const tip: [number, number, number] = [Math.cos(a) * Math.sin(lean) * len, 0.24 + Math.cos(lean) * len, Math.sin(a) * Math.sin(lean) * len]
    tube(g, [0, 0.24, 0], tip, 0.002, pm.stem, 4)
    for (let j = 0; j < 8; j++) {
      const t = 0.3 + (j / 8) * 0.7
      const lf = mesh(leaves, new PlaneGeometry(0.018, 0.05), pm.leaf, tip[0] * t, 0.24 + (tip[1] - 0.24) * t, tip[2] * t, false)
      lf.rotation.set(r() * PI, r() * PI, r() * PI)
    }
  }
  return g
}
