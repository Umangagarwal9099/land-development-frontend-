import type { Point2 } from '../../../../../api/types'
import { BACK_Z, BODY, COURT, GL, LINK, MAIN, STOREYS, TOWER, UPPER, WING } from './plan'

/*
 * Terranova International School: stage 1, the space plan. The floor-wise division of the
 * existing shell into rooms and zones, as plain data (no three.js), shared by the blocking model
 * (./blocking.ts) and the property's floor list. No interiors, furniture, fittings or finishes:
 * only boundaries, uses, sizes and areas. The building, its façades, floors and heights are
 * exactly as built (./plan.ts, unchanged).
 *
 * Frame as in ./plan.ts: +x north, +z east (the road the school faces), metres, origin at the plot
 * centre. Every rectangle is [x0, x1, z0, z1] and is measured inside the slab's edge, 0.2 m in
 * from the façades (./shell.ts), so the areas are carpet areas to the inside of the cladding.
 *
 * THE SHELL
 *
 *   storeys     G + 3: ground +0.15 (4.8 m to L1), then L1 +4.95, L2 +9.15, L3 +13.35 at 4.2 m.
 *   body        25.3 × 29.8 m behind the fronts, with the south tower (9.4 m wide) and the main
 *               block (10.6 m) standing forward of it to the road, the glazed link between them
 *               (to L2) and the north wing's end. About 950 m² on the ground floor and L1.
 *   light court 12.4 × 12.4 m in the middle, roofed over the ground floor and L1 and open to the
 *               sky from L2 up, so L2 and L3 are rings round it (about 810 m² each).
 *   fixed       the three stairs and the lift overruns on the roof (the back stair, the
 *               south-west fire stair, the main stair beside the lobby), the two-lift shaft
 *               behind the lobby, the basement lift and stair under the main lobby, the main
 *               doors, the junior entrance in the tower's front, the student drop-off doors in
 *               the north side and the staff door and service shutters at the back.
 *
 * THE PLAN
 *
 *   ring        Every floor reads the same way, so walls, washrooms and stairs stack: a 2.0 m
 *               corridor ring round the light court (on L2 and L3 it looks into it), rooms on
 *               the façades outside it, and the front zone (lifts, washrooms, the staff room)
 *               between the ring and the road. Every room opens off the ring or the front.
 *   by age      Pre-primary on the ground floor with its own entrance, washrooms and corridor;
 *               the primary grades (1 to 5) on L1; the middle and secondary grades (6 to 10) on
 *               L2; the senior grades (11 and 12) with the science lab and the library on L3.
 *   separation  Administration is all on the ground floor at the front, between the main lobby
 *               and the student drop-off, behind the admissions office; staff rooms are one a
 *               floor, each beside its staff washroom; the hall, the canteen and the games room
 *               are kept off the classroom floors' ring (ground and L1's middle).
 *   escape      Three stairs reach every floor (the main stair at the front, the back stair, the
 *               south-west stair) and two places on the ring are never more than about 22 m from
 *               one of them. Three lifts: the two in the central shaft and the one in the main
 *               core, which also goes down to the basements.
 */

export type Rect = [x0: number, x1: number, z0: number, z1: number]

/** What a space is used for: its colour on the plan and its line in the schedule. */
export type Cat =
  | 'junior' | 'classroom' | 'lab' | 'library'
  | 'admin' | 'staff' | 'student' | 'medical' | 'hall'
  | 'lobby' | 'circulation' | 'wc' | 'water' | 'core' | 'service' | 'void'

export interface Space {
  id: string
  name: string
  cat: Cat
  rects: Rect[]
  /**
   * The spaces it opens into, when that is not simply every corridor or lobby it touches (an
   * office entered only through its outer office, a kitchen that serves the canteen).
   */
  doors?: string[]
  note?: string
}

export interface Level {
  /** Level on the viewer's rail: 0 = ground. */
  level: number
  label: string
  title: string
  /** Finished floor level. */
  y: number
  /** Height the model is cut at to look into this level. */
  cutY: number
  spaces: Space[]
}

