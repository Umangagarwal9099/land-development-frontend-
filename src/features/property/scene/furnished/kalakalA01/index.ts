import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { GOLD } from '../../../../../lib/palette'
import { Basement, openingsOf } from '../basement'
import { rideableLifts } from '../basement/rideable'
import { Decals } from '../basement/build'
import { basementMaterials } from '../basement/materials'
import { Kit } from '../kit'
import { LightPool, Lighting, type FurnishedModel, type LiftHost, type WalkArea } from '../shared'
import { Contact } from '../kalakalMall/contact'
import { Planting } from '../kalakalMall/foliage'
import { A01_BASEMENT } from './basement'
import { buildBuilding } from './building'
import { a01Materials } from './materials'
import { buildA01Planning } from './planning'
import { buildGroundFloor, GROUND_LEVEL, ROOM_PREFIX, type GroundFloor } from './ground'
import { buildFirstFloor, FIRST_LEVEL, ROOM_PREFIX as FIRST_PREFIX, type FirstFloor } from './first'
import { buildSecondFloor, SECOND_LEVEL, SECOND_PREFIX, type SecondFloor } from './second'
import { buildThirdFloor, THIRD_LEVEL, THIRD_PREFIX, type ThirdFloor } from './third'
import { buildFourthFloor, FOURTH_LEVEL, FOURTH_PREFIX, type FourthFloor } from './fourth'
import { whenIdle } from '../../../../../lib/idle'
import { prepareRaycastGradually } from '../optimize'
import { BLOCK, COURT_REAR, DRIVE, DRUM, EXIT, GL, LAWNS, LIFT, MEET_X, PLAN_CENTRE_Z, PLOT, PORTALS, RETURN } from './plan'
import { buildContext, buildSite, SITE } from './site'
import { rng } from '../textures'
import { FL as GROUND_FL, LIFTS as OFFICE_LIFTS, XG, XN, ZF, ZR1, WT as GROUND_WALL } from './ground/plan'
import { LEVELS as OFFICE_LEVELS } from './first/plan'

export { SITE }

const OFFICE_LIFT_ACCESS = {
  rect: { x0: XG, x1: XN, z0: ZR1, z1: ZF },
  face: '+z' as const,
}

/*
 * Terranova Square on commercial Plot A-01: an exterior model of the client's reference design, a
 * proposed G+4 commercial plan on Plot A-01. The existing exterior, glazed helical-ramp drum,
 * stair tower, lift core, plot and vehicle circulation are retained. One additional upper level
 * and interior planning zones are conceptual pending structural, access and life-safety review.
 */

type Zone = [x0: number, x1: number, z0: number, z1: number]

/** Tappable outdoor areas, in site coordinates. */
const HOTSPOTS: Record<string, { y: number; height: number; zones: Zone[] }> = {
  amenity_entrance: { y: GL, height: 5, zones: [[DRUM.x - 3, DRUM.x + 3, DRUM.z + DRUM.r - 0.6, DRUM.z + DRUM.r + 3]] },
  amenity_shops: { y: GL, height: 4.5, zones: [[MEET_X.north + RETURN, LIFT.x0, BLOCK.z1, BLOCK.z1 + 4]] },
  amenity_forecourt: { y: GL, height: 2.5, zones: [[LAWNS[0].x0, LAWNS[1].x1, LAWNS[1].z0, PLOT.z1 - 0.5]] },
  amenity_parking: {
    y: 0.03,
    height: 3.2,
    zones: [
      [DRIVE.x0 + 0.3, BLOCK.x0, PORTALS[0].z0 - 1, PORTALS[1].z1 + 1],
      [EXIT.x0, EXIT.x1, BLOCK.z0, BLOCK.z1],
    ],
  },
  amenity_service: { y: 0.03, height: 3, zones: [[BLOCK.x0, PLOT.x1 - 0.3, PLOT.z0 + 0.3, COURT_REAR.z1]] },
}

/**
 * Builds the design. `context` adds the roads and neighbouring ground round the plot; the master
 * plan, which draws its own roads, builds it without them and with the forecourt trimmed to the
 * layout's road edge.
 */
