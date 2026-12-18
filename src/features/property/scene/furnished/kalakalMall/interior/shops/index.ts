import type { Steps } from '../../../../../../../lib/steps'
import type { FloorCtx } from '../shell'
import { DINING, type Unit } from '../units'
import { buildDior } from './dior'
import { buildGadgetStore } from './gadgetStore'
import { buildMenSalon } from './menSalon'
import { buildSportStore } from './sportStore'
import { buildBookStore } from './bookStore'
import { buildLVStore } from './lvStore'
import { buildMusicStore } from './musicStore'
import { buildChanelStore } from './chanelStore'
import { buildCrownStore } from './crownStore'
import { buildSharaStore } from './sharaStore'
import { buildAeshStore } from './aeshStore'
import { buildAppleStore } from './applestore'
import { buildBagStore } from './bagStore'
import { buildCkStore } from './ckStore'
import { buildCosmetics } from './cosmetics'
import { buildDecorStore } from './decorStore'
import { buildKidsStore } from './kidsStore'
import { buildMenStore } from './menStore'
import { buildPatisserie } from './dessertBar'
import { buildParfumerie } from './parfumerie'
import { buildPawStore } from './pawStore'
import { buildPrada } from './prada'
import { buildPsStore } from './psStore'
import { buildRolexStore } from './rolexStore'
import { buildSalon } from './salon'
import { buildStarbucks } from './starbucks'
import { buildTimHortons } from './timHortons'
import { buildTribeca } from './tribeca'
import { buildWomenStore } from './womenStore'
import { buildFoodCourt } from './foodCourt'
import { buildGelateria, buildJuiceBar, buildTiffinRoom } from './parlour'

/*
 * The shops fitted out so far (units.ts says which): each is built in place of the bare unit the
 * shell would otherwise mark out, inside the same walls and with its entrance in the same opening.
 */

/**
 * Fits the floor's shops one at a time, pausing after each (see lib/steps): a fit-out is one of
 * the costliest parts of building the mall, and a pause between two of them lets the thread go.
 */
export function* fitShops(e: FloorCtx): Steps<void> {
  // The food court is one fit-out across many units: one circuit, one light zone, one tray.
  const food = e.plan.units.filter((u) => u.fitout === 'food')
  if (food.length) {
    buildFoodCourt(e, food)
    yield
  }
  for (const u of e.plan.units) {
    if (!u.fitout || u.fitout === 'food') continue
    if (u.fitout === 'dior') buildDior(e, u)
    else if (u.fitout === 'prada') buildPrada(e, u)
    else if (u.fitout === 'starbucks') buildStarbucks(e, u)
    else if (u.fitout === 'cosmetics') buildCosmetics(e, u)
    else if (u.fitout === 'apple') buildAppleStore(e, u)
    else if (u.fitout === 'perfume') buildParfumerie(e, u)
    else if (u.fitout === 'heels') buildTribeca(e, u)
    else if (u.fitout === 'dessert') buildPatisserie(e, u)
    else if (u.fitout === 'decor') buildDecorStore(e, u)
    else if (u.fitout === 'women') buildWomenStore(e, u)
    else if (u.fitout === 'bags') buildBagStore(e, u)
    else if (u.fitout === 'men') buildMenStore(e, u)
    else if (u.fitout === 'kids') buildKidsStore(e, u)
    else if (u.fitout === 'watches') buildRolexStore(e, u)
    else if (u.fitout === 'tims') buildTimHortons(e, u)
    else if (u.fitout === 'salon') buildSalon(e, u)
    else if (u.fitout === 'playstation') buildPsStore(e, u)
    else if (u.fitout === 'aesh') buildAeshStore(e, u)
    else if (u.fitout === 'ck') buildCkStore(e, u)
    else if (u.fitout === 'paw') buildPawStore(e, u)
    else if (u.fitout === 'gadget') buildGadgetStore(e, u)
    else if (u.fitout === 'menSalon') buildMenSalon(e, u)
    else if (u.fitout === 'sport') buildSportStore(e, u)
    else if (u.fitout === 'books') buildBookStore(e, u)
    else if (u.fitout === 'lv') buildLVStore(e, u)
    else if (u.fitout === 'music') buildMusicStore(e, u)
    else if (u.fitout === 'chanel') buildChanelStore(e, u)
    else if (u.fitout === 'crown') buildCrownStore(e, u)
    else if (u.fitout === 'shara') buildSharaStore(e, u)
    else if (u.fitout === 'gelato') buildGelateria(e, u)
    else if (u.fitout === 'juice') buildJuiceBar(e, u)
    else if (u.fitout === 'snacks') buildTiffinRoom(e, u)
    yield
  }
}

/** The light zone of a fitted shop: its own lamps, with a couple of the gallery's borrowed at the door (a kiosk in a gallery is lit with it). */
export function shopZones(e: FloorCtx): { zone: string; rects: Unit['rects']; door: [number, number, number] }[] {
  const tag = e.level === 0 ? 'g' : String(e.level)
  // The third floor's gaming hall and the fourth's cinema are fitted out like shops and lit on
  // their own zones (see ./gameZone.ts and ./cinema.ts).
  const hall = e.plan.hall && (e.level === 3 || e.level === 4)
    ? [{ zone: `room_mall_${tag}_${e.plan.hall.id.toLowerCase()}`, rects: e.plan.hall.rects, door: [e.plan.hall.doors[0].at, e.y + 2.5, (e.plan.hall.doors[0].from + e.plan.hall.doors[0].to) / 2] as [number, number, number] } as { zone: string; rects: Unit['rects']; door: [number, number, number] }]
    : []
  const food = e.plan.units.filter((u) => u.fitout === 'food')
  const foodZone = food.length
    ? [{ zone: `room_mall_${tag}_food`, rects: [DINING, ...food.flatMap((u) => u.rects)], door: [-6.7, e.y + 2.5, 0.6] as [number, number, number] }]
    : []
  return [...hall, ...foodZone, ...e.plan.units.filter((u) => u.fitout && u.fitout !== 'food' && u.kind !== 'kiosk').map((u) => {
    const f = u.fronts[0]
    const mid = (f.from + f.to) / 2
    return {
      zone: `room_mall_${tag}_${u.id.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      rects: u.rects,
      door: (f.axis === 'x' ? [f.at, e.y + 2.5, mid] : [mid, e.y + 2.5, f.at]) as [number, number, number],
    }
  })]
}
