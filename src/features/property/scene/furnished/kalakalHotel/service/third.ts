import { Group, Vector3 } from 'three'
import { cabinetDoor, info, lightSwitch, toggle } from '../ground/interact'
import { panelWall } from '../ground/shell'
import { mover, tube } from '../first/parts'
import type { P2 } from '../lobby/parts'
import { DRUM } from '../plan'
import { ahu, coolingTower, doorway, duct, exitSign, guardRail, hazardFrame, lay, light, line, pipe, place, potted, sign, valve, waterTank, wx, type SA } from './kit'
import { L3R } from './plan'
import { corridorShell, roomDoor, walkWall } from './second'

/*
 * The third level: the sky wing's corridor and lift lobby, the drum's specialty restaurant and bar
 * (the programme's use for it: reached from core A, its bar and show kitchen on its back, west
 * side), the tower corridor to the two tower suites and out onto the roof, the roof terrace and
 * sky garden on the podium roof, and the plant deck beyond it.
 */

const PI = Math.PI
const Y = (a: SA, y: number) => a.fl + y
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

/* ======================================================================================
 * 3-01 · the sky wing corridor   ·   3-03 · the lift lobby
 * ==================================================================================== */

export function buildSkyWing(a: SA, w: SA) {
  const { h, g, f } = a
  const R = L3R.sky
  corridorShell(a, R, [[6.0, 8.5], [6.0, 14.0], [6.0, 19.5], [6.0, 25.0]])
  // The glass under the rising shell on the west: inner panes, a stone sill, planters below.
  a.h.span(g, f.innerGlass, R.x0 + 0.02, R.x0 + 0.03, Y(a, 0), Y(a, 2.95), R.z0 + 0.1, R.z1 - 0.1)
  for (let z = Math.ceil(R.z0 / 1.5) * 1.5; z < R.z1; z += 1.5) h.span(g, f.bronze, R.x0 + 0.03, R.x0 + 0.08, Y(a, 0), Y(a, 2.95), z - 0.025, z + 0.025)
  h.span(g, f.stoneDark, R.x0, R.x0 + 0.12, Y(a, -0.02), Y(a, 0.1), R.z0 + 0.1, R.z1 - 0.1)
  for (const z of [9.0, 17.5, 23.5]) {
    h.span(g, f.stoneDark, R.x0 + 0.1, R.x0 + 0.5, Y(a, 0), Y(a, 0.45), z - 1.0, z + 1.0)
    for (let k = -2; k <= 2; k++) h.foliage(g, R.x0 + 0.3, z + k * 0.4, Y(a, 0.45), 0.9)
  }
  // The rooms' side on a walk: premium 3-02, premium-with-jacuzzi 3-05 and 3-06.
  walkWall(w, 'z', R.x1, R.z0, 10.4, -1, [[6.4, '3-02']])
  walkWall(w, 'z', R.x1, 15.0, R.z1, -1, [[15.4, '3-05'], [21.9, '3-06']])
  w.h.span(w.g, w.f.plaster, R.x0, R.x1, Y(w, -0.02), Y(w, 3.5), R.z0 - 0.075, R.z0 + 0.075)
  w.h.span(w.g, w.f.plaster, R.x0, R.x1, Y(w, -0.02), Y(w, 3.5), R.z1 - 0.075, R.z1 + 0.075)
  sign(a, 'x', R.z1, 6.0, 2.2, -1, 'SKY WING', 'Rooms 3-02 · 3-05 · 3-06', 0.5)
  exitSign(a, 'x', R.z0, 6.0, 1)
  lightSwitch(a, R.x1 - 0.085, 16.0, Y(a, 1.2), -1, 0, 'Corridor lights')
}

