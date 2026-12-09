import { CylinderGeometry, Group, LatheGeometry, Mesh, RingGeometry, Vector2, type Material } from 'three'
import { L1 } from '../plan'
import { BOYS_WC, CEIL, ELECTRICAL, GIRLS_WC, STAFF_WC, STAIR_LANDING_DEPTH, WATER, WT, XA, XB, ZP, ZR, type R, type Stair } from './plan'
import { PI, box3, cabinetDoor, card, door, doorway, floorOf, light, onWall, switchBy, tileCeiling, toggle, type SA } from './parts'

/*
 * The ground floor's services: the staff, boys' and girls' washrooms and the drinking-water point
 * between them off the front corridor, the electrical room behind the hall, and the two stairs.
 *
 * Washrooms: anti-slip porcelain, white wall tile to 2.4 m, compact-laminate cubicles on steel
 * feet with doors that open, wall-hung WCs whose lids lift (the hotel's), wall urinals with
 * privacy screens, solid-surface vanities with sensor taps and a mirror over them.
 */

/* ---------- washrooms ---------- */

interface WashroomSpec {
  key: string
  label: string
  sign: [string, string]
  r: R
  door: { from: number; to: number }
  /** Cubicles along the back (z0) wall from x `cx0`, each `cw` wide. */
  cubicles: number
  cx0: number
  cw: number
  laminate: Material
  /** The vanity on the x0 (west) or x1 (east) wall, between z's; its basins. */
  vanity: { side: 'x0' | 'x1'; z0: number; z1: number; basins: number }
  urinals?: { x: number; z: number[] }
}

function schoolWC(a: SA, name: string) {
  const { h, g, x: m } = a
  const at = new Group()
  at.position.set(0, a.fl + 0.4, 0)
  at.rotation.y = PI / 2
  g.add(at)
  h.soft(at, 0.36, 0.3, 0.54, 0.12, m.porcelain, 0, -0.05, 0.27)
  h.soft(at, 0.37, 0.025, 0.46, 0.1, m.porcelain, 0, 0.11, 0.3)
  const seat = new Mesh(new RingGeometry(0.14, 0.19, 40), m.porcelain)
  seat.position.set(0, 0.13, 0.3)
  seat.rotation.x = -PI / 2
  seat.scale.y = 1.14
  seat.castShadow = true
  seat.receiveShadow = true
  at.add(seat)
  const lid = new Group()
  lid.name = `door_hotel_${name}_lid`
  lid.userData.label = 'Toilet lid'
  lid.userData.verbs = ['Lift', 'Lower']
  lid.userData.axis = 'x'
  lid.userData.openAngle = -1.55
  lid.position.set(0, 0.14, 0.07)
  at.add(lid)
  h.soft(lid, 0.37, 0.025, 0.46, 0.1, m.porcelain, 0, 0, 0.23).userData.front = true
}

