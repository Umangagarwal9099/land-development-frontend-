import { Group } from 'three'
import { CEIL, HALL, WT, XB, XC, ZR } from './plan'
import { PI, box3, card, clock, doorway, floorOf, light, linear, shellChair, toggle, type SA } from './parts'

/*
 * The multipurpose hall (G-13): assemblies, annual day, music, PE in the monsoon, exams.
 *
 * A sprung maple floor, an oak dado to 1.2 m that takes the knocks, fabric-wrapped acoustic
 * panels above it in navy and grey, a smooth ceiling at 4.1 m with linear LED. At the south end a
 * stage 750 mm high in oiled oak, a navy velvet backdrop and front curtain that draw open and shut,
 * a motorised projection screen that drops in front of the backdrop, a lighting bar, a lectern
 * with the school's crest, an upright piano, and column speakers. Behind the backdrop a 1 m
 * crossover at floor level runs from wing to wing past the electrical room's door. Ninety
 * stacking chairs in rows for an assembly, a centre aisle between them.
 */

const STAGE = { x0: -3.6, x1: 6.7, z0: -19.25, z1: -16.35, top: 0.75 }

/** A curtain hung along x from `x` for `len` (negative runs west), at z, from y0 to y1: a group to scale shut/open. */
function curtainX(a: SA, name: string, x: number, z: number, len: number, y0: number, y1: number) {
  const half = new Group()
  half.name = name
  half.position.set(x, 0, z)
  a.g.add(half)
  const inner = new Group()
  inner.rotation.y = PI / 2
  half.add(inner)
  // Local z runs along world +x: drapeZ from 0 to len (or len to 0).
  a.h.drapeZ(inner, 0, Math.min(0, len), Math.max(0, len), y0, y1, Math.round(Math.abs(len) * 4), 0.05, a.s.velvetNavy)
  return half
}

