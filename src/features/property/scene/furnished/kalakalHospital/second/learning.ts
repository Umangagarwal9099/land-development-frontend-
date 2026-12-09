import { PI, armchair, bookcase, box3, card, desk, floorOf, light, onWall, shellChair, sofa, table, tallCupboard, taskChair, tileCeiling, type SA } from '../ground/parts'
import { buildClassroom } from '../first/learning'
import type { SecondRoom } from './plan'

function bounds(room: SecondRoom) {
  const xs = room.rects.flatMap((r) => [r.x0, r.x1])
  const zs = room.rects.flatMap((r) => [r.z0, r.z1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
}

export function buildSecondaryClassroom(a: SA, room: SecondRoom, grade: number) {
  buildClassroom(a, room, grade)
}

export function buildCounsellingRoom(a: SA, room: SecondRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.05, 2, 0.08)
  light(a, cx - 0.9, cz, 2.75, 3.2, 6)
  light(a, cx + 0.9, cz, 2.75, 3.2, 6)
  onWall(a, s.paintSage, 'z', r.z0, cx, 1.62, r.x1 - r.x0 - 0.5, 1.05, 1, 0.01)

  const consultation = desk(a, g, 'middle_counselling_desk', cx - 0.55, r.z0 + 1.2, PI, 1.35, 0.65, s.oak)
  taskChair(a, g, cx - 0.55, r.z0 + 1.85, PI, s.fabricNavy)
  shellChair(a, g, cx - 1.05, r.z0 + 0.45, 0, s.shellGrey)
  shellChair(a, g, cx - 0.05, r.z0 + 0.45, 0, s.shellSage)
  card(a, consultation, 'Counsellor workstation', room.name, 'A private consultation desk with comfortable visitor seating, lockable notes storage and a calm, low-glare finish palette.', ['Confidential student and family meetings', 'Lockable records storage', 'Acoustic ceiling finish'], 'middle_counselling_desk_card')

  const lounge = sofa(a, g, r.x1 - 0.65, cz, PI / 2, 1.7, s.fabricOat)
  armchair(a, g, cx - 1.35, cz, -PI / 2, s.fabricSage)
  table(a, g, cx - 0.55, cz, 0.55, 0.62, 0.42, s.oakDark, s.charcoal)
  card(a, lounge, 'Student consultation seating', room.name, 'A small upholstered conversation area for confidential pastoral support, set apart from the counsellor workstation.', ['Two-seat upholstered sofa', 'Companion chair and low table'], 'middle_counselling_lounge')
  const storage = tallCupboard(a, g, 'middle_counselling_records', r.x0 + 0.42, r.z1 - 0.55, PI / 2, 0.75, 1.8, s.laminateSage, 'Confidential records')
  card(a, storage, 'Lockable records cabinet', room.name, 'A full-height lockable cabinet for confidential student files and counselling resources.', ['Restricted-access storage', 'Rounded, impact-resistant edges'], 'middle_counselling_records_card')
}

export function buildMiddleCoordinatorOffice(a: SA, room: SecondRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.0, 2, 0.08)
  light(a, cx, cz, 2.7, 3.2, 6)
  const workstation = desk(a, g, 'middle_coordinator_workstation', cx, cz - 0.42, 0, 1.5, 0.7, s.oak)
  taskChair(a, g, cx, cz - 1.12, 0, s.fabricNavy)
  shellChair(a, g, cx - 0.58, cz + 0.75, PI, s.shellGrey)
  shellChair(a, g, cx + 0.58, cz + 0.75, PI, s.shellSage)
  const records = tallCupboard(a, g, 'middle_coordinator_records', r.x1 - 0.48, r.z0 + 0.65, -PI / 2, 0.8, 1.85, s.laminateNavy, 'Academic records')
  const shelves = bookcase(a, g, r.x0 + 0.25, cz, PI / 2, r.z1 - r.z0 - 1.0, 1.65, s.birch, 8)
  card(a, workstation, 'Middle-school coordinator workstation', room.name, 'A full-size oak desk with a task chair, two visitor seats and dedicated lockable storage for academic records.', ['Student and teacher consultations', 'Lockable academic records', 'Clear office circulation'], 'middle_coordinator_workstation_card')
  card(a, records, 'Academic records cabinet', room.name, 'Lockable full-height storage for grade schedules, student records and staff reference material.', ['Restricted-access storage', 'Durable laminate finish'], 'middle_coordinator_records_card')
  card(a, shelves, 'Reference shelving', room.name, 'Open birch shelving for curriculum references and shared teaching resources.', ['Adjustable shelves', 'Rounded plywood edges'], 'middle_coordinator_shelves_card')
}

