import { Vector3, type Object3D } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { assembleFloor, galleryZone, roomPrefix, type AreaDef, type Eye, type OfficeFloor } from '../first'
import { CEIL, LEVELS, LIFT_LOBBY, type R } from '../first/plan'
import { buildConcourse, buildCorridor, buildCrescents, buildDiningEast, buildDiningFront, buildDiningMain, buildFrontEast, buildLiftLobby4, buildWalls4, buildWater } from './hall'
import { foodKit } from './kit'
import { buildOutlet } from './outlets'
import { CH, CONCOURSE, CORRIDOR, DINING_EAST, DINING_FRONT, DINING_MAIN, DISHWASH, ELECTRICAL4, FRONT_EAST, GENTS4, LADIES4, OUTLETS, STORAGE, WASTE, WATER, crescents } from './plan'
import { buildDishwash, buildElectrical4, buildGents4, buildLadies4, buildStorage4, buildWaste } from './service'

/*
 * Terranova Square — the fourth floor's interior: the Terranova Food Hall, fitted within the
 * space plan made for it (../planning.ts, `foodCourt`): five kitchens on the rear façade ordered
 * from a concourse along their counters, a hundred seats across the middle and the front, the
 * water station, the dishwashing room, the store, the washrooms. The building's fixed parts are
 * met as on the floors below — see ./plan.ts for where they move the plan's lines.
 */

export const FOURTH_LEVEL = 4
export const FOURTH_PREFIX = 'room_a01_4_'

const lv = LEVELS[4]

function areas(): AreaDef[] {
  const room = (key: string, rects: R[], [from, to]: Eye, height: number, name?: string, id?: string): AreaDef => {
    const pl = lv.places?.find((x) => x.key === key)
    return {
      key,
      zone: `${roomPrefix(lv)}${key}`,
      place: `${lv.ord} Floor · ${name ?? pl?.name ?? key} (${id ?? pl?.num ?? key})`,
      rects,
      height,
      eye: { from: [from[0], lv.fl + from[1], from[2]], to: [to[0], lv.fl + to[1], to[2]] },
    }
  }
  const n = lv.num
  const outlet = (i: number): AreaDef => {
    const r = OUTLETS[i]
    const cx = (r.x0 + r.x1) / 2
    return room(`outlet_${i + 1}`, [r], [[cx - (r.x1 - r.x0) / 2 + 1.0, 1.75, -10.85], [cx + 1.6, 1.05, -8.3]], CH)
  }
  return [
    { key: 'gallery', zone: galleryZone(lv), place: `${lv.ord} Floor · Crescents`, rects: [], height: CH },
    room('lift_lobby', [LIFT_LOBBY], [[12.75, 1.65, 1.35], [16.0, 1.15, -1.3]], CEIL.coffer, 'Lift Lobby', `${n}-LL`),
    ...[0, 1, 2, 3, 4].map(outlet),
    room('concourse', [CONCOURSE], [[-17.6, 1.65, -6.25], [-9.5, 1.75, -7.95]], CH, 'Service Concourse', `${n}-SC`),
    room('dining_main', [DINING_MAIN], [[-2.6, 1.7, -5.7], [-14.5, 0.85, -1.6]], CH, 'Dining Hall', `${n}-DH`),
    room('dining_east', [DINING_EAST], [[-1.4, 1.65, -1.2], [8.5, 0.9, -4.2]], CH, 'Dining & Flexible Seating', `${n}-DS`),
    room('dining_front', [DINING_FRONT], [[-13.6, 1.65, -0.4], [-17.8, 0.9, 3.4]], CH, 'Front Dining & Lounge', `${n}-DF`),
    room('dining_front_east', [FRONT_EAST], [[11.0, 1.65, 1.9], [15.8, 0.9, 4.3]], CH, 'Flexible Seating', `${n}-FS`),
    room('corridor', [CORRIDOR], [[11.8, 1.65, 0.6], [2.0, 1.2, 0.2]], CH, 'Corridor', `${n}-CR`),
    room('water', [WATER], [[11.6, 1.65, -0.5], [10.2, 1.0, -2.8]], CH),
    room('dishwash', DISHWASH, [[10.2, 1.65, -5.6], [12.0, 1.0, -3.3]], CEIL.service, 'Dishwash', `${n}-DW`),
    room('storage', [STORAGE], [[13.4, 1.65, -5.4], [16.1, 1.0, -5.0]], CEIL.service, 'Dry Store', `${n}-ST`),
    room('gents', [GENTS4], [[5.2, 1.65, 1.95], [2.3, 1.0, 4.2]], CEIL.wet, 'Gents', `${n}-WG`),
    room('ladies', [LADIES4], [[9.5, 1.65, 1.95], [6.6, 1.0, 4.2]], CEIL.wet, 'Ladies', `${n}-WL`),
    room('waste', [WASTE], [[16.7, 1.65, -7.4], [19.4, 0.8, -11.4]], CEIL.service, 'Waste Room', `${n}-WR`),
    room('electrical', ELECTRICAL4, [[19.55, 1.65, -2.2], [17.6, 1.0, -6.5]], CEIL.service, 'Electrical & Data Room', `${n}-ED`),
  ]
}

