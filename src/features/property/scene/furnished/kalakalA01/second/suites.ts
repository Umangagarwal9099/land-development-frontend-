import type { Material, Object3D } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { signLine } from '../../kalakalHotel/ctx'
import { lamp } from '../../kalakalHotel/ground/interact'
import { box3, card, lowCupboard, onWall, tallCupboard, taskChair, visitorChair, whiteboard } from '../../kalakalHospital/ground/parts'
import { artwork, coffeeTable, downlight, floorLamp, loungeChair, pendant, rug, sideTable, sofa, tree } from '../ground/parts'
import { confChair, wallScreen } from '../ground/rooms'
import { PORTALS } from '../first/common'
import { BRASS, PI, bench, blind, booth, confTable, execChair, execDesk, glazed, paint, slot, type FA } from '../first/parts'
import { CEIL, DOORS, REAR, SOUTH, WT, X1, X2, X3, X4, XP, ZN, ZO } from '../first/plan'
import { Z1, cabin, counter, screenWall, shell, smallPlant } from '../first/suites'
import { racetrack, stool } from './front'

/*
 * The second floor's four tenant suites, in the same rooms as the first floor's (the plan is one
 * plan) but each fitted for its own occupier, so no suite repeats one below it:
 *
 *   201  Iyer & Menon, chartered accountants (small): an oak and sage front office, the
 *        partner's glass office in the north corner, four audit desks, a records wall, a
 *        client table by the window;
 *   202  Kestrel Films, film and media (medium): a dark screening room in glass with blinds
 *        down, three edit bays on acoustic panels, a production table under the shoot board,
 *        a lounge of camera cases and a tripod by the door;
 *   203  Arcadia Infra, real estate and infrastructure (large): a travertine reception before a
 *        bronze-lettered wall, a site model of the masterplan under glass, a boardroom for ten
 *        in glass, the MD's corner office, a project bench of six and the plan chests;
 *   204  Maison Sutra, fashion house (medium): a showroom on the corridor with garment rails, a
 *        mirror and a fitting curtain; the atelier behind it with a cutting table, dress forms,
 *        a fabric library, three designers' desks and the creative director's glass office.
 */

/* ---------- small pieces ---------- */

/** A garment rail along x or z: a bronze tube on two uprights, garments hung across it. */
function rail(a: FA, p: Object3D, axis: 'x' | 'z', cx: number, cz: number, len: number, mats: Material[], seed = 0) {
  const { h, f } = a
  const y = a.fl
  const H = 1.68
  const along = (u: number, v = 0): [number, number] => (axis === 'x' ? [cx + u, cz + v] : [cx + v, cz + u])
  for (const u of [-len / 2, len / 2]) {
    const [px, pz] = along(u)
    h.cyl(p, 0.014, 0.014, H, f.bronze, px, y + H / 2, pz, 10)
    const [bx0, bz0] = along(u, -0.22)
    const [bx1, bz1] = along(u, 0.22)
    h.span(p, f.bronze, Math.min(bx0, bx1) - 0.012, Math.max(bx0, bx1) + 0.012, y, y + 0.025, Math.min(bz0, bz1) - 0.012, Math.max(bz0, bz1) + 0.012)
  }
  const [r0x, r0z] = along(-len / 2)
  const [r1x, r1z] = along(len / 2)
  h.span(p, f.bronze, Math.min(r0x, r1x) - 0.012, Math.max(r0x, r1x) + 0.012, y + H - 0.025, y + H, Math.min(r0z, r1z) - 0.012, Math.max(r0z, r1z) + 0.012)
  const n = Math.floor((len - 0.2) / 0.11)
  for (let i = 0; i < n; i++) {
    const u = -len / 2 + 0.15 + i * 0.11
    const m = mats[(i * 7 + seed) % mats.length]
    const drop = 0.75 + ((i * 37 + seed * 11) % 5) * 0.09
    const [gx, gz] = along(u)
    // The body, then the narrower shoulders over it, so each reads as a garment and not a board.
    const across = (u: number) => (axis === 'x' ? [0.035, u] : [u, 0.035])
    const [bw, bd] = across(0.4 - (i % 3) * 0.03)
    h.soft(p, bw, drop - 0.12, bd, 0.015, m, gx, y + H - 0.2 - (drop - 0.12) / 2, gz)
    const [sw, sd] = across(0.32)
    h.soft(p, sw, 0.14, sd, 0.03, m, gx, y + H - 0.14, gz)
    // The hanger's shoulders and hook.
    h.span(p, f.walnut, gx - (axis === 'x' ? 0.006 : 0.2), gx + (axis === 'x' ? 0.006 : 0.2), y + H - 0.07, y + H - 0.05, gz - (axis === 'x' ? 0.2 : 0.006), gz + (axis === 'x' ? 0.2 : 0.006))
  }
}

/** A dress form: a linen torso on a turned walnut column and a bronze tripod foot. */
function dressForm(a: FA, p: Object3D, x: number, z: number, body: Material) {
  const { h, f } = a
  const y = a.fl
  h.cyl(p, 0.2, 0.22, 0.02, f.bronze, x, y + 0.01, z, 20)
  h.cyl(p, 0.016, 0.016, 0.95, f.walnut, x, y + 0.5, z, 10)
  h.cyl(p, 0.13, 0.15, 0.22, body, x, y + 1.08, z, 24)
  h.cyl(p, 0.11, 0.13, 0.2, body, x, y + 1.28, z, 24)
  h.cyl(p, 0.17, 0.11, 0.18, body, x, y + 1.47, z, 24)
  h.cyl(p, 0.045, 0.06, 0.08, body, x, y + 1.6, z, 14)
  h.sphere(p, 0.03, f.walnut, x, y + 1.66, z)
}

/** A roll of fabric lying on a shelf along z. */
function bolt(a: FA, p: Object3D, x: number, z: number, y: number, len: number, mat: Material) {
  const m = a.h.cyl(p, 0.055, 0.055, len, mat, x, y + 0.055, z, 16)
  m.rotation.x = PI / 2
}