function washroom(a: SA, w: WashroomSpec) {
  const { h, g, s, x } = a
  const { r } = w
  const x0 = r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  floorOf(a, s.wetFloor, r)
  tileCeiling(a, r, CEIL.wet, 2)
  light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, CEIL.wet - 0.2, 3, 6)
  const d = { axis: 'z' as const, at: ZP, from: w.door.from, to: w.door.to, into: -1 as const }
  doorway(a, { ...d, name: w.key, label: w.label, glass: 'none', sign: w.sign })
  switchBy(a, d, `${w.label} lights`)
  // Wall tile to 2.4 m on all four walls (the door's gap left).
  h.span(g, s.tileWall, x0, x0 + 0.008, a.fl, a.fl + 2.4, z0, z1)
  h.span(g, s.tileWall, x1 - 0.008, x1, a.fl, a.fl + 2.4, z0, z1)
  h.span(g, s.tileWall, x0, x1, a.fl, a.fl + 2.4, z0, z0 + 0.008)
  for (const [u0, u1] of [[x0, w.door.from - 0.05], [w.door.to + 0.05, x1]]) h.span(g, s.tileWall, u0, u1, a.fl, a.fl + 2.4, z1 - 0.008, z1)

  // The cubicles: 1.5 m deep, laminate partitions to 2.0 m on steel feet, a door in each front.
  const depth = 1.5
  const fz = z0 + depth
  for (let i = 0; i <= w.cubicles; i++) {
    const px = w.cx0 + i * w.cw
    if (px <= x0 + 0.02) continue
    h.span(g, w.laminate, px - 0.013, px + 0.013, a.fl + 0.15, a.fl + 2.0, z0 + 0.01, fz)
    h.cyl(g, 0.015, 0.02, 0.15, x.chrome, px, a.fl + 0.075, fz - 0.06, 10)
  }
  h.span(g, x.chrome, w.cx0, w.cx0 + w.cubicles * w.cw, a.fl + 2.0, a.fl + 2.04, fz - 0.03, fz + 0.01)
  for (let i = 0; i < w.cubicles; i++) {
    const c0 = w.cx0 + i * w.cw
    const cx = c0 + w.cw / 2
    const dw = 0.62
    const d0 = cx - dw / 2
    h.span(g, w.laminate, c0 + 0.013, d0, a.fl + 0.15, a.fl + 2.0, fz - 0.013, fz + 0.013)
    h.span(g, w.laminate, d0 + dw, c0 + w.cw - 0.013, a.fl + 0.15, a.fl + 2.0, fz - 0.013, fz + 0.013)
    door(a, g, { name: `school_${w.key}_cub_${i}`, label: 'Cubicle', hinge: [d0, fz], dir: [1, 0], swing: [0, -1], width: dw, height: 1.85, y: a.fl + 0.15, leaf: w.laminate, t: 0.013, handle: x.chrome })
    // The WC on a tiled duct at the back, facing the door.
    h.span(g, s.tileWall, c0 + 0.02, c0 + w.cw - 0.02, a.fl, a.fl + 1.0, z0, z0 + 0.2)
    h.span(g, s.solid, c0 + 0.02, c0 + w.cw - 0.02, a.fl + 1.0, a.fl + 1.03, z0, z0 + 0.22)
    h.span(g, x.chrome, cx - 0.08, cx + 0.08, a.fl + 0.92, a.fl + 0.97, z0 + 0.2, z0 + 0.205)
    const sub = new Group()
    sub.position.set(cx, 0, z0 + 0.2)
    sub.rotation.y = -PI / 2
    g.add(sub)
    schoolWC({ ...a, g: sub }, `school_${w.key}_${i}`)
    h.cyl(g, 0.055, 0.055, 0.1, x.paper, c0 + 0.12, a.fl + 0.7, z0 + 0.6, 16).rotation.z = PI / 2
  }

  // The vanity: a solid-surface counter, sculpted ceramic basins, sensor taps, a mirror and accessories.
  const v = w.vanity
  const wall = v.side === 'x0' ? x0 : x1
  const n = v.side === 'x0' ? 1 : -1
  const top = a.fl + 0.82
  const front = wall + n * 0.55
  h.span(g, s.solid, Math.min(wall, front), Math.max(wall, front), top - 0.15, top, v.z0, v.z1)
  h.span(g, a.f.mirror, Math.min(wall, wall + n * 0.01), Math.max(wall, wall + n * 0.01), top + 0.3, top + 1.2, v.z0 + 0.05, v.z1 - 0.05)
  const basin = new LatheGeometry(
    [
      new Vector2(0, 0.006),
      new Vector2(0.07, 0.009),
      new Vector2(0.13, 0.025),
      new Vector2(0.17, 0.057),
      new Vector2(0.19, 0.09),
      new Vector2(0.205, 0.095),
      new Vector2(0.195, 0.073),
      new Vector2(0.16, 0.038),
      new Vector2(0.1, 0.016),
      new Vector2(0, 0.012),
    ],
    32,
  )
  for (let i = 0; i < v.basins; i++) {
    const bz = v.z0 + ((i + 0.5) * (v.z1 - v.z0)) / v.basins
    const bowl = new Mesh(basin, x.porcelain)
    bowl.position.set(wall + n * 0.3, top - 0.035, bz)
    bowl.scale.z = 1.08
    bowl.castShadow = true
    bowl.receiveShadow = true
    g.add(bowl)
    h.cyl(g, 0.025, 0.025, 0.006, x.chrome, wall + n * 0.3, top + 0.006, bz, 20)
    const t = toggle(g, `${w.key}_tap_${i}`, 'Sensor tap', false, () => {})
    t.position.set(wall + n * 0.06, top + 0.02, bz)
    t.rotation.y = n > 0 ? PI / 2 : -PI / 2
    h.cyl(t, 0.018, 0.022, 0.24, x.chrome, 0, 0.12, 0, 12)
    h.box(t, 0.03, 0.03, 0.14, x.chrome, 0, 0.23, 0.06).userData.front = true
    const stream = h.cyl(t, 0.005, 0.007, 0.18, x.water, 0, 0.12, 0.12, 10)
    stream.visible = false
    t.userData.toggle = (on: boolean) => (stream.visible = on)
    h.soft(g, 0.1, 0.18, 0.08, 0.018, s.white, wall + n * 0.05, top + 0.25, bz + 0.25)
  }
  h.box(g, 0.12, 0.4, 0.3, s.white, wall + n * 0.06, a.fl + 1.25, v.z1 + 0.25)
  card(a, box3(Math.min(wall, front), top - 0.2, v.z0, Math.max(wall, front), top + 1.2, v.z1), 'Vanity', w.sign[1], 'A solid-surface counter with sculpted white ceramic basins, touch-free sensor taps, liquid soap and a paper-towel dispenser, a full-width mirror over it.', [`${v.basins} ceramic basins`, 'Sensor taps'], `${w.key}_vanity`)

  // Urinals: wall-hung porcelain on the east wall, privacy screens between them.
  if (w.urinals)
    for (const [i, uz] of w.urinals.z.entries()) {
      const ux = w.urinals.x
      h.soft(g, 0.18, 0.6, 0.34, 0.08, x.porcelain, ux - 0.09, a.fl + 0.72, uz)
      h.cyl(g, 0.01, 0.01, 0.4, x.chrome, ux - 0.02, a.fl + 1.25, uz, 8)
      if (i < w.urinals.z.length - 1) h.span(g, w.laminate, ux - 0.45, ux, a.fl + 0.45, a.fl + 1.6, uz + 0.33, uz + 0.355)
    }
}

