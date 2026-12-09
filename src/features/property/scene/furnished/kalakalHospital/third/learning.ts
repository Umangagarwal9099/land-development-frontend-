import { Group } from 'three'
import { PI, armchair, bookcase, box3, card, desk, floorOf, light, monitor, onWall, shellChair, sofa, table, tallCupboard, taskChair, tileCeiling, toggle, whiteboard, type SA } from '../ground/parts'
import { buildSecondaryClassroom, buildSecondaryStaffRoom } from '../second/learning'
import type { ThirdRoom } from './plan'

function bounds(room: ThirdRoom) {
  const xs = room.rects.flatMap((r) => [r.x0, r.x1])
  const zs = room.rects.flatMap((r) => [r.z0, r.z1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
}

export function buildSeniorClassroom(a: SA, room: ThirdRoom, grade: number) {
  buildSecondaryClassroom(a, room, grade)
}

export function buildSeniorStaffRoom(a: SA, room: ThirdRoom) {
  buildSecondaryStaffRoom(a, room)
}

export function buildSeniorLibrary(a: SA, room: ThirdRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const width = r.x1 - r.x0
  const depth = r.z1 - r.z0
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.15, 3, 0.08)
  for (const z of [r.z0 + depth * 0.25, r.z0 + depth * 0.5, r.z0 + depth * 0.75])
    light(a, cx, z, 2.85, 4.5, 8)

  const catalogue = desk(a, g, 'senior_library_catalogue_desk', cx + 0.35, r.z0 + 1.1, PI, 1.35, 0.62, s.oak)
  taskChair(a, g, cx + 0.35, r.z0 + 1.78, PI, s.fabricNavy)
  monitor(a, g, cx + 0.35, r.z0 + 1.35, a.fl + 0.77, PI, s.lessonB, 'senior_library_catalogue')
  card(a, catalogue, 'Library catalogue desk', room.name, 'A staffed circulation point with a managed catalogue terminal and a clear route to the reading and study areas.', ['Oak worktop and lockable pedestal', 'Library catalogue terminal', 'Accessible approach'], 'senior_library_catalogue_card')

  const shelfCenters = [r.z0 + 4.0, r.z0 + 8.0, r.z0 + 12.0]
  for (const [index, z] of shelfCenters.entries()) {
    const shelves = bookcase(a, g, cx - 0.1, z, 0, Math.min(2.6, width - 1.1), 1.55, s.birch, 18 + index)
    if (index === 0)
      card(a, shelves, 'Low library stacks', room.name, 'Low, open birch shelving keeps the perimeter windows and daylight clear while organising the senior collection into accessible subject bays.', ['1.55 m shelf height', 'Open, adjustable book bays', 'Clear aisle on both sides'], 'senior_library_stacks')
  }

  const reading = table(a, g, cx - 0.15, r.z0 + 5.95, 2.0, 0.9, 0.74, s.oak, s.charcoal)
  for (const dz of [-0.62, 0.62]) {
    shellChair(a, g, cx - 0.15, r.z0 + 5.95 + dz, dz > 0 ? PI : 0, s.shellGrey)
    shellChair(a, g, cx - 0.72, r.z0 + 5.95 + dz, dz > 0 ? PI : 0, s.shellSage)
  }
  card(a, reading, 'Collaborative study table', room.name, 'A solid oak-look study table with four adult-proportion chairs, placed between the low stacks and the quieter reading end.', ['Four-seat arrangement', '740 mm table height', 'Durable powder-coated frames'], 'senior_library_study_table')

  const quietTable = table(a, g, cx - 0.15, r.z0 + 10.4, 1.8, 0.8, 0.74, s.birch, s.charcoal)
  shellChair(a, g, cx - 0.15, r.z0 + 9.78, 0, s.shellNavy)
  shellChair(a, g, cx - 0.15, r.z0 + 11.02, PI, s.shellGrey)
  card(a, quietTable, 'Quiet reading table', room.name, 'A compact two-place table in the library’s quieter end, with individual seating and daylight from the tower glazing.', ['Two-place study setting', 'Low-glare oak surface'], 'senior_library_quiet_table')

  const featureWall = r.x1 - 0.18
  onWall(a, s.paintNavy, 'x', featureWall, r.z0 + 2.4, 1.48, 2.4, 0.84, -1, 0.01)
  const display = new Group()
  display.position.set(featureWall - 0.08, a.fl + 1.48, r.z0 + 2.4)
  display.rotation.y = -PI / 2
  g.add(display)
  const displayFace = a.h.box(display, 2.2, 0.74, 0.012, s.lessonS, 0, 0, 0)
  const displayOff = a.h.box(display, 2.2, 0.74, 0.014, a.x.blackGlass, 0, 0, 0.002)
  displayOff.visible = false
  toggle(display, 'senior_library_reading_display', 'Reading list display', true, (on) => {
    displayFace.visible = on
    displayOff.visible = !on
  })
  displayFace.userData.front = true
  card(a, display, 'Senior reading display', room.name, 'A low-reflection wall display for library opening hours, subject reading lists and quiet-study guidance.', ['Wall-mounted at seated sightline', 'Dimmable digital display'], 'senior_library_reading_display_card')

  const lounge = sofa(a, g, cx - 0.2, r.z0 + 13.2, 0, Math.min(1.9, width - 1.2), s.fabricOat)
  armchair(a, g, r.x0 + 0.7, r.z0 + 13.2, PI / 2, s.fabricSage)
  card(a, lounge, 'Reading lounge', room.name, 'A small upholstered reading nook kept to the tower’s far end, away from the study tables and library entrance.', ['Two-seat upholstered sofa', 'Companion reading chair'], 'senior_library_lounge')
}

export function buildScienceLab(a: SA, room: ThirdRoom) {
  const { h, g, s, x } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.porcelain, ...room.rects)
  tileCeiling(a, r, 3.15, 3, 0.08)
  light(a, cx - 1.7, cz, 2.85, 5, 8)
  light(a, cx + 1.7, cz, 2.85, 5, 8)
  whiteboard(a, 'z', r.z1, cx + 2.5, 2.0, 2.35, 0.92, -1, s.whiteboardBlank)

  const bench = table(a, g, cx + 0.55, cz - 0.15, 2.25, 0.92, 0.9, s.solid, s.charcoal, 0, 0.04)
  for (const dx of [-0.58, 0.58]) {
    shellChair(a, g, cx + 0.55 + dx, cz + 0.48, PI, s.shellGrey)
    shellChair(a, g, cx + 0.55 + dx, cz - 0.78, 0, s.shellSage)
  }
  card(a, bench, 'Demonstration laboratory bench', room.name, 'A chemical-resistant solid-surface demonstration bench with a powder-coated frame and four student places, positioned clear of both room doors.', ['2.25 × 0.92 m worktop', '900 mm working height', 'Four supervised student places'], 'senior_lab_demo_bench')

  const rear = { x0: r.x0 + 0.55, x1: r.x1 - 0.55, z0: r.z0 + 0.3, z1: r.z0 + 0.85 }
  h.span(g, s.laminateNavy, rear.x0, rear.x1, a.fl + 0.08, a.fl + 0.82, rear.z0, rear.z1)
  h.span(g, s.solid, rear.x0 - 0.02, rear.x1 + 0.02, a.fl + 0.82, a.fl + 0.86, rear.z0 - 0.03, rear.z1 + 0.03)
  const basinX = r.x0 + 1.6
  const basinZ = (rear.z0 + rear.z1) / 2
  h.box(g, 0.6, 0.06, 0.42, x.porcelain, basinX, a.fl + 0.865, basinZ)
  h.box(g, 0.49, 0.035, 0.31, s.charcoal, basinX, a.fl + 0.89, basinZ)
  const tap = new Group()
  tap.position.set(basinX + 0.28, a.fl + 0.9, basinZ)
  g.add(tap)
  h.cyl(tap, 0.025, 0.025, 0.22, x.chrome, 0, 0.11, 0, 12)
  const water = h.cyl(tap, 0.008, 0.012, 0.2, x.water, -0.05, -0.12, 0, 10)
  water.visible = false
  toggle(tap, 'senior_lab_sink_tap', 'Laboratory sink tap', false, (on) => {
    water.visible = on
  })
  card(a, box3(rear.x0, a.fl + 0.08, rear.z0, rear.x1, a.fl + 0.9, rear.z1), 'Laboratory sink and casework', room.name, 'A hard-wearing wet bench with solid-surface top, ceramic sink and a working tap for supervised practicals.', ['Chemical-resistant work surface', 'Ceramic sink and chrome tap', 'Base storage in navy HPL'], 'senior_lab_sink')

  const hood = new Group()
  hood.position.set(r.x1 - 0.72, a.fl, cz)
  g.add(hood)
  h.box(hood, 0.82, 1.18, 0.68, s.laminate, 0, 1.12, 0)
  h.box(hood, 0.76, 0.035, 0.62, s.charcoal, 0, 0.53, 0.02)
  h.box(hood, 0.7, 0.78, 0.025, a.f.clearGlass, 0, 1.42, 0.34)
  h.box(hood, 0.68, 0.045, 0.035, x.chrome, 0, 1.01, 0.36)
  const hoodLamp = h.box(hood, 0.42, 0.025, 0.02, a.panel, 0, 1.72, 0.305)
  toggle(hood, 'senior_lab_extraction', 'Extraction hood', true, (on) => {
    hoodLamp.visible = on
  })
  hoodLamp.userData.front = true
  card(a, hood, 'Enclosed extraction hood', room.name, 'A compact glazed teaching fume cupboard with an illuminated work chamber, placed against the outer wall and clear of the main laboratory aisle.', ['Glazed sash and stainless work surface', 'Task light and extraction control', 'Supervised practical demonstrations'], 'senior_lab_extraction_hood')

  const supplies = tallCupboard(a, g, 'senior_lab_supplies', r.x1 - 0.5, r.z1 - 1.1, -PI / 2, 0.8, 1.85, s.laminateNavy, 'Laboratory supplies')
  card(a, supplies, 'Lockable laboratory supplies', room.name, 'A full-height lockable cabinet for controlled glassware, goggles and class sets, beside the science-lab entrance.', ['Lockable HPL doors', 'PPE and glassware storage'], 'senior_lab_supplies_card')
}

