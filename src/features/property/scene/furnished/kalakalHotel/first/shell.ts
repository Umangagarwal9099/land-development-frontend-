import type { Material } from 'three'
import { lamp, lightSwitch } from '../ground/interact'
import { architrave, ceiling, floor, panelWall, wallX, wallZ } from '../ground/shell'
import type { L1 } from './parts'
import { CORR_CEIL, CROSS1, FOYER, NORTH_F, NORTH_R, SHUT_DOORS, SOUTH1, SPA_CORR, WT, XA, XB, XC, XD, XE, XF, ZS, ZX } from './plan'

/*
 * The first floor's architecture outside the rooms: the guest corridors that join core B's lifts to
 * the ten fitted rooms, the spa corridor, the Private Dining foyer, and the shut doors of the rooms
 * this phase leaves as plan (the sauna, the spa reception, the yoga studio, the salon, the lounge).
 *
 * Partitions run full height, slab to slab, 150 mm on the plan's lines, as on the ground floor; each
 * room builds its own walls and lines its own faces, the corridors line theirs.
 */

type Op = [from: number, to: number, head: number]

/**
 * Glass in the curtain wall, seen from inside: the façade's own glass is one-sided (it faces out),
 * so a room looking out needs an inner pane, mullions on the façade's 1.5 m module, a stone sill and
 * a head. `into` is the direction from the glass into the room.
 */
export function glazing(a: L1, axis: 'x' | 'z', at: number, from: number, to: number, into: 1 | -1, top: number, mullion: Material = a.f.bronze) {
  const { h, g, f } = a
  const y0 = a.fl
  const y1 = a.fl + top
  const o = (d: number) => at + into * d
  const sp = (m: Material, u0: number, u1: number, ya: number, yb: number, d0: number, d1: number) => {
    const [p0, p1] = [Math.min(o(d0), o(d1)), Math.max(o(d0), o(d1))]
    // As `architrave`: 'z' is a wall running along z at x = at; 'x' one along x at z = at.
    if (axis === 'z') h.span(g, m, p0, p1, ya, yb, u0, u1)
    else h.span(g, m, u0, u1, ya, yb, p0, p1)
  }
  sp(f.innerGlass, from, to, y0, y1, 0.02, 0.03)
  for (let u = Math.ceil(from / 1.5) * 1.5; u <= to + 1e-6; u += 1.5) if (u - from > 0.05 && to - u > 0.05) sp(mullion, u - 0.025, u + 0.025, y0, y1, 0.03, 0.09)
  sp(mullion, from, from + 0.05, y0, y1, 0.0, 0.09)
  sp(mullion, to - 0.05, to, y0, y1, 0.0, 0.09)
  sp(f.stoneDark, from, to, y0 - 0.06, y0 + 0.1, 0.0, 0.12)
  sp(mullion, from, to, y1 - 0.06, y1, 0.0, 0.12)
}

/**
 * A door to a room this phase does not fit: an architrave, a leaf standing shut in it, a name plate.
 * The leaf is plain geometry, not a `door_`, so nothing offers to open onto an unfinished room.
 */
export function shutDoor(a: L1, axis: 'x' | 'z', at: number, from: number, to: number, name: string, sub: string, face: 1 | -1, leaf: Material = a.f.walnut, head = 2.3) {
  const { h, g, x } = a
  architrave(a, a.f.bronze, axis, at, from, to, head)
  const t = 0.045
  if (axis === 'z') h.span(g, leaf, at - t / 2, at + t / 2, a.fl, a.fl + head - 0.01, from + 0.005, to - 0.005)
  else h.span(g, leaf, from + 0.005, to - 0.005, a.fl, a.fl + head - 0.01, at - t / 2, at + t / 2)
  const wide = to - from > 1.3
  const pulls = wide ? [(from + to) / 2 - 0.08, (from + to) / 2 + 0.08] : [to - 0.12]
  for (const u of pulls) {
    if (axis === 'z') h.span(g, a.f.bronze, at + face * (t / 2) - 0.012, at + face * (t / 2) + 0.012, a.fl + 0.75, a.fl + 1.35, u - 0.012, u + 0.012)
    else h.span(g, a.f.bronze, u - 0.012, u + 0.012, a.fl + 0.75, a.fl + 1.35, at + face * (t / 2) - 0.012, at + face * (t / 2) + 0.012)
  }
  const plate = x.plate(name, sub)
  const mid = (from + to) / 2 + (wide ? 0 : -0.05)
  if (axis === 'z') h.box(g, 0.006, 0.12, 0.38, plate, at + face * (WT / 2 + 0.004), a.fl + 1.62, wide ? to + 0.35 : mid)
  else h.box(g, 0.38, 0.12, 0.006, plate, wide ? to + 0.35 : mid, a.fl + 1.62, at + face * (WT / 2 + 0.004))
}

