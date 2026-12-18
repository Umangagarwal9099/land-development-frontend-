import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import { groundFinishes } from '../../kalakalHotel/ground/finishes'
import { makeArea } from '../../kalakalHotel/ground/interact'
import { LIVE_FIRST } from '../../kalakalHotel/first/parts'
import { lobbyFinishes } from '../../kalakalHotel/lobby/finishes'
import type { HospitalCtx } from '../building'
import { buildStair } from '../ground/services'
import { buildLiftLandings, buildPartitions, finishCorridorWalls, withoutPassengerShafts } from '../first'
import { schoolFinishes } from '../ground/finishes'
import { clock, floorOf, light, linear, onCircuit, type SA } from '../ground/parts'
import { STAIRS, stairWell, type R } from '../ground/plan'
import { SECOND_FLOOR } from '../second/plan'
import {
  CORRIDORS, DOOR_CENTRES, FL, ROOMS, THIRD_FLOOR, THIRD_LEVEL, type ThirdRoom,
} from './plan'
import {
  buildExamsRecords, buildLabPreparation, buildScienceLab, buildSeniorClassroom, buildSeniorCoordinatorOffice, buildSeniorLibrary, buildSeniorStaffRoom, buildSeniorStore,
} from './learning'
import { buildServices } from '../first/services'

export { THIRD_LEVEL }

export const ROOM_PREFIX = 'room_school_3_'

interface AreaDef {
  key: string
  zone: string
  place: string
  rects: { x0: number; x1: number; z0: number; z1: number }[]
  height: number
  eye?: { from: number[]; to: number[] }
  room?: ThirdRoom
}

const AREAS: AreaDef[] = [
  { key: 'corridors', zone: 'school_third_corridors', place: 'Third Floor · Corridors & Stair Lobbies', rects: CORRIDORS, height: 3.1 },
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

export interface ThirdFloor {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  zoneAt: (x: number, y: number, z: number) => string | null
}

function scheduleMaterial(k: Kit) {
  const map = k.tex.painted(1280, 384, (g, w, h) => {
    g.fillStyle = '#f2eee5'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#17304a'
    g.fillRect(0, 0, w, 80)
    g.fillStyle = '#ffffff'
    g.textBaseline = 'middle'
    g.font = '700 31px Arial, sans-serif'
    g.fillText('TERRANOVA  ·  SENIOR SECONDARY', 28, 29)
    g.font = '600 21px Arial, sans-serif'
    g.fillText('THIRD FLOOR  /  GRADES 11–12  /  SCIENCE & LIBRARY', 28, 62)
    const rows = [
      ['08:15', 'Arrival, attendance & homeroom'],
      ['08:40', 'Core subjects and senior electives'],
      ['10:10', 'Supervised science practicals'],
      ['11:15', 'Independent study & library'],
      ['12:50', 'Lunch and outdoor break'],
      ['13:20', 'Project work, revision and mentoring'],
      ['14:10', 'Review, assignments and dismissal'],
    ]
    g.font = '500 19px Arial, sans-serif'
    rows.forEach(([time, text], index) => {
      const y = 112 + index * 36
      g.fillStyle = '#17304a'
      g.fillText(time, 34, y)
      g.fillStyle = '#343b42'
      g.fillText(text, 176, y)
      if (index < rows.length - 1) {
        g.strokeStyle = '#ded8ce'
        g.beginPath()
        g.moveTo(28, y + 19)
        g.lineTo(w - 28, y + 19)
        g.stroke()
      }
    })
    g.fillStyle = '#526171'
    g.font = 'italic 15px Arial, sans-serif'
    g.fillText('Illustrative timetable; the senior coordinator confirms room and subject changes.', 28, h - 14)
  })
  return new MeshStandardMaterial({ map, roughness: 0.72 })
}

function subtractRect(source: R, cut: R): R[] {
  const x0 = Math.max(source.x0, cut.x0)
  const x1 = Math.min(source.x1, cut.x1)
  const z0 = Math.max(source.z0, cut.z0)
  const z1 = Math.min(source.z1, cut.z1)
  if (x1 <= x0 || z1 <= z0) return [source]
  return [
    { x0: source.x0, x1: source.x1, z0: source.z0, z1: z0 },
    { x0: source.x0, x1: source.x1, z0: z1, z1: source.z1 },
    { x0: source.x0, x1: x0, z0, z1 },
    { x0: x1, x1: source.x1, z0, z1 },
  ].filter((r) => r.x1 - r.x0 > 0.01 && r.z1 - r.z0 > 0.01)
}

function floorWithoutStairwells(rect: R): R[] {
  return STAIRS.map(stairWell).reduce<R[]>((pieces, well) => pieces.flatMap((piece) => subtractRect(piece, well)), [rect])
}

function finishCorridors(a: SA, schedule: MeshStandardMaterial) {
  const height = 3.0
  for (const r of CORRIDORS) {
    for (const piece of floorWithoutStairwells(r).flatMap(withoutPassengerShafts)) floorOf(a, a.s.terrazzo, piece)
    if (r.x1 - r.x0 > r.z1 - r.z0)
      linear(a, r.x0 + 0.3, (r.z0 + r.z1) / 2, r.x1 - 0.3, (r.z0 + r.z1) / 2, a.fl + height)
    else
      linear(a, (r.x0 + r.x1) / 2, r.z0 + 0.3, (r.x0 + r.x1) / 2, r.z1 - 0.3, a.fl + height)
    light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 2.86, 3.2, 7)
  }
  finishCorridorWalls(a, schedule, THIRD_FLOOR, DOOR_CENTRES)
  clock(a, 'x', 9.7, -16.5, 2.55, -1)
}

function floorArea(a: SA, area: AreaDef, schedule: MeshStandardMaterial) {
  switch (area.key) {
    case 'corridors':
      finishCorridors(a, schedule)
      break
    case 'grade_11':
      buildSeniorClassroom(a, area.room!, 11)
      break
    case 'grade_12':
      buildSeniorClassroom(a, area.room!, 12)
      break
    case 'library':
      buildSeniorLibrary(a, area.room!)
      break
    case 'science_lab':
      buildScienceLab(a, area.room!)
      break
    case 'lab_prep':
      buildLabPreparation(a, area.room!)
      break
    case 'coordinator':
      buildSeniorCoordinatorOffice(a, area.room!)
      break
    case 'exams':
      buildExamsRecords(a, area.room!)
      break
    case 'store':
      buildSeniorStore(a, area.room!)
      break
    case 'staff':
      buildSeniorStaffRoom(a, area.room!)
      break
    case 'staff_wc':
    case 'boys_wc':
    case 'girls_wc':
    case 'water':
      buildServices(a, area.room!, 'school_third')
      break
  }
}

export function buildThirdFloor(ctx: HospitalCtx, parent: Object3D): ThirdFloor {
  const group = new Group()
  group.name = 'school_third_floor'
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
  buildPartitions(corridor, THIRD_FLOOR, DOOR_CENTRES, 'third')
  buildLiftLandings(corridor, 'third')

  const stairArea = { ...corridor, fl: SECOND_FLOOR.y + 0.02 }
  const stairRise = THIRD_FLOOR.y - SECOND_FLOOR.y
  for (const [index, stair] of STAIRS.entries()) {
    buildStair(stairArea, stair, undefined, `3-ST${index + 1}`, {
      rise: stairRise,
      door: false,
      baseFloor: false,
      levels: 'second to third floor',
    })
  }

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

export const THIRD_ROOMS = AREAS.filter((area) => area.eye).map((area) => ({ zone: area.zone, place: area.place }))
