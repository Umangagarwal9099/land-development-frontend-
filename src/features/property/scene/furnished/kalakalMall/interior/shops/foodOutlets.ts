import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, type Material } from 'three'
import type { FoodMaterials, MenuSection } from './foodKit'
import {
  bottleCooler, charGrill, chilledWell, crockeryNiche, cupStack, espressoBar, fryer, garnishBowl, gnPans, hotDisplay, juiceStation,
  pizzaOven, potShelf, prepBench, produceCrate, rotisserie, softServe, spiceRack, steamerStack, tandoor, tawa, tiffin, upright, wokRange,
} from './foodGear'
import { mesh, PI } from './kit'

/*
 * The fifteen kitchens and four counters of the fourth floor's food court, each as a recipe: its
 * brand and palette, the finishes of its walls and counter, what stands on its cook line and what
 * faces the hall over the counter, and its menu. The shell round them — floor, linings, counter,
 * fascia, menu boards, canopy and lighting — is the same for all of them (see ./foodCourt.ts), so
 * what makes one outlet different from the next is only what is in here.
 *
 * Everything is built in the stall's own frame: local +x runs along the serving front, local +z
 * comes out of the kitchen towards the hall, and the back wall stands at z = −D.
 */

export interface Stall {
  fm: FoodMaterials
  /** The stall's group: +x along the front, +z out towards the hall, origin on the front line. */
  g: Group
  /** Floor level. */
  y: number
  /** Width along the front, and depth back from it. */
  W: number
  D: number
}

export interface Recipe {
  /** The stall number hung over the counter. */
  no: string
  brand: string
  tag: string
  /** Fascia colours: ground, lettering, accent. */
  bg: string
  ink: string
  accent: string
  /** A serif fascia for the outlets that want one. */
  script?: boolean
  /** Wall tile and lime-plaster colours for the lining. */
  tile: string
  wash: string
  /** The counter's body and top. */
  body: (fm: FoodMaterials) => Material
  top: (fm: FoodMaterials) => Material
  /** Kitchen floor. */
  floor: (fm: FoodMaterials) => Material
  menu: MenuSection[]
  /** The cook line along the back wall, and the back bar above it. */
  line: (st: Stall) => void
  /** What stands on and behind the serving counter. */
  front: (st: Stall) => void
  /** The card that reads on the equipment, and the one that reads on the counter. */
  note: [title: string, body: string, specs: string[]]
}

const C = {
  inox: (fm: FoodMaterials) => fm.inox,
  dark: (fm: FoodMaterials) => fm.counterStone,
  pale: (fm: FoodMaterials) => fm.counterPale,
  green: (fm: FoodMaterials) => fm.counterGreen,
  quarry: (fm: FoodMaterials) => fm.quarry,
  kitchen: (fm: FoodMaterials) => fm.kitchenTile,
  chequer: (fm: FoodMaterials) => fm.chequerFloor,
}

/** Spreads `n` pieces of kit evenly along the back wall of a stall. */
function along(st: Stall, n: number, build: (cx: number, i: number) => void) {
  const usable = st.W - 0.3
  for (let i = 0; i < n; i++) build(-usable / 2 + (usable * (i + 0.5)) / n, i)
}

/** The back wall line: everything sits with its back 0.9 m deep against z = −D. */
const BACK = (st: Stall) => -st.D + 0.48

/* ---------- the fifteen kitchens ---------- */

