import { Group, type Material } from 'three'
import type { FirstRoom } from './plan'
import { PI, armchair, bookcase, box3, card, clock, desk, floorOf, light, monitor, onWall, shellChair, sofa, table, tallCupboard, taskChair, tileCeiling, toggle, whiteboard, type SA } from '../ground/parts'

const bounds = (room: FirstRoom) => {
  const xs = room.rects.flatMap((r) => [r.x0, r.x1])
  const zs = room.rects.flatMap((r) => [r.z0, r.z1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
}

function panel(a: SA, r: { x0: number; x1: number; z0: number }, x: number, name: string, subject: string) {
  const { h, g, s, x: mats } = a
  const group = new Group()
  group.position.set(x, a.fl + 1.65, r.z0 + 0.08)
  group.rotation.y = 0
  g.add(group)
  h.box(group, 1.75, 1.08, 0.08, mats.plastic, 0, 0, 0)
  const content = h.box(group, 1.65, 0.96, 0.006, s.lessonS, 0, 0, 0.043)
  const off = h.box(group, 1.65, 0.96, 0.006, mats.blackGlass, 0, 0, 0.044)
  off.visible = false
  const power = toggle(group, `${name}_panel`, 'Interactive display', true, (on) => {
    content.visible = on
    off.visible = !on
  })
  card(a, group, 'Interactive panel', subject, 'A wall-mounted classroom touch display for teacher-led lessons, digital resources and student presentations.', ['75-inch 4K touch display', 'Low-reflection glass', 'Wall-mounted at teaching height'], `${name}_panel_card`)
  return power
}

function studentLayout(a: SA, room: FirstRoom, options: { finish?: Material; chairsPerDesk?: number; grade?: number } = {}) {
  const { g, s } = a
  const r = bounds(room)
  const width = r.x1 - r.x0
  const depth = r.z1 - r.z0
  const accent = [s.paintSand, s.paintSky, s.paintSage, s.paintClay, s.paintNavy][(options.grade ?? 0) % 5]
  floorOf(a, options.finish ?? s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.15, 3, 0.08)
  const cx = (r.x0 + r.x1) / 2
  light(a, cx - width * 0.22, r.z0 + depth * 0.55, 2.85, 5, 9)
  light(a, cx + width * 0.22, r.z0 + depth * 0.55, 2.85, 5, 9)
  onWall(a, accent, 'z', r.z0, cx, 1.58, width - 0.5, 1.1, 1, 0.01)
  const teachingOffset = Math.min(1.3, width * 0.26)
  whiteboard(a, 'z', r.z0, cx - teachingOffset, 2.15, Math.min(2.8, width * 0.48), 1.0, 1, s.whiteboardBlank)
  panel(a, { x0: r.x0, x1: r.x1, z0: r.z0 }, cx + teachingOffset, room.key, room.name)
  clock(a, 'x', r.x1, r.z0 + Math.min(depth - 0.7, 1.2), 2.7, -1)

  const cols = Math.max(2, Math.min(5, Math.floor((width - 1.2) / 1.5)))
  const rows = Math.max(1, Math.min(5, Math.floor((depth - 2.4) / 1.5)))
  const usableWidth = Math.min(width - 1.0, cols * 1.5)
  const xStart = cx - usableWidth / 2 + 0.75
  const zStart = r.z0 + 2.65
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = xStart + col * (usableWidth / cols)
      const z = zStart + row * 1.45
      table(a, g, x, z, Math.min(1.25, usableWidth / cols - 0.12), 0.58, 0.74, s.birch, s.charcoal, 0, 0.025)
      const n = options.chairsPerDesk ?? 2
      for (let seat = 0; seat < n; seat++) {
        const offset = n === 1 ? 0 : (seat - (n - 1) / 2) * 0.38
        shellChair(a, g, x + offset, z + 0.48, PI, s.shellGrey, 1, s.charcoal)
      }
    }
  }

  const teacher = desk(a, g, `${room.key}_teacher`, cx, r.z0 + 1.72, PI, 1.45, 0.68, s.oak)
  taskChair(a, g, cx, r.z0 + 2.3, PI, s.fabricNavy)
  card(a, teacher, 'Teacher workstation', room.name, 'A full-size oak-look teacher desk with lockable storage, a task chair and clear sightlines across the class.', ['740 mm desk height', 'Lockable drawer pedestal', 'Height-adjustable task chair'], `${room.key}_teacher_desk`)
  if (depth > 7.5) {
    const shelf = bookcase(a, g, (r.x0 + r.x1) / 2, r.z1 - 0.2, PI, Math.min(2.1, width - 0.6), 1.65, s.birch, (options.grade ?? 0) + 1)
    card(a, shelf, 'Class library', room.name, 'A low, open birch bookcase for shared readers, reference books and classroom resources.', ['Rounded plywood edges', 'Child-accessible shelves'], `${room.key}_bookcase`)
  } else {
    tallCupboard(a, g, `${room.key}_cupboard`, r.x1 - 0.48, (r.z0 + r.z1) / 2, -PI / 2, 0.8, 1.9, s.laminate, 'Teaching supplies')
  }
}

