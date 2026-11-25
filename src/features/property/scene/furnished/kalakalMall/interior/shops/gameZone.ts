import type { Paint } from '../../../textures'
import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry, SphereGeometry, TorusGeometry, type Material } from 'three'
import type { EquipmentInfo } from '../../../../../../../store/info'
import { bx, clipped, type FloorCtx } from '../shell'
import type { Rect, Unit } from '../units'
import { button, info } from './cafe'
import {
  airHockey, alleyRoller, basketball, bikeCab, clawMachine, danceMachine, foosball, plush, prizeHeap, racingCab, shooterCab, upright, whackMachine, type CabArt,
} from './arcadeMachines'
import {
  ballCluster, ballRack, ballReturn, lane, LANE_PITCH, LANE_Y, maskArt, maskingUnit, pitTable, RETURN_W, scoreMonitor, settee, trophy, trophyNiche,
} from './bowlGoods'
import {
  attract, board, fit, gameMaterials, ledChannel, liveScreen, neonRun, panel, raceScene, resetPanels, rhythmScene, shooterScene, wordSign, type GameMaterials,
} from './gameArt'
import { ballPit, climbWall, cubbies, interactiveFloor, kiddieRide, panelWall, parentBench, playArch, playTree, softFrame, softShape, PLAY } from './kidsPlay'
import { at, flat, lamp, lightSwitch, mesh, openShop, PI, type Shop } from './kit'
import { flightSim, headsetStand, lockerBank, motionPod, simRig, vrFeed } from './vrGoods'

/*
 * TERRANOVA PLAY — the whole third floor as one family entertainment centre, built into the open
 * hall the shell leaves (see ../units.ts, FloorPlan 3). It is laid out as the trade lays these
 * centres out, round one loop from the escalator landing:
 *
 *   the hub        inside the doors: the play card counter, the prize shop and the leaderboard
 *   the park       the children's play park along the curved east glass: the soft play frame with
 *                  its tube slide and crawl tunnel, the ball pit, the climbing wall, the
 *                  toddlers' corner, the interactive floor and seating for the adults
 *   the paddock    four racing simulators in their own dark bay
 *   the arena      virtual reality: the two-seat motion platform, the flight capsule, the
 *                  headset stands and the kit lockers, behind a glass rail off the concourse
 *   the midway     the arcade: basketball and alley rollers, air hockey and table football, the
 *                  dance platform, the light-gun cabinet, video cabinets and the prize cranes,
 *                  open to the atrium over the balustrade
 *   the lanes      four bowling lanes with their settee pit, ball returns, masking unit and
 *                  scoring, in a warm oak room of their own behind a glazed screen
 *
 * Everything is on one play card: tap any machine, book a lane, a VR slot or a play session, and
 * spend the tickets you win at the prize shop (see `purse` below).
 */

/* ---------- the plan ---------- */

/** The hall's inner faces, in the plan's own frame (see ../units.ts). */
const WX = -3.5
const NX = 17.9
const SZ = -15.9
const EZ = 13.0
/** The wall between the bowling room and the midway. */
const BOWL_Z = -8.3
/** The void edge the midway opens onto. */
const MID_Z = -3.45
/**
 * The wall between the play park and the hub. It steps back in the west bay so the hall's main
 * entrance is clear of escalator 23, whose balustrade stands at x ≈ 7.35 up to z ≈ 6.35: the park
 * starts at KIDS_ZW west of KIDS_STEP, and at KIDS_Z east of it, where the big kit stands.
 */
const KIDS_Z = 7.8
const KIDS_ZW = 8.6
const KIDS_STEP = 11.6
/** The partition between the prize hub and the racing paddock. */
const RACE_X = 13.05
/**
 * The hall's two entrances, exactly as the plan gives them (units.ts, `hall.doors`): the main one
 * off the escalator landing on x = XV1, the second off the lift lobby spine on x = XV0. Nothing —
 * no lining, no fitting — may cross either span.
 */
const DOOR_MAIN: [number, number] = [5.2, 8.6]
const DOOR_WEST: [number, number] = [-7.6, -4.2]
/** The head of a hall doorway (hallWalls puts its lintel here). */
const DOOR_H = 3.0

/** Where the lane bed starts (the settee pit is west of it). */
const APPROACH_X = -2.2
/** The four lanes' centre lines, and the two ball returns between the pairs. */
const LANES = [-14.995, -13.005, -11.175, -9.185]
const RETURNS = [-14.0, -10.18]

/* ---------- the play card ---------- */

const purse = { balance: 0, tickets: 0, bookings: [] as string[] }
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

function topUp(n: number) {
  const bonus = n >= 2000 ? 400 : n >= 1000 ? 150 : 0
  purse.balance += n + bonus
  return `Topped up ${rupees(n)}${bonus ? ` with ${rupees(bonus)} bonus play` : ''}. Card balance ${rupees(purse.balance)}.`
}

/** A machine's card: what it is, what a go costs, and the play that spends from the card. */
function playCard(title: string, kind: string, body: string, specs: string[], price: number, tickets: [number, number], extra: Partial<EquipmentInfo> = {}): Omit<EquipmentInfo, 'place'> {
  return {
    title,
    kind: `${kind} · ${rupees(price)} a play`,
    body,
    specs: [...specs, `${tickets[0]}–${tickets[1]} tickets a game`, 'Played with the Terranova Play card'],
    action: {
      label: `Play · ${rupees(price)}`,
      run: () => {
        if (purse.balance < price) return `Your play card has ${rupees(purse.balance)} on it. Top it up at the play card counter in the hub, then tap again.`
        purse.balance -= price
        const won = tickets[0] + Math.floor(Math.random() * (tickets[1] - tickets[0] + 1))
        purse.tickets += won
        return `${title}: game on. ${rupees(price)} deducted, ${rupees(purse.balance)} left. You won ${won} tickets — ${purse.tickets} on the card. Spend them at the prize shop.`
      },
    },
    ...extra,
  }
}

/** Something to read rather than play: a fitting, a finish, a piece of the building. */
const note = (title: string, kind: string, body: string, specs: string[], extra: Partial<EquipmentInfo> = {}): Omit<EquipmentInfo, 'place'> => ({ title, kind, body, specs, ...extra })

function counterCard(): Omit<EquipmentInfo, 'place'> {
  return {
    title: 'Terranova Play Card',
    kind: 'Hub · Play card counter',
    body: `One card for the whole floor: the arcade, the bowling, the simulators, virtual reality and the children's park. Tap it at any machine. Your balance is ${rupees(purse.balance)} with ${purse.tickets} tickets.`,
    specs: ['₹ 500 · 500 play credit', '₹ 1,000 · 1,150 play credit', '₹ 2,000 · 2,400 play credit', 'Tickets never expire; cards are reusable', 'Open 11.00 to 23.00, last play 22.30'],
    choices: { label: 'Top up', options: ['₹ 500', '₹ 1,000', '₹ 2,000'] },
    action: { label: 'Pay', run: (pick) => topUp(pick === '₹ 2,000' ? 2000 : pick === '₹ 1,000' ? 1000 : 500) },
  }
}

const PRIZES: [string, number][] = [
  ['Sticker sheet', 50], ['Bouncy ball', 120], ['Plush keyring', 400], ['Racing cap', 900],
  ['Small plush bear', 1800], ['Board game', 3500], ['Big plush bunny', 6000], ['Wireless headphones', 14000], ['Hoverboard', 48000],
]

function prizeCard(): Omit<EquipmentInfo, 'place'> {
  return {
    title: 'Prize Shop',
    kind: 'Hub · Redemption',
    body: `Tickets won at any machine are counted onto your play card and spent here. You have ${purse.tickets} tickets.`,
    specs: PRIZES.map(([n, t]) => `${n} · ${t.toLocaleString('en-IN')} tickets`),
    choices: { label: 'Redeem', options: PRIZES.map(([n]) => n) },
    action: {
      label: 'Collect',
      run: (pick) => {
        const found = PRIZES.find(([n]) => n === pick)
        if (!found) return 'Choose a prize from the list.'
        if (purse.tickets < found[1]) return `${found[0]} costs ${found[1].toLocaleString('en-IN')} tickets; you have ${purse.tickets}. Keep playing!`
        purse.tickets -= found[1]
        return `${found[0]} is yours. ${purse.tickets} tickets left on the card.`
      },
    },
  }
}

function bookingCard(title: string, kind: string, body: string, specs: string[], options: string[], price: number): Omit<EquipmentInfo, 'place'> {
  return {
    title,
    kind,
    body,
    specs,
    choices: { label: 'Book', options },
    action: {
      label: `Confirm · ${rupees(price)}`,
      run: (pick) => {
        if (!pick) return 'Choose a slot first.'
        purse.bookings.push(`${title}: ${pick}`)
        if (price && purse.balance >= price) {
          purse.balance -= price
          return `Booked — ${pick}. ${rupees(price)} taken off your play card, ${rupees(purse.balance)} left. Please come to the desk five minutes before.`
        }
        return price
          ? `Booked — ${pick}. ${rupees(price)} to pay at the desk (your card has ${rupees(purse.balance)} on it). Please come five minutes before.`
          : `Booked — ${pick}. Please come to the desk five minutes before.`
      },
    },
  }
}

/* ---------- the hall ---------- */

export function buildGameZone(e: FloorCtx) {
  const hall = e.plan.hall!
  resetPanels()
  purse.balance = 0
  purse.tickets = 0
  purse.bookings.length = 0
  const u: Unit = { id: hall.id, name: hall.name, use: '', kind: 'shop', rects: hall.rects, fronts: hall.doors }
  const s = openShop(e, u)
  const gm = gameMaterials(e)
  const Y = s.y
  const TOP = e.soffit - Y
  floors(s, gm)
  linings(s, gm, TOP)
  ceilings(s, gm, Y, TOP)
  bowling(s, gm)
  midway(s, gm)
  vrArena(s, gm)
  hub(s, gm)
  paddock(s, gm)
  park(s, gm)
  hallLight(s, gm, Y)
  return s
}

