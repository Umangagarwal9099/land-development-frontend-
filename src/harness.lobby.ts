import {
  ACESFilmicToneMapping, Box3, CanvasTexture, Color, DirectionalLight, EquirectangularReflectionMapping,
  HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, Plane, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { buildKalakalHotel } from './features/property/scene/furnished/kalakalHotel'

/*
 * A render harness for the Grand Lobby (kalakalHotel/lobby): builds the whole hotel as the
 * property view does, lights it like the stage does, and shoots the lobby from a set of fixed
 * views, so the fit-out can be checked against the client's reference photograph.
 *
 *   npm run dev, then /lobby.html#<view>          — one view, rendered on load
 *   window.shoot('<view>') in the console         — any view, as a data URL
 */

const W = 1340
const H = 900
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(W, H)
renderer.setPixelRatio(1)
renderer.toneMapping = ACESFilmicToneMapping
renderer.toneMappingExposure = 1.05
renderer.outputColorSpace = SRGBColorSpace
renderer.localClippingEnabled = true
renderer.shadowMap.enabled = true
renderer.shadowMap.type = PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

const scene = new Scene()
scene.background = new Color('#0b0c0f')
const t0 = performance.now()
const model = buildKalakalHotel()
const ms = performance.now() - t0
scene.add(model.root)

// The stage's own lighting (src/stage/environment.tsx), at the hotel's scale.
const day = !location.hash.endsWith('-dusk')
const radius = 60
scene.add(new HemisphereLight(day ? '#e6f0fb' : '#d9e2f2', day ? '#5d5648' : '#1a1712', day ? 1.6 : 0.75))
const key = new DirectionalLight(day ? '#fff6e8' : '#ffe6c2', day ? 3.4 : 2.4)
key.position.copy(day ? new Vector3(radius * 0.5, radius * 1.8, radius * 0.4) : new Vector3(radius * 0.8, radius * 1.3, radius * 0.55))
// Shadowed as the stage's key light is, so walls and slabs keep the sun out as they do in the app.
key.castShadow = true
key.shadow.mapSize.set(4096, 4096)
key.shadow.bias = -0.0004
key.shadow.normalBias = 0.04
const r = radius * 1.15
Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: radius * 4 })
scene.add(key, key.target)
const fill = new DirectionalLight('#8fa6c9', day ? 0.8 : 0.45)
fill.position.set(-radius, radius * 0.5, -radius)
scene.add(fill)
scene.environment = (() => {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#9fb6cf')
  grad.addColorStop(0.5, '#e3e8ee')
  grad.addColorStop(0.52, '#6d6252')
  grad.addColorStop(1, '#2e2a24')
  g.fillStyle = grad
  g.fillRect(0, 0, 512, 256)
  const t = new CanvasTexture(c)
  t.mapping = EquirectangularReflectionMapping
  t.colorSpace = SRGBColorSpace
  return t
})()
scene.environmentIntensity = 0.45
model.setDaylight?.(day)
model.setZone?.('amenity_entrance')
model.syncLights?.()

const cam = new PerspectiveCamera(70, W / H, 0.05, 400)

/**
 * The section box the viewer closes onto the entrance hotspot when the lobby is opened
 * (RoomSection.tsx, roomVolume): the hotspot's box widened 0.22 m, dropped 0.14 m, raised 0.4 m.
 */
const roomBox = (() => {
  const spot = model.root.getObjectByName('amenity_entrance')!
  model.root.updateMatrixWorld(true)
  const b = new Box3().setFromObject(spot)
  b.max.y = Math.max(b.max.y, b.min.y + (spot.userData.height as number))
  b.expandByVector(new Vector3(0.22, 0, 0.22))
  b.min.y -= 0.14
  b.max.y = Math.max(b.max.y + 0.4, b.min.y + 3.2)
  return b
})()
const roomPlanes = [
  new Plane(new Vector3(1, 0, 0), -roomBox.min.x), new Plane(new Vector3(-1, 0, 0), roomBox.max.x),
  new Plane(new Vector3(0, 1, 0), -roomBox.min.y), new Plane(new Vector3(0, -1, 0), roomBox.max.y),
  new Plane(new Vector3(0, 0, 1), -roomBox.min.z), new Plane(new Vector3(0, 0, -1), roomBox.max.z),
]

