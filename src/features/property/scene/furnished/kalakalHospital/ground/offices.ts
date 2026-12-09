import { Group } from 'three'
import { ACCOUNTS, CEIL, MEDICAL, PRINCIPAL, VP, WT, XD, ZF, ZK } from './plan'
import {
  PI, armchair, bookcase, box3, card, clock, desk, doorway, floorOf, light, lowCupboard, monitor, onWall, plainCeiling, plant, roundTable, sofa, switchBy, tallCupboard, taskChair, tileCeiling, toggle, visitorChair, type SA,
} from './parts'

/*
 * The administration at the front of the ground floor, behind the admissions office: the
 * principal's office, the vice-principal's, administration and accounts with the fee counter on
 * the lobby, and the medical room by the lifts and the drop-off.
 *
 * Offices are carpeted in a navy-grey tile and furnished as a good school's are: oak-topped desks
 * on charcoal steel, white laminate storage that opens, task chairs, upholstered visitors' chairs.
 * The principal's has a lounge corner for parents and an oak-panelled wall behind the desk with the
 * school's crest and the national flag. The medical room is a clinic: sheet vinyl, an examination
 * couch behind a curtain that draws, a basin, a lockable medicine cabinet and a fridge.
 */

/** A desk flag: the national flag on a short chrome staff in a weighted base. */
function deskFlag(a: SA, x: number, y: number, z: number) {
  const { h, g, s, x: m } = a
  h.cyl(g, 0.045, 0.05, 0.02, m.chrome, x, y + 0.01, z, 20)
  h.cyl(g, 0.004, 0.004, 0.36, m.chrome, x, y + 0.19, z, 8)
  const fw = 0.18
  const fh = 0.12
  const bands = [s.flagSaffron, s.flagWhite, s.flagGreen]
  bands.forEach((b, i) => h.box(g, fw, fh / 3, 0.002, b, x + fw / 2 + 0.005, y + 0.36 - fh / 6 - (i * fh) / 3, z))
  h.cyl(g, 0.014, 0.014, 0.003, s.flagBlue, x + fw / 2 + 0.005, y + 0.36 - fh / 2, z, 16).rotation.x = PI / 2
}

/* ---------- the principal's office ---------- */

export function buildPrincipal(a: SA) {
  const { h, g, s, x } = a
  const R = PRINCIPAL
  floorOf(a, s.carpet, R)
  plainCeiling(a, R, CEIL.office, 1.5, 0.08)
  light(a, 11.7, 4.2, 2.7, 4, 7)
  light(a, 11.4, 7.0, 2.7, 3, 6)
  const door = { axis: 'z' as const, at: ZK, from: 12.4, to: 13.35, into: -1 as const, hingeAtEnd: true }
  doorway(a, { ...door, name: 'principal', label: "Principal's Office", sign: ['G-03', "Principal's Office"] })
  switchBy(a, door, 'Office lights')
  // The wall behind the desk in oak, the crest and name on it; a credenza under it.
  const zb = R.z0 + WT / 2
  for (let u = XD + WT / 2; u < R.x1 - 0.05; u += 0.6) h.span(g, s.oak, u + 0.004, Math.min(u + 0.6, R.x1) - 0.004, a.fl, a.fl + CEIL.office, zb, zb + 0.018)
  h.box(g, 1.3, 0.4, 0.02, s.identity, 11.7, a.fl + 1.75, zb + 0.03)
  lowCupboard(a, g, 'principal_credenza', 11.7, zb + 0.02, 0, 2.4, 0.72, s.oakDark, s.solid, 4, 'Credenza')
  h.books(g, 10.9, zb + 0.25, a.fl + 0.72, 4)
  h.foliage(g, 12.8, zb + 0.25, a.fl + 0.72, 0.7)
  // The desk: 1.8 m of oak on steel, facing the room and the door, the principal's chair behind it.
  const dk = desk(a, g, 'principal', 11.7, 4.15, 0, 1.8, 0.9, s.oakDark)
  taskChair(a, g, 11.7, 3.35, 0, a.f.leather)
  monitor(a, g, 11.15, 4.35, a.fl + 0.765, PI + 0.35, x.screenSheet, 'principal')
  deskFlag(a, 12.4, a.fl + 0.75, 3.95)
  h.box(g, 0.3, 0.012, 0.22, x.paper, 11.9, a.fl + 0.756, 4.25)
  h.box(g, 0.34, 0.02, 0.25, a.f.leather, 11.9, a.fl + 0.75, 4.25)
  visitorChair(a, g, 11.2, 5.1, PI, s.fabricNavy)
  visitorChair(a, g, 12.2, 5.1, PI, s.fabricNavy)
  card(a, dk, "Principal's Desk", "Principal's Office (G-03)", "The principal's desk: a solid oak top on charcoal steel, a pedestal of three drawers that open, the national flag at its corner. It faces the room and the door through the admissions office.", ['1.8 × 0.9 m', 'Lockable pedestal'], 'desk')
  // The bookcase on the oak wall's return.
  bookcase(a, g, XD + WT / 2, 3.6, PI / 2, 2.2, 2.1, s.oak, 3)
  // The parents' corner: a sofa on the west wall, a low table, two armchairs, a rug.
  h.span(g, s.rugLobby, 10.1, 13.0, a.fl, a.fl + 0.008, 5.9, 8.0)
  sofa(a, g, XD + WT / 2 + 0.46, 6.95, PI / 2, 2.0, s.fabricOat)
  roundTable(a, g, 11.25, 6.95, 0.4, 0.42, s.oakDark)
  armchair(a, g, 12.45, 6.45, -PI / 2, s.fabricNavy)
  armchair(a, g, 12.45, 7.45, -PI / 2, s.fabricNavy)
  h.books(g, 11.2, 6.95, a.fl + 0.42, 2)
  plant(a, 13.15, 5.45, 1.6, 6)
  clock(a, 'x', XD, 6.9, 2.3, 1)
}

