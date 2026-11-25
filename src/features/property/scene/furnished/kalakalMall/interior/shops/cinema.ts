import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry, SphereGeometry, type Material, type Object3D } from 'three'
import type { EquipmentInfo } from '../../../../../../../store/info'
import { downlight } from '../architecture'
import { bx, clipped, partitions, wallOn, type FloorCtx } from '../shell'
import { ENV, VZ0, VZ1, XV1, ZSC1, type Front, type Rect, type Unit } from '../units'
import { plantedFicus, plantedPalm } from '../plants'
import { info } from './cafe'
import { ledChannel, neonRun, panel, resetPanels } from './gameArt'
import { COMBOS, FILMS, cinemaMaterials, marqueeArt, slateArt, stillArt, ticketArt, type CinemaMaterials, type Film } from './cinemaArt'
import {
  acousticBay, aisleLight, audiDoor, brassRings, counter, drinkCup, drinkTower, exitSign, litSign, loungeChair, loungeSofa, loungeTable,
  menuPanel, planterBox, popcornTub, popcornWarmer, posterBox, projectorHead, recliner, ropePost, scanPodium, seatTable, showtimesPanel,
  snackWarmer, standee, surroundSpeaker, screenWall, tableLamp, tillPoint, twinSofa, waveLight, type SeatStyle,
} from './cinemaGoods'
import { at, flat, lamp, lightSwitch, mesh, openShop, PI, type Shop } from './kit'

/*
 * TERRANOVA CINEMAS — the whole fourth-floor cinema, built into the open hall the shell leaves
 * (see ../units.ts, FloorPlan 4). It is planned the way a mall multiplex is planned, so that a
 * visitor never changes level between the mall floor and their seat:
 *
 *   the front     a black ribbed shopfront onto the rear gallery, facing the escalator landing:
 *                 the lit marquee, a row of poster screens, red neon round the portal
 *   the concourse 17 m of polished stone between the two houses and the atrium balustrade, with
 *                 the box office and its showtimes board, the candy bar, the poster lightboxes
 *                 and the ticket scanners at each auditorium door
 *   Audi 1        the Platinum house: 28 recliners on four stepped platforms, charcoal quilted
 *                 bays in brass reveals, brass ring lights, a 4.4 m scope screen
 *   Audi 2        the Emerald house: 24 recliners and four twin sofas round a centre aisle, a
 *                 patterned wall with preserved-moss bays and a terracotta ribbon of light
 *   the lobby     wrapping the atrium's north-east corner behind the east glass: the lounge, the
 *                 now-showing wall, the standees, the planting and the cinema's own washrooms
 *
 * Every auditorium door opens outwards onto the concourse, the exit signs run over them, and both
 * houses are entered beside the screen and climbed from there — so the whole cinema sits on one
 * level with no step between the mall floor and the back row.
 */

/* ---------- the plan, in the mall's frame (+x north, +z east, metres) ---------- */

/** The cinema's own face onto the rear gallery, and the hall's other boundaries. */
const SX = 0.6
const NX = ENV.x1
const WZ = ZSC1
const EZ = ENV.z1
/** The wall between the two houses. */
const MX = 9.1
/** The auditoria's screen wall, which is also the concourse's west side. */
const AZ = -7.8
/** The entrance opening, and the second way in from the front gallery. */
const DOOR_MAIN: [number, number] = [-7.6, -3.9]
const DOOR_GALLERY: [number, number] = [4.9, 7.3]
/** The cinema's washrooms, in the lobby north of the fire stair. */
const CWC: Rect = [13.5, NX, 3.7, 8.3]
const CWC_DOORS: [number, number][] = [[4.3, 5.4], [6.5, 7.6]]
/** Fire stair 2 stands inside the lobby: nothing of the cinema's may cross it. */
const FS2: Rect = [13.1, NX, -3.4, 3.5]

/** Row and platform geometry, as the trade sets them out. */
const ROWS = 4
const PITCH = 1.36
const RISE = 0.22
/** Clear depth from the screen wall to the back of the first row. */
const FRONT = 3.42
/** The going of each half-step in an aisle. */
const TREAD = 0.34

interface Block { x0: number; x1: number; n: number }

interface House {
  id: string
  name: string
  short: string
  /** Finished inner faces of the room. */
  x0: number
  x1: number
  /** z0 is the back wall, z1 the screen wall. */
  z0: number
  z1: number
  /** The two door openings in the screen wall, as spans along x. */
  doors: [number, number][]
  /** Which way each leaf is hung: +1 hinged at the opening's low-x edge. */
  blocks: Block[]
  aisles: [number, number][]
  /** The projected image. */
  imgW: number
  imgH: number
  /** The back row is twin sofas rather than single recliners. */
  sofaBack: boolean
  films: Film[]
  seats: number
}

const HOUSE1: House = {
  id: 'AUDI1', name: 'Audi 1 · Platinum', short: 'AUDI 1',
  x0: 0.8, x1: 8.9, z0: -15.8, z1: -8.0,
  doors: [[0.95, 2.15], [7.55, 8.75]],
  blocks: [{ x0: 1.65, x1: 8.05, n: 7 }],
  aisles: [[0.8, 1.65], [8.05, 8.9]],
  imgW: 4.4, imgH: 1.84, sofaBack: false, films: FILMS.slice(0, 3), seats: 28,
}

const HOUSE2: House = {
  id: 'AUDI2', name: 'Audi 2 · Emerald', short: 'AUDI 2',
  x0: 9.3, x1: 17.86, z0: -15.8, z1: -8.0,
  doors: [[9.45, 10.65], [16.5, 17.7]],
  blocks: [{ x0: 9.7, x1: 13.02, n: 4 }, { x0: 14.14, x1: 17.46, n: 4 }],
  aisles: [[13.02, 14.14]],
  imgW: 4.8, imgH: 2.01, sofaBack: true, films: FILMS.slice(3), seats: 32,
}

/** The back of row `i`, measured from the screen wall. */
const rowBack = (h: House, i: number) => h.z1 - FRONT - i * PITCH
/** Where the seats of a block sit along it. */
const seatX = (b: Block, j: number) => b.x0 + ((b.x1 - b.x0) * (j + 0.5)) / b.n
const seatW = (b: Block) => (b.x1 - b.x0) / b.n - 0.035

/* ---------- the ticket, and what can be tapped ---------- */

const wallet = { tickets: [] as string[] }
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const ROW_LETTERS = ['A', 'B', 'C', 'D']

const note = (title: string, kind: string, body: string, specs: string[], extra: Partial<EquipmentInfo> = {}): Omit<EquipmentInfo, 'place'> => ({ title, kind, body, specs, ...extra })

function bookingCard(house: House, price: number): Omit<EquipmentInfo, 'place'> {
  const options = house.films.flatMap((f) => f.times.map((t) => `${f.title} · ${t}`))
  return {
    title: 'Box Office',
    kind: `Tickets · ${house.short} and the other house`,
    body: `Advance booking and walk-up sales for both houses. Recliners are ${rupees(price)} a seat on weekdays and ${rupees(Math.round(price * 1.4))} at the weekend; the twin sofas in Audi 2's back row are sold as a pair.`,
    specs: [
      'Audi 1 · Platinum · 28 recliners + 2 wheelchair spaces',
      'Audi 2 · Emerald · 24 recliners, 4 twin sofas + 2 wheelchair spaces',
      '4K laser projection, Dolby Atmos, acoustically transparent screens',
      'Doors open 20 minutes before the show; latecomers are seated at the front',
      'Tickets scanned at the podium beside each auditorium door',
    ],
    choices: { label: 'Choose a show', options },
    action: {
      label: `Book · ${rupees(price)}`,
      run: (pick) => {
        if (!pick) return 'Choose a show first.'
        const row = ROW_LETTERS[Math.floor(Math.random() * ROWS)]
        const num = 1 + Math.floor(Math.random() * 6)
        const seat = `${row}${num}–${row}${num + 1}`
        wallet.tickets.push(`${pick} · ${seat}`)
        return `Booked: ${pick}. Seats ${seat}, ${house.short}. ${rupees(price * 2)} paid for two. Scan the ticket at the podium by the door — the house lights go down ten minutes after the advertised time.`
      },
    },
  }
}

