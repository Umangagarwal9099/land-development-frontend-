import { CylinderGeometry, Group, Mesh, OctahedronGeometry, Vector3 } from 'three'
import { rectPts } from '../lobby/parts'
import { chiavari, roundTable } from './furniture'
import { doublePair, info, lamp, lightSwitch, toggle, type Area } from './interact'
import { panelWall, wallX, wallZ } from './shell'
import { FL, GALLERY, HALL as Hl, SERVICE, WT } from './plan'

/*
 * The Banquet & Event Hall — the Grand Ballroom: 24.0 × 20.5 m with the former pre-function foyer
 * as its entrance zone, laid out for a wedding of 180 at rounds of ten.
 *
 *   ceiling   a plaster field at 3.25 m with twelve coffers recessed to the slab (3.62 m), each lit
 *             by a continuous warm cove and hung with a tiered crystal chandelier; a thirteenth over
 *             the entrance zone; a black lighting truss over the stage
 *   walls     champagne silk panels in bronze reveals over a dark stone skirting, a lit cove at the
 *             crown, crystal sconces between the panels, mirror panels either side of the doors
 *   floor     the lobby's polished cream marble with its dark inlay, a herringbone oak dance floor
 *             in a brass border before the stage
 *   stage     0.6 m high on the north wall: an LED wall between two walls of white and blush roses,
 *             silk drapes at its ends, a loveseat, the lectern, floral urns at its front corners
 *   sound     line-array columns and subwoofers either side of the stage, wedge monitors on it,
 *             ceiling speakers in the field, the front-of-house desk at the back of the room
 *   service   the buffet and beverage line along the kitchen side of the entrance zone, fed from
 *             the kitchen's servery doors; two service doors from the service corridor
 *   arrival   the guests' gallery dressed as the ballroom's approach, double doors into the
 *             entrance zone, the registration desk, the seating plan, a floral pedestal
 *
 * Its west end is the glass onto the pool deck, in sheers and heavy drapes.
 */

const PI = Math.PI
const X0 = Hl.x0 + WT / 2
const X1 = Hl.x1 - 0.15
const Z0 = Hl.z0 + 0.08
const Z1 = Hl.z1 - WT / 2
const CEIL = FL + Hl.ceiling
const COFFER = FL + Hl.coffer
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const OCTA = new OctahedronGeometry(0.022, 0)

/* ---------- the walls ---------- */

/** Silk panels in bronze reveals along a wall from a to b, its face at `at`, facing (fx, fz). */
function panelled(a: Area, axis: 'x' | 'z', at: number, from: number, to: number, facing: 1 | -1, skip: [number, number][] = []) {
  const { h, f, x, g } = a
  const top = CEIL
  const t = 0.04
  const box = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Parameters<typeof h.span>[1]) => {
    const p0 = at + facing * o0
    const p1 = at + facing * o1
    if (axis === 'x') h.span(g, m, u0, u1, y0, y1, Math.min(p0, p1), Math.max(p0, p1))
    else h.span(g, m, Math.min(p0, p1), Math.max(p0, p1), y0, y1, u0, u1)
  }
  const n = Math.max(1, Math.round((to - from) / 1.25))
  const w = (to - from) / n
  for (let i = 0; i < n; i++) {
    const u0 = from + i * w
    const u1 = u0 + w
    const mid = (u0 + u1) / 2
    if (skip.some(([s0, s1]) => mid > s0 && mid < s1)) continue
    box(u0, u1, FL, FL + 0.15, 0, t + 0.015, f.stoneDark)
    box(u0 + 0.03, u1 - 0.03, FL + 0.2, top - 0.25, 0, t, x.silk)
    box(u0, u0 + 0.03, FL + 0.15, top - 0.2, 0, t + 0.01, f.bronze)
    box(u1 - 0.03, u1, FL + 0.15, top - 0.2, 0, t + 0.01, f.bronze)
    box(u0, u1, FL + 0.15, FL + 0.2, 0, t + 0.01, f.bronze)
    box(u0, u1, top - 0.25, top - 0.2, 0, t + 0.01, f.bronze)
    box(u0, u1, top - 0.2, top, 0, 0.015, f.plaster)
    // A crystal sconce on every other reveal.
    if (i % 2 === 1 && i < n) {
      const s = axis === 'x' ? V(u0, FL + 2.0, at + facing * 0.12) : V(at + facing * 0.12, FL + 2.0, u0)
      box(u0 - 0.05, u0 + 0.05, FL + 1.85, FL + 2.15, t, t + 0.03, x.gilt)
      for (let k = 0; k < 10; k++) {
        const c = new Mesh(OCTA, x.crystal)
        const tt = (k / 10) * PI * 2
        c.position.set(s.x + (axis === 'z' ? Math.cos(tt) * 0.06 * facing : Math.cos(tt) * 0.07), s.y - 0.06 - (k % 3) * 0.04, s.z + (axis === 'x' ? Math.sin(tt) * 0.06 * facing : Math.sin(tt) * 0.07))
        g.add(c)
      }
      h.sphere(g, 0.035, a.lit.lamp, s.x, s.y + 0.02, s.z)
    }
  }
  // The lit cove along the crown.
  box(from, to, top - 0.02, top, t + 0.02, t + 0.06, a.lit.led)
}