/* ---------- the vice-principal's office ---------- */

export function buildVP(a: SA) {
  const { h, g, s, x } = a
  const R = VP
  floorOf(a, s.carpet, R)
  tileCeiling(a, R, CEIL.office, 2, 0.08)
  light(a, 8.2, -1.0, 2.7, 4, 6)
  const door = { axis: 'z' as const, at: ZF, from: 8.4, to: 9.4, into: 1 as const, hingeAtEnd: true }
  doorway(a, { ...door, name: 'vp', label: "Vice-Principal's Office", sign: ['G-05', "Vice-Principal"] })
  switchBy(a, door, 'Office lights')
  const dk = desk(a, g, 'vp', 8.05, -0.2, PI, 1.6, 0.8, s.oak)
  taskChair(a, g, 8.05, 0.55, PI, s.fabricNavy)
  monitor(a, g, 7.55, -0.4, a.fl + 0.765, 0.3, x.screenSheet, 'vp')
  h.box(g, 0.3, 0.012, 0.22, x.paper, 8.4, a.fl + 0.756, -0.35)
  visitorChair(a, g, 7.55, -1.3, 0, s.fabricSage)
  visitorChair(a, g, 8.55, -1.3, 0, s.fabricSage)
  lowCupboard(a, g, 'vp_storage', 8.05, R.z1 - WT / 2, PI, 2.2, 0.72, s.laminate, s.oak, 4, 'Cupboard')
  bookcase(a, g, R.x0 + WT / 2, -2.0, PI / 2, 1.6, 2.0, s.oak, 5)
  onWall(a, s.sign('TT', 'Timetable · Grades I–XII'), 'x', R.x1, -0.2, 1.6, 1.4, 0.6, -1, 0.01)
  onWall(a, s.whiteboardBlank, 'x', R.x1, -0.2, 1.6, 1.3, 0.48, -1, 0.014)
  plant(a, 9.3, -3.05, 1.2, 7)
  clock(a, 'x', R.x0, 0.6, 2.3, 1)
  card(a, dk, "Vice-Principal's Desk", "Vice-Principal's Office (G-05)", "The vice-principal runs the timetable, the examinations and discipline: the desk faces the door from the front corridor, the week's timetable on the wall beside it.", ['1.6 × 0.8 m', 'Two visitors\' chairs'], 'desk')
}

/* ---------- administration and accounts ---------- */