/** A box in hall coordinates. */
const boxOf = (s: Shop, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: Material, cast = true) =>
  bx(s.e, s.g, x0, x1, s.y + y0, s.y + y1, z0, z1, mat, cast)

/* ---------- floors ---------- */

function floors(s: Shop, gm: GameMaterials) {
  const { e, g, y } = s
  const sheet = (r: Rect, mat: Material, lift = 0.006) => flat(g, clipped(e, r), y + lift, mat, false, [], 'game_floor')
  // The whole hall in the arcade's deep loop pile, then each zone's own finish over it.
  for (const r of e.plan.hall!.rects) sheet(r, gm.carpet)
  sheet([WX, NX, SZ, BOWL_Z], gm.carpetWarm, 0.007)
  sheet([7.85, 13.3, MID_Z, 3.45], gm.resin, 0.007)
  sheet([13.3, NX, MID_Z, 3.45], gm.resin, 0.007)
  for (const z of [-2.5, 0.0, 2.5]) neonRun(gm, g, [[9.8, y + 0.012, z], [13.0, y + 0.012, z]], '#2f7cff', false, 0.009)
  sheet([7.85, RACE_X, 3.45, KIDS_ZW], gm.terrazzo, 0.007)
  sheet([RACE_X, NX, 3.45, KIDS_Z], gm.std({ color: '#15171d', roughness: 0.55 }, 0.3), 0.007)
  sheet([7.85, KIDS_STEP, KIDS_ZW, EZ], gm.playMat, 0.007)
  sheet([KIDS_STEP, NX, KIDS_Z, EZ], gm.playMat, 0.007)
  // The midway's walking lane, marked out in a darker loop pile with a light line down each side.
  sheet([WX, NX, -5.0, -4.1], gm.std({ color: '#120f24', roughness: 0.96 }, 0.03), 0.008)
  for (const z of [-5.0, -4.1]) neonRun(gm, g, [[WX + 0.2, y + 0.011, z], [NX - 0.2, y + 0.011, z]], '#36e0ff', false, 0.008)
}

/* ---------- wall linings and the rooms' partitions ---------- */

function linings(s: Shop, gm: GameMaterials, TOP: number) {
  const { g } = s
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: Material, cast = true) => boxOf(s, x0, x1, y0, y1, z0, z1, mat, cast)

  /* the bowling room: oak battens on three sides, with lit trophy niches */
  box(WX, NX, 0, 3.4, SZ, SZ + 0.06, gm.oakBatten)
  box(WX, WX + 0.06, 0, 3.4, SZ, BOWL_Z, gm.oakBatten)
  box(NX - 0.06, NX, 0, 3.4, SZ, BOWL_Z, gm.ribPanel)
  box(WX, NX, 3.4, TOP, SZ, SZ + 0.06, gm.charcoal, false)
  box(WX, WX + 0.06, 3.4, TOP, SZ, BOWL_Z, gm.charcoal, false)
  for (let i = 0; i < 4; i++) {
    const x = 3.4 + i * 3.6
    trophyNiche(gm, g, x, s.y + 1.1, SZ + 0.065, 1.5, 1.1)
    for (let j = 0; j < 4; j++) trophy(gm, g, x - 0.55 + j * 0.36, s.y + 1.62, SZ + 0.2, 0.26)
    for (let j = 0; j < 3; j++) trophy(gm, g, x - 0.4 + j * 0.4, s.y + 1.14, SZ + 0.2, 0.3)
  }

  /* the wall between the lanes and the midway: oak on the alley side, black on the arcade side,
     with the entrance at its west end and a long glazed screen so the midway sees the game */
  const DOOR = [-2.9, -1.3]
  const GLASS = [0.6, 8.2]
  const seg = (x0: number, x1: number) => {
    box(x0, x1, 0, TOP, BOWL_Z - 0.1, BOWL_Z, gm.oakBatten)
    box(x0, x1, 0, TOP, BOWL_Z, BOWL_Z + 0.1, gm.ribPanel)
  }
  seg(WX, DOOR[0])
  seg(DOOR[1], GLASS[0])
  seg(GLASS[1], NX)
  // The head over the entrance, and the portal round it.
  box(DOOR[0], DOOR[1], 2.4, TOP, BOWL_Z - 0.1, BOWL_Z + 0.1, gm.ribPanel)
  for (const x of DOOR) box(x - 0.06, x + 0.06, 0, 2.52, BOWL_Z - 0.16, BOWL_Z + 0.16, gm.brass)
  box(DOOR[0] - 0.06, DOOR[1] + 0.06, 2.4, 2.52, BOWL_Z - 0.16, BOWL_Z + 0.16, gm.brass)
  // The glazed screen: a solid base, glass above it, a bronze head.
  box(GLASS[0], GLASS[1], 0, 0.95, BOWL_Z - 0.1, BOWL_Z, gm.darkTimber)
  box(GLASS[0], GLASS[1], 0, 0.95, BOWL_Z, BOWL_Z + 0.1, gm.ribPanel)
  box(GLASS[0], GLASS[1], 0.95, 2.9, BOWL_Z - 0.03, BOWL_Z - 0.018, gm.glass, false)
  box(GLASS[0], GLASS[1], 2.9, TOP, BOWL_Z - 0.1, BOWL_Z + 0.1, gm.ribPanel)
  for (let i = 0; i <= 4; i++) {
    const x = GLASS[0] + (i * (GLASS[1] - GLASS[0])) / 4
    box(x - 0.03, x + 0.03, 0.95, 2.9, BOWL_Z - 0.06, BOWL_Z + 0.02, gm.brass)
  }
  box(GLASS[0], GLASS[1], 2.86, 2.94, BOWL_Z - 0.08, BOWL_Z + 0.02, gm.brass)

  /* the midway: a ribbed black lining along the north wall, and the balustrade's back */
  box(NX - 0.06, NX, 0, TOP, BOWL_Z, MID_Z, gm.ribPanel, false)
  box(WX, WX + 0.06, 0, TOP, BOWL_Z, DOOR_WEST[0], gm.ribPanel, false)
  box(WX, WX + 0.06, 0, TOP, DOOR_WEST[1], MID_Z, gm.ribPanel, false)
  box(WX, WX + 0.06, DOOR_H, TOP, DOOR_WEST[0], DOOR_WEST[1], gm.ribPanel, false)
  // The way in from the lift lobby: a brass threshold and the midway's name over it.
  box(WX - 0.08, WX + 0.14, 0.004, 0.016, DOOR_WEST[0] + 0.02, DOOR_WEST[1] - 0.02, gm.brass, false)
  {
    const sign = at(g, WX - 0.1, s.y + 2.5, (DOOR_WEST[0] + DOOR_WEST[1]) / 2, -PI / 2)
    mesh(sign, new BoxGeometry(2.6, 0.56, 0.08), gm.glossBlack, 0, 0, 0.04, false)
    mesh(sign, new PlaneGeometry(2.46, 0.44), panel(gm, 'west_sign', 1024, 184, wordSign('Terranova Play', 'The midway · arcade · bowling', '#36e0ff'), 1.6), 0, 0, 0.085, false)
  }

  /* the play park's perimeter: the straight north wall lined cream, the curved glass kerbed */
  box(NX - 0.06, NX, 0, TOP, KIDS_Z, 8.46, gm.cream, false)
  {
    const cx = 13.36
    const cz = 8.5
    const R = 4.63
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * (PI / 2)
      const a1 = ((i + 1) / 16) * (PI / 2)
      const p0 = [cx + Math.cos(a0) * R, cz + Math.sin(a0) * R]
      const p1 = [cx + Math.cos(a1) * R, cz + Math.sin(a1) * R]
      const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.02
      const seg = at(g, mid[0], s.y, mid[1], Math.atan2(p1[0] - p0[0], p1[1] - p0[1]))
      // A padded kerb, a cream dado with the park's mural band on it, and glass above.
      mesh(seg, new BoxGeometry(0.1, 0.52, len), gm.std({ color: '#efe9de', roughness: 0.84 }, 0.1), -0.06, 0.26, 0, false)
      mesh(seg, new CylinderGeometry(0.08, 0.08, len, 10), gm.foam(PLAY.sage), -0.06, 0.52, 0, false).rotation.x = PI / 2
      mesh(seg, new BoxGeometry(0.09, 1.65, len), gm.std({ color: '#efe9de', roughness: 0.86 }, 0.1), -0.065, 1.42, 0, false)
      const band = mesh(seg, new PlaneGeometry(len, 0.72), panel(gm, `kp_mural${i % 4}`, 512, 256, mural(i), 0.5), -0.11, 1.5, 0, false)
      band.rotation.y = PI / 2
      mesh(seg, new BoxGeometry(0.09, 0.06, len), gm.foam(PLAY.clay), -0.065, 2.26, 0, false)
      mesh(seg, new BoxGeometry(0.05, 0.08, len), gm.lit('#ffeccd', 0.7), -0.085, 2.42, 0, false)
    }
  }

  /* the play park's wall, with its gate */
  const GATE = [9.4, 11.3]
  const parkOut = gm.std({ color: '#efe9de', roughness: 0.84 }, 0.1)
  const parkIn = gm.std({ color: '#e5ded0', roughness: 0.84 }, 0.1)
  // The west bay, set back to KIDS_ZW, with the gate in it.
  for (const [a, b] of [[7.85, GATE[0]], [GATE[1], KIDS_STEP + 0.09]]) {
    box(a, b, 0, TOP, KIDS_ZW - 0.09, KIDS_ZW, parkOut)
    box(a, b, 0, TOP, KIDS_ZW, KIDS_ZW + 0.09, parkIn)
  }
  box(GATE[0], GATE[1], 2.5, TOP, KIDS_ZW - 0.09, KIDS_ZW + 0.09, parkOut)
  // The step itself, and the east bay on the original line.
  box(KIDS_STEP, KIDS_STEP + 0.09, 0, TOP, KIDS_Z, KIDS_ZW, parkOut)
  box(KIDS_STEP, NX, 0, TOP, KIDS_Z - 0.09, KIDS_Z, parkOut)
  box(KIDS_STEP, NX, 0, TOP, KIDS_Z, KIDS_Z + 0.09, parkIn)

  /* the racing paddock's partition, open at its south end */
  box(RACE_X, RACE_X + 0.09, 0, TOP, 5.3, KIDS_Z, gm.graphite)
  box(RACE_X, RACE_X + 0.09, 2.5, TOP, 3.45, 5.3, gm.graphite)

  /* the hall's frontage on the atrium gallery: a bronze fascia, the name, and lit poster boxes */
  for (const [z0, z1] of [[-3.45, DOOR_MAIN[0]], [DOOR_MAIN[1], EZ]] as const) {
    box(7.64, 7.7, 0, 3.0, z0, z1, gm.plumWall, false)
    box(7.6, 7.7, 3.0, 3.6, z0, z1, gm.bronze, false)
    box(7.58, 7.7, 2.94, 3.0, z0, z1, gm.brass, false)
    ledChannel(gm, g, [7.62, s.y + 2.92, z0 + 0.1], [7.62, s.y + 2.92, z1 - 0.1], '#ff3fa4', true, 0.035)
  }
  // The fascia carries on over the entrance, with the hall's name on it.
  box(7.6, 7.7, DOOR_H + 0.14, 3.6, DOOR_MAIN[0], DOOR_MAIN[1], gm.bronze, false)
  box(7.58, 7.7, DOOR_H + 0.08, DOOR_H + 0.14, DOOR_MAIN[0], DOOR_MAIN[1], gm.brass, false)
  for (const [z, w2, key, art] of [
    [(DOOR_MAIN[0] + DOOR_MAIN[1]) / 2, 3.0, 'front_name', wordSign('Terranova Play', 'Bowling · Arcade · VR · Children\'s park', '#ff3fa4')],
    [1.0, 2.2, 'front_strap', wordSign('Four Lanes · VR', 'Entrance to your right', '#2f7cff')],
    [10.4, 2.4, 'front_kids', wordSign('Little Terra', 'The children\'s park · ages 1 to 10', '#e8734a')],
  ] as const) {
    const sign = at(g, 7.57, s.y + 3.3, z, -PI / 2)
    mesh(sign, new PlaneGeometry(w2, 0.46), panel(gm, key, 1024, 196, art, 1.6), 0, 0, 0, false)
  }
  for (const [z, key, art] of [
    [-1.4, 'poster_bowl', wordSign('Four Lanes', 'Boutique bowling', '#ffb84a')],
    [2.4, 'poster_vr', wordSign('VR Arena', 'Motion · Flight', '#2f7cff')],
    [9.9, 'poster_soft', wordSign('Soft Play', 'Under 10s', '#3f9e8c')],
    [12.0, 'poster_party', wordSign('Parties', 'Lanes · Play · Prizes', '#c05f8e')],
  ] as const) {
    const box2 = at(g, 7.6, s.y + 1.7, z, -PI / 2)
    mesh(box2, new BoxGeometry(1.1, 1.7, 0.06), gm.glossBlack, 0, 0, -0.04, false)
    mesh(box2, new PlaneGeometry(1.0, 1.6), panel(gm, key, 512, 820, art, 1.3), 0, 0, 0.001, false)
  }

  /* the paddock's north wall and the dark side of the park's wall */
  box(NX - 0.06, NX, 0, TOP, 3.45, 8.4, gm.graphite, false)
  box(RACE_X, NX, 0, TOP, KIDS_Z - 0.1, KIDS_Z - 0.09, gm.graphite, false)
  ledChannel(gm, g, [RACE_X + 0.3, s.y + 2.6, KIDS_Z - 0.12], [NX - 0.3, s.y + 2.6, KIDS_Z - 0.12], '#ff3f3f', true, 0.04)

  /* the fire stair's block stands in the middle of the arena: faced in dark panelling all round */
  // (its enclosure is 0.2 thick outside the stair's zone: faces at x 13.1 / 16.8, z −3.4 / 3.5)
  for (const [x0, x1, z0, z1] of [[13.04, 13.1, -3.46, 3.56], [16.8, 16.86, -3.46, 3.56], [13.04, 16.86, -3.46, -3.4], [13.04, 16.86, 3.5, 3.56]] as const)
    box(x0, x1, 0, TOP, z0, z1, gm.ribPanel, false)
  ledChannel(gm, g, [13.02, s.y + 2.5, -3.3], [13.02, s.y + 2.5, 3.4], '#2f7cff', true, 0.045)
  ledChannel(gm, g, [13.1, s.y + 2.5, -3.48], [16.8, s.y + 2.5, -3.48], '#2f7cff', true, 0.045)

  /* the hall's own walls on the arena and hub side, lined to match */
  box(7.9, 7.96, 0, TOP, MID_Z, 3.45, gm.ribPanel, false)
  const hubWall = gm.std({ color: '#efe9de', roughness: 0.84 }, 0.1)
  box(7.9, 7.96, 0, TOP, 3.45, DOOR_MAIN[0], hubWall, false)
  box(7.9, 7.96, 0, TOP, DOOR_MAIN[1], EZ, hubWall, false)
  box(7.9, 7.96, DOOR_H, TOP, DOOR_MAIN[0], DOOR_MAIN[1], hubWall, false)
  // The way in from the escalator landing: a brass threshold across the opening.
  box(7.76, 8.02, 0.004, 0.016, DOOR_MAIN[0] + 0.02, DOOR_MAIN[1] - 0.02, gm.brass, false)
  box(NX - 0.06, NX, 0, TOP, MID_Z, 3.45, gm.ribPanel, false)
}

