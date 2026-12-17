import { BoxGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PointLight, Vector3, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import type { DeluxeRooms } from './index'
import { Room } from './parts'
import { layOut } from './premium'
import { suiteFinishes } from './suiteFinishes'
import { SFLOOR_LIFT, SUITE_ROOMS, SUITE_SPACES, suiteMeshName, type SuiteLayout } from './suitePlan'
import { buildSuiteRoom } from './suiteRoom'

/*
 * The Luxury Suites without Jacuzzi, fitted out — bedroom and bathroom together. Built exactly as the premium rooms
 * are: one template a room shape, merged to a mesh a material, laid once per room and the copies
 * on a level merged — lazily, the first time the level is looked at or when the browser idles.
 */

export const SUITE_SPACE_IDS = new Set<string>(SUITE_ROOMS.map((r) => r.id))
export const SUITE_LEVELS = new Set(SUITE_SPACES.filter((s) => SUITE_SPACE_IDS.has(s.id)).map((s) => s.level))

/**
 * Local frame → plan. Each suite is built in the largest rectangle its own shell allows (see
 * ./suitePlan.ts), stood at that rectangle's corner and given a quarter turn so that local u
 * always runs from the suite's corridor wall towards its glass.
 */
function placement(id: string) {
  const room = SUITE_ROOMS.find((r) => r.id === id)!
  const sp = SUITE_SPACES.find((s) => s.id === id)!
  const m = new Matrix4()
    .makeTranslation(room.at[0], sp.y + SFLOOR_LIFT, room.at[1])
    .multiply(new Matrix4().makeRotationY((room.turn * Math.PI) / 2))
  return { sp, L: room.layout, m }
}

function lampsOf(L: SuiteLayout): [number, number, number, number, number, string][] {
  const S = L.S
  if (L.curved) {
    const C = L.curved
    return [
      [L.chandelier.u, S.tray - 0.5, L.chandelier.v, 5.5, 7.0, '#fff0da'],        // the chandelier
      [C.bedU, S.tray - 0.5, S.v0 + 1.1, 4.0, 5.0, '#ffeeda'],                    // over the bed
      [L.sofa.u, S.tray - 0.5, S.v1 - 1.2, 4.2, 5.5, '#fff4e6'],                  // the windows and the sofa
      [(L.bath.u0 + L.bath.u1) / 2, 2.15, (L.bath.v0 + L.bath.v1) / 2, 4.4, 5.2, '#fff2e2'], // the bathroom
      [1.2, S.tray - 0.6, L.door.a1, 2.6, 4.2, '#ffeeda'],                        // the entry
      [C.bedU + 0.6, S.tray - 0.5, 3.6, 3.4, 4.5, '#fff4e6'],                     // the corner glass
    ]
  }
  return [
    [L.chandelier.u, S.tray - 0.5, L.chandelier.v, 5.5, 7.0, '#fff0da'],        // the chandelier
    [S.u1 - 1.1, S.tray - 0.5, L.vc, 4.0, 5.0, '#ffeeda'],                       // over the bed
    [L.sofa.u, S.tray - 0.5, S.v1 - 1.2, 4.2, 5.5, '#fff4e6'],                   // the windows and the sofa
    [(L.bath.u0 + L.bath.u1) / 2, 2.15, (L.bath.v0 + L.bath.v1) / 2, 4.4, 5.2, '#fff2e2'], // the bathroom
    [L.doorOn === 'u0' ? 1.2 : L.door.a1, S.tray - 0.6, L.doorOn === 'u0' ? L.door.a1 : 0.35, 2.6, 4.2, '#ffeeda'],
    [L.bath.u1 - 0.5, 2.15, L.bath.v0 + 0.5, 3.0, 3.6, '#fff2e2'], // the entry
  ]
}

function buildTemplate(ctx: HotelCtx, L: SuiteLayout) {
  const template = new Group()
  template.name = `suite_template_${L.key}`
  const k = new Kit(template, ctx.k, L.S.ceiling)
  const f = suiteFinishes(ctx.k, ctx.lighting)
  // The contact shadows lie flat on the floor and never overlap anything transparent: they merge.
  f.contact.userData.mergeable = true
  const r = new Room(k, f.d, template)
  buildSuiteRoom(r, f, template, L)
  mergeStatic(template, /(?!)/)
  return template
}

export function buildSuiteRooms(ctx: HotelCtx, parent: Object3D, level: number): DeluxeRooms | null {
  const ids = SUITE_SPACES.filter((s) => s.level === level && SUITE_SPACE_IDS.has(s.id)).map((s) => s.id)
  if (!ids.length) return null
  const group = new Group()
  group.name = `suite_rooms_${level}`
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
  const strength = materials.map((m) => m.envMapIntensity)
  const setSky = (env: { day: Texture; dusk: Texture }, day: boolean) => {
    materials.forEach((m, i) => {
      m.envMap = day ? env.day : env.dusk
      m.envMapIntensity = strength[i] * (day ? 0.9 : 0.55)
    })
  }
  const lamps: DeluxeRooms['lamps'] = []
  const at = (m: Matrix4, u: number, y: number, v: number) => new Vector3(u, y, v).applyMatrix4(m)
  for (const { sp, L, m } of placed) {
    const name = suiteMeshName(sp.id)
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
    const bx = L.curved?.box ?? { u0: 0, u1: L.depth, v0: 0, v1: L.width }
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
    group.add(part)
    lamps.push({ zone: name, part })
  }
  return { group, highlights, setSky, lamps, stats }
}