export function buildAccounts(a: SA) {
  const { h, g, s, x, f } = a
  const R = ACCOUNTS
  floorOf(a, s.carpet, R)
  tileCeiling(a, R, CEIL.office, 2, 0.08)
  light(a, 5.4, 3.3, 2.7, 4, 7)
  light(a, 8.0, 3.0, 2.7, 3, 6)
  const door = { axis: 'x' as const, at: 3.8, from: 2.45, to: 3.45, into: 1 as const }
  doorway(a, { ...door, name: 'accounts', label: 'Administration & Accounts', sign: ['G-04', 'Admin & Accounts'] })
  switchBy(a, { ...door, hingeAtEnd: true }, 'Office lights')
  // The fee hatch: a glazed screen with a speaking slot over a transaction ledge, the cashier behind.
  const hx = 3.8
  h.span(g, a.f.clearGlass, hx - 0.006, hx + 0.006, a.fl + 1.12, a.fl + 2.1, 3.75, 4.8)
  h.span(g, s.charcoal, hx - 0.03, hx + 0.03, a.fl + 1.1, a.fl + 1.13, 3.75, 4.8)
  h.span(g, s.solid, hx + WT / 2, hx + WT / 2 + 0.3, a.fl + 0.94, a.fl + 0.98, 3.75, 4.8)
  desk(a, g, 'cashier', 4.4, 4.25, -PI / 2, 1.2, 0.8, s.oak)
  taskChair(a, g, 5.15, 4.25, -PI / 2, s.fabricNavy)
  monitor(a, g, 4.2, 4.55, a.fl + 0.765, PI / 2 - 0.25, x.screenSheet, 'cashier')
  // The cash drawer and receipt printer by the hatch.
  h.box(g, 0.4, 0.1, 0.4, x.plastic, 4.25, a.fl + 0.8, 3.9)
  h.box(g, 0.15, 0.12, 0.2, x.plasticLight, 4.25, a.fl + 0.92, 3.9)
  const cash = card(a, box3(3.9, a.fl, 3.65, 5.4, a.fl + 1.3, 4.85), 'Fee Counter', 'Administration & Accounts (G-04)', "Fees, receipts, uniform and book orders, transport passes: the cashier serves parents through the glazed hatch onto the lobby, the till, the receipt printer and the card terminal at hand.", ['Glazed hatch with speaking slot', 'Card terminal · UPI · receipts'], 'counter')
  void cash
  // Two workstations along the back wall, each with a monitor and a pedestal.
  for (const [i, cx] of [6.35, 8.4].entries()) {
    desk(a, g, `accounts_${i}`, cx, 1.95, PI, 1.4, 0.7, s.oak)
    taskChair(a, g, cx, 2.75, PI, s.fabricNavy)
    monitor(a, g, cx, 1.75, a.fl + 0.765, 0, i ? x.screenSheet : x.screenPms, `accounts_${i}`)
  }
  // Records: two tall cupboards on the north wall, a low one with the printer on the core wall.
  tallCupboard(a, g, 'records_a', XD - WT / 2, 3.15, -PI / 2, 0.9, 2.1, s.laminate, 'Records cupboard')
  tallCupboard(a, g, 'records_b', XD - WT / 2, 4.15, -PI / 2, 0.9, 2.1, s.laminate, 'Records cupboard')
  lowCupboard(a, g, 'accounts_low', 6.9, R.z1 - WT / 2, PI, 1.8, 0.75, s.laminate, s.oak, 2, 'Stationery')
  h.box(g, 0.5, 0.3, 0.45, x.plasticLight, 6.6, a.fl + 0.9, R.z1 - 0.35)
  h.box(g, 0.42, 0.02, 0.3, x.paper, 6.6, a.fl + 1.06, R.z1 - 0.35)
  // The safe in the corner.
  const safe = new Group()
  safe.position.set(XD - 0.4, a.fl, 1.85)
  g.add(safe)
  h.box(safe, 0.5, 0.6, 0.5, s.charcoal, 0, 0.3, 0)
  h.box(safe, 0.06, 0.08, 0.01, x.blackGlass, -0.251, 0.45, 0.1).rotation.y = PI / 2
  h.cyl(safe, 0.04, 0.04, 0.02, f.steel, -0.26, 0.3, 0.1, 16).rotation.z = PI / 2
  clock(a, 'z', R.z1 - 0.025, 5.0, 2.4, -1)
  onWall(a, s.notices2, 'z', R.z0, 5.0, 1.65, 1.2, 0.6, 1, 0.012)
}

/* ---------- the medical room ---------- */

