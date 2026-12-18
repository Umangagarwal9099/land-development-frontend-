import { BoxGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PointLight, Vector3, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import type { DeluxeRooms } from './index'
import { Room } from './parts'
import { layOut } from './premium'
import { luxuryFinishes } from './luxuryFinishes'
import { LFLOOR_LIFT, LUXURY_ROOMS, LUXURY_SPACES, luxuryMeshName, type LuxuryLayout } from './luxuryPlan'
import { buildLuxuryRoom, luxuryBathOutline } from './luxuryRoom'
import { buildJBath, luxuryJFrame, luxuryJSpec } from './jbath'
import { jbathFinishes } from './jbathFinishes'
import { buildJBathLive } from './jbathLive'
import { LUXURY_J_BATHS } from './jbathPlan'
import { bumpOpenables } from '../../../openables'

/** The suite's jacuzzi bathroom, resolved against its layout (and its shell's own outline). */
const bathOf = (L: LuxuryLayout) => ({ spec: luxuryJSpec(LUXURY_J_BATHS[L.key], L.bath, L.bathDoor, luxuryBathOutline(L)), frame: luxuryJFrame(L.bath) })

/*
 * The Luxury Suites with Jacuzzi, fitted out: the bedroom and its jacuzzi bathroom (./jbath.ts). Built exactly as the premium rooms
 * are: one template a room shape, merged to a mesh a material, laid once per room and the copies
 * on a level merged — lazily, the first time the level is looked at or when the browser idles.
 */

export const LUXURY_SPACE_IDS = new Set<string>(LUXURY_ROOMS.map((r) => r.id))
export const LUXURY_LEVELS = new Set(LUXURY_SPACES.filter((s) => LUXURY_SPACE_IDS.has(s.id)).map((s) => s.level))

/**
 * Local frame → plan. Each suite is built in the largest rectangle its own shell allows (see
 * ./luxuryPlan.ts), stood at that rectangle's corner and given a quarter turn so that local u
 * always runs from the suite's corridor wall towards its glass.
 */
function placement(id: string) {
  const room = LUXURY_ROOMS.find((r) => r.id === id)!
  const sp = LUXURY_SPACES.find((s) => s.id === id)!
  // A suite laid by `axes`: local u and v along the plan directions given (a mirror, for some).
  const ax = room.axes
  const turn = ax ? new Matrix4().set(ax[0][0], 0, ax[1][0], 0, 0, 1, 0, 0, ax[0][1], 0, ax[1][1], 0, 0, 0, 0, 1) : new Matrix4().makeRotationY((room.turn * Math.PI) / 2)
  const m = new Matrix4().makeTranslation(room.at[0], sp.y + LFLOOR_LIFT + (room.lift ?? 0), room.at[1]).multiply(turn)
  return { sp, L: room.layout, m }
}

function lampsOf(L: LuxuryLayout): [number, number, number, number, number, string][] {
  if (L.round) return L.round.lamps
  return [
    [L.dome.u, 2.2, L.dome.v, 6.0, 8.0, '#ffe6c4'],                       // the crystal chandelier
    [L.uc, 2.2, 1.6, 4.0, 5.5, '#ffe2bc'],                                 // over the bed
    [L.S.u1 - 0.9, 2.3, L.table.v, 4.0, 6.0, '#fff0dc'],                   // the windows and the bergères
    [1.6, 2.3, (L.door.v0 + L.door.v1) / 2, 3.0, 5.0, '#ffe4c4'],          // the door and the great painting
    [(L.commode.u0 + L.commode.u1) / 2, 2.2, L.S.v1 - 1.4, 3.0, 5.0, '#ffe4c4'], // the commode
  ]
}

function buildTemplate(ctx: HotelCtx, L: LuxuryLayout) {
  const template = new Group()
  template.name = `luxury_template_${L.key}`
  const k = new Kit(template, ctx.k, L.S.ceiling)
  const f = luxuryFinishes(ctx.k, ctx.lighting)
  // The contact shadows lie flat on the floor and never overlap anything transparent: they merge.
  f.contact.userData.mergeable = true
  const r = new Room(k, f.d, template)
  buildLuxuryRoom(r, f, template, L)
  // The jacuzzi bathroom's static fabric, in its own frame (its live parts are built per room).
  const { spec, frame } = bathOf(L)
  const bg = new Group()
  bg.applyMatrix4(frame)
  template.add(bg)
  buildJBath(new Room(k, f.d, bg), jbathFinishes(ctx.k, ctx.lighting), bg, spec)
  mergeStatic(template, /(?!)/)
  return template
}

export function buildLuxuryRooms(ctx: HotelCtx, parent: Object3D, level: number): DeluxeRooms | null {
  const ids = LUXURY_SPACES.filter((s) => s.level === level && LUXURY_SPACE_IDS.has(s.id)).map((s) => s.id)
  if (!ids.length) return null
  const group = new Group()
  group.name = `luxury_rooms_${level}`
  parent.add(group)
  const highlights = new Map<string, MeshBasicMaterial>()
  const placed = ids.map(placement)
  const sets = [...new Set(placed.map((p) => p.L))].map((L) => ({
    template: buildTemplate(ctx, L),
    matrices: placed.filter((p) => p.L === L).map((p) => p.m),
  }))
  const { materials, ...stats } = layOut(sets, group)
  for (const { template } of sets)
    template.traverse((o) => {
      if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose()
    })
  // The bathrooms' live parts are built below; their materials join the template's here.
  const all = [...materials]
  const strength = all.map((m) => m.envMapIntensity)
  const adopt = (mats: typeof materials) => {
    for (const m of mats) {
      if (all.includes(m)) continue
      all.push(m)
      strength.push(m.envMapIntensity)
    }
  }
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    all.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }
  const lamps: DeluxeRooms['lamps'] = []
  const ticks: ((dt: number) => boolean)[] = []
  const at = (m: Matrix4, u: number, y: number, v: number) => new Vector3(u, y, v).applyMatrix4(m)
  for (const { sp, L, m } of placed) {
    const name = luxuryMeshName(sp.id)
    const g = new Group()
    g.name = name
    // Measured from the hotspot's own underside, which sits below the floor finish (see below).
    g.userData.height = L.S.ceiling + 0.3
    g.userData.eye = { from: at(m, ...L.view.from).toArray(), to: at(m, ...L.view.to).toArray() }
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    // The hotspot carries the room's own turn: the room viewer clips to this mesh's *world*
    // bounding box, so an unrotated box on a room laid at a quarter turn would clip the long
    // walls away (it did: 1.25 m off each side, straight through the bed wall).
    // It also sits just under the floor finish: the room viewer clips to this box, and a hotspot
    // floating above the floor clipped the parquet away and sliced the foot off every piece.
    const bx = L.round?.box ?? { u0: 0, u1: L.depth, v0: 0, v1: L.width }
    const s = new Mesh(new BoxGeometry(bx.u1 - bx.u0, 0.01, bx.v1 - bx.v0), mat)
    s.position.set((bx.u0 + bx.u1) / 2, -0.065, (bx.v0 + bx.v1) / 2)
    s.applyMatrix4(m)
    s.renderOrder = 2
    g.add(s)
    group.add(g)
    highlights.set(name, mat)
    const part = new Group()
    part.name = `lamps_${name}`
    for (const [u, y, v, intensity, distance, colour] of lampsOf(L)) {
      const l = new PointLight(colour, intensity, distance, 2)
      l.position.copy(at(m, u, y, v))
      ctx.lighting.light(l, 1)
      part.add(l)
    }
    const { spec, frame } = bathOf(L)
    const live = buildJBathLive({ k: ctx.k, lighting: ctx.lighting, x: jbathFinishes(ctx.k, ctx.lighting), d: luxuryFinishes(ctx.k, ctx.lighting).d, s: spec, frame: m.clone().multiply(frame), zone: name })
    group.add(live.group)
    part.add(live.lamp)
    ticks.push(live.tick)
    adopt(live.materials)
    group.add(part)
    lamps.push({ zone: name, part })
  }
  bumpOpenables()
  const tick = (dt: number) => ticks.reduce((busy, t) => t(dt) || busy, false)
  return { group, highlights, setSky, lamps, stats, tick }
}
