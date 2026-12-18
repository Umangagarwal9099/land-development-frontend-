import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { GOLD } from '../../../../../lib/palette'
import { Basement, openingsOf } from '../basement'
import { rideableLifts } from '../basement/rideable'
import { Decals } from '../basement/build'
import { basementMaterials } from '../basement/materials'
import { Kit } from '../kit'
import { LightPool, Lighting, type FurnishedModel, type LiftHost, type WalkArea } from '../shared'
import { rng } from '../textures'
import { LIFT_CAR, LIFT_DOORS, LIFTS as PASSENGER_LIFT_AREA } from './ground/plan'
import { Contact } from '../kalakalMall/contact'
import { Planting } from '../kalakalMall/foliage'
import { HOSPITAL_BASEMENT } from './basement'
import { buildBuilding } from './building'
import { hospitalMaterials } from './materials'
import { CANOPY, DRIVE, ER, GARDEN, GL, LANE, MAIN, PARK, PLAN_CENTRE_Z, PLOT, RAMP, STOREYS, TOWER, WALK, YARD } from './plan'
import { buildShell } from './shell'
import { buildBlocking } from './blocking'
import { buildGroundFloor, GROUND_LEVEL, ROOM_PREFIX, type GroundFloor } from './ground'
import { buildFirstFloor, FIRST_LEVEL, ROOM_PREFIX as FIRST_ROOM_PREFIX, type FirstFloor } from './first'
import { buildSecondFloor, SECOND_LEVEL, ROOM_PREFIX as SECOND_ROOM_PREFIX, type SecondFloor } from './second'
import { buildThirdFloor, THIRD_LEVEL, ROOM_PREFIX as THIRD_ROOM_PREFIX, type ThirdFloor } from './third'
import { whenIdle } from '../../../../../lib/idle'
import { prepareRaycastGradually } from '../optimize'
import { buildContext, buildSite, SITE } from './site'

export { SITE }

const SCHOOL_LIFT_ACCESS = {
  rect: PASSENGER_LIFT_AREA,
  face: '-z' as const,
}

/*
 * Terranova International School on commercial Plot A-03, in the building first modelled as a
 * hospital from the client's reference: B2 + G + 3 in ivory cladding and neutral grey glass. From
 * the road: an ivory tower of punched windows in charcoal box surrounds over the junior school's
 * entrance, a lower glazed link, the main block's curtain wall in a deep ivory frame with the
 * crest and name in brass on navy across its top, the timber-framed main entrance and the
 * porte-cochère over the drop-off with the name board on it, and the end of the north wing in
 * ivory bands and ribbon glazing with the student drop-off bay at its foot. It stands on the
 * 125′ × 294′6″ east-facing corner plot with the garden and flag poles in front, the drive down
 * the south side and the basement ramp, parking and utility yard behind. See plan.ts for how the
 * reference was fitted (its names are the hospital's still).
 *
 * Inside, in the property view, the shell (shell.ts) preserves the floor slabs, cores and
 * structure. All four school floors are furnished and walkable to the approved space plan.
 * Interiors build when the browser falls idle or the selected floor or room is first requested.
 */

type Zone = [x0: number, x1: number, z0: number, z1: number]

/** Tappable areas, in site coordinates. */
const HOTSPOTS: Record<string, { y: number; height: number; zones: Zone[] }> = {
  amenity_entrance: { y: GL, height: 4.5, zones: [[CANOPY.x0, CANOPY.x1, MAIN.lobby, LANE.z1]] },
  amenity_emergency: { y: 0.03, height: 3.6, zones: [[ER.x0, ER.x1, ER.z0, ER.z1]] },
  amenity_outpatient: { y: GL, height: 4, zones: [[TOWER.x0, TOWER.x1, TOWER.z1, LANE.z0]] },
  amenity_garden: { y: GL, height: 2.5, zones: [[GARDEN.x0, GARDEN.x1, LANE.z1 + 1.7, PLOT.z1 - 0.5]] },
  amenity_parking: { y: 0.03, height: 3, zones: [[DRIVE.x1, YARD.x0, PARK.z0, RAMP.z1]] },
  amenity_service: { y: GL, height: 3, zones: [[YARD.x0, YARD.x1, YARD.z0, YARD.z1]] },
}

/**
 * Builds the design. `context` adds the roads and neighbouring ground round the plot; the master
 * plan, which draws its own roads, builds it without them and with the garden trimmed to the
 * layout's road edge.
 */
