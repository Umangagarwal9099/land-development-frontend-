import { Group, Vector3, type Material, type Mesh } from 'three'
import { cabinetDoor, drawer, info, lightSwitch, toggle } from '../ground/interact'
import { glazing } from '../first/shell'
import { mover, tube } from '../first/parts'
import { LV } from '../plan'
import {
  ahu, battens, cableTray, doorway, duct, exitSign, hazardFrame, hkTrolley, lay, ledPanels, lid, light, line, linen, lockers, pipe, place, potted, shelving,
  sign, switchboard, totes, valve, wx, wz, type SA,
} from './kit'
import { L1R, LINEN1_DOOR } from './plan'

/*
 * The first floor's remaining rooms: the spa's front of house (reception and retail, the
 * relaxation lounge and tea room, the salon, the sauna, steam and vitality rooms, the yoga studio),
 * its back of house (the linen store, the linen and riser room, the plant room) and the rear
 * escape stair, which runs from the ground to the roof plant deck.
 */

const PI = Math.PI
const Y = (a: SA, y: number) => a.fl + y

/* ======================================================================================
 * 1-01 · the rear escape stair: four quarter-turn flights a storey round a 1.5 m well
 * ==================================================================================== */

/** Finished floors the stair serves: the ground, L1, L2 and the roof plant deck. */
export const STAIR_FLOORS = [LV[0] + 0.02, LV[1] + 0.02, LV[2] + 0.02, LV[3] + 0.5]

export function buildEscapeStair(a: SA) {
  const { h, s, g } = a
  const R = L1R.stair
  const i0 = { x0: R.x0 + 0.15, x1: R.x1 - 0.15, z0: R.z0 + 0.15, z1: R.z1 - 0.15 }
  const W = { x0: -15.85, x1: -14.35, z0: -24.35, z1: -22.85 }
  const conc = s.concrete
  const nose = a.p.rubberBlack
  // Flight k of a storey from y0 to y1, rising along one side of the well.
  const flight = (y0: number, rise: number, k: number) => {
    const n = Math.max(5, Math.round(rise / 0.17))
    const r = rise / n
    const go = 1.5 / (n - 1)
    for (let i = 1; i < n; i++) {
      const top = y0 + i * r
      const u0 = (i - 1) * go
      const u1 = i * go
      const bot = top - r - 0.18
      if (k === 0) { h.span(g, conc, W.x1, i0.x1, bot, top, W.z0 - u1, W.z0 - u0); h.span(g, nose, W.x1, i0.x1, top, top + 0.004, W.z0 - u1, W.z0 - u1 + 0.05) }
      if (k === 1) { h.span(g, conc, W.x1 - u1, W.x1 - u0, bot, top, i0.z0, W.z0); h.span(g, nose, W.x1 - u1, W.x1 - u1 + 0.05, top, top + 0.004, i0.z0, W.z0) }
      if (k === 2) { h.span(g, conc, i0.x0, W.x0, bot, top, W.z0 + u0, W.z0 + u1); h.span(g, nose, i0.x0, W.x0, top, top + 0.004, W.z0 + u1 - 0.05, W.z0 + u1) }
      if (k === 3) { h.span(g, conc, W.x0 + u0, W.x0 + u1, bot, top, W.z1, i0.z1); h.span(g, nose, W.x0 + u1 - 0.05, W.x0 + u1, top, top + 0.004, W.z1, i0.z1) }
    }
    // The well-side balustrade: steel posts and a rail following the pitch.
    const ends: [number, number][][] = [[[W.x1, W.z0], [W.x1, W.z0 - 1.5]], [[W.x1, W.z0], [W.x0, W.z0]], [[W.x0, W.z0], [W.x0, W.z1]], [[W.x0, W.z1], [W.x1, W.z1]]]
    const [[ax, az], [bx, bz]] = k === 0 ? [[W.x1, W.z1], [W.x1, W.z0]] : k === 1 ? [[W.x1, W.z0], [W.x0, W.z0]] : k === 2 ? [[W.x0, W.z0], [W.x0, W.z1]] : [[W.x0, W.z1], [W.x1, W.z1]]
    void ends
    tube(g, [ax, y0 + 1.0, az], [bx, y0 + rise + 1.0, bz], 0.024, a.f.bronze, 10)
    for (let t = 0; t <= 4; t++) {
      const px = ax + ((bx - ax) * t) / 4
      const pz = az + ((bz - az) * t) / 4
      tube(g, [px, y0 + (rise * t) / 4, pz], [px, y0 + (rise * t) / 4 + 1.0, pz], 0.013, s.rack, 8)
    }
    tube(g, [ax, y0 + 0.5, az], [bx, y0 + rise + 0.5, bz], 0.011, s.rack, 8)
  }
  const corner = (k: number, y: number) => {
    const c = [
      { x0: W.x1, x1: i0.x1, z0: i0.z0, z1: W.z0 },
      { x0: i0.x0, x1: W.x0, z0: i0.z0, z1: W.z0 },
      { x0: i0.x0, x1: W.x0, z0: W.z1, z1: i0.z1 },
      { x0: W.x1, x1: i0.x1, z0: W.z1, z1: i0.z1 },
    ][k]
    h.span(g, conc, c.x0, c.x1, y - 0.2, y, c.z0, c.z1)
    h.span(g, s.epoxy, c.x0, c.x1, y, y + 0.003, c.z0, c.z1)
  }
  for (let f = 0; f + 1 < STAIR_FLOORS.length; f++) {
    const y0 = STAIR_FLOORS[f]
    const H = STAIR_FLOORS[f + 1] - y0
    for (let k = 0; k < 4; k++) {
      flight(y0 + (k * H) / 4, H / 4, k)
      if (k < 3) corner(k, y0 + ((k + 1) * H) / 4)
    }
  }
  STAIR_FLOORS.forEach((y, f) => {
    corner(3, y)
    // The enclosure: fire-rated block, painted, on the stair's two inner sides; a self-closing
    // steel fire door with a vision panel at each floor; the level painted on the wall.
    const fa = { ...a, fl: y } as SA
    const top = f + 1 < STAIR_FLOORS.length ? STAIR_FLOORS[f + 1] - y - 0.45 : 2.7
    wz(fa, s.block, R.x1, R.z0, R.z1, [[-22.85, -21.8, 2.1]], top)
    line(fa, s.block, 'x', R.z1, R.x0, R.x1, -1, 0, top)
    doorway(fa, 'z', R.x1, -22.85, -21.8, -1, { name: `escape_${f}`, label: f === 3 ? 'Roof access door' : `Escape stair door · ${f === 0 ? 'G' : `L${f}`}`, leaf: s.red, head: 2.1, frame: s.rack, vision: true, kick: true, handle: a.x.steel })
    a.h.box(g, 0.006, 0.5, 0.4, a.x.plate(f === 3 ? 'ROOF' : f === 0 ? 'GROUND' : `LEVEL ${f}`, 'Escape stair 1'), R.x1 - 0.085, y + 1.7, -23.5)
    exitSign(fa, 'z', R.x1, -22.3, -1, 2.3)
    light(fa, -14.6, Math.min(top, 3.2) - 0.2, -23.6, 1.8, 6.0, '#f4f1ea')
    a.h.box(g, 0.32, 0.08, 0.1, s.panelGrey, -13.3, y + 2.35, -25.5)
    a.h.box(g, 0.3, 0.05, 0.1, a.lit.downlight, -13.3, y + 2.3, -25.5)
    // The wall handrail round the outer sides.
    if (f + 1 < STAIR_FLOORS.length) {
      const H = STAIR_FLOORS[f + 1] - y
      tube(g, [i0.x1 - 0.06, y + 0.9, W.z0], [i0.x1 - 0.06, y + H / 4 + 0.9, i0.z0 + 1.4], 0.02, a.x.steel, 8)
      tube(g, [W.x1, y + H / 4 + 0.9, i0.z0 + 0.06], [W.x0, y + H / 2 + 0.9, i0.z0 + 0.06], 0.02, a.x.steel, 8)
      tube(g, [i0.x0 + 0.06, y + H / 2 + 0.9, W.z0], [i0.x0 + 0.06, y + (3 * H) / 4 + 0.9, W.z1], 0.02, a.x.steel, 8)
    }
  })
  // The roof head-house over the stair: walls round the shaft, a roof slab, a canopy over the door.
  const ry = STAIR_FLOORS[3]
  const ra = { ...a, fl: ry } as SA
  wx(ra, s.block, R.z0, R.x0, R.x1, [], 2.95)
  wz(ra, s.block, R.x0, R.z0, R.z1, [], 2.95)
  wx(ra, s.block, R.z1, R.x0, R.x1, [], 2.95)
  h.span(g, s.concrete, R.x0 - 0.1, R.x1 + 0.3, ry + 2.95, ry + 3.15, R.z0 - 0.1, R.z1 + 0.1)
  h.span(g, s.galv, R.x1 + 0.08, R.x1 + 0.9, ry + 2.3, ry + 2.36, -23.2, -21.45)
  info(a, { min: new Vector3(R.x0, STAIR_FLOORS[1], R.z0), max: new Vector3(R.x1, STAIR_FLOORS[1] + 1.2, R.z1) }, {
    title: 'Rear Escape Stair', kind: 'Protected fire escape stair · 1-01',
    body: 'A 2-hour fire-rated stair shaft from the ground to the roof plant deck: four quarter-turn flights a storey round an open well, 1.2–1.5 m clear, 170 mm risers on 300 mm goings with contrasting anti-slip nosings, a steel balustrade with a bronze-finish rail on the well side and a wall rail on the other. Self-closing steel fire doors with vision panels at every level, maintained emergency lighting and photoluminescent exit signs.',
    specs: ['G → L1 → L2 → roof deck', '24 risers a storey, 4 landings', 'FD60 doors, push-bar to the escape side'],
  }, 'stair')
}

/* ======================================================================================
 * 1-02 · the spa linen store and therapists' room, with the protected route to the stair
 * ==================================================================================== */

