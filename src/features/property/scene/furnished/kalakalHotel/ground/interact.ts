import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PointLight, Vector3, type Material } from 'three'
import type { EquipmentInfo } from '../../../../../../store/info'
import { circuit, setCircuit, switchPlate, type Circuit } from '../../kalakalD65/fixtures'
import type { Lighting } from '../../shared'
import type { LobbyFinishes } from '../lobby/finishes'
import { Hall } from '../lobby/parts'
import type { Kit } from '../../kit'
import type { GroundFinishes } from './finishes'
import { FL } from './plan'

/*
 * What every area of the ground floor is built with, and the parts of it a visitor can operate,
 * all on the viewer's own contract (../../../openables.ts):
 *
 *   door_*    a group standing on its hinge; the viewer swings it by `userData.openAngle`
 *   drawer_*  a group the viewer runs out by `userData.slide` (drawers, a roller shutter)
 *   switch_*  a light switch on a circuit (../../kalakalD65/fixtures.ts), or a tap, a dryer, a
 *             burner — anything that turns on and off through `userData.toggle`
 *   info_*    an invisible volume round a piece that, tapped, opens its card: what it is, its
 *             make-up, its use — so banquet furniture and kitchen equipment can be inspected
 */

/** One area: its builder and palettes, its group, its hotspot (the light zone), its circuit. */
export interface Area {
  h: Hall
  f: LobbyFinishes
  x: GroundFinishes
  g: Group
  /** The area's hotspot name, which is also its light zone. */
  zone: string
  /** How a card says where a piece stands. */
  place: string
  /** The area's lights: its lamps, and its own copies of the lit finishes, so its switch dims only it. */
  circuit: Circuit
  lit: { led: MeshStandardMaterial; downlight: MeshStandardMaterial; lamp: MeshStandardMaterial }
  lamps: Group
  lighting: Lighting
  shade: (x: number, z: number, r: number, alpha: number) => void
  /** The finished floor the area stands on (the ground floor's FL, or a floor above). */
  fl: number
}

export function makeArea(k: Kit, f: LobbyFinishes, x: GroundFinishes, parent: Object3D, zone: string, place: string, lighting: Lighting, shade: Area['shade'], fl = FL): Area {
  const g = new Group()
  g.name = `area_${zone}`
  parent.add(g)
  const h = new Hall(k, f, g)
  const c = circuit()
  // The area's own lit finishes: a switch fades these and nothing else in the hotel.
  const own = (m: MeshStandardMaterial) => {
    const o = lighting.glow(m.clone(), 0.7)
    c.glows.push(o)
    return o
  }
  const lamps = new Group()
  lamps.name = `lamps_${zone}`
  g.add(lamps)
  return { h, f, x, g, zone, place, circuit: c, lit: { led: own(f.led), downlight: own(f.downlight), lamp: own(f.lamp) }, lamps, lighting, shade, fl }
}

/** A real light in the area, on its circuit and in its light-pool zone. */
export function lamp(a: Area, x: number, y: number, z: number, intensity: number, distance: number, colour = '#ffe2bd') {
  const l = new PointLight(colour, intensity, distance, 2)
  l.position.set(x, y, z)
  l.userData.zone = a.zone
  a.lighting.light(l, 0.75)
  a.circuit.lights.push(l)
  a.lamps.add(l)
  return l
}

let ids = 0
const HOT = new MeshBasicMaterial({ visible: false })
const PI = Math.PI

/** Turns a plan direction into the yaw that points a group's local +x along it. */
const yawOf = (dx: number, dz: number) => Math.atan2(-dz, dx)

export interface DoorSpec {
  name: string
  label: string
  /** The hinge's plan position, the direction the closed leaf runs from it, and the side it opens to. */
  hinge: [number, number]
  dir: [number, number]
  swing: [number, number]
  width: number
  height: number
  y: number
  leaf: Material
  /** The leaf's thickness, and how far round it opens (a quarter turn by default). */
  t?: number
  angle?: number
  handle?: Material
  /** A vision panel in the leaf (kitchen and service doors). */
  vision?: Material
  /** A kick plate (service doors). */
  kick?: Material
  /** A name plate on its face. */
  plate?: Material
}

