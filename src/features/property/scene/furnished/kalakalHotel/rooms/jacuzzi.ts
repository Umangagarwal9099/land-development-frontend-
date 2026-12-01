import { BoxGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PointLight, Vector3, type Object3D, type Texture } from 'three'
import { GOLD } from '../../../../../../lib/palette'
import { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { HotelCtx } from '../ctx'
import type { DeluxeRooms } from './index'
import { Room } from './parts'
import { layOut } from './premium'
import { jacuzziFinishes } from './jacuzziFinishes'
import { JACUZZI_ROOMS, JACUZZI_SPACES, JFLOOR_LIFT, jacuzziMeshName, type JacuzziLayout } from './jacuzziPlan'
import { buildJacuzziRoom } from './jacuzziRoom'

/*
 * The Premium Rooms with Jacuzzi, fitted out (bedroom phase). Built exactly as the premium rooms
 * are: one template a room shape, merged to a mesh a material, laid once per room and the copies
 * on a level merged — lazily, the first time the level is looked at or when the browser idles.
 */

export const JACUZZI_SPACE_IDS = new Set<string>(JACUZZI_ROOMS.map((r) => r.id))
export const JACUZZI_LEVELS = new Set(JACUZZI_SPACES.filter((s) => JACUZZI_SPACE_IDS.has(s.id)).map((s) => s.level))

/** Local frame → plan: these rooms run from their corridor at x0 to their glass at x1. */
function placement(id: string) {
  const room = JACUZZI_ROOMS.find((r) => r.id === id)!
  const sp = JACUZZI_SPACES.find((s) => s.id === id)!
  const [x0, x1, z0, z1] = sp.rect
  const L = room.layout
  if (Math.abs(x1 - x0 - L.depth) > 0.01 || Math.abs(z1 - z0 - L.width) > 0.01)
    throw new Error(`jacuzzi room ${id} is not an ${L.depth} × ${L.width} bay`)
  return { sp, L, m: new Matrix4().makeTranslation(x0, sp.y + JFLOOR_LIFT, z0) }
}

function lampsOf(L: JacuzziLayout): [number, number, number, number, number, string][] {
  return [
    [L.chandelier.u, 2.45, L.chandelier.v, 5.0, 6.5, '#ffd8a8'],          // the ring chandelier
    [L.uc, 2.45, L.S.v1 - 1.2, 4.0, 5.0, '#ffd6a4'],                       // over the bed
    [L.S.u1 - 0.9, 2.55, 1.6, 3.5, 5.0, '#ffe2bc'],                        // the window and the sofa
    [1.75, 2.45, (L.closet.v0 + L.closet.v1) / 2, 3.8, 4.5, '#ffdcae'],    // the closet
    [L.roomU0 + 0.7, 2.3, L.mirror.v, 2.2, 3.2, '#ffe0b8'],               // the vanity
  ]
}

function buildTemplate(ctx: HotelCtx, L: JacuzziLayout) {
  const template = new Group()
  template.name = `jacuzzi_template_${L.key}`
  const k = new Kit(template, ctx.k, L.S.ceiling)
  const f = jacuzziFinishes(ctx.k, ctx.lighting)
  f.perfume.userData.mergeable = true
  const r = new Room(k, f.d, template)
  buildJacuzziRoom(r, f, template, L)
  mergeStatic(template, /(?!)/)
  return template
}

export function buildJacuzziRooms(ctx: HotelCtx, parent: Object3D, level: number): DeluxeRooms | null {
  const ids = JACUZZI_SPACES.filter((s) => s.level === level && JACUZZI_SPACE_IDS.has(s.id)).map((s) => s.id)
  if (!ids.length) return null
  const group = new Group()
  group.name = `jacuzzi_rooms_${level}`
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
    const name = jacuzziMeshName(sp.id)
    const g = new Group()
    g.name = name
    g.userData.height = L.S.ceiling + 0.12
    g.userData.eye = { from: at(m, ...L.view.from).toArray(), to: at(m, ...L.view.to).toArray() }
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    const s = new Mesh(new BoxGeometry(L.depth, 0.01, L.width), mat)
    s.position.copy(at(m, L.depth / 2, 0.03, L.width / 2))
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
