import { BoxGeometry, CylinderGeometry, Group, PlaneGeometry, SphereGeometry, TorusGeometry, type Material } from 'three'
import type { EquipmentInfo } from '../../../../../../../store/info'
import { downlight } from '../architecture'
import { banquette, diningChair, roundTable } from '../furniture'
import { plantedFicus, plantedMonstera } from '../plants'
import { bx, clipped, type FloorCtx } from '../shell'
import type { Rect, Unit } from '../units'
import { info } from './cafe'
import { ledChannel, panel, neonRun } from './gameArt'
import { foodMaterials, menuBoard, rupees, type FoodMaterials, type MenuSection } from './foodKit'
import {
  bottleCooler, bottleShelf, coneWall, cupStack, espressoBar, fryer, garnishBowl, gelatoCase, gnPans, hood, hotDisplay, juiceStation,
  posStation, potShelf, prepBench, produceCrate, sinkUnit, sneezeGuard, softServe, spiceRack, steamerStack, servingCounter, tawa, tiffin, upright,
} from './foodGear'
import { at, flat, lamp, lightSwitch, letters, brandSign, mesh, openShop, pane, swingLeaf, PI, type Shop } from './kit'

/*
 * The third floor's three food units, fitted out: NEVE Gelateria, the Citrine Juice Bar and The
 * Tiffin Room. All three are the same shape of room — 11.4 m deep and about 5 m wide, entered at
 * the north end off the west spine — so they share a shopfront (a stone fascia over frameless
 * glass and a pair of glass doors), a service wall down one side and seating down the other, and
 * a back-of-house behind a glazed screen so the making can be watched from the shop.
 *
 * What changes is everything else: the gelateria is terrazzo, pale oak and brass round a pozzetti
 * cabinet; the juice bar is white metro tile and brushed brass round a press and a fruit theatre;
 * the tiffin room is terracotta, teak and chequered terrazzo round an open South Indian kitchen.
 */

const FRONT = -6.6
const BACK = -17.9

const note = (title: string, kind: string, body: string, specs: string[], extra: Partial<EquipmentInfo> = {}): Omit<EquipmentInfo, 'place'> => ({ title, kind, body, specs, ...extra })

/* ---------- what each shop sells ---------- */

const till = { lines: [] as string[], total: 0 }

function orderCard(brand: string, unit: string, kind: string, body: string, specs: string[], menu: MenuSection[]): Omit<EquipmentInfo, 'place'> {
  const options = menu.flatMap((sec) => sec.items.map(([n, p]) => `${n} · ${rupees(p)}`))
  return {
    title: `${brand} · order`,
    kind,
    body,
    specs,
    choices: { label: 'Order', options },
    action: {
      label: 'Add to the bill',
      run: (pick) => {
        if (!pick) return 'Choose something from the board first.'
        let price = 0
        for (const sec of menu) for (const [n, p] of sec.items) if (pick.startsWith(n)) price = p
        till.lines.push(pick)
        till.total += price
        return `${pick} added at ${brand} (${unit}). ${till.lines.length} item${till.lines.length === 1 ? '' : 's'} on the bill, ${rupees(till.total)} in all. Pay at the counter.`
      },
    },
  }
}

/* ---------- the shell the three share ---------- */

interface Room {
  s: Shop
  fm: FoodMaterials
  g: Group
  y: number
  /** The unit's z range, and its centre. */
  z0: number
  z1: number
  cz: number
  W: number
}

