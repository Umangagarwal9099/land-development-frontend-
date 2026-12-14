import { Group } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { box3, cabinetDoor, card, desk, doorway, monitor, onWall, switchBy, taskChair, toggle } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import {
  AHU, CORE, DOORS, ELECTRICAL, GOODS, IT, JANITOR, PARKING, REAR, SERVICE_LOBBY, STORE, TUNNEL, TW, WASTE, WT, XJ, XT, ZK0, ZS, ZT, type R,
} from './plan'
import { PI, floorOf, type GA } from './parts'

/*
 * The back of house, along the rear wall: the service lobby from the rear corridor to goods-in,
 * the air-handling unit behind the rear louvre, the janitor's room, the LT electrical room behind
 * the second louvre, the IT and comms room, and behind the ramp tunnel the goods-in and mail room,
 * the facility store, the waste room behind its shutter, and the car park's control room at the
 * exit portal. Sealed epoxy floors, painted block walls, exposed services, real equipment with
 * doors that open and switches that work.
 */


type Side = 'x0' | 'x1' | 'z0' | 'z1'
type Gap = [side: Side, from: number, to: number]

/**
 * A back-of-house room's shell: floor, battens, painted block on its walls (the doorways in
 * `gaps` left open, a side in `open` left bare); returns its inner box.
 */
function shell(a: GA, r: R, lights: [number, number][], ceiling = 2.85, gaps: Gap[] = [], open: Side[] = [], floor = a.p.epoxy) {
  const { h, g, p } = a
  const y = a.fl
  const x0 = r.x0 + (r.x0 === XT ? TW / 2 : WT / 2)
  const x1 = r.x1 - (r.x1 === XT ? TW / 2 : WT / 2)
  const z0 = r.z0 === REAR ? REAR : r.z0 + WT / 2
  const z1 = r.z1 === ZS ? ZS - TW / 2 : r.z1 - WT / 2
  floorOf(a, floor, r)
  h.plate(g, rectPts(x0, x1, z0, z1), [], y + ceiling + 0.3, p.concrete)
  for (const [lx, lz] of lights) {
    h.span(g, a.s.white, lx - 0.6, lx + 0.6, y + ceiling, y + ceiling + 0.05, lz - 0.06, lz + 0.06)
    h.span(g, a.panel, lx - 0.58, lx + 0.58, y + ceiling - 0.004, y + ceiling, lz - 0.04, lz + 0.04)
    for (const sx of [-0.4, 0.4]) h.cyl(g, 0.004, 0.004, 0.3, a.s.charcoal, lx + sx, y + ceiling + 0.2, lz, 4)
  }
  if (lights.length) lamp(a, lights[0][0], y + ceiling - 0.2, lights[0][1], 3, 6, '#f4f6ff')
  const T = 0.01
  const sides: [Side, number, number, number, number][] = [
    ['x0', x0, x0 + T, z0, z1],
    ['x1', x1 - T, x1, z0, z1],
    ['z0', x0, x1, z0, z0 + T],
    ['z1', x0, x1, z1 - T, z1],
  ]
  for (const [side, a0, a1, b0, b1] of sides) {
    if (open.includes(side)) continue
    const along = side[0] === 'x' ? [b0, b1] : [a0, a1]
    const piece = (u0: number, u1: number, v0: number, v1: number, mat = p.block) => {
      if (u1 - u0 < 0.01) return
      if (side[0] === 'x') h.span(g, mat, a0, a1, y + v0, y + v1, u0, u1)
      else h.span(g, mat, u0, u1, y + v0, y + v1, b0, b1)
    }
    let u = along[0]
    const cuts = gaps.filter((q) => q[0] === side).map((q) => [q[1] - 0.06, q[2] + 0.06]).sort((q, w) => q[0] - w[0])
    for (const [c0, c1] of cuts) {
      piece(u, c0, 0.1, ceiling + 0.3)
      piece(u, c0, 0, 0.1, p.paintInk)
      piece(c0, c1, 2.3, ceiling + 0.3)
      u = c1
    }
    piece(u, along[1], 0.1, ceiling + 0.3)
    piece(u, along[1], 0, 0.1, p.paintInk)
  }
  return { x0, x1, z0, z1 }
}

