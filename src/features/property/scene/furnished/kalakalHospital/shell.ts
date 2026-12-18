import { Group, MeshStandardMaterial, type Object3D } from 'three'
import type { Point2 } from '../../../../../api/types'
import { B1, B2, rectPoly } from '../basement'
import { rect, slab } from '../kalakalMall/solids'
import type { HospitalCtx } from './building'
import { SHAFT } from './basement'
import { BACK_Z, BODY, COURT, GL, LINK, MAIN, STOREYS, TOWER, WING } from './plan'
import { STAIRS, stairWell } from './ground/plan'
import { PASSENGER_LIFT_WELLS } from './ground/plan'

/*
 * The building's interior as a bare shell, in the property view: no rooms, partitions, fittings or
 * lamps, only the structure an interior will be fitted into. One group per storey (floor_G …
 * floor_3, for the level rail's cut-away), each holding its floor slab inside the façades; the
 * slab over a storey is its ceiling. The light court is open from the second floor up; the
 * ground slab stays open over the basement stair and lift in the main lobby. Below ground, the
 * main block's lift shaft (kept clear in the car park's layout, see basement.ts) stands closed.
 * The first and second floor slabs are open over their planned stair cores.
 */

/** How far the slabs stop inside the façades' outer faces, behind cladding, bands and glass. */
const INSET = 0.2
/** Slab depth. */
const DEPTH = 0.3

/**
 * The body's plan at one storey, inset from its façades: `front` is the main block's glass line
 * (the lobby's at the ground), `link` the line of the link's glass while the link stands (to its
 * roof), the body's face behind it above.
 */
function plan(front: number, link: number): Point2[] {
  const g = INSET
  return [
    [BODY.x0 + g, BODY.z0 + g],
    [BODY.x1 - g, BODY.z0 + g],
    [BODY.x1 - g, WING.z1 - g],
    [MAIN.x1 - g, WING.z1 - g],
    [MAIN.x1 - g, front - g],
    [MAIN.x0 + g, front - g],
    [MAIN.x0 + g, link - g],
    [TOWER.x1 - g, link - g],
    [TOWER.x1 - g, TOWER.z1 - g],
    [BODY.x0 + g, TOWER.z1 - g],
  ]
}

export interface Shell {
  /** The storeys' groups, ground first. */
  floors: Group[]
  /** Closes the main block's lift shaft through a basement level (see Basement.onBuild). */
  basement: (level: -1 | -2, parent: Object3D) => void
}

export function buildShell(ctx: HospitalCtx, parent: Object3D): Shell {
  const { c, openings } = ctx
  const concrete = new MeshStandardMaterial({ color: '#cbc8c1', roughness: 0.92 })
  const court = rectPoly({ x0: COURT.x0 - INSET, x1: COURT.x1 + INSET, z0: COURT.z0 - INSET, z1: COURT.z1 + INSET })
  const wells = (openings?.wells ?? []).map(rectPoly)
  const passengerWells = PASSENGER_LIFT_WELLS.map(rectPoly)
  const root = new Group()
  root.name = 'interior_shell'
  parent.add(root)

  const floors = STOREYS.map(([y], level) => {
    const g = new Group()
    g.name = `floor_${level === 0 ? 'G' : level}`
    root.add(g)
    const ground = level === 0
    const poly = plan(ground ? MAIN.lobby : MAIN.glass, y < LINK.roof - 1e-6 ? LINK.z1 : BACK_Z)
    // The stair cores continue through the first and second floor slabs.
    const stairs = level === 1 || level === 2 ? STAIRS.map((st) => rectPoly(stairWell(st))) : []
    const holes = ground ? [...wells, ...passengerWells] : [...(y >= COURT.floor - 1e-6 ? [court] : []), ...stairs, ...passengerWells]
    // The ground slab sits on the basement's roof; the others carry the storey below's ceiling.
    slab(g, poly, ground ? 0 : y - DEPTH, y, [ground ? c.floor : concrete, c.wall], holes, false, `slab_${g.name}`)
    // The ways down, closed over until the basement (and so its lift and stair) is built.
    if (ground) wells.forEach((w, i) => slab(g, w, GL, GL + 0.012, c.floor, [], false, `void_lobby_well_${i}`))
    if (ground)
      passengerWells.forEach((w, i) => slab(g, w, GL - 1.4, GL - 1.3, concrete, [], false, `passenger_lift_pit_${i}`))
    return g
  })

  const blockwork = new MeshStandardMaterial({ color: '#e4e3de', roughness: 0.9 })
  const basement = (level: -1 | -2, p: Object3D) => {
    const y = level === -1 ? B1 : B2
    const top = level === -1 ? 0 : B1
    const { x0, x1, z0, z1 } = SHAFT
    const t = 0.2
    const wall = (xs: [number, number], zs: [number, number]) =>
      slab(p, rect(xs[0], xs[1], zs[0], zs[1]), y, top, blockwork, [], true, `shaft_B${-level}`)
    wall([x0, x1], [z0, z0 + t])
    wall([x0, x1], [z1 - t, z1])
    wall([x0, x0 + t], [z0 + t, z1 - t])
    wall([x1 - t, x1], [z0 + t, z1 - t])
  }

  return { floors, basement }
}