function openRoom(e: FloorCtx, u: Unit, floor: Material, wall: Material, dado: Material): Room {
  const s = openShop(e, u)
  const fm = foodMaterials(e)
  const [, , z0, z1] = u.rects[0]
  const r: Room = { s, fm, g: s.g, y: s.y, z0, z1, cz: (z0 + z1) / 2, W: z1 - z0 }
  const TOP = e.soffit - s.y
  // Floor, and the lining of the three solid walls.
  flat(s.g, clipped(e, [BACK, FRONT, z0 + 0.05, z1 - 0.05] as Rect), s.y + 0.008, floor, false, [], 'parlour_floor')
  const lining = (x0: number, x1: number, za: number, zb: number) => {
    bx(e, s.g, x0, x1, s.y, s.y + 0.95, za, zb, dado, false)
    bx(e, s.g, x0, x1, s.y + 0.95, s.y + 3.3, za, zb, wall, false)
    bx(e, s.g, x0, x1, s.y + 0.93, s.y + 0.99, za, zb, fm.brass, false)
  }
  lining(BACK, BACK + 0.07, z0 + 0.05, z1 - 0.05)
  lining(BACK, FRONT, z0 + 0.05, z0 + 0.12)
  lining(BACK, FRONT, z1 - 0.12, z1 - 0.05)
  // A skirting, and the ceiling: a plaster raft with a lit cove, open services above it.
  for (const [a, b, c, d] of [[BACK, FRONT, z0 + 0.05, z0 + 0.14], [BACK, FRONT, z1 - 0.14, z1 - 0.05], [BACK, BACK + 0.09, z0 + 0.05, z1 - 0.05]] as Rect[])
    bx(e, s.g, a, b, s.y, s.y + 0.1, c, d, fm.inoxDark, false)
  flat(s.g, clipped(e, [BACK + 0.07, FRONT - 0.05, z0 + 0.12, z1 - 0.12] as Rect), s.y + TOP - 0.02, fm.std({ color: '#1b1917', roughness: 0.92 }, 0.04), true, [], 'parlour_soffit')
  flat(s.g, clipped(e, [BACK + 0.45, FRONT - 0.45, z0 + 0.5, z1 - 0.5] as Rect), s.y + 3.25, fm.std({ color: '#efe8dc', roughness: 0.9, emissive: '#2a2520', emissiveIntensity: 0.3 }, 0.06), true, [], 'parlour_ceiling')
  for (const z of [z0 + 0.5, z1 - 0.5]) ledChannel(fm, s.g, [BACK + 0.5, s.y + 3.2, z], [FRONT - 0.5, s.y + 3.2, z], '#ffd9a0', true, 0.045)
  for (let i = 0; i < 7; i++) for (const z of [r.cz - 1.4, r.cz + 1.4]) downlight(e, s.g, BACK + 1.2 + i * 1.5, s.y + 3.25, z)
  return r
}

/** The shopfront: a stone fascia over frameless glass, with a pair of glass doors in the middle. */
function shopFront(r: Room, u: Unit, fascia: Material, brand: string, style: 'dior' | 'prada' | 'light', ink: string, sub: string) {
  const { s, fm, g, y, z0, z1, cz } = r
  const e = s.e
  const GL = e.glass
  const top = y + e.ceiling
  const door = 2.4
  // The bulkhead over the glass, with the fascia band and the shop's name on it.
  bx(e, g, FRONT - 0.18, FRONT + 0.04, y + GL, top, z0, z1, fascia)
  bx(e, g, FRONT - 0.2, FRONT + 0.06, y + GL - 0.04, y + GL, z0, z1, fm.brass, false)
  bx(e, g, FRONT - 0.18, FRONT + 0.04, top, e.soffit, z0, z1, fm.std({ color: '#2a2724', roughness: 0.9 }, 0.05), false)
  brandSign(s, g, letters(s, brand, style, ink, 1024, 180), Math.min(z1 - z0 - 1.2, 3.0), Math.min(z1 - z0 - 1.2, 3.0) * 0.176, FRONT + 0.05, y + GL + (top - y - GL) * 0.56, cz, PI / 2)
  brandSign(s, g, letters(s, sub, 'light', ink, 1024, 120), 2.0, 0.23, FRONT + 0.05, y + GL + (top - y - GL) * 0.22, cz, PI / 2)
  // Frameless glass either side of the entrance, in a brass channel.
  for (const [a, b] of [[z0 + 0.1, cz - door / 2], [cz + door / 2, z1 - 0.1]] as [number, number][]) {
    pane(s, g, FRONT - 0.06, a, FRONT - 0.06, b, y + 0.1, y + GL - 0.05, e.m.shopGlass)
    bx(e, g, FRONT - 0.12, FRONT, y, y + 0.1, a, b, fm.brass, false)
    bx(e, g, FRONT - 0.12, FRONT, y + GL - 0.05, y + GL, a, b, fm.brass, false)
  }
  for (const z of [z0 + 0.1, cz - door / 2, cz + door / 2, z1 - 0.1]) bx(e, g, FRONT - 0.1, FRONT + 0.02, y, y + GL, z - 0.04, z + 0.04, fm.brass)
  // The doors, hung at the jambs: they stand folded back flat inside the glass, as a shop's do,
  // and a tap swings them shut across the opening.
  for (const sx of [-1, 1]) {
    const leaf = swingLeaf(s, g, `${u.id.toLowerCase()}_${sx > 0 ? 'r' : 'l'}`, door / 2 - 0.02, 2.4, fm.brass, -sx * PI, true)
    leaf.position.set(FRONT - 0.06, y, cz + (sx * door) / 2)
    leaf.userData.closedY = (sx * PI) / 2
    leaf.rotation.y = (-sx * PI) / 2
  }
  bx(e, g, FRONT - 0.14, FRONT + 0.04, y + 0.004, y + 0.016, cz - door / 2, cz + door / 2, fm.brass, false)
}

