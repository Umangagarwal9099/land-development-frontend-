import { Group, type Object3D } from 'three'
import { HOTEL_BASEMENT, LIFT_OVERRUN } from './basement'
import type { HotelCtx } from './ctx'
import { PODIUM_ROOF } from './plan'

/*
 * The enclosure round the north guest lift where it rises through the podium's roof.
 *
 * Both guest lifts run from B2 to the fourth floor (basement.ts). The south one stands inside
 * the tower block and the drum all the way up; the north one (x +2.6) stands outside the tower's
 * rounded corner, so above the podium's roof its shaft — and the corner of the lift lobby behind
 * it on the third and fourth floors — would stand in the open. They are closed in here in the
 * podium's own silver composite, with a reveal at every floor like the tower's bands and a
 * parapet over the overrun: a lift tower tucked into the junction of the drum and the tower.
 *
 * It is part of the exterior and is built whether or not the basements (and so the lifts
 * themselves) have been built yet.
 */
/** The enclosure's outer box in plan and height: x0..x1 × z0..z1 (its skin inside), y0..y1. */
export function overrunBox() {
  const a = HOTEL_BASEMENT.access
  const north = a.lifts.reduce((p, l) => (l.x > p.x ? l : p))
  const above = a.above!
  const L = above.lobby
  // Only the floors the north car stops at (the south one alone runs on into the tower).
  const ni = a.lifts.indexOf(north)
  const served = above.floors.filter((f) => !f.lifts || f.lifts.includes(ni))
  const topFloor = Math.max(...served.map((f) => f.y))
  // A skin, not a solid: the car rides inside it and the lift lobby runs on into it, so it stands
  // just outside their walls — the shaft's (0.4 m round its well) and the lobby's (0.2 m round it).
  const t = 0.1
  return {
    t,
    x0: north.x - north.w / 2 - 0.4 - 0.02 - t,
    x1: Math.max(north.x + north.w / 2 + 0.4, L.x1 + 0.2) + 0.02,
    z0: L.z0 - 0.2 - 0.02 - t,
    z1: north.z + north.d / 2 + 0.25 + 0.02,
    shaftBack: north.z - north.d / 2 - 0.4,
    y0: PODIUM_ROOF,
    y1: topFloor + LIFT_OVERRUN + 0.3,
    floors: served,
  }
}

export function buildLiftOverrun(ctx: HotelCtx, parent: Object3D) {
  const { c, k } = ctx
  const g = new Group()
  g.name = 'lift_overrun'
  parent.add(g)
  const { t, x0, x1, z0, z1, shaftBack, y0, y1, floors } = overrunBox()
  const box = (xa: number, xb: number, ya: number, yb: number, za: number, zb: number, mat = c.silver) =>
    k.box(g, xb - xa, yb - ya, zb - za, mat, (xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2)
  box(x1, x1 + t, y0, y1, z0, z1 + t)
  box(x0, x1 + t, y0, y1, z1, z1 + t)
  box(x0, x1 + t, y0, y1, z0, z0 + t)
  // To the west it closes only the shaft: the lobby runs on into the tower there.
  box(x0, x0 + t, y0, y1, shaftBack, z1 + t)
  box(x0, x1 + t, y1 - 0.15, y1, z0, z1 + t)
  // A shadow reveal at every floor, and the parapet's coping over the top.
  for (const f of floors) if (f.y > y0) {
    box(x1 + t - 0.002, x1 + t + 0.012, f.y - 0.03, f.y + 0.03, z0, z1 + t, c.fin)
    box(x0, x1 + t, f.y - 0.03, f.y + 0.03, z1 + t - 0.002, z1 + t + 0.012, c.fin)
  }
  box(x0 - 0.06, x1 + t + 0.06, y1, y1 + 0.12, z0 - 0.06, z1 + t + 0.06, c.fin)
}
