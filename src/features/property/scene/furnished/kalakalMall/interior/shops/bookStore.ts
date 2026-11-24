import {
  AdditiveBlending, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, RingGeometry, Shape, TorusGeometry,
  type Material, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info } from './cafe'
import { at, box, flat, lamp, mesh, onCircuit, openShop, pane, PI, swingLeaf } from './kit'
import { acrylicMat, artToy, book, bookAtlas, bookGeometry, TITLES, type Genre } from './bookGoods'
import { armchair, womenswearMaterials } from './womenswear'

/*
 * FOLIO, unit 2-05: a bookshop at the corner of the second floor's west spine and rear gallery,
 * 3.5 m wide and 6.6 m deep. Built from the reference:
 *
 *   above     a ceiling of mirror-polished, water-rippled stainless steel catching every light;
 *             a great round soffit of fluted oak hung in it over the round counter, its centre a
 *             lit well of white light ringed with an LED line
 *   below     polished black granite, brass bands inlaid in arcs round the round counter
 *   right     the oak wall of books: lit shelves full height over drawers, books spine-out with
 *             brass bookends, face-out on stands and lying in stacks, the genres on brass plates,
 *             and art-toy figures in acrylic cases in the bay by the window
 *   middle    the round counter: a fluted oak drum with a brass rim, books laid on its top and a
 *             second tier on a post; a smaller drum of magazines and notebooks in the corner window
 *   back      a fluted oak wall cut by a tall arch: inside, a lit grid of oak cubbies of books
 *             over the checkout counter (its front fluted too) and the week's bestseller screen;
 *             a leather reading chair beside it
 *
 * Every book is one of fifty titles with its own cover and spine: tap it for its author, genre,
 * publisher, description and price, turn it in 3D, choose a format and add it to the bag; pay at
 * the counter. The figures and notebooks are on sale too. The drawers under the shelves and the
 * counter's drawer open; the screen steps through the bestseller lists; two switches by the door
 * work the lights and the shelf and soffit lighting.
 */

const X0 = -3.6
const XE = -0.075
const Z0 = -15.925
const Z1 = -9.3
const H = 3.35
const SD = 0.34
const XS = XE - SD
const ZA = -15.5
const C1: [number, number] = [-1.6, -10.95]
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'
const SERIF = '"Cormorant Garamond", Georgia, serif'
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

const bag: { name: string; price: number }[] = []

/* ---------- finishes ---------- */

