import { Group, Mesh, MeshStandardMaterial, PointLight, type MeshBasicMaterial, type Object3D, type Texture } from 'three'
import { Kit } from '../../kit'
import type { HotelCtx } from '../ctx'
import { CEIL, COL, FL, H, LOBBY_ZONE } from './plan'
import { lobbyFinishes } from './finishes'
import { Hall } from './parts'
import { buildBay, buildBayCeiling, buildColonnade, buildEntrance, buildFeatureWall, buildFloor, buildHallCeiling, buildLiftWall, buildStructure } from './shell'
import { buildFurniture } from './furniture'

export { ENTRY_VIEW, LOBBY_LEVEL, LOBBY_SPACE_IDS, LOBBY_ZONE } from './plan'

/*
 * The Grand Lobby, fitted out: the hall behind the canopy, the lounge and bar under the drum, and
 * the guest lifts in the wall that closes them — one room (see ./plan.ts for how the client's
 * reference was fitted to the shell).
 *
 * Unlike the guest rooms, this one cannot be deferred until someone looks at its floor: it stands
 * behind a storefront of clear glass and is seen from the forecourt the moment the hotel opens.
 * So it is built with the model, and two things follow from that:
 *
 *   lighting   its lamps are built into a zone of their own (the entrance hotspot's), so the
 *              light pool only evaluates them while a visitor is in the lobby or looking at it,
 *              and the exterior keeps the six it already had.
 *   reflection its materials are handed the building's sky here rather than by the model-wide
 *              pass, so the mirror-polished floor keeps the strength of reflection it was given
 *              and the plaster keeps its — the whole point of the reference's marble.
 */

export interface GrandLobby {
  group: Group
  /** Nothing of its own: the lobby is opened by the entrance area's hotspot (../index.ts). */
  highlights: Map<string, MeshBasicMaterial>
  /** Hands the lobby the building's own reflections, each finish keeping its own strength. */
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  /** Its lamps, for the model's light pool to take as a zone of its own. */
  lamps: { zone: string; part: Object3D }[]
  /** The materials it owns, so the model-wide sky pass leaves them to `setSky`. */
  materials: MeshStandardMaterial[]
  stats: { meshes: number; triangles: number }
}

/**
 * The real lights in the room: enough to model what the coves, the rings, the joinery lines and
 * the downlights actually do, and no more. They never all burn at once — they go into the model's
 * light pool as a zone of their own (see ../../shared.ts, LightPool).
 */
const LAMPS: [x: number, y: number, z: number, intensity: number, distance: number, colour: string][] = [
  [-1.60, 5.00, 29.60, 13.0, 15.0, '#ffe2bb'],   // the cascade of rings over the hall
  [2.05, 2.70, 29.10, 7.0, 8.0, '#ffdcae'],      // the feature wall and the desk under it
  [-2.40, 2.45, 29.70, 5.0, 7.5, '#ffd6a6'],     // the seating group
  [0.60, 2.55, 31.90, 4.5, 8.0, '#ffe0b6'],      // the entrance, inside the doors
  [0.00, 2.60, 25.90, 5.0, 7.5, '#ffd9ab'],      // the lift wall's portals
  [-8.55, 2.35, 26.90, 5.5, 7.5, '#ffd09a'],     // the bar
  [-8.65, 2.30, 30.60, 4.5, 7.5, '#ffd6a6'],     // the lounge group
]

/** Builds the fitted lobby into `parent`, with the model. */
export function buildGrandLobby(ctx: HotelCtx, parent: Object3D): GrandLobby {
  const group = new Group()
  group.name = 'grand_lobby'
  parent.add(group)
  // A Kit of its own rooted in the lobby, sharing the hotel's textures, geometry and palette.
  const k = new Kit(group, ctx.k, CEIL)
  const f = lobbyFinishes(k, ctx.lighting)
  // The balustrade glass and the sheer are small and never overlap, so they merge like the rest.
  f.clearGlass.userData.mergeable = true
  f.sheer.userData.mergeable = true
  const h = new Hall(k, f, group)
  const shade = (x: number, z: number, r: number, alpha: number) => ctx.shade.pool(x, FL + 0.005, z, r, r, alpha)

  buildFloor(h, group)
  buildLiftWall(h, group)
  buildFeatureWall(h, group, ctx)
  buildColonnade(h, group)
  buildHallCeiling(h, group)
  buildBay(h, group)
  buildBayCeiling(h, group)
  buildEntrance(h, group)
  buildFurniture(h, group, shade)
  buildStructure(h, group)
  // Occlusion where the floor meets the walls, and under the colonnade's piers.
  ctx.shade.foot(H.south, H.back, H.north, H.back, FL + 0.005, 0.5, 0.3)
  ctx.shade.foot(H.north, H.back, H.north, H.front, FL + 0.005, 0.5, 0.26)
  for (const p of COL.piers) ctx.shade.pool((COL.x0 + COL.x1) / 2, FL + 0.005, (p.z0 + p.z1) / 2, 0.75, (p.z1 - p.z0) / 2 + 0.3, 0.34)

  // The lamps, under a part of their own for the light pool.
  const part = new Group()
  part.name = `lamps_${LOBBY_ZONE}`
  for (const [x, y, z, intensity, distance, colour] of LAMPS) {
    const l = new PointLight(colour, intensity, distance, 2)
    l.position.set(x, y, z)
    l.userData.zone = LOBBY_ZONE
    // A lobby keeps its lights on by day, where the exterior's go down to a fraction.
    ctx.lighting.light(l, 0.75)
    part.add(l)
  }
  group.add(part)

  // Everything it is built from, for the record and for the sky.
  const materials: MeshStandardMaterial[] = []
  let triangles = 0
  let meshes = 0
  group.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    meshes++
    const geo = m.geometry
    triangles += (geo.index ? geo.index.count : geo.attributes.position.count) / 3
    for (const mat of Array.isArray(m.material) ? m.material : [m.material])
      if (mat instanceof MeshStandardMaterial && !materials.includes(mat)) materials.push(mat)
  })
  const strength = materials.map((m) => m.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }

  return { group, highlights: new Map(), setSky, lamps: [{ zone: LOBBY_ZONE, part }], materials, stats: { meshes, triangles: Math.round(triangles) } }
}