export function buildSpaLinen(a: SA) {
  const { h, s, g } = a
  const R = L1R.linenStore
  const V = L1R.vestibule
  lay(a, s.vinyl, R)
  lay(a, a.f.travertine, V)
  lid(a, a.f.ceiling, V, 2.95)
  lid(a, s.paintWall, R, 2.95)
  ledPanels(a, R, 2.95, 2.2, true)
  ledPanels(a, V, 2.95, 2.4)
  // The vestibule at the spa corridor's end: the linen store's door on the west, the relaxation
  // lounge's wall on the east. And the store's walls: the stair (built with it), the suite's face.
  wz(a, a.f.plaster, R.x1, R.z0, R.z1, [[-22.85, -21.85, 2.2]])
  line(a, a.f.plaster, 'z', V.x1, V.z0, V.z1, -1, 0, 2.95)
  doorway(a, 'x', -21.5, -7.85, -6.95, -1, { name: 'spa_staff', label: 'Staff door', leaf: a.p.oakLight, head: 2.2, word: 'STAFF ONLY', sub: 'Spa linen · escape stair' })
  doorway(a, 'z', R.x1, -22.85, -21.85, -1, { name: 'spa_linen', label: 'Spa linen store door', leaf: a.p.oakLight, head: 2.2, word: 'SPA LINEN', sub: 'Staff · escape route' })
  line(a, s.paintWall, 'x', R.z1, R.x0 + 0.08, R.x1 - 0.08, -1, 0, 2.75)
  // The escape route along its north side, kept clear and marked.
  hazardFrame(a, { x0: R.x0 + 0.1, x1: R.x1 - 0.1, z0: -22.95, z1: -21.62 })
  h.box(g, 0.006, 0.12, 0.6, a.x.plate('KEEP CLEAR', 'Escape route to stair 1'), R.x1 - 0.085, Y(a, 2.0), -22.4)
  exitSign(a, 'z', R.x1, -22.35, -1, 2.45)
  // Linen shelving on the rear (façade) side, and along the stair wall's south half.
  const towels = [s.white, s.white, s.cream, a.p.towelGrey ?? s.taupe]
  shelving(a, 'x', R.z0, R.x0 + 0.15, R.x1 - 1.4, 1, { depth: 0.55, h: 2.1, levels: 6, fill: (b, w, d, y, bay, lv) => lv > 0 && linen(a, b, w, d, y, lv > 3 ? [s.cream, s.sage] : towels, 3, 0.22, bay * 7 + lv) })
  shelving(a, 'z', R.x0, -25.0, -23.4, 1, { depth: 0.45, h: 2.1, levels: 6, fill: (b, w, d, y, bay, lv) => lv > 0 && (lv % 2 ? totes(a, b, w, d, y, s.hdpe) : linen(a, b, w, d, y, [s.white], 2, 0.18, bay + lv)) })
  // A towel warmer and a laundry hamper pair by the door; a folding bench in the middle.
  const warm = place(a, R.x1 - 0.7, R.z0 + 0.4, 0)
  h.box(warm, 0.9, 1.6, 0.6, a.x.steel, 0, 0.8, 0)
  h.box(warm, 0.8, 0.04, 0.01, s.amber, 0, 1.5, 0.302)
  cabinetDoor(a, warm, 'towel_warmer', 'Hot towel cabinet', [-0.44, 0.08, 0.305], [1, 0], [0, 1], 0.88, 1.36, a.x.steel)
  for (const [k, m] of [[0, s.laundry], [1, s.sage]] as const) {
    const bx = R.x0 + 1.0 + k * 0.75
    h.box(g, 0.6, 0.85, 0.45, a.x.steelDark, bx, Y(a, 0.43), -23.4)
    h.soft(g, 0.56, 0.4, 0.41, 0.06, m as Material, bx, Y(a, 0.8), -23.4)
  }
  h.span(g, a.x.steel, -11.6, -9.9, Y(a, 0.86), Y(a, 0.9), -24.6, -23.8)
  for (const sx of [-11.5, -10.0]) for (const sz of [-24.5, -23.9]) h.span(g, a.x.steel, sx - 0.02, sx + 0.02, Y(a, 0), Y(a, 0.86), sz - 0.02, sz + 0.02)
  linen(a, place(a, -10.75, -24.2, 0, g, Y(a, 0.9)), 1.4, 0.6, 0, [s.white, s.cream], 4, 0.14, 3)
  // The therapists' corner: four lockers, a robe rail.
  lockers(a, 'x', R.z1, R.x0 + 0.2, -1, 4, a.p.oakLight)
  tube(g, [R.x0 + 1.6, Y(a, 1.75), R.z1 - 0.35], [R.x0 + 2.6, Y(a, 1.75), R.z1 - 0.35], 0.012, a.x.chrome, 8)
  for (let i = 0; i < 4; i++) h.soft(g, 0.44, 1.05, 0.12, 0.05, s.white, R.x0 + 1.75 + i * 0.26, Y(a, 1.2), R.z1 - 0.35).rotation.y = 0.3
  lightSwitch(a, R.x1 - 0.085, -21.6 - 0.25 + 0.1 - 0.4, Y(a, 1.2), -1, 0, 'Linen store lights')
  light(a, -10.8, 2.5, -24.0, 2.2, 6, '#f2efe8')
  light(a, -7.4, 2.6, -23.7, 1.8, 5)
  info(a, { min: v(R.x0, a.fl, R.z0), max: v(R.x1, a.fl + 2.1, R.z0 + 0.7) }, {
    title: 'Spa Linen Store', kind: 'Spa back of house · 1-02',
    body: 'Clean linen for the spa: bath sheets, hand towels, face cloths, robes and treatment sheets on 550 mm stainless shelving, colour-sorted by use; a hot-towel cabinet, soiled-linen hampers, a folding bench, and four therapists\' lockers with a robe rail. The protected route to the escape stair runs along its north side and is kept clear.',
    specs: ['4.3 × 4.5 m', '≈ 600 towels, 80 robes', 'Escape route 1.2 m clear'],
  }, 'linen_store')
}

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

/* ======================================================================================
 * 1-03 · sauna, steam and vitality rooms
 * ==================================================================================== */

