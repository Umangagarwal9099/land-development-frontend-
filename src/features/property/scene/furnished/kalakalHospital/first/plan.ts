import { LEVELS, areaOf, XA, XB, XD, ZF, ZK, ZQ, ZR, type Rect, type Space } from '../program'
import { CORE_FACE, LIFTS, LIFT_DOORS } from '../ground/plan'

export interface FirstRoom {
  key: string
  id: string
  name: string
  zone: string
  place: string
  rects: { x0: number; x1: number; z0: number; z1: number }[]
  height: number
  eye: { from: number[]; to: number[] }
  space: Space
}

const space = (id: string) => {
  const found = LEVELS[1].spaces.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Missing first-floor space ${id}`)
  return found
}

const rect = ([x0, x1, z0, z1]: Rect) => ({ x0, x1, z0, z1 })

const room = (key: string, id: string, name: string, eye: [number, number, number, number, number], height = 3.25): FirstRoom => {
  const found = space(id)
  return {
    key,
    id,
    name,
    zone: `room_school_1_${key}`,
    place: `First Floor · ${name} (${id})`,
    rects: found.rects.map(rect),
    height,
    eye: {
      from: [eye[0], LEVELS[1].y + eye[1], eye[2]],
      to: [eye[3], LEVELS[1].y + 0.95, eye[4]],
    },
    space: found,
  }
}

export const FIRST_LEVEL = 1
export const FIRST_FLOOR = LEVELS[FIRST_LEVEL]
export const FL = FIRST_FLOOR.y + 0.02
export const CEILING = 3.2
export const PARTITION_TOP = 3.35
export const WALL_T = 0.15

export const ROOMS: FirstRoom[] = [
  room('grade_1', '1-01', 'Grade 1', [-10.7, 1.65, -4.1, -8.8, -11.3]),
  room('grade_2', '1-02', 'Grade 2', [-10.8, 1.65, 2.7, -7.4, 1.2]),
  room('grade_3', '1-03', 'Grade 3', [-10.8, 1.65, 10.7, -7.4, 7.6]),
  room('grade_4', '1-04', 'Grade 4', [3.2, 1.65, -24.8, 8.8, -23.7]),
  room('grade_5', '1-05', 'Grade 5', [12.4, 1.65, -17.8, 10.6, -17.7]),
  room('store', '1-10', 'Primary Store', [-5.7, 1.55, -22.4, -5.7, -24.2], 2.9),
  room('computer_lab', '1-06', 'Computer Lab', [-3.6, 1.65, -6.8, -2.0, -11.6]),
  room('indoor_games', '1-07', 'Indoor Games Room', [4.1, 1.65, -6.8, 4.0, -11.6]),
  room('activity', '1-08', 'Primary Activity Room', [-10.7, 1.65, -14.8, -8.8, -16.8]),
  room('coordinator', '1-09', 'Primary Coordinator', [12.4, 1.65, 7.6, 10.6, 6.0]),
  room('staff', '1-SR', 'Primary Staff Room', [12.4, 1.65, 0.0, 10.7, -2.1]),
  room('staff_wc', '1-WS', 'Staff Washroom', [6.6, 1.5, 4.6, 5.2, 4.1], 2.85),
  room('boys_wc', '1-WB', "Boys' Washroom", [5.0, 1.5, 0.9, 4.6, -1.2], 2.85),
  room('girls_wc', '1-WG', "Girls' Washroom", [8.8, 1.5, 0.9, 8.0, -1.1], 2.85),
  room('water', '1-DW', 'Drinking Water', [2.8, 1.5, 4.1, 2.9, 3.1], 2.85),
]

const sharedSpaces = FIRST_FLOOR.spaces.filter((candidate) =>
  candidate.cat === 'circulation' || candidate.cat === 'lobby' ||
  (candidate.cat === 'core' && candidate.id !== '1-ST1' && candidate.id !== '1-ST2'),
)

export const CORRIDORS = sharedSpaces.flatMap((candidate) => candidate.rects.map(rect))

export const DOOR_CENTRES: Record<string, { axis: 'x' | 'z'; at: number; centre: number; width?: number; kind?: 'lift' }[]> = {
  '1-01': [{ axis: 'x', at: XA, centre: -6.9 }],
  '1-02': [{ axis: 'z', at: ZF, centre: -5.7 }],
  '1-03': [{ axis: 'x', at: XB, centre: 7.4 }],
  '1-04': [{ axis: 'z', at: ZR, centre: 3.5 }],
  '1-05': [{ axis: 'x', at: XD, centre: -13.1 }],
  '1-06': [{ axis: 'z', at: ZQ, centre: -2.2 }],
  '1-07': [{ axis: 'z', at: ZQ, centre: 4.0 }],
  '1-08': [{ axis: 'x', at: XA, centre: -14.0 }],
  '1-09': [{ axis: 'z', at: ZK, centre: 11.1 }],
  '1-SR': [{ axis: 'z', at: ZF, centre: 11.7 }],
  '1-10': [{ axis: 'z', at: ZR, centre: -5.7 }],
  '1-WS': [{ axis: 'x', at: XD, centre: 3.3 }],
  '1-WB': [{ axis: 'z', at: ZF, centre: 5.2 }],
  '1-WG': [{ axis: 'z', at: ZF, centre: 8.2 }],
  '1-ST1': [{ axis: 'x', at: XA, centre: -19.2, width: 1.05 }],
  '1-ST2': [{ axis: 'z', at: ZR, centre: -2.95, width: 1.2 }],
  '1-LF': LIFT_DOORS.map(({ x }) => ({ axis: 'z', at: LIFTS.z0, centre: x, width: 1.2, kind: 'lift' })),
  '1-MC': [
    { axis: 'z', at: ZK, centre: CORE_FACE.lift.x, width: CORE_FACE.lift.w, kind: 'lift' },
    { axis: 'z', at: ZK, centre: CORE_FACE.stair.x, width: CORE_FACE.stair.w },
  ],
}

export const TOTAL_PROGRAMMED_AREA = FIRST_FLOOR.spaces
  .filter((candidate) => candidate.cat !== 'void')
  .reduce((sum, candidate) => sum + areaOf(candidate.rects), 0)

export const FIRST_ROOM_AREAS = ROOMS.map((candidate) => ({
  ...candidate,
  areaM2: areaOf(candidate.space.rects),
  dimensionsM: (() => {
    const xs = candidate.space.rects.flatMap(([x0, x1]) => [x0, x1])
    const zs = candidate.space.rects.flatMap(([, , z0, z1]) => [z0, z1])
    return [Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)] as const
  })(),
}))
