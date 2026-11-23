import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, TorusGeometry, type Object3D } from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import type { FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, lathe } from './cafe'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf } from './kit'
import {
  archMirror, backwash, curlingIron, cuttingSet, flower, hairDryer, labelAtlas, paddleBrush, pen, product, RANGE, relief, rolledTowel, roundBrush, salonMaterials,
  stadiumPath, straightener, stylingChair, type Pen,
} from './salonGoods'

/*
 * Aurelle, unit 1-06: a women's salon on the first floor's rear gallery between the Rolex
 * boutique and Gucci, 3.45 m wide and 6.6 m deep. Built from the reference, a room in one blush
 * plaster with cream lacquer, champagne gold and peach velvet:
 *
 *   right     the styling wall: a long, floating cream vanity with a row of drawers and a pedestal,
 *             three arched mirrors in thin gold rims washed by warm light behind them, three peach
 *             velvet chairs on gold star bases; between the mirrors, carved in the plaster, the
 *             great relief of a woman in profile, eyes closed, a hand at her jaw, her hair flowing
 *             back across the wall and up over the ceiling in waves, flowers in it
 *   above     the waves of the hair carried across the plaster ceiling, downlights between them
 *   below     polished beige marble
 *   left      the reception desk at the door, a velvet bench, the arched niches of the house range
 *   back      two backwash units with reclining velvet seats, rolled towels on a shelf over them
 *
 * Interactive: book a service at the reception tablet or at any station's mirror, add products
 * from the niches, and pay at the card terminal; the chairs rise and fall on their pedals, each
 * mirror's light has its touch sensor, the vanity's drawers open, every tool and product has a
 * card with a model to turn; the backwash showers run and the seats recline; the niches'
 * cupboards open; two switches by the door work the salon's lights and the mirrors and niches.
 */

const X0 = 0.075
const X1 = 3.525
const Z0 = -15.925
const ZF = -9.3
const DX0 = 0.9
const DX1 = 2.7
const CEIL = 3.1
/** The vanity: its front, top, ends; the relief panel on the wall over it. */
const VF = X1 - 0.5
const VTOP = 0.78
const VZ0 = -14.9
const VZ1 = -9.95
const RZ0 = -14.0
const RW = 3.8
const RH = CEIL - VTOP - 0.02
/** The stations: chair and mirror along z; mirror width and height. */
const STATIONS: { z: number; w: number; h: number; stylist: string }[] = [
  { z: -14.35, w: 0.55, h: 1.2, stylist: 'Ananya' },
  { z: -13.6, w: 0.38, h: 0.85, stylist: 'Meera' },
  { z: -10.85, w: 0.6, h: 1.25, stylist: 'Kavya' },
]
const MIRROR_Y = 0.95

/* ---------- the visit: services booked and products chosen, paid at the terminal ---------- */

interface Service { name: string; price: number; time: string; area: 'hair' | 'colour' | 'treatment' | 'makeup' | 'skin'; note: string }
const SERVICES: Service[] = [
  { name: 'Haircut & Blow-dry', price: 1800, time: '60 min', area: 'hair', note: 'Consultation, wash, precision cut and blow-dry' },
  { name: 'Blow-dry & Styling', price: 1200, time: '45 min', area: 'hair', note: 'Wash and a smooth or bouncy blow-dry, curls or waves' },
  { name: 'Root Colour', price: 3500, time: '90 min', area: 'colour', note: 'Regrowth touch-up to 3 cm, with gloss' },
  { name: 'Global Colour', price: 5500, time: '120 min', area: 'colour', note: 'All-over permanent colour' },
  { name: 'Balayage', price: 8500, time: '180 min', area: 'colour', note: 'Hand-painted lightening with toner and blow-dry' },
  { name: 'Keratin Smoothing', price: 7500, time: '150 min', area: 'treatment', note: 'Frizz-free smoothing for up to four months' },
  { name: 'Hair Spa Ritual', price: 2500, time: '60 min', area: 'treatment', note: 'Massage, deep-repair mask under steam, blow-dry' },
  { name: 'Party Makeup', price: 4500, time: '60 min', area: 'makeup', note: 'Full makeup with lashes' },
  { name: 'Bridal Makeup', price: 15000, time: '150 min', area: 'makeup', note: 'Trial-matched bridal look, hair styling included' },
  { name: 'Express Facial', price: 2200, time: '45 min', area: 'skin', note: 'Cleanse, exfoliate, mask and massage' },
]
const SLOTS = ['11:00', '11:45', '12:30', '14:00', '14:45', '15:30', '16:15', '17:00', '17:45', '18:30']
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const label = (sv: Service) => `${sv.name} · ${rupees(sv.price)}`

const visit = { bookings: [] as { service: Service; station: number; stylist: string; slot: string }[], products: [] as { name: string; price: number }[] }
let slotCursor = 5
const paidHooks: ((total: number) => void)[] = []

function book(sv: Service, station: number) {
  const slot = SLOTS[slotCursor++ % SLOTS.length]
  const st = STATIONS[station]
  visit.bookings.push({ service: sv, station, stylist: st.stylist, slot })
  const n = visit.bookings.length + visit.products.length
  return `Booked ${sv.name} with ${st.stylist} at Station ${station + 1}, today at ${slot} (${sv.time}). ${n} ${n === 1 ? 'item' : 'items'} on your visit: pay at the card terminal at reception.`
}

function receptionCard(): Omit<EquipmentInfo, 'place'> {
  return {
    title: 'Book a Service', kind: 'Aurelle · Reception',
    body: 'Choose a service; we book you with the next free stylist and chair and confirm the time. Prices include consultation; GST is added at checkout.',
    specs: SERVICES.map((sv) => `${sv.name} · ${sv.time} · ${rupees(sv.price)}: ${sv.note}`),
    choices: { label: 'Service', options: SERVICES.map(label) },
    action: {
      label: 'Book the next slot',
      run: (pick) => {
        const sv = SERVICES.find((q) => label(q) === pick)
        return sv ? book(sv, visit.bookings.length % STATIONS.length) : 'Choose a service first.'
      },
    },
  }
}

function checkoutCard(): Omit<EquipmentInfo, 'place'> {
  const lines = [
    ...visit.bookings.map((b) => ({ text: `${b.service.name} · ${b.stylist}, Station ${b.station + 1} · ${b.slot}`, price: b.service.price })),
    ...visit.products.map((p) => ({ text: p.name, price: p.price })),
  ]
  const sub = lines.reduce((a, l) => a + l.price, 0)
  const gst = Math.round(sub * 0.18)
  return {
    title: lines.length ? `Your visit · ${lines.length} ${lines.length === 1 ? 'item' : 'items'}` : 'Card Terminal',
    kind: 'Aurelle · Checkout',
    body: lines.length
      ? 'Your services and products. Pay by card, UPI or tap-to-pay; services are confirmed by SMS with your stylist\'s name.'
      : 'Nothing on your visit yet. Book a service at the reception tablet or at a station\'s mirror, or add products from the niches, then pay here.',
    specs: lines.length ? [...lines.map((l) => `${l.text} · ${rupees(l.price)}`), `Subtotal ${rupees(sub)} · GST 18% ${rupees(gst)}`, `Total ${rupees(sub + gst)}`] : ['Cards, UPI and tap-to-pay', 'Gift cards available'],
    action: lines.length
      ? {
          label: `Pay ${rupees(sub + gst)}`,
          run: () => {
            visit.bookings.length = 0
            visit.products.length = 0
            for (const f of paidHooks) f(sub + gst)
            return `Approved: ${rupees(sub + gst)}. Your booking confirmation and receipt are on their way by SMS. Thank you!`
          },
        }
      : undefined,
  }
}