/** The west glass onto the pool deck: an inner pane on mullions, sheers drawn, heavy drapes at the piers. */
function glassWall(a: Area) {
  const { h, f, g } = a
  const z = Z0
  h.span(g, f.innerGlass, X0, X1, FL, CEIL, z - 0.01, z)
  const n = Math.round((X1 - X0) / 1.5)
  for (let i = 0; i <= n; i++) {
    const xx = X0 + (i * (X1 - X0)) / n
    h.span(g, f.bronze, xx - 0.03, xx + 0.03, FL, CEIL, z, z + 0.06)
  }
  h.span(g, f.stoneDark, X0, X1, FL, FL + 0.12, z, z + 0.08)
  h.span(g, f.bronze, X0, X1, CEIL - 0.25, CEIL, z, z + 0.35)
  h.drape(g, z + 0.2, X0 + 0.05, X1 - 0.05, FL + 0.02, CEIL - 0.26, 70, 0.03, f.sheer)
  for (let i = 0; i < 5; i++) {
    const xx = X0 + 0.1 + (i * (X1 - X0 - 1.0)) / 4
    h.drape(g, z + 0.3, xx, xx + 0.9, FL + 0.01, CEIL - 0.26, 5, 0.05, f.drape)
  }
}

/* ---------- the ceiling ---------- */

/** A tiered crystal chandelier hung from a coffer at `top`, about 1.2 m across. */
export function chandelier(a: Area, cx: number, cz: number, top: number, scale = 1) {
  const { h, x, g } = a
  const s = scale
  h.cyl(g, 0.14 * s, 0.12 * s, 0.05, x.gilt, cx, top - 0.025, cz, 24)
  h.cyl(g, 0.012, 0.012, 0.3 * s, x.gilt, cx, top - 0.2 * s, cz, 8)
  const tiers: [number, number, number][] = [[0.58 * s, top - 0.42 * s, 40], [0.44 * s, top - 0.62 * s, 32], [0.28 * s, top - 0.8 * s, 22]]
  tiers.forEach(([r, y, n], ti) => {
    h.ring(g, cx, cz, y, r, 0.012, x.gilt, 48)
    for (let i = 0; i < n; i++) {
      const t = (i / n) * PI * 2
      const px = cx + Math.cos(t) * r
      const pz = cz + Math.sin(t) * r
      // A strand of three cut drops under each point of the ring.
      for (let k = 0; k < 4 - (i % 2); k++) {
        const c = new Mesh(OCTA, x.crystal)
        c.position.set(px, y - 0.05 - k * 0.055, pz)
        c.scale.set(1, 1.7, 1)
        g.add(c)
      }
      // Candle lamps standing on the top tier.
      if (ti === 0 && i % 3 === 0) {
        h.cyl(g, 0.012, 0.012, 0.08, x.ivory, px, y + 0.05, pz, 8)
        h.sphere(g, 0.022, a.lit.lamp, px, y + 0.11, pz)
      }
    }
    // The tier's arms back to the stem.
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * PI * 2 + ti
      const arm = h.cyl(g, 0.006, 0.006, r, x.gilt, cx + (Math.cos(t) * r) / 2, y, cz + (Math.sin(t) * r) / 2, 6)
      arm.rotation.set(0, -t, PI / 2)
    }
  })
  // The glowing heart, and a final pendant drop.
  h.cyl(g, 0.09 * s, 0.05 * s, 0.4 * s, a.lit.lamp, cx, top - 0.62 * s, cz, 16)
  const tip = new Mesh(OCTA, x.crystal)
  tip.position.set(cx, top - 0.98 * s, cz)
  tip.scale.set(2, 3, 2)
  g.add(tip)
}