export function buildWashrooms(a: SA) {
  const { s } = a
  washroom(a, {
    key: 'staff_wc', label: 'Staff Washroom', sign: ['G-WS', 'Staff Washroom'], r: STAFF_WC, door: { from: -3.65, to: -2.75 },
    cubicles: 2, cx0: STAFF_WC.x0 + WT / 2, cw: 0.95, laminate: s.laminateNavy,
    vanity: { side: 'x1', z0: -7.4, z1: -6.1, basins: 2 },
  })
  washroom(a, {
    key: 'boys_wc', label: "Boys' Washroom", sign: ['G-WB', "Boys' Washroom"], r: BOYS_WC, door: { from: -0.3, to: 0.7 },
    cubicles: 3, cx0: BOYS_WC.x0 + WT / 2, cw: 0.9, laminate: s.laminateSky,
    vanity: { side: 'x0', z0: -7.45, z1: -6.15, basins: 2 },
    urinals: { x: BOYS_WC.x1 - WT / 2, z: [-8.85, -8.15, -7.45] },
  })
  washroom(a, {
    key: 'girls_wc', label: "Girls' Washroom", sign: ['G-WG', "Girls' Washroom"], r: GIRLS_WC, door: { from: 5.3, to: 6.3 },
    cubicles: 4, cx0: GIRLS_WC.x0 + WT / 2, cw: 0.9, laminate: s.laminateClay,
    vanity: { side: 'x1', z0: -7.5, z1: -6.1, basins: 3 },
  })
  // A sanitary-pad dispenser and a disposal unit in the girls' washroom.
  a.h.box(a.g, 0.3, 0.45, 0.14, s.white, GIRLS_WC.x0 + WT / 2 + 0.07, a.fl + 1.3, -6.9)
}

/* ---------- the drinking-water point ---------- */