/** A glazed screen across the back of the shop, so the back-of-house can be watched. */
function backScreen(r: Room, x: number, frame: Material, gap: [number, number]) {
  const { s, fm, g, y, z0, z1 } = r
  const e = s.e
  for (const [a, b] of [[z0 + 0.12, gap[0]], [gap[1], z1 - 0.12]] as [number, number][]) {
    bx(e, g, x - 0.06, x + 0.06, y, y + 0.95, a, b, frame)
    pane(s, g, x, a, x, b, y + 0.95, y + 2.6, e.m.shopGlass)
    bx(e, g, x - 0.07, x + 0.07, y + 0.92, y + 0.99, a, b, fm.brass, false)
    bx(e, g, x - 0.07, x + 0.07, y + 2.6, y + 2.7, a, b, fm.brass, false)
  }
  bx(e, g, x - 0.07, x + 0.07, y + 2.6, y + 2.7, gap[0], gap[1], fm.brass, false)
  for (const z of [gap[0], gap[1]]) bx(e, g, x - 0.08, x + 0.08, y, y + 2.7, z - 0.04, z + 0.04, fm.brass)
}

/** A lit run of menu boards on a wall. */
function boards(r: Room, key: string, x: number, yy: number, z: number, yaw: number, w: number, h: number, menu: MenuSection[], bg: string, ink: string, accent: string) {
  const { fm, g } = r
  const holder = at(g, x, yy, z, yaw)
  const n = menu.length
  const bw = (w - 0.06 * (n - 1)) / n
  mesh(holder, new BoxGeometry(w + 0.12, h + 0.12, 0.06), fm.std({ color: '#131210', roughness: 0.6 }, 0.2), 0, 0, -0.035, false)
  menu.forEach((sec, i) => {
    const bx2 = -w / 2 + bw / 2 + i * (bw + 0.06)
    mesh(holder, new PlaneGeometry(bw, h), panel(fm, `pmenu_${key}_${i}`, 512, Math.round((512 * h) / bw), menuBoard(sec, bg, ink, accent), 1.2), bx2, 0, 0.002, false)
  })
  return holder
}

/** Pendant globes on brass stems over a counter or a run of tables. */
function globeRun(r: Room, x: number, z: number, yaw: number, n: number, pitch: number, top: number, drop: number) {
  const { fm, g, y } = r
  const run = at(g, x, y + top, z, yaw)
  for (let i = 0; i < n; i++) {
    const px = (i - (n - 1) / 2) * pitch
    mesh(run, new CylinderGeometry(0.006, 0.006, drop, 6), fm.brass, px, -drop / 2, 0, false)
    mesh(run, new SphereGeometry(0.11, 18, 12), fm.lit('#ffe9c6', 0.9), px, -drop - 0.11, 0, false)
    mesh(run, new TorusGeometry(0.05, 0.012, 8, 18), fm.brass, px, -drop, 0, false).rotation.x = PI / 2
  }
  return run
}

/* ---------- 3-02 · NEVE Gelateria ---------- */