/* ---------- plan lines ---------- */

const IN = 0.2 // the slabs stop this far inside the façades (./shell.ts)

/** x, south (−) to north (+). */
export const XS = BODY.x0 + IN   // −11.6 south wall
export const XA = -6.7           // south rooms | south corridor
export const XB = COURT.x0 - IN  // −4.7 south corridor | court
export const XL = TOWER.x1 + IN  // −2.2 the tower's north face: south-front corridor | link
export const XC = COURT.x1 + IN  // 7.7 court | north corridor
export const XD = 9.7            // north corridor | north rooms (the main core's north wall)
export const XN = BODY.x1 - IN   // 13.7 north wall

/** z, back (−) to front (+). */
export const ZB = BODY.z0 + IN   // −25.8 back wall
export const ZR = -20.4          // back rooms | back corridor
export const ZQ = COURT.z0 - IN  // −18.2 back corridor | court
export const ZP = COURT.z1 + IN  // −5.8 court | front corridor
export const ZF = -3.6           // front corridor | the front zone
export const ZT = TOWER.z1 - IN  // 11.8 the tower's front
export const ZK = 8.95           // the main core's front: its stair and lift doors face the road
const ZW = WING.z1 - IN          // 10.8 the north wing's end
const ZM = MAIN.glass - IN       // 14.1 the main block's curtain wall
const ZG = MAIN.lobby - IN       // 12.8 the ground floor's lobby glass, under the canopy

/** The fixed cores. */
export const STAIR_SW: Rect = [XS, XA, ZB, -18.0]            // south-west stair, G → roof
export const STAIR_BACK: Rect = [XB, 1.9, ZB, ZR]             // back stair, G → roof
export const LIFTS: Rect = [XL, 3.8, -1.15, 2.2]              // two passenger lifts (the basement plan's SHAFT)
const MAIN_CORE_G: Rect = [2.0, XD, 5.0, ZK]                  // main stair + lift, B2 → roof
const MAIN_CORE: Rect = [2.4, XD, 5.0, ZK]                    // the same above the ground, its west wall clear of the link

/* ---------- helpers ---------- */

export const areaOf = (rects: Rect[]) => rects.reduce((a, [x0, x1, z0, z1]) => a + (x1 - x0) * (z1 - z0), 0)

export function insidePoly([x, z]: Point2, poly: Point2[]) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit
  }
  return hit
}

/** The slab's outline at a level, as ./shell.ts lays it (the court is a hole, see `holeAt`). */
export function plateAt(level: number): Point2[] {
  const [y] = STOREYS[level]
  const front = level === 0 ? MAIN.lobby : MAIN.glass
  const link = y < LINK.roof - 1e-6 ? LINK.z1 : BACK_Z
  const g = IN
  return [
    [BODY.x0 + g, BODY.z0 + g],
    [BODY.x1 - g, BODY.z0 + g],
    [BODY.x1 - g, WING.z1 - g],
    [MAIN.x1 - g, WING.z1 - g],
    [MAIN.x1 - g, front - g],
    [MAIN.x0 + g, front - g],
    [MAIN.x0 + g, link - g],
    [TOWER.x1 - g, link - g],
    [TOWER.x1 - g, TOWER.z1 - g],
    [BODY.x0 + g, TOWER.z1 - g],
  ]
}

/** The light court, where it is open at a level. */
export const holeAt = (level: number): Rect | null => (STOREYS[level][0] >= COURT.floor - 1e-6 ? [XB, XC, ZQ, ZP] : null)

/**
 * A rectangle's area on a level's slab, m²: exact for one wholly on it, measured on a 0.1 m grid
 * for one its edge passes through (the link's glass on L3, the lobby glass on the ground floor).
 */