/** A camera on a tripod, a monitor on its head. */
function tripod(a: FA, p: Object3D, x: number, z: number, ry: number) {
  const { h, f, p: pf } = a
  const y = a.fl
  const g = h.at(x, z, ry, y)
  p.add(g)
  for (const t of [0, (2 * PI) / 3, (4 * PI) / 3]) {
    const leg = h.cyl(g, 0.012, 0.014, 1.3, pf.blackSteel, Math.sin(t) * 0.2, 0.62, Math.cos(t) * 0.2, 8)
    leg.rotation.set(Math.cos(t) * 0.32, 0, -Math.sin(t) * 0.32)
  }
  h.cyl(g, 0.04, 0.05, 0.1, pf.blackSteel, 0, 1.25, 0, 14)
  h.box(g, 0.14, 0.15, 0.32, a.x.plastic, 0, 1.38, 0)
  h.cyl(g, 0.05, 0.05, 0.16, a.x.plastic, 0, 1.38, 0.24, 18).rotation.x = PI / 2
  h.cyl(g, 0.046, 0.046, 0.005, f.clearGlass, 0, 1.38, 0.322, 18).rotation.x = PI / 2
  h.box(g, 0.14, 0.09, 0.015, a.x.plastic, 0.12, 1.5, -0.05)
}

/** A camera flight case, black with aluminium edges. */
function flightCase(a: FA, p: Object3D, x: number, z: number, w: number, ht: number, d: number, ry = 0) {
  const g = a.h.at(x, z, ry, a.fl)
  p.add(g)
  a.h.box(g, w, ht, d, a.p.blackSteel, 0, ht / 2, 0)
  for (const v of [-d / 2, d / 2]) a.h.box(g, w + 0.01, 0.02, 0.012, a.p.stainless, 0, ht - 0.08, v)
  a.h.box(g, 0.14, 0.02, 0.03, a.p.stainless, 0, ht + 0.01, 0)
}

/** A row of tall cupboards against a wall along z at x, facing n (+1: +x). */
function filesAlong(a: FA, name: string, x: number, z0: number, z1: number, n: 1 | -1, body: Material, label: string) {
  const w = 0.8
  const k = Math.floor((z1 - z0) / w)
  for (let i = 0; i < k; i++) {
    const v = z0 + (i + 0.5) * w
    tallCupboard(a, a.g, `${name}_${i}`, x, n > 0 ? v + w / 2 : v - w / 2, n > 0 ? PI / 2 : -PI / 2, w, 2.0, body, label)
  }
}

/* ---------- 201 · Iyer & Menon, chartered accountants ---------- */