/* ---------- ceilings ---------- */

function ceilings(s: Shop, gm: GameMaterials, Y: number, TOP: number) {
  const { e, g } = s
  const sheet = (r: Rect, h: number, mat: Material) => flat(g, clipped(e, r), Y + h, mat, true, [], 'game_ceiling')
  // Over the whole hall: the slab's soffit, painted black, with the services on it.
  for (const r of e.plan.hall!.rects) sheet(r, TOP - 0.02, gm.blackCeiling)

  /* the lanes: a warm oak raft over the run, lit from slots down its length */
  sheet([APPROACH_X - 0.4, NX, SZ, BOWL_Z], 3.3, gm.oakBatten)
  boxOf(s, APPROACH_X - 0.46, APPROACH_X - 0.4, 3.2, 3.32, SZ, BOWL_Z, gm.brass, false)
  for (const z of LANES) {
    ledChannel(gm, g, [APPROACH_X, Y + 3.28, z - 0.5], [16.6, Y + 3.28, z - 0.5], '#ffe3b0', true, 0.045)
    ledChannel(gm, g, [APPROACH_X, Y + 3.28, z + 0.5], [16.6, Y + 3.28, z + 0.5], '#ffe3b0', true, 0.045)
  }
  // Over the settee pit: a dark coffer with the mirrored ball clusters in it.
  sheet([WX, APPROACH_X - 0.4, SZ, BOWL_Z], 3.0, gm.charcoal)
  for (const z of [-14.6, -12.0, -9.6]) ballCluster(gm, g, WX + 0.75, z, Y + 2.98, 0.6, 9, z * 7)

  /* the midway: the black soffit kept open, with trusses, neon ribbons and track spots */
  for (const z of [-7.3, -5.6, -3.9]) {
    boxOf(s, WX, NX, TOP - 0.42, TOP - 0.3, z - 0.06, z + 0.06, gm.blackSteel, false)
    for (let i = 0; i < 26; i++) boxOf(s, WX + 0.3 + i * 0.82, WX + 0.34 + i * 0.82, TOP - 0.3, TOP - 0.06, z - 0.05, z + 0.05, gm.blackSteel, false)
  }
  // Three long light lines down the midway, each a flattened loop turned back at both ends.
  const ribbon = (zc: number, half: number, inset: number, colour: string) => {
    const yy = Y + TOP - 0.5
    const x0 = WX + 0.6 + inset
    const x1 = NX - 0.6 - inset
    const pts: [number, number, number][] = []
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * PI
      pts.push([x1 + Math.sin(a) * half, yy, zc + Math.cos(a) * half])
    }
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * PI
      pts.push([x0 - Math.sin(a) * half, yy, zc - Math.cos(a) * half])
    }
    neonRun(gm, g, pts, colour, true, 0.014)
  }
  ribbon(-5.6, 1.3, 0.0, '#ff3fa4')
  ribbon(-5.6, 0.8, 1.3, '#36e0ff')
  ribbon(-5.6, 0.35, 2.6, '#b45cff')
  for (let i = 0; i < 14; i++) {
    const x = WX + 0.9 + i * 1.5
    for (const z of [-7.3, -3.9]) {
      const sp = at(g, x, Y + TOP - 0.42, z)
      sp.rotation.set(0.7, z < -5 ? 0 : PI, 0)
      mesh(sp, new CylinderGeometry(0.055, 0.07, 0.17, 12), gm.blackSteel, 0, -0.1, 0, false)
      mesh(sp, new CylinderGeometry(0.052, 0.052, 0.012, 12), gm.lit('#fff2dc', 1.5), 0, -0.19, 0, false)
    }
  }

  /* the arena: a dark ceiling with cool light lines running the length of the concourse */
  for (const z of [-2.4, 0.2, 2.8]) ledChannel(gm, g, [8.1, Y + TOP - 0.3, z], [12.9, Y + TOP - 0.3, z], '#2f7cff', true, 0.06)

  /* the hub and the paddock: a plaster raft with a cove, and the paddock's lit chequer */
  sheet([7.85, RACE_X, 3.45, KIDS_ZW], 3.4, gm.std({ color: '#efe9de', roughness: 0.9, emissive: '#2a2622', emissiveIntensity: 0.25 }, 0.05))
  boxOf(s, 7.85, RACE_X, 3.3, 3.4, 3.45, 3.52, gm.cream, false)
  ledChannel(gm, g, [8.0, Y + 3.3, 3.56], [RACE_X - 0.1, Y + 3.3, 3.56], '#ffd9a0', true, 0.05)
  ledChannel(gm, g, [8.0, Y + 3.3, KIDS_ZW - 0.2], [RACE_X - 0.1, Y + 3.3, KIDS_ZW - 0.2], '#ffd9a0', true, 0.05)
  sheet([RACE_X, NX, 3.45, KIDS_Z], 3.2, gm.charcoal)
  for (let i = 0; i < 4; i++) ledChannel(gm, g, [13.4 + i * 1.15, Y + 3.18, 3.7], [13.4 + i * 1.15, Y + 3.18, KIDS_Z - 0.2], '#ff3f3f', true, 0.05)

  /* the play park: a soft white sky with coloured rings over the activities */
  sheet([7.85, KIDS_STEP, KIDS_ZW, EZ], 3.5, gm.std({ color: '#f4efe6', roughness: 0.92, emissive: '#3a352c', emissiveIntensity: 0.3 }, 0.05))
  sheet([KIDS_STEP, NX, KIDS_Z, EZ], 3.5, gm.std({ color: '#f4efe6', roughness: 0.92, emissive: '#3a352c', emissiveIntensity: 0.3 }, 0.05))
  const ring = (x: number, z: number, r: number, colour: string) => {
    mesh(g, new TorusGeometry(r, 0.055, 10, 36), gm.lit(colour, 1.0), x, Y + 3.42, z, false).rotation.x = PI / 2
    mesh(g, new TorusGeometry(r + 0.1, 0.03, 8, 36), gm.whitePlastic, x, Y + 3.46, z, false).rotation.x = PI / 2
  }
  ring(12.5, 10.3, 1.5, '#ffd9a0')
  ring(9.6, 11.2, 0.9, '#8ad8ff')
  ring(15.0, 9.3, 0.8, '#ffb0c8')
}