export function buildLabPreparation(a: SA, room: ThirdRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.porcelain, ...room.rects)
  tileCeiling(a, r, 2.8, 2, 0.08)
  light(a, cx, cz, 2.55, 3.2, 5)

  const worktop = table(a, g, cx, r.z0 + 0.58, 1.72, 0.62, 0.9, s.solid, s.charcoal, 0, 0.04)
  const cupboard = tallCupboard(a, g, 'senior_lab_prep_cabinet', r.x0 + 0.45, cz + 0.2, PI / 2, 0.72, 1.75, s.laminateNavy, 'Controlled lab supplies')
  bookcase(a, g, r.x1 - 0.34, cz - 0.35, -PI / 2, 2.6, 1.65, s.birch, 41)
  card(a, worktop, 'Specimen preparation bench', room.name, 'A clear solid-surface worktop for staging materials and preparing demonstrations before they move into the laboratory.', ['1.72 × 0.62 m worktop', '900 mm working height', 'Wipe-clean solid surface'], 'senior_lab_prep_worktop')
  card(a, cupboard, 'Controlled-access prep cabinet', room.name, 'A lockable cabinet for teacher-controlled reagents, safety glasses and laboratory preparation equipment.', ['Lockable doors', 'Separate from the student work aisle'], 'senior_lab_prep_cabinet_card')
}