function concessionCard(): Omit<EquipmentInfo, 'place'> {
  return {
    title: 'Popcorn & Concessions',
    kind: 'Candy bar · Terranova Cinemas',
    body: 'Hot popcorn from the kettle, nachos, cold drinks and coffee, carried into either house. Combos are cheaper than the parts.',
    specs: COMBOS.map(([n, p]) => `${n} · ${rupees(p)}`),
    choices: { label: 'Order', options: COMBOS.map(([n]) => n) },
    action: {
      label: 'Pay',
      run: (pick) => {
        const found = COMBOS.find(([n]) => n === pick)
        if (!found) return 'Choose something from the board.'
        return `${found[0]} · ${rupees(found[1])}. Ready at the end of the counter — the popcorn is kettle-fresh, so mind the tub.`
      },
    },
  }
}

/* ---------- the build ---------- */

export function buildCinema(e: FloorCtx) {
  const hall = e.plan.hall!
  resetPanels()
  wallet.tickets.length = 0
  const u: Unit = { id: hall.id, name: hall.name, use: '', kind: 'shop', rects: hall.rects, fronts: hall.doors }
  const s = openShop(e, u)
  const cm = cinemaMaterials(e)
  const TOP = e.soffit - s.y
  shellWalls(s, cm, TOP)
  foyerFloors(s, cm)
  foyerCeilings(s, cm, TOP)
  entranceFront(s, cm)
  concourse(s, cm)
  lobby(s, cm, TOP)
  auditorium(s, cm, HOUSE1, 'platinum', TOP)
  auditorium(s, cm, HOUSE2, 'emerald', TOP)
  houseLight(s, cm)
  return s
}

/** A box in hall coordinates (y measured from the cinema's floor). */
const B = (s: Shop, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: Material, cast = true) =>
  bx(s.e, s.g, x0, x1, s.y + y0, s.y + y1, z0, z1, mat, cast)

/* ---------- the shell: the hall's perimeter and the rooms inside it ---------- */

function shellWalls(s: Shop, cm: CinemaMaterials, TOP: number) {
  const { e, g, y } = s
  const hall = e.plan.hall!
  // What is left open: the two ways in, and the two edges of the atrium void, which the floor's
  // own glass balustrade closes rather than a wall.
  const openings: Front[] = [
    { axis: 'x', at: SX, from: DOOR_MAIN[0], to: DOOR_MAIN[1] },
    { axis: 'x', at: XV1, from: VZ0, to: VZ1 },
    { axis: 'x', at: XV1, from: DOOR_GALLERY[0], to: DOOR_GALLERY[1] },
    { axis: 'z', at: VZ0, from: SX, to: XV1 },
  ]
  const rooms = [
    { rects: hall.rects, fronts: openings },
    ...[HOUSE1, HOUSE2].map((h, i) => ({
      rects: [[i ? MX : SX, i ? NX : MX, WZ, AZ]] as Rect[],
      fronts: h.doors.map(([a, b]): Front => ({ axis: 'z', at: AZ, from: a, to: b })),
    })),
    { rects: [CWC], fronts: CWC_DOORS.map(([a, b]): Front => ({ axis: 'x', at: CWC[0], from: a, to: b })) },
  ]
  const outline = (p: { axis: 'x' | 'z'; at: number; from: number; to: number }) =>
    (p.axis === 'x' && Math.abs(p.at - ENV.x1) < 0.02) || (p.axis === 'z' && Math.abs(p.at - ENV.z1) < 0.02)
  for (const p of partitions(e, rooms, outline)) wallOn(e, g, p.axis, p.at, p.from, p.to, y, e.soffit, 0.2, cm.charcoal)
  // Heads over every opening, and the reveals round the auditorium and washroom doors.
  for (const h of [HOUSE1, HOUSE2])
    for (const [a, b] of h.doors) {
      B(s, a, b, 2.3, TOP, AZ - 0.1, AZ + 0.1, cm.charcoal, false)
      B(s, a - 0.08, a, 0, 2.38, AZ - 0.14, AZ + 0.14, cm.brass, false)
      B(s, b, b + 0.08, 0, 2.38, AZ - 0.14, AZ + 0.14, cm.brass, false)
      B(s, a - 0.08, b + 0.08, 2.3, 2.38, AZ - 0.14, AZ + 0.14, cm.brass, false)
    }
  for (const [a, b] of CWC_DOORS) {
    B(s, CWC[0] - 0.1, CWC[0] + 0.1, 2.25, TOP, a, b, cm.charcoal, false)
    for (const v of [a, b]) B(s, CWC[0] - 0.13, CWC[0] + 0.13, 0, 2.33, v - 0.07, v + 0.07, cm.brass, false)
    B(s, CWC[0] - 0.13, CWC[0] + 0.13, 2.25, 2.33, a - 0.07, b + 0.07, cm.brass, false)
  }
  // The head over the way in from the front gallery, and its portal.
  B(s, XV1 - 0.1, XV1 + 0.1, 2.6, TOP, DOOR_GALLERY[0], DOOR_GALLERY[1], cm.charcoal, false)
  for (const v of DOOR_GALLERY) B(s, XV1 - 0.14, XV1 + 0.14, 0, 2.7, v - 0.08, v + 0.08, cm.brass, false)
  B(s, XV1 - 0.14, XV1 + 0.14, 2.6, 2.7, DOOR_GALLERY[0], DOOR_GALLERY[1], cm.brass, false)
  litSign(cm, g, 'gallery', XV1 - 0.16, y + 3.05, (DOOR_GALLERY[0] + DOOR_GALLERY[1]) / 2, -PI / 2, 2.0, 0.44, 'TERRANOVA CINEMAS', 'Audi 1 · Audi 2 · Box office')
  // The washrooms' own signs.
  const wcNames = ['LADIES', 'GENTS']
  CWC_DOORS.forEach(([a, b], i) => litSign(cm, g, `wc${i}`, CWC[0] - 0.27, y + 2.76, (a + b) / 2, -PI / 2, 0.9, 0.24, wcNames[i]))
}

/* ---------- floors and ceilings of the front of house ---------- */

const CONC: Rect = [SX, NX, AZ, VZ0]
const LOBBY_W: Rect = [XV1, 13.1, VZ0, EZ]
const LOBBY_N: Rect = [13.1, NX, 3.5, EZ]

function foyerFloors(s: Shop, cm: CinemaMaterials) {
  const { e, g, y } = s
  const sheet = (r: Rect, mat: Material, lift = 0.006) => flat(g, clipped(e, r), y + lift, mat, false, [], 'cinema_floor')
  sheet(CONC, cm.foyerStone)
  sheet([XV1, NX, VZ0, EZ], cm.foyerStone)
  // Brass inlay: a line down the length of the concourse and a border round the lobby.
  const inlay = (x0: number, x1: number, z0: number, z1: number) => B(s, x0, x1, 0.007, 0.011, z0, z1, cm.brass, false)
  for (const z of [AZ + 0.55, VZ0 - 0.55]) inlay(SX + 0.3, NX - 0.3, z - 0.025, z + 0.025)
  for (const x of [XV1 + 0.6, 12.6]) inlay(x - 0.025, x + 0.025, VZ0 + 0.4, EZ - 0.6)
  inlay(XV1 + 0.6, 12.6, EZ - 0.63, EZ - 0.57)
  // A deep patterned carpet under the lounge, bordered in brass.
  sheet([9.0, 12.9, 7.4, 12.4], cm.carpetFoyer, 0.009)
  // The washrooms' own floor.
  sheet([CWC[0] + 0.1, CWC[1] - 0.1, CWC[2] + 0.1, CWC[3] - 0.1], e.m.wcFloor, 0.008)
}

