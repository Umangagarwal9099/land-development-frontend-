import { Group } from 'three'
import type { Point2 } from '../../../../../../api/types'
import { signLine, type LetterTone } from '../../kalakalHotel/ctx'
import { box3, card, drawer, monitor, taskChair, toggle } from '../../kalakalHospital/ground/parts'
import { lamp } from '../../kalakalHotel/ground/interact'
import { A01_BASEMENT } from '../basement'
import { DOOR_T, DRUM, GLASS_T, MEET_T, MEET_X } from '../plan'
import { CEIL, COLUMNS, DESK, GLASS_IN, PORTALS, RING, WALL_FACE, lobbyOutline, polar } from './plan'
import {
  PI, band, coffeeTable, disc, downlight, floorLamp, floorPoly, loungeChair, plateOn, rug, sideTable, sofa, stadium, tree, type GA,
} from './parts'


/*
 * The grand entrance lobby: the glazed drum's front half, 14.8 m across under its 3.6 m ceiling.
 *
 *   floor     large-format polished cream marble, an emperador border inside the glass and a
 *             medallion of emperador and brass under the ring over the arrival;
 *   back wall the building's face to the visitor: book-matched marble either side, a fluted
 *             walnut centre with TERRANOVA SQUARE in brushed-brass letters, bronze surrounds to
 *             the two parking lifts and the stair door the basement core opens through, and two
 *             bronze-lined portals: north to the visitor lounge and the office lifts, south to
 *             Café Brew;
 *   desk      reception on the axis, a stadium of honed emperador under a polished top, a bronze
 *             plinth lit from below, two places behind it, the visitor self check-in beside it;
 *   seating   two lounges in the curve of the glass, bouclé sofas and lounge chairs round stone
 *             tables on wool rugs, floor lamps, ficus in bronze planters;
 *   ceiling   a plaster field with a perimeter light slot inside the glass, downlights, and a
 *             round coffer over the medallion holding a three-ring brass chandelier.
 *
 * The four columns under the ramp's first turn are cased in travertine with bronze bases.
 */

const BRASS: LetterTone = { face: '#c7a46c', emissive: '#ffcf8a', intensity: 0.32, side: '#8c6c40', weight: 600 }