/**
 * A door leaf on its hinge, which the viewer swings open and shut. Built with the leaf along the
 * group's local +x from the hinge, its faces either side of the wall line.
 */
export function door(a: Area, p: Object3D, d: DoorSpec) {
  const { h } = a
  const g = new Group()
  g.name = `door_hotel_${d.name}_${ids++}`
  g.userData.label = d.label
  const yaw = yawOf(d.dir[0], d.dir[1])
  g.position.set(d.hinge[0], d.y, d.hinge[1])
  g.rotation.y = yaw
  // A positive turn carries the leaf's far end towards (−sin yaw, −cos yaw): open to the swing side.
  const toward = -Math.sin(yaw) * d.swing[0] - Math.cos(yaw) * d.swing[1]
  g.userData.openAngle = (toward > 0 ? 1 : -1) * (d.angle ?? PI / 2 - 0.08)
  p.add(g)
  const t = d.t ?? 0.045
  const w = d.width
  h.box(g, w - 0.01, d.height - 0.01, t, d.leaf, w / 2, d.height / 2, 0)
  if (d.vision) h.box(g, 0.24, 0.7, t + 0.004, d.vision, w / 2, 1.45, 0)
  if (d.kick) for (const s of [-1, 1]) h.box(g, w - 0.06, 0.25, 0.004, d.kick, w / 2, 0.16, s * (t / 2 + 0.002))
  if (d.plate) h.box(g, 0.32, 0.1, 0.006, d.plate, w / 2, 1.6, (t / 2 + 0.003) * (toward > 0 ? -1 : 1))
  // A lever each side; the side the door is pushed from carries the grip the walker reaches for.
  const hm = d.handle ?? a.f.brass
  for (const s of [-1, 1]) {
    const lever = h.box(g, 0.14, 0.022, 0.022, hm, w - 0.14, 1.04, s * (t / 2 + 0.045))
    h.box(g, 0.022, 0.022, 0.045, hm, w - 0.08, 1.04, s * (t / 2 + 0.02))
    if (s === (toward > 0 ? -1 : 1)) lever.userData.front = true
  }
  return g
}

/** A pair of leaves meeting in the middle of an opening (`dir` runs from the first hinge to the second). */
export function doublePair(a: Area, p: Object3D, d: Omit<DoorSpec, 'width'> & { width: number }) {
  const half = d.width / 2
  const [hx, hz] = d.hinge
  const [dx, dz] = d.dir
  door(a, p, { ...d, name: `${d.name}_l`, width: half })
  door(a, p, { ...d, name: `${d.name}_r`, width: half, hinge: [hx + dx * d.width, hz + dz * d.width], dir: [-dx, -dz] })
}

/**
 * A drawer (or anything that runs out on slides): a box with a face on its outward side, in a
 * group the viewer moves by `out · travel` when it is opened.
 */
export function drawer(a: Area, p: Object3D, name: string, label: string, c: [number, number, number], size: [number, number, number], face: Material, out: [number, number], travel: number, body?: Material) {
  const { h } = a
  const g = new Group()
  g.name = `drawer_hotel_${name}_${ids++}`
  g.userData.label = label
  g.userData.slide = [out[0] * travel, 0, out[1] * travel]
  g.position.set(...c)
  p.add(g)
  const [w, ht, d] = size
  // The face on the outward side, the box behind it.
  const ox = out[0] * (d / 2)
  const oz = out[1] * (d / 2)
  const across = out[0] !== 0
  h.box(g, across ? 0.018 : w, ht, across ? w : 0.018, face, ox, 0, oz).userData.front = true
  const b = body ?? a.x.whiteSheet
  h.box(g, across ? d - 0.03 : w - 0.03, 0.012, across ? w - 0.03 : d - 0.03, b, -out[0] * 0.015, -ht / 2 + 0.03, -out[1] * 0.015)
  for (const s of [-1, 1]) h.box(g, across ? d - 0.03 : 0.012, ht - 0.06, across ? 0.012 : d - 0.03, b, across ? -out[0] * 0.015 : s * (w / 2 - 0.02), -0.01, across ? s * (w / 2 - 0.02) : -out[1] * 0.015)
  h.box(g, across ? 0.012 : w - 0.03, ht - 0.06, across ? w - 0.03 : 0.012, b, -ox + out[0] * 0.02, -0.01, -oz + out[1] * 0.02)
  return g
}