/* ---------- the relief ---------- */

/**
 * The woman in profile, in head units (1 = chin to crown, x towards the back of her head), her chin
 * at (U0, V0) on the panel: hair flowing back across the wall and up to the ceiling, falling
 * forward behind her face too; her face, closed eye, ear, neck; her hand at her jaw; three flowers.
 */
function paintFigure(g: CanvasRenderingContext2D, ppm: number, _W: number, Hpx: number) {
  const p = pen(g, ppm, Hpx)
  const U0 = 1.52
  const V0 = 0.86
  const S = 1.0
  const P = (pts: [number, number][]) => pts.map(([x, y]) => [U0 + x * S, V0 + y * S] as [number, number])
  const path = (pts: [number, number][], closed = false) => p.path(P(pts), closed)
  let seed = 11
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  // The hair falling forward, behind her face and down to the left: a few soft locks, each waving.
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    const x0 = -0.1 + t * 0.06
    const y0 = 0.86 - t * 0.22
    const sway = 0.05 + r() * 0.04
    const pts: [number, number][] = [[x0, y0], [x0 - 0.22, y0 - 0.12], [-0.38 - t * 0.06, 0.45 - t * 0.12], [-0.34 - t * 0.1 + sway, 0.1 - t * 0.12], [-0.4 - t * 0.08 - sway, -0.25 - t * 0.12], [-0.34 - t * 0.12, -0.6 - t * 0.12]]
    p.ridge(path(pts), 0.075, 0.34 + t * 0.06, 0.008)
  }
  // The hair over her head: a full cap, its waves sweeping back from the hairline.
  const cap = path([[-0.13, 0.86], [-0.06, 0.97], [0.12, 1.05], [0.34, 1.0], [0.5, 0.84], [0.54, 0.6], [0.46, 0.36], [0.34, 0.2], [0.22, 0.3], [0.19, 0.52], [0.08, 0.64], [-0.03, 0.75]], true)
  p.fill(cap, 0.62, 0.016)
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    const a0: [number, number] = [-0.12 + t * 0.2, 0.86 - t * 0.24]
    p.ridge(path([a0, [0.05 + t * 0.12, 1.0 - t * 0.2], [0.3 + t * 0.06, 0.96 - t * 0.28], [0.46 + t * 0.04, 0.78 - t * 0.38], [0.5 - t * 0.06, 0.55 - t * 0.35]]), 0.085, 0.72, 0.008)
  }
  // The long hair flowing back: broad locks from the crown that rise and sweep up to the ceiling,
  // and from the back of her head across and down past her shoulder, each in a soft S.
  const scalp: [number, number][] = [[-0.06, 0.97], [0.12, 1.05], [0.34, 1.0], [0.5, 0.84], [0.54, 0.6], [0.46, 0.36], [0.36, 0.2]]
  const along = (t: number): [number, number] => {
    const f = t * (scalp.length - 1)
    const i = Math.min(scalp.length - 2, Math.floor(f))
    const k = f - i
    return [scalp[i][0] + (scalp[i + 1][0] - scalp[i][0]) * k, scalp[i][1] + (scalp[i + 1][1] - scalp[i][1]) * k]
  }
  const N = 18
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1)
    const s0 = along(t)
    const w = 0.12 + r() * 0.05
    const wave = 0.05 + r() * 0.04
    let pts: [number, number][]
    if (t < 0.4) {
      // Back and up, curling over towards the ceiling.
      const k = t / 0.4
      pts = [s0, [s0[0] + 0.16 + k * 0.1, s0[1] + 0.1 + wave], [s0[0] + 0.3 + k * 0.3, s0[1] + 0.2 - wave], [0.35 + k * 0.75, 1.3 + wave], [0.3 + k * 0.85, 1.6]]
    } else {
      // Back and down, sweeping out past the shoulder, ending short of the far mirror.
      const k = (t - 0.4) / 0.6
      const ex = 0.95 + k * 0.2 + r() * 0.05
      const ey = 0.55 - k * 1.25
      pts = [s0, [s0[0] + 0.22, s0[1] + 0.06 - k * 0.1 + wave], [s0[0] + 0.45, (s0[1] + ey) / 2 + 0.1 - wave], [ex - 0.12, ey + 0.12 + wave], [ex, ey]]
    }
    p.ridge(path(pts), w, 0.55 + r() * 0.08, 0.012)
    // A fine groove along each lock, for the strands within it.
    p.carve(path(pts), 0.006, 0.93, 0.003)
  }
  // Her face: the head's mass, then brow, lids, cheek, nose, lips and chin raised on it.
  const face = path([
    [-0.13, 0.86], [-0.19, 0.76], [-0.215, 0.66], [-0.205, 0.6], [-0.2, 0.565], [-0.245, 0.48], [-0.3, 0.4], [-0.315, 0.375], [-0.29, 0.352], [-0.25, 0.338],
    [-0.245, 0.3], [-0.262, 0.272], [-0.24, 0.248], [-0.252, 0.222], [-0.235, 0.195], [-0.205, 0.17], [-0.215, 0.12], [-0.2, 0.05], [-0.15, 0.0], [-0.04, -0.01],
    [0.08, 0.06], [0.2, 0.22], [0.26, 0.5], [0.12, 0.66], [-0.02, 0.76],
  ], true)
  // The neck first (lower), then the face over it.
  p.fill(path([[-0.12, 0.06], [-0.1, -0.3], [-0.08, -0.9], [0.3, -0.9], [0.28, -0.3], [0.24, 0.16]], true), 0.5, 0.012)
  p.fill(face, 0.62, 0.012)
  p.mound(U0 - 0.07 * S, V0 + 0.76 * S, 0.15 * S, 0.8, 0.62)
  p.mound(U0 - 0.05 * S, V0 + 0.4 * S, 0.17 * S, 0.84, 0.62)
  p.mound(U0 + 0.05 * S, V0 + 0.2 * S, 0.15 * S, 0.76, 0.6)
  p.mound(U0 - 0.16 * S, V0 + 0.08 * S, 0.06 * S, 0.7, 0.62)
  p.ridge(path([[-0.2, 0.625], [-0.14, 0.645], [-0.07, 0.64]]), 0.028, 0.82, 0.003)
  p.mound(U0 - 0.14 * S, V0 + 0.568 * S, 0.045 * S, 0.83, 0.7, 0.028 * S)
  p.ridge(path([[-0.2, 0.57], [-0.255, 0.47], [-0.3, 0.395]]), 0.055, 0.92, 0.003)
  p.mound(U0 - 0.292 * S, V0 + 0.378 * S, 0.03 * S, 0.93, 0.8)
  p.mound(U0 - 0.235 * S, V0 + 0.36 * S, 0.034 * S, 0.86, 0.7)
  p.mound(U0 - 0.235 * S, V0 + 0.27 * S, 0.03 * S, 0.86, 0.7, 0.018 * S)
  p.mound(U0 - 0.22 * S, V0 + 0.218 * S, 0.032 * S, 0.88, 0.7, 0.02 * S)
  // The closed eye and lashes, the nostril, the parting of the lips: carved.
  p.carve(path([[-0.178, 0.556], [-0.14, 0.544], [-0.098, 0.552]]), 0.007, 0.74)
  for (let i = 0; i < 5; i++) p.carve(path([[-0.17 + i * 0.016, 0.548], [-0.174 + i * 0.016, 0.535]]), 0.003, 0.88)
  p.carve(path([[-0.26, 0.352], [-0.24, 0.345], [-0.222, 0.35]]), 0.006, 0.8)
  p.carve(path([[-0.258, 0.245], [-0.222, 0.242], [-0.19, 0.25]]), 0.006, 0.8)
  p.carve(path([[-0.2, 0.0], [0.08, 0.06]]), 0.012, 0.92, 0.008)
  // The ear, half under the hair.
  p.mound(U0 + 0.15 * S, V0 + 0.42 * S, 0.055 * S, 0.76, 0.66, 0.09 * S)
  p.carve(path([[0.14, 0.48], [0.18, 0.46], [0.18, 0.39], [0.15, 0.35]]), 0.01, 0.86)
  // Her hand at her jaw: the forearm rising, the palm, four long fingers laid along the jaw, the thumb.
  p.ridge(path([[0.3, -0.92], [0.24, -0.6], [0.17, -0.38]]), 0.14, 0.8, 0.006)
  p.mound(U0 + 0.1 * S, V0 - 0.27 * S, 0.14 * S, 0.9, 0.72, 0.17 * S)
  const fingers: [[number, number][], number][] = [
    [[[0.01, -0.13], [-0.03, 0.0], [-0.045, 0.1], [-0.04, 0.16]], 0.05],
    [[[0.06, -0.15], [0.03, 0.02], [0.025, 0.13], [0.035, 0.2]], 0.054],
    [[[0.11, -0.17], [0.095, -0.01], [0.1, 0.1], [0.11, 0.15]], 0.05],
    [[[0.16, -0.2], [0.155, -0.06], [0.165, 0.02], [0.175, 0.06]], 0.042],
  ]
  for (const [pts, w] of fingers) {
    p.ridge(path(pts), w * 1.45, 0.94, 0.004)
    // The knuckle creases.
    p.carve(path([[pts[2][0] - 0.02, pts[2][1] - 0.01], [pts[2][0] + 0.02, pts[2][1] - 0.015]]), 0.003, 0.92)
  }
  p.ridge(path([[0.06, -0.3], [-0.03, -0.2], [-0.07, -0.12]]), 0.05, 0.9, 0.002)
  // Flowers: in her hair at the crown, and two in the locks falling forward.
  flower(p, U0 + 0.66 * S, V0 + 1.16 * S, 0.11, 0.3, 0.8)
  flower(p, U0 - 0.44 * S, V0 - 0.16 * S, 0.1, 1.1, 0.74)
  flower(p, U0 - 0.36 * S, V0 - 0.44 * S, 0.08, 0.4, 0.7)
  // Nothing behind the mirrors that stand in front of the hair; the hair flattens into the ceiling.
  for (const st of STATIONS.slice(1)) {
    const u = st.z - RZ0
    p.clear(stadiumPath(p, u, MIRROR_Y - VTOP + st.h / 2, st.w + 0.14, st.h + 0.14), 0.02)
  }
  fadeTop(p, g, ppm, RH, 0.16)
  p.smooth(2.5)
  p.done()
}

