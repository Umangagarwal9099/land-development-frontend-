import { Group } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { signLine, type LetterTone } from '../../kalakalHotel/ctx'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { extinguisher } from '../../kalakalHospital/ground/front'
import { box3, card, desk, doorway, monitor, onWall, taskChair, toggle, visitorChair } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { DRUM, LIFT, STAIR } from '../plan'
import {
  ARC_OPEN, CEIL, DOORS, EAST, LIFTS, LIFT_LOBBY, LIFT_OPENING, LOUNGE, SEC, SHAFT_A, SHAFT_B, WT, XCE, XG, XJ, XT, ZF, TW,
} from './plan'
import {
  PI, artwork, band, coffeeTable, downlight, facadePane, floorLamp, floorOf, glassScreen, lining, loungeChair, partition, pendant, rug, sideTable, skirt, sofa,
  tree, type GA,
} from './parts'

/*
 * The front band north of the lobby: the visitor lounge along the glass, the security room in
 * the third bay with the speed gates beside it, and behind the gates the office lift lobby: two
 * passenger lifts, the stair to every floor, the tenants' own street door.
 *
 *   lounge      honed cream marble continuing from the lobby; a fluted walnut wall on the tunnel
 *               side carrying the building's digital directory; a sofa group on a wool rug under
 *               a lit coffer; a communal work table with pendants; an acoustic phone booth;
 *   security    a glazed room watching the gates and the street: the CCTV wall, two operator
 *               places, the fire-alarm panel; a blind on the street glass;
 *   gates       three lanes of glass-winged speed gates (one 900 mm wide for wheelchairs and
 *               luggage), opened by tapping a pass at the reader;
 *   lift lobby  backlit onyx on the security room's wall, bronze lift portals, walnut on the
 *               lift core, the stair's fire door.
 */

const BRASS: LetterTone = { face: '#c7a46c', emissive: '#ffcf8a', intensity: 0.32, side: '#8c6c40', weight: 600 }
/** The band's faces: the tunnel side (and the washrooms' wall), the glass, the security room's. */
const ZB = ZF + WT / 2
const ZG = 4.5
/** The speed gates' lanes across the band at the security line, from the washroom wall. */
const CAB = 0.18
const LANES = [0.55, 0.55, 0.9]
const GX0 = XG - 0.7
const GX1 = XG + 0.7