export function clipArea(r: Rect, level: number) {
  const poly = plateAt(level)
  const [x0, x1, z0, z1] = r
  const on = (x: number, z: number) => insidePoly([x, z], poly)
  if (on(x0 + 1e-3, z0 + 1e-3) && on(x1 - 1e-3, z0 + 1e-3) && on(x0 + 1e-3, z1 - 1e-3) && on(x1 - 1e-3, z1 - 1e-3)) {
    let cut = false
    for (const [px, pz] of poly) if (px > x0 + 1e-6 && px < x1 - 1e-6 && pz > z0 + 1e-6 && pz < z1 - 1e-6) cut = true
    if (!cut) return (x1 - x0) * (z1 - z0)
  }
  const s = 0.1
  let a = 0
  for (let x = x0 + s / 2; x < x1; x += s) for (let z = z0 + s / 2; z < z1; z += s) if (on(x, z)) a += s * s
  return a
}

/* ---------- what every floor shares ---------- */

/** The ring round the court, the front corridor and the cores, as every floor has them. */
function common(l: string, ground: boolean): Space[] {
  return [
    { id: `${l}-ST1`, name: 'Stair 1 (south-west)', cat: 'core', rects: [STAIR_SW] },
    { id: `${l}-ST2`, name: 'Stair 2 (back)', cat: 'core', rects: [STAIR_BACK] },
    { id: `${l}-LF`, name: 'Lifts 1 & 2', cat: 'core', rects: [LIFTS], doors: [`${l}-C3`] },
    { id: `${l}-MC`, name: ground ? 'Main stair & lift (to basements)' : 'Main stair & lift', cat: 'core', rects: [ground ? MAIN_CORE_G : MAIN_CORE],
      doors: [ground ? 'G-01' : `${l}-C8`] },
    { id: `${l}-C1`, name: 'South corridor', cat: 'circulation', rects: [[XA, XB, ZR, ZP]] },
    { id: `${l}-C2`, name: 'Front corridor', cat: 'circulation', rects: [[XA, XN, ZP, ZF]] },
    { id: `${l}-C3`, name: 'Lift lobby', cat: 'circulation', rects: [[XL, 3.8, ZF, -1.15]] },
  ]
}

/** The ring's back and north sides, on the floors where the court's footprint is not one room. */
const ringBackNorth = (l: string): Space[] => [
  { id: `${l}-C4`, name: 'Back corridor', cat: 'circulation', rects: [[XB, XD, ZR, ZQ]] },
  { id: `${l}-C5`, name: 'North corridor', cat: 'circulation', rects: [[XC, XD, ZQ, ZP]] },
]

/** The upper floors' front: the south-front corridor, the link, the stair hall, the washroom block. */
function upperFront(l: string): Space[] {
  return [
    { id: `${l}-C6`, name: 'South-front corridor', cat: 'circulation', rects: [[XB, XL, ZF, ZT]] },
    { id: `${l}-C7`, name: 'Link lobby', cat: 'circulation', rects: [[XL, 2.0, 2.2, ZK], [2.0, 2.4, 5.0, ZK]] },
    { id: `${l}-C8`, name: 'Stair hall & breakout', cat: 'circulation', rects: [[MAIN.x0 + IN, MAIN.x1 - IN, ZK, ZM], [MAIN.x1 - IN, XN, ZK, ZW]],
      note: 'The landing in front of the main stair and lift, against the curtain wall.' },
    { id: `${l}-DW`, name: 'Drinking water', cat: 'water', rects: [[2.0, 3.8, 2.2, 5.0]] },
    { id: `${l}-WB`, name: "Boys' washroom", cat: 'wc', rects: [[3.8, 6.75, ZF, 1.6]] },
    { id: `${l}-WG`, name: "Girls' washroom", cat: 'wc', rects: [[6.75, XD, ZF, 1.6]] },
    { id: `${l}-WS`, name: 'Staff washrooms', cat: 'wc', rects: [[3.8, XD, 1.6, 5.0]], doors: [`${l}-SR`],
      note: 'Entered from the staff room beside it.' },
    { id: `${l}-SR`, name: '', cat: 'staff', rects: [[XD, XN, ZF, 5.0]] },
  ]
}

