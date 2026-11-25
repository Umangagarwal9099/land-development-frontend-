import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry, type Material } from 'three'
import type { EquipmentInfo } from '../../../../../../../store/info'
import { downlight } from '../architecture'
import { diningChair, longTable, roundTable, banquette } from '../furniture'
import { plantedFicus, plantedPalm } from '../plants'
import { bx, clipped, type FloorCtx } from '../shell'
import { DINING, type Rect, type Unit } from '../units'
import { info } from './cafe'
import { ledChannel, panel, resetPanels } from './gameArt'
import { directoryArt, foodMaterials, rupees, type FoodMaterials } from './foodKit'
import {
  aBoard, binStation, condimentStation, counterCard, fasciaBand, hood, menuRun, padRing, posStation, ringPendants,
  servingCounter, sneezeGuard, stallNumber, trayStack,
} from './foodGear'
import { KIOSKS, RECIPES, DIRECTORY, type Recipe, type Stall } from './foodOutlets'
import { at, flat, lamp, lightSwitch, mesh, openShop, PI, type Shop } from './kit'

/*
 * THE FOOD COURT — the fourth floor's fifteen kitchens, four counters and its dining hall, built
 * into the units the plan lets (see ../units.ts, FloorPlan 4). Every kitchen is the same piece of
 * construction: a tiled stall with its cook line and extraction canopy along the back wall, a
 * stone-topped serving counter with a heated or chilled display and a tray slide across the
 * front, a lit fascia and a run of menu boards over it, and a numbered lantern hung in the hall.
 * What changes from one to the next is the recipe in ./foodOutlets.ts — its palette, its finishes,
 * what stands on its cook line and what it sells.
 *
 * Between them the hall itself: large-format porcelain in a dark border with brass inlay, timber
 * rafts and rings of light over the tables, banquette bays and a communal table, the condiment
 * and tray-return stations, planting, and the directory at the way in.
 */

/* ---------- ordering ---------- */

const tray = { lines: [] as string[], total: 0, token: 40 }

function orderCard(r: Recipe, unit: string): Omit<EquipmentInfo, 'place'> {
  const options = r.menu.flatMap((sec) => sec.items.map(([n, p]) => `${n} · ${rupees(p)}`))
  const price = (pick: string) => {
    for (const sec of r.menu) for (const [n, p] of sec.items) if (pick.startsWith(n)) return p
    return 0
  }
  return {
    title: `${r.brand} · order`,
    kind: `Food court ${unit} · stall ${r.no} · ${r.tag}`,
    body: `${r.note[1]} Order at the counter, pay by card or UPI, and collect on the number called; trays are returned to the stations in the hall.`,
    specs: [...r.note[2], 'Open 10.00 to 22.30', 'FSSAI licensed; allergen list at the counter'],
    choices: { label: 'Order', options },
    action: {
      label: 'Add to tray',
      run: (pick) => {
        if (!pick) return 'Choose something from the board first.'
        const p = price(pick)
        tray.lines.push(pick)
        tray.total += p
        tray.token += 1
        return `${pick} added at ${r.brand}. Token ${tray.token} — collect at stall ${r.no}. Your tray now holds ${tray.lines.length} item${tray.lines.length === 1 ? '' : 's'}, ${rupees(tray.total)} in all.`
      },
    },
  }
}

const note = (title: string, kind: string, body: string, specs: string[]): Omit<EquipmentInfo, 'place'> => ({ title, kind, body, specs })

/* ---------- the build ---------- */

export function buildFoodCourt(e: FloorCtx, units: Unit[]) {
  resetPanels()
  tray.lines.length = 0
  tray.total = 0
  tray.token = 40
  const u: Unit = {
    id: 'FOOD', name: 'Food Court', use: '', kind: 'shop',
    rects: [DINING, ...units.flatMap((x) => x.rects)], fronts: [],
  }
  const s = openShop(e, u)
  const fm = foodMaterials(e)
  diningHall(s, fm)
  for (const unit of units) {
    const r = RECIPES[unit.id]
    if (r) stall(s, fm, unit, r)
    const k = KIOSKS[unit.id]
    if (k) counterIsland(s, fm, unit, k)
  }
  hallLight(s, fm)
  return s
}

