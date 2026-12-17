import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type Group, type Material } from 'three'
import { rectPts } from '../../kalakalHotel/lobby/parts'
import { lamp, lightSwitch } from '../../kalakalHotel/ground/interact'
import { box3, cabinetDoor, card, door } from '../../kalakalHospital/ground/parts'
import { mesh, PI } from '../../kalakalMall/interior/shops/kit'
import type { FoodMaterials, MenuSection } from '../../kalakalMall/interior/shops/foodKit'
import {
  charGrill, chilledWell, counterCard, cupStack, espressoBar, fasciaBand, garnishBowl, gnPans, hood, hotDisplay, menuRun, pizzaOven,
  posStation, potShelf, prepBench, servingCounter as libCounter, sinkUnit, sneezeGuard, spiceRack, stallNumber, steamerStack, tandoor, tawa, trayStack, upright, wokRange,
} from '../../kalakalMall/interior/shops/foodGear'
import { downlight, floorOf } from '../ground/parts'
import type { FA } from '../first/parts'
import { REAR, SOUTH, WT } from '../first/plan'
import { CH, OUTLETS, XO, ZS } from './plan'

/*
 * The five restaurant outlets along the rear façade. Each is one tenant's kitchen with its
 * ordering frontage on the service concourse, as the plan has it: a serving counter across the
 * front with a gate at its north end for the staff, a lit head over it carrying the outlet's name
 * and its menu, the pass with its heat lamps in the middle of the kitchen, and the cook line under
 * an extraction canopy along the back wall (the façade lined in tile behind it); a sink and a
 * glass-door upright on the side walls.
 *
 *   4-01  Sarhad Grill    frontier grills and breads: two tandoors, a curry line
 *   4-02  Kaveri Mess     South Indian tiffin: a dosa tawa, idli steamers, filter coffee
 *   4-03  Nizam's Deg     Hyderabadi dum biryani: sealed degs on a dum range, a kebab grill
 *   4-04  Paper Lantern   pan-Asian: a three-burner wok range, dim sum steamers
 *   4-05  Ember & Crust   wood-fired pizza and pasta: a tiled dome oven, a topping rail, espresso
 *
 * Built in each outlet's own frame: local +x along the counter, local +z out to the concourse,
 * the counter line at z = 0 and the back wall at z = −D.
 */

interface St {
  fm: FoodMaterials
  g: Group
  W: number
  D: number
}

interface Outlet {
  no: string
  brand: string
  tag: string
  bg: string
  ink: string
  accent: string
  script?: boolean
  tile: string
  wash: string
  body: (fm: FoodMaterials) => Material
  top: (fm: FoodMaterials) => Material
  menu: MenuSection[]
  line: (st: St) => void
  front: (st: St) => void
  about: string
  kitchen: [title: string, body: string, specs: string[]]
}

const BACK = (st: St) => -st.D + 0.48
const rupee = (n: number) => `₹${n}`

/** A copper deg sealed with dough, as a biryani is cooked on dum. */
function deg(fm: FoodMaterials, p: Group, x: number, y: number, z: number, r = 0.26) {
  mesh(p, new CylinderGeometry(r * 0.82, r, r * 1.3, 28), fm.copper, x, y + r * 0.65, z)
  mesh(p, new CylinderGeometry(r * 0.86, r * 0.86, 0.03, 28), fm.copper, x, y + r * 1.32, z, false)
  const seal = mesh(p, new TorusGeometry(r * 0.84, 0.022, 8, 28), fm.food('#d8c08e', 0.85), x, y + r * 1.31, z, false)
  seal.rotation.x = PI / 2
  mesh(p, new SphereGeometry(0.03, 10, 8), fm.brass, x, y + r * 1.36, z, false)
}

