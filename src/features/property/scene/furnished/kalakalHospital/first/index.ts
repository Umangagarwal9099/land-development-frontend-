import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import { groundFinishes } from '../../kalakalHotel/ground/finishes'
import { makeArea } from '../../kalakalHotel/ground/interact'
import { LIVE_FIRST } from '../../kalakalHotel/first/parts'
import { lobbyFinishes } from '../../kalakalHotel/lobby/finishes'
import { XD, ZR, type Level, type Space } from '../program'
import type { HospitalCtx } from '../building'
import { bench, board, extinguisher, rail } from '../ground/front'
import { schoolFinishes } from '../ground/finishes'
import { clock, floorOf, light, linear, onCircuit, partition, doorway, plainCeiling, toggle, type SA } from '../ground/parts'
import { CORE_FACE, LIFTS, LIFT_DOORS, WT, ZK } from '../ground/plan'
import {
  CORRIDORS, DOOR_CENTRES, FIRST_FLOOR, FIRST_LEVEL, FL, PARTITION_TOP, ROOMS, WALL_T, type FirstRoom,
} from './plan'
import { buildActivityRoom, buildClassroom, buildComputerLab, buildCoordinatorOffice, buildIndoorGames, buildStaffRoom, buildStore } from './learning'
import { buildServices } from './services'

export { FIRST_LEVEL }

export const ROOM_PREFIX = 'room_school_1_'

interface AreaDef {
  key: string
  zone: string
  place: string
  rects: { x0: number; x1: number; z0: number; z1: number }[]
  height: number
  eye?: { from: number[]; to: number[] }
  room?: FirstRoom
}

const AREAS: AreaDef[] = [
  { key: 'corridors', zone: 'school_first_corridors', place: 'First Floor · Corridors & Stair Lobbies', rects: CORRIDORS, height: 3.1 },
  ...ROOMS.map((room) => ({
    key: room.key,
    zone: room.zone,
    place: room.place,
    rects: room.rects,
    height: room.height,
    eye: room.eye,
    room,
  })),
]

export interface FirstFloor {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  zoneAt: (x: number, y: number, z: number) => string | null
}

interface Placed {
  space: Space
  rect: Space['rects'][number]
}

type DoorMap = Record<string, { axis: 'x' | 'z'; at: number; centre: number; width?: number; kind?: 'lift' }[]>

const isWay = (cat: string) => cat === 'circulation' || cat === 'lobby' || cat === 'water'

function scheduleMaterial(k: Kit) {
  const map = k.tex.painted(1536, 512, (g, w, h) => {
    g.fillStyle = '#f2eee5'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#17304a'
    g.fillRect(0, 0, w, 94)
    g.fillStyle = '#ffffff'
    g.textBaseline = 'middle'
    g.font = '700 38px Arial, sans-serif'
    g.fillText('TERRANOVA  ·  PRIMARY SCHOOL', 36, 36)
    g.font = '600 25px Arial, sans-serif'
    g.fillText('FIRST FLOOR  /  DAILY CLASS SCHEDULE  /  GRADES 1–5', 36, 73)

    const rows = [
      ['08:15', 'Arrival, attendance & morning assembly'],
      ['08:40', 'English language and reading'],
      ['09:25', 'Mathematics'],
      ['10:10', 'Environmental studies / science'],
      ['10:55', 'Recess'],
      ['11:15', 'Hindi and language practice'],
      ['12:00', 'Project work, library or physical education'],
      ['12:50', 'Lunch'],
      ['13:20', 'Class activities and end-of-day review'],
    ]
    const top = 128
    const rowHeight = 38
    g.fillStyle = '#b28b4b'
    g.font = '700 21px Arial, sans-serif'
    g.fillText('TIME', 44, top)
    g.fillText('SUBJECT / ACTIVITY', 206, top)
    g.strokeStyle = '#c9c1b4'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(36, top + 23)
    g.lineTo(w - 36, top + 23)
    g.stroke()
    g.font = '500 21px Arial, sans-serif'
    rows.forEach(([time, activity], index) => {
      const y = top + 49 + index * rowHeight
      g.fillStyle = '#17304a'
      g.fillText(time, 44, y)
      g.fillStyle = '#343b42'
      g.fillText(activity, 206, y)
      if (index < rows.length - 1) {
        g.strokeStyle = '#ded8ce'
        g.beginPath()
        g.moveTo(36, y + 20)
        g.lineTo(w - 36, y + 20)
        g.stroke()
      }
    })
    g.fillStyle = '#526171'
    g.font = 'italic 16px Arial, sans-serif'
    g.fillText('Illustrative daily timetable; class teachers may adjust for each grade.', 36, h - 18)
  })
  return new MeshStandardMaterial({ map, roughness: 0.72 })
}