/** The rooms on the façades of an upper floor, by position. */
const S_BACK: Rect = [XS, XA, -18.0, -13.2]     // south side, by the stair
const S_MID: Rect = [XS, XA, -13.2, ZF]         // south side
const S_FRONT: Rect = [XS, XB, ZF, 3.6]         // the tower, south
const S_TOWER: Rect = [XS, XB, 3.6, ZT]         // the tower, at the front
const BACK: Rect = [1.9, XN, ZB, ZR]            // the back, north of the back stair
const NORTH: Rect = [XD, XN, ZR, ZP]            // the north side
const N_FRONT: Rect = [XD, XN, 5.0, ZK]         // beside the main core
const STORE: Rect = [XA, XB, ZB, ZR]            // between the two stairs at the back

/** Fills in the staff room's name on a floor. */
function named(spaces: Space[], id: string, name: string) {
  const s = spaces.find((x) => x.id === id)
  if (s) s.name = name
  return spaces
}

/* ======================================================================================
 * GROUND FLOOR  +0.15 — entrance, administration, pre-primary, hall and canteen
 * ==================================================================================== */

const G: Space[] = [
  ...common('G', true),
  // Arrival.
  { id: 'G-01', name: 'Main entrance lobby & reception', cat: 'lobby', rects: [[MAIN.x0 + IN, 8.4, ZK, ZG], [XL, 2.0, 2.2, ZK], [2.0, 3.8, 2.2, 5.0]],
    note: 'Inside the main doors, the reception desk facing them; on through the link to the lift lobby.' },
  { id: 'G-02', name: 'Admissions office', cat: 'admin', rects: [[8.4, MAIN.x1 - IN, ZK, ZG], [MAIN.x1 - IN, XN, ZK, ZW]],
    note: "Off the lobby at the main doors; also the principal's outer office." },
  { id: 'G-03', name: "Principal's office", cat: 'admin', rects: [[XD, XN, 2.2, ZK]], doors: ['G-02'],
    note: 'Entered through the admissions office; windows to the north.' },
  { id: 'G-04', name: 'Administration & accounts', cat: 'admin', rects: [[3.8, XD, 1.4, 5.0]], doors: ['G-01'],
    note: 'Fee and enquiry counter onto the lobby.' },
  { id: 'G-05', name: "Vice-principal's office", cat: 'admin', rects: [[6.7, XD, ZF, 1.4]], doors: ['G-C2'] },
  { id: 'G-06', name: 'Medical & first-aid room', cat: 'medical', rects: [[3.8, 6.7, ZF, 1.4]], doors: ['G-C3'],
    note: 'Beside the lifts, a few steps from the drop-off doors.' },
  { id: 'G-07', name: 'Student drop-off entrance', cat: 'lobby', rects: [[XD, XN, ZF, 2.2]],
    note: 'The drop-off bay\'s doors, straight onto the front corridor.' },
  // Pre-primary, with its own entrance from the junior school canopy.
  { id: 'G-08', name: 'Junior school entrance', cat: 'lobby', rects: [[XS, XL, 8.6, ZT]] },
  { id: 'G-C6', name: 'Junior corridor', cat: 'circulation', rects: [[XB, XL, ZF, 8.6]] },
  { id: 'G-09', name: 'Nursery', cat: 'junior', rects: [[XS, XB, 2.5, 8.6]] },
  { id: 'G-10', name: 'LKG', cat: 'junior', rects: [[XS, XB, ZF, 2.5]] },
  { id: 'G-11', name: 'UKG', cat: 'junior', rects: [S_MID] },
  { id: 'G-12', name: 'Pre-primary washrooms', cat: 'wc', rects: [S_BACK] },
  // Hall, canteen and their service.
  { id: 'G-13', name: 'Multipurpose hall', cat: 'hall', rects: [[XB, XC, ZR, -9.2]], doors: ['G-C1', 'G-C2'],
    note: 'Assemblies, events and indoor PT; the tallest storey (4.8 m floor to floor), the stage at the back.' },
  { id: 'G-14', name: 'Canteen', cat: 'student', rects: [[XC, XN, ZR, ZP]], note: 'Windows to the north; the kitchen behind.' },
  { id: 'G-15', name: 'Canteen kitchen & store', cat: 'service', rects: [[4.9, XN, ZB, ZR]], doors: ['G-14'],
    note: 'Deliveries through the two roller shutters in the back wall.' },
  { id: 'G-16', name: 'Electrical room', cat: 'service', rects: [[1.9, 4.9, ZB, ZR]], doors: ['G-ST2'] },
  { id: 'G-17', name: 'Staff entrance', cat: 'circulation', rects: [STORE], note: 'The staff door in the back wall.' },
  // The ground floor's washrooms, off the front corridor.
  { id: 'G-WS', name: 'Staff washrooms', cat: 'wc', rects: [[XB, -1.7, -9.2, ZP]] },
  { id: 'G-WB', name: "Boys' washroom", cat: 'wc', rects: [[-1.7, 2.3, -9.2, ZP]] },
  { id: 'G-DW', name: 'Drinking water', cat: 'water', rects: [[2.3, 3.9, -9.2, ZP]] },
  { id: 'G-WG', name: "Girls' washroom", cat: 'wc', rects: [[3.9, XC, -9.2, ZP]] },
]