export function buildSmall2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const T = a.lv.tenants[0]
  const tag = `a01_${a.lv.tag}_${T.num}`
  const x0 = SOUTH
  const x1 = X1 - WT / 2
  const C = CEIL.suite
  const where = `${T.num} · ${T.name}`
  // Lamps first: the switch in the shell records only what is already lit.
  lamp(a, -16.9, y + 2.35, -9.6, 5, 8, '#fff1de')
  lamp(a, -14.5, y + 2.35, -10.4, 4, 6, '#fff1de')
  lamp(a, -16.0, y + 2.35, -5.4, 5, 8, '#fff1de')
  shell(a, {
    key: 'small', tenant: T.name.toUpperCase(), num: T.num, x0, x1, south: true, portal: PORTALS.small, door: DOORS.small, walls: q.paintLinen,
    floors: [[q.oak, [{ x0: SOUTH, x1: X1, z0: -6.2, z1: ZO }]], [q.carpetMoss, [{ x0: SOUTH, x1: X1, z0: REAR, z1: -6.2 }]]],
    lamps: [],
  })
  slot(a, 'z', -11.0, -7.0, -17.1, y + C)
  for (const [u, v] of [[-14.4, -4.0], [-15.6, -5.2], [-17.4, -4.2], [-17.3, -7.2]]) downlight(a, u, v, y + C)

  // The front office: a sage counter facing the door, the firm's name on the north wall.
  counter(a, -14.65, -5.05, 1.5, s.laminateSage, f.stoneTop)
  taskChair(a, g, -14.65, -5.85, 0, p.woolCharcoal)
  const mon = h.at(-14.85, -5.25, 0, y + 0.75)
  g.add(mon)
  h.box(mon, 0.035, 0.3, 0.03, a.x.plastic, 0, 0.15, -0.02)
  h.box(mon, 0.5, 0.3, 0.025, a.x.plastic, 0, 0.32, 0)
  h.box(mon, 0.47, 0.27, 0.003, q.sheet, 0, 0.32, 0.014)
  smallPlant(a, -14.1, -4.8, y + 1.09)
  h.span(g, s.oak, x1 - 0.03, x1, y, y + C, -5.0, -3.2)
  onWall(a, q.logoIyer, 'x', X1 - 0.03, -4.1, 1.75, 1.2, 0.375, -1, 0.006)
  for (const v of [-4.0, -4.85]) loungeChair(a, g, -17.75, v, PI / 2, q.feltSage)
  sideTable(a, g, -17.95, -3.45)
  h.books(g, -17.95, -3.45, y + 0.52, 2)
  tree(a, -18.0, -5.55, 1.6, 81)
  const rc = card(a, box3(-15.4, y, -5.45, -13.9, y + 1.1, -4.65), 'Front Office', `${where}, Chartered Accountants`, 'The practice\'s front office: a sage counter with a honed stone ledge, the firm\'s name on an oak panel beside it. Clients drop off and collect papers here and are taken to the client table or the partner.', ['Two partners, four staff', 'Audit, tax, GST and company law'], `${a.lv.tag}_${T.num}_front`)
  rc.userData.info.choices = { label: 'Here for', options: ['Returns to drop off', 'A meeting with Mr Iyer', 'A meeting with Ms Menon'] }
  rc.userData.info.action = { label: 'Check in', run: (c: string | null) => `Checked in: ${(c ?? 'returns to drop off').toLowerCase()}. Please take a seat by the window.` }

  // The partner's glass office in the north corner on the rear façade.
  cabin(a, `${tag}_partner`, "Partner's office", -15.5, x1, -8.7, 'x0', [-15.4, -14.55], false)
  rug(a, p.rug, -15.35, -13.5, -11.9, -9.2)
  execDesk(a, g, `${tag}_desk`, -14.45, -10.5, -PI / 2, 1.5, 0.75, s.oak, q.feltSage, q.sheet)
  execChair(a, g, -13.8, -10.5, -PI / 2, p.leatherBlack)
  for (const v of [-10.95, -10.05]) visitorChair(a, g, -15.15, v, PI / 2, p.woolCamel)
  lowCupboard(a, g, `${tag}_credenza`, -14.5, REAR + 0.08, 0, 1.4, 0.62, s.oak, f.stoneTop, 2, 'Credenza')
  h.books(g, -14.9, REAR + 0.3, y + 0.62, 3)
  smallPlant(a, -14.0, REAR + 0.3, y + 0.62)
  artwork(a, p.art[1], 'x', X1, -10.5, 1.7, 0.7, 0.9, -1)
  card(a, box3(-14.85, y, -11.25, -14.05, y + 0.8, -9.75), "Partner's Desk", where, 'The senior partner\'s office in the corner: an oak desk with a sage leather writing surface, the trial balance on the laptop, two chairs for clients, a credenza of bound accounts under the window.', ['1,600 × 800 oak desk', 'Glass to the practice, blind on the façade'], `${a.lv.tag}_${T.num}_desk`)

  // Four audit desks on the south glass, two and two, facing each other.
  bench(a, g, { x: -16.95, z: -9.6, ry: PI / 2, n: 2, w: 1.4, d: 0.65, top: s.oak, leg: a.s.white, screen: q.feltSage, seat: p.woolCharcoal, shows: [q.sheet, q.doc, q.sheet, q.sheet], name: `${tag}_bench` })
  blind(a, `${tag}_south`, 'x', SOUTH, REAR + 0.05, -6.3, C, 1)
  const bc = card(a, box3(-17.6, y, -11.0, -16.3, y + 1.25, -8.2), 'Audit Desks', where, 'Four desks in oak on white steel by the south glass, a sage felt screen between them, a locking pedestal under each. The screens show the ledgers and the working papers of this week\'s audits.', ['4 × 1,400 mm desks', 'Lockable pedestals, dual-factor login'], `${a.lv.tag}_${T.num}_bench`)
  bc.userData.info.choices = { label: 'Show', options: ['This week\'s audits', 'GST returns due', 'ITR filings'] }
  bc.userData.info.action = { label: 'Open', run: (c: string | null) => `${c ?? 'This week\'s audits'}: on the shared screen at the client table.` }

  // The records wall: tall oak cupboards on the north wall between the office and the front.
  filesAlong(a, `${tag}_records`, x1, -8.45, -5.25, -1, s.oak, 'Records')
  // The client table by the window: four chairs, a pendant, a screen on the wall.
  const tx = -17.1
  const tz = -6.95
  confTable(a, g, tx, tz, PI / 2, 1.5, 0.9, s.oak)
  for (const v of [tz - 0.4, tz + 0.4]) {
    visitorChair(a, g, tx - 0.68, v, PI / 2, q.feltSage)
    visitorChair(a, g, tx + 0.68, v, -PI / 2, q.feltSage)
  }
  pendant(a, tx, tz, C, 1.0, 0.22)
  h.box(g, 0.32, 0.02, 0.24, a.x.paper, tx + 0.1, y + 0.762, tz - 0.1)
  card(a, box3(tx - 0.45, y, tz - 0.75, tx + 0.45, y + 0.8, tz + 0.75), 'Client Table', where, 'A table for four by the south glass where accounts are taken through and returns signed, under a linen pendant.', ['Seats 4'], `${a.lv.tag}_${T.num}_table`)
}

/* ---------- 202 · Kestrel Films, film and media ---------- */

