import { DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, type Object3D } from 'three'
import type { Point2 } from '../../../../../api/types'
import type { Kit } from '../kit'
import { mergeStatic } from '../optimize'
import type { ModelView } from '../shared'
import { CAT_COLOUR, clipArea, holeAt, insidePoly, LEVELS, PARTITION_H, plateAt, type Cat, type Level, type Rect, type Space } from './program'

/*
 * Terranova International School, stage 1: the space plan (./program.ts) built as a study model
 * on the bare shell's slabs (./shell.ts), one group a floor, shown only while that floor is chosen
 * on the viewer's rail, so the building and its exterior are left exactly as they are.
 *
 * Each floor carries two things and nothing else (no interiors, furniture or finishes):
 *
 *   partitions  a 1.35 m blocking wall on every line between two different spaces, with a 1.1 m
 *               door opening wherever a room meets a corridor or lobby and a 1.8 m opening where a
 *               stair or lift opens onto one, so the plan reads for access as well as for area.
 *               Low enough to see the whole floor from above and well under the rail's cut.
 *   the plan    one drawing a floor, laid just over the slab: each space washed in its use's
 *               colour, outlined, and lettered with its number, its name and its size,
 *               "9.6 × 4.9 m · 47 m²".
 */

/** Pixels a metre on the plan drawing. */
const PX = 48
const DOOR = 1.1
const CORE_DOOR = 1.8
const WALL_T = 0.15
/** How far the drawing is laid over the slab. */
const LIFT = 0.02
/** Nothing in the blocking is operated or picked by name, so all of it merges. */
const NONE = /(?!)/

/** Spaces people pass through: no wall between two of them, and a door from any room onto one. */
const isWay = (c: Cat) => c === 'circulation' || c === 'lobby' || c === 'water'

interface Placed { space: Space; rect: Rect }

/* ---------- the partitions ---------- */

const r3 = (v: number) => Math.round(v * 1000) / 1000

/**
 * Every line between rectangles, as segments split at every other rectangle's edge crossing
 * them, so a long wall facing three spaces becomes three segments, each with its own door.
 */
function partitionLines(items: Placed[]) {
  const segs = new Map<string, { axis: 'x' | 'z'; at: number; from: number; to: number }>()
  for (const { rect } of items) {
    const [x0, x1, z0, z1] = rect
    const cutsZ = new Set<number>([z0, z1])
    const cutsX = new Set<number>([x0, x1])
    for (const o of items) {
      for (const c of [o.rect[2], o.rect[3]]) if (c > z0 + 1e-6 && c < z1 - 1e-6) cutsZ.add(c)
      for (const c of [o.rect[0], o.rect[1]]) if (c > x0 + 1e-6 && c < x1 - 1e-6) cutsX.add(c)
    }
    const zs = [...cutsZ].sort((a, b) => a - b)
    const xs = [...cutsX].sort((a, b) => a - b)
    const add = (axis: 'x' | 'z', at: number, from: number, to: number) => {
      if (to - from > 0.2) segs.set(`${axis}|${r3(at)}|${r3(from)}|${r3(to)}`, { axis, at, from, to })
    }
    for (let i = 0; i < zs.length - 1; i++) {
      add('x', x0, zs[i], zs[i + 1])
      add('x', x1, zs[i], zs[i + 1])
    }
    for (let i = 0; i < xs.length - 1; i++) {
      add('z', z0, xs[i], xs[i + 1])
      add('z', z1, xs[i], xs[i + 1])
    }
  }
  return [...segs.values()]
}

function spaceAt(items: Placed[], x: number, z: number) {
  for (const it of items) {
    const [x0, x1, z0, z1] = it.rect
    if (x > x0 && x < x1 && z > z0 && z < z1) return it.space
  }
  return null
}

/** Whether two neighbouring spaces open into each other. */
function opens(a: Space, b: Space) {
  if (a.doors?.includes(b.id) || b.doors?.includes(a.id)) return true
  if (a.doors || b.doors) return false
  return isWay(a.cat) !== isWay(b.cat)
}