function ceiling(a: Area) {
  const { h, f, x, g } = a
  const holes: [number, number][][] = []
  const coffers: { x0: number; x1: number; z0: number; z1: number }[] = []
  for (const [cx0, cx1] of Hl.coffersX) for (const [cz0, cz1] of Hl.coffersZ) coffers.push({ x0: cx0, x1: cx1, z0: cz0, z1: cz1 })
  const entry = { x0: -5.3, x1: 3.0, z0: -7.3, z1: -2.8 }
  coffers.push(entry)
  for (const c of coffers) holes.push(rectPts(c.x0, c.x1, c.z0, c.z1))
  h.plate(g, rectPts(X0, X1, Z0, Z1), holes, CEIL, f.soffit)
  for (const c of coffers) {
    const pts = rectPts(c.x0, c.x1, c.z0, c.z1)
    // A stepped coffer: a lit cove, a bronze-lined step, a moulded inner field.
    h.ribbon(g, pts, CEIL - 0.02, COFFER - 0.18, a.lit.led)
    h.plate(g, pts, [rectPts(c.x0 + 0.25, c.x1 - 0.25, c.z0 + 0.25, c.z1 - 0.25)], COFFER - 0.18, f.soffitField)
    h.ribbon(g, rectPts(c.x0 + 0.25, c.x1 - 0.25, c.z0 + 0.25, c.z1 - 0.25), COFFER - 0.18, COFFER, f.plaster)
    h.plate(g, rectPts(c.x0 + 0.25, c.x1 - 0.25, c.z0 + 0.25, c.z1 - 0.25), [], COFFER, f.soffitField)
    h.ribbon(g, rectPts(c.x0 - 0.03, c.x1 + 0.03, c.z0 - 0.03, c.z1 + 0.03), CEIL - 0.05, CEIL, f.bronze)
    chandelier(a, (c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2, COFFER, c === entry ? 1.1 : 1)
  }
  // Downlights and ceiling speakers in the field between the coffers.
  for (const zz of [-21.2, -16.8, -12.4, -8.0]) for (const xx of [-5.6, -0.8, 4.0, 8.8]) {
    h.cyl(g, 0.05, 0.05, 0.012, a.lit.downlight, xx, CEIL - 0.018, zz, 14)
    h.cyl(g, 0.062, 0.06, 0.02, f.bronze, xx, CEIL - 0.008, zz, 14)
  }
  for (const zz of [-19.0, -14.6, -10.2]) for (const xx of [-0.8, 4.0]) h.cyl(g, 0.11, 0.11, 0.012, x.speakerGrille, xx, CEIL - 0.006, zz, 24)
  // The lighting truss over the stage, its spots and moving heads.
  const ty = CEIL - 0.3
  for (const xx of [Hl.stage.x0 + 0.2, Hl.stage.x0 + 0.5]) h.span(g, x.iron, xx - 0.02, xx + 0.02, ty - 0.02, ty + 0.02, Hl.stage.z0 - 0.4, Hl.stage.z1 + 0.4)
  for (let i = 0; i < 12; i++) h.span(g, x.iron, Hl.stage.x0 + 0.2, Hl.stage.x0 + 0.5, ty - 0.01, ty + 0.01, Hl.stage.z0 - 0.3 + i * 0.85, Hl.stage.z0 - 0.28 + i * 0.85)
  for (const zz of [Hl.stage.z0 - 0.4, Hl.stage.z1 + 0.4]) h.span(g, x.iron, Hl.stage.x0 + 0.33, Hl.stage.x0 + 0.37, ty, CEIL, zz - 0.02, zz + 0.02)
  for (let i = 0; i < 7; i++) {
    const zz = Hl.stage.z0 + 0.2 + i * ((Hl.stage.z1 - Hl.stage.z0 - 0.4) / 6)
    h.box(g, 0.14, 0.2, 0.14, x.speaker, Hl.stage.x0 + 0.35, ty - 0.14, zz)
    h.cyl(g, 0.05, 0.05, 0.01, a.lit.lamp, Hl.stage.x0 + 0.35 + 0.05, ty - 0.25, zz, 14).rotation.z = 0.5
  }
}

/* ---------- the stage ---------- */

function stage(a: Area) {
  const { h, f, x, g } = a
  const S = Hl.stage
  const y = FL + S.h
  h.span(g, x.stageCarpet, S.x0, S.x1, FL, y, S.z0, S.z1)
  h.span(g, f.walnut, S.x0 - 0.02, S.x0, FL, y, S.z0, S.z1)
  h.span(g, f.bronze, S.x0 - 0.03, S.x0, y - 0.03, y, S.z0, S.z1)
  h.span(g, a.lit.led, S.x0 - 0.025, S.x0 - 0.02, FL + 0.05, FL + 0.08, S.z0 + 0.1, S.z1 - 0.1)
  // Steps at both ends of the front.
  for (const zz of [S.z0 + 0.1, S.z1 - 1.1]) for (let i = 0; i < 2; i++) h.span(g, x.stageCarpet, S.x0 - 0.3 * (2 - i), S.x0, FL, FL + 0.2 * (i + 1), zz, zz + 1.0)
  // The backdrop: an LED wall between two walls of roses, in a gilt frame, drapes at its ends.
  const bx = X1
  const lz0 = -17.0
  const lz1 = -13.0
  h.span(g, x.speaker, bx - 0.12, bx, y + 0.15, CEIL - 0.1, lz0 - 0.08, lz1 + 0.08)
  const led = h.panel(g, x.ledWall, bx - 0.125, bx - 0.12, y + 0.2, CEIL - 0.15, lz0, lz1)
  const off = h.span(g, x.blackGlass, bx - 0.126, bx - 0.124, y + 0.2, CEIL - 0.15, lz0, lz1)
  off.visible = false
  const power = toggle(g, 'ledwall', 'LED video wall', true, (on) => {
    led.visible = on
    off.visible = !on
  })
  power.position.set(bx - 0.13, y + 0.25, lz1 + 0.04)
  h.box(power, 0.02, 0.03, 0.03, x.indicator, 0, 0, 0).userData.front = true
  info(a, { min: V(bx - 0.2, y, lz0), max: V(bx, CEIL, lz1) }, { title: 'LED video wall', kind: 'Audio-visual · Stage backdrop', body: 'A fine-pitch LED wall behind the stage for the couple\'s visuals, a company\'s keynote slides or a live camera feed, driven from the front-of-house desk at the back of the room.', specs: ['4.0 × 2.25 m, 1.9 mm pitch', '4K input from the FOH desk', 'Switch on the wall beside it'] }, 'ledwall')
  for (const [z0, z1] of [[lz0 - 1.5, lz0 - 0.1], [lz1 + 0.1, lz1 + 1.5]]) {
    h.span(g, x.speaker, bx - 0.06, bx, y, CEIL - 0.1, z0, z1)
    for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) {
      const rz = z0 + 0.06 + j * ((z1 - z0 - 0.12) / 11) + (i % 2) * 0.05
      const ry = y + 0.08 + i * ((CEIL - 0.2 - y) / 25)
      h.bead(g, 0.055, (i * 7 + j * 3) % 5 === 0 ? x.roseBlush : x.rose, bx - 0.08, ry, rz)
    }
  }
  info(a, { min: V(bx - 0.2, y, lz0 - 1.5), max: V(bx, CEIL, lz0 - 0.1) }, { title: 'Floral wall', kind: 'Décor · Stage backdrop', body: 'Walls of white and blush roses either side of the screen, made up fresh for each wedding by the hotel\'s florist.', specs: ['1.4 × 2.4 m each side', 'About 650 stems each'] }, 'flowers')
  for (const [z0, z1] of [[S.z0, S.z0 + 0.9], [S.z1 - 0.9, S.z1]]) h.drapeZ(g, bx - 0.25, z0, z1, y, CEIL - 0.02, 5, 0.06, x.silk)
  // The loveseat at the centre of the stage, facing the room.
  const ls = new Group()
  ls.position.set(bx - 1.3, y, -15.0)
  ls.rotation.y = -PI / 2
  g.add(ls)
  h.soft(ls, 1.7, 0.42, 0.75, 0.06, x.ivory, 0, 0.3, 0)
  h.soft(ls, 1.7, 0.6, 0.18, 0.08, x.ivory, 0, 0.72, -0.3)
  for (const s of [-1, 1]) h.soft(ls, 0.16, 0.5, 0.75, 0.06, x.ivory, s * 0.85, 0.45, 0)
  h.box(ls, 1.9, 0.06, 0.8, x.gilt, 0, 0.08, 0)
  for (const [lx, lz] of [[-0.85, 0.33], [0.85, 0.33], [-0.85, -0.33], [0.85, -0.33]]) h.cyl(ls, 0.025, 0.02, 0.1, x.gilt, lx, 0.03, lz, 8)
  info(a, ls, { title: "The couple's loveseat", kind: 'Banquet furniture · Stage', body: 'An ivory velvet loveseat on a gilt base for the couple, at the centre of the stage before the screen.', specs: ['1.9 m'] }, 'loveseat')
  // The lectern at the stage's end, and the floral urns at its front corners.
  const lec = new Group()
  lec.position.set(S.x0 + 0.8, y, S.z1 - 1.4)
  lec.rotation.y = -PI / 2
  g.add(lec)
  h.box(lec, 0.6, 1.05, 0.45, f.walnut, 0, 0.525, 0)
  h.box(lec, 0.66, 0.04, 0.52, f.stoneTop, 0, 1.08, 0.02).rotation.x = -0.25
  h.box(lec, 0.36, 0.1, 0.006, x.plate('TERRANOVA'), 0, 0.8, 0.228)
  h.cyl(lec, 0.004, 0.004, 0.35, x.iron, 0.15, 1.25, 0.1, 6).rotation.x = -0.6
  info(a, lec, { title: 'Lectern', kind: 'Audio-visual · Stage', body: 'The walnut lectern with a gooseneck microphone, its reading light, and a confidence monitor set into its slope.', specs: ['Gooseneck and two radio mics', 'Confidence monitor'] }, 'lectern')
  for (const zz of [S.z0 + 0.4, S.z1 - 0.4]) {
    h.cyl(g, 0.16, 0.12, 0.6, x.gilt, S.x0 - 0.5, FL + 0.3, zz, 20)
    for (let i = 0; i < 30; i++) {
      const t = i * 2.4
      const r = 0.12 + (i % 4) * 0.05
      h.bead(g, 0.055, i % 5 ? x.rose : x.roseBlush, S.x0 - 0.5 + Math.cos(t) * r, FL + 0.66 + (i % 6) * 0.05, zz + Math.sin(t) * r)
    }
  }
  // Sound: line-array columns on stands and subwoofers either side, wedges on the stage.
  for (const zz of [S.z0 - 0.7, S.z1 + 0.7]) {
    const col = new Group()
    g.add(col)
    h.span(col, x.speaker, S.x0 - 0.3, S.x0 + 0.3, FL, FL + 0.55, zz - 0.3, zz + 0.3)
    h.span(col, x.speakerGrille, S.x0 - 0.31, S.x0 - 0.3, FL + 0.05, FL + 0.5, zz - 0.25, zz + 0.25)
    h.span(col, x.speaker, S.x0 - 0.08, S.x0 + 0.08, FL + 0.55, FL + 2.45, zz - 0.07, zz + 0.07)
    h.span(col, x.speakerGrille, S.x0 - 0.081, S.x0 - 0.08, FL + 0.6, FL + 2.4, zz - 0.06, zz + 0.06)
    info(a, col, { title: 'Line-array speaker', kind: 'Audio-visual · Main PA', body: 'A slim column line array over a subwoofer each side of the stage: even, intelligible sound to the back of the room without towering stacks.', specs: ['Steerable column array', '18" subwoofer', 'Driven from the FOH desk'] }, 'pa')
  }
  for (const zz of [-17.5, -12.5]) h.span(g, x.speaker, S.x0 + 0.1, S.x0 + 0.45, y, y + 0.28, zz - 0.25, zz + 0.25).rotation.z = 0.35
}

