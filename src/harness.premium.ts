import {
  ACESFilmicToneMapping, Box3, CanvasTexture, EquirectangularReflectionMapping, Group,
  PerspectiveCamera, Plane, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Object3D,
} from 'three'
import { Kit } from './features/property/scene/furnished/kit'
import { Lighting } from './features/property/scene/furnished/shared'
import { buildSuiteRooms } from './features/property/scene/furnished/kalakalHotel/rooms/suite'
import { SUITE_ROOMS } from './features/property/scene/furnished/kalakalHotel/rooms/suitePlan'

const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(1340, 900)
renderer.toneMapping = ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.outputColorSpace = SRGBColorSpace
document.body.appendChild(renderer.domElement)
const scene = new Scene()
const root = new Group()
scene.add(root)
const k = new Kit(root)
const lighting = new Lighting()
const t0 = performance.now()
const built = [2, 4, 5, 6].map((lv) => buildSuiteRooms({ k, lighting } as never, root, lv)).filter(Boolean)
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
lighting.set(true)
for (const b of built) {
  b!.setSky({ day: sky, dusk: sky }, true)
  for (const l of b!.lamps) root.add(l.part)
}
const cam = new PerspectiveCamera(60, 1340 / 900, 0.05, 300)
const spots: Object3D[] = []
for (const b of built) b!.group.traverse((o) => { if (o.name.startsWith('room_hotel')) spots.push(o) })

const views: Record<string, () => void> = {}
for (const room of SUITE_ROOMS) {
  const tag = room.id.replace('-', '')
  const spot = spots.find((o) => o.name.endsWith(room.id.replace('-', '_')))!
  const L = room.layout
  spot.updateWorldMatrix(true, true)
  const P = (u: number, y: number, v: number) =>
    spot.children[0].localToWorld(new Vector3(u - L.depth / 2, y + 0.065, v - L.width / 2))
  const clip = () => {
    const box = new Box3().setFromObject(spot)
    box.max.y = Math.max(box.max.y, box.min.y + (spot.userData.height as number))
    renderer.clippingPlanes = [
      new Plane(new Vector3(1, 0, 0), -box.min.x), new Plane(new Vector3(-1, 0, 0), box.max.x),
      new Plane(new Vector3(0, 1, 0), -box.min.y), new Plane(new Vector3(0, -1, 0), box.max.y),
      new Plane(new Vector3(0, 0, 1), -box.min.z), new Plane(new Vector3(0, 0, -1), box.max.z),
    ]
  }
  const shot = (from: number[], to: number[], fov: number) => () => {
    clip()
    cam.fov = fov
    cam.position.copy(P(from[0], from[1], from[2]))
    cam.lookAt(P(to[0], to[1], to[2]))
  }
  views[tag] = shot(L.view.from, L.view.to, 74)
  views[tag + 'b'] = shot([L.S.u1 - 3.4, 1.5, L.S.v0 + 0.5], [L.S.u1, 1.25, L.vc], 68)
  views[tag + 'w'] = shot([L.S.u1 - 1.4, 1.55, L.vc - 1.4], [L.S.u0 + 1.0, 1.3, L.S.v1], 76)
  views[tag + 'bath'] = shot([L.bath.u1 - 0.35, 1.52, L.bath.v0 + 0.55], [L.bath.u0, 1.05, L.bath.v1 - 0.4], 78)
}
;(window as any).stats = () => ({ ms: Math.round(ms), perLevel: built.map((b) => b!.stats), views: Object.keys(views) })
;(window as any).shoot = (n: string) => {
  views[n]()
  cam.updateProjectionMatrix()
  renderer.render(scene, cam)
  return renderer.domElement.toDataURL('image/png')
}