export function buildClassroom(a: SA, room: FirstRoom, grade: number) {
  studentLayout(a, room, { grade })
}

export function buildActivityRoom(a: SA, room: FirstRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.1, 2, 0.08)
  light(a, cx, cz, 2.8, 4, 7)
  whiteboard(a, 'z', r.z0, cx - 1.25, 2.1, Math.min(2.2, (r.x1 - r.x0) * 0.45), 0.95, 1, s.whiteboardABC)
  panel(a, { x0: r.x0, x1: r.x1, z0: r.z0 }, cx + 1.25, room.key, room.name)
  table(a, g, cx, cz + 0.65, 1.6, 0.9, 0.72, s.birch, s.oak)
  for (const [i, dx] of [-0.48, 0.48].entries()) {
    shellChair(a, g, cx + dx, cz + 1.25, PI, i ? s.shellSage : s.shellSand)
    shellChair(a, g, cx + dx, cz + 0.05, 0, i ? s.shellSky : s.shellClay)
  }
  const cabinet = tallCupboard(a, g, 'primary_activity_storage', r.x0 + 0.55, cz, PI / 2, 0.8, 1.75, s.laminateSage, 'Activity resources')
  card(a, cabinet, 'Activity storage', room.name, 'A lockable cupboard for art materials, manipulatives and small-group activity kits.', ['Child-safe rounded edges', 'Teacher-controlled storage'], 'activity_storage')
}

export function buildComputerLab(a: SA, room: FirstRoom) {
  const { g, s } = a
  const r = bounds(room)
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.1, 3, 0.08)
  light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 2.85, 5, 9)
  const rows = [r.x0 + 1.35, r.x1 - 1.35]
  const stations = [-16.9, -14.5, -12.1, -9.7]
  rows.forEach((x, row) => stations.forEach((z, i) => {
    table(a, g, x, z, 0.95, 0.62, 0.74, s.birch, s.charcoal)
    monitor(a, g, x, z, a.fl + 0.75, row === 0 ? PI / 2 : -PI / 2, s.lessonB, `computer_lab_station_${row}_${i}`)
    shellChair(a, g, x, z + (row === 0 ? 0.55 : -0.55), row === 0 ? -PI / 2 : PI / 2, s.shellGrey)
  }))
  const teachingDesk = desk(a, g, 'computer_lab_teacher', (r.x0 + r.x1) / 2, r.z1 - 1.0, PI, 1.4, 0.65, s.oak)
  taskChair(a, g, (r.x0 + r.x1) / 2, r.z1 - 0.45, PI, s.fabricNavy)
  card(a, teachingDesk, 'Teacher control station', room.name, 'A teacher’s station with a clear view of every workstation and the room display.', ['8 networked workstations', 'Dedicated teacher console'], 'computer_lab_teacher')
  onWall(a, s.feltNavy, 'x', r.x1, (r.z0 + r.z1) / 2, 1.4, 4.2, 0.95, -1, 0.012)
  card(a, box3(r.x0 + 0.35, a.fl, r.z0 + 0.45, r.x1 - 0.35, a.fl + 1.2, r.z1 - 0.45), 'Digital learning suite', room.name, 'A supervised ICT room with shared workstations, cable-managed tables and a teacher-controlled display.', ['Eight student stations', 'Managed power and network trunking'], 'computer_lab_suite')
}

export function buildIndoorGames(a: SA, room: FirstRoom) {
  const { h, g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.terrazzo, ...room.rects)
  tileCeiling(a, r, 3.15, 3, 0.08)
  light(a, cx, cz, 2.9, 5, 9)
  table(a, g, cx, cz - 0.2, 2.74, 1.525, 0.76, s.oakDark, s.charcoal)
  h.box(g, 0.018, 0.15, 1.54, s.white, cx, a.fl + 0.84, cz - 0.2)
  h.box(g, 2.74, 0.012, 0.02, s.white, cx, a.fl + 0.77, cz - 0.2)
  card(a, box3(cx - 1.4, a.fl + 0.68, cz - 1.0, cx + 1.4, a.fl + 0.92, cz + 0.6), 'Table tennis', room.name, 'A regulation-size indoor table tennis table with a net assembly, positioned with safe clearance around the playing edges.', ['2.74 × 1.525 m', '760 mm playing height', 'Clear play aisle around the table'], 'table_tennis')
  const carrom = table(a, g, cx - 2.15, cz + 3.25, 1.1, 1.1, 0.72, s.oak, s.charcoal)
  h.box(carrom, 0.91, 0.015, 0.91, s.oakDark, 0, 0.02, 0)
  for (const side of [-1, 1]) {
    h.box(carrom, 0.012, 0.012, 0.72, s.white, side * 0.37, 0.03, 0)
    h.box(carrom, 0.72, 0.012, 0.012, s.white, 0, 0.03, side * 0.37)
  }
  card(a, carrom, 'Carrom table', room.name, 'A compact, framed carrom board on a stable hardwood table with room for four players.', ['1.1 m square board', 'Four-player seating clearance'], 'carrom')
  const chess = table(a, g, cx + 2.1, cz + 3.25, 0.85, 0.85, 0.72, s.birch, s.charcoal)
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++)
    h.box(chess, 0.105, 0.008, 0.105, (i + j) % 2 ? s.charcoal : s.white, -0.37 + i * 0.105, 0.026, -0.37 + j * 0.105)
  card(a, chess, 'Chess table', room.name, 'A dedicated quiet-play table for chess and strategy games, kept clear of the active table-tennis area.', ['Two-player table', 'Hardwearing birch top'], 'chess_table')
}

