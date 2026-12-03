import { CanvasTexture, Color, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, SRGBColorSpace, Vector3, type Material } from 'three'
import { cabinetDoor, door, drawer, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import { canvasMat, liveScreen, mover, seeded, tube, type L1, type Motion } from './parts'
import { KIDS, WT } from './plan'
import { glazing } from './shell'

/*
 * The Kids' Activity Area (1-17): 9.0 × 4.8 m between the games room and the cross corridor,
 * glass to the north. Colourful but quiet: oak, cream and a muted palette of sage, terracotta,
 * mustard, blush and sky, nothing primary.
 *
 *   by the door     shoe cubbies and a bench, the host's desk where children are signed in
 *   making          a touch-screen learning station, a double easel, a drawing table, a block
 *                   corner, toy bins in oak cubbies, a banquette for parents
 *   soft play       on the glass: a padded tower with a slide and a climbing face, a ball pit,
 *                   soft shapes, all on 40 mm safety mats inside a padded surround
 *
 * The floor is cushioned vinyl, the corners rounded, the glass guarded by the soft play's
 * padding, the door fitted with finger guards and a vision panel at a child's height too.
 */

const PI = Math.PI

/** A child's chair: moulded seat on oak legs, 300 mm seat height. */
function kidChair(a: L1, x: number, z: number, ry: number, mat: Material) {
  const { h, p } = a
  const c = h.at(x, z, ry, a.fl)
  h.soft(c, 0.32, 0.04, 0.3, 0.015, mat, 0, 0.3, 0)
  h.soft(c, 0.32, 0.22, 0.035, 0.015, mat, 0, 0.45, 0.14).rotation.x = 0.1
  for (const s of [-1, 1]) for (const t of [-1, 1]) tube(c, [s * 0.12, 0, t * 0.11], [s * 0.13, 0.29, t * 0.12], 0.014, p.oakLight, 8)
}

/** A canvas a picture is drawn onto over time (the easel): its own texture, not lit from within. */
function drawnCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  const mat = new MeshStandardMaterial({ map: tex, roughness: 0.9 })
  return { g, tex, mat }
}

/** The easel's picture: a house, a tree, the sun and some flowers, drawn stroke by stroke up to `k` (0–1). */
function paintPicture(g: CanvasRenderingContext2D, w: number, h: number, k: number) {
  g.fillStyle = '#fbf8f1'
  g.fillRect(0, 0, w, h)
  const strokes: { col: string; width: number; pts: [number, number][]; fill?: boolean }[] = [
    { col: '#8fb39a', width: 10, pts: [[0.04, 0.82], [0.3, 0.76], [0.6, 0.8], [0.96, 0.75]] },
    { col: '#c98b6b', width: 6, pts: [[0.22, 0.78], [0.22, 0.52], [0.5, 0.52], [0.5, 0.78]] },
    { col: '#b5623a', width: 6, pts: [[0.18, 0.53], [0.36, 0.36], [0.54, 0.53]] },
    { col: '#6b8fb0', width: 5, pts: [[0.3, 0.6], [0.4, 0.6], [0.4, 0.68], [0.3, 0.68], [0.3, 0.6]] },
    { col: '#8a6a4c', width: 8, pts: [[0.74, 0.78], [0.74, 0.56]] },
    { col: '#6f9a6a', width: 7, pts: Array.from({ length: 14 }, (_, i) => [0.74 + Math.cos((i / 13) * PI * 2) * 0.12, 0.48 + Math.sin((i / 13) * PI * 2) * 0.1] as [number, number]) },
    { col: '#e3b44f', width: 6, pts: Array.from({ length: 12 }, (_, i) => [0.8 + Math.cos((i / 11) * PI * 2) * 0.07, 0.15 + Math.sin((i / 11) * PI * 2) * 0.055] as [number, number]) },
    { col: '#e3b44f', width: 3, pts: [[0.8, 0.05], [0.8, 0.02]] },
    { col: '#e3b44f', width: 3, pts: [[0.92, 0.15], [0.96, 0.15]] },
    { col: '#e3b44f', width: 3, pts: [[0.68, 0.15], [0.64, 0.15]] },
    { col: '#d98a96', width: 6, pts: [[0.1, 0.8], [0.1, 0.72]] },
    { col: '#d98a96', width: 6, pts: [[0.6, 0.79], [0.6, 0.71]] },
    { col: '#8fa8c8', width: 3, pts: [[0.12, 0.2], [0.16, 0.17], [0.2, 0.2], [0.24, 0.17], [0.28, 0.2]] },
  ]
  const total = strokes.reduce((s, q) => s + q.pts.length - 1, 0)
  let budget = k * total
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (const s of strokes) {
    if (budget <= 0) break
    g.strokeStyle = s.col
    g.lineWidth = s.width
    g.beginPath()
    g.moveTo(s.pts[0][0] * w, s.pts[0][1] * h)
    for (let i = 1; i < s.pts.length && budget > 0; i++) {
      const u = Math.min(1, budget)
      const [x0, y0] = s.pts[i - 1]
      const [x1, y1] = s.pts[i]
      g.lineTo((x0 + (x1 - x0) * u) * w, (y0 + (y1 - y0) * u) * h)
      budget -= 1
    }
    g.stroke()
  }
}