export function buildSauna(a: SA) {
  const { h, s, g, f } = a
  const R = L1R.sauna
  const SA_ = { x0: R.x0 + 0.1, x1: -13.8, z0: R.z0 + 0.1, z1: -5.15 }
  const ST = { x0: R.x0 + 0.1, x1: -13.8, z0: -5.0, z1: R.z1 - 0.1 }
  const VT = { x0: -13.8, x1: R.x1, z0: R.z0, z1: R.z1 }
  lay(a, f.stone, VT)
  lid(a, f.ceiling, VT, 2.95)
  for (const [x, z] of [[-12.5, -6.6], [-10.3, -6.6], [-12.5, -3.4], [-10.3, -3.4]]) h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, x, Y(a, 2.94), z, 14)
  line(a, f.stone, 'x', R.z0, VT.x0, VT.x1, 1, 0, 2.8)
  line(a, f.stone, 'x', R.z1, VT.x0, VT.x1, -1, 0, 2.8)
  line(a, f.travertine, 'z', R.x1, R.z0 + 0.08, R.z1 - 0.08, -1, 0, 2.8)
  line(a, a.f.plaster, 'z', R.x0, R.z0, R.z1, 1, 2.3, 3.5)

  /* --- the sauna: thermo-aspen, two tiers, a heater behind a guard --- */
  h.span(g, s.aspen, SA_.x0, SA_.x1, Y(a, 0), Y(a, 0.02), SA_.z0, SA_.z1)
  h.span(g, s.sauna, SA_.x0, SA_.x1, Y(a, 2.3), Y(a, 2.34), SA_.z0, SA_.z1)
  h.span(g, s.sauna, SA_.x0, SA_.x0 + 0.03, Y(a, 0), Y(a, 2.3), SA_.z0, SA_.z1)
  h.span(g, s.sauna, SA_.x0, SA_.x1, Y(a, 0), Y(a, 2.3), SA_.z0, SA_.z0 + 0.03)
  h.span(g, s.sauna, SA_.x0, SA_.x1, Y(a, 0), Y(a, 2.3), SA_.z1 - 0.06, SA_.z1)
  for (const [x0, x1, y] of [[SA_.x0 + 0.03, SA_.x0 + 0.63, 0.92], [SA_.x0 + 0.63, SA_.x0 + 1.18, 0.46]] as const) {
    for (let x = x0; x < x1 - 0.02; x += 0.1) h.span(g, s.aspen, x + 0.01, x + 0.09, Y(a, y - 0.03), Y(a, y), SA_.z0 + 0.03, SA_.z1 - 0.06)
    h.span(g, s.sauna, x1 - 0.04, x1, Y(a, 0), Y(a, y - 0.03), SA_.z0 + 0.03, SA_.z1 - 0.06)
  }
  for (let y = 1.05; y < 1.6; y += 0.12) h.span(g, s.aspen, SA_.x0 + 0.03, SA_.x0 + 0.06, Y(a, y), Y(a, y + 0.07), SA_.z0 + 0.1, SA_.z1 - 0.1)
  h.span(g, a.lit.led, SA_.x0 + 0.05, SA_.x0 + 0.07, Y(a, 1.65), Y(a, 1.66), SA_.z0 + 0.1, SA_.z1 - 0.1)
  // The heater by the glass, its stones, the guard round it.
  const hx = SA_.x1 - 0.45
  const hz = SA_.z1 - 0.5
  h.box(g, 0.45, 0.75, 0.45, a.x.steelDark, hx, Y(a, 0.375), hz)
  const stoneMesh: Mesh[] = []
  const heat = mover('sauna_stones')
  heat.position.set(hx, Y(a, 0.76), hz)
  g.add(heat)
  for (let i = 0; i < 18; i++) stoneMesh.push(h.k.blob(heat, 0.05 + (i % 3) * 0.012, s.stones, ((i % 4) - 1.5) * 0.09, (Math.floor(i / 12)) * 0.06, ((Math.floor(i / 4) % 3) - 1) * 0.11) as unknown as Mesh)
  for (const [dx, dz] of [[-0.3, 0], [0, -0.3]] as const) for (let k = -2; k <= 2; k++) h.box(g, dx ? 0.03 : 0.08, 0.95, dx ? 0.08 : 0.03, s.aspen, hx + dx + (dx ? 0 : k * 0.12), Y(a, 0.5), hz + dz + (dz ? 0 : k * 0.12))
  // The bucket and ladle, the sand timer, the thermometer.
  h.cyl(g, 0.12, 0.1, 0.2, s.aspen, SA_.x0 + 0.9, Y(a, 0.56), SA_.z1 - 0.4, 16)
  tube(g, [SA_.x0 + 0.9, Y(a, 0.62), SA_.z1 - 0.4], [SA_.x0 + 0.9, Y(a, 0.9), SA_.z1 - 0.15], 0.01, s.aspen, 6)
  h.box(g, 0.1, 0.3, 0.02, s.aspen, SA_.x1 - 0.06, Y(a, 1.6), SA_.z0 + 0.6)
  // Glass front with a full-height door.
  glassFront(a, 'z', SA_.x1, SA_.z0, SA_.z1, -6.75, -6.05, 2.3, 'sauna', 'Sauna door')
  const sl = light(a, -15.6, 2.1, -6.5, 0.0, 4.0, '#ffb070')
  toggle(sauPanel(a, -6.2, 'SAUNA', '85 °C'), 'sauna_heater', 'Sauna heater', false, (on) => {
    sl.intensity = on ? 1.6 : 0.25
    s.stonesHot.emissiveIntensity = on ? 0.55 : 0
    for (const m of stoneMesh) m.material = on ? s.stonesHot : s.stones
  })
  info(a, { min: v(SA_.x0, a.fl, SA_.z0), max: v(SA_.x1, a.fl + 2.3, SA_.z1) }, {
    title: 'Finnish Sauna', kind: 'Vitality suite · 1-03',
    body: 'A dry sauna for eight in heat-treated aspen: two tiers of slatted benches with a back-lit backrest, a 9 kW stone heater behind an aspen guard, a bucket and ladle for löyly, sand timer and thermo-hygrometer. Full-height toughened glass front and door onto the vitality room. 80–90 °C at 10–20 % humidity, controlled from the panel outside.',
    specs: ['3.6 × 2.65 m inside, 2.3 m high', '9 kW heater, 80–90 °C', 'Seats 8 on two tiers'],
  }, 'sauna')

  /* --- the steam room: mosaic, a heated bench, a star ceiling, fragrance --- */
  for (const [x0, x1, z0, z1] of [[ST.x0, ST.x1, ST.z0, ST.z1]]) {
    h.span(g, s.steamTile, x0, x1, Y(a, 0), Y(a, 0.02), z0, z1)
    h.span(g, s.steamTile, x0, x1, Y(a, 2.35), Y(a, 2.4), z0, z1)
    h.span(g, s.steamTile, x0, x0 + 0.04, Y(a, 0), Y(a, 2.35), z0, z1)
    h.span(g, s.steamTile, x0, x1, Y(a, 0), Y(a, 2.35), z0, z0 + 0.04)
    h.span(g, s.steamTile, x0, x1, Y(a, 0), Y(a, 2.35), z1 - 0.04, z1)
    h.span(g, s.steamTile, x0 + 0.04, x0 + 0.55, Y(a, 0), Y(a, 0.46), z0 + 0.04, z1 - 0.04)
    h.span(g, s.steamTile, x0 + 0.04, x1 - 0.6, Y(a, 0), Y(a, 0.46), z1 - 0.5, z1 - 0.04)
    for (let i = 0; i < 40; i++) h.sphere(g, 0.006, a.lit.led, x0 + 0.2 + ((i * 37) % 33) / 10, Y(a, 2.34), z0 + 0.2 + ((i * 53) % 24) / 10)
  }
  h.box(g, 0.2, 0.12, 0.08, a.x.chrome, ST.x1 - 0.5, Y(a, 0.3), ST.z0 + 0.08)
  const fog = mover('steam_fog')
  g.add(fog)
  const cloud = h.box(fog, ST.x1 - ST.x0 - 0.1, 2.2, ST.z1 - ST.z0 - 0.1, s.steam, (ST.x0 + ST.x1) / 2, Y(a, 1.15), (ST.z0 + ST.z1) / 2)
  cloud.renderOrder = 3
  glassFront(a, 'z', ST.x1, ST.z0, ST.z1, -3.9, -3.2, 2.35, 'steam', 'Steam room door')
  toggle(sauPanel(a, -3.6, 'STEAM', '45 °C · 100 %'), 'steam_gen', 'Steam generator', false, (on) => {
    s.steam.opacity = on ? 0.42 : 0
    cloud.visible = on
  })
  info(a, { min: v(ST.x0, a.fl, ST.z0), max: v(ST.x1, a.fl + 2.35, ST.z1) }, {
    title: 'Aromatic Steam Room', kind: 'Vitality suite · 1-03',
    body: 'A steam bath in sea-green glass mosaic on a tanked, heated substrate: an L-shaped tiled bench, a fibre-optic star ceiling sloped to shed condensation, a stainless steam outlet with eucalyptus dosing, and a self-closing glass door. 42–46 °C at full humidity.',
    specs: ['3.6 × 2.75 m, 2.35 m high', '12 kW steam generator', 'Seats 6'],
  }, 'steam')
  wx(a, a.f.plaster, -5.08, R.x0, SA_.x1, [], 2.4)

  /* --- the vitality room: experience showers, ice fountain, foot baths, heated loungers --- */
  const water: Mesh[] = []
  for (const [k, z0] of [[0, -2.95], [1, -2.95]] as const) {
    const x0 = -13.65 + k * 0.95
    h.span(g, a.f.stoneDark, x0, x0 + 0.9, Y(a, 0), Y(a, 0.01), z0, R.z1 - 0.08)
    h.span(g, a.x.glassPartition, x0 + 0.89, x0 + 0.9, Y(a, 0), Y(a, 2.1), z0 + 0.1, R.z1 - 0.08)
    h.cyl(g, 0.15, 0.15, 0.01, a.x.chrome, x0 + 0.45, Y(a, 2.25), -2.45, 24)
    tube(g, [x0 + 0.45, Y(a, 2.26), -2.45], [x0 + 0.45, Y(a, 2.8), -2.45], 0.012, a.x.chrome, 8)
    const rain = mover(`exp_shower_${k}`)
    g.add(rain)
    water.push(h.cyl(rain, 0.14, 0.2, 2.2, a.x.water, x0 + 0.45, Y(a, 1.13), -2.45, 16) as unknown as Mesh)
    rain.visible = false
    toggle(place(a, x0 + 0.8, R.z1 - 0.09, PI), `exp_shower_${k}`, k ? 'Tropical rain shower' : 'Cold-mist experience shower', false, (on) => (rain.visible = on))
    h.box(g, 0.08, 0.08, 0.02, a.x.chrome, x0 + 0.8, Y(a, 1.1), R.z1 - 0.09)
  }
  // The ice fountain in its corner.
  h.cyl(g, 0.32, 0.26, 0.9, a.f.stone, -9.25, Y(a, 0.45), -7.45, 28)
  h.cyl(g, 0.3, 0.3, 0.05, a.p.white, -9.25, Y(a, 0.9), -7.45, 24)
  for (let i = 0; i < 9; i++) h.k.blob(g, 0.05, a.p.white, -9.25 + ((i % 3) - 1) * 0.09, Y(a, 0.93), -7.45 + (Math.floor(i / 3) - 1) * 0.09, 0.6)
  // Two Kneipp foot baths with a stone bench.
  h.span(g, a.f.stone, -13.6, -11.3, Y(a, 0), Y(a, 0.45), -7.88, -7.45)
  for (const x of [-13.1, -11.8]) {
    h.cyl(g, 0.24, 0.22, 0.4, a.f.stoneDark, x, Y(a, 0.2), -7.05, 24)
    h.cyl(g, 0.21, 0.21, 0.01, a.x.water, x, Y(a, 0.36), -7.05, 24)
  }
  // Two heated ceramic loungers, curved, facing the showers.
  for (const x of [-11.2, -10.2]) {
    const l = place(a, x, -5.9, 0)
    h.box(l, 0.65, 0.42, 1.5, s.steamTile, 0, 0.21, 0.1)
    h.box(l, 0.65, 0.4, 0.5, s.steamTile, 0, 0.5, -0.7).rotation.x = -0.6
    h.soft(l, 0.55, 0.04, 1.45, 0.02, s.white, 0, 0.44, 0.1)
  }
  // Towels and robes by the door.
  const shelf = place(a, R.x1 - 0.3, -3.0, -PI / 2)
  h.box(shelf, 1.4, 1.8, 0.4, a.p.oakLight, 0, 0.9, 0)
  for (const y of [0.4, 0.85, 1.3]) linen(a, shelf, 1.3, 0.35, y, [s.white, s.white], 4, 0.25, Math.round(y * 10))
  doorway(a, 'z', R.x1, -5.45, -4.55, -1, { name: 'vitality', label: 'Sauna & steam door', leaf: a.p.oakLight, head: 2.3, word: 'SAUNA · STEAM', sub: 'Vitality rooms' })
  lightSwitch(a, R.x1 - 0.085, -5.85, Y(a, 1.2), -1, 0, 'Vitality room lights')
  light(a, -11.2, 2.6, -4.9, 2.6, 7, '#ffe2c4')
  light(a, -15.6, 2.1, -3.5, 0.9, 4, '#cfe3ff')
  void water
}

/** A frameless glass front with a hinged glass door, on a line along z at x. */
function glassFront(a: SA, _axis: 'z', x: number, z0: number, z1: number, d0: number, d1: number, ht: number, name: string, label: string) {
  const { h, g } = a
  h.span(g, a.x.glassPartition, x - 0.006, x + 0.006, Y(a, 0), Y(a, ht), z0, d0)
  h.span(g, a.x.glassPartition, x - 0.006, x + 0.006, Y(a, 0), Y(a, ht), d1, z1)
  h.span(g, a.x.chrome, x - 0.02, x + 0.02, Y(a, ht), Y(a, ht + 0.03), z0, z1)
  h.span(g, a.f.plaster, x - 0.075, x + 0.075, Y(a, ht + 0.03), Y(a, 3.53), z0, z1)
  doorway(a, 'z', x, d0, d1, 1, { name, label, leaf: a.x.glassPartition, head: ht - 0.02, frame: a.x.chrome, handle: a.f.brass })
}

/** The control panel outside a sauna or steam room: a touch screen with the room's set-point. */
function sauPanel(a: SA, z: number, word: string, sub: string) {
  const p = place(a, -13.8 + 0.1, z, PI / 2, a.g, Y(a, 1.4))
  a.h.box(p, 0.22, 0.14, 0.02, a.x.blackGlass, 0, 0, 0)
  a.h.box(p, 0.19, 0.11, 0.004, a.x.plate(word, sub), 0, 0, 0.012)
  return p
}

/* ======================================================================================
 * 1-07 · the relaxation lounge and tea room, over the pool deck
 * 1-08 · the rear cross corridor that leads to it
 * ==================================================================================== */

