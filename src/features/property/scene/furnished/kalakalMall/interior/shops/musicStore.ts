import {
  AdditiveBlending, CylinderGeometry, Group, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, TorusGeometry, Vector2, type Object3D,
} from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { rng, type Paint } from '../../../textures'
import { plantedFicus } from '../plants'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live, play, tube } from './cafe'
import {
  albums, cab412, comboAmp, cymbal, digitalPiano, drumDemo, drumKit, guitar, guitarDemo, guitarStand, headphones, instMaterials, micStand, mixer, monitor, neonTexture, pedal, pianoDemo, recordDemo,
  sleeve, sleeveAtlas, strings, turntable, violin, violinDemo, type GuitarSpec, type IM,
} from './instGoods'
import { at, box, flat, lamp, mesh, onCircuit, openShop, pane, PI, rect, swingLeaf } from './kit'

/*
 * Encore Music, unit 2-03: an instrument showroom on the second floor's west spine, 11.4 m deep and
 * 4.85 m wide. Built from the reference:
 *
 *   above     an open black ceiling of steel beams and a duct, black spots hung on rods, and two great
 *             luminous panels in oak frames, one over the front and one over the counter
 *   middle    a black column with "Music" in white neon script; round it a three-tier stepped display
 *             of black with oak edges, acoustic and electric guitars standing round every tier, on a
 *             round Persian rug with two oak-topped cube stools; a cloud of bronze and wood discs hung
 *             round the column at different heights
 *   left      board-marked concrete by the door (a digital piano before it), then rough stone: an oak
 *             ladder shelf of accessories, a row of guitars on stands along a low plinth, the drum
 *             kit on its riser in the back corner
 *   right     the black steel table of the turntable and records by the door; warm wood panelling
 *             with the green-lit speaker plaque, a tree in a white pot, lit oak cubbies over the
 *             counter of oak and black steel grid
 *   back      amplifiers, a half stack and a microphone; violins and a ukulele on the stone
 *   floor     wide, worn oak boards
 *
 * Every instrument is modelled to size (frets on the true scale, strings, tuners, pickups, heads,
 * cymbals, all 88 keys) and has a card (brand, model, category, colours, specifications, price,
 * a model to turn) from which you can hear a demo, synthesised in the browser, or add it to the
 * cart in a colour; pay at the counter. The turntable spins and plays; the counter drawers open;
 * two switches by the door work the store lights and the panels, neon and cubbies.
 */