/* ---------- the bowling room ---------- */

function bowling(s: Shop, gm: GameMaterials) {
  const { g, y: Y } = s
  const lanesGroup = new Group()
  lanesGroup.name = 'bowl_lanes'
  g.add(lanesGroup)
  const bed = at(lanesGroup, 0, Y, 0)
  // One bed under the ball returns and the gap between the pairs, so the run reads as one floor.
  for (const z of RETURNS) mesh(bed, new BoxGeometry(18.2 - APPROACH_X, LANE_Y, RETURN_W), gm.charcoal, (APPROACH_X + 17.9) / 2, LANE_Y / 2, z, false)
  mesh(bed, new BoxGeometry(17.9 - APPROACH_X, LANE_Y, 0.3), gm.charcoal, (APPROACH_X + 17.9) / 2, LANE_Y / 2, -12.15, false)
  // The nose of the bed, chamfered down to the floor at the back of the approach.
  mesh(bed, new BoxGeometry(0.16, LANE_Y, LANES[3] - LANES[0] + LANE_PITCH), gm.brass, APPROACH_X - 0.08, LANE_Y / 2, (LANES[0] + LANES[3]) / 2, false)

  const standing: number[][] = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [2, 4, 5, 7, 8, 9]]
  LANES.forEach((z, i) => lane(gm, bed, { z, index: i + 1, standing: standing[i] }, APPROACH_X))
  // The ball returns, each serving a pair, with its scoring console.
  const colours = ['#1b3fa8', '#b2232b', '#1d6b4f', '#2d2f36', '#7a2c8c', '#c98a1e']
  RETURNS.forEach((z, i) => {
    const r = ballReturn(gm, lanesGroup, z, APPROACH_X, colours.slice(i * 3, i * 3 + 6).concat(colours).slice(0, 6))
    r.g.position.y = Y + LANE_Y
    info(s, r.console, bookingCard('Lane scoring console', `Lanes ${i * 2 + 1} and ${i * 2 + 2}`,
      'The pair\'s console: names in, handicap on or off, and the frame-by-frame scoring that runs to the overhead monitors. Bumpers can be raised for children from here.',
      ['Automatic scoring with slow-motion replay', 'Bumpers raised per bowler, not per lane', 'Up to six bowlers a lane'],
      [`Lane ${i * 2 + 1} · now`, `Lane ${i * 2 + 2} · now`, 'Next free slot'], 0), 0.02)
  })
  // The masking unit over the pin decks, and the pit lights washing down it.
  maskingUnit(gm, g, LANES[0] - LANE_PITCH / 2, LANES[3] + LANE_PITCH / 2, 17.75, Y + 1.15, 2.15, maskArt(1, 4, 'Terranova Lanes'), 'mask')
  boxOf(s, 17.65, NX, 0, 1.15, LANES[0] - LANE_PITCH / 2, LANES[3] + LANE_PITCH / 2, gm.charcoal, false)
  // The overhead scoring monitors, one a lane.
  LANES.forEach((z, i) => {
    const m = scoreMonitor(gm, g, 4.2, Y + 2.72, z, `Lane ${i + 1}`, [['X'], ['9', '/'], ['7', '2'], ['X'], ['8', '/']], 96 + i * 7, i === 1)
    for (const dz of [-0.42, 0.42]) mesh(g, new CylinderGeometry(0.008, 0.008, 0.58, 6), gm.blackSteel, 4.2, Y + 3.29, z + dz, false)
    info(s, m.g, note(`Lane ${i + 1} · overhead scoring`, 'Bowling · Scoring',
      'The lane\'s own monitor, hung off the oak raft: frame scoring both sides, the bowler up shown in blue, and the replay of every strike.',
      ['Boutique lanes: 15.6 m from foul line to head pin', 'Synthetic pin deck, string pinsetters', 'Bumper rails for children']), 0.02)
  })
  // The settee pit: a pair of settees and a table to each pair of lanes.
  for (const z of [-14.06, -10.24]) {
    settee(gm, g, WX + 0.5, z - 0.95, 0, 1.5, gm.leatherTan).position.y = Y
    settee(gm, g, WX + 0.5, z + 0.95, 0, 1.5, gm.leatherOlive).position.y = Y
    pitTable(gm, g, WX + 0.98, z, 0.3).position.y = Y
  }
  // The house ball and shoe racks, by the way in.
  const rack = ballRack(gm, g, WX + 0.32, -9.3, 0, 2.0, colours.concat(colours).slice(0, 8))
  rack.position.y = Y
  info(s, rack, note('House balls and shoes', 'Bowling · Hire',
    'The house rack: balls from 6 to 14 lb drilled for every hand, and hire shoes in sizes from children\'s 10 to UK 13, sanitised between games.',
    ['Balls 6–14 lb, conventional and fingertip drill', 'Shoe hire included in a game', 'Children\'s bumper balls on the lower rail']), 0.02)
  // The lane desk at the entrance.
  const desk = at(g, 0.7, Y, -8.9)
  desk.rotation.y = PI
  mesh(desk, new BoxGeometry(2.6, 1.02, 0.66), gm.darkTimber, 0, 0.51, 0)
  mesh(desk, new BoxGeometry(2.72, 0.06, 0.78), gm.std({ color: '#2b2a2e', roughness: 0.2 }, 0.7), 0, 1.05, 0, false)
  ledChannel(gm, desk, [-1.3, 0.12, 0.34], [1.3, 0.12, 0.34], '#ffb84a', true, 0.03)
  mesh(desk, new PlaneGeometry(1.5, 0.42), panel(gm, 'bowl_sign', 768, 216, wordSign('Terranova Lanes', 'Four boutique lanes', '#ffb84a'), 1.5), 0, 1.72, 0.1, false)
  for (const sx of [-1, 1]) mesh(desk, new CylinderGeometry(0.012, 0.012, 0.62, 6), gm.brass, sx * 0.7, 1.4, 0.1, false)
  info(s, desk, bookingCard('Terranova Lanes', 'Bowling · Lane desk',
    'Four boutique lanes in a room of their own, in oiled maple under an oak raft, with the settee pit behind the approach, ball returns between the pairs and automatic scoring overhead.',
    ['₹ 450 a game a bowler, shoes included', '₹ 1,600 an hour a lane off peak', 'Bumpers and lightweight balls for children', 'Lane parties: ten bowlers, two lanes, two hours'],
    ['Lane 1 · 19.00', 'Lane 2 · 19.00', 'Lane 3 · 20.30', 'Lane 4 · 20.30'], 1600), 0.03)
}

/* ---------- the midway ---------- */

