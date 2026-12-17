import { CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { circuit } from '../../kalakalD65/fixtures'
import { Contact } from '../../kalakalMall/contact'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import { groundFinishes } from '../ground/finishes'
import { makeArea } from '../ground/interact'
import { lobbyFinishes } from '../lobby/finishes'
import { cupFinishes } from './finishes'
import { buildCupGround, type Display } from './ground'
import { CX, CZ, FL, FL1, glassIn, inCup, ZONE_G, ZONE_1 } from './plan'
import { buildCupShell } from './shell'
import { cupCafeMaterials, cupFloor, cupShop } from './shop'
import { buildStair } from './stair'
import { buildCupUpper } from './upper'

export { ZONE_G as CUP_ZONE_G, ZONE_1 as CUP_ZONE_1 } from './plan'

/*
 * Terranova Hotel — the Starbucks in the cup, fitted out and walkable: the coffee bar on the
 * ground floor and the lounge over it, joined by a stair that winds round the glass (./plan.ts).
 *
 * The cup was built as two floors of café — its glass runs from the forecourt to the sleeve
 * below and from the sleeve to the lettered band above, a floor at +5.0 between — and the café
 * is fitted to that shell as it stands: nothing outside the cup changes. Like the first floor it
 * goes up after the model, when the browser falls idle or the moment it is wanted, and is then
 * merged a mesh a material, its working parts kept whole.
 */

/** What stays whole when the floor is merged: everything a visitor operates, and what moves. */
const LIVE_CUP = /^(door_|drawer_|switch_|button_|info_|live_|room_|amenity_|autoleaf_|anim_|spin_|goto_)/

const VIEWS = [
  { zone: ZONE_G, y: FL, height: 3.75, eye: { from: [7.6, FL + 1.6, 38.6], to: [11.6, FL + 1.2, 33.3] } },
  { zone: ZONE_1, y: FL1, height: 7.4, eye: { from: [9.1, FL1 + 1.65, 39.2], to: [9.8, FL1 + 2.2, 32.3] } },
]

export interface CupInterior {
  group: Group
  highlights: Map<string, MeshBasicMaterial>
  setSky: (env: { day: Texture; dusk: Texture }, day: boolean) => void
  lamps: { zone: string; part: Object3D }[]
  stats: { meshes: number; triangles: number }
  zoneAt: (x: number, y: number, z: number) => string | null
}

export function buildCupInterior(ctx: HotelCtx, parent: Object3D): CupInterior {
  const group = new Group()
  group.name = 'cup_interior'
  parent.add(group)
  const k = new Kit(group, ctx.k, 3.0)
  const f = lobbyFinishes(k, ctx.lighting)
  const x = groundFinishes(k, ctx.lighting)
  const cf = cupFinishes(k, ctx.lighting)
  for (const m of [f.clearGlass, f.sheer, x.glassPartition, x.water]) m.userData.mergeable = true
  const contact = new Contact()
  const noShade = () => {}
  const g = makeArea(k, f, x, group, ZONE_G, 'Starbucks · Coffee Bar (Ground)', ctx.lighting, noShade, FL)
  const u = makeArea(k, f, x, group, ZONE_1, 'Starbucks · Upper Lounge', ctx.lighting, noShade, FL1)

  // The mall's café kit, lent this floor's palette (./shop.ts); painted once for both floors.
  const e = cupFloor(k, ctx.lighting, contact, ctx.c.env.dusk, { oak: cf.oak, walnut: f.walnut, steel: cf.blackSteel, brass: f.brass, led: f.led })
  const c = cupCafeMaterials(e)
  const sg = cupShop(e, g.g, ZONE_G, g.circuit, FL)
  const su = cupShop(e, u.g, ZONE_1, u.circuit, FL1)

  // The display circuit: menu boards, lit signs, the siren and the shelf lights, on their own switch.
  const dc = circuit()
  const lit = <T extends MeshStandardMaterial>(m: T): T => {
    const o = ctx.lighting.glow(m, 0.8) as T
    dc.glows.push(o)
    return o
  }
  const sirenLit = lit(new MeshStandardMaterial({ map: c.sirenTex, emissiveMap: c.sirenTex, emissive: '#ffffff', emissiveIntensity: 0.55, transparent: true, alphaTest: 0.4, roughness: 0.4 }))
  const d: Display = { circuit: dc, lit, led: lit(f.led.clone()), siren: sirenLit }

  buildCupShell(g, u, cf)
  buildStair(g, u, cf)
  buildCupGround(g, sg, c, cf, d)
  buildCupUpper(u, su, c, cf, d)

  // The hotspots: a round of floor a level, each opening on its own view.
  const highlights = new Map<string, MeshBasicMaterial>()
  for (const v of VIEWS) {
    const h = new Group()
    h.name = v.zone
    h.userData.height = v.height
    h.userData.eye = v.eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    const s = new Mesh(new CircleGeometry(glassIn(v.y + 1) - 0.1, 64), mat)
    s.rotation.x = -Math.PI / 2
    s.position.set(CX, v.y + 0.012, CZ)
    s.renderOrder = 2
    h.add(s)
    group.add(h)
    highlights.set(v.zone, mat)
  }

  mergeStatic(group, LIVE_CUP)
  contact.build(k, group)

  // Nothing in the café casts the sun's shadow but the slab over the ground floor: the cup's own
  // glass and lid shade it from outside, and its furniture is grounded by the contact shadows.
  const materials: MeshStandardMaterial[] = []
  let triangles = 0
  let meshes = 0
  group.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    if (!o.name.startsWith('slabUnder')) m.castShadow = false
    meshes++
    triangles += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if (mat instanceof MeshStandardMaterial && !materials.includes(mat)) materials.push(mat)
  })
  const strength = materials.map((m) => m.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }
  const split = (FL + FL1) / 2 - 0.4
  const zoneAt = (px: number, py: number, pz: number) => {
    if (!inCup(px, pz) || py < FL - 1 || py > FL1 + 7.5) return null
    return py < split ? ZONE_G : ZONE_1
  }
  return {
    group,
    highlights,
    setSky,
    lamps: [g, u].map((a) => ({ zone: a.zone, part: a.lamps })),
    stats: { meshes, triangles: Math.round(triangles) },
    zoneAt,
  }
}
