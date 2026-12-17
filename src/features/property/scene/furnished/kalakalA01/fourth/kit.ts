import { rectPts } from '../../kalakalHotel/lobby/parts'
import { CanvasTexture, DoubleSide, Group, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Material, type Object3D } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import type { Paint } from '../../textures'
import { ribbed } from '../../kalakalMall/interior/shops/cinemaArt'
import { brushedSteel, floorTile, limewash, metroTile, stoneTop, terrazzo, type FoodMaterials } from '../../kalakalMall/interior/shops/foodKit'
import { tree } from '../ground/parts'
import { PI, type FA } from '../first/parts'

/*
 * What the food court is built from.
 *
 *   `foodKit` gives the building's kitchen equipment library (../../kalakalMall/interior/shops/
 *   foodGear.ts: counters, tandoors, tawas, wok ranges, ovens, canopies, uprights, the lit fascia
 *   and menu boards) the finishes it asks for, made here, lean: only what that library reads, and
 *   cached by colour so a kitchen's pans and fittings merge into few meshes.
 *
 *   The dining furniture is the hall's own: an oak café chair with a woven-cord back, stone-topped
 *   tables on bronze pedestals, channel-tufted banquettes, the communal table on bronze trestles,
 *   fluted planters; built here to the trade's sizes (seat 460 mm, table 740 mm, bar 1,050 mm).
 */

export function foodKit(k: Kit, lighting: Lighting): FoodMaterials {
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.6) => mark(new MeshPhysicalMaterial({ envMapIntensity: reflect, ...p }))
  const tex = (w: number, h: number, paint: Paint, mx: number, my = mx) => {
    const t = k.tex.painted(w, h, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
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
  const cache = <T,>(make: (key: string) => T) => {
    const m = new Map<string, T>()
    return (key: string) => {
      let v = m.get(key)
      if (!v) m.set(key, (v = make(key)))
      return v
    }
  }
  const glowing: MeshStandardMaterial[] = []
  const litC = cache((key) => {
    const [color, i] = key.split('|')
    const m = lighting.glow(std({ color, emissive: color, emissiveIntensity: Number(i), roughness: 0.42 }, 0), 1)
    glowing.push(m)
    return m
  })
  const lit = (color: string, i = 2.2) => litC(`${color}|${i}`)
  const foodC = cache((key) => {
    const [color, r] = key.split('|')
    return std({ color, roughness: Number(r) }, 0.12)
  })
  const tileC = cache((colour) => std({ map: tex(512, 512, metroTile(colour, '#d9d4cb', 3), 0.6), roughness: 0.18 }, 0.7))
  const washC = cache((colour) => std({ map: tex(512, 512, limewash(colour, 7), 2), roughness: 0.88 }, 0.08))
  const battenC = cache((key) => {
    const [r, g, b, n, metres] = key.split(',').map(Number)
    return std({ map: tex(512, 256, ribbed([r, g, b], n, 0.55), metres, metres), roughness: 0.5 }, 0.25)
  })
  const fm = {
    std, phys, canvas, tex, lit, glowing,
    neon: (colour: string) => lit(colour, 3.0),
    food: (colour: string, rough = 0.68) => foodC(`${colour}|${rough}`),
    tile: (colour: string) => tileC(colour),
    wash: (colour: string) => washC(colour),
    batten: (base: [number, number, number], n = 12, metres = 1.2) => battenC([...base, n, metres].join(',')),
    /* metals and plastics */
    chrome: std({ color: '#e8ebef', metalness: 1, roughness: 0.07 }, 1.4),
    brushed: std({ map: tex(512, 512, brushedSteel('#a4a9ae', 50), 0.8), metalness: 0.9, roughness: 0.34 }, 1.0),
    brass: std({ color: '#c2a469', metalness: 0.85, roughness: 0.28 }, 1.1),
    greyPlastic: std({ color: '#53585f', roughness: 0.6 }, 0.25),
    glossBlack: std({ color: '#101115', roughness: 0.16, metalness: 0.2 }, 0.9),
    glass: phys({ color: '#e7eef2', roughness: 0.02, transparent: true, opacity: 0.15, depthWrite: false, side: DoubleSide }, 1.2),
    inox: std({ map: tex(512, 512, brushedSteel('#9ba1a7', 51), 0.6), metalness: 0.9, roughness: 0.36 }, 0.85),
    inoxDark: std({ map: tex(512, 512, brushedSteel('#5a6066', 52), 0.6), metalness: 0.85, roughness: 0.45 }, 0.7),
    copper: std({ color: '#a4652f', metalness: 0.85, roughness: 0.34 }, 1.0),
    /* floors and stone */
    quarry: std({ map: tex(512, 512, floorTile('#5d4a42', '#3a2f2a', 11, 2), 0.6), roughness: 0.62 }, 0.12),
    kitchenTile: std({ map: tex(512, 512, floorTile('#8e8a82', '#5d5a55', 12, 3), 0.6), roughness: 0.5 }, 0.2),
    terrazzoPale: std({ map: tex(1024, 1024, terrazzo('#e9e4da', ['#b9ab93', '#8d8275', '#d8c4a6', '#6f6a62', '#c9b9a4'], 21), 1.2), roughness: 0.22 }, 0.55),
    terrazzoDark: std({ map: tex(1024, 1024, terrazzo('#3a3734', ['#9a8f7e', '#6e665c', '#c0b19a', '#4d4844'], 23), 1.2), roughness: 0.2 }, 0.6),
    counterStone: std({ map: tex(512, 512, stoneTop('#2e2b2a', '#8e8578', 41), 1.2), roughness: 0.12 }, 0.85),
    counterPale: std({ map: tex(512, 512, stoneTop('#ddd5c7', '#9b9183', 42), 1.2), roughness: 0.14 }, 0.8),
    counterGreen: std({ map: tex(512, 512, stoneTop('#2b3d36', '#7e9183', 43), 1.2), roughness: 0.12 }, 0.85),
    /* lit strips */
    warmStrip: lit('#ffd9a0', 1.1),
    coolStrip: lit('#e8f0ff', 0.9),
    heatLamp: lit('#ffb45a', 1.4),
  }
  return fm as unknown as FoodMaterials
}

/* ---------- the dining furniture ---------- */

/** An oak café chair: turned legs, an upholstered seat, a curved back of woven cord in an oak frame. Faces +z at ry 0. */
export function cafeChair(a: FA, p: Object3D, x: number, z: number, ry: number, seat: Material, wood: Material, cord: Material) {
  const { h } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.17], [0.19, 0.17]]) h.cyl(g, 0.017, 0.013, 0.45, wood, lx, 0.225, lz, 8)
  for (const lz of [-0.19, 0.17]) h.box(g, 0.38, 0.025, 0.02, wood, 0, 0.18, lz)
  h.box(g, 0.44, 0.03, 0.42, wood, 0, 0.445, -0.01)
  h.soft(g, 0.42, 0.05, 0.4, 0.02, seat, 0, 0.48, -0.01)
  // The back: two posts carried up, an oak rail, the cord panel between them.
  for (const lx of [-0.19, 0.19]) {
    const post = h.cyl(g, 0.015, 0.016, 0.38, wood, lx, 0.64, -0.215, 8)
    post.rotation.x = -0.1
  }
  h.box(g, 0.42, 0.06, 0.025, wood, 0, 0.82, -0.235).rotation.x = -0.1
  h.box(g, 0.36, 0.2, 0.012, cord, 0, 0.67, -0.222).rotation.x = -0.1
  return g
}