/** A cove of warm light along both long sides of a corridor's ceiling. */
function coves(a: L1, r: { x0: number; x1: number; z0: number; z1: number }) {
  const y = a.fl + CORR_CEIL
  const alongZ = r.z1 - r.z0 > r.x1 - r.x0
  for (const s of [0, 1]) {
    if (alongZ) {
      const xx = s ? r.x1 - WT / 2 - 0.08 : r.x0 + WT / 2 + 0.03
      a.h.span(a.g, a.lit.led, xx, xx + 0.05, y - 0.012, y - 0.004, r.z0 + 0.1, r.z1 - 0.1)
    } else {
      const zz = s ? r.z1 - WT / 2 - 0.08 : r.z0 + WT / 2 + 0.03
      a.h.span(a.g, a.lit.led, r.x0 + 0.1, r.x1 - 0.1, y - 0.012, y - 0.004, zz, zz + 0.05)
    }
  }
}

/**
 * The guest corridors: the lobby's marble underfoot, silk panels in bronze reveals over dark stone,
 * a plaster ceiling with downlights and coves — the ground floor's corridors, carried up — and the
 * spa corridor, quieter: limestone, oak battens, a lit skirting and candle niches.
 */
export function buildFirstCorridors(a: L1) {
  const { f, h, g, p } = a
  const FL = a.fl
  const guest = [CROSS1, NORTH_R, SOUTH1, NORTH_F, FOYER]
  floor(a, f.floor, ...guest, { x0: CROSS1.x1, x1: 9.4, z0: 8.4, z1: 10.2 })
  floor(a, f.travertine, SPA_CORR)
  // An inlay at each corridor's mouth onto the cross corridor, as in the lobby.
  for (const r of [NORTH_R, SOUTH1, NORTH_F]) {
    const z = r === NORTH_R ? ZS - 0.4 : ZX + 0.25
    h.span(g, f.floorInlay, r.x0 + 0.3, r.x1 - 0.3, FL - 0.01, FL + 0.0015, z, z + 0.15)
  }

  /* --- the walls that belong to no fitted room --- */
  const S = SHUT_DOORS
  // The spa corridor: the sauna's door on its west side (the suites and changing rooms build the
  // rest of that side); on its east side the spa reception, the relaxation lounge, the spine.
  wallZ(a, f.plaster, XA, -8.0, -2.0, [[S.sauna.z0, S.sauna.z1, 2.3]])
  wallZ(a, f.plaster, XB, SPA_CORR.z0, ZS, [[S.relax.z0, S.relax.z1, 2.4], [S.reception.z0, S.reception.z1, 2.4]])
  wallX(a, f.plaster, SPA_CORR.z0, XA, XB, [[S.linen.x0, S.linen.x1, 2.2]])
  // The rear north corridor: the spine on its west side, the yoga studio on its east, the rear end.
  wallZ(a, f.plaster, XE, NORTH_R.z0, ZS, [[S.salon.z0, S.salon.z1, 2.3], [S.plant.z0, S.plant.z1, 2.2]])
  wallZ(a, f.plaster, XF, -12.0, -6.0, [[S.yoga.z0, S.yoga.z1, 2.4]])
  wallX(a, f.plaster, NORTH_R.z0, XE, XF, [[S.rear.x0, S.rear.x1, 2.4]])
  // The cross corridor's rear side: the plant room's wall between the spa and the north corridor.
  wallX(a, f.plaster, ZS, XB, XE)
  // The front side: the risers between the south and north corridors.
  wallX(a, f.plaster, ZX, XD, XE)
  wallZ(a, f.plaster, XD, ZX, SOUTH1.z1)
  wallZ(a, f.plaster, XE, ZX, NORTH_F.z1)
  wallX(a, f.plaster, SOUTH1.z1, XC, XD)
  wallX(a, f.plaster, NORTH_F.z1, XE, FOYER.x0)
  // The foyer: core A's side, and its wall to the Executive Lounge.
  wallZ(a, f.plaster, FOYER.x0, FOYER.z0, FOYER.z1)
  wallX(a, f.plaster, FOYER.z1, FOYER.x0, FOYER.x1, [[S.lounge.x0, S.lounge.x1, 2.4]])
  // The glass at the corridors' ends.
  glazing(a, 'z', CROSS1.x0 + 0.02, CROSS1.z0 + 0.08, CROSS1.z1 - 0.08, 1, CORR_CEIL)
  glazing(a, 'z', FOYER.x1 - 0.02, FOYER.z0 + 0.08, FOYER.z1 - 0.08, -1, CORR_CEIL)

  /* --- the shut doors --- */
  shutDoor(a, 'z', XA, S.sauna.z0, S.sauna.z1, S.sauna.name, S.sauna.sub, 1, p.oakLight)
  shutDoor(a, 'z', XB, S.reception.z0, S.reception.z1, S.reception.name, S.reception.sub, -1, a.x.glassPartition, 2.4)
  shutDoor(a, 'z', XB, S.relax.z0, S.relax.z1, S.relax.name, S.relax.sub, -1, a.x.glassPartition, 2.4)
  shutDoor(a, 'x', SPA_CORR.z0, S.linen.x0, S.linen.x1, S.linen.name, S.linen.sub, 1, p.oakLight, 2.2)
  shutDoor(a, 'z', XE, S.salon.z0, S.salon.z1, S.salon.name, S.salon.sub, 1)
  shutDoor(a, 'z', XE, S.plant.z0, S.plant.z1, S.plant.name, S.plant.sub, 1, a.x.steelDark, 2.2)
  shutDoor(a, 'z', XF, S.yoga.z0, S.yoga.z1, S.yoga.name, S.yoga.sub, -1, p.oakLight, 2.4)
  shutDoor(a, 'x', NORTH_R.z0, S.rear.x0, S.rear.x1, S.rear.name, S.rear.sub, 1, a.x.glassPartition, 2.4)
  shutDoor(a, 'x', FOYER.z1, S.lounge.x0, S.lounge.x1, S.lounge.name, S.lounge.sub, -1, f.walnut, 2.4)

  /* --- ceilings and light --- */
  for (const r of [...guest, SPA_CORR]) {
    ceiling(a, r, CORR_CEIL, r === SPA_CORR ? f.ceiling : f.soffit, 2.2)
    coves(a, r)
  }

  /* --- the guest corridors' walls, panelled --- */
  panelWall(a, 'x', ZX - WT / 2, XC + 0.1, XD - 0.1, -1, [[XC, XD]])
  panelWall(a, 'x', ZX - WT / 2, XD + 0.05, XE - 0.05, -1)
  panelWall(a, 'x', ZS + WT / 2, XB + 0.05, XE - 0.05, 1)
  panelWall(a, 'x', ZX - WT / 2, CROSS1.x0 + 0.15, XC - 0.05, -1)
  panelWall(a, 'x', ZX - WT / 2, XF + 0.05, 9.25, -1)
  panelWall(a, 'x', ZS + WT / 2, XF + 0.05, 9.25, 1)
  panelWall(a, 'x', ZS + WT / 2, CROSS1.x0 + 0.15, XA - 0.05, 1)
  panelWall(a, 'z', XC - WT / 2, ZX + 0.1, SOUTH1.z1 - 0.1, -1, [[13.6, 16.4]])
  panelWall(a, 'z', XD + WT / 2, ZX + 0.1, SOUTH1.z1 - 0.1, 1)
  panelWall(a, 'z', XE + WT / 2, ZX + 0.1, NORTH_F.z1 - 0.1, 1)
  panelWall(a, 'z', XF - WT / 2, ZX + 0.1, NORTH_F.z1 - 0.1, -1, [[10.4, 11.9], [17.9, 19.4]])
  panelWall(a, 'z', XE + WT / 2, NORTH_R.z0 + 0.1, ZS - 0.1, 1, [[S.salon.z0 - 0.3, S.salon.z1 + 0.3], [S.plant.z0 - 0.3, S.plant.z1 + 0.3]])
  panelWall(a, 'z', XF - WT / 2, NORTH_R.z0 + 0.1, ZS - 0.1, -1, [[-14.4, -12.2], [S.yoga.z0 - 0.3, S.yoga.z1 + 0.3], [-1.2, 1.2], [5.5, 7.2]])
  panelWall(a, 'x', FOYER.z1 - WT / 2, FOYER.x0 + 0.1, FOYER.x1 - 0.15, -1, [[S.lounge.x0 - 0.3, S.lounge.x1 + 0.6]])
  panelWall(a, 'x', FOYER.z0 + WT / 2, XF + 0.05, 9.35, 1)

  /* --- the spa corridor: limestone, oak battens, a lit skirting, candle niches --- */
  const spaSide = (x: number, s: 1 | -1, skip: [number, number][]) => {
    for (let z = SPA_CORR.z0 + 0.3; z < ZS - 0.4; z += 0.3) {
      if (skip.some(([s0, s1]) => z > s0 - 0.25 && z < s1 + 0.25)) continue
      h.span(g, p.oakLight, x + s * 0.075, x + s * 0.115, FL + 0.18, FL + CORR_CEIL - 0.12, z - 0.03, z + 0.03)
    }
    h.span(g, f.stone, Math.min(x + s * 0.075, x + s * 0.1), Math.max(x + s * 0.075, x + s * 0.1), FL, FL + 0.16, SPA_CORR.z0 + 0.08, ZS - 0.1)
    h.span(g, a.lit.led, Math.min(x + s * 0.1, x + s * 0.105), Math.max(x + s * 0.1, x + s * 0.105), FL + 0.16, FL + 0.17, SPA_CORR.z0 + 0.1, ZS - 0.12)
  }
  spaSide(XA, 1, [[-21.0, -20.0], [-16.5, -15.5], [-12.0, -11.0], [S.sauna.z0, S.sauna.z1], [1.6, 2.8], [3.2, 4.4]])
  spaSide(XB, -1, [[S.relax.z0, S.relax.z1], [S.reception.z0, S.reception.z1]])
  // Three lit niches in the east wall with a candle and a stone bowl each: the spa's welcome.
  for (const z of [-7.0, -3.0, 1.2, 5.4]) {
    const x0 = XB - WT / 2 - 0.012
    h.span(g, f.stoneDark, x0 - 0.2, x0, FL + 0.95, FL + 0.98, z - 0.35, z + 0.35)
    h.span(g, f.travertine, x0 - 0.01, x0, FL + 0.98, FL + 1.7, z - 0.35, z + 0.35)
    h.span(g, a.lit.led, x0 - 0.2, x0, FL + 1.7, FL + 1.71, z - 0.35, z + 0.35)
    h.cyl(g, 0.11, 0.06, 0.06, f.ceramicDark, x0 - 0.1, FL + 1.01, z - 0.12, 20)
    h.cyl(g, 0.03, 0.03, 0.09, p.wax, x0 - 0.1, FL + 1.025, z + 0.14, 14)
    h.cyl(g, 0.004, 0.006, 0.02, p.flame, x0 - 0.1, FL + 1.08, z + 0.14, 6)
  }
  // A long limestone bench at the corridor's mouth, for guests waiting to be collected.
  h.span(g, f.stone, XA + 0.12, XA + 0.55, FL + 0.38, FL + 0.44, 5.0, 7.2)
  h.span(g, f.stoneDark, XA + 0.16, XA + 0.5, FL, FL + 0.38, 5.1, 7.1)
  h.soft(g, 0.38, 0.06, 2.1, 0.03, f.linen, XA + 0.335, FL + 0.47, 6.1)

  /* --- the foyer: a console and an arrangement before the dining room's door --- */
  h.span(g, f.walnut, 12.0, 13.6, FL + 0.78, FL + 0.82, FOYER.z1 - WT / 2 - 0.42, FOYER.z1 - WT / 2 - 0.02)
  h.span(g, f.bronze, 12.05, 13.55, FL, FL + 0.78, FOYER.z1 - WT / 2 - 0.4, FOYER.z1 - WT / 2 - 0.37)
  h.orchid(g, 12.4, FOYER.z1 - 0.3, FL + 0.82, 0.9)
  h.books(g, 13.15, FOYER.z1 - 0.3, FL + 0.82)
  h.span(g, f.bronze, 12.1, 13.5, FL + 1.25, FL + 2.25, FOYER.z1 - WT / 2 - 0.025, FOYER.z1 - WT / 2 - 0.01)
  h.span(g, f.mirror, 12.14, 13.46, FL + 1.29, FL + 2.21, FOYER.z1 - WT / 2 - 0.03, FOYER.z1 - WT / 2 - 0.025)

  /* --- the cross corridor's glass end: a window seat --- */
  h.span(g, f.walnut, CROSS1.x0 + 0.15, CROSS1.x0 + 0.65, FL + 0.42, FL + 0.46, 8.2, 10.0)
  h.span(g, f.stoneDark, CROSS1.x0 + 0.15, CROSS1.x0 + 0.6, FL, FL + 0.42, 8.25, 9.95)
  h.soft(g, 0.46, 0.07, 1.7, 0.03, f.boucle, CROSS1.x0 + 0.4, FL + 0.495, 9.1)
  h.soft(g, 0.12, 0.38, 0.42, 0.05, f.silkBronze, CROSS1.x0 + 0.24, FL + 0.7, 8.55)

  // Directional signs at the corridors' mouths: where each room is.
  const sign = (x0: number, x1: number, z: number, face: 1 | -1, word: string, sub: string) =>
    h.box(g, x1 - x0, 0.16, 0.008, a.x.plate(word, sub), (x0 + x1) / 2, FL + 2.45, z + face * (WT / 2 + 0.006))
  sign(XE + 0.2, XF - 0.2, ZS, 1, 'GYM · GAMES · KIDS', 'Recreation')
  sign(XA + 0.15, XB - 0.15, ZS, 1, 'THE SPA', 'Treatments · Changing')
  sign(XC + 0.1, XD - 0.1, ZX, -1, 'MEETING ROOMS', '1 · 2')
  sign(XE + 0.1, XF - 0.1, ZX, -1, 'WASHROOMS', 'Private Dining')

  lightSwitch(a, XC - WT / 2 - 0.012, 12.0, FL + 1.2, -1, 0, 'Corridor lights')
  for (const [lx, lz] of [[-9.0, 9.1], [-4.0, 9.1], [1.0, 9.1], [6.5, 9.1], [-1.8, 15.0], [4.1, 15.0], [4.1, -2.0], [4.1, -11.0], [8.5, 20.05], [-7.4, -16.0], [-7.4, -6.0], [-7.4, 3.0]] as [number, number][])
    lamp(a, lx, FL + 2.5, lz, lx < -6 && lz < 4 ? 2.6 : 3.6, 7.0, lx < -6 && lz < 4 ? '#ffd9b0' : '#ffe3c0')
}

export { XA, XB, XC, XD, XE, XF }
export type { Op }
