import { LEVELS, areaOf, type Rect } from '../program'
import { DOOR_CENTRES as FIRST_DOOR_CENTRES } from '../first/plan'
import type { FirstRoom } from '../first/plan'

export type SecondRoom = FirstRoom

const rect = ([x0, x1, z0, z1]: Rect) => ({ x0, x1, z0, z1 })

export const SECOND_LEVEL = 2
export const SECOND_FLOOR = LEVELS[SECOND_LEVEL]
export const FL = SECOND_FLOOR.y + 0.02
export const PARTITION_TOP = 3.35
export const WALL_T = 0.15

const space = (id: string) => {
  const found = SECOND_FLOOR.spaces.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Missing second-floor space ${id}`)
  return found
}

const room = (key: string, id: string, name: string, eye: [number, number, number, number, number], height = 3.25): SecondRoom => {
  const found = space(id)
  return {
    key,
    id,
    name,
    zone: `room_school_2_${key}`,
    place: `Second Floor · ${name} (${id})`,
    rects: found.rects.map(rect),
    height,
    eye: {
      from: [eye[0], SECOND_FLOOR.y + eye[1], eye[2]],
      to: [eye[3], SECOND_FLOOR.y + 0.95, eye[4]],
    },
    space: found,
  }
}

export const ROOMS: SecondRoom[] = [
  room('grade_6', '2-01', 'Grade 6', [-10.2, 1.65, -5.3, -8.7, -9.1]),
  room('grade_7', '2-02', 'Grade 7', [-10.3, 1.65, -0.5, -8.4, -2.0]),
  room('grade_8', '2-03', 'Grade 8', [-10.4, 1.65, 9.2, -8.2, 6.8]),
  room('grade_9', '2-04', 'Grade 9', [3.2, 1.65, -24.4, 8.7, -23.2]),
  room('grade_10', '2-05', 'Grade 10', [12.4, 1.65, -11.2, 10.6, -13.1]),
  room('counselling', '2-06', 'Counselling Room', [-10.2, 1.55, -15.6, -9.3, -14.1]),
  room('coordinator', '2-07', 'Middle-school Coordinator', [12.4, 1.65, 7.3, 10.7, 6.0]),
  room('store', '2-08', 'Middle-school Resource Store', [-5.7, 1.55, -22.4, -5.7, -24.2], 2.9),
  room('staff', '2-SR', 'Middle & Secondary Staff Room', [12.4, 1.65, 0.4, 10.7, -1.7]),
  room('staff_wc', '2-WS', 'Staff Washroom', [6.8, 1.5, 4.4, 5.2, 3.9], 2.85),
  room('boys_wc', '2-WB', "Boys' Washroom", [5.1, 1.5, 0.4, 4.6, -1.1], 2.85),
  room('girls_wc', '2-WG', "Girls' Washroom", [8.8, 1.5, 0.4, 8.0, -1.1], 2.85),
  room('water', '2-DW', 'Drinking Water', [2.8, 1.5, 4.1, 2.9, 3.1], 2.85),
]

const sharedSpaces = SECOND_FLOOR.spaces.filter((candidate) =>
  candidate.cat === 'circulation' || candidate.cat === 'lobby' ||
  (candidate.cat === 'core' && candidate.id !== '2-ST1' && candidate.id !== '2-ST2'),
)

export const CORRIDORS = sharedSpaces.flatMap((candidate) => candidate.rects.map(rect))

export const DOOR_CENTRES: Record<string, { axis: 'x' | 'z'; at: number; centre: number; width?: number; kind?: 'lift' }[]> =
  Object.fromEntries(
    Object.entries(FIRST_DOOR_CENTRES).map(([id, entries]) => [`2-${id.slice(2)}`, entries]),
  )

export const TOTAL_PROGRAMMED_AREA = SECOND_FLOOR.spaces
  .filter((candidate) => candidate.cat !== 'void')
  .reduce((sum, candidate) => sum + areaOf(candidate.rects), 0)

export const SECOND_ROOM_AREAS = ROOMS.map((candidate) => ({
  ...candidate,
  areaM2: areaOf(candidate.space.rects),
  dimensionsM: (() => {
    const xs = candidate.space.rects.flatMap(([x0, x1]) => [x0, x1])
    const zs = candidate.space.rects.flatMap(([, , z0, z1]) => [z0, z1])
    return [Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)] as const
  })(),
}))
