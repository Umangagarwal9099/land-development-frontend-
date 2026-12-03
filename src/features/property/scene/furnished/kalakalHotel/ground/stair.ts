import { Vector3 } from 'three'
import type { Ctx } from '../../basement/build'
import { stairFlights } from '../../basement/access'
import { basementMaterials } from '../../basement/materials'
import type { StairSpec } from '../../basement/spec'
import type { Kit } from '../../kit'
import { HOTEL_BASEMENT } from '../basement'
import { architrave } from './shell'
import { door, info, lamp, lightSwitch, type Area } from './interact'
import { FL, MAIN_STAIR as S, WT } from './plan'

/*
 * Core A's main stair (G-23): ground to the sixth floor, the floors' second protected escape stair
 * beside the service stair in core C, and a guests' stair as much as a fire stair. It is the
 * basement stair's dog-leg in every working part (basement/access: real treads and risers a walker
 * climbs, a floor landing at every level and a half landing between, a balustrade down the well)
 * dressed as the lobby is: marble treads with brass nosings, brass handrails on bronze posts,
 * plaster walls, a lit landing at each floor with the floor's name.
 *
 * Its door is off the lounge passage, just inside the portal: a fire door that opens out, the way
 * one escapes. On the floors above, its doors open onto floors that are still a space plan, so they
 * stand shut.
 */

const T = 0.15