export function buildLobby(a: GA) {
  const { h, g, f, p } = a
  const y = a.fl
  const H = CEIL.lobby

  /* ---------- the floor ---------- */
  const outline = lobbyOutline(GLASS_IN, 2)
  floorPoly(a, f.floor, outline)
  // The emperador border 350 mm inside the glass, a brass line on its inner edge.
  const tw = (Math.acos((WALL_FACE - DRUM.z) / (GLASS_IN - 0.05)) * 180) / PI
  const borderA = (tw - 1) * (PI / 180)
  h.plate(g, band(DRUM.x, DRUM.z, GLASS_IN - 0.42, GLASS_IN - 0.06, -borderA, borderA, 72), [], y + 0.002, f.floorInlay, true)
  h.plate(g, band(DRUM.x, DRUM.z, GLASS_IN - 0.45, GLASS_IN - 0.42, -borderA, borderA, 72), [], y + 0.0025, f.brass, true)
  // The medallion: a disc of emperador inside brass rings, a cream star of eight points.
  const { x: mx, z: mz } = RING
  h.plate(g, disc(mx, mz, 1.85, 64), [disc(mx, mz, 1.8, 64)], y + 0.0025, f.brass, true)
  h.plate(g, disc(mx, mz, 1.8, 64), [disc(mx, mz, 1.25, 64)], y + 0.002, f.floorInlay, true)
  h.plate(g, disc(mx, mz, 1.25, 64), [disc(mx, mz, 1.21, 64)], y + 0.0025, f.brass, true)
  const star: Point2[] = []
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 0.42 : 1.15
    const t = (i / 16) * PI * 2
    star.push([mx + r * Math.sin(t), mz + r * Math.cos(t)])
  }
  h.plate(g, star, [], y + 0.003, f.stoneDark, true)
  h.plate(g, disc(mx, mz, 0.22, 32), [], y + 0.0035, f.brass, true)
  // The entrance mat, recessed flush inside the doors.
  const [dx0] = polar(-DOOR_T, DRUM.r)
  const [dx1, dz] = polar(DOOR_T, DRUM.r)
  h.span(g, p.rugDark, dx0 + 0.25, dx1 - 0.25, y - 0.003, y + 0.004, dz - 1.6, dz - 0.12)
  h.span(g, f.bronze, dx0 + 0.22, dx1 - 0.22, y - 0.003, y + 0.0042, dz - 1.63, dz - 1.6)

  /* ---------- the glass, seen from inside ---------- */
  const pane = (t0: number, t1: number, y0: number, y1: number) => {
    const line: Point2[] = []
    for (let t = t0; t <= t1 + 1e-6; t += 2) line.push(polar(t, DRUM.r - 0.03))
    h.ribbon(g, line, y0, y1, p.facadeGlass, false)
  }
  pane(-GLASS_T, -DOOR_T, y, y + H)
  pane(DOOR_T, GLASS_T, y, y + H)
  pane(-DOOR_T, DOOR_T, 3.1, y + H)
  // The drum's solid returns between the glass and the block, clad inside in the back wall's marble.
  for (const [t0, t1] of [[-MEET_T, -GLASS_T], [GLASS_T, MEET_T]]) {
    const line: Point2[] = []
    for (let t = t0; t <= t1 + 1e-6; t += 2) line.push(polar(t, DRUM.r - 0.17))
    h.ribbon(g, line, y, y + H, f.stone, false)
    h.ribbon(g, [...line].reverse(), y, y + H, f.stone, false)
    h.ribbon(g, line, y, y + 0.1, f.bronze, false)
    h.ribbon(g, [...line].reverse(), y, y + 0.1, f.bronze, false)
  }

  /* ---------- the back wall ---------- */
  buildBackWall(a)

  /* ---------- the columns ---------- */
  for (const [cx, cz] of COLUMNS) {
    h.cyl(g, 0.3, 0.3, H, f.travertine, cx, y + H / 2, cz, 36)
    h.cyl(g, 0.315, 0.315, 0.12, f.bronze, cx, y + 0.06, cz, 36)
    h.cyl(g, 0.315, 0.315, 0.05, f.bronze, cx, y + H - 0.025, cz, 36)
    a.shade(cx, cz, 0.6, 0.35)
  }

  /* ---------- reception ---------- */
  buildDesk(a)

  /* ---------- the two lounges ---------- */
  for (const side of [-1, 1] as const) {
    const sx = side < 0 ? -11.75 : 0.55
    const face = side < 0 ? PI / 2 : -PI / 2
    const ax = side < 0 ? -9.55 : -1.65
    if (side < 0) rug(a, p.rug, sx - 0.35, ax + 0.55, 6.95, 9.85)
    else rug(a, p.rug, ax - 0.55, sx + 0.35, 6.95, 9.85)
    sofa(a, g, sx, 8.4, face, 2.2, f.boucle, f.silkBronze)
    // The chairs face the sofa, each turned a little in towards the table.
    const tilt = side < 0 ? 0.35 : -0.35
    loungeChair(a, g, ax, 7.55, face + PI + tilt, f.boucleDeep)
    loungeChair(a, g, ax, 9.25, face + PI - tilt, f.boucleDeep)
    const tx = (sx + ax) / 2 + (side < 0 ? 0.1 : -0.1)
    coffeeTable(a, g, tx, 8.4, 1.1, 0.7, PI / 2)
    h.tray(g, tx, 8.25, y + 0.41, 0.36, 0.24)
    h.books(g, tx + 0.02, 8.62, y + 0.41, 2)
    h.orchid(g, tx, 8.25, y + 0.435, 0.8)
    sideTable(a, g, sx, 9.85 + 0.05)
    sideTable(a, g, sx, 6.95 - 0.05)
    floorLamp(a, g, sx + (side < 0 ? 0.25 : -0.25), 10.25)
    a.shade(tx, 8.4, 1.4, 0.18)
  }
  card(a, box3(-12.3, y, 6.9, -9.1, y + 0.9, 9.9), 'Lobby Lounge', 'Grand Lobby · Visitor seating', 'Seating for visitors waiting to be collected, in the curve of the drum\'s glass: a bouclé sofa and two lounge chairs on bronze sleds round a honed marble table, on a hand-tufted wool rug, with reading lamps. Its twin stands on the north side.', ['Sofa 2.2 m, two lounge chairs', 'Wool rug 3.3 × 2.9 m', 'Phone charging in the side tables'], 'lounge_south')

  /* ---------- planting ---------- */
  tree(a, dx0 - 1.15, dz - 1.1, 2.4, 11)
  tree(a, dx1 + 1.15, dz - 1.1, 2.4, 12)

  /* ---------- the ceiling ---------- */
  const ceil = lobbyOutline(DRUM.r - 0.04, 2)
  h.plate(g, ceil, [disc(RING.x, RING.z, RING.r, 64)], y + H, f.soffitField)
  // The coffer: its drum, its lit field, a cove of light at its rim.
  const ring: Point2[] = disc(RING.x, RING.z, RING.r, 64)
  h.ribbon(g, [...ring].reverse(), y + H, y + CEIL.coffer, f.soffit, true)
  h.plate(g, disc(RING.x, RING.z, RING.r + 0.01, 64), [], y + CEIL.coffer, f.soffitField)
  h.ring(g, RING.x, RING.z, y + CEIL.coffer - 0.02, RING.r - 0.06, 0.018, a.lit.led, 96)
  // A slot of light inside the glass, all round.
  const tw2 = (Math.acos((WALL_FACE - DRUM.z) / (DRUM.r - 0.5)) * 180) / PI - 1.5
  h.plate(g, band(DRUM.x, DRUM.z, DRUM.r - 0.52, DRUM.r - 0.46, (-tw2 * PI) / 180, (tw2 * PI) / 180, 72), [], y + H - 0.004, a.lit.led)
  // Downlights in a ring, and over the desk.
  for (let t = -80; t <= 80; t += 16) {
    const [x, z] = polar(t, 5.75)
    if (z > WALL_FACE + 0.4) downlight(a, x, z, y + H)
  }
  for (const dx of [-1.4, 0, 1.4]) downlight(a, DESK.x + dx, DESK.z - 0.3, y + H)

  /* ---------- the chandelier ---------- */
  const ch = new Group()
  ch.name = 'lobby_chandelier'
  g.add(ch)
  const rings: [number, number][] = [[1.55, 3.18], [1.12, 3.0], [0.7, 2.82]]
  for (const [r, ry] of rings) {
    h.ring(ch, RING.x, RING.z, y + ry, r, 0.022, f.brass, 96)
    h.ring(ch, RING.x, RING.z, y + ry - 0.03, r - 0.012, 0.012, a.lit.led, 96)
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * PI * 2 + r
      h.cyl(ch, 0.003, 0.003, CEIL.coffer - ry, f.brass, RING.x + r * Math.sin(t), y + (ry + CEIL.coffer) / 2, RING.z + r * Math.cos(t), 4)
    }
  }
  h.cyl(ch, 0.12, 0.12, 0.03, f.brass, RING.x, y + CEIL.coffer - 0.015, RING.z, 24)
  card(a, box3(RING.x - 1.6, y + 2.75, RING.z - 1.6, RING.x + 1.6, y + 3.84, RING.z + 1.6), 'Ring Chandelier', 'Grand Lobby · Feature light', 'Three hoops of brushed brass, 3.1, 2.2 and 1.4 m across, each with a warm-white LED channel on its underside, hung on fine rods in a lit plaster coffer over the floor\'s medallion.', ['Brushed brass, LED 2,700 K', 'Dimmable with the lobby circuit', 'Coffer 4.1 m across'], 'chandelier')

  /* ---------- lights ---------- */
  lamp(a, RING.x, y + 2.9, RING.z, 10, 13, '#ffe6c4')
  lamp(a, DESK.x, y + 3.2, DESK.z - 0.3, 5, 7, '#ffe6c4')
  lamp(a, -10.6, y + 3.0, 8.4, 4.5, 8, '#ffe6c4')
  lamp(a, -0.6, y + 3.0, 8.4, 4.5, 8, '#ffe6c4')
  lamp(a, DRUM.x, y + 3.0, 12.6, 3.5, 7, '#ffe6c4')

  /* ---------- the parking lifts' and the lobby's signs ---------- */
  plateOn(a, 'P', 'Parking · B1 · B2', 'z', WALL_FACE - 0.075, -9.4 - 1.1, 1)
  plateOn(a, 'P', 'Parking · B1 · B2', 'z', WALL_FACE - 0.075, -1.8 + 1.1, 1)
  card(a, box3(-10.1, y, 4.9, -8.7, y + 2.5, 5.4), 'Parking Lifts', 'Grand Lobby · Lifts to B1 and B2', 'Two lifts down to the basement car park, one each side of reception: visitors who drive in come up here to sign in. Call one from the plate beside its doors; the stair between them, behind the bronze door in the walnut wall, goes down as well.', ['13 persons each', 'Stops: G · B1 · B2', 'Stair to the basements between them'], 'parking_lifts')
}

