import {
  CircleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, TorusGeometry, Vector2, type Material, type Object3D,
} from 'three'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { clipped, inside, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, fridge, info, lathe, tube } from './cafe'
import { cafeMaterials } from './cafeArt'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf } from './kit'
import { brewer, espresso, grinder, icedCapp, pickupScreen, screen, slimPendant, teaUrn, till, type Tims } from './timsEquipment'
import {
  bagel, categoryCard, cookie, donut, donutBox, fillLeaf, hotCup, icedCup, itemCard, LEAF, leafShape, lone, MENU, menuScreen, muffin, mug, resetPaidHooks, sandwich,
  scriptTex, sizesOf, ticket, timbit, timsMaterials, tin, tumbler, wordmark, wrapHalf, TH_RED, type DonutKind,
} from './timsGoods'
import { useInfoStore } from '../../../../../../../store/info'

/*
 * Tim Hortons, unit 1-10: the first-floor café in the mall's north-east corner, off the east
 * spine, its outer walls following the building's curved corner. Built from the reference
 * photograph, seen from the door:
 *
 *   ahead     the long counter in the house red, its front fluted, under a white solid-surface top
 *             that runs on round the end as a bar with three oak stools: the till, a black espresso
 *             machine, the curved glass case of doughnuts, muffins and Timbits, the pick-up end;
 *             behind it, on white square tile, the back bar (twin brewer, grinder, the Iced Capp
 *             machine, the tea urn, a second espresso machine, fridges and cupboards beneath),
 *             four portrait digital menu boards and the round red sign; the merchandise shelving
 *             in oak at the counter's far end
 *   right     the wall of vertical oak battens sweeping round the curved corner, the giant striped
 *             maple leaf on it with the wordmark in white neon across it
 *   above     a diagonal grid of oak beams with oak-boarded coffers and a downlight in each; the
 *             great rounded-rectangle ring of light over the counter, slim black pendants over the bar
 *   below     warm white porcelain, two red lines guiding the queue along the counter, oak boards
 *             along the batten wall
 *   seating   oak café chairs round oak tables, a cognac leather banquette on the party wall, the
 *             self-serve condiment station beside it
 *
 * Interactive: the four menu boards each open their part of the menu to add items to an order;
 * the doughnuts, bakes, drinks and merchandise each have their card (sizes or packs, a model to
 * turn, add to order); the till and its customer display open the order to pay, and the pick-up
 * screen then shows the order being made and called. The espresso machines brew, the brewer
 * brews into its servers, the Iced Capp machine pours, the grinder grinds; the case's rear doors,
 * fridges, cupboards, the cash drawer, the condiment station's doors and the counter gate open;
 * chairs and stools pull out; two switches by the door work the café lights and the signs and
 * screens.
 */

/* ---------- the plan (unit 1-10: x 11.3 … 18, z 3.5 … 13.1, the corner curved) ---------- */

const FX = 11.3
/** The party wall's inner face (x), the back partition's (z), the outer wall's straight run (x) and the façade's (z). */
const PX = 11.375
const Z0 = 3.575
const XO = 17.99
const ZO = 13.13
/** The building's rounded corner on the inside: the outer walls meet in this arc. */
const ARC = { x: 13.36, z: 8.5, r: 4.63 }
/** The battens' face, standing off the outer walls. */
const SLAT = 0.06
/** The front, the doors in it. */
const DZ0 = 5.45
const DZ1 = 7.85
const FZ1 = 9.8
/** The counter: the crew's face, the customers' face, its west end, the top; the bar's return. */
const CZ0 = 5.2
const CZ1 = 5.9
const CX0 = 12.6
const TOP = 1.0
const RX0 = 16.3
const RX1 = 16.9
const RZ1 = 7.6
/** The back bar. */
const BB = 0.6
const BAR = 0.92
/** The oak coffered ceiling and its beams. */
const CEIL = 3.4
const BEAM = 0.16

