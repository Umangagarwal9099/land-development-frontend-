import {
  AdditiveBlending, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Path, Shape, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SphereGeometry, TorusGeometry, type Material, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live, play, tube } from './cafe'
import { blotterCup, bottle, box as carton, chanelMaterials, doubleRing, giftSet, type BottleKind, type CM } from './chanelGoods'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, swingLeaf } from './kit'

/*
 * CHANEL Beauty, unit 2-11: a fragrance boutique on the second floor's front gallery, 6.6 m of
 * frontage and 3.3 m deep. Built from the reference, seen from the door:
 *
 *   back      the beige wall: CHANEL in white over a long lit campaign panel; below it three
 *             rounded, lit bays: "Parfums" (white shelves of the fragrances), the wide centre
 *             window (a mirrored back, glass tiers of bottles, a double ring of brass before it)
 *             and "Body & Bath" (the white bottles of the bath line), each over a brass drawer
 *   left      the cash counter, its front fluted in greige under a white top, the POS on it,
 *             a light line at its foot; the lit glass cabinet behind it; a brass lattice panel
 *             lit from behind
 *   right     the round display: a fluted drum on a brass base under a white top, testers and
 *             blotters, gift sets and white flowers; the double ring of light hung over it; a
 *             second lattice panel
 *   above     greige, crossed by suspended white light bars and a white track of spots
 *   below     polished white Calacatta marble, veined in grey and gold
 *
 * Every bottle, body product, box and gift set has a card (category, notes, sizes, a
 * description, prices, a model to turn) and adds to the bag; spray a tester at the round
 * display to read its scent; pay at the counter. The bays' drawers, the counter's drawers and
 * the cabinet's glass doors open; two switches by the door work the store lights and the bays,
 * panel, ring and lattice lighting.
 */

const FZ = 9.8
const ZB = 13.13
/** Where the back wall's lining and everything on it stand: clear of the building skin's own face. */
const ZW = ZB - 0.045
const XW = 4.675
const XE = 11.225
const DX0 = 6.85
const DX1 = 9.05
const C = 3.4
const SERIF = '"Cormorant Garamond", Didot, Georgia, serif'
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- the fragrances ---------- */

interface Scent {
  name: string
  cat: string
  family: string
  kind: BottleKind
  juice: string
  sizes: [string, number][]
  notes: [string, string, string]
  note: string
  label: (M: CM) => Material
}
const N5L = (M: CM) => M.label([['N°5', 0.22, 'serif'], ['CHANEL', 0.11, 'sans', 0.3], ['PARIS', 0.07, 'sans', 0.3], ['EAU DE PARFUM', 0.06, 'sans', 0.2]], '#fbfaf7', '#111111')
const S: Record<string, Scent> = {
  n5: { name: 'N°5', cat: 'Eau de Parfum', family: 'Floral aldehyde', kind: 'n5', juice: '#e9c37a', sizes: [['35 ml', 11000], ['50 ml', 14500], ['100 ml', 19500]], notes: ['Aldehydes, neroli, ylang-ylang', 'May rose, jasmine', 'Sandalwood, vanilla, vetiver'], note: 'The essence of femininity since 1921: an abstract floral bouquet lifted by aldehydes, in the flacon whose stopper is cut like the Place Vendôme.', label: N5L },
  n5leau: { name: 'N°5 L\'Eau', cat: 'Eau de Toilette', family: 'Floral fresh', kind: 'n5', juice: '#f3e6c2', sizes: [['50 ml', 10500], ['100 ml', 13900]], notes: ['Lemon, mandarin, orange', 'Rose, ylang-ylang, jasmine', 'Cedar, white musk'], note: 'N°5 made light and luminous: citrus and aldehydes over a fresh floral heart.', label: (M) => M.label([['N°5', 0.22, 'serif'], ['L\'EAU', 0.1, 'sans', 0.3], ['CHANEL', 0.08, 'sans', 0.3]], '#fbfaf7', '#111111') },
  coco: { name: 'Coco Mademoiselle', cat: 'Eau de Parfum', family: 'Chypre floral', kind: 'coco', juice: '#e9a57e', sizes: [['35 ml', 10900], ['50 ml', 13500], ['100 ml', 17900]], notes: ['Orange, bergamot', 'Rose, jasmine', 'Patchouli, vetiver, white musk'], note: 'The essence of a bold, free woman: a sparkling oriental fragrance with a fresh, sensual twist.', label: (M) => M.label([['COCO', 0.18, 'serif', 0.1], ['MADEMOISELLE', 0.09, 'sans', 0.15], ['CHANEL', 0.08, 'sans', 0.3]], null, '#141414', 256, 128) },
  chance: { name: 'Chance Eau Tendre', cat: 'Eau de Toilette', family: 'Fruity floral', kind: 'chance', juice: '#f3b7c3', sizes: [['50 ml', 11900], ['100 ml', 15500]], notes: ['Grapefruit, quince', 'Jasmine, hyacinth', 'White musk, cedar'], note: 'A tender, fruity floral in the round flacon: chance is always round.', label: (M) => M.label([['CHANCE', 0.2, 'sans', 0.2], ['CHANEL', 0.13, 'sans', 0.3]], null, '#141414', 256, 96) },
  gabrielle: { name: 'Gabrielle Chanel', cat: 'Eau de Parfum', family: 'Floral solar', kind: 'gabrielle', juice: '#f0d79a', sizes: [['35 ml', 10900], ['50 ml', 13500], ['100 ml', 18500]], notes: ['Mandarin, grapefruit, blackcurrant', 'Jasmine, ylang-ylang, orange blossom, tuberose', 'Sandalwood, musk'], note: 'A radiant floral of four white flowers, in a bottle of glass so thin it seems to vanish.', label: (M) => M.label([['GABRIELLE', 0.16, 'serif', 0.15], ['CHANEL', 0.11, 'sans', 0.3]], null, '#141414', 256, 128) },
  bleu: { name: 'Bleu de Chanel', cat: 'Eau de Parfum', family: 'Woody aromatic', kind: 'bleu', juice: '#14244a', sizes: [['50 ml', 12500], ['100 ml', 16900], ['150 ml', 21900]], notes: ['Grapefruit, lemon, mint', 'Ginger, nutmeg, jasmine', 'Incense, sandalwood, cedar'], note: 'A tribute to masculine freedom: an aromatic-woody fragrance in deep blue glass.', label: (M) => M.label([['BLEU', 0.18, 'sans', 0.25], ['DE', 0.08, 'sans', 0.25], ['CHANEL', 0.14, 'sans', 0.25]], null, '#c9ccd1', 256, 160) },
  allure: { name: 'Allure Homme Sport', cat: 'Eau de Toilette', family: 'Woody aromatic fresh', kind: 'allure', juice: '#e8d9b0', sizes: [['50 ml', 9900], ['100 ml', 12900], ['150 ml', 16500]], notes: ['Orange, sea notes, aldehydes', 'Pepper, neroli, cedar', 'Tonka bean, white musk, vetiver'], note: 'Fresh, sensual and energetic: a woody, spicy fragrance for the man in motion.', label: (M) => M.label([['ALLURE', 0.17, 'sans', 0.2], ['HOMME SPORT', 0.08, 'sans', 0.2], ['CHANEL', 0.09, 'sans', 0.3]], null, '#141414', 256, 160) },
  coromandel: { name: 'Coromandel', cat: 'Les Exclusifs · Eau de Parfum', family: 'Amber woody', kind: 'exclusif', juice: '#c98a3c', sizes: [['75 ml', 26000], ['200 ml', 52000]], notes: ['Orange blossom, bitter orange', 'Patchouli, iris', 'Incense, benzoin, white chocolate'], note: 'Inspired by Mademoiselle\'s lacquered Coromandel screens: patchouli and incense, deep and soft.', label: (M) => M.label([['LES EXCLUSIFS DE CHANEL', 0.06, 'sans', 0.15], ['COROMANDEL', 0.13, 'serif', 0.1], ['EAU DE PARFUM', 0.05, 'sans', 0.2]], '#fbfaf7', '#111111', 256, 160) },
  n5gel: { name: 'N°5 The Shower Gel', cat: 'Bath & Body', family: 'Floral aldehyde', kind: 'body', juice: '#ffffff', sizes: [['200 ml', 5900]], notes: ['Aldehydes', 'Rose, jasmine', 'Sandalwood'], note: 'A creamy foam that cleanses gently and leaves the skin scented with N°5.', label: (M) => M.label([['N°5', 0.16, 'serif'], ['CHANEL', 0.08, 'sans', 0.3], ['THE SHOWER GEL', 0.05, 'sans', 0.2]], '#ffffff', '#111111', 160, 256) },
  cocolotion: { name: 'Coco Mademoiselle Body Lotion', cat: 'Bath & Body', family: 'Chypre floral', kind: 'lotion', juice: '#ffffff', sizes: [['200 ml', 7900]], notes: ['Orange', 'Rose, jasmine', 'Patchouli'], note: 'A silky lotion that moisturises and lightly scents the skin.', label: (M) => M.label([['COCO', 0.13, 'serif'], ['MADEMOISELLE', 0.06, 'sans', 0.15], ['BODY LOTION', 0.05, 'sans', 0.2]], '#ffffff', '#111111', 160, 256) },
  chancelotion: { name: 'Chance Eau Tendre Body Lotion', cat: 'Bath & Body', family: 'Fruity floral', kind: 'lotion', juice: '#ffffff', sizes: [['200 ml', 7500]], notes: ['Grapefruit', 'Jasmine', 'White musk'], note: 'A fresh, fluid body lotion in the Chance Eau Tendre accord.', label: (M) => M.label([['CHANCE', 0.11, 'sans', 0.2], ['EAU TENDRE', 0.06, 'sans', 0.2], ['BODY LOTION', 0.05, 'sans', 0.2]], '#ffffff', '#d47a8f', 160, 256) },
  bleugel: { name: 'Bleu de Chanel All-Over Spray', cat: 'Bath & Body', family: 'Woody aromatic', kind: 'body', juice: '#ffffff', sizes: [['100 ml', 7500]], notes: ['Citrus', 'Ginger', 'Cedar'], note: 'A light, refreshing mist for hair and body.', label: (M) => M.label([['BLEU', 0.12, 'sans', 0.25], ['DE CHANEL', 0.07, 'sans', 0.2], ['ALL-OVER SPRAY', 0.05, 'sans', 0.2]], '#ffffff', '#14244a', 160, 256) },
}