const FX = -6.6
const BK = -17.8
const ZL = -1.075
const ZR = -5.925
const ZC = (ZL + ZR) / 2
const CX = -11.0
const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`

/* ---------- the range ---------- */

interface Item {
  name: string
  brand: string
  cat: string
  price: number
  colours: string[]
  specs: string[]
  note: string
  /** The model for the card (and the shop, if it is a guitar). */
  guitar?: (i: number) => GuitarSpec
  make?: (M: IM, p: Object3D) => void
  demo?: () => void
  demoLabel?: string
}
const G = (kind: GuitarSpec['kind'], finishes: [string, string][], extra: Partial<GuitarSpec> = {}) => ({ colours: finishes.map((f) => f[0]), guitar: (i: number): GuitarSpec => ({ kind, finish: finishes[i % finishes.length][1], ...extra }) })
const R: Record<string, Item> = {
  taylor: { name: '214ce', brand: 'Taylor', cat: 'Acoustic guitars · Grand Auditorium', price: 145000, note: 'A cutaway grand auditorium with a solid Sitka spruce top over layered rosewood, and Taylor\'s ES2 pickup.', specs: ['Solid Sitka spruce top; layered rosewood back and sides', 'Venetian cutaway; ES2 electronics', '25.5" scale; 20 frets; ebony fretboard'], ...G('acoustic', [['Natural', 'natural'], ['Sunburst', 'burst:#e1ad5c:rgb(42,20,8)']]), demo: () => guitarDemo('acoustic') },
  martin: { name: 'D-28', brand: 'Martin', cat: 'Acoustic guitars · Dreadnought', price: 335000, note: 'The dreadnought by which every other is measured: solid spruce and East Indian rosewood, forward-shifted scalloped bracing.', specs: ['Solid spruce top; solid East Indian rosewood back and sides', 'Forward-shifted X bracing', '25.4" scale; ebony fretboard and bridge'], ...G('acoustic', [['Natural', 'natural']]), demo: () => guitarDemo('acoustic') },
  j45: { name: 'J-45 Standard', brand: 'Gibson', cat: 'Acoustic guitars · Round-shoulder', price: 325000, note: '"The workhorse": a round-shoulder dreadnought in Sitka spruce and mahogany with its classic sunburst.', specs: ['Sitka spruce top; mahogany back and sides', 'LR Baggs VTC pickup', '24.75" scale; rosewood fretboard'], ...G('acoustic', [['Vintage Sunburst', 'burst:#d99436:rgb(29,13,5)']], { guard: undefined }), demo: () => guitarDemo('acoustic') },
  fg800: { name: 'FG800', brand: 'Yamaha', cat: 'Acoustic guitars · Dreadnought', price: 22990, note: 'A solid-top dreadnought with Yamaha\'s non-scalloped bracing: big, warm and easy to play.', specs: ['Solid spruce top; nato/okume back and sides', 'Non-scalloped bracing', '25.6" scale; walnut fretboard'], ...G('acoustic', [['Natural', 'natural'], ['Black', 'solid:#121212'], ['Sand Burst', 'burst:#e8c27a:rgb(60,32,14)']]), demo: () => guitarDemo('acoustic') },
  c40: { name: 'C40', brand: 'Yamaha', cat: 'Classical guitars', price: 9990, note: 'The classical guitar most students start on: nylon strings, a spruce top and a wide, flat neck.', specs: ['Spruce top; meranti back and sides', 'Nylon strings', '650 mm scale'], ...G('classical', [['Natural', 'natural']]), demo: () => guitarDemo('classical') },
  cd60: { name: 'CD-60S', brand: 'Fender', cat: 'Acoustic guitars · Dreadnought', price: 16500, note: 'A solid mahogany-top dreadnought with rolled fretboard edges for comfort.', specs: ['Solid mahogany top', 'Rolled fretboard edges', '25.3" scale'], ...G('acoustic', [['Natural', 'natural'], ['Black', 'solid:#111111']]), demo: () => guitarDemo('acoustic') },
  strat: { name: 'Player II Stratocaster', brand: 'Fender', cat: 'Electric guitars', price: 82000, note: 'The Strat: three single-coil pickups, a two-point tremolo, a modern C neck.', specs: ['Alder body; maple neck', '3 Player Series Alnico 5 single-coils; 5-way switch', '25.5" scale; 22 frets'], ...G('strat', [['3-Color Sunburst', 'solidburst:#e3a63c:rgb(20,10,5)'], ['Polar White', 'solid:#efece2'], ['Black', 'solid:#121212'], ['Aquatone Blue', 'solid:#5fa8b8']], { mapleBoard: true }), demo: () => guitarDemo('strat') },
  lp: { name: 'Les Paul Standard \'50s', brand: 'Gibson', cat: 'Electric guitars', price: 285000, note: 'A carved maple top on mahogany, two Burstbucker humbuckers and the 50s rounded neck.', specs: ['Mahogany body, AA figured maple top', 'Burstbucker 1 and 2 humbuckers', '24.75" scale; 22 frets'], ...G('lp', [['Heritage Cherry Sunburst', 'burst:#dd9433:rgb(108,16,18)'], ['Gold Top', 'solid:#c9a04a']], { guard: undefined }), demo: () => guitarDemo('lp') },
  tele: { name: 'Player Telecaster', brand: 'Fender', cat: 'Electric guitars', price: 76000, note: 'The original solid-body: two single coils, the ashtray bridge, a bright and cutting voice.', specs: ['Alder body; maple neck', '2 Alnico 5 single-coils', '25.5" scale; 22 frets'], ...G('tele', [['Butterscotch Blonde', 'solid:#e2bd78']], { mapleBoard: true }), demo: () => guitarDemo('tele') },
  epi: { name: 'Les Paul Standard 60s', brand: 'Epiphone', cat: 'Electric guitars', price: 55000, note: 'Gibson-designed ProBucker humbuckers in a mahogany body with an AA flame maple veneer.', specs: ['Mahogany body; AA flame maple veneer', 'ProBucker humbuckers', '24.72" scale'], ...G('lp', [['Iced Tea', 'burst:#e5ad55:rgb(90,42,16)'], ['Ebony', 'solid:#111111']]), demo: () => guitarDemo('lp') },
  pbass: { name: 'Player Precision Bass', brand: 'Fender', cat: 'Bass guitars', price: 82000, note: 'The bass that started it all: one split-coil pickup, a big round tone.', specs: ['Alder body; maple neck', 'Split single-coil P pickup', '34" scale; 20 frets'], ...G('bass', [['3-Color Sunburst', 'solidburst:#e3a63c:rgb(20,10,5)'], ['Polar White', 'solid:#efece2']], { guard: undefined }), demo: () => guitarDemo('bass') },
  sr300: { name: 'SR300E', brand: 'Ibanez', cat: 'Bass guitars', price: 35000, note: 'A slim, fast SR neck and active PowerSpan pickups with a 3-band EQ.', specs: ['Nyatoh body; 5-piece jatoba/walnut neck', 'Active 3-band EQ', '34" scale; 24 frets'], ...G('bass', [['Iron Pewter', 'solid:#5b5f66'], ['Pearl Black Fade', 'solid:#1c2440']]), demo: () => guitarDemo('bass') },
  uke: { name: 'KA-15S Soprano', brand: 'Kala', cat: 'Ukuleles', price: 6500, note: 'The best-selling soprano ukulele: mahogany, satin finish, Aquila strings.', specs: ['Mahogany top, back and sides', 'Aquila Super Nylgut strings', '13" scale'], ...G('uke', [['Satin Mahogany', 'burst:#b07440:rgb(80,40,16)']]), demo: () => guitarDemo('uke') },
  violin: { name: 'V5SC 4/4 Violin', brand: 'Yamaha', cat: 'Violins', price: 27000, note: 'A carved spruce and maple violin outfit with a bow, case and rosin, set up and ready to play.', specs: ['Solid spruce top; solid maple back', 'Ebony fittings', 'Outfit with bow, case, rosin'], colours: ['Amber'], make: (M, p) => violin(M, p, '#9a4a1a'), demo: violinDemo, demoLabel: 'Hear it bowed' },
  violin2: { name: 'Student II 4/4 Violin', brand: 'Stentor', cat: 'Violins', price: 14000, note: 'A hand-carved student violin with ebony fittings and a pernambuco-style bow.', specs: ['Solid carved spruce and maple', 'Ebony fingerboard and pegs'], colours: ['Golden Brown'], make: (M, p) => violin(M, p, '#b0642a'), demo: violinDemo, demoLabel: 'Hear it bowed' },
  kit: { name: 'Export EXX 5-Piece Kit', brand: 'Pearl', cat: 'Drums', price: 95000, note: 'The best-selling drum kit in history: poplar and Asian mahogany shells, with hardware and cymbals.', specs: ['22" kick, 10" and 12" toms, 16" floor tom, 14" snare', 'Hi-hat, crash and ride cymbals; throne', '830-series hardware'], colours: ['Jet Black', 'Red Wine'], demo: drumDemo, demoLabel: 'Hear a beat' },
  piano: { name: 'Arius YDP-165', brand: 'Yamaha', cat: 'Digital pianos', price: 115000, note: 'A home digital piano with the GH3 graded hammer action and the sound of a CFX concert grand.', specs: ['88 keys, GH3 action, synthetic ebony and ivory keytops', 'CFX sampling; 192-note polyphony', 'Three pedals; 20 W × 2'], colours: ['Black Walnut', 'White'], demo: pianoDemo, demoLabel: 'Hear it played' },
  stack: { name: 'DSL100H & 1960A Half Stack', brand: 'Marshall', cat: 'Amplifiers', price: 360000, note: 'A 100 W all-valve head on the classic 4×12 cabinet with Celestion G12T-75s.', specs: ['100 W, two channels, four modes', '4×12" Celestion G12T-75', 'Valves: 4 × EL34, 4 × ECC83'], colours: ['Black'], demo: () => guitarDemo('lp'), demoLabel: 'Hear it played' },
  bluesjr: { name: 'Blues Junior IV', brand: 'Fender', cat: 'Amplifiers', price: 72000, note: 'A 15 W valve combo: warm cleans, a rich overdrive, spring reverb.', specs: ['15 W, 1×12" Celestion A-Type', 'Spring reverb', 'Valves: 2 × EL84, 3 × 12AX7'], colours: ['Black'], demo: () => guitarDemo('tele'), demoLabel: 'Hear it played' },
  katana: { name: 'Katana-50 MkII', brand: 'Boss', cat: 'Amplifiers', price: 28000, note: 'A 50 W modelling combo with five amp characters and 60 Boss effects.', specs: ['50 W, 1×12"', '5 amp characters, 60 effects', 'Headphone/rec out'], colours: ['Black'], demo: () => guitarDemo('strat'), demoLabel: 'Hear it played' },
  rumble: { name: 'Rumble 100', brand: 'Fender', cat: 'Bass amplifiers', price: 38000, note: 'A 100 W bass combo with a 12" speaker and overdrive.', specs: ['100 W, 1×12"', 'Overdrive; 4-band EQ'], colours: ['Black'], demo: () => guitarDemo('bass'), demoLabel: 'Hear it played' },
  hs5: { name: 'HS5 Studio Monitors (pair)', brand: 'Yamaha', cat: 'Studio monitors', price: 38000, note: 'Bi-amped near-field monitors with the flat response studios trust.', specs: ['5" woofer, 1" dome tweeter', '70 W bi-amped', 'Room control and high trim'], colours: ['Black'], demo: () => recordDemo(2), demoLabel: 'Hear them' },
  mg10: { name: 'MG10XU Mixer', brand: 'Yamaha', cat: 'Mixers', price: 19500, note: 'A 10-input mixer with D-PRE preamps, SPX effects and a USB audio interface.', specs: ['10 inputs, 4 mic preamps', '24 SPX effects', 'USB audio interface'], colours: ['Black'] },
  sm58: { name: 'SM58', brand: 'Shure', cat: 'Microphones', price: 10500, note: 'The vocal microphone of the world\'s stages: cardioid, almost indestructible.', specs: ['Dynamic, cardioid', '50 Hz – 15 kHz', 'With stand adapter'], colours: ['Silver/Black'] },
  m50x: { name: 'ATH-M50x', brand: 'Audio-Technica', cat: 'Headphones', price: 14000, note: 'Closed-back studio headphones for tracking and mixing.', specs: ['45 mm drivers', 'Closed back, swivelling cups', 'Detachable cables'], colours: ['Black', 'White'] },
  lp120: { name: 'AT-LP120XUSB', brand: 'Audio-Technica', cat: 'Turntables', price: 35000, note: 'A direct-drive turntable with a USB output, a built-in phono preamp and pitch control. Tap it to play a record.', specs: ['Direct drive; 33, 45 and 78 rpm', 'Built-in phono preamp; USB', 'AT-VM95E cartridge'], colours: ['Black', 'Silver'] },
  ds1: { name: 'DS-1 Distortion', brand: 'Boss', cat: 'Effects pedals', price: 7500, note: 'The classic distortion since 1978.', specs: ['Tone, Level, Dist', '9 V battery or adaptor'], colours: ['Orange'] },
  ts9: { name: 'TS9 Tube Screamer', brand: 'Ibanez', cat: 'Effects pedals', price: 11000, note: 'The overdrive with the mid-hump every guitarist knows.', specs: ['Drive, Tone, Level', 'JRC4558D chip'], colours: ['Green'] },
  slinky: { name: 'Regular Slinky 10–46', brand: 'Ernie Ball', cat: 'Strings', price: 600, note: 'Nickel-wound electric guitar strings, the world\'s best-selling set.', specs: ['Gauges 10, 13, 17, 26, 36, 46'], colours: ['Set'] },
  ej16: { name: 'EJ16 Phosphor Bronze 12–53', brand: 'D\'Addario', cat: 'Strings', price: 900, note: 'Light phosphor bronze acoustic strings: warm, bright, balanced.', specs: ['Gauges 12, 16, 24, 32, 42, 53'], colours: ['Set'] },
}

const cart: { name: string; colour: string; price: number }[] = []

/* ---------- finishes ---------- */

const oakBoards: Paint = (g, w, h) => {
  const r = rng(707)
  const rows = 6
  for (let i = 0; i < rows; i++) {
    const y = (i * h) / rows
    const base = [120 + r() * 30, 78 + r() * 18, 45 + r() * 12]
    let x = -r() * w * 0.5
    while (x < w) {
      const len = w * (0.4 + r() * 0.5)
      const t = 0.85 + r() * 0.25
      g.fillStyle = `rgb(${base[0] * t},${base[1] * t},${base[2] * t})`
      g.fillRect(x, y, len, h / rows)
      for (let k = 0; k < 16; k++) {
        g.strokeStyle = `rgba(${r() < 0.5 ? '40,22,10' : '190,140,90'},${0.08 + r() * 0.1})`
        g.lineWidth = 0.6 + r() * 1.4
        g.beginPath()
        const yy = y + r() * (h / rows)
        g.moveTo(x, yy)
        g.bezierCurveTo(x + len * 0.3, yy + (r() - 0.5) * 6, x + len * 0.7, yy + (r() - 0.5) * 6, x + len, yy)
        g.stroke()
      }
      g.fillStyle = 'rgba(20,10,5,.55)'
      g.fillRect(x, y, 2, h / rows)
      x += len
    }
    g.fillStyle = 'rgba(20,10,5,.5)'
    g.fillRect(0, y, w, 2)
  }
  // Wear: lighter patches, a few dents.
  for (let i = 0; i < 300; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,230,200,.04)' : 'rgba(0,0,0,.06)'
    g.fillRect(r() * w, r() * h, 2 + r() * 8, 1 + r() * 2)
  }
}
const concrete: Paint = (g, w, h) => {
  g.fillStyle = '#9d9a94'
  g.fillRect(0, 0, w, h)
  const r = rng(808)
  g.filter = 'blur(8px)'
  for (let i = 0; i < 80; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(40,40,40,.08)'
    g.beginPath()
    g.ellipse(r() * w, r() * h, 20 + r() * 80, 10 + r() * 40, r() * 3, 0, 7)
    g.fill()
  }
  g.filter = 'none'
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.05)`
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
  // The panel joints and the six tie holes of each 1.2 × 0.6 m board.
  g.strokeStyle = 'rgba(60,58,55,.6)'
  g.lineWidth = 2
  g.strokeRect(1, 1, w - 2, h - 2)
  g.fillStyle = 'rgba(50,48,45,.7)'
  for (const fx of [0.17, 0.5, 0.83]) for (const fy of [0.25, 0.75]) {
    g.beginPath()
    g.arc(fx * w, fy * h, 6, 0, PI * 2)
    g.fill()
  }
}
const stone: Paint = (g, w, h) => {
  g.fillStyle = '#5c544a'
  g.fillRect(0, 0, w, h)
  const r = rng(909)
  // Rough stacked stone: courses of irregular blocks, each a little different in tone.
  let y = 0
  while (y < h) {
    const ch = 30 + r() * 40
    let x = -r() * 40
    while (x < w) {
      const cw = 50 + r() * 90
      const v = 95 + r() * 60
      const gr = g.createLinearGradient(x, y, x + cw, y + ch)
      gr.addColorStop(0, `rgb(${v + 10},${v},${v - 12})`)
      gr.addColorStop(1, `rgb(${v - 25},${v - 30},${v - 38})`)
      g.fillStyle = gr
      g.beginPath()
      g.moveTo(x + 3 + r() * 4, y + 3 + r() * 3)
      g.lineTo(x + cw - 3 - r() * 4, y + 2 + r() * 4)
      g.lineTo(x + cw - 2 - r() * 4, y + ch - 3 - r() * 3)
      g.lineTo(x + 2 + r() * 4, y + ch - 2 - r() * 4)
      g.closePath()
      g.fill()
      x += cw
    }
    y += ch
  }
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'
    g.fillRect(r() * w, r() * h, 1.5, 1.5)
  }
}
const planks: Paint = (g, w, h) => {
  const r = rng(1010)
  const n = 8
  for (let i = 0; i < n; i++) {
    const v = 0.85 + r() * 0.3
    g.fillStyle = `rgb(${165 * v},${108 * v},${62 * v})`
    g.fillRect((i * w) / n, 0, w / n, h)
    for (let k = 0; k < 20; k++) {
      g.strokeStyle = `rgba(${r() < 0.5 ? '70,40,18' : '220,170,110'},${0.07 + r() * 0.1})`
      g.lineWidth = 0.6 + r() * 1.2
      g.beginPath()
      const x = (i * w) / n + r() * (w / n)
      g.moveTo(x, 0)
      g.bezierCurveTo(x + (r() - 0.5) * 6, h * 0.3, x + (r() - 0.5) * 6, h * 0.7, x, h)
      g.stroke()
    }
    g.fillStyle = 'rgba(30,15,5,.5)'
    g.fillRect((i * w) / n, 0, 2, h)
  }
}
const persian: Paint = (g, w, h) => {
  const cx = w / 2
  const cy = h / 2
  const R0 = w / 2
  g.clearRect(0, 0, w, h)
  const ring = (r0: number, r1: number, col: string) => {
    g.beginPath()
    g.arc(cx, cy, r1, 0, PI * 2)
    g.arc(cx, cy, r0, 0, PI * 2, true)
    g.fillStyle = col
    g.fill()
  }
  ring(0, R0, '#e9dcc0')
  ring(R0 * 0.88, R0 * 0.99, '#7d1a1a')
  ring(R0 * 0.84, R0 * 0.88, '#d8b46a')
  ring(R0 * 0.62, R0 * 0.84, '#ecdfc4')
  ring(R0 * 0.58, R0 * 0.62, '#8a2a20')
  ring(R0 * 0.3, R0 * 0.58, '#b5432f')
  ring(0, R0 * 0.3, '#ead9b8')
  const r = rng(1111)
  // Ornament: rosettes and vines round each band.
  const orn = (rad: number, n: number, size: number, col: string, col2: string) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2
      const x = cx + Math.cos(a) * rad
      const y = cy + Math.sin(a) * rad
      g.fillStyle = col
      for (let k = 0; k < 6; k++) {
        g.beginPath()
        g.ellipse(x + Math.cos((k * PI) / 3) * size * 0.5, y + Math.sin((k * PI) / 3) * size * 0.5, size * 0.45, size * 0.2, (k * PI) / 3, 0, PI * 2)
        g.fill()
      }
      g.fillStyle = col2
      g.beginPath()
      g.arc(x, y, size * 0.25, 0, PI * 2)
      g.fill()
    }
  }
  orn(R0 * 0.935, 110, 10, '#d9b46a', '#3a1a10')
  for (const rr of [0.665, 0.795]) orn(R0 * rr, 72, 11, '#a8302a', '#5a1a12')
  orn(R0 * 0.73, 40, 16, '#2a4a6a', '#d8b46a')
  for (const rr of [0.36, 0.52]) orn(R0 * rr, 44, 13, '#e6d2a8', '#6a1a14')
  orn(R0 * 0.44, 26, 20, '#1f3a5a', '#e6d2a8')
  orn(R0 * 0.2, 12, 18, '#a8302a', '#1f3a5a')
  orn(R0 * 0.09, 6, 14, '#1f3a5a', '#d8b46a')
  // Fine rules between the bands, and the soft blur of a wool pile.
  g.strokeStyle = 'rgba(60,20,12,.6)'
  g.lineWidth = 1.5
  for (const rr of [0.3, 0.58, 0.62, 0.84, 0.88, 0.99]) {
    g.beginPath()
    g.arc(cx, cy, R0 * rr, 0, PI * 2)
    g.stroke()
  }
  const pile = g.getImageData(0, 0, w, h)
  g.filter = 'blur(1.2px)'
  g.putImageData(pile, 0, 0)
  g.drawImage(g.canvas, 0, 0)
  g.filter = 'none'
  g.fillStyle = 'rgba(0,0,0,.05)'
  for (let i = 0; i < 20000; i++) g.fillRect(r() * w, r() * h, 1.2, 1.2)
  // Clip to the disc.
  g.globalCompositeOperation = 'destination-in'
  g.fillStyle = '#000'
  g.beginPath()
  g.arc(cx, cy, R0 - 2, 0, PI * 2)
  g.fill()
  g.globalCompositeOperation = 'source-over'
}

