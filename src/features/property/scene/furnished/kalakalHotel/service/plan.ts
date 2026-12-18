import { LV } from '../plan'
import { LBN, LBS, NW, SF, SW, XA, XB, XC, XD, XE, XF, XG, ZC, ZD, ZE, ZS, ZW, ZWC, ZX } from '../program'

/*
 * Where the hotel's remaining areas stand: every rectangle is the programme's own (program.ts),
 * so nothing here moves a wall. L1R are first-floor rooms, L2R second-floor, L3R the third level.
 */

type R = { x0: number; x1: number; z0: number; z1: number }
const r = (x0: number, x1: number, z0: number, z1: number): R => ({ x0, x1, z0, z1 })

export const L1R = {
  stair: r(SW, -13.0, -26.0, -21.5),
  linenStore: r(-13.0, XA, -26.0, -21.5),
  /** The spa corridor's staff end, beyond its STAFF ONLY door (still 1-06). */
  vestibule: r(XA, XB, -26.0, -21.5),
  sauna: r(SW, XA, -8.0, -2.0),
  relax: r(XB, XF, -26.0, ZW),
  rearCross: r(XB, XF, ZW, ZWC),
  reception: r(XB, XE, ZWC, -8.0),
  salon: r(XB, XE, -8.0, -2.0),
  linenHK: r(XB, XE, -2.0, 2.0),
  plant: r(XB, XE, 2.0, ZS),
  yoga: r(XF, NW, -12.0, -6.0),
}

/** The door into the first floor's linen room, in the north corridor's wall. */
export const LINEN1_DOOR = { z0: 0.3, z1: 1.3 }

export const FL2 = LV[2] + 0.02
export const L2R = {
  hkPantry: r(XB, XE, ZWC, -9.0),
  luggage: r(XB, XE, -9.0, -5.0),
  elec: r(XB, XE, -5.0, -1.5),
  svcLobby: r(XB, XE, -1.5, 2.4),
  plant: r(XB, XE, 2.4, ZS),
  northR: r(XE, XF, ZWC, ZS),
  cross: r(SF, NW, ZS, ZX),
  south: r(XC, XD, ZX, ZD),
  risers: r(XD, XE, ZX, ZD),
  northF: r(XE, XF, ZX, ZD),
  hkStair: r(XF, XG, ZX, ZC),
  lounge: r(LBN, 8.0, ZD, ZE),
}

/** The third level: the sky wing on the podium, the drum and tower lifted 0.4 m, the roof 0.5 m. */
export const FL3 = LV[3] + 0.02
export const FL3T = LV[3] + 0.4
export const FL3R = LV[3] + 0.5
export const L3R = {
  sky: r(5.0, 7.0, 6.0, 28.0),
  liftLobby: r(7.0, XG, ZX, ZC),
  drum: r(-11.0, 4.0, ZE, 37.0),
  tower: r(-5.3, -2.7, 8.2, ZD),
  terrace: r(SW, LBS, ZWC, ZS),
  plantDeck: r(SW, LBS, -26.0, ZWC),
}

/** The programme spaces this phase fits, a level: the blocking leaves their plates to it. */
export const SERVICE_SPACE_IDS: Record<number, ReadonlySet<string>> = {
  1: new Set(['1-01', '1-02', '1-03', '1-07', '1-08', '1-09', '1-10', '1-11', '1-12', '1-15']),
  2: new Set(['2-13', '2-14', '2-15', '2-16', '2-17', '2-18', '2-25', '2-28', '2-29', '2-30', '2-31', '2-35']),
  3: new Set(['3-01', '3-03', '3-07', '3-09', '3-12', '3-13']),
}

export { SF, NW, XA, XB, XC, XD, XE, XF, XG, ZC, ZD, ZE, ZS, ZX }