const bag: { name: string; size: string; price: number }[] = []

/* ---------- finishes ---------- */

const calacatta: Paint = (g, w, h) => {
  g.fillStyle = '#f3f1ec'
  g.fillRect(0, 0, w, h)
  const r = rng(2011)
  g.filter = 'blur(16px)'
  for (let i = 0; i < 40; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.4)' : 'rgba(200,195,185,.12)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 60 + r() * 220, 20 + r() * 80, r() * 3, 0, 7)
    g.fill()
  }
  // Veins: grey with gold, wandering diagonals that split.
  const vein = (x: number, y: number, len: number, wd: number, col: string) => {
    g.strokeStyle = col
    g.lineWidth = wd
    g.beginPath()
    g.moveTo(x, y)
    for (let j = 0; j < len; j++) {
      x += 14 + r() * 30
      y += (r() - 0.35) * 40
      g.lineTo(x, y)
      if (r() < 0.12) vein(x, y, 6, wd * 0.5, col)
    }
    g.stroke()
  }
  g.filter = 'blur(1.5px)'
  for (let i = 0; i < 5; i++) vein(-50, r() * h, 40, 2 + r() * 3, `rgba(${150 + r() * 30},${140 + r() * 20},${120 + r() * 10},.55)`)
  for (let i = 0; i < 4; i++) vein(-50, r() * h, 40, 1.5 + r() * 2, 'rgba(190,160,100,.45)')
  g.filter = 'none'
  g.strokeStyle = 'rgba(180,175,165,.4)'
  g.lineWidth = 1
  g.strokeRect(0, 0, w, h)
}
const panels: Paint = (g, w, h) => {
  g.fillStyle = '#d7c8b2'
  g.fillRect(0, 0, w, h)
  const r = rng(2012)
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)'
    g.fillRect(r() * w, r() * h, 2, 2)
  }
  g.fillStyle = 'rgba(120,100,80,.35)'
  g.fillRect(0, 0, 2, h)
}
/** The campaign: a soft cream ground, dried grasses on the left, a bottle in light on the right. */
const campaign: Paint = (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0)
  gr.addColorStop(0, '#f3ece2')
  gr.addColorStop(0.5, '#efe5d6')
  gr.addColorStop(1, '#e9dccb')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  const r = rng(2013)
  g.filter = 'blur(10px)'
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(${220 + r() * 30},${200 + r() * 30},${180 + r() * 30},.5)`
    g.beginPath()
    g.ellipse(w * (0.55 + r() * 0.45), r() * h, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, 7)
    g.fill()
  }
  g.filter = 'none'
  // Grasses.
  for (let i = 0; i < 26; i++) {
    const x0 = w * (0.1 + r() * 0.12)
    g.strokeStyle = `rgba(${150 + r() * 40},${130 + r() * 30},${90 + r() * 20},.7)`
    g.lineWidth = 1 + r() * 1.5
    g.beginPath()
    g.moveTo(x0, h)
    const x1 = x0 + (r() - 0.5) * 120
    const y1 = h * (0.05 + r() * 0.3)
    g.quadraticCurveTo(x0 + (x1 - x0) * 0.3, h * 0.5, x1, y1)
    g.stroke()
    g.fillStyle = 'rgba(200,180,140,.5)'
    g.beginPath()
    g.ellipse(x1, y1, 4, 22, Math.atan2(x1 - x0, h - y1), 0, PI * 2)
    g.fill()
  }
  // A bottle in light.
  g.filter = 'blur(2px)'
  g.fillStyle = 'rgba(255,248,236,.7)'
  g.fillRect(w * 0.66, h * 0.35, w * 0.05, h * 0.5)
  g.fillStyle = 'rgba(220,180,110,.35)'
  g.fillRect(w * 0.665, h * 0.45, w * 0.04, h * 0.36)
  g.fillStyle = 'rgba(240,240,240,.8)'
  g.fillRect(w * 0.675, h * 0.24, w * 0.03, h * 0.1)
  g.filter = 'none'
}
/** A brass lattice: interlocking octagons and crosses, as the reference's screens (alpha). */
function lattice() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')!
  g.clearRect(0, 0, 256, 256)
  g.strokeStyle = '#ffffff'
  g.lineWidth = 9
  const oct = (cx: number, cy: number, r: number) => {
    g.beginPath()
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * PI * 2 + PI / 8
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      if (i) g.lineTo(x, y)
      else g.moveTo(x, y)
    }
    g.stroke()
  }
  for (const [cx, cy] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) oct(cx, cy, 70)
  for (const [cx, cy] of [[128, 0], [0, 128], [256, 128], [128, 256]]) {
    g.beginPath()
    g.moveTo(cx - 40, cy)
    g.lineTo(cx + 40, cy)
    g.moveTo(cx, cy - 40)
    g.lineTo(cx, cy + 40)
    g.stroke()
  }
  g.strokeRect(0, 0, 256, 256)
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

export function buildChanelStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const M = chanelMaterials(e)
  const outline = clipped(e, u.rects[0])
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
  const tex = (paint: Paint, size: number, mx: number, my = mx) => {
    const t = k.tex.painted(size, size, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  const W = {
    marble: M.std({ map: tex(calacatta, 1024, 1.6), roughness: 0.07 }, 1.0),
    beige: M.std({ map: tex(panels, 512, 1.1, 3.4), roughness: 0.7, emissive: '#3a3024', emissiveIntensity: 0.2 }, 0.1),
    beigePlain: M.std({ color: '#d7c8b2', roughness: 0.7, emissive: '#3a3024', emissiveIntensity: 0.2 }, 0.1),
    ceiling: M.std({ color: '#dcd2c4', roughness: 0.9, emissive: '#4a4032', emissiveIntensity: 0.25 }, 0.05),
    greige: M.std({ color: '#cfc5b8', roughness: 0.6 }, 0.15),
    whiteTop: M.std({ color: '#f6f5f2', roughness: 0.15 }, 0.8),
    bayWhite: M.std({ color: '#f7f5f0', emissive: '#fff8ee', emissiveIntensity: 0.4, roughness: 0.5 }, 0.1),
    led: M.std({ color: '#ffffff', emissive: '#fff4e2', emissiveIntensity: 2.0, roughness: 0.4 }, 0),
    mirror: M.std({ color: '#ece9e3', metalness: 1, roughness: 0.04 }, 1.6),
    shelfGlass: M.phys({ color: '#eef4f2', roughness: 0.02, transparent: true, opacity: 0.25, depthWrite: false }, 1.4),
    campaign: (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 320; campaign(c.getContext('2d')!, 2048, 320); const t = new CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 8; return M.std({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.32, roughness: 0.6 }, 0.05) })(),
    backlight: M.std({ color: '#fff1dc', emissive: '#ffe8c4', emissiveIntensity: 0.9, roughness: 0.6 }, 0),
  }
  const led = glow(W.led)
  const bayWhite = glow(W.bayWhite)
  const campaignMat = glow(W.campaign)
  const backlight = glow(W.backlight)
  const latticeTex = lattice()

  /* ---------- cards ---------- */
  const scentCard = (key: string): Omit<EquipmentInfo, 'place'> => {
    const sc = S[key]
    return {
      title: sc.name,
      kind: `CHANEL · ${sc.cat}`,
      body: `${sc.note} Drag to turn the bottle; scroll to look closer at the glass and stopper.`,
      specs: [`Family: ${sc.family}`, `Top: ${sc.notes[0]}`, `Heart: ${sc.notes[1]}`, `Base: ${sc.notes[2]}`, ...sc.sizes.map(([z, p]) => `${z} · ${rupees(p)}`)],
      inspect: () => {
        const q = new Group()
        bottle(M, q, { kind: sc.kind, ml: 100, juice: sc.juice, label: sc.label(M) })
        return q
      },
      choices: { label: 'Size', options: sc.sizes.map(([z]) => z) },
      action: {
        label: 'Add to bag',
        run: (q) => {
          const sz = sc.sizes.find(([z]) => z === q) ?? sc.sizes[0]
          bag.push({ name: `${sc.name} ${sc.cat.includes('Bath') ? '' : sc.cat}`.trim(), size: sz[0], price: sz[1] })
          return `Added ${sc.name}, ${sz[0]}. ${bag.length} in your bag: pay at the counter.`
        },
      },
    }
  }
  const placeBottle = (par: Object3D, key: string, ml: number, x: number, y: number, z: number, yaw = 0, tester = false) => {
    const sc = S[key]
    const h = at(par, x, y, z, yaw)
    bottle(M, h, { kind: sc.kind, ml, juice: sc.juice, label: sc.label(M), tester })
    info(s, h, scentCard(key), 0.003)
    return h
  }

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, outline, Y + 0.006, W.marble, false, [], 'chanel_floor')
  mbox(g, 0.01, C, ZB - FZ - 0.05, W.beigePlain, XW + 0.005, Y + C / 2, (FZ + ZB) / 2 - 0.02)
  mbox(g, 0.01, C, ZB - FZ - 0.05, W.beigePlain, XE - 0.005, Y + C / 2, (FZ + ZB) / 2)
  const backX = Math.min(...outline.filter(([, z]) => z > 13.09).map(([x]) => x))
  mbox(g, XE - backX + 0.02, C, 0.01, W.beigePlain, (backX - 0.02 + XE) / 2, Y + C / 2, ZW + 0.005)
  for (let x = backX + 0.6; x < XE - 0.1; x += 1.1) k.box(g, 0.006, C, 0.004, M.std({ color: '#a8977f', roughness: 0.8 }, 0.05), x, Y + C / 2, ZW - 0.002, false)
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i]
    const [bx, bz] = outline[(i + 1) % outline.length]
    if (Math.max(ax, bx) > 5.9 || Math.min(az, bz) < 12.7 || (Math.abs(ax - bx) < 1e-3 && Math.abs(ax - XW + 0.075) < 0.01)) continue
    const len = Math.hypot(bx - ax, bz - az)
    if (len < 0.01) continue
    const w = mbox(g, len + 0.02, C, 0.01, W.beigePlain, (ax + bx) / 2, Y + C / 2, (az + bz) / 2)
    w.rotation.y = Math.atan2(-(bz - az), bx - ax)
  }
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i]
    const [bx, bz] = outline[(i + 1) % outline.length]
    if (Math.abs(az - FZ) < 0.01 && Math.abs(bz - FZ) < 0.01) continue
    e.shade.foot(ax, az, bx, bz, Y + 0.01, 0.2, 0.2)
  }
  flat(g, outline, Y + C, W.ceiling, true, [], 'chanel_ceiling')
  // Suspended white light bars, front to back, and a white track of spots along the bays.
  const barMat = glow(M.std({ color: '#ffffff', emissive: '#fff6ea', emissiveIntensity: 1.3, roughness: 0.5 }, 0))
  for (const [x, z0, z1] of [[5.6, 10.2, 12.0], [6.9, 10.1, 12.4], [8.2, 10.1, 12.4], [9.5, 10.1, 12.4], [10.6, 10.2, 12.2]] as const) {
    const zm = (z0 + z1) / 2
    k.box(g, 0.05, 0.06, z1 - z0, M.std({ color: '#f4f3f0', roughness: 0.5 }, 0.2), x, Y + 3.0, zm)
    k.box(g, 0.035, 0.004, z1 - z0 - 0.02, barMat, x, Y + 2.968, zm, false)
    for (const z of [z0 + 0.1, z1 - 0.1]) k.cyl(g, 0.0012, 0.0012, C - 3.03, M.silver, x, Y + (C + 3.03) / 2, z, 3)
  }
  {
    const ty = Y + C - 0.03
    const x0 = backX + 0.4
    const x1 = XE - 0.3
    k.box(g, x1 - x0, 0.03, 0.035, M.std({ color: '#f4f3f0', roughness: 0.5 }, 0.2), (x0 + x1) / 2, ty, 12.3)
    for (let i = 0; i < 8; i++) {
      const x = x0 + 0.2 + (i * (x1 - x0 - 0.4)) / 7
      const hd = at(g, x, ty - 0.03, 12.3, 0)
      const can = at(hd, 0, -0.05, 0, 0)
      can.rotation.x = 0.7
      k.cyl(can, 0.032, 0.03, 0.11, M.std({ color: '#f4f3f0', roughness: 0.5 }, 0.2), 0, 0, 0, 16).rotation.x = PI / 2
      k.cyl(can, 0.025, 0.025, 0.004, spot, 0, 0, 0.056, 16).rotation.x = PI / 2
    }
  }

  /* ---------- the back wall: CHANEL, the campaign, the three bays ---------- */
  const B0 = Math.max(backX + 0.1, 6.35)
  const bays = { body: [B0, B0 + 1.0], window: [B0 + 1.15, B0 + 2.7], parfums: [B0 + 2.85, B0 + 3.85] } as const
  const bx0 = bays.body[0]
  const bx1 = bays.parfums[1]
  const bxm = (bx0 + bx1) / 2
  {
    // The letters.
    const lt = k.tex.painted(1024, 192, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `600 ${h * 0.72}px ${SERIF}`
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${h * 0.06}px`
      c.fillText('CHANEL', w / 2, h * 0.55)
    })
    const lm = new MeshStandardMaterial({ map: lt, transparent: true, alphaTest: 0.3, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.2 })
    lm.userData.interior = true
    const letters = decal(g, glow(lm), 1.55, 0.29, bxm, Y + 3.02, ZW - 0.005, PI)
    info(s, letters, { title: 'CHANEL', kind: 'Maison · Since 1910', body: 'The House founded by Gabrielle Chanel, 31 rue Cambon, Paris. Its fragrances began with N°5 in 1921.', specs: ['Fragrance, bath and body', 'Complimentary engraving and gift wrapping'] }, 0.03)
    // The long lit campaign panel.
    k.box(g, bx1 - bx0 + 0.1, 0.6, 0.06, W.greige, bxm, Y + 2.55, ZW - 0.03)
    mesh(g, new PlaneGeometry(bx1 - bx0, 0.52), campaignMat, bxm, Y + 2.55, ZW - 0.062, false).rotation.y = PI
    info(s, g.children[g.children.length - 1], { title: 'The Campaign', kind: 'CHANEL · N°5', body: 'A lit panel of the season\'s campaign: dried grasses in soft light and the N°5 flacon.', specs: ['On the "Bays, panel & ring" switch'] }, 0.01)
  }
  /** A bay standing out from the wall: its rounded opening lit white, shelves, a brass drawer under it. */
  const bay = (x0: number, x1: number, id: string, title: string | null, shelves: number[], glassShelves: boolean) => {
    const w = x1 - x0
    const d = 0.42
    const zf = ZW - d
    const cx = (x0 + x1) / 2
    const b = at(g, cx, Y, ZW, PI)
    // The case: sides, top, a greige frame round the opening, the white lit back.
    const ow = w - 0.12
    const oy0 = 0.5
    const oy1 = 2.15
    // The case: open in front of its lit opening — a back, two sides, the base and the head.
    k.box(b, w, 2.25, 0.02, W.greige, 0, 1.125, 0.01)
    for (const sx of [-1, 1]) k.box(b, (w - ow) / 2, 2.25, d, W.greige, sx * (w / 2 - (w - ow) / 4), 1.125, d / 2)
    k.box(b, w, oy0, d, W.greige, 0, oy0 / 2, d / 2)
    k.box(b, w, 2.25 - oy1, d, W.greige, 0, (oy1 + 2.25) / 2, d / 2)
    // The opening: a white lit box sunk into the case, its corners rounded by quarter-rounds.
    k.box(b, ow, oy1 - oy0, 0.02, bayWhite, 0, (oy0 + oy1) / 2, 0.03)
    for (const sx of [-1, 1]) k.box(b, 0.015, oy1 - oy0, d - 0.04, bayWhite, sx * (ow / 2 - 0.008), (oy0 + oy1) / 2, d / 2)
    k.box(b, ow, 0.015, d - 0.04, bayWhite, 0, oy1 - 0.008, d / 2)
    // The frame on the front of the case: a panel with the opening cut in it, its corners rounded.
    const frame = new Shape()
    frame.moveTo(-w / 2, 0)
    frame.lineTo(w / 2, 0)
    frame.lineTo(w / 2, 2.25)
    frame.lineTo(-w / 2, 2.25)
    frame.closePath()
    const rr = 0.13
    const hole = new Path()
    hole.moveTo(-ow / 2 + rr, oy0)
    hole.lineTo(ow / 2 - rr, oy0)
    hole.quadraticCurveTo(ow / 2, oy0, ow / 2, oy0 + rr)
    hole.lineTo(ow / 2, oy1 - rr)
    hole.quadraticCurveTo(ow / 2, oy1, ow / 2 - rr, oy1)
    hole.lineTo(-ow / 2 + rr, oy1)
    hole.quadraticCurveTo(-ow / 2, oy1, -ow / 2, oy1 - rr)
    hole.lineTo(-ow / 2, oy0 + rr)
    hole.quadraticCurveTo(-ow / 2, oy0, -ow / 2 + rr, oy0)
    frame.holes.push(hole)
    mesh(b, new ExtrudeGeometry(frame, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }), W.greige, 0, 0, d - 0.005)
    for (const sx of [-1, 1]) k.box(b, 0.006, oy1 - oy0 - 0.2, 0.006, led, sx * (ow / 2 - 0.01), (oy0 + oy1) / 2, d + 0.004, false)
    k.box(b, ow - 0.2, 0.006, 0.006, led, 0, oy1 - 0.01, d + 0.004, false)
    // Shelves.
    for (const yy of shelves) {
      k.box(b, ow - 0.03, 0.012, d - 0.08, glassShelves ? W.shelfGlass : W.whiteTop, 0, yy - 0.006, d / 2 + 0.02, false)
      if (!glassShelves) k.box(b, ow - 0.06, 0.004, 0.006, led, 0, yy - 0.014, d - 0.06, false)
    }
    // The brass drawer under the opening.
    const dr = new Group()
    dr.name = `drawer_chanel_${id}`
    dr.userData.label = 'Drawer'
    dr.userData.slide = [0, 0, 0.3]
    dr.position.set(0, 0.3, d + 0.022)
    b.add(dr)
    k.box(dr, ow, 0.22, 0.02, M.gold, 0, 0, 0).userData.front = true
    const ct = new Group()
    ct.name = 'contents'
    dr.add(ct)
    k.box(ct, ow - 0.04, 0.006, 0.34, M.whiteCard, 0, -0.09, -0.19, false)
    for (let q = 0; q < Math.floor(ow / 0.1); q++) carton(M, ct, 0.07, 0.1, 0.045, S.n5.label(M)).position.set(-ow / 2 + 0.08 + q * 0.1, -0.087, -0.2)
    // The title plate at the head of the opening.
    if (title) {
      const pt = k.tex.painted(512, 128, (c, ww, hh) => {
        c.fillStyle = '#e6dccd'
        c.fillRect(0, 0, ww, hh)
        c.strokeStyle = '#b8955c'
        c.lineWidth = 6
        c.strokeRect(6, 6, ww - 12, hh - 12)
        c.fillStyle = '#3a3026'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = `600 ${hh * 0.52}px ${SERIF}`
        c.fillText(title, ww / 2, hh * 0.55)
      })
      decal(b, M.std({ map: pt, roughness: 0.5 }, 0.2), 0.5, 0.125, 0, oy1 - 0.12, d - 0.02)
    }
    e.shade.rect(cx, Y + 0.012, ZW - d / 2, w + 0.1, d + 0.1, 0, 0.35)
    return { b, d, ow, zf }
  }
  {
    // Parfums: the fragrances, a line to a shelf.
    const pf = bay(bays.parfums[0], bays.parfums[1], 'parfums', 'Parfums', [0.6, 0.86, 1.12, 1.38, 1.64, 1.88], false)
    const rows: [string, number][] = [['n5', 100], ['coco', 100], ['chance', 50], ['gabrielle', 50], ['n5leau', 50], ['coco', 35]]
    rows.forEach(([key, ml], r) => {
      const n = 6
      for (let i = 0; i < n; i++) placeBottle(pf.b, key, ml, -pf.ow / 2 + 0.08 + (i * (pf.ow - 0.16)) / (n - 1), [0.6, 0.86, 1.12, 1.38, 1.64, 1.88][r], pf.d / 2 + 0.03, 0)
    })
    info(s, pf.b.children[0], { title: 'Parfums', kind: 'CHANEL · Fragrance wall', body: 'The house\'s fragrances on lit white shelves, a line to a shelf: tap a bottle for its notes and sizes.', specs: ['N°5, Coco Mademoiselle, Chance, Gabrielle, N°5 L\'Eau'] }, 0)
    // Body & Bath: the white bottles.
    const bb = bay(bays.body[0], bays.body[1], 'body', 'Body & Bath', [0.6, 0.86, 1.12, 1.38, 1.64, 1.88], false)
    const brows = ['n5gel', 'cocolotion', 'chancelotion', 'bleugel', 'n5gel', 'cocolotion']
    brows.forEach((key, r) => {
      const n = r > 3 ? 7 : 6
      for (let i = 0; i < n; i++) placeBottle(bb.b, key, r > 3 ? 60 : 100, -bb.ow / 2 + 0.07 + (i * (bb.ow - 0.14)) / (n - 1), [0.6, 0.86, 1.12, 1.38, 1.64, 1.88][r], bb.d / 2 + 0.03)
    })
    info(s, bb.b.children[0], { title: 'Body & Bath', kind: 'CHANEL · Bath and body', body: 'Shower gels, body lotions and all-over sprays in the house\'s signatures.', specs: ['N°5, Coco Mademoiselle, Chance, Bleu de Chanel'] }, 0)
    // The centre window: a mirrored back, two glass tiers of bottles, the double brass ring.
    const wd = bay(bays.window[0], bays.window[1], 'window', null, [1.05, 1.42], true)
    k.box(wd.b, wd.ow - 0.04, 1.55, 0.006, W.mirror, 0, 1.33, 0.045, false)
    k.box(wd.b, 0.7, 0.42, 0.3, W.whiteTop, 0, 0.71, wd.d / 2 + 0.02)
    const tier: [string, number][] = [['coromandel', 75], ['bleu', 100], ['allure', 100], ['n5', 50], ['coco', 50], ['gabrielle', 35], ['chance', 100], ['bleu', 50], ['coromandel', 75]]
    tier.forEach(([key, ml], i) => placeBottle(wd.b, key, ml, -wd.ow / 2 + 0.12 + (i * (wd.ow - 0.24)) / (tier.length - 1), 1.05, wd.d / 2 + 0.02 + (i % 2 ? -0.06 : 0.04)))
    const tier2: [string, number][] = [['n5', 100], ['bleu', 150], ['coco', 100], ['allure', 150], ['chance', 50], ['n5leau', 100], ['gabrielle', 100]]
    tier2.forEach(([key, ml], i) => placeBottle(wd.b, key, ml, -wd.ow / 2 + 0.15 + (i * (wd.ow - 0.3)) / (tier2.length - 1), 1.42, wd.d / 2 + 0.02))
    const gs = at(wd.b, -0.18, 0.92, wd.d / 2 + 0.04, 0.2)
    giftSet(M, gs, 0.24, 0.07, 0.16, M.label([['N°5', 0.3, 'serif'], ['CHANEL', 0.14, 'sans', 0.3]], '#ffffff', '#111111', 256, 160))
    info(s, gs, { title: 'N°5 Gift Set', kind: 'CHANEL · Gifts', body: 'N°5 Eau de Parfum 100 ml and The Body Lotion 100 ml, boxed in white with black grosgrain and a camellia.', specs: [rupees(26500)], choices: { label: 'Set', options: ['N°5 Eau de Parfum gift set'] }, action: { label: 'Add to bag', run: () => { bag.push({ name: 'N°5 Gift Set', size: 'Set', price: 26500 }); return `Added the N°5 Gift Set. ${bag.length} in your bag.` } } }, 0.004)
    const bs = at(wd.b, 0.2, 0.92, wd.d / 2 + 0.05, -0.15)
    giftSet(M, bs, 0.2, 0.06, 0.14, M.label([['BLEU', 0.24, 'sans', 0.2], ['DE CHANEL', 0.13, 'sans', 0.2]], '#ffffff', '#14244a', 256, 160))
    info(s, bs, { title: 'Bleu de Chanel Travel Set', kind: 'CHANEL · Gifts', body: 'The travel spray and its three 20 ml refills.', specs: [rupees(13900)], choices: { label: 'Set', options: ['Travel set'] }, action: { label: 'Add to bag', run: () => { bag.push({ name: 'Bleu de Chanel Travel Set', size: 'Set', price: 13900 }); return `Added the Bleu de Chanel Travel Set. ${bag.length} in your bag.` } } }, 0.004)
    // The double ring before it.
    const rg = at(g, (bays.window[0] + bays.window[1]) / 2, Y + 1.33, ZW - wd.d - 0.06, 0)
    doubleRing(M, rg, 0.7)
    info(s, wd.b.children[0], { title: 'The Window', kind: 'CHANEL · Display', body: 'A mirrored window behind a double ring of brass: the signatures and Les Exclusifs on glass tiers, gift sets below.', specs: ['Tap any bottle'] }, 0)
  }

  /* ---------- left: the counter, the cabinet, a lattice ---------- */
  {
    // The lit glass cabinet against the back wall behind the counter.
    const cx0 = bays.parfums[1] + 0.15
    const cx1 = XE - 0.06
    const cw = cx1 - cx0
    const cb = at(g, (cx0 + cx1) / 2, Y, ZW, PI)
    k.box(cb, cw, 2.3, 0.02, bayWhite, 0, 1.15, 0.01)
    for (const sx of [-1, 1]) k.box(cb, 0.03, 2.3, 0.36, W.greige, sx * (cw / 2 - 0.015), 1.15, 0.18)
    k.box(cb, cw, 0.4, 0.36, W.greige, 0, 0.2, 0.18)
    k.box(cb, cw, 0.06, 0.36, W.greige, 0, 2.27, 0.18)
    const ys = [0.62, 0.98, 1.34, 1.7]
    for (const yy of ys) k.box(cb, cw - 0.06, 0.01, 0.32, W.shelfGlass, 0, yy - 0.005, 0.18, false)
    const doors = [-1, 1]
    for (const sx of doors) {
      const dg = new Group()
      dg.name = `door_chanel_cab_${sx > 0 ? 'r' : 'l'}`
      dg.userData.label = 'Glass door'
      dg.userData.openAngle = sx * 1.5
      dg.position.set(sx * (cw / 2 - 0.03), 0.4, 0.36)
      cb.add(dg)
      k.box(dg, cw / 2 - 0.04, 1.84, 0.006, W.shelfGlass, -sx * (cw / 4 - 0.01), 0.92, 0, false).userData.front = true
      k.box(dg, 0.012, 0.3, 0.012, M.gold, -sx * (cw / 2 - 0.08), 0.95, 0.012)
    }
    const cab: [string, number][][] = [[['n5', 100], ['n5', 50], ['n5', 35]], [['bleu', 150], ['bleu', 100], ['bleu', 50]], [['allure', 150], ['allure', 100], ['allure', 50]], [['coromandel', 200], ['coromandel', 75]]]
    cab.forEach((row, r) => row.forEach(([key, ml], i) => placeBottle(cb, key, ml, -cw / 2 + 0.15 + (i * (cw - 0.3)) / Math.max(1, row.length - 1), ys[r], 0.18)))
    // A vase of dried pampas on its top.
    const pv = at(cb, cw / 2 - 0.2, 2.3, 0.18, 0)
    k.cyl(pv, 0.06, 0.05, 0.2, M.whiteGloss, 0, 0.1, 0, 20)
    const pr = rng(88)
    for (let i = 0; i < 14; i++) {
      const a = pr() * PI * 2
      const top: [number, number, number] = [Math.cos(a) * (0.15 + pr() * 0.2), 0.45 + pr() * 0.35, Math.sin(a) * (0.08 + pr() * 0.12)]
      tube(pv, [0, 0.18, 0], top, 0.003, M.std({ color: '#b89c74', roughness: 0.8 }, 0.05), 4)
      const plume = mesh(pv, new SphereGeometry(0.03, 8, 6), M.std({ color: '#e2d2b4', roughness: 0.95 }, 0.02), top[0], top[1], top[2], false)
      plume.scale.set(0.6, 2.2, 0.6)
      plume.rotation.z = -Math.atan2(top[0], top[1])
    }
    info(s, cb.children[0], { title: 'Glass Cabinet', kind: 'CHANEL · Display', body: 'N°5, Bleu de Chanel, Allure Homme Sport and Les Exclusifs, every size, behind glass doors that open.', specs: ['Ask an advisor for a tester'] }, 0)

    // The counter: fluted greige under a white top, its foot lit, the POS on it.
    const kx = 10.22
    const kz0 = 10.45
    const kz1 = 11.95
    const ct = at(g, kx, Y, (kz0 + kz1) / 2, 0)
    const len = kz1 - kz0
    k.box(ct, 0.5, 0.92, len - 0.25, W.greige, 0, 0.47, 0.125)
    // A rounded front end towards the door.
    mesh(ct, new CylinderGeometry(0.25, 0.25, 0.92, 32, 1, false, PI / 2, PI), W.greige, 0, 0.47, -len / 2 + 0.25)
    // Flutes along its customer face (towards −x) and round its end.
    for (let z = -len / 2 + 0.27; z < len / 2; z += 0.035) {
      const rb = mesh(ct, new CylinderGeometry(0.01, 0.01, 0.86, 6, 1, false, 0, PI), W.greige, -0.25, 0.46, z, false)
      rb.rotation.y = PI
    }
    for (let a = PI / 2; a <= PI * 1.5; a += 0.14) {
      const rb = mesh(ct, new CylinderGeometry(0.01, 0.01, 0.86, 6, 1, false, 0, PI), W.greige, Math.sin(a) * 0.25, 0.46, -len / 2 + 0.25 + Math.cos(a) * 0.25, false)
      rb.rotation.y = a + PI / 2
    }
    k.box(ct, 0.56, 0.04, len - 0.25, W.whiteTop, 0, 0.95, 0.125)
    mesh(ct, new CylinderGeometry(0.28, 0.28, 0.04, 32, 1, false, PI / 2, PI), W.whiteTop, 0, 0.95, -len / 2 + 0.25)
    k.box(ct, 0.01, 0.006, len - 0.25, led, -0.27, 0.03, 0.125, false)
    const foot = mesh(ct, new TorusGeometry(0.265, 0.004, 4, 24, PI), led, 0, 0.03, -len / 2 + 0.25, false)
    foot.rotation.x = PI / 2
    foot.rotation.z = PI / 2
    e.shade.rect(kx, Y + 0.012, (kz0 + kz1) / 2, 0.65, len, 0, 0.4)
    // Drawers on the staff side (+x).
    for (const [j, dz] of [[0, 0.0], [1, 0.45]] as const) {
      const dr = new Group()
      dr.name = `drawer_chanel_counter_${j}`
      dr.userData.label = 'Drawer'
      dr.userData.slide = [0.3, 0, 0]
      dr.position.set(0.252, 0.8, dz)
      ct.add(dr)
      k.box(dr, 0.02, 0.14, 0.4, W.greige, 0, 0, 0).userData.front = true
      k.box(dr, 0.012, 0.012, 0.12, M.gold, 0.016, 0, 0)
      const cc = new Group()
      cc.name = 'contents'
      dr.add(cc)
      k.box(cc, 0.36, 0.006, 0.36, M.whiteCard, -0.19, -0.06, 0, false)
      for (let q = 0; q < 4; q++) placeBottle(cc, 'n5', 35, -0.1 - (q % 2) * 0.12, -0.057, -0.1 + Math.floor(q / 2) * 0.16)
    }
    // The POS facing the advisor; the card terminal and a tray of samples to the client.
    const pos = at(ct, 0.08, 0.97, 0.35, -PI / 2)
    k.box(pos, 0.1, 0.012, 0.12, M.whiteGloss, 0, 0.006, 0)
    k.box(pos, 0.025, 0.2, 0.025, M.whiteGloss, 0, 0.11, -0.02)
    const sc = at(pos, 0, 0.3, 0, 0)
    sc.rotation.x = -0.2
    k.soft(sc, 0.36, 0.24, 0.025, 0.01, M.whiteGloss, 0, 0, 0)
    mesh(sc, new PlaneGeometry(0.33, 0.21), M.std({ color: '#0c0c0e', roughness: 0.2 }, 0.6), 0, 0, -0.013, false).rotation.y = PI
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = bag.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Your Selection', kind: 'CHANEL · Counter',
        body: bag.length ? 'Each fragrance is wrapped in white with black grosgrain and a camellia; engraving of the bottle is complimentary.' : 'Your bag is empty: tap any bottle, choose a size and add it, then pay here.',
        specs: bag.length ? [...bag.map((l) => `${l.name} · ${l.size} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Cards, UPI and wallets', 'Complimentary gift wrapping', 'Samples with every purchase'],
        choices: bag.length ? { label: 'Wrapping', options: ['Gift wrap with camellia', 'No wrapping'] } : undefined,
        action: bag.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = bag.length; bag.length = 0; return `Thank you: ${n} ${n === 1 ? 'piece' : 'pieces'}, ${rupees(total)}${q === 'Gift wrap with camellia' ? ', gift wrapped with a camellia' : ''}. Samples of N°5 and Bleu are in your bag.` } } : undefined,
      }
    }
    const tp = at(ct, -0.12, 0.97, 0.0, -PI / 2)
    const pb = button(tp, 'pay', 'Card terminal', 'Check out', 0, 0.03, 0, () => show(checkout()), 'chanel')
    k.soft(pb, 0.08, 0.03, 0.15, 0.012, M.blackMatte, 0, 0, 0).rotation.x = 0.25
    mesh(pb, new PlaneGeometry(0.06, 0.05), glow(M.std({ color: '#101010', emissive: '#d8b46e', emissiveIntensity: 0.35, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    info(s, ct.children[0], { title: 'Counter', kind: 'CHANEL · Client services', body: 'Fluted greige under a white top: tap the card terminal to see your selection and pay. Engraving and gift wrapping are complimentary.', specs: ['Engraving', 'Gift wrapping'] }, 0)

    // The brass lattice on the east wall, lit from behind.
    const latMat = M.std({ color: '#d8b46e', metalness: 1, roughness: 0.25, alphaMap: latticeTex, transparent: true, alphaTest: 0.4 }, 1.2)
    ;(latMat.alphaMap as CanvasTexture).repeat.set(3, 9)
    const lat = (x: number, z0: number, z1: number, yaw: number) => {
      const zc = (z0 + z1) / 2
      k.box(g, 0.02, 2.9, z1 - z0, backlight, x, Y + 1.5, zc, false)
      const pl = mesh(g, new PlaneGeometry(z1 - z0, 2.9), latMat, x + Math.sin(yaw) * 0.015, Y + 1.5, zc, false)
      pl.rotation.y = yaw
      for (const z of [z0, z1]) k.box(g, 0.05, 2.95, 0.03, M.gold, x, Y + 1.5, z)
      info(s, pl, { title: 'Brass Lattice', kind: 'CHANEL · Architecture', body: 'A brass screen of interlocking octagons, lit warm from behind, as in the reference.', specs: ['On the "Bays, panel & ring" switch'] }, 0.02)
    }
    lat(XE - 0.03, 12.3, 12.95, -PI / 2)
    lat(XW + 0.03, 9.95, 10.75, PI / 2)
  }

  /* ---------- right: the round display, testers, the ring of light ---------- */
  {
    const tx = 5.75
    const tz = 11.25
    const t = at(g, tx, Y, tz, 0)
    k.cyl(t, 0.5, 0.52, 0.12, M.gold, 0, 0.06, 0, 64)
    // The fluted drum.
    const fl = new CylinderGeometry(0.44, 0.44, 0.7, 240, 1, true)
    const pos = fl.getAttribute('position')
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const a = Math.atan2(z, x)
      const rr = 0.44 + 0.007 * (Math.pow(Math.abs(Math.cos((48 * a) / 2)), 0.5) - 1)
      const kk = rr / Math.hypot(x, z)
      pos.setXYZ(i, x * kk, pos.getY(i), z * kk)
    }
    fl.computeVertexNormals()
    mesh(t, fl, W.greige, 0, 0.47, 0)
    k.cyl(t, 0.6, 0.6, 0.04, W.whiteTop, 0, 0.84, 0, 64)
    const rim = mesh(t, new TorusGeometry(0.6, 0.006, 6, 96), M.gold, 0, 0.84, 0, false)
    rim.rotation.x = PI / 2
    e.shade.pool(tx, Y + 0.012, tz, 0.7, 0.7, 0.4)
    // The testers on a clear riser, the blotters, boxes and gift sets, white flowers.
    const top = 0.86
    k.box(t, 0.36, 0.06, 0.14, W.shelfGlass, 0, top + 0.03, -0.12, false)
    const testers: [string, number][] = [['n5', 100], ['coco', 100], ['bleu', 100], ['chance', 100]]
    testers.forEach(([key, ml], i) => {
      const x = -0.15 + i * 0.1
      const h = placeBottle(t, key, ml, x, top + 0.06, -0.12, 0, true)
      void h
      // A spray button: mist and the scent's story.
      const sc = S[key]
      const mist = live(t, `mist${i}`, 'chanel')
      mist.position.set(x, top + 0.06 + 0.14, -0.04)
      const mm = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending })
      const ball = mesh(mist, new SphereGeometry(0.05, 12, 8), mm, 0, 0, 0, false)
      ball.raycast = () => {}
      button(t, `spray${i}`, `${sc.name} tester`, 'Spray the tester', x, top + 0.06 + 0.11, -0.12 + 0.03, () => {
        play({ dur: 1.4, step: (q) => { ball.scale.setScalar(0.4 + q * 2.2); ball.position.z = q * 0.18; mm.opacity = 0.35 * (1 - q) * Math.min(1, q * 6) } }, mist)
        show({
          title: `${sc.name} · on a blotter`, kind: `CHANEL · ${sc.family}`,
          body: `First, ${sc.notes[0].toLowerCase()}; then the heart opens on ${sc.notes[1].toLowerCase()}; and it settles, hours later, on ${sc.notes[2].toLowerCase()}. ${sc.note}`,
          specs: [`Top: ${sc.notes[0]}`, `Heart: ${sc.notes[1]}`, `Base: ${sc.notes[2]}`, ...sc.sizes.map(([z, p]) => `${z} · ${rupees(p)}`)],
          choices: { label: 'Size', options: sc.sizes.map(([z]) => z) },
          action: scentCard(key).action,
        })
      }, 'chanel')
    })
    const bc = at(t, 0.26, top, -0.1, 0)
    blotterCup(M, bc)
    info(s, bc, { title: 'Blotters', kind: 'CHANEL · Testing', body: 'Paper blotters to try each fragrance on: spray a tester (tap its cap) and read how it unfolds.', specs: ['Four testers on the riser'] }, 0.01)
    const g1 = at(t, -0.25, top, 0.2, 0.5)
    giftSet(M, g1, 0.2, 0.07, 0.14, M.label([['COCO', 0.26, 'serif'], ['MADEMOISELLE', 0.11, 'sans', 0.15]], '#ffffff', '#111111', 256, 160))
    info(s, g1, { title: 'Coco Mademoiselle Gift Set', kind: 'CHANEL · Gifts', body: 'Eau de Parfum 50 ml and The Body Lotion 50 ml, in white with black grosgrain and a camellia.', specs: [rupees(19500)], choices: { label: 'Set', options: ['Gift set'] }, action: { label: 'Add to bag', run: () => { bag.push({ name: 'Coco Mademoiselle Gift Set', size: 'Set', price: 19500 }); return `Added the Coco Mademoiselle Gift Set. ${bag.length} in your bag.` } } }, 0.004)
    for (let i = 0; i < 3; i++) {
      const bx = at(t, 0.05 + i * 0.09, top, 0.24, -0.2)
      carton(M, bx, 0.075, 0.115, 0.045, S.n5.label(M))
      info(s, bx, scentCard('n5'), 0.003)
    }
    // White flowers in a low bowl.
    const fv = at(t, 0.3, top, 0.2, 0)
    k.cyl(fv, 0.07, 0.05, 0.06, M.whiteGloss, 0, 0.03, 0, 24)
    const fr = rng(99)
    for (let i = 0; i < 12; i++) {
      const a = fr() * PI * 2
      const rr = fr() * 0.07
      const f = at(fv, Math.cos(a) * rr, 0.07 + fr() * 0.04, Math.sin(a) * rr, fr() * 6)
      for (let pp = 0; pp < 6; pp++) {
        const pe = mesh(f, new SphereGeometry(0.018, 8, 6), M.whiteGloss, Math.cos((pp / 6) * PI * 2) * 0.012, 0, Math.sin((pp / 6) * PI * 2) * 0.012, false)
        pe.scale.set(1, 0.4, 0.75)
        pe.rotation.y = (pp / 6) * PI * 2
      }
    }
    info(s, t.children[1], { title: 'Round Display', kind: 'CHANEL · Testing table', body: 'A fluted drum on a brass base under a white top: testers to spray (tap a tester), blotters, gift sets and boxed N°5.', specs: ['Testers: N°5, Coco Mademoiselle, Bleu de Chanel, Chance'] }, 0)
    // The double ring of light hung over it.
    const ry = Y + 2.75
    const ringMat = glow(M.std({ color: '#ffffff', emissive: '#fff6ea', emissiveIntensity: 1.4, roughness: 0.4 }, 0))
    for (const [r, dy] of [[0.62, 0], [0.5, -0.12]] as const) {
      const ri = mesh(g, new TorusGeometry(r, 0.016, 10, 96), ringMat, tx, ry + dy, tz, false)
      ri.rotation.x = PI / 2
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * PI * 2 + (dy ? 0.5 : 0)
        k.cyl(g, 0.0012, 0.0012, Y + C - (ry + dy), M.silver, tx + Math.cos(a) * r, (Y + C + ry + dy) / 2, tz + Math.sin(a) * r, 3)
      }
    }
    lamp(s, tx, Y + 2.5, tz, 3.0, 5.0, '#fff3e2')
  }

  /* ---------- the storefront on z = 9.8: a beige fascia, CHANEL in black, glass ---------- */
  {
    const glassTop = Y + e.glass
    const frame = M.gold
    box(s, 4.6, 11.3, Y + e.ceiling, e.soffit, FZ - 0.075, FZ + 0.075, e.m.wallPaint)
    mbox(g, 6.7, e.ceiling - e.glass, 0.14, W.beigePlain, 7.95, (glassTop + Y + e.ceiling) / 2, FZ - 0.07)
    const nameT = k.tex.painted(1024, 192, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      cx.fillStyle = '#111111'
      cx.textAlign = 'center'
      cx.textBaseline = 'middle'
      cx.font = `600 ${h * 0.7}px ${SERIF}`
      ;(cx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${h * 0.08}px`
      cx.fillText('CHANEL', w / 2, h * 0.55)
    })
    const nm = M.std({ map: nameT, transparent: true, alphaTest: 0.3, roughness: 0.4 }, 0.2)
    decal(g, nm, 1.9, 0.36, 7.95, (glassTop + Y + e.ceiling) / 2, FZ - 0.142, PI)
    k.box(g, 6.6, 0.008, 0.012, led, 7.95, glassTop + 0.008, FZ - 0.14, false)
    for (const [x0, x1] of [[4.6, 4.85], [DX0 - 0.2, DX0], [DX1, DX1 + 0.2], [11.05, 11.3]] as const) mbox(g, x1 - x0, e.glass, 0.18, W.greige, (x0 + x1) / 2, Y + e.glass / 2, FZ)
    box(s, 4.85, 11.05, glassTop - 0.05, glassTop, FZ - 0.03, FZ + 0.03, frame)
    box(s, DX0, DX1, Y + 2.68, Y + 2.73, FZ - 0.03, FZ + 0.03, frame)
    pane(s, g, 4.87, FZ, DX0 - 0.22, FZ, Y + 0.03, glassTop - 0.05)
    pane(s, g, DX1 + 0.22, FZ, 11.03, FZ, Y + 0.03, glassTop - 0.05)
    pane(s, g, DX0 + 0.01, FZ, DX1 - 0.01, FZ, Y + 2.73, glassTop - 0.05)
    for (const x of [4.86, DX0 - 0.21, DX1 + 0.21, 11.04]) box(s, x - 0.01, x + 0.01, Y, glassTop, FZ - 0.02, FZ + 0.02, frame)
    const left = at(g, DX0, Y, FZ + 0.06, 0)
    swingLeaf(s, left, 'chanel_l', 1.08, 2.64, frame, -(PI - 0.06), true)
    const right = at(g, DX1, Y, FZ + 0.06, PI)
    swingLeaf(s, right, 'chanel_r', 1.08, 2.64, frame, PI - 0.06, true)
    k.box(g, DX1 - DX0, 0.008, 0.22, M.gold, (DX0 + DX1) / 2, Y + 0.004, FZ, false)
    e.shade.foot(4.6, FZ - 0.09, 11.3, FZ - 0.09, Y + 0.01, 0.2, 0.25)
    // The fascia's inner face over the glass, beige to the ceiling.
    box(s, 4.6, 11.3, glassTop, Y + C, FZ + 0.03, FZ + 0.08, W.beigePlain)
  }

  /* ---------- lighting and switches ---------- */
  lamp(s, bxm, Y + 2.9, 11.6, 5, 6, '#fff4e6')
  lamp(s, 10.0, Y + 2.9, 11.2, 4, 5.5, '#fff4e6')
  lamp(s, 8.0, Y + 2.9, 10.4, 3.5, 5, '#fff4e6')
  {
    const sw = new Group()
    sw.position.set(XW + 0.012, Y + 1.2, 11.0)
    sw.rotation.y = PI / 2
    g.add(sw)
    const plate = switchPlate(k, sw, 'chanel', ['switch', 'switch'], { plate: M.gold, rocker: M.gold, dark: M.blackMatte, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_chanel_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_chanel_1') o.userData.label = 'Bays, panel & ring'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