export function buildMediumW2(a: FA) {
  const { h, g, f, p, q } = a
  const y = a.fl
  const T = a.lv.tenants[1]
  const tag = `a01_${a.lv.tag}_${T.num}`
  const where = `${T.num} · ${T.name}`
  const x0 = X1 + WT / 2
  const x1 = X2 - WT / 2
  const C = CEIL.suite
  lamp(a, -11.2, y + 2.3, -10.4, 3, 6, '#ffd9a8')
  lamp(a, -7.0, y + 2.35, -9.6, 4, 7, '#fff1de')
  lamp(a, -9.2, y + 2.35, -6.6, 5, 7, '#fff1de')
  lamp(a, -10.4, y + 2.35, -4.4, 5, 7, '#fff1de')
  shell(a, {
    key: 'medium_w', tenant: T.name.toUpperCase(), num: T.num, x0, x1, portal: PORTALS.mediumW, door: DOORS.mediumW, walls: q.paintSlate,
    floors: [[q.oakSmoked, [{ x0: X1, x1: X2, z0: -8.0, z1: ZO }]], [q.carpetCharcoal, [{ x0: X1, x1: X2, z0: REAR, z1: -8.0 }]]],
    lamps: [],
  })
  for (const [u, v] of [[-12.6, -4.2], [-8.0, -4.2], [-6.4, -6.6], [-12.4, -7.1]]) downlight(a, u, v, y + C)

  // The screening room: a glass room on the rear façade with its blinds down, a 98″ screen, two rows.
  cabin(a, `${tag}_screening`, 'Screening room', x0, -9.0, -8.6, 'x1', [-9.95, -9.07], true)
  blind(a, `${tag}_screening_x`, 'x', -9.0, REAR + 0.05, -8.65, C, -1, true)
  h.span(g, q.feltNavy, x0, x0 + 0.03, y, y + C, REAR + 0.05, -8.65)
  wallScreen(a, `${tag}_screen`, 'x', X1 + 0.03, -10.4, 1, 2.1, q.slideKestrel)
  for (const v of [-11.6, -9.2]) h.box(g, 0.25, 1.0, 0.25, a.x.plastic, x0 + 0.2, y + 0.5, v)
  lowCupboard(a, g, `${tag}_av`, x0 + 0.03, -10.4, PI / 2, 1.6, 0.45, p.blackSteel, p.blackSteel, 2, 'AV rack')
  rug(a, p.rugDark, -12.2, -9.25, -11.85, -8.95)
  coffeeTable(a, g, -11.5, -10.4, 1.0, 0.45, PI / 2)
  sofa(a, g, -10.55, -10.4, -PI / 2, 2.0, p.velvetMoss, q.feltRust)
  loungeChair(a, g, -9.6, -11.45, -PI / 2 - 0.3, p.leatherCognac)
  h.bowl(g, -11.5, -10.6, y + 0.41, 0.12)
  const sc = card(a, box3(-12.2, y, -11.6, -9.1, y + 1.2, -9.2), 'Screening Room', where, 'Where cuts are watched with clients: a 98″ screen and a 5.1 sound system on a navy felt wall, a moss velvet sofa and a leather chair, blinds down on the glass. Tonight: the third rough cut of "Monsoon", the studio\'s documentary on the Deccan rains.', ['98″ 4K screen, 5.1 sound', 'Seats 4'], `${a.lv.tag}_${T.num}_screening`)
  sc.userData.info.choices = { label: 'Play', options: ['Monsoon — rough cut 3', 'Brand film — Terranova', 'Showreel 2026'] }
  sc.userData.info.action = { label: 'Play', run: (c: string | null) => `Now playing: ${c ?? 'Monsoon — rough cut 3'}. The room lights dim to 10%.` }

  // Three edit bays along the north wall on black acoustic panels, twin screens with the timeline.
  h.span(g, p.acoustic, x1 - 0.04, x1, y + 0.75, y + 2.35, -11.85, -7.25)
  for (let i = 0; i < 5; i++) h.span(g, p.blackSteel, x1 - 0.05, x1 - 0.04, y + 0.75, y + 2.35, -11.85 + i * 1.15, -11.83 + i * 1.15)
  bench(a, g, { x: x1 - 0.04, z: -9.55, ry: -PI / 2, n: 3, w: 1.5, d: 0.8, single: true, top: f.walnut, leg: p.blackSteel, screen: p.acoustic, seat: p.leatherBlack, shows: [q.timeline, q.timeline, q.timeline], name: `${tag}_edit`, dual: true })
  for (const v of [-11.4, -9.55, -7.7]) {
    for (const dv of [-0.55, 0.55]) h.box(g, 0.14, 0.24, 0.18, a.x.plastic, x1 - 0.2, y + 0.87, v + dv)
  }
  const ec = card(a, box3(x1 - 0.85, y, -11.85, x1, y + 1.25, -7.25), 'Edit Bays', where, 'Three edit bays on black acoustic panels: a walnut desk each with twin calibrated screens, studio monitors either side, the cut on the timeline. The middle bay grades; the other two cut.', ['3 bays, twin 32″ screens', 'Studio monitors, 10 GbE to the server'], `${a.lv.tag}_${T.num}_edit`)
  ec.userData.info.choices = { label: 'Bay', options: ['Bay 1 — Monsoon', 'Bay 2 — grade', 'Bay 3 — brand film'] }
  ec.userData.info.action = { label: 'Book', run: (c: string | null) => `${c ?? 'Bay 1 — Monsoon'} is booked for you from 14:00 to 18:00.` }

  // The production table under the shoot board.
  confTable(a, g, -9.0, -6.6, 0, 2.4, 1.0, q.oakSmoked)
  for (const sx of [-0.8, 0, 0.8]) {
    visitorChair(a, g, -9.0 + sx, -7.4, 0, q.feltRust)
    visitorChair(a, g, -9.0 + sx, -5.8, PI, q.feltRust)
  }
  for (const px of [-9.8, -9.0, -8.2]) pendant(a, px, -6.6, C, 1.0, 0.16)
  for (let i = 0; i < 5; i++) h.box(g, 0.15, 0.003, 0.1, a.x.paper, -9.7 + i * 0.2, y + 0.762, -6.75 + (i % 2) * 0.12).rotation.y = (i - 2) * 0.15
  h.box(g, 0.32, 0.02, 0.22, a.x.plastic, -8.4, y + 0.77, -6.55)
  whiteboard(a, 'x', X2, -6.45, 1.45, 1.8, 1.0, -1, q.boardShots)
  card(a, box3(-10.2, y, -7.1, -7.8, y + 0.8, -6.1), 'Production Table', where, 'Where the shoots are planned: an oak table for six under three pendants, the storyboards and the call sheets on it, the shoot board for day three at Kallakal on the wall.', ['Seats 6', 'Shoot board, storyboards'], `${a.lv.tag}_${T.num}_table`)

  // The front: a leather sofa, camera cases for tables, a tripod, posters, the name.
  rug(a, p.rugDark, -13.05, -10.9, -5.4, -3.3)
  sofa(a, g, -12.7, -4.35, PI / 2, 1.9, p.leatherCognac)
  flightCase(a, g, -11.8, -4.35, 0.6, 0.42, 0.45, PI / 2)
  h.books(g, -11.8, -4.4, y + 0.43, 2)
  loungeChair(a, g, -10.95, -4.85, -PI / 2 - 0.3, q.feltRust)
  flightCase(a, g, -6.3, -3.55, 0.8, 0.5, 0.5)
  flightCase(a, g, -6.35, -4.2, 0.6, 0.62, 0.42)
  tripod(a, g, -6.35, -5.65, -2.0)
  for (const [i, v] of [-7.7, -6.3, -4.9].entries()) artwork(a, p.art[(i + 1) % p.art.length], 'x', X1, v, 1.6, 0.62, 0.9, 1)
  onWall(a, q.logoKestrel, 'z', ZO, -6.55, 1.85, 1.6, 0.5, -1, 0.012)
  floorLamp(a, g, -12.75, -3.3, 1.55)
  tree(a, -12.85, -5.75, 1.6, 82)
}