/*
 * All three rooms run 11.4 m back from the shopfront and are about 5 m wide, so they are laid out
 * the same way: the service wall down the z0 side, seating down the z1 side, and the back of house
 * behind a glazed screen. Anything against the z0 wall faces +z (yaw 0), anything against the z1
 * wall faces −z (yaw PI), and anything against the back wall faces +x (yaw PI/2).
 */

const GELATO_MENU: MenuSection[] = [
  { head: 'Gelato', items: [['Single scoop', 180], ['Double scoop', 290], ['Waffle cone', 70], ['Affogato', 260], ['Gelato tub 500 ml', 640]] },
  { head: 'Sundaes & shakes', items: [['Classic sundae', 340], ['Brownie sundae', 390], ['Thick shake', 290], ['Banana split', 420]] },
  { head: 'Sorbet & more', items: [['Mango sorbet', 180], ['Lemon sorbet', 180], ['Cassata slice', 240], ['Espresso', 160]] },
]

const FLAVOURS = ['#f0e0bc', '#6d4024', '#e8869c', '#4a7a3c', '#d9a23a', '#8a5ea8', '#b23a2c', '#e8dcc6', '#2f6a5a', '#f0b05a', '#c9d8a0', '#7a3f5c']

export function buildGelateria(e: FloorCtx, u: Unit) {
  const fm = foodMaterials(e)
  const oak = fm.batten([194, 162, 112], 14, 1.1)
  const teal = fm.std({ color: '#2f5a52', roughness: 0.42 }, 0.4)
  const r = openRoom(e, u, fm.terrazzoPale, fm.wash('#e9e2d4'), oak)
  const { s, g, y, z0, z1, cz } = r
  shopFront(r, u, teal, 'NEVE', 'dior', '#f2ece0', 'Gelateria · made on the premises')
  const SX = z0 + 1.45

  /* the service wall: the pozzetti case, then the ordering counter and the back bar */
  const caseG = gelatoCase(fm, g, -10.0, y, SX, 0, 4.0, FLAVOURS, oak, fm.counterPale)
  const counter = servingCounter(fm, g, -13.4, y, SX, 0, 2.4, 0.74, teal, fm.counterPale, fm.brass, false)
  posStation(fm, g, -12.5, y + 1.08, SX + 0.26, 0)
  cupStack(fm, g, -14.3, y + 1.08, SX + 0.2, 8, 0.042, '#efe7d6')
  softServe(fm, g, -14.4, y, z0 + 0.5, 0)
  for (let i = 0; i < 3; i++) {
    mesh(g, new CylinderGeometry(0.07, 0.085, 0.42, 14), fm.inox, -13.3 + i * 0.34, y + 1.26, z0 + 0.45, false)
    mesh(g, new CylinderGeometry(0.055, 0.045, 0.16, 14), fm.glass, -13.3 + i * 0.34, y + 1.16, z0 + 0.45, false)
  }
  coneWall(fm, g, -10.0, y + 1.52, z0 + 0.16, 0, 3.6, 3)
  boards(r, 'neve', -13.4, y + 2.4, z0 + 0.16, 0, 2.3, 0.78, GELATO_MENU, '#17201e', '#f2ece0', '#c8a04e')
  globeRun(r, -10.9, SX + 0.75, 0, 5, 1.2, 3.2, 0.85)

  /* seating down the far side, and two round tables inside the door */
  banquette(e, g, -11.4, z1 - 0.58, PI, 6.4, e.lux.velvetEmerald)
  for (const x of [-14.0, -12.5, -11.0, -9.5, -8.0]) {
    roundTable(e, g, x, z1 - 1.35, 0.34, 0, e.lux.velvetEmerald)
    diningChair(e, g, x, z1 - 2.1, 0, e.lux.velvetEmerald)
  }
  // One table inside the door, kept off the line of the entrance, and a plant in the far corner.
  roundTable(e, g, -7.9, z1 - 1.3, 0.42, 3, e.lux.velvetEmerald)
  plantedMonstera(e, g, -7.0, z1 - 0.52, 91, 'bronze')

  /* the laboratorio at the back, behind glass */
  backScreen(r, -15.0, oak, [cz - 0.55, cz + 0.55])
  prepBench(fm, g, BACK + 0.85, y, cz + 0.2, PI / 2, 3.0)
  sinkUnit(fm, g, -16.2, y, z1 - 0.45, PI, 1.1)
  mesh(g, new BoxGeometry(0.9, 1.25, 0.8), fm.inox, -17.2, y + 0.62, z0 + 0.85, false)
  mesh(g, new BoxGeometry(0.06, 0.4, 0.5), fm.lit('#dfe8ff', 0.8), -16.74, y + 1.0, z0 + 0.85, false)
  mesh(g, new CylinderGeometry(0.26, 0.26, 0.5, 20), fm.inox, -17.2, y + 1.5, z0 + 0.85, false)
  upright(fm, g, BACK + 0.45, y, cz + 1.9, PI / 2, 0.8, 1.9)
  for (let i = 0; i < 4; i++) mesh(g, new CylinderGeometry(0.095, 0.095, 0.14, 16), fm.inox, BACK + 0.85, y + 1.0, cz - 0.9 + i * 0.45, false)

  lamp(s, -10.5, y + 2.9, cz, 11, 13, '#ffe6c4')
  lamp(s, -15.6, y + 2.8, cz, 8, 11, '#ffe6c4')
  for (const m of fm.glowing) if (!s.circuit.glows.includes(m)) s.circuit.glows.push(m)
  lightSwitch(s, FRONT - 0.2, z1 - 0.4, PI, 'neve')
  info(s, counter, orderCard('NEVE Gelateria', u.id, 'Gelateria · 3-02 · third floor',
    'Gelato churned in the laboratorio at the back and spun into the pozzetti each morning: twelve flavours and four sorbets, scooped from water, served in a cup, a cone or a tub to take home.',
    ['Twelve gelato pans and four sorbets, made on the premises', 'Batch freezer and blast chiller behind the glass', 'Waffle cones pressed at the counter', 'Open 11.00 to 22.30'], GELATO_MENU))
  info(s, caseG, note('Pozzetti gelato cabinet', 'Gelateria · the case',
    'A chilled cabinet of twelve pans held at −14 °C under a curved glass hood, each with its flag and its own scoop in a dipper well. The pans are spun fresh and never stacked, so the gelato stays dense rather than aerated.',
    ['Twelve 5-litre pans at −14 °C', 'Curved glass hood with a lit canopy', 'Dipper wells run on fresh water']))
}

