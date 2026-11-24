import {
  CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, Shape, SRGBColorSpace, TorusGeometry, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info } from './cafe'
import { bangles, box as jbox, brilliant, earrings, jewelMaterials, necklaceOnBust, ring, tray, type EarKind, type NecklaceKind, type RingKind } from './jewelGoods'
import { at, box, flat, lamp, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf } from './kit'

/*
 * SHARA Jewelry, unit 2-07: a jewellery showroom at the corner of the second floor's rear gallery
 * and east spine, 4.1 m wide and 6.6 m deep. Built from the reference, seen from the door:
 *
 *   ahead     the U of counters: fluted cream fronts, a light line at their foot, white tops with
 *             glass vitrines of rings, earrings, bangles and bracelets on velvet; at its head the
 *             backlit panel with the diamond and SHARA · JEWELRY; behind it three lit arched niches
 *             of black velvet busts wearing the necklaces
 *   right     arched openings along the glass to the spine, glass shelves of necklaces across them
 *             over cream cabinets (mirrored from the reference so the arches stand at the glass)
 *   left      full-height lit cream cubbies of black velvet boxes, open, each with its piece, over
 *             cupboards
 *   above     a cream ceiling with a lit coffer and downlights, the double gold ring chandelier
 *   below     polished cream marble (the reference's small trees are left out: in a 4.1 m room they
 *             would close the advisors' lane behind the counters)
 *
 * Every piece has a card (metal and purity, stones, weight, size, price, a model to turn) and is
 * added to the tray to try or buy at the counter; the boxes' lids close and open, the vitrines'
 * doors slide on the staff side, the cupboards and drawers open; two switches by the door work
 * the showroom lights and the niches, counters and chandelier.
 */

const XL = 3.675
const XR = 7.8
const ZB = -15.925
const ZF = -9.3
const H = 3.5
const SERIF = '"Cormorant Garamond", Didot, Georgia, serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- the collection ---------- */

interface Piece { name: string; cat: string; metal: string; stones: string; weight: string; price: number; note: string; sizes?: string[] }
const N: Record<NecklaceKind, Piece> = {
  riviera: { name: 'Rivière Diamond Necklace', cat: 'Necklaces · Diamond', metal: '18K white gold', stones: '41 round brilliants, 7.2 ct, VS1 · F–G, a pear drop', weight: '24.6 g', price: 890000, note: 'Graduated diamonds rising to a pear drop at the centre, each in its own collet.' },
  temple: { name: 'Lakshmi Temple Necklace', cat: 'Necklaces · Temple', metal: '22K yellow gold, BIS hallmarked', stones: 'Rubies', weight: '64.2 g', price: 495000, note: 'A south Indian temple necklace of gold coins round a pendant of the goddess Lakshmi, ruby at its heart.' },
  polki: { name: 'Polki Kundan Choker', cat: 'Necklaces · Bridal', metal: '22K yellow gold', stones: 'Uncut polki diamonds, emerald drops', weight: '52.8 g', price: 640000, note: 'A bridal choker of uncut diamonds set in kundan, emerald drops beneath.' },
  solitaire: { name: 'Solitaire Pendant', cat: 'Pendants · Diamond', metal: '18K yellow gold, 18" chain', stones: '1.00 ct round brilliant, VVS2 · F', weight: '3.1 g', price: 285000, note: 'A single brilliant on a fine chain: the pendant to wear every day.' },
  layered: { name: 'Layered Gold Chains', cat: 'Necklaces · Gold', metal: '22K yellow gold', stones: '—', weight: '38.4 g', price: 295000, note: 'Three chains in graduated lengths with a coin at the longest.' },
  pearl: { name: 'South Sea Pearl Strand', cat: 'Necklaces · Pearl', metal: '18K gold clasp', stones: '35 South Sea pearls, 9–10 mm', weight: '—', price: 360000, note: 'A strand of lustrous South Sea pearls, hand-knotted.' },
}
const RG: Record<RingKind, Piece> = {
  sol: { name: 'Solitaire Engagement Ring', cat: 'Rings · Bridal', metal: 'Platinum PT950', stones: '1.20 ct round brilliant, VVS1 · E, GIA', weight: '4.2 g', price: 620000, note: 'A brilliant held high on four claws over a slender platinum band.', sizes: ['10', '11', '12', '13', '14', '15', '16'] },
  halo: { name: 'Halo Diamond Ring', cat: 'Rings · Diamond', metal: '18K rose gold', stones: '0.50 ct centre, 0.24 ct halo', weight: '3.6 g', price: 240000, note: 'A ring of small diamonds round the centre stone.', sizes: ['10', '11', '12', '13', '14', '15'] },
  emerald: { name: 'Emerald Cocktail Ring', cat: 'Rings · Coloured stones', metal: '18K yellow gold', stones: '2.1 ct Colombian emerald, diamond surround', weight: '6.4 g', price: 310000, note: 'An emerald-cut emerald in a surround of diamonds.', sizes: ['12', '13', '14', '15', '16'] },
  band: { name: 'Classic Gold Band', cat: 'Rings · Gold', metal: '22K yellow gold', stones: '—', weight: '5.0 g', price: 68000, note: 'A comfort-fit court band, polished.', sizes: ['14', '16', '18', '20', '22', '24'] },
}
const EA: Record<EarKind, Piece> = {
  jhumka: { name: 'Gold Jhumkas', cat: 'Earrings · Traditional', metal: '22K yellow gold', stones: '—', weight: '18.2 g', price: 145000, note: 'Bell-shaped jhumkas with a fringe of gold beads.' },
  studs: { name: 'Diamond Studs', cat: 'Earrings · Diamond', metal: '18K white gold', stones: '1.00 ct total, round brilliants', weight: '1.8 g', price: 195000, note: 'Four-claw studs, a matched pair.' },
  drops: { name: 'Ruby Drop Earrings', cat: 'Earrings · Coloured stones', metal: '18K yellow gold', stones: 'Burmese rubies, diamonds', weight: '5.6 g', price: 165000, note: 'Pear-shaped rubies hung from diamond studs.' },
}
const BG: Record<'pair' | 'kada' | 'tennis', Piece> = {
  pair: { name: 'Pair of Gold Bangles', cat: 'Bangles · Gold', metal: '22K yellow gold', stones: '—', weight: '42.0 g', price: 230000, note: 'Two polished bangles, worn together.', sizes: ['2.4', '2.6', '2.8'] },
  kada: { name: 'Diamond Kada', cat: 'Bangles · Diamond', metal: '18K yellow gold', stones: '2.6 ct round brilliants', weight: '28.5 g', price: 480000, note: 'A broad kada set with a row of diamonds.', sizes: ['2.4', '2.6', '2.8'] },
  tennis: { name: 'Diamond Tennis Bracelet', cat: 'Bracelets · Diamond', metal: '18K white gold', stones: '40 round brilliants, 5.0 ct', weight: '12.8 g', price: 560000, note: 'A line of diamonds, each in its own setting, a hidden clasp.', sizes: ['6.5"', '7"', '7.5"'] },
}