/** A dining table: a stone top (square, oblong or round) on a bronze pedestal and a weighted foot. */
export function diningTable(a: FA, p: Object3D, x: number, z: number, w: number, d: number, top: Material, metal: Material, round = false, ry = 0) {
  const { h } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  if (round) h.cyl(g, w / 2, w / 2, 0.03, top, 0, 0.725, 0, 40)
  else h.soft(g, w, 0.03, d, 0.008, top, 0, 0.725, 0)
  const legs = w > 1.0 ? [-w / 2 + 0.3, w / 2 - 0.3] : [0]
  for (const lx of legs) {
    h.cyl(g, 0.035, 0.035, 0.66, metal, lx, 0.38, 0, 12)
    h.cyl(g, 0.2, 0.22, 0.03, metal, lx, 0.015, 0, 24)
    h.box(g, 0.32, 0.02, 0.32, metal, lx, 0.7, 0)
  }
  return g
}

/**
 * A banquette: an oak plinth, a seat cushion, a channel-tufted back (high for a booth) and a
 * bronze capping; it faces +z at ry 0, its back against local −z.
 */
export function banquette(a: FA, p: Object3D, x: number, z: number, ry: number, len: number, fabric: Material, plinth: Material, cap: Material, high = false) {
  const { h } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  const backH = high ? 1.15 : 0.92
  h.box(g, len, 0.32, 0.56, plinth, 0, 0.16, 0.02)
  h.soft(g, len - 0.02, 0.13, 0.54, 0.04, fabric, 0, 0.385, 0.03)
  const n = Math.max(3, Math.round(len / 0.16))
  const cw = (len - 0.04) / n
  for (let i = 0; i < n; i++) {
    const c = h.soft(g, cw - 0.006, backH - 0.5, 0.12, 0.04, fabric, -len / 2 + 0.02 + cw * (i + 0.5), 0.45 + (backH - 0.5) / 2, -0.2)
    c.rotation.x = -0.08
  }
  h.box(g, len, backH, 0.06, plinth, 0, backH / 2, -0.29)
  h.box(g, len + 0.01, 0.02, 0.08, cap, 0, backH + 0.01, -0.29)
  return g
}