function wallLines(items: Placed[]) {
  const segments = new Map<string, { axis: 'x' | 'z'; at: number; from: number; to: number }>()
  for (const { rect } of items) {
    const [x0, x1, z0, z1] = rect
    const cutsZ = new Set([z0, z1])
    const cutsX = new Set([x0, x1])
    for (const item of items) {
      for (const z of [item.rect[2], item.rect[3]]) if (z > z0 + 1e-6 && z < z1 - 1e-6) cutsZ.add(z)
      for (const x of [item.rect[0], item.rect[1]]) if (x > x0 + 1e-6 && x < x1 - 1e-6) cutsX.add(x)
    }
    const add = (axis: 'x' | 'z', at: number, from: number, to: number) => {
      if (to - from > 0.2) segments.set(`${axis}|${at.toFixed(3)}|${from.toFixed(3)}|${to.toFixed(3)}`, { axis, at, from, to })
    }
    const zs = [...cutsZ].sort((a, b) => a - b)
    const xs = [...cutsX].sort((a, b) => a - b)
    for (let i = 0; i < zs.length - 1; i++) {
      add('x', x0, zs[i], zs[i + 1])
      add('x', x1, zs[i], zs[i + 1])
    }
    for (let i = 0; i < xs.length - 1; i++) {
      add('z', z0, xs[i], xs[i + 1])
      add('z', z1, xs[i], xs[i + 1])
    }
  }
  return [...segments.values()]
}

function spaceAt(items: Placed[], x: number, z: number) {
  return items.find(({ rect: [x0, x1, z0, z1] }) => x > x0 && x < x1 && z > z0 && z < z1)?.space ?? null
}

function opens(a: Placed['space'], b: Placed['space']) {
  if (a.doors?.includes(b.id) || b.doors?.includes(a.id)) return true
  if (a.doors || b.doors) return false
  return isWay(a.cat) !== isWay(b.cat)
}

function doorwayFor(segment: ReturnType<typeof wallLines>[number], left: Placed['space'], right: Placed['space'], doors: DoorMap) {
  const target = isWay(left.cat) ? right : left
  const planned = doors[target.id]?.filter((entry) =>
    entry.axis === segment.axis &&
    Math.abs(entry.at - segment.at) < 1e-6 &&
    entry.centre > segment.from + (entry.width ?? 1.05) / 2 + 0.15 &&
    entry.centre < segment.to - (entry.width ?? 1.05) / 2 - 0.15,
  )
  const hasPlannedDoors = Object.hasOwn(doors, target.id)
  if (!opens(left, right) || (hasPlannedDoors && !planned?.length)) return { target, openings: [] }

  const length = segment.to - segment.from
  const width = left.cat === 'core' || right.cat === 'core' ? 1.65 : 1.05
  const openings = planned?.length
    ? planned.map((entry) => {
      let gap = entry.width ?? width
      if (length < gap + 0.35) gap = length >= 1.1 ? length - 0.35 : 0
      const range = [entry.centre - gap / 2, entry.centre + gap / 2] as [number, number]
      return { range, kind: entry.kind }
    }).filter(({ range }) => range[1] > range[0])
    : (() => {
      let gap = width
      if (length < gap + 0.35) gap = length >= 1.1 ? length - 0.35 : 0
      if (!gap) return []
      const mid = (segment.from + segment.to) / 2
      return [{ range: [mid - gap / 2, mid + gap / 2] as [number, number], kind: undefined }]
    })()
  return { target, openings }
}

