import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Vector3 } from 'three'
import { GOLD } from '../../../../../lib/palette'
import { Basement, openingsOf } from '../basement'
import { Kit } from '../kit'
import { LightPool, Lighting, type FurnishedModel, type LiftHost, type WalkArea } from '../shared'
import { Contact } from '../kalakalMall/contact'
import { Planting } from '../kalakalMall/foliage'
import { HOTEL_BASEMENT } from './basement'
import type { HotelCtx } from './ctx'
import { terranovaMaterials } from './finishes'
import { CUP, CUP_FLOOR, DECK, DRIVE, FORECOURT, GL, LOBBY, MAIN, PLAN_CENTRE_Z, PLOT, RAMP, SERVICE, canopyFrontZ } from './plan'
import { buildPodium } from './podium'
import { buildContext, buildSite, SITE } from './site'
import { buildStarbucks } from './starbucks'
import { buildCupInterior, CUP_ZONE_1, CUP_ZONE_G, type CupInterior } from './cup'
import { cafeTick } from '../kalakalMall/interior/shops/cafe'
import { buildBackBlock } from './annex'
import { buildBlocking } from './blocking'
import { buildLiftOverrun } from './liftOverrun'
import { buildGrandLobby, ENTRY_VIEW as LOBBY_VIEW, LOBBY_ZONE } from './lobby'
import { buildGroundFloor } from './ground'
import { buildFirstFloor, FIRST_LEVEL, type FirstFloor } from './first'
import { buildUpperFloors, type UpperFloors } from './service'
import { whenIdle } from '../../../../../lib/idle'
import { bumpOpenables } from '../../openables'
import { prepareRaycastGradually } from '../optimize'
import { B as LOUNGE_BAY, H as LOBBY_HALL } from './lobby/plan'
import type { DeluxeRooms } from './rooms'

export { SITE }

/*
 * Terranova Hotel on commercial Plot A-04: an exterior model of the client's two references. The
 * podium of curved glass under a rising silver band, with the drum and its blade over the south
 * block and the deep LED-edged canopy over the drop-off; four floors behind the drum, glazed and
 * banded like it (the towers of reference 1 were taken off); and Starbucks' giant coffee
 * cup set into the main block at the north end of the front. Parking is in two basements reached
 * by a covered ramp down the south side; behind the hotel, only the pool deck. See plan.ts for how
 * the references were fitted to the 124′3″ × 340′7″ east-facing plot.
 *
 * Inside it, the Phase 1 space plan (program.ts, blocking.ts): the floor-wise division into
 * functional zones, built as floor plates, blocking partitions and a lettered plan drawing a
 * level. It is shown only while a floor is chosen on the viewer's level rail, so the exterior
 * reads exactly as it did before.
 *
 * And the fitted interiors: the guest rooms (rooms/), which go up when their floor is first
 * looked at, and the Grand Lobby (lobby/), which cannot wait for that — it stands behind a
 * storefront of clear glass — and so is built with the model.
 */

type Zone = [x0: number, x1: number, z0: number, z1: number]

/** Tappable areas, in site coordinates; `eye` composes the view one of them opens on. */
const HOTSPOTS: Record<string, { y: number; height: number; zones: Zone[]; eye?: { from: number[]; to: number[] } }> = {
  // The entrance takes the drop-off under the canopy and, behind the storefront, the whole of the
  // fitted Grand Lobby: the hall, and the lounge and bar under the drum (lobby/).
  amenity_entrance: {
    y: GL,
    height: 7.7,
    eye: { from: LOBBY_VIEW.from, to: LOBBY_VIEW.to },
    zones: [
      [LOBBY.x0 - 4, LOBBY.x1, MAIN.front, canopyFrontZ(-2.5) - 0.5],
      [LOBBY_HALL.south, LOBBY_HALL.north, LOBBY_HALL.back, LOBBY_HALL.front],
      [LOUNGE_BAY.south, LOUNGE_BAY.north, LOUNGE_BAY.back, LOUNGE_BAY.front],
    ],
  },
  // The cup from the forecourt; its two floors inside are hotspots of their own (cup/).
  amenity_starbucks: { y: GL, height: 13.6, eye: { from: [CUP.x + 3.5, GL + 3.2, CUP.z + 17.5], to: [CUP.x, GL + 6.2, CUP.z] }, zones: [[CUP.x - 3.2, CUP.x + 3.2, CUP.z + 4.9, CUP.z + 6.6]] },
  amenity_pool: { y: GL, height: 3, zones: [[DECK.x0, DECK.x1, DECK.z0, DECK.z1]] },
  amenity_parking: { y: 0.03, height: 3.2, zones: [[DRIVE.x0, DRIVE.x1, RAMP.top - 22.9, FORECOURT.z0]] },
  amenity_service: { y: 0.03, height: 3, zones: [[SERVICE.x0, SERVICE.x1, DECK.z1, FORECOURT.z0]] },
}