const tray2: { name: string; size: string; price: number }[] = []

/* ---------- finishes ---------- */

const creamMarble: Paint = (g, w, h) => {
  g.fillStyle = '#efe6d6'
  g.fillRect(0, 0, w, h)
  const r = rng(2077)
  g.filter = 'blur(16px)'
  for (let i = 0; i < 40; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,250,240,.35)' : 'rgba(200,180,150,.1)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 60 + r() * 200, 20 + r() * 60, r() * 3, 0, 7)
    g.fill()
  }
  g.filter = 'blur(1.2px)'
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = `rgba(${170 + r() * 30},${150 + r() * 20},${120 + r() * 20},.35)`
    g.lineWidth = 1 + r() * 2
    g.beginPath()
    let x = -20
    let y = r() * h
    g.moveTo(x, y)
    for (let j = 0; j < 30; j++) {
      x += 15 + r() * 30
      y += (r() - 0.45) * 30
      g.lineTo(x, y)
    }
    g.stroke()
  }
  g.filter = 'none'
  g.strokeStyle = 'rgba(190,175,150,.35)'
  g.lineWidth = 1
  g.strokeRect(0, 0, w, h)
}

/** An arch: a rectangle w wide rising to `spring`, a semicircle over it. */
function archPath(p: Shape | Path, w: number, spring: number, y0 = 0) {
  p.moveTo(-w / 2, y0)
  p.lineTo(w / 2, y0)
  p.lineTo(w / 2, spring)
  p.absarc(0, spring, w / 2, 0, PI, false)
  p.lineTo(-w / 2, y0)
}