const ARC: Record<string, CabArt> = {
  rally: { title: 'Dakar Rally', sub: 'Two player', body: '#c42b33', accent: '#ffd23f', scene: raceScene(2), motif: 'wheel' },
  circuit: { title: 'Circuit Pro', sub: 'Championship', body: '#1f49b5', accent: '#36e0ff', scene: raceScene(7, true), motif: 'wheel' },
  bike: { title: 'Street Rider', sub: 'Lean to steer', body: '#e8591f', accent: '#ffd23f', scene: raceScene(11), motif: 'bolt' },
  strike: { title: 'Zero Hour', sub: 'Co-op shooter', body: '#2b2f38', accent: '#49ff9b', scene: shooterScene(3), motif: 'target' },
  beat: { title: 'Beat Station', sub: 'Dance floor', body: '#5a2a6b', accent: '#ff3fa4', scene: rhythmScene(5), motif: 'note' },
  fighter: { title: 'Iron Fist VII', sub: 'Versus', body: '#1d8f8a', accent: '#ffd23f', scene: attract('Iron Fist VII', 'Round one · Fight', '#123a3a', '#ffd23f', 9), motif: 'bolt' },
  puzzle: { title: 'Block Drop', sub: 'Classic', body: '#e8b324', accent: '#1f49b5', scene: attract('Block Drop', 'Stack · Clear · Repeat', '#2a2410', '#ffd23f', 13), motif: 'none' },
  space: { title: 'Nebula Run', sub: 'Arcade classic', body: '#2b2f38', accent: '#b45cff', scene: attract('Nebula Run', 'Three lives', '#190f2a', '#b45cff', 17), motif: 'bolt' },
  kart: { title: 'Mini Kart Dash', sub: 'Family', body: '#3f9e8c', accent: '#ffd23f', scene: raceScene(23), motif: 'wheel' },
}

function midway(s: Shop, gm: GameMaterials) {
  const { g, y: Y } = s
  const base = at(g, 0, Y, 0)
  const WALL = BOWL_Z + 0.1

  // Basketball lanes and alley rollers, backs to the alley wall.
  for (const [x, colour] of [[-0.5, '#c42b33'], [0.62, '#1f49b5']] as const) {
    const m = basketball(gm, base, x, WALL + 1.175, 0, colour, `hoop${x}`)
    info(s, m, playCard('Hoop Fever', 'Basketball', 'The sixty-second shoot-out: three balls on the rack, the hoop sliding away as the clock runs down, and a bonus round for a streak.',
      ['Two can play head to head', 'Ball return and ticket payout', 'Lane 2.35 m, rim at 2.1 m'], 60, [20, 180]), 0.02)
  }
  for (const [x, colour] of [[1.95, '#1d8f8a'], [2.85, '#e8b324']] as const) {
    const m = alleyRoller(gm, base, x, WALL + 1.3, 0, colour, `roll${x}`)
    info(s, m, playCard('Alley Roller', 'Ball roller', 'Nine balls up the lane and over the jump into the rings: the small corner pockets pay a hundred.',
      ['Nine balls a game', 'Rings score 10 to 100', 'Netted hood, ball return'], 50, [15, 140]), 0.02)
  }

  // The open bay: air hockey and table football, clear of the walking lane.
  for (const x of [4.9, 8.2]) {
    const t = airHockey(gm, base, x, -6.2, PI / 2, `ah${x}`)
    info(s, t.g, playCard('Air Hockey', 'Table game', 'A full-size 8 ft table on its blower, with overhead scoring and the puck returned to the server.',
      ['2.44 × 1.37 m tournament table', 'Seven goals wins', 'Two to four players'], 80, [10, 60]), 0.03)
  }
  for (const x of [6.5, 10.6]) {
    const t = foosball(gm, base, x, -5.4, 0, `fb${x}`)
    info(s, t, playCard('Table Football', 'Table game', 'A hardwood table with counter-balanced men, eight rods a side and a ball return at each end.',
      ['Eight rods, eleven men a side', 'Ten goals wins', 'Two or four players'], 80, [10, 50]), 0.03)
  }

  // The dance platform, the light-gun cabinet and the video row along the alley wall.
  const dance = danceMachine(gm, base, 12.0, WALL + 0.67, 0, ARC.beat, 'beat')
  info(s, dance.g, playCard('Beat Station', 'Dance machine', 'Two lit stages of nine panels each, a library of three hundred tracks and four difficulties, with the safety bar behind you.',
    ['Two players side by side', 'Steps scored on timing, not force', 'Headphone socket for quiet play'], 100, [20, 120]), 0.04)
  const shoot = shooterCab(gm, base, 14.4, WALL + 0.46, 0, ARC.strike, 'strike')
  info(s, shoot.g, playCard('Zero Hour', 'Light-gun shooter', 'A co-op rail shooter on a 55-inch screen, two recoil guns on their leads, and a continue every time the squad goes down.',
    ['Two players, co-operative', 'Recoil guns with reload pedal', 'Six stages, boss at each'], 90, [15, 100]), 0.03)
  for (const [i, art] of [ARC.fighter, ARC.puzzle, ARC.space].entries()) {
    const c = upright(gm, base, 15.9 + i * 0.84, WALL + 0.43, 0, art, `up${i}`)
    info(s, c.g, playCard(art.title, 'Video cabinet', 'A 27-inch upright with its original control layout: two sticks, six buttons a side, and the cabinet art under the marquee.',
      ['Two players', 'Three credits a go', 'High score table kept on the cabinet'], 40, [5, 60]), 0.02)
  }

  // Against the north wall: the racing cabinets and the bike, facing the walking lane.
  const cab1 = racingCab(gm, base, NX - 1.1, -7.1, -PI / 2, ARC.rally, 'rally', true)
  info(s, cab1.g, playCard('Dakar Rally', 'Racing cabinet', 'A sit-down racer with a force-feedback wheel, three screens and a six-speed shifter, linked to the cabinet beside it.',
    ['Two cabinets linked', 'Force feedback wheel and clutch', 'Six tracks, three classes'], 120, [25, 150]), 0.03)
  const cab2 = racingCab(gm, base, NX - 1.1, -5.4, -PI / 2, ARC.circuit, 'circuit', true)
  info(s, cab2.g, playCard('Circuit Pro', 'Racing cabinet', 'The night championship: the same rig in blue, linked so two can race each other over three laps.',
    ['Linked play, split screen off', 'Seat and pedals adjustable', 'Ghost of the day\'s fastest lap'], 120, [25, 150]), 0.03)
  const bike = bikeCab(gm, base, NX - 1.15, -3.0, -PI / 2, ARC.bike, 'bike')
  info(s, bike.g, playCard('Street Rider', 'Motorcycle racer', 'Lean the bike to steer it: a full-size body on its mounts in front of a 43-inch screen, with a throttle and brake that bite.',
    ['Leaning cabinet, adjustable resistance', 'Four city circuits', 'Height limit: 1.3 m'], 110, [20, 140]), 0.03)

  // The cranes and the ticket machines, on the way to the prize shop.
  const crane = (x: number, z: number, colour: string, seed: number) => {
    const m = clawMachine(gm, base, x, z, -PI / 2, colour, `claw${seed}`, (host) => prizeHeap(gm, host, seed, 12))
    info(s, m, playCard('Prize Crane', 'Crane machine', 'Three tries at the heap: the claw drops where you leave it, closes, and holds just long enough — the prize is yours, not a ticket payout.',
      ['Prizes from the heap, won outright', 'Three goes a play', 'Restocked through the day'], 100, [0, 0], {
      action: {
        label: 'Play · ₹ 100',
        run: () => {
          if (purse.balance < 100) return `Your play card has ${rupees(purse.balance)} on it. Top it up at the hub.`
          purse.balance -= 100
          const won = Math.random() < 0.38
          return won
            ? `The claw holds! A plush comes down the chute. ${rupees(purse.balance)} left on your card.`
            : `So close — it slipped at the chute. ${rupees(purse.balance)} left on your card. Two more tries?`
        },
      },
    }), 0.02)
  }
  crane(NX - 0.5, -6.9, '#c42b33', 3)
  crane(NX - 0.5, -5.95, '#1d8f8a', 5)
  const whack = whackMachine(gm, base, NX - 0.45, -4.9, -PI / 2, '#e8b324', 'mole')
  info(s, whack, playCard('Mole Mania', 'Redemption', 'A padded mallet, five holes and ninety seconds: the moles come faster every ten hits, and the tickets run out of the slot.',
    ['Soft mallet on a lanyard', 'Ticket payout', 'From four years old'], 50, [20, 200]), 0.02)

  // The ticket feature wall between the deep machines and the dance stage.
  const wall = at(g, 7.6, Y, WALL + 0.06)
  mesh(wall, new BoxGeometry(6.4, 2.6, 0.12), gm.plumWall, 0, 1.3, 0, false)
  mesh(wall, new PlaneGeometry(5.6, 1.5), panel(gm, 'mid_board', 1024, 288, board('Today at the midway', [
    ['Hoop Fever · high score', '1,480'], ['Alley Roller · high score', '920'], ['Beat Station · top combo', '318'], ['Dakar Rally · fastest lap', '01:08.4'],
  ], '#ff3fa4', 'Scores reset every Monday · tickets never expire'), 1.4), 0, 1.6, 0.07, false)
  ledChannel(gm, wall, [-3.1, 0.1, 0.1], [3.1, 0.1, 0.1], '#ff3fa4', true, 0.04)
  info(s, wall, note('Midway leaderboard', 'Arcade · Scores',
    'The week\'s best on every machine, read off the cards as they are played, with the day\'s ticket jackpot at the foot.',
    ['Scores read from the card readers', 'Weekly reset, Monday 11.00', 'Jackpot paid in tickets']), 0.02)

  // The hanging sign over the midway, and a bench at the balustrade.
  const sign = at(g, 5.0, Y + 3.0, MID_Z - 0.5)
  mesh(sign, new BoxGeometry(3.4, 0.76, 0.14), gm.glossBlack, 0, 0, 0, false)
  for (const sz of [-1, 1]) mesh(sign, new PlaneGeometry(3.2, 0.62), panel(gm, 'mid_sign', 1024, 200, wordSign('The Midway', 'Arcade · Prizes · Tickets', '#36e0ff'), 1.6), 0, 0, sz * 0.075, false).rotation.y = sz > 0 ? 0 : PI
  for (const sx of [-1.4, 1.4]) mesh(sign, new CylinderGeometry(0.008, 0.008, 1.1, 6), gm.blackSteel, sx, 0.93, 0, false)
}