export function buildWater(a: SA) {
  const { h, g, s, x } = a
  const R = WATER
  const x0 = R.x0 + WT / 2
  const x1 = R.x1 - WT / 2
  const z0 = R.z0 + WT / 2
  floorOf(a, s.wetFloor, R)
  tileCeiling(a, R, CEIL.wet, 2)
  light(a, (x0 + x1) / 2, -7.6, CEIL.wet - 0.2, 3, 5)
  for (const [u0, u1, b0, b1] of [[x0, x0 + 0.008, z0, ZP - WT / 2], [x1 - 0.008, x1, z0, ZP - WT / 2], [x0, x1, z0, z0 + 0.008]]) h.span(g, s.tileAccent, u0, u1, a.fl, a.fl + 2.4, b0, b1)
  // The purifier-chiller: a stainless cabinet with four push taps over a grated drip tray, a bottle filler.
  const cz0 = z0 + 0.01
  h.span(g, x.steel, x0 + 0.05, x1 - 0.05, a.fl, a.fl + 1.5, cz0, cz0 + 0.5)
  h.span(g, s.charcoal, x0 + 0.08, x1 - 0.08, a.fl + 0.8, a.fl + 0.83, cz0 + 0.5, cz0 + 0.7)
  h.span(g, x.iron, x0 + 0.1, x1 - 0.1, a.fl + 0.83, a.fl + 0.835, cz0 + 0.52, cz0 + 0.68)
  h.span(g, s.laminateNavy, x0 + 0.1, x1 - 0.1, a.fl + 1.25, a.fl + 1.45, cz0 + 0.5, cz0 + 0.505)
  for (let i = 0; i < 4; i++) {
    const tx = x0 + 0.3 + i * ((x1 - x0 - 0.6) / 3)
    const t = toggle(g, `water_tap_${i}`, i < 2 ? 'Chilled water tap' : 'Drinking water tap', false, () => {})
    t.position.set(tx, a.fl + 1.12, cz0 + 0.5)
    h.box(t, 0.04, 0.05, 0.1, x.chrome, 0, 0, 0.05).userData.front = true
    h.cyl(t, 0.008, 0.008, 0.04, x.chrome, 0, -0.04, 0.09, 8)
    const stream = h.cyl(t, 0.004, 0.006, 0.24, x.water, 0, -0.18, 0.09, 8)
    stream.visible = false
    t.userData.toggle = (on: boolean) => (stream.visible = on)
    h.box(g, 0.05, 0.02, 0.005, i < 2 ? s.flagBlue : s.flagWhite, tx, a.fl + 1.3, cz0 + 0.51)
  }
  onWall(a, s.sign('G-DW', 'Drinking Water'), 'z', R.z0, (x0 + x1) / 2, 1.85, 0.6, 0.22, 1, 0.01)
  card(a, box3(x0, a.fl, cz0, x1, a.fl + 1.5, cz0 + 0.7), 'Drinking Water Station', 'Front corridor (G-DW)', 'A stainless RO purifier and chiller with UV sterilisation: four push taps, two chilled, over a grated drip tray, at a height a Grade I child reaches. Filters changed quarterly; the water tested monthly.', ['RO + UV, 250 L/h', '2 chilled + 2 ambient taps', 'Tap at 1.1 m'], 'water')
}

/* ---------- the electrical room ---------- */