function foyerCeilings(s: Shop, cm: CinemaMaterials, TOP: number) {
  const { e, g, y } = s
  const sheet = (r: Rect, h: number, mat: Material) => flat(g, clipped(e, r), y + h, mat, true, [], 'cinema_ceiling')
  // Over everything, the slab's soffit painted out.
  for (const r of [CONC, LOBBY_W, LOBBY_N]) sheet(r, TOP - 0.02, cm.blackCeiling)

  /* the concourse: a black plaster raft down the middle, a red cove round it, downlights in it */
  const raft: Rect = [SX + 0.4, NX - 0.4, AZ + 0.5, VZ0 - 0.5]
  sheet(raft, 3.5, cm.plasterDark)
  B(s, raft[0] - 0.12, raft[1] + 0.12, 3.5, 3.78, raft[2] - 0.12, raft[2], cm.plasterDark, false)
  B(s, raft[0] - 0.12, raft[1] + 0.12, 3.5, 3.78, raft[3], raft[3] + 0.12, cm.plasterDark, false)
  for (const z of [raft[2] - 0.06, raft[3] + 0.06]) neonRun(cm, g, [[raft[0], y + 3.54, z], [raft[1], y + 3.54, z]], '#d2322f', false, 0.016)
  for (let i = 0; i < 12; i++) {
    const x = SX + 1.2 + i * 1.4
    for (const z of [AZ + 1.5, VZ0 - 1.5]) downlight(e, g, x, y + 3.5, z)
  }
  // A lit slot over the line of auditorium doors, washing the screen-wall side.
  ledChannel(cm, g, [SX + 0.6, y + 3.46, AZ + 0.46], [NX - 0.6, y + 3.46, AZ + 0.46], '#ffb88a', true, 0.05)

  /* the lobby: a raft of brass-edged plaster at 3.8 with an oak-slatted band over the lounge */
  sheet([XV1 + 0.4, 13.0, VZ0 + 0.4, 3.6], 3.8, cm.plasterWarm)
  sheet([XV1 + 0.4, 13.4, 3.6, EZ - 0.5], 3.8, cm.plasterWarm)
  sheet([13.4, NX - 0.4, 8.5, EZ - 0.5], 3.8, cm.plasterWarm)
  for (const [x0, x1, z0, z1] of [[XV1 + 0.4, 13.0, VZ0 + 0.4, 3.6], [XV1 + 0.4, 13.4, 3.6, EZ - 0.5], [13.4, NX - 0.4, 8.5, EZ - 0.5]] as Rect[]) {
    for (const z of [z0, z1]) neonRun(cm, g, [[x0, y + 3.84, z], [x1, y + 3.84, z]], '#ffd9a0', false, 0.014)
    for (let i = 0; i < Math.round((x1 - x0) / 1.9); i++) {
      const x = x0 + 0.9 + i * 1.9
      for (const z of [z0 + 1.2, (z0 + z1) / 2, z1 - 1.2]) if (z > z0 + 0.5 && z < z1 - 0.5) downlight(e, g, x, y + 3.8, z)
    }
  }
  // Over the lounge: a raft of oak slats on a dark ground, with light between them.
  sheet([9.0, 12.9, 7.4, 12.4], 3.58, cm.charcoal)
  for (let i = 0; i < 14; i++) B(s, 9.1, 12.8, 3.44, 3.58, 7.5 + i * 0.35, 7.58 + i * 0.35, cm.slatOak, false)
  for (const z of [7.46, 12.36]) ledChannel(cm, g, [9.1, y + 3.54, z], [12.8, y + 3.54, z], '#ffd9a0', true, 0.04)
}

/* ---------- the shopfront onto the gallery ---------- */

/**
 * The cinema's face: a black ribbed front standing proud of the wall, the portal picked out in
 * brass and red neon, three poster screens and the lit marquee over it, a tall poster lightbox
 * beside it, and the house list in the reveal.
 */
function entranceFront(s: Shop, cm: CinemaMaterials) {
  const { g, y } = s
  const F = SX - 0.34
  const H = 4.3
  const [d0, d1] = DOOR_MAIN
  const face = (z0: number, z1: number, y0: number, y1: number, mat: Material) => B(s, F, SX, y0, y1, z0, z1, mat, false)
  // The black ribbed panelling either side of the opening and over it.
  face(-9.3, d0, 0, H, cm.ribWalnut)
  face(d1, -3.4, 0, H, cm.ribWalnut)
  face(d0, d1, 3.0, H, cm.glossBlack)
  B(s, F - 0.12, SX, H, H + 0.16, -9.3, -3.4, cm.glossBlack, false)
  // The portal: ribbed black returns into the opening, with a slim brass edge and red neon on it.
  for (const z of [d0, d1]) {
    B(s, F - 0.06, SX + 0.5, 0, 3.06, z - 0.09, z + 0.09, cm.ribWalnut, false)
    B(s, F - 0.1, F - 0.06, 0, 3.14, z - 0.12, z + 0.12, cm.brass, false)
  }
  B(s, F - 0.06, SX + 0.5, 3.0, 3.06, d0 - 0.09, d1 + 0.09, cm.ribWalnut, false)
  B(s, F - 0.1, F - 0.06, 3.02, 3.14, d0 - 0.12, d1 + 0.12, cm.brass, false)
  const nz = F - 0.16
  const edge = (a: [number, number, number], b: [number, number, number], r: number) => neonRun(cm, g, [a, b], '#d2322f', false, r)
  edge([nz, y + 0.2, d0 - 0.16], [nz, y + 3.22, d0 - 0.16], 0.018)
  edge([nz, y + 0.2, d1 + 0.16], [nz, y + 3.22, d1 + 0.16], 0.018)
  edge([nz, y + 3.22, d0 - 0.16], [nz, y + 3.22, d1 + 0.16], 0.018)
  edge([nz, y + 0.12, -9.24], [nz, y + H - 0.1, -9.24], 0.014)
  edge([nz, y + 0.12, -3.46], [nz, y + H - 0.1, -3.46], 0.014)
  edge([nz, y + H - 0.1, -9.24], [nz, y + H - 0.1, -3.46], 0.014)
  // A brass threshold across the opening, and the soffit of the portal lit from within.
  B(s, F, SX + 0.2, 0.004, 0.016, d0 + 0.02, d1 - 0.02, cm.brass, false)
  ledChannel(cm, g, [F - 0.1, y + 3.0, d0 + 0.1], [F - 0.1, y + 3.0, d1 - 0.1], '#ffb88a', true, 0.06)
  // The marquee, and the row of poster screens over the opening.
  mesh(at(g, F - 0.02, y + 3.78, (d0 + d1) / 2, -PI / 2), new PlaneGeometry(3.3, 0.78), panel(cm, 'marquee', 1024, 242, marqueeArt('TERRANOVA CINEMAS', 'Two houses · recliners · 4K laser · Dolby Atmos'), 1.5), 0, 0, 0, false)
  for (let i = 0; i < 3; i++) {
    const z = d0 + 0.62 + i * 1.22
    posterBox(cm, g, F - 0.02, y + 4.02, z, -PI / 2, 0.86, 0.5, FILMS[i], 11 + i)
  }
  // The tall lightbox beside the way in, and the house list in the reveal.
  posterBox(cm, g, F - 0.02, y + 1.95, -8.45, -PI / 2, 1.2, 1.8, FILMS[3], 21)
  for (const z of [-9.08, -3.62]) mesh(at(g, F - 0.08, y + 0.45, z), new BoxGeometry(0.3, 0.9, 0.3), cm.neroStone, 0, 0, 0, false)
}

/* ---------- the concourse: box office, candy bar, scanners, posters ---------- */