function liftLanding(a: SA, centre: number, width: number, at: number, normal: 1 | -1, label: string, floorKey: string) {
  const { h, g, x } = a
  const face = at + normal * (WT / 2 + 0.02)
  const face0 = Math.min(face, face + normal * 0.025)
  const face1 = Math.max(face, face + normal * 0.025)
  const inside = at - normal * 1.55
  const depth0 = Math.min(at, inside)
  const depth1 = Math.max(at, inside)
  const back0 = Math.min(inside, inside + normal * 0.04)
  const back1 = Math.max(inside, inside + normal * 0.04)
  const mirror0 = Math.min(inside + normal * 0.045, inside + normal * 0.05)
  const mirror1 = Math.max(inside + normal * 0.045, inside + normal * 0.05)
  const indicator0 = Math.min(face + normal * 0.002, face + normal * 0.006)
  const indicator1 = Math.max(face + normal * 0.002, face + normal * 0.006)
  h.span(g, x.steel, centre - width / 2 - 0.08, centre - width / 2, a.fl, a.fl + 2.3, face0, face1)
  h.span(g, x.steel, centre + width / 2, centre + width / 2 + 0.08, a.fl, a.fl + 2.3, face0, face1)
  h.span(g, x.steel, centre - width / 2 - 0.08, centre + width / 2 + 0.08, a.fl + 2.22, a.fl + 2.3, face0, face1)
  h.span(g, x.blackGlass, centre - 0.23, centre + 0.23, a.fl + 2.39, a.fl + 2.55, face0, face1)
  h.span(g, x.indicator, centre - 0.05, centre + 0.05, a.fl + 2.43, a.fl + 2.51, indicator0, indicator1)
  h.span(g, a.s.terrazzoDark, centre - width / 2, centre + width / 2, a.fl - 0.015, a.fl, depth0, depth1)
  h.span(g, x.steel, centre - width / 2 - 0.06, centre - width / 2, a.fl, a.fl + 2.25, depth0, depth1)
  h.span(g, x.steel, centre + width / 2, centre + width / 2 + 0.06, a.fl, a.fl + 2.25, depth0, depth1)
  h.span(g, a.s.oakDark, centre - width / 2 - 0.06, centre + width / 2 + 0.06, a.fl, a.fl + 2.25, back0, back1)
  h.span(g, a.f.mirror, centre - width / 2 + 0.12, centre + width / 2 - 0.12, a.fl + 0.9, a.fl + 2.1, mirror0, mirror1)
  h.span(g, a.s.ceilingPlain, centre - width / 2, centre + width / 2, a.fl + 2.25, a.fl + 2.28, depth0, depth1)

  const id = label.toLowerCase().replace(/ /g, '_')
  const leaves: Group[] = []
  for (const side of [-1, 1]) {
    const leaf = new Group()
    leaf.name = `anim_school_${floorKey}_${id}_${side}`
    leaf.position.set(centre + side * width / 4, a.fl, face)
    g.add(leaf)
    h.box(leaf, width / 2 - 0.005, 2.22, 0.025, x.steel, 0, 1.11, 0)
    leaves.push(leaf)
  }
  const button = toggle(g, `school_${floorKey}_${id}`, `Call ${label}`, false, (open) => {
    leaves.forEach((leaf, index) => {
      const side = index === 0 ? -1 : 1
      leaf.position.x = centre + side * (width / 4 + (open ? width / 2 - 0.04 : 0))
    })
  })
  button.position.set(centre + width / 2 + 0.22, a.fl + 1.04, face)
  h.box(button, 0.09, 0.18, 0.025, x.steel, 0, 0, 0)
  h.box(button, 0.03, 0.03, 0.015, x.indicator, 0, 0.03, normal * 0.018).userData.front = true
}

export function buildLiftLandings(a: SA, floorKey = 'first') {
  for (const [index, { x }] of LIFT_DOORS.entries())
    liftLanding(a, x, 1.2, LIFTS.z0, -1, `Passenger Lift ${index + 1}`, floorKey)
  liftLanding(a, CORE_FACE.lift.x, CORE_FACE.lift.w, ZK, 1, 'Main Lift', floorKey)
}