export function buildRelax(a: SA) {
  const { h, s, g, f, p } = a
  const R = L1R.relax
  lay(a, s.yogaOak, R)
  const H = 3.0
  lid(a, f.ceiling, R, H + 0.05)
  // A slatted oak raft under the ceiling, a cove of light round it.
  for (let x = R.x0 + 1.2; x < R.x1 - 1.2; x += 0.16) h.span(g, p.oakLight, x, x + 0.05, Y(a, H - 0.12), Y(a, H), R.z0 + 1.4, R.z1 - 1.4)
  h.span(g, a.lit.led, R.x0 + 1.1, R.x1 - 1.1, Y(a, H + 0.02), Y(a, H + 0.03), R.z0 + 1.3, R.z0 + 1.35)
  h.span(g, a.lit.led, R.x0 + 1.1, R.x1 - 1.1, Y(a, H + 0.02), Y(a, H + 0.03), R.z1 - 1.35, R.z1 - 1.3)
  // Walls: the lounge's own on the vestibule and the corridor; the gym's face lined.
  wz(a, f.plaster, R.x0, R.z0, R.z1)
  wx(a, f.plaster, R.z1, R.x0, R.x1, [[-0.8, 0.8, 2.4]])
  line(a, f.travertine, 'z', R.x0, R.z0 + 0.1, R.z1 - 0.1, 1, 0, H)
  line(a, f.travertine, 'z', R.x1, R.z0 + 0.1, R.z1 - 0.1, -1, 0, H)
  for (let z = R.z0 + 0.6; z < R.z1 - 0.4; z += 0.22) h.span(g, p.oakLight, R.x0 + 0.087, R.x0 + 0.12, Y(a, 0.15), Y(a, H - 0.1), z, z + 0.06)
  line(a, f.travertine, 'x', R.z1, R.x0 + 0.1, R.x1 - 0.1, -1, 0, H)
  glazing(a, 'x', R.z0 + 0.02, R.x0 + 0.1, R.x1 - 0.1, 1, H)
  h.drape(g, R.z0 + 0.25, R.x0 + 0.2, R.x1 - 0.2, Y(a, 0.02), Y(a, H - 0.05), 38, 0.04, f.sheer)
  doorway(a, 'x', R.z1, -0.8, 0.8, -1, { name: 'relax', label: 'Relaxation lounge doors', leaf: p.oakLight, head: 2.4, double: true })
  // A long wool rug, and the row of loungers on it facing the pool deck.
  h.span(g, f.rugLounge, R.x0 + 0.6, R.x1 - 2.0, Y(a, 0), Y(a, 0.012), R.z0 + 0.5, R.z0 + 3.2)
  for (let i = 0; i < 5; i++) {
    const x = -4.9 + i * 1.75
    lounger(a, x, R.z0 + 1.95, i)
    if (i < 4) {
      const t = place(a, x + 0.88, R.z0 + 1.35, 0)
      h.cyl(t, 0.18, 0.18, 0.03, f.stone, 0, 0.5, 0, 24)
      h.cyl(t, 0.03, 0.05, 0.5, f.bronze, 0, 0.25, 0, 12)
      h.cyl(t, 0.04, 0.035, 0.08, f.ceramic, 0.05, 0.555, 0.02, 12)
      if (i % 2 === 0) h.books(t, -0.05, -0.03, 0.515, 2)
    }
  }
  // Two canopied daybeds on the west wall for couples.
  for (const z of [-21.6, -19.2]) {
    const d = place(a, R.x0 + 1.05, z, PI / 2)
    h.box(d, 2.0, 0.32, 1.6, f.walnut, 0, 0.16, 0)
    h.soft(d, 1.95, 0.16, 1.55, 0.06, f.boucle, 0, 0.4, 0)
    for (const sx of [-0.7, 0.7]) h.soft(d, 0.5, 0.32, 0.14, 0.06, f.linen, sx, 0.62, -0.66)
    h.soft(d, 1.6, 0.04, 0.6, 0.02, s.sage, 0.1, 0.49, 0.35)
    for (const [sx, sz] of [[-0.97, -0.77], [0.97, -0.77], [-0.97, 0.77], [0.97, 0.77]]) h.box(d, 0.04, 2.2, 0.04, f.walnut, sx, 1.1, sz)
    h.box(d, 2.0, 0.06, 1.6, f.walnut, 0, 2.2, 0)
    h.drapeZ(d, -0.95, -0.75, 0.75, 0.3, 2.15, 9, 0.03, f.sheer)
  }
  // The tea room at the east end: the tea bar on the gym wall, a low table with four chairs.
  const bar = place(a, R.x1 - 0.42, -19.4, -PI / 2)
  h.box(bar, 3.2, 0.86, 0.6, f.walnut, 0, 0.43, 0)
  h.box(bar, 3.24, 0.04, 0.64, f.stone, 0, 0.88, 0)
  h.box(bar, 3.2, 0.9, 0.3, p.oakLight, 0, 1.75, -0.18)
  for (const y of [1.35, 1.75]) h.box(bar, 3.1, 0.025, 0.28, f.stone, 0, y, -0.16)
  for (let i = 0; i < 12; i++) h.cyl(bar, 0.05, 0.05, 0.14, i % 3 ? f.ceramic : f.bronze, -1.4 + i * 0.25, (i % 2 ? 1.35 : 1.75) + 0.085, -0.16, 14)
  // Hot water urn, two infused-water dispensers, honey and a fruit bowl, a cup tray.
  h.cyl(bar, 0.14, 0.15, 0.42, a.x.steel, -1.1, 1.11, 0.0, 20)
  h.box(bar, 0.04, 0.06, 0.08, a.x.steelDark, -1.1, 0.98, 0.17)
  for (const x of [-0.6, -0.2]) {
    h.cyl(bar, 0.11, 0.11, 0.38, f.clearGlass, x, 1.09, 0.0, 20)
    h.cyl(bar, 0.1, 0.1, 0.26, a.x.water, x, 1.04, 0.0, 16)
    h.cyl(bar, 0.12, 0.11, 0.04, f.walnut, x, 0.92, 0.0, 16)
  }
  h.cyl(bar, 0.2, 0.13, 0.1, f.ceramicDark, 0.5, 0.95, 0.05, 24)
  for (let i = 0; i < 6; i++) h.bead(bar, 0.04, i % 2 ? a.x.produce : a.x.produceOrange, 0.42 + (i % 3) * 0.07, 1.0, 0.0 + Math.floor(i / 3) * 0.08)
  for (let i = 0; i < 8; i++) h.cyl(bar, 0.04, 0.03, 0.06, f.ceramic, 1.0 + (i % 4) * 0.12, 0.93, -0.05 + Math.floor(i / 4) * 0.12, 12)
  const kettle = mover('tea_urn_glow')
  bar.add(kettle)
  const lampK = h.cyl(kettle, 0.01, 0.01, 0.006, s.green, -1.1, 1.0, 0.15, 8)
  lampK.rotation.x = PI / 2
  toggle(bar, 'tea_urn', 'Hot water urn', true, (on) => (lampK.visible = on))
  for (let i = 0; i < 4; i++) cabinetDoor(a, bar, `tea_cab_${i}`, 'Tea bar cupboard', [-1.55 + i * 0.78, 0.08, 0.305], [1, 0], [0, 1], 0.76, 0.72, f.walnut)
  const tea = place(a, 1.4, -19.6, 0)
  h.cyl(tea, 0.55, 0.55, 0.04, f.stone, 0, 0.42, 0, 36)
  h.cyl(tea, 0.08, 0.2, 0.4, f.bronze, 0, 0.2, 0, 16)
  for (let i = 0; i < 2; i++) h.cyl(tea, 0.05, 0.04, 0.06, f.ceramic, -0.15 + i * 0.3, 0.47, 0.1, 12)
  h.cyl(tea, 0.08, 0.07, 0.13, f.ceramicDark, 0, 0.505, -0.1, 16)
  for (let k = 0; k < 4; k++) {
    const ang = (k / 4) * PI * 2 + PI / 4
    const c = place(a, 1.4 + Math.sin(ang) * 1.0, -19.6 + Math.cos(ang) * 1.0, ang + PI)
    h.soft(c, 0.72, 0.42, 0.72, 0.08, f.boucle, 0, 0.21, 0)
    h.soft(c, 0.72, 0.38, 0.16, 0.07, f.boucle, 0, 0.55, -0.3)
    for (const sx of [-0.33, 0.33]) h.soft(c, 0.12, 0.2, 0.62, 0.05, f.boucle, sx, 0.5, 0)
  }
  // Lamps and plants.
  for (const [x, z] of [[-5.5, -22.9], [4.8, -25.2]] as const) potted(a, x, z, 1.25)
  h.tree(place(a, 0, 0), -5.5, -25.2, 2.1, 4)
  lightSwitch(a, 1.1, R.z1 - 0.085, Y(a, 1.2), 0, -1, 'Lounge lights (dim)')
  light(a, -2.0, 2.6, -22.5, 2.4, 8, '#ffd6a8')
  light(a, 3.4, 2.6, -19.6, 2.2, 6, '#ffd6a8')
  info(a, { min: v(R.x0, a.fl, R.z0), max: v(R.x1, a.fl + 1.0, R.z0 + 3.2) }, {
    title: 'Relaxation Lounge & Tea Room', kind: 'Spa · 1-07',
    body: 'The quiet room after treatments, over the pool deck behind full-height sheers: five heated zero-gravity loungers in a row on a wool rug, two canopied daybeds for couples, a slatted oak raft overhead with warm coves, travertine and oak-batten walls. At the east end, the tea room: a walnut and stone tea bar with chests of loose-leaf teas, a hot-water urn, infused waters, honey and fruit, and a low tea table for four.',
    specs: ['11.5 × 9.0 m, ceiling 3.0 m', '5 loungers, 2 daybeds, tea table for 4', 'Pool-deck view'],
  }, 'relax')
}

/** A heated relaxation lounger: a timber cradle, an upholstered pad in a zero-gravity curve. */
function lounger(a: SA, x: number, z: number, n: number) {
  const { h, f } = a
  const l = place(a, x, z, 0)
  h.box(l, 0.7, 0.3, 1.0, f.walnut, 0, 0.18, 0.2)
  h.box(l, 0.6, 0.06, 1.0, f.walnut, 0, 0.36, 0.2)
  const back = new Group()
  back.position.set(0, 0.42, 0.65)
  back.rotation.x = 0.85
  l.add(back)
  h.soft(back, 0.66, 0.1, 0.85, 0.05, f.boucle, 0, 0, 0.4)
  const foot = new Group()
  foot.position.set(0, 0.42, -0.25)
  foot.rotation.x = 0.35
  l.add(foot)
  h.soft(foot, 0.66, 0.1, 0.7, 0.05, f.boucle, 0, 0.02, -0.32)
  h.soft(l, 0.66, 0.1, 0.9, 0.05, f.boucle, 0, 0.44, 0.2)
  h.soft(l, 0.4, 0.12, 0.22, 0.05, f.linen, 0, 1.0, 1.08)
  h.soft(l, 0.6, 0.03, 0.5, 0.015, a.s.sage, 0, 0.51, -0.1)
  void n
}