export function buildMedical(a: SA) {
  const { h, g, s, x } = a
  const R = MEDICAL
  floorOf(a, s.clinicFloor, R)
  tileCeiling(a, R, CEIL.office, 2, 0.08)
  light(a, 5.25, -1.0, 2.7, 4, 6)
  const door = { axis: 'x' as const, at: 3.8, from: -3.45, to: -2.25, into: 1 as const }
  doorway(a, { ...door, name: 'medical', label: 'Medical Room', sign: ['G-06', 'Medical & First Aid'] })
  switchBy(a, { ...door, hingeAtEnd: true }, 'Lights')
  // The walls to dado height in wipe-clean mint vinyl.
  const x0 = R.x0 + WT / 2
  const x1 = R.x1 - WT / 2
  const z0 = R.z0 + WT / 2
  const z1 = R.z1 - WT / 2
  h.span(g, s.vinylMint, x1 - 0.008, x1, a.fl, a.fl + 1.2, z0, z1)
  h.span(g, s.vinylMint, x0, x1, a.fl, a.fl + 1.2, z1 - 0.008, z1)
  h.span(g, s.vinylMint, x0, x0 + 0.008, a.fl, a.fl + 1.2, -2.2, z1)
  // The nurse's desk by the door.
  desk(a, g, 'nurse', 5.95, -3.15, PI, 1.2, 0.7, s.laminate)
  taskChair(a, g, 5.95, -2.35, PI, s.vinylTeal)
  monitor(a, g, 6.2, -3.3, a.fl + 0.765, 0.3, x.screenSheet, 'nurse')
  visitorChair(a, g, 4.95, -1.35, -PI / 2 + 0.4, s.vinylTeal)
  // The examination couch along the east wall, its step, and the curtain round it on a ceiling track.
  const cx = x1 - 0.38
  const couch = new Group()
  couch.position.set(cx, a.fl, 0.15)
  g.add(couch)
  for (const [lx, lz] of [[-0.25, -0.85], [0.25, -0.85], [-0.25, 0.85], [0.25, 0.85]]) h.box(couch, 0.04, 0.6, 0.04, s.white, lx, 0.3, lz)
  h.box(couch, 0.6, 0.06, 1.85, s.white, 0, 0.6, 0)
  h.soft(couch, 0.62, 0.09, 1.3, 0.03, s.vinylTeal, 0, 0.68, 0.25)
  const back = h.soft(couch, 0.62, 0.09, 0.56, 0.03, s.vinylTeal, 0, 0.82, -0.62)
  back.rotation.x = 0.55
  h.box(couch, 0.5, 0.006, 1.2, x.paper, 0, 0.73, 0.3)
  h.box(g, 0.45, 0.22, 0.3, s.white, cx - 0.55, a.fl + 0.11, 0.6)
  card(a, couch, 'Examination Couch', 'Medical Room (G-06)', "A two-section examination couch with a raised back rest, wipe-clean vinyl and a paper roll, behind a curtain on a ceiling track: for a child who feels unwell to lie down while a parent is called.", ['1.85 × 0.6 m, 600 mm high', 'Adjustable back rest', 'Privacy curtain'], 'couch')
  const tx0 = cx - 0.62
  const tz0 = -1.0
  const tz1 = z1 - 0.05
  const ty = a.fl + 2.5
  h.span(g, x.steel, tx0 - 0.015, tx0 + 0.015, ty, ty + 0.03, tz0, tz1)
  h.span(g, x.steel, tx0, x1, ty, ty + 0.03, tz0 - 0.015, tz0 + 0.015)
  for (const zz of [tz0 + 0.5, tz1 - 0.3]) h.cyl(g, 0.006, 0.006, CEIL.office - 2.5, x.steel, tx0, ty + (CEIL.office - 2.5) / 2, zz, 6)
  // The curtain: drawn back along the side, or closed round the couch.
  const curtain = new Group()
  curtain.name = 'anim_school_medical_curtain'
  g.add(curtain)
  const drawn = h.drapeZ(curtain, tx0, tz0 + 0.05, tz1 - 0.05, a.fl + 0.35, ty, 9, 0.05, s.curtainMint)
  void drawn
  const bunched = new Group()
  bunched.name = 'anim_school_medical_curtain_open'
  g.add(bunched)
  h.drapeZ(bunched, tx0, tz1 - 0.6, tz1 - 0.05, a.fl + 0.35, ty, 6, 0.06, s.curtainMint)
  const ct = toggle(g, 'medical_curtain', 'Privacy curtain', false, (closed) => {
    curtain.visible = closed
    bunched.visible = !closed
  })
  ct.position.set(tx0, a.fl + 1.2, tz1 - 0.35)
  h.box(ct, 0.05, 0.05, 0.05, s.curtainMint, 0, 0, 0).userData.front = true
  // The basin with an elbow-lever mixer and a mirror, soap and towel dispensers, on the lift wall.
  const bz = -0.75
  h.span(g, s.tileWall, x0, x0 + 0.01, a.fl + 0.85, a.fl + 1.6, bz - 0.45, bz + 0.45)
  h.soft(g, 0.42, 0.16, 0.55, 0.05, x.porcelain, x0 + 0.22, a.fl + 0.8, bz)
  h.box(g, 0.02, 0.16, 0.02, x.chrome, x0 + 0.06, a.fl + 0.96, bz)
  h.box(g, 0.14, 0.015, 0.015, x.chrome, x0 + 0.13, a.fl + 1.04, bz)
  h.span(g, a.f.mirror, x0, x0 + 0.008, a.fl + 1.2, a.fl + 1.8, bz - 0.25, bz + 0.25)
  h.box(g, 0.1, 0.22, 0.12, s.white, x0 + 0.06, a.fl + 1.25, bz + 0.38)
  h.box(g, 0.1, 0.36, 0.28, s.white, x0 + 0.06, a.fl + 1.45, bz - 0.45)
  // The medicine cabinet: white, glass-fronted, lockable, its doors open.
  const mz = 0.75
  h.box(g, 0.3, 0.8, 0.9, s.white, x0 + 0.15, a.fl + 1.75, mz)
  for (let i = 0; i < 3; i++) {
    h.box(g, 0.26, 0.01, 0.86, s.white, x0 + 0.15, a.fl + 1.45 + i * 0.26, mz)
    for (let k = 0; k < 6; k++) h.box(g, 0.07, 0.1 + (k % 3) * 0.03, 0.06, [s.white, s.shellSky, s.flagSaffron][k % 3], x0 + 0.12, a.fl + 1.51 + i * 0.26 + (k % 3) * 0.015, mz - 0.35 + k * 0.13)
  }
  for (const [n, zz, dir] of [[0, mz - 0.45, 1], [1, mz + 0.45, -1]] as const) {
    const leaf = a.h.at(x0 + 0.302, zz, 0, a.fl + 1.36)
    leaf.name = `door_school_medicine_${n}`
    leaf.userData.label = 'Medicine cabinet'
    leaf.userData.openAngle = dir * -1.7
    leaf.rotation.y = 0
    h.box(leaf, 0.02, 0.78, 0.44, s.white, 0, 0.39, dir * 0.22)
    h.box(leaf, 0.022, 0.62, 0.34, a.f.clearGlass, 0, 0.39, dir * 0.22).userData.front = true
  }
  card(a, box3(x0, a.fl + 1.35, mz - 0.45, x0 + 0.32, a.fl + 2.15, mz + 0.45), 'Medicine Cabinet', 'Medical Room (G-06)', 'First-aid stock and the medicines parents have sent in, each labelled with a child\'s name and dose: glass-fronted so the nurse sees what is low, kept locked.', ['Lockable glass doors', 'Three shelves'], 'cabinet')
  // A medical fridge, the weighing scale and height rule, the eye chart, a sharps bin, the first-aid box.
  h.box(g, 0.5, 0.85, 0.5, s.white, x0 + 0.27, a.fl + 0.425, 0.75)
  h.box(g, 0.44, 0.2, 0.004, x.blackGlass, x0 + 0.52, a.fl + 0.66, 0.75).rotation.y = PI / 2
  h.box(g, 0.32, 0.05, 0.32, x.plasticLight, 4.45, a.fl + 0.025, -1.75)
  h.span(g, s.white, x1 - 0.02, x1, a.fl + 0.5, a.fl + 2.1, -1.75, -1.65)
  onWall(a, s.eyeChart, 'z', R.z1, 4.6, 1.6, 0.3, 0.6, -1, 0.006)
  h.box(g, 0.32, 0.26, 0.12, s.flagWhite, x1 - 0.1, a.fl + 1.55, -2.0)
  h.box(g, 0.1, 0.06, 0.13, x.produceRed, x1 - 0.1, a.fl + 1.6, -2.0)
  h.cyl(g, 0.1, 0.1, 0.22, s.flagSaffron, 6.4, a.fl + 0.11, -1.55, 14)
  clock(a, 'z', R.z1, 5.6, 2.25, -1)
}

export { armchair, roundTable }