/** A door from the rear corridor (in the ZK0 wall, opening into the room behind it). */
function corridorDoor(a: GA, key: string, label: string, door: [number, number], sign: [string, string], leaf = a.p.gunmetal) {
  const d = { axis: 'z' as const, at: ZK0, from: door[0], to: door[1], into: -1 as const }
  doorway(a, { ...d, name: `a01_${key}`, label, glass: 'none', leaf, sign })
  switchBy(a, d, 'Lights')
}

/** A roller shutter on the rear wall seen from inside: its slats, guides, the drum box; it rolls up. */
function shutter(a: GA, key: string, x0: number, x1: number) {
  const { h, g, p, x: m } = a
  const y = a.fl
  const z = REAR + 0.03
  for (const u of [x0 - 0.05, x1]) h.span(g, m.galvanised, u, u + 0.05, y, y + 2.95, REAR, REAR + 0.1)
  h.span(g, m.galvanised, x0 - 0.1, x1 + 0.1, y + 2.95, y + 3.3, REAR, REAR + 0.4)
  const s = new Group()
  s.name = `drawer_a01_${key}_shutter`
  s.userData.label = 'Roller shutter'
  s.userData.slide = [0, 2.2, 0]
  g.add(s)
  for (let v = 0.05; v < 2.93; v += 0.08) h.span(s, m.galvanised, x0, x1, y + v, y + v + 0.07, z, z + 0.012)
  h.span(s, p.blackSteel, x0, x1, y, y + 0.06, z, z + 0.03).userData.front = true
}

/* ---------- the service lobby, the AHU, the janitor ---------- */

