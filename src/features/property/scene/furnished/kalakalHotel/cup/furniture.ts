import { Group, type Material, type Object3D } from 'three'
import { arcRing } from '../lobby/parts'
import { toggle, type Area } from '../ground/interact'
import type { CupFinishes } from './finishes'

/*
 * The café's own furniture, each built facing local +z and placed and turned by its caller:
 *
 *   café chair     solid walnut, turned legs, a saddle-leather seat pad and a steam-bent back;
 *                  it pulls out from its table and pushes back in (a drawer_ to the viewer)
 *   club chair     a low lounge chair in leather on a walnut plinth, deep arms, a wool cushion
 *   low table      a walnut drum under a dark marble top
 *   cloche         a hand-blown amber glass pendant on a copper gallery
 *   globe          a hand-blown amber globe on a brass cap, for the cluster over the community table
 *   task lamp      a brass desk lamp with a green glass shade, switched at its base
 *   floor lamp     a brass column under a linen drum
 */

const PI = Math.PI
let ids = 0

/** A café chair at (x, y, z) facing `yaw`, pulling out along `out` (a plan direction). */
export function cafeChair(a: Area, cf: CupFinishes, x: number, y: number, z: number, yaw: number, out: [number, number], seat?: Material) {
  const { h, f } = a
  const g = new Group()
  g.name = `drawer_hotel_sbux_chair_${ids++}`
  g.userData.label = 'Chair'
  g.userData.slide = [out[0] * 0.32, 0, out[1] * 0.32]
  g.position.set(x, y, z)
  a.g.add(g)
  const c = new Group()
  c.rotation.y = yaw
  g.add(c)
  for (const [lx, lz] of [[0.18, 0.17], [-0.18, 0.17], [0.18, -0.17], [-0.18, -0.17]]) {
    const leg = h.cyl(c, 0.017, 0.012, 0.45, f.walnut, lx, 0.225, lz, 10)
    leg.rotation.set(lz > 0 ? 0.04 : -0.04, 0, lx > 0 ? -0.04 : 0.04)
  }
  h.span(c, f.walnut, -0.21, 0.21, 0.43, 0.46, -0.2, 0.2)
  h.soft(c, 0.4, 0.05, 0.38, 0.022, seat ?? cf.leatherSaddle, 0, 0.485, 0.01)
  // Stretchers, and the back: two posts and a steam-bent rail with a leather pad.
  for (const s of [-1, 1]) h.span(c, f.walnut, s * 0.18 - 0.008, s * 0.18 + 0.008, 0.16, 0.18, -0.16, 0.16)
  for (const s of [-1, 1]) {
    const post = h.cyl(c, 0.014, 0.016, 0.36, f.walnut, s * 0.175, 0.64, -0.185, 10)
    post.rotation.x = -0.12
  }
  const back = new Group()
  back.position.set(0, 0, 0.02)
  c.add(back)
  h.solid(back, arcRing(0, 0, 0.215, 0.238, -PI / 2 - 0.92, -PI / 2 + 0.92, 14), 0.66, 0.82, f.walnut, 0.008)
  h.solid(back, arcRing(0, 0, 0.2, 0.216, -PI / 2 - 0.78, -PI / 2 + 0.78, 12), 0.68, 0.8, seat ?? cf.leatherSaddle, 0.01)
  return g
}

/** A club chair in leather on a walnut plinth, facing `yaw`. */
export function clubChair(a: Area, cf: CupFinishes, p: Object3D, x: number, y: number, z: number, yaw: number, leather: Material) {
  const { h, f } = a
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  p.add(g)
  h.span(g, f.walnut, -0.36, 0.36, 0, 0.07, -0.37, 0.37)
  h.soft(g, 0.8, 0.22, 0.82, 0.05, leather, 0, 0.18, 0)
  h.soft(g, 0.58, 0.15, 0.6, 0.06, leather, 0, 0.36, 0.06)
  for (const s of [-1, 1]) h.soft(g, 0.13, 0.33, 0.82, 0.06, leather, s * 0.335, 0.46, 0)
  const b = h.soft(g, 0.8, 0.5, 0.16, 0.07, leather, 0, 0.6, -0.33)
  b.rotation.x = -0.1
  const cushion = h.soft(g, 0.54, 0.34, 0.12, 0.05, cf.wool, 0, 0.56, -0.21)
  cushion.rotation.x = -0.16
  return g
}