/** A paper lantern hung on a cord, lit from within. */
function lantern(fm: FoodMaterials, p: Group, x: number, y: number, z: number, colour: string, cord: number) {
  const l = mesh(p, new SphereGeometry(0.17, 18, 12), fm.lit(colour, 1.2), x, y, z, false)
  l.scale.set(1, 1.15, 1)
  for (const dy of [-0.2, 0.2]) mesh(p, new CylinderGeometry(0.07, 0.07, 0.03, 16), fm.glossBlack, x, y + dy, z, false)
  mesh(p, new CylinderGeometry(0.004, 0.004, cord, 4), fm.glossBlack, x, y + 0.21 + cord / 2, z, false)
}

const OUTLET_LIST: Outlet[] = [
  {
    no: '4-01', brand: 'Sarhad Grill', tag: 'Frontier grills & breads', bg: '#43170f', ink: '#f4e3c3', accent: '#c99a45',
    tile: '#6e2a1c', wash: '#3a1a12', body: (fm) => fm.batten([96, 60, 38], 10, 1.0), top: (fm) => fm.counterStone,
    menu: [
      { head: 'From the tandoor', items: [['Murgh tikka', 380], ['Seekh kebab', 360], ['Tandoori jhinga', 560], ['Paneer tikka', 320], ['Bharwan aloo', 260]] },
      { head: 'Breads', items: [['Khamiri roti', 70], ['Butter naan', 80], ['Roomali roti', 60], ['Garlic kulcha', 110], ['Lachha paratha', 90]] },
      { head: 'Dal & curries', items: [['Dal sarhadi', 320], ['Murgh makhani', 420], ['Kadhai paneer', 360], ['Raan, for two', 980]] },
    ],
    line: (st) => {
      const { fm, g } = st
      tandoor(fm, g, -st.W / 2 + 0.7, 0, BACK(st), 0)
      tandoor(fm, g, -st.W / 2 + 1.65, 0, BACK(st), 0)
      prepBench(fm, g, 0.9, 0, BACK(st), 0, 2.2)
      gnPans(fm, g, 0.9, 0.98, BACK(st), 0, 2.0, ['#9c3b1c', '#c98b2a', '#4a5a28', '#d9b24a'])
      prepBench(fm, g, st.W / 2 - 0.85, 0, BACK(st), 0, 1.3)
      spiceRack(fm, g, -st.W / 2 + 1.2, 1.7, -st.D + 0.14, 0, 1.6)
      potShelf(fm, g, 1.4, 1.65, -st.D + 0.14, 0, 2.6, 1)
    },
    front: (st) => {
      const { fm, g } = st
      hotDisplay(fm, g, -0.9, 1.08, -0.42, 0, 1.8)
      mesh(g, new CylinderGeometry(0.18, 0.2, 0.2, 20), fm.copper, 0.55, 1.18, -0.42, false)
      mesh(g, new SphereGeometry(0.19, 18, 12, 0, PI * 2, 0, PI / 2), fm.copper, 0.55, 1.28, -0.42, false)
      garnishBowl(fm, g, 1.1, 1.08, -0.3, '#e6d9b0', 0.1)
      garnishBowl(fm, g, 1.35, 1.08, -0.3, '#3f6a2a', 0.08)
    },
    about: 'Grills and breads from the north-west frontier: skewers and breads from two clay tandoors, slow dal and the day\'s curries.',
    kitchen: ['Tandoors & curry line', 'Two clay-lined charcoal tandoors run at about 400 °C, breads slapped on the wall and skewers stood in the throat; the curry line beside them keeps the dal, makhani and kadhai in heated gastronorm pans under the canopy.', ['Two clay tandoors', 'Four-pan heated curry line', 'Canopy with baffle filters']],
  },
  {
    no: '4-02', brand: 'Kaveri Mess', tag: 'South Indian tiffin', bg: '#123b2c', ink: '#f2e8cf', accent: '#d9a632',
    tile: '#2c6a4c', wash: '#1b3d2f', body: (fm) => fm.batten([128, 92, 58], 10, 1.0), top: (fm) => fm.counterPale,
    menu: [
      { head: 'Dosa', items: [['Masala dosa', 160], ['Ghee podi dosa', 190], ['Set dosa', 150], ['Rava onion dosa', 180], ['Neer dosa', 170]] },
      { head: 'Tiffin', items: [['Idli, three', 110], ['Medu vada', 120], ['Ven pongal', 150], ['Bisi bele bath', 180], ['Lemon rice', 140]] },
      { head: 'Coffee & sweets', items: [['Filter coffee', 60], ['Badam milk', 90], ['Kesari bath', 90], ['Elaneer payasam', 140]] },
    ],
    line: (st) => {
      const { fm, g } = st
      tawa(fm, g, -st.W / 2 + 1.05, 0, BACK(st), 0, 1.7)
      steamerStack(fm, g, 0.55, 0, BACK(st), 0, 4)
      prepBench(fm, g, st.W / 2 - 1.2, 0, BACK(st), 0, 2.0)
      gnPans(fm, g, st.W / 2 - 1.2, 0.98, BACK(st), 0, 1.8, ['#e8dcbc', '#c78b2b', '#7a4a1e', '#f0e6cc'])
      potShelf(fm, g, 0, 1.72, -st.D + 0.14, 0, st.W - 0.9, 1)
    },
    front: (st) => {
      const { fm, g } = st
      hotDisplay(fm, g, -1.0, 1.08, -0.42, 0, 1.5)
      mesh(g, new CylinderGeometry(0.12, 0.12, 0.38, 18), fm.brass, 0.4, 1.27, -0.42, false)
      mesh(g, new SphereGeometry(0.12, 14, 8, 0, PI * 2, 0, PI / 2), fm.brass, 0.4, 1.46, -0.42, false)
      cupStack(fm, g, 0.8, 1.08, -0.3, 7, 0.035, '#d9c7a0')
      cupStack(fm, g, 0.95, 1.08, -0.3, 6, 0.035, '#d9c7a0')
    },
    about: 'South Indian tiffin as a mess serves it: dosas off the tawa, idli from the steamer, filter coffee pulled from a brass urn.',
    kitchen: ['Tawa & idli steamers', 'A 1.7 m polished tawa held at about 200 °C — batter ladled, spread, roasted in ghee, folded — a four-tier idli steamer beside it, and the sambar, chutneys and pongal held hot on the bench.', ['1.7 m polished flat tawa', 'Four-tier idli steamer', 'Filter-coffee decoction brewed every hour']],
  },
  {
    no: '4-03', brand: "Nizam's Deg", tag: 'Hyderabadi dum biryani', bg: '#1a2140', ink: '#f4e4c0', accent: '#d7a03a', script: true,
    tile: '#2c3a66', wash: '#1d2440', body: (fm) => fm.wash('#20284a'), top: (fm) => fm.counterStone,
    menu: [
      { head: 'Dum biryani', items: [['Kacchi gosht', 520], ['Murgh dum', 420], ['Subz dum', 340], ['Anda dum', 320]] },
      { head: 'Kebabs', items: [['Shikampuri kebab', 380], ['Boti kebab', 420], ['Pathar ka gosht', 480], ['Haleem, in season', 300]] },
      { head: 'With it', items: [['Mirchi ka salan', 90], ['Dahi ki chutney', 60], ['Double ka meetha', 150], ['Khubani ka meetha', 160]] },
    ],
    line: (st) => {
      const { fm, g } = st
      // The dum range: a low stainless range with three degs sealed on it, charcoal under, embers on the lids.
      const rx = -st.W / 2 + 1.5
      mesh(g, new BoxGeometry(2.4, 0.46, 0.72), fm.inox, rx, 0.23, BACK(st))
      mesh(g, new BoxGeometry(2.3, 0.04, 0.62), fm.inoxDark, rx, 0.48, BACK(st), false)
      for (const dx of [-0.75, 0, 0.75]) mesh(g, new BoxGeometry(0.5, 0.06, 0.02), fm.lit('#ff6a1e', 1.4), rx + dx, 0.2, BACK(st) + 0.361, false)
      for (const dx of [-0.75, 0, 0.75]) deg(fm, g, rx + dx, 0.5, BACK(st), 0.27)
      charGrill(fm, g, 0.75, 0, BACK(st), 0, 1.3)
      prepBench(fm, g, st.W / 2 - 0.95, 0, BACK(st), 0, 1.6)
      gnPans(fm, g, st.W / 2 - 0.95, 0.98, BACK(st), 0, 1.4, ['#c98b2a', '#7a2f12', '#e9dcc0'])
      spiceRack(fm, g, 0.6, 1.7, -st.D + 0.14, 0, 2.2)
    },
    front: (st) => {
      const { fm, g } = st
      deg(fm, g, -1.35, 1.08, -0.42, 0.24)
      deg(fm, g, -0.75, 1.08, -0.42, 0.22)
      hotDisplay(fm, g, 0.3, 1.08, -0.42, 0, 1.2)
      garnishBowl(fm, g, 1.15, 1.08, -0.3, '#b45a2a', 0.1)
      garnishBowl(fm, g, 1.4, 1.08, -0.3, '#f0ead8', 0.09)
    },
    about: 'Hyderabad\'s own: kacchi biryani layered raw and sealed on dum in copper degs, kebabs off the grill, salan and the sweets.',
    kitchen: ['Dum range & kebab grill', 'Three copper degs sealed with dough on a low dum range, charcoal under and embers on the lids — each holds forty plates and is opened at the counter. The char grill beside it does the boti and the pathar ka gosht.', ['Three 40-portion copper degs', 'Charcoal dum range', 'Char grill, 1.3 m']],
  },
  {
    no: '4-04', brand: 'Paper Lantern', tag: 'Wok & dim sum', bg: '#151313', ink: '#f3eadb', accent: '#c8372d',
    tile: '#222222', wash: '#2a1a18', body: (fm) => fm.batten([60, 40, 30], 10, 1.0), top: (fm) => fm.counterStone,
    menu: [
      { head: 'From the wok', items: [['Hakka noodles', 280], ['Burnt-garlic rice', 290], ['Chilli basil chicken', 360], ['Kung pao tofu', 320], ['Pad thai', 340]] },
      { head: 'Dim sum', items: [['Crystal veg dumplings', 260], ['Chicken siu mai', 300], ['Prawn har gow', 380], ['Pork belly bao, two', 320]] },
      { head: 'Bowls', items: [['Thai green curry', 360], ['Chicken ramen', 420], ['Khao suey', 380], ['Mango sticky rice', 220]] },
    ],
    line: (st) => {
      const { fm, g } = st
      wokRange(fm, g, -st.W / 2 + 1.35, 0, BACK(st), 0, 3)
      steamerStack(fm, g, 0.55, 0, BACK(st), 0, 5)
      prepBench(fm, g, st.W / 2 - 1.1, 0, BACK(st), 0, 1.9)
      gnPans(fm, g, st.W / 2 - 1.1, 0.98, BACK(st), 0, 1.7, ['#e9e2c6', '#3a6a2a', '#c23b2e', '#e6b23a'])
      potShelf(fm, g, -0.3, 1.72, -st.D + 0.14, 0, st.W - 1.2, 1)
    },
    front: (st) => {
      const { fm, g } = st
      steamerStack(fm, g, -1.3, 1.08, -0.42, 0, 3)
      hotDisplay(fm, g, -0.1, 1.08, -0.42, 0, 1.3)
      for (const [i, lx] of [-1.8, -0.6, 0.6, 1.8].entries()) lantern(fm, g, lx, 1.78, -0.98, i % 2 ? '#e2a23a' : '#c8372d', CH - 2.0)
    },
    about: 'A pan-Asian kitchen round a roaring wok range: noodles and fried rice, dim sum from bamboo steamers, the bowls of the day.',
    kitchen: ['Wok range & steamers', 'A three-burner wok range on a water-cooled deck, each burner at about 30 kW for the char of wok hei, with a five-tier bamboo steamer for the dim sum beside it.', ['Three-burner wok range', 'Five-tier bamboo steamer', 'Sauces and garnish on the cold bench']],
  },
  {
    no: '4-05', brand: 'Ember & Crust', tag: 'Wood-fired pizza & pasta', bg: '#5c2618', ink: '#f7ecda', accent: '#e3a857',
    tile: '#e8e1d4', wash: '#6b3322', body: (fm) => fm.batten([140, 96, 60], 10, 1.0), top: (fm) => fm.counterPale,
    menu: [
      { head: 'Pizza', items: [['Margherita', 420], ['Marinara', 380], ['Diavola', 520], ['Funghi & truffle', 560], ['Quattro formaggi', 540]] },
      { head: 'Pasta', items: [['Cacio e pepe', 420], ['Arrabbiata', 380], ['Pesto genovese', 440], ['Lasagne al forno', 480]] },
      { head: 'Dolci & caffè', items: [['Tiramisu', 280], ['Affogato', 220], ['Espresso', 120], ['Cappuccino', 180]] },
    ],
    line: (st) => {
      const { fm, g } = st
      pizzaOven(fm, g, -st.W / 2 + 1.1, 0, BACK(st) + 0.1, 0, fm.tile('#b8552e'))
      prepBench(fm, g, 0.45, 0, BACK(st), 0, 1.8)
      chilledWell(fm, g, 0.45, 0.93, BACK(st), 0, 1.6)
      prepBench(fm, g, st.W / 2 - 0.95, 0, BACK(st), 0, 1.5)
      gnPans(fm, g, st.W / 2 - 0.95, 0.98, BACK(st), 0, 1.3, ['#b8341f', '#e9dcc0', '#3f6a2a'])
      potShelf(fm, g, 1.0, 1.72, -st.D + 0.14, 0, 2.8, 1)
    },
    front: (st) => {
      const { fm, g } = st
      hotDisplay(fm, g, -1.1, 1.08, -0.42, 0, 1.3)
      espressoBar(fm, g, 0.45, 1.08, -0.45, 0, fm.std({ color: '#7a2e1c', roughness: 0.3, metalness: 0.3 }, 0.8))
      cupStack(fm, g, 1.0, 1.08, -0.3, 6, 0.04, '#f2efe8')
    },
    about: 'Neapolitan-style pizza from a tiled wood-fired dome in ninety seconds, fresh pasta, tiramisu and espresso.',
    kitchen: ['Wood-fired oven & topping rail', 'A tiled dome oven fired with hardwood at about 450 °C — a pizza in ninety seconds — beside a chilled topping rail and the pasta station.', ['Wood-fired dome oven', 'Chilled topping rail', 'Two-group espresso machine']],
  },
]