/* ---------- the virtual reality arena ---------- */

function vrArena(s: Shop, gm: GameMaterials) {
  const { g, y: Y } = s
  const base = at(g, 0, Y, 0)
  // The glass rail that keeps the concourse clear of the arena.
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0)
    const r = at(base, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0))
    mesh(r, new BoxGeometry(0.06, 0.06, len), gm.brushed, 0, 0.03, 0, false)
    mesh(r, new BoxGeometry(0.012, 0.86, len - 0.02), gm.glass, 0, 0.5, 0, false)
    mesh(r, new CylinderGeometry(0.024, 0.024, len, 10), gm.brushed, 0, 0.95, 0, false).rotation.x = PI / 2
    ledChannel(gm, r, [0, 0.07, -len / 2 + 0.05], [0, 0.07, len / 2 - 0.05], '#2f7cff', false, 0.022)
  }
  rail(9.55, -3.3, 9.55, -0.6)
  rail(9.55, 0.9, 9.55, 3.3)

  // The two-seat motion platform, with the spectators' screen behind it.
  const pod = motionPod(gm, base, 11.2, -1.2, 0)
  info(s, pod.g, bookingCard('Orbital Rescue', 'VR · Motion platform',
    'Two seats on a three-actuator platform that pitches and rolls with the ride, headsets on their hooks and the spectators\' feed on the screen behind. Eight minutes a flight.',
    ['Two players a flight, eight minutes', '₹ 450 a player', 'From 1.2 m tall; not for anyone prone to motion sickness', 'Headsets sanitised with UV between flights'],
    ['19.00', '19.20', '19.40', '20.00'], 450), 0.05)
  // The flight capsule.
  const fs = flightSim(gm, base, 11.2, 2.0, 0)
  info(s, fs.pod, bookingCard('Sky Runner', 'VR · Flight capsule',
    'An enclosed capsule on a yaw ring: stick, throttle and rudder under a canopy that lifts, and a headset that puts you over the Deccan at five thousand feet.',
    ['One pilot, twelve minutes', '₹ 600 a flight', 'Canopy lifts; the seat does not invert', 'Dual controls for an instructor on the screen'],
    ['19.00', '19.30', '20.00'], 600), 0.05)
  // The kit: headset stands by the gate, lockers against the stair wall.
  for (const [x, z] of [[10.1, 3.05], [12.5, -2.9]] as const) {
    const st = headsetStand(gm, base, x, z, x > 11 ? -PI / 2 : PI / 2)
    info(s, st, note('VR headset and controllers', 'VR · Kit',
      'A standalone headset on its charging horn with the two hand controllers in their cradles: four pancake-lens displays a pair, inside-out tracking, no cable to the floor.',
      ['2064 × 2208 an eye, 90 Hz', 'Inside-out tracking, no base stations', 'Fresh face liner a player, UV cabinet between sessions']), 0.02)
  }
  const lock = lockerBank(gm, base, 12.72, 0.6, -PI / 2, 4)
  info(s, lock, note('Kit lockers', 'VR · Storage',
    'Twelve lockers for bags, glasses and phones before a session, each on a digital lock read from the play card.',
    ['Opened with the play card', 'Twelve lockers, three sizes', 'Cleared nightly']), 0.02)
  // The staff console at the gate.
  const desk = at(base, 9.9, 0, -3.0)
  desk.rotation.y = PI / 2
  mesh(desk, new BoxGeometry(1.5, 1.0, 0.58), gm.graphite, 0, 0.5, 0)
  mesh(desk, new BoxGeometry(1.6, 0.05, 0.68), gm.std({ color: '#1d2129', roughness: 0.25 }, 0.6), 0, 1.03, 0, false)
  ledChannel(gm, desk, [-0.74, 0.1, 0.3], [0.74, 0.1, 0.3], '#2f7cff', true, 0.03)
  const feed = liveScreen(gm, 768, 384, vrFeed('ORBITAL RESCUE', '#2f7cff'), 1.3)
  mesh(desk, new PlaneGeometry(0.5, 0.26), feed.mat, 0, 1.2, -0.1, false).rotation.x = -0.4
  // The spectators' wall on the stair block: a big screen with the live feed and the session board.
  const wall = at(base, 13.0, 0, 0.0)
  wall.rotation.y = -PI / 2
  mesh(wall, new BoxGeometry(3.4, 1.9, 0.08), gm.glossBlack, 0, 1.75, 0, false)
  const big = liveScreen(gm, 1024, 512, vrFeed('FREE ROAM · SQUAD 3', '#49d0ff'), 1.35)
  mesh(wall, new PlaneGeometry(3.24, 1.74), big.mat, 0, 1.75, 0.05, false)
  ledChannel(gm, wall, [-1.7, 0.75, 0.06], [1.7, 0.75, 0.06], '#2f7cff', true, 0.04)
  mesh(wall, new PlaneGeometry(1.6, 0.4), panel(gm, 'vr_board', 768, 192, board('Next sessions', [['Orbital Rescue', '19.20'], ['Sky Runner', '19.30']], '#2f7cff'), 1.4), 0, 0.52, 0.06, false)

  // Two standing stations against the rail, where a single player can drop in.
  for (const z of [-2.2, 2.3]) {
    const pad = at(base, 10.1, 0, z)
    mesh(pad, new CylinderGeometry(0.62, 0.66, 0.08, 24), gm.graphite, 0, 0.04, 0)
    mesh(pad, new CylinderGeometry(0.55, 0.55, 0.012, 24), gm.lit('#2f7cff', 0.5), 0, 0.085, 0, false)
    mesh(pad, new CylinderGeometry(0.035, 0.04, 2.1, 10), gm.brushed, 0, 1.05, -0.5, false)
    mesh(pad, new BoxGeometry(0.06, 0.06, 0.5), gm.brushed, 0, 2.08, -0.26, false)
    mesh(pad, new CylinderGeometry(0.004, 0.004, 0.7, 4), gm.greyPlastic, 0, 1.75, 0.0, false)
    headsetStand(gm, pad, 0.0, -0.74, 0)
  }

  // The arena's name over it.
  const sign = at(g, 11.4, Y + 2.9, -3.35)
  for (const sz of [-1, 1]) mesh(sign, new PlaneGeometry(2.6, 0.56), panel(gm, 'vr_sign', 1024, 220, wordSign('VR Arena', 'Motion · Flight · Free roam', '#2f7cff'), 1.6), 0, 0, sz * 0.05, false).rotation.y = sz > 0 ? 0 : PI
  mesh(sign, new BoxGeometry(2.7, 0.66, 0.08), gm.glossBlack, 0, 0, 0, false)
  for (const sx of [-1.1, 1.1]) mesh(sign, new CylinderGeometry(0.008, 0.008, 1.2, 6), gm.blackSteel, sx, 0.93, 0, false)
  info(s, desk, note('VR arena desk', 'VR · Control',
    'The operator\'s console: the session clock, the spectators\' feed, and the headsets\' charge read off the stands.',
    ['Sessions every twenty minutes', 'Height and health check before a ride', 'Play card books and pays']), 0.02)
}

/* ---------- the hub: play cards and the prize shop ---------- */