/* ---------- the floor and the rounds ---------- */

function floorAndTables(a: Area) {
  const { h, f, x, g } = a
  // The hall's floor: the lobby's marble with its dark inlay, the dance floor before the stage.
  h.span(g, f.floor, X0, X1, FL - 0.06, FL, Z0, Z1).castShadow = false
  for (const [ax, bx, az, bz] of [[X0 + 0.6, X1 - 0.6, Z0 + 0.6, Z0 + 0.9], [X0 + 0.6, X1 - 0.6, Hl.entrance - 0.15, Hl.entrance + 0.15], [X0 + 0.6, X0 + 0.9, Z0 + 0.6, Hl.entrance], [X1 - 0.9, X1 - 0.6, Z0 + 0.6, Hl.entrance]])
    h.span(g, f.floorInlay, ax, bx, FL - 0.01, FL + 0.0015, az, bz)
  const D = Hl.dance
  h.span(g, x.parquet, D.x0, D.x1, FL, FL + 0.006, D.z0, D.z1)
  for (const [ax, bx, az, bz] of [[D.x0 - 0.05, D.x1, D.z0 - 0.05, D.z0], [D.x0 - 0.05, D.x1, D.z1, D.z1 + 0.05], [D.x0 - 0.05, D.x0, D.z0, D.z1]])
    h.span(g, f.brass, ax, bx, FL, FL + 0.007, az, bz)
  info(a, { min: V(D.x0, FL, D.z0), max: V(D.x1, FL + 0.3, D.z1) }, { title: 'Dance floor', kind: 'Floor · Parquet', body: 'A herringbone oak dance floor inlaid in the marble before the stage, in a polished brass border.', specs: ['3.9 × 7.0 m', 'Herringbone oak, lacquered'] }, 'dance')

  // The rounds: linen to the floor, ten chiavari chairs, the place settings, the centrepiece.
  Hl.tables.forEach((t, n) => {
    const grp = new Group()
    g.add(grp)
    roundTable(a, grp, t.x, FL, t.z, Hl.tableR)
    const y = FL + 0.76
    for (let i = 0; i < 10; i++) {
      const th = (i / 10) * PI * 2 + 0.31
      const cx = t.x + Math.cos(th) * 1.18
      const cz = t.z + Math.sin(th) * 1.18
      chiavari(a, grp, cx, FL, cz, Math.atan2(t.x - cx, t.z - cz))
      // The setting: a gilt charger, a plate, a folded napkin, two glasses.
      const px = t.x + Math.cos(th) * 0.68
      const pz = t.z + Math.sin(th) * 0.68
      h.cyl(grp, 0.16, 0.16, 0.008, x.gilt, px, y + 0.004, pz, 24)
      h.cyl(grp, 0.13, 0.11, 0.015, x.porcelain, px, y + 0.016, pz, 24)
      h.box(grp, 0.09, 0.025, 0.15, x.ivory, px, y + 0.036, pz).rotation.y = -th
      for (const k of [0.16, 0.24]) {
        const gx = t.x + Math.cos(th + k) * 0.64
        const gz = t.z + Math.sin(th + k) * 0.64
        h.cyl(grp, 0.035, 0.03, 0.12 + k * 0.2, f.clearGlass, gx, y + 0.06 + k * 0.1, gz, 12)
      }
    }
    // The centrepiece: a tall glass cylinder on a gilt stand, a sphere of roses over it, votives.
    h.cyl(grp, 0.14, 0.16, 0.04, x.gilt, t.x, y + 0.02, t.z, 24)
    h.cyl(grp, 0.08, 0.08, 0.6, f.clearGlass, t.x, y + 0.34, t.z, 20)
    h.cyl(grp, 0.012, 0.012, 0.55, x.produce, t.x, y + 0.33, t.z, 6)
    for (let i = 0; i < 40; i++) {
      const u = i / 40
      const th = i * 2.399
      const r = 0.2 * Math.sqrt(1 - (1 - 2 * u) ** 2)
      h.bead(grp, 0.045, i % 6 ? x.rose : x.roseBlush, t.x + Math.cos(th) * r, y + 0.86 + (1 - 2 * u) * 0.17, t.z + Math.sin(th) * r)
    }
    for (let i = 0; i < 3; i++) {
      const th = (i / 3) * PI * 2
      h.cyl(grp, 0.03, 0.03, 0.06, f.clearGlass, t.x + Math.cos(th) * 0.3, y + 0.03, t.z + Math.sin(th) * 0.3, 10)
      h.sphere(grp, 0.012, a.lit.lamp, t.x + Math.cos(th) * 0.3, y + 0.05, t.z + Math.sin(th) * 0.3)
    }
    h.box(grp, 0.1, 0.14, 0.01, x.plate(`${n + 1}`), t.x + 0.24, y + 0.07, t.z - 0.24)
    info(a, { min: V(t.x - 1.5, FL, t.z - 1.5), max: V(t.x + 1.5, FL + 1.25, t.z + 1.5) }, {
      title: `Table ${n + 1}`,
      kind: 'Banquet furniture · Round of ten',
      body: 'A 1.8 m round under a floor-length white damask cloth, set for ten: gilt chargers, bone china, linen napkins, crystal wine and water glasses, and a centrepiece of white and blush roses over a glass cylinder, with three votives. The chairs are gilt chiavari with ivory cushions.',
      specs: ['1.8 m round, seats 10', 'Floor-length damask, gilt chargers', 'Chiavari chairs, ivory cushions'],
      inspect: () => {
        const p = new Group()
        roundTable(a, p, 0, 0, 0, Hl.tableR)
        for (let i = 0; i < 10; i++) {
          const th = (i / 10) * PI * 2
          chiavari(a, p, Math.cos(th) * 1.18, 0, Math.sin(th) * 1.18, Math.atan2(-Math.cos(th), -Math.sin(th)))
        }
        return p
      },
    }, `table_${n + 1}`)
    a.shade(t.x, t.z, 1.5, 0.22)
  })
}