const granite: Paint = (g, w, h) => {
  g.fillStyle = '#0c0c0e'
  g.fillRect(0, 0, w, h)
  const r = rng(505)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.6 ? `rgba(255,255,255,${0.02 + r() * 0.05})` : `rgba(90,90,100,${0.05 + r() * 0.08})`
    g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5)
  }
  g.strokeStyle = 'rgba(200,200,210,.05)'
  for (let i = 0; i < 6; i++) {
    g.lineWidth = 0.5 + r() * 1.2
    g.beginPath()
    let x = r() * w
    let y = 0
    g.moveTo(x, y)
    while (y < h) {
      x += (r() - 0.5) * 30
      y += 10 + r() * 30
      g.lineTo(x, y)
    }
    g.stroke()
  }
  // 800 × 800 tiles: the joints barely there.
  g.strokeStyle = 'rgba(255,255,255,.08)'
  g.lineWidth = 1.2
  g.strokeRect(0, 0, w, h)
}
const oakGrain: Paint = (g, w, h) => {
  g.fillStyle = '#b48c62'
  g.fillRect(0, 0, w, h)
  const r = rng(331)
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '90,60,35' : '220,190,150'},${0.06 + r() * 0.1})`
    g.lineWidth = 0.5 + r() * 1.8
    g.beginPath()
    const x = r() * w
    g.moveTo(x, 0)
    g.bezierCurveTo(x + (r() - 0.5) * 10, h * 0.3, x + (r() - 0.5) * 10, h * 0.7, x + (r() - 0.5) * 6, h)
    g.stroke()
  }
}

function bookMaterials(e: FloorCtx) {
  const wm = womenswearMaterials(e)
  const std = wm.std
  const tex = (paint: Paint, size: number, mx: number, my = mx) => {
    const t = e.k.tex.painted(size, size, paint)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(1 / mx, 1 / my)
    t.anisotropy = 8
    return t
  }
  return {
    wm,
    granite: std({ map: tex(granite, 1024, 0.8), roughness: 0.07 }, 1.1),
    oak: std({ map: tex(oakGrain, 512, 0.6, 1.4), roughness: 0.5 }, 0.2),
    oakDS: std({ map: tex(oakGrain, 512, 0.6, 1.4), roughness: 0.5, side: DoubleSide }, 0.2),
    oakDark: std({ color: '#5b3f28', roughness: 0.4 }, 0.3),
    brass: std({ color: '#c6a167', metalness: 1, roughness: 0.25 }, 1.2),
    steel: std({ color: '#cbb89c', metalness: 1, roughness: 0.1 }, 1.6),
    black: std({ color: '#151515', roughness: 0.4 }, 0.4),
    leather: std({ color: '#7a3b24', roughness: 0.48 }, 0.3),
    well: std({ color: '#fbf8f1', emissive: '#fff6e6', emissiveIntensity: 1.1, roughness: 0.6 }, 0),
    led: std({ color: '#fff2da', emissive: '#ffd9a0', emissiveIntensity: 2.0, roughness: 0.4 }, 0),
    cubby: std({ color: '#e7c79a', emissive: '#ffcf8f', emissiveIntensity: 0.55, roughness: 0.6 }, 0.1),
    screen: std({ color: '#0b0b0c', roughness: 0.2 }, 0.6),
  }
}

/** Fluted: a cylinder whose skin is a ring of rounded ribs (n of them), open ended. */
function fluted(r: number, h: number, n: number, depth = 0.008) {
  const geo = new CylinderGeometry(r, r, h, n * 6, 1, true)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const a = Math.atan2(z, x)
    const rr = r + depth * (Math.pow(Math.abs(Math.cos((n * a) / 2)), 0.5) - 1)
    const k = rr / Math.hypot(x, z)
    pos.setXYZ(i, x * k, pos.getY(i), z * k)
  }
  geo.computeVertexNormals()
  return geo
}

/** Flat strips along the arcs of a circle on the floor, clipped to the room's free floor. */
function floorArc(p: Object3D, cx: number, cz: number, r: number, w: number, y: number, mat: Material, inside: (x: number, z: number) => boolean) {
  const n = Math.max(60, Math.round(r * 120))
  let run: [number, number][] = []
  const flush = () => {
    if (run.length > 1) {
      const pos: number[] = []
      const idx: number[] = []
      run.forEach(([a], i) => {
        pos.push(cx + Math.cos(a) * (r - w / 2), y, cz + Math.sin(a) * (r - w / 2), cx + Math.cos(a) * (r + w / 2), y, cz + Math.sin(a) * (r + w / 2))
        if (i) {
          const q = (i - 1) * 2
          idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3)
        }
      })
      const geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
      geo.setIndex(idx)
      geo.computeVertexNormals()
      mesh(p, geo, mat, 0, 0, 0, false)
    }
    run = []
  }
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * PI * 2
    const x = cx + Math.cos(a) * r
    const z = cz + Math.sin(a) * r
    if (inside(x, z)) run.push([a, 0])
    else flush()
  }
  flush()
}

export function buildBookStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const M = bookMaterials(e)
  const wm = M.wm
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
  const led = glow(M.led)
  const spot = onCircuit(s, lux.led as MeshStandardMaterial)
  bookAtlas(e)
  // A warm gradient for the light under each shelf: bright at the top, gone by 30 cm.
  const washT = k.tex.painted(8, 128, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, 'rgba(255,255,255,1)')
    gr.addColorStop(0.35, 'rgba(255,255,255,.35)')
    gr.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = gr
    c.fillRect(0, 0, w, h)
  })
  const shelfMat = M.oak.clone()
  shelfMat.emissive.set('#5a3d22')
  shelfMat.emissiveIntensity = 0.35
  shelfMat.userData.interior = true
  const wash = glow(new MeshStandardMaterial({ color: '#000000', metalness: 1, roughness: 1, emissive: '#ffcf96', emissiveMap: washT, emissiveIntensity: 0.28, transparent: true, alphaMap: washT, blending: AdditiveBlending, depthWrite: false }))

  /* ---------- the book cards ---------- */
  const bookCard = (i: number): Omit<EquipmentInfo, 'place'> => {
    const t = TITLES[i]
    const formats = t.genre === 'Magazine' ? ['Single issue', 'Annual subscription'] : t.genre === 'Stationery' ? ['1', '2', '3'] : t.size[2] >= 0.03 || t.price > 900 ? ['Hardcover', 'Paperback'] : ['Paperback', 'Hardcover']
    const priceOf = (f: string | null) => (f === 'Hardcover' && formats[0] !== 'Hardcover' ? Math.round(t.price * 1.8) : f === 'Paperback' && formats[0] === 'Hardcover' ? Math.round(t.price * 0.6) : f === 'Annual subscription' ? t.price * 10 : f && /^\d$/.test(f) ? t.price * Number(f) : t.price)
    return {
      title: t.title,
      kind: t.genre === 'Stationery' ? 'Stationery · FOLIO Paper' : t.genre === 'Magazine' ? `Magazine · ${t.author}` : `${t.genre} · ${t.author}`,
      body: `${t.blurb} Turn it to see the cover, spine and pages.`,
      specs: [t.genre === 'Magazine' || t.genre === 'Stationery' ? t.publisher : `By ${t.author}`, `Genre: ${t.genre}`, `Publisher: ${t.publisher}`, `${Math.round(t.size[0] * 1000)} × ${Math.round(t.size[1] * 1000)} mm`, `${formats[0]}: ${rupees(t.price)}`],
      inspect: () => {
        const q = new Group()
        const m = book(e, q, i, 0, 0, 0, 'spine', -PI / 4)
        void m
        return q
      },
      choices: { label: t.genre === 'Stationery' ? 'Quantity' : 'Format', options: formats },
      action: { label: 'Add to bag', run: (f) => { const p = priceOf(f ?? formats[0]); bag.push({ name: `${t.title} (${f ?? formats[0]})`, price: p }); return `Added ${t.title}, ${f ?? formats[0]}, ${rupees(p)}. ${bag.length} in your bag: pay at the counter under the arch.` } },
    }
  }
  /** A book in the shop with its card. */
  const placed = (p: Object3D, i: number, x: number, y: number, z: number, pose: 'spine' | 'face' | 'flat' = 'spine', yaw = 0, lean = 0) => {
    const b = book(e, p, i, x, y, z, pose, yaw, lean)
    info(s, b, bookCard(i), 0.002)
    return b
  }
  const byGenre = (gs: Genre[]) => TITLES.map((t, i) => [t, i] as const).filter(([t]) => gs.includes(t.genre)).map(([, i]) => i)

  /** Fills a shelf (local x from x0 to x1, its top at y, its depth along +z) as a bookshop would: runs spine-out with bookends, a face-out title on a stand, a stack lying flat, some air. */
  const fillShelf = (p: Object3D, x0: number, x1: number, y: number, pool: number[], seed: number) => {
    const r = rng(seed)
    let u = x0 + 0.03
    let n = 0
    while (u < x1 - 0.06) {
      const roll = r()
      if (roll < 0.58) {
        // A run spine-out: one to three copies of a title, then the next.
        const len = 4 + Math.floor(r() * 6)
        let placedAny = false
        for (let j = 0; j < len; j++) {
          const i = pool[Math.floor(r() * pool.length)]
          const copies = 1 + Math.floor(r() * 2)
          for (let c = 0; c < copies; c++) {
            const d = TITLES[i].size[2]
            if (u + d > x1 - 0.03) break
            placed(p, i, u + d / 2, y, SD / 2 + 0.03, 'spine')
            u += d + 0.0015
            placedAny = true
          }
        }
        if (placedAny && r() < 0.5 && u + 0.03 < x1 - 0.03) {
          // A brass bookend.
          k.box(p, 0.003, 0.14, 0.1, M.brass, u + 0.004, y + 0.07, SD / 2 + 0.03)
          k.box(p, 0.06, 0.003, 0.1, M.brass, u - 0.02, y + 0.0015, SD / 2 + 0.03)
          u += 0.04
        }
      } else if (roll < 0.8) {
        const i = pool[Math.floor(r() * pool.length)]
        const w = TITLES[i].size[0]
        if (u + w + 0.04 > x1) break
        // A face-out title on a little stand.
        k.box(p, w * 0.5, 0.004, 0.06, M.brass, u + w / 2 + 0.02, y + 0.002, SD / 2 + 0.06)
        placed(p, i, u + w / 2 + 0.02, y, SD / 2 + 0.03, 'face')
        u += w + 0.06
      } else if (roll < 0.94) {
        // A stack lying flat, spines to the room.
        const cnt = 2 + Math.floor(r() * 3)
        let yy = y
        let maxH = 0
        const ids = Array.from({ length: cnt }, () => pool[Math.floor(r() * pool.length)]).sort((a, b) => TITLES[b].size[1] - TITLES[a].size[1])
        for (const i of ids) maxH = Math.max(maxH, TITLES[i].size[1])
        if (u + maxH > x1 - 0.02) break
        for (const i of ids) {
          placed(p, i, u + maxH / 2, yy, SD / 2 + 0.03, 'flat', (r() - 0.5) * 0.06)
          yy += TITLES[i].size[2]
        }
        u += maxH + 0.04
      } else u += 0.06 + r() * 0.08
      if (++n > 40) break
    }
  }

  /* ---------- the floor: black granite, brass arcs ---------- */
  flat(g, clipped(e, u.rects[0]), Y + 0.006, M.granite, false, [], 'folio_floor')
  {
    const inside = (x: number, z: number) => x > X0 + 0.02 && x < XS - 0.02 && z > ZA + 0.02 && z < Z1 - 0.02
    for (const [r, w] of [[0.72, 0.012], [0.78, 0.006], [1.25, 0.012], [1.32, 0.006], [2.05, 0.012], [2.12, 0.006], [2.95, 0.012], [3.02, 0.006], [3.9, 0.012], [4.8, 0.012]] as const)
      floorArc(g, C1[0], C1[1], r, w, Y + 0.0075, M.brass, inside)
  }

  /* ---------- the rippled steel ceiling ---------- */
  {
    const W = XE - X0
    const D = Z1 - Z0
    const geo = new PlaneGeometry(W, D, 120, 220)
    geo.rotateX(PI / 2)
    const pos = geo.getAttribute('position')
    const r = rng(2025)
    const waves = Array.from({ length: 16 }, () => {
      const a = r() * PI
      const lam = 0.16 + r() * 0.5
      return { dx: Math.cos(a), dz: Math.sin(a), k: (2 * PI) / lam, amp: 0.006 + lam * 0.018, ph: r() * PI * 2 }
    })
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      let h = 0
      for (const w of waves) h += w.amp * Math.sin(w.k * (w.dx * x + w.dz * z) + w.ph)
      // Hammered, not wavy: the crests sharpened.
      h = Math.sign(h) * Math.pow(Math.abs(h) / 0.04, 0.7) * 0.04
      pos.setY(i, h * 0.6)
    }
    geo.computeVertexNormals()
    mesh(g, geo, M.steel, (X0 + XE) / 2, Y + H + 0.03, (Z0 + Z1) / 2, false)
    // A linear air grille near the door, as the reference.
    const gr = at(g, -2.7, Y + H + 0.005, -13.4, 0)
    k.box(gr, 0.28, 0.03, 1.0, M.black, 0, 0, 0, false)
    for (let j = 0; j < 9; j++) k.box(gr, 0.006, 0.02, 0.96, M.oakDark, -0.12 + j * 0.03, -0.012, 0, false)
  }

  /* ---------- the round soffit and its lit well ---------- */
  {
    const [cx, cz] = C1
    const RO = 1.05
    const RI = 0.72
    const bot = Y + H - 0.42
    // The outer drum of fluted oak, the underside ring, the inner drum rising to the well.
    mesh(g, fluted(RO, 0.42, 140, 0.006), M.oakDS, cx, bot + 0.21, cz, false)
    const ring = mesh(g, new RingGeometry(RI, RO, 96, 1), M.oakDS, cx, bot, cz, false)
    ring.rotation.x = PI / 2
    mesh(g, new CylinderGeometry(RI, RI, 0.34, 96, 1, true), M.oakDS, cx, bot + 0.17, cz, false)
    const well = mesh(g, new PlaneGeometry(2 * RI, 2 * RI), glow(M.well), cx, bot + 0.34, cz, false)
    well.rotation.x = PI / 2
    // Clip the well to a disc: a ring of oak covers its corners.
    const cap = mesh(g, new RingGeometry(RI - 0.001, RO - 0.006, 96, 1), M.oakDS, cx, bot + 0.339, cz, false)
    cap.rotation.x = PI / 2
    // The LED lines at both lips.
    for (const [rr, yy] of [[RI + 0.012, bot - 0.006], [RO - 0.02, bot - 0.006]] as const) {
      const t = mesh(g, new TorusGeometry(rr, 0.006, 6, 120), led, cx, yy, cz, false)
      t.rotation.x = PI / 2
    }
    // Brass edge round the outer drum.
    const be = mesh(g, new TorusGeometry(RO + 0.004, 0.008, 6, 120), M.brass, cx, bot + 0.004, cz, false)
    be.rotation.x = PI / 2
    info(s, ring, { title: 'The Round Soffit', kind: 'FOLIO · Ceiling', body: 'A drum of fluted oak hung in the rippled steel ceiling over the round counter, its centre a well of soft white light ringed with LED lines.', specs: ['2.1 m across', 'On the "Shelves & soffit" switch'] }, 0)
    lamp(s, cx, Y + H - 0.5, cz, 3.2, 5.5, '#ffe9cc')
  }

  /* ---------- the wall of books (east) ---------- */
  const BAYS = 6
  const BZ0 = ZA + 0.02
  const BZ1 = Z1 - 0.18
  const BW = (BZ1 - BZ0) / BAYS
  const SHELVES = [0.32, 0.7, 1.08, 1.46, 1.84, 2.22, 2.6, 2.98]
  const GENRES: [string, Genre[]][] = [
    ['ACADEMIC', ['Academic', 'Technology']],
    ['BUSINESS', ['Business', 'Self-development']],
    ['SCIENCE · IDEAS', ['Non-fiction', 'Science']],
    ['FICTION', ['Fiction']],
    ['INDIAN WRITING · ART', ['Indian Writing', 'Art & Design', 'Photography']],
    ['COMICS · ART TOYS', ['Comics & Graphic Novels', 'Children']],
  ]
  {
    const wall = at(g, XE, Y, (BZ0 + BZ1) / 2, -PI / 2)
    const L = BZ1 - BZ0
    // Back, top, plinth, the uprights.
    k.box(wall, L, H, 0.02, M.oak, 0, H / 2, 0.01)
    k.box(wall, L, 0.06, SD, M.oak, 0, 3.3, SD / 2)
    k.box(wall, L + 0.02, 0.025, SD + 0.01, M.oak, 0, 3.255, SD / 2 + 0.005)
    for (let b = 0; b <= BAYS; b++) k.box(wall, 0.03, 3.27, SD, M.oak, -L / 2 + b * BW, 3.27 / 2, SD / 2)
    // The end panel at the window.
    k.box(wall, 0.03, 3.3, SD + 0.02, M.oak, L / 2 + 0.015, 1.65, SD / 2 + 0.01)
    for (let b = 0; b < BAYS; b++) {
      const bx = -L / 2 + b * BW + BW / 2
      const bay = at(wall, bx, 0, 0, 0)
      const iw = BW - 0.03
      // Plinth drawers.
      const dr = new Group()
      dr.name = `drawer_folio_${b}`
      dr.userData.label = 'Stock drawer'
      dr.userData.slide = [0, 0, 0.28]
      dr.position.set(0, 0.16, SD - 0.01)
      bay.add(dr)
      k.box(dr, iw - 0.01, 0.28, 0.02, M.oak, 0, 0, 0).userData.front = true
      k.box(dr, 0.18, 0.008, 0.01, M.brass, 0, 0.08, 0.014)
      const ct = new Group()
      ct.name = 'contents'
      dr.add(ct)
      k.box(ct, iw - 0.04, 0.005, 0.28, M.oakDark, 0, -0.12, -0.15, false)
      for (let j = 0; j < 5; j++) {
        const i = byGenre(GENRES[b][1])[j % byGenre(GENRES[b][1]).length]
        book(e, ct, i, -iw / 2 + 0.08 + j * 0.15, -0.118, -0.15, 'flat')
      }
      k.box(bay, iw, 0.3, 0.01, M.oakDark, 0, 0.15, 0.02, false)
      // Shelves with their LED lines, and the light they wash down the back panel.
      for (const yy of SHELVES.slice(1)) {
        const wsh = mesh(bay, new PlaneGeometry(iw, 0.3), wash, 0, yy - 0.161, 0.022, false)
        wsh.raycast = () => {}
      }
      for (const yy of SHELVES) {
        k.box(bay, iw, 0.022, SD, shelfMat, 0, yy - 0.011, SD / 2)
        if (yy > 0.4) k.box(bay, iw - 0.02, 0.005, 0.008, led, 0, yy - 0.025, SD - 0.025, false)
      }
      // The genre plate on the top rail.
      const pl = k.tex.painted(512, 64, (c, w, h) => {
        c.fillStyle = '#c6a167'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#2a2016'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = `700 30px ${SANS}`
        ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '5px'
        c.fillText(GENRES[b][0], w / 2, h / 2 + 2)
      })
      const plate = decal(bay, wm.std({ map: pl, metalness: 0.6, roughness: 0.35 }, 0.8), 0.5, 0.0625, 0, 3.255, SD + 0.0175)
      const pool = byGenre(GENRES[b][1])
      info(s, plate, { title: GENRES[b][0], kind: 'FOLIO · Section', body: `${pool.length} titles in this bay: ${pool.map((i) => TITLES[i].title).join(', ')}.`, specs: ['Tap any book for its card', 'Stock drawer below'] }, 0.02)
      // The books (and, in the window bay, the art toys below).
      SHELVES.slice(0, -1).forEach((yy, si) => {
        if (b === BAYS - 1 && si < 4) return
        fillShelf(bay, -iw / 2, iw / 2, yy, pool, 3000 + b * 37 + si * 11)
      })
    }
    // The art toys in their cases, three to a shelf in the window bay.
    const toyBay = at(wall, -L / 2 + (BAYS - 1) * BW + BW / 2, 0, 0, 0)
    const acr = acrylicMat(e)
    const toys: [string, string, number][] = [
      ['Chrome Bear 400%', '#c9ccd2', 8900], ['Matte Black Bear', '#1b1b1c', 5900], ['Porcelain Bear', '#f1eee8', 6500],
      ['Gold Edition Bear', '#c9a35f', 12900], ['Terracotta Bear', '#b8613f', 5900], ['Midnight Blue Bear', '#1f2d55', 5900],
      ['Marble Bear', '#d9d6cf', 7900], ['Sage Bear', '#8ea58b', 5900], ['Rose Bear', '#d9a3a3', 5900],
      ['Graphite Bear', '#4a4b4f', 5900], ['Ivory Bear', '#ece4d2', 6500], ['Copper Bear', '#b87333', 9900],
    ]
    toys.forEach(([name, hex, price], j) => {
      const yy = SHELVES[Math.floor(j / 3)]
      const metal = /Chrome|Gold|Copper/.test(name)
      const body = wm.std({ color: hex, metalness: metal ? 1 : 0, roughness: metal ? 0.18 : 0.35 }, metal ? 1.4 : 0.4)
      const t = artToy(toyBay, body, M.black, acr, -0.3 + (j % 3) * 0.3, yy, SD / 2 + 0.02)
      info(s, t, {
        title: name, kind: 'Art toy · Designer vinyl', body: 'A collectible designer bear figure, 28 cm, in a clear acrylic display case: a limited edition from the FOLIO art-toy wall.',
        specs: [metal ? 'Metallic finish over ABS' : 'Vinyl, hand-finished', 'With acrylic case and certificate', rupees(price)],
        choices: { label: 'Quantity', options: ['1', '2'] },
        action: { label: 'Add to bag', run: (q) => { const n = Number(q ?? 1); for (let c = 0; c < n; c++) bag.push({ name, price }); return `Added ${n} × ${name}. Pay at the counter.` } },
      }, 0.004)
    })
    e.shade.foot(XS, BZ0, XS, BZ1, Y + 0.01, 0.2, 0.3)
  }

  /* ---------- the arch wall (south) and the checkout ---------- */
  {
    const AX = -1.75
    const AW = 1.62
    const spring = 1.78
    const wallD = Z0 - ZA
    const sh = new Shape()
    const xa = X0
    const xb = XE
    sh.moveTo(xa, 0)
    sh.lineTo(xb, 0)
    sh.lineTo(xb, H)
    sh.lineTo(xa, H)
    sh.closePath()
    const hole = new Path()
    hole.moveTo(AX - AW / 2, 0.0001)
    hole.lineTo(AX + AW / 2, 0.0001)
    hole.lineTo(AX + AW / 2, spring)
    hole.absarc(AX, spring, AW / 2, 0, PI, false)
    hole.lineTo(AX - AW / 2, 0.0001)
    sh.holes.push(hole)
    // Shape (x, y) in plan x and height, extruded from the party wall out to the arch wall's face.
    mesh(g, new ExtrudeGeometry(sh, { depth: wallD, bevelEnabled: false, curveSegments: 40 }), M.oak, 0, Y, Z0)
    k.box(g, AW + 0.02, H, 0.01, M.oakDark, AX, Y + H / 2, Z0 + 0.006, false)
    // Flutes on the wall's face: half-round ribs of oak every 45 mm either side of the arch.
    const ribs = new CylinderGeometry(0.011, 0.011, H, 8, 1, false, 0, PI)
    for (let x = X0 + 0.03; x < XE - 0.02; x += 0.045) {
      if (x > AX - AW / 2 - 0.02 && x < AX + AW / 2 + 0.02) continue
      const rb = mesh(g, ribs, M.oak, x, Y + H / 2, ZA, false)
      rb.rotation.y = -PI / 2
    }
    // Over the arch, ribs from the arch's crown up to the ceiling.
    for (let x = AX - AW / 2; x <= AX + AW / 2 + 0.001; x += 0.045) {
      const top = spring + Math.sqrt(Math.max(0, (AW / 2) ** 2 - (x - AX) ** 2))
      const h = H - top
      if (h < 0.02) continue
      const rb = mesh(g, new CylinderGeometry(0.011, 0.011, h, 8, 1, false, 0, PI), M.oak, x, Y + top + h / 2, ZA, false)
      rb.rotation.y = -PI / 2
    }
    // A brass line round the arch.
    const arcLine = mesh(g, new TorusGeometry(AW / 2 + 0.012, 0.006, 6, 60, PI), M.brass, AX, Y + spring, ZA + 0.012, false)
    void arcLine
    for (const sx of [-1, 1]) k.box(g, 0.012, spring, 0.012, M.brass, AX + sx * (AW / 2 + 0.012), Y + spring / 2, ZA + 0.012, false)

    // Inside the arch: the lit grid of oak cubbies, one face-out book in each.
    const back = Z0 + 0.03
    const gx0 = AX - 0.68
    const cols = 5
    const rows = 3
    const cw = 1.36 / cols
    const chh = 0.3
    const gy0 = 1.22
    k.box(g, 1.36, rows * chh, 0.02, glow(M.cubby), AX, Y + gy0 + (rows * chh) / 2, back + 0.01)
    for (let c = 0; c <= cols; c++) k.box(g, 0.02, rows * chh, 0.24, M.oak, gx0 + c * cw, Y + gy0 + (rows * chh) / 2, back + 0.12)
    for (let rr = 0; rr <= rows; rr++) k.box(g, 1.38, 0.02, 0.24, M.oak, AX, Y + gy0 + rr * chh, back + 0.12)
    const picks = [0, 13, 18, 25, 7, 34, 29, 8, 19, 31, 15, 3, 26, 33, 9]
    picks.forEach((i, j) => placed(g, i, gx0 + (j % cols) * cw + cw / 2, Y + gy0 + Math.floor(j / cols) * chh + 0.012, back + 0.12, 'face'))
    // The bestseller screen hung in the arch's head.
    const lists: [string, number[]][] = [
      ['Bestsellers · Fiction', byGenre(['Fiction', 'Indian Writing']).slice(0, 6)],
      ['Bestsellers · Non-fiction', byGenre(['Non-fiction', 'Science', 'Business', 'Self-development']).slice(0, 6)],
      ['New in · Art & Comics', byGenre(['Art & Design', 'Photography', 'Comics & Graphic Novels']).slice(0, 6)],
    ]
    const shots = lists.map(([head, ids]) => k.tex.painted(768, 256, (c, w, h) => {
      c.fillStyle = '#0d0d0f'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#e9d6b0'
      c.font = `600 34px ${SERIF}`
      c.textAlign = 'left'
      c.fillText(head, 24, 44)
      c.fillStyle = 'rgba(233,214,176,.4)'
      c.fillRect(24, 56, w - 48, 1)
      c.font = `500 19px ${SANS}`
      ids.forEach((i, j) => {
        const col = j % 2
        const row = Math.floor(j / 2)
        c.fillStyle = '#f1ece2'
        c.fillText(`${j + 1}. ${TITLES[i].title}`, 24 + col * 372, 96 + row * 54, 300)
        c.fillStyle = '#9b8f7d'
        c.font = `500 15px ${SANS}`
        c.fillText(`${TITLES[i].author.split('&')[0].trim()} · ${rupees(TITLES[i].price)}`, 24 + col * 372, 118 + row * 54, 300)
        c.font = `500 19px ${SANS}`
      })
    }))
    const scr = glow(wm.std({ map: shots[0], emissive: '#ffffff', emissiveMap: shots[0], emissiveIntensity: 0.7, roughness: 0.25 }, 0.2))
    let si = 0
    const sy = Y + 2.3
    for (const sx of [-0.3, 0.3]) k.cyl(g, 0.003, 0.003, Y + spring + AW / 2 - sy, M.black, AX + sx, (Y + spring + AW / 2 + sy) / 2, ZA - 0.2, 6)
    k.box(g, 0.76, 0.3, 0.03, M.black, AX, sy, ZA - 0.2)
    const sb = button(g, 'screen', 'Bestseller screen', 'Next list', AX, sy, ZA - 0.184, () => {
      si = (si + 1) % shots.length
      scr.map = shots[si]
      scr.emissiveMap = shots[si]
      scr.needsUpdate = true
      show({ title: lists[si][0], kind: 'FOLIO · This week', body: 'Tap the screen again for the next list; tap any book on the shelves for its card.', specs: lists[si][1].map((i, j) => `${j + 1}. ${TITLES[i].title}, ${TITLES[i].author} · ${rupees(TITLES[i].price)}`) })
    }, 'folio')
    mesh(sb, new PlaneGeometry(0.73, 0.26), scr, 0, 0, 0, false)

    // The checkout counter, its front fluted, a dark oak top; the till to the staff.
    const cz = -15.05
    const cl = 1.4
    const c = at(g, AX, Y, cz, 0)
    k.box(c, cl, 0.96, 0.5, M.oak, 0, 0.48, 0)
    for (let x = -cl / 2 + 0.02; x < cl / 2 - 0.01; x += 0.04) {
      const rb = mesh(c, new CylinderGeometry(0.012, 0.012, 0.9, 8, 1, false, 0, PI), M.oak, x, 0.49, 0.25, false)
      rb.rotation.y = -PI / 2
    }
    k.box(c, cl + 0.06, 0.04, 0.56, M.oakDark, 0, 0.98, 0)
    k.box(c, cl + 0.06, 0.008, 0.008, M.brass, 0, 0.958, 0.282, false)
    k.box(c, cl - 0.1, 0.006, 0.01, led, 0, 0.04, 0.27, false)
    e.shade.rect(AX, Y + 0.012, cz, cl, 0.56, 0, 0.45)
    const d = new Group()
    d.name = 'drawer_folio_till'
    d.userData.label = 'Cash drawer'
    d.userData.slide = [0, 0, -0.3]
    d.position.set(0.3, 0.86, -0.25)
    c.add(d)
    k.box(d, 0.42, 0.1, 0.016, M.oak, 0, 0, -0.008).userData.front = true
    k.box(d, 0.14, 0.008, 0.01, M.brass, 0, 0, -0.02)
    const dc = new Group()
    dc.name = 'contents'
    d.add(dc)
    k.box(dc, 0.4, 0.006, 0.36, M.black, 0, -0.045, 0.18, false)
    for (let j = 0; j < 4; j++) k.box(dc, 0.06, 0.02, 0.1, M.oakDark, -0.12 + j * 0.08, -0.035, 0.12, false)
    // Till screen to the staff, card terminal and a bookmark stand to the customer, a few books.
    const till = at(c, -0.35, 1.0, -0.08, PI)
    k.box(till, 0.08, 0.012, 0.1, M.black, 0, 0.006, 0)
    k.box(till, 0.02, 0.18, 0.02, M.black, 0, 0.1, -0.01)
    const tsc = at(till, 0, 0.27, 0)
    tsc.rotation.x = -0.2
    k.soft(tsc, 0.34, 0.23, 0.02, 0.008, M.black, 0, 0, 0)
    mesh(tsc, new PlaneGeometry(0.32, 0.21), M.screen, 0, 0, 0.011, false)
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = bag.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Checkout', kind: 'FOLIO · Counter',
        body: bag.length ? 'Every book is wrapped in FOLIO paper with a bookmark; pay by card, UPI or wallet.' : 'Your bag is empty: tap any book, choose a format and add it, then pay here.',
        specs: bag.length ? [...bag.map((l) => `${l.name} · ${rupees(l.price)}`), `Total ${rupees(total)}`] : ['Cards, UPI and wallets', 'Gift wrapping, free', 'Orders for any book in print'],
        choices: bag.length ? { label: 'Gift wrap', options: ['No, thank you', 'Gift wrap it'] } : undefined,
        action: bag.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = bag.length; bag.length = 0; return `Paid ${rupees(total)} for ${n} ${n === 1 ? 'item' : 'items'}${q === 'Gift wrap it' ? ', gift wrapped' : ''}. Happy reading.` } } : undefined,
      }
    }
    const tp = at(c, 0.42, 1.0, 0.12, 0)
    const pb = button(tp, 'pay', 'Card terminal', 'Check out', 0, 0.03, 0, () => show(checkout()), 'folio')
    k.soft(pb, 0.08, 0.03, 0.15, 0.012, M.black, 0, 0, 0).rotation.x = 0.25
    mesh(pb, new PlaneGeometry(0.06, 0.05), glow(wm.std({ color: '#141e14', emissive: '#c6a167', emissiveIntensity: 0.4, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    placed(c, 18, 0.05, 1.0, 0.1, 'flat', 0.3)
    placed(c, 19, 0.0, 1.0 + TITLES[18].size[2], 0.1, 'flat', 0.15)
    info(s, c.children[0], { title: 'Checkout Counter', kind: 'FOLIO · Counter', body: 'Fluted oak under the arch: tap the card terminal to see your bag and pay; the cash drawer opens on the staff side.', specs: ['Gift wrapping, free', 'Special orders in 5 days'] }, 0)
    lamp(s, AX, Y + 2.6, -14.7, 2.4, 4.0, '#ffdcae')

    // The leather reading chair beside the arch.
    const ch = at(g, -3.08, Y, -14.95, PI * 0.8)
    armchair(wm, ch, M.leather)
    e.shade.rect(-3.08, Y + 0.012, -14.95, 0.85, 0.8, 0, 0.4)
    info(s, ch, { title: 'Reading Chair', kind: 'FOLIO · Seating', body: 'A deep leather club chair by the arch: sit and read the first chapter before you buy.', specs: ['Aniline leather, brass feet'] }, 0.02)
  }

  /* ---------- the round counter and the small drum ---------- */
  {
    const [cx, cz] = C1
    const R0 = 0.55
    const c = at(g, cx, Y, cz, 0)
    mesh(c, fluted(R0, 0.78, 70, 0.007), M.oak, 0, 0.42, 0)
    k.cyl(c, R0 - 0.01, R0 - 0.01, 0.03, M.oakDark, 0, 0.015, 0, 64)
    k.cyl(c, R0 + 0.04, R0 + 0.04, 0.04, M.oakDark, 0, 0.83, 0, 64)
    const rim = mesh(c, new TorusGeometry(R0 + 0.04, 0.012, 8, 96), M.brass, 0, 0.83, 0, false)
    rim.rotation.x = PI / 2
    const rim2 = mesh(c, new TorusGeometry(R0 + 0.002, 0.006, 6, 96), M.brass, 0, 0.78, 0, false)
    rim2.rotation.x = PI / 2
    k.cyl(c, R0 - 0.02, R0 - 0.02, 0.006, led, 0, 0.032, 0, 64)
    // The second tier on a post.
    k.cyl(c, 0.07, 0.07, 0.48, M.oakDark, 0, 1.09, 0, 24)
    k.cyl(c, 0.3, 0.3, 0.03, M.oakDark, 0, 1.33, 0, 48)
    const rim3 = mesh(c, new TorusGeometry(0.3, 0.008, 6, 64), M.brass, 0, 1.33, 0, false)
    rim3.rotation.x = PI / 2
    e.shade.rect(cx, Y + 0.012, cz, 1.2, 1.2, 0, 0.45)
    // On the top: new titles laid in a ring, a stack or two.
    const top = [26, 30, 13, 18, 0, 9, 34, 19]
    top.forEach((i, j) => {
      const a = (j / top.length) * PI * 2 + 0.2
      const rr = 0.42
      placed(c, i, Math.cos(a) * rr, 0.85, Math.sin(a) * rr, 'flat', -a + PI / 2)
    })
    ;[14, 15, 16].forEach((i, j) => placed(c, i, 0.0, 0.85 + j * 0.034, 0.18, 'flat', 0.2 * j))
    // The upper tier: titles standing face-out round the post.
    const up = [6, 7, 20, 1, 4, 27]
    up.forEach((i, j) => {
      const a = (j / up.length) * PI * 2
      placed(c, i, Math.sin(a) * 0.2, 1.345, Math.cos(a) * 0.2, 'face', a)
    })
    info(s, c.children[0], { title: 'The Round Counter', kind: 'FOLIO · New & noteworthy', body: 'A fluted oak drum with a brass rim: the month\'s new and noteworthy titles laid out on its top, staff picks standing on the tier above.', specs: ['1.2 m across', 'Tap any book'] }, 0)

    // The small drum in the window: magazines, notebooks and pencils.
    const sx = -3.12
    const sz = -10.0
    const d = at(g, sx, Y, sz, 0)
    const r1 = 0.3
    mesh(d, fluted(r1, 0.74, 40, 0.006), M.oak, 0, 0.4, 0)
    k.cyl(d, r1 + 0.03, r1 + 0.03, 0.035, M.oakDark, 0, 0.785, 0, 48)
    const dr = mesh(d, new TorusGeometry(r1 + 0.03, 0.01, 8, 64), M.brass, 0, 0.785, 0, false)
    dr.rotation.x = PI / 2
    k.cyl(d, r1 - 0.01, r1 - 0.01, 0.03, M.oakDark, 0, 0.015, 0, 48)
    e.shade.rect(sx, Y + 0.012, sz, 0.66, 0.66, 0, 0.45)
    const mags = [40, 41, 42, 43, 44, 45]
    mags.slice(0, 3).forEach((i, j) => placed(d, i, -0.13 + j * 0.02, 0.803 + j * 0.006, -0.08 + j * 0.03, 'flat', PI / 2 + (j - 1) * 0.25))
    mags.slice(3).forEach((i, j) => placed(d, i, 0.12 - j * 0.02, 0.803 + j * 0.008, 0.1, 'flat', -PI / 2 + (j - 1) * 0.2))
    placed(d, 46, -0.08, 0.803 + 0.025, -0.05, 'flat', 0.6)
    placed(d, 48, 0.14, 0.803 + 0.03, -0.12, 'flat', -0.4)
    // A brass cup of pencils.
    const cup = at(d, 0.0, 0.803, 0.18, 0)
    k.cyl(cup, 0.035, 0.032, 0.09, M.brass, 0, 0.045, 0, 20)
    const pr = rng(61)
    for (let j = 0; j < 9; j++) {
      const pc = mesh(cup, new CylinderGeometry(0.0035, 0.0035, 0.17, 6), wm.std({ color: ['#2b2b2b', '#1f3550', '#7a3b24', '#2f5a46'][j % 4], roughness: 0.5 }, 0.2), (pr() - 0.5) * 0.04, 0.1, (pr() - 0.5) * 0.04, false)
      pc.rotation.set((pr() - 0.5) * 0.25, 0, (pr() - 0.5) * 0.25)
    }
    info(s, cup, { title: 'FOLIO Pencils', kind: 'Stationery', body: 'HB cedar pencils in four colours, sold singly or in a tin of twelve.', specs: ['₹ 60 each', 'Tin of 12, ₹ 650'], choices: { label: 'Buy', options: ['Single pencil', 'Tin of 12'] }, action: { label: 'Add to bag', run: (q) => { const p = q === 'Tin of 12' ? 650 : 60; bag.push({ name: `FOLIO Pencils (${q ?? 'Single pencil'})`, price: p }); return `Added ${q ?? 'a pencil'}. Pay at the counter.` } } }, 0.01)
    lamp(s, -1.4, Y + 2.9, -13.0, 3.0, 5.5, '#ffe6c4')
  }

  /* ---------- the fronts: glass to the west spine (x −3.6) with the door, glass to the rear gallery (z −9.3) ---------- */
  {
    box(s, X0 - 0.075, X0 + 0.075, Y + e.ceiling, soffit, -16.0, Z1 + 0.075, e.m.wallPaint)
    box(s, X0, 0.0, Y + e.ceiling, soffit, Z1 - 0.075, Z1 + 0.075, e.m.wallPaint)
    box(s, X0 - 0.03, X0 + 0.03, Y + H, Y + e.ceiling, -16.0, Z1, M.oakDark)
    box(s, X0, 0.0, Y + H, Y + e.ceiling, Z1 - 0.03, Z1 + 0.03, M.oakDark)
    // The fascias: dark oak, FOLIO in brass on both fronts.
    const fasciaT = k.tex.painted(1024, 192, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.fillStyle = '#d8b67a'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `600 112px ${SERIF}`
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '28px'
      c.fillText('FOLIO', w / 2, h * 0.42)
      c.font = `600 26px ${SANS}`
      ;(c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '12px'
      c.fillText('BOOKS · PAPER · ART', w / 2, h * 0.84)
    })
    const fm = glow(wm.std({ map: fasciaT, transparent: true, alphaTest: 0.35, emissive: '#ffd08a', emissiveMap: fasciaT, emissiveIntensity: 0.45, metalness: 0.7, roughness: 0.3 }, 0.9))
    k.box(g, 0.12, 0.6, 6.82, M.oakDark, X0 - 0.02, Y + 3.3, -12.65)
    k.box(g, 3.72, 0.6, 0.12, M.oakDark, -1.8, Y + 3.3, Z1 + 0.02)
    decal(g, fm, 1.5, 0.28, X0 - 0.082, Y + 3.3, -12.65, -PI / 2)
    decal(g, fm, 1.5, 0.28, -1.8, Y + 3.3, Z1 + 0.082, 0)
    const fr = M.brass
    box(s, X0 - 0.03, X0 + 0.03, Y + 2.95, Y + 3.0, -15.98, Z1, fr)
    for (const z of [-15.48, -13.57, -11.73, -10.5, -9.32]) box(s, X0 - 0.03, X0 + 0.03, Y, Y + 2.95, z - 0.02, z + 0.02, fr)
    box(s, X0 - 0.03, X0 + 0.03, Y, Y + 3.0, -15.98, -15.5, M.oakDark)
    pane(s, g, X0, -15.46, X0, -13.59, Y + 0.02, Y + 2.95)
    pane(s, g, X0, -11.71, X0, -10.52, Y + 0.02, Y + 2.95)
    pane(s, g, X0, -10.48, X0, -9.34, Y + 0.02, Y + 2.95)
    box(s, X0 - 0.03, X0 + 0.03, Y + 2.62, Y + 2.67, -13.55, -11.75, fr)
    pane(s, g, X0, -13.55, X0, -11.75, Y + 2.67, Y + 2.95)
    swingLeaf(s, at(g, X0, Y, -13.55, -PI / 2), 'folio_r', 0.9, 2.6, fr, -PI / 2, true)
    swingLeaf(s, at(g, X0, Y, -11.75, PI / 2), 'folio_l', 0.9, 2.6, fr, PI / 2, true)
    box(s, X0 - 0.15, X0 + 0.15, Y, Y + 0.008, -13.55, -11.75, fr, false)
    box(s, X0, XE, Y + 2.95, Y + 3.0, Z1 - 0.03, Z1 + 0.03, fr)
    for (const x of [-3.58, -2.42, -1.24, -0.09]) box(s, x - 0.02, x + 0.02, Y, Y + 2.95, Z1 - 0.03, Z1 + 0.03, fr)
    pane(s, g, -3.56, Z1, -2.44, Z1, Y + 0.02, Y + 2.95)
    pane(s, g, -2.4, Z1, -1.26, Z1, Y + 0.02, Y + 2.95)
    pane(s, g, -1.22, Z1, -0.11, Z1, Y + 0.02, Y + 2.95)
    e.shade.foot(X0 - 0.06, -16.0, X0 - 0.06, Z1, Y + 0.01, 0.2, 0.25)
    e.shade.foot(X0, Z1 + 0.06, 0.0, Z1 + 0.06, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  lamp(s, -0.9, Y + 2.6, -12.4, 2.4, 4.5, '#ffe2b8')
  {
    const sw = new Group()
    sw.position.set(X0 + 0.32, Y + 1.2, ZA + 0.001)
    g.add(sw)
    const plate = switchPlate(k, sw, 'folio', ['switch', 'switch'], { plate: M.brass, rocker: M.brass, dark: M.oakDark, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_folio_0') o.userData.label = 'Shop lights'
      if (o.name === 'switch_folio_1') o.userData.label = 'Shelves & soffit'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  void spot
  void bookGeometry
  return s
}