export function buildSeniorCoordinatorOffice(a: SA, room: ThirdRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 3.0, 2, 0.08)
  light(a, cx, cz, 2.7, 3.5, 6)
  const workstation = desk(a, g, 'senior_coordinator_workstation', cx, cz - 0.65, 0, 1.45, 0.68, s.oak)
  taskChair(a, g, cx, cz - 1.35, 0, s.fabricNavy)
  shellChair(a, g, cx - 0.55, cz + 0.65, PI, s.shellGrey)
  shellChair(a, g, cx + 0.55, cz + 0.65, PI, s.shellSage)
  const records = tallCupboard(a, g, 'senior_coordinator_records', r.x1 - 0.48, r.z0 + 0.7, -PI / 2, 0.82, 1.85, s.laminateNavy, 'Senior academic records')
  const references = bookcase(a, g, r.x0 + 0.3, cz + 0.15, PI / 2, r.z1 - r.z0 - 1.0, 1.65, s.birch, 52)
  card(a, workstation, 'Senior-school coordinator workstation', room.name, 'A private oak workstation with a height-adjustable task chair, visitor seating and clear sightlines through the office.', ['740 mm desk height', 'Two visitor chairs', 'Lockable desk storage'], 'senior_coordinator_workstation_card')
  card(a, records, 'Academic records cabinet', room.name, 'Lockable full-height storage for senior schedules, student records and examination administration.', ['Restricted-access storage', 'Durable navy HPL'], 'senior_coordinator_records_card')
  card(a, references, 'Curriculum reference shelving', room.name, 'Open birch shelving for curriculum references and senior-school teaching resources.', ['Adjustable open shelves', 'Rounded plywood edges'], 'senior_coordinator_reference_shelves')
}

