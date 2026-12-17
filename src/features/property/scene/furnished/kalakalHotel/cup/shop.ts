import { DoubleSide, MeshPhysicalMaterial, type Group, type Material, type MeshStandardMaterial, type Texture } from 'three'
import type { Circuit } from '../../kalakalD65/fixtures'
import type { Contact } from '../../kalakalMall/contact'
import type { FloorCtx } from '../../kalakalMall/interior/shell'
import { cafeMaterials, type CafeMaterials } from '../../kalakalMall/interior/shops/cafeArt'
import type { Shop } from '../../kalakalMall/interior/shops/kit'
import type { Unit } from '../../kalakalMall/interior/units'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { CX, CZ } from './plan'

/*
 * The café's working kit — espresso machines, grinder, batch brewer, cold brew tap, blenders,
 * fridges, the pastry case, the till and cash drawer, cups, mugs, tumblers, bags of beans, stools
 * and shelving — is the trade's own equipment, already modelled (and made to work) for the
 * Starbucks in Terranova Mall (../../kalakalMall/interior/shops). Rather than model it twice, the
 * café in the cup lends those makers the little of a mall floor they read: the kit, the contact
 * shadows, the sky to reflect, the timbers and metals, and the floor's level. The mall is not
 * touched.
 */

/** What a mall maker reads of its floor, answered from the hotel. */
export function cupFloor(k: Kit, lighting: Lighting, shade: Contact, env: Texture, lux: { oak: Material; walnut: Material; steel: MeshStandardMaterial; brass: MeshStandardMaterial; led: MeshStandardMaterial }) {
  return { k, lighting, shade, level: 0, m: { env }, lux } as unknown as FloorCtx
}

/** The café's equipment palette (painted once, shared by both floors). */
export function cupCafeMaterials(e: FloorCtx): CafeMaterials {
  return cafeMaterials(e)
}

const unit = { id: 'SBUX', name: 'Starbucks', use: 'Café', kind: 'shop', rects: [[CX - 1, CX + 1, CZ - 1, CZ + 1]], fronts: [] } as unknown as Unit

/** One floor of the café as a mall maker sees a shop: its group, light zone and circuit, its level. */
export function cupShop(e: FloorCtx, g: Group, zone: string, circuit: Circuit, y: number): Shop {
  const shelfGlass = new MeshPhysicalMaterial({ color: '#d7e6e0', roughness: 0.02, transparent: true, opacity: 0.35, depthWrite: false, side: DoubleSide, envMapIntensity: 1.0 })
  return { e, g, u: unit, zone, circuit, m: { shelfGlass } as unknown as Shop['m'], y }
}