/* ---------- the back wall ---------- */

function buildBackWall(a: GA) {
  const { h, g, f } = a
  const y = a.fl
  const H = CEIL.lobby
  const z0 = WALL_FACE - 0.15
  const z1 = WALL_FACE
  const doors = A01_BASEMENT.access.lifts.map((l) => ({ x: l.x, w: 1.3, h: 2.43 }))
  const stair = { x: A01_BASEMENT.access.stair.at, w: 1.1, h: 2.15 }
  const openings = [
    { x0: PORTALS.south.x0, x1: PORTALS.south.x1, h: PORTALS.head },
    ...doors.map((d) => ({ x0: d.x - d.w / 2, x1: d.x + d.w / 2, h: d.h })),
    { x0: stair.x - stair.w / 2, x1: stair.x + stair.w / 2, h: stair.h },
    { x0: PORTALS.north.x0, x1: PORTALS.north.x1, h: PORTALS.head },
  ].sort((p, q) => p.x0 - q.x0)
  // The walnut centre between the two lifts' surrounds, marble beyond them.
  const wal0 = doors[0].x + doors[0].w / 2 + 0.35
  const wal1 = doors[1].x - doors[1].w / 2 - 0.35
  const piece = (x0: number, x1: number, y0: number, y1: number) => {
    if (x1 - x0 < 0.005 || y1 - y0 < 0.005) return
    // Split at the walnut's edges.
    const cuts = [x0, ...[wal0, wal1].filter((c) => c > x0 && c < x1), x1]
    for (let i = 0; i < cuts.length - 1; i++) {
      const [u0, u1] = [cuts[i], cuts[i + 1]]
      const mid = (u0 + u1) / 2
      const walnut = mid > wal0 && mid < wal1
      h.span(g, walnut ? f.walnut : f.stone, u0, u1, y + y0, y + y1, z0, z1 - (walnut ? 0.04 : 0))
      if (walnut) {
        const flutes = f.fluted(u1 - u0)
        h.panel(g, flutes, u0, u1, y + y0, y + y1, z1 - 0.04, z1 - 0.005)
      }
    }
  }
  let u = MEET_X.south
  for (const o of openings) {
    piece(u, o.x0, 0, H)
    piece(o.x0, o.x1, o.h, H)
    u = o.x1
  }
  piece(u, MEET_X.north, 0, H)
  // A bronze skirting the full run.
  let s = MEET_X.south
  for (const o of openings) {
    h.span(g, f.bronze, s, o.x0, y, y + 0.1, z1, z1 + 0.012)
    s = o.x1
  }
  h.span(g, f.bronze, s, MEET_X.north, y, y + 0.1, z1, z1 + 0.012)
  // The walnut's edges in bronze, a lit slot at its head.
  for (const x of [wal0, wal1]) h.span(g, f.bronze, x - 0.02, x + 0.02, y, y + H, z1 - 0.045, z1 + 0.005)
  h.span(g, a.lit.led, wal0 + 0.03, wal1 - 0.03, y + H - 0.02, y + H - 0.008, z1 - 0.06, z1 - 0.045)
  // Bronze surrounds round each opening, proud of the face.
  for (const o of openings) {
    const w = 0.07
    h.span(g, f.bronze, o.x0 - w, o.x0, y, y + o.h + w, z1, z1 + 0.025)
    h.span(g, f.bronze, o.x1, o.x1 + w, y, y + o.h + w, z1, z1 + 0.025)
    h.span(g, f.bronze, o.x0 - w, o.x1 + w, y + o.h, y + o.h + w, z1, z1 + 0.025)
  }
  // The portals' reveals through the wall, in bronze, and their thresholds.
  for (const o of openings.filter((q) => q.h === PORTALS.head)) {
    h.span(g, f.bronze, o.x0, o.x0 + 0.012, y, y + o.h, z0 - 0.3, z1)
    h.span(g, f.bronze, o.x1 - 0.012, o.x1, y, y + o.h, z0 - 0.3, z1)
    h.span(g, f.bronze, o.x0, o.x1, y + o.h - 0.012, y + o.h, z0 - 0.3, z1)
    h.span(g, f.stoneDark, o.x0, o.x1, y - 0.03, y + 0.002, z0 - 0.3, z1 + 0.05)
  }
  // The name in brushed-brass letters on the walnut, over the desk.
  const sctx = { k: a.h.k, lighting: a.lighting }
  const name = signLine(sctx, 'TERRANOVA SQUARE', 0.2, 0.03, BRASS)
  name.position.set((wal0 + wal1) / 2, y + 2.5, z1 + 0.035)
  g.add(name)
  // Signs over the portals.
  const sign = (x0: number, x1: number, text: string) => {
    const s2 = signLine(sctx, text, 0.075, 0.012, BRASS)
    s2.position.set((x0 + x1) / 2, y + PORTALS.head + 0.22, z1 + 0.03)
    g.add(s2)
  }
  sign(PORTALS.north.x0, PORTALS.north.x1, 'OFFICE LIFTS · LOUNGE')
  sign(PORTALS.south.x0, PORTALS.south.x1, 'CAFÉ BREW')
}