export function buildExamsRecords(a: SA, room: ThirdRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.vinylOak, ...room.rects)
  tileCeiling(a, r, 2.95, 2, 0.08)
  light(a, cx, cz, 2.65, 3.2, 5)
  const deskTop = desk(a, g, 'senior_exams_workstation', cx - 0.35, cz - 0.45, 0, 1.3, 0.62, s.oak, s.laminateNavy)
  taskChair(a, g, cx - 0.35, cz - 1.1, 0, s.fabricNavy)
  shellChair(a, g, cx + 0.55, cz - 0.15, -PI / 2, s.shellGrey)
  const archives = tallCupboard(a, g, 'senior_exam_archives', r.x1 - 0.48, cz + 0.45, -PI / 2, 0.86, 1.9, s.laminateNavy, 'Secure examination records')
  const screen = monitor(a, g, cx - 0.35, cz - 0.32, a.fl + 0.76, PI, s.lessonO, 'senior_exams_records_terminal')
  card(a, deskTop, 'Examinations administration desk', room.name, 'A controlled administrative workstation for examination scheduling and records processing, with visitor seating kept clear of the door.', ['Lockable drawer pedestal', 'Staff task chair', 'Managed records terminal'], 'senior_exams_workstation_card')
  card(a, archives, 'Secure examination archive', room.name, 'Lockable, full-height storage for examination papers and protected student records.', ['Restricted access', 'Full-height HPL doors'], 'senior_exam_archive_card')
  card(a, screen, 'Records terminal', room.name, 'A dedicated, low-glare terminal for authorised examination and records administration.', ['Staff-only workstation', 'Interactive power control'], 'senior_exam_records_terminal_card')
}

export function buildSeniorStore(a: SA, room: ThirdRoom) {
  const { g, s } = a
  const r = bounds(room)
  const cz = (r.z0 + r.z1) / 2
  floorOf(a, s.porcelain, ...room.rects)
  tileCeiling(a, r, 2.85, 2, 0.08)
  light(a, (r.x0 + r.x1) / 2, cz, 2.6, 2.8, 5)
  const shelves = bookcase(a, g, r.x0 + 0.25, cz, PI / 2, r.z1 - r.z0 - 0.75, 1.85, s.birch, 61)
  const cabinet = tallCupboard(a, g, 'senior_store_cupboard', r.x1 - 0.28, cz, -PI / 2, 0.76, 1.85, s.laminateNavy, 'Senior teaching supplies')
  card(a, shelves, 'Senior resource shelving', room.name, 'Open birch shelves for senior class sets and shared subject resources, arranged along one wall.', ['Adjustable shelves', 'Birch-finish plywood'], 'senior_store_shelves')
  card(a, cabinet, 'Lockable supply cabinet', room.name, 'A compact lockable cabinet for controlled stationery and teaching equipment, opposite the open shelves.', ['Full-height lockable door', 'Clear central access aisle'], 'senior_store_cabinet')
  card(a, box3(r.x0 + 0.12, a.fl, r.z0 + 0.15, r.x1 - 0.12, a.fl + 1.9, r.z1 - 0.15), 'Senior-school resource store', room.name, 'A staff-controlled store fitted within the approved narrow footprint, with open shelving and lockable supplies while preserving the door-to-aisle route.', ['Class sets and stationery', 'Clear central access aisle'], 'senior_store_card')
}