export function buildPlant(a: GA) {
  const { h, g, p, x: m, s } = a
  const y = a.fl

  // The service lobby: from the rear corridor to goods-in.
  const sl = shell(a, SERVICE_LOBBY, [[(SERVICE_LOBBY.x0 + SERVICE_LOBBY.x1) / 2 + 0.05, -11.1]], 2.5, [['x0', ...DOORS.service]], ['z1'], a.s.porcelain)
  const gd = { axis: 'x' as const, at: XT, from: DOORS.service[0], to: DOORS.service[1], into: -1 as const }
  doorway(a, { ...gd, name: 'a01_goods_in', label: 'Goods-in door', glass: 'vision', leaf: p.gunmetal, sign: ['G-GI', 'Goods-in · Mail'] })
  h.span(g, m.steel, sl.x0 + 0.01, sl.x0 + 0.03, y + 0.1, y + 1.2, -11.9, -10.0)
  onWall(a, a.s.notices, 'x', XJ, -10.9, 1.5, 0.8, 0.6, -1, 0.01)

  // The AHU: a double-skin unit drawing through the louvre, its duct rising to the ceiling void.
  const ahu = shell(a, AHU, [[7.6, -10.6]], 2.85, [['z1', ...DOORS.ahu]])
  corridorDoor(a, 'ahu', 'AHU room', DOORS.ahu, ['G-AHU', 'AHU Room'])
  const ux0 = 6.25
  const ux1 = 8.85
  const uz0 = REAR + 0.15
  const uz1 = REAR + 1.4
  h.span(g, s.panelGrey, ux0, ux1, y + 0.15, y + 2.0, uz0, uz1)
  h.span(g, s.charcoal, ux0 - 0.02, ux1 + 0.02, y, y + 0.15, uz0, uz1)
  for (let i = 1; i < 4; i++) h.span(g, s.charcoal, ux0 + i * 0.65 - 0.006, ux0 + i * 0.65 + 0.006, y + 0.15, y + 2.0, uz1, uz1 + 0.006)
  for (let i = 0; i < 4; i++) h.span(g, m.steel, ux0 + i * 0.65 + 0.5, ux0 + i * 0.65 + 0.53, y + 0.9, y + 1.2, uz1 + 0.006, uz1 + 0.03)
  // The fresh-air plenum on the louvre, the supply duct up and out through the wall.
  h.span(g, m.galvanised, 6.2, 8.2, y + 1.2, y + 2.9, REAR, uz0)
  h.span(g, m.galvanised, 7.3, 8.3, y + 2.0, y + 2.9, uz0 + 0.3, uz1 - 0.2)
  h.span(g, m.galvanised, 7.3, 8.3, y + 2.3, y + 2.9, uz1 - 0.2, ZK0 - WT / 2)
  h.span(g, s.cableTray, ahu.x0 + 0.1, ahu.x1 - 0.1, y + 2.7, y + 2.76, ahu.z1 - 0.35, ahu.z1 - 0.1)
  const leds: Group = new Group()
  g.add(leds)
  const run = h.span(leds, p.ledBlue, ux1 - 0.3, ux1 - 0.2, y + 1.7, y + 1.75, uz1, uz1 + 0.008)
  const fan = toggle(g, 'a01_ahu', 'Air-handling unit', true, (on) => (run.visible = on))
  fan.position.set(ux1 - 0.4, y + 1.72, uz1 + 0.01)
  h.box(fan, 0.12, 0.08, 0.02, m.blackGlass, 0, 0, 0).userData.front = true
  cabinetDoor(a, g, 'a01_ahu_access', 'Filter access door', [ux0 + 0.02, y + 0.2, uz1 + 0.002], [1, 0], [0, 1], 0.6, 1.7, s.panelGrey)
  card(a, box3(ux0, y, uz0, ux1, y + 2.0, uz1), 'Air-Handling Unit', 'AHU Room (G-AHU)', 'The ground floor\'s air: fresh air in through the rear louvre, filtered (MERV 14), cooled by the chilled-water coil and heat-recovered from the exhaust, then ducted to the lobby, the café and the business centre. Its switch runs it; the filters are behind the first door.', ['12,000 m³/h', 'MERV 14 + UV-C', 'EC fans, heat recovery'], 'ahu')

  // The janitor's room: a mop sink, a cleaning trolley, shelves of supplies.
  const jn = shell(a, JANITOR, [[9.9, -11.0]], 2.85, [['z1', ...DOORS.janitor]])
  corridorDoor(a, 'janitor', 'Janitor room', DOORS.janitor, ['G-JR', 'Janitor'])
  h.span(g, m.steel, jn.x0 + 0.05, jn.x0 + 0.7, y, y + 0.35, jn.z0 + 0.01, jn.z0 + 0.55)
  h.span(g, m.iron, jn.x0 + 0.1, jn.x0 + 0.65, y + 0.3, y + 0.352, jn.z0 + 0.06, jn.z0 + 0.5)
  const jt = toggle(g, 'a01_janitor_tap', 'Tap', false, () => {})
  jt.position.set(jn.x0 + 0.38, y + 0.95, jn.z0 + 0.06)
  h.box(jt, 0.05, 0.05, 0.14, m.chrome, 0, 0, 0.06).userData.front = true
  const js = h.cyl(jt, 0.006, 0.008, 0.55, m.water, 0, -0.3, 0.12, 8)
  js.visible = false
  jt.userData.toggle = (on: boolean) => (js.visible = on)
  for (let i = 0; i < 4; i++) {
    const sy = y + 0.5 + i * 0.45
    h.span(g, m.galvanised, jn.x1 - 0.45, jn.x1 - 0.01, sy, sy + 0.02, jn.z0 + 0.1, jn.z1 - 0.3)
    for (let j = 0; j < 4; j++) h.box(g, 0.25, 0.28, 0.16, [m.polyBlue, m.polyWhite, m.polyGreen, p.yellow][(i + j) % 4], jn.x1 - 0.24, sy + 0.16, jn.z0 + 0.3 + j * 0.35)
  }
  const trolley = h.at(jn.x0 + 0.45, -10.7, 0, y)
  g.add(trolley)
  h.box(trolley, 0.5, 0.06, 0.9, p.yellow, 0, 0.12, 0)
  h.box(trolley, 0.45, 0.4, 0.3, m.polyBlue, 0, 0.36, -0.25)
  h.box(trolley, 0.45, 0.35, 0.3, m.polyGrey, 0, 0.33, 0.2)
  h.cyl(trolley, 0.012, 0.012, 1.1, m.steel, 0.15, 0.7, 0.3, 6)
  card(a, box3(jn.x0, y, jn.z0, jn.x1, y + 2.0, jn.z1), 'Janitor Room', 'Ground Floor (G-JR)', 'The housekeeping team\'s base for the ground floor: a stainless mop sink with hot and cold water, the cleaning trolley, colour-coded supplies, a dosing station for the chemicals.', ['Mop sink, hot and cold', 'Colour-coded cleaning'], 'janitor')
}

/* ---------- the electrical and IT rooms ---------- */