/* ---------- 3-03 · Citrine Juice Bar ---------- */

const JUICE_MENU: MenuSection[] = [
  { head: 'Cold pressed', items: [['Orange', 220], ['Watermelon', 190], ['Green detox', 280], ['Beet & carrot', 260], ['Pineapple mint', 240]] },
  { head: 'Smoothies & bowls', items: [['Mango lassi', 230], ['Berry smoothie', 290], ['Acai bowl', 390], ['Banana peanut', 280]] },
  { head: 'Coconut & more', items: [['Tender coconut', 140], ['Lime soda', 120], ['Cold brew', 260], ['Fruit plate', 260]] },
]

export function buildJuiceBar(e: FloorCtx, u: Unit) {
  const fm = foodMaterials(e)
  const green = fm.tile('#2f8a52', '#efe9df', 13)
  const white = fm.tile('#f1ece2', '#d6d0c4', 23)
  const r = openRoom(e, u, fm.terrazzoPale, white, white)
  const { s, g, y, z0, z1, cz } = r
  shopFront(r, u, fm.std({ color: '#1d5a34', roughness: 0.42 }, 0.4), 'CITRINE', 'light', '#f4f0e0', 'Cold-pressed juice & smoothies')
  const SX = z0 + 1.3

  /* the bar down the service wall: press, juicers, blenders, espresso and the till */
  const counter = servingCounter(fm, g, -11.4, y, SX, 0, 6.4, 0.78, green, fm.counterPale, fm.brass, false)
  juiceStation(fm, g, -9.4, y + 1.08, SX - 0.1, 0)
  espressoBar(fm, g, -13.2, y + 1.08, SX - 0.08, 0, fm.std({ color: '#1d5a34', roughness: 0.35, metalness: 0.3 }, 0.6))
  for (let i = 0; i < 3; i++) {
    mesh(g, new CylinderGeometry(0.075, 0.09, 0.44, 14), fm.inox, -11.6 + i * 0.36, y + 1.28, SX - 0.12, false)
    mesh(g, new CylinderGeometry(0.06, 0.05, 0.18, 14), fm.glass, -11.6 + i * 0.36, y + 1.17, SX - 0.12, false)
  }
  posStation(fm, g, -14.2, y + 1.08, SX + 0.28, 0)
  cupStack(fm, g, -14.0, y + 1.08, SX - 0.18, 8, 0.04, '#eef0e4')
  bottleCooler(fm, g, -14.9, y, z0 + 0.45, 0, 1.0)
  bottleShelf(fm, g, -11.0, y + 1.52, z0 + 0.14, 0, 3.4, 3, green)
  boards(r, 'citrine', -14.4, y + 2.42, z0 + 0.15, 0, 2.2, 0.78, JUICE_MENU, '#10251a', '#f2f0e2', '#e8b53a')
  globeRun(r, -11.4, SX + 0.8, 0, 6, 1.1, 3.2, 0.8)

  /* the fruit theatre and the coconuts at the head of the bar, inside the door */
  const theatre = at(g, 0, 0, 0)
  theatre.name = 'fruit_theatre'
  mesh(theatre, new BoxGeometry(1.2, 0.05, 1.0), fm.batten([150, 112, 72], 8, 0.8), -8.0, y + 1.3, SX, false)
  for (let i = 0; i < 4; i++) produceCrate(fm, theatre, -8.0 + (i % 2) * 0.46 - 0.23, y + 0.96 + Math.floor(i / 2) * 0.38, SX - 0.2 + (i % 2) * 0.4, 0, ['#e08a2a', '#b2242c', '#7aa83a', '#e0c22a'][i], 0.4, 0.3)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2
    mesh(theatre, new SphereGeometry(0.11, 12, 9), fm.food('#d8d2b4', 0.8), -7.3 + Math.cos(a) * 0.2, y + 1.18 + (i % 2) * 0.16, z0 + 0.95 + Math.sin(a) * 0.2, false)
  }

  /* bar stools along the counter, and café tables down the far side */
  for (let i = 0; i < 6; i++) {
    const x = -8.9 - i * 1.0
    mesh(g, new CylinderGeometry(0.2, 0.22, 0.03, 16), fm.inoxDark, x, y + 0.015, SX + 0.92, false)
    mesh(g, new CylinderGeometry(0.045, 0.055, 0.72, 12), fm.brass, x, y + 0.37, SX + 0.92, false)
    mesh(g, new CylinderGeometry(0.17, 0.17, 0.07, 18), e.lux.leatherCognac, x, y + 0.76, SX + 0.92, false)
    mesh(g, new TorusGeometry(0.16, 0.012, 8, 20), fm.brass, x, y + 0.26, SX + 0.92, false).rotation.x = PI / 2
  }
  for (const x of [-9.4, -11.0, -12.6, -14.2]) {
    roundTable(e, g, x, z1 - 0.95, 0.36, 0, e.lux.velvetOchre)
    diningChair(e, g, x, z1 - 1.7, 0, e.lux.velvetOchre)
  }
  roundTable(e, g, -7.9, z1 - 0.95, 0.4, 3, e.lux.velvetOchre)
  plantedFicus(e, g, -7.0, z1 - 0.5, 92, 'white', 0.55)

  /* the prep room behind glass */
  backScreen(r, -15.2, green, [cz - 0.55, cz + 0.55])
  prepBench(fm, g, BACK + 0.85, y, cz + 0.6, PI / 2, 2.6)
  sinkUnit(fm, g, -16.3, y, z0 + 0.5, 0, 1.2)
  upright(fm, g, BACK + 0.45, y, z1 - 0.9, PI / 2, 0.9, 2.0)
  for (let i = 0; i < 4; i++) produceCrate(fm, g, -16.6, y + 0.02 + i * 0.2, cz - 1.5, 0, ['#e08a2a', '#7aa83a', '#b2242c', '#e0c22a'][i], 0.44, 0.34)
  neonRun(fm, g, [[-14.0, y + 2.62, z1 - 0.16], [-9.6, y + 2.62, z1 - 0.16]], '#7ae0a0', false, 0.014)

  lamp(s, -10.6, y + 2.9, cz, 12, 13, '#f0f4e4')
  lamp(s, -15.6, y + 2.8, cz, 8, 11, '#f0f4e4')
  for (const m of fm.glowing) if (!s.circuit.glows.includes(m)) s.circuit.glows.push(m)
  lightSwitch(s, FRONT - 0.2, z1 - 0.4, PI, 'citrine')
  info(s, counter, orderCard('Citrine Juice Bar', u.id, 'Juice bar · 3-03 · third floor',
    'Fruit crated on the counter and pressed where it can be seen: a hydraulic cold press for the bottled line, two centrifugal juicers run to order, blenders for smoothies and bowls, and tender coconut opened on the spot.',
    ['Hydraulic cold press and twin centrifugal juicers', 'No added sugar or syrup in the pressed line', 'Bottled juice chilled and dated each morning', 'Open 09.30 to 22.30'], JUICE_MENU))
  info(s, theatre, note('Fruit theatre', 'Juice bar · the counter',
    'Crates of the day\'s fruit stacked at the head of the bar, so what goes into the press can be seen before it is pressed. What is not sold by the evening goes into the smoothie line the next morning.',
    ['Fruit crated and graded daily', 'Tender coconut on ice', 'Pulp composted with the mall\'s wet waste']))
}