export function buildLounge(a: GA) {
  const { h, g, f, p, s } = a
  const y = a.fl

  /* ---------- floor and ceiling ---------- */
  floorOf(a, f.floor, LOUNGE)
  const [t0, t1] = ARC_OPEN.north
  h.plate(g, band(DRUM.x, DRUM.z, DRUM.r - 0.012, DRUM.r + 0.012, (t0 * PI) / 180, (t1 * PI) / 180, 20), [], y + 0.002, f.brass, true)
  rug(a, p.rug, 3.2, 7.2, 1.15, 4.05)
  const cy = y + CEIL.band
  const sx0 = SEC.x0 - WT / 2
  const outline: Point2[] = [[XCE + WT / 2, ZB], [XG, ZB], [XG, SEC.z0 - 0.02], [sx0, SEC.z0 - 0.02], [sx0, ZG], [XCE + WT / 2, ZG]]
  const coffer: R4 = [3.3, 7.1, 1.25, 3.95]
  h.plate(g, outline, [rectPts(coffer[0], coffer[1], coffer[2], coffer[3])], cy, f.soffitField)
  for (const ring of [rectPts(coffer[0], coffer[1], coffer[2], coffer[3]), rectPts(coffer[0], coffer[1], coffer[2], coffer[3]).reverse()]) h.ribbon(g, ring, cy, cy + 0.28, f.soffit, true)
  h.plate(g, rectPts(coffer[0] - 0.01, coffer[1] + 0.01, coffer[2] - 0.01, coffer[3] + 0.01), [], cy + 0.28, f.soffitField)
  for (const [u0, u1, v0, v1] of [[coffer[0] + 0.05, coffer[1] - 0.05, coffer[2] + 0.04, coffer[2] + 0.06], [coffer[0] + 0.05, coffer[1] - 0.05, coffer[3] - 0.06, coffer[3] - 0.04]])
    h.span(g, a.lit.led, u0, u1, cy + 0.255, cy + 0.265, v0, v1)
  // A light slot along the corridor, downlights over the walls.
  h.span(g, a.lit.led, 0.2, XG - 0.3, cy - 0.004, cy, -0.42, -0.36)
  for (let u = 0.6; u < XG - 0.2; u += 1.6) downlight(a, u, -1.0, cy)
  for (const u of [8.0, 9.0]) downlight(a, u, 3.9, cy)
  for (const [px, pz] of [[8.45, 1.6], [8.45, 2.8]]) pendant(a, px, pz, CEIL.band, 1.1, 0.2)

  /* ---------- the walls ---------- */
  facadePane(a, 2.78 + 0.22, 9.69 - 0.22, 4.53, 0, 3.13)
  lining(a, p.paintGreige, 'z', ZG, 1.58, 3.0, 0, CEIL.band, -1)
  lining(a, f.travertine, 'x', XCE + WT / 2, ZB, 1.14, 0, CEIL.band, 1)
  // The feature wall on the tunnel: fluted walnut between bronze fins.
  const fw0 = XCE + WT / 2
  const fw1 = XT + TW / 2
  h.panel(g, f.fluted(fw1 - fw0), fw0, fw1, y, y + CEIL.band, ZB, ZB + 0.035)
  for (const x of [fw0 + 0.01, 1.4, 3.4, fw1 - 0.01]) h.span(g, f.bronze, x - 0.015, x + 0.015, y, y + CEIL.band, ZB, ZB + 0.05)
  h.span(g, a.lit.led, fw0, fw1, cy - 0.03, cy - 0.015, ZB + 0.04, ZB + 0.06)
  // The washrooms' wall: travertine, the two doors (theirs) left open; art between them.
  const wall = (u0: number, u1: number) => lining(a, f.travertine, 'z', ZB, u0, u1, 0, CEIL.band, 1, 0.02)
  wall(XJ - WT / 2, DOORS.ladies[0] - 0.05)
  wall(DOORS.ladies[1] + 0.05, DOORS.gents[0] - 0.05)
  wall(DOORS.gents[1] + 0.05, XG)
  skirt(a, f.bronze, 'z', ZB + 0.02, XJ - WT / 2, XG, 1, [[DOORS.ladies[0] - 0.05, DOORS.ladies[1] + 0.05], [DOORS.gents[0] - 0.05, DOORS.gents[1] + 0.05]])
  artwork(a, p.art[0], 'z', ZF + 0.02, 8.32, 1.6, 1.4, 1.05, 1)
  // The mouth of the corridor to the business centre: a walnut bulkhead with its name.
  h.span(g, f.walnut, fw1, XJ - WT / 2, y + 2.45, cy, ZB - 0.1, ZB + 0.02)
  h.span(g, f.bronze, fw1, XJ - WT / 2, y + 2.43, y + 2.45, ZB - 0.1, ZB + 0.02)
  const sctx = { k: a.h.k, lighting: a.lighting }
  const bc = signLine(sctx, 'MEETING ROOMS', 0.075, 0.01, BRASS)
  bc.position.set((fw1 + XJ - WT / 2) / 2, y + 2.6, ZB + 0.03)
  g.add(bc)

  /* ---------- the directory ---------- */
  const du = 2.4
  onWall(a, f.bronze, 'z', ZF, du, 1.45, 0.97, 1.62, 1, 0.05)
  onWall(a, p.directory, 'z', ZF, du, 1.45, 0.9, 1.55, 1, 0.06)
  const dir = card(a, box3(du - 0.5, y + 0.6, ZB, du + 0.5, y + 2.3, ZB + 0.12), 'Building Directory', 'Visitor Lounge · Digital directory', 'Every floor and who is on it, kept up to date by the building management office. Pick a tenant to see the way.', ['55″ portrait touch screen', 'Updated from the leasing system'], 'directory')
  dir.userData.info.choices = { label: 'Find', options: ['Business Centre (G)', 'Building Management (G)', 'Café Brew (G)', 'Office suites (1st floor)', 'Company A (3rd floor)', 'Food court (4th floor)'] }
  dir.userData.info.action = {
    label: 'Show me the way',
    run: (c: string | null) => {
      const to = c ?? 'Office suites (1st floor)'
      if (to.includes('(G)')) return to.startsWith('Café') ? 'Café Brew: back through the lobby and the south portal.' : `${to.replace(' (G)', '')}: through the walnut corridor beside the directory, then left.`
      return `${to}: tap your pass at the gates, then lifts 1 or 2 — or the stair beside them.`
    },
  }

  /* ---------- the lounge group ---------- */
  sofa(a, g, 5.2, 1.7, 0, 2.4, f.boucle, f.silkBronze)
  loungeChair(a, g, 4.3, 3.45, PI - 0.3, p.velvetMoss)
  loungeChair(a, g, 6.1, 3.45, PI + 0.3, p.velvetMoss)
  coffeeTable(a, g, 5.2, 2.6, 1.2, 0.7)
  h.tray(g, 5.05, 2.6, y + 0.41, 0.36, 0.24)
  h.books(g, 5.45, 2.55, y + 0.41, 3)
  h.orchid(g, 5.0, 2.6, y + 0.435, 0.8)
  sideTable(a, g, 3.65, 1.7)
  sideTable(a, g, 6.75, 1.7)
  floorLamp(a, g, 3.55, 1.05)
  floorLamp(a, g, 6.85, 1.05)
  a.shade(5.2, 2.6, 1.6, 0.2)
  card(a, box3(3.9, y, 1.2, 6.5, y + 0.9, 2.2), 'Visitor Lounge', 'Ground Floor · Lounge', 'Where visitors wait for their host to come down: a bouclé sofa and two velvet lounge chairs round a honed marble table, on a hand-tufted rug under a lit coffer, with the street beyond the glass.', ['Seats 4, more at the work table', 'Wi-Fi: Terranova-Guest', 'Water and coffee from Café Brew'], 'lounge')

  /* ---------- the work table ---------- */
  const tg = h.at(8.45, 2.2, PI / 2, y)
  g.add(tg)
  h.soft(tg, 2.4, 0.04, 1.0, 0.008, s.oak, 0, 0.74, 0)
  for (const sx of [-0.95, 0.95]) {
    h.box(tg, 0.06, 0.72, 0.7, p.blackSteel, sx, 0.36, 0)
    h.box(tg, 0.06, 0.02, 0.8, p.blackSteel, sx, 0.01, 0)
  }
  h.box(tg, 1.6, 0.02, 0.12, p.blackSteel, 0, 0.765, 0)
  for (const sx of [-0.5, 0, 0.5]) h.box(tg, 0.1, 0.006, 0.05, a.x.blackGlass, sx, 0.778, 0)
  for (const [i, sz] of [-0.75, 0, 0.75].entries()) {
    visitorChair(a, g, 7.82, 2.2 + sz, PI / 2, p.woolCharcoal)
    visitorChair(a, g, 9.08, 2.2 + sz, -PI / 2, p.woolCharcoal)
    if (i !== 1) h.box(g, 0.32, 0.015, 0.22, a.x.blackGlass, 8.2, y + 0.765, 2.2 + sz)
  }
  h.box(g, 0.22, 0.012, 0.3, a.x.paper, 8.75, y + 0.765, 1.55)
  card(a, box3(7.9, y, 0.95, 9.0, y + 0.8, 3.45), 'Work Table', 'Visitor Lounge · Touch-down', 'A 2.4 m oak table for visitors and tenants between meetings: power and USB-C in the brass rail along its spine, task light from the pendants over it.', ['Seats 6', 'Power and USB-C at every place'], 'work_table')

  /* ---------- the phone booth ---------- */
  booth(a, -0.4, 0.75, -1.4, -0.25)

  /* ---------- planting, water, safety ---------- */
  tree(a, 1.95, 3.9, 2.2, 31)
  tree(a, 7.35, 4.05, 1.8, 32)
  const wq = h.at(11.15, ZB + 0.2, 0, y)
  g.add(wq)
  h.box(wq, 0.36, 1.1, 0.34, a.x.steel, 0, 0.55, 0)
  h.box(wq, 0.3, 0.3, 0.02, a.x.blackGlass, 0, 0.85, 0.171)
  h.box(wq, 0.26, 0.02, 0.12, a.x.iron, 0, 0.7, 0.2)
  const wt = toggle(wq, 'a01_water', 'Water dispenser', false, () => {})
  wt.position.set(0, 0.95, 0.2)
  h.box(wt, 0.04, 0.04, 0.06, a.x.chrome, 0, 0, 0).userData.front = true
  const stream = h.cyl(wt, 0.004, 0.006, 0.2, a.x.water, 0, -0.12, 0.02, 8)
  stream.visible = false
  wt.userData.toggle = (on: boolean) => (stream.visible = on)
  card(a, box3(10.95, y, ZB, 11.35, y + 1.1, ZB + 0.4), 'Drinking Water', 'Visitor Lounge', 'Chilled and ambient RO-filtered water, a bottle filler on its face.', ['RO + UV', 'Chilled 8 °C'], 'water')
  extinguisher(a, 'x', XCE + 0.02, 0.6, 1)

  lamp(a, 5.2, y + 2.8, 2.6, 6, 9, '#ffe6c4')
  lamp(a, 8.45, y + 2.6, 2.2, 5, 8, '#ffe6c4')
  lamp(a, 1.6, y + 2.8, 0.2, 5, 9, '#ffe6c4')
}

