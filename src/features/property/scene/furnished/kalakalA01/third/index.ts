import { Vector3, type Object3D } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { assembleFloor, galleryZone, roomPrefix, type AreaDef, type Eye, type OfficeFloor } from '../first'
import { CEIL, LEVELS, LIFT_LOBBY, type R } from '../first/plan'
import { buildGallery3, buildLiftLobby3, buildWalls3 } from './common'
import { buildCEO, buildConference3, buildExecutive, buildMeeting3, buildReception3, buildTeamRoom } from './front'
import { CEO, CONFERENCE3, DEPT, ELECTRICAL3, EXECUTIVE, GENTS3, HOUSEKEEPING3, HR, LADIES3, MEETING3, OPEN_C, OPEN_W, PANTRY3, PASSAGE3, RECEPTION3, TEAM, galleryOutline3 } from './plan'
import { buildElectrical3, buildGents3, buildHousekeeping3, buildLadies3, buildPantry3 } from './service'
import { buildDepartment, buildHR, buildOpenCentre, buildOpenWest } from './work'

/*
 * Terranova Square — the third floor's interior: the whole floor is one company's, Halcyon Group's
 * head office, fitted within the space plan made for it (../planning.ts, `companyFloor()`). Its
 * walls, rooms and allocations are the plan's; the building's fixed parts (the drum, the lift
 * shafts, the stair) are met as on the floors below — see ./plan.ts.
 */

export const THIRD_LEVEL = 3
export const THIRD_PREFIX = 'room_a01_3_'

const lv = LEVELS[3]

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
  return [
    { key: 'gallery', zone: galleryZone(lv), place: `${lv.ord} Floor · Gallery`, rects: [], height: CEIL.gallery },
    room('lift_lobby', [LIFT_LOBBY], [[12.75, 1.65, 1.35], [16.0, 1.15, -1.3]], CEIL.coffer, 'Lift Lobby', `${n}-LL`),
    room('reception', [RECEPTION3], [[6.1, 1.6, 1.25], [2.2, 1.45, 0.2]], CEIL.room),
    room('meeting', [MEETING3], [[5.9, 1.65, 2.0], [2.3, 1.0, 4.0]], CEIL.room, 'Meeting Room', `${n}-MR`),
    room('conference', [CONFERENCE3], [[10.2, 1.65, 2.0], [6.6, 1.0, 4.0]], CEIL.room),
    room('ceo', [CEO], [[10.75, 1.65, 1.95], [12.8, 1.0, 4.3]], CEIL.room),
    room('executive', [EXECUTIVE], [[13.65, 1.65, 1.95], [14.3, 0.9, 4.4]], CEIL.room),
    room('team_room', [TEAM], [[-13.55, 1.65, -0.45], [-17.9, 1.0, 3.8]], CEIL.room),
    room('open_west', [OPEN_W], [[-11.45, 1.65, -3.4], [-17.8, 1.0, -11.5]], CEIL.suite),
    room('open_centre', [OPEN_C], [[-2.5, 1.65, -3.4], [-10.6, 1.0, -11.5]], CEIL.suite),
    room('department', [DEPT], [[6.5, 1.65, -3.4], [-1.7, 1.0, -11.5]], CEIL.suite),
    room('hr', [HR], [[7.15, 1.65, -7.6], [11.3, 1.0, -11.8]], CEIL.suite),
    room('gents', [GENTS3], [[10.9, 1.65, -3.3], [7.3, 1.0, -6.9]], CEIL.wet, 'Gents', `${n}-WG`),
    room('ladies', [LADIES3], [[12.95, 1.65, -5.3], [16.0, 1.0, -7.0]], CEIL.wet, 'Ladies', `${n}-WL`),
    room('pantry', [PANTRY3, ...PASSAGE3], [[16.0, 1.65, -11.8], [12.0, 1.0, -7.6]], CEIL.room),
    room('electrical', ELECTRICAL3, [[19.55, 1.65, -2.2], [17.6, 1.0, -6.5]], CEIL.service, 'Electrical & Data Room', `${n}-ED`),
    room('housekeeping', [HOUSEKEEPING3], [[19.6, 1.65, -11.75], [17.0, 1.0, -9.4]], CEIL.service, 'Housekeeping', `${n}-HK`),
  ]
}

export type ThirdFloor = OfficeFloor

export function buildThirdFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D): ThirdFloor {
  return assembleFloor(ctx, parent, lv, areas(), galleryOutline3(), (A) => {
    const c = A('gallery')
    buildWalls3(c)
    buildGallery3(c)
    buildLiftLobby3(A('lift_lobby'))
    buildReception3(A('reception'))
    buildMeeting3(A('meeting'))
    buildConference3(A('conference'))
    buildCEO(A('ceo'))
    buildExecutive(A('executive'))
    buildTeamRoom(A('team_room'))
    buildOpenWest(A('open_west'))
    buildOpenCentre(A('open_centre'))
    buildDepartment(A('department'))
    buildHR(A('hr'))
    buildGents3(A('gents'))
    buildLadies3(A('ladies'))
    buildPantry3(A('pantry'))
    buildElectrical3(A('electrical'))
    buildHousekeeping3(A('housekeeping'))
  }, (pool, Z, GALLERY, FL) => {
    // The reception is open to the hall; the glass fronts let the gallery's light in and theirs out.
    for (const r of ['reception', 'conference', 'team_room', 'open_west', 'open_centre', 'department']) pool.link(Z(r), GALLERY, new Vector3(0, FL + 2.3, -1.5), 1)
    pool.link(GALLERY, Z('reception'), new Vector3(4, FL + 2.3, 0.5), 1)
    for (const r of ['meeting', 'ceo', 'gents']) pool.link(Z(r), GALLERY, new Vector3(9, FL + 2.3, 0.4), 1)
    pool.link(Z('executive'), Z('lift_lobby'), new Vector3(14.5, FL + 2.3, 1.0), 1)
    pool.link(Z('lift_lobby'), GALLERY, new Vector3(10, FL + 2.3, 0.4), 2)
    pool.link(GALLERY, Z('lift_lobby'), new Vector3(14, FL + 2.3, 0), 1)
    pool.link(Z('meeting'), Z('reception'), new Vector3(4, FL + 2.3, 0.5), 1)
    pool.link(Z('open_west'), Z('open_centre'), new Vector3(-11, FL + 2.3, -7), 1)
    pool.link(Z('open_centre'), Z('open_west'), new Vector3(-11, FL + 2.3, -7), 1)
    pool.link(Z('hr'), Z('department'), new Vector3(7, FL + 2.3, -8), 1)
    pool.link(Z('pantry'), GALLERY, new Vector3(11.8, FL + 2.3, -3.5), 1)
    for (const r of ['ladies', 'electrical', 'housekeeping']) pool.link(Z(r), Z('pantry'), new Vector3(14, FL + 2.3, -8), 1)
  })
}

/** The rooms, for the property's room list (zone, name, the plan id). */
export const THIRD_ROOMS = areas().filter((d) => d.eye).map((d) => ({ zone: d.zone, place: d.place }))