export function buildMainStair(a: Area, kit: Kit) {
  const { h, f, x, g } = a
  const base = basementMaterials(kit, a.lighting)
  // The basement stair's parts in the lobby's finishes.
  const m = { ...base, concrete: f.stone, yellow: f.brass, lobbyTile: f.floor, aluminium: f.brass, steel: f.bronze, blockwork: f.plaster }
  const ctx = { k: kit, m, lighting: a.lighting } as unknown as Ctx
  const spec: StairSpec = { zone: { x0: S.x0, x1: S.x1, z0: S.z0, z1: S.z1 }, entry: '+z', door: '+x', at: (S.door.z0 + S.door.z1) / 2 }
  const levels = [FL, ...HOTEL_BASEMENT.access.above!.floors.map((fl) => fl.y)].sort((p, q) => p - q)
  const top = levels[levels.length - 1]
  const roof = top + 3.0

  // The flights, a storey at a time, and the top landing (the next storey's lower one elsewhere).
  for (let i = 0; i + 1 < levels.length; i++) stairFlights(ctx, g, spec, levels[i + 1], levels[i])
  h.span(g, f.stone, S.x0, S.x1, top - 0.2, top, S.z1 - 1.2, S.z1)
  h.span(g, f.floor, S.x0 + 0.02, S.x1 - 0.02, top - 0.003, top + 0.004, S.z1 - 1.18, S.z1 - 0.02)

  // The enclosure: its own walls on three sides from the ground to the roof; on the passage side
  // the passage's wall serves the ground storey, above it the stair's own, a door at every floor.
  h.span(g, f.plaster, S.x0 - T, S.x0, FL - 0.06, roof, S.z0 - T, S.z1 + T)
  h.span(g, f.plaster, S.x0 - T, S.x1 + T, FL - 0.06, roof, S.z0 - T, S.z0)
  h.span(g, f.plaster, S.x0 - T, S.x1 + T, FL - 0.06, roof, S.z1, S.z1 + T)
  h.span(g, f.plaster, S.x0 - T, S.x1 + T, roof, roof + 0.25, S.z0 - T, S.z1 + T)
  const wx0 = S.x1
  const wx1 = S.x1 + T
  for (let i = 1; i < levels.length; i++) {
    const y = levels[i]
    const below = i === 1 ? FL + 3.0 : levels[i - 1] + 2.29
    // The wall from the last door's head to this one's, then beside and over this door.
    h.span(g, f.plaster, wx0, wx1, below, y + 2.29, S.z0 - T, S.door.z0)
    h.span(g, f.plaster, wx0, wx1, below, y, S.door.z0, S.door.z1)
    h.span(g, f.plaster, wx0, wx1, below, y + 2.29, S.door.z1, S.z1 + T)
    // The door, shut: a walnut fire door in a bronze frame, the floor's plate on the stair side.
    h.span(g, f.walnut, wx0 + 0.04, wx1 - 0.04, y, y + 2.27, S.door.z0 + 0.02, S.door.z1 - 0.02)
    h.span(g, f.bronze, wx0 - 0.02, wx0, y, y + 2.33, S.door.z0 - 0.06, S.door.z0)
    h.span(g, f.bronze, wx0 - 0.02, wx0, y, y + 2.33, S.door.z1, S.door.z1 + 0.06)
    h.span(g, f.bronze, wx0 - 0.02, wx0, y + 2.27, y + 2.33, S.door.z0, S.door.z1)
    h.span(g, f.brass, wx0 - 0.07, wx0 - 0.02, y + 1.0, y + 1.03, S.door.z0 + 0.1, S.door.z0 + 0.6)
  }
  h.span(g, f.plaster, wx0, wx1, top + 2.29, roof, S.z0 - T, S.z1 + T)

  // At every floor: its name on the landing's wall, a lit cove over the landing and the half landing.
  levels.forEach((y, i) => {
    const sub = i === 0 ? 'Lobby · Exit' : 'Main stair · Exit ↓ Ground'
    h.box(g, 0.01, 0.2, 0.8, x.plate(i === 0 ? 'GROUND' : `FLOOR ${i}`, sub), S.x0 + 0.006, y + 1.75, S.z1 - 0.6)
    h.span(g, a.lit.led, S.x0 + 0.3, S.x1 - 0.3, y + 2.75, y + 2.77, S.z1 - 0.15, S.z1 - 0.05)
    if (i + 1 < levels.length) {
      const mid = (y + levels[i + 1]) / 2
      h.span(g, a.lit.led, S.x0 + 0.3, S.x1 - 0.3, mid + 2.5, mid + 2.52, S.z0 + 0.05, S.z0 + 0.15)
    }
  })

  // The ground floor's door: a fire door opening out into the passage, the exit sign over it.
  architrave(a, f.bronze, 'z', -6.6, S.door.z0, S.door.z1, 2.3)
  door(a, g, { name: 'main_stair', label: 'Main Stair', hinge: [-6.6, S.door.z1], dir: [0, -1], swing: [1, 0], width: S.door.z1 - S.door.z0, height: 2.29, y: FL, leaf: f.walnut, vision: f.clearGlass, plate: x.plate('MAIN STAIR', 'Floors 1 – 6') })
  h.span(g, x.indicator, -6.6 + WT / 2 + 0.01, -6.6 + WT / 2 + 0.03, FL + 2.38, FL + 2.52, S.door.z0 + 0.15, S.door.z1 - 0.15)
  lightSwitch(a, -6.6 + WT / 2 + 0.02, S.door.z0 - 0.25, FL + 1.2, 1, 0, 'Stair lights')
  lamp(a, (S.x0 + S.x1) / 2, FL + 2.6, S.z1 - 0.7, 3.0, 5.0, '#fff0dc')
  lamp(a, (S.x0 + S.x1) / 2, FL + 2.4, S.z0 + 1.5, 2.5, 5.0, '#fff0dc')
  info(a, { min: new Vector3(S.x0, FL, S.z0), max: new Vector3(S.x1, FL + 2.6, S.z1) }, {
    title: 'Main stair',
    kind: 'Core A · Stair, G – 6',
    body: 'The hotel\'s main stair, from the ground to the sixth floor: a dog-leg with a landing at every floor and a half landing between, marble treads with brass nosings, brass handrails both sides. It is the second protected escape stair for every floor above (with the service stair in core C), in its own fire-rated enclosure, its doors opening the way one escapes.',
    specs: ['Ground → 6th floor, 6 storeys', 'Risers about 170 mm', 'Fire-rated enclosure, self-closing doors'],
  }, 'main_stair')
}