type R4 = [number, number, number, number]

/** An acoustic phone booth: oak frame, felt walls, a glass door, a stool and a shelf. */
function booth(a: GA, x0: number, x1: number, z0: number, z1: number) {
  const { h, g, p, s } = a
  const y = a.fl
  const H = 2.25
  h.span(g, s.oak, x0, x1, y, y + 0.06, z0, z1)
  h.span(g, s.oak, x0, x1, y + H - 0.08, y + H, z0, z1)
  h.span(g, p.acousticBlue, x0, x1, y + 0.06, y + H - 0.08, z0, z0 + 0.06)
  h.span(g, p.acousticBlue, x0, x0 + 0.06, y + 0.06, y + H - 0.08, z0, z1)
  h.span(g, p.acousticBlue, x1 - 0.06, x1, y + 0.06, y + H - 0.08, z0, z1 - 0.7)
  // Its front: glass with an oak-framed door on the side towards the lounge.
  h.span(g, a.f.clearGlass, x0 + 0.06, x1 - 0.06, y + 0.06, y + H - 0.08, z1 - 0.012, z1)
  for (const u of [x0 + 0.03, x1 - 0.03]) h.span(g, s.oak, u - 0.03, u + 0.03, y + 0.06, y + H - 0.08, z1 - 0.04, z1)
  h.span(g, s.oak, x1 - 0.06, x1, y + 0.06, y + H - 0.08, z1 - 0.7, z1 - 0.64)
  const leaf = new Group()
  leaf.name = 'door_a01_booth'
  leaf.userData.label = 'Phone booth'
  leaf.userData.openAngle = -1.4
  leaf.position.set(x1 - 0.03, y + 0.06, z1 - 0.04)
  g.add(leaf)
  h.box(leaf, 0.02, H - 0.16, 0.58, a.f.clearGlass, 0, (H - 0.14) / 2, -0.3)
  h.box(leaf, 0.04, H - 0.16, 0.04, s.oak, 0, (H - 0.14) / 2, -0.58)
  h.box(leaf, 0.03, 0.3, 0.02, a.f.brass, 0.03, 1.0, -0.5).userData.front = true
  // Inside: a shelf, a stool, a light.
  h.span(g, s.oak, x0 + 0.06, x1 - 0.06, y + 1.02, y + 1.05, z0 + 0.06, z0 + 0.4)
  h.cyl(g, 0.17, 0.17, 0.06, p.woolCamel, (x0 + x1) / 2, y + 0.68, (z0 + z1) / 2 + 0.05, 20)
  h.cyl(g, 0.02, 0.02, 0.62, p.blackSteel, (x0 + x1) / 2, y + 0.33, (z0 + z1) / 2 + 0.05, 8)
  h.span(g, a.lit.led, x0 + 0.2, x1 - 0.2, y + H - 0.09, y + H - 0.08, z0 + 0.2, z1 - 0.2)
  card(a, box3(x0, y, z0, x1, y + H, z1), 'Phone Booth', 'Visitor Lounge · Acoustic pod', 'A one-person booth for a private call between meetings: felt-lined, ventilated and lit when the door closes, a shelf for a laptop.', ['30 dB speech reduction', 'Fan and light on occupancy', 'Power and USB-C'], 'booth')
}