export function buildKalakalA01(context = true): FurnishedModel {
  const root = new Group()
  root.name = 'kalakal_a01'
  const building = new Group()
  building.name = 'building'
  const site = new Group()
  site.name = 'outdoor'
  root.add(building, site)

  const lighting = new Lighting()
  const k = new Kit(root)
  const c = a01Materials(k, lighting)
  const ctx = { k, c, lighting, onPlan: !context, plant: new Planting(c.plants), shade: new Contact(), openings: context ? openingsOf(A01_BASEMENT) : undefined }

  buildBuilding(ctx, building)
  // In the property view the ground to fourth floors are fitted out (ground/, first/ … fourth/) in place of their planning zones.
  const floors = buildA01Planning(building, context ? [GROUND_LEVEL, FIRST_LEVEL, SECOND_LEVEL, THIRD_LEVEL, FOURTH_LEVEL] : [])
  buildSite(ctx, site)
  if (context) buildContext(ctx, site)
  else root.position.z = -PLAN_CENTRE_Z
  ctx.plant.build(site)
  ctx.shade.build(k, site)

  const highlights = new Map<string, MeshBasicMaterial>()
  for (const [name, { y, height, zones }] of Object.entries(HOTSPOTS)) {
    const g = new Group()
    g.name = name
    g.userData.height = height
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

  const pool = new LightPool(root, (l) => (l.userData.zone as string | undefined) ?? 'exterior', 6)
  // The ground floor's fit-out (ground/), built when the browser next falls idle or when wanted.
  let ground: GroundFloor | undefined
  let daylight = false
  const fitGround = () => {
    if (ground || !context) return
    ground = buildGroundFloor(ctx, floors.get(GROUND_LEVEL)!)
    for (const [name, mat] of ground.highlights) highlights.set(name, mat)
    for (const { zone, part } of ground.lamps) pool.adopt(zone, part)
    ground.link(pool)
    ground.setSky(c.env, daylight)
    prepareRaycastGradually(ground.group)
  }
  // The first floor's fit-out (first/), the same way, after the ground floor.
  let first: FirstFloor | undefined
  const fitFirst = () => {
    if (first || !context) return
    first = buildFirstFloor(ctx, floors.get(FIRST_LEVEL)!)
    for (const [name, mat] of first.highlights) highlights.set(name, mat)
    for (const { zone, part } of first.lamps) pool.adopt(zone, part)
    first.link(pool)
    first.setSky(c.env, daylight)
    prepareRaycastGradually(first.group)
  }
  // The second floor's (second/), after the first.
  let second: SecondFloor | undefined
  const fitSecond = () => {
    if (second || !context) return
    second = buildSecondFloor(ctx, floors.get(SECOND_LEVEL)!)
    for (const [name, mat] of second.highlights) highlights.set(name, mat)
    for (const { zone, part } of second.lamps) pool.adopt(zone, part)
    second.link(pool)
    second.setSky(c.env, daylight)
    prepareRaycastGradually(second.group)
  }
  // The third floor's (third/), the company floor, after the second.
  let third: ThirdFloor | undefined
  const fitThird = () => {
    if (third || !context) return
    third = buildThirdFloor(ctx, floors.get(THIRD_LEVEL)!)
    for (const [name, mat] of third.highlights) highlights.set(name, mat)
    for (const { zone, part } of third.lamps) pool.adopt(zone, part)
    third.link(pool)
    third.setSky(c.env, daylight)
    prepareRaycastGradually(third.group)
  }
  // The fourth floor's (fourth/), the food hall, after the third.
  let fourth: FourthFloor | undefined
  const fitFourth = () => {
    if (fourth || !context) return
    fourth = buildFourthFloor(ctx, floors.get(FOURTH_LEVEL)!)
    for (const [name, mat] of fourth.highlights) highlights.set(name, mat)
    for (const { zone, part } of fourth.lamps) pool.adopt(zone, part)
    fourth.link(pool)
    fourth.setSky(c.env, daylight)
    prepareRaycastGradually(fourth.group)
  }
  if (context) whenIdle(() => (fitGround(), whenIdle(() => (fitFirst(), whenIdle(() => (fitSecond(), whenIdle(() => (fitThird(), whenIdle(fitFourth)))))))))
  // Two basement parking levels, built the first time a visitor goes below ground (not on the master plan).
  const basement = context ? new Basement(root, k, lighting, pool, A01_BASEMENT, SITE, highlights) : undefined
  const passengerLifts = context
    ? rideableLifts(
        { k, m: basementMaterials(k, lighting), spec: A01_BASEMENT, lighting, shade: ctx.shade, decals: new Decals(), r: rng(1402) },
        building,
        OFFICE_LIFT_ACCESS,
        OFFICE_LIFTS.map(({ x }) => ({
          x,
          z: ZF - GROUND_WALL / 2 - 0.04 - 1.45 / 2,
          w: 1.6,
          d: 1.45,
          door: '+z' as const,
          plate: ['13 PERSONS', '1000 KG'] as [string, string],
        })),
        [
          { level: 4, y: OFFICE_LEVELS[4].fl, name: '4' },
          { level: 3, y: OFFICE_LEVELS[3].fl, name: '3' },
          { level: 2, y: OFFICE_LEVELS[2].fl, name: '2' },
          { level: 1, y: OFFICE_LEVELS[1].fl, name: '1' },
          { level: 0, y: GROUND_FL, name: 'G' },
        ],
        (level) => floors.get(level)!,
        40,
        [...floors.values()],
      )
    : undefined
  // On foot from the road: up the entrance walk towards the drum's doors.
  const walk: WalkArea = {
    start: [DRUM.x, GL, PLOT.z1 - 2.5],
    yaw: 0,
    bounds: { ...PLOT },
    zoneAt: (x, y, z) => {
      const below = basement?.zoneAt(y)
      return below && below !== 'exterior' ? below : (ground?.zoneAt(x, y, z) ?? first?.zoneAt(x, y, z) ?? second?.zoneAt(x, y, z) ?? third?.zoneAt(x, y, z) ?? fourth?.zoneAt(x, y, z) ?? 'exterior')
    },
  }
  // Glass, metal and stone reflect the design's own sky (see kalakalMall/surfaces.ts).
  const reflective: MeshStandardMaterial[] = []
  root.traverse((o) => {
    const mats = (o as Mesh).material
    if (!mats) return
    for (const m of Array.isArray(mats) ? mats : [mats]) if (m instanceof MeshStandardMaterial && !reflective.includes(m)) reflective.push(m)
  })
  const setSky = (day: boolean) => {
    daylight = day
    ground?.setSky(c.env, day)
    first?.setSky(c.env, day)
    second?.setSky(c.env, day)
    third?.setSky(c.env, day)
    fourth?.setSky(c.env, day)
    for (const m of reflective) {
      m.envMap = day ? c.env.day : c.env.dusk
      m.envMapIntensity = day ? 0.9 : 0.45
    }
    c.shopGlass.opacity = day ? 0.58 : 0.3
  }
  setSky(false)
  return {
    root,
    highlights,
    walk,
    setDaylight: (day) => (lighting.set(day), setSky(day)),
    setZone: (z) => pool.setZone(basement?.zone(z) ?? z),
    syncLights: () => pool.sync(),
    basement,
    lifts: passengerLifts
      ? ({
          tick: (dt, walker) => {
            const basementBusy = basement?.tick(dt, walker) ?? false
            return passengerLifts.tick(dt, walker) || basementBusy
          },
          liftNear: (p) => passengerLifts.liftNear(p) ?? basement?.liftNear(p) ?? null,
        } satisfies LiftHost)
      : undefined,
    setView: (v) => {
      // The ground floor's rooms are built the moment they are wanted (a walk, its level, a room on it).
      if (v.walking || v.level === GROUND_LEVEL || v.room?.startsWith(ROOM_PREFIX)) fitGround()
      if (v.walking || v.level === FIRST_LEVEL || v.room?.startsWith(FIRST_PREFIX)) fitFirst()
      if (v.walking || v.level === SECOND_LEVEL || v.room?.startsWith(SECOND_PREFIX)) fitSecond()
      if (v.walking || v.level === THIRD_LEVEL || v.room?.startsWith(THIRD_PREFIX)) fitThird()
      if (v.walking || v.level === FOURTH_LEVEL || v.room?.startsWith(FOURTH_PREFIX)) fitFourth()
    },
    // For the render harness: build the ground floor now.
    ...(context ? { fitGround: () => (fitGround(), ground), fitFirst: () => (fitFirst(), first), fitSecond: () => (fitSecond(), second), fitThird: () => (fitThird(), third), fitFourth: () => (fitFourth(), fourth) } : {}),
  }
}
