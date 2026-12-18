import {
  ACESFilmicToneMapping, Box3, CanvasTexture, EquirectangularReflectionMapping, Group,
  PerspectiveCamera, Plane, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Object3D,
} from 'three'
import { Kit } from './features/property/scene/furnished/kit'
import { Lighting } from './features/property/scene/furnished/shared'
import { buildJacuzziRooms } from './features/property/scene/furnished/kalakalHotel/rooms/jacuzzi'
import { buildLuxuryRooms } from './features/property/scene/furnished/kalakalHotel/rooms/luxury'
import type { JBathSpec } from './features/property/scene/furnished/kalakalHotel/rooms/jbathPlan'
import { operate } from './features/property/scene/openables'
import { stepCircuits } from './features/property/scene/furnished/kalakalD65/fixtures'

// Temporary render harness for the jacuzzi bathrooms: jbath.html#<room>-<view>[&on][&dark]
const [name, ...flags] = location.hash.slice(1).split('&')
const [room, view = 'a'] = name.split('-')
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(1340, 900)
renderer.toneMapping = ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.outputColorSpace = SRGBColorSpace
renderer.localClippingEnabled = true
document.body.appendChild(renderer.domElement)
const scene = new Scene()
const root = new Group()
scene.add(root)
const k = new Kit(root)
const lighting = new Lighting()
const level = Number(room[0])
const t0 = performance.now()
const built = [buildJacuzziRooms({ k, lighting } as never, root, level), buildLuxuryRooms({ k, lighting } as never, root, level)].filter(Boolean)
const ms = performance.now() - t0
const sky = (() => {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#9fc0dd')
  grad.addColorStop(0.5, '#dce7ef')
  grad.addColorStop(0.52, '#8f8470')
  grad.addColorStop(1, '#5b5245')
  g.fillStyle = grad
  g.fillRect(0, 0, 1024, 512)
  const t = new CanvasTexture(c)
  t.mapping = EquirectangularReflectionMapping
  t.colorSpace = SRGBColorSpace
  return t
})()
lighting.set(!flags.includes('dusk'))
const tag = room.replace(/^(\d)(\d\d)$/, '$1_$2')
let spot: Object3D | undefined
let live: Object3D | undefined
for (const b of built) {
  b!.setSky({ day: sky, dusk: sky }, true)
  // Only this room's lamps, as the viewer's light pool would light them.
  for (const l of b!.lamps) if (l.zone.endsWith(tag)) root.add(l.part)
  b!.group.traverse((o) => {
    if (o.name.startsWith('room_hotel') && o.name.endsWith(tag)) spot = o
    if (o.name.startsWith('jbath_live_') && o.name.endsWith(tag)) live = o
  })
}
root.updateMatrixWorld(true)
const s = live!.userData.spec as JBathSpec
const P = (x: number, y: number, z: number) => live!.localToWorld(new Vector3(x, y, z))
const box = new Box3().setFromObject(spot!)
box.max.y = Math.max(box.max.y, box.min.y + (spot!.userData.height as number))
renderer.clippingPlanes = [
  new Plane(new Vector3(1, 0, 0), -box.min.x), new Plane(new Vector3(-1, 0, 0), box.max.x),
  new Plane(new Vector3(0, 1, 0), -box.min.y), new Plane(new Vector3(0, -1, 0), box.max.y),
  new Plane(new Vector3(0, 0, 1), -box.min.z), new Plane(new Vector3(0, 0, -1), box.max.z),
]
// Work the switches asked for, and every door and drawer if 'open'.
const ops: string[] = []
live!.traverse((o) => {
  if (flags.includes('on') && o.name.startsWith('switch_hotel_') && !o.name.includes('lights')) ops.push(o.name), operate(o)
  if (flags.includes('open') && (o.name.startsWith('door_') || o.name.startsWith('drawer_'))) {
    ops.push(o.name)
    if (o.name.startsWith('door_')) o.rotation[(o.userData.axis ?? 'y') as 'x' | 'y'] += o.userData.openAngle
    else o.position.add(new Vector3().fromArray(o.userData.slide))
    const c = o.getObjectByName('contents')
    if (c) c.visible = true
  }
  if (flags.includes('dark') && o.name.includes('bathlights')) operate(o)
})
for (let i = 0; i < 60; i++) stepCircuits(0.05)
for (const b of built) b!.tick?.(0.7)
const cam = new PerspectiveCamera(74, 1340 / 900, 0.03, 200)
const zm = (s.door.z0 + s.door.z1) / 2
const views: Record<string, [number[], number[], number]> = {
  // From the doorway, into the bathroom.
  a: [[s.X - 0.12, 1.55, zm], [0.2, 0.95, zm], 84],
  // From the back corner, back towards the vanity and the door.
  b: [[0.45, 1.6, s.shower.z0 < 0.05 ? Math.max(1.5, s.Z - 0.4) : 0.4], [s.X, 1.0, zm], 84],
  // Down onto the whirlpool.
  t: [[s.X - 0.6, 1.9, zm], [0.4, 0.4, zm], 70],
  // The shower.
  s: [[s.shower.x1 + 0.9, 1.6, (s.shower.z0 + s.shower.z1) / 2], [0, 1.1, (s.shower.z0 + s.shower.z1) / 2], 74],
}
const [from, to, fov] = views[view]
cam.fov = fov
cam.position.copy(P(from[0], from[1], from[2]))
cam.lookAt(P(to[0], to[1], to[2]))
cam.updateProjectionMatrix()
renderer.render(scene, cam)
let meshes = 0
let tris = 0
live!.traverse((o) => {
  const m = o as unknown as { isMesh?: boolean; geometry?: { index: { count: number } | null; attributes: { position: { count: number } } } }
  if (m.isMesh) {
    meshes++
    tris += (m.geometry!.index?.count ?? m.geometry!.attributes.position.count) / 3
  }
})
document.title = JSON.stringify({ ms: Math.round(ms), stats: built.map((b) => b!.stats), live: { meshes, tris: Math.round(tris) }, ops: ops.length })