function buildPartitions(k: Kit, mats: { wall: MeshStandardMaterial; core: MeshStandardMaterial; cap: MeshStandardMaterial }, g: Group, lv: Level, items: Placed[]) {
  const poly = plateAt(lv.level)
  const y = lv.y + 0.01
  for (const seg of partitionLines(items)) {
    const mid = (seg.from + seg.to) / 2
    const n = 0.05
    const a = seg.axis === 'x' ? spaceAt(items, seg.at - n, mid) : spaceAt(items, mid, seg.at - n)
    const c = seg.axis === 'x' ? spaceAt(items, seg.at + n, mid) : spaceAt(items, mid, seg.at + n)
    // Only lines between two spaces: the façades and the court's glass are the shell's own.
    if (!a || !c || a.id === c.id) continue
    if (isWay(a.cat) && isWay(c.cat)) continue
    const core = a.cat === 'core' || c.cat === 'core'
    const len = seg.to - seg.from
    let gap = opens(a, c) ? (core ? CORE_DOOR : DOOR) : 0
    if (gap && len < gap + 0.5) gap = len >= 1.3 ? len - 0.5 : 0
    const open: [number, number] = gap ? [mid - gap / 2, mid + gap / 2] : [NaN, NaN]
    // Walk the segment, keeping the parts on the slab and outside the opening.
    const step = 0.1
    let start: number | null = null
    const flush = (end: number) => {
      if (start !== null && end - start > 0.08) {
        const l = end - start
        const cx = seg.axis === 'x' ? seg.at : (start + end) / 2
        const cz = seg.axis === 'x' ? (start + end) / 2 : seg.at
        const [w, d] = seg.axis === 'x' ? [WALL_T, l] : [l, WALL_T]
        k.box(g, w, PARTITION_H, d, core ? mats.core : mats.wall, cx, y + PARTITION_H / 2, cz)
        k.box(g, w + 0.02, 0.03, d + 0.02, mats.cap, cx, y + PARTITION_H + 0.015, cz, false)
      }
      start = null
    }
    for (let s = seg.from; s < seg.to - 1e-9; s += step) {
      const m = Math.min(s + step / 2, seg.to)
      const p: Point2 = seg.axis === 'x' ? [seg.at, m] : [m, seg.at]
      const q: Point2 = seg.axis === 'x' ? [seg.at - 0.06, m] : [m, seg.at - 0.06]
      const r: Point2 = seg.axis === 'x' ? [seg.at + 0.06, m] : [m, seg.at + 0.06]
      const ok = (insidePoly(p, poly) || (insidePoly(q, poly) && insidePoly(r, poly))) && !(m > open[0] && m < open[1])
      if (ok && start === null) start = s
      if (!ok) flush(s)
    }
    flush(seg.to)
  }
}

/* ---------- the plan drawing ---------- */

const hexToRgba = (hex: string, alpha: number) => {
  const v = parseInt(hex.replace('#', '').slice(0, 6), 16)
  return `rgba(${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}, ${alpha})`
}

/** Greedy word wrap to a pixel width; always at least one line. */
function wrap(g: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[][] = []
  let line: string[] = []
  for (const word of text.split(' ')) {
    const next = [...line, word]
    if (line.length && g.measureText(next.join(' ')).width > width) {
      out.push(line)
      line = [word]
    } else line = next
  }
  if (line.length) out.push(line)
  return out
}

/**
 * Paints one floor's plan, +x (north) to the right and +z (east, the road) down: every space
 * washed in its use's colour, cut to the slab (and round the open court), outlined, hatched where
 * it is a stair or lift, and lettered once, on its largest rectangle.
 */