/** A low walnut drum table with a dark marble top, its top at y + 0.42. */
export function lowTable(a: Area, p: Object3D, x: number, y: number, z: number, r: number) {
  const { h, f } = a
  h.cyl(p, r * 0.72, r * 0.76, 0.39, f.walnut, x, y + 0.195, z, 36)
  h.cyl(p, r, r, 0.03, f.stoneTop, x, y + 0.405, z, 48)
  h.ring(p, x, z, y + 0.39, r * 0.74, 0.006, f.brass, 48)
}

/** A cloche pendant: copper gallery, amber glass, its cord to the ceiling at `top`. */
export function cloche(a: Area, cf: CupFinishes, p: Object3D, x: number, y: number, z: number, top: number, glass: Material) {
  const { h } = a
  h.cyl(p, 0.003, 0.003, top - y - 0.08, a.x.iron, x, (top + y + 0.08) / 2, z, 4)
  h.cyl(p, 0.045, 0.06, 0.025, cf.copper, x, top - 0.012, z, 18)
  h.cyl(p, 0.035, 0.05, 0.07, cf.copper, x, y + 0.05, z, 18)
  h.cyl(p, 0.06, 0.16, 0.2, glass, x, y - 0.09, z, 28)
  h.cyl(p, 0.16, 0.16, 0.012, cf.copper, x, y - 0.19, z, 28)
}

/** A blown-glass globe hanging from a cord to the ceiling at `top`. */
export function globe(a: Area, cf: CupFinishes, p: Object3D, x: number, y: number, z: number, r: number, top: number, glass: Material) {
  const { h, f } = a
  h.cyl(p, 0.0025, 0.0025, top - y - r, a.x.iron, x, (top + y + r) / 2, z, 4).castShadow = false
  h.cyl(p, 0.022, 0.03, 0.05, f.brass, x, y + r + 0.01, z, 14)
  h.sphere(p, r, glass, x, y, z)
  void cf
}

/** A brass task lamp with a green glass shade, its switch at its base. Facing `yaw` (the shade leans that way). */
export function taskLamp(a: Area, cf: CupFinishes, p: Object3D, x: number, y: number, z: number, yaw: number, lit: Material) {
  const { h, f } = a
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  p.add(g)
  h.cyl(g, 0.07, 0.075, 0.02, f.brass, 0, 0.01, 0, 24)
  h.cyl(g, 0.008, 0.008, 0.36, f.brass, 0, 0.19, -0.02, 8)
  const arm = h.cyl(g, 0.007, 0.007, 0.2, f.brass, 0, 0.37, 0.06, 8)
  arm.rotation.x = PI / 2 - 0.4
  // The shade and its bulb live inside the switch's group, so the model's merge keeps the bulb
  // its own part for the switch to reach (positions are the switch's own frame).
  const shade = new Group()
  shade.position.set(-0.05, 0.37, 0.12)
  shade.rotation.x = 0.35
  h.cyl(shade, 0.035, 0.08, 0.1, cf.leatherGreen, 0, 0, 0, 20)
  const bulb = h.sphere(shade, 0.025, lit, 0, -0.03, 0)
  const sw = toggle(g, 'sbux_task_lamp', 'Desk lamp', true, (on) => {
    bulb.visible = on
  })
  sw.position.set(0.05, 0.03, 0.03)
  h.box(sw, 0.02, 0.012, 0.02, f.bronze, 0, 0, 0).userData.front = true
  sw.add(shade)
  return g
}

/** A brass floor lamp with a linen drum shade, lit within. */
export function floorLamp(a: Area, p: Object3D, x: number, y: number, z: number, lit: Material) {
  const { h, f } = a
  h.cyl(p, 0.16, 0.17, 0.025, f.brass, x, y + 0.012, z, 28)
  h.cyl(p, 0.012, 0.012, 1.42, f.brass, x, y + 0.72, z, 10)
  h.cyl(p, 0.2, 0.22, 0.3, a.f.linen, x, y + 1.5, z, 32)
  h.sphere(p, 0.05, lit, x, y + 1.46, z)
}