/* ---------- the security room ---------- */

export function buildSecurity(a: GA) {
  const { h, g, p, s, x: m } = a
  const y = a.fl
  const x0 = SEC.x0
  const x1 = XG
  const z0 = SEC.z0
  floorOf(a, p.carpet, { x0, x1, z0, z1: EAST })
  // Glass to the lounge and the gates, a solid wall to the lift lobby.
  glassScreen(a, 'x', x0, z0, ZG, CEIL.band)
  glassScreen(a, 'z', z0, x0, x1, CEIL.band, [DOORS.security[0], DOORS.security[1]])
  partition(a, 'x', x1, z0 - 0.08, EAST, [], p.paintWarm, WT, CEIL.band + 0.02)
  doorway(a, { axis: 'z', at: z0, from: DOORS.security[0], to: DOORS.security[1], into: 1, name: 'a01_security', label: 'Security room', glass: 'full', leaf: p.blackSteel, sign: ['G-SEC', 'Security'] })
  h.plate(g, rectPts(x0, x1, z0, ZG), [], y + CEIL.room, a.s.ceilingTile)
  for (const u of [10.4, 11.6]) h.span(g, a.panel, u - 0.3, u + 0.3, y + CEIL.room - 0.012, y + CEIL.room - 0.002, 2.6, 3.2)
  lamp(a, 11.0, y + 2.5, 2.9, 4.5, 6, '#f6f1ea')
  facadePane(a, x0 + 0.22, x1, 4.53, 0, 3.13)
  // The CCTV wall: four screens on the solid wall, a status bar under them.
  const wx = x1 - WT / 2
  const screens = [p.cctv, p.cctvB, p.cctvB, p.cctv]
  screens.forEach((mat, i) => onWall(a, mat, 'x', x1, 2.35 + (i % 2) * 1.02, 1.45 + Math.floor(i / 2) * 0.6, 1.0, 0.56, -1, 0.04))
  onWall(a, p.blackSteel, 'x', x1, 2.86, 1.75, 2.1, 1.24, -1, 0.03)
  onWall(a, p.bms, 'x', x1, 4.05, 1.5, 0.6, 0.34, -1, 0.04)
  // The fire-alarm panel by the door.
  onWall(a, m.produceRed, 'x', x1, 1.75, 1.45, 0.45, 0.55, -1, 0.1)
  onWall(a, m.blackGlass, 'x', x1, 1.75, 1.55, 0.3, 0.12, -1, 0.105)
  // The operators' desk facing the wall, two places, their screens.
  desk(a, g, 'a01_security', wx - 0.75, 2.95, PI / 2, 2.2, 0.75, s.oak, p.gunmetal)
  for (const [i, dz] of [2.4, 2.95, 3.5].entries()) monitor(a, g, wx - 0.5, dz, y + 0.75, -PI / 2, [p.cctv, p.bms, m.screenPms][i], `a01_security_${i}`)
  for (const dz of [2.45, 3.45]) taskChair(a, g, wx - 1.55, dz, PI / 2, p.leatherBlack)
  for (const dz of [2.1, 3.75]) h.box(g, 0.06, 0.2, 0.04, p.blackSteel, wx - 0.95, y + 0.85, dz)
  // A key cabinet and lockers on the security glass's end.
  h.span(g, p.gunmetal, x0 + 0.1, x0 + 0.5, y, y + 1.9, 3.8, ZG - 0.05)
  // The blind on the street glass, which rolls up.
  const blind = new Group()
  blind.name = 'drawer_a01_security_blind'
  blind.userData.label = 'Blind'
  blind.userData.slide = [0, 1.5, 0]
  g.add(blind)
  h.span(blind, m.blind, x0 + 0.25, x1 - 0.1, y + 1.0, y + CEIL.room - 0.12, 4.42, 4.44)
  h.span(blind, p.blackSteel, x0 + 0.25, x1 - 0.1, y + 0.98, y + 1.02, 4.41, 4.45).userData.front = true
  h.span(g, p.blackSteel, x0 + 0.22, x1 - 0.08, y + CEIL.room - 0.12, y + CEIL.room - 0.02, 4.38, 4.47)
  card(a, box3(wx - 1.2, y, 1.9, wx, y + 1.3, 4.0), 'Security Control', 'Ground Floor · Security (G-SEC)', 'The building\'s command post, staffed round the clock: CCTV from 64 cameras on the wall, the access-control and building-management screens, the fire-alarm panel, radios to the patrols. It sees the gates, the lobby and the street.', ['24 × 7, two operators', '64 cameras, 30 days\' recording', 'Fire alarm and PA from here'], 'security')
}