/** A bar stool with a back: a bronze ring and column, a leather seat and a low back at 1,050-mm-counter height. */
export function barStool(a: FA, p: Object3D, x: number, z: number, ry: number, seat: Material, metal: Material) {
  const { h } = a
  const g = h.at(x, z, ry, a.fl)
  p.add(g)
  h.cyl(g, 0.2, 0.21, 0.015, metal, 0, 0.008, 0, 24)
  h.cyl(g, 0.024, 0.024, 0.72, metal, 0, 0.37, 0, 10)
  h.cyl(g, 0.19, 0.19, 0.015, metal, 0, 0.3, 0, 24)
  h.soft(g, 0.38, 0.06, 0.36, 0.03, seat, 0, 0.76, 0)
  h.soft(g, 0.34, 0.14, 0.04, 0.02, seat, 0, 0.92, -0.17)
  for (const lx of [-0.13, 0.13]) h.cyl(g, 0.008, 0.008, 0.14, metal, lx, 0.83, -0.17, 6)
  return g
}

/** The communal table: a 3.6 m oak top on two bronze trestles, a lit power rail down its spine. */
export function communalTable(a: FA, p: Object3D, x: number, z: number, len: number, w: number, top: Material, metal: Material) {
  const { h } = a
  const g = h.at(x, z, 0, a.fl)
  p.add(g)
  h.soft(g, len, 0.045, w, 0.01, top, 0, 0.72, 0)
  for (const lx of [-len / 2 + 0.45, len / 2 - 0.45]) {
    for (const lz of [-w / 2 + 0.12, w / 2 - 0.12]) {
      const leg = h.box(g, 0.05, 0.72, 0.05, metal, lx, 0.36, lz)
      leg.rotation.x = lz > 0 ? -0.08 : 0.08
    }
    h.box(g, 0.06, 0.05, w - 0.2, metal, lx, 0.67, 0)
  }
  h.box(g, len - 0.9, 0.04, 0.05, metal, 0, 0.3, 0)
  h.box(g, len - 1.0, 0.012, 0.09, metal, 0, 0.745, 0)
  return g
}

/** A fluted planter in stone with a tree, or a low trough of planting. */
export function planter(a: FA, x: number, z: number, r: number, stone: Material, height: number, seed: number) {
  const { h, g } = a
  const n = 18
  for (let i = 0; i < n; i++) {
    const t = (i / n) * PI * 2
    const m = h.box(g, 0.06, 0.62, 0.05, stone, x + Math.cos(t) * r, a.fl + 0.31, z + Math.sin(t) * r)
    m.rotation.y = -t
  }
  h.cyl(g, r - 0.02, r - 0.02, 0.6, stone, x, a.fl + 0.3, z, 24)
  h.cyl(g, r - 0.04, r - 0.04, 0.02, a.s.charcoal, x, a.fl + 0.6, z, 24)
  tree(a, x, z, height, seed)
}

/**
 * A ceiling raft of oak slats, its edges lit, hung `drop` below the ceiling at `ceilY`. Like the
 * ceilings it is made of plates facing down, so it is seen from the room and not from above (the
 * level view looks down into the floor through it).
 */
export function slatRaft(a: FA, cx: number, cz: number, w: number, d: number, ceilY: number, drop: number, slat: Material, back: Material, along: 'x' | 'z' = 'x') {
  const { h, g } = a
  const y = ceilY - drop
  const [x0, x1, z0, z1] = [cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2]
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + 0.07, back)
  const pitch = 0.11
  if (along === 'x') {
    const n = Math.floor(d / pitch)
    for (let i = 0; i < n; i++) h.plate(g, rectPts(x0, x1, z0 + i * pitch + 0.02, z0 + i * pitch + 0.065), [], y, slat)
  } else {
    const n = Math.floor(w / pitch)
    for (let i = 0; i < n; i++) h.plate(g, rectPts(x0 + i * pitch + 0.02, x0 + i * pitch + 0.065, z0, z1), [], y, slat)
  }
  // The frame's edges, their lit line, and the four hangers.
  for (const [u0, u1, v0, v1] of [[x0, x1, z0 - 0.02, z0], [x0, x1, z1, z1 + 0.02]]) h.plate(g, rectPts(u0, u1, v0, v1), [], y + 0.005, a.lit.led)
  for (const ring of [rectPts(x0, x1, z0, z1), [...rectPts(x0, x1, z0, z1)].reverse()]) h.ribbon(g, ring, y, y + 0.07, slat, true)
  for (const [u, v] of [[x0 + 0.1, z0 + 0.1], [x1 - 0.1, z0 + 0.1], [x0 + 0.1, z1 - 0.1], [x1 - 0.1, z1 - 0.1]]) h.cyl(g, 0.003, 0.003, drop - 0.08, a.f.brass, u, y + 0.08 + (drop - 0.08) / 2, v, 4)
}

/** A group of meshes the walker cannot tap through (a glass screen, a raft). */
export function inert(g: Group) {
  g.traverse((o) => ((o as unknown as { raycast: () => void }).raycast = () => {}))
}