/* ---------- 203 · Arcadia Infra, real estate and infrastructure ---------- */

/** The masterplan model: the plot in lime-washed board, buildings in white card, trees and a lake. */
function siteModel(a: FA, p: Object3D, cx: number, cz: number, w: number, d: number) {
  const { h, f, s } = a
  const y = a.fl + 0.92
  h.span(p, f.walnut, cx - w / 2, cx + w / 2, a.fl, y - 0.02, cz - d / 2, cz + d / 2)
  h.span(p, f.travertine, cx - w / 2 + 0.02, cx + w / 2 - 0.02, y - 0.02, y, cz - d / 2 + 0.02, cz + d / 2 - 0.02)
  h.span(p, a.p.velvetMoss, cx - w / 2 + 0.06, cx + w / 2 - 0.06, y, y + 0.006, cz - d / 2 + 0.06, cz + d / 2 - 0.06)
  h.span(p, a.p.stainless, cx - w / 2 + 0.06, cx + w / 2 - 0.06, y + 0.006, y + 0.008, cz - 0.015, cz + 0.015)
  const lake = h.cyl(p, 0.14, 0.14, 0.004, f.clearGlass, cx + w * 0.22, y + 0.008, cz + d * 0.18, 30)
  lake.scale.set(1.3, 1, 0.8)
  const blocks: [number, number, number, number, number][] = [
    [-0.38, -0.26, 0.16, 0.22, 0.12], [-0.18, -0.26, 0.12, 0.14, 0.12], [-0.38, 0.0, 0.16, 0.08, 0.2], [-0.12, 0.05, 0.14, 0.3, 0.14],
    [0.08, -0.24, 0.2, 0.06, 0.12], [0.3, -0.22, 0.12, 0.1, 0.16], [0.05, 0.22, 0.12, 0.12, 0.1], [-0.3, 0.26, 0.2, 0.06, 0.1],
  ]
  for (const [bx, bz, bw, bh, bd] of blocks) h.box(p, bw * w, bh * 0.35, bd * d * 1.6, s.white, cx + bx * w, y + 0.006 + (bh * 0.35) / 2, cz + bz * d)
  for (let i = 0; i < 18; i++) {
    const tx = cx + (((i * 53) % 100) / 100 - 0.5) * (w - 0.18)
    const tz = cz + (((i * 29) % 100) / 100 - 0.5) * (d - 0.18)
    h.sphere(p, 0.014, a.p.velvetMoss, tx, y + 0.02, tz)
  }
  // The acrylic cover.
  h.span(p, f.clearGlass, cx - w / 2 + 0.01, cx + w / 2 - 0.01, y, y + 0.16, cz - d / 2 + 0.01, cz + d / 2 - 0.01)
}