export function buildStaffRoom(a: SA, room: FirstRoom) {
  const { g, s } = a
  const r = bounds(room)
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.1, 3, 0.08)
  light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 2.8, 4, 8)
  desk(a, g, 'primary_staff_workstation_1', r.x0 + 1.15, r.z0 + 1.4, 0, 1.35, 0.65, s.oak)
  taskChair(a, g, r.x0 + 1.15, r.z0 + 2.1, 0, s.fabricNavy)
  desk(a, g, 'primary_staff_workstation_2', r.x0 + 2.85, r.z0 + 1.4, 0, 1.35, 0.65, s.oak)
  taskChair(a, g, r.x0 + 2.85, r.z0 + 2.1, 0, s.fabricSage)
  table(a, g, (r.x0 + r.x1) / 2, r.z1 - 1.35, 1.6, 0.85, 0.74, s.oak, s.charcoal)
  for (const dx of [-0.62, 0.62]) shellChair(a, g, (r.x0 + r.x1) / 2 + dx, r.z1 - 0.72, PI, s.shellGrey)
  const lounge = sofa(a, g, (r.x0 + r.x1) / 2, r.z0 + 3.15, 0, 2.0, s.fabricOat)
  armchair(a, g, r.x0 + 0.65, r.z0 + 3.15, PI / 2, s.fabricSage)
  card(a, lounge, 'Staff lounge', room.name, 'A quiet staff room combining two individual planning desks, a compact meeting table and upholstered break seating.', ['Two teacher workstations', 'Four-seat informal meeting area', 'Upholstered lounge seating'], 'staff_room_lounge')
}

export function buildCoordinatorOffice(a: SA, room: FirstRoom) {
  const { g, s } = a
  const r = bounds(room)
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.05, 2, 0.08)
  light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 2.75, 3.5, 7)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  const work = desk(a, g, 'primary_coordinator_desk', cx, cz - 0.25, 0, 1.55, 0.72, s.oak)
  taskChair(a, g, cx, cz - 1.0, 0, s.fabricNavy)
  shellChair(a, g, cx - 0.58, cz + 0.8, PI, s.shellGrey)
  shellChair(a, g, cx + 0.58, cz + 0.8, PI, s.shellGrey)
  tallCupboard(a, g, 'primary_coordinator_records', r.x1 - 0.5, r.z0 + 0.65, -PI / 2, 0.85, 1.85, s.laminateNavy, 'Academic records')
  card(a, work, 'Coordinator workstation', room.name, 'A private academic coordination office with a full-size desk, visitor seating and lockable records storage.', ['Parent and teacher consultation', 'Lockable records cabinet'], 'coordinator_desk')
}

export function buildStore(a: SA, room: FirstRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.porcelain, ...room.rects)
  tileCeiling(a, r, 2.85, 2, 0.08)
  light(a, (r.x0 + r.x1) / 2, cz, 2.6, 2.8, 6)
  const left = bookcase(a, g, r.x0 + 0.28, cz, PI / 2, r.z1 - r.z0 - 0.8, 1.9, s.birch, 4)
  const right = tallCupboard(a, g, 'primary_store_cupboard', r.x1 - 0.28, cz, -PI / 2, r.z1 - r.z0 - 0.8, 2.0, s.laminate, 'Primary supplies')
  card(a, left, 'Open resource shelving', room.name, 'Open, labelled shelving for shared books, class sets and teaching materials, arranged along one side of the store.', ['Accessible open shelves', 'Birch-finish plywood'], 'primary_store_shelves')
  card(a, right, 'Lockable supply cupboards', room.name, 'Full-height lockable cupboards for stationery, project kits and controlled teaching supplies, with a clear central aisle.', ['Lockable doors', 'Clear central access aisle'], 'primary_store_cupboard_card')
}