/* ======================================================================================
 * FIRST FLOOR  +4.95 — primary, grades 1 to 5; computer lab and indoor games
 * ==================================================================================== */

const L1: Space[] = named([
  ...common('1', false),
  ...ringBackNorth('1'),
  ...upperFront('1'),
  { id: '1-01', name: 'Grade 1', cat: 'classroom', rects: [S_MID] },
  { id: '1-02', name: 'Grade 2', cat: 'classroom', rects: [S_FRONT] },
  { id: '1-03', name: 'Grade 3', cat: 'classroom', rects: [S_TOWER] },
  { id: '1-04', name: 'Grade 4', cat: 'classroom', rects: [BACK] },
  { id: '1-05', name: 'Grade 5', cat: 'classroom', rects: [NORTH] },
  { id: '1-06', name: 'Computer lab', cat: 'lab', rects: [[XB, 0.3, ZQ, ZP]],
    note: 'Under the court\'s podium, so without windows: no glare on the screens.' },
  { id: '1-07', name: 'Indoor games room', cat: 'student', rects: [[0.3, XC, ZQ, ZP]],
    note: 'Table tennis, chess and carrom; under the court\'s podium.' },
  { id: '1-08', name: 'Primary activity room', cat: 'classroom', rects: [S_BACK] },
  { id: '1-09', name: 'Primary coordinator', cat: 'staff', rects: [N_FRONT] },
  { id: '1-10', name: 'Store', cat: 'service', rects: [STORE] },
], '1-SR', 'Staff room 1 (primary)')

/* ======================================================================================
 * SECOND FLOOR  +9.15 — middle and secondary, grades 6 to 10, round the open court
 * ==================================================================================== */

const L2: Space[] = named([
  ...common('2', false),
  ...ringBackNorth('2'),
  ...upperFront('2'),
  { id: '2-01', name: 'Grade 6', cat: 'classroom', rects: [S_MID] },
  { id: '2-02', name: 'Grade 7', cat: 'classroom', rects: [S_FRONT] },
  { id: '2-03', name: 'Grade 8', cat: 'classroom', rects: [S_TOWER] },
  { id: '2-04', name: 'Grade 9', cat: 'classroom', rects: [BACK] },
  { id: '2-05', name: 'Grade 10', cat: 'classroom', rects: [NORTH] },
  { id: '2-06', name: 'Counselling room', cat: 'staff', rects: [S_BACK] },
  { id: '2-07', name: 'Middle-school coordinator', cat: 'staff', rects: [N_FRONT] },
  { id: '2-08', name: 'Store', cat: 'service', rects: [STORE] },
  { id: '2-CT', name: 'Light court (open)', cat: 'void', rects: [[XB, XC, ZQ, ZP]] },
], '2-SR', 'Staff room 2 (middle & secondary)')