/* ---------- the speed gates ---------- */

export function buildGates(a: GA) {
  const { h, g, p, x: m } = a
  const y = a.fl
  let z = ZB
  const cabs: number[] = []
  const lanes: [number, number][] = []
  for (const w of LANES) {
    cabs.push(z)
    z += CAB
    lanes.push([z, z + w])
    z += w
  }
  cabs.push(z)
  for (const c of cabs) {
    h.soft(g, GX1 - GX0, 0.96, CAB, 0.02, a.x.steel, (GX0 + GX1) / 2, y + 0.48, c + CAB / 2)
    h.span(g, m.blackGlass, GX0 + 0.02, GX1 - 0.02, y + 0.96, y + 0.985, c + 0.01, c + CAB - 0.01)
    for (const e of [GX0 + 0.12, GX1 - 0.12]) h.span(g, a.lit.led, e - 0.05, e + 0.05, y + 0.9, y + 0.93, c - 0.002, c + CAB + 0.002)
  }
  lanes.forEach(([l0, l1], i) => {
    const half = (l1 - l0) / 2
    const leaves: Group[] = []
    for (const side of [-1, 1] as const) {
      const leaf = new Group()
      leaf.name = `anim_a01_gate_${i}_${side}`
      leaf.position.set(XG, y, side < 0 ? l0 : l1)
      g.add(leaf)
      // Each wing reaches from its cabinet to the lane's middle.
      h.box(leaf, 0.012, 1.1, half - 0.01, p.tinted, 0, 0.5 + 0.55, -side * (half / 2))
      h.box(leaf, 0.02, 0.04, half - 0.01, a.f.brass, 0, 1.6, -side * (half / 2))
      leaves.push(leaf)
    }
    const reader = toggle(g, `a01_gate_${i}`, `Tap pass — gate ${i + 1}`, false, (open) => {
      leaves.forEach((l, k) => (l.rotation.y = open ? (k === 0 ? 1 : -1) * (PI / 2) : 0))
    })
    reader.position.set(GX0 + 0.16, y + 1.0, l0 - CAB / 2)
    h.box(reader, 0.14, 0.012, 0.1, m.blackGlass, 0, 0, 0).userData.front = true
    h.box(reader, 0.03, 0.004, 0.03, p.ledBlue, 0, 0.008, 0)
  })
  card(a, box3(GX0, y, ZB, GX1, y + 1.0, ZB + CAB), 'Speed Gates', 'Ground Floor · Access to the lifts', 'Three lanes of glass-winged speed gates between the lounge and the office lifts. Tenants tap their pass, visitors the QR day pass reception prints; the third lane is 900 mm wide for wheelchairs, prams and deliveries. They open themselves on a fire alarm.', ['3 lanes, one 900 mm', 'Pass, QR and face ID', 'Fail-safe open on alarm'], 'gates')
}