export function buildHall(a: SA) {
  const { h, g, s, x } = a
  const R = HALL
  const x0 = XB + WT / 2
  const x1 = XC - WT / 2
  const z0 = ZR + WT / 2
  const z1 = R.z1 - WT / 2
  floorOf(a, s.maple, R)
  // The ceiling: smooth plaster at 4.1 m, five linear LED runs along the hall, the room's lamps.
  const cy = a.fl + CEIL.hall
  h.plate(g, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], [], cy, s.ceilingPlain)
  for (let i = 0; i < 5; i++) {
    const lx = x0 + ((i + 0.5) * (x1 - x0)) / 5
    linear(a, lx, z0 + 0.6, lx, z1 - 0.6, cy, 0.05)
  }
  for (const lx of [-2.0, 1.55, 5.1]) for (const lz of [-17.6, -13.6, -10.6]) light(a, lx, lz, CEIL.hall - 0.2, 6, 11)

  // The doors: two pairs from the south corridor.
  doorway(a, { axis: 'x', at: XB, from: -18.8, to: -16.9, into: 1, name: 'hall_stage', label: 'Hall doors', double: true, sign: ['G-13', 'Multipurpose Hall'] })
  doorway(a, { axis: 'x', at: XB, from: -12.4, to: -10.5, into: 1, name: 'hall_main', label: 'Hall doors', double: true, sign: ['G-13', 'Multipurpose Hall'] })

  // The walls: an oak dado to 1.2 m round the auditorium, acoustic panels above it.
  const dado = (u0: number, u1: number, side: 'w' | 'e' | 'n') => {
    if (u1 - u0 < 0.05) return
    if (side === 'w') h.span(g, s.oak, x0, x0 + 0.018, a.fl, a.fl + 1.2, u0, u1)
    else if (side === 'e') h.span(g, s.oak, x1 - 0.018, x1, a.fl, a.fl + 1.2, u0, u1)
    else h.span(g, s.oak, u0, u1, a.fl, a.fl + 1.2, z1 - 0.018, z1)
  }
  dado(-16.9 + 0.06, -12.4 - 0.06, 'w')
  dado(-10.5 + 0.06, z1, 'w')
  dado(-16.2, z1, 'e')
  dado(x0, x1, 'n')
  for (const side of ['w', 'e'] as const)
    for (let i = 0; i < 4; i++) {
      const zc = -15.3 + i * 1.65
      if (side === 'w' && zc > -12.9 && zc < -10.0) continue
      const m = i % 2 ? s.feltGrey : s.feltNavy
      if (side === 'w') h.span(g, m, x0, x0 + 0.05, a.fl + 1.55, a.fl + 3.55, zc - 0.6, zc + 0.6)
      else h.span(g, m, x1 - 0.05, x1, a.fl + 1.55, a.fl + 3.55, zc - 0.6, zc + 0.6)
    }
  for (let i = 0; i < 5; i++) {
    const xc = x0 + 1.4 + i * 2.35
    h.span(g, i % 2 ? s.feltNavy : s.feltGrey, xc - 0.8, xc + 0.8, a.fl + 1.55, a.fl + 3.55, z1 - 0.05, z1)
  }
  card(a, box3(x1 - 0.06, a.fl + 1.5, -15.9, x1, a.fl + 3.6, -9.9), 'Acoustic Panels', 'Multipurpose Hall (G-13)', 'Fabric-wrapped mineral-wool panels, 50 mm, over an oak dado: they take the hall\'s echo down so a speaker at the lectern carries to the back row without a shout, and a choir sounds like a choir.', ['NRC 0.9', 'Class A fire rating', 'Oak dado to 1.2 m'], 'acoustics')
  clock(a, 'z', R.z1, 1.55, 3.3, -1)

  // The stage: an oak deck on a dark oak fascia, its nosing, steps down at the centre and the east.
  h.span(g, s.oakDark, STAGE.x0, STAGE.x1, a.fl, a.fl + STAGE.top - 0.03, STAGE.z0, STAGE.z1)
  h.span(g, s.stageOak, STAGE.x0, STAGE.x1, a.fl + STAGE.top - 0.03, a.fl + STAGE.top, STAGE.z0, STAGE.z1)
  h.span(g, s.charcoal, STAGE.x0, STAGE.x1, a.fl + STAGE.top - 0.035, a.fl + STAGE.top - 0.005, STAGE.z1, STAGE.z1 + 0.02)
  const rise = STAGE.top / 4
  for (const [s0, s1] of [[0.6, 2.5], [5.5, 6.6]])
    for (let j = 1; j <= 3; j++) {
      h.span(g, s.oakDark, s0, s1, a.fl, a.fl + j * rise - 0.02, STAGE.z1, STAGE.z1 + (4 - j) * 0.28)
      h.span(g, s.stageOak, s0, s1, a.fl + j * rise - 0.02, a.fl + j * rise, STAGE.z1, STAGE.z1 + (4 - j) * 0.28)
    }
  card(a, box3(STAGE.x0, a.fl, STAGE.z0, STAGE.x1, a.fl + STAGE.top, STAGE.z1), 'Stage', 'Multipurpose Hall (G-13)', 'A 10 × 2.9 m stage at 750 mm, decked in oiled oak: assemblies, annual day, the choir and the school play. Steps at the centre and stage right; a 1 m crossover behind the backdrop joins the wings.', ['Deck 10.3 × 2.9 m', 'Height 750 mm', 'Oiled oak, anti-slip nosing'], 'stage')

  // The backdrop: navy velvet across the stage's back, from the deck to the grid.
  const top = a.fl + CEIL.hall - 0.08
  curtainX(a, 'hall_backdrop', STAGE.x0, STAGE.z0 + 0.06, STAGE.x1 - STAGE.x0, a.fl + STAGE.top, top)
  h.span(g, s.charcoal, STAGE.x0, STAGE.x1, top, top + 0.05, STAGE.z0, STAGE.z0 + 0.12)
  // The front curtain in two halves that draw to the sides, a valance over it, legs at the sides.
  const fz = STAGE.z1 - 0.12
  const half = (STAGE.x1 - STAGE.x0) / 2
  const left = curtainX(a, 'anim_school_hall_curtain_l', STAGE.x0, fz, half, a.fl + STAGE.top + 0.01, top - 0.3)
  const right = curtainX(a, 'anim_school_hall_curtain_r', STAGE.x1, fz, -half, a.fl + STAGE.top + 0.01, top - 0.3)
  h.span(g, s.velvetNavy, STAGE.x0 - 0.05, STAGE.x1 + 0.05, top - 0.42, top, fz - 0.08, fz + 0.04)
  h.span(g, s.velvetNavy, STAGE.x0 - 0.05, STAGE.x0 + 0.35, a.fl + STAGE.top, top, fz + 0.05, fz + 0.12)
  h.span(g, s.velvetNavy, STAGE.x1 - 0.35, STAGE.x1 + 0.05, a.fl + STAGE.top, top, fz + 0.05, fz + 0.12)
  const draw = (open: boolean) => {
    left.scale.x = open ? 0.14 : 1
    right.scale.x = open ? 0.14 : 1
  }
  draw(true)

  // The projection screen: rolled in its cassette under the grid, dropped in front of the backdrop.
  const sx = 1.55
  const sw = 5.2
  const sh = 2.92
  h.box(g, sw + 0.3, 0.14, 0.16, s.white, sx, top - 0.12, STAGE.z0 + 0.3)
  const roll = new Group()
  roll.name = 'anim_school_hall_screen'
  roll.position.set(sx, top - 0.2, STAGE.z0 + 0.3)
  g.add(roll)
  h.box(roll, sw, sh, 0.004, s.slide, 0, -sh / 2, 0.003)
  h.box(roll, sw, sh, 0.004, s.screenWhite, 0, -sh / 2, -0.003)
  h.box(roll, sw + 0.04, 0.03, 0.03, s.charcoal, 0, -sh, 0)
  const lower = (down: boolean) => (roll.scale.y = down ? 1 : 0.02)
  lower(false)
  // The projector on the ceiling, halfway down the hall.
  h.cyl(g, 0.02, 0.02, 0.5, x.steel, sx, cy - 0.25, -12.2, 8)
  h.box(g, 0.48, 0.16, 0.4, s.white, sx, cy - 0.58, -12.2)
  h.cyl(g, 0.045, 0.045, 0.03, x.blackGlass, sx, cy - 0.58, -12.415, 20).rotation.x = PI / 2

  // The stage controls by the west wing door: curtain, screen and stage lights.
  const panel = a.h.at(x0 + 0.01, -16.55, PI / 2, a.fl + 1.25)
  h.box(panel, 0.26, 0.4, 0.03, s.charcoal, 0, 0, 0)
  const ctl = (label: string, name: string, y: number, on: boolean, run: (on: boolean) => void) => {
    const t = toggle(panel, `hall_${name}`, label, on, run)
    t.position.set(0, y, 0.02)
    h.box(t, 0.16, 0.06, 0.02, s.white, 0, 0, 0).userData.front = true
    h.box(t, 0.02, 0.02, 0.01, x.indicator, 0.06, 0, 0.012)
  }
  ctl('Stage curtain', 'curtain', 0.12, true, draw)
  ctl('Projection screen', 'screen', 0, false, lower)

  // The lighting bar: a black pipe across the stage's front, six profile spots on it, their wash.
  const by = cy - 0.55
  const bz = STAGE.z1 + 1.2
  h.cyl(g, 0.024, 0.024, STAGE.x1 - STAGE.x0, s.charcoal, (STAGE.x0 + STAGE.x1) / 2, by, bz, 10).rotation.z = PI / 2
  for (const hx of [STAGE.x0 + 0.5, STAGE.x1 - 0.5]) h.cyl(g, 0.01, 0.01, cy - by, x.steel, hx, (cy + by) / 2, bz, 6)
  const glows = new Group()
  glows.name = 'anim_school_hall_stage_glow'
  g.add(glows)
  const spots: ReturnType<typeof light>[] = []
  for (let i = 0; i < 6; i++) {
    const lx = STAGE.x0 + 0.9 + (i * (STAGE.x1 - STAGE.x0 - 1.8)) / 5
    const body = h.cyl(g, 0.08, 0.1, 0.36, s.charcoal, lx, by - 0.16, bz - 0.05, 14)
    body.rotation.x = -0.7
    h.cyl(glows, 0.075, 0.075, 0.01, a.lit.downlight, lx, by - 0.28, bz - 0.17, 14).rotation.x = -0.7
  }
  for (const lx of [-1.0, 1.55, 4.1]) spots.push(light(a, lx, STAGE.z1 - 0.8, CEIL.hall - 1.2, 7, 7))
  const stageLights = (on: boolean) => {
    glows.visible = on
    for (const l of spots) l.visible = on
  }
  stageLights(false)
  ctl('Stage lights', 'lights', -0.12, false, stageLights)

  // The lectern: oak, the crest on its front, a gooseneck microphone.
  const lec = a.h.at(-1.7, -16.95, 0, a.fl + STAGE.top)
  h.box(lec, 0.62, 1.05, 0.46, s.oak, 0, 0.525, 0)
  const desk = h.box(lec, 0.66, 0.025, 0.5, s.oakDark, 0, 1.13, -0.02)
  desk.rotation.x = 0.22
  h.box(lec, 0.42, 0.42, 0.006, s.identity, 0, 0.62, 0.233)
  h.cyl(lec, 0.006, 0.006, 0.4, s.charcoal, 0.18, 1.32, 0.1, 6).rotation.x = -0.5
  h.cyl(lec, 0.016, 0.012, 0.06, s.charcoal, 0.18, 1.5, 0.2, 10)
  card(a, lec, 'Lectern', 'Multipurpose Hall (G-13)', 'Solid oak with the school\'s crest, a sloped reading desk and a gooseneck microphone on the hall\'s sound system: the principal\'s Monday assembly, the head boy\'s speech, the quiz master.', ['Oak, 1.15 m', 'Wireless gooseneck mic'], 'lectern')

  // An upright piano at stage right, its fallboard opens; a bench in front of it.
  const pn = a.h.at(5.5, -18.95, 0, a.fl + STAGE.top)
  h.box(pn, 1.52, 1.22, 0.6, x.blackGlass, 0, 0.61, 0.3)
  h.box(pn, 1.52, 0.04, 0.6, x.blackGlass, 0, 1.24, 0.3)
  h.box(pn, 1.3, 0.04, 0.24, s.white, 0, 0.73, 0.62)
  for (let i = 0; i < 36; i++) if (i % 7 !== 2 && i % 7 !== 6) h.box(pn, 0.012, 0.012, 0.12, x.blackGlass, -0.62 + i * 0.0355 + 0.018, 0.755, 0.56)
  h.box(pn, 1.42, 0.06, 0.26, x.blackGlass, 0, 0.68, 0.62)
  for (const lx of [-0.68, 0.68]) h.box(pn, 0.06, 0.68, 0.06, x.blackGlass, lx, 0.34, 0.68)
  const fall = new Group()
  fall.name = 'door_school_hall_piano_fall'
  fall.userData.label = 'Piano fallboard'
  fall.userData.verbs = ['Open', 'Close']
  fall.userData.axis = 'x'
  fall.userData.openAngle = -1.5
  fall.position.set(0, 0.755, 0.5)
  pn.add(fall)
  h.box(fall, 1.32, 0.012, 0.24, x.blackGlass, 0, 0.006, 0.12).userData.front = true
  h.box(pn, 0.9, 0.06, 0.36, x.blackGlass, 0, 0.47, 1.15)
  for (const [lx, lz] of [[-0.4, 1.0], [0.4, 1.0], [-0.4, 1.3], [0.4, 1.3]]) h.box(pn, 0.04, 0.44, 0.04, x.blackGlass, lx, 0.22, lz)
  card(a, pn, 'Upright Piano', 'Multipurpose Hall (G-13)', 'A 121 cm upright in polished ebony for the morning prayer, the school song and the music department\'s recitals; tuned each term.', ['88 keys', 'Height 121 cm', 'Polished ebony'], 'piano')

  // Column speakers on stands at the stage's front corners.
  for (const lx of [STAGE.x0 - 0.45, STAGE.x1 + 0.45]) {
    h.cyl(g, 0.22, 0.25, 0.03, s.charcoal, lx, a.fl + 0.015, STAGE.z1 + 0.3, 20)
    h.cyl(g, 0.02, 0.02, 1.2, s.charcoal, lx, a.fl + 0.6, STAGE.z1 + 0.3, 8)
    h.box(g, 0.14, 1.2, 0.14, s.charcoal, lx, a.fl + 1.8, STAGE.z1 + 0.3)
  }

  // An assembly's seating: five rows, nine either side of a centre aisle, facing the stage.
  const shells = [s.shellNavy, s.shellNavy, s.shellGrey]
  for (let r = 0; r < 5; r++)
    for (const [bx, n] of [[-3.25, 9], [2.25, 9]] as const)
      for (let i = 0; i < n; i++) shellChair(a, g, bx + i * 0.56, -14.4 + r * 0.95, PI, shells[(r + i) % 3], 1, s.charcoal)
  card(a, box3(-3.5, a.fl, -14.7, 6.9, a.fl + 0.85, -10.1), 'Assembly Seating', 'Multipurpose Hall (G-13)', 'Ninety linking polypropylene chairs on steel frames, set out for an assembly; they stack twenty high on a trolley and clear the floor for PE in ten minutes.', ['90 seats, 2 blocks of 45', '1.2 m centre aisle'], 'seating')
}