export type FourthFloor = OfficeFloor

export function buildFourthFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D): FourthFloor {
  const fm = foodKit(ctx.k, ctx.lighting)
  return assembleFloor(ctx, parent, lv, areas(), crescents(), (A) => {
    const c = A('gallery')
    buildWalls4(c)
    buildCrescents(c, fm)
    buildLiftLobby4(A('lift_lobby'))
    for (let i = 0; i < 5; i++) buildOutlet(A(`outlet_${i + 1}`), fm, i)
    buildConcourse(A('concourse'), fm)
    buildDiningMain(A('dining_main'), fm)
    buildDiningEast(A('dining_east'), fm)
    buildDiningFront(A('dining_front'), fm)
    buildFrontEast(A('dining_front_east'), fm)
    buildCorridor(A('corridor'), fm)
    buildWater(A('water'), fm)
    buildDishwash(A('dishwash'), fm)
    buildStorage4(A('storage'), fm)
    buildGents4(A('gents'))
    buildLadies4(A('ladies'))
    buildWaste(A('waste'), fm)
    buildElectrical4(A('electrical'))
  }, (pool, Z, GALLERY, FL) => {
    const L = (from: string, to: string, x: number, z: number, n = 1) => pool.link(from, to, new Vector3(x, FL + 2.3, z), n)
    // The open hall: each zone borrows its neighbours' light.
    for (let i = 1; i <= 5; i++) L(Z(`outlet_${i}`), Z('concourse'), -14.8 + (i - 1) * 7, -7.0)
    L(Z('concourse'), Z('dining_main'), -10, -5.0, 2)
    L(Z('concourse'), Z('dining_east'), 3, -5.0, 2)
    L(Z('dining_main'), Z('concourse'), -10, -6.5, 2)
    L(Z('dining_east'), Z('concourse'), 3, -6.5, 2)
    L(Z('dining_main'), Z('dining_east'), 0, -3.4, 1)
    L(Z('dining_east'), Z('dining_main'), -4, -3.4, 1)
    L(Z('dining_main'), Z('dining_front'), -15.5, 0.5, 1)
    L(Z('dining_front'), Z('dining_main'), -15.5, -1.5, 1)
    L(Z('dining_main'), GALLERY, -9, 0.5, 1)
    L(GALLERY, Z('dining_main'), -9, -1.5, 1)
    L(Z('dining_east'), Z('corridor'), 5, 0.4, 1)
    L(Z('corridor'), Z('dining_east'), 5, -1.5, 1)
    L(Z('corridor'), GALLERY, 1, 1, 1)
    L(GALLERY, Z('corridor'), 3, 0.4, 1)
    L(Z('corridor'), Z('water'), 11, -1.5, 1)
    L(Z('water'), Z('corridor'), 11, 0.4, 1)
    L(Z('corridor'), Z('lift_lobby'), 14, 0, 1)
    L(Z('lift_lobby'), Z('corridor'), 11, 0.4, 1)
    L(Z('lift_lobby'), Z('dining_front_east'), 14, 3, 1)
    L(Z('dining_front_east'), Z('lift_lobby'), 14, 0.5, 1)
    L(Z('dining_front_east'), Z('corridor'), 11, 0.4, 1)
    L(Z('dining_front'), GALLERY, -12.5, 1.5, 1)
    for (const r of ['dishwash', 'storage', 'waste', 'electrical']) L(Z(r), Z('concourse'), 12, -7, 1)
    for (const r of ['gents', 'ladies']) L(Z(r), Z('corridor'), 6, 0.4, 1)
  })
}

/** The rooms, for the property's room list (zone, name, the plan id). */
export const FOURTH_ROOMS = areas().filter((d) => d.eye).map((d) => ({ zone: d.zone, place: d.place }))