export function buildLiftLobby3(a: SA, w: SA) {
  const { h, g, f, x } = a
  const R = L3R.liftLobby
  lay(a, f.floor, R)
  h.span(g, f.floorInlay, R.x0 + 0.3, R.x1 - 0.3, Y(a, -0.01), Y(a, 0.0015), (R.z0 + R.z1) / 2 - 0.06, (R.z0 + R.z1) / 2 + 0.06)
  a.h.span(g, f.ceiling, R.x0, R.x1, Y(a, 3.0), Y(a, 3.02), R.z0, R.z1)
  h.span(g, a.lit.led, R.x0 + 0.3, R.x1 - 0.3, Y(a, 2.99), Y(a, 3.0), R.z0 + 0.3, R.z1 - 0.3)
  // Core B's wall: its fire stair's door, the floor directory, a stone bench with cushions.
  wx(a, f.plaster, R.z0, R.x0, R.x1, [], 3.5)
  wx(a, f.plaster, R.z1, R.x0, R.x1, [], 3.5)
  panelWall(a, 'z', R.x1 - 0.075, R.z0 + 0.1, R.z1 - 0.1, -1, [[12.7, 14.3]], 2.95)
  panelWall(a, 'x', R.z0 + 0.075, R.x0 + 0.1, R.x1 - 0.1, 1, [], 2.95)
  panelWall(a, 'x', R.z1 - 0.075, R.x0 + 0.1, R.x1 - 0.1, -1, [], 2.95)
  h.span(g, f.walnut, R.x1 - 0.1, R.x1 - 0.075, Y(a, 0), Y(a, 2.2), 12.95, 14.05)
  h.span(g, f.bronze, R.x1 - 0.12, R.x1 - 0.075, Y(a, 2.2), Y(a, 2.27), 12.9, 14.1)
  h.span(g, f.bronze, R.x1 - 0.17, R.x1 - 0.1, Y(a, 1.0), Y(a, 1.03), 13.1, 13.8)
  h.box(g, 0.006, 0.1, 0.36, x.plate('STAIR', 'Fire escape · core B'), R.x1 - 0.105, Y(a, 1.6), 14.5)
  exitSign(a, 'z', R.x1, 13.5, -1)
  h.box(g, 0.012, 1.1, 0.8, x.plate('LEVEL 3', 'Sky wing · drum · roof terrace'), R.x1 - 0.09, Y(a, 1.45), 11.4)
  const bench = place(a, (R.x0 + R.x1) / 2, R.z1 - 0.4, PI)
  h.box(bench, 1.8, 0.42, 0.45, f.stoneDark, 0, 0.21, 0)
  h.soft(bench, 1.8, 0.07, 0.46, 0.03, f.boucle, 0, 0.455, 0)
  for (const sx of [-0.55, 0.55]) h.soft(bench, 0.42, 0.38, 0.12, 0.05, f.silkBronze, sx, 0.68, 0.17)
  for (let k = 0; k < 3; k++) h.ring(g, (R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, Y(a, 2.6 - k * 0.1), 0.35 - k * 0.09, 0.01, f.brass, 36)
  h.cyl(g, 0.006, 0.006, 0.4, f.brass, (R.x0 + R.x1) / 2, Y(a, 2.8), (R.z0 + R.z1) / 2, 6)
  potted(a, R.x1 - 0.4, R.z0 + 0.4, 1.2)
  void w
  lightSwitch(a, R.x1 - 0.085, 11.0, Y(a, 1.2), -1, 0, 'Lobby lights')
  light(a, (R.x0 + R.x1) / 2, 2.5, (R.z0 + R.z1) / 2, 2.6, 6, '#ffe2bd')
  info(a, bench, { title: 'Lift Lobby · Level 3', kind: 'Guest circulation · 3-03', body: 'The sky wing\'s lobby beside core B: inlaid marble, silk wall panels in bronze reveals, a ring pendant in brass, a stone bench with cushions, the level directory, and core B\'s fire-stair door. From here the sky wing corridor runs along the glass to its three rooms.', specs: ['2.4 × 4.6 m, ceiling 3.0 m'] }, 'lobby3')
}

/* ======================================================================================
 * 3-07 · the drum: the specialty restaurant and bar
 * ==================================================================================== */

export function buildDrum(a: SA) {
  const { h, g, f, x, s, p } = a
  const cx = DRUM.x
  const cz = DRUM.z
  const r = DRUM.rIn - 0.08
  const back = 25.0
  const t0 = Math.acos((back - cz) / r)
  const arc = (rr: number, n = 64): P2[] => {
    const pts: P2[] = []
    for (let i = 0; i <= n; i++) {
      const t = -t0 + (2 * t0 * i) / n
      pts.push([cx + rr * Math.sin(t), cz + rr * Math.cos(t)])
    }
    return pts
  }
  const floorPts = arc(r)
  h.plate(g, floorPts, [], Y(a, 0.0), x.parquet, true)
  h.plate(g, floorPts, [], Y(a, -0.03), f.travertine, true)
  h.plate(g, arc(r), [], Y(a, 2.62), f.ceiling)
  // A ring of walnut fins radiating under the ceiling, a lit dome over the centre.
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * PI * 2
    const r0 = 1.5
    const r1 = r - 0.15
    const ex = Math.sin(t)
    const ez = Math.cos(t)
    let rr1 = r1
    // Stop each fin at the chord wall.
    if (ez < 0) rr1 = Math.min(r1, (cz - back - 0.1) / -ez)
    if (rr1 <= r0 + 0.2) continue
    const fin = h.box(g, 0.05, 0.16, rr1 - r0, f.walnut, cx + ex * ((r0 + rr1) / 2), Y(a, 2.54), cz + ez * ((r0 + rr1) / 2))
    fin.rotation.y = t
  }
  h.ring(g, cx, cz, Y(a, 2.6), 1.48, 0.03, a.lit.led, 64)
  h.cyl(g, 1.45, 1.45, 0.02, a.lit.lamp, cx, Y(a, 2.61), cz, 48)
  // The glass: an inner pane round the arc, bronze mullions, a stone sill; sheers drawn at the sides.
  const n = 40
  for (let i = 0; i < n; i++) {
    const ta = -t0 + (2 * t0 * i) / n
    const tb = -t0 + (2 * t0 * (i + 1)) / n
    const ax = cx + (r + 0.02) * Math.sin(ta)
    const az = cz + (r + 0.02) * Math.cos(ta)
    const bx = cx + (r + 0.02) * Math.sin(tb)
    const bz = cz + (r + 0.02) * Math.cos(tb)
    const len = Math.hypot(bx - ax, bz - az)
    const pane = h.box(g, len, 2.6, 0.01, f.innerGlass, (ax + bx) / 2, Y(a, 1.3), (az + bz) / 2)
    pane.rotation.y = Math.atan2(-(bz - az), bx - ax)
    const sill = h.box(g, len, 0.12, 0.14, f.stoneDark, (ax + bx) / 2, Y(a, 0.04), (az + bz) / 2)
    sill.rotation.y = pane.rotation.y
    if (i % 2 === 0) h.box(g, 0.05, 2.6, 0.06, f.bronze, ax, Y(a, 1.3), az).rotation.y = -ta
  }
  // The back wall on the chord: the entrance from core A, the back bar, the show kitchen.
  const hw = Math.sqrt(r * r - (back - cz) ** 2)
  const xw0 = cx - hw
  const xw1 = cx + hw
  wx(a, f.plaster, back, xw0 - 0.2, xw1 + 0.2, [[-4.3, -2.9, 2.5]], 3.0)
  doorway(a, 'x', back, -4.3, -2.9, 1, { name: 'drum_entry', label: 'Restaurant doors', leaf: f.clearGlass, head: 2.5, double: true, frame: f.bronze })
  h.box(g, 1.4, 0.16, 0.01, x.plate('THE DRUM', 'Restaurant · Bar'), -3.6, Y(a, 2.75), back - 0.09)
  // Maître d' stand.
  const md = place(a, -3.6 + 1.1, back + 0.75, PI)
  h.box(md, 0.6, 1.1, 0.45, f.walnut, 0, 0.55, 0)
  h.box(md, 0.64, 0.03, 0.5, f.stoneTop, 0, 1.115, 0)
  h.cyl(md, 0.05, 0.06, 0.3, f.brass, 0.18, 1.28, 0, 12)
  h.cyl(md, 0.12, 0.08, 0.1, f.linen, 0.18, 1.45, 0, 16)
  // The bar on the south half of the back wall: back bar shelving lit from below, a stone-topped
  // counter, five stools.
  const bx0 = -7.5
  const bx1 = -4.7
  h.span(g, f.walnut, bx0, bx1, Y(a, 0), Y(a, 0.95), back + 0.08, back + 0.55)
  h.span(g, f.stoneTop, bx0, bx1, Y(a, 0.95), Y(a, 0.98), back + 0.08, back + 0.6)
  h.span(g, f.mirror, bx0, bx1, Y(a, 1.1), Y(a, 2.45), back + 0.076, back + 0.085)
  for (const y of [1.35, 1.75, 2.15]) {
    h.span(g, f.clearGlass, bx0 + 0.05, bx1 - 0.05, Y(a, y), Y(a, y + 0.012), back + 0.09, back + 0.35)
    h.span(g, a.lit.led, bx0 + 0.05, bx1 - 0.05, Y(a, y - 0.01), Y(a, y), back + 0.09, back + 0.11)
    for (let i = 0; i < 13; i++) h.cyl(g, 0.035, 0.035, 0.3, f.bottle, bx0 + 0.15 + i * 0.2, Y(a, y + 0.16), back + 0.22, 10)
  }
  h.span(g, f.onyx, bx0, bx1, Y(a, 0), Y(a, 1.05), back + 1.85, back + 1.95)
  h.span(g, f.stoneTop, bx0 - 0.05, bx1 + 0.05, Y(a, 1.05), Y(a, 1.1), back + 1.5, back + 2.05)
  h.span(g, f.walnut, bx0, bx1, Y(a, 0), Y(a, 0.9), back + 1.45, back + 1.85)
  for (let i = 0; i < 5; i++) {
    const sx = bx0 + 0.3 + i * 0.55
    h.cyl(g, 0.2, 0.2, 0.03, f.bronze, sx, Y(a, 0.015), back + 2.45, 18)
    h.cyl(g, 0.025, 0.025, 0.72, f.bronze, sx, Y(a, 0.37), back + 2.45, 8)
    h.soft(g, 0.42, 0.08, 0.4, 0.04, f.leather, sx, Y(a, 0.77), back + 2.45)
    h.soft(g, 0.4, 0.3, 0.06, 0.03, f.leather, sx, Y(a, 0.98), back + 2.66)
  }
  for (const gx of [-7.0, -6.4, -5.5]) {
    h.cyl(g, 0.035, 0.03, 0.1, f.clearGlass, gx, Y(a, 1.15), back + 1.7, 10)
    h.cyl(g, 0.004, 0.004, 0.08, f.clearGlass, gx, Y(a, 1.12), back + 1.7, 6)
  }
  for (let i = 0; i < 3; i++) {
    const px = bx0 + 0.5 + i * 0.9
    h.cyl(g, 0.004, 0.004, 0.9, f.brass, px, Y(a, 2.15), back + 1.75, 4)
    h.sphere(g, 0.09, a.lit.lamp, px, Y(a, 1.65), back + 1.75)
  }
  for (let i = 0; i < 3; i++) cabinetDoor(a, g, `drum_bar_${i}`, 'Bar fridge', [bx0 + 0.05 + i * 0.9, a.fl + 0.08, back + 1.44], [1, 0], [0, -1], 0.86, 0.78, f.walnut)
  // The show kitchen on the north half: a robata grill and a plancha behind the pass, a hood.
  const kx0 = -2.3
  const kx1 = xw1 - 0.25
  h.span(g, a.x.steel, kx0, kx1, Y(a, 0), Y(a, 0.9), back + 0.08, back + 0.8)
  h.span(g, a.x.steelDark, kx0 + 0.2, kx0 + 1.2, Y(a, 0.9), Y(a, 0.94), back + 0.2, back + 0.7)
  for (let i = 0; i < 10; i++) h.span(g, a.x.iron, kx0 + 0.25 + i * 0.09, kx0 + 0.27 + i * 0.09, Y(a, 0.94), Y(a, 0.96), back + 0.22, back + 0.68)
  const coals = mover('robata_coals')
  g.add(coals)
  h.span(coals, s.fire, kx0 + 0.22, kx0 + 1.18, Y(a, 0.905), Y(a, 0.92), back + 0.22, back + 0.68)
  h.span(g, a.x.steelDark, kx0 + 1.4, kx0 + 2.2, Y(a, 0.9), Y(a, 0.93), back + 0.2, back + 0.7)
  h.span(g, a.x.steel, kx0, kx1, Y(a, 1.9), Y(a, 2.5), back + 0.08, back + 1.0)
  h.span(g, a.lit.led, kx0 + 0.1, kx1 - 0.1, Y(a, 1.89), Y(a, 1.9), back + 0.3, back + 0.8)
  for (let i = 0; i < 4; i++) tube(g, [kx0 + 0.3 + i * 0.55, Y(a, 0.94), back + 0.75], [kx0 + 0.3 + i * 0.55, Y(a, 1.2), back + 0.75], 0.01, a.x.steel, 6)
  toggle(place(a, kx1 - 0.15, back + 0.81, 0, g, Y(a, 0.6)), 'robata', 'Robata grill', true, (on) => (coals.visible = on))
  // The pass: a stone counter with heat lamps, plates waiting, and four chef's-counter stools.
  h.span(g, f.stoneTop, kx0, kx1, Y(a, 1.05), Y(a, 1.1), back + 1.5, back + 2.05)
  h.span(g, f.walnut, kx0, kx1, Y(a, 0), Y(a, 1.05), back + 1.55, back + 1.95)
  for (let i = 0; i < 3; i++) {
    const lx = kx0 + 0.5 + i * 0.75
    h.cyl(g, 0.004, 0.004, 0.75, a.x.steel, lx, Y(a, 2.25), back + 1.7, 4)
    h.cyl(g, 0.09, 0.12, 0.14, a.x.steelDark, lx, Y(a, 1.82), back + 1.7, 16)
    h.cyl(g, 0.08, 0.08, 0.01, x.heatLamp, lx, Y(a, 1.745), back + 1.7, 16)
    h.cyl(g, 0.13, 0.13, 0.015, f.ceramic, lx, Y(a, 1.11), back + 1.75, 24)
  }
  for (let i = 0; i < 4; i++) {
    const sx = kx0 + 0.3 + i * 0.6
    h.cyl(g, 0.2, 0.2, 0.03, f.bronze, sx, Y(a, 0.015), back + 2.45, 18)
    h.cyl(g, 0.025, 0.025, 0.72, f.bronze, sx, Y(a, 0.37), back + 2.45, 8)
    h.soft(g, 0.42, 0.08, 0.4, 0.04, f.leather, sx, Y(a, 0.77), back + 2.45)
  }
  // The dining room in the round: eight tables for four round the glass, a table for eight under
  // the lit dome, banquettes on the bar side.
  const chairs = (cx2: number, cz2: number, ry: number) => {
    const c = place(a, cx2, cz2, ry)
    h.soft(c, 0.48, 0.08, 0.46, 0.04, a.x.velvet, 0, 0.47, 0)
    h.soft(c, 0.46, 0.46, 0.07, 0.04, a.x.velvet, 0, 0.75, -0.21)
    for (const [sx, sz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) h.box(c, 0.03, 0.44, 0.03, f.walnut, sx, 0.22, sz)
  }
  const table = (tx: number, tz: number, ry: number, seats: number, rad = 0.45) => {
    const t = place(a, tx, tz, ry)
    h.cyl(t, rad, rad, 0.04, f.stoneTop, 0, 0.74, 0, 36)
    h.cyl(t, 0.06, 0.08, 0.72, f.bronze, 0, 0.36, 0, 12)
    h.cyl(t, 0.28, 0.3, 0.03, f.bronze, 0, 0.015, 0, 24)
    for (let k = 0; k < seats; k++) {
      const ang = (k / seats) * PI * 2 + PI / seats
      const d = rad + 0.33
      h.cyl(t, 0.13, 0.13, 0.012, f.ceramic, Math.sin(ang) * (rad - 0.16), 0.767, Math.cos(ang) * (rad - 0.16), 20)
      h.cyl(t, 0.03, 0.025, 0.12, f.clearGlass, Math.sin(ang + 0.4) * (rad - 0.1), 0.82, Math.cos(ang + 0.4) * (rad - 0.1), 10)
      const wx2 = tx + Math.sin(ang + ry) * d
      const wz2 = tz + Math.cos(ang + ry) * d
      chairs(wx2, wz2, ang + ry + PI)
    }
    h.cyl(t, 0.035, 0.035, 0.08, p.wax, 0, 0.8, 0, 10)
    h.cyl(t, 0.004, 0.006, 0.02, p.flame, 0, 0.85, 0, 6)
  }
  const ring = [-1.85, -1.3, -0.75, -0.25, 0.25, 0.75, 1.3, 1.85]
  ring.forEach((t, i) => table(cx + Math.sin(t) * 4.55, cz + Math.cos(t) * 4.55, t, i % 3 === 1 ? 2 : 4, i % 3 === 1 ? 0.38 : 0.45))
  table(cx, cz + 0.4, 0, 8, 0.85)
  // The chandelier over the centre: tiered rings of crystal.
  for (let k = 0; k < 4; k++) {
    h.ring(g, cx, cz + 0.4, Y(a, 2.3 - k * 0.14), 0.8 - k * 0.16, 0.01, f.brass, 48)
    for (let i = 0; i < 20 - k * 3; i++) {
      const ang = (i / (20 - k * 3)) * PI * 2
      h.bead(g, 0.028, x.crystal, cx + Math.sin(ang) * (0.8 - k * 0.16), Y(a, 2.22 - k * 0.14), cz + 0.4 + Math.cos(ang) * (0.8 - k * 0.16))
    }
  }
  potted(a, xw0 + 0.5, back + 0.5, 1.3)
  potted(a, xw1 - 0.4, back + 2.5, 1.1)
  lightSwitch(a, -4.6, back + 0.085, Y(a, 1.2), 0, 1, 'Restaurant lights (scenes)')
  light(a, cx, 2.3, cz + 0.4, 3.4, 9, '#ffd6a8')
  light(a, -6.1, 2.2, back + 1.8, 2.2, 6, '#ffcf9a')
  light(a, -0.8, 2.2, back + 1.8, 2.0, 6, '#fff1dd')
  light(a, cx, 2.2, cz + 4.5, 2.2, 8, '#ffd6a8')
  info(a, { min: v(cx - 1.0, a.fl, cz - 0.6), max: v(cx + 1.0, a.fl + 2.4, cz + 1.4) }, {
    title: 'The Drum · Specialty Restaurant & Bar', kind: 'Dining · 3-07',
    body: 'The hotel\'s signature restaurant in the round, glass on every side over the forecourt and the road: a chef\'s table for eight under a tiered crystal chandelier and a lit dome, eight tables round the glass, walnut fins radiating overhead. On the back wall, entered from core A: the bar — back-lit onyx, a mirrored back bar of spirits, five leather stools — and the show kitchen with its robata grill and plancha behind a stone pass with heat lamps and a chef\'s counter for four. Served by core C from the main kitchen.',
    specs: ['Ø 12.4 m, ceiling 2.6 m', '38 covers + 9 at the bar and chef\'s counter', 'Robata grill, plancha, back bar'],
  }, 'drum')
}

/* ======================================================================================
 * 3-09 · the tower corridor, and its door out onto the roof terrace
 * ==================================================================================== */

export function buildTower(a: SA, w: SA) {
  const { h, g, f } = a
  const R = L3R.tower
  corridorShell(a, R, [[-4.0, 11.0], [-4.0, 16.5]], 2.6)
  walkWall(w, 'z', R.x0, R.z0, R.z1, 1, [[17.8, '3-10 · SUITE']], 2.6)
  walkWall(w, 'z', R.x1, R.z0, R.z1, -1, [[17.8, '3-11 · SUITE']], 2.6)
  // The glass end onto the terrace: a pivoting glass door, a fixed pane beside it.
  h.span(g, f.innerGlass, -4.0, R.x1 - 0.05, Y(a, 0), Y(a, 2.55), R.z0 + 0.02, R.z0 + 0.03)
  h.span(g, f.bronze, R.x0, R.x1, Y(a, 2.55), Y(a, 2.62), R.z0, R.z0 + 0.08)
  h.span(g, f.bronze, -4.04, -3.96, Y(a, 0), Y(a, 2.55), R.z0, R.z0 + 0.08)
  doorway(a, 'x', R.z0 + 0.04, R.x0 + 0.1, -4.06, -1, { name: 'terrace_door', label: 'Door to the roof terrace', leaf: f.clearGlass, head: 2.4, frame: f.bronze })
  // A console and art between the suites' doors; the terrace's sign.
  const c = place(a, R.x0 + 0.25, 13.5, PI / 2)
  h.box(c, 1.3, 0.04, 0.36, f.stoneTop, 0, 0.8, 0)
  h.box(c, 1.2, 0.78, 0.04, f.bronze, 0, 0.39, -0.15)
  h.orchid(c, -0.35, 0, 0.82, 0.9)
  h.books(c, 0.3, 0, 0.82, 3)
  h.box(g, 0.02, 1.0, 1.4, a.x.screenSheet, R.x1 - 0.1, Y(a, 1.65), 13.5)
  sign(a, 'x', R.z0 + 0.04, -3.4, 2.4, 1, 'ROOF TERRACE', 'Sky garden', 0.5)
  lightSwitch(a, R.x1 - 0.085, 10.0, Y(a, 1.2), -1, 0, 'Corridor lights')
}

/* ======================================================================================
 * 3-12 · the roof terrace and sky garden
 * ==================================================================================== */

export function buildTerrace(a: SA) {
  const { h, g, f, s, x } = a
  const R = L3R.terrace
  // Composite deck over the roof, a stone-paver spine down the middle from the tower's door.
  h.span(g, s.deck, R.x0, R.x1, Y(a, -0.12), Y(a, 0), R.z0, R.z1)
  h.span(g, s.paver, -6.0, -4.2, Y(a, 0), Y(a, 0.01), R.z0 + 0.6, R.z1)
  // The threshold to the tower's door, over the gap between the roof and the tower's face.
  h.span(g, s.paver, -5.3, -4.0, Y(a, -0.12), Y(a, 0.01), R.z1, 8.25)
  h.span(g, s.paver, -15.2, -6.0, Y(a, 0), Y(a, 0.01), -1.4, -0.2)
  // The edge: a frameless glass balustrade on the south face, planters inside it.
  const glassRail = (axis: 'x' | 'z', at: number, from: number, to: number) => {
    if (axis === 'z') {
      h.span(g, x.glassPartition, at - 0.01, at + 0.01, Y(a, 0), Y(a, 1.15), from, to)
      h.span(g, f.bronze, at - 0.03, at + 0.03, Y(a, 1.15), Y(a, 1.2), from, to)
      h.span(g, f.stoneDark, at - 0.06, at + 0.06, Y(a, 0), Y(a, 0.08), from, to)
    } else {
      h.span(g, x.glassPartition, from, to, Y(a, 0), Y(a, 1.15), at - 0.01, at + 0.01)
      h.span(g, f.bronze, from, to, Y(a, 1.15), Y(a, 1.2), at - 0.03, at + 0.03)
      h.span(g, f.stoneDark, from, to, Y(a, 0), Y(a, 0.08), at - 0.06, at + 0.06)
    }
  }
  // Raised stone planters along both long edges (south: view; north: towards the main roof).
  const planter = (x0: number, x1: number, z0: number, z1: number, trees: number, seed: number) => {
    h.span(g, f.stoneDark, x0, x1, Y(a, 0), Y(a, 0.55), z0, z1)
    h.span(g, f.stone, x0 - 0.02, x1 + 0.02, Y(a, 0.55), Y(a, 0.6), z0 - 0.02, z1 + 0.02)
    h.span(g, f.soil, x0 + 0.05, x1 - 0.05, Y(a, 0.6), Y(a, 0.61), z0 + 0.05, z1 - 0.05)
    const along = z1 - z0 > x1 - x0
    const len = along ? z1 - z0 : x1 - x0
    for (let i = 0; i < Math.floor(len / 0.7); i++) {
      const u = 0.35 + i * 0.7
      h.foliage(g, along ? (x0 + x1) / 2 + ((i % 2) - 0.5) * 0.25 : x0 + u, along ? z0 + u : (z0 + z1) / 2 + ((i % 2) - 0.5) * 0.2, Y(a, 0.6), 1.1 + ((i + seed) % 3) * 0.2)
    }
    const base = place(a, 0, 0, 0, g, Y(a, 0.2))
    for (let k = 0; k < trees; k++) {
      const u = (len * (k + 0.5)) / trees
      h.tree(base, along ? (x0 + x1) / 2 : x0 + u, along ? z0 + u : (z0 + z1) / 2, 3.0 + ((k + seed) % 2) * 0.6, seed * 7 + k)
    }
  }
  glassRail('z', R.x0 + 0.1, R.z0 + 0.2, R.z1 - 0.1)
  planter(R.x0 + 0.25, R.x0 + 1.05, R.z0 + 0.6, -9.0, 1, 1)
  planter(R.x0 + 0.25, R.x0 + 1.05, -1.6, R.z1 - 0.5, 2, 2)
  glassRail('z', R.x1 - 0.1, R.z0 + 0.2, R.z1 - 0.1)
  planter(R.x1 - 1.05, R.x1 - 0.3, R.z0 + 0.6, -2.0, 2, 3)
  // The screen to the plant deck: vertical timber louvres on a steel frame, with a gate.
  for (let xx = R.x0 + 0.3; xx < R.x1 - 0.2; xx += 0.14) {
    if (xx > -6.6 && xx < -5.4) continue
    h.span(g, s.deck, xx, xx + 0.05, Y(a, 0), Y(a, 2.2), R.z0 + 0.02, R.z0 + 0.12)
  }
  h.span(g, s.rack, R.x0 + 0.2, R.x1 - 0.2, Y(a, 2.2), Y(a, 2.26), R.z0, R.z0 + 0.14)
  doorway(a, 'x', R.z0 + 0.07, -6.55, -5.45, -1, { name: 'plant_gate', label: 'Gate to the plant deck', leaf: s.rack, head: 2.1, frame: s.rack })
  h.box(g, 0.44, 0.14, 0.006, x.plate('PLANT DECK', 'Authorised personnel only'), -6.0, Y(a, 1.6), R.z0 + 0.135)

  /* --- the sun deck at the far end: loungers, two daybeds, a lawn --- */
  h.span(g, s.grass, -15.8, -8.0, Y(a, 0), Y(a, 0.02), -13.5, -9.3)
  for (let i = 0; i < 6; i++) {
    const lz = -13.0 + i * 1.3
    if (lz > -9.4) break
    const l = place(a, -14.6, lz, PI / 2)
    h.box(l, 2.0, 0.08, 0.72, x.teak, 0, 0.3, 0)
    for (const [sx, sz] of [[-0.9, -0.3], [-0.9, 0.3], [0.9, -0.3], [0.9, 0.3]]) h.box(l, 0.05, 0.3, 0.05, x.teak, sx, 0.15, sz)
    h.soft(l, 1.3, 0.08, 0.68, 0.03, s.cushion, 0.3, 0.38, 0)
    h.soft(l, 0.65, 0.08, 0.68, 0.03, s.cushion, -0.6, 0.55, 0).rotation.z = -0.5
    h.soft(l, 0.3, 0.1, 0.4, 0.04, s.cushionGrey, -0.75, 0.68, 0).rotation.z = -0.5
  }
  for (const lz of [-12.6, -10.4]) {
    const d = place(a, -10.4, lz, 0)
    h.box(d, 1.9, 0.3, 1.5, x.teak, 0, 0.15, 0)
    h.soft(d, 1.85, 0.16, 1.45, 0.06, s.cushion, 0, 0.38, 0)
    for (const sx of [-0.6, 0.6]) h.soft(d, 0.5, 0.35, 0.14, 0.06, s.cushionGrey, sx, 0.62, -0.62)
    for (const [sx, sz] of [[-0.92, -0.72], [0.92, -0.72], [-0.92, 0.72], [0.92, 0.72]]) h.box(d, 0.05, 2.2, 0.05, s.rack, sx, 1.1, sz)
    h.box(d, 1.9, 0.04, 1.5, s.cushion, 0, 2.2, 0)
  }
  // Umbrellas over the loungers that open and close.
  for (const uz of [-12.4, -10.1]) {
    const u = place(a, -15.6, uz, 0)
    h.cyl(u, 0.25, 0.28, 0.08, f.stoneDark, 0, 0.04, 0, 20)
    h.cyl(u, 0.02, 0.02, 2.4, x.teak, 0, 1.2, 0, 8)
    const can = mover('umbrella')
    can.position.y = 2.35
    u.add(can)
    const cone = h.cyl(can, 0.02, 1.4, 0.4, s.cushion, 0, -0.1, 0, 8)
    toggle(u, `umbrella_${uz}`, 'Parasol · open / close', true, (on) => {
      cone.scale.set(on ? 1 : 0.12, on ? 1 : 2.8, on ? 1 : 0.12)
      cone.position.y = on ? -0.1 : -0.55
    })
  }

  /* --- the dining terrace: four tables for four under two large umbrellas --- */
  for (const [tx, tz] of [[-13.6, -6.6], [-13.6, -3.6], [-9.6, -6.6], [-9.6, -3.6]] as const) {
    const t = place(a, tx, tz, 0)
    h.box(t, 0.9, 0.04, 0.9, x.teak, 0, 0.74, 0)
    h.box(t, 0.08, 0.72, 0.08, s.rack, 0, 0.36, 0)
    h.box(t, 0.5, 0.03, 0.5, s.rack, 0, 0.015, 0)
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * PI * 2
      const c = place(a, tx + Math.sin(ang) * 0.75, tz + Math.cos(ang) * 0.75, ang + PI)
      h.box(c, 0.5, 0.04, 0.48, x.teak, 0, 0.44, 0)
      h.box(c, 0.5, 0.42, 0.04, x.teak, 0, 0.66, -0.22)
      for (const [sx, sz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) h.box(c, 0.04, 0.44, 0.04, x.teak, sx, 0.22, sz)
      h.soft(c, 0.44, 0.05, 0.42, 0.02, s.cushion, 0, 0.48, 0)
    }
    h.cyl(t, 0.05, 0.05, 0.12, f.clearGlass, 0.15, 0.82, 0.1, 12)
    h.cyl(t, 0.03, 0.03, 0.06, p_wax(a), -0.1, 0.79, -0.1, 10)
  }
  for (const uz of [-5.1]) for (const ux of [-13.6, -9.6]) {
    const u = place(a, ux + 2.0, uz, 0)
    h.cyl(u, 0.3, 0.32, 0.08, f.stoneDark, 0, 0.04, 0, 20)
    h.cyl(u, 0.03, 0.03, 2.6, s.rack, 0, 1.3, 0, 8)
    h.cyl(u, 0.02, 1.9, 0.5, s.cushion, 0, 2.5, 0, 8)
  }
  // The outdoor bar on the north planters' side: a stone counter, a fridge, shelves.
  const bar = place(a, -5.0, -4.8, -PI / 2)
  h.box(bar, 2.6, 1.05, 0.6, f.stoneDark, 0, 0.525, 0)
  h.box(bar, 2.7, 0.05, 0.75, f.stoneTop, 0, 1.075, 0.05)
  h.box(bar, 2.6, 0.9, 0.04, x.teak, 0, 1.55, -0.33)
  for (let i = 0; i < 10; i++) h.cyl(bar, 0.035, 0.035, 0.28, f.bottle, -1.1 + i * 0.24, 1.25, -0.25, 10)
  cabinetDoor(a, bar, 'terrace_bar_fridge', 'Bar fridge', [-1.2, 0.08, 0.31], [1, 0], [0, 1], 0.8, 0.8, a.x.steel)
  for (let i = 0; i < 4; i++) {
    const st = place(a, -5.0 - 1.05, -6.0 + i * 0.75, PI / 2)
    h.cyl(st, 0.18, 0.18, 0.03, s.rack, 0, 0.015, 0, 16)
    h.cyl(st, 0.025, 0.025, 0.7, s.rack, 0, 0.36, 0, 8)
    h.cyl(st, 0.2, 0.2, 0.06, x.teak, 0, 0.74, 0, 18)
  }

  /* --- the fire lounge under the pergola, nearest the tower --- */
  const P = { x0: -15.6, x1: -7.6, z0: 0.4, z1: 6.6 }
  for (const [px, pz] of [[P.x0, P.z0], [P.x1, P.z0], [P.x0, P.z1], [P.x1, P.z1], [P.x0, (P.z0 + P.z1) / 2], [P.x1, (P.z0 + P.z1) / 2]]) h.span(g, s.rack, px - 0.08, px + 0.08, Y(a, 0), Y(a, 2.85), pz - 0.08, pz + 0.08)
  for (const pz of [P.z0, P.z1]) h.span(g, s.rack, P.x0 - 0.1, P.x1 + 0.1, Y(a, 2.85), Y(a, 3.05), pz - 0.06, pz + 0.06)
  for (let xx = P.x0 + 0.2; xx < P.x1 - 0.1; xx += 0.35) h.span(g, x.teak, xx - 0.03, xx + 0.03, Y(a, 3.05), Y(a, 3.2), P.z0 - 0.2, P.z1 + 0.2)
  h.span(g, x.carpet, -14.3, -8.9, Y(a, 0), Y(a, 0.012), 1.4, 5.6)
  const fire = place(a, -11.6, 3.5, 0)
  h.box(fire, 2.2, 0.38, 0.9, f.stoneDark, 0, 0.19, 0)
  h.box(fire, 2.24, 0.04, 0.94, f.stone, 0, 0.4, 0)
  h.box(fire, 1.6, 0.012, 0.28, s.stones, 0, 0.42, 0)
  const flames = mover('fire_table')
  fire.add(flames)
  for (let i = 0; i < 9; i++) {
    const fl = h.cyl(flames, 0.0, 0.07, 0.26 + (i % 3) * 0.08, s.fire, -0.7 + i * 0.175, 0.56, 0, 6)
    fl.renderOrder = 3
  }
  toggle(fire, 'fire_table', 'Gas fire table', true, (on) => (flames.visible = on))
  // Four outdoor sofas round it.
  for (const [sx, sz, ry] of [[-11.6, 1.75, 0], [-11.6, 5.25, PI], [-14.0, 3.5, PI / 2], [-9.2, 3.5, -PI / 2]] as const) {
    const so = place(a, sx, sz, ry)
    const len = Math.abs(ry) === PI / 2 ? 1.8 : 2.4
    h.box(so, len, 0.3, 0.9, x.teak, 0, 0.15, 0)
    h.soft(so, len - 0.06, 0.16, 0.86, 0.06, s.cushion, 0, 0.38, 0)
    h.soft(so, len - 0.06, 0.4, 0.16, 0.06, s.cushion, 0, 0.62, -0.36)
    for (const k of [-0.5, 0.5]) h.soft(so, 0.44, 0.36, 0.12, 0.06, s.cushionGrey, k * (len - 0.8), 0.66, -0.22)
  }
  // Pergola lights on a switch; uplights at the trees; bollards along the spine.
  const plights = mover('pergola_lights')
  g.add(plights)
  for (let i = 0; i < 6; i++) h.cyl(plights, 0.05, 0.05, 0.03, s.warm, P.x0 + 0.8 + i * 1.3, Y(a, 2.82), (P.z0 + P.z1) / 2, 12)
  const pl = light(a, -11.6, 2.6, 3.5, 2.6, 8, '#ffcf9a')
  toggle(place(a, P.x1 + 0.09, P.z0 + 0.6, -PI / 2, g, Y(a, 1.2)), 'pergola_lights', 'Pergola lights', true, (on) => {
    plights.visible = on
    pl.intensity = on ? 2.6 : 0
  })
  for (let z = R.z0 + 1.5; z < R.z1 - 0.5; z += 3.0) {
    h.cyl(g, 0.07, 0.08, 0.7, s.rack, -6.25, Y(a, 0.35), z, 12)
    h.cyl(g, 0.06, 0.06, 0.08, s.warm, -6.25, Y(a, 0.62), z, 12)
  }
  light(a, -11.0, 3.0, -6.0, 2.0, 9, '#ffdcb0')
  light(a, -12.0, 3.0, -11.5, 1.6, 9, '#ffdcb0')
  info(a, fire, {
    title: 'Roof Terrace & Sky Garden', kind: 'Outdoor · 3-12',
    body: 'The hotel\'s rooftop retreat on the podium roof, reached from the tower corridor: a teak-toned composite deck with a stone-paver spine; raised stone planters of olive trees, grasses and shrubs along a frameless glass balustrade; a fire lounge under a steel and teak pergola with four deep outdoor sofas round a gas fire table; a dining terrace for sixteen under large parasols with a stone bar; and, at the far end, a sun deck of loungers, two canopied daybeds and a lawn. A louvred timber screen hides the plant deck.',
    specs: ['13.5 × 22.2 m', 'Seats ≈ 40', 'Fire table, pergola lighting, parasols on switches'],
  }, 'terrace')
}

const p_wax = (a: SA) => a.p.wax

/* ======================================================================================
 * 3-13 · the roof plant deck: AHUs, cooling towers, water tanks
 * ==================================================================================== */

export function buildPlantDeck(a: SA) {
  const { h, g, s } = a
  const R = L3R.plantDeck
  // Ballast gravel over the membrane, grating walkways, concrete plinths.
  h.span(g, s.gravel, R.x0, R.x1, Y(a, -0.12), Y(a, 0), R.z0, R.z1)
  const walk = (x0: number, x1: number, z0: number, z1: number) => {
    h.span(g, s.grate, x0, x1, Y(a, 0), Y(a, 0.04), z0, z1)
    h.span(g, s.yellow, x0, x1, Y(a, 0.04), Y(a, 0.045), z0, z0 + 0.04)
    h.span(g, s.yellow, x0, x1, Y(a, 0.04), Y(a, 0.045), z1 - 0.04, z1)
  }
  walk(-13.0, -5.3, -22.85, -21.8)
  walk(-6.55, -5.45, -21.8, R.z1)
  walk(-13.0, -12.0, -21.8, -15.2)
  // Two GRP water tanks: domestic and fire reserve.
  waterTank(a, -12.6, -10.2, -25.7, -23.3, 2.0, 'DOMESTIC WATER')
  waterTank(a, -9.8, -7.4, -25.7, -23.3, 2.0, 'FIRE RESERVE')
  // Two cooling towers on the south side, their condenser-water pipes to the rack.
  coolingTower(a, -15.8, -19.2, 1)
  coolingTower(a, -15.8, -16.35, 2)
  // Two rooftop AHUs (fresh-air units) on steel dunnage.
  for (const [k, xx] of [[0, -10.9], [1, -8.4]] as const) {
    for (const zz of [-20.3, -16.8]) h.span(g, s.rack, xx - 0.9, xx + 0.9, Y(a, 0), Y(a, 0.3), zz - 0.1, zz + 0.1)
    ahu({ ...a, fl: a.fl + 0.3 } as SA, xx, -18.55, PI / 2, 4.0, 1.6, 1.8, 10 + k, `RTU-${k + 1} · Fresh air to ${k ? 'L2 corridors' : 'the drum and tower'}`)
    duct(a, 'z', xx, -16.55, -15.4, 0.5, 1.0, 0.7, undefined, false)
    h.span(g, s.galv, xx - 0.55, xx + 0.55, Y(a, 0), Y(a, 1.2), -15.5, -15.0)
  }
  // The pipe rack between the towers and the pumps: condenser water, chilled water.
  for (const zz of [-21.3, -21.05]) h.span(g, s.rack, -14.6, -5.6, Y(a, 0.55), Y(a, 0.6), zz - 0.04, zz + 0.04)
  for (const xx of [-14.4, -11.5, -8.6, -5.8]) h.span(g, s.rack, xx - 0.04, xx + 0.04, Y(a, 0), Y(a, 0.55), -21.4, -20.95)
  const pipes = [[s.pipeGreen, -21.3], [s.pipeBlue, -21.05]] as const
  for (const [m, zz] of pipes) {
    pipe(a, [-14.6, 0.7, zz], [-5.7, 0.7, zz], 0.08, m)
    pipe(a, [-14.6, 0.7, zz], [-14.6, 2.0, zz], 0.08, m)
  }
  valve(a, -12.8, 0.7, -21.3, 0.08, 'x')
  valve(a, -12.8, 0.7, -21.05, 0.08, 'x')
  // The condenser-water pumps: two on a skid, on the north side.
  h.span(g, s.concrete, -6.9, -4.6, Y(a, 0), Y(a, 0.15), -25.7, -24.0)
  for (const zz of [-25.2, -24.5]) {
    const pm = place(a, -5.75, zz, 0, g, Y(a, 0.15))
    h.box(pm, 1.2, 0.1, 0.45, s.rack, 0, 0.05, 0)
    h.cyl(pm, 0.18, 0.18, 0.5, s.pipeBlue, -0.25, 0.3, 0, 18).rotation.z = PI / 2
    h.cyl(pm, 0.15, 0.15, 0.4, s.panelGrey, 0.25, 0.3, 0, 16).rotation.z = PI / 2
    pipe(a, [-6.35, 0.45, zz], [-6.35, 0.7, -21.1], 0.06, s.pipeBlue)
  }
  // Two exhaust fans by the north edge.
  for (const zz of [-19.5, -17.2]) {
    h.span(g, s.galv, -5.2, -4.4, Y(a, 0), Y(a, 0.8), zz - 0.4, zz + 0.4)
    h.cyl(g, 0.45, 0.35, 0.4, s.galv, -4.8, Y(a, 1.0), zz, 24)
    h.cyl(g, 0.5, 0.5, 0.03, s.rack, -4.8, Y(a, 1.22), zz, 24)
  }
  // A guard rail round the deck's open edges, the signs, the lights.
  guardRail(a, [[R.x0 + 0.3, -21.4], [R.x0 + 0.3, R.z1 - 0.3]])
  guardRail(a, [[-12.9, R.z0 + 0.3], [R.x1 - 0.3, R.z0 + 0.3], [R.x1 - 0.3, R.z1 - 0.3]])
  hazardFrame(a, { x0: -17.2, x1: -14.4, z0: -20.6, z1: -14.9 })
  sign(a, 'z', -13.0, -23.4, 1.6, 1, 'PLANT AREA', 'Authorised personnel only', 0.5)
  sign(a, 'z', -13.0, -20.8, 1.6, 1, 'HI-VIS · HEARING', 'PPE beyond this point', 0.4)
  const extinguisher = h.cyl(g, 0.09, 0.09, 0.55, s.red, -12.8, Y(a, 0.3), -21.0, 14)
  void extinguisher
  for (const [lx, lz] of [[-12.0, -22.3], [-6.0, -18.0], [-9.6, -15.2]] as const) {
    h.span(g, s.galv, lx - 0.03, lx + 0.03, Y(a, 0), Y(a, 2.4), lz - 0.03, lz + 0.03)
    h.box(g, 0.25, 0.08, 0.15, s.panelGrey, lx, Y(a, 2.4), lz)
  }
  light(a, -10.0, 3.0, -20.0, 2.2, 10, '#eef2f5')
  info(a, { min: v(-12.6, a.fl, -25.7), max: v(-7.4, a.fl + 2.4, -23.3) }, {
    title: 'Roof Plant Deck', kind: 'Building services · 3-13',
    body: 'The podium roof\'s plant: two induced-draught cooling towers for the chillers, two rooftop fresh-air units on steel dunnage feeding the drum, tower and corridors, two GRP sectional tanks (domestic water and fire reserve), condenser-water pumps on a skid and a pipe rack between them, and two exhaust fans. Grating walkways from the escape stair\'s roof door to every unit and to the terrace gate; guard rails on the open edges; PPE and authorised-access signs.',
    specs: ['13.5 × 11.6 m', '2 × CT ≈ 150 TR, 2 × RTU, 2 × 20 m³ tanks', 'Access: escape stair 1, terrace gate'],
  }, 'plant_deck')
}

void Group
void roomDoor
void line