/** A cabinet door on a vertical hinge: a small leaf that swings through most of a half turn. */
export function cabinetDoor(a: Area, p: Object3D, name: string, label: string, hinge: [number, number, number], dir: [number, number], swing: [number, number], w: number, ht: number, mat: Material) {
  const g = door(a, p, { name, label, hinge: [hinge[0], hinge[2]], dir, swing, width: w, height: ht, y: hinge[1], leaf: mat, t: 0.019, angle: 1.9, handle: a.f.bronze })
  // Cabinet handles are slim vertical pulls, not levers.
  for (const c of [...g.children]) if ((c as Mesh).geometry?.type === 'BoxGeometry' && (c as Mesh).material === a.f.bronze) g.remove(c)
  const pull = a.h.box(g, 0.012, Math.min(0.22, ht * 0.5), 0.02, a.f.bronze, w - 0.04, ht / 2, 0.02 * (g.userData.openAngle > 0 ? -1 : 1))
  pull.userData.front = true
  return g
}

/** Makes a piece inspectable: an invisible volume round it whose card says what it is. */
export function info(a: Area, target: Object3D | { min: Vector3; max: Vector3 }, card: Omit<EquipmentInfo, 'place'>, name = 'piece') {
  let min: Vector3
  let max: Vector3
  if (target instanceof Object3D) ({ min, max } = boxOf(target))
  else ({ min, max } = target)
  const size = new Vector3().subVectors(max, min).addScalar(0.04)
  const c = new Vector3().addVectors(min, max).multiplyScalar(0.5)
  const hit = new Mesh(new BoxGeometry(size.x, size.y, size.z), HOT)
  hit.name = `info_hotel_${a.zone.replace(/^room_hotel_\d_/, '')}_${name}_${ids++}`
  hit.position.copy(c)
  hit.userData.info = { ...card, place: a.place }
  // Where a walker reaches for it: the near side's middle, at hand height.
  const reach = new Object3D()
  reach.position.set(0, Math.min(size.y / 2, 1.1 - (c.y - min.y)), 0)
  reach.userData.reach = true
  hit.add(reach)
  a.g.add(hit)
  return hit
}

function boxOf(o: Object3D) {
  const min = new Vector3(Infinity, Infinity, Infinity)
  const max = new Vector3(-Infinity, -Infinity, -Infinity)
  const v = new Vector3()
  o.updateMatrixWorld(true)
  o.traverse((c) => {
    const m = c as Mesh
    if (!m.isMesh) return
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
    const bb = m.geometry.boundingBox!
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
      v.set(x, y, z).applyMatrix4(m.matrixWorld)
      min.min(v)
      max.max(v)
    }
  })
  return { min, max }
}

/** A light switch by a door, facing the room along (fx, fz), working the area's circuit. */
export function lightSwitch(a: Area, x: number, z: number, y: number, fx: number, fz: number, label = 'Lights') {
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = Math.atan2(fx, fz)
  a.g.add(g)
  switchPlate(a.h.k, g, `hotel_${a.zone}`, ['switch', 'switch'], { plate: a.f.brass, rocker: a.x.plasticLight, dark: a.x.iron, locator: a.x.indicator as MeshStandardMaterial }, [a.circuit, a.circuit])
  g.traverse((o) => {
    if (o.name.startsWith('switch_')) o.userData.label = label
  })
  setCircuit(a.circuit, true)
  return g
}

/** A switch that turns a piece on and off (a tap, a burner, a screen) through `toggle`. */
export function toggle(p: Object3D, name: string, label: string, on: boolean, run: (on: boolean) => void) {
  const g = new Group()
  g.name = `switch_hotel_${name}_${ids++}`
  g.userData.label = label
  g.userData.on = on
  g.userData.toggle = run
  p.add(g)
  run(on)
  return g
}
