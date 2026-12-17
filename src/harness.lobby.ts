import {
  ACESFilmicToneMapping, Box3, CanvasTexture, Color, DirectionalLight, EquirectangularReflectionMapping,
  HemisphereLight, PCFSoftShadowMap, PerspectiveCamera, Plane, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { buildKalakalHotel } from './features/property/scene/furnished/kalakalHotel'
import { prepareRaycast } from './features/property/scene/furnished/optimize'
import { Collider } from './features/property/scene/walk/collider'
import { Walker } from './features/property/scene/walk/walker'
import { cafeTick } from './features/property/scene/furnished/kalakalMall/interior/shops/cafe'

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
// The first floor's fit-out goes up after the model in the app (when idle); here, at once.
const t1 = performance.now()
const firstFloor = (model as unknown as { fitFirst?: () => { group: import("three").Object3D; stats: { meshes: number; triangles: number }; tick: (dt: number) => boolean } | undefined }).fitFirst?.()
const msFirst = performance.now() - t1
// And the Starbucks in the cup, likewise.
const t2 = performance.now()
const cupFit = (model as unknown as { fitCup?: () => { group: import("three").Object3D; stats: { meshes: number; triangles: number } } | undefined }).fitCup?.()
const msCup = performance.now() - t2
document.title = `build ${Math.round(ms)} ms · first floor ${Math.round(msFirst)} ms · ${firstFloor?.stats.meshes} meshes · ${firstFloor?.stats.triangles} tris · cup ${Math.round(msCup)} ms ${cupFit?.stats.meshes} meshes ${cupFit?.stats.triangles} tris`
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
type View = { from: [number, number, number]; to: [number, number, number]; fov?: number; cut?: number; room?: boolean; lifts?: boolean | number; zone?: string; press?: [string, number] }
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
  // The lifts: the lift lobby on the second floor, the fourth floor's with the north car standing
  // open (sent up from the ground), and the enclosure over the podium roof from outside.
  lift2: { from: [-0.40, 9.75, 21.25], to: [2.60, 9.30, 23.30], fov: 76, lifts: true },
  lift4: { from: [0.60, 17.25, 21.20], to: [2.60, 16.70, 23.40], fov: 76, lifts: 4 },
  liftG: { from: [0.60, 1.65, 28.80], to: [2.60, 1.40, 24.60], fov: 72, lifts: true },
  // The ground floor's back of house and the ballroom (kalakalHotel/ground).
  ballroom: { from: [-4.6, 1.82, -3.3], to: [12.2, 1.62, -15.0], fov: 74, room: false, zone: 'room_hotel_0_banquet' },
  ballroomStage: { from: [1.5, 1.8, -15.0], to: [14.0, 1.9, -15.0], fov: 72, room: false, zone: 'room_hotel_0_banquet' },
  ballroomBack: { from: [12.0, 1.9, -24.0], to: [-3.0, 1.3, -5.0], fov: 76, room: false, zone: 'room_hotel_0_banquet' },
  ballroomUp: { from: [0.0, 1.3, -10.0], to: [1.6, 3.6, -16.0], fov: 80, room: false, zone: 'room_hotel_0_banquet' },
  ballroomDoor: { from: [-4.8, 1.75, 6.5], to: [-4.8, 1.6, -3.0], fov: 70, room: false, zone: 'room_hotel_0_banquet' },
  kitchen: { from: [-2.3, 1.92, 7.0], to: [2.2, 1.27, 1.2], fov: 74, room: false, zone: 'room_hotel_0_kitchen' },
  kitchen2: { from: [4.0, 1.85, -1.5], to: [-2.6, 1.0, 4.0], fov: 74, room: false, zone: 'room_hotel_0_kitchen' },
  receiving: { from: [9.9, 1.85, 7.3], to: [14.0, 1.0, 3.5], fov: 74, room: false, zone: 'room_hotel_0_kitchen' },
  admin: { from: [-4.0, 1.82, 13.9], to: [-10.8, 1.27, 12.0], fov: 74, room: false, zone: 'room_hotel_0_admin' },
  gm: { from: [-4.1, 1.82, 18.7], to: [-10.6, 1.37, 16.8], fov: 74, room: false, zone: 'room_hotel_0_gm' },
  ladies: { from: [7.4, 1.82, 10.9], to: [5.6, 1.52, 14.0], fov: 76, room: false, zone: 'room_hotel_0_washrooms' },
  gents: { from: [7.4, 1.82, 18.9], to: [5.8, 1.3, 15.3], fov: 76, room: false, zone: 'room_hotel_0_washrooms' },
  store: { from: [-9.3, 1.92, -18.0], to: [-14.5, 1.07, -20.6], fov: 76, room: false, zone: 'room_hotel_0_banquet_store' },
  corridor: { from: [-1.8, 1.8, 18.8], to: [-1.8, 1.5, 9.0], fov: 70, room: false, zone: 'hotel_ground_corridors' },
  passage: { from: [-5.35, 1.8, 24.6], to: [-2.6, 1.45, 19.9], fov: 74, room: false, zone: 'hotel_ground_corridors' },
  portal: { from: [-8.6, 1.72, 30.6], to: [-5.2, 1.45, 23.5], fov: 72, room: false, zone: 'amenity_entrance' },
  officeFront: { from: [-1.0, 1.72, 18.6], to: [-3.6, 1.35, 12.2], fov: 72, room: false, zone: 'hotel_ground_corridors' },
  bridal: { from: [-9.2, 1.87, -12.0], to: [-15.5, 1.42, -15.6], fov: 76, room: false, zone: 'room_hotel_0_bridal' },
  bridal2: { from: [-15.0, 1.85, -11.0], to: [-10.0, 1.2, -15.5], fov: 76, room: false, zone: 'room_hotel_0_bridal' },
  wine: { from: [-9.3, 1.87, -5.0], to: [-16.0, 1.47, -7.4], fov: 76, room: false, zone: 'room_hotel_0_wine' },
  staffL: { from: [-9.4, 1.87, -1.0], to: [-16.5, 1.27, -2.2], fov: 76, room: false, zone: 'room_hotel_0_staff_ladies' },
  staffWet: { from: [-15.3, 1.75, -0.4], to: [-17.0, 1.1, -3.4], fov: 78, room: false, zone: 'room_hotel_0_staff_ladies' },
  cafe: { from: [4.4, 1.82, 26.0], to: [12.6, 1.27, 29.8], fov: 76, room: false, zone: 'room_hotel_0_cafe' },
  cafeCounter: { from: [10.0, 1.72, 25.7], to: [13.6, 1.2, 29.6], fov: 74, room: false, zone: 'room_hotel_0_cafe' },
  cafeLounge: { from: [11.6, 1.7, 26.0], to: [6.0, 1.0, 29.6], fov: 76, room: false, zone: 'room_hotel_0_cafe' },
  cafeOut: { from: [2.0, 1.7, 40.5], to: [7.5, 1.6, 31.5], fov: 62, room: false },
  terrace: { from: [-3.2, 1.85, 41.2], to: [-8.6, 0.6, 36.4], fov: 70, room: false },
  restaurant: { from: [4.4, 1.87, 24.6], to: [12.4, 1.1, 17.6], fov: 76, room: false, zone: 'room_hotel_0_restaurant' },
  restaurant2: { from: [13.6, 1.8, 24.4], to: [5.0, 1.0, 20.0], fov: 76, room: false, zone: 'room_hotel_0_restaurant' },
  buffet: { from: [9.8, 1.8, 19.6], to: [13.0, 1.1, 15.6], fov: 76, room: false, zone: 'room_hotel_0_restaurant' },
  coreB: { from: [11.85, 1.82, 8.0], to: [11.85, 1.45, 11.2], fov: 74, room: false, zone: 'room_hotel_0_coreb' },
  coreB2: { from: [11.85, 5.75, 8.6], to: [11.85, 5.3, 11.2], fov: 76, room: false },
  canteen: { from: [-9.3, 1.87, 4.5], to: [-16.2, 1.07, 6.8], fov: 76, room: false, zone: 'room_hotel_0_staff_cafeteria' },
  canteen2: { from: [-16.9, 1.7, 4.4], to: [-10.0, 1.0, 7.2], fov: 76, room: false, zone: 'room_hotel_0_staff_cafeteria' },
  pantry: { from: [2.35, 1.8, 15.35], to: [-0.3, 1.1, 13.0], fov: 78, room: false, zone: 'room_hotel_0_services' },
  staffWC: { from: [-0.2, 1.75, 19.1], to: [2.4, 0.9, 16.0], fov: 80, room: false, zone: 'room_hotel_0_services' },
  riser: { from: [-1.6, 1.7, 11.0], to: [1.6, 1.2, 11.6], fov: 74, room: false, zone: 'hotel_ground_corridors' },
  northEnd: { from: [4.1, 1.75, 11.0], to: [4.6, 1.4, 20.5], fov: 72, room: false, zone: 'hotel_ground_corridors' },
  coreBOpen: { from: [10.75, 1.75, 8.3], to: [10.75, 1.25, 11.8], fov: 72, room: false, zone: 'room_hotel_0_coreb', press: ['button_lift2_G_up', 2.5] },
  coreBRide: { from: [10.75, 5.73, 8.7], to: [10.75, 5.1, 11.8], fov: 72, room: false, press: ['button_lift2_car_1', 9.0] },
  stairDoor: { from: [-4.4, 1.75, 21.9], to: [-6.6, 1.4, 24.2], fov: 74, room: false, zone: 'room_hotel_0_main_stair' },
  stairIn: { from: [-7.1, 1.75, 24.4], to: [-9.0, 2.6, 20.2], fov: 80, room: false, zone: 'room_hotel_0_main_stair' },
  stairUp: { from: [-7.2, 14.0, 24.4], to: [-9.0, 13.2, 19.8], fov: 82, room: false },
  lift6: { from: [-1.4, 24.25, 21.2], to: [-2.6, 23.6, 23.4], fov: 76, lifts: 6 },
  groundPlan: { from: [2.0, 62.0, -4.0], to: [2.0, 0.2, -4.01], fov: 50, cut: 3.05 },
  plan4: { from: [0.0, 34.0, 23.2], to: [0.0, 15.0, 23.1], fov: 40, cut: 15.65 + 2.6, lifts: 4 },
  plan1: { from: [0.0, 22.0, 23.2], to: [0.0, 4.0, 23.1], fov: 40, cut: 4.15 + 2.6, lifts: true },
  planFirstN: { from: [3.0, 30.0, -4.0], to: [3.0, 4.0, -4.01], fov: 60, cut: 4.15 + 2.6, lifts: true },
  planFirstS: { from: [-6.0, 30.0, 4.0], to: [-6.0, 4.0, 3.99], fov: 66, cut: 4.15 + 2.6, lifts: true },
  overrun: { from: [26.0, 22.0, 46.0], to: [1.5, 15.0, 22.0], fov: 42, room: false },
  // The first floor (kalakalHotel/first): Y = 4.17 + eye height.
  gym: { from: [6.2, 5.92, -13.0], to: [12.0, 5.17, -23.5], fov: 76, room: false, zone: 'room_hotel_1_gym' },
  gymCardio: { from: [10.2, 5.95, -20.2], to: [9.2, 5.2, -25.8], fov: 74, room: false, zone: 'room_hotel_1_gym' },
  gymWeights: { from: [9.0, 5.9, -17.2], to: [9.4, 5.0, -12.0], fov: 74, room: false, zone: 'room_hotel_1_gym' },
  gymFunctional: { from: [10.4, 5.95, -20.0], to: [13.6, 4.9, -14.0], fov: 74, room: false, zone: 'room_hotel_1_gym' },
  gymTread: { from: [8.4, 5.55, -21.6], to: [7.6, 5.0, -24.6], fov: 62, room: false, zone: 'room_hotel_1_gym' },
  gymStrength: { from: [6.1, 5.8, -14.6], to: [9.0, 4.8, -18.4], fov: 70, room: false, zone: 'room_hotel_1_gym' },
  gymDoor: { from: [12.5, 5.9, -21.0], to: [6.0, 5.1, -13.4], fov: 74, room: false, zone: 'room_hotel_1_gym' },
  games: { from: [6.0, 5.92, 2.4], to: [12.6, 5.07, -4.2], fov: 76, room: false, zone: 'room_hotel_1_games' },
  games2: { from: [13.9, 5.9, -5.5], to: [7.0, 4.9, 1.5], fov: 76, room: false, zone: 'room_hotel_1_games' },
  gamesLounge: { from: [10.2, 5.8, 0.2], to: [6.6, 4.9, -4.4], fov: 74, room: false, zone: 'room_hotel_1_games' },
  gamesPool: { from: [10.6, 6.0, -1.2], to: [12.1, 4.9, -3.6], fov: 60, room: false, zone: 'room_hotel_1_games' },
  gamesArcade: { from: [7.0, 5.75, 0.9], to: [7.0, 5.4, 2.6], fov: 60, room: false, zone: 'room_hotel_1_games' },
  gamesTables: { from: [10.9, 5.95, -0.6], to: [10.9, 4.9, 1.5], fov: 68, room: false, zone: 'room_hotel_1_games' },
  gamesTv: { from: [7.4, 5.7, -2.6], to: [7.4, 5.4, -6.0], fov: 60, room: false, zone: 'room_hotel_1_games' },
  kids: { from: [5.9, 5.77, 7.3], to: [13.0, 4.87, 4.0], fov: 78, room: false, zone: 'room_hotel_1_kids' },
  kids2: { from: [13.6, 5.85, 3.4], to: [8.5, 4.6, 6.4], fov: 72, room: false, zone: 'room_hotel_1_kids' },
  kidsPlay: { from: [10.3, 5.6, 6.9], to: [11.9, 4.3, 4.0], fov: 66, room: false, zone: 'room_hotel_1_kids' },
  dining: { from: [10.3, 5.82, 19.0], to: [13.4, 5.12, 15.6], fov: 74, room: false, zone: 'room_hotel_1_private_dining' },
  dining2: { from: [13.9, 5.7, 15.4], to: [10.0, 5.0, 19.0], fov: 74, room: false, zone: 'room_hotel_1_private_dining' },
  wcLadies: { from: [7.6, 5.82, 10.75], to: [5.9, 5.1, 13.8], fov: 76, room: false, zone: 'room_hotel_1_washrooms' },
  wcLadies2: { from: [6.2, 5.82, 12.2], to: [8.6, 5.0, 12.6], fov: 76, room: false, zone: 'room_hotel_1_washrooms' },
  wcGents: { from: [7.6, 5.82, 19.1], to: [5.9, 5.0, 15.3], fov: 76, room: false, zone: 'room_hotel_1_washrooms' },
  meeting1: { from: [-3.6, 5.87, 14.1], to: [-10.6, 5.17, 12.2], fov: 74, room: false, zone: 'room_hotel_1_meeting_1' },
  meeting1b: { from: [-11.3, 5.8, 11.0], to: [-3.6, 5.0, 13.4], fov: 74, room: false, zone: 'room_hotel_1_meeting_1' },
  meeting2: { from: [-11.2, 5.87, 18.8], to: [-4.0, 5.27, 16.4], fov: 74, room: false, zone: 'room_hotel_1_meeting_2' },
  meeting2b: { from: [-3.7, 5.8, 16.5], to: [-11.0, 5.0, 17.6], fov: 74, room: false, zone: 'room_hotel_1_meeting_2' },
  suite1: { from: [-9.5, 5.82, -19.45], to: [-16.2, 4.97, -19.25], fov: 76, room: false, zone: 'room_hotel_1_spa_suite_1' },
  suite2: { from: [-9.5, 5.82, -14.95], to: [-16.2, 4.97, -14.75], fov: 76, room: false, zone: 'room_hotel_1_spa_suite_2' },
  suiteBack: { from: [-16.9, 5.7, -13.0], to: [-9.6, 4.9, -16.4], fov: 76, room: false, zone: 'room_hotel_1_spa_suite_2' },
  spaLadies: { from: [-9.5, 5.82, 2.5], to: [-15.6, 5.17, -0.6], fov: 76, room: false, zone: 'room_hotel_1_spa_ladies' },
  spaGents: { from: [-9.5, 5.82, 3.5], to: [-15.6, 5.17, 6.6], fov: 76, room: false, zone: 'room_hotel_1_spa_gents' },
  spaWet: { from: [-11.9, 5.82, 0.6], to: [-17.2, 5.1, 0.4], fov: 70, room: false, zone: 'room_hotel_1_spa_ladies' },
  spaCorridor: { from: [-7.4, 5.85, 7.0], to: [-7.4, 5.3, -12.0], fov: 70, room: false, zone: 'hotel_first_corridors' },
  cross1: { from: [8.8, 5.85, 9.1], to: [-11.0, 5.3, 9.1], fov: 70, room: false, zone: 'hotel_first_corridors' },
  northR: { from: [4.1, 5.85, 7.0], to: [4.1, 5.3, -14.0], fov: 70, room: false, zone: 'hotel_first_corridors' },
  foyer: { from: [4.4, 5.85, 19.9], to: [14.0, 5.3, 19.9], fov: 70, room: false, zone: 'hotel_first_corridors' },
  coreB1: { from: [11.85, 5.82, 9.5], to: [6.0, 5.4, 9.2], fov: 74, room: false, zone: 'hotel_first_corridors' },
  firstPlan: { from: [-1.5, 62.0, -3.0], to: [-1.5, 4.2, -3.01], fov: 52, cut: 4.15 + 2.9 },
  firstPlanN: { from: [9.9, 30.0, -9.5], to: [9.9, 4.2, -9.51], fov: 50, cut: 4.15 + 2.9 },
  firstPlanS: { from: [-9.5, 30.0, -6.5], to: [-9.5, 4.2, -6.51], fov: 50, cut: 4.15 + 2.9 },
  firstPlanF: { from: [1.0, 26.0, 14.6], to: [1.0, 4.2, 14.59], fov: 50, cut: 4.15 + 2.9 },
  // The Starbucks in the cup (kalakalHotel/cup): each floor's opening view, plans, and the stair.
  cupG: { from: [7.6, 1.77, 38.6], to: [11.6, 1.37, 33.3], fov: 74, room: false, zone: 'room_hotel_0_starbucks' },
  cupG2: { from: [6.7, 1.75, 36.4], to: [12.6, 1.2, 37.2], fov: 74, room: false, zone: 'room_hotel_0_starbucks' },
  cupStair: { from: [11.2, 1.75, 37.6], to: [7.0, 2.7, 32.6], fov: 74, room: false, zone: 'room_hotel_0_starbucks' },
  cupU: { from: [9.1, 6.67, 39.2], to: [9.8, 7.22, 32.3], fov: 74, room: false, zone: 'room_hotel_1_starbucks_upper' },
  cupU2: { from: [10.2, 6.7, 32.9], to: [9.4, 6.4, 39.6], fov: 74, room: false, zone: 'room_hotel_1_starbucks_upper' },
  cupPlanG: { from: [9.8, 22.0, 35.41], to: [9.8, 0.2, 35.4], fov: 30, cut: 3.0, zone: 'room_hotel_0_starbucks' },
  cupPlanU: { from: [9.8, 26.0, 35.41], to: [9.8, 5.0, 35.4], fov: 30, cut: 7.4, zone: 'room_hotel_1_starbucks_upper' },
  cupExt: { from: [13.3, 3.4, 52.9], to: [9.8, 6.4, 35.4], fov: 50, room: false },
  // And the whole room from above, cut at the level rail's section.
  plan: { from: [-3.60, 26.00, 29.60], to: [-3.60, 0.20, 29.55], fov: 48, cut: 3.05 },
}