function hub(s: Shop, gm: GameMaterials) {
  const { g, y: Y } = s
  const base = at(g, 0, Y, 0)
  // The counter along the partition, in terrazzo with a lit fluted front.
  const desk = at(base, 12.3, 0, 6.25)
  desk.rotation.y = -PI / 2
  mesh(desk, new BoxGeometry(2.6, 1.0, 0.72), gm.std({ color: '#efe9de', roughness: 0.5 }, 0.2), 0, 0.5, 0)
  for (let i = 0; i < 16; i++) mesh(desk, new CylinderGeometry(0.035, 0.035, 0.92, 8, 1, false, -PI / 2, PI), gm.std({ color: '#e5ddcd', roughness: 0.45 }, 0.25), -1.21 + i * 0.162, 0.48, 0.36, false)
  mesh(desk, new BoxGeometry(2.8, 0.06, 0.86), gm.terrazzo, 0, 1.03, 0)
  ledChannel(gm, desk, [-1.25, 0.1, 0.37], [1.25, 0.1, 0.37], '#ffd9a0', true, 0.035)
  // The card dispenser and two terminals on it.
  for (const x of [-0.85, 0.85]) {
    mesh(desk, new BoxGeometry(0.3, 0.06, 0.2), gm.blackSteel, x, 1.09, 0.1, false)
    const t = at(desk, x, 1.12, 0.1)
    t.rotation.x = -0.5
    mesh(t, new BoxGeometry(0.28, 0.2, 0.025), gm.glossBlack, 0, 0.1, 0, false)
    mesh(t, new PlaneGeometry(0.24, 0.16), panel(gm, 'hub_term', 384, 256, board('Play card', [['Top up', '₹ 500'], ['Top up', '₹ 1,000'], ['Top up', '₹ 2,000']], '#ffb84a'), 1.5), 0, 0.1, 0.015, false)
  }
  const tap = button(desk, 'topup', 'Play card counter', 'Top up', 0, 1.2, 0.3, () => {}, 'play')
  tap.userData.press = () => {}
  info(s, desk, counterCard(), 0.03)

  // The prize shop behind the counter: lit shelves of prizes up the partition.
  const shelves = at(base, 12.92, 0, 6.25)
  shelves.rotation.y = -PI / 2
  mesh(shelves, new BoxGeometry(2.9, 2.7, 0.12), gm.std({ color: '#241c2e', roughness: 0.8 }, 0.1), 0, 1.35, 0, false)
  const tones = ['#e8734a', '#3f9e8c', '#f0b73f', '#5a7fc4', '#c05f8e', '#d8d2c4']
  for (let j = 0; j < 4; j++) {
    const sy = 0.55 + j * 0.56
    mesh(shelves, new BoxGeometry(2.7, 0.035, 0.34), gm.std({ color: '#efe9de', roughness: 0.5 }, 0.3), 0, sy, 0.18, false)
    ledChannel(gm, shelves, [-1.3, sy + 0.44, 0.3], [1.3, sy + 0.44, 0.3], '#ffe9c8', true, 0.028)
    for (let i = 0; i < 5; i++) {
      const px = -1.14 + i * 0.57
      const kind = (['bear', 'bunny', 'dino', 'star'] as const)[(i + j) % 4]
      plush(gm, shelves, kind, px, sy + 0.02, 0.18, PI + (i % 3) * 0.3, tones[(i * 3 + j) % tones.length], j === 3 ? 1.25 : 0.95)
    }
  }
  mesh(shelves, new PlaneGeometry(2.5, 0.42), panel(gm, 'prize_sign', 1024, 160, wordSign('Prize Shop', 'Spend your tickets', '#ffd23f'), 1.5), 0, 2.46, 0.07, false)
  info(s, shelves, prizeCard(), 0.02)

  // The ticket counter: a small machine that counts a handful of tickets onto the card.
  const eater = at(base, 8.25, 0, 4.6)
  eater.rotation.y = PI / 2
  mesh(eater, new BoxGeometry(0.6, 1.15, 0.5), gm.gloss('#1f49b5'), 0, 0.575, 0)
  mesh(eater, new BoxGeometry(0.64, 0.06, 0.54), gm.glossBlack, 0, 1.18, 0, false)
  mesh(eater, new PlaneGeometry(0.46, 0.3), panel(gm, 'eater', 384, 256, board('Tickets', [['On this card', '—'], ['Counted today', '—']], '#36e0ff'), 1.4), 0, 0.95, 0.26, false)
  mesh(eater, new BoxGeometry(0.2, 0.02, 0.03), gm.charcoal, 0, 0.62, 0.26, false)
  info(s, eater, note('Ticket counter', 'Hub · Tickets',
    'Feed a handful of paper tickets in and they are counted straight onto the play card, so nothing is carried round the floor.',
    ['Counts 1,000 tickets a minute', 'Tickets held on the card', 'Receipt on request']), 0.02)

  // The leaderboard and the floor plan on the wall by the doors.
  const lb = at(base, 8.75, 0, KIDS_ZW - 0.14)
  lb.rotation.y = PI
  mesh(lb, new BoxGeometry(1.6, 1.1, 0.08), gm.glossBlack, 0, 1.85, 0, false)
  mesh(lb, new PlaneGeometry(1.5, 1.0), panel(gm, 'hub_board', 1024, 600, board('Terranova Play · today', [
    ['Bowling · high game', 'A. Reddy 212'], ['Dakar Rally · fastest lap', 'S. Kumar 01:08.4'], ['Hoop Fever · 60 seconds', 'M. Iqbal 148'],
    ['Beat Station · top combo', 'R. Nair 318'], ['Orbital Rescue · squad best', 'Team Kite 9,400'],
  ], '#ffd23f', 'Play card holders only · ask at the counter to join the ladder'), 1.45), 0, 1.85, 0.045, false)
  info(s, lb, note('Leaderboard', 'Hub · Scores',
    'The floor\'s own ladder: the day\'s best on each attraction, read off the play cards as they are tapped.',
    ['Updated as the cards are read', 'Monthly champions on the wall of fame', 'Prizes for the month\'s top three']), 0.02)

  // The queue rail and two planters, so the hub reads as an arrival.
  for (let i = 0; i < 3; i++) {
    const px = 9.3 + i * 0.9
    mesh(base, new CylinderGeometry(0.16, 0.18, 0.02, 16), gm.brushed, px, 0.01, 4.4, false)
    mesh(base, new CylinderGeometry(0.03, 0.035, 0.95, 10), gm.brushed, px, 0.48, 4.4, false)
    mesh(base, new SphereGeometry(0.05, 10, 8), gm.brushed, px, 0.98, 4.4, false)
    if (i < 2) mesh(base, new BoxGeometry(0.9, 0.05, 0.012), gm.std({ color: '#2b2f38', roughness: 0.8 }, 0.1), px + 0.45, 0.88, 4.4, false)
  }
}

/* ---------- the racing paddock ---------- */

function paddock(s: Shop, gm: GameMaterials) {
  const { g, y: Y } = s
  const base = at(g, 0, Y, 0)
  const colours = ['#c42b33', '#1f49b5', '#1d8f8a', '#e8b324']
  colours.forEach((c, i) => {
    const r = simRig(gm, base, 13.85 + i * 1.02, 5.95, PI, c, `rig${i}`)
    info(s, r.g, bookingCard(`Simulator ${i + 1}`, 'Racing · Simulator',
      'A full racing rig: a direct drive wheel with real force feedback, load-cell pedals, a sequential shifter and three screens wrapped round the seat. Run as a race against the other three.',
      ['Direct drive wheel, 8 Nm', 'Load-cell brake, adjustable pedal box', 'Twelve circuits, GT and formula cars', '₹ 350 for fifteen minutes'],
      ['15 minutes · now', '15 minutes · 19.30', '30 minutes · 20.00', 'Four-rig race · 20.30'], 350), 0.04)
  })
  // The paddock's name and the race clock on the back wall.
  const sign = at(base, RACE_X + 0.1, 0, 5.9)
  sign.rotation.y = PI / 2
  mesh(sign, new PlaneGeometry(2.2, 0.5), panel(gm, 'race_sign', 1024, 232, wordSign('The Paddock', 'Four linked simulators', '#ff3f3f'), 1.5), 0, 2.5, 0.02, false)
  const tower = at(base, 17.6, 0, 4.1)
  tower.rotation.y = -PI / 2 - 0.5
  mesh(tower, new BoxGeometry(1.3, 0.9, 0.08), gm.glossBlack, 0, 2.2, 0, false)
  mesh(tower, new PlaneGeometry(1.2, 0.8), panel(gm, 'race_board', 512, 340, board('Session', [
    ['1 · S. KUMAR', '1:08.4'], ['2 · A. REDDY', '1:09.1'], ['3 · M. IQBAL', '1:09.8'], ['4 · R. NAIR', '1:11.2'],
  ], '#ff3f3f', 'Lap 6 of 10'), 1.5), 0, 2.2, 0.045, false)
  // A bench for those waiting their turn, between two stacks of tyres.
  const bench = at(base, 17.45, 0, 5.6)
  mesh(bench, new BoxGeometry(0.5, 0.42, 1.5), gm.graphite, 0, 0.21, 0)
  mesh(bench, new BoxGeometry(0.56, 0.1, 1.5), gm.leatherNight, 0, 0.47, 0)
  for (const [tx, tz] of [[17.55, 3.85], [13.35, 7.35], [17.55, 7.3]] as const)
    for (let i = 0; i < 3; i++) {
      const tyre = mesh(base, new TorusGeometry(0.3, 0.12, 8, 18), gm.rubber, tx, 0.14 + i * 0.26, tz)
      tyre.rotation.x = PI / 2
      mesh(base, new CylinderGeometry(0.16, 0.16, 0.2, 14), gm.std({ color: i % 2 ? '#d8d2c4' : '#c42b33', roughness: 0.5 }, 0.2), tx, 0.14 + i * 0.26, tz, false)
    }
  // The chequered band and the circuit plan along the paddock's walls, and a light line per rig.
  const flag = panel(gm, 'race_flag', 512, 64, (c, w, h) => {
    const n = 16
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
      c.fillStyle = (i + j) % 2 ? '#f2f2f0' : '#15171c'
      c.fillRect((i * w) / n, (j * h) / 2, w / n + 1, h / 2 + 1)
    }
  }, 0.35)
  for (const z of [3.6, KIDS_Z - 0.14]) {
    const band = mesh(base, new PlaneGeometry(4.4, 0.26), flag, (RACE_X + NX) / 2, 1.5, z, false)
    band.rotation.y = z < 5 ? 0 : PI
  }
  const trace = mesh(base, new PlaneGeometry(1.5, 0.26), flag, NX - 0.09, 1.5, 5.6, false)
  trace.rotation.y = -PI / 2
  for (let i = 0; i < 4; i++) ledChannel(gm, base, [13.85 + i * 1.02, 0.014, 4.4], [13.85 + i * 1.02, 0.014, 7.5], '#ff5f3a', false, 0.035)
}

/* ---------- the children's play park ---------- */