export function buildSharaStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const M = jewelMaterials(e)
  const soffit = e.soffit
  const place = `Floor 2 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const display = circuit()
  const glow = <T extends MeshStandardMaterial>(m: T) => {
    const n = m.clone() as T
    n.userData.interior = true
    display.glows.push(n)
    return n
  }
  const spot = onCircuit(s, lux.led as MeshStandardMaterial)
  const tex = (paint: Paint, size: number, mx: number) => {
    const t = k.tex.painted(size, size, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / mx)
    t.anisotropy = 8
    return t
  }
  const W = {
    floor: M.std({ map: tex(creamMarble, 1024, 1.2), roughness: 0.07 }, 1.0),
    cream: M.std({ color: '#f1e9dc', roughness: 0.6, emissive: '#3a3328', emissiveIntensity: 0.18 }, 0.12),
    creamGloss: M.std({ color: '#f4ede1', roughness: 0.28 }, 0.4),
    white: M.std({ color: '#fbf8f2', roughness: 0.2 }, 0.5),
    niche: M.std({ color: '#f6ecda', emissive: '#ffe3b8', emissiveIntensity: 0.45, roughness: 0.6 }, 0.05),
    led: M.std({ color: '#fff4e0', emissive: '#ffdcaa', emissiveIntensity: 2.0, roughness: 0.4 }, 0),
    gold: M.std({ color: '#d4b06a', metalness: 1, roughness: 0.25 }, 1.2),
    glass: M.phys({ color: '#f3f7f6', roughness: 0.02, transparent: true, opacity: 0.14, depthWrite: false, clearcoat: 1 }, 1.6),
    ceiling: M.std({ color: '#f6f0e5', roughness: 0.9, emissive: '#4a4236', emissiveIntensity: 0.22 }, 0.03),
  }
  const led = glow(W.led)
  const niche = glow(W.niche)

  /* ---------- cards ---------- */
  const card = (pc: Piece, model: (p: Object3D) => void): Omit<EquipmentInfo, 'place'> => ({
    title: pc.name,
    kind: `SHARA · ${pc.cat}`,
    body: `${pc.note} Drag to turn it, scroll to look closer at the setting.`,
    specs: [`Metal: ${pc.metal}`, `Stones: ${pc.stones}`, `Weight: ${pc.weight}`, 'Certified, with a lifetime exchange', rupees(pc.price)],
    inspect: () => { const q = new Group(); model(q); q.scale.setScalar(4); return q },
    choices: { label: pc.sizes ? 'Size' : 'Choose', options: pc.sizes ?? ['Try it on', 'Reserve it'] },
    action: {
      label: 'Add to tray',
      run: (q) => {
        tray2.push({ name: pc.name, size: q ?? '', price: pc.price })
        return `${pc.name}${q && pc.sizes ? `, size ${q}` : ''} is on your tray. An advisor will bring it to the counter${q === 'Try it on' ? ' for you to try' : ''}.`
      },
    },
  })
  const put = (par: Object3D, x: number, y: number, z: number, yaw: number, pc: Piece, model: (p: Object3D) => void, pad = 0.003) => {
    const h = at(par, x, y, z, yaw)
    model(h)
    info(s, h, card(pc, model), pad)
    return h
  }
  const NK = Object.keys(N) as NecklaceKind[]

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, clipped(e, u.rects[0]), Y + 0.006, W.floor, false, [], 'shara_floor')
  box(s, XL, XL + 0.01, Y, Y + H, ZB, ZF, W.cream)
  box(s, XL, XR, Y, Y + H, ZB, ZB + 0.01, W.cream)
  for (const [x0, z0, x1, z1] of [[XL + 0.01, ZB, XL + 0.01, ZF], [XL, ZB + 0.01, XR, ZB + 0.01]] as const) e.shade.foot(x0, z0, x1, z1, Y + 0.01, 0.2, 0.2)
  {
    const c0 = 4.45
    const c1 = 7.1
    const cz0 = -15.1
    const cz1 = -10.3
    flat(g, rect(XL, XR, ZB, ZF), Y + H, W.ceiling, true, [rect(c0, c1, cz0, cz1)], 'shara_ceiling')
    flat(g, rect(c0, c1, cz0, cz1), Y + H + 0.22, W.ceiling, true, [], 'shara_coffer')
    for (const [x0, x1, z0, z1] of [[c0, c1, cz0 - 0.01, cz0], [c0, c1, cz1, cz1 + 0.01], [c0 - 0.01, c0, cz0, cz1], [c1, c1 + 0.01, cz0, cz1]] as const) box(s, x0, x1, Y + H, Y + H + 0.22, z0, z1, W.ceiling, false)
    for (const [x0, x1, z0, z1] of [[c0 + 0.03, c1 - 0.03, cz0 + 0.02, cz0 + 0.035], [c0 + 0.03, c1 - 0.03, cz1 - 0.035, cz1 - 0.02], [c0 + 0.02, c0 + 0.035, cz0 + 0.03, cz1 - 0.03], [c1 - 0.035, c1 - 0.02, cz0 + 0.03, cz1 - 0.03]] as const) box(s, x0, x1, Y + H + 0.005, Y + H + 0.012, z0, z1, led, false)
    // A gold line round the coffer's lip, and the downlights.
    for (const [x0, x1, z0, z1] of [[c0 - 0.04, c1 + 0.04, cz0 - 0.04, cz0 - 0.03], [c0 - 0.04, c1 + 0.04, cz1 + 0.03, cz1 + 0.04], [c0 - 0.04, c0 - 0.03, cz0 - 0.04, cz1 + 0.04], [c1 + 0.03, c1 + 0.04, cz0 - 0.04, cz1 + 0.04]] as const) box(s, x0, x1, Y + H - 0.004, Y + H, z0, z1, W.gold, false)
    const dl = (x: number, z: number, yy: number) => {
      k.cyl(g, 0.04, 0.04, 0.008, W.cream, x, yy - 0.004, z, 20)
      k.cyl(g, 0.026, 0.026, 0.004, spot, x, yy - 0.009, z, 20)
    }
    for (let z = -15.5; z <= -9.7; z += 0.85) {
      dl(4.15, z, Y + H)
      dl(7.35, z, Y + H)
    }
    for (let z = -14.6; z <= -10.8; z += 0.95) for (const x of [5.1, 6.45]) dl(x, z, Y + H + 0.22)
  }

  /* ---------- the back wall: three lit arched niches of busts ---------- */
  {
    const nd = 0.36
    const niches: [number, number, number][] = [[4.6, 0.72, 2.25], [5.775, 1.42, 2.55], [6.95, 0.72, 2.25]]
    // The wall's face: cream, the arches cut through it into the lit recesses behind.
    const face = new Shape()
    face.moveTo(XL + 0.01, 0)
    face.lineTo(XR, 0)
    face.lineTo(XR, H)
    face.lineTo(XL + 0.01, H)
    face.closePath()
    for (const [cx, w, sp] of niches) {
      const hole = new Path()
      archPath(hole, w, sp, 0.35)
      const hp = new Path()
      const pts = hole.getPoints(32).map((v) => v.clone().setX(v.x + cx))
      hp.setFromPoints(pts)
      face.holes.push(hp)
    }
    mesh(g, new ExtrudeGeometry(face, { depth: nd, bevelEnabled: false, curveSegments: 32 }), W.cream, 0, Y, ZB + 0.01)
    niches.forEach(([cx, w, sp], ni) => {
      // The lit back, a gold line round the arch, glass shelves of busts.
      k.box(g, w, sp + w / 2 - 0.35, 0.01, niche, cx, Y + 0.35 + (sp + w / 2 - 0.35) / 2, ZB + 0.016, false)
      const ring = mesh(g, new TorusGeometry(w / 2 + 0.008, 0.006, 6, 40, PI), W.gold, cx, Y + sp, ZB + 0.01 + nd + 0.004, false)
      void ring
      for (const sx of [-1, 1]) k.box(g, 0.012, sp - 0.35, 0.012, W.gold, cx + sx * (w / 2 + 0.008), Y + (sp + 0.35) / 2, ZB + 0.01 + nd + 0.004, false)
      const shelves = [0.37, 0.8, 1.23, 1.66, 2.09].filter((yy) => yy < sp + 0.1)
      shelves.forEach((yy, si) => {
        if (si) {
          k.box(g, w - 0.02, 0.012, nd - 0.04, W.creamGloss, cx, Y + yy, ZB + 0.01 + nd / 2, false)
          k.box(g, w - 0.06, 0.004, 0.008, led, cx, Y + yy - 0.012, ZB + nd - 0.03, false)
        }
        const count = w > 1 ? 5 : 2
        for (let i = 0; i < count; i++) {
          const kind = NK[(ni * 3 + si + i) % NK.length]
          const x = cx - w / 2 + (w / count) * (i + 0.5)
          put(g, x, Y + yy + 0.006, ZB + 0.01 + nd / 2 + 0.02, 0, N[kind], (p) => necklaceOnBust(M, p, kind), 0.004).scale.setScalar(w > 1 ? 1 : 0.95)
        }
      })
    })
    info(s, g.children[g.children.length - 1], { title: 'The Niches', kind: 'SHARA · Necklaces', body: 'Three lit arched niches of black velvet busts wearing the house\'s necklaces: tap any for its details.', specs: ['Diamond, temple, polki, pearl and gold'] }, 0)
  }

  /* ---------- the east side: arched openings at the glass, glass shelves of necklaces ---------- */
  {
    const fx = XR - 0.34
    const bays = 4
    const z0 = -15.0
    const z1 = -9.75
    const bw = (z1 - z0) / bays
    const ow = bw - 0.16
    const spring = 2.35
    // The arched frame: a cream screen standing inside the glass, its arches open to the spine.
    const face = new Shape()
    face.moveTo(z0 - 0.15, 0)
    face.lineTo(z1, 0)
    face.lineTo(z1, H)
    face.lineTo(z0 - 0.15, H)
    face.closePath()
    for (let b = 0; b < bays; b++) {
      const cz = z0 + bw * (b + 0.5)
      const hp = new Path()
      const tmp = new Path()
      archPath(tmp, ow, spring, 0.02)
      hp.setFromPoints(tmp.getPoints(32).map((v) => v.clone().setX(v.x + cz)))
      face.holes.push(hp)
    }
    const fr = mesh(g, new ExtrudeGeometry(face, { depth: 0.08, bevelEnabled: false, curveSegments: 32 }), W.cream, fx, Y, 0)
    fr.rotation.y = -PI / 2
    fr.position.set(fx + 0.08, Y, 0)
    for (let b = 0; b < bays; b++) {
      const cz = z0 + bw * (b + 0.5)
      // The cabinet under the arch: two drawers.
      const cb = at(g, fx + 0.15, Y, cz, -PI / 2)
      k.box(cb, ow + 0.1, 0.84, 0.3, W.cream, 0, 0.42, 0)
      k.box(cb, ow + 0.12, 0.03, 0.32, W.white, 0, 0.855, 0)
      for (let j = 0; j < 2; j++) {
        const dr = new Group()
        dr.name = `drawer_shara_east_${b}_${j}`
        dr.userData.label = 'Drawer'
        dr.userData.slide = [0, 0, 0.25]
        dr.position.set(0, 0.62 - j * 0.32, 0.152)
        cb.add(dr)
        k.box(dr, ow + 0.06, 0.28, 0.02, W.creamGloss, 0, 0, 0).userData.front = true
        k.box(dr, 0.1, 0.01, 0.012, W.gold, 0, 0.08, 0.014)
        const c = new Group()
        c.name = 'contents'
        dr.add(c)
        tray(M, c, ow, 0.24).position.set(0, -0.12, -0.14)
      }
      // Glass shelves across the arch, necklaces on them.
      for (const [si, yy] of [[0, 0.87], [1, 1.32], [2, 1.77], [3, 2.22]] as const) {
        if (si) k.box(g, 0.22, 0.012, ow, W.glass, fx + 0.17, Y + yy, cz, false)
        if (si) k.box(g, 0.008, 0.004, ow - 0.04, led, fx + 0.06, Y + yy - 0.01, cz, false)
        for (let i = 0; i < 2; i++) {
          const kind = NK[(b * 2 + si + i + 1) % NK.length]
          put(g, fx + 0.17, Y + yy + 0.006, cz - ow / 4 + (i * ow) / 2, -PI / 2, N[kind], (p) => necklaceOnBust(M, p, kind), 0.004).scale.setScalar(0.9)
        }
      }
      const gl = mesh(g, new TorusGeometry(ow / 2 + 0.006, 0.005, 6, 40, PI), W.gold, fx, Y + spring, cz, false)
      gl.rotation.y = PI / 2
    }
    info(s, fr, { title: 'Arched Windows', kind: 'SHARA · Necklaces', body: 'Arched openings along the glass to the spine, glass shelves of necklaces in each, cabinets of drawers beneath.', specs: ['Lit from the ceiling and each shelf'] }, 0)
  }

  /* ---------- the west wall: lit cream cubbies of open boxes ---------- */
  {
    const dx = XL + 0.01
    const dep = 0.38
    const z0 = -15.55
    const z1 = -9.75
    const cols = 7
    const cw = (z1 - z0) / cols
    const rows = [0.95, 1.38, 1.81, 2.24, 2.67]
    const sh = at(g, dx, Y, (z0 + z1) / 2, PI / 2)
    const L = z1 - z0
    k.box(sh, L, 3.1, 0.02, niche, 0, 1.55, 0.01, false)
    for (let c = 0; c <= cols; c++) k.box(sh, 0.035, 3.1, dep, W.cream, -L / 2 + c * cw, 1.55, dep / 2)
    k.box(sh, L + 0.04, 0.4, dep + 0.02, W.cream, 0, 3.3, dep / 2)
    k.box(sh, L, 0.03, dep + 0.02, W.white, 0, 0.88, dep / 2 + 0.01)
    for (const yy of rows) {
      k.box(sh, L, 0.025, dep, W.cream, 0, yy + 0.38, dep / 2)
      k.box(sh, L - 0.04, 0.004, 0.008, led, 0, yy + 0.36, dep - 0.04, false)
    }
    // The cupboards under them.
    for (let c = 0; c < cols; c++) {
      const d = new Group()
      d.name = `door_shara_cup_${c}`
      d.userData.label = 'Cupboard door'
      d.userData.openAngle = 1.5
      d.position.set(-L / 2 + c * cw + 0.02, 0.05, dep + 0.002)
      sh.add(d)
      k.box(d, cw - 0.04, 0.8, 0.02, W.creamGloss, (cw - 0.04) / 2, 0.4, 0).userData.front = true
      k.box(d, 0.012, 0.16, 0.012, W.gold, cw - 0.08, 0.5, 0.016)
    }
    const items: [string, (p: Object3D) => void, Piece][] = [
      ['ring', (p) => ring(M, p, 'sol'), RG.sol], ['ring', (p) => ring(M, p, 'halo'), RG.halo], ['ring', (p) => ring(M, p, 'emerald'), RG.emerald], ['ring', (p) => ring(M, p, 'band'), RG.band],
      ['ear', (p) => earrings(M, p, 'jhumka'), EA.jhumka], ['ear', (p) => earrings(M, p, 'studs'), EA.studs], ['ear', (p) => earrings(M, p, 'drops'), EA.drops],
      ['bangle', (p) => bangles(M, p, 'pair'), BG.pair], ['bangle', (p) => bangles(M, p, 'kada'), BG.kada], ['bangle', (p) => bangles(M, p, 'tennis'), BG.tennis],
    ]
    let id = 0
    rows.forEach((yy, r) =>
      Array.from({ length: cols }).forEach((_, c) => {
        const [kind, model, pc] = items[(r * cols + c) % items.length]
        const bw2 = kind === 'bangle' ? 0.16 : 0.1
        const holder = at(sh, -L / 2 + c * cw + cw / 2, yy + 0.003, dep / 2 + 0.02, 0)
        jbox(M, holder, bw2, 0.1, `b${id++}`)
        const piece = at(holder, 0, 0.038, 0.005, 0)
        if (kind === 'bangle') piece.scale.setScalar(0.9)
        model(piece)
        info(s, holder, card(pc, model), 0.004)
      }),
    )
    info(s, sh.children[0], { title: 'Collection Wall', kind: 'SHARA · Rings, earrings, bangles', body: 'Lit cream cubbies of black velvet boxes, each open on a piece: tap a box for its card, tap its lid to close it.', specs: ['Cupboards of stock below'] }, 0)
  }

  /* ---------- the U of counters ---------- */
  {
    const XA0 = 4.6
    const XA1 = 5.12
    const XB0 = 6.43
    const XB1 = 6.95
    const ZK0 = -14.78
    const ZK1 = -14.26
    const ZE = -11.25
    const BH = 0.78
    const TOP = BH + 0.03
    const VH = 0.2
    /** A counter run: base, toe light, white top, glass vitrine; flutes on its customer faces. */
    const run = (x0: number, x1: number, z0: number, z1: number, faces: ('n' | 's' | 'e' | 'w')[], id: string) => {
      const cx = (x0 + x1) / 2
      const cz = (z0 + z1) / 2
      const w = x1 - x0
      const d = z1 - z0
      k.box(g, w - 0.08, 0.08, d - 0.08, M.velvet, cx, Y + 0.04, cz)
      k.box(g, w, BH - 0.08, d, W.cream, cx, Y + 0.08 + (BH - 0.08) / 2, cz)
      k.box(g, w + 0.03, 0.03, d + 0.03, W.white, cx, Y + BH + 0.015, cz)
      // The vitrine.
      k.box(g, w - 0.03, 0.008, d - 0.03, W.glass, cx, Y + TOP + VH, cz, false)
      for (const [fx, fz, fw, fd] of [[cx, z0 + 0.015, w - 0.03, 0.006], [cx, z1 - 0.015, w - 0.03, 0.006], [x0 + 0.015, cz, 0.006, d - 0.03], [x1 - 0.015, cz, 0.006, d - 0.03]] as const) k.box(g, fw, VH, fd, W.glass, fx, Y + TOP + VH / 2, fz, false)
      for (const [fx, fz] of [[x0 + 0.015, z0 + 0.015], [x1 - 0.015, z0 + 0.015], [x0 + 0.015, z1 - 0.015], [x1 - 0.015, z1 - 0.015]]) k.box(g, 0.012, VH, 0.012, W.gold, fx, Y + TOP + VH / 2, fz, false)
      k.box(g, w - 0.06, 0.012, d - 0.06, M.velvetCream, cx, Y + TOP + 0.006, cz, false)
      const ribs = (along: 'x' | 'z', from: number, to: number, at2: number, out: number) => {
        for (let v = from + 0.03; v < to - 0.02; v += 0.04) {
          const rb = mesh(g, new CylinderGeometry(0.013, 0.013, BH - 0.1, 8, 1, false, 0, PI), W.cream, along === 'x' ? v : at2, Y + 0.08 + (BH - 0.1) / 2, along === 'x' ? at2 : v, false)
          rb.rotation.y = out
        }
      }
      for (const f of faces) {
        if (f === 'n') { ribs('x', x0, x1, z1, -PI / 2); k.box(g, w - 0.08, 0.006, 0.01, led, cx, Y + 0.075, z1 - 0.035, false) }
        if (f === 's') { ribs('x', x0, x1, z0, PI / 2); k.box(g, w - 0.08, 0.006, 0.01, led, cx, Y + 0.075, z0 + 0.035, false) }
        if (f === 'e') { ribs('z', z0, z1, x1, 0); k.box(g, 0.01, 0.006, d - 0.08, led, x1 - 0.035, Y + 0.075, cz, false) }
        if (f === 'w') { ribs('z', z0, z1, x0, PI); k.box(g, 0.01, 0.006, d - 0.08, led, x0 + 0.035, Y + 0.075, cz, false) }
      }
      e.shade.rect(cx, Y + 0.012, cz, w + 0.04, d + 0.04, 0, 0.22)
      // The vitrine's sliding doors on the staff side.
      const staff = faces.includes('e') ? 'w' : faces.includes('w') ? 'e' : 's'
      const dd = new Group()
      dd.name = `drawer_shara_vit_${id}`
      dd.userData.label = 'Vitrine door'
      const along = staff === 's' ? 'x' : 'z'
      dd.userData.slide = along === 'x' ? [w * 0.35, 0, 0] : [0, 0, d * 0.35]
      dd.position.set(staff === 'e' ? x1 - 0.008 : staff === 'w' ? x0 + 0.008 : cx, Y + TOP + VH / 2, staff === 's' ? z0 + 0.008 : cz)
      g.add(dd)
      k.box(dd, along === 'x' ? w * 0.45 : 0.005, VH - 0.01, along === 'x' ? 0.005 : d * 0.45, W.glass, 0, 0, 0, false).userData.front = true
    }
    run(XA0, XA1, ZK1, ZE, ['e'], 'w')
    run(XB0, XB1, ZK1, ZE, ['w'], 'e')
    run(XA0, XB1, ZK0, ZK1, ['n'], 'back')
    // Rounded ends on the arms, towards the door.
    for (const [xa, xb] of [[XA0, XA1], [XB0, XB1]]) {
      const cx = (xa + xb) / 2
      const r = (xb - xa) / 2
      const cap = mesh(g, new CylinderGeometry(r, r, BH - 0.08, 32, 1, false, -PI / 2, PI), W.cream, cx, Y + 0.08 + (BH - 0.08) / 2, ZE)
      void cap
      mesh(g, new CylinderGeometry(r + 0.015, r + 0.015, 0.03, 32, 1, false, -PI / 2, PI), W.white, cx, Y + BH + 0.015, ZE)
      for (let a = -PI / 2 + 0.1; a < PI / 2; a += 0.12) {
        const rb = mesh(g, new CylinderGeometry(0.013, 0.013, BH - 0.1, 8, 1, false, 0, PI), W.cream, cx + Math.sin(a) * r, Y + 0.08 + (BH - 0.1) / 2, ZE + Math.cos(a) * r, false)
        rb.rotation.y = a - PI / 2
      }
      const lt = mesh(g, new TorusGeometry(r - 0.035, 0.004, 4, 24, PI), led, cx, Y + 0.075, ZE, false)
      lt.rotation.x = PI / 2
      }
    // The backlit name panel at the head of the U.
    const pt = (() => {
      const c = document.createElement('canvas')
      c.width = 512
      c.height = 384
      const g2 = c.getContext('2d')!
      g2.fillStyle = '#fbf3e4'
      g2.fillRect(0, 0, 512, 384)
      g2.strokeStyle = '#c9a35e'
      g2.lineWidth = 5
      g2.strokeRect(14, 14, 484, 356)
      // The diamond.
      g2.lineWidth = 4
      g2.beginPath()
      g2.moveTo(220, 100)
      g2.lineTo(292, 100)
      g2.lineTo(316, 124)
      g2.lineTo(256, 186)
      g2.lineTo(196, 124)
      g2.closePath()
      g2.moveTo(196, 124)
      g2.lineTo(316, 124)
      g2.moveTo(238, 100)
      g2.lineTo(226, 124)
      g2.lineTo(256, 186)
      g2.lineTo(286, 124)
      g2.lineTo(274, 100)
      g2.stroke()
      g2.fillStyle = '#b8955a'
      g2.textAlign = 'center'
      g2.font = `600 86px ${SERIF}`
      ;(g2 as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '10px'
      g2.fillText('SHARA', 262, 278)
      g2.font = `italic 500 30px ${SERIF}`
      ;(g2 as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '2px'
      g2.fillText('Jewelry', 256, 326)
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      return t
    })()
    const pm = glow(M.std({ map: pt, emissive: '#ffffff', emissiveMap: pt, emissiveIntensity: 0.55, roughness: 0.5 }, 0.1))
    const panel = mesh(g, new PlaneGeometry(1.15, 0.62), pm, 5.775, Y + 0.44, ZK1 + 0.016, false)
    k.box(g, 1.2, 0.67, 0.01, W.gold, 5.775, Y + 0.44, ZK1 + 0.006, false)
    info(s, panel, { title: 'SHARA Jewelry', kind: 'Fine jewellery', body: 'Gold, diamond and bridal jewellery, BIS hallmarked and certified, with a lifetime exchange.', specs: ['Custom bridal sets to order', 'Free cleaning and polishing'] }, 0.02)
    // In the vitrines: velvet trays of rings, earrings, bangles and bracelets.
    const fillArm = (x: number, yaw: number) => {
      const plan: [(p: Object3D) => void, Piece, number][] = [
        [(p) => ring(M, p, 'sol'), RG.sol, 0.1], [(p) => ring(M, p, 'halo'), RG.halo, 0.1], [(p) => earrings(M, p, 'studs'), EA.studs, 0.1], [(p) => bangles(M, p, 'tennis'), BG.tennis, 0.12],
        [(p) => ring(M, p, 'emerald'), RG.emerald, 0.1], [(p) => earrings(M, p, 'jhumka'), EA.jhumka, 0.1], [(p) => bangles(M, p, 'pair'), BG.pair, 0.14], [(p) => ring(M, p, 'band'), RG.band, 0.1],
        [(p) => earrings(M, p, 'drops'), EA.drops, 0.1], [(p) => bangles(M, p, 'kada'), BG.kada, 0.14], [(p) => ring(M, p, 'sol'), RG.sol, 0.1], [(p) => ring(M, p, 'halo'), RG.halo, 0.1],
      ]
      let z = ZK1 + 0.14
      let i = 0
      while (z < ZE - 0.1 && i < 40) {
        const [model, pc, len] = plan[i % plan.length]
        tray(M, at(g, x, Y + TOP + 0.012, z, 0), 0.34, len + 0.06, i % 2 === 0)
        put(g, x, Y + TOP + 0.028, z, yaw, pc, model)
        z += len + 0.1
        i++
      }
    }
    fillArm((XA0 + XA1) / 2, PI / 2)
    fillArm((XB0 + XB1) / 2, -PI / 2)
    for (let i = 0; i < 6; i++) {
      const x = XA1 + 0.15 + i * 0.21
      const kind: [(p: Object3D) => void, Piece] = ([[(p: Object3D) => ring(M, p, 'sol'), RG.sol], [(p: Object3D) => earrings(M, p, 'drops'), EA.drops], [(p: Object3D) => bangles(M, p, 'kada'), BG.kada]] as [(p: Object3D) => void, Piece][])[i % 3]
      tray(M, at(g, x, Y + TOP + 0.012, (ZK0 + ZK1) / 2, 0), 0.18, 0.32, i % 2 === 1)
      put(g, x, Y + TOP + 0.028, (ZK0 + ZK1) / 2 + 0.03, 0, kind[1], kind[0])
    }
    // Flowers at the head of the U, and the card machine.
    const fv = at(g, 5.25, Y + TOP + VH + 0.008, (ZK0 + ZK1) / 2, 0)
    mesh(fv, new CylinderGeometry(0.05, 0.04, 0.12, 24), W.white, 0, 0.06, 0)
    const fr = rng(5)
    for (let i = 0; i < 14; i++) {
      const a = fr() * PI * 2
      const rr = fr() * 0.08
      const f = at(fv, Math.cos(a) * rr, 0.14 + fr() * 0.06, Math.sin(a) * rr, fr() * 6)
      for (let pp = 0; pp < 7; pp++) {
        const pe = mesh(f, new CylinderGeometry(0.014, 0.012, 0.01, 8), M.std({ color: ['#f6d7dc', '#fbf3ea', '#efc4cf'][i % 3], roughness: 0.7 }, 0.1), Math.cos(pp) * 0.01, (pp % 3) * 0.006, Math.sin(pp) * 0.01, false)
        pe.rotation.set(fr(), fr(), fr())
      }
    }
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = tray2.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Your Tray', kind: 'SHARA · Counter',
        body: tray2.length ? 'Each piece comes certified and hallmarked, in its box with a lifetime exchange; sizing is free.' : 'Your tray is empty: tap any piece to add it, to try on or to buy.',
        specs: tray2.length ? [...tray2.map((l) => `${l.name}${l.size ? ` · ${l.size}` : ''} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. 3% GST)`] : ['Cards, UPI, bank transfer', 'Gold exchange accepted', 'Free resizing'],
        choices: tray2.length ? { label: 'Pay by', options: ['Card', 'UPI', 'Bank transfer', 'Gold exchange + balance'] } : undefined,
        action: tray2.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = tray2.length; tray2.length = 0; return `Thank you: ${n} ${n === 1 ? 'piece' : 'pieces'}, ${rupees(total)} by ${q ?? 'card'}. Your certificates and boxes are being prepared.` } } : undefined,
      }
    }
    const tp = at(g, 6.3, Y + TOP + VH + 0.008, (ZK0 + ZK1) / 2 + 0.05, 0)
    const pb = button(tp, 'pay', 'Card machine', 'See your tray and pay', 0, 0.03, 0, () => show(checkout()), 'shara')
    k.soft(pb, 0.08, 0.03, 0.15, 0.012, M.velvet, 0, 0, 0).rotation.x = 0.25
    mesh(pb, new PlaneGeometry(0.06, 0.05), glow(M.std({ color: '#101010', emissive: '#d4b06a', emissiveIntensity: 0.4, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    info(s, tp, { title: 'Counter', kind: 'SHARA · Billing', body: 'Fluted cream counters with glass vitrines: tap the card machine to see your tray and pay.', specs: ['3% GST on gold jewellery'] }, 0.02)

    // The double ring chandelier over the U.
    const cy = Y + H + 0.22
    const ccz = -12.7
    k.cyl(g, 0.12, 0.12, 0.02, W.gold, 5.775, cy - 0.01, ccz, 32)
    const ledRing = glow(M.std({ color: '#fff6e6', emissive: '#ffe7c0', emissiveIntensity: 1.4, roughness: 0.4 }, 0))
    for (const [r, yy] of [[0.55, Y + 2.72], [0.38, Y + 2.58]] as const) {
      const t = mesh(g, new TorusGeometry(r, 0.022, 10, 96), W.gold, 5.775, yy, ccz, false)
      t.rotation.x = PI / 2
      const l = mesh(g, new TorusGeometry(r, 0.008, 6, 96), ledRing, 5.775, yy - 0.018, ccz, false)
      l.rotation.x = PI / 2
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + (r < 0.5 ? PI / 4 : 0)
        k.cyl(g, 0.0012, 0.0012, cy - yy, W.gold, 5.775 + Math.cos(a) * r, (cy + yy) / 2, ccz + Math.sin(a) * r, 3)
      }
    }
    lamp(s, 5.775, Y + 2.4, ccz, 4.0, 6.0, '#fff1dc')
  }

  /* ---------- the fronts: the door to the gallery (z −9.3), glass to the east spine (x 7.8) ---------- */
  {
    box(s, 3.6, 7.8, Y + e.ceiling, soffit, ZF - 0.075, ZF + 0.075, e.m.wallPaint)
    box(s, XR - 0.075, XR + 0.075, Y + e.ceiling, soffit, -16.0, ZF, e.m.wallPaint)
    const nt = (() => {
      const c = document.createElement('canvas')
      c.width = 1024
      c.height = 192
      const g2 = c.getContext('2d')!
      g2.clearRect(0, 0, 1024, 192)
      g2.fillStyle = '#ffffff'
      g2.textAlign = 'center'
      g2.textBaseline = 'middle'
      g2.font = `600 112px ${SERIF}`
      ;(g2 as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '22px'
      g2.fillText('SHARA', 512, 84)
      g2.font = `600 32px ${SANS}`
      ;(g2 as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '14px'
      g2.fillText('JEWELRY', 512, 164)
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      return t
    })()
    const nm = glow(new MeshStandardMaterial({ color: '#d4b06a', metalness: 0.8, roughness: 0.3, alphaMap: nt, transparent: true, alphaTest: 0.35, emissive: '#d4b06a', emissiveMap: nt, emissiveIntensity: 0.45 }))
    k.box(g, 4.2, e.ceiling - e.glass, 0.12, W.cream, 5.7, Y + (e.glass + e.ceiling) / 2, ZF + 0.02)
    decal(g, nm, 1.7, 0.32, 5.7, Y + (e.glass + e.ceiling) / 2, ZF + 0.082, 0)
    k.box(g, 0.12, e.ceiling - e.glass, 6.7, W.cream, XR + 0.02, Y + (e.glass + e.ceiling) / 2, -12.65)
    decal(g, nm, 1.7, 0.32, XR + 0.082, Y + (e.glass + e.ceiling) / 2, -12.65, PI / 2)
    box(s, 3.6, 7.8, Y + e.glass, Y + H, ZF - 0.07, ZF - 0.02, W.cream)
    box(s, XR - 0.07, XR - 0.02, Y + e.glass, Y + H, -16.0, ZF, W.cream)
    const fr = W.gold
    box(s, 3.6, 7.8, Y + 2.95, Y + 3.0, ZF - 0.03, ZF + 0.03, fr)
    for (const x of [3.65, 4.8, 6.6, 7.75]) box(s, x - 0.02, x + 0.02, Y, Y + 2.95, ZF - 0.03, ZF + 0.03, fr)
    box(s, 4.8, 6.6, Y + 2.62, Y + 2.67, ZF - 0.03, ZF + 0.03, fr)
    pane(s, g, 3.67, ZF, 4.78, ZF, Y + 0.02, Y + 2.95)
    pane(s, g, 6.62, ZF, 7.73, ZF, Y + 0.02, Y + 2.95)
    pane(s, g, 4.8, ZF, 6.6, ZF, Y + 2.67, Y + 2.95)
    swingLeaf(s, at(g, 4.8, Y, ZF, 0), 'shara_l', 0.89, 2.6, fr, PI / 2, true)
    swingLeaf(s, at(g, 6.6, Y, ZF, PI), 'shara_r', 0.89, 2.6, fr, -PI / 2, true)
    box(s, 4.8, 6.6, Y, Y + 0.008, ZF - 0.15, ZF + 0.15, fr, false)
    box(s, XR - 0.03, XR + 0.03, Y + 2.95, Y + 3.0, -16.0, ZF, fr)
    for (let z = -15.95; z < ZF; z += 1.34) box(s, XR - 0.03, XR + 0.03, Y, Y + 2.95, z - 0.02, z + 0.02, fr)
    pane(s, g, XR, -15.93, XR, ZF - 0.04, Y + 0.02, Y + 2.95)
    e.shade.foot(3.6, ZF - 0.06, 7.8, ZF - 0.06, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  lamp(s, 4.4, Y + 3.0, -12.6, 3.0, 5.5, '#fff1dc')
  lamp(s, 7.1, Y + 3.0, -12.6, 3.0, 5.5, '#fff1dc')
  lamp(s, 5.775, Y + 3.0, -15.2, 2.6, 4.5, '#ffe9cc')
  {
    const sw = new Group()
    sw.position.set(XL + 0.012, Y + 1.2, -9.55)
    sw.rotation.y = PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'shara', ['switch', 'switch'], { plate: W.gold, rocker: W.gold, dark: M.velvet, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_shara_0') o.userData.label = 'Showroom lights'
      if (o.name === 'switch_shara_1') o.userData.label = 'Niches, counters & chandelier'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  void brilliant
  return s
}