export function buildLarge2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const T = a.lv.tenants[2]
  const tag = `a01_${a.lv.tag}_${T.num}`
  const where = `${T.num} · ${T.name}`
  const x0 = X2 + WT / 2
  const x1 = X3 - WT / 2
  const C = CEIL.suite
  const BX = -1.95
  const BZ = -7.4
  lamp(a, -3.7, y + 2.35, -5.3, 5, 7, '#fff1de')
  lamp(a, -1.6, y + 2.35, -10.0, 5, 8, '#fff1de')
  lamp(a, 3.1, y + 2.35, -10.4, 4, 6, '#fff1de')
  lamp(a, 1.8, y + 2.35, -4.6, 5, 7, '#fff1de')
  shell(a, {
    key: 'large', tenant: T.name.toUpperCase(), num: T.num, x0, x1, portal: PORTALS.large, door: DOORS.large, walls: q.paintStone,
    floors: [[f.travertine, [{ x0: BX, x1: X3, z0: BZ, z1: ZO }]], [q.carpetMoss, [{ x0: X2, x1: X3, z0: REAR, z1: BZ }, { x0: X2, x1: BX, z0: BZ, z1: ZO }]]],
    lamps: [],
  })
  slot(a, 'x', -4.3, 0.6, -10.0, y + C)
  for (const [u, v] of [[-0.9, -4.2], [-0.9, -6.6], [3.9, -6.6], [0.3, -8.0]]) downlight(a, u, v, y + C)

  // The reception: a travertine counter before a travertine wall lettered in bronze.
  screenWall(a, 0.25, 3.05, -6.05, f.travertine)
  const sctx = { k: h.k, lighting: a.lighting }
  const nm = signLine(sctx, 'ARCADIA INFRA', 0.11, 0.018, BRASS)
  nm.position.set(1.65, y + 1.85, -5.96)
  g.add(nm)
  const sub = signLine(sctx, 'REAL ESTATE · INFRASTRUCTURE', 0.038, 0.008, BRASS)
  sub.position.set(1.65, y + 1.64, -5.96)
  g.add(sub)
  h.span(g, a.lit.led, 0.3, 3.0, y + C - 0.02, y + C - 0.01, -5.95, -5.93)
  counter(a, 1.65, -4.7, 2.0, f.travertine, f.stoneDark)
  taskChair(a, g, 1.65, -5.5, 0, p.leatherBlack)
  const mon = h.at(1.3, -4.95, 0, y + 0.75)
  g.add(mon)
  h.box(mon, 0.035, 0.3, 0.03, a.x.plastic, 0, 0.15, -0.02)
  h.box(mon, 0.55, 0.32, 0.025, a.x.plastic, 0, 0.32, 0)
  h.box(mon, 0.52, 0.29, 0.003, q.cad, 0, 0.32, 0.014)
  h.orchid(g, 2.45, -4.45, y + 1.09, 0.6)
  const rc = card(a, box3(0.65, y, -5.1, 2.65, y + 1.1, -4.3), 'Reception', `${where}`, 'The developer\'s reception: a travertine counter with a dark stone ledge before a travertine wall lettered in bronze. Buyers and partners are met here, shown the model and taken through to the boardroom.', ['Phase II sales, joint ventures', 'Townships, roads and logistics parks'], `${a.lv.tag}_${T.num}_reception`)
  rc.userData.info.choices = { label: 'Here for', options: ['The Phase II launch', 'A partner meeting', 'Site visit pick-up'] }
  rc.userData.info.action = { label: 'Check in', run: (c: string | null) => `Checked in for ${(c ?? 'the Phase II launch').toLowerCase()} — your host is on the way out; the model is on your right.` }

  // The site model of the masterplan, on the east of the reception.
  siteModel(a, g, 3.75, -4.45, 1.3, 0.9)
  const mc = card(a, box3(3.1, y, -4.9, 4.4, y + 1.3, -4.0), 'Masterplan Model', where, 'A 1:1000 model of Terranova Phase II: forty acres in lime-washed board, the towers and villas in white card, the lake in glass, the avenue of trees, all under an acrylic cover on a walnut plinth.', ['1:1000, 40 acres', 'Phase II: 620 homes, a school, a retail street'], `${a.lv.tag}_${T.num}_model`)
  mc.userData.info.choices = { label: 'Light', options: ['Homes for sale', 'Phase II roads', 'Green space'] }
  mc.userData.info.action = { label: 'Show', run: (c: string | null) => `${c ?? 'Homes for sale'}: lit on the model.` }

  // The boardroom: glass to the reception and the suite, a table for ten, the screen on the west wall.
  glazed(a, 'x', BX, BZ, Z1, C, { from: -4.45, to: -3.55, name: `${tag}_boardroom`, label: 'Boardroom', into: -1 })
  glazed(a, 'z', BZ, x0, BX, C)
  blind(a, `${tag}_board_x`, 'x', BX, BZ + 0.05, -4.5, C, -1)
  const TX = -3.7
  const TZ = -5.2
  h.solid(g, racetrack(TX, TZ, 3.0, 1.15, 'z'), y + 0.715, y + 0.75, f.walnut, 0.01)
  h.solid(g, racetrack(TX, TZ, 2.5, 0.36, 'z'), y + 0.75, y + 0.753, f.stoneDark, 0.002)
  for (const v of [TZ - 0.8, TZ + 0.8]) h.span(g, f.bronze, TX - 0.05, TX + 0.05, y, y + 0.715, v - 0.3, v + 0.3)
  for (const v of [-1.0, -0.33, 0.33, 1.0]) {
    confChair(a, g, TX - 0.88, TZ + v, PI / 2, p.leatherBlack)
    confChair(a, g, TX + 0.88, TZ + v, -PI / 2, p.leatherBlack)
  }
  confChair(a, g, TX, TZ - 1.85, 0, p.leatherBlack)
  wallScreen(a, `${tag}_board`, 'z', ZO, TX, -1, 1.66, q.slideArcadia)
  for (const v of [TZ - 0.8, TZ + 0.8]) pendant(a, TX, v, C, 0.95, 0.22)
  h.orchid(g, TX, TZ + 0.2, y + 0.755, 0.5)
  const bd = card(a, box3(TX - 0.6, y, TZ - 1.5, TX + 0.6, y + 0.8, TZ + 1.5), 'Boardroom', where, 'The company\'s boardroom in glass off the reception: a walnut table with a dark stone inlay for nine on black leather, a 75″ screen with the Phase II deck, blinds on the glass for confidential reviews.', ['Seats 9', '75″ screen, room camera'], `${a.lv.tag}_${T.num}_board`)
  bd.userData.info.choices = { label: 'Blinds', options: ['Open', 'Closed for a review'] }
  bd.userData.info.action = { label: 'Set', run: (c: string | null) => (c === 'Closed for a review' ? 'Run the blinds down on the glass with the cord by the door — the room is booked as confidential.' : 'The boardroom stays open to the reception.') }

  // The managing director's glass office in the north corner.
  cabin(a, `${tag}_md`, "Managing director's office", 1.3, x1, -8.7, 'x0', [1.37, 2.2], false)
  rug(a, p.rugDark, 1.6, 4.55, -11.95, -9.1)
  execDesk(a, g, `${tag}_desk`, 3.3, -10.55, -PI / 2, 1.8, 0.85, f.walnut, p.leatherCognac, q.chart)
  execChair(a, g, 4.1, -10.55, -PI / 2, p.leatherBlack)
  for (const v of [-11.0, -10.1]) visitorChair(a, g, 2.45, v, PI / 2, f.boucle)
  lowCupboard(a, g, `${tag}_credenza`, 3.2, REAR + 0.08, 0, 1.8, 0.62, f.walnut, f.stoneDark, 3, 'Credenza')
  smallPlant(a, 2.5, REAR + 0.3, y + 0.62)
  h.books(g, 3.7, REAR + 0.3, y + 0.62, 3)
  artwork(a, p.art[0], 'x', X3, -10.55, 1.7, 0.75, 0.95, -1)
  card(a, box3(2.85, y, -11.45, 3.75, y + 0.8, -9.65), "Managing Director's Desk", where, 'The managing director\'s corner office: a walnut desk with a cognac leather inlay, the project dashboard on the laptop, two bouclé chairs for visitors, a credenza of approvals under the window.', ['1,800 × 850 walnut desk', 'Corner glazing, blinds'], `${a.lv.tag}_${T.num}_desk`)

  // The project bench: six engineers and planners, twin screens of drawings.
  bench(a, g, { x: -2.1, z: -10.1, ry: 0, n: 3, w: 1.5, d: 0.8, top: s.oak, leg: f.bronze, screen: q.feltSage, seat: p.woolCharcoal, shows: [q.cad, q.chart, q.cad, q.sheet, q.cad, q.cad], name: `${tag}_bench`, dual: true })
  card(a, box3(-4.35, y, -10.9, 0.15, y + 1.25, -9.3), 'Project Bench', where, 'Six planners and engineers at oak desks on a bronze frame, a sage felt screen down the spine, twin screens each with the Phase II drawings and the programme.', ['6 × 1,500 mm desks', 'Twin 27″ screens, plotter on the network'], `${a.lv.tag}_${T.num}_bench`)
  // Plan chests and files on the west wall; a phone booth by the boardroom.
  filesAlong(a, `${tag}_files`, x0, -11.95, -9.55, 1, p.gunmetal, 'Files')
  for (const [i, u] of [-4.6, -3.4].entries()) {
    lowCupboard(a, g, `${tag}_plans_${i}`, u, -7.5, PI, 1.15, 0.9, p.gunmetal, f.stoneTop, 2, 'Plan chest')
  }
  h.box(g, 0.84, 0.003, 0.5, a.x.paper, -4.0, y + 0.905, -7.8)
  booth(a, `${tag}_booth`, 0.1, 1.2, -8.55, -7.5, q.feltSage, where)
  tree(a, 0.75, -6.9, 1.6, 83)
}