function concourse(s: Shop, cm: CinemaMaterials) {
  const { g, y } = s
  const seatStone = cm.neroStone
  // The box office: a stone counter facing the atrium with the showtimes glowing behind it.
  const boxC = counter(cm, g, 4.9, y, -6.55, 0, 4.4, 0.78, seatStone, cm.counterStone, '#ffb88a')
  for (const dx of [-1.5, 0, 1.5]) tillPoint(cm, g, 4.9 + dx, y + 1.12, -6.72, PI)
  for (const dx of [-1.5, 0, 1.5]) mesh(at(g, 4.9 + dx, y + 1.15, -6.26), new BoxGeometry(0.5, 0.012, 0.02), cm.brass, 0, 0, 0, false)
  // Glass screens between the three positions.
  for (const dx of [-0.75, 0.75]) mesh(at(g, 4.9 + dx, y + 1.45, -6.6), new BoxGeometry(0.02, 0.62, 0.7), cm.glass, 0, 0, 0, false)
  showtimesPanel(cm, g, 'house1', 3.3, y + 2.3, AZ + 0.12, 0, 2.6, 1.5, FILMS.slice(0, 3), 'AUDI 1')
  showtimesPanel(cm, g, 'house2', 6.5, y + 2.3, AZ + 0.12, 0, 2.6, 1.5, FILMS.slice(3), 'AUDI 2')
  litSign(cm, g, 'box', 4.9, y + 3.24, AZ + 0.12, 0, 2.2, 0.4, 'BOX OFFICE', 'Tickets · booking pick-up · Audi 1 & 2')
  mesh(at(g, 6.0, y + 1.122, -6.32, 0.22), new PlaneGeometry(0.17, 0.08), panel(cm, 'ticket', 512, 240, ticketArt('AUDI 1', FILMS[0], FILMS[0].times[1], 'ROW C · SEATS 4–5'), 0.7), 0, 0, 0, false).rotation.x = -PI / 2
  info(s, boxC, bookingCard(HOUSE1, 390))
  // The queue line in front of it.
  for (let i = 0; i < 3; i++) ropePost(cm, g, 2.9 + i * 1.5, y, -5.3, i < 2 ? [1.5, 0] : undefined)

  // The candy bar, on the Audi 2 side of the concourse.
  const bar = counter(cm, g, 13.5, y, -6.5, 0, 5.0, 0.86, seatStone, cm.counterStone, '#ffd9a0')
  popcornWarmer(cm, g, 11.6, y + 1.12, -6.68, 0, 0.66)
  popcornWarmer(cm, g, 12.4, y + 1.12, -6.68, 0, 0.66)
  drinkTower(cm, g, 15.1, y + 1.12, -6.72, 0, 4)
  snackWarmer(cm, g, 13.4, y + 1.12, -6.7, 0)
  for (const dx of [-1.1, 1.9]) tillPoint(cm, g, 13.5 + dx, y + 1.12, -6.42, PI)
  for (let i = 0; i < 5; i++) popcornTub(cm, g, 14.0 + i * 0.22, y + 1.12, -6.22, 0.062, 0.15)
  for (let i = 0; i < 4; i++) drinkCup(cm, g, 11.0 + i * 0.16, y + 1.12, -6.2, cm.gloss('#c42b33'))
  menuPanel(cm, g, 'candy1', 12.2, y + 2.5, AZ + 0.12, 0, 2.0, 1.3, 'POPCORN & SNACKS', COMBOS.slice(0, 4))
  menuPanel(cm, g, 'candy2', 14.8, y + 2.5, AZ + 0.12, 0, 2.0, 1.3, 'DRINKS & COMBOS', COMBOS.slice(4))
  litSign(cm, g, 'candy', 13.5, y + 3.36, AZ + 0.12, 0, 2.6, 0.4, 'POPCORN & CONCESSIONS')
  info(s, bar, concessionCard())

  // Poster lightboxes on the stretch of wall between the two houses' doors.
  for (let i = 0; i < 2; i++) posterBox(cm, g, 9.2 + i * 1.45, y + 1.95, AZ + 0.1, 0, 1.1, 1.65, FILMS[(i + 4) % FILMS.length], 31 + i)
  // The fire stair's block clad on the faces that show, and the now-showing wall on it.
  B(s, FS2[0], FS2[1], 0, 3.6, VZ0 - 0.15, VZ0 - 0.05, cm.ribWalnut, false)
  B(s, FS2[0], FS2[1], 3.6, 3.7, VZ0 - 0.19, VZ0 - 0.03, cm.brass, false)
  B(s, FS2[0], FS2[1], 3.7, s.e.soffit - s.y, VZ0 - 0.14, VZ0 - 0.06, cm.charcoal, false)
  for (let i = 0; i < 3; i++) posterBox(cm, g, 13.9 + i * 1.3, y + 1.95, VZ0 - 0.16, PI, 1.0, 1.5, FILMS[i], 41 + i)
  litSign(cm, g, 'nowshow', 15.2, y + 3.18, VZ0 - 0.16, PI, 3.0, 0.42, 'NOW SHOWING', 'Booking at the box office or on the app')

  // A ticket scanner beside each house's near door, and the house names over the portals.
  for (const h of [HOUSE1, HOUSE2]) {
    const [a, b] = h.doors[0]
    scanPodium(cm, g, (a + b) / 2 + 1.0, y, AZ + 0.55, -PI / 2)
    for (const [p, q] of h.doors) {
      litSign(cm, g, `${h.id}_${p.toFixed(1)}`, (p + q) / 2, y + 2.62, AZ + 0.12, 0, 1.1, 0.3, h.short)
      exitSign(cm, g, (p + q) / 2, y + 2.62, AZ - 0.18, 0)
    }
  }
  // The way out, over the entrance, and a bin and a planter to soften the run.
  exitSign(cm, g, SX + 0.14, y + 3.3, -5.75, PI / 2)
  planterBox(cm, g, 1.35, y, -4.1, 1.2, 0.56, 0.52)
  plantedFicus(s.e, g, 1.35, -4.1, 71, 'nero', 0.5)
}

/* ---------- the lobby and its lounge ---------- */

