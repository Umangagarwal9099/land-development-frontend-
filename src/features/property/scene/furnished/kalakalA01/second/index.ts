import type { Object3D } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { buildOfficeFloor, officeRoomList, type OfficeFloor, type OfficeRooms } from '../first'
import { LEVELS } from '../first/plan'
import { buildConference2, buildDiscussion2, buildMeeting2, buildReception2 } from './front'
import { buildLarge2, buildMediumE2, buildMediumW2, buildSmall2 } from './suites'

/*
 * Terranova Square — the second floor's interior. The floor is planned as the first is (the same
 * walls, rooms and allocations), so its core — the gallery, the lift lobby with the floor's own
 * directory, the washrooms, the pantry, the electrical room and housekeeping — is built by the
 * first floor's code at this floor's height; its four shared rooms on the front and its four
 * suites (201 Iyer & Menon, 202 Kestrel Films, 203 Arcadia Infra, 204 Maison Sutra) are its own.
 */

export const SECOND_LEVEL = 2
export const SECOND_PREFIX = 'room_a01_2_'

const OWN: OfficeRooms = {
  build: {
    reception: buildReception2, meeting: buildMeeting2, discussion: buildDiscussion2, conference: buildConference2,
    small: buildSmall2, medium_w: buildMediumW2, large: buildLarge2, medium_e: buildMediumE2,
  },
  eyes: {
    reception: [[-18.0, 1.6, -0.45], [-13.6, 1.3, 0.55]],
    meeting: [[-13.75, 1.65, 2.0], [-17.6, 1.0, 4.0]],
    discussion: [[5.4, 1.65, 1.95], [2.3, 1.0, 4.0]],
    conference: [[9.2, 1.65, 1.95], [6.0, 1.0, 4.0]],
    small: [[-13.65, 1.65, -3.35], [-17.8, 1.0, -11.4]],
    medium_w: [[-5.95, 1.65, -3.35], [-12.6, 1.0, -11.4]],
    large: [[4.45, 1.65, -3.35], [-4.6, 1.0, -11.4]],
    medium_e: [[8.35, 1.65, -3.35], [6.6, 1.0, -11.4]],
  },
}

export type SecondFloor = OfficeFloor

export function buildSecondFloor(ctx: { k: Kit; lighting: Lighting }, parent: Object3D): SecondFloor {
  return buildOfficeFloor(ctx, parent, LEVELS[2], OWN)
}

/** The rooms, for the property's room list (zone, name, the plan id). */
export const SECOND_ROOMS = officeRoomList(LEVELS[2], OWN)