export function buildRearCorridor(a: SA) {
  const { h, f, g, p } = a
  const R = L1R.rearCross
  lay(a, f.travertine, R)
  lid(a, f.ceiling, R, 2.95)
  for (let x = R.x0 + 1.0; x < R.x1 - 0.5; x += 2.0) h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, x, Y(a, 2.94), (R.z0 + R.z1) / 2, 14)
  // The reception's wall on the north side (its door is off the spa corridor).
  wx(a, f.plaster, R.z1, R.x0, 2.8)
  for (let x = R.x0 + 0.3; x < 2.6; x += 0.3) h.span(g, p.oakLight, x - 0.03, x + 0.03, Y(a, 0.18), Y(a, 2.83), R.z1 - 0.115, R.z1 - 0.075)
  h.span(g, f.stone, R.x0 + 0.1, 2.7, Y(a, 0), Y(a, 0.16), R.z1 - 0.1, R.z1 - 0.075)
  line(a, f.plaster, 'x', R.z0, R.x0 + 0.1, R.x1 - 0.1, 1, 0, 2.95)
  line(a, f.plaster, 'z', R.x1, R.z0 + 0.1, R.z1, -1, 0, 2.95)
  // A stone console with a bowl, opposite the lounge's doors; the spa's signs.
  h.span(g, f.stone, 1.4, 2.6, Y(a, 0.8), Y(a, 0.84), R.z1 - 0.48, R.z1 - 0.1)
  h.span(g, f.bronze, 1.45, 2.55, Y(a, 0), Y(a, 0.8), R.z1 - 0.42, R.z1 - 0.4)
  h.cyl(g, 0.16, 0.08, 0.1, f.ceramicDark, 2.0, Y(a, 0.89), R.z1 - 0.3, 20)
  h.orchid(g, 1.65, R.z1 - 0.3, Y(a, 0.84), 0.8)
  sign(a, 'x', R.z0, 0.0 + 1.6, 1.55, 1, 'RELAXATION LOUNGE', 'Tea room · quiet please', 0.5)
  sign(a, 'x', R.z1, -4.6, 1.55, -1, 'SPA RECEPTION', 'Via the spa corridor', 0.45)
  doorway(a, 'z', R.x0, -16.5, -14.9, 1, { name: 'rear_cross_w', label: 'Doors to the relaxation lounge', leaf: a.x.glassPartition, head: 2.4, double: true })
  doorway(a, 'x', R.z1, 3.3, 4.9, -1, { name: 'rear_cross_e', label: 'Doors to the spa', leaf: a.x.glassPartition, head: 2.4, double: true })
  lightSwitch(a, R.x1 - 0.085, R.z0 + 0.4, Y(a, 1.2), -1, 0, 'Corridor lights')
  light(a, -2.5, 2.6, -15.7, 2.0, 6, '#ffd9b0')
  light(a, 2.8, 2.6, -15.7, 2.0, 6, '#ffd9b0')
}

/* ======================================================================================
 * 1-09 · spa reception and spa retail
 * ==================================================================================== */

export function buildSpaReception(a: SA) {
  const { h, s, g, f, p } = a
  const R = L1R.reception
  lay(a, f.floor, R)
  lid(a, f.ceiling, R, 3.0)
  h.span(g, a.lit.led, R.x0 + 1.0, R.x1 - 1.0, Y(a, 2.92), Y(a, 2.93), (R.z0 + R.z1) / 2 - 1.6, (R.z0 + R.z1) / 2 + 1.6)
  h.span(g, f.soffit, R.x0 + 1.05, R.x1 - 1.05, Y(a, 2.85), Y(a, 2.92), (R.z0 + R.z1) / 2 - 1.55, (R.z0 + R.z1) / 2 + 1.55)
  wx(a, f.plaster, R.z1, R.x0, R.x1)
  doorway(a, 'z', R.x0, -12.0, -10.4, 1, { name: 'spa_reception', label: 'Spa reception doors', leaf: a.x.glassPartition, head: 2.4, double: true, frame: f.bronze })
  line(a, f.travertine, 'z', R.x0, R.z0 + 0.1, R.z1 - 0.1, 1, 0, 3.0)
  line(a, f.travertine, 'x', R.z1, R.x0 + 0.1, R.x1 - 0.1, -1, 0, 3.0)
  line(a, f.travertine, 'x', R.z0, R.x0 + 0.1, R.x1 - 0.1, 1, 0, 3.0)
  // The back wall: fluted oak, the spa's name in brass, a lit niche.
  for (let z = R.z0 + 0.2; z < R.z1 - 0.2; z += 0.06) h.span(g, p.oakLight, R.x1 - 0.12, R.x1 - 0.085, Y(a, 0), Y(a, 3.0), z, z + 0.045)
  h.box(g, 0.01, 0.3, 2.6, a.x.plate('TERRANOVA SPA', 'Wellness · Beauty · Rest'), R.x1 - 0.126, Y(a, 2.05), (R.z0 + R.z1) / 2)
  // The reception desk: a back-lit onyx front, a stone top, a walnut return; two stations.
  const D = place(a, 0.7, (R.z0 + R.z1) / 2, PI / 2)
  h.box(D, 2.6, 1.02, 0.08, f.onyx, 0, 0.51, 0.32)
  h.box(D, 2.8, 0.05, 0.75, f.stoneTop, 0, 1.06, 0.05)
  h.box(D, 2.6, 0.74, 0.6, f.walnut, 0, 0.37, -0.05)
  h.box(D, 2.6, 0.035, 0.6, f.stone, 0, 0.76, -0.05)
  for (const sx of [-0.6, 0.6]) {
    h.box(D, 0.5, 0.32, 0.02, a.x.blackGlass, sx, 1.0, -0.2)
    h.box(D, 0.46, 0.28, 0.004, a.x.screenPms, sx, 1.0, -0.188)
    h.box(D, 0.4, 0.02, 0.14, a.p.plastic, sx, 0.79, -0.05)
    const ch = place(a, 1.25, (R.z0 + R.z1) / 2 + sx, -PI / 2)
    h.cyl(ch, 0.27, 0.27, 0.06, a.p.plastic, 0, 0.05, 0, 5)
    h.cyl(ch, 0.025, 0.025, 0.42, a.x.chrome, 0, 0.27, 0, 10)
    h.soft(ch, 0.48, 0.08, 0.46, 0.04, f.leather, 0, 0.5, 0)
    h.soft(ch, 0.46, 0.45, 0.07, 0.04, f.leather, 0, 0.78, -0.22)
  }
  h.orchid(D, -1.15, 0.15, 1.085, 1)
  h.cyl(D, 0.05, 0.06, 0.02, f.brass, 1.15, 1.095, 0.2, 18)
  const bell = h.sphere(D, 0.035, f.brass, 1.15, 1.11, 0.2)
  bell.scale.y = 0.6
  for (let i = 0; i < 3; i++) drawer(a, D, `desk_${i}`, 'Desk drawer', [-1.0 + i * 0.5, 0.62, -0.25], [0.46, 0.16, 0.5], f.walnut, [0, -1], 0.35)
  info(a, D, {
    title: 'Spa Reception', kind: 'Spa · 1-09',
    body: 'Guests are welcomed here, checked in, offered a consultation and a herbal infusion, and walked to the changing rooms. A back-lit honey-onyx desk front under a honed stone top, with two booking stations; behind, the spa\'s name in brass on fluted oak.',
    specs: ['Treatments by booking 09:00–22:00', 'Couples\' suites, signature rituals, salon', 'Retail: the spa\'s own oils and skincare'],
  }, 'desk')
  // The retail wall on the south side: lit glass shelves on bronze, products in rows.
  const shelf = place(a, -2.4, R.z0 + 0.38, 0)
  h.box(shelf, 4.6, 2.5, 0.3, p.oakLight, 0, 1.35, -0.12)
  h.box(shelf, 4.7, 0.6, 0.48, f.walnut, 0, 0.3, 0.02)
  h.box(shelf, 4.72, 0.03, 0.5, f.stone, 0, 0.615, 0.02)
  for (const y of [1.0, 1.4, 1.8, 2.2]) {
    h.box(shelf, 4.4, 0.012, 0.28, f.clearGlass, 0, y, 0.02)
    h.box(shelf, 4.4, 0.006, 0.02, a.lit.led, 0, y + 0.37, -0.1)
    for (let i = 0; i < 18; i++) {
      const x = -2.05 + i * 0.24
      const kind = (i + Math.round(y * 10)) % 4
      if (kind === 0) h.cyl(shelf, 0.035, 0.035, 0.18, a.f.bottle, x, y + 0.096, 0.02, 12)
      else if (kind === 1) h.cyl(shelf, 0.045, 0.045, 0.08, f.ceramic, x, y + 0.046, 0.02, 14)
      else if (kind === 2) h.box(shelf, 0.08, 0.16, 0.05, s.cream, x, y + 0.086, 0.02)
      else h.cyl(shelf, 0.028, 0.03, 0.14, f.bronze, x, y + 0.076, 0.02, 12)
    }
  }
  for (let i = 0; i < 6; i++) cabinetDoor(a, shelf, `retail_${i}`, 'Retail stock cupboard', [-2.32 + i * 0.775, 0.05, 0.265], [1, 0], [0, 1], 0.76, 0.52, f.walnut)
  info(a, shelf, {
    title: 'Spa Retail', kind: 'Products',
    body: 'The spa\'s own range used in its treatments: aromatherapy body oils, sea-salt scrubs, cleansers, serums and night creams, bath soaks, candles and diffusers, and gift sets; boxed stock in the cupboards below.',
    specs: ['Aromatherapy oils from ₹2,400', 'Gift sets and vouchers', 'Testers at the display table'],
  }, 'retail')
  // A display table in the middle: a stone plinth with a tester tray.
  h.span(g, f.stoneDark, -3.4, -2.0, Y(a, 0), Y(a, 0.82), -11.6, -10.8)
  h.span(g, f.stone, -3.45, -1.95, Y(a, 0.82), Y(a, 0.86), -11.65, -10.75)
  for (let i = 0; i < 7; i++) h.cyl(g, 0.03, 0.03, 0.15, i % 2 ? a.f.bottle : f.bronze, -3.2 + i * 0.18, Y(a, 0.935), -11.2 + (i % 2) * 0.12, 12)
  h.orchid(g, -2.15, -11.2, Y(a, 0.86), 0.7)
  // The waiting lounge on the north side: a sofa, two armchairs, a low table.
  const sofa = place(a, -2.5, R.z1 - 0.55, PI)
  h.soft(sofa, 2.2, 0.42, 0.85, 0.08, f.boucle, 0, 0.21, 0)
  h.soft(sofa, 2.2, 0.42, 0.18, 0.08, f.boucle, 0, 0.55, 0.34)
  for (const sx of [-1.02, 1.02]) h.soft(sofa, 0.16, 0.24, 0.85, 0.06, f.boucle, sx, 0.52, 0)
  for (const sx of [-0.55, 0.55]) h.soft(sofa, 0.45, 0.4, 0.14, 0.06, s.sage, sx, 0.62, 0.22)
  h.span(g, f.rugLounge, -4.6, -0.4, Y(a, 0), Y(a, 0.012), -10.2, R.z1 - 0.2)
  h.cyl(g, 0.5, 0.5, 0.05, f.stone, -2.5, Y(a, 0.4), -9.5, 32)
  h.cyl(g, 0.36, 0.42, 0.37, f.walnut, -2.5, Y(a, 0.185), -9.5, 32)
  h.books(g, -2.6, -9.5, Y(a, 0.425), 2)
  for (const x of [-4.3, -0.7]) {
    const c = place(a, x, -9.5, x < -2 ? PI / 2 : -PI / 2)
    h.soft(c, 0.72, 0.42, 0.72, 0.08, f.leather, 0, 0.21, 0)
    h.soft(c, 0.72, 0.42, 0.15, 0.07, f.leather, 0, 0.58, -0.3)
    for (const sx of [-0.33, 0.33]) h.soft(c, 0.12, 0.22, 0.65, 0.05, f.leather, sx, 0.52, 0)
  }
  potted(a, R.x0 + 0.4, R.z1 - 0.4, 1.2)
  potted(a, R.x1 - 0.5, R.z0 + 0.5, 1.2)
  lightSwitch(a, R.x0 + 0.085, -12.35, Y(a, 1.2), 1, 0, 'Reception lights')
  light(a, -1.5, 2.6, -11.2, 2.8, 8, '#ffdcb5')
  light(a, -2.5, 2.6, -9.2, 1.8, 6, '#ffdcb5')
}