function lobby(s: Shop, cm: CinemaMaterials, TOP: number) {
  const { g, y } = s
  eastGlazing(s, cm, TOP)
  // The east glazing's kerb and the planting along it, and the lining of the north wall.
  B(s, 9.6, NX - 0.3, 0, 0.42, EZ - 0.22, EZ - 0.1, cm.neroStone, false)
  for (let i = 0; i < 3; i++) {
    planterBox(cm, g, 10.9 + i * 2.2, y, EZ - 0.78, 1.5, 0.58, 0.52)
    plantedPalm(s.e, g, 10.9 + i * 2.2, EZ - 0.78, 72 + i, 'nero', 0.62)
  }
  B(s, NX - 0.1, NX, 0, TOP, 8.4, EZ - 0.1, cm.plasterWarm, false)
  // The lounge: two long sofas facing each other over a drum table, with tub chairs at the ends.
  loungeSofa(cm, g, 10.0, y, 9.9, PI / 2, 3.0, cm.velvetWine, cm.velvetRust)
  loungeSofa(cm, g, 11.9, y, 9.9, -PI / 2, 3.0, cm.velvetWine, cm.velvetRust)
  loungeTable(cm, g, 10.95, y, 9.9, 0.46)
  loungeChair(cm, g, 10.95, y, 7.9, PI, cm.velvetWine)
  loungeChair(cm, g, 10.95, y, 11.9, 0, cm.velvetWine)
  for (const z of [8.6, 11.2]) loungeTable(cm, g, 12.6, y, z, 0.3)
  // A second group in the curved north-east corner, under the glass.
  loungeSofa(cm, g, 15.4, y, 10.6, -2.2, 2.4, cm.velvetWine, cm.velvetRust)
  loungeChair(cm, g, 14.0, y, 9.2, 0.9, cm.velvetWine)
  loungeTable(cm, g, 14.9, y, 9.9, 0.4)
  // Standees of what is on, and the brand wall on the stair block's return.
  standee(cm, g, 8.25, y, 8.5, PI / 2, FILMS[1], 51)
  standee(cm, g, 8.25, y, 9.9, PI / 2, FILMS[4], 52)
  for (const [a, b] of [[VZ0 + 0.05, 2.02], [3.18, 3.45]] as [number, number][]) B(s, 13.07, 13.19, 0, 3.6, a, b, cm.ribWalnut, false)
  B(s, 13.07, 13.19, 2.18, 3.6, 2.02, 3.18, cm.ribWalnut, false)
  B(s, 13.03, 13.19, 3.6, 3.7, VZ0 + 0.01, 3.49, cm.brass, false)
  B(s, 13.08, 13.18, 3.7, s.e.soffit - s.y, VZ0 + 0.05, 3.45, cm.charcoal, false)
  for (let i = 0; i < 2; i++) posterBox(cm, g, 13.08, y + 1.95, -0.1 - i * 1.5, -PI / 2, 1.0, 1.5, FILMS[(i + 2) % FILMS.length], 61 + i)
  litSign(cm, g, 'lounge', 13.08, y + 3.18, 1.1, -PI / 2, 1.5, 0.34, 'LOUNGE', 'Washrooms this way')
  // The washroom block's front, clad and capped like the stair's, the doors left open in it.
  {
    const f0 = CWC[0] - 0.2
    const f1 = CWC[0] - 0.1
    const spans: [number, number][] = [[CWC[2] + 0.1, CWC_DOORS[0][0]], [CWC_DOORS[0][1], CWC_DOORS[1][0]], [CWC_DOORS[1][1], CWC[3] - 0.1]]
    for (const [a, b] of spans) B(s, f0, f1, 0, 3.6, a, b, cm.ribWalnut, false)
    for (const [a, b] of CWC_DOORS) {
      B(s, f0, f1, 2.4, 3.6, a, b, cm.ribWalnut, false)
      for (const v of [a, b]) B(s, f0 - 0.04, f1, 0, 2.46, v - 0.06, v + 0.06, cm.brass, false)
      B(s, f0 - 0.04, f1, 2.4, 2.46, a - 0.06, b + 0.06, cm.brass, false)
    }
    B(s, f0 - 0.06, f1, 3.6, 3.7, CWC[2] + 0.06, CWC[3] - 0.06, cm.brass, false)
  }
  // A coffee point at the lobby's quiet end, for the waiting audience.
  const coffee = counter(cm, g, 8.3, y, 11.9, PI / 2, 2.2, 0.76, cm.neroStone, cm.counterStone, '#ffd9a0')
  tillPoint(cm, g, 8.62, y + 1.12, 11.0, PI / 2)
  for (let i = 0; i < 3; i++) drinkCup(cm, g, 8.58, y + 1.12, 12.2 + i * 0.18, cm.gloss('#e8e3d8'))
  menuPanel(cm, g, 'coffee', 7.94, y + 2.4, 11.9, PI / 2, 1.5, 1.0, 'COFFEE BAR', COMBOS.slice(5))
  info(s, coffee, note('Lobby Coffee Bar', 'Lobby · Terranova Cinemas',
    'A small bar at the quiet end of the lobby for the audience waiting for the house to open: filter and espresso, cold coffee, tea and water, and the same combos as the candy bar.',
    ['Open from 09.30 to the last show', 'Combos carried into either house', 'Reusable cups for the lounge']))
  // The two structural columns that stand inside the cinema, clad in the cinema's own timber.
  for (const [cx, cz] of [[8.4, -3.95], [8.4, 4.45]] as [number, number][]) {
    mesh(at(g, cx, y, cz), new CylinderGeometry(0.4, 0.4, 3.4, 36), cm.ribWalnut, 0, 1.7, 0, false)
    mesh(at(g, cx, y, cz), new CylinderGeometry(0.42, 0.42, 0.16, 36), cm.neroStone, 0, 0.08, 0, false)
    mesh(at(g, cx, y, cz), new CylinderGeometry(0.415, 0.415, 0.04, 36), cm.brass, 0, 0.18, 0, false)
    mesh(at(g, cx, y, cz), new CylinderGeometry(0.43, 0.43, 0.09, 36), cm.brass, 0, 3.36, 0, false)
  }
  cinemaWashrooms(s, cm)
  // Planting at the lobby's shoulders.
  planterBox(cm, g, 8.25, y, 0.4, 0.66, 1.3, 0.52)
  plantedFicus(s.e, g, 8.25, 0.4, 77, 'nero', 0.46)
  planterBox(cm, g, 17.2, y, 9.2, 0.66, 1.3, 0.52)
  plantedPalm(s.e, g, 17.2, 9.2, 78, 'nero', 0.55)
}

/* ---------- the cinema's own washrooms ---------- */

/** A wall-hung pan with its cistern panel, facing local +z. */
function wcPan(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, porcelain: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.56, 1.1, 0.22), cm.std({ color: '#e7e2d8', roughness: 0.35 }, 0.3), 0, 0.55, 0.11, false)
  mesh(g, new BoxGeometry(0.2, 0.11, 0.015), cm.brushed, 0, 0.98, 0.228, false)
  mesh(g, new BoxGeometry(0.37, 0.16, 0.5), porcelain, 0, 0.42, 0.44, false)
  mesh(g, new BoxGeometry(0.36, 0.03, 0.44), cm.std({ color: '#1f1f22', roughness: 0.3 }, 0.4), 0, 0.515, 0.46, false)
  mesh(g, new BoxGeometry(0.37, 0.035, 0.46), porcelain, 0, 0.55, 0.46, false)
  return g
}

/** A urinal on the wall, facing local +z, with its divider. */
function urinalBowl(cm: CinemaMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, porcelain: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.36, 0.62, 0.3), porcelain, 0, 0.95, 0.16, false)
  mesh(g, new BoxGeometry(0.26, 0.02, 0.22), cm.std({ color: '#2a2a2e', roughness: 0.4 }, 0.4), 0, 0.7, 0.2, false)
  mesh(g, new CylinderGeometry(0.02, 0.02, 0.1, 10), cm.brushed, 0, 1.35, 0.08, false)
  mesh(g, new BoxGeometry(0.03, 0.9, 0.38), cm.std({ color: '#efe9df', roughness: 0.3 }, 0.4), 0.3, 1.0, 0.2, false)
  return g
}

/**
 * A run of cubicles against a wall: full-height partitions in dark timber with brass feet, each
 * with a leaf on its hinge that opens, an engaged indicator and the pan inside.
 */
function cubicleRun(s: Shop, cm: CinemaMaterials, name: string, x0: number, x1: number, z0: number, n: number, pitch: number, porcelain: Material) {
  const { g, y } = s
  const H = 2.1
  for (let i = 0; i <= n; i++) {
    const z = z0 + i * pitch
    B(s, x0, x1, 0.12, H, z - 0.02, z + 0.02, cm.walnutDark, false)
    B(s, x0, x1, H, H + 0.04, z - 0.03, z + 0.03, cm.brass, false)
    for (const x of [x0 + 0.2, x1 - 0.2]) mesh(at(g, x, y, z), new CylinderGeometry(0.018, 0.018, 0.12, 8), cm.brass, 0, 0.06, 0, false)
  }
  B(s, x0 - 0.02, x0 + 0.02, 0.12, H, z0, z0 + n * pitch, cm.walnutDark, false)
  B(s, x0 - 0.03, x0 + 0.03, H, H + 0.04, z0, z0 + n * pitch, cm.brass, false)
  // A brass reveal down each partition line, so the leaves read one from the next.
  for (let i = 0; i <= n; i++) B(s, x0 - 0.045, x0 - 0.015, 0.12, H, z0 + i * pitch - 0.022, z0 + i * pitch + 0.022, cm.brass, false)
  for (let i = 0; i < n; i++) {
    const zc = z0 + (i + 0.5) * pitch
    wcPan(cm, g, x1 - 0.06, y, zc, -PI / 2, porcelain)
    // The leaf: hinged at the partition, swinging into the room.
    const leaf = new Group()
    leaf.name = `door_cinema_wc_${name}_${i}`
    leaf.userData.label = 'Cubicle door'
    leaf.userData.openAngle = -1.4
    leaf.position.set(x0, y, z0 + i * pitch + 0.04)
    g.add(leaf)
    mesh(leaf, new BoxGeometry(0.038, H - 0.16, pitch - 0.1), cm.walnutDark, -0.004, 0.12 + (H - 0.16) / 2, (pitch - 0.1) / 2, false)
    mesh(leaf, new CylinderGeometry(0.016, 0.016, 0.16, 8), cm.brass, -0.03, 1.05, pitch - 0.16, false)
    mesh(leaf, new BoxGeometry(0.012, 0.05, 0.08), cm.brass, -0.03, 1.2, pitch - 0.16, false)
    mesh(leaf, new BoxGeometry(0.01, 0.1, 0.18), cm.brass, -0.026, 1.6, (pitch - 0.1) / 2, false)
  }
}