export function buildPartitions(a: SA, floor: Level = FIRST_FLOOR, doors: DoorMap = DOOR_CENTRES, floorKey = 'first') {
  const items: Placed[] = floor.spaces
    .filter((space) => space.cat !== 'void')
    .flatMap((space) => space.rects.map((rect) => ({ space, rect })))
  let doorId = 0
  for (const segment of wallLines(items)) {
    const mid = (segment.from + segment.to) / 2
    const left = segment.axis === 'x'
      ? spaceAt(items, segment.at - 0.05, mid)
      : spaceAt(items, mid, segment.at - 0.05)
    const right = segment.axis === 'x'
      ? spaceAt(items, segment.at + 0.05, mid)
      : spaceAt(items, mid, segment.at + 0.05)
    if (!left || !right || left.id === right.id || (isWay(left.cat) && isWay(right.cat))) continue

    const { target, openings } = doorwayFor(segment, left, right, doors)
    const ops = openings.map(({ range }) => [range[0], range[1], 2.2] as [number, number, number])
    partition(a, segment.axis, segment.at, segment.from, segment.to, ops, a.s.paint, WALL_T, PARTITION_TOP)

    const isWet = target.cat === 'wc'
    for (const { range, kind } of openings) {
      if (kind === 'lift') continue
      const targetIsPositive = target === right
      const into = (targetIsPositive ? 1 : -1) as 1 | -1
      doorway(a, {
        axis: segment.axis,
        at: segment.at,
        from: range[0],
        to: range[1],
        into,
        name: `school_${floorKey}_${target.id}_${doorId++}`,
        label: target.name || target.id,
        double: range[1] - range[0] > 1.6 && (target.cat === 'lobby' || target.cat === 'core'),
        glass: isWet ? 'none' : 'vision',
        sign: target.name ? [target.id, target.name] : undefined,
        leaf: a.s.oak,
      })
    }
  }
}

export function finishCorridorWalls(a: SA, schedule: MeshStandardMaterial, floor: Level = FIRST_FLOOR, doors: DoorMap = DOOR_CENTRES) {
  const items: Placed[] = floor.spaces
    .filter((space) => space.cat !== 'void')
    .flatMap((space) => space.rects.map((rect) => ({ space, rect })))
  const isCorridor = (space: Placed['space']) =>
    space.cat === 'circulation' || space.cat === 'lobby' ||
    (space.cat === 'core' && space.id !== `${floor.label}-ST1` && space.id !== `${floor.label}-ST2`)
  let displays = 0
  for (const segment of wallLines(items)) {
    const mid = (segment.from + segment.to) / 2
    const left = segment.axis === 'x'
      ? spaceAt(items, segment.at - 0.05, mid)
      : spaceAt(items, mid, segment.at - 0.05)
    const right = segment.axis === 'x'
      ? spaceAt(items, segment.at + 0.05, mid)
      : spaceAt(items, mid, segment.at + 0.05)
    if (!left || !right || isCorridor(left) === isCorridor(right) || (isWay(left.cat) && isWay(right.cat))) continue

    const corridorOnLeft = isCorridor(left)
    const target = corridorOnLeft ? right : left
    const { openings } = doorwayFor(segment, left, right, doors)
    const skip = openings.map(({ range }) => range)
    rail(a, segment.axis, segment.at, segment.from, segment.to, corridorOnLeft ? -1 : 1, skip)

    if (displays >= 4) continue
    const runs: [number, number][] = []
    let start = segment.from
    for (const [from, to] of [...skip].sort((a, b) => a[0] - b[0])) {
      runs.push([start, from - 0.3])
      start = to + 0.3
    }
    runs.push([start, segment.to])
    const [from, to] = runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]
    if (to - from < 3.2) continue
    const face = target.cat === 'classroom' || target.cat === 'junior' || target.cat === 'lab' || target.cat === 'student' ? schedule : a.s.notices
    board(a, segment.axis, segment.at, (from + to) / 2, Math.min(3.2, to - from), corridorOnLeft ? -1 : 1, face)
    displays++
  }
}