/* ---------- the entrance zone: arrival, registration, buffet, the FOH desk ---------- */

function entrance(a: Area) {
  const { h, f, x, g } = a
  // The registration desk facing the doors, a guest book, two chairs behind it.
  const reg = new Group()
  g.add(reg)
  h.span(reg, f.stoneDark, -2.9, -0.5, FL, FL + 0.95, -4.75, -4.15)
  h.span(reg, f.stoneTop, -2.95, -0.45, FL + 0.95, FL + 1.0, -4.8, -4.1)
  h.span(reg, f.bronze, -2.9, -0.5, FL + 0.6, FL + 0.62, -4.151, -4.149)
  h.span(reg, f.leather, -2.0, -1.4, FL + 1.0, FL + 1.03, -4.6, -4.25)
  h.orchid(reg, -0.75, -4.45, FL + 1.0, 1.0)
  for (const cx of [-2.3, -1.1]) chiavari(a, reg, cx, FL, -5.25, PI)
  info(a, reg, { title: 'Registration desk', kind: 'Arrival · Banquet', body: 'Where guests are welcomed, sign the guest book and are shown to their tables; on corporate days, badges and conference packs are given out here.', specs: ['2.4 m, dark marble'] }, 'registration')
  // The seating plan on a gilt easel, and a pedestal of flowers by the doors.
  const easel = new Group()
  g.add(easel)
  for (const s of [-1, 1]) {
    const leg = h.cyl(easel, 0.015, 0.015, 1.8, x.gilt, -5.3 + s * 0.35, FL + 0.9, -3.8, 8)
    leg.rotation.z = s * 0.08
  }
  h.span(easel, x.gilt, -5.75, -4.85, FL + 0.95, FL + 1.95, -3.79, -3.77)
  h.span(easel, x.paper, -5.7, -4.9, FL + 1.0, FL + 1.9, -3.8, -3.79)
  for (let i = 0; i < 6; i++) h.span(easel, x.folder, -5.6 + (i % 3) * 0.25, -5.42 + (i % 3) * 0.25, FL + 1.15 + Math.floor(i / 3) * 0.35, FL + 1.4 + Math.floor(i / 3) * 0.35, -3.801, -3.8)
  info(a, easel, { title: 'Seating plan', kind: 'Arrival · Banquet', body: 'The evening\'s table plan, hand-lettered, on a gilt easel by the doors.' }, 'plan')
  h.cyl(g, 0.22, 0.26, 1.05, f.stoneDark, -5.3, FL + 0.525, -6.6, 24)
  for (let i = 0; i < 60; i++) {
    const u = i / 60
    const th = i * 2.399
    const r = 0.32 * Math.sqrt(1 - (1 - 2 * u) ** 2)
    h.bead(g, 0.06, i % 5 ? x.rose : x.roseBlush, -5.3 + Math.cos(th) * r, FL + 1.35 + (1 - 2 * u) * 0.28, -6.6 + Math.sin(th) * r)
  }
  // The front-of-house desk at the back of the room: the mixing console and its rack.
  const foh = new Group()
  g.add(foh)
  h.span(foh, x.speaker, 1.0, 3.0, FL, FL + 0.9, -7.55, -6.95)
  h.span(foh, x.plastic, 1.1, 2.6, FL + 0.9, FL + 0.97, -7.5, -7.0)
  for (let i = 0; i < 24; i++) h.box(foh, 0.012, 0.02, 0.012, i % 6 ? x.plasticLight : x.indicator, 1.2 + i * 0.055, FL + 0.99, -7.25)
  h.span(foh, x.screenSheet, 2.65, 2.95, FL + 0.95, FL + 1.15, -7.4, -7.38)
  h.span(foh, x.speaker, 3.05, 3.55, FL, FL + 1.2, -7.55, -6.95)
  info(a, foh, { title: 'Front-of-house desk', kind: 'Audio-visual · Control', body: 'The sound engineer\'s position at the back of the room: a digital mixing console, the playback and video switcher for the LED wall, and the lighting desk for the stage truss and the room\'s scenes.', specs: ['48-channel digital console', 'Video switcher for the LED wall and projectors', 'DMX lighting control'] }, 'foh')

  // The buffet and beverage line along the kitchen side, fed from the servery doors beside it.
  const B = Hl.buffet
  const runs: [number, number, string][] = [[B.x0, 9.3, 'Buffet'], [9.6, 12.4, 'Buffet'], [12.7, B.x1, 'Beverage station']]
  for (const [ax, bx, kind] of runs) {
    const run = new Group()
    g.add(run)
    h.span(run, x.linenCloth, ax, bx, FL, FL + 0.88, B.z0, Z1 - 0.05)
    h.span(run, x.ivory, ax - 0.01, bx + 0.01, FL + 0.6, FL + 0.9, B.z0 - 0.01, B.z0 + 0.01)
    h.span(run, x.gilt, ax, bx, FL + 0.88, FL + 0.9, B.z0, Z1 - 0.05)
    if (kind === 'Buffet') {
      const n = Math.floor((bx - ax) / 0.68)
      for (let i = 0; i < n; i++) {
        const cx = ax + 0.36 + i * 0.68
        h.span(run, x.steel, cx - 0.3, cx + 0.3, FL + 0.9, FL + 1.05, B.z0 + 0.12, B.z0 + 0.58)
        const lid = new Mesh(new CylinderGeometry(0.22, 0.22, 0.6, 20, 1, false, 0, PI), x.steel)
        lid.rotation.z = PI / 2
        lid.position.set(cx, FL + 1.05, B.z0 + 0.35)
        run.add(lid)
        h.cyl(run, 0.03, 0.03, 0.04, x.gilt, cx, FL + 1.28, B.z0 + 0.35, 10)
        h.box(run, 0.12, 0.06, 0.004, x.plate('·'), cx, FL + 0.95, B.z0 - 0.02)
      }
      // A stack of warm plates at its start.
      for (let i = 0; i < 12; i++) h.cyl(run, 0.14, 0.12, 0.012, x.porcelain, ax + 0.2, FL + 0.91 + i * 0.013, B.z0 + 0.35, 24)
      info(a, run, { title: 'Buffet line', kind: 'Catering · Buffet', body: 'Roll-top chafing dishes on skirted tables, kept hot from beneath, filled through the servery doors from the kitchen next door, with warm plates at the head of the line.', specs: [`${n} chafing dishes`, 'Hot holding at 65 °C', 'Refilled from the kitchen\'s pass'] }, `buffet_${ax}`)
    } else {
      for (let i = 0; i < 3; i++) {
        const ux = ax + 0.25 + i * 0.4
        h.cyl(run, 0.13, 0.15, 0.45, x.steel, ux, FL + 1.12, B.z0 + 0.35, 20)
        h.cyl(run, 0.02, 0.02, 0.06, x.iron, ux, FL + 1.38, B.z0 + 0.35, 8)
      }
      for (let i = 0; i < 16; i++) h.cyl(run, 0.035, 0.03, 0.14, f.clearGlass, bx - 0.15 - (i % 4) * 0.09, FL + 0.97, B.z0 + 0.15 + Math.floor(i / 4) * 0.12, 10)
      info(a, run, { title: 'Beverage station', kind: 'Catering · Drinks', body: 'Tea, coffee and infused waters in stainless urns, with glassware set out: the bar team serves mocktails and the wedding\'s welcome drinks from here.', specs: ['3 urns', 'Glassware for 200'] }, 'beverage')
    }
  }
}