function planPaint(lv: Level, items: Placed[], x0: number, z0: number) {
  const poly = plateAt(lv.level)
  const hole = holeAt(lv.level)
  return (g: CanvasRenderingContext2D, cw: number, ch: number) => {
    g.clearRect(0, 0, cw, ch)
    const px = (x: number) => (x - x0) * PX
    const pz = (z: number) => (z - z0) * PX
    g.save()
    g.beginPath()
    poly.forEach(([x, z], i) => (i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z))))
    g.closePath()
    if (hole) {
      // Wound the other way, so the court is left out of the clip.
      g.moveTo(px(hole[0]), pz(hole[2]))
      g.lineTo(px(hole[0]), pz(hole[3]))
      g.lineTo(px(hole[1]), pz(hole[3]))
      g.lineTo(px(hole[1]), pz(hole[2]))
      g.closePath()
    }
    g.clip('evenodd')
    for (const { space, rect } of items) {
      const [a, b, c, d] = rect
      g.fillStyle = hexToRgba(CAT_COLOUR[space.cat], 1)
      g.fillRect(px(a), pz(c), (b - a) * PX, (d - c) * PX)
      if (space.cat === 'core') {
        g.save()
        g.beginPath()
        g.rect(px(a), pz(c), (b - a) * PX, (d - c) * PX)
        g.clip()
        g.strokeStyle = 'rgba(240,242,244,0.35)'
        g.lineWidth = 1.4
        g.beginPath()
        for (let t = -ch; t < cw + ch; t += 11) {
          g.moveTo(t, 0)
          g.lineTo(t + ch, ch)
        }
        g.stroke()
        g.restore()
      }
    }
    // Outlines: every edge between two different spaces, and round each space.
    g.strokeStyle = 'rgba(26,27,28,0.8)'
    g.lineWidth = 2
    g.beginPath()
    for (const seg of partitionLines(items)) {
      const mid = (seg.from + seg.to) / 2
      const one = seg.axis === 'x' ? spaceAt(items, seg.at - 0.05, mid) : spaceAt(items, mid, seg.at - 0.05)
      const two = seg.axis === 'x' ? spaceAt(items, seg.at + 0.05, mid) : spaceAt(items, mid, seg.at + 0.05)
      if (one && two && one.id === two.id) continue
      if (seg.axis === 'x') {
        g.moveTo(px(seg.at), pz(seg.from))
        g.lineTo(px(seg.at), pz(seg.to))
      } else {
        g.moveTo(px(seg.from), pz(seg.at))
        g.lineTo(px(seg.to), pz(seg.at))
      }
    }
    g.stroke()
    g.restore()
    // The slab's edge.
    g.strokeStyle = 'rgba(20,22,24,0.95)'
    g.lineWidth = 4
    g.beginPath()
    poly.forEach(([x, z], i) => (i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z))))
    g.closePath()
    g.stroke()
    if (hole) g.strokeRect(px(hole[0]), pz(hole[2]), (hole[1] - hole[0]) * PX, (hole[3] - hole[2]) * PX)

    // Lettering, once a space, on its largest rectangle; the area is the whole space's.
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const best = new Map<string, Rect>()
    const total = new Map<string, number>()
    for (const { space, rect } of items) {
      const a = clipArea(rect, lv.level)
      total.set(space.id, (total.get(space.id) ?? 0) + a)
      const cur = best.get(space.id)
      if (!cur || a > clipArea(cur, lv.level)) best.set(space.id, rect)
    }
    for (const [id, rect] of best) {
      const space = items.find((i) => i.space.id === id)!.space
      const area = total.get(id)!
      // The part of the rectangle on the slab (the link on L3 stops short of it).
      const [rx0, rx1, rz0, rz1] = rect
      let lx0 = Infinity, lx1 = -Infinity, lz0 = Infinity, lz1 = -Infinity
      for (let x = rx0 + 0.05; x < rx1; x += 0.1) for (let z = rz0 + 0.05; z < rz1; z += 0.1) {
        if (!insidePoly([x, z], poly)) continue
        lx0 = Math.min(lx0, x); lx1 = Math.max(lx1, x); lz0 = Math.min(lz0, z); lz1 = Math.max(lz1, z)
      }
      if (lx1 < lx0) continue
      const w = (lx1 - lx0 + 0.1) * PX
      const d = (lz1 - lz0 + 0.1) * PX
      const cx = px((lx0 + lx1) / 2)
      const cz = pz((lz0 + lz1) / 2)
      const turn = d > w * 1.5
      const [along, across] = turn ? [d, w] : [w, d]
      const sw = rect[1] - rect[0]
      const sd = rect[3] - rect[2]
      const size = space.rects.length === 1 ? `${Math.max(sw, sd).toFixed(1)} × ${Math.min(sw, sd).toFixed(1)} m · ${area.toFixed(0)} m²` : `${area.toFixed(0)} m²`
      g.save()
      g.translate(cx, cz)
      if (turn) g.rotate(-Math.PI / 2)
      const dark = space.cat === 'core'
      let fs = Math.min(0.5 * PX, across * 0.26)
      let lines: string[][] = []
      for (;;) {
        g.font = `600 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
        lines = wrap(g, space.name, along - 12)
        const wide = Math.max(...lines.map((l) => g.measureText(l.join(' ')).width))
        if ((lines.length * fs * 1.16 + fs * 2.2 < across - 6 && wide < along - 8) || fs < 8) break
        fs -= 1
      }
      const small = Math.max(7, fs * 0.74)
      const showMeta = across > small * 3.6 && along > small * 8
      const rows = lines.length + (showMeta ? 2 : 0)
      let ty = -((rows - 1) * fs * 1.12) / 2
      if (showMeta) {
        g.font = `700 ${small}px "Helvetica Neue", Helvetica, Arial, sans-serif`
        g.fillStyle = dark ? 'rgba(255,255,255,0.7)' : 'rgba(20,22,24,0.6)'
        g.fillText(space.id, 0, ty)
        ty += fs * 1.12
      }
      g.font = `600 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
      g.fillStyle = dark ? '#f4f5f6' : '#17191b'
      for (const l of lines) {
        g.fillText(l.join(' '), 0, ty)
        ty += fs * 1.12
      }
      if (showMeta) {
        g.font = `500 ${small}px "Helvetica Neue", Helvetica, Arial, sans-serif`
        g.fillStyle = dark ? 'rgba(255,255,255,0.75)' : 'rgba(20,22,24,0.75)'
        g.fillText(size, 0, ty)
      }
      g.restore()
    }
  }
}