function finishCorridors(a: SA, schedule: MeshStandardMaterial) {
  const height = 3.0
  for (const r of CORRIDORS) {
    floorOf(a, a.s.terrazzo, r)
    plainCeiling(a, r, height, 1.6, 0.08)
    if (r.x1 - r.x0 > r.z1 - r.z0) {
      linear(a, r.x0 + 0.3, (r.z0 + r.z1) / 2, r.x1 - 0.3, (r.z0 + r.z1) / 2, a.fl + height)
    } else {
      linear(a, (r.x0 + r.x1) / 2, r.z0 + 0.3, (r.x0 + r.x1) / 2, r.z1 - 0.3, a.fl + height)
    }
    light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 2.86, 3.2, 7)
  }
  finishCorridorWalls(a, schedule)
  clock(a, 'x', XD, -16.5, 2.55, -1)
  bench(a, 6.7, ZR + WALL_T / 2 + 0.21, 0, 1.4)
  extinguisher(a, 'x', XD, -7.2, -1)
}

function floorArea(a: SA, area: AreaDef, schedule: MeshStandardMaterial) {
  switch (area.key) {
    case 'corridors':
      finishCorridors(a, schedule)
      break
    case 'grade_1':
    case 'grade_2':
    case 'grade_3':
    case 'grade_4':
    case 'grade_5':
      buildClassroom(a, area.room!, Number(area.key.slice(-1)))
      break
    case 'activity':
      buildActivityRoom(a, area.room!)
      break
    case 'computer_lab':
      buildComputerLab(a, area.room!)
      break
    case 'indoor_games':
      buildIndoorGames(a, area.room!)
      break
    case 'staff':
      buildStaffRoom(a, area.room!)
      break
    case 'store':
      buildStore(a, area.room!)
      break
    case 'coordinator':
      buildCoordinatorOffice(a, area.room!)
      break
    case 'staff_wc':
    case 'boys_wc':
    case 'girls_wc':
    case 'water':
      buildServices(a, area.room!)
      break
  }
}

export function buildFirstFloor(ctx: HospitalCtx, parent: Object3D): FirstFloor {
  const group = new Group()
  group.name = 'school_first_floor'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const s = schoolFinishes(k, ctx.lighting)
  const schedule = scheduleMaterial(k)
  const areas = new Map<string, SA>()
  for (const area of AREAS) {
    const built = { ...makeArea(k, f, x, group, area.zone, area.place, ctx.lighting, () => {}, FL), s } as SA
    built.panel = onCircuit(built, s.ledPanel)
    areas.set(area.key, built)
  }
  const corridor = areas.get('corridors')!
  buildPartitions(corridor)
  buildLiftLandings(corridor)
  for (const area of AREAS) floorArea(areas.get(area.key)!, area, schedule)

  const highlights = new Map<string, MeshBasicMaterial>()
  for (const area of AREAS) {
    if (!area.eye) continue
    const hot = new Group()
    hot.name = area.zone
    hot.userData.height = area.height
    hot.userData.eye = area.eye
    const material = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const r of area.rects) {
      const mesh = new Mesh(new BoxGeometry(r.x1 - r.x0, 0.01, r.z1 - r.z0), material)
      mesh.position.set((r.x0 + r.x1) / 2, FL + 0.006, (r.z0 + r.z1) / 2)
      mesh.renderOrder = 2
      hot.add(mesh)
    }
    group.add(hot)
    highlights.set(area.zone, material)
  }

  mergeStatic(group, LIVE_FIRST)
  const materials: MeshStandardMaterial[] = []
  let meshes = 0
  let triangles = 0
  group.traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh) return
    meshes++
    triangles += (mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count) / 3
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
      if (material instanceof MeshStandardMaterial && !materials.includes(material)) materials.push(material)
  })
  const strengths = materials.map((material) => material.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((material, i) => {
      material.envMap = day ? env.day : env.dusk
      material.envMapIntensity = strengths[i] * (day ? 0.9 : 0.55)
    })
  }
  const contains = (r: AreaDef['rects'][number], x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1
  const zoneAt = (x: number, y: number, z: number) => {
    if (y < FL - 1 || y > FL + 4.1) return null
    for (const area of AREAS) if (area.rects.some((r) => contains(r, x, z))) return area.zone
    return null
  }
  return {
    group,
    highlights,
    setSky,
    lamps: [...areas.values()].map((area) => ({ zone: area.zone, part: area.lamps })),
    stats: { meshes, triangles: Math.round(triangles) },
    zoneAt,
  }
}

export const FIRST_ROOMS = AREAS.filter((area) => area.eye).map((area) => ({ zone: area.zone, place: area.place }))