/** A vanity: a stone top on a timber carcase, undermounted basins, brass taps and a lit mirror. */
function vanityRun(s: Shop, cm: CinemaMaterials, x0: number, x1: number, z: number, dir: 1 | -1, basins: number, porcelain: Material) {
  const { e, g, y } = s
  const d = 0.55
  const za = dir > 0 ? z : z - d
  B(s, x0, x1, 0.25, 0.88, za, za + d, cm.walnutDark)
  B(s, x0 - 0.03, x1 + 0.03, 0.88, 0.93, za - 0.03, za + d + 0.03, cm.counterStone)
  B(s, x0 - 0.02, x1 + 0.02, 0.86, 0.885, za + (dir > 0 ? d : -0.02), za + (dir > 0 ? d + 0.02 : 0), cm.brass, false)
  for (let i = 0; i < basins; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / basins
    const bz = za + d / 2 + dir * 0.02
    // A vessel bowl standing on the stone, with its waste.
    mesh(at(g, x, y, bz), new CylinderGeometry(0.2, 0.15, 0.14, 26), porcelain, 0, 1.0, 0, false)
    mesh(at(g, x, y, bz), new CylinderGeometry(0.175, 0.175, 0.01, 26), cm.std({ color: '#15151a', roughness: 0.3 }, 0.5), 0, 1.005, 0, false)
    const tap = at(g, x, y + 0.93, za + (dir > 0 ? 0.1 : d - 0.1))
    mesh(tap, new CylinderGeometry(0.022, 0.028, 0.34, 12), cm.brass, 0, 0.17, 0, false)
    mesh(tap, new BoxGeometry(0.03, 0.03, 0.2), cm.brass, 0, 0.33, dir * 0.1, false)
    // The lit mirror over it.
    const m = at(g, x, y + 1.72, za + (dir > 0 ? 0.02 : d - 0.02), dir > 0 ? 0 : PI)
    mesh(m, new BoxGeometry(0.76, 1.0, 0.03), cm.brass, 0, 0, -0.02, false)
    mesh(m, new BoxGeometry(0.7, 0.94, 0.012), e.m.mirror, 0, 0, 0.004, false)
    ledChannel(cm, g, [x - 0.36, y + 2.26, za + (dir > 0 ? 0.06 : d - 0.06)], [x + 0.36, y + 2.26, za + (dir > 0 ? 0.06 : d - 0.06)], '#fff2dc', true, 0.03)
  }
}

/**
 * The cinema's own washrooms off the lobby: two rooms behind one wall, each tiled, with a stone
 * vanity under lit mirrors, full-height timber cubicles, and urinals in the gents.
 */
function cinemaWashrooms(s: Shop, cm: CinemaMaterials) {
  const { e, g, y } = s
  const porcelain = e.lux.porcelain
  const SPLIT = 6.0
  const x0 = CWC[0] + 0.1
  const x1 = NX - 0.1
  // The partition between the two rooms, the tiling and the ceiling.
  B(s, CWC[0], x1, 0, 2.9, SPLIT - 0.1, SPLIT + 0.1, e.m.wcWall, false)
  CWC_DOORS.forEach(([da, db], i) => {
    const [za, zb] = (i ? [SPLIT + 0.1, CWC[3] - 0.1] : [CWC[2] + 0.1, SPLIT - 0.1]) as [number, number]
    // The tiled lining of the entry wall, with the doorway left open and tiled over its head.
    for (const [a, b] of [[za, da], [db, zb]] as [number, number][]) B(s, x0 - 0.1, x0, 0, 2.9, a, b, e.m.wcWall, false)
    B(s, x0 - 0.1, x0, 2.4, 2.9, da, db, e.m.wcWall, false)
  })
  for (const [za, zb] of [[CWC[2] + 0.1, SPLIT - 0.1], [SPLIT + 0.1, CWC[3] - 0.1]] as [number, number][]) {
    B(s, x1, x1 + 0.1, 0, 2.9, za, zb, e.m.wcWall, false)
    B(s, x0, x1, 0, 2.9, za - 0.02, za + 0.02, e.m.wcWall, false)
    B(s, x0, x1, 0, 2.9, zb - 0.02, zb + 0.02, e.m.wcWall, false)
    flat(g, [[x0, za], [x1, za], [x1, zb], [x0, zb]], y + 2.9, e.m.gypsum, true, [], 'cinema_wc_ceiling')
    for (let i = 0; i < 3; i++) downlight(e, g, x0 + 0.8 + i * 1.3, y + 2.9, (za + zb) / 2)
  }
  // The ladies': three cubicles along the far wall, a two-basin vanity under the near one.
  cubicleRun(s, cm, 'l', 16.5, x1, 3.88, 3, 0.66, porcelain)
  vanityRun(s, cm, 14.1, 16.1, 3.9, 1, 2, porcelain)
  // The gents': two cubicles, three urinals along the far wall, a two-basin vanity.
  cubicleRun(s, cm, 'g', 16.5, x1, 6.3, 2, 0.84, porcelain)
  for (let i = 0; i < 3; i++) urinalBowl(cm, g, 14.3 + i * 0.78, y, CWC[3] - 0.12, PI, porcelain)
  vanityRun(s, cm, 14.2, 16.2, 6.25, 1, 2, porcelain)
  // A leaf on each entrance, and a hand dryer by the door.
  CWC_DOORS.forEach(([a, b], i) => {
    const leaf = new Group()
    leaf.name = `door_cinema_wc_in_${i}`
    leaf.userData.label = 'Washroom door'
    // Inwards, so an open leaf never swings across the lobby.
    leaf.userData.openAngle = 1.4
    leaf.position.set(CWC[0] - 0.26, y, a + 0.02)
    g.add(leaf)
    mesh(leaf, new BoxGeometry(0.05, 2.2, b - a - 0.06), cm.walnutDark, 0, 1.1, (b - a - 0.06) / 2, false)
    for (const sx of [-1, 1]) mesh(leaf, new CylinderGeometry(0.016, 0.016, 0.9, 8), cm.brass, sx * 0.04, 1.08, b - a - 0.2, false)
    mesh(at(g, x0 + 0.06, y + 1.2, a + (i ? 0.9 : -0.3), PI / 2), new BoxGeometry(0.22, 0.3, 0.12), cm.brushed, 0, 0, 0, false)
  })
}

/**
 * The lobby's east front read as what it is: the skin's glazing, with bronze mullions at
 * 1.4 m centres, a transom at head height and a dark spandrel at the foot, carried round the
 * building's rounded north-east corner.
 */