/* ---------- the floors ---------- */

function buildLevel(k: Kit, mats: Parameters<typeof buildPartitions>[1], parent: Object3D, lv: Level) {
  const g = new Group()
  g.name = `space_plan_${lv.label}`
  parent.add(g)
  const items: Placed[] = []
  for (const space of lv.spaces) {
    if (space.cat === 'void') continue
    for (const rect of space.rects) if (clipArea(rect, lv.level) > 0.3) items.push({ space, rect })
  }
  buildPartitions(k, mats, g, lv, items)
  const poly = plateAt(lv.level)
  const pad = 0.3
  const x0 = Math.min(...poly.map((p) => p[0])) - pad
  const x1 = Math.max(...poly.map((p) => p[0])) + pad
  const z0 = Math.min(...poly.map((p) => p[1])) - pad
  const z1 = Math.max(...poly.map((p) => p[1])) + pad
  const map = k.tex.painted(Math.ceil((x1 - x0) * PX), Math.ceil((z1 - z0) * PX), planPaint(lv, items, x0, z0))
  const mesh = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: DoubleSide }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set((x0 + x1) / 2, lv.y + LIFT, (z0 + z1) / 2)
  mesh.renderOrder = 3
  mesh.name = 'plan_drawing'
  g.add(mesh)
  // The model-wide merge keeps `floor_*` groups whole, so each floor's plan merges its own parts.
  mergeStatic(g, NONE)
  return g
}

export interface Blocking {
  /** Told what is being looked at: a floor's plan shows only while that floor is chosen. */
  setView: (view: ModelView) => void
}

/**
 * Builds the space plan into the shell's storey groups (ground first), except on the `fitted`
 * levels, whose interiors are built instead: a walk's collider is made of every mesh, seen or not,
 * so a fitted floor must not also carry the plan's partitions.
 */
export function buildBlocking(k: Kit, floors: Group[], fitted: number[] = []): Blocking {
  const mats = {
    wall: new MeshStandardMaterial({ color: '#ebe7de', roughness: 0.9 }),
    core: new MeshStandardMaterial({ color: '#7d858d', roughness: 0.75 }),
    cap: new MeshStandardMaterial({ color: '#3b3a37', roughness: 0.8 }),
  }
  const plans = LEVELS.map((lv) => (fitted.includes(lv.level) ? null : buildLevel(k, mats, floors[lv.level], lv)))
  const show = (level: number | null) => plans.forEach((p, i) => p && (p.visible = i === level))
  show(null)
  return {
    setView: (v) => show(v.walking || v.level === null || v.level < 0 ? null : v.level),
  }
}
