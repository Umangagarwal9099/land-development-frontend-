import { DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, type Object3D } from 'three'
import type { Point2 } from '../../../../../api/types'
import { whenIdle } from '../../../../../lib/idle'
import { sheet } from '../kalakalMall/solids'
import { mergeStatic, prepareRaycastGradually } from '../optimize'
import type { Kit } from '../kit'
import type { ModelView } from '../shared'
import type { HotelCtx } from './ctx'
import { buildDeluxeRooms, DELUXE_SPACE_IDS, type DeluxeRooms } from './rooms'
import { DELUXE_LEVEL } from './rooms/plan'
import { buildPremiumRooms, PREMIUM_LEVELS, PREMIUM_SPACE_IDS } from './rooms/premium'
import { buildJacuzziRooms, JACUZZI_LEVELS, JACUZZI_SPACE_IDS } from './rooms/jacuzzi'
import { buildLuxuryRooms, LUXURY_LEVELS, LUXURY_SPACE_IDS } from './rooms/luxury'
import { buildSuiteRooms, SUITE_LEVELS, SUITE_SPACE_IDS } from './rooms/suite'
import { buildStandardRooms, STANDARD_LEVELS, STANDARD_SPACE_IDS } from './rooms/standard'
import { LOBBY_LEVEL, LOBBY_SPACE_IDS } from './lobby/plan'
import { GROUND_SPACE_IDS } from './ground/plan'
import { FIRST_LEVEL, FIRST_SPACE_IDS } from './first/plan'
import { SERVICE_SPACE_IDS } from './service/plan'
import { clipHalf, CUP_BANDS, cupR } from './plan'
import { outline } from './podium'
import {
  CAT_COLOUR, clipArea, insidePoly, LEVELS, PARTITION_H, shellPoly, spaceY,
  type Cat, type Level, type Rect, type Shell, type Space,
} from './program'

/*
 * Terranova Hotel — Phase 1 blocking model: the space programme (./program.ts) built as a study
 * model, one group a level (floor_G … floor_6), shown only while that level is chosen on the
 * viewer's rail so the approved exterior is left exactly as it was.
 *
 * Each level carries three things and nothing else — no interiors, no furniture, no finishes:
 *
 *   plate       the floor of every space, cut to the shell it belongs to (the podium's bowed
 *               façade and rounded corner, the notch round the Starbucks cup, the drum's circle,
 *               the tower block's rounded plan).
 *   partitions  a 1.35 m blocking wall on every line between two different spaces, with a 1.1 m
 *               door opening wherever a room meets a corridor and a 1.8 m opening at a lift core,
 *               so the plan can be read for access as well as area. Low enough to see the whole
 *               floor from above, and well under the level rail's section cut.
 *   the plan    one drawing a level, painted on a plane laid just over the plate: each space
 *               washed in its use's colour, outlined, and lettered with its number, its name and
 *               its size — "8.8 × 4.2 m · 37 m²" — so the layout and the dimensions read straight
 *               off the model in plan view.
 */

/** Pixels a metre on the plan drawing, and the largest canvas it may use. */
const PX = 34
const MAX_PX = 2048
/**
 * How far the plan is laid above a level's structural floor, by the volume it belongs to. The drum
 * and the tower block paint a floor of their own a little above their slab (annex.ts, podium.ts's
 * buildDrum), so the plan has to clear it or it is hidden under a ring of it.
 */
const LIFT: Record<Shell, number> = { podium: 0.02, drum: 0.4, drumIn: 0.4, back: 0.4 }

/** How far a door opening is left in a partition, and a lift core's opening. */
const DOOR = 1.1
const CORE_DOOR = 1.8
const WALL_T = 0.2

/** Nothing in the blocking is operated or picked by name, so all of it merges. */
const NONE = /(?!)/

const CUP_TOP = CUP_BANDS.lid[1]
const notchFor = (y: number) => (y >= CUP_TOP ? 0 : cupR(y) + 0.04)

/** A rectangle cut to a shell outline (the mall's `clipped`, by four half-planes). */
function clipRect(poly: Point2[], [x0, x1, z0, z1]: Rect): Point2[] {
  let p = poly
  p = clipHalf(p, 1, 0, -x0)
  p = clipHalf(p, -1, 0, x1)
  p = clipHalf(p, 0, 1, -z0)
  p = clipHalf(p, 0, -1, z1)
  return p
}

