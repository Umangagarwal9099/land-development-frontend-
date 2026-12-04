import { BoxGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PointLight, Vector3, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import type { DeluxeRooms } from './index'
import { Room } from './parts'
import { layOut } from './premium'
import { standardFinishes } from './standardFinishes'
import { STANDARD_FLOOR_LIFT, STANDARD_ROOMS, STANDARD_SPACES, standardMeshName, type StandardLayout } from './standardPlan'
import { buildStandardRoom } from './standardRoom'

/*
 * The Standard Rooms, fitted out — all seven, one design, bedroom and bathroom together. Built as
 * the premium rooms are: the room is built once into a template and merged to a mesh a material,
 * every template mesh is laid once per room (a matrix each) and the copies merged — so the band
 * of seven costs the draw calls of one room. Built lazily, the first time the level is looked at
 * or when the browser falls idle.
 */

export const STANDARD_SPACE_IDS = new Set<string>(STANDARD_ROOMS.map((r) => r.id))
export const STANDARD_LEVELS = new Set(STANDARD_SPACES.filter((s) => STANDARD_SPACE_IDS.has(s.id)).map((s) => s.level))

/** Local frame → plan: every room has its corridor at x1 and its glass at x0, so it is turned π. */
function placement(id: string) {
  const room = STANDARD_ROOMS.find((r) => r.id === id)!
  const sp = STANDARD_SPACES.find((s) => s.id === id)!
  const [x0, x1, z0, z1] = sp.rect
  const L = room.layout
  if (Math.abs(x1 - x0 - L.depth) > 0.01 || Math.abs(z1 - z0 - L.width) > 0.01)
    throw new Error(`standard room ${id} is not a ${L.depth} × ${L.width} bay`)
  const m = new Matrix4().makeTranslation(x1, sp.y + STANDARD_FLOOR_LIFT, z1).multiply(new Matrix4().makeRotationY(Math.PI))
  return { sp, L, m }
}

/** A room's real lights, in its own frame: few and warm, pooled per room by the light pool. */
function lampsOf(L: StandardLayout): [u: number, y: number, v: number, intensity: number, distance: number, colour: string][] {
  const { S, chandelier: c, pass, bath } = L
  return [
    [c.u, 2.3, c.v, 4.6, 6.5, '#fff4e8'],                                           // the chandelier
    [L.uc, 2.45, S.v0 + 0.9, 4.0, 5.5, '#fff2e4'],                                  // the room, from the dresser: the foot of the bed
    [S.u1 - 0.9, 2.4, (S.v0 + S.v1) / 2, 3.8, 5.5, '#f5f6f7'],                      // the window
    [(pass.u0 + pass.u1) / 2, 2.2, (pass.v0 + pass.v1) / 2, 2.4, 3.8, '#ffe8cc'],   // the entry
    [(bath.u0 + bath.u1) / 2, 2.15, (bath.v0 + bath.v1) / 2, 3.0, 3.6, '#fff2e4'],  // the bathroom
  ]
}

function buildTemplate(ctx: HotelCtx, L: StandardLayout) {
  const template = new Group()
  template.name = `standard_template_${L.key}`
  const k = new Kit(template, ctx.k, L.S.ceiling)
  const f = standardFinishes(ctx.k, ctx.lighting)
  // Transparent, but flat and never in front of other glass: safe to merge.
  f.screen.userData.mergeable = true
  f.contact.userData.mergeable = true
  const r = new Room(k, f.d, template)
  buildStandardRoom(r, f, template, L)
  mergeStatic(template, /(?!)/)
  return template
}

/** Builds every standard room on `level` into `parent`. */
export function buildStandardRooms(ctx: HotelCtx, parent: Object3D, level: number): DeluxeRooms | null {
  const ids = STANDARD_SPACES.filter((s) => s.level === level && STANDARD_SPACE_IDS.has(s.id)).map((s) => s.id)
  if (!ids.length) return null
  const group = new Group()
  group.name = `standard_rooms_${level}`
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
    const name = standardMeshName(sp.id)
    const g = new Group()
    g.name = name
    // Measured from the hotspot's own underside, which sits below the floor finish (see below).
    g.userData.height = L.S.ceiling + 0.15
    g.userData.eye = { from: at(m, ...L.view.from).toArray(), to: at(m, ...L.view.to).toArray() }
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    // The room viewer clips to this mesh's world bounding box, so it carries the room's own turn
    // and sits just under the floor finish — a hotspot floating above the floor clips the floor
    // away and takes the foot off every piece.
    const s = new Mesh(new BoxGeometry(L.depth, 0.01, L.width), mat)
    s.position.set(L.depth / 2, -0.065, L.width / 2)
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