export const RECIPES: Record<string, Recipe> = {
  '4-F01': {
    no: '01', brand: 'Delhi Darbar', tag: 'North Indian · tandoor', bg: '#5a1512', ink: '#f6e3c0', accent: '#d9a441',
    tile: '#7d1f19', wash: '#3c1512', body: (fm) => fm.wash('#4a1612'), top: C.dark, floor: C.quarry,
    menu: [
      { head: 'From the tandoor', items: [['Butter naan', 60], ['Garlic naan', 80], ['Tandoori roti', 45], ['Paneer tikka', 320], ['Chicken tikka', 360]] },
      { head: 'Curries', items: [['Dal makhani', 290], ['Paneer butter masala', 340], ['Butter chicken', 420], ['Rogan josh', 450], ['Chana masala', 260]] },
      { head: 'Thalis', items: [['Veg thali', 380], ['Non-veg thali', 480], ['Rice & raita', 140], ['Gulab jamun', 110]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      tandoor(fm, g, -st.W / 2 + 0.75, y, BACK(st), 0)
      prepBench(fm, g, st.W / 2 - 0.9, y, BACK(st), 0, 1.4)
      gnPans(fm, g, st.W / 2 - 0.9, y + 0.98, BACK(st), 0, 1.3, ['#9c3b1c', '#c98b2a', '#4a5a28'])
      potShelf(fm, g, st.W / 2 - 0.9, y + 1.62, -st.D + 0.14, 0, 1.3, 1)
      spiceRack(fm, g, -st.W / 2 + 0.75, y + 1.7, -st.D + 0.14, 0, 1.1)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.15, y + 1.08, -0.42, 0, Math.min(1.5, st.W - 1.0))
      mesh(g, new CylinderGeometry(0.18, 0.2, 0.2, 20), fm.copper, st.W / 2 - 0.6, y + 1.18, -0.42, false)
      mesh(g, new SphereGeometry(0.19, 18, 12, 0, PI * 2, 0, PI / 2), fm.copper, st.W / 2 - 0.6, y + 1.28, -0.42, false)
    },
    note: ['Tandoor', 'A clay-lined tandoor sunk in a stainless housing, run at about 400 °C: breads slapped on the wall, skewers of paneer and chicken stood in the throat. The curry line beside it holds the day\'s dal, sabzi and gravy in heated gastronorm pans.', ['Clay-lined charcoal tandoor', 'Three-pan heated curry line', 'Extraction canopy with baffle filters']],
  },
  '4-F02': {
    no: '02', brand: 'Madras Filter', tag: 'South Indian · dosa & idli', bg: '#14422c', ink: '#f3ead3', accent: '#e0b23a',
    tile: '#2f6b4a', wash: '#1d4231', body: (fm) => fm.batten([120, 84, 52], 10, 1.0), top: C.pale, floor: C.quarry,
    menu: [
      { head: 'Dosa', items: [['Plain dosa', 140], ['Masala dosa', 180], ['Ghee roast', 220], ['Rava dosa', 190], ['Paper dosa', 210]] },
      { head: 'Tiffin', items: [['Idli (2)', 110], ['Medu vada (2)', 120], ['Pongal', 160], ['Upma', 140], ['Curd rice', 150]] },
      { head: 'Coffee & sweets', items: [['Filter coffee', 70], ['Masala chai', 60], ['Mysore pak', 90], ['Payasam', 120]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      tawa(fm, g, -st.W / 2 + 0.9, y, BACK(st), 0, 1.5)
      steamerStack(fm, g, st.W / 2 - 0.75, y, BACK(st), 0, 3)
      potShelf(fm, g, 0, y + 1.72, -st.D + 0.14, 0, st.W - 0.7, 1)
      for (let i = 0; i < 3; i++) tiffin(fm, g, -st.W / 2 + 0.5 + i * 0.3, y + 1.76, -st.D + 0.2, 3)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.1, y + 1.08, -0.42, 0, Math.min(1.3, st.W - 1.2))
      mesh(g, new CylinderGeometry(0.11, 0.11, 0.36, 16), fm.std({ color: '#b9892f', metalness: 0.8, roughness: 0.32 }, 1), st.W / 2 - 0.55, y + 1.23, -0.42, false)
      cupStack(fm, g, st.W / 2 - 0.8, y + 1.08, -0.3, 7, 0.035, '#e8dfcd')
    },
    note: ['Dosa tawa & idli steamer', 'A 1.5 m flat tawa held at about 200 °C — batter ladled, spread with the back of the ladle, folded and served — with a three-tier steamer of idli beside it and the filter-coffee decoction brewing on the bench.', ['1.5 m polished flat tawa', 'Three-tier idli steamer', 'South Indian filter coffee by the tumbler']],
  },
  '4-F03': {
    no: '03', brand: 'Andhra Ruchulu', tag: 'Andhra & Telangana', bg: '#6d1410', ink: '#f7e6cb', accent: '#e8a62c',
    tile: '#8d2a1c', wash: '#4a1a13', body: (fm) => fm.wash('#59190f'), top: C.dark, floor: C.quarry,
    menu: [
      { head: 'Meals', items: [['Andhra veg meals', 320], ['Non-veg meals', 420], ['Ragi sangati', 180], ['Gongura pappu', 240]] },
      { head: 'Fry & curry', items: [['Chicken fry', 380], ['Gutti vankaya', 280], ['Natu kodi kura', 460], ['Royyala iguru', 490]] },
      { head: 'Sides', items: [['Pappu charu', 160], ['Avakaya', 50], ['Perugu annam', 140], ['Ariselu', 90]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      prepBench(fm, g, -st.W / 2 + 0.85, y, BACK(st), 0, 1.5)
      gnPans(fm, g, -st.W / 2 + 0.85, y + 0.98, BACK(st), 0, 1.4, ['#8d2410', '#b8651c', '#3f5a22', '#d9b24a'])
      charGrill(fm, g, st.W / 2 - 0.7, y, BACK(st), 0, 1.1)
      spiceRack(fm, g, 0, y + 1.72, -st.D + 0.14, 0, st.W - 0.8)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.1, y + 1.08, -0.42, 0, Math.min(1.5, st.W - 1.0))
      garnishBowl(fm, g, st.W / 2 - 0.55, y + 1.08, -0.3, '#c2301c', 0.1)
    },
    note: ['Andhra curry line', 'Four heated pans of the day\'s gongura, pappu, iguru and pulusu over a char grill for the fries. The pickle crock and the podi tins stand on the counter; the spice rack behind holds the house masalas.', ['Four-pan heated curry line', 'Charcoal grill for dry fries', 'House-ground masalas on the back rack']],
  },
  '4-F04': {
    no: '04', brand: 'Bawarchi Dum', tag: 'Hyderabadi biryani', bg: '#4a2a08', ink: '#f8e7bd', accent: '#e0a52c',
    tile: '#7a4a14', wash: '#3a2309', body: (fm) => fm.wash('#4a2c0a'), top: C.dark, floor: C.quarry,
    menu: [
      { head: 'Dum biryani', items: [['Veg dum biryani', 320], ['Chicken dum biryani', 390], ['Mutton dum biryani', 520], ['Prawn biryani', 540], ['Egg biryani', 300]] },
      { head: 'With it', items: [['Mirchi ka salan', 90], ['Dahi chutney', 60], ['Double ka meetha', 140], ['Qubani ka meetha', 150]] },
      { head: 'Kebabs', items: [['Haleem (season)', 280], ['Pathar ka gosht', 460], ['Shikampuri kebab', 380]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      prepBench(fm, g, 0, y, BACK(st), 0, st.W - 0.5)
      // The dum handis, sealed with dough, under their heat lamps.
      along(st, 3, (cx, i) => {
        mesh(g, new CylinderGeometry(0.26, 0.21, 0.3, 22), fm.copper, cx, y + 1.05, BACK(st), false)
        mesh(g, new CylinderGeometry(0.27, 0.27, 0.04, 22), fm.food('#d9c08a', 0.85), cx, y + 1.22, BACK(st), false)
        mesh(g, new CylinderGeometry(0.1, 0.1, 0.03, 14), fm.copper, cx, y + 1.25, BACK(st), false)
        if (i === 1) mesh(g, new BoxGeometry(0.5, 0.03, 0.06), fm.heatLamp, cx, y + 1.9, BACK(st), false)
      })
      potShelf(fm, g, 0, y + 1.9, -st.D + 0.14, 0, st.W - 0.8, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      // The serving handi on the counter, open, with the rice and a long ladle.
      mesh(g, new CylinderGeometry(0.3, 0.24, 0.3, 24), fm.copper, -0.25, y + 1.2, -0.42, false)
      mesh(g, new CylinderGeometry(0.27, 0.27, 0.05, 24), fm.food('#e4cf9a', 0.75), -0.25, y + 1.33, -0.42, false)
      for (let i = 0; i < 6; i++) mesh(g, new BoxGeometry(0.05, 0.02, 0.05), fm.food(i % 2 ? '#a8471c' : '#e8dcb2'), -0.25 + Math.cos(i) * 0.14, y + 1.36, -0.42 + Math.sin(i) * 0.14, false)
      hotDisplay(fm, g, st.W / 2 - 0.65, y + 1.08, -0.42, 0, Math.min(1.0, st.W - 1.6))
    },
    note: ['Dum handis', 'Three copper handis of kachchi biryani sealed with dough and finished on low heat, broken open at the counter. Mirchi ka salan and dahi chutney are ladled from the heated pans beside them.', ['Three sealed copper dum handis', 'Heat lamps over the serving line', 'Salan and chutney on the heated pass']],
  },
  '4-F05': {
    no: '05', brand: 'Sattvik Thali', tag: 'Pure vegetarian', bg: '#2d4a2a', ink: '#f4f0e2', accent: '#d7c05a',
    tile: '#e8e2d2', wash: '#3c5a36', body: (fm) => fm.batten([150, 128, 84], 12, 1.0), top: C.pale, floor: C.kitchen,
    menu: [
      { head: 'Thali', items: [['Sattvik thali', 360], ['Rajasthani thali', 420], ['Gujarati thali', 420], ['Mini thali', 260]] },
      { head: 'Sabzi', items: [['Aloo gobhi', 240], ['Bhindi masala', 260], ['Paneer lababdar', 340], ['Mix veg', 250]] },
      { head: 'Breads & rice', items: [['Phulka (2)', 50], ['Missi roti', 70], ['Jeera rice', 180], ['Khichdi', 220]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      prepBench(fm, g, -st.W / 2 + 0.85, y, BACK(st), 0, 1.5)
      gnPans(fm, g, -st.W / 2 + 0.85, y + 0.98, BACK(st), 0, 1.4, ['#c08a2c', '#5c7a2e', '#b8431c', '#e2d3a8'])
      steamerStack(fm, g, st.W / 2 - 0.7, y, BACK(st), 0, 2)
      crockeryNiche(fm, g, 0, y + 1.6, -st.D + 0.1, 0, Math.min(1.6, st.W - 0.8), 1.1, fm.wash('#3c5a36'))
    },
    front: (st) => {
      const { fm, g, y } = st
      // A thali made up on the pass: the steel plate with its katoris.
      mesh(g, new CylinderGeometry(0.19, 0.17, 0.025, 26), fm.inox, -0.35, y + 1.1, -0.42, false)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2
        mesh(g, new CylinderGeometry(0.045, 0.04, 0.035, 14), fm.inox, -0.35 + Math.cos(a) * 0.12, y + 1.12, -0.42 + Math.sin(a) * 0.12, false)
        mesh(g, new CylinderGeometry(0.04, 0.04, 0.012, 14), fm.food(['#c08a2c', '#5c7a2e', '#b8431c', '#e2d3a8', '#d9b24a'][i]), -0.35 + Math.cos(a) * 0.12, y + 1.134, -0.42 + Math.sin(a) * 0.12, false)
      }
      hotDisplay(fm, g, st.W / 2 - 0.7, y + 1.08, -0.42, 0, Math.min(1.1, st.W - 1.6))
    },
    note: ['Thali pass', 'A pure-vegetarian kitchen with no onion or garlic in the sattvik line: four heated pans of the day\'s sabzi and dal, a steamer for rice and khichdi, and thalis made up to order on the pass.', ['Four-pan heated sabzi line', 'Separate sattvik preparation', 'Steel thalis and katoris, made up to order']],
  },
  '4-F06': {
    no: '06', brand: 'Kebab Khana', tag: 'Grill & kebabs', bg: '#201d1b', ink: '#f6e6cf', accent: '#e4772a',
    tile: '#2e2a27', wash: '#1d1a18', body: (fm) => fm.std({ color: '#241f1c', roughness: 0.7 }, 0.1), top: C.dark, floor: C.quarry,
    menu: [
      { head: 'Seekh & tikka', items: [['Mutton seekh', 440], ['Chicken malai tikka', 390], ['Galouti kebab', 460], ['Fish tikka', 480], ['Soya chaap', 290]] },
      { head: 'From the spit', items: [['Quarter chicken', 320], ['Half chicken', 580], ['Shawarma roll', 260], ['Mixed grill', 690]] },
      { head: 'With it', items: [['Rumali roti', 60], ['Pudina chutney', 40], ['Onion lachha', 60], ['Phirni', 140]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      charGrill(fm, g, -st.W / 2 + 0.75, y, BACK(st), 0, 1.3)
      rotisserie(fm, g, st.W / 2 - 0.7, y, BACK(st), 0)
      potShelf(fm, g, -st.W / 2 + 0.75, y + 1.76, -st.D + 0.14, 0, 1.2, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.15, y + 1.08, -0.42, 0, Math.min(1.4, st.W - 1.0))
      garnishBowl(fm, g, st.W / 2 - 0.5, y + 1.08, -0.3, '#5e7a2f', 0.1)
    },
    note: ['Char grill & rotisserie', 'A charcoal grill with cast bars for seekh and tikka, and a glass rotisserie turning three spits of chicken over a lit bed. The marinades are held in the chiller below and skewered to order.', ['Charcoal char grill, 1.3 m', 'Three-spit glass rotisserie', 'Marinade chiller under the bench']],
  },
  '4-F07': {
    no: '07', brand: 'Chaat Galli', tag: 'Street food & chaat', bg: '#0f5a63', ink: '#f6f0dd', accent: '#f0a52c',
    tile: '#1d7a84', wash: '#0d4149', body: (fm) => fm.wash('#10545c'), top: C.pale, floor: C.chequer,
    menu: [
      { head: 'Chaat', items: [['Pani puri (6)', 120], ['Bhel puri', 140], ['Sev puri', 150], ['Dahi puri', 160], ['Samosa chaat', 180]] },
      { head: 'Fried', items: [['Samosa (2)', 90], ['Kachori', 100], ['Mirchi bajji', 110], ['Punugulu', 120]] },
      { head: 'Sweet', items: [['Jalebi', 130], ['Rabri jalebi', 190], ['Kulfi falooda', 170]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      fryer(fm, g, st.W / 2 - 0.8, y, BACK(st), 0, 2)
      prepBench(fm, g, -st.W / 2 + 0.8, y, BACK(st), 0, 1.3)
      // The chaat counter: clay pots of chutney and a drum of pani puri water.
      along(st, 1, (cx) => {
        for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.11, 0.09, 0.18, 16), fm.food('#9a5a32', 0.9), cx - 0.4 + i * 0.26, y + 1.0, BACK(st) - 0.1, false)
        mesh(g, new CylinderGeometry(0.2, 0.18, 0.3, 20), fm.inox, cx + 0.3, y + 1.06, BACK(st) - 0.05, false)
      })
      spiceRack(fm, g, 0, y + 1.72, -st.D + 0.14, 0, st.W - 0.8)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.1, y + 1.08, -0.42, 0, Math.min(1.2, st.W - 1.3))
      // The glass gola of puris, and the chutney squeeze bottles.
      mesh(g, new SphereGeometry(0.17, 18, 12), fm.glass, st.W / 2 - 0.6, y + 1.25, -0.42, false)
      for (let i = 0; i < 8; i++) mesh(g, new SphereGeometry(0.04, 8, 6), fm.food('#d9b878', 0.8), st.W / 2 - 0.6 + Math.cos(i) * 0.08, y + 1.18 + (i % 3) * 0.05, -0.42 + Math.sin(i) * 0.08, false)
      for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.03, 0.035, 0.14, 10), fm.food(['#2f6f3a', '#8d3b1e', '#d9b24a'][i], 0.4), st.W / 2 - 0.95 + i * 0.09, y + 1.12, -0.3, false)
    },
    note: ['Chaat counter', 'The street arranged on a counter: clay pots of green and tamarind chutney, a steel drum of spiced pani, the gola of puris under glass, and two fry vats for samosa, bajji and jalebi.', ['Twin fry vats with a heated dump station', 'Clay chutney pots and spiced pani drum', 'Chequered terrazzo floor, laid as the bazaar does']],
  },
  '4-F08': {
    no: '08', brand: 'Hopper & Co.', tag: 'Burgers & fried chicken', bg: '#9e1f27', ink: '#fdf3e6', accent: '#f0c23c',
    tile: '#efe9e0', wash: '#8e1b22', body: (fm) => fm.std({ color: '#9e1f27', roughness: 0.42 }, 0.3), top: C.inox, floor: C.chequer,
    menu: [
      { head: 'Burgers', items: [['Classic cheeseburger', 320], ['Double smash', 450], ['Crispy chicken burger', 360], ['Paneer tikka burger', 300], ['Veg bean burger', 280]] },
      { head: 'Fried chicken', items: [['2 pc & fries', 340], ['6 pc bucket', 760], ['Boneless strips', 390], ['Hot wings (8)', 420]] },
      { head: 'Sides & shakes', items: [['Fries', 140], ['Loaded fries', 220], ['Thick shake', 240], ['Cold drink', 110]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      tawa(fm, g, -st.W / 2 + 0.9, y, BACK(st), 0, 1.3, false)
      // Patties on the griddle and the press beside them.
      for (let i = 0; i < 4; i++) mesh(g, new CylinderGeometry(0.09, 0.09, 0.025, 16), fm.food('#5c3521', 0.6), -st.W / 2 + 0.55 + i * 0.24, y + 0.95, BACK(st), false)
      fryer(fm, g, st.W / 2 - 0.85, y, BACK(st), 0, 2)
      potShelf(fm, g, -st.W / 2 + 0.9, y + 1.76, -st.D + 0.14, 0, 1.2, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.2, y + 1.08, -0.42, 0, Math.min(1.3, st.W - 1.2))
      bottleCooler(fm, g, st.W / 2 - 0.7, y, -0.5, 0, 0.9)
      cupStack(fm, g, st.W / 2 - 1.3, y + 1.08, -0.28, 8, 0.045, '#c8252c')
    },
    note: ['Griddle & fry station', 'A chrome griddle for smash patties, pressed and turned once, with two fry vats and a heated dump station beside it. Buns are toasted on the flat and dressed on the pass.', ['Flat-top griddle for smash patties', 'Twin fry vats and a heated dump station', 'Under-counter bottle cooler']],
  },
  '4-F09': {
    no: '09', brand: 'Momo Lane', tag: 'Momos & noodles', bg: '#13463a', ink: '#f1efe0', accent: '#e6b43a',
    tile: '#1f6b57', wash: '#12382f', body: (fm) => fm.batten([150, 112, 72], 10, 1.0), top: C.green, floor: C.kitchen,
    menu: [
      { head: 'Momos', items: [['Steamed veg (8)', 190], ['Steamed chicken (8)', 230], ['Pan-fried momo', 250], ['Tandoori momo', 280], ['Momo soup', 220]] },
      { head: 'Noodles & rice', items: [['Hakka noodles', 240], ['Chilli garlic noodles', 260], ['Thukpa', 270], ['Fried rice', 230]] },
      { head: 'Sides', items: [['Spring roll (4)', 180], ['Chilli paneer', 290], ['Honey chilli potato', 240]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      steamerStack(fm, g, -st.W / 2 + 0.75, y, BACK(st), 0, 5)
      wokRange(fm, g, st.W / 2 - 0.85, y, BACK(st), 0, 2)
      potShelf(fm, g, -st.W / 2 + 0.75, y + 1.86, -st.D + 0.14, 0, 1.2, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.15, y + 1.08, -0.42, 0, Math.min(1.2, st.W - 1.3))
      for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.06, 0.05, 0.11, 14), fm.food(['#b2241c', '#2f6f3a', '#5c3521'][i], 0.4), st.W / 2 - 0.9 + i * 0.16, y + 1.11, -0.28, false)
      garnishBowl(fm, g, st.W / 2 - 0.5, y + 1.08, -0.42, '#2f6f3a', 0.1)
    },
    note: ['Steamer bank & wok range', 'Five tiers of bamboo steamers over a steam table, turned out in eights, with a two-burner wok range for noodles and chilli dishes. The chutneys are ground fresh each morning.', ['Five-tier bamboo steamer bank', 'Two-burner wok range with a splash back', 'Fresh-ground momo chutneys on the counter']],
  },
  '4-F10': {
    no: '10', brand: 'Forno Vivo', tag: 'Pizza & pasta', bg: '#6a2416', ink: '#f6e9d4', accent: '#c8a04e', script: true,
    tile: '#d8cdb8', wash: '#5c2214', body: (fm) => fm.wash('#6a2a18'), top: C.pale, floor: C.quarry,
    menu: [
      { head: 'Pizza', items: [['Margherita', 420], ['Diavola', 520], ['Quattro formaggi', 560], ['Funghi tartufo', 590], ['Marinara', 380]] },
      { head: 'Pasta', items: [['Aglio e olio', 390], ['Arrabbiata', 410], ['Alfredo', 450], ['Lasagne', 520], ['Pesto genovese', 470]] },
      { head: 'Antipasti', items: [['Garlic bread', 220], ['Bruschetta', 260], ['Tiramisu', 280], ['Panna cotta', 260]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      pizzaOven(fm, g, -st.W / 2 + 1.0, y, BACK(st) - 0.15, 0, fm.tile('#b5411f', '#efe6d4', 5))
      prepBench(fm, g, st.W / 2 - 0.85, y, BACK(st), 0, 1.4)
      chilledWell(fm, g, st.W / 2 - 0.85, y + 0.93, BACK(st), 0, 1.3)
      gnPans(fm, g, st.W / 2 - 0.85, y + 1.06, BACK(st), 0, 1.2, ['#b8321c', '#e8e0cc', '#4a6a28'], false)
      potShelf(fm, g, st.W / 2 - 0.85, y + 1.8, -st.D + 0.14, 0, 1.2, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      // A finished pizza on a board and the dough balls in their tray.
      mesh(g, new CylinderGeometry(0.22, 0.22, 0.02, 28), fm.batten([150, 112, 72], 8, 0.4), -0.45, y + 1.09, -0.42, false)
      mesh(g, new CylinderGeometry(0.2, 0.2, 0.02, 28), fm.food('#e0c184', 0.7), -0.45, y + 1.11, -0.42, false)
      mesh(g, new CylinderGeometry(0.17, 0.17, 0.012, 28), fm.food('#c4411f', 0.6), -0.45, y + 1.12, -0.42, false)
      for (let i = 0; i < 7; i++) mesh(g, new CylinderGeometry(0.03, 0.03, 0.006, 10), fm.food('#efe6cc', 0.5), -0.45 + Math.cos(i * 1.2) * 0.1, y + 1.127, -0.42 + Math.sin(i * 1.2) * 0.1, false)
      hotDisplay(fm, g, st.W / 2 - 0.75, y + 1.08, -0.42, 0, Math.min(1.1, st.W - 1.8))
    },
    note: ['Wood-fired oven', 'A domed oven tiled in terracotta, held at about 430 °C: a Neapolitan base bakes in 90 seconds. The pasta range and the chilled well of sauces and cheese stand beside it.', ['Terracotta-tiled domed pizza oven', 'Chilled sauce and cheese well', 'Dough proved on the premises']],
  },
  '4-F11': {
    no: '11', brand: 'Casa Verde', tag: 'Mexican grill', bg: '#14467a', ink: '#f6f1e2', accent: '#e8b53a',
    tile: '#2f73b5', wash: '#123a63', body: (fm) => fm.tile('#2f73b5', '#efe9df', 9), top: C.pale, floor: C.chequer,
    menu: [
      { head: 'Tacos & burritos', items: [['Chicken tacos (3)', 360], ['Veg tacos (3)', 310], ['Burrito bowl', 420], ['Loaded burrito', 450], ['Quesadilla', 380]] },
      { head: 'From the grill', items: [['Grilled chicken', 420], ['Chipotle paneer', 380], ['Peri corn', 190]] },
      { head: 'Sides', items: [['Nachos & cheese', 280], ['Guacamole', 180], ['Churros', 240], ['Agua fresca', 160]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      tawa(fm, g, -st.W / 2 + 0.85, y, BACK(st), 0, 1.2, false)
      charGrill(fm, g, st.W / 2 - 0.75, y, BACK(st), 0, 1.1)
      potShelf(fm, g, 0, y + 1.78, -st.D + 0.14, 0, st.W - 0.8, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      chilledWell(fm, g, -0.2, y + 1.05, -0.45, 0, Math.min(1.5, st.W - 1.0))
      gnPans(fm, g, -0.2, y + 1.22, -0.45, 0, Math.min(1.4, st.W - 1.1), ['#c2301c', '#4a7a2e', '#e8dcc0', '#d9b24a'], false)
      for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.03, 0.035, 0.14, 10), fm.food(['#b2241c', '#2f6f3a', '#e0c184'][i], 0.4), st.W / 2 - 0.6 + i * 0.09, y + 1.12, -0.3, false)
    },
    note: ['Salsa well & plancha', 'A refrigerated well of salsa roja, verde, pico and guacamole, made up to order along the line, with a plancha for tortillas and a charcoal grill behind it.', ['Four-pan refrigerated salsa well', 'Plancha for tortillas and quesadillas', 'Charcoal grill for chicken and corn']],
  },
  '4-F12': {
    no: '12', brand: 'Wok Republic', tag: 'Chinese & Thai', bg: '#5e1216', ink: '#f6e4cd', accent: '#d9a441',
    tile: '#7a1a1e', wash: '#3f0e11', body: (fm) => fm.std({ color: '#2a1416', roughness: 0.3 }, 0.5), top: C.dark, floor: C.kitchen,
    menu: [
      { head: 'Wok', items: [['Hakka noodles', 260], ['Schezwan fried rice', 280], ['Chilli chicken', 380], ['Kung pao', 390], ['Pad thai', 360]] },
      { head: 'Thai', items: [['Green curry', 420], ['Red curry', 420], ['Tom yum', 320], ['Basil chicken rice', 380]] },
      { head: 'Dim sum', items: [['Prawn hargow', 320], ['Veg dumpling', 240], ['Crispy corn', 220]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      wokRange(fm, g, 0, y, BACK(st), 0, 2)
      potShelf(fm, g, 0, y + 1.86, -st.D + 0.14, 0, st.W - 0.7, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      hotDisplay(fm, g, -0.05, y + 1.08, -0.42, 0, Math.min(1.1, st.W - 0.9))
      for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.035, 0.04, 0.15, 10), fm.food(['#8d1f12', '#3a2a16', '#d9b24a'][i], 0.35), st.W / 2 - 0.45, y + 1.13, -0.56 + i * 0.14, false)
    },
    note: ['Wok range', 'Two high-pressure wok burners under a canopy, each wok seasoned and run dry: noodles and rice tossed over the flame and plated straight onto the pass.', ['Two-burner high-pressure wok range', 'Seasoned carbon-steel woks', 'Sauces and pastes made in house']],
  },
  '4-F13': {
    no: '13', brand: 'Sakura-ya', tag: 'Japanese & Korean', bg: '#1b2740', ink: '#f2f0e6', accent: '#d2694f', script: true,
    tile: '#e6e2d6', wash: '#1b2740', body: (fm) => fm.batten([128, 110, 88], 14, 1.0), top: C.pale, floor: C.kitchen,
    menu: [
      { head: 'Sushi & maki', items: [['California roll (8)', 420], ['Veg maki (8)', 320], ['Salmon nigiri (2)', 390], ['Spicy tuna roll', 450]] },
      { head: 'Bowls', items: [['Chicken katsu curry', 440], ['Bibimbap', 420], ['Ramen shoyu', 460], ['Teriyaki donburi', 430]] },
      { head: 'Small plates', items: [['Edamame', 180], ['Gyoza (5)', 280], ['Kimchi', 150], ['Matcha mochi', 220]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      prepBench(fm, g, 0, y, BACK(st), 0, st.W - 0.5)
      // The ramen range and the rice warmers on the bench.
      mesh(g, new CylinderGeometry(0.19, 0.19, 0.3, 20), fm.inox, -st.W / 2 + 0.6, y + 1.05, BACK(st), false)
      mesh(g, new CylinderGeometry(0.17, 0.17, 0.26, 20), fm.inox, st.W / 2 - 0.6, y + 1.03, BACK(st), false)
      crockeryNiche(fm, g, 0, y + 1.6, -st.D + 0.1, 0, Math.min(1.4, st.W - 0.8), 1.0, fm.wash('#1b2740'))
    },
    front: (st) => {
      const { fm, g, y } = st
      chilledWell(fm, g, -0.15, y + 1.05, -0.45, 0, Math.min(1.4, st.W - 1.0))
      // Rows of nigiri and maki under the hood.
      for (let i = 0; i < 6; i++) {
        const px = -0.6 + i * 0.2
        mesh(g, new BoxGeometry(0.07, 0.04, 0.05), fm.food('#f1ece0', 0.6), px, y + 1.3, -0.56, false)
        mesh(g, new BoxGeometry(0.075, 0.018, 0.055), fm.food(i % 2 ? '#d2694f' : '#e0a06a', 0.45), px, y + 1.33, -0.56, false)
        mesh(g, new CylinderGeometry(0.035, 0.035, 0.04, 14), fm.food('#1d2320', 0.7), px, y + 1.3, -0.4, false)
        mesh(g, new CylinderGeometry(0.03, 0.03, 0.035, 14), fm.food('#f1ece0', 0.6), px, y + 1.32, -0.4, false)
      }
    },
    note: ['Sushi case & ramen range', 'A refrigerated case held at 4 °C for nigiri and maki rolled through the service, with a ramen range and rice warmers behind. Fish is cut to order on the back bench.', ['Refrigerated sushi case at 4 °C', 'Ramen range and twin rice warmers', 'Cut to order on the back bench']],
  },
  '4-F14': {
    no: '14', brand: 'Olive & Oak', tag: 'Continental & Mediterranean', bg: '#3f4a2c', ink: '#f4f0e0', accent: '#c8a04e', script: true,
    tile: '#e4ddc8', wash: '#49543a', body: (fm) => fm.batten([168, 134, 88], 12, 1.0), top: C.pale, floor: C.kitchen,
    menu: [
      { head: 'Grill', items: [['Peri peri chicken', 460], ['Grilled fish', 520], ['Falafel plate', 360], ['Shawarma platter', 440]] },
      { head: 'Bowls & salads', items: [['Greek salad', 340], ['Quinoa bowl', 390], ['Caesar salad', 360], ['Mezze platter', 480]] },
      { head: 'Sides', items: [['Hummus & pita', 260], ['Herb potatoes', 200], ['Baklava', 220], ['Lemonade', 150]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      rotisserie(fm, g, -st.W / 2 + 0.7, y, BACK(st), 0)
      prepBench(fm, g, st.W / 2 - 0.7, y, BACK(st), 0, 1.1)
      produceCrate(fm, g, st.W / 2 - 0.7, y + 0.95, BACK(st), 0, '#8a9a3a', 0.4, 0.3)
      potShelf(fm, g, st.W / 2 - 0.7, y + 1.74, -st.D + 0.14, 0, 1.0, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      chilledWell(fm, g, -0.1, y + 1.05, -0.45, 0, Math.min(1.5, st.W - 0.9))
      gnPans(fm, g, -0.1, y + 1.22, -0.45, 0, Math.min(1.4, st.W - 1.0), ['#6f8f3a', '#d8c88a', '#b8431c', '#e8e0cc'], false)
      garnishBowl(fm, g, st.W / 2 - 0.4, y + 1.08, -0.3, '#8a9a3a', 0.09)
    },
    note: ['Mezze well & rotisserie', 'A refrigerated mezze well of hummus, tabbouleh, olives and roast vegetables, made up into bowls and platters, with a three-spit rotisserie behind for the peri chicken.', ['Four-pan refrigerated mezze well', 'Three-spit rotisserie', 'Bread baked through the day']],
  },
  '4-F15': {
    no: '15', brand: 'Roll Call', tag: 'Sandwiches, rolls & wraps', bg: '#7a4a12', ink: '#f8edd8', accent: '#e8b53a',
    tile: '#e8dcc2', wash: '#6a4210', body: (fm) => fm.batten([110, 76, 44], 10, 1.0), top: C.dark, floor: C.kitchen,
    menu: [
      { head: 'Rolls', items: [['Kathi roll', 260], ['Chicken tikka roll', 300], ['Paneer roll', 270], ['Egg roll', 220]] },
      { head: 'Sandwiches', items: [['Club sandwich', 320], ['Grilled cheese', 260], ['Bombay toastie', 230], ['Chicken panini', 340]] },
      { head: 'With it', items: [['Wedges', 160], ['Cold coffee', 220], ['Iced tea', 160], ['Brownie', 190]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      tawa(fm, g, -st.W / 2 + 0.8, y, BACK(st), 0, 1.1, false)
      prepBench(fm, g, st.W / 2 - 0.8, y, BACK(st), 0, 1.2)
      upright(fm, g, st.W / 2 - 0.8, y, -st.D + 0.42, 0, 0.7, 1.7)
      potShelf(fm, g, -st.W / 2 + 0.8, y + 1.74, -st.D + 0.14, 0, 1.0, 1)
    },
    front: (st) => {
      const { fm, g, y } = st
      chilledWell(fm, g, -0.2, y + 1.05, -0.45, 0, Math.min(1.3, st.W - 1.2))
      gnPans(fm, g, -0.2, y + 1.22, -0.45, 0, Math.min(1.2, st.W - 1.3), ['#6f8f3a', '#c2301c', '#e8dcc0'], false)
      cupStack(fm, g, st.W / 2 - 0.5, y + 1.08, -0.28, 7, 0.042, '#e0c184')
    },
    note: ['Panini grill & fill well', 'A ribbed contact grill for paninis and toasties over a refrigerated well of fillings, with the roll tawa beside it and the day\'s bread in the upright behind.', ['Ribbed contact grill and flat tawa', 'Refrigerated fill well', 'Glass-door upright for bread and dairy']],
  },
}

/* ---------- the four counters in the hall ---------- */

export const KIOSKS: Record<string, Recipe> = {
  '4-K1': {
    no: 'C1', brand: 'Brew Bar', tag: 'Coffee & beverages', bg: '#2b1c14', ink: '#f4e8d6', accent: '#c8a04e',
    tile: '#2b1c14', wash: '#2b1c14', body: (fm) => fm.batten([92, 62, 38], 10, 1.0), top: C.dark, floor: C.kitchen,
    menu: [
      { head: 'Coffee', items: [['Espresso', 160], ['Cappuccino', 220], ['Flat white', 240], ['Cold brew', 260], ['Filter coffee', 110]] },
      { head: 'Tea & more', items: [['Masala chai', 90], ['Green tea', 120], ['Hot chocolate', 230], ['Iced latte', 250]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      espressoBar(fm, g, -0.25, y + 1.08, -0.1, PI, fm.std({ color: '#2f2420', roughness: 0.35, metalness: 0.3 }, 0.6))
      cupStack(fm, g, 0.75, y + 1.08, -0.1, 8, 0.04, '#e8dfcd')
    },
    front: () => {},
    note: ['Espresso bar', 'A two-group machine with its own grinder, pulling single-origin espresso, with a cold-brew tower and the chai urn beside it.', ['Two-group espresso machine and grinder', 'Cold brew on tap', 'Reusable cups accepted']],
  },
  '4-K2': {
    no: 'C2', brand: 'Press & Pour', tag: 'Juice & smoothies', bg: '#1d5a34', ink: '#f2f0e0', accent: '#e8b53a',
    tile: '#1d5a34', wash: '#1d5a34', body: (fm) => fm.tile('#2f8a52', '#efe9df', 13), top: C.pale, floor: C.kitchen,
    menu: [
      { head: 'Cold pressed', items: [['Orange', 180], ['Watermelon', 160], ['Green detox', 240], ['Beet & carrot', 220]] },
      { head: 'Smoothies', items: [['Mango lassi', 200], ['Berry smoothie', 260], ['Banana peanut', 250], ['Tender coconut', 120]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      juiceStation(fm, g, -0.1, y + 1.08, -0.08, PI)
      produceCrate(fm, g, 0.85, y + 1.08, -0.08, 0, '#e08a2a', 0.34, 0.26)
    },
    front: () => {},
    note: ['Juice station', 'A hydraulic cold press for the bottled line and two centrifugal juicers run to order, with the fruit crated on the counter so it can be seen before it is pressed.', ['Hydraulic cold press and twin centrifugal juicers', 'Fruit crated and pressed to order', 'Tender coconut on ice']],
  },
  '4-K3': {
    no: 'C3', brand: 'Scoop', tag: 'Desserts & ice cream', bg: '#7a2b44', ink: '#f8eef0', accent: '#f0c23c',
    tile: '#a63c5c', wash: '#7a2b44', body: (fm) => fm.tile('#a63c5c', '#f0ebe2', 17), top: C.pale, floor: C.kitchen,
    menu: [
      { head: 'Scoops', items: [['Single scoop', 160], ['Double scoop', 280], ['Waffle cone', 60], ['Sundae', 320]] },
      { head: 'Soft serve', items: [['Cone', 140], ['With toppings', 190], ['Thick shake', 260], ['Affogato', 240]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      softServe(fm, g, 0.55, y + 1.08, -0.1, PI)
      for (let i = 0; i < 5; i++) mesh(g, new CylinderGeometry(0.075, 0.075, 0.1, 16), fm.inox, -0.75 + i * 0.2, y + 1.1, -0.1, false)
      for (let i = 0; i < 5; i++) mesh(g, new SphereGeometry(0.07, 12, 8), fm.food(['#f0d8b4', '#8a4a2a', '#e8829a', '#4a7a3a', '#efe6d2'][i], 0.5), -0.75 + i * 0.2, y + 1.17, -0.1, false)
    },
    front: () => {},
    note: ['Scoop well & soft serve', 'Five pans of ice cream in a chilled scoop well, dipped from water, with a twin-flavour soft-serve machine and a shake spindle behind.', ['Five-pan chilled scoop well', 'Twin-flavour soft-serve machine', 'Waffle cones pressed on the counter']],
  },
  '4-K4': {
    no: 'C4', brand: 'Crumb', tag: 'Cakes & bakery', bg: '#5a3a1c', ink: '#f8edd8', accent: '#d9a441', script: true,
    tile: '#c8a878', wash: '#5a3a1c', body: (fm) => fm.batten([148, 106, 62], 10, 1.0), top: C.pale, floor: C.kitchen,
    menu: [
      { head: 'By the slice', items: [['Chocolate truffle', 190], ['Red velvet', 200], ['Cheesecake', 230], ['Black forest', 190]] },
      { head: 'Bakery', items: [['Croissant', 140], ['Almond danish', 160], ['Brownie', 150], ['Cookie', 90]] },
    ],
    line: (st) => {
      const { fm, g, y } = st
      for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.19, 0.19, 0.02, 24), fm.counterPale, -0.6 + i * 0.6, y + 1.08, -0.1, false)
      for (let i = 0; i < 3; i++) mesh(g, new SphereGeometry(0.21, 20, 12, 0, PI * 2, 0, PI / 2), fm.glass, -0.6 + i * 0.6, y + 1.09, -0.1, false)
      for (let i = 0; i < 3; i++) mesh(g, new CylinderGeometry(0.15, 0.15, 0.13, 22), fm.food(['#6a3b22', '#b2404a', '#efe0bc'][i], 0.6), -0.6 + i * 0.6, y + 1.15, -0.1, false)
    },
    front: () => {},
    note: ['Cake counter', 'Three glass cloches of the day\'s cakes over a chilled base, cut to order, with the viennoiserie tray behind and the boxes under the counter.', ['Chilled cake base under glass cloches', 'Cut and boxed to order', 'Baked at the second floor bakehouse each morning']],
  },
}

/* ---------- what the hall is told about each outlet ---------- */

export const DIRECTORY: [string, string][] = [
  ...Object.entries(RECIPES).map(([, r]) => [r.no, r.brand] as [string, string]),
  ...Object.entries(KIOSKS).map(([, r]) => [r.no, r.brand] as [string, string]),
]