/* ---------- the guests' gallery: the ballroom's approach ---------- */

function gallery(a: Area) {
  const { h, f, x, g } = a
  const G = GALLERY
  // Silk panels along its two walls, a carpet runner down it, the ballroom's name over the doors.
  panelWall(a, 'z', G.x0 + WT / 2, G.z0 + 0.1, G.z1 - 0.1, 1)
  panelWall(a, 'z', G.x1 - WT / 2 - 0.012, G.z0 + 0.1, G.z1 - 0.1, -1)
  h.span(g, f.rugHall, G.x0 + 0.5, G.x1 - 0.5, FL, FL + 0.012, G.z0 + 0.3, G.z1 - 0.3)
  h.box(g, 1.1, 0.16, 0.012, x.plate('THE GRAND BALLROOM'), (Hl.guestDoor.x0 + Hl.guestDoor.x1) / 2, FL + 2.5, G.z0 + 0.09)
  for (const px of [G.x0 + 0.35, G.x1 - 0.35]) {
    h.cyl(g, 0.16, 0.2, 0.9, f.stoneDark, px, FL + 0.45, G.z0 + 0.6, 20)
    for (let i = 0; i < 30; i++) {
      const u = i / 30
      const th = i * 2.399
      const r = 0.2 * Math.sqrt(1 - (1 - 2 * u) ** 2)
      h.bead(g, 0.05, i % 5 ? x.rose : x.roseBlush, px + Math.cos(th) * r, FL + 1.12 + (1 - 2 * u) * 0.18, G.z0 + 0.6 + Math.sin(th) * r)
    }
  }
}