/** Builds the lifts (with the basements) and, for a number, sends the north car there and opens it. */
function lifts(v: View) {
  const b = model.basement
  if (!v.lifts || !b) return
  b.build()
  b.show('walk')
  if (typeof v.lifts === 'number') {
    const lift = b.lifts[v.lifts > 4 ? 0 : 1]
    ;(lift.carButton(String(v.lifts))!.userData.press as () => void)()
    const goal = (lift.levels.find((l) => l.name === String(v.lifts))?.y ?? 15.65) - 0.05
    for (let i = 0; i < 2000 && (lift.y < goal || lift.busy); i++) {
      lift.tick(0.05, null)
      if (lift.y > goal && !lift.busy) break
      // Stop once the doors stand fully open at the top.
      if (lift.y > goal && i > 0 && (lift as unknown as { door: number }).door >= 1) break
    }
  }
}

/** Presses a button by its node name and runs the lifts on for `secs`. */
function press(v: View) {
  if (!v.press) return
  const [name, secs] = v.press
  const node = model.root.getObjectByName(name)
  ;(node?.userData.press as (() => void) | undefined)?.()
  for (let t = 0; t < secs; t += 0.05) model.lifts?.tick(0.05, null)
}

function aim(v: View) {
  lifts(v)
  press(v)
  cam.fov = v.fov ?? 70
  cam.position.set(...v.from)
  cam.lookAt(new Vector3(...v.to))
  cam.updateProjectionMatrix()
  renderer.clippingPlanes = v.cut !== undefined ? [new Plane(new Vector3(0, -1, 0), v.cut)] : v.room === false || v.lifts ? [] : roomPlanes
  // The viewer lights the lobby's own lamps only with the lobby open (or walked into); from
  // outside it lights the exterior's.
  model.setZone?.(v.zone ?? (v.room === false ? 'exterior' : 'amenity_entrance'))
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
w.stats = () => ({ ms: Math.round(ms), msFirst: Math.round(msFirst), first: firstFloor?.stats, msCup: Math.round(msCup), cup: cupFit?.stats, views: Object.keys(VIEWS) })
w.tick = (secs: number) => { for (let t = 0; t < secs; t += 1 / 30) firstFloor?.tick(1 / 30) }

/**
 * Plays a first-floor piece before the shot: `#view&play=<info name part>:<choice>:<secs>` runs
 * the action on the card of the first info volume whose name holds the part, with that choice,
 * then steps the floor's animator for `secs` (a break at the billiards table, an arcade game).
 */
function play(hash: string) {
  const m = /&play=([^:]+):([^:]*):([\d.]+)/.exec(decodeURIComponent(hash))
  if (!m || !firstFloor) return
  let card: { action?: { run: (c: string | null) => string } } | undefined
  firstFloor.group.traverse((o) => {
    if (!card && o.name.startsWith('info_') && o.name.includes(m[1])) card = o.userData.info
  })
  console.log('play', m[1], card?.action?.run(m[2] || null))
  ;(w.tick as (s: number) => void)(Number(m[3]))
}

/**
 * A walk through the cup's café, `#cupWalk`: the real walker and collider, steered from waypoint
 * to waypoint, from inside the doors up the stair, round the lounge and back down. The title
 * reports each leg: reached or where it stuck, and the height it stood at.
 */
function walkCup() {
  if (!location.hash.includes('cupWalk')) return
  prepareRaycast(model.root)
  const collider = new Collider(model.root)
  const CX = 9.8
  const CZ = 35.4
  const P = (a: number, r: number): [number, number] => [CX + r * Math.sin(a), CZ + r * Math.cos(a)]
  const up: [number, number][] = [P(0, 2.4), [CX, CZ], P(3.55, 2.35), P(3.6, 3.8)]
  for (let a = 3.8; a < 5.95; a += 0.12) up.push(P(a, 3.85))
  const lounge: [number, number][] = [P(6.05, 3.5), P(0.0, 2.3), [11.4, 37.2], [11.9, 34.6], [9.95, 34.6], [12.17, 33.0], P(1.75, 3.0), P(0.0, 2.3), P(6.1, 3.3)]
  const down: [number, number][] = []
  for (let a = 5.95; a > 3.75; a -= 0.12) down.push(P(a, 3.85))
  down.push(P(3.6, 3.7), P(3.5, 2.3), [CX, CZ], P(0, 3.0))
  const route = [...up, ...lounge, ...down]
  const start = route[0]
  const walker = new Walker(collider, new Vector3(start[0], 0.6, start[1]), 0, { x0: -60, x1: 60, z0: -60, z1: 80 })
  const log: string[] = []
  let maxY = 0
  for (let i = 1; i < route.length; i++) {
    const [tx, tz] = route[i]
    let t = 0
    let best = Infinity
    let stale = 0
    for (; t < 20; t += 1 / 60) {
      const dx = tx - walker.position.x
      const dz = tz - walker.position.z
      const d = Math.hypot(dx, dz)
      if (d < 0.2) break
      if (d < best - 0.01) { best = d; stale = 0 } else if ((stale += 1 / 60) > 2.5) break
      walker.yaw = Math.atan2(-dx, -dz)
      walker.step(1 / 60, 0, 1, false)
      maxY = Math.max(maxY, walker.position.y)
    }
    const d = Math.hypot(tx - walker.position.x, tz - walker.position.z)
    if (d >= 0.2) log.push(`STUCK leg ${i} → (${tx.toFixed(2)}, ${tz.toFixed(2)}) at (${walker.position.x.toFixed(2)}, ${walker.position.y.toFixed(2)}, ${walker.position.z.toFixed(2)}) d=${d.toFixed(2)}`)
    if (i === up.length - 1 || i === up.length + lounge.length - 1 || i === route.length - 1) log.push(`leg ${i} y=${walker.position.y.toFixed(2)}`)
  }
  document.title = `WALK ${log.length ? log.join(' | ') : 'ok'} | maxY ${maxY.toFixed(2)}`
  console.log(document.title)
}

/** `#cupPoke`: works every operable part of the café once, then runs its machines on. */
function pokeCup() {
  if (!location.hash.includes('cupPoke') || !cupFit) return
  const n: Record<string, number> = { info: 0, action: 0, toggle: 0, press: 0, door: 0, drawer: 0, autoleaf: 0 }
  const errors: string[] = []
  let message = ''
  const order: import('three').Object3D[] = []
  cupFit.group.traverse((o) => {
    try {
      const u = o.userData
      if (o.name.startsWith('info_')) {
        n.info++
        if (u.info?.action) {
          n.action++
          const out = u.info.action.run(u.info.choices?.options?.[0] ?? null)
          if (o.name.includes('_order_')) message = out
        }
      } else if (o.name.startsWith('switch_') && u.toggle) { n.toggle++; u.on = !u.on; u.toggle(u.on) }
      else if (o.name.startsWith('button_') && u.press) { n.press++; u.press() }
      else if (o.name.startsWith('door_')) n.door++
      else if (o.name.startsWith('drawer_')) n.drawer++
      else if (o.name.startsWith('autoleaf_')) n.autoleaf++
      if (o.name.startsWith('live_sbux_order')) order.push(o)
    } catch (e) { errors.push(`${o.name}: ${(e as Error).message}`) }
  })
  const before = order.map((o) => o.visible).join()
  for (let t = 0; t < 12; t += 1 / 30) cafeTick(1 / 30)
  document.title = `POKE ${JSON.stringify(n)} errors=${errors.length} ${errors.slice(0, 3).join(' ; ')} | order visible ${before} → ${order.map((o) => o.visible).join()} | ${message}`
}

const wanted = location.hash.replace('#', '').replace('-dusk', '').split('&')[0]
play(location.hash)
walkCup()
pokeCup()
aim(VIEWS[wanted] ?? VIEWS.entry)
renderer.render(scene, cam)
addEventListener('hashchange', () => {
  aim(VIEWS[location.hash.replace('#', '').replace('-dusk', '')] ?? VIEWS.entry)
  renderer.render(scene, cam)
})