export function buildSecondaryStaffRoom(a: SA, room: SecondRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.1, 3, 0.08)
  light(a, cx, (r.z0 + r.z1) / 2, 2.8, 4, 8)
  for (const [i, x] of [r.x0 + 1.05, r.x1 - 1.05].entries()) {
    const work = desk(a, g, `secondary_staff_workstation_${i + 1}`, x, r.z0 + 1.35, 0, 1.3, 0.65, s.oak)
    taskChair(a, g, x, r.z0 + 2.02, 0, i ? s.fabricSage : s.fabricNavy)
    card(a, work, 'Teacher planning workstation', room.name, 'An individual staff desk with a task chair and clear access to shared storage.', ['740 mm worktop height', 'Lockable drawer pedestal'], `secondary_staff_workstation_card_${i}`)
  }
  const meeting = table(a, g, cx, r.z1 - 1.35, 1.55, 0.82, 0.74, s.oak, s.charcoal)
  for (const dx of [-0.62, 0.62]) shellChair(a, g, cx + dx, r.z1 - 0.72, PI, s.shellGrey)
  card(a, meeting, 'Staff meeting table', room.name, 'A compact shared table for quick planning and small-group staff meetings.', ['Four-seat meeting arrangement', 'Hardwearing oak veneer'], 'secondary_staff_meeting_table')

  const lounge = sofa(a, g, cx, r.z0 + 4.0, 0, 2.0, s.fabricOat)
  armchair(a, g, r.x0 + 0.62, r.z0 + 4.0, PI / 2, s.fabricSage)
  armchair(a, g, r.x1 - 0.62, r.z0 + 4.0, -PI / 2, s.fabricNavy)
  card(a, lounge, 'Staff break seating', room.name, 'A quiet, upholstered lounge area kept separate from the workstations and meeting table.', ['Two-seat sofa', 'Two companion armchairs'], 'secondary_staff_lounge')
  tallCupboard(a, g, 'secondary_staff_storage', r.x1 - 0.45, r.z1 - 0.55, -PI / 2, 0.8, 1.85, s.laminateNavy, 'Staff resources')
}

export function buildSecondaryStore(a: SA, room: SecondRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.porcelain, ...room.rects)
  tileCeiling(a, r, 2.85, 2, 0.08)
  light(a, (r.x0 + r.x1) / 2, cz, 2.6, 2.8, 6)
  const shelves = bookcase(a, g, r.x0 + 0.28, cz, PI / 2, r.z1 - r.z0 - 0.8, 1.9, s.birch, 9)
  card(a, shelves, 'Open resource shelving', room.name, 'Open, labelled shelving for middle-school class sets, curriculum books and shared equipment.', ['Accessible adjustable shelves', 'Birch-finish plywood'], 'secondary_store_shelves')
  for (const [i, z] of [r.z0 + 1.05, cz, r.z1 - 1.05].entries()) {
    const cabinet = tallCupboard(a, g, `secondary_store_cupboard_${i + 1}`, r.x1 - 0.28, z, -PI / 2, 1.35, 1.9, s.laminate, 'Middle-school supplies')
    if (i === 0)
      card(a, cabinet, 'Lockable supply cupboards', room.name, 'Three separate full-height cabinets for controlled teaching supplies, arranged opposite the open resource shelving with a clear central aisle.', ['Three lockable cabinets', 'Clear central access aisle'], 'secondary_store_cupboard_card')
  }
  card(a, box3(r.x0 + 0.2, a.fl, r.z0 + 0.2, r.x1 - 0.2, a.fl + 1.8, r.z1 - 0.2), 'Middle-school resource store', room.name, 'A compact, staff-controlled resource room laid out to preserve the approved clear access route.', ['Books and class sets', 'Project and laboratory supplies'], 'secondary_store_card')
}