function eastGlazing(s: Shop, cm: CinemaMaterials, TOP: number) {
  const { g, y } = s
  const post = (x: number, z: number, yaw: number) => {
    const m = at(g, x, y, z, yaw)
    mesh(m, new BoxGeometry(0.09, TOP - 0.1, 0.16), cm.bronze, 0, (TOP - 0.1) / 2, 0, false)
    return m
  }
  const rail = (x0: number, z0: number, x1: number, z1: number, h: number, t: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0)
    const m = at(g, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0))
    mesh(m, new BoxGeometry(0.07, t, len), cm.bronze, 0, h, 0, false)
    return m
  }
  // The straight east front, then the quadrant that turns it into the north wall.
  const EZ_IN = EZ - 0.12
  for (let i = 0; i <= 4; i++) post(9.2 + i * 1.04, EZ_IN, 0)
  rail(9.1, EZ_IN, 13.4, EZ_IN, 2.7, 0.1)
  rail(9.1, EZ_IN, 13.4, EZ_IN, TOP - 0.16, 0.12)
  const cx = 13.36
  const cz = 8.5
  const R = 4.51
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (PI / 2)
    post(cx + Math.sin(a) * R, cz + Math.cos(a) * R, -a)
    if (i < 8) {
      const b = ((i + 1) / 8) * (PI / 2)
      rail(cx + Math.sin(a) * R, cz + Math.cos(a) * R, cx + Math.sin(b) * R, cz + Math.cos(b) * R, 2.7, 0.1)
      rail(cx + Math.sin(a) * R, cz + Math.cos(a) * R, cx + Math.sin(b) * R, cz + Math.cos(b) * R, TOP - 0.16, 0.12)
    }
  }
  // A dark spandrel behind the kerb, so the glass does not run into the floor.
  B(s, 9.1, 13.4, 0.42, 0.72, EZ - 0.2, EZ - 0.1, cm.charcoal, false)
}

/* ---------- an auditorium ---------- */

type Scheme = 'platinum' | 'emerald'