/* ======================================================================================
 * 1-10 · the salon and beauty services
 * ==================================================================================== */

export function buildSalon(a: SA) {
  const { h, s, g, f, p } = a
  const R = L1R.salon
  lay(a, p.greyMarbleHoned ?? f.stone, R)
  lid(a, f.ceiling, R, 2.95)
  wx(a, f.plaster, R.z1, R.x0, R.x1)
  doorway(a, 'z', R.x1, -5.4, -4.5, -1, { name: 'salon', label: 'Salon door', leaf: f.walnut, head: 2.3 })
  line(a, f.plaster, 'x', R.z0, R.x0 + 0.1, R.x1 - 0.1, 1, 0, 2.95)
  line(a, f.plaster, 'x', R.z1, R.x0 + 0.1, R.x1 - 0.1, -1, 0, 2.95)
  line(a, f.plaster, 'z', R.x1, R.z0 + 0.1, R.z1 - 0.1, -1, 0, 2.95)
  line(a, a.x.wallTile, 'z', R.x0, R.z0 + 0.1, R.z1 - 0.1, 1, 0, 2.95)
  for (let x = -5.5; x < 2.6; x += 1.4) h.span(g, a.lit.led, x, x + 1.0, Y(a, 2.93), Y(a, 2.94), -5.05, -4.95)
  // Four styling stations on the west wall: a lit mirror, a walnut console, a hydraulic chair.
  ;[-7.25, -5.85, -4.45, -3.05].forEach((z, i) => {
    const st = place(a, R.x0 + 0.1, z, PI / 2)
    h.box(st, 1.0, 1.5, 0.02, f.mirror, 0, 1.45, 0.03)
    for (const sx of [-0.53, 0.53]) h.box(st, 0.04, 1.5, 0.03, a.lit.lamp, sx, 1.45, 0.03)
    h.box(st, 1.1, 0.04, 0.38, f.walnut, 0, 0.82, 0.2)
    h.box(st, 1.1, 0.1, 0.38, f.walnut, 0, 0.75, 0.2)
    for (let k = 0; k < 4; k++) h.cyl(st, 0.03, 0.03, 0.16, k % 2 ? f.bronze : a.f.bottle, -0.4 + k * 0.1, 0.92, 0.25, 10)
    h.box(st, 0.22, 0.06, 0.1, a.p.plastic, 0.35, 0.87, 0.24)
    drawer(a, st, `station_${i}`, 'Station drawer', [0.0, 0.75, 0.22], [0.9, 0.09, 0.34], f.walnut, [0, 1], 0.28)
    const chair = new Group()
    chair.name = `anim_salon_chair_${i}`
    chair.position.set(0, 0, 1.05)
    st.add(chair)
    h.cyl(chair, 0.3, 0.3, 0.04, a.x.chrome, 0, 0.02, 0, 32)
    h.cyl(chair, 0.06, 0.06, 0.4, a.x.chrome, 0, 0.24, 0, 16)
    const seat = new Group()
    chair.add(seat)
    h.soft(seat, 0.56, 0.12, 0.52, 0.05, s.leatherBlack, 0, 0.5, 0)
    h.soft(seat, 0.54, 0.6, 0.1, 0.05, s.leatherBlack, 0, 0.88, 0.25)
    for (const sx of [-0.31, 0.31]) h.soft(seat, 0.08, 0.06, 0.45, 0.03, s.leatherBlack, sx, 0.68, 0.02)
    tube(seat, [-0.15, 0.2, -0.38], [0.15, 0.2, -0.38], 0.012, a.x.chrome, 8)
    tube(seat, [-0.15, 0.2, -0.38], [-0.15, 0.44, -0.2], 0.012, a.x.chrome, 8)
    tube(seat, [0.15, 0.2, -0.38], [0.15, 0.44, -0.2], 0.012, a.x.chrome, 8)
    let t = 0
    toggle(st, `salon_chair_${i}`, 'Styling chair · raise and turn', false, (on) => {
      const from = t
      const to = on ? 1 : 0
      a.anim.run({
        tick: (dt) => {
          t += Math.sign(to - from) * dt * 1.4
          t = Math.max(0, Math.min(1, t))
          seat.position.y = t * 0.12
          chair.rotation.y = t * PI
          return t !== to
        },
      })
    })
  })
  // Two backwash units on the south wall: a tilting ceramic bowl, a reclined chair.
  for (const [i, x] of [[0, -1.3], [1, 0.0]] as const) {
    const b = place(a, x, R.z0 + 0.12, 0)
    h.box(b, 0.62, 0.86, 0.52, f.walnut, 0, 0.43, 0.26)
    h.cyl(b, 0.27, 0.22, 0.2, a.x.porcelain, 0, 0.95, 0.35, 24)
    tube(b, [0.18, 0.95, 0.12], [0.18, 1.1, 0.12], 0.01, a.x.chrome, 8)
    h.soft(b, 0.58, 0.12, 0.6, 0.05, s.leatherBlack, 0, 0.5, 0.95)
    h.soft(b, 0.58, 0.1, 0.62, 0.05, s.leatherBlack, 0, 0.7, 0.62).rotation.x = 0.7
    h.soft(b, 0.5, 0.08, 0.5, 0.04, s.leatherBlack, 0, 0.42, 1.45).rotation.x = -0.25
    info(a, b, { title: 'Backwash unit', kind: 'Salon', body: 'A tilting ceramic basin on a walnut cabinet with a thermostatic spray, and a reclining leather chair with leg rest: shampoo, treatment and head massage.', specs: [`Bay ${i + 1}`] }, `backwash_${i}`)
  }
  // A hood dryer on its stand, by the backwash.
  const dryer = place(a, 1.5, R.z0 + 0.7, 0)
  h.cyl(dryer, 0.28, 0.32, 0.04, a.x.chrome, 0, 0.02, 0, 24)
  h.cyl(dryer, 0.025, 0.025, 1.4, a.x.chrome, 0, 0.72, 0, 10)
  const hood = h.sphere(dryer, 0.3, a.x.whiteSheet, 0, 1.55, 0.18)
  hood.scale.set(1, 0.85, 1)
  const dryG = mover('dryer_lamp')
  dryer.add(dryG)
  const dryLamp = h.cyl(dryG, 0.012, 0.012, 0.01, s.green, 0.2, 1.4, 0.3, 8)
  toggle(dryer, 'salon_dryer', 'Hood dryer', false, (on) => (dryLamp.visible = on))
  // The nail bar on the north wall: a pedicure throne with a foot basin, a manicure table for two.
  const ped = place(a, -1.0, R.z1 - 0.55, PI)
  h.box(ped, 0.8, 0.45, 0.6, f.walnut, 0, 0.225, 0.15)
  h.soft(ped, 0.74, 0.12, 0.6, 0.05, f.leather, 0, 0.52, 0.15)
  h.soft(ped, 0.74, 0.6, 0.12, 0.05, f.leather, 0, 0.86, 0.42)
  for (const sx of [-0.38, 0.38]) h.soft(ped, 0.1, 0.12, 0.55, 0.04, f.leather, sx, 0.68, 0.15)
  h.cyl(ped, 0.24, 0.2, 0.22, a.x.porcelain, 0, 0.11, -0.55, 24)
  const tubG = mover('pedicure_water')
  ped.add(tubG)
  const tub = h.cyl(tubG, 0.21, 0.21, 0.01, a.x.water, 0, 0.18, -0.55, 24)
  tub.visible = false
  toggle(ped, 'pedicure', 'Pedicure spa · fill and jets', false, (on) => (tub.visible = on))
  const man = place(a, 1.3, R.z1 - 0.65, 0)
  h.box(man, 1.2, 0.04, 0.5, f.stone, 0, 0.75, 0)
  h.box(man, 1.15, 0.7, 0.45, f.walnut, 0, 0.36, 0)
  h.cyl(man, 0.06, 0.06, 0.02, a.lit.lamp, 0.4, 1.12, 0, 16)
  tube(man, [0.45, 0.77, -0.15], [0.4, 1.1, 0], 0.01, f.brass, 8)
  for (let i = 0; i < 10; i++) h.cyl(man, 0.012, 0.012, 0.06, i % 3 ? a.x.roseBlush ?? f.bronze : a.x.berry ?? f.bronze, -0.45 + (i % 5) * 0.05, 0.8, -0.12 + Math.floor(i / 5) * 0.04, 8)
  for (const sz of [-0.6, 0.6]) {
    const c = place(a, 1.3, R.z1 - 0.65 + sz, sz > 0 ? PI : 0)
    h.soft(c, 0.48, 0.08, 0.46, 0.04, f.boucle, 0, 0.47, 0)
    h.soft(c, 0.46, 0.4, 0.08, 0.04, f.boucle, 0, 0.72, -0.2)
    h.cyl(c, 0.2, 0.2, 0.02, f.bronze, 0, 0.01, 0, 16)
    h.cyl(c, 0.02, 0.02, 0.44, f.bronze, 0, 0.23, 0, 8)
  }
  // The colour bar and dispensary on the east wall, by the door: a sink, a towel cabinet.
  const bar = place(a, R.x1 - 0.4, -7.0, -PI / 2)
  h.box(bar, 1.6, 0.86, 0.55, f.walnut, 0, 0.43, 0)
  h.box(bar, 1.62, 0.04, 0.6, f.stone, 0, 0.88, 0.02)
  h.box(bar, 0.4, 0.01, 0.34, a.x.steelDark, -0.4, 0.905, 0.03)
  tube(bar, [-0.4, 0.9, -0.2], [-0.4, 1.15, -0.2], 0.01, a.x.chrome, 8)
  for (let i = 0; i < 8; i++) h.box(bar, 0.07, 0.2, 0.05, i % 2 ? s.cream : a.f.bottle, 0.2 + (i % 4) * 0.12, 1.5 + Math.floor(i / 4) * 0.35, -0.18)
  for (const y of [1.39, 1.74]) h.box(bar, 1.5, 0.02, 0.24, f.walnut, 0, y, -0.16)
  for (let i = 0; i < 2; i++) cabinetDoor(a, bar, `colour_${i}`, 'Colour dispensary', [-0.78 + i * 0.78, 0.08, 0.28], [1, 0], [0, 1], 0.76, 0.72, f.walnut)
  const tow = place(a, R.x1 - 0.32, -3.0, -PI / 2)
  h.box(tow, 0.9, 1.9, 0.45, f.walnut, 0, 0.95, 0)
  cabinetDoor(a, tow, 'salon_towels', 'Towel cupboard', [-0.44, 0.05, 0.23], [1, 0], [0, 1], 0.88, 1.8, f.walnut)
  for (const y of [0.4, 0.9, 1.4]) linen(a, tow, 0.8, 0.38, y, [a.p.towelGrey ?? s.taupe, s.white], 3, 0.3, Math.round(y * 9))
  lightSwitch(a, R.x1 - 0.085, -5.8, Y(a, 1.2), -1, 0, 'Salon lights')
  light(a, -4.4, 2.6, -5.0, 3.0, 7, '#fff0dc')
  light(a, 0.6, 2.6, -5.0, 2.4, 7, '#fff0dc')
  info(a, { min: v(R.x0, a.fl, R.z0), max: v(R.x0 + 1.6, a.fl + 2.4, R.z1) }, {
    title: 'Salon & Beauty Services', kind: 'Spa · 1-10',
    body: 'Hair, nails and grooming: four styling stations with lit mirrors and hydraulic chairs that raise and turn, two backwash units with reclining chairs, a hood dryer, a pedicure throne with a whirlpool basin and a manicure table for two, a colour bar with its own sink, and a towel cupboard. Honed grey marble underfoot.',
    specs: ['8.9 × 6.0 m, ceiling 2.95 m', '4 stations, 2 backwash, 1 pedicure, 1 manicure', 'Colour bar and dispensary'],
  }, 'salon')
}