/* ======================================================================================
 * THIRD FLOOR  +13.35 — senior secondary, grades 11 and 12; science lab and library
 * ==================================================================================== */

const L3: Space[] = named([
  ...common('3', false),
  ...ringBackNorth('3'),
  ...upperFront('3'),
  { id: '3-01', name: 'Grade 11', cat: 'classroom', rects: [S_MID] },
  { id: '3-02', name: 'Library & reading room', cat: 'library', rects: [S_FRONT, S_TOWER],
    note: 'The quiet end of the floor, the whole of the tower: windows south and to the road.' },
  { id: '3-03', name: 'Science lab', cat: 'lab', rects: [[4.4, XN, ZB, ZR]] },
  { id: '3-04', name: 'Lab preparation & store', cat: 'lab', rects: [[1.9, 4.4, ZB, ZR]], doors: ['3-03', '3-C4'] },
  { id: '3-05', name: 'Grade 12', cat: 'classroom', rects: [NORTH] },
  { id: '3-06', name: 'Senior-school coordinator', cat: 'staff', rects: [S_BACK] },
  { id: '3-07', name: 'Exams & records', cat: 'staff', rects: [N_FRONT] },
  { id: '3-08', name: 'Store', cat: 'service', rects: [STORE] },
  { id: '3-CT', name: 'Light court (open)', cat: 'void', rects: [[XB, XC, ZQ, ZP]] },
], '3-SR', 'Staff room 3 (senior)')

/* ---------- the levels ---------- */

const cut = (y: number) => y + 2.75

export const LEVELS: Level[] = [
  { level: 0, label: 'G', title: 'Ground Floor · Entrance, Administration, Pre-Primary, Hall & Canteen', y: GL, cutY: cut(GL), spaces: G },
  { level: 1, label: '1', title: 'First Floor · Primary (Grades I–V), Computer Lab & Indoor Games', y: UPPER[0], cutY: cut(UPPER[0]), spaces: L1 },
  { level: 2, label: '2', title: 'Second Floor · Middle & Secondary (Grades VI–X)', y: UPPER[1], cutY: cut(UPPER[1]), spaces: L2 },
  { level: 3, label: '3', title: 'Third Floor · Senior Secondary (Grades XI–XII), Science Lab & Library', y: UPPER[2], cutY: cut(UPPER[2]), spaces: L3 },
]

/** How high the blocking partitions stand: low enough to read the whole floor from above. */
export const PARTITION_H = 1.35

/** Plan colours by use, light enough to letter over. */
export const CAT_COLOUR: Record<Cat, string> = {
  junior: '#f0c86e',
  classroom: '#9dc46e',
  lab: '#5f9ad6',
  library: '#4fb5a4',
  admin: '#c7a98a',
  staff: '#b39ad0',
  student: '#e8955e',
  medical: '#e07a7a',
  hall: '#d17aa6',
  lobby: '#e3cf8f',
  circulation: '#d8d2c4',
  wc: '#8fb0bd',
  water: '#58c3dd',
  core: '#616a74',
  service: '#a09f99',
  void: '#00000000',
}

/** The legend, grouped as the schedule reads. */
export const LEGEND: { cat: Cat; name: string }[] = [
  { cat: 'junior', name: 'Pre-primary classrooms' },
  { cat: 'classroom', name: 'Classrooms & activity' },
  { cat: 'lab', name: 'Laboratories' },
  { cat: 'library', name: 'Library' },
  { cat: 'hall', name: 'Multipurpose hall' },
  { cat: 'student', name: 'Canteen & games' },
  { cat: 'medical', name: 'Medical' },
  { cat: 'admin', name: 'Administration' },
  { cat: 'staff', name: 'Staff' },
  { cat: 'wc', name: 'Washrooms' },
  { cat: 'water', name: 'Drinking water' },
  { cat: 'lobby', name: 'Entrances & lobbies' },
  { cat: 'circulation', name: 'Corridors' },
  { cat: 'core', name: 'Stairs & lifts' },
  { cat: 'service', name: 'Service & stores' },
]