function fadeTop(_p: Pen, g: CanvasRenderingContext2D, ppm: number, H: number, band: number) {
  g.globalCompositeOperation = 'multiply'
  g.filter = 'none'
  const gr = g.createLinearGradient(0, 0, 0, band * ppm)
  gr.addColorStop(0, 'rgb(90,90,90)')
  gr.addColorStop(1, 'rgb(255,255,255)')
  g.fillStyle = gr
  g.fillRect(0, 0, g.canvas.width, band * ppm)
  void H
}

/** The ceiling's waves: the hair's flow carried on across the plaster, from the styling wall towards the back. */
function paintWaves(g: CanvasRenderingContext2D, ppm: number, _W: number, Hpx: number) {
  const p = pen(g, ppm, Hpx)
  // u across the room (x − X0), v along it (z − Z0).
  const W = X1 - X0
  for (let i = 0; i < 9; i++) {
    const v0 = 4.35 + i * 0.16
    const sway = 0.25 + (i % 3) * 0.06
    const pts: [number, number][] = [
      [W + 0.1, v0], [W - 0.5, v0 - 0.3 + sway], [W - 1.1, v0 - 0.9 - sway * 0.5], [W - 1.7, v0 - 1.4 + sway], [W - 2.3, v0 - 2.2 - sway * 0.6], [W - 2.75 - i * 0.03, v0 - 3.0 + sway * 0.4],
    ]
    p.ridge(p.path(pts), 0.15 - (i % 2) * 0.03, 0.85 - (i % 3) * 0.08, 0.012)
  }
  // The waves die away softly at their ends.
  g.globalCompositeOperation = 'multiply'
  g.filter = 'none'
  const gr = g.createLinearGradient(0, 0, W * ppm, 0)
  gr.addColorStop(0, 'rgb(0,0,0)')
  gr.addColorStop(0.3, 'rgb(255,255,255)')
  gr.addColorStop(1, 'rgb(255,255,255)')
  g.fillStyle = gr
  g.fillRect(0, 0, W * ppm, Hpx)
  p.done()
}

/* ---------- the salon ---------- */