function blockingMaterials(k: Kit) {
  return {
    plate: new MeshStandardMaterial({ color: '#d8d4ca', roughness: 0.92 }),
    wall: new MeshStandardMaterial({ color: '#e7e2d7', roughness: 0.9 }),
    coreWall: new MeshStandardMaterial({ color: '#8b9299', roughness: 0.75, metalness: 0.1 }),
    cap: new MeshStandardMaterial({ color: '#3b3a37', roughness: 0.8 }),
    k,
  }
}
type Blocks = ReturnType<typeof blockingMaterials>

/* ---------- the partitions ---------- */

const r3 = (v: number) => Math.round(v * 1000) / 1000
/** A space that people pass through rather than occupy: no door is needed between two of them. */
const isWay = (c: Cat) => c === 'circulation' || c === 'terrace'

interface Placed { space: Space; rect: Rect; shell: Shell; fitted: boolean }

/**
 * Every line between two different spaces, as segments that each have one space on either side.
 * Edges are split at every other rectangle's boundary crossing them, so a long room wall facing
 * three corridors becomes three segments and each gets its own door.
 */
function partitionLines(items: Placed[]) {
  const segs = new Map<string, { axis: 'x' | 'z'; at: number; from: number; to: number; shell: Shell }>()
  for (const { rect, shell } of items) {
    const [x0, x1, z0, z1] = rect
    const cutsZ = new Set<number>([z0, z1])
    const cutsX = new Set<number>([x0, x1])
    for (const o of items) {
      if (o.shell !== shell) continue
      for (const c of [o.rect[2], o.rect[3]]) if (c > z0 + 1e-6 && c < z1 - 1e-6) cutsZ.add(c)
      for (const c of [o.rect[0], o.rect[1]]) if (c > x0 + 1e-6 && c < x1 - 1e-6) cutsX.add(c)
    }
    const zs = [...cutsZ].sort((a, b) => a - b)
    const xs = [...cutsX].sort((a, b) => a - b)
    const add = (axis: 'x' | 'z', at: number, from: number, to: number) => {
      if (to - from < 0.2) return
      segs.set(`${shell}|${axis}|${r3(at)}|${r3(from)}|${r3(to)}`, { axis, at, from, to, shell })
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

/** The space covering a plan point, if any. */
function spaceAt(items: Placed[], shell: Shell, x: number, z: number) {
  for (const it of items) {
    if (it.shell !== shell) continue
    const [x0, x1, z0, z1] = it.rect
    if (x > x0 && x < x1 && z > z0 && z < z1) return it
  }
  return null
}

/**
 * Builds the blocking walls of one level: a 1.35 m wall along every line between two different
 * spaces, trimmed to the shell, with a door opening where a room meets a corridor.
 */
function buildPartitions(b: Blocks, g: Group, lv: Level, items: Placed[], shells: Map<Shell, Point2[]>) {
  const yOf = (s: Space) => spaceY(lv, s)
  for (const seg of partitionLines(items)) {
    const poly = shells.get(seg.shell)!
    const mid = (seg.from + seg.to) / 2
    const [ax, az] = seg.axis === 'x' ? [seg.at, mid] : [mid, seg.at]
    const n = 0.09
    const a = seg.axis === 'x' ? spaceAt(items, seg.shell, ax - n, az) : spaceAt(items, seg.shell, ax, az - n)
    const c = seg.axis === 'x' ? spaceAt(items, seg.shell, ax + n, az) : spaceAt(items, seg.shell, ax, az + n)
    if (a && c && a.space.id === c.space.id) continue
    if (!a && !c) continue
    // A fitted-out room builds its own walls, floor to ceiling: the blocking leaves its lines alone.
    if (a?.fitted || c?.fitted) continue
    const one = a ?? c!
    const other = a && c ? (a === one ? c : a) : null
    // Two corridors running into each other need no wall between them.
    if (a && c && isWay(a.space.cat) && isWay(c.space.cat)) continue
    const core = (a?.space.cat === 'core' || c?.space.cat === 'core') && !!a && !!c
    const needsDoor = !!other && ((isWay(a!.space.cat) !== isWay(c!.space.cat)) || core)
    const gap = core ? CORE_DOOR : DOOR
    const open: [number, number] = needsDoor && seg.to - seg.from > gap + 0.6
      ? [mid - gap / 2, mid + gap / 2]
      : [NaN, NaN]
    const y = Math.max(yOf(one.space), other ? yOf(other.space) : -Infinity) + LIFT[seg.shell]
    const dark = a?.space.cat === 'core' || c?.space.cat === 'core'
    // Walk the segment, keeping the parts that fall inside the shell and outside the opening.
    const step = 0.25
    let start: number | null = null
    const flush = (end: number) => {
      if (start === null) return
      if (end - start > 0.12) {
        const len = end - start
        const cx = seg.axis === 'x' ? seg.at : (start + end) / 2
        const cz = seg.axis === 'x' ? (start + end) / 2 : seg.at
        const [w, d] = seg.axis === 'x' ? [WALL_T, len] : [len, WALL_T]
        b.k.box(g, w, PARTITION_H, d, dark ? b.coreWall : b.wall, cx, y + PARTITION_H / 2, cz)
        b.k.box(g, w + 0.03, 0.04, d + 0.03, b.cap, cx, y + PARTITION_H + 0.02, cz, false)
      }
      start = null
    }
    for (let s = seg.from; s < seg.to - 1e-9; s += step) {
      const e = Math.min(s + step, seg.to)
      const m = (s + e) / 2
      const p: Point2 = seg.axis === 'x' ? [seg.at, m] : [m, seg.at]
      const q: Point2 = seg.axis === 'x' ? [seg.at - 0.06, m] : [m, seg.at - 0.06]
      const r: Point2 = seg.axis === 'x' ? [seg.at + 0.06, m] : [m, seg.at + 0.06]
      const ok = (insidePoly(p, poly) || insidePoly(q, poly) || insidePoly(r, poly)) && !(m > open[0] && m < open[1])
      if (ok && start === null) start = s
      if (!ok) flush(s)
    }
    flush(seg.to)
  }
}

/* ---------- the plan drawing ---------- */

const hexToRgba = (hex: string, alpha: number) => {
  const h = hex.replace('#', '')
  const v = parseInt(h.slice(0, 6), 16)
  return `rgba(${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}, ${alpha})`
}

/** The lines of a space's label: its number, its name wrapped to the box, and its size. */
function labelLines(s: Space, rect: Rect, area: number) {
  const w = rect[1] - rect[0]
  const d = rect[3] - rect[2]
  const size = `${Math.max(w, d).toFixed(1)} × ${Math.min(w, d).toFixed(1)} m · ${area.toFixed(0)} m²`
  return { id: s.id, name: s.name.replace(/ · /g, ' · '), size }
}

/**
 * Paints one level's plan: the spaces washed in their use's colour, outlined, hatched where they
 * are a shaft, and lettered. Drawn in canvas pixels with +x (north) to the right and +z (east)
 * down, which is how the plan reads in the viewer's plan views.
 */
function planPaint(items: Placed[], shells: Map<Shell, Point2[]>, x0: number, z0: number, areas: Map<string, number>) {
  return (g: CanvasRenderingContext2D, cw: number, ch: number) => {
    g.clearRect(0, 0, cw, ch)
    const px = (x: number) => (x - x0) * PX
    const pz = (z: number) => (z - z0) * PX
    const path = (poly: Point2[]) => {
      g.beginPath()
      poly.forEach(([x, z], i) => (i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z))))
      g.closePath()
    }
    // Fills and outlines, biggest first so a label never lands under a neighbour's wash.
    for (const { space, rect, shell } of items) {
      const poly = clipRect(shells.get(shell)!, rect)
      if (poly.length < 3) continue
      path(poly)
      // Opaque: the plate beneath takes the partitions' shadows, and a wash would carry them
      // into the drawing as stripes across every room.
      g.fillStyle = hexToRgba(CAT_COLOUR[space.cat], space.cat === 'terrace' ? 0.88 : 1)
      g.fill()
      if (space.cat === 'core' || space.cat === 'plant') {
        g.save()
        g.clip()
        g.strokeStyle = 'rgba(30,32,34,0.38)'
        g.lineWidth = 1.2
        g.beginPath()
        for (let d = -ch; d < cw + ch; d += 9) {
          g.moveTo(d, 0)
          g.lineTo(d + ch, ch)
        }
        g.stroke()
        g.restore()
      }
      path(poly)
      g.strokeStyle = 'rgba(26,27,28,0.75)'
      g.lineWidth = 1.6
      g.stroke()
    }
    // Lettering: once a space, on its largest rectangle, so one split over two does not read twice.
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const biggest = new Map<string, { rect: Rect; area: number }>()
    for (const { space, rect } of items) {
      const area = areas.get(`${space.id}|${rect.join()}`) ?? 0
      const best = biggest.get(space.id)
      if (!best || area > best.area) biggest.set(space.id, { rect, area })
    }
    for (const { space, rect } of items) {
      const best = biggest.get(space.id)
      if (!best || best.rect !== rect) continue
      const area = best.area
      if (area < 2.5) continue
      const w = (rect[1] - rect[0]) * PX
      const d = (rect[3] - rect[2]) * PX
      const cx = px((rect[0] + rect[1]) / 2)
      const cz = pz((rect[2] + rect[3]) / 2)
      // Along the box's longer side, so corridors read down their length.
      const turn = d > w * 1.6
      const [along, across] = turn ? [d, w] : [w, d]
      const { id, name, size } = labelLines(space, rect, area)
      g.save()
      g.translate(cx, cz)
      if (turn) g.rotate(-Math.PI / 2)
      // Shrink until the name fits, then drop lines rather than overflow.
      let fs = Math.min(0.52 * PX, across * 0.3)
      let words: string[][] = []
      for (;;) {
        g.font = `600 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
        words = wrap(g, name, along - 10)
        if (words.length * fs * 1.18 + fs * 2.3 < across - 6 || fs < 7) break
        fs -= 1
      }
      const small = Math.max(6, fs * 0.76)
      const showId = across > small * 3.4 && along > small * 4
      const showSize = across > small * 3.4
      const rows = (showId ? 1 : 0) + words.length + (showSize ? 1 : 0)
      let y = -((rows - 1) * fs * 1.16) / 2 - (showId ? 0 : 0)
      if (showId) {
        g.font = `700 ${small}px "Helvetica Neue", Helvetica, Arial, sans-serif`
        g.fillStyle = 'rgba(20,22,24,0.62)'
        g.fillText(id, 0, y)
        y += fs * 1.16
      }
      g.font = `600 ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
      g.fillStyle = '#17191b'
      for (const line of words) {
        g.fillText(line.join(' '), 0, y)
        y += fs * 1.16
      }
      if (showSize) {
        g.font = `500 ${small}px "Helvetica Neue", Helvetica, Arial, sans-serif`
        g.fillStyle = 'rgba(20,22,24,0.72)'
        g.fillText(size, 0, y)
      }
      g.restore()
    }
  }
}

/** Greedy word wrap to a pixel width; always returns at least one line. */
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

/* ---------- the level ---------- */

function buildLevel(ctx: HotelCtx, b: Blocks, parent: Object3D, lv: Level) {
  const g = new Group()
  g.name = `floor_${lv.label}`
  parent.add(g)
  const notch = notchFor(lv.y + 0.01)
  const shells = new Map<Shell, Point2[]>()
  const shellFor = (s: Shell) => {
    let p = shells.get(s)
    if (!p) shells.set(s, (p = shellPoly(s, outline, notch)))
    return p
  }
  const items: Placed[] = []
  const areas = new Map<string, number>()
  for (const space of lv.spaces) {
    if (space.cat === 'void') continue
    const shell: Shell = space.shell ?? 'podium'
    const poly = shellFor(shell)
    const fitted =
      (lv.level === DELUXE_LEVEL && DELUXE_SPACE_IDS.has(space.id)) ||
      // The Grand Lobby is fitted out and built with the model (./lobby), so the ground floor's
      // blocking leaves its two spaces — the hall, and the lounge and bar — alone.
      (lv.level === LOBBY_LEVEL && LOBBY_SPACE_IDS.has(space.id)) ||
      // And the back of house and the ballroom behind it (./ground), with the corridors to them.
      (lv.level === LOBBY_LEVEL && GROUND_SPACE_IDS.has(space.id)) ||
      // And the first floor's recreation, meeting and spa rooms (./first), with their corridors.
      (lv.level === FIRST_LEVEL && FIRST_SPACE_IDS.has(space.id)) ||
      // And the remaining service, wellness and circulation areas of L1–L3 (./service).
      (SERVICE_SPACE_IDS[lv.level]?.has(space.id) ?? false) ||
      PREMIUM_SPACE_IDS.has(space.id) || JACUZZI_SPACE_IDS.has(space.id) || LUXURY_SPACE_IDS.has(space.id) || SUITE_SPACE_IDS.has(space.id) ||
      STANDARD_SPACE_IDS.has(space.id)
    for (const rect of space.rects) {
      const a = clipArea(rect, poly)
      if (a < 0.4) continue
      items.push({ space, rect, shell, fitted })
      areas.set(`${space.id}|${rect.join()}`, a)
    }
  }
  // The plates, cut to their shell. A room that has been fitted out lays its own floor.
  for (const { space, rect, shell, fitted } of items) {
    if (fitted) continue
    const poly = clipRect(shellFor(shell), rect)
    if (poly.length >= 3) sheet(g, poly, spaceY(lv, space) + LIFT[shell], b.plate, false, [], 'plate')
  }
  buildPartitions(b, g, lv, items, shells)
  // One drawing a volume and height: on the third level the sky wing, the roof terrace, the drum
  // and the tower block all stand at levels of their own.
  const byPlate = new Map<string, Placed[]>()
  for (const it of items) {
    // A fitted room is drawn, not washed and lettered: the plan stops at its walls.
    if (it.fitted) continue
    const key = `${it.shell}|${spaceY(lv, it.space)}`
    const list = byPlate.get(key)
    if (list) list.push(it)
    else byPlate.set(key, [it])
  }
  for (const list of byPlate.values()) {
    const y = spaceY(lv, list[0].space) + LIFT[list[0].shell] + 0.03
    const pad = 0.4
    const x0 = Math.min(...list.map((i) => i.rect[0])) - pad
    const x1 = Math.max(...list.map((i) => i.rect[1])) + pad
    const z0 = Math.min(...list.map((i) => i.rect[2])) - pad
    const z1 = Math.max(...list.map((i) => i.rect[3])) + pad
    const w = Math.ceil((x1 - x0) * PX)
    const h = Math.ceil((z1 - z0) * PX)
    if (w < 8 || h < 8 || w > MAX_PX * 1.5 || h > MAX_PX * 1.5) continue
    const map = ctx.k.tex.painted(w, h, planPaint(list, shells, x0, z0, areas))
    const mesh = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: DoubleSide }))
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2)
    mesh.renderOrder = 3
    mesh.name = 'plan_drawing'
    g.add(mesh)
  }
  // Each level merges its own parts into a mesh per material. The model-wide pass would skip a
  // `floor_*` group entirely (its LIVE list keeps those whole), so the merge has to happen here,
  // with a live list of its own: nothing in a blocking plan is operated or picked by name.
  mergeStatic(g, NONE)
  return g
}