export function buildBanquet(a: Area) {
  const { h, f, x, g } = a
  // The hall's walls where nothing else builds them: to the service corridor (its two service
  // doors), the gallery's end (the guests' doors), core C's side, and the lining to the north face.
  wallZ(a, f.plaster, SERVICE.x1, Hl.z0, Hl.z1, Hl.serviceDoors.map((zc) => [zc - 0.8, zc + 0.8, 2.4] as [number, number, number]))
  wallX(a, f.plaster, Hl.z1, Hl.x0, Hl.guestDoor.x0, [], WT)
  wallX(a, f.plaster, Hl.z1, Hl.guestDoor.x1, GALLERY.x1, [], WT)
  h.span(g, f.plaster, Hl.guestDoor.x0, Hl.guestDoor.x1, FL + 2.55, FL + 3.53, Hl.z1 - WT / 2, Hl.z1 + WT / 2)
  wallX(a, f.plaster, Hl.z1, 9.4, Hl.x1)
  h.span(g, f.plaster, X1, Hl.x1, FL - 0.06, FL + 3.53, Hl.z0, Hl.z1)

  // The doors: the guests' pair from the gallery, two service pairs from the service corridor.
  doublePair(a, g, { name: 'ballroom', label: 'Ballroom doors', hinge: [Hl.guestDoor.x0, Hl.z1], dir: [1, 0], swing: [0, -1], width: Hl.guestDoor.x1 - Hl.guestDoor.x0, height: 2.54, y: FL, leaf: f.walnut, vision: f.clearGlass })
  for (const zc of Hl.serviceDoors) doublePair(a, g, { name: `service_${zc}`, label: 'Service doors', hinge: [SERVICE.x1, zc - 0.8], dir: [0, 1], swing: [1, 0], width: 1.6, height: 2.39, y: FL, leaf: f.walnut, vision: f.clearGlass, kick: f.bronze })

  // The panelled walls, the mirror panels either side of the guests' doors.
  panelled(a, 'z', X0, Z0 + 0.4, Z1, 1, Hl.serviceDoors.map((zc) => [zc - 0.9, zc + 0.9] as [number, number]))
  panelled(a, 'x', Z1, X0, Hl.kitchenDoor.x0 - 0.1, -1, [[Hl.guestDoor.x0 - 0.1, Hl.guestDoor.x1 + 0.1]])
  panelled(a, 'x', Z1, Hl.kitchenDoor.x1 + 0.1, X1, -1)
  for (const [mx0, mx1] of [[Hl.guestDoor.x0 - 0.75, Hl.guestDoor.x0 - 0.12], [Hl.guestDoor.x1 + 0.12, Hl.guestDoor.x1 + 0.75]]) {
    h.span(g, f.bronze, mx0, mx1, FL + 0.15, FL + 2.75, Z1 - 0.05, Z1)
    h.span(g, f.mirror, mx0 + 0.03, mx1 - 0.03, FL + 0.18, FL + 2.72, Z1 - 0.055, Z1 - 0.05)
  }
  panelled(a, 'z', X1, Z0 + 0.4, Hl.stage.z0 - 0.1, -1)
  panelled(a, 'z', X1, Hl.stage.z1 + 0.1, Z1, -1)
  glassWall(a)
  ceiling(a)
  stage(a)
  floorAndTables(a)
  entrance(a)
  gallery(a)
  // Amber uplights at the foot of the side walls, washing the silk.
  for (let i = 0; i < 9; i++) {
    const zz = Z0 + 1.6 + i * 2.5
    if (Hl.serviceDoors.some((zc) => Math.abs(zc - zz) < 1.0)) continue
    h.cyl(g, 0.07, 0.08, 0.16, x.speaker, X0 + 0.15, FL + 0.08, zz, 14)
    h.cyl(g, 0.055, 0.055, 0.005, a.lit.lamp, X0 + 0.15, FL + 0.163, zz, 14)
  }

  lightSwitch(a, Hl.guestDoor.x1 + 0.9, Z1 - 0.012, FL + 1.2, 0, -1, 'Ballroom lights')
  lamp(a, -1.5, FL + 2.9, -21.0, 9.0, 11.0, '#ffe2bb')
  lamp(a, 5.0, FL + 2.9, -21.0, 9.0, 11.0, '#ffe2bb')
  lamp(a, -1.5, FL + 2.9, -12.5, 9.0, 11.0, '#ffe2bb')
  lamp(a, 5.0, FL + 2.9, -12.5, 8.0, 11.0, '#ffe2bb')
  lamp(a, 11.5, FL + 2.6, -15.0, 7.0, 8.0, '#ffd8a8')
  lamp(a, 1.0, FL + 2.7, -4.8, 6.0, 9.0, '#ffe2bb')
}