/* ---------- the reception desk ---------- */

function buildDesk(a: GA) {
  const { h, g, f, p, x: m } = a
  const y = a.fl
  const { x: cx, z: cz, w, d } = DESK
  // The front: a band round the visitors' side and the ends, 120 mm thick, its back open.
  const outer = stadium(cx, cz, w, d, 14)
  const front = outer.filter(([, z]) => z >= cz - 0.08)
  const inner = stadium(cx, cz, w - 0.24, d - 0.24, 14).filter(([, z]) => z >= cz - 0.08).reverse()
  const bandPts: Point2[] = [...front, ...inner]
  h.solid(g, bandPts, y + 0.1, y + 1.04, f.stoneDark, 0.01)
  // The bronze plinth, set back, and the light it throws on the floor.
  const plinthOuter = stadium(cx, cz, w - 0.1, d - 0.1, 14).filter(([, z]) => z >= cz - 0.08)
  const plinthInner = stadium(cx, cz, w - 0.3, d - 0.3, 14).filter(([, z]) => z >= cz - 0.08).reverse()
  h.solid(g, [...plinthOuter, ...plinthInner], y, y + 0.1, f.bronze, 0.004)
  h.spill(g, cx, cz + d / 2 - 0.05, w - 0.6, 0.5, y + 0.004, 0, 1)
  // The transaction top: polished emperador, wider than the band and overhanging it.
  const topOuter = stadium(cx, cz, w + 0.06, d + 0.06, 14).filter(([, z]) => z >= cz - 0.12)
  const topInner = stadium(cx, cz, w - 0.5, d - 0.5, 14).filter(([, z]) => z >= cz - 0.12).reverse()
  h.solid(g, [...topOuter, ...topInner], y + 1.04, y + 1.08, f.stoneTop, 0.008)
  // A brass inlay line round the front at knee height.
  const line = stadium(cx, cz, w + 0.004, d + 0.004, 14).filter(([, z]) => z >= cz - 0.08)
  h.ribbon(g, line.reverse(), y + 0.86, y + 0.875, f.brass, false)
  // The staff side: a white solid-surface worktop at 740 mm on the band's inside, pedestals under it.
  h.span(g, p.corian, cx - w / 2 + 0.4, cx + w / 2 - 0.4, y + 0.72, y + 0.75, cz - 0.42, cz + d / 2 - 0.12)
  for (const sx of [-1.25, 1.25]) {
    h.span(g, f.walnut, cx + sx - 0.22, cx + sx + 0.22, y, y + 0.72, cz - 0.38, cz + 0.3)
    for (let i = 0; i < 3; i++) drawer(a, g, `reception_${sx}_${i}`, i === 0 ? 'Pen drawer' : 'Drawer', [cx + sx, y + 0.6 - i * 0.2, cz - 0.13], [0.4, 0.17, 0.5], f.walnut, [0, -1], 0.32)
  }
  for (const sx of [-0.95, 0.95]) {
    monitor(a, g, cx + sx, cz + 0.05, y + 0.75, PI, m.screenPms, `reception_${sx}`)
    taskChair(a, g, cx + sx, cz - 0.95, 0, p.leatherBlack)
  }
  // Phone, a pass printer, a vase on the top.
  h.box(g, 0.2, 0.06, 0.18, m.plastic, cx - 0.1, y + 0.78, cz + 0.12)
  h.box(g, 0.22, 0.14, 0.26, p.blackSteel, cx + 0.25, y + 0.82, cz + 0.05)
  h.cyl(g, 0.07, 0.05, 0.22, f.ceramicDark, cx - w / 2 + 0.55, y + 1.19, cz + 0.28, 20)
  h.orchid(g, cx - w / 2 + 0.55, cz + 0.28, y + 1.3, 0.9)
  h.box(g, 0.3, 0.01, 0.2, m.paper, cx + 0.6, y + 1.085, cz + 0.3)
  h.cyl(g, 0.006, 0.006, 0.14, f.brass, cx + 0.82, y + 1.085, cz + 0.32, 6).rotation.z = PI / 2
  card(a, box3(cx - w / 2, y, cz - d / 2, cx + w / 2, y + 1.1, cz + d / 2), 'Reception', 'Grand Lobby · Reception & visitor desk', 'The building\'s front desk, on the axis of the doors: visitors are greeted, signed in against their host\'s invitation and given a day pass for the office lifts\' gates; couriers are logged and parcels sent to the mail room. Honed dark emperador marble, a polished top and a bronze plinth lit from below; two concierge places behind.', ['4.2 m, 1,080 mm counter', 'Visitor management linked to the gates', 'Staffed 8:00–20:00, security after hours'], 'reception')
  // The desk's action: sign in, the card's button.
  const hit = card(a, box3(cx - 0.6, y + 1.0, cz + 0.2, cx + 0.6, y + 1.12, cz + d / 2 + 0.05), 'Visitor Sign-in', 'Grand Lobby · Reception', 'Sign in a visitor: their host is told they have arrived, and a day pass is printed for the gates to the office lifts.', ['Pass valid until 20:00', 'Host notified by app and SMS'], 'signin')
  hit.userData.info.choices = { label: 'Visiting', options: ['Office suite 1-01', 'Office suite 2-03', 'Company A, 3rd floor', 'Business Centre', 'Food court'] }
  hit.userData.info.action = { label: 'Print visitor pass', run: (c: string | null) => `Pass printed: ${c ?? 'Business Centre'} — please use gate 1, then the lifts.` }

  // The self check-in kiosk at the desk's north end, facing the doors.
  const k = h.at(cx + w / 2 + 0.5, cz + 0.55, -0.25, y)
  h.cyl(k, 0.2, 0.22, 0.02, f.bronze, 0, 0.01, 0, 24)
  h.box(k, 0.08, 1.0, 0.08, f.bronze, 0, 0.5, 0)
  const head = new Group()
  head.position.set(0, 1.08, 0)
  head.rotation.x = -0.45
  k.add(head)
  h.box(head, 0.36, 0.56, 0.05, p.blackSteel, 0, 0, 0)
  const scr = h.box(head, 0.32, 0.5, 0.004, p.kiosk, 0, 0, 0.026)
  const off = h.box(head, 0.32, 0.5, 0.004, m.blackGlass, 0, 0, 0.0262)
  off.visible = false
  const sw = toggle(head, 'a01_kiosk', 'Check-in screen', true, (on) => {
    scr.visible = on
    off.visible = !on
  })
  h.box(sw, 0.03, 0.012, 0.01, m.indicator, 0.14, -0.27, 0.026).userData.front = true
  const kc = card(a, box3(cx + w / 2 + 0.2, y, cz + 0.25, cx + w / 2 + 0.8, y + 1.4, cz + 0.85), 'Visitor Self Check-in', 'Grand Lobby · Kiosk', 'For a visitor with an invitation: scan its QR code, take a photo, and the kiosk prints a day pass and tells the host. Couriers log deliveries here too.', ['21.5″ touch screen, QR and NFC', 'Pass printer in the desk'], 'kiosk')
  kc.userData.info.action = { label: 'Scan invitation', run: () => 'Invitation found — welcome. Your host has been told; your pass is printing at reception.' }
}