export function buildElectrical(a: GA) {
  const { h, g, s, x: m } = a
  const y = a.fl
  const el = shell(a, ELECTRICAL, [[12.4, -11.2]], 3.0, [['z1', ...DOORS.electrical]])
  corridorDoor(a, 'electrical', 'Electrical room', DOORS.electrical, ['G-ER', 'Electrical'], s.panelGrey)
  // The LT panel along the rear wall, five sections; the main incomer's door opens.
  const pz = el.z0 + 0.6
  for (let i = 0; i < 5; i++) {
    const px0 = el.x0 + 0.15 + i * 0.62
    h.span(g, s.panelGrey, px0, px0 + 0.61, y + 0.1, y + 2.2, el.z0 + 0.01, pz)
    h.span(g, s.charcoal, px0, px0 + 0.61, y, y + 0.1, el.z0 + 0.01, pz - 0.005)
    for (let k = 0; k < 4; k++) h.span(g, s.charcoal, px0 + 0.04, px0 + 0.57, y + 0.4 + k * 0.45, y + 0.41 + k * 0.45, pz, pz + 0.004)
    h.span(g, i === 0 ? s.redGlow : s.greenGlow, px0 + 0.08, px0 + 0.14, y + 1.95, y + 1.98, pz, pz + 0.006)
    if (i === 2) cabinetDoor(a, g, 'a01_electrical_main', 'Main incomer door', [px0 + 0.02, y + 0.9, pz + 0.003], [1, 0], [0, 1], 0.57, 0.8, s.panelGrey)
  }
  h.span(g, m.rubber, el.x0 + 0.1, el.x0 + 3.25, y, y + 0.012, pz + 0.05, pz + 1.05)
  h.span(g, s.cableTray, el.x0 + 0.1, el.x1 - 0.1, y + 2.6, y + 2.68, el.z0 + 0.1, el.z0 + 0.5)
  h.span(g, s.panelGrey, el.x1 - 0.22, el.x1 - 0.01, y + 1.0, y + 1.9, -10.9, -10.2)
  h.span(g, s.charcoal, el.x0 + 0.02, el.x0 + 0.72, y, y + 1.2, -10.9, -10.25)
  onWall(a, a.s.exitSign, 'z', ZK0, 13.45, 2.45, 0.36, 0.13, -1, 0.02)
  card(a, box3(el.x0 + 0.15, y, el.z0, el.x0 + 3.25, y + 2.2, pz), 'LT Panel', 'Electrical Room (G-ER)', 'The building\'s low-tension switchboard: the incomer from the substation in the yard, the automatic changeover to the generators, and feeders to every floor, the lifts, the HVAC and the car park; the UPS for security and IT beside it. Locked; for the electrical engineer only.', ['1,600 A incomer', 'Auto changeover to DG 2 × 500 kVA', 'UPS 2 × 40 kVA'], 'lt_panel')
}

export function buildIT(a: GA) {
  const { h, g, p, s, x: m } = a
  const y = a.fl
  const it = shell(a, IT, [[15.4, -11.0]], 3.0, [['z1', ...DOORS.it]])
  corridorDoor(a, 'it', 'IT and comms room', DOORS.it, ['G-IT', 'IT · Comms'], s.panelGrey)
  // Two racks on the rear wall, their glass doors open; blinking ports.
  for (let i = 0; i < 2; i++) {
    const rx0 = it.x0 + 0.2 + i * 0.68
    const rz1 = it.z0 + 1.08
    h.span(g, p.rackBlack, rx0, rx0 + 0.6, y, y + 2.0, it.z0 + 0.02, rz1)
    for (let u = 0; u < 14; u++) {
      const uy = y + 0.15 + u * 0.12
      h.span(g, m.steelDark, rx0 + 0.04, rx0 + 0.56, uy, uy + 0.085, rz1 - 0.04, rz1 - 0.01)
      for (let k = 0; k < 6; k++) h.span(g, (u + k + i) % 5 === 0 ? p.ledAmber : p.ledBlue, rx0 + 0.07 + k * 0.08, rx0 + 0.085 + k * 0.08, uy + 0.03, uy + 0.045, rz1 - 0.012, rz1 - 0.006)
    }
    cabinetDoor(a, g, `a01_it_rack_${i}`, 'Rack door', [rx0 + 0.005, y + 0.02, rz1 + 0.004], [1, 0], [0, 1], 0.59, 1.96, p.tinted)
  }
  // The in-row cooler and the gas suppression cylinder, the cable ladder over.
  h.span(g, s.panelGrey, it.x0 + 1.6, it.x0 + 1.9, y, y + 2.0, it.z0 + 0.02, it.z0 + 1.08)
  h.cyl(g, 0.18, 0.18, 1.5, m.produceRed, it.x1 - 0.25, y + 0.75, it.z0 + 0.3, 20)
  h.span(g, s.cableTray, it.x0 + 0.1, it.x1 - 0.1, y + 2.15, y + 2.2, it.z0 + 0.4, it.z0 + 0.7)
  card(a, box3(it.x0 + 0.2, y, it.z0, it.x0 + 1.9, y + 2.0, it.z0 + 1.1), 'Comms Racks', 'IT · Comms Room (G-IT)', 'The building\'s core network: two service providers\' fibre in, the core switches, Wi-Fi controllers, the CCTV recorders and the access-control server, on UPS, cooled in-row and protected by an inert-gas system.', ['2 × 42U racks', 'Dual fibre, two providers', 'Inert-gas suppression'], 'it_racks')
}