/** The learning station's lessons, each a few seconds of animation. */
type Lesson = 'Shapes' | 'Counting' | 'Letters' | 'Colours'
function lesson(g: CanvasRenderingContext2D, w: number, h: number, kind: Lesson | null, t: number) {
  const bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#f6efe2')
  bg.addColorStop(1, '#e9dcc6')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.textAlign = 'center'
  const font = (s: number, wgt = 700) => `${wgt} ${Math.round(h * s)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`
  if (!kind) {
    g.fillStyle = '#5b6b5a'
    g.font = font(0.11, 800)
    g.fillText('Let’s learn!', w / 2, h * 0.24)
    const tiles: [Lesson, string][] = [['Shapes', '#c98b6b'], ['Counting', '#8fb39a'], ['Letters', '#d8b25e'], ['Colours', '#9fbccc']]
    tiles.forEach(([n, c], i) => {
      const x = w * (0.06 + i * 0.23)
      g.fillStyle = c
      g.beginPath()
      g.roundRect(x, h * 0.36, w * 0.2, h * 0.44, 18)
      g.fill()
      g.fillStyle = '#ffffff'
      g.font = font(0.07)
      g.fillText(n, x + w * 0.1, h * 0.62)
    })
    return
  }
  g.fillStyle = '#5b6b5a'
  g.font = font(0.08, 800)
  g.fillText(kind, w / 2, h * 0.14)
  if (kind === 'Shapes') {
    const shapes = ['circle', 'square', 'triangle', 'star'] as const
    const cols = ['#c98b6b', '#8fb39a', '#d8b25e', '#9fbccc']
    shapes.forEach((s, i) => {
      const cx = w * (0.17 + i * 0.22)
      const tY = h * 0.6
      const u = Math.max(0, Math.min(1, (t - i * 1.2) / 1.0))
      const y = h * 0.28 + (tY - h * 0.28) * (1 - (1 - u) * (1 - u))
      const r = h * 0.11
      const path = (yy: number) => {
        g.beginPath()
        if (s === 'circle') g.arc(cx, yy, r, 0, PI * 2)
        else if (s === 'square') g.rect(cx - r, yy - r, 2 * r, 2 * r)
        else if (s === 'triangle') ((g.moveTo(cx, yy - r), g.lineTo(cx + r, yy + r), g.lineTo(cx - r, yy + r)), g.closePath())
        else for (let k = 0; k < 10; k++) g.lineTo(cx + Math.cos(-PI / 2 + (k * PI) / 5) * (k % 2 ? r * 0.45 : r), yy + Math.sin(-PI / 2 + (k * PI) / 5) * (k % 2 ? r * 0.45 : r))
        g.closePath()
      }
      g.setLineDash([8, 6])
      g.strokeStyle = 'rgba(91,107,90,.5)'
      g.lineWidth = 3
      path(tY)
      g.stroke()
      g.setLineDash([])
      g.fillStyle = cols[i]
      path(y)
      g.fill()
      if (u >= 1) {
        g.fillStyle = '#5b6b5a'
        g.font = font(0.05, 600)
        g.fillText(s, cx, h * 0.86)
      }
    })
  } else if (kind === 'Counting') {
    const n = Math.min(10, Math.floor(t * 1.4) + 1)
    for (let i = 0; i < n; i++) {
      const cx = w * (0.14 + (i % 5) * 0.18)
      const cy = h * (0.36 + Math.floor(i / 5) * 0.26)
      g.fillStyle = '#c0574a'
      g.beginPath()
      g.arc(cx, cy, h * 0.075, 0, PI * 2)
      g.fill()
      g.fillStyle = '#6f9a6a'
      g.beginPath()
      g.ellipse(cx + h * 0.03, cy - h * 0.085, h * 0.03, h * 0.015, -0.5, 0, PI * 2)
      g.fill()
    }
    g.fillStyle = '#5b6b5a'
    g.font = font(0.12, 800)
    g.fillText(String(n), w / 2, h * 0.93)
  } else if (kind === 'Letters') {
    const words: [string, string, string][] = [['A', 'apple', '#c0574a'], ['B', 'ball', '#6b8fb0'], ['C', 'cat', '#d8b25e'], ['D', 'duck', '#8fb39a']]
    const i = Math.min(3, Math.floor(t / 1.5))
    const [L, word, col] = words[i]
    const u = Math.min(1, (t - i * 1.5) / 0.4)
    g.fillStyle = col
    g.font = font(0.42 * (0.6 + 0.4 * u), 800)
    g.fillText(L, w / 2, h * 0.66)
    g.fillStyle = '#5b6b5a'
    g.font = font(0.09, 600)
    g.fillText(`${L} is for ${word}`, w / 2, h * 0.88)
  } else {
    const mixes: [string, string, string][] = [['#d8b25e', '#6b8fb0', '#6f9a6a'], ['#c0574a', '#d8b25e', '#d98a4a'], ['#c0574a', '#6b8fb0', '#7a5a8c']]
    const i = Math.min(2, Math.floor(t / 2))
    const u = Math.min(1, (t - i * 2) / 1.2)
    const [c0, c1, mix] = mixes[i]
    const r = h * 0.17
    g.globalAlpha = 0.9
    g.fillStyle = c0
    g.beginPath()
    g.arc(w / 2 - r * (1.3 - u * 0.9), h * 0.52, r, 0, PI * 2)
    g.fill()
    g.fillStyle = c1
    g.beginPath()
    g.arc(w / 2 + r * (1.3 - u * 0.9), h * 0.52, r, 0, PI * 2)
    g.fill()
    g.globalAlpha = 1
    if (u >= 1) {
      g.fillStyle = mix
      g.beginPath()
      g.arc(w / 2, h * 0.52, r * 0.8, 0, PI * 2)
      g.fill()
    }
  }
}