export function buildElectrical(a: SA) {
  const { h, g, s, x } = a
  const R = ELECTRICAL
  const x0 = R.x0 + WT / 2
  const x1 = R.x1 - WT / 2
  const z0 = R.z0 + 0.1
  floorOf(a, s.terrazzoDark, R)
  light(a, 3.4, -23.0, 3.6, 4, 7)
  h.span(g, s.white, 3.0, 3.8, a.fl + 3.9, a.fl + 3.95, -23.1, -22.95)
  h.span(g, a.panel, 3.02, 3.78, a.fl + 3.895, a.fl + 3.9, -23.08, -22.97)
  const d = { axis: 'z' as const, at: ZR, from: 3.0, to: 4.0, into: -1 as const }
  doorway(a, { ...d, name: 'electrical', label: 'Electrical room', glass: 'none', leaf: s.panelGrey, sign: ['G-16', 'Electrical'] })
  switchBy(a, d, 'Lights')
  // The LT panel: five grey sections along the east wall, the main breaker's door opens.
  const px = x1 - 0.6
  for (let i = 0; i < 5; i++) {
    const pz0 = -25.4 + i * 0.85
    h.span(g, s.panelGrey, px, x1, a.fl + 0.1, a.fl + 2.2, pz0, pz0 + 0.84)
    h.span(g, s.charcoal, px - 0.005, x1, a.fl, a.fl + 0.1, pz0, pz0 + 0.84)
    for (let k = 0; k < 4; k++) h.span(g, s.charcoal, px - 0.004, px, a.fl + 0.4 + k * 0.45, a.fl + 0.41 + k * 0.45, pz0 + 0.05, pz0 + 0.79)
    h.span(g, i === 0 ? s.redGlow : s.greenGlow, px - 0.006, px, a.fl + 1.95, a.fl + 1.98, pz0 + 0.1, pz0 + 0.16)
    if (i === 2) cabinetDoor(a, g, 'electrical_main', 'Main breaker door', [px - 0.003, a.fl + 0.9, pz0 + 0.04], [0, 1], [-1, 0], 0.76, 0.8, s.panelGrey)
  }
  h.span(g, x.steel, px + 0.25, px + 0.35, a.fl + 0.95, a.fl + 1.6, -23.6, -23.3)
  // The rubber mat in front of it, the cable tray over it, a distribution board and UPS on the west wall.
  h.span(g, s.charcoal, px - 1.0, px, a.fl, a.fl + 0.012, -25.4, -21.2)
  h.span(g, s.cableTray, px - 0.1, x1, a.fl + 2.6, a.fl + 2.68, -25.6, z0 + 0.2)
  h.span(g, s.cableTray, px - 0.1, x1, a.fl + 2.6, a.fl + 2.68, -21.0, -20.6)
  h.span(g, s.panelGrey, x0, x0 + 0.2, a.fl + 1.0, a.fl + 1.9, -22.6, -21.8)
  for (let i = 0; i < 2; i++) h.span(g, s.charcoal, x0 + 0.02, x0 + 0.72, a.fl, a.fl + 1.2, -24.8 + i * 0.75, -24.15 + i * 0.75)
  h.cyl(g, 0.09, 0.09, 0.55, s.charcoal, x0 + 0.15, a.fl + 0.35, -21.3, 16)
  onWall(a, s.exitSign, 'z', ZR, 3.5, 2.45, 0.36, 0.13, -1, 0.02)
  card(a, box3(px, a.fl, -25.4, x1, a.fl + 2.2, -21.15), 'LT Panel', 'Electrical (G-16)', 'The school\'s low-tension switchboard: the incomer from the transformer, the DG changeover, and outgoing feeders to each floor\'s distribution board; the UPS for the IT network and emergency lights alongside. Locked; staff only.', ['800 A incomer', 'Auto changeover to DG', 'Online UPS 2 × 20 kVA'], 'lt_panel')
}

/* ---------- the stairs ---------- */

/**
 * A dog-leg stair between floors: closed-riser terrazzo treads with anti-slip nosings, a half
 * landing at the far end, steel balusters and oak handrails round the well.
 */