/* ---------- behind the tunnel ---------- */

export function buildGoods(a: GA) {
  const { h, g, p, s, x: m } = a
  const y = a.fl
  const gi = shell(a, GOODS, [[-1.8, -10.9], [2.2, -10.9]], 3.0, [['x1', ...DOORS.service], ['x0', ...DOORS.store]])
  shutter(a, 'goods', -3.3, -0.3)
  const st = { axis: 'x' as const, at: GOODS.x0, from: DOORS.store[0], to: DOORS.store[1], into: -1 as const }
  doorway(a, { ...st, name: 'a01_store', label: 'Facility store', glass: 'none', leaf: p.gunmetal, sign: ['G-FS', 'Facility Store'] })
  // The mail room: pigeonholes for the tenants on the tunnel wall, a parcel shelf, the desk.
  const pz = gi.z1 - 0.01
  h.span(g, s.oak, 0.6, 3.6, y + 0.9, y + 2.2, pz - 0.35, pz)
  for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) h.span(g, s.charcoal, 0.62 + i * 0.3, 0.88 + i * 0.3, y + 0.94 + j * 0.31, y + 1.2 + j * 0.31, pz - 0.351, pz - 0.34)
  for (let i = 0; i < 3; i++) {
    const sy = y + 0.15 + i * 0.5
    h.span(g, m.galvanised, -2.9, 0.2, sy, sy + 0.02, pz - 0.5, pz)
    for (let j = 0; j < 7; j++) h.box(g, 0.3 + ((i + j) % 3) * 0.08, 0.2 + ((j * 7) % 3) * 0.06, 0.32, m.cardboard, -2.7 + j * 0.42, sy + 0.12, pz - 0.25)
  }
  desk(a, g, 'a01_mailroom', 2.6, -11.3, PI, 1.4, 0.7, s.oak)
  monitor(a, g, 2.6, -11.45, y + 0.75, 0, a.x.screenPms, 'a01_mailroom')
  taskChair(a, g, 2.6, -10.75, PI, p.woolCharcoal)
  h.box(g, 0.35, 0.1, 0.35, m.steel, 2.0, y + 0.8, -11.35)
  // A pallet truck and two roll cages by the shutter.
  const pt = h.at(-1.5, -11.2, 0.2, y)
  g.add(pt)
  for (const sx of [-0.18, 0.18]) h.box(pt, 0.16, 0.08, 1.15, p.yellow, sx, 0.06, 0.2)
  h.box(pt, 0.55, 0.5, 0.2, p.yellow, 0, 0.3, -0.42)
  h.cyl(pt, 0.015, 0.015, 1.1, p.blackSteel, 0, 0.9, -0.62, 6).rotation.x = -0.3
  for (const cx of [-2.6, -2.0]) {
    const cg = h.at(cx, -11.5, 0, y)
    g.add(cg)
    for (const [sx, sz] of [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]]) h.box(cg, 0.03, 1.7, 0.03, m.galvanised, sx, 0.9, sz)
    for (const v of [0.2, 0.9, 1.75]) {
      h.box(cg, 0.72, 0.02, 0.02, m.galvanised, 0, v, -0.3)
      h.box(cg, 0.72, 0.02, 0.02, m.galvanised, 0, v, 0.3)
    }
    h.box(cg, 0.6, 0.45, 0.45, m.cardboard, 0, 0.45, 0)
  }
  card(a, box3(0.6, y, pz - 0.36, 3.6, y + 2.2, pz), 'Mail Room', 'Goods-in (G-GI)', 'Deliveries for the whole building come in through the rear shutter: couriers sign here, parcels are logged and put in the tenants\' pigeonholes or on the shelves for collection, and large deliveries go up in the lifts outside office hours.', ['40 tenant pigeonholes', 'Parcel log with SMS to the tenant', 'Deliveries 7:00–10:00, 18:00–22:00'], 'mailroom')
}