/** One outlet: the kitchen, the counter and its head, its lights and what can be tapped. */
function outlet(a: FA, fm: FoodMaterials, i: number) {
  const { h, f } = a
  const o = OUTLET_LIST[i]
  const r = OUTLETS[i]
  const y = a.fl
  const x0 = r.x0 === SOUTH ? SOUTH : r.x0 + WT / 2
  const x1 = r.x1 - WT / 2
  const W = x1 - x0
  const D = ZS - REAR
  const cx = (x0 + x1) / 2
  const key = `a01_4_o${i + 1}`
  const where = `${o.brand} · Food Court (${o.no})`
  lamp(a, cx, y + 2.35, REAR + 1.4, 5, 7, '#fff3e4')
  lamp(a, cx, y + 2.2, ZS - 1.2, 4, 6, '#fff1de')

  // The kitchen's shell: quarry tile, tiled walls to 1.8 m and lime plaster over, the façade lined.
  floorOf(a, fm.quarry, { ...r, x0 })
  const tile = fm.tile(o.tile)
  const wash = fm.wash(o.wash)
  for (const [u0, u1] of [[x0, x0 + 0.02], [x1 - 0.02, x1]]) {
    h.span(a.g, tile, u0, u1, y, y + 1.8, REAR, ZS - 0.02)
    h.span(a.g, wash, u0, u1, y + 1.8, y + CH, REAR, ZS - 0.02)
  }
  h.span(a.g, tile, x0, x1, y, y + 2.2, REAR, REAR + 0.03)
  h.span(a.g, wash, x0, x1, y + 2.2, y + CH, REAR, REAR + 0.03)
  for (const [u0, u1] of [[x0, x0 + 0.03], [x1 - 0.03, x1]]) h.span(a.g, fm.brass, u0, u1, y + 1.79, y + 1.83, REAR, ZS - 0.02)
  h.span(a.g, fm.inox, x0, x1, y, y + 0.1, REAR, REAR + 0.05)
  h.plate(a.g, rectPts(x0, x1, REAR, ZS - 0.5), [], y + CH, a.s.ceilingPlain)
  for (const [u, v] of [[cx - W / 4, REAR + 2.3], [cx + W / 4, REAR + 2.3], [cx, ZS - 1.1]]) downlight(a, u, v, y + CH)

  const g = h.at(cx, ZS, 0, y)
  a.g.add(g)
  const st: St = { fm, g, W, D }
  // The cook line and its canopy (the duct goes up into the ceiling void, not shown).
  o.line(st)
  const can = hood(fm, g, 0, 0, -D + 0.62, 0, W - 0.26, 1.15, CH - 0.02)
  can.children[can.children.length - 1].removeFromParent()

  // The pass: a stainless counter with a heat-lamp gantry, plates waiting; fridges under it.
  const pw = W - 2.8
  h.box(g, pw, 0.86, 0.7, fm.inox, 0, 0.43, -2.15)
  h.box(g, pw + 0.04, 0.04, 0.74, fm.inox, 0, 0.88, -2.15)
  for (const sx of [-1, 1]) h.box(g, 0.04, 0.55, 0.04, fm.inox, sx * (pw / 2 - 0.1), 1.18, -2.15)
  h.box(g, pw - 0.1, 0.05, 0.16, fm.inoxDark, 0, 1.47, -2.15)
  h.box(g, pw - 0.2, 0.015, 0.1, fm.heatLamp, 0, 1.44, -2.15)
  for (let k = 0; k < 4; k++) h.cyl(g, 0.13, 0.1, 0.02, f.ceramic, -pw / 2 + 0.45 + k * ((pw - 0.9) / 3), 0.91, -2.15, 24)
  const fridges = Math.max(2, Math.floor(pw / 0.75))
  const fw = (pw - 0.1) / fridges
  for (let k = 0; k < fridges; k++) {
    const u0 = -pw / 2 + 0.05 + k * fw
    cabinetDoor(a, g, `${key}_pass_${k}`, 'Under-counter fridge', [u0 + 0.003, 0.1, -2.15 + 0.352], [1, 0], [0, 1], fw - 0.006, 0.66, fm.inox)
  }
  // A sink on the south wall, a glass-door upright on the north.
  sinkUnit(fm, g, -W / 2 + 0.36, 0, -2.6, PI / 2, 1.2)
  upright(fm, g, W / 2 - 0.4, 0, -1.6, -PI / 2, 0.75, 1.95)

  // The counter, with the gate at its north end.
  const cw = W - 1.0
  const counter = servingCounter(fm, g, -W / 2 + 0.05 + cw / 2, cw, o)
  sneezeGuard(fm, g, -W / 2 + 0.05 + cw / 2 - 0.2, 1.08, -0.72, 0, cw - 1.2)
  o.front(st)
  posStation(fm, g, W / 2 - 1.35, 1.08, -0.3, 0)
  trayStack(fm, g, -W / 2 + 0.4, 1.08, -0.32, 0)
  counterCard(fm, g, key, W / 2 - 1.9, 1.1, -0.2, 0, 0.3, o.no, o.tag, o.bg, o.ink, o.accent)
  h.box(g, 0.05, 1.05, 0.72, fm.inoxDark, W / 2 - 0.92, 0.525, -0.42)
  door(a, g, { name: `${key}_gate`, label: 'Counter gate', hinge: [W / 2 - 0.9, -0.1], dir: [1, 0], swing: [0, -1], width: 0.85, height: 1.0, y: 0, leaf: o.body(fm), t: 0.04, handle: fm.inox })
  lightSwitch(a, x1 - 0.01, ZS - 1.4, y + 1.2, -1, 0, 'Kitchen lights')

  // The head over the counter: the name and the menu, lit, on a dark bulkhead with a lit soffit.
  h.span(a.g, fm.std({ color: '#17150f', roughness: 0.7 }, 0.15), x0, x1, y + 2.06, y + CH, ZS - 0.5, ZS + 0.02)
  h.span(a.g, fm.brass, x0, x1, y + 2.04, y + 2.06, ZS - 0.5, ZS + 0.03)
  h.span(a.g, a.lit.led, x0 + 0.1, x1 - 0.1, y + 2.035, y + 2.04, ZS - 0.4, ZS - 0.36)
  const fw2 = 2.3
  fasciaBand(fm, g, key, -W / 2 + 0.15 + fw2 / 2, 2.36, 0.035, 0, fw2, 0.5, o.brand, o.tag, o.no, o.bg, o.ink, o.accent, o.script)
  const mw = W - fw2 - 0.45
  menuRun(fm, g, key, W / 2 - 0.15 - mw / 2, 2.36, 0.035, 0, mw, 0.5, o.menu, '#15130f', '#f2ead8', o.accent)
  stallNumber(fm, g, key, 0, 2.3, 1.0, 0, o.no.slice(2), CH - 2.51)

  // What can be tapped: the counter (to order), and the kitchen.
  const items = o.menu.flatMap((s) => s.items)
  const c = card(a, box3(x0, y, ZS - 0.85, x1 - 1.0, y + 1.3, ZS + 0.25), o.brand, where, `${o.about} Order and pay at the counter; your number is called on the screen over the concourse when it is ready.`, [o.tag, `${items.length} dishes, ${rupee(Math.min(...items.map((x) => x[1])))}–${rupee(Math.max(...items.map((x) => x[1])))}`, 'Open 11:00–22:30'], `${key}_counter`)
  let token = 40 + i * 17
  c.userData.info.choices = { label: 'Order', options: items.slice(0, 8).map(([n, p]) => `${n} · ${rupee(p)}`) }
  c.userData.info.action = {
    label: 'Order & pay',
    run: (v: string | null) => {
      token += 1
      const dish = (v ?? `${items[0][0]} · ${rupee(items[0][1])}`).split(' · ')
      return `${dish[0]} ordered and paid (${dish[1]}). Your number is ${o.no.slice(2)}-${token}; it will be called on the screen in about ${8 + (token % 5)} minutes.`
    },
  }
  card(a, box3(x0 + 0.2, y, REAR + 0.05, x1 - 0.2, y + 2.6, REAR + 1.3), `${o.brand} · ${o.kitchen[0]}`, `${where} · the kitchen`, o.kitchen[1], o.kitchen[2], `${key}_kitchen`)
  void counter
  void XO
}

/** The serving counter, from the equipment library, at the outlet's counter line. */
function servingCounter(fm: FoodMaterials, g: Group, x: number, w: number, o: Outlet) {
  return libCounter(fm, g, x, 0, -0.42, 0, w, 0.72, o.body(fm), o.top(fm), fm.brass)
}

export function buildOutlet(a: FA, fm: FoodMaterials, i: number) {
  outlet(a, fm, i)
}

/** The outlets' names, for the directory and the room list. */
export const OUTLET_NAMES = OUTLET_LIST.map((o) => ({ no: o.no, brand: o.brand, tag: o.tag, about: o.about }))
