import { LEVELS, areaOf, XA, XB, XD, ZF, ZK, ZR, type Rect } from '../program'
import type { FirstRoom } from '../first/plan'
import { CORE_FACE, LIFTS, LIFT_DOORS } from '../ground/plan'

export type ThirdRoom = FirstRoom

const rect = ([x0, x1, z0, z1]: Rect) => ({ x0, x1, z0, z1 })

export const THIRD_LEVEL = 3
export const THIRD_FLOOR = LEVELS[THIRD_LEVEL]
export const FL = THIRD_FLOOR.y + 0.02
export const PARTITION_TOP = 3.35
export const WALL_T = 0.15

const space = (id: string) => {
  const found = THIRD_FLOOR.spaces.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Missing third-floor space ${id}`)
  return found
}

const room = (key: string, id: string, name: string, eye: [number, number, number, number, number], height = 3.25): ThirdRoom => {
  const found = space(id)
  return {
    key,
    id,
    name,
    zone: `room_school_3_${key}`,
    place: `Third Floor · ${name} (${id})`,
    rects: found.rects.map(rect),
    height,
    eye: {
      from: [eye[0], THIRD_FLOOR.y + eye[1], eye[2]],
      to: [eye[3], THIRD_FLOOR.y + 0.95, eye[4]],
    },
    space: found,
  }
}

export const ROOMS: ThirdRoom[] = [
  room('grade_11', '3-01', 'Grade 11', [-10.9, 1.65, -11.8, -8.5, -8.0]),
  room('library', '3-02', 'Library & Reading Room', [-11.3, 1.65, -1.0, -8.5, 3.65]),
  room('science_lab', '3-03', 'Science Lab', [5.25, 1.65, -24.7, 9.3, -23.1]),
  room('lab_prep', '3-04', 'Lab Preparation & Store', [2.15, 1.5, -25.1, 3.55, -22.6], 2.9),
  room('grade_12', '3-05', 'Grade 12', [12.6, 1.65, -19.2, 11.0, -13.1]),
  room('coordinator', '3-06', 'Senior-school Coordinator', [-11.0, 1.65, -17.5, -8.2, -14.5]),
  room('exams', '3-07', 'Exams & Records', [10.1, 1.55, 8.35, 12.3, 6.6]),
  room('store', '3-08', 'Senior-school Store', [-5.7, 1.5, -23.0, -5.5, -24.3], 2.9),
  room('staff', '3-SR', 'Senior Staff Room', [10.1, 1.65, 4.2, 12.2, 0.2]),
  room('staff_wc', '3-WS', 'Staff Washroom', [6.8, 1.5, 4.4, 5.2, 3.9], 2.85),
  room('boys_wc', '3-WB', "Boys' Washroom", [5.1, 1.5, 0.4, 4.6, -1.1], 2.85),
  room('girls_wc', '3-WG', "Girls' Washroom", [8.8, 1.5, 0.4, 8.0, -1.1], 2.85),
  room('water', '3-DW', 'Drinking Water', [2.8, 1.5, 4.1, 2.9, 3.1], 2.85),
]

const sharedSpaces = THIRD_FLOOR.spaces.filter((candidate) =>
  candidate.cat === 'circulation' || candidate.cat === 'lobby' ||
  (candidate.cat === 'core' && candidate.id !== '3-ST1' && candidate.id !== '3-ST2'),
)

export const CORRIDORS = sharedSpaces.flatMap((candidate) => candidate.rects.map(rect))

export const DOOR_CENTRES: Record<string, { axis: 'x' | 'z'; at: number; centre: number; width?: number; kind?: 'lift' }[]> = {
  '3-01': [{ axis: 'x', at: XA, centre: -6.9 }],
  '3-02': [
    { axis: 'z', at: ZF, centre: -5.7 },
    { axis: 'x', at: XB, centre: 7.4 },
  ],
  '3-03': [{ axis: 'z', at: ZR, centre: 9.05 }],
  '3-04': [
    { axis: 'z', at: ZR, centre: 3.15 },
    { axis: 'x', at: 4.4, centre: -23.1 },
  ],
  '3-05': [{ axis: 'x', at: XD, centre: -13.1 }],
  '3-06': [{ axis: 'x', at: XA, centre: -14.0 }],
  '3-07': [{ axis: 'z', at: ZK, centre: 11.1 }],
  '3-08': [{ axis: 'z', at: ZR, centre: (XA + XB) / 2 }],
  '3-SR': [{ axis: 'z', at: ZF, centre: 11.7 }],
  '3-WS': [{ axis: 'x', at: XD, centre: 3.3 }],
  '3-WB': [{ axis: 'z', at: ZF, centre: 5.2 }],
  '3-WG': [{ axis: 'z', at: ZF, centre: 8.2 }],
  '3-ST1': [{ axis: 'x', at: XA, centre: -19.2, width: 1.05 }],
  '3-ST2': [{ axis: 'z', at: ZR, centre: -2.95, width: 1.2 }],
  '3-LF': LIFT_DOORS.map(({ x }) => ({ axis: 'z', at: LIFTS.z0, centre: x, width: 1.2, kind: 'lift' })),
  '3-MC': [
    { axis: 'z', at: ZK, centre: CORE_FACE.lift.x, width: CORE_FACE.lift.w, kind: 'lift' },
    { axis: 'z', at: ZK, centre: CORE_FACE.stair.x, width: CORE_FACE.stair.w },
  ],
}

export const TOTAL_PROGRAMMED_AREA = THIRD_FLOOR.spaces
  .filter((candidate) => candidate.cat !== 'void')
  .reduce((sum, candidate) => sum + areaOf(candidate.rects), 0)

export const THIRD_ROOM_AREAS = ROOMS.map((candidate) => ({
  ...candidate,
  areaM2: areaOf(candidate.space.rects),
  dimensionsM: (() => {
    const xs = candidate.rects.flatMap((r) => [r.x0, r.x1])
    const zs = candidate.rects.flatMap((r) => [r.z0, r.z1])
    return [Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)] as const
  })(),
}))