/**
 * Builds the design. `context` adds the roads and neighbouring ground round the plot, and the
 * basements under it; the master plan, which draws its own roads, builds it without them and with
 * the forecourt trimmed to the layout's road edge.
 */
export function buildKalakalHotel(context = true): FurnishedModel {
  const root = new Group()
  root.name = 'kalakal_hotel'
  const building = new Group()
  building.name = 'building'
  const site = new Group()
  site.name = 'outdoor'
  root.add(building, site)

  const lighting = new Lighting()
  const k = new Kit(root)
  const c = terranovaMaterials(k, lighting)
  const ctx: HotelCtx = { k, c, lighting, onPlan: !context, plant: new Planting(c.plants), shade: new Contact(), openings: context ? openingsOf(HOTEL_BASEMENT) : undefined }

  buildPodium(ctx, building)
  buildBackBlock(ctx, building)
  buildStarbucks(ctx, building)
  // The guest lifts run on to the fourth floor; the north one's shaft is enclosed above the roof.
  buildLiftOverrun(ctx, building)
  // The fitted Grand Lobby, inside the shell the podium just built. Not on the master plan, which
  // never goes in and keeps the podium's stand-ins instead.
  const lobby = context ? buildGrandLobby(ctx, building) : undefined
  // And the ground floor behind it: the offices, washrooms, kitchen block, banquet store and the
  // Grand Ballroom, with the corridors that join them to the lobby (ground/). Built with the model
  // too, since a visitor walks into it from the lobby.
  const ground = context ? buildGroundFloor(ctx, building) : undefined
  // Hotspots: the outdoor areas below, and — added when they are built — the fitted deluxe rooms.
  const highlights = new Map<string, MeshBasicMaterial>()
  for (const [name, mat] of ground?.highlights ?? []) highlights.set(name, mat)
  /*
   * The space plan goes in the property view only; the master plan shows the hotel from outside.
   * Its fitted guest rooms are built later than the model, so when they appear they have to be
   * joined up to the two things the model set up at build time: the light pool takes each room's
   * lamps as a zone of its own, and the rooms take the sky the façades are reflecting.
   */
  let pool: LightPool | undefined
  const fitted: DeluxeRooms[] = []
  if (lobby) fitted.push(lobby)
  if (ground) fitted.push(ground)
  let daylight = false
  const blocking = context
    ? buildBlocking(ctx, building, highlights, (rooms) => {
        fitted.push(rooms)
        for (const { zone, part } of rooms.lamps) pool?.adopt(zone, part)
        rooms.setSky(c.env, daylight)
      })
    : undefined
  /*
   * The first floor's fit-out (first/): the gym, games room, kids' club, private dining, washrooms,
   * meeting rooms and spa. It is the cost of the ground floor again, and is only seen from inside,
   * so it goes up after the model — when the browser falls idle, or the moment its floor or one of
   * its rooms is chosen — and then joins the light pool and the sky as the guest rooms do.
   */
  let first: FirstFloor | undefined
  const fitFirst = () => {
    if (first || !context) return
    first = buildFirstFloor(ctx, building)
    for (const [name, mat] of first.highlights) highlights.set(name, mat)
    fitted.push(first)
    for (const { zone, part } of first.lamps) pool?.adopt(zone, part)
    first.setSky(c.env, daylight)
    prepareRaycastGradually(first.group)
    bumpOpenables()
  }
  if (context) whenIdle(fitFirst)
  /*
   * The second floor's service core, corridors and lounge, and the third level's sky wing, drum,
   * tower corridor, roof terrace and plant deck (service/): built as the first floor is.
   */
  let upper: UpperFloors | undefined
  let walking = false
  const fitUpper = () => {
    if (upper || !context) return
    upper = buildUpperFloors(ctx, building)
    for (const [name, mat] of upper.highlights) highlights.set(name, mat)
    fitted.push(upper)
    for (const { zone, part } of upper.lamps) pool?.adopt(zone, part)
    upper.setSky(c.env, daylight)
    upper.setWalking(walking)
    prepareRaycastGradually(upper.group)
    bumpOpenables()
  }
  if (context) whenIdle(fitUpper)
  /*
   * The Starbucks in the cup (cup/): the coffee bar and the lounge over it. Seen from outside only
   * through the glass, so built as the first floor is — when the browser falls idle, or the moment
   * a walk starts or one of its floors is chosen — and then joined to the light pool and the sky.
   */
  let cup: CupInterior | undefined
  const fitCup = () => {
    if (cup || !context) return
    cup = buildCupInterior(ctx, building)
    for (const [name, mat] of cup.highlights) highlights.set(name, mat)
    fitted.push(cup)
    for (const { zone, part } of cup.lamps) pool?.adopt(zone, part)
    // From either floor a little of the other's light is seen, through the stair's opening.
    pool?.link(CUP_ZONE_G, CUP_ZONE_1, new Vector3(CUP.x, CUP_FLOOR + 2, CUP.z), 2)
    pool?.link(CUP_ZONE_1, CUP_ZONE_G, new Vector3(CUP.x, GL + 2, CUP.z), 2)
    cup.setSky(c.env, daylight)
    prepareRaycastGradually(cup.group)
    bumpOpenables()
  }
  if (context) whenIdle(fitCup)
  buildSite(ctx, site)
  if (context) buildContext(ctx, site)
  else root.position.z = -PLAN_CENTRE_Z
  ctx.plant.build(site)
  ctx.shade.build(k, site)

  for (const [name, { y, height, zones, eye }] of Object.entries(HOTSPOTS)) {
    const g = new Group()
    g.name = name
    g.userData.height = height
    if (eye) g.userData.eye = eye
    const mat = new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false })
    for (const [x0, x1, z0, z1] of zones) {
      const s = new Mesh(new BoxGeometry(x1 - x0, 0.01, z1 - z0), mat)
      s.position.set((x0 + x1) / 2, y + 0.03, (z0 + z1) / 2)
      s.renderOrder = 2
      g.add(s)
    }
    site.add(g)
    highlights.set(name, mat)
  }

  // A lamp says which zone it belongs to; everything else in the model is the exterior's.
  pool = new LightPool(root, (l) => (l.userData.zone as string | undefined) ?? 'exterior', 6)
  // Two basement parking levels, built the first time a visitor goes below ground (not on the master plan).
  const basement = context ? new Basement(root, k, lighting, pool, HOTEL_BASEMENT, SITE, highlights) : undefined
  /** Whether a walker stands inside the fitted lobby (the hall, or the lounge and bar). */
  const inLobby = (x: number, y: number, z: number) =>
    !!lobby && y > GL - 1 && y < 9 &&
    ((x > LOBBY_HALL.south && x < LOBBY_HALL.north && z > LOBBY_HALL.back && z < LOBBY_HALL.front) ||
      (x > LOUNGE_BAY.south && x < LOUNGE_BAY.north && z > LOUNGE_BAY.back && z < LOUNGE_BAY.front))
  // On foot from the road: up the footpath and across the drive towards the canopy and the lobby.
  const walk: WalkArea = {
    start: [-1.0, GL, PLOT.z1 - 2.0],
    yaw: 0,
    bounds: { ...PLOT },
    // Walking into the lobby lights it: its lamps are a zone of the pool's, not the exterior's.
    // (The basements answer 'exterior' for anywhere above ground, so the lobby is asked after them.)
    zoneAt: (x, y, z) => {
      const zone = basement?.zoneAt(y) ?? 'exterior'
      if (zone !== 'exterior') return zone
      return inLobby(x, y, z) ? LOBBY_ZONE : (cup?.zoneAt(x, y, z) ?? ground?.zoneAt(x, y, z) ?? first?.zoneAt(x, y, z) ?? upper?.zoneAt(x, y, z) ?? 'exterior')
    },
  }
  // Glass, metal and stone reflect the design's own sky (see kalakalMall/surfaces.ts). The fitted
  // lobby's own finishes are left out of it: they are handed the sky by the lobby itself, each
  // keeping the strength of reflection it was given (a polished marble floor mirrors, plaster
  // hardly does), which this one-size setting would flatten.
  const own = new Set<MeshStandardMaterial>([...(lobby?.materials ?? []), ...(ground?.materials ?? [])])
  const reflective: MeshStandardMaterial[] = []
  root.traverse((o) => {
    const mats = (o as Mesh).material
    if (!mats) return
    for (const m of Array.isArray(mats) ? mats : [mats]) if (m instanceof MeshStandardMaterial && !own.has(m) && !reflective.includes(m)) reflective.push(m)
  })
  const clearGlass: MeshPhysicalMaterial[] = [c.glass]
  const setSky = (day: boolean) => {
    daylight = day
    for (const rooms of fitted) rooms.setSky(c.env, day)
    for (const m of reflective) {
      m.envMap = day ? c.env.day : c.env.dusk
      m.envMapIntensity = day ? 0.9 : 0.45
    }
    // By day the clear glass reads mostly as reflection; at dusk the lit rooms show through it.
    for (const m of clearGlass) m.opacity = day ? 0.55 : 0.3
    c.shopGlass.opacity = day ? 0.58 : 0.3
    // The curtain wall's black glass stays near-solid: by day a mirror of the sky, at dusk almost
    // unbroken, so the empty shell behind it never reads as rooms.
    c.darkGlass.opacity = day ? 0.93 : 0.88
    c.darkGlass.envMapIntensity = day ? 1.25 : 0.6
  }
  setSky(false)
  let clock = performance.now()
  // Core A's lifts are the basement's (B2 – 4); core B's, at the cross corridor's end, the ground
  // floor's (G – 4). The walk runs and rides them all alike.
  const coreB = ground?.lifts ?? []
  const lifts: LiftHost | undefined = basement && {
    tick: (dt, walker) => {
      let busy = basement.tick(dt, walker)
      const rider = walker ? { position: walker } : null
      let moved = false
      for (const lift of coreB) {
        lift.tick(dt, rider)
        moved ||= lift.busy
      }
      if (moved) root.updateMatrixWorld()
      busy ||= moved
      return busy
    },
    liftNear: (p) => basement.liftNear(p) ?? coreB.find((l) => l.reachable(p)) ?? null,
  }
  return {
    root,
    highlights,
    walk,
    setDaylight: (day) => (lighting.set(day), setSky(day)),
    setZone: (z) => pool.setZone(basement?.zone(z) ?? z),
    syncLights: () => pool.sync(),
    basement,
    lifts,
    // For the render harness: build the first floor now.
    ...(context ? { fitFirst: () => (fitFirst(), first), fitCup: () => (fitCup(), cup), fitUpper: () => (fitUpper(), upper) } : {}),
    setView: (v) => {
      // The first floor's rooms are built the moment they are wanted (a walk, its level, a room on it).
      if (v.walking || v.level === FIRST_LEVEL || v.room?.startsWith(`room_hotel_${FIRST_LEVEL}_`)) fitFirst()
      if (v.walking || v.room?.includes('starbucks')) fitCup()
      walking = !!v.walking
      if (v.walking || v.level === 2 || v.level === 3 || /^room_hotel_[23]_/.test(v.room ?? '')) fitUpper()
      upper?.setWalking(walking)
      blocking?.setView(v)
    },
    // The viewer drives `floor_*` groups itself (floors at or below the one chosen); the space
    // plan wants none of them on until a floor is chosen, so it re-asserts that each frame. The
    // first floor's machines and games run their animations here, only while one is moving.
    frame: blocking && (() => {
      const now = performance.now()
      const dt = Math.min(0.1, (now - clock) / 1000)
      clock = now
      // The café's machines (the mall's kit) run on their own clock.
      let moved = (first?.tick(dt) ?? false) || (cup ? cafeTick(dt) : false)
      // The guest rooms' running water (a whirlpool's jets, a shower, a tap).
      for (const rooms of fitted) moved = (rooms.tick?.(dt) ?? false) || moved
      return blocking.frame() || moved
    }),
  }
}