export function buildStair(
  a: SA,
  st: Stair,
  door: { axis?: 'x' | 'z'; at: number; from: number; to: number; into: 1 | -1 } | undefined,
  num: string,
  options: { rise?: number; door?: boolean; baseFloor?: boolean; levels?: string } = {},
) {
  const { h, g, s } = a
  const rise = options.rise ?? L1 - a.fl
  const top = a.fl + rise
  const r = rise / st.risers
  const n0 = Math.floor(st.risers / 2)
  const span = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, m: Material) => {
    const [ua, ub] = [Math.min(u0, u1), Math.max(u0, u1)]
    if (st.axis === 'x') h.span(g, m, ua, ub, y0, y1, v0, v1)
    else h.span(g, m, v0, v1, y0, y1, ua, ub)
  }
  const pt = (u: number, y: number, v: number): [number, number, number] => (st.axis === 'x' ? [u, y, v] : [v, y, u])
  const rail = (u0: number, y0: number, u1: number, y1: number, v: number, rad: number, m: Material) => {
    const [ax, ay, az] = pt(u0, y0, v)
    const [bx, by, bz] = pt(u1, y1, v)
    const len = Math.hypot(bx - ax, by - ay, bz - az)
    const c = new Mesh(new CylinderGeometry(rad, rad, len, 10), m)
    c.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2)
    c.lookAt(bx, by, bz)
    c.rotateX(PI / 2)
    g.add(c)
  }
  if (options.baseFloor !== false) floorOf(a, s.terrazzo, st.r)
  const [l0, l1] = st.lanes
  const dir = st.dir
  const go = st.going
  const uLand = st.start + dir * (n0 - 1) * go
  const uEnd = st.axis === 'x'
    ? (dir > 0 ? st.r.x1 - 0.08 : st.r.x0 + 0.08)
    : (dir > 0 ? st.r.z1 - 0.08 : st.r.z0 + 0.08)
  const vmin = Math.min(...st.lanes.flat())
  const vmax = Math.max(...st.lanes.flat())
  // Flight 1, rising away from the door.
  for (let i = 0; i < n0 - 1; i++) {
    const u0 = st.start + dir * i * go
    const u1 = u0 + dir * go
    const y = a.fl + (i + 1) * r
    span(u0, u0 + dir * 0.04, y - r, y - 0.06, l0[0], l0[1], s.paint)
    span(u0, u1, y - 0.06, y, l0[0], l0[1], s.terrazzo)
    span(u0, u0 + dir * 0.05, y - 0.002, y + 0.002, l0[0] + 0.05, l0[1] - 0.05, s.charcoal)
  }
  // The half landing across both lanes and the well.
  const yl = a.fl + n0 * r
  span(uLand, uEnd, a.fl, yl - 0.02, vmin, vmax, s.paint)
  span(uLand, uEnd, yl - 0.02, yl, vmin, vmax, s.terrazzo)
  // Flight 2, back towards the door's end, arriving at the upper floor.
  for (let j = 0; j < st.risers - n0 - 1; j++) {
    const u0 = uLand - dir * j * go
    const u1 = u0 - dir * go
    const y = a.fl + (n0 + 1 + j) * r
    span(u0, u0 - dir * 0.04, y - r, y - 0.06, l1[0], l1[1], s.paint)
    span(u0, u1, y - 0.06, y, l1[0], l1[1], s.terrazzo)
    span(u0, u0 - dir * 0.05, y - 0.002, y + 0.002, l1[0] + 0.05, l1[1] - 0.05, s.charcoal)
  }
  // The balustrade round the well: steel balusters, an oak rail at 900 mm over the pitch line.
  const inner0 = Math.abs(l0[0] - (vmin + vmax) / 2) < Math.abs(l0[1] - (vmin + vmax) / 2) ? l0[0] : l0[1]
  const inner1 = Math.abs(l1[0] - (vmin + vmax) / 2) < Math.abs(l1[1] - (vmin + vmax) / 2) ? l1[0] : l1[1]
  const v0 = inner0 + (inner0 > inner1 ? -0.04 : 0.04)
  const v1 = inner1 + (inner1 > inner0 ? -0.04 : 0.04)
  for (let i = 0; i < n0 - 1; i++) {
    const u = st.start + dir * (i + 0.5) * go
    const y = a.fl + (i + 1) * r
    const [bx, , bz] = pt(u, 0, v0)
    h.cyl(g, 0.009, 0.009, 0.9, s.charcoal, bx, y + 0.45, bz, 6)
  }
  for (let j = 0; j < st.risers - n0 - 1; j++) {
    const u = uLand - dir * (j + 0.5) * go
    const y = a.fl + (n0 + 1 + j) * r
    const [bx, , bz] = pt(u, 0, v1)
    h.cyl(g, 0.009, 0.009, 0.9, s.charcoal, bx, y + 0.45, bz, 6)
  }
  rail(st.start, a.fl + r + 0.9, uLand, a.fl + (n0 - 1) * r + 0.9, v0, 0.025, s.oak)
  rail(uLand, a.fl + (n0 + 1) * r + 0.9, st.start, a.fl + (st.risers - 1) * r + 0.9, v1, 0.025, s.oak)
  // Across the well at the landing.
  const [wx, , wz] = pt(uLand, 0, (v0 + v1) / 2)
  for (const k of [-0.3, 0, 0.3]) {
    const [cx, , cz] = pt(uLand, 0, (v0 + v1) / 2 + k)
    h.cyl(g, 0.009, 0.009, 0.9, s.charcoal, cx, yl + 0.45, cz, 6)
  }
  if (st.axis === 'x') h.span(g, s.oak, wx - 0.025, wx + 0.025, yl + 0.88, yl + 0.93, Math.min(v0, v1), Math.max(v0, v1))
  else h.span(g, s.oak, Math.min(v0, v1), Math.max(v0, v1), yl + 0.88, yl + 0.93, wz - 0.025, wz + 0.025)
  // Wall rails on the outer side of each flight, on brackets.
  const outer0 = inner0 === l0[0] ? l0[1] : l0[0]
  const outer1 = inner1 === l1[0] ? l1[1] : l1[0]
  const w0 = outer0 + (outer0 > inner0 ? -0.06 : 0.06)
  const w1 = outer1 + (outer1 > inner1 ? -0.06 : 0.06)
  rail(st.start, a.fl + r + 0.9, uLand, a.fl + (n0 - 1) * r + 0.9, w0, 0.022, s.oak)
  rail(uLand, a.fl + (n0 + 1) * r + 0.9, st.start, a.fl + (st.risers - 1) * r + 0.9, w1, 0.022, s.oak)
  // The top landing joins the incoming flight to the next flight and the corridor door.
  const landingStart = st.start - dir * STAIR_LANDING_DEPTH
  const landingEnd = st.start
  const axisMin = st.axis === 'x' ? st.r.x0 : st.r.z0
  const axisMax = st.axis === 'x' ? st.r.x1 : st.r.z1
  const crossMin = st.axis === 'x' ? st.r.z0 : st.r.x0
  const crossMax = st.axis === 'x' ? st.r.z1 : st.r.x1
  span(
    Math.max(axisMin, Math.min(axisMax, landingStart)),
    Math.max(axisMin, Math.min(axisMax, landingEnd)),
    top - 0.04,
    top,
    crossMin,
    crossMax,
    s.terrazzo,
  )
  // Keep the glazed guard, with a clear passage aligned to the corridor-side flight.
  const gy = top
  const gv0 = Math.min(...l0, (v0 + v1) / 2)
  const gv1 = Math.max(...l0, (v0 + v1) / 2)
  const [gx, , gz] = pt(st.start - dir * 0.03, 0, 0)
  const gateCenter = (l0[0] + l0[1]) / 2
  const gateHalf = Math.abs(l0[1] - l0[0]) / 2
  const guards: [number, number][] = [
    [gv0, Math.min(gv1, gateCenter - gateHalf)],
    [Math.max(gv0, gateCenter + gateHalf), gv1],
  ]
  for (const [from, to] of guards) {
    if (to - from < 0.005) continue
    if (st.axis === 'x') {
      h.span(g, s.oak, gx - 0.025, gx + 0.025, gy + 1.05, gy + 1.1, from, to)
      h.span(g, a.f.clearGlass, gx - 0.006, gx + 0.006, gy, gy + 1.05, from, to).userData.mergeable = true
    } else {
      h.span(g, s.oak, from, to, gy + 1.05, gy + 1.1, gz - 0.025, gz + 0.025)
      h.span(g, a.f.clearGlass, from, to, gy, gy + 1.05, gz - 0.006, gz + 0.006).userData.mergeable = true
    }
  }
  // Light, the door, its sign.
  const [lx, , lz] = pt((st.start + uEnd) / 2, 0, (vmin + vmax) / 2)
  light(a, lx, lz, rise - 0.4, 5, 9)
  if (options.door !== false && door)
    doorway(a, { axis: 'x', ...door, name: st.key, label: `${st.name} door`, sign: [num, st.name], hingeAtEnd: door.into < 0 })
  const [ax0, , az0] = pt(Math.min(st.start, uEnd), 0, vmin)
  const [ax1, , az1] = pt(Math.max(st.start, uEnd), 0, vmax)
  const riserMm = Math.round(r * 1000)
  const levels = options.levels ?? 'ground to first floor'
  const cardId = options.levels ? `${st.key}_${num}` : st.key
  card(a, box3(Math.min(ax0, ax1), a.fl, Math.min(az0, az1), Math.max(ax0, ax1), top, Math.max(az0, az1)), st.name, `Stairs, ${levels}`, `A dog-leg stair in terrazzo with an anti-slip nosing on every tread, ${st.risers} risers of ${riserMm} mm, oak handrails and a glazed guard at the upper landing.`, [`${st.risers} × ${riserMm} mm risers`, `Going ${Math.round(st.going * 1000)} mm`, 'Clear width 1.8 m'], cardId)
}

export { XA, XB, ZR }