/* ---------- a stall's frame ---------- */

interface Bay extends Stall {
  /** The front line's centre in the floor's own frame, and the way the stall faces. */
  cx: number
  cz: number
  yaw: number
}

/** The local frame of an outlet: +x along its serving front, +z out into the hall. */
function bayOf(s: Shop, fm: FoodMaterials, u: Unit): Bay {
  const [x0, x1, z0, z1] = u.rects[0]
  const f = u.fronts[0]
  const g = new Group()
  g.name = `stall_${u.id.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
  s.g.add(g)
  if (f.axis === 'x') {
    const out = f.at > (x0 + x1) / 2 ? 1 : -1
    const cz = (f.from + f.to) / 2
    g.position.set(f.at, s.y, cz)
    g.rotation.y = out > 0 ? PI / 2 : -PI / 2
    return { fm, g, y: 0, W: f.to - f.from, D: x1 - x0, cx: f.at, cz, yaw: g.rotation.y }
  }
  const out = f.at > (z0 + z1) / 2 ? 1 : -1
  const cx = (f.from + f.to) / 2
  g.position.set(cx, s.y, f.at)
  g.rotation.y = out > 0 ? 0 : PI
  return { fm, g, y: 0, W: f.to - f.from, D: z1 - z0, cx, cz: f.at, yaw: g.rotation.y }
}

/** A box in a stall's own frame, with y measured from the floor. */
const B = (st: Stall, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: Material, cast = true) => {
  const w = x1 - x0
  const h = y1 - y0
  const d = z1 - z0
  if (w < 1e-3 || h < 1e-3 || d < 1e-3) return null
  return mesh(st.g, new BoxGeometry(w, h, d), mat, (x0 + x1) / 2, st.y + (y0 + y1) / 2, (z0 + z1) / 2, cast)
}

/* ---------- one stall ---------- */

const HEAD = 2.78
const HEAD_TOP = 3.62

function stall(s: Shop, fm: FoodMaterials, u: Unit, r: Recipe) {
  const st = bayOf(s, fm, u)
  const { g, y, W, D } = st
  const TOP = 3.9
  const tile = fm.tile(r.tile)
  const wash = fm.wash(r.wash)
  const hw = W / 2

  /* floor, linings and the splashback */
  B(st, -hw + 0.03, hw - 0.03, 0.004, 0.012, -D + 0.04, 0.0, r.floor(fm), false)
  B(st, -hw + 0.03, hw - 0.03, 0, 0.1, -D + 0.04, -D + 0.1, fm.inox, false)
  for (const sx of [-1, 1]) {
    B(st, sx * (hw - 0.07), sx * (hw - 0.01), 0, 1.8, -D + 0.04, 0, tile, false)
    B(st, sx * (hw - 0.07), sx * (hw - 0.01), 1.8, TOP, -D + 0.04, 0, wash, false)
    B(st, sx * (hw - 0.085), sx * (hw - 0.055), 1.78, 1.84, -D + 0.04, 0, fm.brass, false)
  }
  B(st, -hw + 0.04, hw - 0.04, 0, 2.2, -D + 0.04, -D + 0.1, tile, false)
  B(st, -hw + 0.04, hw - 0.04, 2.2, TOP, -D + 0.04, -D + 0.1, wash, false)
  B(st, -hw + 0.22, hw - 0.22, 0.92, 1.68, -D + 0.1, -D + 0.13, fm.inox, false)
  for (const yb of [0.92, 1.68]) B(st, -hw + 0.22, hw - 0.22, yb - 0.015, yb + 0.015, -D + 0.1, -D + 0.15, fm.inoxDark, false)
  // A coved skirting where the tile meets the floor, as a kitchen must have.
  for (const sx of [-1, 1]) B(st, sx * (hw - 0.11), sx * (hw - 0.07), 0, 0.12, -D + 0.04, 0, fm.inox, false)

  /* the cook line and its canopy */
  const line = new Group()
  line.name = `line_${u.id.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
  g.add(line)
  r.line({ ...st, g: line })
  hood(fm, g, 0, y, -D + 0.62, 0, W - 0.26, 1.15, 2.52)

  /* the serving counter and what stands on it */
  const front = new Group()
  front.name = `pass_${u.id.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
  g.add(front)
  const counter = servingCounter(fm, front, 0, y, -0.42, 0, W - 0.22, 0.72, r.body(fm), r.top(fm), fm.brass)
  sneezeGuard(fm, front, -0.1, y + 1.08, -0.72, 0, Math.min(W - 1.0, 1.9))
  r.front({ ...st, g: front })
  posStation(fm, front, hw - 0.42, y + 1.08, -0.3, 0)
  trayStack(fm, front, -hw + 0.4, y + 1.08, -0.32, 0)
  counterCard(fm, front, u.id, hw - 0.95, y + 1.1, -0.2, 0, 0.3, `Stall ${r.no}`, r.tag, r.bg, r.ink, r.accent)

  /* the head over the counter: the fascia, the menu boards and the lit soffit under it */
  B(st, -hw, hw, HEAD, HEAD_TOP, -0.22, 0.0, fm.std({ color: '#17150f', roughness: 0.7 }, 0.15), false)
  B(st, -hw, hw, HEAD - 0.06, HEAD, -0.24, 0.02, fm.brass, false)
  fasciaBand(fm, g, u.id, 0, y + (HEAD + HEAD_TOP) / 2, 0.03, 0, Math.min(W - 0.3, 3.2), 0.56, r.brand, r.tag, u.id, r.bg, r.ink, r.accent, r.script)
  menuRun(fm, g, u.id, 0, y + 2.3, -0.66, 0, Math.min(W - 0.4, 3.1), 0.72, r.menu, '#15130f', '#f2ead8', r.accent)
  ledChannel(fm, g, [-hw + 0.1, y + HEAD - 0.08, -0.3], [hw - 0.1, y + HEAD - 0.08, -0.3], '#ffd9a0', true, 0.045)

  /* the stall's own ceiling raft, and its number hung in the hall */
  flat(g, [[-hw + 0.04, -D + 0.1], [hw - 0.04, -D + 0.1], [hw - 0.04, -0.06], [-hw + 0.04, -0.06]], y + TOP, fm.std({ color: '#1b1917', roughness: 0.9 }, 0.05), true, [], 'stall_ceiling')
  for (let i = 0; i < 2; i++) downlight(s.e, g, 0, y + TOP, -D + 0.6 + i * 0.9)
  stallNumber(fm, g, u.id, 0, y + 2.5, 0.8, 0, r.no, 2.08)

  /* what can be tapped: the counter, and the kitchen behind it */
  info(s, counter, orderCard(r, u.id))
  info(s, line, note(`${r.brand} · ${r.note[0]}`, `Food court ${u.id} · the kitchen`, r.note[1], r.note[2]))
}

/* ---------- one of the four counters in the hall ---------- */

function counterIsland(s: Shop, fm: FoodMaterials, u: Unit, r: Recipe) {
  const [x0, x1, z0, z1] = u.rects[0]
  const cx = (x0 + x1) / 2
  const cz = (z0 + z1) / 2
  const along = x1 - x0 >= z1 - z0
  const W = (along ? x1 - x0 : z1 - z0) + 0.28
  const Dp = (along ? z1 - z0 : x1 - x0) + 0.22
  const g = at(s.g, cx, s.y, cz, along ? 0 : PI / 2)
  g.name = `kiosk_${u.id.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
  const st: Stall = { fm, g, y: 0, W, D: Dp }
  padRing(fm, g, 0, 0, 0, Math.max(W, Dp) / 2 + 0.25)
  // An island counter served from both long sides, with a back-bar spine down the middle.
  const counter = servingCounter(fm, g, 0, 0, Dp / 2 - 0.36, 0, W, 0.72, r.body(fm), r.top(fm), fm.brass, false)
  servingCounter(fm, g, 0, 0, -Dp / 2 + 0.36, PI, W, 0.72, r.body(fm), r.top(fm), fm.brass, false)
  mesh(g, new BoxGeometry(W - 0.3, 1.02, Dp - 1.5), fm.std({ color: '#201d1a', roughness: 0.7 }, 0.15), 0, 0.51, 0, false)
  mesh(g, new BoxGeometry(W - 0.26, 0.05, Dp - 1.44), r.top(fm), 0, 1.05, 0, false)
  r.line(st)
  posStation(fm, g, W / 2 - 0.45, 1.08, Dp / 2 - 0.3, 0)
  // The lit canopy over it, hung on four rods, with the brand on all four faces.
  const canopy = at(g, 0, 2.66, 0)
  mesh(canopy, new BoxGeometry(W + 0.4, 0.42, Dp + 0.4), fm.std({ color: '#17150f', roughness: 0.7 }, 0.15), 0, 0, 0, false)
  mesh(canopy, new BoxGeometry(W + 0.46, 0.045, Dp + 0.46), fm.brass, 0, -0.22, 0, false)
  for (const sz of [-1, 1]) mesh(canopy, new BoxGeometry(W + 0.3, 0.025, 0.07), fm.warmStrip, 0, -0.25, (sz * (Dp + 0.3)) / 2, false)
  for (const sx of [-1, 1]) mesh(canopy, new BoxGeometry(0.07, 0.025, Dp + 0.3), fm.warmStrip, (sx * (W + 0.3)) / 2, -0.25, 0, false)
  mesh(canopy, new BoxGeometry(W + 0.2, 0.03, Dp + 0.2), fm.std({ color: '#2a2622', roughness: 0.9 }, 0.05), 0, -0.235, 0, false)
  for (const dx of [-W / 3, 0, W / 3]) for (const dz of [-Dp / 4, Dp / 4]) downlight(s.e, canopy, dx, -0.235, dz)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(canopy, new CylinderGeometry(0.01, 0.01, 1.9, 6), fm.inox, (sx * (W + 0.3)) / 2, 1.2, (sz * (Dp + 0.3)) / 2, false)
  for (const [w, d, ry] of [[W + 0.4, (Dp + 0.4) / 2 + 0.01, 0], [W + 0.4, -(Dp + 0.4) / 2 - 0.01, PI], [Dp + 0.4, 0, PI / 2], [Dp + 0.4, 0, -PI / 2]] as [number, number, number][]) {
    const face = at(canopy, ry === 0 || ry === PI ? 0 : ((ry > 0 ? 1 : -1) * (W + 0.42)) / 2, 0, ry === 0 || ry === PI ? d : 0, ry)
    mesh(face, new PlaneGeometry(Math.min(w - 0.2, 2.6), 0.36), panel(fm, `kfascia_${u.id}`, 768, 106, (c, cw, ch) => {
      c.fillStyle = r.bg
      c.fillRect(0, 0, cw, ch)
      c.fillStyle = r.accent
      c.fillRect(0, ch - 4, cw, 4)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = r.ink
      c.font = `800 ${ch * 0.44}px "Manrope Variable", Arial, sans-serif`
      c.fillText(r.brand.toUpperCase(), cw / 2, ch * 0.42)
      c.fillStyle = r.accent
      c.font = `600 ${ch * 0.2}px "Manrope Variable", Arial, sans-serif`
      c.fillText(`${r.tag}  ·  ${u.id}`, cw / 2, ch * 0.76)
    }, 1.3), 0, 0, 0.003, false)
  }
  info(s, counter, orderCard(r, u.id))
}

/* ---------- the dining hall ---------- */

function diningHall(s: Shop, fm: FoodMaterials) {
  const { e, g, y } = s
  const [X0, X1, Z0, Z1] = DINING
  const sheet = (rct: Rect, mat: Material, lift = 0.007) => flat(g, clipped(e, rct), y + lift, mat, false, [], 'food_floor')

  /* the approaches: a honed dark strip in front of each rank of kitchens, edged in brass, laid
     over the hall's walnut herringbone (see ../architecture.ts, which lays the dining floor) */
  const approach = (rct: Rect, axis: 'x' | 'z') => {
    sheet(rct, fm.diningBorder, 0.0098)
    const [a0, a1, b0, b1] = rct
    if (axis === 'x') bx(e, g, a1 - 0.03, a1 + 0.03, y + 0.0098, y + 0.0138, b0, b1, fm.brass, false)
    else bx(e, g, a0, a1, y + 0.0098, y + 0.0138, b1 - 0.03, b1 + 0.03, fm.brass, false)
  }
  approach([X0, X0 + 1.0, Z0, Z1], 'x')
  approach([X0 + 1.0, X1, Z0, Z0 + 1.0], 'z')
  sheet([X0 + 1.0, X1, Z1 - 1.0, Z1], fm.diningBorder, 0.0098)
  bx(e, g, X0 + 1.0, X1, y + 0.0098, y + 0.0138, Z1 - 1.03, Z1 - 0.97, fm.brass, false)

  /* rafts of timber slats over the seating, with rings of light under them */
  const raft = (x: number, z: number, w: number, d: number, h: number) => {
    flat(g, [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], y + h, fm.std({ color: '#241f1b', roughness: 0.9 }, 0.05), true, [], 'food_raft')
    const n = Math.floor(d / 0.3)
    for (let i = 0; i < n; i++) bx(e, g, x - w / 2 + 0.06, x + w / 2 - 0.06, y + h - 0.14, y + h, z - d / 2 + 0.08 + i * 0.3, z - d / 2 + 0.18 + i * 0.3, fm.batten([164, 118, 72], 6, 0.6), false)
    for (const dx of [-w / 2 + 0.05, w / 2 - 0.05]) ledChannel(fm, g, [x + dx, y + h - 0.04, z - d / 2 + 0.1], [x + dx, y + h - 0.04, z + d / 2 - 0.1], '#ffd9a0', true, 0.035)
  }
  raft(-9.7, -5.9, 4.2, 2.2, 3.55)
  raft(-9.7, 1.2, 4.2, 4.0, 3.55)
  raft(-9.7, 7.9, 4.2, 2.0, 3.55)

  /* seating, kept inside the block the aisles leave: 1.1 m of approach in front of every rank
     of kitchens and a 1.0 m aisle out to the west spine */
  const velvet = e.lux.velvetOchre
  const leather = e.lux.leatherCognac
  const emerald = e.lux.velvetEmerald
  const four = (fx: number, fz: number, fabric: Material) => roundTable(e, g, fx, fz, 0.45, 4, fabric)
  // The south end: three four-tops between the kitchens and the first counter.
  for (const fx of [-11.9, -10.1, -8.3]) four(fx, -5.5, velvet)
  // Either side of the coffee counter, a pair of two-tops.
  roundTable(e, g, -8.2, -3.9, 0.34, 0, velvet)
  diningChair(e, g, -8.2, -4.6, 0, velvet)
  diningChair(e, g, -8.2, -3.2, PI, velvet)
  // The banquette bays: two runs facing each other across a 1.5 m aisle.
  for (const [bxx, yaw, dir] of [[-12.3, PI / 2, 1], [-7.9, -PI / 2, -1]] as [number, number, number][]) {
    banquette(e, g, bxx, 0.9, yaw, 3.4, emerald)
    for (const fz of [-0.3, 0.9, 2.1]) {
      roundTable(e, g, bxx + dir * 0.85, fz, 0.34, 0, emerald)
      diningChair(e, g, bxx + dir * 1.6, fz, dir > 0 ? -PI / 2 : PI / 2, emerald)
    }
  }
  // The communal table under the middle raft, with a run of ring pendants over it.
  longTable(e, g, -10.1, 3.9, 0, 3.4, 8, leather)
  ringPendants(fm, g, -10.1, y + 3.4, 3.9, 0, 4, 0.85, 0.75, 0.26)
  // The north end: three four-tops past the juice counter.
  for (const fx of [-11.9, -10.1, -8.3]) four(fx, 7.4, velvet)
  roundTable(e, g, -8.2, 5.6, 0.34, 0, velvet)
  diningChair(e, g, -8.2, 4.9, 0, velvet)
  diningChair(e, g, -8.2, 6.3, PI, velvet)

  /* the stations the hall needs, all inside the seating block */
  condimentStation(fm, g, -7.95, y, -2.0, -PI / 2, 1.3, fm.batten([110, 76, 44], 10, 1.0), fm.counterStone)
  condimentStation(fm, g, -7.95, y, 6.9, -PI / 2, 1.3, fm.batten([110, 76, 44], 10, 1.0), fm.counterStone)
  binStation(fm, g, -12.35, y, -2.6, PI / 2, 1.5, fm.batten([110, 76, 44], 10, 1.0))
  binStation(fm, g, -12.35, y, 6.4, PI / 2, 1.5, fm.batten([110, 76, 44], 10, 1.0))
  // Planting beside the two counters, clear of the approaches and the aisle to the spine.
  for (const [px, pz, seed] of [[-12.1, -3.9, 81], [-12.1, 5.7, 82]] as [number, number, number][]) plantedPalm(e, g, px, pz, seed, 'nero', 0.55)
  plantedFicus(e, g, -8.15, 7.8, 84, 'nero', 0.48)

  /* the directory, hung across the way in from the west spine */
  const dir = at(g, -6.95, y + 2.62, 1.2, PI / 2)
  mesh(dir, new BoxGeometry(2.4, 1.0, 0.1), fm.std({ color: '#1d1a17', roughness: 0.7 }, 0.2), 0, 0, 0, false)
  mesh(dir, new BoxGeometry(2.46, 0.05, 0.14), fm.brass, 0, -0.52, 0, false)
  const dirArt = panel(fm, 'food_dir', 1024, 430, directoryArt('Food Court · 19 kitchens & counters', DIRECTORY), 1.25)
  for (const sz of [-1, 1]) mesh(dir, new PlaneGeometry(2.28, 0.9), dirArt, 0, 0, sz * 0.052, false).rotation.y = sz > 0 ? 0 : PI
  for (const dx of [-1.0, 1.0]) mesh(dir, new CylinderGeometry(0.008, 0.008, 1.3, 6), fm.inox, dx, 1.15, 0, false)
  aBoard(fm, g, 'today', -12.3, y, -4.6, PI / 2, 'Thali of the day', `Sattvik Thali · stall 05 · ${rupees(360)}`, '#d7c05a')
  aBoard(fm, g, 'combo', -7.95, y, 3.6, -PI / 2, 'Biryani & salan', `Bawarchi Dum · stall 04 · ${rupees(390)}`, '#e0a52c')

  /* the hall's own card */
  info(s, dir, note('Terranova Food Court', 'Fourth floor · the hall',
    'Fifteen kitchens round a 117 m² dining hall, with four counters on the floor between them. Order and pay at any stall, collect on the number called, and return the tray to the stations at either end. Seating is for about 170, from two-tops beside the counters to banquette bays and a communal table.',
    ['Fifteen kitchens, four counters, about 170 covers', '1.1 m of approach in front of every rank of kitchens and a clear aisle to the spine', 'Trays returned at two stations; condiments and cutlery on the floor', 'Open 10.00 to 22.30; kitchens close at 22.00']))
}

/* ---------- light ---------- */

function hallLight(s: Shop, fm: FoodMaterials) {
  const { y } = s
  lamp(s, -9.7, y + 3.3, -5.6, 13, 15, '#ffe2bc')
  lamp(s, -9.7, y + 3.3, 1.2, 14, 16, '#ffe2bc')
  lamp(s, -9.7, y + 3.3, 7.6, 13, 15, '#ffe2bc')
  lamp(s, -15.4, y + 2.5, 1.0, 5, 10, '#ffd9a8')
  lamp(s, -10.0, y + 2.5, -9.4, 5, 9, '#ffd9a8')
  lamp(s, -1.6, y + 2.5, -12.6, 5, 10, '#ffd9a8')
  for (const m of fm.glowing) if (!s.circuit.glows.includes(m)) s.circuit.glows.push(m)
  lightSwitch(s, -6.72, 2.4, -PI / 2, 'food')
}