export function buildKids(a: L1) {
  const { h, f, p, g, x } = a
  const K = KIDS
  const FL = a.fl
  const C = K.ceiling
  const xi = K.x0 + WT / 2
  const zs = K.z0 + WT / 2
  const zn = K.z1 - WT / 2
  const S = K.soft

  /* --- the shell: cushioned vinyl, oak dado, warm plaster, the mural, the glass --- */
  floor(a, p.playFloor, K)
  wallZ(a, f.plaster, K.x0, K.z0, K.z1, [[K.door.z0, K.door.z1, 2.35]])
  wallX(a, f.plaster, K.z1, K.x0, K.x1)
  glazing(a, 'z', K.x1 - 0.02, K.z0 + 0.08, K.z1 - 0.08, -1, C, p.oakLight)
  const dado = (axis: 'x' | 'z', at: number, from: number, to: number, facing: 1 | -1) => {
    const sp = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Material) => {
      const [a0, a1] = [Math.min(at + facing * o0, at + facing * o1), Math.max(at + facing * o0, at + facing * o1)]
      if (axis === 'z') h.span(g, m, a0, a1, FL + y0, FL + y1, u0, u1)
      else h.span(g, m, u0, u1, FL + y0, FL + y1, a0, a1)
    }
    sp(from, to, 0, 1.0, 0, 0.018, p.oakLight)
    sp(from, to, 1.0, 1.04, 0, 0.035, p.oakLight)
    sp(from, to, 0, 0.1, 0, 0.024, p.sage)
  }
  dado('z', xi, zs, K.door.z0 - 0.1, 1)
  dado('z', xi, K.door.z1 + 0.1, zn, 1)
  dado('x', zs, xi, S.x0, 1)
  dado('x', zn, xi, S.x0, -1)
  // A mural over the dado on the games-room wall: hills, a sun, birds, in the room's palette.
  const mural = canvasMat(1024, 420, (c, w, hh) => {
    c.fillStyle = '#f3ece0'
    c.fillRect(0, 0, w, hh)
    c.fillStyle = '#e8c27a'
    c.beginPath()
    c.arc(w * 0.82, hh * 0.3, hh * 0.13, 0, PI * 2)
    c.fill()
    const hill = (col: string, base: number, amp: number, ph: number) => {
      c.fillStyle = col
      c.beginPath()
      c.moveTo(0, hh)
      for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, hh * base - Math.sin((i / 40) * PI * 2.2 + ph) * hh * amp)
      c.lineTo(w, hh)
      c.fill()
    }
    hill('#c9d3c0', 0.62, 0.12, 0.4)
    hill('#a8bba0', 0.75, 0.1, 2.0)
    hill('#d9a68a', 0.9, 0.06, 1.0)
    c.strokeStyle = '#6b6f6a'
    c.lineWidth = 3
    for (const [bx, by] of [[0.2, 0.22], [0.26, 0.17], [0.3, 0.25]]) {
      c.beginPath()
      c.arc(bx * w - 8, by * hh, 8, PI * 1.1, PI * 1.9)
      c.arc(bx * w + 8, by * hh, 8, PI * 1.1, PI * 1.9)
      c.stroke()
    }
    for (let i = 0; i < 7; i++) {
      const tx = w * (0.08 + i * 0.13)
      c.fillStyle = '#7f9a78'
      c.beginPath()
      c.ellipse(tx, hh * 0.68 - (i % 2) * 10, 16, 30, 0, 0, PI * 2)
      c.fill()
      c.fillStyle = '#8a6a4c'
      c.fillRect(tx - 2, hh * 0.7, 4, 22)
    }
  }, { roughness: 0.95 })
  h.box(g, S.x0 - 0.4 - 7.75, 1.0, 0.004, mural, (7.75 + S.x0 - 0.4) / 2, FL + 1.85, zs + 0.004)

  /* --- the door: oak with vision panels at two heights and a finger guard on its hinge side --- */
  const d = door(a, g, { name: 'kids', label: "Kids' club", hinge: [K.x0 - WT / 2 + 0.02, K.door.z1], dir: [0, -1], swing: [1, 0], width: K.door.z1 - K.door.z0, height: 2.3, y: FL, leaf: p.oakLight, handle: f.bronze, vision: a.x.glassPartition })
  h.box(d, 0.3, 0.3, 0.05, a.x.glassPartition, (K.door.z1 - K.door.z0) / 2, 0.75, 0)
  h.box(d, 0.03, 2.2, 0.055, p.rubberBlack, 0.02, 1.12, 0)
  wallZ(a, p.oakLight, K.x0 - WT / 2 - 0.01, K.door.z0 - 0.06, K.door.z0, [], 0.02, 2.36)
  h.span(g, p.oakLight, K.x0 - WT / 2 - 0.02, K.x0 + WT / 2 + 0.02, FL + 2.3, FL + 2.36, K.door.z0 - 0.06, K.door.z1 + 0.06)
  for (const zz of [K.door.z0 - 0.06, K.door.z1]) h.span(g, p.oakLight, K.x0 - WT / 2 - 0.02, K.x0 + WT / 2 + 0.02, FL, FL + 2.36, zz, zz + 0.06)
  h.box(g, 0.006, 0.12, 0.5, x.plate("KIDS' CLUB", 'Ages 3–10 · supervised'), K.x0 - WT / 2 - 0.006, FL + 1.62, K.door.z0 - 0.45)
  lightSwitch(a, xi + 0.03, K.door.z0 - 0.2, FL + 1.2, 1, 0, "Kids' club lights")

  /* --- the ceiling: plaster at 3.0 m, felt clouds over the soft play --- */
  h.plate(g, rectPts(K.x0, K.x1, K.z0, K.z1), [], FL + C, f.soffit)
  const clouds: [number, number, number, Material][] = [[11.4, 4.2, 0.55, p.feltSand], [12.6, 6.4, 0.7, p.feltSage], [13.6, 4.0, 0.45, p.feltSand], [8.2, 5.4, 0.6, p.feltSage], [10.0, 4.4, 0.4, p.feltSand]]
  for (const [cx, cz, r, m] of clouds) {
    h.cyl(g, r, r, 0.05, m, cx, FL + C - 0.32, cz, 32)
    h.cyl(g, r * 0.7, r * 0.7, 0.05, m, cx + r * 0.6, FL + C - 0.3, cz + r * 0.2, 28)
    for (const [ox, oz] of [[0, 0], [r * 0.6, r * 0.2]]) tube(g, [cx + ox, FL + C - 0.3, cz + oz], [cx + ox, FL + C, cz + oz], 0.002, f.bronze, 4)
  }
  for (const [dx, dz] of [[6.2, 4.0], [6.2, 6.9], [7.6, 4.0], [9.2, 6.6], [9.4, 3.8], [11.0, 6.9], [12.2, 3.6], [13.8, 5.3], [11.6, 5.4]] as [number, number][]) downlight(a, dx, dz, FL + C)

  /* --- by the door: shoe cubbies and a bench --- */
  const sc = { z0: zs + 0.05, z1: K.door.z0 - 0.25 }
  h.span(g, p.oakLight, xi, xi + 0.36, FL, FL + 0.03, sc.z0, sc.z1)
  h.span(g, p.oakLight, xi, xi + 0.38, FL + 0.32, FL + 0.36, sc.z0, sc.z1)
  h.soft(g, 0.36, 0.06, sc.z1 - sc.z0 - 0.04, 0.025, p.sage, xi + 0.19, FL + 0.39, (sc.z0 + sc.z1) / 2)
  const n = Math.floor((sc.z1 - sc.z0) / 0.3)
  const cw = (sc.z1 - sc.z0) / n
  for (let i = 0; i <= n; i++) h.span(g, p.oakLight, xi, xi + 0.36, FL + 0.03, FL + 0.32, sc.z0 + i * cw - 0.009, sc.z0 + i * cw + 0.009)
  const rs = seeded(21)
  for (let i = 0; i < n; i++) {
    if (rs() < 0.4) continue
    const col = [p.terracotta, p.sky, p.blush, p.mustard][Math.floor(rs() * 4)]
    for (const s of [-1, 1]) h.soft(g, 0.17, 0.07, 0.07, 0.03, col, xi + 0.18, FL + 0.065, sc.z0 + (i + 0.5) * cw + s * 0.05)
  }
  // Coat hooks over the bench, a few small coats and backpacks on them.
  h.span(g, p.oakLight, xi, xi + 0.02, FL + 1.18, FL + 1.3, sc.z0, sc.z1)
  for (let i = 0; i < n; i++) {
    const hz = sc.z0 + (i + 0.5) * cw
    h.cyl(g, 0.012, 0.012, 0.07, f.bronze, xi + 0.05, FL + 1.24, hz, 8).rotation.z = PI / 2
    h.sphere(g, 0.016, f.bronze, xi + 0.085, FL + 1.24, hz)
    if (i % 3 === 1) h.soft(g, 0.12, 0.3, 0.24, 0.05, i % 2 ? p.terracotta : p.sky, xi + 0.09, FL + 1.06, hz)
  }
  info(a, { min: new Vector3(xi, FL, sc.z0), max: new Vector3(xi + 0.4, FL + 1.32, sc.z1) }, { title: 'Shoe cubbies', kind: "Kids' club · Entrance", body: 'Shoes off at the door: oak cubbies under a cushioned bench, coat hooks over it at a child’s reach. The soft play is socks-only.', specs: [`${n} cubbies`, 'Bench at 390 mm'] }, 'cubbies')

  /* --- the host's desk, where children are signed in --- */
  const hd = h.at(7.15, zn, PI, FL)
  h.soft(hd, 1.2, 0.96, 0.5, 0.06, p.oakLight, 0, 0.48, 0.26)
  h.span(hd, a.f.stoneTop, -0.62, 0.62, 0.96, 0.99, 0.0, 0.54)
  h.span(hd, p.creamPad, -0.6, 0.6, 0.1, 0.9, 0.51, 0.52)
  for (let i = 0; i < 5; i++) h.cyl(hd, 0.06, 0.06, 0.004, [p.sage, p.terracotta, p.mustard, p.blush, p.sky][i], -0.4 + i * 0.2, 0.6, 0.523, 20).rotation.x = PI / 2
  h.box(hd, 0.24, 0.17, 0.012, p.black, 0.25, 1.08, 0.22).rotation.x = -0.35
  h.orchid(hd, -0.4, 0.2, 0.99, 0.6)
  h.box(hd, 0.24, 0.09, 0.006, x.plate('SIGN IN', 'Parents · please'), -0.05, 1.04, 0.43)
  info(a, hd, { title: "Kids' club host", kind: "Kids' club · Reception", body: 'Children are signed in and out here by a parent, with an allergy and pick-up note. Two qualified hosts supervise; parents may stay or leave a mobile number and the room key card.', specs: ['Ages 3–10', '8 am – 8 pm', 'Ratio 1 host : 6 children'] }, 'host')

  /* --- toy cubbies on the corridor wall: fabric bins that pull out --- */
  const cb = { x0: 7.95, x1: 9.55, d: 0.4 }
  h.span(g, p.oakLight, cb.x0, cb.x1, FL, FL + 0.06, zn - cb.d, zn)
  h.span(g, p.oakLight, cb.x0, cb.x1, FL + 0.92, FL + 0.95, zn - cb.d - 0.01, zn)
  for (const yy of [0.48]) h.span(g, p.oakLight, cb.x0, cb.x1, FL + yy, FL + yy + 0.02, zn - cb.d, zn)
  const cols = 4
  const bw = (cb.x1 - cb.x0) / cols
  for (let i = 0; i <= cols; i++) h.span(g, p.oakLight, cb.x0 + i * bw - 0.01, cb.x0 + i * bw + 0.01, FL + 0.06, FL + 0.92, zn - cb.d, zn)
  const felts = [p.feltSage, p.feltSand, p.feltTaupe, p.feltSand, p.feltSage, p.feltTaupe, p.feltSand, p.feltSage]
  const toyCols = [p.terracotta, p.sky, p.mustard, p.blush, p.sage]
  const rt = seeded(7)
  for (let i = 0; i < cols; i++)
    for (const [r, yy] of [[0, 0.07], [1, 0.5]] as [number, number][]) {
      const bin = drawer(a, g, `kids_bin_${i}_${r}`, 'Toy bin', [cb.x0 + (i + 0.5) * bw, FL + yy + 0.19, zn - cb.d / 2 - 0.01], [bw - 0.05, 0.36, cb.d - 0.04], felts[i + r * cols], [0, -1], 0.26, felts[i + r * cols])
      // Toys in it: wooden shapes and a soft toy or two.
      for (let k = 0; k < 4; k++) h.soft(bin, 0.07 + rt() * 0.05, 0.05 + rt() * 0.05, 0.07, 0.02, toyCols[Math.floor(rt() * 5)], (rt() - 0.5) * 0.18, -0.08 + rt() * 0.05, (rt() - 0.5) * 0.2)
      h.box(bin, 0.1, 0.03, 0.004, x.plate(['BLOCKS', 'PUZZLES', 'CARS', 'DOLLS', 'ART', 'BOOKS', 'MUSIC', 'DRESS-UP'][i + r * cols], ''), 0, 0.1, -(cb.d - 0.04) / 2 - 0.012)
    }
  // Books face-out on the top, a basket of soft toys.
  for (let i = 0; i < 4; i++) {
    const bk = h.box(g, 0.2, 0.26, 0.015, [p.sky, p.blush, p.mustard, p.sage][i], cb.x0 + 0.2 + i * 0.22, FL + 1.08, zn - 0.06)
    bk.rotation.x = -0.12
  }
  h.cyl(g, 0.16, 0.13, 0.22, a.x.rope, cb.x1 - 0.2, FL + 1.06, zn - 0.2, 20)
  info(a, { min: new Vector3(cb.x0, FL, zn - cb.d), max: new Vector3(cb.x1, FL + 1.25, zn) }, { title: 'Toy cubbies', kind: "Kids' club · Storage", body: 'Felt bins in oak cubbies at a child’s height, each labelled — blocks, puzzles, cars, dolls, art, books, music, dress-up — so children help tidy. Pull a bin out to look inside.', specs: ['8 bins', 'Low, rounded edges'] }, 'toy_cubbies')

  /* --- the parents' banquette beside them, facing the soft play --- */
  const bq = h.at(10.05, zn, PI, FL)
  h.soft(bq, 0.92, 0.42, 0.56, 0.05, p.oakLight, 0, 0.21, 0.28)
  h.soft(bq, 0.92, 0.12, 0.54, 0.05, f.boucle, 0, 0.47, 0.27)
  h.soft(bq, 0.92, 0.5, 0.14, 0.06, f.boucle, 0, 0.78, 0.06)
  h.soft(bq, 0.4, 0.34, 0.12, 0.06, p.feltSage, -0.2, 0.68, 0.16).rotation.z = 0.1

  /* --- the touch-screen learning station on the games-room wall --- */
  let lessonOn: Lesson | null = null
  let lt = 0
  const screen = liveScreen(a, 480, 270, (c, w, hh) => lesson(c, w, hh, lessonOn, lt), 0.8)
  const ts = toggle(g, 'kids_screen', 'Learning screen', true, () => {})
  h.span(ts, p.oakLight, 6.4, 7.6, FL + 0.62, FL + 1.38, zs, zs + 0.05)
  const face = h.box(ts, 1.0, 0.58, 0.004, screen.mat, 7.0, FL + 1.0, zs + 0.053)
  face.userData.front = true
  ts.userData.toggle = (on: boolean) => (face.material = on ? screen.mat : screen.off)
  h.soft(g, 0.5, 0.18, 0.3, 0.04, p.mustard, 7.0, FL + 0.09, zs + 0.35)
  const lessons: Motion = {
    tick(dt) {
      lt += dt
      screen.draw(lt)
      if (lt > 7) return false
      return true
    },
  }
  info(a, ts, {
    title: 'Learning station', kind: "Kids' club · Interactive",
    body: 'A 43" touch screen set low in an oak surround, with a padded step: shapes, counting, letters and colours for the youngest, puzzles and drawing for older children. Choose a lesson and watch it play.',
    specs: ['43" multi-touch', 'Screen centre at 1.0 m', 'Content for ages 3–7'],
    choices: { label: 'Lesson', options: ['Shapes', 'Counting', 'Letters', 'Colours'] },
    action: {
      label: 'Start',
      run: (c) => {
        lessonOn = ((c ?? 'Shapes') as Lesson)
        lt = 0
        ts.userData.on = true
        face.material = screen.mat
        a.anim.run(lessons)
        return `${lessonOn}: off it goes.`
      },
    },
  }, 'learning')

  /* --- the double easel, its picture drawn as you watch --- */
  const ea = h.at(6.75, 4.75, -PI / 2 + 0.35, FL)
  for (const s of [-1, 1]) {
    tube(ea, [s * 0.32, 0, -0.25], [s * 0.3, 1.25, 0], 0.016, p.oakLight, 8)
    tube(ea, [s * 0.32, 0, 0.25], [s * 0.3, 1.25, 0], 0.016, p.oakLight, 8)
  }
  for (const s of [-1, 1]) {
    h.box(ea, 0.62, 0.66, 0.012, p.white, 0, 0.88, s * 0.07).rotation.x = s * 0.2
    h.span(ea, p.oakLight, -0.33, 0.33, 0.5, 0.53, s * 0.08 - 0.05 + s * 0.05, s * 0.08 + 0.05 + s * 0.05)
  }
  const pic = drawnCanvas(256, 280)
  paintPicture(pic.g, 256, 280, 0.35)
  pic.tex.needsUpdate = true
  const sheet = h.box(ea, 0.56, 0.6, 0.002, pic.mat, 0, 0.89, -0.079)
  sheet.rotation.x = -0.2
  sheet.rotation.y = PI
  for (let i = 0; i < 5; i++) h.cyl(ea, 0.006, 0.006, 0.12, [p.terracotta, p.sky, p.mustard, p.sage, p.blush][i], -0.2 + i * 0.09, 0.545, -0.13, 6).rotation.z = PI / 2
  let pk = 0
  const painting: Motion = {
    tick(dt) {
      pk = Math.min(1, pk + dt / 6)
      paintPicture(pic.g, 256, 280, pk)
      pic.tex.needsUpdate = true
      return pk < 1
    },
  }
  info(a, ea, {
    title: 'Double easel', kind: "Kids' club · Art",
    body: 'A beech double easel with paper rolls on both faces and washable crayons on its tray. Ask for a picture, and watch it drawn.',
    specs: ['Paper 600 mm roll', 'Washable, non-toxic crayons and paints'],
    action: { label: 'Draw a picture', run: () => ((pk = 0), a.anim.run(painting), 'A house, a tree, the sun and some flowers — coming up.') },
  }, 'easel')

  /* --- the drawing table --- */
  const dt_ = h.at(8.6, 5.9, 0, FL)
  h.soft(dt_, 1.3, 0.035, 0.66, 0.015, p.white, 0, 0.53, 0)
  h.span(dt_, p.oakLight, -0.64, 0.64, 0.49, 0.512, -0.32, 0.32)
  for (const s of [-1, 1]) for (const t of [-1, 1]) tube(dt_, [s * 0.56, 0, t * 0.26], [s * 0.58, 0.5, t * 0.28], 0.02, p.oakLight, 8)
  const drawings = canvasMat(256, 128, (c, w, hh) => {
    c.fillStyle = '#fbf8f1'
    c.fillRect(0, 0, w, hh)
    c.strokeStyle = '#c98b6b'
    c.lineWidth = 4
    c.beginPath()
    c.arc(w * 0.3, hh * 0.5, hh * 0.25, 0, PI * 2)
    c.stroke()
    c.strokeStyle = '#6b8fb0'
    c.beginPath()
    c.moveTo(w * 0.55, hh * 0.8)
    c.quadraticCurveTo(w * 0.7, hh * 0.1, w * 0.85, hh * 0.8)
    c.stroke()
  })
  for (const [px, pz, r] of [[-0.35, -0.12, 0.2], [0.3, 0.14, -0.3]] as [number, number, number][]) h.box(dt_, 0.3, 0.002, 0.21, drawings, px, 0.549, pz).rotation.y = r
  h.cyl(dt_, 0.06, 0.06, 0.08, p.oakLight, 0, 0.59, 0, 16)
  for (let i = 0; i < 9; i++) h.cyl(dt_, 0.005, 0.005, 0.11, toyCols[i % 5], Math.cos(i) * 0.03, 0.63, Math.sin(i) * 0.03, 6)
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) kidChair(a, 8.6 + k * 0.42, 5.9 + s * 0.48, s > 0 ? 0 : PI, [p.sage, p.terracotta, p.sky, p.blush, p.mustard, p.sage][(k + 1) + (s > 0 ? 3 : 0)])
  info(a, { min: new Vector3(7.85, FL, 5.3), max: new Vector3(9.35, FL + 0.65, 6.5) }, { title: 'Drawing table', kind: "Kids' club · Art", body: 'A low white table on beech legs for six, at 530 mm, with crayons, pencils and paper: the hosts run a craft each hour.', specs: ['1.3 × 0.66 m, rounded corners', 'Chairs 300 mm seat height'] }, 'drawing_table')

  /* --- the block corner: a rug, a low platform, wooden blocks that build --- */
  const B = { x: 9.35, z: 4.15 }
  h.span(g, p.feltSand, B.x - 0.85, B.x + 0.85, FL, FL + 0.012, B.z - 0.85, B.z + 0.75)
  h.span(g, p.oakLight, B.x - 0.6, B.x + 0.6, FL + 0.012, FL + 0.1, B.z - 0.55, B.z + 0.45)
  const top = FL + 0.1
  const blockCols = [p.oakLight, p.sage, p.terracotta, p.mustard, p.sky, p.blush]
  const blocks = Array.from({ length: 12 }, (_, i) => {
    const m = mover('block')
    g.add(m)
    const w = i % 3 === 0 ? 0.24 : 0.12
    h.box(m, w, 0.06, 0.06, blockCols[i % blockCols.length], 0, 0.03, 0)
    return { m, w }
  })
  const pile: [number, number, number, number][] = blocks.map((_, i) => [B.x - 0.4 + (i % 4) * 0.14 + (i > 7 ? 0.05 : 0), top + Math.floor(i / 8) * 0.06, B.z - 0.3 + Math.floor(i / 4) * 0.09, (i * 0.7) % 1.5])
  const tower: [number, number, number, number][] = blocks.map((_, i) => [B.x + 0.25, top + i * 0.06, B.z + 0.05, (i % 2) * (PI / 2)])
  const bridge: [number, number, number, number][] = blocks.map((_, i) => (i < 8 ? [B.x + 0.1 + (i % 2) * 0.36, top + Math.floor(i / 2) * 0.06, B.z + 0.05, PI / 2] : [B.x + 0.28, top + 0.24 + (i - 8) * 0.06, B.z + 0.05 + ((i % 2) - 0.5) * 0.02, 0]))
  const setTo = (pos: [number, number, number, number][]) => blocks.forEach((b, i) => (b.m.position.set(pos[i][0], pos[i][1], pos[i][2]), (b.m.rotation.y = pos[i][3])))
  setTo(pile)
  let from = pile
  let to = pile
  let bt = 0
  const building: Motion = {
    tick(dt) {
      bt += dt
      let busy = false
      blocks.forEach((b, i) => {
        const u = Math.max(0, Math.min(1, (bt - i * 0.35) / 0.5))
        if (u < 1) busy = true
        const [x0, y0, z0, r0] = from[i]
        const [x1, y1, z1, r1] = to[i]
        b.m.position.set(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * PI) * 0.18, z0 + (z1 - z0) * u)
        b.m.rotation.y = r0 + (r1 - r0) * u
      })
      return busy
    },
  }
  let now = pile
  const build = (target: typeof pile) => {
    from = now
    to = target
    now = target
    bt = 0
    a.anim.run(building)
  }
  info(a, { min: new Vector3(B.x - 0.85, FL, B.z - 0.85), max: new Vector3(B.x + 0.85, FL + 0.9, B.z + 0.75) }, {
    title: 'Block corner', kind: "Kids' club · Building",
    body: 'A low oak platform on a felt rug, with solid beech blocks in the room’s colours. Ask for something to be built.',
    specs: ['Beech unit blocks, water-based finishes'],
    choices: { label: 'Build', options: ['A tower', 'A bridge', 'Tidy away'] },
    action: {
      label: 'Build it',
      run: (c) => {
        if (c === 'A bridge') return (build(bridge), 'Two piers and a span: a bridge.')
        if (c === 'Tidy away') return (build(pile), 'Back in the pile.')
        return (build(tower), 'Twelve blocks, crossed: a tower.')
      },
    },
  }, 'blocks')

  /* --- the soft play --- */
  // 40 mm safety mats in 1 m squares, and a padded surround with its gate at the middle.
  const mats = [p.creamPad, p.sage, p.creamPad, p.sky]
  let mi = 0
  for (let mx = S.x0; mx < S.x1 - 0.01; mx += 0.92)
    for (let mz = S.z0; mz < S.z1 - 0.01; mz += 0.92) h.soft(g, Math.min(0.92, S.x1 - mx) - 0.008, 0.04, Math.min(0.92, S.z1 - mz) - 0.008, 0.012, mats[mi++ % 4], mx + Math.min(0.92, S.x1 - mx) / 2, FL + 0.02, mz + Math.min(0.92, S.z1 - mz) / 2)
  const gate = { z0: 5.0, z1: 5.8 }
  for (const [z0, z1] of [[S.z0, gate.z0], [gate.z1, S.z1]]) {
    h.soft(g, 0.16, 0.62, z1 - z0, 0.06, p.sage, S.x0 - 0.08, FL + 0.31, (z0 + z1) / 2)
    h.soft(g, 0.2, 0.06, z1 - z0 + 0.02, 0.03, p.creamPad, S.x0 - 0.08, FL + 0.64, (z0 + z1) / 2)
  }
  // Padding on the walls and along the glass.
  for (const zz of [zs + 0.06, zn - 0.06]) h.soft(g, S.x1 - S.x0, 1.2, 0.1, 0.04, p.creamPad, (S.x0 + S.x1) / 2, FL + 0.64, zz)
  h.soft(g, 0.22, 0.5, S.z1 - S.z0 - 0.2, 0.08, p.sage, K.x1 - 0.2, FL + 0.29, (S.z0 + S.z1) / 2)

  // The tower: a padded deck at 1.0 m on four padded posts, nets round it, a slide off it.
  const T = { x0: 12.95, x1: 14.05, z0: 6.0, z1: 7.55, y: 1.0 }
  for (const px of [T.x0, T.x1]) for (const pz of [T.z0, T.z1]) {
    h.cyl(g, 0.09, 0.09, 2.1, p.creamPad, px, FL + 1.05, pz, 16)
    h.sphere(g, 0.1, p.mustard, px, FL + 2.12, pz)
  }
  h.soft(g, T.x1 - T.x0 + 0.1, 0.16, T.z1 - T.z0 + 0.1, 0.05, p.sky, (T.x0 + T.x1) / 2, FL + T.y - 0.08, (T.z0 + T.z1) / 2)
  h.span(g, p.creamPad, T.x0, T.x1, FL + T.y, FL + T.y + 0.02, T.z0, T.z1)
  for (const [ax, at, a0, a1] of [['x', T.z1, T.x0, T.x1], ['z', T.x1, T.z0, T.z1], ['x', T.z0, T.x0 + 0.55, T.x1]] as const) {
    if (ax === 'x') h.box(g, a1 - a0, 0.95, 0.01, p.net, (a0 + a1) / 2, FL + T.y + 0.55, at)
    else h.box(g, 0.01, 0.95, a1 - a0, p.net, at, FL + T.y + 0.55, (a0 + a1) / 2)
  }
  h.span(g, p.terracotta, T.x0 - 0.06, T.x1 + 0.06, FL + 2.0, FL + 2.06, T.z0 - 0.06, T.z1 + 0.06)
  // The canopy: a soft tent roof.
  const roof = new Group()
  roof.position.set((T.x0 + T.x1) / 2, FL + 2.06, (T.z0 + T.z1) / 2)
  g.add(roof)
  for (const s of [-1, 1]) {
    const r = h.box(roof, T.x1 - T.x0 + 0.1, 0.012, 0.9, p.blush, 0, 0.2, s * 0.38)
    r.rotation.x = s * 0.45
  }
  // The slide, off the deck's west side, down towards the gate.
  const sl = new Group()
  sl.position.set(T.x0, FL + T.y, 6.55)
  sl.rotation.z = 0.42
  g.add(sl)
  const len = 1.95
  h.soft(sl, len, 0.05, 0.56, 0.02, p.mustard, -len / 2, 0.02, 0)
  for (const s of [-1, 1]) h.soft(sl, len, 0.16, 0.06, 0.025, p.mustard, -len / 2, 0.1, s * 0.3)
  h.soft(g, 0.5, 0.06, 0.62, 0.02, p.mustard, T.x0 - len * Math.cos(0.42) - 0.2, FL + 0.18, 6.55)
  // Steps and a climbing face on the deck's south side.
  for (let i = 0; i < 3; i++) h.soft(g, 0.55, 0.25 * (i + 1), 0.3, 0.05, [p.terracotta, p.mustard, p.sage][i], 13.75, FL + 0.125 * (i + 1) + 0.04, T.z0 - 0.9 + i * 0.3)
  h.soft(g, 0.55, 0.96, 0.08, 0.03, p.creamPad, (T.x0 + 0.55 + T.x0) / 2 + 0.0, FL + 0.52, T.z0 - 0.04)
  const rh = seeded(33)
  for (let i = 0; i < 9; i++) h.soft(g, 0.07, 0.05, 0.05, 0.02, [p.terracotta, p.sky, p.mustard][i % 3], T.x0 + 0.08 + rh() * 0.4, FL + 0.15 + (i / 9) * 0.8, T.z0 - 0.09)
  info(a, { min: new Vector3(T.x0 - 1.9, FL, T.z0 - 1.0), max: new Vector3(T.x1 + 0.1, FL + 2.3, T.z1) }, {
    title: 'Soft-play tower', kind: "Kids' club · Soft play",
    body: 'A padded play tower: soft steps and a climbing face up to a netted deck at 1.0 m, a canopy over it, and a slide back down to the mats. Every surface is foam under PVC, every corner rounded, the drop height under 1.2 m onto 40 mm safety mats.',
    specs: ['Deck 1.0 m, nets to 2.0 m', 'Slide 1.95 m', 'EN 1176 / ASTM F1918 soft play'],
  }, 'tower')

  // The ball pit: padded walls, and some five hundred balls in the room's colours.
  const P = { x0: 10.9, x1: 12.55, z0: 3.35, z1: 4.95 }
  for (const [x0, x1, z0, z1] of [[P.x0 - 0.15, P.x0, P.z0 - 0.15, P.z1 + 0.15], [P.x1, P.x1 + 0.15, P.z0 - 0.15, P.z1 + 0.15], [P.x0, P.x1, P.z0 - 0.15, P.z0], [P.x0, P.x1, P.z1, P.z1 + 0.15]])
    h.soft(g, x1 - x0, 0.5, z1 - z0, 0.06, p.terracotta, (x0 + x1) / 2, FL + 0.27, (z0 + z1) / 2)
  h.span(g, p.creamPad, P.x0, P.x1, FL + 0.04, FL + 0.06, P.z0, P.z1)
  const pit = mover('ball_pit')
  g.add(pit)
  const R = 0.036
  const palette = ['#e9e2d4', '#9fb39a', '#d9a68a', '#d8b25e', '#a9c2d0', '#e4bcac']
  const N = 520
  const balls = new InstancedMesh(new IcosahedronGeometry(R, 1), new MeshStandardMaterial({ roughness: 0.32, metalness: 0 }), N)
  balls.raycast = () => {}
  pit.add(balls)
  const rb = seeded(55)
  const rest: Vector3[] = []
  const col = new Color()
  for (let i = 0; i < N; i++) {
    const layer = i < 380 ? 0 : 1
    const v = new Vector3(P.x0 + R + rb() * (P.x1 - P.x0 - 2 * R), FL + 0.2 + layer * 0.06 + rb() * 0.035, P.z0 + R + rb() * (P.z1 - P.z0 - 2 * R))
    rest.push(v)
    balls.setColorAt(i, col.set(palette[Math.floor(rb() * palette.length)]))
  }
  const mtx = new Matrix4()
  const vel = new Float32Array(N)
  const lift = new Float32Array(N)
  const layout = () => {
    for (let i = 0; i < N; i++) {
      mtx.makeTranslation(rest[i].x, rest[i].y + lift[i], rest[i].z)
      balls.setMatrixAt(i, mtx)
    }
    balls.instanceMatrix.needsUpdate = true
  }
  layout()
  balls.computeBoundingSphere()
  let jt = 0
  const jump: Motion = {
    tick(dt) {
      jt += dt
      let moving = false
      for (let i = 0; i < N; i++) {
        if (vel[i] === 0 && lift[i] === 0) continue
        vel[i] -= 9.8 * dt
        lift[i] += vel[i] * dt
        if (lift[i] <= 0) {
          lift[i] = 0
          vel[i] = Math.abs(vel[i]) > 0.4 ? -vel[i] * 0.3 : 0
        }
        if (vel[i] !== 0 || lift[i] !== 0) moving = true
      }
      layout()
      return moving && jt < 4
    },
  }
  const splash = (cx: number, cz: number) => {
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(rest[i].x - cx, rest[i].z - cz)
      if (d < 0.7) vel[i] = (1 - d / 0.7) * (1.6 + rb() * 1.4)
    }
    jt = 0
    a.anim.run(jump)
  }
  info(a, { min: new Vector3(P.x0 - 0.15, FL, P.z0 - 0.15), max: new Vector3(P.x1 + 0.15, FL + 0.55, P.z1 + 0.15) }, {
    title: 'Ball pit', kind: "Kids' club · Soft play",
    body: 'A padded ball pit 1.65 × 1.6 m, filled 300 mm deep with soft, crush-proof balls in the room’s colours, washed and sanitised every night.',
    specs: ['About 2,500 balls, 72 mm', 'Padded walls 500 mm', 'Ages 3–6'],
    action: { label: 'Jump in', run: () => (splash(P.x0 + 0.6 + rb() * 0.4, P.z0 + 0.6 + rb() * 0.4), 'Splash!') },
  }, 'ball_pit')

  // Soft shapes by the gate: a wedge, a cylinder and an arch.
  h.soft(g, 0.6, 0.3, 0.6, 0.08, p.blush, 11.4, FL + 0.19, 6.0)
  h.cyl(g, 0.17, 0.17, 0.6, p.sky, 11.15, FL + 0.21, 7.15, 20).rotation.x = PI / 2
  const arch = h.cyl(g, 0.3, 0.3, 0.3, p.sage, 12.2, FL + 0.04, 5.35, 20)
  arch.rotation.x = PI / 2
  arch.scale.set(1, 1, 0.9)
  info(a, { min: new Vector3(S.x0, FL, S.z0), max: new Vector3(S.x1, FL + 0.7, S.z1) }, { title: 'Soft play', kind: "Kids' club · Soft play", body: 'The soft-play area on the glass, enclosed by a padded surround with one gate the hosts can see from the desk: the tower and slide, the ball pit, soft shapes, padded walls and window guard, on 40 mm safety mats. Socks only.', specs: ['About 17 m²', 'Ages 3–10, under 6 with an adult', 'Mats 40 mm, critical fall height 1.2 m'] }, 'soft_play')

  // A first-aid cupboard over the host's desk: wipes, plasters, spare socks.
  h.span(g, p.creamPad, 7.6, 8.02, FL + 1.5, FL + 2.02, zn - 0.26, zn)
  cabinetDoor(a, g, 'kids_firstaid', 'First aid', [7.61, FL + 1.51, zn - 0.27], [1, 0], [0, -1], 0.4, 0.5, p.creamPad)
  h.box(g, 0.1, 0.1, 0.004, x.plate('+', 'First aid'), 7.81, FL + 1.88, zn - 0.29)

  /* --- light --- */
  lamp(a, 7.4, FL + 2.7, 5.2, 4.0, 7.0, '#fff1df')
  lamp(a, 10.0, FL + 2.7, 5.4, 3.4, 6.5, '#fff1df')
  lamp(a, 12.8, FL + 2.7, 5.2, 3.8, 6.5, '#fff1df')
}