/* ---------- the lift lobby ---------- */

export function buildLiftLobby(a: GA) {
  const { h, g, f, p } = a
  const y = a.fl
  const L = LIFT_LOBBY
  floorOf(a, f.floor, L)
  // An emperador band across the lobby before the lifts.
  h.span(g, f.floorInlay, XG + 0.25, LIFT.x0 - 0.1, y + 0.001, y + 0.0025, ZB + 0.3, ZB + 1.6)
  for (const v of [ZB + 0.3, ZB + 1.6]) h.span(g, f.brass, XG + 0.25, LIFT.x0 - 0.1, y + 0.001, y + 0.003, v - 0.006, v + 0.006)
  const cy = y + CEIL.band
  h.plate(g, rectPts(XG, STAIR.x0, ZB, ZG), [rectPts(13.0, 16.1, -0.2, 3.4)], cy, f.soffitField)
  for (const ring of [rectPts(13.0, 16.1, -0.2, 3.4), rectPts(13.0, 16.1, -0.2, 3.4).reverse()]) h.ribbon(g, ring, cy, cy + 0.25, f.soffit, true)
  h.plate(g, rectPts(12.99, 16.11, -0.21, 3.41), [], cy + 0.25, f.soffitField)
  for (const [u0, u1] of [[13.05, 16.05]]) for (const v of [-0.15, 3.35]) h.span(g, a.lit.led, u0, u1, cy + 0.225, cy + 0.235, v - 0.01, v + 0.01)
  for (const u of [13.475, 15.625]) downlight(a, u, ZB + 0.5, cy)
  lamp(a, 14.55, y + 2.7, 0.2, 6, 8, '#fff0dc')
  lamp(a, 14.55, y + 2.7, 3.0, 5, 8, '#fff0dc')
  facadePane(a, 13.145 + 0.22, LIFT.x0, 4.53, 0, 3.13)

  // The security room's wall to the lobby: backlit onyx in a bronze frame.
  const oz0 = SEC.z0 + 0.25
  const oz1 = ZG - 0.25
  lining(a, f.travertine, 'x', XG + WT / 2, SEC.z0 - 0.08, ZG, 0, CEIL.band, 1, 0.02)
  lining(a, f.bronze, 'x', XG + WT / 2 + 0.02, oz0 - 0.04, oz1 + 0.04, 0.3, 2.84, 1, 0.02)
  lining(a, f.onyx, 'x', XG + WT / 2 + 0.04, oz0, oz1, 0.34, 2.8, 1, 0.006)
  // A bench before it.
  const bg = h.at(XG + 0.55, (oz0 + oz1) / 2, -PI / 2, y)
  g.add(bg)
  h.soft(bg, 1.8, 0.1, 0.45, 0.02, f.stoneTop, 0, 0.42, 0)
  h.soft(bg, 1.7, 0.08, 0.4, 0.03, p.leatherBlack, 0, 0.5, 0)
  for (const sx of [-0.7, 0.7]) h.box(bg, 0.06, 0.37, 0.36, f.bronze, sx, 0.185, 0)

  // The lift wall: travertine, the lifts in bronze portals, walnut between them.
  lining(a, f.travertine, 'z', ZB, XG, LIFTS[0].x - LIFT_OPENING.w / 2 - 0.12, 0, CEIL.band, 1, 0.02)
  lining(a, f.travertine, 'z', ZB, LIFTS[1].x + LIFT_OPENING.w / 2 + 0.12, STAIR.x0, 0, CEIL.band, 1, 0.02)
  const mid0 = LIFTS[0].x + LIFT_OPENING.w / 2 + 0.12
  const mid1 = LIFTS[1].x - LIFT_OPENING.w / 2 - 0.12
  h.panel(g, f.fluted(mid1 - mid0), mid0, mid1, y, y + CEIL.band, ZB, ZB + 0.03)
  // The lift core on the façade, clad in walnut.
  lining(a, f.walnut, 'x', LIFT.x0, LIFT.z0, ZG, 0, CEIL.band, -1, 0.02)
  lining(a, f.walnut, 'z', LIFT.z0, LIFT.x0 - 0.02, STAIR.x0, 0, CEIL.band, -1, 0.02)
  lining(a, f.travertine, 'x', STAIR.x0, ZB, DOORS.stair[0] - 0.06, 0, CEIL.band, -1, 0.02)
  lining(a, f.travertine, 'x', STAIR.x0, DOORS.stair[1] + 0.06, LIFT.z0, 0, CEIL.band, -1, 0.02)
  lining(a, f.travertine, 'x', STAIR.x0, DOORS.stair[0] - 0.06, DOORS.stair[1] + 0.06, 2.3, CEIL.band, -1, 0.02)
  artwork(a, a.p.art[1], 'x', LIFT.x0 - WT / 2 - 0.02, 2.95, 1.6, 0.75, 1.0, -1)
  tree(a, 16.05, 0.95, 2.0, 33)

  buildLifts(a)

  // The stair's fire door in the tower's wall, and the way up.
  const sd = { axis: 'x' as const, at: STAIR.x0 + 0.075, from: DOORS.stair[0], to: DOORS.stair[1], into: 1 as const }
  doorway(a, { ...sd, name: 'a01_stair', label: 'Stair door', glass: 'vision', leaf: f.walnut, sign: ['ST-1', 'Stair · All Floors'] })
  onWall(a, a.s.exitSign, 'x', STAIR.x0 + 0.05, (DOORS.stair[0] + DOORS.stair[1]) / 2, 2.45, 0.36, 0.14, -1, 0.03)
  floorOf(a, a.s.terrazzoDark, { x0: STAIR.x0 + 0.25, x1: STAIR.x1 - 0.25, z0: STAIR.z0 + 0.25, z1: STAIR.z1 - 0.25 })
  lamp(a, 18.6, y + 2.4, 0.2, 2.5, 6, '#fff1dc')
  extinguisher(a, 'x', STAIR.x0 + 0.055, DOORS.stair[1] + 0.55, -1)
  card(a, box3(XG, y, ZB, STAIR.x0, y + 3.0, ZB + 0.2), 'Office Lift Lobby', 'Ground Floor · Lifts 1 & 2', 'Behind the gates: the two passenger lifts to every office floor, the stair beside them, and the tenants\' own street door. Backlit onyx on the security wall, bronze lift portals, walnut on the lift core.', ['2 × 13-person lifts', 'Destination control by pass', 'Stair ST-1 to the roof'], 'lift_lobby')
}