/* ---------- the model's blocking ---------- */

export interface Blocking {
  /** The level groups, by rail level. */
  floors: Map<number, Group>
  /** Told what is being looked at; nothing shows until a level or a room on it is chosen. */
  setView: (view: ModelView) => void
  /** Re-asserts what should be on screen each frame (the viewer also drives `floor_*` groups). */
  frame: () => boolean
}

/** The level a room hotspot stands on, from its name (`room_hotel_2_deluxe_2_19`). */
function levelOfRoom(mesh: string | null) {
  const m = mesh ? /^room_hotel_(\d+)_/.exec(mesh) : null
  return m ? Number(m[1]) : null
}

export function buildBlocking(ctx: HotelCtx, parent: Object3D, highlights: Map<string, MeshBasicMaterial>, onFitted: (rooms: DeluxeRooms) => void): Blocking {
  const root = new Group()
  root.name = 'space_plan'
  parent.add(root)
  const b = blockingMaterials(ctx.k)
  const floors = new Map<number, Group>()
  for (const lv of LEVELS) floors.set(lv.level, buildLevel(ctx, b, root, lv))

  /*
   * The fitted deluxe rooms (./rooms) are the one part of the plan that is a real interior, and
   * they cost more to build than the rest of the model's blocking put together. So they are not
   * built with it: they go up when the browser next falls idle, or the moment the second floor is
   * looked at, whichever comes first.
   */
  let deluxe: DeluxeRooms | null = null
  const fitDeluxe = () => {
    const floor = floors.get(DELUXE_LEVEL)
    if (deluxe || !floor) return
    deluxe = buildDeluxeRooms(ctx, floor)
    for (const [name, mat] of deluxe.highlights) highlights.set(name, mat)
    onFitted(deluxe)
    prepareRaycastGradually(deluxe.group)
  }
  // The premium rooms likewise, a level at a time.
  const premium = new Set<number>()
  const fitPremium = (level: number) => {
    const floor = floors.get(level)
    if (premium.has(level) || !floor || !PREMIUM_LEVELS.has(level)) return
    premium.add(level)
    const rooms = buildPremiumRooms(ctx, floor, level)
    if (!rooms) return
    for (const [name, mat] of rooms.highlights) highlights.set(name, mat)
    onFitted(rooms)
    prepareRaycastGradually(rooms.group)
  }
  // And the premium rooms with jacuzzi.
  const jacuzzi = new Set<number>()
  const fitJacuzzi = (level: number) => {
    const floor = floors.get(level)
    if (jacuzzi.has(level) || !floor || !JACUZZI_LEVELS.has(level)) return
    jacuzzi.add(level)
    const rooms = buildJacuzziRooms(ctx, floor, level)
    if (!rooms) return
    for (const [name, mat] of rooms.highlights) highlights.set(name, mat)
    onFitted(rooms)
    prepareRaycastGradually(rooms.group)
  }
  // And the luxury suites with jacuzzi.
  const luxury = new Set<number>()
  const fitLuxury = (level: number) => {
    const floor = floors.get(level)
    if (luxury.has(level) || !floor || !LUXURY_LEVELS.has(level)) return
    luxury.add(level)
    const rooms = buildLuxuryRooms(ctx, floor, level)
    if (!rooms) return
    for (const [name, mat] of rooms.highlights) highlights.set(name, mat)
    onFitted(rooms)
    prepareRaycastGradually(rooms.group)
  }
  // And the luxury suites without jacuzzi.
  const suites = new Set<number>()
  const fitSuite = (level: number) => {
    const floor = floors.get(level)
    if (suites.has(level) || !floor || !SUITE_LEVELS.has(level)) return
    suites.add(level)
    const rooms = buildSuiteRooms(ctx, floor, level)
    if (!rooms) return
    for (const [name, mat] of rooms.highlights) highlights.set(name, mat)
    onFitted(rooms)
    prepareRaycastGradually(rooms.group)
  }
  // And the standard rooms.
  const standard = new Set<number>()
  const fitStandard = (level: number) => {
    const floor = floors.get(level)
    if (standard.has(level) || !floor || !STANDARD_LEVELS.has(level)) return
    standard.add(level)
    const rooms = buildStandardRooms(ctx, floor, level)
    if (!rooms) return
    for (const [name, mat] of rooms.highlights) highlights.set(name, mat)
    onFitted(rooms)
    prepareRaycastGradually(rooms.group)
  }
  whenIdle(fitDeluxe)
  for (const level of PREMIUM_LEVELS) whenIdle(() => fitPremium(level))
  for (const level of JACUZZI_LEVELS) whenIdle(() => fitJacuzzi(level))
  for (const level of LUXURY_LEVELS) whenIdle(() => fitLuxury(level))
  for (const level of SUITE_LEVELS) whenIdle(() => fitSuite(level))
  for (const level of STANDARD_LEVELS) whenIdle(() => fitStandard(level))

  let shown: number | null = null
  // A floor at a time: with the floors below it on, a level whose plate does not cover the whole
  // footprint (the sky wing, the tower) reads as though the floor beneath it were part of it.
  const want = (level: number) => shown === level
  const apply = () => {
    let changed = false
    for (const [level, gr] of floors) {
      const on = want(level)
      if (gr.visible !== on) {
        gr.visible = on
        changed = true
      }
    }
    return changed
  }
  apply()
  return {
    floors,
    setView: (v) => {
      const level = v.walking ? null : (levelOfRoom(v.room) ?? (v.level !== null && v.level >= 0 ? v.level : null))
      if (level === DELUXE_LEVEL) fitDeluxe()
      if (level !== null) {
        fitPremium(level)
        fitJacuzzi(level)
        fitLuxury(level)
        fitSuite(level)
        fitStandard(level)
      }
      shown = level
      apply()
    },
    frame: apply,
  }
}