/* ---------- 204 · Maison Sutra, fashion house ---------- */

export function buildMediumE2(a: FA) {
  const { h, g, f, p, q, s } = a
  const y = a.fl
  const T = a.lv.tenants[3]
  const tag = `a01_${a.lv.tag}_${T.num}`
  const where = `${T.num} · ${T.name}`
  const x0 = X3 + WT / 2
  const x1 = X4 - WT / 2
  const xn = XP - WT / 2
  const C = CEIL.suite
  const outline: Point2[] = [[x0, REAR], [x1, REAR], [x1, ZN - WT / 2], [xn, ZN - WT / 2], [xn, Z1], [x0, Z1]]
  lamp(a, 7.0, y + 2.35, -9.4, 5, 8, '#fff4e6')
  lamp(a, 10.3, y + 2.35, -10.6, 4, 6, '#fff1de')
  lamp(a, 8.1, y + 2.35, -4.5, 5, 7, '#fff1de')
  lamp(a, 9.9, y + 2.35, -7.4, 4, 6, '#fff1de')
  shell(a, {
    key: 'medium_e', tenant: T.name.toUpperCase(), num: T.num, x0, x1, outline, portal: PORTALS.mediumE, door: DOORS.mediumE, walls: p.paintGreige,
    floors: [[p.herringbone, [{ x0: X3, x1: XP, z0: -6.0, z1: ZO }]], [q.oak, [{ x0: X3, x1: X4, z0: REAR, z1: ZN }, { x0: X3, x1: XP, z0: ZN, z1: -6.0 }]]],
    lamps: [],
  })
  paint(a, 'x', x1, REAR, ZN - WT / 2, C, -1, p.paintGreige)
  paint(a, 'z', ZN - WT / 2, xn, x1, C, 1, p.paintGreige)
  paint(a, 'x', xn, ZN - WT / 2, Z1, C, -1, p.paintGreige)
  slot(a, 'z', -10.6, -7.8, 6.8, y + C)
  for (const [u, v] of [[5.6, -4.0], [6.6, -5.3], [10.6, -4.2], [9.6, -5.3]]) downlight(a, u, v, y + C)

  // The showroom: two garment rails, a long mirror, a fitting curtain, a sofa for clients.
  const cloth = [q.swatch[0], q.swatch[3], q.swatch[4], q.swatch[5], q.swatch[2], q.swatch[7], s.fabricRust, s.fabricOat, p.velvetMoss]
  rail(a, g, 'x', 6.1, -5.65, 1.9, cloth, 1)
  rail(a, g, 'z', 10.85, -4.55, 1.8, cloth, 4)
  h.span(g, f.walnut, x0, x0 + 0.04, y, y + 2.2, -5.4, -3.4)
  h.span(g, f.mirror, x0 + 0.04, x0 + 0.05, y + 0.08, y + 2.12, -5.32, -3.48)
  h.cyl(g, 0.42, 0.42, 0.42, f.boucle, 5.9, y + 0.21, -4.35, 32)
  h.cyl(g, 0.43, 0.43, 0.02, f.bronze, 5.9, y + 0.01, -4.35, 32)
  sofa(a, g, 8.7, -5.45, 0, 1.6, f.boucle, f.silkBronze)
  sideTable(a, g, 9.75, -5.5)
  h.orchid(g, 9.75, -5.5, y + 0.52, 0.5)
  onWall(a, q.logoSutra, 'x', XP, -4.4, 1.95, 1.1, 0.34, -1, 0.006)
  const rc = card(a, box3(5.2, y, -5.9, 7.0, y + 1.7, -5.4), 'Showroom', `${where}, Fashion house`, 'The house\'s showroom on the corridor: the new season on two bronze rails, a walnut mirror the height of the wall, a bouclé pouf to sit on. Buyers and brides are seen here by appointment.', ['Atelier, ready-to-wear, bridal', 'By appointment, Tue–Sat'], `${a.lv.tag}_${T.num}_showroom`)
  rc.userData.info.choices = { label: 'Book', options: ['A bridal fitting', 'A buyer\'s preview', 'A made-to-measure consult'] }
  rc.userData.info.action = { label: 'Book', run: (c: string | null) => `${c ?? 'A bridal fitting'} is booked for Saturday at 11:00 — the atelier will message you the day before.` }

  // The atelier behind it: a white cutting table with a roll of calico and the patterns.
  const cx = 7.15
  const cz = -9.3
  h.span(g, q.deskWhite, cx - 0.65, cx + 0.65, y + 0.88, y + 0.92, cz - 1.25, cz + 1.25)
  h.span(g, a.s.oak, cx - 0.6, cx + 0.6, y + 0.12, y + 0.14, cz - 1.2, cz + 1.2)
  for (const u of [cx - 0.6, cx + 0.56]) for (const v of [cz - 1.2, cz + 1.16]) h.span(g, a.s.white, u, u + 0.04, y, y + 0.88, v, v + 0.04)
  bolt(a, g, cx - 0.3, cz, y + 0.92, 1.6, s.fabricOat)
  h.box(g, 0.9, 0.002, 0.6, a.x.paper, cx + 0.2, y + 0.921, cz - 0.6).rotation.y = 0.15
  h.box(g, 0.55, 0.002, 0.4, s.fabricRust, cx + 0.25, y + 0.923, cz + 0.4).rotation.y = -0.25
  h.box(g, 0.02, 0.005, 0.6, f.bronze, cx + 0.45, y + 0.925, cz - 0.1)
  for (const v of [cz - 0.9, cz + 0.9]) pendant(a, cx, v, C, 0.95, 0.2)
  for (const [u, v] of [[cx + 0.85, cz - 0.6], [cx + 0.85, cz + 0.6]]) stool(a, g, u, v, f.boucle, 0.7)
  const ct = card(a, box3(cx - 0.65, y, cz - 1.25, cx + 0.65, y + 0.95, cz + 1.25), 'Cutting Table', where, 'The atelier\'s cutting table: 2.5 m of white top at standing height, a roll of calico and the paper patterns for the bridal lehenga on it, the shears and a bronze rule beside them.', ['2,500 × 1,300 mm, 920 mm high', 'Patterns, toiles, calico'], `${a.lv.tag}_${T.num}_cutting`)
  ct.userData.info.choices = { label: 'Pattern', options: ['Bridal lehenga, size 8', 'Linen jacket, size M', 'Silk shirt, size S'] }
  ct.userData.info.action = { label: 'Lay out', run: (c: string | null) => `${c ?? 'Bridal lehenga, size 8'}: pattern laid on the calico, ready to cut.` }

  // Three designers' desks along the west wall with the season's sketches on their screens.
  bench(a, g, { x: x0, z: -9.3, ry: PI / 2, n: 3, w: 1.3, d: 0.7, single: true, top: a.s.oak, leg: a.s.white, screen: p.paintGreige, seat: f.boucle, shows: [q.garment, q.garment, q.cad], name: `${tag}_design` })
  card(a, box3(x0, y, -11.25, x0 + 0.7, y + 1.2, -7.35), 'Design Desks', where, 'Three designers\' desks on the west wall: oak on white steel, a sketch tablet each, the season\'s flats and colourways on the screens.', ['3 × 1,300 mm desks', 'Pen displays'], `${a.lv.tag}_${T.num}_design`)
  // Dress forms between the table and the office; the fabric library on the north wall.
  for (const [u, v, m] of [[8.35, -7.3, s.fabricOat], [8.9, -6.6, a.x.paper], [9.55, -7.25, s.fabricOat]] as const) dressForm(a, g, u, v, m as Material)
  rail(a, g, 'z', 8.55, -9.8, 1.4, cloth, 7)
  const fz0 = -8.75
  const fz1 = -6.15
  h.span(g, a.s.oak, x1 - 0.5, x1, y, y + 0.02, fz0, fz1)
  for (const v of [fz0, fz1 - 0.03]) h.span(g, a.s.oak, x1 - 0.5, x1, y, y + 2.1, v, v + 0.03)
  for (let k = 0; k < 4; k++) {
    const sy = y + 0.3 + k * 0.48
    h.span(g, a.s.oak, x1 - 0.5, x1, sy - 0.02, sy, fz0 + 0.03, fz1 - 0.03)
    for (let i = 0; i < 4; i++) bolt(a, g, x1 - 0.42 + i * 0.12, (fz0 + fz1) / 2, sy, fz1 - fz0 - 0.2, cloth[(i + k * 3) % cloth.length])
  }
  card(a, box3(x1 - 0.5, y, fz0, x1, y + 2.1, fz1), 'Fabric Library', where, 'Sixteen bolts of the season\'s cloth on oak shelves: handloom cottons, raw silks, linen and velvet, each tagged with its mill and its lot.', ['16 bolts', 'Handloom cotton, silk, linen, velvet'], `${a.lv.tag}_${T.num}_fabric`)

  // The creative director's glass office in the north corner, the moodboard on its wall.
  cabin(a, `${tag}_director`, "Creative director's office", 9.0, x1, -9.1, 'x0', [9.07, 9.92], false)
  execDesk(a, g, `${tag}_desk`, 10.55, -10.75, -PI / 2, 1.5, 0.75, a.s.oak, f.boucle, q.garment)
  execChair(a, g, 11.25, -10.75, -PI / 2, p.leatherCognac)
  for (const v of [-11.2, -10.3]) visitorChair(a, g, 9.75, v, PI / 2, f.boucle)
  onWall(a, q.moodboard, 'z', -9.1, 10.75, 1.5, 1.5, 0.75, 1, 0.012)
  smallPlant(a, 11.3, REAR + 0.25, y + 0.1)
  card(a, box3(10.15, y, -11.5, 10.95, y + 0.8, -10.0), "Creative Director's Desk", where, 'The creative director\'s glass office in the corner: an oak desk with a bouclé inlay, the season\'s line on the laptop, the moodboard of the autumn collection — terracotta, ivory, forest and ink — pinned on its glass for the atelier to see.', ['1,500 × 750 oak desk', 'Moodboard, AW 27'], `${a.lv.tag}_${T.num}_desk`)
  floorLamp(a, g, x0 + 0.3, -3.4, 1.55)
  tree(a, 9.85, -3.45, 1.5, 84)
}