export function buildStoreAndWaste(a: GA) {
  const { h, g, p, s, x: m } = a
  const y = a.fl
  // The facility store: heavy shelving of spares and furniture.
  const fs = shell(a, STORE, [[-5.9, -10.9]], 3.0, [['x1', ...DOORS.store], ['x0', ...DOORS.waste]])
  const wd = { axis: 'x' as const, at: STORE.x0, from: DOORS.waste[0], to: DOORS.waste[1], into: -1 as const }
  doorway(a, { ...wd, name: 'a01_waste', label: 'Waste room', glass: 'none', leaf: p.gunmetal, sign: ['G-WR', 'Waste'] })
  switchBy(a, { axis: 'x', at: GOODS.x0, from: DOORS.store[0], to: DOORS.store[1], into: -1 }, 'Lights')
  for (const z0 of [fs.z0 + 0.02, fs.z1 - 0.62])
    for (let i = 0; i < 5; i++) {
      const sy = y + 0.1 + i * 0.5
      h.span(g, m.galvanised, -7.9, -4.0, sy, sy + 0.025, z0, z0 + 0.6)
      for (let j = 0; j < 9; j++) if ((i * 3 + j) % 4) h.box(g, 0.36, 0.3, 0.45, [m.cardboard, m.polyGrey, m.cardboard, m.polyBlue][(i + j) % 4], -7.7 + j * 0.42, sy + 0.17, z0 + 0.3)
    }
  for (const u of [-7.9, -5.95, -4.0]) for (const z0 of [fs.z0 + 0.02, fs.z1 - 0.62]) h.span(g, m.galvanised, u - 0.02, u + 0.02, y, y + 2.5, z0, z0 + 0.6)
  card(a, box3(-7.9, y, fs.z0, -4.0, y + 2.5, fs.z0 + 0.62), 'Facility Store', 'Ground Floor (G-FS)', 'Spares for the building: lamps and drivers, ceiling tiles, filters, sanitaryware fittings, paint in the building\'s colours, spare chairs and event furniture for the lobby.', ['Racking, 2.5 m', 'Stock tracked by the BMO'], 'store')

  // The waste room: bins by stream behind the rear shutter, a hose and drain.
  const wr = shell(a, WASTE, [[-9.9, -10.9]], 3.0, [['x1', ...DOORS.waste]])
  shutter(a, 'waste', -11.3, -8.3)
  const bins: [number, typeof m.polyBlue][] = [[-11.0, p.binGreen], [-10.1, p.binBlue], [-9.2, p.binGrey]]
  for (const [bx, mat] of bins) {
    h.soft(g, 0.8, 1.1, 1.0, 0.04, mat, bx, y + 0.65, wr.z1 - 0.65)
    const lid = new Group()
    lid.name = `door_a01_bin_${bx}`
    lid.userData.label = 'Bin lid'
    lid.userData.verbs = ['Lift', 'Lower']
    lid.userData.axis = 'x'
    lid.userData.openAngle = 1.4
    lid.position.set(bx, y + 1.22, wr.z1 - 0.15)
    g.add(lid)
    h.box(lid, 0.84, 0.04, 1.02, mat, 0, 0, -0.5).userData.front = true
    for (const sx of [-0.3, 0.3]) h.cyl(g, 0.08, 0.08, 0.05, s.charcoal, bx + sx, y + 0.08, wr.z1 - 0.3, 14).rotation.z = PI / 2
  }
  h.cyl(g, 0.2, 0.2, 0.12, a.s.charcoal, wr.x0 + 0.3, y + 1.2, wr.z0 + 0.15, 20).rotation.x = PI / 2
  h.span(g, m.iron, -10.4, -9.6, y, y + 0.004, -11.6, -11.4)
  card(a, box3(-11.4, y, wr.z1 - 1.15, -8.8, y + 1.3, wr.z1 - 0.1), 'Waste Room', 'Ground Floor (G-WR)', 'The building\'s waste, sorted at source: green for wet waste to the composter, blue for dry recyclables, grey for the rest. Collected through the rear shutter every night; washed down daily.', ['3 × 1,100 L bins', 'Wet · dry · reject', 'Collected nightly'], 'waste')
}