function buildLifts(a: GA) {
  const { h, g, f, p } = a
  const y = a.fl
  const w = LIFT_OPENING.w
  for (const [i, { x: cx }] of LIFTS.entries()) {
    const shaft = i === 0 ? SHAFT_A : SHAFT_B
    // The shaft: a dark pit and walls, the car waiting at the ground.
    floorOf(a, p.concrete, shaft)
    const c0 = ZF - WT / 2 - 0.04
    const c1 = c0 - 1.45
    const x0 = cx - 0.8
    const x1 = cx + 0.8
    h.span(g, f.floorInlay, x0, x1, y - 0.03, y, c1, c0)
    for (const [u0, u1] of [[x0 - 0.03, x0], [x1, x1 + 0.03]]) h.span(g, f.walnut, u0, u1, y, y + 2.45, c1, c0)
    h.span(g, f.walnut, x0, x1, y, y + 2.45, c1 - 0.03, c1)
    h.span(g, f.mirror, x0 + 0.2, x1 - 0.2, y + 0.95, y + 2.2, c1, c1 + 0.005)
    h.span(g, f.brass, x0 + 0.08, x1 - 0.08, y + 0.9, y + 0.935, c1 + 0.04, c1 + 0.075)
    h.span(g, a.s.ceilingPlain, x0 - 0.03, x1 + 0.03, y + 2.45, y + 2.48, c1 - 0.03, c0)
    h.span(g, a.lit.led, x0 + 0.2, x1 - 0.2, y + 2.444, y + 2.45, c1 + 0.2, c0 - 0.2)
    h.span(g, p.blackSteel, x1 - 0.005, x1, y + 0.9, y + 1.5, c0 - 0.45, c0 - 0.2)
    // The landing: bronze portal, the indicator over it, the two leaves.
    const zf = ZB
    for (const sx of [-1, 1]) h.span(g, f.bronze, cx + sx * (w / 2) - (sx > 0 ? 0 : 0.12), cx + sx * (w / 2) + (sx > 0 ? 0.12 : 0), y, y + LIFT_OPENING.h + 0.12, zf, zf + 0.04)
    h.span(g, f.bronze, cx - w / 2 - 0.12, cx + w / 2 + 0.12, y + LIFT_OPENING.h, y + LIFT_OPENING.h + 0.12, zf, zf + 0.04)
    h.span(g, a.x.blackGlass, cx - 0.22, cx + 0.22, y + 2.55, y + 2.72, zf, zf + 0.025)
    h.span(g, p.liftG, cx - 0.08, cx + 0.08, y + 2.58, y + 2.69, zf + 0.025, zf + 0.028)
    const leaves: Group[] = []
    for (const sx of [-1, 1]) {
      const leaf = new Group()
      leaf.name = `anim_a01_lift_${i}_${sx}`
      leaf.position.set(cx + sx * (w / 4), y, ZF + 0.02)
      g.add(leaf)
      h.box(leaf, w / 2 - 0.005, LIFT_OPENING.h - 0.01, 0.03, f.brass, 0, (LIFT_OPENING.h - 0.01) / 2, 0)
      leaves.push(leaf)
    }
    // The call button on the walnut between the lifts.
    const bx = i === 0 ? cx + w / 2 + 0.3 : cx - w / 2 - 0.3
    const btn = toggle(g, `a01_lift_${i}`, `Call Lift ${i + 1}`, false, (open) => {
      leaves.forEach((l, k) => (l.position.x = cx + (k === 0 ? -1 : 1) * (w / 4 + (open ? w / 2 - 0.05 : 0))))
    })
    btn.position.set(bx, y + 1.1, zf + 0.04)
    h.box(btn, 0.09, 0.2, 0.014, f.brass, 0, 0, 0)
    h.box(btn, 0.035, 0.035, 0.012, a.x.indicator, 0, 0.035, 0.006).userData.front = true
    h.box(btn, 0.035, 0.035, 0.012, a.x.plasticLight, 0, -0.035, 0.006)
    const car = card(a, box3(x0, y, c1, x1, y + 2.45, c0), `Lift ${i + 1}`, 'Office Lift Lobby · Passenger lift', 'A 13-person machine-room-less lift with a walnut car, a bronze mirror and handrail, serving the ground floor to the fourth. Destination control: tap your pass at the gates and it is called to your floor.', ['13 persons / 1,000 kg', '1.75 m/s', 'G · 1 · 2 · 3 · 4 · Roof'], `lift_${i}`)
    car.userData.info.choices = { label: 'Floor', options: ['1st floor', '2nd floor', '3rd floor', '4th floor'] }
    car.userData.info.action = { label: 'Go', run: (c: string | null) => `Lift ${i + 1} to the ${c ?? '1st floor'}: the upper floors are planned and not yet fitted out.` }
  }
}