/* ---------- 3-04 · The Tiffin Room ---------- */

const TIFFIN_MENU: MenuSection[] = [
  { head: 'Tiffin', items: [['Idli (2)', 110], ['Medu vada (2)', 120], ['Masala dosa', 190], ['Upma', 140], ['Pongal', 160]] },
  { head: 'Chaat & snacks', items: [['Samosa (2)', 90], ['Mirchi bajji', 110], ['Punugulu', 120], ['Bhel puri', 140], ['Dahi puri', 160]] },
  { head: 'Coffee & sweets', items: [['Filter coffee', 80], ['Masala chai', 70], ['Mysore pak', 100], ['Jalebi', 130]] },
]

export function buildTiffinRoom(e: FloorCtx, u: Unit) {
  const fm = foodMaterials(e)
  const terra = fm.tile('#a8512c', '#e8ddc8', 29)
  const teak = fm.batten([120, 80, 46], 12, 1.0)
  const r = openRoom(e, u, fm.chequerFloor, fm.wash('#b9623a'), teak)
  const { s, g, y, z0, z1, cz } = r
  shopFront(r, u, fm.std({ color: '#5a2a12', roughness: 0.45 }, 0.35), 'THE TIFFIN ROOM', 'dior', '#f6e7cd', 'Hyderabadi & South Indian snacks')
  const SX = z0 + 1.3

  /* the open kitchen along the service wall, under its canopy */
  const line = at(g, 0, 0, 0)
  line.name = 'tiffin_line'
  tawa(fm, line, -14.9, y, z0 + 0.6, 0, 1.5)
  steamerStack(fm, line, -13.2, y, z0 + 0.6, 0, 3)
  fryer(fm, line, -11.8, y, z0 + 0.6, 0, 2)
  prepBench(fm, line, -10.4, y, z0 + 0.6, 0, 1.2)
  for (let i = 0; i < 3; i++) mesh(line, new CylinderGeometry(0.11, 0.09, 0.18, 16), fm.food('#9a5a32', 0.9), -10.8 + i * 0.3, y + 1.0, z0 + 0.5, false)
  hood(fm, g, -12.6, y, z0 + 0.72, 0, 5.6, 1.15, 2.55)
  spiceRack(fm, g, -12.6, y + 1.92, z0 + 0.16, 0, 3.0)
  for (let i = 0; i < 4; i++) tiffin(fm, g, -16.1 + i * 0.32, y + 1.96, z0 + 0.3, 3)

  /* the serving counter at the front of the service wall */
  const counter = servingCounter(fm, g, -8.7, y, SX, 0, 2.8, 0.78, terra, fm.counterStone, fm.brass, false)
  hotDisplay(fm, g, -9.5, y + 1.08, SX - 0.06, 0, 1.2)
  sneezeGuard(fm, g, -7.8, y + 1.08, SX - 0.2, 0, 1.0)
  gnPans(fm, g, -7.8, y + 1.22, SX - 0.1, 0, 0.9, ['#c98b2a', '#8d3b1e', '#d9b24a'], false)
  posStation(fm, g, -7.6, y + 1.08, SX + 0.3, 0)
  for (let i = 0; i < 2; i++) mesh(g, new CylinderGeometry(0.1, 0.1, 0.34, 16), fm.std({ color: '#b9892f', metalness: 0.8, roughness: 0.32 }, 1), -10.1 - i * 0.28, y + 1.25, z0 + 0.55, false)
  cupStack(fm, g, -9.9, y + 1.08, SX + 0.2, 7, 0.036, '#d8d2c2')
  garnishBowl(fm, g, -8.3, y + 1.08, SX + 0.18, '#2f6f3a', 0.09)
  boards(r, 'tiffin', -8.7, y + 2.42, z0 + 0.16, 0, 2.6, 0.78, TIFFIN_MENU, '#2a1409', '#f6e7cd', '#e0a52c')
  globeRun(r, -11.6, cz + 0.6, 0, 5, 1.4, 3.2, 0.8)

  /* café seating down the far side and inside the door */
  banquette(e, g, -12.2, z1 - 0.55, PI, 6.4, e.lux.velvetOchre)
  for (const x of [-14.8, -13.3, -11.8, -10.3, -8.8]) {
    roundTable(e, g, x, z1 - 1.3, 0.38, 0, e.lux.leatherCognac)
    diningChair(e, g, x, z1 - 2.05, 0, e.lux.leatherCognac)
  }
  roundTable(e, g, -7.9, z1 - 1.3, 0.42, 3, e.lux.leatherCognac)
  plantedFicus(e, g, -7.0, z1 - 0.5, 93, 'nero', 0.55)

  /* the back kitchen behind glass */
  backScreen(r, -15.6, terra, [cz - 0.55, cz + 0.55])
  prepBench(fm, g, BACK + 0.85, y, cz + 0.6, PI / 2, 2.4)
  sinkUnit(fm, g, -16.4, y, z1 - 0.45, PI, 1.2)
  upright(fm, g, BACK + 0.45, y, z0 + 0.9, PI / 2, 0.8, 1.9)
  potShelf(fm, g, BACK + 0.14, y + 1.7, cz - 1.0, PI / 2, 2.0, 2)

  lamp(s, -10.2, y + 2.9, cz, 12, 13, '#ffdcae')
  lamp(s, -15.4, y + 2.8, cz, 8, 11, '#ffdcae')
  for (const m of fm.glowing) if (!s.circuit.glows.includes(m)) s.circuit.glows.push(m)
  lightSwitch(s, FRONT - 0.2, z1 - 0.4, PI, 'tiffin')
  info(s, counter, orderCard('The Tiffin Room', u.id, 'Snack house · 3-04 · third floor',
    'Tiffin all day from an open kitchen: dosa off a 1.5 m tawa, idli out of the steamer, bajji and punugulu from the fry vats, chaat made up at the counter, and filter coffee pulled between two brass tumblers.',
    ['1.5 m dosa tawa, three-tier idli steamer and twin fry vats', 'Chaat made to order at the pass', 'Filter coffee from fresh decoction', 'Open 08.00 to 22.30'], TIFFIN_MENU))
  info(s, line, note('Open kitchen', 'Snack house · the line',
    'The whole line stands behind the counter in the open — tawa, steamer, fry vats and the chaat pass — under a stainless canopy drawing 3,000 m³ an hour, so the room stays clear of smoke.',
    ['Stainless canopy with baffle filters', 'Tawa held at about 200 °C', 'Oil filtered and changed daily']))
}