/* ======================================================================================
 * 1-11 · linen, housekeeping and risers   ·   1-12 · AHU and plant room
 * ==================================================================================== */


export function buildLinenHK(a: SA) {
  const { h, s, g } = a
  const R = L1R.linenHK
  lay(a, s.vinyl, R)
  lid(a, s.paintWall, R, 2.95)
  ledPanels(a, R, 2.95, 2.6, true)
  wx(a, s.block, R.z1, R.x0, R.x1)
  for (const [ax, at, f0, f1, fc] of [['x', R.z0, R.x0, R.x1, 1], ['x', R.z1, R.x0, R.x1, -1], ['z', R.x0, R.z0, R.z1, 1], ['z', R.x1, R.z0, R.z1, -1]] as const) line(a, s.paintWall, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, 2.7)
  doorway(a, 'z', R.x1, LINEN1_DOOR.z0, LINEN1_DOOR.z1, -1, { name: 'linen_hk_1', label: 'Linen room door', leaf: a.x.steelDark, head: 2.2, kick: true, word: 'LINEN · HOUSEKEEPING', sub: 'Staff only' })
  // The risers at the west end, behind a partition with two access doors.
  wz(a, s.block, -4.7, R.z0, R.z1, [[-1.7, -0.9, 2.1], [0.3, 1.1, 2.1]], 2.7)
  for (const [z0, n] of [[-1.7, 'PLUMBING RISER'], [0.3, 'ELECTRICAL RISER']] as const) {
    doorway(a, 'z', -4.7, z0, z0 + 0.8, -1, { name: `riser1_${z0}`, label: `${n.toLowerCase()} access`, leaf: s.panelGrey, head: 2.1, frame: s.rack, word: n, sub: 'Authorised access' })
  }
  pipe(a, [-5.6, 0, -1.4], [-5.6, 3.5, -1.4], 0.06, s.pipeGreen)
  pipe(a, [-5.3, 0, -1.4], [-5.3, 3.5, -1.4], 0.06, s.pipeGreen)
  pipe(a, [-5.6, 0, -0.6], [-5.6, 3.5, -0.6], 0.08, a.x.iron)
  pipe(a, [-5.3, 0, -0.6], [-5.3, 3.5, -0.6], 0.04, s.pipeBlue)
  cableTray(a, 'z', -5.85, 0.2, 1.9, 0.0, 0.3)
  for (let y = 0.5; y < 3.0; y += 0.8) h.span(g, s.galv, -5.95, -5.75, Y(a, y), Y(a, y + 0.05), 0.2, 1.9)
  // Linen shelving on the long walls; two trolleys parked; the slop sink; the chute; chemicals.
  shelving(a, 'x', R.z0, -4.5, 1.6, 1, { depth: 0.55, levels: 6, fill: (b, w, d, y, bay, lv) => lv > 0 && linen(a, b, w, d, y, lv > 3 ? [s.white, s.cream] : [s.white, s.white, s.taupe], 3, 0.24, bay * 5 + lv + 40) })
  shelving(a, 'x', R.z1, -4.5, -0.6, -1, { depth: 0.45, levels: 5, fill: (b, w, d, y, bay, lv) => lv > 0 && (lv === 1 ? totes(a, b, w, d, y, s.hdpe) : linen(a, b, w, d, y, [s.white], 3, 0.2, bay + lv + 70)) })
  hkTrolley(a, -2.4, -0.1, 0)
  hkTrolley(a, -0.6, 0.6, 0)
  const sink = place(a, R.x1 - 0.42, -1.45, -PI / 2)
  h.box(sink, 0.6, 0.5, 0.5, a.x.steel, 0, 0.25, 0)
  h.box(sink, 0.62, 0.3, 0.55, a.x.steel, 0, 0.75, 0)
  tube(sink, [0, 0.95, -0.22], [0, 1.2, -0.22], 0.012, a.x.chrome, 8)
  h.box(g, 0.6, 0.6, 0.012, s.panelGrey, 0.5, Y(a, 1.1), R.z1 - 0.085)
  h.box(g, 0.006, 0.08, 0.5, a.x.plate('LAUNDRY CHUTE', 'Soiled linen'), 0.5, Y(a, 1.6), R.z1 - 0.085)
  const chem = place(a, 1.4, R.z1 - 0.33, PI)
  h.box(chem, 0.9, 1.8, 0.45, s.yellow, 0, 0.9, 0)
  cabinetDoor(a, chem, 'chem_1', 'Chemical store (COSHH)', [-0.44, 0.05, 0.23], [1, 0], [0, 1], 0.88, 1.75, s.yellow)
  lightSwitch(a, R.x1 - 0.085, 1.6, Y(a, 1.2), -1, 0, 'Linen room lights')
  light(a, -1.5, 2.4, 0, 2.0, 6, '#f4f1ea')
  info(a, { min: v(-4.5, a.fl, R.z0), max: v(1.6, a.fl + 2.0, R.z0 + 0.7) }, {
    title: 'Linen, Housekeeping & Risers', kind: 'Back of house · 1-11',
    body: 'The floor\'s housekeeping base: clean linen on stainless shelving, two housekeeping trolleys stocked for the shift, a stainless slop sink, the soiled-linen chute, a locked COSHH cupboard for chemicals, and — behind their own doors — the plumbing and electrical risers that serve the spa.',
    specs: ['8.9 × 4.0 m', 'Risers: CHW, domestic water, drainage, LV and data', 'Chute to the ground-floor laundry'],
  }, 'linen_hk')
}

export function buildPlant1(a: SA) {
  const { h, s, g } = a
  const R = L1R.plant
  lay(a, s.epoxyGreen, R)
  for (const [ax, at, f0, f1, fc] of [['x', R.z0, R.x0, R.x1, 1], ['x', R.z1, R.x0, R.x1, -1], ['z', R.x0, R.z0, R.z1, 1], ['z', R.x1, R.z0, R.z1, -1]] as const) line(a, s.block, ax, at, f0 + 0.08, f1 - 0.08, fc, 0, 3.5)
  doorway(a, 'z', R.x1, 4.6, 5.5, -1, { name: 'plant_1', label: 'Plant room door', leaf: a.x.steelDark, head: 2.2, kick: true, frame: s.rack, word: 'PLANT ROOM', sub: 'Authorised staff' })
  // Two AHUs on housekeeping pads with a 2 m maintenance aisle between them.
  h.span(g, s.concrete, -5.75, -1.25, Y(a, 0), Y(a, 0.1), 2.4, 4.1)
  h.span(g, s.concrete, -5.75, -2.0, Y(a, 0), Y(a, 0.1), 5.9, 7.45)
  ahu({ ...a, fl: a.fl + 0.1 } as SA, -3.5, 3.25, 0, 4.2, 1.4, 1.8, 1, 'AHU-1-01 · Spa & wellness')
  ahu({ ...a, fl: a.fl + 0.1 } as SA, -3.9, 6.7, PI, 3.5, 1.2, 1.6, 2, 'AHU-1-02 · Recreation & meetings')
  hazardFrame(a, { x0: -5.85, x1: -1.15, z0: 2.3, z1: 4.2 })
  hazardFrame(a, { x0: -5.85, x1: -1.9, z0: 5.8, z1: 7.55 })
  // Ducts up from them, and across under the slab.
  duct(a, 'x', 3.25, -6.0, -5.7, 2.0, 1.0, 1.4 - 0.9)
  h.span(g, s.galv, -1.3, -0.7, Y(a, 2.0), Y(a, 3.4), 2.8, 3.7)
  duct(a, 'z', -1.0, 3.7, 7.6, 2.75, 0.7, 0.5)
  duct(a, 'x', 4.9, -5.8, 2.4, 2.95, 0.9, 0.45, s.lagging)
  h.span(g, s.galv, -4.9, -4.3, Y(a, 1.75), Y(a, 3.0), 6.4, 7.0)
  // Chilled-water flow and return along the west wall, drops to each coil, valves; condensate.
  for (const [k, zz] of [[0, 2.55], [1, 2.85]] as const) {
    pipe(a, [-5.9, 0.4, zz], [-5.9, 3.3, zz], 0.055, k ? s.pipeBlue : s.pipeGreen)
    pipe(a, [-5.9, 3.3, zz], [2.6, 3.3, zz], 0.055, k ? s.pipeBlue : s.pipeGreen)
    pipe(a, [-5.9, 1.2, zz], [-5.0, 1.2, zz], 0.04, k ? s.pipeBlue : s.pipeGreen)
    valve(a, -5.5, 1.2, zz, 0.04, 'x')
  }
  pipe(a, [-5.1, 0.25, 3.95], [-5.1, 0.05, 4.4], 0.02, a.p.plasticGrey)
  h.cyl(g, 0.12, 0.12, 0.01, a.x.steel, -5.1, Y(a, 0.004), 4.5, 16)
  // The MCC panel by the door; a fire extinguisher; the signs.
  switchboard(a, 'z', R.x1, 2.5, -1, 2, { label: 'AHU motor control panel', word: 'MCC-1' })
  h.cyl(g, 0.08, 0.08, 0.5, s.red, R.x1 - 0.2, Y(a, 0.35), 6.2, 14)
  sign(a, 'z', R.x1, 6.6, 1.6, -1, 'HEARING PROTECTION', 'Must be worn', 0.32)
  cableTray(a, 'z', 2.2, 2.2, 7.6, 3.05)
  battens(a, { x0: R.x0, x1: R.x1, z0: R.z0, z1: R.z1 }, 3.0, false, 2.6)
  lightSwitch(a, R.x1 - 0.085, 5.8, Y(a, 1.2), -1, 0, 'Plant room lights')
  light(a, -1.5, 2.8, 5.0, 2.4, 7, '#eef2f5')
}