export function buildParking(a: GA) {
  const { h, g, p, s } = a
  const y = a.fl
  const pk = shell(a, PARKING, [[-15.0, -10.9]], 3.0, [['z1', ...DOORS.parking]])
  const d = { axis: 'z' as const, at: ZS, from: DOORS.parking[0], to: DOORS.parking[1], into: -1 as const }
  doorway(a, { ...d, name: 'a01_parking', label: 'Parking control', glass: 'vision', leaf: p.gunmetal, sign: ['G-PC', 'Parking Control'] })
  switchBy(a, d, 'Lights')
  // The control desk on the rear wall: the barrier and ANPR screens, the pay station's server.
  desk(a, g, 'a01_parking', -14.6, pk.z0 + 0.45, 0, 2.4, 0.75, s.oak, p.gunmetal)
  for (const [i, dx] of [-0.8, 0, 0.8].entries()) monitor(a, g, -14.6 + dx, pk.z0 + 0.28, y + 0.75, 0, [p.cctv, p.cctvB, a.x.screenPms][i], `a01_parking_${i}`)
  taskChair(a, g, -14.6, pk.z0 + 1.1, PI, p.woolCharcoal)
  h.span(g, p.rackBlack, pk.x1 - 0.65, pk.x1 - 0.05, y, y + 1.4, pk.z0 + 0.02, pk.z0 + 0.62)
  h.span(g, p.gunmetal, pk.x0 + 0.05, pk.x0 + 0.6, y, y + 1.0, pk.z0 + 0.05, pk.z0 + 0.6)
  cabinetDoor(a, g, 'a01_parking_safe', 'Cash safe', [pk.x0 + 0.06, y + 0.06, pk.z0 + 0.602], [1, 0], [0, 1], 0.52, 0.88, p.gunmetal)
  // Lockers and a coat rail on the tunnel wall.
  for (let i = 0; i < 4; i++) cabinetDoor(a, g, `a01_parking_locker_${i}`, 'Locker', [-13.6 + i * 0.42, y + 0.1, pk.z1 - 0.52], [1, 0], [0, -1], 0.4, 1.8, s.laminateNavy)
  h.span(g, s.laminateNavy, -13.6, -11.9, y + 0.1, y + 1.95, pk.z1 - 0.5, pk.z1 - 0.01)
  card(a, box3(-15.8, y, pk.z0, -13.4, y + 1.2, pk.z0 + 0.9), 'Parking Control', 'Ground Floor (G-PC)', 'The car park\'s control room at the exit portal: number-plate cameras at both portals, the barriers, the pay stations and the space counters for B1 and B2, the intercoms from every barrier. Its door opens onto the exit lane.', ['ANPR at both portals', 'Space guidance B1 · B2', 'Intercom to every barrier'], 'parking')
}

/* ---------- the caps over what stays closed ---------- */

/** Lids over the ramp tunnel and the basement core at the ground storey, so the floor reads whole. */
export function buildCaps(a: GA) {
  const { h, g, p } = a
  const y = 2.77
  h.plate(g, rectPts(TUNNEL.x0 + 0.05, TUNNEL.x1 - 0.05, TUNNEL.z0 + 0.15, TUNNEL.z1 - 0.15), [], y, p.concrete, true)
  h.plate(g, rectPts(CORE.x0 + WT / 2, CORE.x1 - WT / 2, ZT + TW / 2, CORE.z1), [], y, p.concrete, true)
  h.plate(g, rectPts(CORE.x0 + WT / 2, CORE.x1 - WT / 2, ZT + TW / 2, CORE.z1), [], y - 0.02, p.concrete)
}