/** The mural band round the park: hills, trees and balloons, in the park's own colours. */
const mural = (seed: number): Paint => (c, w, h) => {
  c.fillStyle = '#f6f1e6'
  c.fillRect(0, 0, w, h)
  const tones = ['#9dba8e', '#cbdcc2', '#e9c98f']
  for (let i = 0; i < 3; i++) {
    c.fillStyle = tones[i]
    c.beginPath()
    c.moveTo(-10, h)
    for (let x = 0; x <= w; x += w / 10)
      c.lineTo(x, h * (0.62 + i * 0.12) - Math.sin(x / w * 6 + seed + i) * h * 0.1)
    c.lineTo(w + 10, h)
    c.fill()
  }
  const kinds = ['#e8734a', '#5a7fc4', '#f0b73f', '#c05f8e']
  for (let i = 0; i < 6; i++) {
    const x = ((i + 0.5 + seed * 0.3) % 6) * (w / 6)
    c.fillStyle = kinds[(i + seed) % 4]
    c.beginPath()
    c.ellipse(x, h * 0.3 - (i % 3) * h * 0.08, h * 0.08, h * 0.095, 0, 0, 7)
    c.fill()
    c.strokeStyle = 'rgba(80,70,60,.5)'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(x, h * 0.3 - (i % 3) * h * 0.08 + h * 0.09)
    c.lineTo(x + 6, h * 0.62)
    c.stroke()
  }
  for (let i = 0; i < 4; i++) {
    const x = ((i + 0.2 + seed * 0.7) % 4) * (w / 4) + w / 8
    c.fillStyle = '#7d9a6f'
    c.beginPath()
    c.arc(x, h * 0.58, h * 0.14, 0, 7)
    c.fill()
    c.fillStyle = '#9b7a52'
    c.fillRect(x - h * 0.02, h * 0.58, h * 0.04, h * 0.16)
  }
}

/** The park's own sign: the name in clay on cream, with a row of play shapes under it. */
const kidsSign = (word: string, sub: string): Paint => (c, w, h) => {
  c.fillStyle = '#f6f1e6'
  c.beginPath()
  c.roundRect(0, 0, w, h, h * 0.2)
  c.fill()
  c.strokeStyle = '#e8734a'
  c.lineWidth = h * 0.045
  c.beginPath()
  c.roundRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12, h * 0.15)
  c.stroke()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#c4532c'
  fit(c, word, w / 2, h * 0.42, w * 0.7, h * 0.44)
  c.fillStyle = '#6f7a5e'
  fit(c, sub.toUpperCase(), w / 2, h * 0.76, w * 0.6, h * 0.17, 700)
  const tones = ['#e8734a', '#3f9e8c', '#f0b73f', '#5a7fc4']
  for (let i = 0; i < 4; i++) {
    c.fillStyle = tones[i]
    c.beginPath()
    if (i % 2) c.arc(w * 0.08 + i * h * 0.16, h * 0.5, h * 0.05, 0, 7)
    else c.rect(w * 0.08 + i * h * 0.16 - h * 0.045, h * 0.45, h * 0.09, h * 0.09)
    c.fill()
  }
  c.textAlign = 'left'
  c.textBaseline = 'alphabetic'
}


function park(s: Shop, gm: GameMaterials) {
  const { g, y: Y } = s
  const base = at(g, 0, Y, 0)
  // The gate: a lit arch with the park's name, the cubbies and a bench beside it.
  playArch(gm, base, 10.35, KIDS_ZW + 0.25, 0, 1.9, 2.3, 'kids_sign', kidsSign('Little Terra', 'Soft play · ages 1 to 10'))
  const cub = cubbies(gm, base, 8.4, 9.6, PI / 2, 4)
  info(s, cub, note('Shoe cubbies', 'Play park · Gate',
    'Shoes off and into the cubbies at the gate; grip socks are sold at the counter and worn by everyone inside, adults included.',
    ['Sixteen cubbies', 'Grip socks ₹ 90 a pair', 'Hand gel and wipes at the gate']), 0.02)
  parentBench(gm, base, 9.15, 4.3, PI / 2, 1.4, '#d8cfbe')
  parentBench(gm, base, 8.35, 12.0, PI / 2, 1.4, '#d8cfbe')

  // The soft play frame, the ball pit and the climbing wall.
  const frame = softFrame(gm, base, 14.2, 11.0, 2.8, 2.6)
  info(s, frame, note('Soft play frame', 'Play park · Climbing',
    'Two padded decks on soft posts with netted sides, a ramp between them, a crawl tunnel beneath and the spiral tube slide down to the landing mat.',
    ['Decks at 1.1 m and 2.0 m', 'Netting to 0.85 m above every deck', 'Ages 3 to 10; a grown-up may climb with a child', 'Padded posts, no hard edges in reach']), 0.05)
  const pit = ballPit(gm, base, 10.6, 11.25, 1.1)
  info(s, pit, note('Ball pit', 'Play park · Toddlers',
    'Two hundred soft balls in a padded ring low enough for a toddler to climb into, with a rolled kerb all round it.',
    ['1.35 m across, kerb at 0.42 m', 'Balls washed weekly', 'Ages 1 to 6']), 0.03)
  const wall = climbWall(gm, base, 16.5, KIDS_Z + 0.43, 0, 2.4, 1.7)
  info(s, wall, note('Climbing wall', 'Play park · Climbing',
    'A low traverse wall of moulded holds, no higher than a child can safely drop from, over a thick landing mat.',
    ['1.7 m high, matted to 0.9 m beyond', 'Twenty-eight holds, three routes', 'Ages 4 and over']), 0.04)

  // The toddlers' corner in the curve of the glass: soft shapes, a tree and the play panels.
  for (const [kind, x, z, yaw, colour] of [
    ['wedge', 8.7, 10.0, 0.4, PLAY.clay], ['roll', 9.9, 12.75, 1.4, PLAY.sage], ['step', 10.2, 12.75, -1.2, PLAY.ochre],
    ['arch', 8.7, 11.2, 1.6, PLAY.sky], ['disc', 9.05, 9.2, 0, PLAY.plum],
  ] as const) softShape(gm, base, kind, x, z, yaw, colour)
  playTree(gm, base, 9.0, 12.4, 1.8)
  const panels = panelWall(gm, base, 8.1, 11.2, PI / 2, 3)
  info(s, panels, note('Play panels', 'Play park · Toddlers',
    'Turning shapes, sliding numbers and matching animals at a toddler\'s height, in oak frames on padded posts.',
    ['Three panels: shapes, numbers, animals', 'Fitted at 0.6 to 1.3 m', 'Ages 1 to 4']), 0.03)

  // The interactive floor and the two rides.
  const floorGame = interactiveFloor(gm, base, 14.5, 8.8, 0.66, 3.5)
  info(s, floorGame, note('Interactive floor', 'Play park · Games',
    'A game projected onto the mat and played with your feet: catch the stars, pop the bubbles, chase the shoal. It changes every two minutes.',
    ['Projector and depth camera overhead', 'Six games in rotation', 'Any age; no card needed']), 0.03)
  for (const [z, colour] of [[9.6, '#e8734a'], [10.5, '#5a7fc4']] as const) {
    const ride = kiddieRide(gm, base, 16.4, z, -PI / 2, colour, `ride${z}`)
    info(s, ride, playCard('Little Racer', 'Kiddie ride', 'A little car that rocks and revs for ninety seconds, with a horn that works and lights that chase.',
      ['One child, under 1.2 m', 'Ninety seconds a ride', 'Harness and padded cabin'], 30, [0, 0], {
      action: {
        label: 'Ride · ₹ 30',
        run: () => {
          if (purse.balance < 30) return `Your play card has ${rupees(purse.balance)} on it. Top it up at the hub.`
          purse.balance -= 30
          return `Off we go — ninety seconds of engine noise and flashing lights. ${rupees(purse.balance)} left on the card.`
        },
      },
    }), 0.03)
  }
  // The park's desk at the gate, where sessions are paid for.
  const desk = at(base, 12.6, 0, KIDS_Z + 0.42)
  mesh(desk, new BoxGeometry(1.4, 0.98, 0.6), gm.std({ color: '#efe9de', roughness: 0.6 }, 0.15), 0, 0.49, 0)
  mesh(desk, new BoxGeometry(1.5, 0.05, 0.7), gm.oakPlain, 0, 1.0, 0)
  mesh(desk, new BoxGeometry(0.26, 0.2, 0.03), gm.glossBlack, 0.4, 1.12, 0.1, false).rotation.x = -0.5
  info(s, desk, bookingCard('Little Terra', 'Play park · Admission',
    'The children\'s park: soft play, ball pit, climbing, the toddlers\' corner and the interactive floor, with seating for the grown-ups all round it. Socks on, shoes in the cubbies.',
    ['₹ 350 an hour a child, ₹ 500 for two hours', 'One adult free with each child', 'Under 4s in the toddlers\' corner only', 'Staffed at the gate; wristband matched to the adult'],
    ['60 minutes · now', '90 minutes · now', 'Day pass', 'Birthday party room'], 350), 0.03)
}

/* ---------- light ---------- */

function hallLight(s: Shop, gm: GameMaterials, Y: number) {
  // Six lamps carry the hall (the pool holds six at a time); everything else is lit by its own fittings.
  lamp(s, 2.0, Y + 2.6, -12.0, 13, 17, '#ffdfae')
  lamp(s, 13.0, Y + 2.6, -12.0, 11, 16, '#ffdfae')
  lamp(s, 3.0, Y + 3.3, -5.6, 12, 16, '#e8d8ff')
  lamp(s, 13.5, Y + 3.3, -5.6, 12, 16, '#d8e6ff')
  lamp(s, 11.0, Y + 2.5, 5.6, 14, 16, '#fff0d8')
  lamp(s, 15.6, Y + 2.4, 5.8, 9, 11, '#e8ecff')
  lamp(s, 12.6, Y + 2.5, 10.6, 15, 17, '#fff4e4')
  // Every neon tube, light line and lit sign is on the hall's circuit, so the switch fades the
  // whole floor rather than just its six lamps. They go on before the switch, which captures them.
  for (const m of gm.glowing) if (!s.circuit.glows.includes(m)) s.circuit.glows.push(m)
  lightSwitch(s, 7.95, 6.6, PI / 2, 'play')
}

/** The hall's own tappable floor finishes, for the record card. */
export const GAME_ZONE_NOTE = note