/** `room`: seen as the room viewer shows it, cut to the hotspot's section box (the default inside). */
type View = { from: [number, number, number]; to: [number, number, number]; fov?: number; cut?: number; room?: boolean }
const VIEWS: Record<string, View> = {
  // Standing a pace inside the sliding doors, across the group at the feature wall — the view the
  // room opens on, and the reference photograph's own composition.
  entry: { from: [-0.95, 1.70, 32.15], to: [2.75, 1.42, 27.60], fov: 74 },
  // The reference's own composition: from the colonnade, the rings over the group, the feature
  // wall and the desk beyond.
  hero: { from: [-4.60, 1.55, 29.60], to: [3.40, 4.00, 29.35], fov: 76 },
  // Square on to the feature wall, the desk under it.
  wall: { from: [-2.60, 1.68, 29.10], to: [3.34, 2.30, 29.00], fov: 72 },
  desk: { from: [0.20, 1.60, 27.40], to: [2.60, 1.20, 29.60], fov: 70 },
  // The lift wall from the doors, and close to.
  lifts: { from: [0.00, 1.70, 31.80], to: [0.00, 1.95, 25.00], fov: 72 },
  liftsNear: { from: [1.30, 1.65, 28.40], to: [-2.60, 1.40, 25.00], fov: 74 },
  // Up at the rings and the ceiling.
  rings: { from: [-1.60, 1.30, 32.20], to: [-1.60, 5.60, 29.60], fov: 82 },
  // Through the colonnade into the lounge, and the lounge and bar themselves.
  colonnade: { from: [1.10, 1.65, 32.20], to: [-6.50, 1.30, 29.20], fov: 76 },
  lounge: { from: [-5.00, 1.60, 26.40], to: [-10.20, 1.20, 32.20], fov: 78 },
  bar: { from: [-6.90, 1.58, 30.60], to: [-9.80, 1.30, 26.40], fov: 74 },
  loungeBack: { from: [-10.60, 1.62, 33.60], to: [-6.00, 1.30, 27.00], fov: 78 },
  // From outside, through the storefront, as the forecourt sees it.
  forecourt: { from: [0.00, 1.75, 38.50], to: [0.00, 2.40, 25.00], fov: 62, room: false },
  // Close-ups, for checking a piece on its own.
  planter: { from: [1.30, 1.40, 33.60], to: [2.15, 0.60, 32.25], fov: 60 },
  tree: { from: [-2.20, 1.60, 27.40], to: [-3.42, 1.60, 25.92], fov: 60 },
  // And the whole room from above, cut at the level rail's section.
  plan: { from: [-3.60, 26.00, 29.60], to: [-3.60, 0.20, 29.55], fov: 48, cut: 3.05 },
}

function aim(v: View) {
  cam.fov = v.fov ?? 70
  cam.position.set(...v.from)
  cam.lookAt(new Vector3(...v.to))
  cam.updateProjectionMatrix()
  renderer.clippingPlanes = v.cut !== undefined ? [new Plane(new Vector3(0, -1, 0), v.cut)] : v.room === false ? [] : roomPlanes
  // The viewer lights the lobby's own lamps only with the lobby open (or walked into); from
  // outside it lights the exterior's.
  model.setZone?.(v.room === false ? 'exterior' : 'amenity_entrance')
  model.syncLights?.()
}

const shoot = (name: string) => {
  const v = VIEWS[name] ?? VIEWS.entry
  aim(v)
  renderer.render(scene, cam)
  return renderer.domElement.toDataURL('image/png')
}
const w = window as unknown as Record<string, unknown>
w.shoot = shoot
w.views = () => Object.keys(VIEWS)
w.stats = () => ({ ms: Math.round(ms), views: Object.keys(VIEWS) })

const wanted = location.hash.replace('#', '').replace('-dusk', '')
aim(VIEWS[wanted] ?? VIEWS.entry)
renderer.render(scene, cam)
addEventListener('hashchange', () => {
  aim(VIEWS[location.hash.replace('#', '').replace('-dusk', '')] ?? VIEWS.entry)
  renderer.render(scene, cam)
})