function auditorium(s: Shop, cm: CinemaMaterials, h: House, scheme: Scheme, TOP: number) {
  const { e, g, y } = s
  const plat = scheme === 'platinum'
  const carpet = plat ? cm.carpetPlatinum : cm.carpetEmerald
  const style: SeatStyle = plat
    ? { hide: cm.quiltTan, trim: cm.leatherCognac, timber: cm.walnutDark, metal: cm.brass }
    : { hide: cm.quiltPetrol, trim: cm.leatherCognac, timber: cm.walnut, metal: cm.brass }
  const room: Rect = [h.x0 - 0.1, h.x1 + 0.1, h.z0 - 0.1, h.z1 + 0.1]

  /* the floor, the stepped platforms and the aisle steps */
  flat(g, clipped(e, room), y + 0.006, carpet, false, [], 'audi_floor')
  flat(g, clipped(e, room), y + TOP - 0.02, cm.blackCeiling, true, [], 'audi_ceiling')
  for (let i = 1; i < ROWS; i++) {
    const level = i * RISE
    const zBack = i === ROWS - 1 ? h.z0 : rowBack(h, i)
    const zFront = rowBack(h, i - 1)
    B(s, h.x0, h.x1, 0, level, zBack, zFront, carpet)
    // A brass nosing over the step, with a warm line let into the riser under it.
    B(s, h.x0, h.x1, level - 0.022, level, zFront, zFront + 0.022, cm.brass, false)
    B(s, h.x0 + 0.06, h.x1 - 0.06, level - 0.068, level - 0.045, zFront, zFront + 0.026, cm.stepGlow, false)
    // In the aisles, the rise is taken in two: a half-step out in front of the platform.
    for (const [a, b] of h.aisles) {
      B(s, a, b, 0, level - RISE / 2, zFront, zFront + TREAD, carpet)
      B(s, a, b, level - RISE / 2 - 0.022, level - RISE / 2, zFront + TREAD, zFront + TREAD + 0.022, cm.brass, false)
      B(s, a + 0.06, b - 0.06, level - RISE / 2 - 0.068, level - RISE / 2 - 0.045, zFront + TREAD, zFront + TREAD + 0.026, cm.stepGlow, false)
      for (const x of [a + 0.14, b - 0.14]) aisleLight(cm, g, x, y + level - 0.11, zFront + 0.006, 0)
    }
  }

  /* the seats, their tables and their lamps */
  for (let i = 0; i < ROWS; i++) {
    const level = i * RISE
    const z = rowBack(h, i)
    for (const b of h.blocks) {
      if (h.sofaBack && i === ROWS - 1) {
        const w = (b.x1 - b.x0) / 2 - 0.06
        for (let k = 0; k < 2; k++) twinSofa(cm, g, b.x0 + (b.x1 - b.x0) * (k + 0.5) / 2, y + level, z, 0, style, w)
        seatTable(cm, g, (b.x0 + b.x1) / 2, y + level, z + 0.18, 0, style, 0.46)
        tableLamp(cm, g, (b.x0 + b.x1) / 2, y + level + 0.67, z + 0.3, plat ? 'drum' : 'cube')
        continue
      }
      for (let j = 0; j < b.n; j++) recliner(cm, g, seatX(b, j), y + level, z, 0, style, seatW(b))
      // A table and its lamp in every other gap between the seats.
      for (let j = 0; j + 1 < b.n; j += 2) {
        const x = (seatX(b, j) + seatX(b, j + 1)) / 2
        seatTable(cm, g, x, y + level, z + 0.18, 0, style, 0.46)
        tableLamp(cm, g, x, y + level + 0.67, z + 0.3, plat ? 'drum' : 'cube')
        if ((i + j) % 3 === 0) drinkCup(cm, g, x + 0.09, y + level + 0.65, z + 0.54, cm.gloss('#6b2f8a'))
        if ((i + j) % 4 === 1) popcornTub(cm, g, x - 0.08, y + level + 0.65, z + 0.52, 0.06, 0.14)
      }
    }
  }
  // Two wheelchair spaces and their companion seats, on the level floor in front of row A.
  for (let k = 0; k < 2; k++) {
    const x = k ? h.x1 - 1.1 : h.x0 + 1.1
    B(s, x - 0.45, x + 0.45, 0.008, 0.012, -9.9, -9.0, cm.brass, false)
    recliner(cm, g, k ? x - 1.0 : x + 1.0, y, -9.95, 0, style, 0.8)
  }

  /* the screen wall, and the two doors flanking it */
  const art = plat
    ? panel(cm, 'screen1', 1024, 428, slateArt(h.short, h.films[0]), 1.15)
    : panel(cm, 'screen2', 1024, 428, stillArt(h.films[0], 7), 1.2)
  // The velour lining runs between the two doorways, so both stay clear to the front walk.
  const back = h.doors[1][0] - h.doors[0][1] - 0.2
  const screen = screenWall(cm, g, (h.x0 + h.x1) / 2, y, h.z1, PI, h.x1 - h.x0, back, h.imgW, h.imgH, 1.05, art)
  info(s, screen, note(`${h.name} · the screen`, `Auditorium · ${h.seats} seats`,
    `A ${h.imgW.toFixed(1)} m acoustically transparent screen in a black velour surround with motorised side masking, three screen channels and a pair of subwoofers standing behind it, and a 4K laser projector on the back wall. ${h.seats} reclining seats on four platforms at a 1.36 m row pitch, ${plat ? 'in one block between two aisles' : 'in two blocks either side of a centre aisle, with twin sofas across the back row'}.`,
    [`Image ${h.imgW.toFixed(1)} × ${h.imgH.toFixed(2)} m (2.39:1 scope, masked to 1.85:1 flat)`,
      'Dolby Atmos: screen channels, surrounds and overheads',
      `Row pitch 1.36 m, platform rise 0.22 m, seat centres ${(((h.blocks[0].x1 - h.blocks[0].x0) / h.blocks[0].n) * 100).toFixed(0)} cm`,
      'Acoustic doors, padded bays over mineral wool, and a carpeted stepped floor',
      'Two wheelchair spaces with companion seats on the level floor at the front']))
  h.doors.forEach(([a, b], i) => {
    const leaf = audiDoor(cm, g, `${h.id.toLowerCase()}_${i}`, b - a - 0.06, 2.26, plat ? cm.quiltCharcoal : cm.quiltTeal, i ? 1.45 : -1.45)
    leaf.position.set(i ? b - 0.03 : a + 0.03, y, AZ + 0.16)
    leaf.rotation.y = i ? PI : 0
    exitSign(cm, g, (a + b) / 2, y + 2.5, h.z1 - 0.12, PI)
  })

  /* the linings */
  const bayTop = 3.1
  const fabric = plat ? cm.acousticCharcoal : cm.acousticOlive
  const field = plat ? cm.quiltCharcoal : cm.monogramWall
  const upper = plat ? cm.acousticCharcoal : cm.acousticWine
  for (const [side, x] of [[-1, h.x0], [1, h.x1]] as [number, number][]) {
    const yaw = side < 0 ? PI / 2 : -PI / 2
    // The dado, the field of bays, and plain fabric above them to the ceiling.
    B(s, x - (side < 0 ? 0.1 : 0), x + (side < 0 ? 0 : 0.1), 0, 0.14, h.z0, h.z1, cm.walnutDark, false)
    B(s, x - (side < 0 ? 0.1 : 0), x + (side < 0 ? 0 : 0.1), bayTop, TOP, h.z0, h.z1, upper, false)
    const bays = 5
    const span = (h.z1 - 0.3 - (h.z0 + 0.2)) / bays
    for (let i = 0; i < bays; i++) {
      const zc = h.z0 + 0.2 + span * (i + 0.5)
      acousticBay(cm, g, x, y + 0.14, zc, yaw, span - 0.12, bayTop - 0.18, i % 2 ? fabric : field, cm.brass, plat ? '#ffcf93' : '#ffd9a0')
      if (plat && i % 2 === 1) brassRings(cm, g, x + side * -0.02, y + 2.0, zc, yaw, 0.78)
      if (!plat && i % 2 === 1) acousticBay(cm, g, x + side * -0.04, y + 0.9, zc, yaw, span - 0.5, 1.5, cm.moss, cm.brass)
      surroundSpeaker(cm, g, x + side * -0.1, y + 2.55, h.z0 + 0.9 + i * ((h.z1 - h.z0 - 1.8) / (bays - 1)), yaw)
    }
  }
  // The back wall: quilted bays, the projector over them, the rear surrounds.
  B(s, h.x0, h.x1, 0, 0.14, h.z0 - 0.1, h.z0, cm.walnutDark, false)
  B(s, h.x0, h.x1, bayTop, TOP, h.z0 - 0.1, h.z0, upper, false)
  {
    const bays = 4
    const span = (h.x1 - h.x0) / bays
    for (let i = 0; i < bays; i++)
      acousticBay(cm, g, h.x0 + span * (i + 0.5), y + 0.14 + (ROWS - 1) * RISE, h.z0, 0, span - 0.14, bayTop - 0.3, i % 2 ? field : fabric, cm.brass, '#ffcf93')
    for (const x of [h.x0 + 1.4, h.x1 - 1.4]) surroundSpeaker(cm, g, x, y + 2.7, h.z0 + 0.1, 0)
  }
  projectorHead(cm, g, (h.x0 + h.x1) / 2, y + 3.3, h.z0 + 0.08, 0)
  // The Emerald house's ribbon of light, down the party wall above the bays.
  if (!plat) waveLight(cm, g, h.x0 + 0.04, y + 3.75, h.z1 - 0.8, PI / 2, 4, 1.5, 1.05)

  /* the ceiling over the room: a black raft, a cove at the screen, tracks of spots */
  flat(g, clipped(e, [h.x0 + 0.1, h.x1 - 0.1, h.z0 + 0.1, h.z1 - 1.4]), y + 4.25, cm.charcoal, true, [], 'audi_raft')
  B(s, h.x0, h.x1, 4.25, 4.55, h.z1 - 1.46, h.z1 - 1.4, cm.charcoal, false)
  // The bulkhead over the screen, with a cove washing it.
  B(s, h.x0, h.x1, 3.75, TOP, h.z1 - 1.4, h.z1 - 1.3, cm.charcoal, false)
  flat(g, clipped(e, [h.x0, h.x1, h.z1 - 1.4, h.z1]), y + 3.75, cm.velour, true, [], 'audi_soffit')
  ledChannel(cm, g, [h.x0 + 0.2, y + 3.78, h.z1 - 1.36], [h.x1 - 0.2, y + 3.78, h.z1 - 1.36], '#ffb88a', true, 0.045)
  for (const [a, b] of [[h.x0 + 0.9, h.x1 - 0.9]] as [number, number][]) {
    for (let i = 0; i < 5; i++) {
      const x = a + ((b - a) * i) / 4
      for (const z of [h.z0 + 1.6, h.z0 + 4.6]) {
        const sp = at(g, x, y + 4.2, z)
        sp.rotation.set(0.55, 0, 0)
        mesh(sp, new CylinderGeometry(0.05, 0.065, 0.16, 12), cm.blackSteel, 0, -0.08, 0, false)
        mesh(sp, new CylinderGeometry(0.048, 0.048, 0.012, 12), cm.lit('#ffeccd', 1.0), 0, -0.165, 0, false)
      }
    }
  }
  // Overhead surround speakers, as an Atmos room has.
  for (const x of [h.x0 + 2.0, h.x1 - 2.0]) for (const z of [h.z0 + 2.2, h.z0 + 5.2]) {
    mesh(at(g, x, y + 4.22, z), new CylinderGeometry(0.11, 0.11, 0.05, 14), cm.blackSteel, 0, 0, 0, false)
    mesh(at(g, x, y + 4.19, z), new CylinderGeometry(0.085, 0.085, 0.01, 14), cm.rubber, 0, 0, 0, false)
  }
  // The house's name and its seat rows, painted at the door for the ushers.
  for (let i = 0; i < ROWS; i++) {
    const z = rowBack(h, i) + 0.5
    for (const [a, b] of h.aisles) {
      const x = h.aisles.length > 1 ? (a < (h.x0 + h.x1) / 2 ? a - 0.1 : b + 0.1) : (a + b) / 2
      mesh(at(g, x, y + i * RISE + 0.04, z), new SphereGeometry(0.026, 10, 7), cm.brass, 0, 0, 0, false)
    }
  }
}

/* ---------- light ---------- */

function houseLight(s: Shop, cm: CinemaMaterials) {
  const { y } = s
  // Six lamps carry the cinema; the auditoria are kept dim and lit by their own fittings.
  lamp(s, 4.6, y + 3.0, -5.4, 13, 16, '#ffd9b0')
  lamp(s, 13.6, y + 3.0, -5.4, 12, 16, '#ffd9b0')
  lamp(s, 10.6, y + 3.1, 2.0, 12, 15, '#fff0d8')
  lamp(s, 11.6, y + 3.1, 10.0, 13, 16, '#fff0d8')
  lamp(s, 4.85, y + 3.2, -11.6, 9, 14, '#ffc890')
  lamp(s, 13.58, y + 3.2, -11.6, 9, 14, '#ffc890')
  // Every tube, light line and lit panel of the cinema's goes on its circuit, so the switch by
  // the way in fades the whole floor rather than just the six lamps.
  for (const m of cm.glowing) if (!s.circuit.glows.includes(m)) s.circuit.glows.push(m)
  lightSwitch(s, 0.72, -4.2, PI / 2, 'cinema')
}

/** The hall's own record card, for the property's room list. */
export const CINEMA_NOTE = note

/** What the fire stair in the lobby must stay clear of, for anything placed later. */
export const CINEMA_FS2 = FS2

/** Reference geometry other code may want (the room list, the walk harness). */
export const CINEMA_HOUSES = [HOUSE1, HOUSE2]