export function buildSalon(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const sm = salonMaterials(e)
  const labels = labelAtlas(sm)
  paidHooks.length = 0
  const place = `Floor 1 · ${u.name} (${u.id})`
  const show = (card: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...card, place })

  const display = circuit()
  const glows: MeshStandardMaterial[] = []
  const led = onCircuit(s, lux.led as MeshStandardMaterial)

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, rect(X0, X1, Z0, ZF), Y + 0.006, sm.marble, false, [], 'salon_floor')
  for (let x = X0 + 0.9; x < X1; x += 0.9) k.box(g, 0.002, 0.001, ZF - Z0, sm.std({ color: '#cbb9a4', roughness: 0.5 }, 0.2), x, Y + 0.0068, (Z0 + ZF) / 2, false)
  mbox(g, 0.01, CEIL, ZF - Z0 - 0.1, sm.plaster, X0 + 0.005, Y + CEIL / 2, (Z0 + ZF) / 2 - 0.05)
  mbox(g, 0.01, CEIL, ZF - Z0 - 0.1, sm.plaster, X1 - 0.005, Y + CEIL / 2, (Z0 + ZF) / 2 - 0.05)
  mbox(g, X1 - X0, CEIL, 0.01, sm.plaster, (X0 + X1) / 2, Y + CEIL / 2, Z0 + 0.005)
  {
    const ceil = relief(sm, { paint: paintWaves, w: X1 - X0, h: ZF - Z0, depth: 0.075, ppm: 220, spm: 36 }, sm.plaster)
    ceil.mesh.rotation.x = PI / 2
    ceil.mesh.position.set((X0 + X1) / 2, Y + CEIL, (Z0 + ZF) / 2)
    g.add(ceil.mesh)
    // Downlights where the ceiling is flat.
    const spots: [number, number][] = [[0.75, -10.2], [0.75, -11.9], [0.75, -13.6], [1.55, -15.2], [2.6, -9.9], [2.6, -15.3], [1.7, -10.2], [1.6, -12.4]]
    for (const [x, z] of spots) {
      if (ceil.heightAt(x - X0, z - Z0) > 0.01) continue
      k.cyl(g, 0.045, 0.045, 0.012, sm.gold, x, Y + CEIL - 0.006, z, 24)
      k.cyl(g, 0.032, 0.032, 0.004, led, x, Y + CEIL - 0.013, z, 20)
    }
  }

  /* ---------- the relief over the vanity ---------- */
  {
    const rf = relief(sm, { paint: paintFigure, w: RW, h: RH, depth: 0.13, ppm: 380, spm: 95 }, sm.plaster)
    rf.mesh.rotation.y = -PI / 2
    rf.mesh.position.set(X1 - 0.008, Y + VTOP + RH / 2, RZ0 + RW / 2)
    rf.mesh.castShadow = true
    rf.mesh.receiveShadow = true
    g.add(rf.mesh)
    // Its card, on the face and hair alone (the mirrors and stations keep their own).
    const hit = new Mesh(new PlaneGeometry(1.2, 1.4), new MeshBasicMaterial({ visible: false }))
    hit.position.set(X1 - 0.08, Y + VTOP + 1.35, RZ0 + 1.6)
    hit.rotation.y = -PI / 2
    g.add(hit)
    info(s, hit, {
      title: 'The Relief Wall', kind: 'Hand-carved plaster relief',
      body: 'A woman in profile, eyes closed, her hand at her jaw and her hair flowing back across the wall and over the ceiling in waves, with flowers caught in it: carved in place in lime plaster and finished in the salon\'s blush, lit from above so the light runs down every strand.',
      specs: ['3.8 m across, up to 130 mm deep', 'Lime plaster on a sculpted base, hand-finished', 'Continues across the ceiling'],
    })
  }

  /* ---------- the vanity: a floating cream counter of drawers, a pedestal, an end panel ---------- */
  {
    const D = X1 - VF
    const apron = 0.16
    k.soft(g, D + 0.01, 0.04, VZ1 - VZ0, 0.006, sm.cream, VF + D / 2 - 0.005, Y + VTOP - 0.02, (VZ0 + VZ1) / 2)
    k.box(g, D - 0.04, apron, VZ1 - VZ0 - 0.04, sm.creamMatte, VF + D / 2 + 0.02, Y + VTOP - 0.04 - apron / 2, (VZ0 + VZ1) / 2)
    // The pedestal under her hand, and the end panel at the front.
    const PZ0 = -12.95
    const PZ1 = -12.35
    k.box(g, D - 0.02, VTOP - 0.04 - apron, PZ1 - PZ0, sm.creamMatte, VF + D / 2 + 0.01, Y + (VTOP - 0.04 - apron) / 2, (PZ0 + PZ1) / 2)
    k.box(g, D, VTOP - 0.04, 0.04, sm.cream, VF + D / 2, Y + (VTOP - 0.04) / 2, VZ1 - 0.02)
    let n = 0
    const drawer = (z0: number, z1: number, y0: number, h: number, fill: (c: Object3D, w: number) => void) => {
      const d = new Group()
      d.name = `drawer_salon_v_${n++}`
      d.userData.label = 'Drawer'
      d.userData.slide = [-0.34, 0, 0]
      d.position.set(VF - 0.012, Y + y0 + h / 2, (z0 + z1) / 2)
      g.add(d)
      const w = z1 - z0 - 0.006
      k.soft(d, 0.022, h - 0.006, w, 0.003, sm.cream, 0, 0, 0).userData.front = true
      // A slim gold finger pull along its lower edge.
      k.box(d, 0.012, 0.006, w * 0.5, sm.gold, -0.012, -h / 2 + 0.012, 0)
      const c = new Group()
      c.name = 'contents'
      d.add(c)
      k.box(c, 0.4, 0.008, w - 0.04, sm.creamMatte, 0.22, -h / 2 + 0.02, 0, false)
      for (const sz of [-1, 1]) k.box(c, 0.4, h - 0.04, 0.01, sm.creamMatte, 0.22, -0.01, sz * (w / 2 - 0.02), false)
      fill(c, w)
    }
    const goods = (i: number) => (c: Object3D, w: number) => {
      const y0 = -0.05
      if (i % 3 === 0) {
        // Section clips and combs.
        for (let j = 0; j < 6; j++) k.box(c, 0.08, 0.008, 0.012, j % 2 ? sm.black : sm.goldBrushed, 0.16 + (j % 2) * 0.1, y0, -w / 3 + j * 0.05, false)
        for (let j = 0; j < 3; j++) k.box(c, 0.2, 0.004, 0.025, sm.black, 0.26, y0, w / 6 + j * 0.05, false)
      } else if (i % 3 === 1) {
        // Rolled towels.
        for (let j = 0; j < 2; j++) rolledTowel(sm, c, 0.22, y0 - 0.005, -w / 4 + j * (w / 2), PI / 2, j === 1)
      } else {
        // Colour tubes in their boxes.
        for (let j = 0; j < 5; j++) product(sm, labels, c, 'colour', 0.22 + (j % 2) * 0.08, y0 - 0.012, -w / 3 + j * (w / 7), -PI / 2).rotation.z = PI / 2
      }
    }
    const row = (z0: number, z1: number, count: number) => {
      const w = (z1 - z0) / count
      for (let i = 0; i < count; i++) drawer(z0 + i * w, z0 + (i + 1) * w, VTOP - 0.04 - apron, apron, goods(n))
    }
    row(VZ0 + 0.02, PZ0, 3)
    row(PZ0, PZ1, 1)
    row(PZ1, VZ1 - 0.04, 4)
    for (let i = 0; i < 3; i++) {
      const h = (VTOP - 0.04 - apron - 0.06) / 3
      drawer(PZ0 + 0.01, PZ1 - 0.01, 0.06 + i * h, h, goods(n))
    }
    // The pedestal's recessed plinth, and the shadow under the floating run.
    k.box(g, D - 0.08, 0.06, PZ1 - PZ0 - 0.04, sm.black, VF + D / 2 + 0.03, Y + 0.03, (PZ0 + PZ1) / 2)
    e.shade.rect(VF + D / 2, Y + 0.012, (VZ0 + VZ1) / 2, D + 0.1, VZ1 - VZ0, 0, 0.25)
    // Sockets on the wall over the counter, one pair at each station.
    for (const st of STATIONS) {
      const sk = at(g, X1 - 0.012, Y + VTOP + 0.14, st.z + st.w / 2 + 0.12, -PI / 2)
      k.box(sk, 0.14, 0.08, 0.008, sm.goldBrushed, 0, 0, 0)
      for (const dx of [-0.035, 0.035]) k.cyl(sk, 0.014, 0.014, 0.003, sm.black, dx, 0, 0.005, 12).rotation.x = PI / 2
    }
  }

  /* ---------- the stations: mirror, chair, tools ---------- */
  const serviceChoices = SERVICES.filter((sv) => sv.area !== 'skin')
  STATIONS.forEach((st, i) => {
    const mg = archMirror(s, sm, g, X1 - 0.012, Y + MIRROR_Y, st.z, -PI / 2, st.w, st.h, `m${i}`, glows)
    info(s, mg, {
      title: `Station ${i + 1} · ${st.stylist}`, kind: 'Styling station',
      body: `${st.stylist}'s chair: cuts, colour, styling and makeup. Pick a service to book this chair; the mirror's light has a touch sensor at its foot.`,
      specs: [...serviceChoices.map((sv) => `${sv.name} · ${sv.time} · ${rupees(sv.price)}`)],
      choices: { label: 'Service', options: serviceChoices.map(label) },
      action: { label: 'Book this chair', run: (pick) => { const sv = SERVICES.find((q) => label(q) === pick); return sv ? book(sv, i) : 'Choose a service first.' } },
    })
    const ch = stylingChair(s, sm, g, VF - 0.36, st.z, PI / 2, `c${i}`)
    info(s, ch.g, {
      title: 'Styling Chair', kind: 'Hydraulic salon chair',
      body: 'A tub styling chair in peach velvet on a hydraulic column: pump the pedal on the column to raise or lower it (tap the pedal). It turns on its column, with a gold footring and five-star base.',
      specs: ['Seat 500–620 mm, hydraulic', '360° swivel; footring', 'Velvet, gold-finish steel'],
    })
  })
  // The tools laid out at each station, and products in small groups as the reference.
  {
    const top = Y + VTOP
    const card = (target: Object3D, title: string, kind: string, body: string, specs: string[], model: (p: Group) => void) =>
      info(s, target, { title, kind, body, specs, inspect: () => { const p = new Group(); model(p); return p } }, 0.01)
    const tx = VF + 0.2
    card(hairDryer(sm, g, tx, top, -14.62, PI / 2 + 0.2), 'Professional Hair Dryer', 'Styling tool', 'A 2,200 W professional dryer with an AC motor, ionic output and a slim concentrator nozzle for directed, frizz-free drying.', ['2,200 W AC motor', '3 heat, 2 speed, cool shot', 'Concentrator nozzle'], (p) => hairDryer(sm, p, 0, 0, 0, 0))
    card(roundBrush(sm, g, tx + 0.05, top, -14.05, PI / 2 - 0.3), 'Ceramic Round Brush', 'Styling tool', 'A ceramic-ion barrel with boar and nylon bristles for smooth, bouncy blow-dries.', ['43 mm barrel', 'Vented, heats evenly'], (p) => roundBrush(sm, p, 0, 0, 0, 0))
    card(straightener(sm, g, tx, top, -13.85, PI / 2 + 0.1), 'Flat Iron', 'Styling tool', 'A titanium-plated straightener with floating 25 mm plates, adjustable to 230 °C.', ['Titanium plates', '130–230 °C', 'Swivel cord'], (p) => straightener(sm, p, 0, 0, 0, 0))
    card(cuttingSet(s, sm, g, tx, top, -13.25, PI / 2), 'Cutting Set', 'Tools', 'Japanese steel scissors, a carbon cutting comb and section clips on a gold tray.', ['6" offset scissors', 'Carbon comb, heat-resistant'], (p) => cuttingSet(s, sm, p, 0, 0, 0, 0))
    card(curlingIron(sm, g, tx, top, -11.15, PI / 2 - 0.15), 'Curling Iron', 'Styling tool', 'A 25 mm gold-plated curling iron with a spring clamp, for defined curls and waves.', ['25 mm barrel', 'To 210 °C'], (p) => curlingIron(sm, p, 0, 0, 0, 0))
    card(paddleBrush(sm, g, tx + 0.04, top, -10.5, PI / 2 + 0.25), 'Paddle Brush', 'Styling tool', 'A cushioned paddle brush with ball-tipped pins for detangling and smoothing long hair.', ['Cushioned pad', 'Ball-tipped pins'], (p) => paddleBrush(sm, p, 0, 0, 0, 0))
    // Products by the mirrors, as the reference: small clusters against the wall.
    const cluster = (z: number, keys: string[]) => keys.forEach((key, j) => product(sm, labels, g, key, X1 - 0.09 - (j % 2) * 0.06, top, z + j * 0.065, -PI / 2))
    cluster(-14.0, ['serum', 'oil', 'spray', 'cream'])
    cluster(-11.75, ['shampoo', 'conditioner', 'mask', 'serum', 'oil'])
    cluster(-10.25, ['spray', 'cream'])
  }

  /* ---------- the reception desk at the door ---------- */
  {
    const dx0 = 0.72
    const dx1 = 1.22
    const dz0 = -11.15
    const dz1 = -9.85
    const dcx = (dx0 + dx1) / 2
    const dcz = (dz0 + dz1) / 2
    k.soft(g, dx1 - dx0, 0.95, dz1 - dz0, 0.08, sm.cream, dcx, Y + 0.525, dcz)
    k.box(g, dx1 - dx0 - 0.06, 0.05, dz1 - dz0 - 0.06, sm.goldBrushed, dcx, Y + 0.025, dcz)
    k.soft(g, dx1 - dx0 + 0.06, 0.03, dz1 - dz0 + 0.04, 0.01, sm.marble, dcx + 0.02, Y + 1.015, dcz)
    // A gold line round its face, and the name on it.
    k.box(g, 0.004, 0.006, dz1 - dz0 - 0.2, sm.gold, dx1 + 0.002, Y + 0.85, dcz, false)
    const nameTex = sm.canvas(1024, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#b8935c'
      cx.textAlign = 'center'
      cx.font = `500 ${h * 0.52}px "Cormorant Garamond", Georgia, serif`
      cx.fillText('A U R E L L E', w / 2, h * 0.62)
      cx.font = `400 ${h * 0.16}px "Manrope Variable", Arial, sans-serif`
      cx.fillText('H A I R   ·   B E A U T Y', w / 2, h * 0.9)
    })
    decal(g, sm.std({ map: nameTex, transparent: true, alphaTest: 0.3, metalness: 0.8, roughness: 0.3 }, 1.0), 0.9, 0.225, dx1 + 0.003, Y + 0.6, dcz, PI / 2)
    // The staff side: the monitor, the keyboard; a stool.
    const mon = at(g, dx0 + 0.18, Y + 1.03, dcz + 0.15, -PI / 2)
    k.box(mon, 0.18, 0.01, 0.14, sm.goldBrushed, 0, 0.005, 0)
    k.box(mon, 0.04, 0.3, 0.02, sm.goldBrushed, 0, 0.15, -0.04)
    k.box(mon, 0.55, 0.34, 0.015, sm.blackGloss, 0, 0.42, 0.0)
    const sched = sm.canvas(512, 320, (cx, w, h) => {
      cx.fillStyle = '#faf5ef'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#c8a26a'
      cx.fillRect(0, 0, w, 36)
      cx.fillStyle = '#ffffff'
      cx.font = '600 20px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Aurelle · Today', 14, 25)
      STATIONS.forEach((st, i) => {
        cx.fillStyle = '#6b4a36'
        cx.font = '600 15px "Manrope Variable", Arial, sans-serif'
        cx.fillText(`${st.stylist} · Station ${i + 1}`, 14 + i * 166, 62)
        for (let j = 0; j < 6; j++) {
          cx.fillStyle = (i + j) % 3 ? '#ecd6c6' : '#f6ece4'
          cx.fillRect(14 + i * 166, 74 + j * 38, 150, 32)
          cx.fillStyle = '#8a6a55'
          cx.font = '400 12px "Manrope Variable", Arial, sans-serif'
          cx.fillText(SLOTS[j] + ((i + j) % 3 ? '  booked' : '  free'), 20 + i * 166, 94 + j * 38)
        }
      })
    })
    const sm2 = sm.std({ map: sched, emissiveMap: sched, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.3 }, 0.2)
    glows.push(sm2)
    const scr = button(mon, 'schedule', 'Appointments screen', 'See today\'s appointments', 0, 0.42, 0.0085, () => show(receptionCard()), 'salon')
    mesh(scr, new PlaneGeometry(0.52, 0.31), sm2, 0, 0, 0, false)
    k.box(g, 0.14, 0.012, 0.4, sm.creamMatte, dx0 + 0.32, Y + 1.036, dcz + 0.1)
    // The customers' side: the booking tablet on its stand, the card terminal.
    const tab = at(g, dx1 - 0.05, Y + 1.03, dcz - 0.3, PI / 2)
    k.cyl(tab, 0.05, 0.055, 0.012, sm.gold, 0, 0.006, 0, 24)
    k.cyl(tab, 0.008, 0.008, 0.16, sm.gold, 0, 0.09, -0.01, 12)
    const tabHead = at(tab, 0, 0.21, 0, 0)
    tabHead.rotation.x = -0.4
    k.soft(tabHead, 0.26, 0.18, 0.012, 0.008, sm.blackGloss, 0, 0, 0)
    const ui = sm.canvas(512, 352, (cx, w, h) => {
      cx.fillStyle = '#f7efe7'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#b8935c'
      cx.textAlign = 'center'
      cx.font = '500 46px "Cormorant Garamond", Georgia, serif'
      cx.fillText('AURELLE', w / 2, 70)
      cx.font = '500 22px "Manrope Variable", Arial, sans-serif'
      cx.fillStyle = '#6b4a36'
      cx.fillText('Book your appointment', w / 2, 112)
      ;['Hair', 'Colour', 'Treatments', 'Makeup', 'Skin'].forEach((t, i) => {
        cx.fillStyle = i % 2 ? '#ead1c2' : '#e2a98d'
        cx.fillRect(40 + (i % 3) * 148, 140 + Math.floor(i / 3) * 90, 136, 72)
        cx.fillStyle = '#ffffff'
        cx.fillText(t, 108 + (i % 3) * 148, 184 + Math.floor(i / 3) * 90)
      })
    })
    const um = sm.std({ map: ui, emissiveMap: ui, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.3 }, 0.2)
    glows.push(um)
    const tb = button(tabHead, 'tablet', 'Booking tablet', 'Book a service', 0, 0, 0.0065, () => show(receptionCard()), 'salon')
    mesh(tb, new PlaneGeometry(0.24, 0.165), um, 0, 0, 0, false)
    const term = at(g, dx1 - 0.08, Y + 1.03, dcz + 0.35, PI / 2)
    const tbody = k.soft(term, 0.08, 0.03, 0.16, 0.01, sm.black, 0, 0.03, 0)
    tbody.rotation.x = -0.25
    const paid = sm.canvas(256, 256, (cx, w, h) => {
      cx.fillStyle = '#10221a'
      cx.fillRect(0, 0, w, h)
      cx.fillStyle = '#ffffff'
      cx.textAlign = 'center'
      cx.font = '600 34px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Tap to pay', w / 2, h * 0.55)
    })
    const pm = sm.std({ map: paid, emissiveMap: paid, emissive: '#ffffff', emissiveIntensity: 0.5, roughness: 0.3 }, 0.2)
    glows.push(pm)
    const pt = button(term, 'pay', 'Card terminal', 'See your visit and pay', 0, 0.05, 0.02, () => show(checkoutCard()), 'salon')
    const pscr = mesh(pt, new PlaneGeometry(0.06, 0.06), pm, 0, 0, 0, false)
    pscr.rotation.x = -PI / 2 + 0.25
    paidHooks.push(() => {
      const c2 = paid.image as HTMLCanvasElement
      const cx = c2.getContext('2d')!
      cx.fillStyle = '#123a24'
      cx.fillRect(0, 0, 256, 256)
      cx.fillStyle = '#9fe0b2'
      cx.textAlign = 'center'
      cx.font = '700 40px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Approved', 128, 140)
      paid.needsUpdate = true
    })
    // The receptionist's stool.
    const st = at(g, 0.38, Y, dcz, 0)
    k.cyl(st, 0.22, 0.24, 0.015, sm.gold, 0, 0.008, 0, 32)
    k.cyl(st, 0.025, 0.025, 0.6, sm.gold, 0, 0.32, 0, 16)
    mesh(st, new TorusGeometry(0.17, 0.008, 8, 40), sm.gold, 0, 0.3, 0).rotation.x = PI / 2
    lathe(st, [[0.001, 0.62], [0.17, 0.62], [0.19, 0.65], [0.185, 0.7], [0.16, 0.72], [0.001, 0.725]], sm.velvet, 0, 0, 0, 36)
    e.shade.rect(dcx, Y + 0.012, dcz, dx1 - dx0 + 0.1, dz1 - dz0 + 0.1, 0, 0.35)
  }

  /* ---------- the waiting bench ---------- */
  {
    const bz0 = -12.65
    const bz1 = -11.4
    const bg = at(g, X0, Y, (bz0 + bz1) / 2, PI / 2)
    const len = bz1 - bz0
    for (const sx of [-1, 1]) for (const sz of [0.06, 0.4]) k.cyl(bg, 0.012, 0.012, 0.36, sm.gold, sx * (len / 2 - 0.06), 0.18, sz, 12)
    k.box(bg, len - 0.08, 0.02, 0.38, sm.gold, 0, 0.36, 0.23)
    k.soft(bg, len, 0.11, 0.46, 0.04, sm.velvet, 0, 0.42, 0.24)
    // A buttoned back against the wall.
    for (let i = 0; i < 4; i++) k.soft(bg, len / 4 - 0.01, 0.42, 0.08, 0.035, sm.velvetDeep, -len / 2 + (len / 4) * (i + 0.5), 0.7, 0.05)
    info(s, bg, { title: 'Waiting Bench', kind: 'Seating · 3', body: 'A peach velvet bench on a slim gold frame, with a channelled back against the wall: wait here, or browse the house range in the niches beside it.', specs: [`${len.toFixed(2)} m long`, 'Velvet, gold-finish steel'] })
    e.shade.rect(X0 + 0.24, Y + 0.012, (bz0 + bz1) / 2, 0.48, len, 0, 0.3)
    // A small round gold side table with two magazines.
    const tg = at(g, 0.82, Y, -12.0, 0)
    k.cyl(tg, 0.2, 0.2, 0.02, sm.marble, 0, 0.5, 0, 32)
    k.cyl(tg, 0.015, 0.015, 0.49, sm.gold, 0, 0.245, 0, 12)
    k.cyl(tg, 0.15, 0.16, 0.012, sm.gold, 0, 0.006, 0, 32)
    k.box(tg, 0.21, 0.006, 0.28, sm.std({ color: '#e9d3c3', roughness: 0.4 }, 0.2), 0.02, 0.513, 0.0)
    k.box(tg, 0.21, 0.006, 0.28, sm.std({ color: '#f5efe8', roughness: 0.4 }, 0.2), -0.02, 0.519, 0.03).rotation.y = 0.3
  }

  /* ---------- the niches of the house range on the west wall ---------- */
  {
    const nz0 = -14.15
    const nz1 = -12.8
    const dep = 0.34
    const nx = X0 + dep
    const len = nz1 - nz0
    // The carcass: a cream cabinet to the floor, the cupboard below, two arched niches above.
    k.box(g, dep, 0.8, len, sm.cream, X0 + dep / 2, Y + 0.4, (nz0 + nz1) / 2)
    k.soft(g, dep + 0.02, 0.03, len + 0.02, 0.006, sm.marble, X0 + dep / 2 + 0.01, Y + 0.815, (nz0 + nz1) / 2)
    const niche = (cz: number, w: number) => {
      const H = 1.45
      const y0 = Y + 0.85
      // Sides, an arched head, the lit back.
      for (const sz of [-1, 1]) k.box(g, dep, H, 0.04, sm.cream, X0 + dep / 2, y0 + H / 2, cz + sz * (w / 2 + 0.02))
      const head = mesh(g, new CylinderGeometry(w / 2 + 0.04, w / 2 + 0.04, dep, 32, 1, false, 0, PI), sm.cream, X0 + dep / 2, y0 + H - w / 2, cz)
      head.rotation.set(0, 0, PI / 2)
      head.rotation.order = 'ZYX'
      const back = sm.std({ color: '#f1dccd', emissive: '#ffd9bb', emissiveIntensity: 0.35, roughness: 0.8 }, 0.1)
      glows.push(back)
      k.box(g, 0.01, H - w / 2, w, back, X0 + 0.012, y0 + (H - w / 2) / 2, cz)
      const disc = mesh(g, new CylinderGeometry(w / 2, w / 2, 0.01, 32, 1, false, 0, PI), back, X0 + 0.012, y0 + H - w / 2, cz)
      disc.rotation.set(0, 0, PI / 2)
      disc.rotation.order = 'ZYX'
      mesh(g, new TorusGeometry(w / 2 + 0.04, 0.004, 6, 32, PI), sm.gold, nx + 0.002, y0 + H - w / 2, cz, false).rotation.set(0, PI / 2, 0)
      // Glass shelves with gold front edges.
      const shelves = [0.3, 0.68]
      for (const sh of shelves) {
        k.box(g, dep - 0.04, 0.01, w, sm.glass, X0 + dep / 2, y0 + sh, cz, false)
        k.box(g, 0.006, 0.012, w, sm.gold, nx - 0.02, y0 + sh, cz, false)
      }
      return { y0, levels: [0, ...shelves] }
    }
    const a = niche(nz0 + len * 0.27, 0.5)
    const b = niche(nz0 + len * 0.73, 0.5)
    const shelf = (n: { y0: number; levels: number[] }, cz: number, lv: number, key: string, count: number) => {
      const grp = at(g, X0 + dep / 2 + 0.02, n.y0 + n.levels[lv] + 0.005, cz, PI / 2)
      for (let i = 0; i < count; i++) product(sm, labels, grp, key, (i - (count - 1) / 2) * (0.42 / count), 0, 0, 0)
      const pr = RANGE.find((q) => q.key === key)!
      info(s, grp, {
        title: pr.name, kind: `Aurelle Professional · ${pr.line}`, body: pr.body,
        specs: [pr.size, ...pr.specs, rupees(pr.price)],
        inspect: () => { const p = new Group(); product(sm, labels, p, key, 0, 0, 0); return p },
        choices: { label: 'Quantity', options: ['1', '2', '3'] },
        action: { label: 'Add to visit', run: (q) => {
          const n2 = Number(q ?? 1)
          for (let i = 0; i < n2; i++) visit.products.push({ name: `${pr.name} ${pr.size}`, price: pr.price })
          return `Added ${n2} × ${pr.name} (${rupees(pr.price * n2)}). Pay at the card terminal at reception.`
        } },
      }, 0.008)
    }
    const az = nz0 + len * 0.27
    const bz = nz0 + len * 0.73
    shelf(a, az, 0, 'mask', 3)
    shelf(a, az, 1, 'conditioner', 4)
    shelf(a, az, 2, 'shampoo', 4)
    shelf(b, bz, 0, 'cream', 4)
    shelf(b, bz, 1, 'serum', 4)
    shelf(b, bz, 2, 'oil', 5)
    // On the cabinet's top between the niches: hairspray and the face serum.
    {
      const grp = at(g, X0 + dep / 2, Y + 0.83, (nz0 + nz1) / 2, PI / 2)
      for (let i = 0; i < 2; i++) product(sm, labels, grp, 'spray', -0.05 + i * 0.1, 0, 0, 0)
      const pr = RANGE.find((q) => q.key === 'spray')!
      info(s, grp, { title: pr.name, kind: `Aurelle Professional · ${pr.line}`, body: pr.body, specs: [pr.size, ...pr.specs, rupees(pr.price)], inspect: () => { const p = new Group(); product(sm, labels, p, 'spray', 0, 0, 0); return p }, action: { label: 'Add to visit', run: () => { visit.products.push({ name: `${pr.name} ${pr.size}`, price: pr.price }); return `Added ${pr.name} (${rupees(pr.price)}). Pay at the card terminal.` } } }, 0.008)
    }
    // The cupboard doors below.
    for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const w = len / 2 - 0.01
      const d = new Group()
      d.name = `door_salon_niche_${i}`
      d.userData.label = 'Cupboard door'
      d.userData.openAngle = side * 1.6
      d.position.set(nx + 0.005, Y + 0.04, side > 0 ? nz0 + 0.005 : nz1 - 0.005)
      d.rotation.y = PI / 2
      g.add(d)
      k.box(d, w, 0.74, 0.02, sm.cream, (-side * w) / 2, 0.37, 0.01).userData.front = true
      k.box(d, 0.01, 0.2, 0.012, sm.gold, -side * (w - 0.04), 0.5, 0.026)
      // Inside: stock of the range and folded towels.
      const c = at(g, X0 + 0.15, Y + 0.08, side > 0 ? nz0 + len * 0.25 : nz0 + len * 0.75, PI / 2)
      for (let j = 0; j < 3; j++) product(sm, labels, c, j % 2 ? 'shampoo' : 'conditioner', (j - 1) * 0.1, 0, 0, 0)
      k.box(g, 0.25, 0.008, len - 0.06, sm.creamMatte, X0 + dep / 2, Y + 0.4, (nz0 + nz1) / 2, false)
      for (let j = 0; j < 3; j++) k.box(g, 0.22, 0.05, 0.28, sm.towel, X0 + 0.16, Y + 0.43 + j * 0.05, side > 0 ? nz0 + len * 0.27 : nz0 + len * 0.73, false)
    }
    e.shade.rect(X0 + dep / 2, Y + 0.012, (nz0 + nz1) / 2, dep + 0.1, len, 0, 0.35)
  }

  /* ---------- the backwash at the back ---------- */
  ;[0.65, 1.52].forEach((x, i) => {
    const bw = backwash(s, sm, g, x, Z0 + 0.002, 0, `w${i}`)
    info(s, bw, {
      title: `Backwash ${i + 1}`, kind: 'Shampoo station',
      body: 'A tilting ceramic basin with a soft neck rest, a gooseneck mixer and a hand shower, and a velvet seat whose backrest reclines towards the basin. Lift the mixer\'s lever to run the shower; press the gold button on the seat\'s side to recline.',
      specs: ['Ceramic basin, adjustable tilt', 'Thermostatic mixer, hand shower', 'Reclining backrest, leg rest', 'Hair Spa Ritual · 60 min · ₹ 2,500'],
      choices: { label: 'Service', options: SERVICES.filter((sv) => sv.area === 'treatment').map(label) },
      action: { label: 'Book the backwash', run: (pick) => { const sv = SERVICES.find((q) => label(q) === pick); return sv ? book(sv, i) : 'Choose a service first.' } },
    })
  })
  {
    // A shelf over them: rolled towels and the salon-size shampoo.
    const sy = Y + 1.45
    k.box(g, 1.9, 0.035, 0.24, sm.cream, 1.1, sy, Z0 + 0.12)
    k.box(g, 1.86, 0.006, 0.004, sm.gold, 1.1, sy, Z0 + 0.242, false)
    for (let i = 0; i < 4; i++) rolledTowel(sm, g, 0.38 + i * 0.13, sy + 0.0175, Z0 + 0.12, PI / 2, i % 2 === 1)
    for (let i = 0; i < 3; i++) rolledTowel(sm, g, 0.445 + i * 0.13, sy + 0.12, Z0 + 0.12, PI / 2, i % 2 === 0)
    const bb = at(g, 1.6, sy + 0.0175, Z0 + 0.12, 0)
    for (let i = 0; i < 3; i++) product(sm, labels, bb, i === 1 ? 'mask' : 'backbar', (i - 1) * 0.11, 0, 0, 0)
    const pr = RANGE.find((q) => q.key === 'backbar')!
    info(s, bb, { title: pr.name, kind: 'Backwash products', body: pr.body, specs: [pr.size, ...pr.specs, rupees(pr.price)], inspect: () => { const p = new Group(); product(sm, labels, p, 'backbar', 0, 0, 0); return p }, action: { label: 'Add to visit', run: () => { visit.products.push({ name: `${pr.name} ${pr.size}`, price: pr.price }); return `Added ${pr.name} (${rupees(pr.price)}). Pay at the card terminal.` } } }, 0.008)
  }

  /* ---------- the shopfront on z = −9.3, the doors at x 0.9 … 2.7 ---------- */
  {
    const glassTop = Y + e.glass
    const frame = sm.goldBrushed
    box(s, 0, 3.6, Y + e.ceiling, e.soffit, ZF - 0.075, ZF + 0.075, e.m.wallPaint)
    mbox(g, 3.6, e.ceiling - e.glass, 0.12, sm.plaster, 1.8, (glassTop + Y + e.ceiling) / 2, ZF + 0.06)
    const name = sm.canvas(1024, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#c8a26a'
      cx.textAlign = 'center'
      cx.font = `500 ${h * 0.58}px "Cormorant Garamond", Georgia, serif`
      cx.fillText('A U R E L L E', w / 2, h * 0.62)
      cx.font = `400 ${h * 0.15}px "Manrope Variable", Arial, sans-serif`
      cx.fillText('H A I R   ·   B E A U T Y   ·   S A L O N', w / 2, h * 0.9)
    })
    const nm = sm.std({ map: name, emissiveMap: name, emissive: '#ffd9a8', emissiveIntensity: 0.35, transparent: true, alphaTest: 0.3, metalness: 0.7, roughness: 0.3 }, 1.0)
    glows.push(nm)
    decal(g, nm, 1.9, 0.475, 1.8, (glassTop + Y + e.ceiling) / 2, ZF + 0.121)
    k.box(g, 3.5, 0.006, 0.01, led, 1.8, glassTop + 0.012, ZF + 0.12, false)
    // Cream pilasters, slim gold frames, the glass either side, the transom over the doors.
    for (const [a, b] of [[0, 0.12], [3.48, 3.6]] as const) k.box(g, b - a, e.glass, 0.16, sm.cream, (a + b) / 2, Y + e.glass / 2, ZF)
    for (const xx of [0.14, DX0 - 0.02, DX1 + 0.02, 3.46]) box(s, xx - 0.02, xx + 0.02, Y, glassTop, ZF - 0.03, ZF + 0.03, frame)
    box(s, 0.12, 3.48, glassTop - 0.05, glassTop, ZF - 0.035, ZF + 0.035, frame)
    box(s, DX0, DX1, Y + 2.68, Y + 2.73, ZF - 0.035, ZF + 0.035, frame)
    pane(s, g, 0.16, ZF, DX0 - 0.04, ZF, Y + 0.04, glassTop - 0.05)
    pane(s, g, DX1 + 0.04, ZF, 3.44, ZF, Y + 0.04, glassTop - 0.05)
    pane(s, g, DX0 + 0.01, ZF, DX1 - 0.01, ZF, Y + 2.73, glassTop - 0.05)
    const left = at(g, DX0, Y, ZF - 0.06, 0)
    swingLeaf(s, left, 'salon_l', 0.88, 2.64, frame, PI - 0.06, true)
    const right = at(g, DX1, Y, ZF - 0.06, PI)
    swingLeaf(s, right, 'salon_r', 0.88, 2.64, frame, -(PI - 0.06), true)
    k.box(g, DX1 - DX0, 0.008, 0.22, sm.goldBrushed, (DX0 + DX1) / 2, Y + 0.004, ZF, false)
    e.shade.foot(0, ZF + 0.08, 3.6, ZF + 0.08, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  for (const m2 of glows) display.glows.push(m2)
  lamp(s, 2.3, Y + 2.85, -12.3, 8, 7, '#ffe6cf')
  lamp(s, 1.2, Y + 2.85, -10.6, 6.5, 6.5, '#ffe6cf')
  lamp(s, 1.2, Y + 2.85, -14.6, 6.5, 6.5, '#ffe6cf')
  // A grazing light high over the relief, so the light runs down the strands.
  lamp(s, X1 - 0.35, Y + 3.0, -12.2, 2.4, 3.2, '#ffd9b8')
  {
    const sw = new Group()
    sw.position.set(X0 + 0.012, Y + 1.2, -9.55)
    sw.rotation.y = PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'salon', ['switch', 'switch'], { plate: sm.gold, rocker: sm.gold, dark: sm.black, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_salon_0') o.userData.label = 'Salon lights'
      if (o.name === 'switch_salon_1') o.userData.label = 'Mirror lights, niches & screens'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