export function buildMusicStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const M = instMaterials(e)
  const soffit = e.soffit
  const TOP = soffit - Y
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
    floor: M.std({ map: tex(oakBoards, 1024, 2.4, 1.2), roughness: 0.5 }, 0.2),
    concrete: M.std({ map: tex(concrete, 512, 1.2, 0.6), roughness: 0.85 }, 0.05),
    stone: M.std({ map: tex(stone, 1024, 1.1, 1.1), bumpMap: tex(stone, 512, 1.1, 1.1), bumpScale: 3, roughness: 0.9 }, 0.04),
    planks: M.std({ map: tex(planks, 512, 1.6, 2.4), roughness: 0.55, emissive: '#2a1608', emissiveIntensity: 0.3 }, 0.2),
    blackMatte: M.std({ color: '#151515', roughness: 0.85 }, 0.05),
    blackSteel: M.std({ color: '#181818', metalness: 0.5, roughness: 0.45 }, 0.4),
    oak: M.std({ map: tex(planks, 512, 0.8, 1.2), roughness: 0.45 }, 0.3),
    oakLight: M.std({ color: '#c99a62', roughness: 0.45 }, 0.3),
    whiteBase: M.std({ color: '#ecebe7', roughness: 0.5 }, 0.2),
    panel: M.std({ color: '#fff6e8', emissive: '#fff1dc', emissiveIntensity: 1.25, roughness: 0.6 }, 0),
    cubby: M.std({ color: '#d9a86a', emissive: '#ffc98a', emissiveIntensity: 0.45, roughness: 0.6 }, 0.1),
    green: new MeshStandardMaterial({ color: '#000', metalness: 1, roughness: 1, emissive: '#2fb85e', emissiveIntensity: 0.55, transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false }),
    neon: new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 1.6, transparent: true, depthWrite: false, map: neonTexture('Music'), emissiveMap: neonTexture('Music') }),
  }
  W.green.userData.interior = true
  W.neon.userData.interior = true
  const panelGlow = glow(W.panel)
  const cubbyGlow = glow(W.cubby)
  const neon = glow(W.neon)
  const greenGlow = glow(W.green)

  /* ---------- the cards ---------- */
  let gid = 0
  const card = (key: string, cur = 0): Omit<EquipmentInfo, 'place'> => {
    const it = R[key]
    const demo = it.demo ?? (it.guitar ? () => guitarDemo(it.guitar!(0).kind) : undefined)
    const options = [...(demo ? [`▶ ${it.demoLabel ?? 'Hear it played'}`] : []), ...it.colours.map((c) => `Add to cart · ${c}`)]
    return {
      title: `${it.brand} ${it.name}`,
      kind: `${it.cat} · ${it.brand}`,
      body: `${it.note} Drag to turn it, scroll to look closer.${demo ? ' Choose "Hear" for a demo.' : ''}`,
      specs: [...it.specs, `Colours: ${it.colours.join(', ')}`, rupees(it.price)],
      inspect: () => {
        const q = new Group()
        if (it.guitar) guitar(M, q, it.guitar(cur))
        else if (it.make) it.make(M, q)
        return q
      },
      choices: { label: 'Choose', options },
      action: {
        label: 'OK',
        run: (q) => {
          const pick = q ?? options[0]
          if (pick.startsWith('▶')) {
            demo?.()
            return `Playing the ${it.brand} ${it.name}… (synthesised in your browser: turn your sound on).`
          }
          const colour = pick.replace('Add to cart · ', '')
          cart.push({ name: `${it.brand} ${it.name}`, colour, price: it.price })
          return `Added the ${it.brand} ${it.name} in ${colour}. ${cart.length} in your cart: pay at the counter.`
        },
      },
    }
  }
  /** A guitar of an item, its body's foot at (x, y, z), turned to yaw, leaning back by `lean`. */
  const placeGuitar = (par: Object3D, key: string, fin: number, x: number, y: number, z: number, yaw: number, lean: number, stand = false) => {
    const hold = at(par, x, y, z, yaw)
    if (stand) guitarStand(M, hold)
    const lift = at(hold, 0, stand ? 0.06 : 0, stand ? 0.02 : 0, 0)
    lift.rotation.x = -lean
    const it = R[key]
    guitar(M, lift, it.guitar!(fin))
    if (!stand) mesh(hold, new CylinderGeometry(0.05, 0.06, 0.02, 16), M.black, 0, 0.01, 0, false)
    info(s, hold, card(key, fin), 0.004)
    gid++
    return hold
  }

  /* ---------- floor, walls, ceiling ---------- */
  flat(g, clipped(e, u.rects[0]), Y + 0.006, W.floor, false, [], 'enc_floor')
  box(s, BK - 0.1, BK, Y, soffit, ZR - 0.075, ZL + 0.075, W.stone)
  // Left: concrete by the door, stone beyond. Right: concrete by the door, wood beyond.
  box(s, -9.4, FX - 0.3, Y, soffit, ZL - 0.03, ZL, W.concrete)
  box(s, BK, -9.4, Y, soffit, ZL - 0.04, ZL, W.stone)
  box(s, -9.2, FX - 0.3, Y, soffit, ZR, ZR + 0.03, W.concrete)
  box(s, BK, -9.2, Y, soffit, ZR, ZR + 0.04, W.planks)
  for (const [x0, z0, x1, z1] of [[BK, ZL - 0.04, FX - 0.3, ZL - 0.04], [FX - 0.3, ZR + 0.04, BK, ZR + 0.04], [BK, ZR, BK, ZL]] as const) e.shade.foot(x0, z0, x1, z1, Y + 0.01, 0.2, 0.25)
  // The open black ceiling: the slab painted black, steel beams, a duct.
  flat(g, rect(BK, FX, ZR - 0.075, ZL + 0.075), soffit - 0.01, W.blackMatte, true, [], 'enc_ceiling')
  for (const z of [ZL - 0.5, ZC, ZR + 0.5]) {
    k.box(g, FX - BK, 0.26, 0.012, W.blackSteel, (FX + BK) / 2, soffit - 0.14, z)
    k.box(g, FX - BK, 0.012, 0.13, W.blackSteel, (FX + BK) / 2, soffit - 0.27, z)
  }
  for (let x = FX - 0.6; x > BK; x -= 1.6) k.box(g, 0.13, 0.2, ZL - ZR, W.blackSteel, x, soffit - 0.11, ZC, false)
  mesh(g, new CylinderGeometry(0.17, 0.17, FX - BK - 0.6, 20), W.blackSteel, (FX + BK) / 2, soffit - 0.45, ZR + 1.0).rotation.z = PI / 2
  // Black spots hung on rods.
  const pend = (x: number, z: number, drop: number, aim: [number, number]) => {
    k.cyl(g, 0.006, 0.006, drop, W.blackSteel, x, soffit - drop / 2, z, 6)
    const hd = at(g, x, soffit - drop, z, Math.atan2(aim[0], aim[1]))
    hd.rotation.x = 0
    const can = at(hd, 0, -0.06, 0, 0)
    can.rotation.x = -0.6
    k.cyl(can, 0.04, 0.036, 0.12, W.blackSteel, 0, 0, 0, 16).rotation.x = PI / 2
    k.cyl(can, 0.032, 0.032, 0.004, spot, 0, 0, 0.061, 16).rotation.x = PI / 2
  }
  for (const [x, z, ax, az] of [[-10.0, -2.2, -1, -1], [-10.0, -4.8, -1, 1], [-12.0, -2.2, 1, -1], [-12.0, -4.8, 1, 1], [-11.0, -1.9, 0, -1], [-11.0, -5.1, 0, 1], [-13.5, -1.7, 0, 1], [-14.8, -1.7, 0, 1], [-16.2, -2.2, -1, 0], [-12.2, -5.4, 0, -1], [-9.6, -1.7, 0, 1], [-9.6, -5.3, 0, -1]] as const) pend(x, z, 0.75 + ((x * 7 + z * 3) % 0.3 + 0.3) % 0.3, [ax, az])
  // The two luminous panels in oak frames.
  const lum = (x0: number, x1: number, z0: number, z1: number, y: number) => {
    const fh = 0.32
    for (const [cx, cz, w, d] of [[(x0 + x1) / 2, z0, x1 - x0, 0.06], [(x0 + x1) / 2, z1, x1 - x0, 0.06], [x0, (z0 + z1) / 2, 0.06, z1 - z0], [x1, (z0 + z1) / 2, 0.06, z1 - z0]] as const) k.box(g, Math.abs(w), fh, Math.abs(d), W.oak, cx, y + fh / 2, cz)
    const pl = mesh(g, new PlaneGeometry(Math.abs(x1 - x0) - 0.06, Math.abs(z1 - z0) - 0.06), panelGlow, (x0 + x1) / 2, y + 0.04, (z0 + z1) / 2, false)
    pl.rotation.x = PI / 2
    k.box(g, Math.abs(x1 - x0), 0.01, Math.abs(z1 - z0), W.blackMatte, (x0 + x1) / 2, y + fh, (z0 + z1) / 2, false)
    for (const [ax, az] of [[x0, z0], [x1, z1], [x0, z1], [x1, z0]]) k.cyl(g, 0.004, 0.004, soffit - y - fh, W.blackSteel, ax, (soffit + y + fh) / 2, az, 4)
  }
  lum(-9.4, -7.0, ZR + 0.45, ZL - 0.45, Y + 3.45)
  lum(-17.3, -13.7, ZR + 0.3, -3.3, Y + 3.45)
  lamp(s, -8.2, Y + 3.2, ZC, 4.5, 6.5, '#fff0dc')
  lamp(s, -15.5, Y + 3.2, -4.4, 4.0, 6.0, '#fff0dc')

  /* ---------- the column, the neon, the tiers of guitars, the rug, the stools ---------- */
  {
    const col = mesh(g, new CylinderGeometry(0.3, 0.3, TOP, 32), W.blackMatte, CX, Y + TOP / 2, ZC)
    void col
    const nn = at(g, CX + 0.36, Y + 2.62, ZC, PI / 2)
    const sign = mesh(nn, new PlaneGeometry(1.15, 0.43), neon, 0, 0, 0, false)
    for (const sx of [-0.4, 0.4]) k.cyl(nn, 0.004, 0.004, 0.06, M.chrome, sx, 0, -0.03, 6).rotation.x = PI / 2
    info(s, sign, { title: 'Music', kind: 'Encore Music · Neon', body: 'The word in white neon script on the black column at the heart of the store.', specs: ['On the "Panels, neon & cubbies" switch'] }, 0.02)
    const tiers: [number, number][] = [[1.15, 0.24], [0.9, 0.48], [0.65, 0.72]]
    for (const [r, h] of tiers) {
      mesh(g, new CylinderGeometry(r, r, h, 72), W.blackMatte, CX, Y + h / 2, ZC)
      mesh(g, new CylinderGeometry(r + 0.005, r + 0.005, 0.03, 72), W.oakLight, CX, Y + h + 0.001, ZC, false)
    }
    e.shade.pool(CX, Y + 0.014, ZC, 1.3, 1.3, 0.45)
    // The guitars round the tiers, each leaning back towards the column, facing out.
    const ring = (rr: number, y: number, items: [string, number][], off: number, lean: number) => {
      items.forEach(([key, fin], i) => {
        const a = off + (i / items.length) * PI * 2
        placeGuitar(g, key, fin, CX + Math.cos(a) * rr, Y + y, ZC + Math.sin(a) * rr, Math.atan2(Math.cos(a), Math.sin(a)), lean)
      })
    }
    ring(1.04, 0.256, [['taylor', 0], ['strat', 0], ['fg800', 0], ['lp', 0], ['martin', 0], ['tele', 0], ['cd60', 0], ['strat', 2]], 0.0, 0.22)
    ring(0.79, 0.496, [['j45', 0], ['epi', 0], ['fg800', 2], ['strat', 3], ['c40', 0], ['lp', 1]], 0.25, 0.2)
    ring(0.52, 0.736, [['taylor', 1], ['fg800', 1], ['pbass', 0], ['cd60', 1]], 0.6, 0.12)
    info(s, g.children[g.children.length - 1], { title: 'Guitar Tiers', kind: 'Encore Music · Display', body: 'Three black tiers with oak edges round the column, every guitar on its own: tap one for its card and a demo.', specs: ['18 guitars'] }, 0)
    // The rug and the two cube stools.
    const rug = mesh(g, new PlaneGeometry(4.0, 4.0), M.std({ map: M.canvas(1024, 1024, persian), alphaTest: 0.5, roughness: 0.95 }, 0.02), CX, Y + 0.014, ZC, false)
    rug.rotation.x = -PI / 2
    rug.receiveShadow = true
    for (const [dx, dz] of [[1.42, 0.95], [1.78, 0.32]] as const) {
      const st = at(g, CX + dx, Y + 0.012, ZC + dz, 0.3 * dx)
      k.box(st, 0.4, 0.2, 0.4, W.whiteBase, 0, 0.1, 0)
      k.soft(st, 0.42, 0.22, 0.42, 0.01, W.oakLight, 0, 0.31, 0)
      e.shade.rect(CX + dx, Y + 0.013, ZC + dz, 0.45, 0.45, 0.3 * dx, 0.35)
      info(s, st, { title: 'Cube Stool', kind: 'Encore Music · Seating', body: 'An oak block on a white base: sit and try a guitar off the tiers.', specs: ['42 × 42 × 42 cm'] }, 0.01)
    }
    lamp(s, CX, Y + 3.0, ZC, 4.5, 6.5, '#ffe9cc')
  }

  /* ---------- the cloud of discs ---------- */
  {
    const r = rng(2026)
    const woodDisc = M.std({ color: '#8a5a30', roughness: 0.5 }, 0.3)
    const lightDisc = M.std({ color: '#b98a52', roughness: 0.5 }, 0.3)
    for (let i = 0; i < 34; i++) {
      const a = r() * PI * 2
      const rr = 0.8 + r() * 1.05
      const x = CX + Math.cos(a) * rr * 1.2
      const z = ZC + Math.sin(a) * Math.min(rr, 1.9)
      const y = Y + 3.05 + r() * 0.6
      const size = 0.1 + r() * 0.14
      const d = at(g, x, y, z, r() * PI)
      d.rotation.x = (r() - 0.5) * 0.7
      d.rotation.z = (r() - 0.5) * 0.7
      if (r() < 0.55) cymbal(M, d, size)
      else mesh(d, new CylinderGeometry(size, size, 0.012, 32), r() < 0.5 ? woodDisc : lightDisc, 0, 0, 0)
      k.cyl(g, 0.0012, 0.0012, soffit - y, M.chrome, x, (soffit + y) / 2, z, 3)
    }
  }

  /* ---------- the left wall: the piano, the ladder shelf, the guitar row, the drums ---------- */
  {
    // The digital piano before the concrete, and its bench.
    const pg = at(g, -8.3, Y, ZL - 0.24, PI)
    digitalPiano(M, pg, M.std({ color: '#2a1d14', roughness: 0.35 }, 0.4))
    const bench = at(g, -8.3, Y, ZL - 0.85, 0)
    k.box(bench, 0.75, 0.06, 0.34, M.std({ color: '#1a1a1a', roughness: 0.6 }, 0.1), 0, 0.5, 0)
    for (const sx of [-1, 1]) k.box(bench, 0.04, 0.47, 0.3, M.std({ color: '#2a1d14', roughness: 0.35 }, 0.4), sx * 0.33, 0.235, 0)
    e.shade.rect(-8.3, Y + 0.012, ZL - 0.4, 1.45, 0.9, 0, 0.35)
    info(s, pg, card('piano'), 0.01)

    // The oak ladder shelf of accessories.
    const lx = -9.95
    const ls = at(g, lx, Y, ZL - 0.04, PI)
    for (const sx of [-1, 1]) {
      const up = k.box(ls, 0.04, 2.4, 0.04, W.oakLight, sx * 0.45, 1.2, 0.3)
      up.rotation.x = -0.12
      k.box(ls, 0.04, 2.45, 0.04, W.oakLight, sx * 0.45, 1.22, 0.02)
    }
    const shelves = [0.35, 0.8, 1.25, 1.7, 2.1]
    shelves.forEach((yy, i) => k.box(ls, 0.94, 0.025, 0.34 - i * 0.05, W.oakLight, 0, yy, 0.04 + (0.34 - i * 0.05) / 2))
    const put = (key: string, make: (p: Object3D) => void, x: number, y: number, z: number, yaw = 0) => {
      const h = at(ls, x, y, z, yaw)
      make(h)
      info(s, h, card(key), 0.006)
    }
    put('ds1', (p) => pedal(M, p, '#f08a1c'), -0.3, 0.3625, 0.18)
    put('ts9', (p) => pedal(M, p, '#3d9a46'), -0.15, 0.3625, 0.18)
    put('ds1', (p) => pedal(M, p, '#f08a1c'), 0.0, 0.3625, 0.18)
    put('ts9', (p) => pedal(M, p, '#3d9a46'), 0.15, 0.3625, 0.18)
    for (let i = 0; i < 5; i++) put(i % 2 ? 'ej16' : 'slinky', (p) => strings(M, p, i % 2 ? '#d9c27a' : '#e64b8a'), -0.32 + i * 0.16, 0.8125, 0.12)
    put('m50x', (p) => headphones(M, p), -0.2, 1.2625, 0.12)
    put('m50x', (p) => headphones(M, p), 0.2, 1.2625, 0.12)
    put('sm58', (p) => { mesh(p, new CylinderGeometry(0.02, 0.012, 0.13, 16), M.black, 0, 0.02, 0).rotation.z = PI / 2 }, -0.15, 1.7125, 0.1)
    put('sm58', (p) => { mesh(p, new CylinderGeometry(0.02, 0.012, 0.13, 16), M.black, 0, 0.02, 0).rotation.z = PI / 2 }, 0.15, 1.7125, 0.1)
    e.shade.rect(lx, Y + 0.012, ZL - 0.25, 1.0, 0.45, 0, 0.3)

    // The row of guitars on stands along a low black plinth before the stone.
    const x0 = -12.45
    const n = 7
    k.box(g, n * 0.44 + 0.2, 0.1, 0.55, W.blackMatte, x0 - (n - 1) * 0.22, Y + 0.05, ZL - 0.33)
    e.shade.rect(x0 - (n - 1) * 0.22, Y + 0.012, ZL - 0.33, n * 0.44 + 0.3, 0.65, 0, 0.35)
    const row: [string, number][] = [['strat', 1], ['pbass', 1], ['lp', 0], ['sr300', 0], ['tele', 0], ['sr300', 1], ['epi', 1]]
    row.forEach(([key, fin], i) => placeGuitar(g, key, fin, x0 - i * 0.44, Y + 0.1, ZL - 0.36, PI, 0.18, true))

    // The drum kit on its oak riser in the back corner, facing the door.
    const dx = -16.45
    const dz = -2.35
    k.soft(g, 1.9, 0.12, 1.9, 0.02, W.oak, dx, Y + 0.06, dz)
    e.shade.rect(dx, Y + 0.012, dz, 2.0, 2.0, 0, 0.4)
    const kit = at(g, dx + 0.05, Y + 0.12, dz, PI / 2)
    drumKit(M, kit, '#151515')
    info(s, kit, card('kit'), 0.02)
    lamp(s, dx + 0.6, Y + 3.0, dz, 2.5, 4.5, '#ffe6c4')
  }

  /* ---------- the right side: the turntable table, the speaker plaque, the tree, the cubbies and counter ---------- */
  {
    // The black steel table with oak shelves: the turntable and headphones on top, records below.
    const tx = -8.45
    const tz = ZR + 0.33
    const t = at(g, tx, Y, tz, 0)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(t, 0.03, 0.82, 0.03, W.blackSteel, sx * 0.5, 0.41, sz * 0.23)
    for (const yy of [0.16, 0.8]) {
      k.box(t, 1.04, 0.03, 0.5, W.blackSteel, 0, yy, 0)
      k.box(t, 1.0, 0.012, 0.46, W.oakLight, 0, yy + 0.021, 0, false)
    }
    e.shade.rect(tx, Y + 0.012, tz, 1.1, 0.55, 0, 0.35)
    const tt = at(t, -0.2, 0.827, 0.0, 0)
    const { platter } = turntable(M, tt)
    const spin = live(tt, 'platter', 'enc')
    spin.position.copy(platter.position)
    platter.position.set(0, 0, 0)
    tt.remove(platter)
    spin.add(platter)
    let playing = false
    const pb = button(tt, 'play', 'Turntable start', 'Play a record', -0.19, 0.115, 0.14, () => {
      if (playing) return
      playing = true
      recordDemo(4)
      play({ dur: 6.6, step: (q) => (spin.rotation.y = -q * 6.6 * (33.3 / 60) * PI * 2), done: () => (playing = false) }, spin)
      show({ ...card('lp120'), body: 'Now playing: "Blue Hours", The Harbour Quartet, side A. 33⅓ rpm on the direct-drive platter (synthesised: turn your sound on).' })
    }, 'enc')
    void pb
    info(s, tt, card('lp120'), 0.01)
    const hp = at(t, 0.3, 0.827, 0.0, 0.3)
    headphones(M, hp)
    info(s, hp, card('m50x'), 0.01)
    // Records standing in a crate on the lower shelf.
    const sl = M.std({ map: sleeveAtlas(), roughness: 0.6 }, 0.1)
    const crate = at(t, 0, 0.187, 0, 0)
    k.box(crate, 0.9, 0.012, 0.36, W.oak, 0, 0.006, 0)
    albums.forEach(([title, artist], i) => {
      const rec = at(crate, -0.38 + i * 0.108, 0.012, 0, -PI / 2 + (i % 2 ? 0.05 : -0.04))
      rec.rotation.z = 0.04
      sleeve(M, rec, i, sl)
      info(s, rec, { title, kind: `Vinyl LP · ${artist}`, body: `${title} by ${artist}: 180 g vinyl in a gatefold sleeve. Ask us to play it on the turntable.`, specs: ['180 g vinyl, 33⅓ rpm', rupees(2499)], choices: { label: 'Choose', options: ['Add to cart'] }, action: { label: 'OK', run: () => { cart.push({ name: `${title} — ${artist} (LP)`, colour: 'Vinyl', price: 2499 }); return `Added "${title}". ${cart.length} in your cart.` } } }, 0.003)
    })
    info(s, t.children[0], { title: 'Listening Table', kind: 'Encore Music · Vinyl', body: 'Black steel and oak: the turntable to try (press its start button), headphones, and a crate of records below.', specs: ['Tap the turntable\'s start button'] }, 0)

    // The speaker plaque: an oak board of round drivers, lit green behind.
    const px = -11.0
    const plaque = at(g, px, Y + 1.95, ZR + 0.05, 0)
    const sh = new Shape()
    const pts: Vector2[] = []
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * PI * 2
      const rr = 1 + 0.08 * Math.sin(3 * a + 0.4)
      pts.push(new Vector2(Math.cos(a) * 0.48 * rr, Math.sin(a) * 0.62 * rr))
    }
    sh.setFromPoints(pts)
    const halo = new Shape()
    halo.setFromPoints(pts.map((v) => v.clone().multiplyScalar(1.28)))
    const hm = mesh(plaque, new ShapeGeometry(halo, 24), greenGlow, 0, 0, 0.001, false)
    hm.raycast = () => {}
    const board = new ShapeGeometry(sh, 24)
    mesh(plaque, board, W.oak, 0, 0, 0.04, false)
    k.cyl(plaque, 0.03, 0.03, 0.035, W.blackSteel, 0, 0, 0.02, 8).rotation.x = PI / 2
    for (const [dx, dy, r] of [[0, 0.3, 0.1], [-0.2, 0.08, 0.12], [0.2, 0.08, 0.12], [0, -0.1, 0.14], [-0.17, -0.33, 0.09], [0.17, -0.33, 0.09], [0, 0.08, 0.06]] as const) {
      const c = mesh(plaque, new CylinderGeometry(r, r * 0.45, 0.04, 32), M.black, dx, dy, 0.045, false)
      c.rotation.x = -PI / 2
      mesh(plaque, new TorusGeometry(r, 0.008, 6, 32), M.chrome, dx, dy, 0.045, false)
      const dust = mesh(plaque, new CylinderGeometry(r * 0.3, r * 0.3, 0.015, 20), M.blackGloss, dx, dy, 0.05, false)
      dust.rotation.x = PI / 2
    }
    info(s, plaque, { title: 'Speaker Wall', kind: 'Encore Music · Installation', body: 'Seven speaker drivers set in an oak board, lit green from behind, as in the reference.', specs: ['On the "Panels, neon & cubbies" switch'] }, 0.02)

    // The tree in its white pot.
    plantedFicus(e, g, -12.55, ZR + 0.4, 2027, 'white', 0.85)

    // The lit oak cubbies over the counter.
    const cx0 = -13.75
    const cols = 7
    const rows = 3
    const cw = 0.4
    const ch = 0.38
    const cy0 = 1.62
    const cub = at(g, cx0, Y, ZR + 0.04, 0)
    k.box(cub, cols * cw, rows * ch, 0.01, cubbyGlow, -(cols * cw) / 2, cy0 + (rows * ch) / 2, 0.005, false)
    for (let c = 0; c <= cols; c++) k.box(cub, 0.025, rows * ch + 0.025, 0.3, W.oak, -c * cw, cy0 + (rows * ch) / 2, 0.15)
    for (let rr = 0; rr <= rows; rr++) k.box(cub, cols * cw + 0.025, 0.025, 0.3, W.oak, -(cols * cw) / 2, cy0 + rr * ch, 0.15)
    const inCub = (c: number, rr: number, key: string, make: (p: Object3D) => void, yaw = 0) => {
      const h = at(cub, -c * cw - cw / 2, cy0 + rr * ch + 0.0125, 0.16, yaw)
      make(h)
      info(s, h, card(key), 0.005)
    }
    inCub(0, 2, 'm50x', (p) => headphones(M, p))
    inCub(1, 2, 'sm58', (p) => { const m = at(p, 0, 0.06, 0, 0); m.rotation.z = PI / 2; mesh(m, new CylinderGeometry(0.02, 0.012, 0.13, 16), M.black, 0, 0, 0); mesh(m, new CylinderGeometry(0.026, 0.026, 0.05, 16), M.nickel, 0, 0.085, 0) })
    inCub(2, 2, 'ds1', (p) => pedal(M, p, '#f08a1c'), 0.3)
    inCub(3, 2, 'ts9', (p) => pedal(M, p, '#3d9a46'), -0.2)
    inCub(4, 2, 'm50x', (p) => headphones(M, p))
    inCub(5, 2, 'slinky', (p) => strings(M, p, '#e64b8a'))
    inCub(6, 2, 'ej16', (p) => strings(M, p, '#d9c27a'))
    inCub(0, 1, 'hs5', (p) => { const m = at(p, 0, 0, 0, 0); m.scale.setScalar(0.85); monitor(M, m) })
    inCub(1, 1, 'mg10', (p) => mixer(M, p))
    inCub(2, 1, 'slinky', (p) => strings(M, p, '#e64b8a'))
    inCub(3, 1, 'ej16', (p) => strings(M, p, '#d9c27a'))
    inCub(4, 1, 'ds1', (p) => pedal(M, p, '#f08a1c'))
    inCub(5, 1, 'm50x', (p) => headphones(M, p))
    inCub(6, 1, 'hs5', (p) => { const m = at(p, 0, 0, 0, 0); m.scale.setScalar(0.85); monitor(M, m) })
    for (let c = 0; c < cols; c++) inCub(c, 0, c % 2 ? 'ej16' : 'slinky', (p) => strings(M, p, c % 2 ? '#d9c27a' : '#e64b8a'))

    // The counter: an oak top on a front of black steel grid, drawers to the staff, the till.
    const kx = -15.1
    const kz = ZR + 0.92
    const cl = 2.6
    const ct = at(g, kx, Y, kz, 0)
    k.box(ct, cl, 0.95, 0.5, W.oak, 0, 0.475, -0.02)
    k.box(ct, cl + 0.06, 0.05, 0.62, W.oakLight, 0, 0.975, 0)
    // The steel grid front, a little proud of the oak.
    for (let x = -cl / 2; x <= cl / 2 + 0.001; x += 0.1) k.box(ct, 0.012, 0.92, 0.012, W.blackSteel, x, 0.46, 0.255, false)
    for (let yy = 0.04; yy < 0.95; yy += 0.1) k.box(ct, cl, 0.012, 0.012, W.blackSteel, 0, yy, 0.255, false)
    e.shade.rect(kx, Y + 0.012, kz, cl + 0.1, 0.7, 0, 0.4)
    for (const [j, dx] of [[0, -0.6], [1, 0.4]] as const) {
      const dr = new Group()
      dr.name = `drawer_enc_counter_${j}`
      dr.userData.label = 'Drawer'
      dr.userData.slide = [0, 0, -0.3]
      dr.position.set(dx, 0.82, -0.272)
      ct.add(dr)
      k.box(dr, 0.5, 0.14, 0.02, W.oak, 0, 0, 0).userData.front = true
      k.box(dr, 0.14, 0.012, 0.012, W.blackSteel, 0, 0, -0.016)
      const cc = new Group()
      cc.name = 'contents'
      dr.add(cc)
      k.box(cc, 0.46, 0.006, 0.36, W.blackMatte, 0, -0.06, 0.19, false)
      if (j === 1) for (let q = 0; q < 6; q++) k.box(cc, 0.03, 0.004, 0.03, [M.tort, M.white, M.black][q % 3], -0.15 + q * 0.06, -0.054, 0.12, false)
    }
    // The till's screen to the staff, the card terminal to the customer, flowers.
    const till = at(ct, 0.5, 1.0, -0.12, PI)
    k.box(till, 0.08, 0.012, 0.1, M.black, 0, 0.006, 0)
    k.box(till, 0.02, 0.18, 0.02, M.black, 0, 0.1, -0.01)
    const scr = at(till, 0, 0.28, 0, 0)
    scr.rotation.x = -0.2
    k.soft(scr, 0.4, 0.26, 0.02, 0.008, M.black, 0, 0, 0)
    const checkout = (): Omit<EquipmentInfo, 'place'> => {
      const total = cart.reduce((a, l) => a + l.price, 0)
      return {
        title: 'Checkout', kind: 'Encore Music · Counter',
        body: cart.length ? 'Every instrument is set up by our technician before it goes home: new strings, action and intonation. Pay by card, UPI or EMI.' : 'Your cart is empty: tap any instrument and choose a colour to add it, then pay here.',
        specs: cart.length ? [...cart.map((l) => `${l.name} · ${l.colour} · ${rupees(l.price)}`), `Total ${rupees(total)} (incl. GST)`] : ['Free set-up on every instrument', 'No-cost EMI from ₹ 10,000', 'Trade-ins welcome'],
        choices: cart.length ? { label: 'Pay with', options: ['Card', 'UPI', 'No-cost EMI (12 months)'] } : undefined,
        action: cart.length ? { label: `Pay ${rupees(total)}`, run: (q) => { const n = cart.length; cart.length = 0; return q === 'No-cost EMI (12 months)' ? `Approved: ${rupees(Math.round(total / 12))} a month for 12 months, ${n} ${n === 1 ? 'item' : 'items'}. Your instruments are off to set-up.` : `Paid ${rupees(total)} by ${q ?? 'card'} for ${n} ${n === 1 ? 'item' : 'items'}. Thank you, and play loud.` } } : undefined,
      }
    }
    const tp = at(ct, -0.2, 1.0, 0.2, 0)
    const pay = button(tp, 'pay', 'Card terminal', 'Check out', 0, 0.03, 0, () => show(checkout()), 'enc')
    k.soft(pay, 0.08, 0.03, 0.15, 0.012, M.black, 0, 0, 0).rotation.x = 0.25
    mesh(pay, new PlaneGeometry(0.06, 0.05), glow(M.std({ color: '#101820', emissive: '#47d17c', emissiveIntensity: 0.4, roughness: 0.3 }, 0.1)), 0, 0.018, -0.03, false).rotation.x = -PI / 2 + 0.25
    const vase = at(ct, -0.95, 1.0, 0.05, 0)
    k.cyl(vase, 0.06, 0.05, 0.18, W.whiteBase, 0, 0.09, 0, 20)
    const fr = rng(31)
    for (let i = 0; i < 9; i++) {
      const a = fr() * PI * 2
      const top: [number, number, number] = [Math.cos(a) * 0.12, 0.42 + fr() * 0.12, Math.sin(a) * 0.12]
      tube(vase, [0, 0.15, 0], top, 0.003, M.std({ color: '#5a3a24', roughness: 0.7 }, 0.1), 4)
      const bl = mesh(vase, new CylinderGeometry(0.02, 0.02, 0.02, 8), M.std({ color: ['#c9562f', '#e6b04a', '#a8302a'][i % 3], roughness: 0.7 }, 0.1), top[0], top[1], top[2], false)
      bl.scale.set(1, 0.6, 1)
    }
    // Monitors and the mixer at the counter's end.
    const mm = at(ct, 1.05, 1.0, 0.05, 0)
    mixer(M, mm)
    info(s, mm, card('mg10'), 0.01)
    info(s, ct.children[0], { title: 'Counter', kind: 'Encore Music · Checkout', body: 'Oak on a front of black steel grid: tap the card terminal to pay; drawers of picks and spares on the staff side.', specs: ['Free set-up', 'EMI available'] }, 0)
  }

  /* ---------- the back: amplifiers, the half stack, a microphone, violins and a ukulele ---------- */
  {
    const bx = BK + 0.25
    const st = at(g, bx, Y, -4.75, PI / 2)
    cab412(M, st, M.grille)
    const head = at(st, 0, 0.76, 0, 0)
    comboAmp(M, head, 0.74, 0.26, 0.27, M.gold, M.grille, 10)
    info(s, st, card('stack'), 0.01)
    const bj = at(g, bx - 0.02, Y, -3.85, PI / 2 - 0.15)
    comboAmp(M, bj, 0.42, 0.42, 0.24, M.std({ color: '#efe6cf', roughness: 0.4 }, 0.3), M.tan, 7)
    info(s, bj, card('bluesjr'), 0.01)
    const kt = at(g, bx + 0.3, Y, -3.2, PI / 2 + 0.2)
    comboAmp(M, kt, 0.47, 0.43, 0.24, M.black, M.grille, 8)
    info(s, kt, card('katana'), 0.01)
    const rb = at(g, bx - 0.02, Y, -5.45, PI / 2 + 0.1)
    comboAmp(M, rb, 0.47, 0.5, 0.3, M.black, M.grille, 6)
    info(s, rb, card('rumble'), 0.01)
    const mc = at(g, bx + 0.9, Y, -4.25, PI / 2)
    micStand(M, mc)
    info(s, mc, card('sm58'), 0.01)
    e.shade.rect(bx, Y + 0.012, -4.3, 0.5, 2.6, 0, 0.35)
    // Violins and a ukulele hung on the stone above them.
    const hang = (key: string, z: number, y: number, make: (p: Object3D) => void) => {
      const hgp = at(g, BK + 0.06, Y + y, z, PI / 2)
      mesh(hgp, new CylinderGeometry(0.006, 0.006, 0.08, 6), M.black, 0, 0.62, -0.03, false).rotation.x = PI / 2
      make(hgp)
      info(s, hgp, card(key), 0.008)
    }
    hang('violin', -3.4, 1.55, (p) => violin(M, p, '#9a4a1a'))
    hang('violin2', -3.85, 1.55, (p) => violin(M, p, '#b0642a'))
    hang('violin', -4.3, 1.55, (p) => violin(M, p, '#8a3e14'))
    hang('uke', -5.05, 1.6, (p) => guitar(M, p, R.uke.guitar!(0)))
    hang('uke', -5.5, 1.6, (p) => guitar(M, p, R.uke.guitar!(0)))
  }

  /* ---------- the shopfront on x = −6.6, z −6 … −1, doors at z −4.6 … −2.4 ---------- */
  {
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, soffit, -6.0, -1.0, e.m.wallPaint)
    box(s, FX - 0.3, FX + 0.05, Y + e.glass, soffit, -6.0, -1.0, W.blackMatte)
    const F0 = FX - 0.3
    const F1 = FX + 0.05
    k.box(g, F1 - F0, e.ceiling - e.glass, 5.14, M.std({ map: tex(planks, 512, 1.0, 0.6), roughness: 0.5, color: '#6b4a32' }, 0.2), (F0 + F1) / 2, Y + (e.glass + e.ceiling) / 2, -3.5)
    const fs = new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 1.3, transparent: true, depthWrite: false, map: neonTexture('Encore'), emissiveMap: neonTexture('Encore') })
    fs.userData.interior = true
    decal(g, glow(fs), 1.6, 0.6, F1 + 0.004, Y + (e.glass + e.ceiling) / 2, -3.5, PI / 2)
    for (const [a, b] of [[-6.02, -5.68], [-1.32, -0.98]]) k.box(g, F1 - F0, e.glass, b - a, W.blackSteel, (F0 + F1) / 2, Y + e.glass / 2, (a + b) / 2)
    const fr = W.blackSteel
    box(s, FX - 0.035, FX + 0.035, Y + e.glass - 0.05, Y + e.glass, -5.68, -1.32, fr)
    for (const z of [-5.65, -4.63, -2.37, -1.35]) box(s, FX - 0.035, FX + 0.035, Y, Y + e.glass - 0.05, z - 0.02, z + 0.02, fr)
    box(s, FX - 0.035, FX + 0.035, Y + 2.62, Y + 2.67, -4.63, -2.37, fr)
    pane(s, g, FX, -5.62, FX, -4.66, Y + 0.02, Y + e.glass - 0.05)
    pane(s, g, FX, -2.34, FX, -1.38, Y + 0.02, Y + e.glass - 0.05)
    pane(s, g, FX, -4.6, FX, -2.4, Y + 2.67, Y + e.glass - 0.05)
    swingLeaf(s, at(g, FX, Y, -4.6, -PI / 2), 'enc_r', 1.09, 2.6, fr, -PI / 2, true)
    swingLeaf(s, at(g, FX, Y, -2.4, PI / 2), 'enc_l', 1.09, 2.6, fr, PI / 2, true)
    box(s, FX - 0.15, FX + 0.15, Y, Y + 0.008, -4.6, -2.4, fr, false)
    e.shade.foot(FX + 0.06, -6.0, FX + 0.06, -1.0, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- switches ---------- */
  {
    const sw = new Group()
    sw.position.set(-7.0, Y + 1.2, ZL - 0.031)
    sw.rotation.y = PI
    g.add(sw)
    const plate = switchPlate(k, sw, 'enc', ['switch', 'switch'], { plate: W.blackSteel, rocker: W.blackSteel, dark: M.black, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_enc_0') o.userData.label = 'Store lights'
      if (o.name === 'switch_enc_1') o.userData.label = 'Panels, neon & cubbies'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  void gid
  return s
}