/* ======================================================================================
 * 1-15 · yoga, Pilates and meditation studio
 * ==================================================================================== */

export function buildYoga(a: SA) {
  const { h, s, g, f, p } = a
  const R = L1R.yoga
  lay(a, s.yogaOak, R)
  const H = 3.1
  lid(a, f.ceiling, R, H)
  for (let z = R.z0 + 0.6; z < R.z1 - 0.5; z += 0.18) h.span(g, p.oakLight, R.x0 + 1.0, R.x1 - 1.2, Y(a, H - 0.1), Y(a, H), z, z + 0.06)
  h.span(g, a.lit.led, R.x0 + 0.9, R.x1 - 1.1, Y(a, H - 0.11), Y(a, H - 0.1), R.z0 + 0.5, R.z0 + 0.54)
  h.span(g, a.lit.led, R.x0 + 0.9, R.x1 - 1.1, Y(a, H - 0.11), Y(a, H - 0.1), R.z1 - 0.54, R.z1 - 0.5)
  doorway(a, 'z', R.x0, -9.8, -8.2, 1, { name: 'yoga', label: 'Studio doors', leaf: p.oakLight, head: 2.4, double: true })
  line(a, f.plaster, 'z', R.x0, R.z0 + 0.1, R.z1 - 0.1, 1, 0, H)
  line(a, f.plaster, 'x', R.z1, R.x0 + 0.1, R.x1 - 0.1, -1, 0, H)
  line(a, f.plaster, 'x', R.z0, R.x0 + 0.1, R.x1 - 0.1, 1, 0, H)
  glazing(a, 'z', R.x1 - 0.02, R.z0 + 0.1, R.z1 - 0.1, -1, H)
  h.drapeZ(g, R.x1 - 0.25, R.z0 + 0.2, R.z1 - 0.2, Y(a, 0.02), Y(a, H - 0.05), 22, 0.04, f.sheer)
  // The mirror wall on the gym side, with a ballet barre in front.
  h.span(g, f.mirror, R.x0 + 1.4, R.x1 - 1.0, Y(a, 0.12), Y(a, 2.4), R.z0 + 0.088, R.z0 + 0.1)
  for (const x of [R.x0 + 1.6, (R.x0 + R.x1) / 2, R.x1 - 1.2]) tube(g, [x, Y(a, 1.0), R.z0 + 0.09], [x, Y(a, 1.0), R.z0 + 0.25], 0.012, f.bronze, 8)
  tube(g, [R.x0 + 1.5, Y(a, 1.0), R.z0 + 0.25], [R.x1 - 1.1, Y(a, 1.0), R.z0 + 0.25], 0.02, p.oakLight, 12)
  // Three Pilates reformers by the glass, their carriages on rails.
  ;[-11.15, -10.1, -9.05].forEach((z, i) => {
    const rf = place(a, 12.0, z, 0)
    h.box(rf, 2.4, 0.12, 0.62, p.oakLight, 0, 0.18, 0)
    for (const sx of [-1.1, 1.1]) for (const sz of [-0.25, 0.25]) h.box(rf, 0.06, 0.18, 0.06, p.oakLight, sx, 0.06, sz)
    for (const sz of [-0.2, 0.2]) h.box(rf, 2.2, 0.03, 0.04, a.x.chrome, 0, 0.255, sz)
    h.box(rf, 0.08, 0.45, 0.62, p.oakLight, -1.16, 0.45, 0)
    tube(rf, [-1.12, 0.62, -0.26], [-1.12, 0.62, 0.26], 0.015, a.x.chrome, 8)
    for (let k = 0; k < 4; k++) tube(rf, [-0.9, 0.3, -0.15 + k * 0.1], [-0.3, 0.3, -0.15 + k * 0.1], 0.008, s.yellow, 6)
    const car = drawer(a, rf, `reformer_${i}`, 'Reformer carriage', [0.0, 0.33, 0], [0.7, 0.08, 0.58], s.leatherBlack, [1, 0], 0.55, s.leatherBlack)
    h.soft(car, 0.68, 0.08, 0.56, 0.03, s.leatherBlack, 0, 0, 0)
    h.soft(car, 0.12, 0.12, 0.2, 0.04, s.leatherBlack, -0.3, 0.08, 0)
    for (const sz of [-0.18, 0.18]) h.box(car, 0.08, 0.14, 0.08, s.leatherBlack, -0.15, 0.1, sz)
    tube(rf, [1.1, 0.26, -0.15], [1.1, 1.85, -0.15], 0.015, a.x.chrome, 8)
    tube(rf, [1.1, 0.26, 0.15], [1.1, 1.85, 0.15], 0.015, a.x.chrome, 8)
    tube(rf, [1.1, 1.85, -0.15], [1.1, 1.85, 0.15], 0.015, a.x.chrome, 8)
  })
  // Yoga mats laid out in two rows facing the mirror, each with blocks and a strap.
  const matMats = [s.mat, s.matClay, s.matSand]
  for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
    const x = 6.9 + i * 1.0
    const z = -10.55 + row * 2.05
    h.span(g, matMats[(i + row) % 3], x - 0.3, x + 0.3, Y(a, 0), Y(a, 0.006), z - 0.92, z + 0.92)
    h.soft(g, 0.23, 0.08, 0.15, 0.02, s.cream, x + 0.38, Y(a, 0.04), z + 0.7)
    h.soft(g, 0.23, 0.08, 0.15, 0.02, s.cream, x + 0.38, Y(a, 0.12), z + 0.7)
  }
  // The meditation circle by the glass: floor cushions round a low table, a singing bowl.
  h.cyl(g, 1.25, 1.25, 0.012, f.rugLounge, 12.1, Y(a, 0.006), -7.2, 48)
  h.cyl(g, 0.32, 0.32, 0.04, f.walnut, 12.1, Y(a, 0.28), -7.2, 28)
  h.cyl(g, 0.06, 0.06, 0.26, f.walnut, 12.1, Y(a, 0.13), -7.2, 12)
  h.cyl(g, 0.1, 0.07, 0.07, f.bronze, 12.05, Y(a, 0.335), -7.15, 20)
  for (let k = 0; k < 3; k++) h.cyl(g, 0.03, 0.03, 0.09, p.wax, 12.2 + k * 0.05, Y(a, 0.345), -7.3 + k * 0.05, 12)
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * PI * 2
    h.cyl(g, 0.28, 0.3, 0.16, k % 2 ? s.matClay : s.sage, 12.1 + Math.sin(ang) * 0.85, Y(a, 0.08), -7.2 + Math.cos(ang) * 0.85, 24)
  }
  // Storage on the games-room wall: oak cupboards for mats, bolsters, blocks; a sound system.
  const cab = place(a, 7.9, R.z1 - 0.35, PI)
  h.box(cab, 3.6, 2.2, 0.5, p.oakLight, 0, 1.1, 0)
  for (let i = 0; i < 4; i++) cabinetDoor(a, cab, `yoga_store_${i}`, 'Prop cupboard', [-1.78 + i * 0.9, 0.06, 0.255], [1, 0], [0, 1], 0.88, 2.06, p.oakLight)
  for (let i = 0; i < 6; i++) h.cyl(cab, 0.07, 0.07, 0.4, matMats[i % 3], -1.4 + i * 0.12, 0.45, 0.0, 16).rotation.x = PI / 2
  for (let i = 0; i < 4; i++) h.cyl(cab, 0.12, 0.12, 0.62, s.sage, 0.2 + i * 0.26, 1.2, 0.05, 18).rotation.z = PI / 2
  const spk = place(a, 13.2, R.z1 - 0.25, PI)
  h.box(spk, 0.3, 0.5, 0.25, a.x.speaker ?? a.p.plastic, 0, 1.0, 0)
  let musicOn = false
  const noteG = mover('yoga_music')
  spk.add(noteG)
  const note = h.box(noteG, 0.03, 0.03, 0.005, s.blueLed, 0, 1.2, 0.13)
  toggle(spk, 'yoga_music', 'Studio sound system', false, (on) => ((musicOn = on), (note.visible = on)))
  void musicOn
  potted(a, R.x1 - 0.5, R.z0 + 0.5, 1.3)
  potted(a, R.x1 - 0.5, R.z1 - 0.5, 1.1)
  lightSwitch(a, R.x0 + 0.085, -10.3, Y(a, 1.2), 1, 0, 'Studio lights (dim)')
  light(a, 8.0, 2.8, -9.0, 2.6, 8, '#ffe0bd')
  light(a, 12.2, 2.8, -8.0, 2.0, 7, '#ffd6a8')
  info(a, { min: v(R.x0 + 1.0, a.fl, R.z0), max: v(R.x1, a.fl + 2.5, R.z1) }, {
    title: 'Yoga, Pilates & Meditation Studio', kind: 'Recreation · 1-15',
    body: 'A calm studio with glass to the north behind sheers: a sprung oak floor, a mirror wall with a barre, three oak Pilates reformers whose carriages run on their rails, six mats laid with blocks for a class, and a meditation circle of floor cushions round a low table with a singing bowl and candles. Props in oak cupboards; a slatted oak ceiling with warm coves on a dimmer.',
    specs: ['9.0 × 6.0 m, ceiling 3.1 m', '3 reformers, 6 mats, meditation circle for 6', 'Sprung floor, mirror wall, barre'],
  }, 'yoga')
}