export function buildKalakalHospital(context = true): FurnishedModel {
  const root = new Group()
  root.name = 'kalakal_hospital'
  const building = new Group()
  building.name = 'building'
  const site = new Group()
  site.name = 'outdoor'
  root.add(building, site)

  const lighting = new Lighting()
  const k = new Kit(root)
  const c = hospitalMaterials(k, lighting)
  const ctx = { k, c, lighting, onPlan: !context, plant: new Planting(c.plants), shade: new Contact(), openings: context ? openingsOf(HOSPITAL_BASEMENT) : undefined }

  buildBuilding(ctx, building)
  // The bare interior behind the façades (property view only).
  const shell = context ? buildShell(ctx, building) : undefined
  // Stage 1 of the interior: the space plan, each floor's shown only while it is chosen.
  const blocking = shell ? buildBlocking(k, shell.floors, [GROUND_LEVEL, FIRST_LEVEL, SECOND_LEVEL, THIRD_LEVEL]) : undefined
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
  let first: FirstFloor | undefined
  let second: SecondFloor | undefined
  let third: ThirdFloor | undefined
  let daylight = false
  const fitGround = () => {
    if (ground || !shell) return
    ground = buildGroundFloor(ctx, shell.floors[GROUND_LEVEL])
    for (const [name, mat] of ground.highlights) highlights.set(name, mat)
    for (const { zone, part } of ground.lamps) pool.adopt(zone, part)
    ground.setSky(c.env, daylight)
    prepareRaycastGradually(ground.group)
  }
  if (shell) whenIdle(fitGround)
  const fitFirst = () => {
    if (first || !shell) return
    first = buildFirstFloor(ctx, shell.floors[FIRST_LEVEL])
    for (const [name, mat] of first.highlights) highlights.set(name, mat)
    for (const { zone, part } of first.lamps) pool.adopt(zone, part)
    first.setSky(c.env, daylight)
    prepareRaycastGradually(first.group)
  }
  if (shell) whenIdle(fitFirst)
  const fitSecond = () => {
    if (second || !shell) return
    second = buildSecondFloor(ctx, shell.floors[SECOND_LEVEL])
    for (const [name, mat] of second.highlights) highlights.set(name, mat)
    for (const { zone, part } of second.lamps) pool.adopt(zone, part)
    second.setSky(c.env, daylight)
    prepareRaycastGradually(second.group)
  }
  if (shell) whenIdle(fitSecond)
  const fitThird = () => {
    if (third || !shell) return
    third = buildThirdFloor(ctx, shell.floors[THIRD_LEVEL])
    for (const [name, mat] of third.highlights) highlights.set(name, mat)
    for (const { zone, part } of third.lamps) pool.adopt(zone, part)
    third.setSky(c.env, daylight)
    prepareRaycastGradually(third.group)
  }
  if (shell) whenIdle(fitThird)
  // Two basement parking levels, built the first time a visitor goes below ground (not on the master plan).
  const basement = context ? new Basement(root, k, lighting, pool, HOSPITAL_BASEMENT, SITE, highlights) : undefined
  const passengerLifts = context && shell
    ? rideableLifts(
        { k, m: basementMaterials(k, lighting), spec: HOSPITAL_BASEMENT, lighting, shade: ctx.shade, decals: new Decals(), r: rng(4402) },
        building,
        SCHOOL_LIFT_ACCESS,
        LIFT_DOORS.map(({ x }) => ({
          x,
          z: LIFT_CAR.z,
          w: LIFT_CAR.w,
          d: LIFT_CAR.d,
          door: LIFT_CAR.door,
          plate: ['13 PERSONS', '1000 KG'] as [string, string],
        })),
        STOREYS.map(([y], level) => ({ level, y: y + 0.02, name: level === 0 ? 'G' : String(level) })).reverse(),
        (level) => shell.floors[level],
        50,
        shell.floors,
      )
    : undefined
  // The main block's lift shaft, kept clear through the car park, stands closed on both levels.
  if (basement && shell) basement.onBuild.push((at) => {
    for (const level of [-1, -2] as const) shell.basement(level, at(level))
  })
  // On foot from the road: up the entrance walk towards the main doors.
  const walk: WalkArea = {
    start: [(WALK.x0 + WALK.x1) / 2, GL, PLOT.z1 - 2.5],
    yaw: 0,
    bounds: { x0: PLOT.x0, x1: PLOT.x1, z0: PLOT.z0, z1: PLOT.z1 },
    zoneAt: (x, y, z) => {
      const below = basement?.zoneAt(y)
      return below && below !== 'exterior' ? below : (third?.zoneAt(x, y, z) ?? second?.zoneAt(x, y, z) ?? first?.zoneAt(x, y, z) ?? ground?.zoneAt(x, y, z) ?? 'exterior')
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
    for (const m of reflective) {
      m.envMap = day ? c.env.day : c.env.dusk
      m.envMapIntensity = day ? 0.9 : 0.45
    }
    // By day the curtain walls read as blue-grey glass; at dusk the lit floors show through.
    c.curtainGlass.opacity = day ? 0.84 : 0.62
    c.windowGlass.opacity = day ? 0.6 : 0.32
  }
  setSky(false)
  const zone = (z: string) => basement?.zone(z) ?? z
  return {
    root,
    highlights,
    walk,
    setDaylight: (day) => (lighting.set(day), setSky(day)),
    setZone: (z) => pool.setZone(zone(z)),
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
      if (v.walking || v.level === FIRST_LEVEL || v.room?.startsWith(FIRST_ROOM_PREFIX)) fitFirst()
      if (v.walking || v.level === SECOND_LEVEL || v.room?.startsWith(SECOND_ROOM_PREFIX)) fitSecond()
      if (v.walking || v.level === THIRD_LEVEL || v.room?.startsWith(THIRD_ROOM_PREFIX)) fitThird()
      blocking?.setView(v)
    },
    // For the render harness: build the ground floor now.
    ...(shell ? { fitGround: () => (fitGround(), ground) } : {}),
    ...(shell ? { fitFirst: () => (fitFirst(), first) } : {}),
    ...(shell ? { fitSecond: () => (fitSecond(), second) } : {}),
    ...(shell ? { fitThird: () => (fitThird(), third) } : {}),
  }
}