export function buildTimHortons(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux, m: mm } = e
  const { g, y: Y } = s
  const c = cafeMaterials(e)
  const t = timsMaterials(e, c)
  resetPaidHooks()
  const outline = clipped(e, u.rects[0])
  const within = (x: number, z: number) => inside(outline, x, z)

  // Two circuits: the café's lights, and its signs, screens and the ring.
  const signs = circuit()
  const lit = <M extends MeshStandardMaterial>(mat: M) => {
    mat.userData.interior = true
    signs.glows.push(mat)
    return mat
  }
  const X: Tims = { s, c, t, lit }
  const led = onCircuit(s, lux.led as MeshStandardMaterial)
  const ringLed = lit((lux.led as MeshStandardMaterial).clone())
  ringLed.emissive.set('#fff8ee')

  /* ---------- the outer walls: a path along them (straight, the arc, straight) ---------- */
  const A = XO - ARC.x
  const lenA = ARC.z - Z0
  const lenB = (PI / 2) * ARC.r
  const lenC = ARC.x - PX
  const wallLen = lenA + lenB + lenC
  /** A point on the outer walls `d` along from the back partition, `off` in from them; and the inward normal. */
  const wallAt = (d: number, off: number): { x: number; z: number; nx: number; nz: number } => {
    if (d <= lenA) return { x: XO - off, z: Z0 + d, nx: -1, nz: 0 }
    if (d <= lenA + lenB) {
      const a = (d - lenA) / ARC.r
      const r = ARC.r - off
      return { x: ARC.x + r * Math.cos(a), z: ARC.z + r * Math.sin(a), nx: -Math.cos(a), nz: -Math.sin(a) }
    }
    return { x: ARC.x - (d - lenA - lenB), z: ZO - off, nx: 0, nz: -1 }
  }
  void A

  /* ---------- floor ---------- */
  flat(g, outline, Y + 0.006, t.porcelain, false, [], 'tims_floor')
  {
    // Oak boards in a band along the batten wall, from the counter's end round the corner.
    const band = 1.05
    const d0 = CZ1 - Z0
    const outer: [number, number][] = []
    const inner: [number, number][] = []
    for (let d = d0; d <= wallLen + 1e-6; d += 0.1) {
      const o = wallAt(Math.min(d, wallLen), 0.002)
      const i = wallAt(Math.min(d, wallLen), band)
      outer.push([o.x, o.z])
      inner.push([i.x, i.z])
    }
    flat(g, [...outer, ...inner.reverse()], Y + 0.008, t.floorOak, false, [], 'tims_oak')
    // A slim black edge where the boards meet the porcelain.
    for (let d = d0; d < wallLen - 0.05; d += 0.1) {
      const a = wallAt(d, band)
      const b = wallAt(Math.min(d + 0.1, wallLen), band)
      const len = Math.hypot(b.x - a.x, b.z - a.z)
      const strip = k.box(g, len + 0.004, 0.003, 0.008, c.blackMatte, (a.x + b.x) / 2, Y + 0.0095, (a.z + b.z) / 2, false)
      strip.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x)
    }
  }
  // The queue lines: two red stripes along the counter with rungs between them, as the reference.
  for (const zz of [6.28, 6.86]) flat(g, rect(11.55, 16.05, zz - 0.035, zz + 0.035), Y + 0.0085, t.stripe, false, [], 'tims_stripe')
  for (let x = 12.0; x < 16.0; x += 0.95) flat(g, rect(x - 0.035, x + 0.035, 6.28, 6.86), Y + 0.0085, t.stripe, false, [], 'tims_stripe')
  // The crew's anti-fatigue mats behind the counter.
  k.box(g, 3.9, 0.012, 0.75, c.rubber, 14.9, Y + 0.012, (Z0 + BB + CZ0) / 2, false)

  /* ---------- the oak coffered ceiling: a diagonal grid of beams, boarded coffers, a downlight in each ---------- */
  flat(g, outline, Y + CEIL, t.ceilingOak, true, [], 'tims_ceiling')
  {
    const S = 0.8
    const yb = Y + CEIL - BEAM / 2
    const inset = (x: number, z: number) => within(x, z) && within(x + 0.08, z) && within(x - 0.08, z) && within(x, z + 0.08) && within(x, z - 0.08)
    for (const dir of [1, -1]) {
      // Lines along (1, dir)/√2, spaced S apart across them.
      const ux = Math.SQRT1_2
      const uz = dir * Math.SQRT1_2
      const nx = -uz
      const nz = ux
      for (let o = -30; o <= 30; o++) {
        const off = o * S
        let start: number | null = null
        for (let tt = -25; tt <= 25.001; tt += 0.05) {
          const x = 14.6 + nx * off + ux * tt
          const z = 8.3 + nz * off + uz * tt
          const ok = inset(x, z)
          if (ok && start === null) start = tt
          if ((!ok || tt > 25) && start !== null) {
            const t1 = tt - 0.05
            const L = t1 - start
            if (L > 0.15) {
              const mid = (start + t1) / 2
              const b = k.box(g, L, BEAM, 0.065, t.beamOak, 14.6 + nx * off + ux * mid, yb, 8.3 + nz * off + uz * mid, false)
              b.rotation.y = Math.atan2(-uz, ux)
            }
            start = null
          }
        }
      }
    }
    // A downlight in each coffer: its centre halfway between beams both ways.
    for (let i = -30; i <= 30; i++)
      for (let j = -30; j <= 30; j++) {
        const a = (i + 0.5) * S
        const b = (j + 0.5) * S
        const x = 14.6 + Math.SQRT1_2 * (a + b)
        const z = 8.3 + Math.SQRT1_2 * (b - a)
        if (!inset(x, z) || !within(x + 0.3, z) || !within(x - 0.3, z) || !within(x, z + 0.3) || !within(x, z - 0.3)) continue
        k.cyl(g, 0.045, 0.045, 0.012, c.blackMatte, x, Y + CEIL - 0.006, z, 24)
        k.cyl(g, 0.032, 0.032, 0.004, led, x, Y + CEIL - 0.013, z, 20)
      }
  }

  /* ---------- the batten wall along the outer walls, round the corner ---------- */
  {
    const H = CEIL
    // The dark backing behind the battens: straight panels and the arc.
    mbox(g, 0.02, H, lenA, t.backing, XO - 0.01, Y + H / 2, Z0 + lenA / 2)
    mbox(g, lenC, H, 0.02, t.backing, PX + lenC / 2, Y + H / 2, ZO - 0.01)
    const arc = mesh(g, new CylinderGeometry(ARC.r - 0.01, ARC.r - 0.01, H, 64, 1, true, 0, PI / 2), t.backing, ARC.x, Y + H / 2, ARC.z, false)
    ;(arc.material as Material).side = DoubleSide
    // The battens: 32 mm oak, 30 mm deep, at 55 mm.
    const pitch = 0.055
    for (let d = 0.03; d < wallLen - 0.02; d += pitch) {
      const p = wallAt(d, 0.02 + 0.015)
      const b = k.box(g, 0.032, H, 0.03, t.slat, p.x, Y + H / 2, p.z, false)
      // Faces along the wall: its local z along the inward normal.
      b.rotation.y = Math.atan2(p.nx, p.nz)
    }
    e.shade.foot(XO - SLAT, Z0, XO - SLAT, ARC.z, Y + 0.01, 0.18, 0.2)
  }

  /* ---------- the party wall (x = 11.375, z 9.8 … 13.1) and the back partition (z = 3.575) ---------- */
  // Oak wainscot behind the banquette, warm white plaster above with two framed photographs.
  mbox(g, 0.02, 1.05, ZO - FZ1, t.slat, PX + 0.01, Y + 0.525, (FZ1 + ZO) / 2)
  mbox(g, 0.012, CEIL - 1.05, ZO - FZ1, t.white, PX + 0.006, Y + 1.05 + (CEIL - 1.05) / 2, (FZ1 + ZO) / 2)
  {
    const photo = (zc: number, title: string, sub: string, paintImg: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
      const tex = c.canvas(512, 384, (cx, w, h) => {
        cx.fillStyle = '#f3efe6'
        cx.fillRect(0, 0, w, h)
        paintImg(cx, w, h * 0.82)
        cx.fillStyle = '#3a2a1e'
        cx.textAlign = 'center'
        cx.font = '600 22px "Manrope Variable", Arial, sans-serif'
        cx.fillText(title, w / 2, h * 0.9)
        cx.font = '400 15px "Manrope Variable", Arial, sans-serif'
        cx.fillText(sub, w / 2, h * 0.96)
      })
      const mat = c.std({ map: tex, roughness: 0.5 }, 0.2)
      const f = at(g, PX + 0.012, Y + 1.85, zc, PI / 2)
      k.box(f, 0.84, 0.66, 0.03, c.blackMatte, 0, 0, 0.015)
      decal(f, mat, 0.76, 0.58, 0, 0, 0.031)
      info(s, f, { title, kind: 'Framed print', body: sub, specs: ['Archival print in a black frame'] })
    }
    // A sepia street corner with the first shop's sign; a sepia cup and doughnut still life.
    photo(11.45, 'Ottawa Street, Hamilton · 1964', 'The first Tim Hortons opened on Ottawa Street North in Hamilton, Ontario, in May 1964, selling coffee and doughnuts.', (cx, w, h) => {
      const gr = cx.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, '#d9c9a8')
      gr.addColorStop(1, '#8a7558')
      cx.fillStyle = gr
      cx.fillRect(24, 24, w - 48, h - 30)
      cx.fillStyle = '#5c4a36'
      cx.fillRect(60, h * 0.42, w - 120, h * 0.5)
      cx.fillStyle = '#c2ad86'
      for (let i = 0; i < 4; i++) cx.fillRect(84 + i * 92, h * 0.55, 66, h * 0.26)
      cx.fillStyle = '#efe4cc'
      cx.fillRect(110, h * 0.3, w - 220, h * 0.1)
      wordmark(cx, w / 2, h * 0.35, 30, '#5c4a36', false)
      cx.fillStyle = '#4a3b2b'
      cx.fillRect(24, h * 0.92, w - 48, h * 0.06)
    })
    photo(12.55, 'Coffee & doughnuts', 'Still the order the brand was built on: a fresh-brewed Original Blend and a doughnut.', (cx, w, h) => {
      cx.fillStyle = '#e6dccb'
      cx.fillRect(24, 24, w - 48, h - 30)
      cx.fillStyle = '#7b6a55'
      cx.fillRect(24, h * 0.68, w - 48, h * 0.3)
      cx.fillStyle = '#5e4c39'
      cx.beginPath()
      cx.moveTo(w * 0.3, h * 0.25)
      cx.lineTo(w * 0.46, h * 0.25)
      cx.lineTo(w * 0.44, h * 0.72)
      cx.lineTo(w * 0.32, h * 0.72)
      cx.fill()
      cx.strokeStyle = '#5e4c39'
      cx.lineWidth = 30
      cx.beginPath()
      cx.ellipse(w * 0.66, h * 0.66, 70, 26, 0, 0, PI * 2)
      cx.stroke()
    })
  }
  // The back partition: white tile behind the back bar, oak behind the merchandise shelving.
  mbox(g, XO - SLAT - 12.95, CEIL, 0.012, t.tile, (12.95 + XO - SLAT) / 2, Y + CEIL / 2, Z0 + 0.006)
  mbox(g, 12.95 - PX, CEIL, 0.02, t.slat, (PX + 12.95) / 2, Y + CEIL / 2, Z0 + 0.01)

  /* ---------- the shopfront on x = 11.3, z 3.5 … 9.8, the doors at z 5.45 … 7.85 ---------- */
  {
    const frame = lux.blackSteel
    const glassTop = Y + e.glass
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, 3.5, FZ1, mm.wallPaint)
    // The fascia: the house red, the wordmark lit white on it, a line of light under.
    const F0 = FX - 0.14
    mbox(g, 0.13, e.ceiling - e.glass, FZ1 - 3.5, t.red, FX - 0.075, (glassTop + Y + e.ceiling) / 2, (3.5 + FZ1) / 2)
    const nameTex = scriptTex(c, 1536, 384, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.shadowColor = 'rgba(255,255,255,.55)'
      cx.shadowBlur = 18
      wordmark(cx, w / 2, h * 0.5, h * 0.62, '#ffffff', true)
    })
    const nameMat = lit(new MeshStandardMaterial({ map: nameTex, emissiveMap: nameTex, emissive: '#ffffff', emissiveIntensity: 1.1, transparent: true, depthWrite: false, roughness: 0.4 }))
    decal(g, nameMat, 2.7, 0.675, F0 - 0.002, (glassTop + Y + e.ceiling) / 2, 6.65, -PI / 2)
    k.box(g, 0.01, 0.006, FZ1 - 3.6, led, F0, glassTop + 0.012, (3.5 + FZ1) / 2, false)
    // The round projecting sign at the north end, seen down the gallery both ways.
    {
      const sg = at(g, FX - 0.5, Y + 2.62, FZ1 - 0.12, 0)
      k.box(sg, 0.36, 0.03, 0.03, frame, 0.18, 0.33, 0)
      const disc = k.cyl(sg, 0.3, 0.3, 0.06, t.red, 0, 0, 0, 48)
      disc.rotation.x = PI / 2
      const logo = roundLogo()
      const face = lit(new MeshStandardMaterial({ map: logo, emissiveMap: logo, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.4 }))
      for (const side of [1, -1]) mesh(sg, new CircleGeometry(0.295, 48), face, 0, 0, side * 0.0312, false).rotation.y = side > 0 ? 0 : PI
    }
    // Oak-clad pilasters at the ends, black-steel framed glass, the transom over the doors.
    for (const [a, b] of [[3.5, 3.72], [FZ1 - 0.22, FZ1]] as const) mbox(g, 0.16, e.glass, b - a, t.slat, FX, Y + e.glass / 2, (a + b) / 2)
    for (const zz of [3.74, DZ0 - 0.02, DZ1 + 0.02, FZ1 - 0.24]) box(s, FX - 0.035, FX + 0.035, Y, glassTop, zz - 0.025, zz + 0.025, frame)
    box(s, FX - 0.04, FX + 0.04, glassTop - 0.06, glassTop, 3.72, FZ1 - 0.22, frame)
    box(s, FX - 0.04, FX + 0.04, Y + 2.68, Y + 2.74, DZ0, DZ1, frame)
    box(s, FX - 0.03, FX + 0.03, Y, Y + 0.05, 3.72, DZ0 - 0.04, frame)
    box(s, FX - 0.03, FX + 0.03, Y, Y + 0.05, DZ1 + 0.04, FZ1 - 0.22, frame)
    pane(s, g, FX, 3.77, FX, DZ0 - 0.045, Y + 0.05, glassTop - 0.06)
    pane(s, g, FX, DZ1 + 0.045, FX, FZ1 - 0.27, Y + 0.05, glassTop - 0.06)
    pane(s, g, FX, DZ0 + 0.01, FX, DZ1 - 0.01, Y + 2.74, glassTop - 0.06)
    // The doors: glass in black steel, folded back flat against the glass inside while the café trades.
    const left = at(g, FX + 0.06, Y, DZ0, -PI / 2)
    swingLeaf(s, left, 'tims_l', 1.17, 2.66, frame, PI - 0.06, true)
    const right = at(g, FX + 0.06, Y, DZ1, PI / 2)
    swingLeaf(s, right, 'tims_r', 1.17, 2.66, frame, -(PI - 0.06), true)
    k.box(g, 0.25, 0.008, DZ1 - DZ0, lux.steel, FX, Y + 0.004, (DZ0 + DZ1) / 2, false)
    e.shade.foot(FX - 0.08, 3.5, FX - 0.08, FZ1, Y + 0.01, 0.2, 0.25)
  }

  /** The round sign: the house red, a fine white ring, the wordmark. */
  function roundLogo() {
    return scriptTex(c, 512, 512, (cx, w, h) => {
      cx.fillStyle = TH_RED
      cx.fillRect(0, 0, w, h)
      cx.strokeStyle = 'rgba(255,255,255,.9)'
      cx.lineWidth = 6
      cx.beginPath()
      cx.arc(w / 2, h / 2, w * 0.44, 0, PI * 2)
      cx.stroke()
      wordmark(cx, w / 2, h * 0.5, h * 0.2, '#ffffff', false)
    })
  }

  /* ---------- the counter: red fluted front, white top running round to the bar ---------- */
  {
    const plinth = 0.1
    const ph = TOP - 0.04 - plinth
    // The main run, from the west end to the batten wall.
    const xEnd = XO - SLAT
    k.box(g, xEnd - CX0 - 0.06, plinth, CZ1 - CZ0 - 0.06, c.blackMatte, (CX0 + xEnd) / 2, Y + plinth / 2, (CZ0 + CZ1) / 2 - 0.01)
    mbox(g, xEnd - CX0, ph, 0.03, t.redFluted, (CX0 + xEnd) / 2, Y + plinth + ph / 2, CZ1 - 0.015)
    mbox(g, 0.03, ph, CZ1 - CZ0, t.redFluted, CX0 + 0.015, Y + plinth + ph / 2, (CZ0 + CZ1) / 2)
    // The bar's return, towards the seats.
    k.box(g, RX1 - RX0 - 0.06, plinth, RZ1 - CZ1, c.blackMatte, (RX0 + RX1) / 2, Y + plinth / 2, (CZ1 + RZ1) / 2 + 0.03)
    mbox(g, 0.03, ph, RZ1 - CZ1, t.redFluted, RX0 + 0.015, Y + plinth + ph / 2, (CZ1 + RZ1) / 2)
    mbox(g, 0.03, ph, RZ1 - CZ1, t.redFluted, RX1 - 0.015, Y + plinth + ph / 2, (CZ1 + RZ1) / 2)
    mbox(g, RX1 - RX0, ph, 0.03, t.redFluted, (RX0 + RX1) / 2, Y + plinth + ph / 2, RZ1 - 0.015)
    // The top: one piece of white solid surface, its outer corners rounded, overhanging the bar for knees.
    const sh = new Shape()
    const R = 0.12
    const pts: [number, number, number][] = [
      [CX0 - 0.03, CZ0 - 0.02, 0.02], [xEnd, CZ0 - 0.02, 0], [xEnd, CZ1 + 0.03, 0], [17.15, CZ1 + 0.03, R],
      [17.15, RZ1 + 0.03, R], [RX0 - 0.03, RZ1 + 0.03, R], [RX0 - 0.03, CZ1 + 0.03, 0.04], [CX0 - 0.03, CZ1 + 0.03, 0.05],
    ]
    // Rounded polygon (in x, −z so the shape faces up once turned).
    pts.forEach(([px, pz, r], i) => {
      const [ax, az] = pts[(i + pts.length - 1) % pts.length]
      const [bx, bz] = pts[(i + 1) % pts.length]
      const la = Math.hypot(ax - px, az - pz)
      const lb = Math.hypot(bx - px, bz - pz)
      const p0: [number, number] = [px + ((ax - px) / la) * r, pz + ((az - pz) / la) * r]
      const p1: [number, number] = [px + ((bx - px) / lb) * r, pz + ((bz - pz) / lb) * r]
      if (i === 0) sh.moveTo(p0[0], -p0[1])
      else sh.lineTo(p0[0], -p0[1])
      sh.quadraticCurveTo(px, -pz, p1[0], -p1[1])
    })
    sh.closePath()
    const topGeo = new ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 6 })
    topGeo.rotateX(-PI / 2)
    mesh(g, topGeo, t.solid, 0, Y + TOP - 0.04, 0)
    // A light line under the top's edge on the customers' side.
    k.box(g, RX0 - CX0 - 0.1, 0.006, 0.01, led, (CX0 + RX0) / 2, Y + TOP - 0.05, CZ1 + 0.012, false)
    e.shade.rect((CX0 + xEnd) / 2, Y + 0.012, (CZ0 + CZ1) / 2, xEnd - CX0, CZ1 - CZ0 + 0.2, 0, 0.4)
    e.shade.rect((RX0 + RX1) / 2, Y + 0.012, (CZ1 + RZ1) / 2, RX1 - RX0 + 0.2, RZ1 - CZ1, 0, 0.4)
    // The crew's side: white laminate, open shelves of stock, the cash drawer, drawers.
    k.box(g, xEnd - CX0, ph, 0.02, t.white, (CX0 + xEnd) / 2, Y + plinth + ph / 2, CZ0 + 0.25)
    for (const sy of [0.35, 0.65]) k.box(g, xEnd - CX0 - 0.04, 0.02, 0.25, t.white, (CX0 + xEnd) / 2, Y + sy, CZ0 + 0.125, false)
    for (let x = CX0 + 0.5; x < xEnd - 0.3; x += 0.5) {
      // Sleeves of cups and boxes of lids on the shelves.
      k.box(g, 0.3, 0.2, 0.18, x % 1 < 0.5 ? c.wrap : t.kraft, x, Y + 0.46, CZ0 + 0.13, false)
      k.box(g, 0.3, 0.16, 0.18, t.paper, x, Y + 0.17 + 0.08, CZ0 + 0.13, false)
    }
    {
      // The cash drawer under the till.
      const cd = at(g, 12.95, Y + TOP - 0.12, CZ0 + 0.001, PI)
      k.box(cd, 0.46, 0.11, 0.44, c.blackMatte, 0, 0, -0.22)
      const dr = new Group()
      dr.name = 'drawer_tims_cash'
      dr.userData.label = 'Cash drawer'
      dr.userData.slide = [0, 0, 0.32]
      dr.position.set(0, 0, 0.005)
      cd.add(dr)
      k.box(dr, 0.44, 0.1, 0.015, c.blackGloss, 0, 0, 0).userData.front = true
      k.box(dr, 0.1, 0.012, 0.012, c.polished, 0, 0, 0.012, false)
      const inner = new Group()
      inner.name = 'contents'
      dr.add(inner)
      k.box(inner, 0.42, 0.06, 0.36, c.blackMatte, 0, -0.01, -0.19)
      const notes = ['#c9b07a', '#a9c3a0', '#c99aa8', '#9fb2c9']
      for (let i = 0; i < 4; i++) k.box(inner, 0.085, 0.018, 0.16, c.std({ color: notes[i], roughness: 0.9 }, 0.02), -0.15 + i * 0.1, 0.03, -0.13, false)
    }
    // The counter gate: a red half door from the party side to the counter's end, swinging to the crew's side.
    {
      const gate = new Group()
      gate.name = 'door_tims_gate'
      gate.userData.label = 'Counter gate'
      gate.userData.openAngle = PI / 2 - 0.1
      gate.position.set(CX0 - 0.03, Y, CZ0 + 0.1)
      gate.rotation.y = PI
      g.add(gate)
      const w = CX0 - 0.03 - 11.5
      mbox(gate, w, 0.9, 0.035, t.redFluted, w / 2, 0.1 + 0.45, 0).userData.front = true
      k.box(gate, w, 0.035, 0.06, t.solid, w / 2, 1.02, 0)
      k.box(gate, 0.03, 0.12, 0.03, c.blackMatte, w - 0.06, 0.8, 0.035)
    }
  }

  /* ---------- on the counter: the till, the espresso machine, the case, the pick-up ---------- */
  info(s, till(X, g, 12.95, Y + TOP, 5.5, PI), {
    title: 'Till', kind: 'Order point',
    body: 'Order and pay here. The crew ring your order on the touch screen; the display facing you shows it and takes card, UPI or cash. Tap either screen to see your order and pay.',
    specs: ['Touch screen with the full menu', 'Customer display', 'Contactless, chip and UPI'],
  })
  {
    // The card terminal at the counter's edge.
    const term = at(g, 12.62 + 0.25, Y + TOP, 5.8, 0)
    const tb = k.soft(term, 0.08, 0.03, 0.15, 0.01, c.blackMatte, 0, 0.04, 0)
    tb.rotation.x = -0.3
    k.box(term, 0.06, 0.004, 0.06, c.blackGloss, 0, 0.058, 0.03, false).rotation.x = -0.3
  }
  info(s, espresso(X, g, 13.55, Y + TOP, 5.55, PI), {
    title: 'Espresso Machine', kind: 'Super-automatic espresso machine',
    body: 'A bean-to-cup machine for the lattes, cappuccinos and Americanos: it grinds, tamps and extracts each double shot itself and textures the milk. The crew work its touch screen; tap it to pull a double shot.',
    specs: ['Two bean hoppers, conical burr grinders', 'Double shot in about 25 s', 'Automatic milk texturing'],
  })
  donutCase(14.0, 15.62)
  {
    // The pick-up end: drinks and food waiting by name, the order-status screen over it.
    const ho = at(g, 16.02, Y + TOP, 5.62, 0)
    const latte = hotCup(t, ho, 'large', -0.16, 0, 0.05, 0.2)
    info(s, latte, itemCard('Latte', 'Hot · Espresso', 'Espresso with steamed milk under a thin layer of foam, in the house red cup.', ['100% arabica espresso', 'Whole or skimmed milk; oat on request'], sizesOf('Latte'), lone((p) => hotCup(t, p, 'large', 0, 0, 0, 0))), 0.01)
    const capp = icedCup(t, ho, 'supreme', 0.0, 0, 0.05)
    info(s, capp, itemCard('Iced Capp® Supreme', 'Frozen · Signature', 'The Iced Capp topped with whipped cream and a chocolate drizzle.', ['Blended with ice', 'With a straw'], sizesOf('Iced Capp® Supreme'), lone((p) => icedCup(t, p, 'supreme', 0, 0, 0))), 0.01)
    const wr = at(ho, 0.16, 0, 0.02)
    wrapHalf(t, wr, -0.02, 0, 0, 0.3)
    wrapHalf(t, wr, 0.045, 0, 0.03, -0.4)
    info(s, wr, itemCard("Farmer's Wrap", 'Food · Breakfast', 'Scrambled egg, a crispy hash brown, bacon and cheese in a grilled tortilla, cut and sleeved.', ['Made to order, about 4 minutes'], [['Regular', 229]], lone((p) => { wrapHalf(t, p, -0.035, 0, 0, 0.3); wrapHalf(t, p, 0.035, 0, 0, -0.3) })), 0.01)
    const sw = sandwich(t, g, 16.05, Y + TOP, 5.32, 0.3, 3)
    info(s, sw, itemCard('Crispy Chicken Sandwich', 'Food', 'A crispy chicken fillet with lettuce and mayo on a toasted sesame bun.', ['Made to order'], [['Regular', 249]], lone((p) => sandwich(t, p, 0, 0, 0, 0, 3))), 0.01)
    const ps = pickupScreen(X, g, 16.62, Y + 2.4, 5.55, -PI / 2)
    for (const dz of [-0.32, 0.32]) k.box(g, 0.006, CEIL - 2.65, 0.006, c.blackMatte, 16.64, Y + 2.65 + (CEIL - 2.65) / 2, 5.55 + dz, false)
    info(s, ps, {
      title: 'Order Status', kind: 'Pick-up screen',
      body: 'Orders being made, and orders ready to collect at this end of the counter, by number. Pay at the till and your number appears here.',
      specs: ['Updates as each order is paid and made'],
    })
    // A box of six and a box of Timbits for a takeaway order.
    donutBox(t, g, 17.4, Y + TOP, 5.5, 0)
    donutBox(t, g, 17.65, Y + TOP + 0.08, 5.55, 0.2, true)
  }

  /** The doughnut case on the counter from x0 to x1: curved glass, a lit deck and shelf, sliding doors behind. */
  function donutCase(x0: number, x1: number) {
    const len = x1 - x0
    const cx = (x0 + x1) / 2
    const cg = at(g, cx, Y + TOP, (CZ0 + CZ1) / 2, 0)
    const D = CZ1 - CZ0 - 0.04
    const H = 0.5
    // Frame: the white base and canopy, white ends in glass, lit lines along the deck and shelf.
    k.box(cg, len, 0.03, D, t.solid, 0, 0.015, 0)
    k.box(cg, len, 0.03, D * 0.62, t.solid, 0, H, -D * 0.19)
    for (const sx of [-1, 1]) {
      k.box(cg, 0.03, H, 0.06, t.solid, sx * (len / 2 - 0.015), H / 2, -D / 2 + 0.03)
      k.box(cg, 0.008, H - 0.03, D - 0.08, c.clearPlastic, sx * (len / 2 - 0.004), H / 2, 0.0, false)
    }
    const caseLed = lit(new MeshStandardMaterial({ color: '#fff6e8', emissive: '#fff1d8', emissiveIntensity: 1.6, roughness: 0.4 }))
    // An opal diffuser under the canopy lights the deck from above.
    const opal = lit(new MeshStandardMaterial({ color: '#fbf6ee', emissive: '#fff3e0', emissiveIntensity: 0.9, roughness: 0.5 }))
    k.box(cg, len - 0.08, 0.004, D * 0.5, opal, 0, H - 0.017, -D * 0.17, false)
    k.box(cg, len - 0.06, 0.006, 0.01, caseLed, 0, 0.255, -0.03, false)
    k.box(cg, len - 0.06, 0.008, 0.28, s.m.shelfGlass, 0, 0.25, -0.15, false)
    // The curved front glass, from the deck's front edge up to the canopy (clicks pass through it).
    const R = 0.4
    const front = mesh(cg, new CylinderGeometry(R, R, len - 0.04, 32, 1, true, 0, PI / 2), c.clearPlastic, 0, 0.04, D / 2 - R, false)
    front.rotation.z = PI / 2
    front.raycast = () => {}
    // Sliding doors at the back.
    const half = (len - 0.04) / 2
    for (const [i, sx] of [[0, -1], [1, 1]] as const) {
      const leaf = new Group()
      leaf.name = `drawer_tims_case_${i}`
      leaf.userData.label = 'Case door'
      leaf.userData.slide = [-sx * (half - 0.05), 0, 0]
      leaf.position.set((sx * half) / 2, 0.26, -D / 2 + 0.02 + i * 0.014)
      cg.add(leaf)
      k.box(leaf, half, 0.44, 0.006, c.clearPlastic, 0, 0, 0, false).userData.front = true
      k.box(leaf, half, 0.02, 0.012, t.solid, 0, -0.21, 0)
      k.box(leaf, 0.012, 0.1, 0.02, c.blackMatte, sx * (half / 2 - 0.05), 0, -0.01)
    }
    // The deck: six trays of doughnuts, each with its ticket.
    const deck: { kind: DonutKind; name: string; body: string; n: number }[] = [
      { kind: 'boston', name: 'Boston Cream', body: 'A yeast doughnut filled with vanilla custard and dipped in chocolate fondant.', n: 6 },
      { kind: 'honey', name: 'Honey Dip', body: 'A light yeast ring in a sheer honey glaze that crackles as you bite.', n: 6 },
      { kind: 'choc', name: 'Chocolate Dip', body: 'A yeast ring dipped in chocolate fondant.', n: 6 },
      { kind: 'strawberry', name: 'Strawberry Vanilla', body: 'A yeast ring in strawberry-vanilla fondant with rainbow sprinkles.', n: 6 },
      { kind: 'oldFashioned', name: 'Old Fashioned Plain', body: 'A cake doughnut with a crisp, cracked crust and a tender crumb.', n: 6 },
      { kind: 'fritter', name: 'Apple Fritter', body: 'Apple and cinnamon folded through the dough, fried in rough rounds and honey glazed.', n: 4 },
    ]
    const tw = (len - 0.08) / deck.length
    deck.forEach((d, i) => {
      const tx = -len / 2 + 0.04 + tw * (i + 0.5)
      const tray = at(cg, tx, 0.03, 0.02)
      k.box(tray, tw - 0.012, 0.008, 0.36, c.brushed, 0, 0.004, 0, false)
      k.box(tray, tw - 0.03, 0.001, 0.34, t.paper, 0, 0.0085, 0, false)
      const cols = 2
      const rows = Math.ceil(d.n / cols)
      for (let j = 0; j < d.n; j++) {
        const col = j % cols
        const row = Math.floor(j / cols)
        const big = d.kind === 'fritter' ? 1.2 : 1
        donut(t, tray, d.kind, (col - (cols - 1) / 2) * 0.1 * big, 0.009, (row - (rows - 1) / 2) * 0.105 * big, (i * 7 + j) * 1.3, i * 10 + j + 1)
      }
      const price = MENU[3].items.find((m) => m.name === d.name)!.price as number
      const tk = ticket(c, [d.name, `₹${price}`])
      const card = mesh(tray, new PlaneGeometry(0.075, 0.0375), tk, 0, 0.03, 0.19, false)
      card.rotation.x = -0.6
      info(s, tray, itemCard(d.name, 'Doughnut', d.body, ['Baked in the restaurant through the day', 'About 95 mm across'], [['1 doughnut', price], ['Box of 6', price * 6 - 70], ['Box of 12', price * 12 - 200]], lone((p) => donut(t, p, d.kind, 0, 0, 0, 0, i * 10 + 1))), 0.005)
    })
    // The shelf: muffins, cookies, bagels and two bowls of Timbits.
    const shelf: { name: string; kind: string; body: string; packs: [string, number][]; fill: (p: Object3D) => void; model: (p: Group) => void }[] = [
      {
        name: 'Blueberry Muffin', kind: 'Bakery', body: 'A tall, domed muffin baked fresh with whole blueberries.', packs: [['1 muffin', 149], ['Box of 4', 549]],
        fill: (p) => { for (let j = 0; j < 4; j++) muffin(t, p, 'blueberry', (j % 2 - 0.5) * 0.1, 0, (Math.floor(j / 2) - 0.5) * 0.1, j + 1) },
        model: (p) => muffin(t, p, 'blueberry', 0, 0, 0, 2),
      },
      {
        name: 'Double Chocolate Muffin', kind: 'Bakery', body: 'A chocolate muffin studded with chocolate chunks, in a red case.', packs: [['1 muffin', 159], ['Box of 4', 589]],
        fill: (p) => { for (let j = 0; j < 4; j++) muffin(t, p, 'choc', (j % 2 - 0.5) * 0.1, 0, (Math.floor(j / 2) - 0.5) * 0.1, j + 7) },
        model: (p) => muffin(t, p, 'choc', 0, 0, 0, 8),
      },
      {
        name: 'Chocolate Chunk Cookie', kind: 'Bakery', body: 'A soft-baked cookie loaded with chunks of semi-sweet chocolate.', packs: [['1 cookie', 89], ['3 cookies', 239]],
        fill: (p) => { for (let j = 0; j < 6; j++) cookie(t, p, (j < 3 ? -0.05 : 0.05) + (j % 2) * 0.004, (j % 3) * 0.0125, (j % 3) * 0.003, j + 3) },
        model: (p) => cookie(t, p, 0, 0, 0, 4),
      },
      {
        name: 'Everything Bagel', kind: 'Bakery', body: 'A chewy bagel crusted with sesame, poppy seed, garlic and onion; toasted with cream cheese.', packs: [['Toasted, cream cheese', 159], ['Plain', 119]],
        fill: (p) => { for (let j = 0; j < 3; j++) bagel(t, p, (j - 1) * 0.095, 0, (j % 2) * 0.03, j + 5) },
        model: (p) => bagel(t, p, 0, 0, 0, 6),
      },
      {
        name: 'Timbits®', kind: 'Doughnut holes', body: 'Bite-sized doughnut holes, assorted: honey dip, chocolate glazed, powdered and birthday cake.', packs: [['10 Timbits', 199], ['20 Timbits', 349], ['40 Timbits', 649]],
        fill: (p) => {
          lathe(p, [[0.001, 0], [0.07, 0], [0.11, 0.035], [0.105, 0.036], [0.001, 0.004]], c.ceramic, 0, 0, 0, 32)
          const kinds = ['honey', 'choc', 'powdered', 'birthday'] as const
          let n = 0
          for (let ring = 0; ring < 3; ring++) {
            const rr = ring * 0.032
            const cnt = ring === 0 ? 1 : ring * 6
            for (let j = 0; j < cnt; j++) {
              const a = (j / cnt) * PI * 2 + ring
              timbit(t, p, kinds[n++ % 4], Math.cos(a) * rr, 0.006 + ring * 0.012, Math.sin(a) * rr, n)
            }
          }
          for (let j = 0; j < 5; j++) timbit(t, p, kinds[j % 4], Math.cos(j * 1.3) * 0.022, 0.034, Math.sin(j * 1.3) * 0.022, 40 + j)
        },
        model: (p) => { const kinds = ['honey', 'choc', 'powdered', 'birthday'] as const; kinds.forEach((kk, j) => timbit(t, p, kk, (j - 1.5) * 0.04, 0, 0, j)) },
      },
    ]
    const sw = (len - 0.08) / shelf.length
    shelf.forEach((it, i) => {
      const sx = -len / 2 + 0.04 + sw * (i + 0.5)
      const grp = at(cg, sx, 0.254, -0.15)
      it.fill(grp)
      info(s, grp, itemCard(it.name, it.kind, it.body, ['Baked in the restaurant'], it.packs, lone(it.model)), 0.005)
    })
    e.shade.rect(cx, Y + TOP + 0.002, (CZ0 + CZ1) / 2, len, D, 0, 0.25)
  }

  /* ---------- the back bar on the back partition ---------- */
  {
    const xb0 = 12.95
    const xb1 = XO - SLAT
    const bz = Z0 + BB / 2
    k.box(g, xb1 - xb0, 0.1, BB - 0.06, c.blackMatte, (xb0 + xb1) / 2, Y + 0.05, bz - 0.03)
    k.soft(g, xb1 - xb0, 0.035, BB + 0.02, 0.004, t.solid, (xb0 + xb1) / 2, Y + BAR - 0.0175, bz + 0.01)
    // Cupboards with white doors that open, the carcass lined so the stock shows.
    const cupboards = (x0: number, x1: number, n: number, name: string) => {
      const ch = BAR - 0.035 - 0.1
      k.box(g, x1 - x0, ch, 0.02, t.white, (x0 + x1) / 2, Y + 0.1 + ch / 2, Z0 + 0.02)
      k.box(g, x1 - x0, 0.02, BB - 0.04, t.white, (x0 + x1) / 2, Y + 0.11, bz)
      k.box(g, x1 - x0 - 0.04, 0.012, BB - 0.08, t.white, (x0 + x1) / 2, Y + 0.45, bz, false)
      const w = (x1 - x0) / n
      for (let i = 0; i <= n; i++) k.box(g, 0.018, ch, BB - 0.04, t.white, Math.min(x1 - 0.009, Math.max(x0 + 0.009, x0 + i * w)), Y + 0.1 + ch / 2, bz)
      for (let i = 0; i < n; i++) {
        const xa = x0 + i * w
        const hingeLeft = i % 2 === 0
        const d = new Group()
        d.name = `door_tims_cab_${name}_${i}`
        d.userData.label = 'Cupboard door'
        d.position.set(hingeLeft ? xa + 0.003 : xa + w - 0.003, Y + 0.1, Z0 + BB + 0.005)
        d.userData.openAngle = hingeLeft ? -1.7 : 1.7
        g.add(d)
        const dir = hingeLeft ? 1 : -1
        k.box(d, w - 0.006, BAR - 0.145, 0.02, t.white, (dir * (w - 0.006)) / 2, (BAR - 0.145) / 2, 0.01).userData.front = true
        k.box(d, 0.012, 0.14, 0.02, c.brushed, dir * (w - 0.05), BAR - 0.32, 0.026)
        // Stock behind: sleeves of cups, lids, bags of beans, boxes of tea.
        k.box(g, 0.2, 0.22, 0.3, i % 2 ? c.wrap : t.kraft, xa + w * 0.3, Y + 0.12 + 0.11, bz, false)
        k.box(g, 0.16, 0.18, 0.28, t.red, xa + w * 0.7, Y + 0.46 + 0.09, bz, false)
      }
    }
    cupboards(xb0, 14.85, 4, 'a')
    for (const [i, x] of [15.15, 15.75].entries()) fridge(s, c, g, `tims_milk${i}`, x, bz + 0.01, 0, 0.59, BAR - 0.04, i ? 1 : -1)
    cupboards(16.05, xb1, 4, 'b')
    // The kit on the bar, facing the crew.
    {
      // The hand sink: a steel basin set in the top, a gooseneck tap, soap.
      const sx = 13.25
      k.box(g, 0.36, 0.006, 0.36, c.brushed, sx, Y + BAR + 0.001, bz, false)
      k.box(g, 0.3, 0.004, 0.3, c.blackMatte, sx, Y + BAR + 0.004, bz, false)
      k.cyl(g, 0.02, 0.022, 0.08, c.polished, sx, Y + BAR + 0.04, bz - 0.22, 16)
      tube(g, [sx, Y + BAR + 0.08, bz - 0.22], [sx, Y + BAR + 0.34, bz - 0.22], 0.01, c.polished)
      tube(g, [sx, Y + BAR + 0.34, bz - 0.22], [sx, Y + BAR + 0.34, bz - 0.08], 0.01, c.polished)
      k.soft(g, 0.06, 0.15, 0.06, 0.01, c.wrap, sx + 0.17, Y + BAR + 0.075, bz - 0.2)
    }
    info(s, brewer(X, g, 13.95, Y + BAR, bz - 0.04, 0), {
      title: 'Twin Coffee Brewer', kind: 'Batch brewer',
      body: 'Brews the Original Blend and the Dark Roast into two thermal servers, 1.9 litres a batch; every pot is poured within 20 minutes of brewing, or brewed again. Tap a brew key on the hood to brew a batch and watch its gauge fill.',
      specs: ['Two brew heads, two 1.9 L thermal servers', 'Sight gauge on each server', 'Brewed at 92–96 °C'],
    })
    info(s, grinder(X, g, 14.55, Y + BAR, bz - 0.02, 0), {
      title: 'Bean Grinder', kind: 'Coffee grinder',
      body: 'Grinds the whole beans for each batch of brewed coffee, and for customers taking a tin\'s worth home. Tap its red key to grind.',
      specs: ['Flat burrs', '1.5 kg hopper'],
    })
    icedCapp(X, g, 15.17, Y + BAR, bz - 0.02, 0)
    info(s, teaUrn(X, g, 15.78, Y + BAR, bz, 0), {
      title: 'Tea Urn', kind: 'Steeped tea',
      body: 'Black tea steeped in small batches and held hot for the Steeped Tea and the masala chai.',
      specs: ['10-litre urn', 'Sight glass, front tap'],
    })
    {
      // A rack of cups, lids and sleeves, ready to hand.
      const rk = at(g, 16.3, Y + BAR, bz, 0)
      k.box(rk, 0.38, 0.012, 0.3, c.brushed, 0, 0.006, 0)
      for (let i = 0; i < 3; i++) {
        const cs = mesh(rk, new CylinderGeometry(0.045 + i * 0.002, 0.032, 0.24 + i * 0.03, 24, 1, true, PI), t.cup, -0.12 + i * 0.12, (0.24 + i * 0.03) / 2 + 0.012, -0.04, false)
        void cs
        for (let j = 0; j < 6; j++) k.cyl(rk, 0.047 + i * 0.002, 0.047 + i * 0.002, 0.006, t.lid, -0.12 + i * 0.12, 0.03 + j * 0.03, 0.08, 24)
      }
    }
    info(s, espresso(X, g, 16.85, Y + BAR, bz - 0.01, 0), {
      title: 'Espresso Machine 2', kind: 'Super-automatic espresso machine',
      body: 'The second bean-to-cup machine on the back bar, for the morning rush of lattes and Americanos. Tap its screen to brew.',
      specs: ['Two bean hoppers', 'Automatic milk texturing'],
    })
    {
      // Iced cups and straws, stacked at the end.
      const ic = at(g, 17.55, Y + BAR, bz, 0)
      for (let i = 0; i < 3; i++) lathe(ic, [[0.001, 0.0], [0.031, 0], [0.047, 0.3], [0.001, 0.3]], t.pet as Material, (i - 1) * 0.11, 0, 0, 24, false)
      k.cyl(ic, 0.035, 0.035, 0.12, c.ceramic, 0.0, 0.06, 0.12, 20)
      for (let i = 0; i < 9; i++) k.cyl(ic, 0.0035, 0.0035, 0.24, t.straw, ((i % 3) - 1) * 0.012, 0.18, 0.12 + (Math.floor(i / 3) - 1) * 0.012, 6)
    }
    e.shade.foot(xb0, Z0 + BB + 0.005, xb1, Z0 + BB + 0.005, Y + 0.012, 0.12, 0.3)
  }

  /* ---------- above the back bar: open shelves, the round sign, the four menu boards ---------- */
  {
    // Two oak shelves of mugs and red tins.
    for (const [i, h] of [1.85, 2.22].entries()) {
      const sy = Y + h
      k.box(g, 1.4, 0.035, 0.26, lux.oak, 13.7, sy, Z0 + 0.13)
      for (const bx of [13.1, 14.3]) k.box(g, 0.02, 0.18, 0.2, c.blackMatte, bx, sy - 0.09, Z0 + 0.1)
      for (let j = 0; j < 8; j++) {
        const x = 13.1 + j * 0.172
        if (i === 0) mug(t, g, x, sy + 0.0175, Z0 + 0.13, PI / 2 + 0.6, j % 3 !== 1)
        else tin(t, g, x, sy + 0.0175, Z0 + 0.13, 0)
      }
    }
    // The round red sign on the tile.
    {
      const rs = at(g, 14.75, Y + 2.38, Z0 + 0.012, 0)
      const d = k.cyl(rs, 0.27, 0.27, 0.04, t.red, 0, 0, 0.02, 64)
      d.rotation.x = PI / 2
      const logo = roundLogo()
      const face = lit(new MeshStandardMaterial({ map: logo, emissiveMap: logo, emissive: '#ffffff', emissiveIntensity: 0.5, roughness: 0.35 }))
      mesh(rs, new CircleGeometry(0.265, 64), face, 0, 0, 0.0412, false)
      info(s, rs, {
        title: 'Tim Hortons', kind: 'Brand sign',
        body: 'Founded in Hamilton, Ontario, in 1964 by the hockey player Tim Horton and Jim Charade, now serving its coffee in more than 15 countries. The red roundel carries the wordmark in white.',
        specs: ['540 mm, lacquered and edge-lit'],
      })
    }
    // The menu boards: four portrait screens in black bezels, each opens its part of the menu.
    const bw = 0.6
    const bh = 1.05
    MENU.forEach((cat, i) => {
      const x = 15.45 + i * (bw + 0.05)
      const b = at(g, x, Y + 2.48, Z0 + 0.012, 0)
      k.box(b, bw + 0.03, bh + 0.03, 0.04, c.blackGloss, 0, 0, 0.02)
      const scr = screen(X, 540, 945, menuScreen(cat), 0.55)
      const tap = button(b, `menu_${cat.key}`, cat.title, 'Order from this board', 0, 0, 0.041, () => useInfoStore.getState().show({ ...categoryCard(cat), place: `Floor 1 · ${s.u.name} (${s.u.id})` }), 'tims')
      mesh(tap, new PlaneGeometry(bw, bh), scr.mat, 0, 0, 0, false)
    })
    // A soffit strip of light over the boards.
    k.box(g, 4 * (bw + 0.05) + 0.1, 0.04, 0.1, c.blackMatte, 15.45 + 1.5 * (bw + 0.05), Y + 3.08, Z0 + 0.06)
  }

  /* ---------- the merchandise shelving at the counter's far end ---------- */
  {
    const x0 = PX + 0.02
    const x1 = 12.93
    const d = 0.4
    const zc = Z0 + d / 2
    const sh = at(g, 0, 0, 0)
    for (const xx of [x0 + 0.02, x1 - 0.02]) k.box(sh, 0.04, 2.95, d, lux.oak, xx, Y + 1.475, zc)
    k.box(sh, x1 - x0, 0.04, d, lux.oak, (x0 + x1) / 2, Y + 2.93, zc)
    // A cupboard base with oak doors.
    k.box(sh, x1 - x0 - 0.08, 0.86, d - 0.04, t.white, (x0 + x1) / 2, Y + 0.45, zc - 0.02)
    for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const w = (x1 - x0 - 0.08) / 2
      const dd = new Group()
      dd.name = `door_tims_merch_${i}`
      dd.userData.label = 'Cupboard door'
      dd.userData.openAngle = -side * 1.7
      dd.position.set(side > 0 ? x0 + 0.04 : x1 - 0.04, Y + 0.04, Z0 + d)
      g.add(dd)
      mbox(dd, w - 0.004, 0.84, 0.02, lux.oak, (side * w) / 2, 0.43, 0.01).userData.front = true
      k.box(dd, 0.012, 0.12, 0.02, c.blackMatte, side * (w - 0.05), 0.7, 0.026)
    }
    const shelfLed = lit(new MeshStandardMaterial({ color: '#fff6e8', emissive: '#ffe9c8', emissiveIntensity: 1.4, roughness: 0.4 }))
    const levels = [1.18, 1.56, 1.94, 2.32]
    for (const h of levels) {
      k.box(sh, x1 - x0 - 0.08, 0.03, d - 0.02, lux.oak, (x0 + x1) / 2, Y + h - 0.015, zc)
      k.box(sh, x1 - x0 - 0.12, 0.005, 0.01, shelfLed, (x0 + x1) / 2, Y + h - 0.033, Z0 + d - 0.05, false)
    }
    k.box(sh, x1 - x0 - 0.08, 0.03, d - 0.02, lux.oak, (x0 + x1) / 2, Y + 0.9, zc)
    const row = (h: number, fill: (p: Object3D) => void, card: ReturnType<typeof itemCard>) => {
      const grp = at(g, (x0 + x1) / 2, Y + h, zc + 0.02, 0)
      fill(grp)
      info(s, grp, card, 0.01)
    }
    const span = x1 - x0 - 0.2
    row(0.915, (p) => { for (let j = 0; j < 4; j++) donutBox(t, p, (j - 1.5) * 0.36 * (span / 1.4), 0, 0, 0, j % 2 === 1) }, itemCard('Doughnut & Timbits® Boxes', 'Takeaway', 'Boxes of six doughnuts or twenty Timbits, packed to order from the case.', ['Choose your own assortment'], [['Box of 6 doughnuts', 599], ['20 Timbits', 349]], lone((p) => donutBox(t, p, 0, 0, 0, 0))))
    row(1.18, (p) => { for (let j = 0; j < 7; j++) tin(t, p, (j - 3) * (span / 7), 0, 0, 0) }, itemCard('Original Blend, ground', 'Merchandise · Coffee', 'The Original Blend in its red tin to brew at home: 100% arabica, medium roast, ground for drip brewers.', ['300 g tin', 'Medium roast'], [['1 tin', 699], ['2 tins', 1299]], lone((p) => tin(t, p, 0, 0, 0, 0))))
    row(1.56, (p) => { for (let j = 0; j < 6; j++) mug(t, p, (j - 2.5) * (span / 6), 0, 0, -PI / 2 + 0.4, j % 2 === 0) }, itemCard('Tim Hortons Mug', 'Merchandise · Ceramic', 'The classic ceramic mug in the house red with the wordmark, or in white.', ['355 ml', 'Dishwasher safe'], [['Red', 549], ['White', 549]], lone((p) => mug(t, p, 0, 0, 0, 0, true))))
    row(1.94, (p) => { for (let j = 0; j < 5; j++) tumbler(t, p, (j - 2) * (span / 5), 0, 0, 0) }, itemCard('Travel Tumbler', 'Merchandise · Stainless steel', 'A double-walled stainless tumbler with a red sleeve and a slide lid: hot for six hours. Bring it back for ₹ 20 off your coffee.', ['473 ml', 'Vacuum insulated'], [['Tumbler', 1499]], lone((p) => tumbler(t, p, 0, 0, 0, 0))))
    row(2.32, (p) => { for (let j = 0; j < 7; j++) tin(t, p, (j - 3) * (span / 7), 0, 0, 0.2) }, itemCard('Original Blend, whole bean', 'Merchandise · Coffee', 'Whole beans of the Original Blend; ground free at the counter to suit your brewer.', ['300 g tin', 'Ground to order'], [['1 tin', 749]], lone((p) => tin(t, p, 0, 0, 0, 0))))
    // A leaf in white on the oak above.
    const lf = c.canvas(256, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      fillLeaf(cx, w / 2, h / 2, h * 0.9, '#ffffff')
    })
    const lfm = c.std({ map: lf, transparent: true, alphaTest: 0.4, roughness: 0.4 }, 0.2)
    decal(g, lfm, 0.3, 0.3, (x0 + x1) / 2, Y + 2.7, Z0 + 0.025)
  }

  /* ---------- the giant maple leaf on the battens, the wordmark in neon across it ---------- */
  {
    const h = 2.15
    const w = (h * LEAF.w) / LEAF.h
    const lg = at(g, XO - SLAT - 0.045, Y + 1.18, 6.75, -PI / 2)
    const shape = leafShape(h)
    const edge = new ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false, curveSegments: 6 })
    mesh(lg, edge, t.red, 0, 0, 0, false)
    // The face: white with the house red in vertical stripes, a red border.
    const faceTex = c.canvas(1024, Math.round((1024 * LEAF.h) / LEAF.w), (cx, cw, ch) => {
      cx.clearRect(0, 0, cw, ch)
      const kk = cw / LEAF.w
      cx.save()
      cx.setTransform(kk, 0, 0, kk, LEAF.half * kk, -LEAF.top * kk)
      const path = new Path2D(
        'm-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z',
      )
      cx.save()
      cx.clip(path)
      cx.fillStyle = '#fbf8f3'
      cx.fillRect(-LEAF.half, LEAF.top, LEAF.w, LEAF.h)
      cx.fillStyle = TH_RED
      const n = 23
      const sw = LEAF.w / n
      for (let i = 0; i < n; i += 2) cx.fillRect(-LEAF.half + i * sw, LEAF.top, sw, LEAF.h)
      cx.restore()
      cx.strokeStyle = TH_RED
      cx.lineWidth = 200
      cx.lineJoin = 'round'
      cx.stroke(path)
      cx.restore()
    })
    const faceMat = c.std({ map: faceTex, roughness: 0.32 }, 0.3)
    const face = new ShapeGeometry(shape, 6)
    const uv = face.getAttribute('uv')
    const pos = face.getAttribute('position')
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, pos.getY(i) / h)
    mesh(lg, face, faceMat, 0, 0, 0.0365, false)
    // The neon: white tube lettering on a clear acrylic stand-off, glowing.
    const neonTex = scriptTex(c, 2048, 560, (cx, cw, ch) => {
      cx.clearRect(0, 0, cw, ch)
      cx.shadowColor = 'rgba(255,240,235,0.95)'
      cx.shadowBlur = 38
      wordmark(cx, cw / 2, ch * 0.5, ch * 0.62, 'rgba(255,255,255,1)', true)
      cx.shadowBlur = 12
      wordmark(cx, cw / 2, ch * 0.5, ch * 0.62, '#ffffff', true)
    })
    const neon = lit(new MeshStandardMaterial({ map: neonTex, emissiveMap: neonTex, emissive: '#ffffff', emissiveIntensity: 1.6, transparent: true, depthWrite: false, roughness: 0.3 }))
    decal(lg, neon, 2.3, 0.63, 0.05, h * 0.46, 0.085)
    // Four stand-off pins.
    for (const [px, py] of [[-0.7, 0.85], [0.7, 0.85], [-0.6, 1.35], [0.6, 1.35]]) k.cyl(lg, 0.006, 0.006, 0.05, c.polished, px, py, -0.026, 8).rotation.x = PI / 2
    info(s, lg, {
      title: 'The Maple Leaf', kind: 'Feature sign',
      body: 'Tim Hortons\' maple leaf, 2.15 m tall, in the house red and white stripes, with the wordmark across it in white neon: the brand\'s Canadian roots, on a wall of solid oak battens.',
      specs: ['Lacquered panel, 35 mm, on stand-offs', 'LED neon script', 'On the signs and screens switch'],
    })
    void w
  }

  /* ---------- the bar: three oak stools along the return, slim pendants over it ---------- */
  const stool = (x: number, z: number, n: number) => {
    const holder = at(g, x, Y, z, -PI / 2)
    const d = new Group()
    d.name = `drawer_tims_stool_${n}`
    d.userData.label = 'Stool'
    d.userData.slide = [0, 0, -0.18]
    holder.add(d)
    const H = 0.74
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) tube(d, [sx * 0.16, 0, sz * 0.16], [sx * 0.12, H - 0.02, sz * 0.12], 0.016, lux.oak)
    mesh(d, new TorusGeometry(0.15, 0.011, 8, 32), lux.oak, 0, 0.28, 0, false).rotation.x = PI / 2
    mesh(d, new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.165, 0), new Vector2(0.182, 0.018), new Vector2(0.178, 0.04), new Vector2(0.14, 0.035), new Vector2(0.001, 0.03)].map((v) => v), 40), t.stoolSeat, 0, H - 0.02, 0)
    k.cyl(d, 0.15, 0.15, 0.02, lux.oak, 0, H - 0.03, 0, 32)
    e.shade.rect(x, Y + 0.012, z, 0.42, 0.42, 0, 0.25)
  }
  ;[6.2, 6.78, 7.36].forEach((z, i) => stool(17.52, z, i))
  for (const z of [6.35, 6.95, 7.5]) slimPendant(X, g, 16.66, Y + CEIL, z, 0.85, ringLed)

  /* ---------- the ring of light over the counter ---------- */
  {
    const L = 3.1
    const W = 1.35
    const r = 0.55
    const band = 0.07
    const rr = (sh: Shape, l: number, w2: number, rad: number) => {
      const x0 = -l / 2
      const z0 = -w2 / 2
      sh.moveTo(x0 + rad, z0)
      sh.lineTo(x0 + l - rad, z0)
      sh.quadraticCurveTo(x0 + l, z0, x0 + l, z0 + rad)
      sh.lineTo(x0 + l, z0 + w2 - rad)
      sh.quadraticCurveTo(x0 + l, z0 + w2, x0 + l - rad, z0 + w2)
      sh.lineTo(x0 + rad, z0 + w2)
      sh.quadraticCurveTo(x0, z0 + w2, x0, z0 + w2 - rad)
      sh.lineTo(x0, z0 + rad)
      sh.quadraticCurveTo(x0, z0, x0 + rad, z0)
    }
    const outer = new Shape()
    rr(outer, L, W, r)
    const hole = new Shape()
    rr(hole, L - 2 * band, W - 2 * band, r - band)
    outer.holes.push(hole)
    const body = new ExtrudeGeometry(outer, { depth: 0.07, bevelEnabled: false, curveSegments: 16 })
    body.rotateX(-PI / 2)
    const rg = at(g, 14.45, Y + 2.72, 5.85, 0)
    mesh(rg, body, c.blackGloss, 0, 0, 0, false)
    const lo = new Shape()
    rr(lo, L - 0.012, W - 0.012, r - 0.006)
    const lh = new Shape()
    rr(lh, L - 2 * band + 0.012, W - 2 * band + 0.012, r - band + 0.006)
    lo.holes.push(lh)
    const diff = new ShapeGeometry(lo, 16)
    diff.rotateX(PI / 2)
    mesh(rg, diff, ringLed, 0, -0.002, 0, false)
    const cable = CEIL - 2.72 - 0.07
    for (const [dx, dz] of [[-L / 2 + 0.035, 0], [L / 2 - 0.035, 0], [0, -W / 2 + 0.035], [0, W / 2 - 0.035]] as const)
      k.box(rg, 0.004, cable, 0.004, c.blackMatte, dx, 0.07 + cable / 2, dz, false)
    info(s, rg, {
      title: 'Ring Light', kind: 'Suspended luminaire',
      body: 'A rounded-rectangle ring of light, 3.1 m long, hung over the counter on fine cables: a black aluminium body with an opal LED diffuser on its underside, the café\'s signature fixture.',
      specs: ['3.1 × 1.35 m', 'Opal LED diffuser, 3000 K', 'On the signs and screens switch'],
    })
  }

  /* ---------- the seating ---------- */
  let chairs = 0
  const chair = (x: number, z: number, yaw: number) => {
    const holder = at(g, x, Y, z, yaw)
    const d = new Group()
    d.name = `drawer_tims_chair_${chairs++}`
    d.userData.label = 'Chair'
    d.userData.slide = [0, 0, -0.3]
    holder.add(d)
    for (const [sx, sz] of [[-1, 1], [1, 1]]) k.cyl(d, 0.016, 0.012, 0.44, lux.oak, sx * 0.18, 0.22, sz * 0.17, 12)
    // The back legs run up into the back's posts.
    for (const sx of [-1, 1]) tube(d, [sx * 0.18, 0, -0.19], [sx * 0.17, 0.82, -0.22], 0.015, lux.oak)
    k.soft(d, 0.42, 0.03, 0.42, 0.01, lux.oak, 0, 0.455, 0)
    k.soft(d, 0.38, 0.035, 0.36, 0.014, t.cognac, 0, 0.485, 0.01)
    // A bent-ply back rest, curved round the sitter.
    const back = mesh(d, new CylinderGeometry(0.42, 0.42, 0.13, 20, 1, true, PI - 0.48, 0.96), lux.oak, 0, 0.74, 0.18, true)
    ;(back.material as Material).side = DoubleSide
    for (const sx of [-1, 1]) k.box(d, 0.02, 0.02, 0.34, lux.oak, sx * 0.18, 0.14, -0.01)
    e.shade.rect(x, Y + 0.012, z, 0.45, 0.45, yaw, 0.2)
  }
  const table = (x: number, z: number, rad: number, seats: number, title: string) => {
    const tg = at(g, x, Y, z, 0)
    k.cyl(tg, rad, rad, 0.035, lux.oak, 0, 0.745, 0, 48)
    k.cyl(tg, 0.035, 0.035, 0.71, c.blackMatte, 0, 0.375, 0, 16)
    k.cyl(tg, 0.22, 0.24, 0.02, c.blackMatte, 0, 0.01, 0, 32)
    e.shade.rect(x, Y + 0.012, z, rad * 2, rad * 2, 0, 0.25)
    info(s, tg, { title, kind: `Table · seats ${seats}`, body: 'A round café table of solid oak on a black steel pedestal, with oak chairs (tap a chair to pull it out).', specs: [`${Math.round(rad * 2000)} mm across, 760 mm high`, 'Solid oak, oiled; powder-coated steel'] })
    return tg
  }
  const ring = (x: number, z: number, rad: number, n: number, a0: number, title: string) => {
    table(x, z, rad, n, title)
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * PI * 2) / n
      const cx = x + Math.cos(a) * (rad + 0.25)
      const cz = z + Math.sin(a) * (rad + 0.25)
      chair(cx, cz, Math.atan2(x - cx, z - cz))
    }
  }
  ring(13.75, 9.15, 0.4, 4, PI / 4, 'Table for Four')
  ring(15.45, 10.85, 0.36, 3, PI / 2, 'Corner Table')
  ring(16.42, 8.95, 0.3, 2, 0, 'Table for Two')
  ring(14.35, 12.1, 0.3, 2, 0, 'Window Table for Two')
  // Some tables are set: a cup, a doughnut on a plate, a box of Timbits.
  {
    const plate = (x: number, z: number, kind: DonutKind, seed: number) => {
      lathe(g, [[0.001, 0], [0.08, 0], [0.1, 0.012], [0.098, 0.014], [0.078, 0.004], [0.001, 0.004]], c.ceramic, x, Y + 0.763, z, 32)
      donut(t, g, kind, x, Y + 0.767, z, seed, seed)
    }
    hotCup(t, g, 'medium', 13.6, Y + 0.763, 9.3, 0.6)
    plate(13.9, 9.0, 'boston', 31)
    icedCup(t, g, 'capp', 15.4, Y + 0.763, 10.95, 0)
    donutBox(t, g, 15.55, Y + 0.763, 10.7, 0.5, true)
    hotCup(t, g, 'small', 16.38, Y + 0.763, 9.05, -0.4)
    plate(14.38, 12.15, 'strawberry', 33)
  }
  // The banquette on the party wall: an oak plinth, cognac leather seat and channelled back.
  {
    const z0 = 11.0
    const z1 = ZO - 0.04
    const bg = at(g, PX, Y, (z0 + z1) / 2, PI / 2)
    const len = z1 - z0
    k.box(bg, len, 0.36, 0.52, lux.oak, 0, 0.18, 0.28)
    k.soft(bg, len - 0.02, 0.1, 0.5, 0.03, t.cognac, 0, 0.41, 0.3)
    const n = 5
    for (let i = 0; i < n; i++) {
      const w = len / n
      const pad = k.soft(bg, w - 0.012, 0.52, 0.08, 0.03, t.cognac, -len / 2 + w * (i + 0.5), 0.74, 0.06)
      pad.rotation.x = -0.1
    }
    e.shade.rect(PX + 0.27, Y + 0.012, (z0 + z1) / 2, 0.55, len, 0, 0.35)
    info(s, bg, { title: 'Banquette', kind: 'Seating · 4', body: 'A fixed banquette along the party wall: cognac leather on an oak plinth, its back channelled into five pads, with two tables and chairs facing it.', specs: [`${len.toFixed(1)} m long`, 'Seat 460 mm high', 'Leather, oak'] })
    for (const z of [11.55, 12.6]) {
      const tg = at(g, 12.25, Y, z, 0)
      k.box(tg, 0.6, 0.035, 0.6, lux.oak, 0, 0.745, 0)
      k.cyl(tg, 0.035, 0.035, 0.71, c.blackMatte, 0, 0.375, 0, 16)
      k.box(tg, 0.42, 0.02, 0.42, c.blackMatte, 0, 0.01, 0)
      e.shade.rect(12.25, Y + 0.012, z, 0.6, 0.6, 0, 0.25)
      info(s, tg, { title: 'Banquette Table', kind: 'Table · seats 2', body: 'A square oak table between the banquette and a chair (tap the chair to pull it out).', specs: ['600 × 600 mm', 'Solid oak; powder-coated steel'] })
      chair(12.87, z, -PI / 2)
    }
    mug(t, g, 12.15, Y + 0.763, 11.45, 0.4)
    bagel(t, g, 12.32, Y + 0.763, 12.65, 7)
  }
  // The self-serve station beside it: milk and cream, sugars, stirrers, napkins, lids and the bins.
  {
    const z0 = 9.9
    const z1 = 10.9
    const len = z1 - z0
    const dep = 0.55
    const cs = at(g, PX + dep / 2, Y, (z0 + z1) / 2, PI / 2)
    k.box(cs, len, 0.1, dep - 0.08, c.blackMatte, 0, 0.05, -0.04)
    k.box(cs, len, 0.8, 0.02, t.white, 0, 0.5, -dep / 2 + 0.01)
    k.box(cs, len, 0.02, dep - 0.04, t.white, 0, 0.11, -0.01)
    for (const sx of [-1, 1]) mbox(cs, 0.02, 0.8, dep - 0.02, t.redFluted, sx * (len / 2 - 0.01), 0.5, -0.01)
    k.soft(cs, len + 0.03, 0.035, dep + 0.02, 0.004, t.solid, 0, 0.92, 0)
    for (const side of [-1, 1]) {
      const dd = new Group()
      dd.name = `door_tims_station_${side > 0 ? 'r' : 'l'}`
      dd.userData.label = 'Cupboard door'
      dd.userData.openAngle = side * 1.7
      dd.position.set(side * (len / 2 - 0.004), 0.1, dep / 2 - 0.01)
      cs.add(dd)
      const w = len / 2 - 0.01
      mbox(dd, w, 0.79, 0.02, t.redFluted, (-side * w) / 2, 0.4, 0).userData.front = true
      k.box(dd, 0.012, 0.14, 0.02, c.brushed, -side * (w - 0.05), 0.62, 0.015)
    }
    // Behind the doors, the bins: landfill, recycling and a liquids bucket.
    k.box(cs, 0.36, 0.6, 0.36, c.blackGloss, -0.25, 0.42, -0.04)
    k.box(cs, 0.36, 0.6, 0.36, c.std({ color: '#2f5a8a', roughness: 0.5 }, 0.3), 0.2, 0.42, -0.04)
    // The waste slots in the top, and a label strip.
    for (const [sx, lbl] of [[-0.3, 'LANDFILL'], [0.05, 'RECYCLING'], [0.36, 'LIQUIDS']] as const) {
      k.box(cs, 0.2, 0.004, 0.1, c.blackMatte, sx, 0.94, 0.13, false)
      const tk = ticket(c, [lbl, ''], 256, 64)
      decal(cs, tk, 0.16, 0.04, sx, 0.88, dep / 2 + 0.012)
    }
    // On top: pump pots of milk and cream, the sugar caddy, stirrers, napkins and lids.
    for (const [i, lbl] of [[0, 'MILK'], [1, 'CREAM']] as const) {
      const px = -0.42 + i * 0.16
      lathe(cs, [[0.001, 0], [0.065, 0], [0.067, 0.02], [0.062, 0.22], [0.045, 0.25], [0.001, 0.25]], c.brushed, px, 0.94, -0.12, 24)
      k.cyl(cs, 0.03, 0.04, 0.04, c.blackMatte, px, 0.94 + 0.27, -0.12, 20)
      k.box(cs, 0.02, 0.02, 0.07, c.blackMatte, px, 0.94 + 0.29, -0.08)
      decal(cs, ticket(c, [lbl, ''], 256, 64), 0.08, 0.02, px, 0.94 + 0.14, -0.054)
    }
    k.soft(cs, 0.2, 0.09, 0.12, 0.01, c.blackMatte, -0.05, 0.985, -0.12)
    for (let i = 0; i < 4; i++) k.box(cs, 0.04, 0.06, 0.09, [t.paper, c.wheat, t.kraft, t.red][i], -0.12 + i * 0.045, 1.03, -0.12, false)
    k.soft(cs, 0.14, 0.18, 0.12, 0.01, t.red, 0.2, 1.03, -0.13)
    k.box(cs, 0.11, 0.04, 0.005, t.paper, 0.2, 1.08, -0.068, false)
    k.cyl(cs, 0.035, 0.03, 0.12, c.ceramic, 0.38, 1.0, -0.14, 16)
    for (let i = 0; i < 9; i++) k.box(cs, 0.004, 0.18, 0.002, lux.oak, 0.36 + (i % 3) * 0.015, 1.07, -0.15 + Math.floor(i / 3) * 0.015, false)
    for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) k.cyl(cs, 0.05, 0.05, 0.006, t.lid, -0.12 + i * 0.12, 0.945 + j * 0.008, 0.12, 24)
    info(s, cs, {
      title: 'Condiment Station', kind: 'Self-serve station',
      body: 'Help yourself: milk and cream in pump pots, white and brown sugar and sweetener, wooden stirrers, napkins and spare lids; the bins for landfill, recycling and liquids are under the top, behind the red doors (they open).',
      specs: ['Solid-surface top on a fluted red cabinet', 'Separate waste streams'],
    })
    e.shade.rect(PX + dep / 2, Y + 0.012, (z0 + z1) / 2, dep, len, 0, 0.35)
  }

  /* ---------- lighting and its switches ---------- */
  lamp(s, 14.4, Y + 2.9, 5.6, 9, 9)
  lamp(s, 14.3, Y + 3.0, 10.2, 8, 8)
  lamp(s, 16.9, Y + 2.9, 7.4, 5, 6)
  {
    const sw = new Group()
    sw.position.set(PX + 0.012, Y + 1.25, FZ1 + 0.06)
    sw.rotation.y = PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'tims', ['switch', 'switch'], { plate: lux.blackSteel, rocker: lux.blackSteel, dark: c.blackMatte, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, signs])
    plate.traverse((o) => {
      if (o.name === 'switch_tims_0') o.userData.label = 'Café lights'
      if (o.name === 'switch_tims_1') o.userData.label = 'Signs, screens & ring light'
    })
    setCircuit(s.circuit, true)
    setCircuit(signs, true)
  }
  return s
}
