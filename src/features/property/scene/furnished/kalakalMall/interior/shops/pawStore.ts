import { CylinderGeometry, ExtrudeGeometry, Group, MeshStandardMaterial, PlaneGeometry, Shape, TorusGeometry, type Object3D } from 'three'
import { useInfoStore, type EquipmentInfo } from '../../../../../../../store/info'
import { circuit, setCircuit, switchPlate } from '../../../kalakalD65/fixtures'
import { clipped, type FloorCtx } from '../shell'
import type { Unit } from '../units'
import { button, decal, info, live, play } from './cafe'
import { at, box, flat, lamp, mbox, mesh, onCircuit, openShop, pane, PI, swingLeaf } from './kit'
import { branchVase, pawMaterials, pawPrint, plushPup, PUPS, shield, teddy, vehicle, VEHICLES, windowBox, type PawMaterials, type Pup } from './pawGoods'

/*
 * The PAW Patrol shop, unit 2-08: on the second floor's east spine, 6.7 m deep and 6.1 m wide.
 * Built from the reference, a warm room of pale oak and white plaster, seen from the door:
 *
 *   ahead     the recessed oak alcove, its corners rounded, the PAW Patrol shield carved in its
 *             back panel over two lit shelves of plush pups (the big ones above, a row of smaller
 *             ones below) and the rescue vehicles on its low cupboard
 *   either    tall oak shelving units with rounded edges, of plush, boxed pups and teddies
 *   side
 *   left      the round two-tier oak table, big plush pups on its top, boxed toys in its shelf,
 *             light glowing from under its base; a low oak shelf of boxes and vehicles on the wall
 *   right     the curved oak counter, lit at its foot, a vase of olive branches and blind boxes
 *             on it, the till
 *   above     a white plaster ceiling with a deep rounded bulkhead all round, warm light in its cove
 *   below     warm microcement
 *
 * Interactive: every plush, box and vehicle has a card (character, what it is, age, sizes,
 * price; a model to turn) and adds to the bag, paid at the counter's till, gift-wrapped if you
 * like; squeeze a big pup on the table (its tag) and it bounces; roll a rescue vehicle; the
 * alcove's and units' cupboards and the counter's and low shelf's drawers open; two switches by
 * the door work the shop lights and the display lighting.
 */

const FX = 11.3
const XB = 17.99
const ZS = -15.925
const ZN = -9.875
const DZ0 = -14.0
const DZ1 = -11.8
const CEIL = 3.3
const BULK = 2.95

const rupees = (n: number) => `₹ ${n.toLocaleString('en-IN')}`
const SIZES: [string, number][] = [['Mini 15 cm', 899], ['Standard 24 cm', 1799], ['Jumbo 40 cm', 3999]]
const bag: { name: string; price: number }[] = []
let wrap = false

function pupCard(pm: PawMaterials, pup: Pup): Omit<EquipmentInfo, 'place'> {
  const lbl = (s: [string, number]) => `${s[0]} · ${rupees(s[1])}`
  return {
    title: `${pup.name} Plush`, kind: `Soft toy · PAW Patrol · ${pup.role}`,
    body: `${pup.name} in uniform, with the pup tag and the hat of the job: soft short-pile plush, embroidered details, surface washable. "${pup.phrase}"`,
    specs: ['Ages 3+', 'Polyester plush and felt, fibre fill', 'Sizes: mini 15 cm, standard 24 cm, jumbo 40 cm'],
    inspect: () => { const g = new Group(); plushPup(pm, g, pup, 0, 0, 0, 0, 1); return g },
    choices: { label: 'Size', options: SIZES.map(lbl) },
    action: { label: 'Add to bag', run: (q) => { const s = SIZES.find((x) => lbl(x) === q); if (!s) return 'Choose a size first.'; bag.push({ name: `${pup.name} Plush · ${s[0]}`, price: s[1] }); return `Added ${pup.name} (${s[0]}). ${bag.length} in your bag: pay at the counter.` } },
  }
}

function checkoutCard(): Omit<EquipmentInfo, 'place'> {
  const total = bag.reduce((a, l) => a + l.price, 0) + (wrap && bag.length ? 149 : 0)
  return {
    title: bag.length ? `Your bag · ${bag.length}` : 'Counter', kind: 'PAW Patrol Shop · Checkout',
    body: bag.length ? 'Pay by card, UPI or cash. Gift wrapping in the paw-print paper is ₹ 149.' : 'Your bag is empty: tap any pup, box or vehicle, choose a size and add it.',
    specs: bag.length ? [...bag.map((l) => `${l.name} · ${rupees(l.price)}`), ...(wrap ? ['Gift wrapping · ₹ 149'] : []), `Total ${rupees(total)} (incl. GST)`] : ['Gift wrapping', 'Exchanges within 30 days with the receipt'],
    choices: bag.length ? { label: 'Gift wrap', options: ['Wrap it', 'No wrapping'] } : undefined,
    action: bag.length ? { label: `Pay ${rupees(total)}`, run: (q) => { if (q === 'Wrap it' && !wrap) { wrap = true; return 'Gift wrapping added: tap the till again to see the new total.' } const t = total; bag.length = 0; wrap = false; return `Paid ${rupees(t)}. Your toys are being bagged${q === 'Wrap it' ? ' and wrapped' : ''}. Thank you!` } } : undefined,
  }
}

export function buildPawStore(e: FloorCtx, u: Unit) {
  const s = openShop(e, u)
  const { k, lux } = e
  const { g, y: Y } = s
  const pm = pawMaterials(e)
  const outline = clipped(e, u.rects[0])
  const place = `Floor 2 · ${u.name} (${u.id})`
  const show = (c: Omit<EquipmentInfo, 'place'>) => useInfoStore.getState().show({ ...c, place })
  const pupBy = (key: string) => PUPS.find((p) => p.key === key)!
  const display = circuit()
  const glows: MeshStandardMaterial[] = [pm.warmLed]
  const led = onCircuit(s, lux.led as MeshStandardMaterial)

  /* ---------- floor, walls, the bulkhead ceiling ---------- */
  flat(g, outline, Y + 0.006, pm.microcement, false, [], 'paw_floor')
  flat(g, outline, Y + CEIL, pm.plaster, true, [], 'paw_ceiling')
  mbox(g, 0.01, CEIL, ZN - ZS, pm.plaster, XB - 0.005, Y + CEIL / 2, (ZS + ZN) / 2)
  mbox(g, XB - FX, CEIL, 0.01, pm.plaster, (FX + XB) / 2, Y + CEIL / 2, ZS + 0.005)
  mbox(g, XB - FX, CEIL, 0.01, pm.plaster, (FX + XB) / 2, Y + CEIL / 2, ZN - 0.005)
  {
    // A deep bulkhead all round, its inner edge a rounded bullnose, warm light in the cove above it.
    const w = 0.55
    const rr = (CEIL - BULK) / 2
    const runs: [number, number, number, number, 'x' | 'z'][] = [
      [FX, XB, ZS, ZS + w, 'x'], [FX, XB, ZN - w, ZN, 'x'], [XB - w, XB, ZS + w, ZN - w, 'z'], [FX, FX + w, ZS + w, ZN - w, 'z'],
    ]
    for (const [x0, x1, z0, z1, along] of runs) {
      k.box(g, x1 - x0, CEIL - BULK, z1 - z0, pm.plaster, (x0 + x1) / 2, Y + (BULK + CEIL) / 2, (z0 + z1) / 2)
      // The bullnose on the room side.
      const len = along === 'x' ? x1 - x0 - 2 * w : z1 - z0
      const ex = along === 'x' ? (x0 + x1) / 2 : x0 === FX ? x1 : x0
      const ez = along === 'x' ? (z0 === ZS ? z1 : z0) : (z0 + z1) / 2
      const bn = mesh(g, new CylinderGeometry(rr, rr, len + 2 * rr, 24), pm.plaster, ex, Y + BULK + rr, ez)
      if (along === 'x') bn.rotation.z = PI / 2
      else bn.rotation.x = PI / 2
      const ledLen = len
      k.box(g, along === 'x' ? ledLen : 0.02, 0.008, along === 'x' ? 0.02 : ledLen, pm.warmLed, ex + (along === 'z' ? (x0 === FX ? 0.03 : -0.03) : 0), Y + BULK + 0.005, ez + (along === 'x' ? (z0 === ZS ? 0.03 : -0.03) : 0), false)
    }
    for (const [x, z] of [[13.0, -13.0], [15.4, -13.0], [13.0, -11.2], [15.4, -14.6]]) {
      k.cyl(g, 0.05, 0.05, 0.012, pm.plaster, x, Y + CEIL - 0.006, z, 24)
      k.cyl(g, 0.036, 0.036, 0.004, led, x, Y + CEIL - 0.013, z, 20)
    }
  }

  /* ---------- the alcove on the back wall ---------- */
  const az0 = -14.75
  const az1 = -11.05
  const ad = 0.45
  {
    const ax = XB - 0.02
    // Back panel in oak, rounded inner corners, the soffit over it lower and lit.
    mbox(g, 0.02, 2.75, az1 - az0, pm.oak, ax, Y + 1.375, (az0 + az1) / 2)
    k.box(g, ad, 0.2, az1 - az0, pm.oak, XB - ad / 2, Y + 2.85, (az0 + az1) / 2)
    k.box(g, 0.01, 0.006, az1 - az0 - 0.3, pm.warmLed, XB - ad + 0.04, Y + 2.745, (az0 + az1) / 2, false)
    // The low cupboard with three doors, the shelves above, each lit under its front.
    k.box(g, ad - 0.05, 0.06, az1 - az0 - 0.02, pm.oak, XB - ad / 2 + 0.025, Y + 0.03, (az0 + az1) / 2)
    k.box(g, ad - 0.04, 0.36, az1 - az0 - 0.02, pm.oak, XB - ad / 2 + 0.02, Y + 0.24, (az0 + az1) / 2)
    k.box(g, ad, 0.04, az1 - az0, pm.oakEdge, XB - ad / 2, Y + 0.44, (az0 + az1) / 2)
    const dw = (az1 - az0 - 0.06) / 3
    for (let i = 0; i < 3; i++) {
      const d = new Group()
      d.name = `door_paw_alcove_${i}`
      d.userData.label = 'Cupboard door'
      d.userData.openAngle = -1.5
      d.position.set(XB - ad - 0.002, Y + 0.07, az0 + 0.03 + i * dw)
      d.rotation.y = -PI / 2
      g.add(d)
      mbox(d, dw - 0.006, 0.34, 0.02, pm.oak, -(dw - 0.006) / 2, 0.17, 0.01).userData.front = true
      k.box(d, 0.01, 0.006, 0.12, pm.oakEdge, -(dw / 2), 0.31, 0.022, false)
      // Behind each: boxed stock.
      for (let j = 0; j < 3; j++) k.box(g, 0.16, 0.2, 0.08, pm.plastic('#2f7fd8', 0.6), XB - 0.25, Y + 0.17, az0 + 0.15 + i * dw + j * 0.4, false)
    }
    for (const h of [0.95, 1.45]) {
      k.box(g, ad - 0.04, 0.04, az1 - az0 - 0.02, pm.oakEdge, XB - ad / 2 + 0.02, Y + h - 0.02, (az0 + az1) / 2)
      k.box(g, 0.01, 0.005, az1 - az0 - 0.1, pm.warmLed, XB - ad + 0.05, Y + h - 0.043, (az0 + az1) / 2, false)
    }
    // The shield, carved in relief from the back panel, tone on tone.
    const st = pm.canvas(640, 420, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      shield(cx, w / 2, h / 2, w * 0.9, { fill: '#e8d2b2', ink: '#8a6238', rim: '#a77a4a' })
    })
    const sm = pm.std({ map: st, transparent: true, alphaTest: 0.4, roughness: 0.55, bumpMap: st, bumpScale: 3 }, 0.2)
    decal(g, sm, 0.8, 0.525, XB - 0.032, Y + 2.2, (az0 + az1) / 2, -PI / 2)
    k.box(g, 0.012, 0.42, 0.66, pm.oakEdge, XB - 0.026, Y + 2.2, (az0 + az1) / 2)
    const back = at(g, XB - 0.025, Y + 2.2, (az0 + az1) / 2, -PI / 2)
    info(s, back, { title: 'PAW Patrol', kind: 'The shop', body: 'The PAW Patrol shop: the plush pups, rescue vehicles, figures and playsets of Ryder\'s team, from Adventure Bay. "No job is too big, no pup is too small!"', specs: ['Ages 3+', 'Plush, vehicles, figures, playsets, puzzles'] }, 0.03)

    // The pups: the big ones on the upper shelf, the smaller ones below, the vehicles on the cupboard.
    const shelfRow = (h: number, keys: string[], scale: number, every = 1) => {
      const n = keys.length
      const span = az1 - az0 - 0.3
      keys.forEach((key, i) => {
        const z = az0 + 0.15 + (span * (i + 0.5)) / n
        const grp = at(g, XB - ad / 2 + 0.03, Y + h, z, -PI / 2)
        plushPup(pm, grp, pupBy(key), 0, 0, 0, (i % 2 ? 1 : -1) * 0.08, scale)
        if (i % every === 0) info(s, grp, pupCard(pm, pupBy(key)), 0.005)
      })
    }
    shelfRow(1.45, ['zuma', 'rubble', 'chase', 'marshall', 'rocky', 'skye'], 1.6)
    shelfRow(0.95, ['zuma', 'zuma', 'zuma', 'rocky', 'rubble', 'rocky', 'skye', 'everest', 'marshall'], 1.05)
    // The vehicles: tap one to roll it.
    VEHICLES.forEach((v, i) => {
      const hold = live(g, `veh_${v.key}`, 'paw')
      hold.position.set(XB - ad / 2 + 0.02, Y + 0.46, az0 + 0.55 + i * 0.86)
      hold.rotation.y = -PI / 2 + 0.25
      const veh = vehicle(pm, hold, v, 0, 0, 0, 0, 1.45)
      const b = button(veh.g, `roll_${v.key}`, 'Roof', 'Roll it', 0, 0.12, 0.02, () => {
        play({ dur: 2.2, step: (q) => {
          const d = Math.sin(q * PI) * 0.14
          veh.g.position.z = d
          for (const w of veh.wheels) w.rotation.x = d * 30
        }, done: () => (veh.g.position.z = 0) }, hold)
      }, 'paw')
      mesh(b, new CylinderGeometry(0.008, 0.008, 0.004, 12), pm.plastic('#ffffff', 0.3), 0, 0, 0, false)
      info(s, hold, {
        title: v.name, kind: 'Rescue vehicle · PAW Patrol',
        body: `${v.name} with ${pupBy(v.pup).name} at the wheel: chunky free-rolling wheels and a pup figure that comes out to play. Tap its roof to roll it.`,
        specs: ['Ages 3+', 'Moulded plastic, removable figure', 'About 25 cm'],
        inspect: () => { const p = new Group(); vehicle(pm, p, v, 0, 0, 0, 0, 1); return p },
        action: { label: `Add to bag · ${rupees(v.price)}`, run: () => { bag.push({ name: v.name, price: v.price }); return `Added ${v.name}. ${bag.length} in your bag: pay at the counter.` } },
      }, 0.01)
    })
  }

  /* ---------- the tall units either side of the alcove ---------- */
  const tallUnit = (z0: number, z1: number, roundAt: number, fills: ((p: Object3D, w: number) => Omit<EquipmentInfo, 'place'> | null)[]) => {
    const w = z1 - z0
    const x0 = XB - ad
    for (const z of [z0 + 0.015, z1 - 0.015]) k.box(g, ad, BULK, 0.03, pm.oak, XB - ad / 2, Y + BULK / 2, z)
    // The rounded front edge on the alcove side: a bullnose column.
    mesh(g, new CylinderGeometry(0.03, 0.03, BULK, 16), pm.oakEdge, x0 + 0.03, Y + BULK / 2, roundAt)
    k.box(g, ad - 0.04, 0.42, w - 0.03, pm.oak, XB - ad / 2 + 0.02, Y + 0.21, (z0 + z1) / 2)
    const d = new Group()
    d.name = `door_paw_unit_${Math.round(z0 * 10)}`
    d.userData.label = 'Cupboard door'
    d.userData.openAngle = roundAt > z0 + w / 2 ? 1.5 : -1.5
    d.position.set(x0 - 0.002, Y + 0.04, roundAt > z0 + w / 2 ? z0 + 0.03 : z1 - 0.03)
    d.rotation.y = -PI / 2
    g.add(d)
    const sgn = roundAt > z0 + w / 2 ? -1 : 1
    mbox(d, w - 0.07, 0.36, 0.02, pm.oak, (sgn * (w - 0.07)) / 2, 0.19, 0.01).userData.front = true
    const levels = [0.42, 0.9, 1.38, 1.86, 2.34]
    levels.forEach((h, i) => {
      k.box(g, ad - 0.03, 0.035, w - 0.03, pm.oakEdge, XB - ad / 2 + 0.015, Y + h + 0.0175, (z0 + z1) / 2)
      k.box(g, 0.01, 0.005, w - 0.1, pm.warmLed, x0 + 0.05, Y + h + 0.48 - 0.006, (z0 + z1) / 2, false)
      const grp = at(g, XB - ad / 2 + 0.03, Y + h + 0.035, (z0 + z1) / 2, -PI / 2)
      const c = fills[i](grp, w - 0.12)
      if (c) info(s, grp, c, 0.005)
    })
  }
  const pair = (keys: [string, string], scale: number) => (p: Object3D, w: number) => {
    plushPup(pm, p, pupBy(keys[0]), -w / 4, 0, 0, 0.15, scale * 1.45)
    plushPup(pm, p, pupBy(keys[1]), w / 4, 0, 0, -0.15, scale * 1.45)
    return pupCard(pm, pupBy(keys[0]))
  }
  const boxes = (keys: string[], kind: 'plush' | 'figure' = 'plush') => (p: Object3D, w: number) => {
    keys.forEach((key, i) => windowBox(pm, p, pupBy(key), -w / 2 + (w * (i + 0.5)) / keys.length, 0, 0, 0, kind))
    return boxCard(keys, kind)
  }
  const boxCard = (keys: string[], kind: 'plush' | 'figure'): Omit<EquipmentInfo, 'place'> => {
    const pup = pupBy(keys[0])
    return {
      title: kind === 'plush' ? 'Take-Along Plush, boxed' : 'Hero Pup Figures', kind: 'Boxed · PAW Patrol',
      body: kind === 'plush' ? 'A mini plush pup in a window box, ready to give.' : 'A posable action figure of a pup with a launching pup pack.',
      specs: ['Ages 3+', `In this row: ${keys.map((q) => pupBy(q).name).join(', ')}`],
      inspect: () => { const g2 = new Group(); windowBox(pm, g2, pup, 0, 0, 0, 0, kind); return g2 },
      choices: { label: 'Pup', options: [...new Set(keys)].map((q) => pupBy(q).name) },
      action: { label: `Add to bag · ${rupees(kind === 'plush' ? 999 : 1299)}`, run: (q: string | null) => { if (!q) return 'Choose a pup first.'; bag.push({ name: `${q} ${kind === 'plush' ? 'Take-Along Plush' : 'Hero Pup Figure'}`, price: kind === 'plush' ? 999 : 1299 }); return `Added ${q}. ${bag.length} in your bag.` } },
    }
  }
  const bears = (p: Object3D, w: number) => {
    teddy(pm, p, -w / 4, 0, 0, 0.2, 1.5)
    plushPup(pm, p, pupBy('chase'), w / 4, 0, 0, -0.2, 1.3)
    return {
      title: 'Honey Teddy', kind: 'Soft toy · Classic', body: 'A jointed teddy in honey plush with a red ribbon: a first friend for babies and toddlers.', specs: ['Ages 0+', 'Embroidered eyes, safe for babies', '28 cm'],
      inspect: () => { const g2 = new Group(); teddy(pm, g2, 0, 0, 0, 0, 1); return g2 },
      action: { label: `Add to bag · ${rupees(1499)}`, run: () => { bag.push({ name: 'Honey Teddy', price: 1499 }); return `Added the Honey Teddy. ${bag.length} in your bag.` } },
    }
  }
  tallUnit(ZS, az0, az0, [boxes(['chase', 'marshall'], 'figure'), pair(['rocky', 'chase'], 0.8), boxes(['skye', 'rubble']), pair(['zuma', 'marshall'], 0.85), bears])
  tallUnit(az1, ZN, az1, [boxes(['rubble', 'rocky'], 'figure'), pair(['marshall', 'skye'], 0.85), boxes(['chase', 'everest']), pair(['rubble', 'zuma'], 0.8), (p, w) => { plushPup(pm, p, pupBy('chase'), -w / 4, 0, 0, 0.2, 1.45); plushPup(pm, p, pupBy('skye'), w / 4, 0, 0, -0.2, 1.45); return pupCard(pm, pupBy('skye')) }])

  /* ---------- the round two-tier table, left ---------- */
  {
    const cx = 13.9
    const cz = -13.95
    const R = 0.78
    const tg = at(g, cx, Y, cz)
    mesh(tg, new CylinderGeometry(R - 0.06, R - 0.06, 0.05, 64), pm.oak, 0, 0.065, 0)
    mesh(tg, new CylinderGeometry(R - 0.1, R - 0.1, 0.04, 64), pm.plastic('#2a2622', 0.8), 0, 0.02, 0)
    mesh(tg, new TorusGeometry(R - 0.1, 0.006, 6, 64), pm.warmLed, 0, 0.006, 0, false).rotation.x = PI / 2
    mesh(tg, new CylinderGeometry(R - 0.32, R - 0.32, 0.5, 48), pm.oak, 0, 0.34, 0)
    mesh(tg, new CylinderGeometry(R, R, 0.05, 64), pm.oakEdge, 0, 0.615, 0)
    mesh(tg, new TorusGeometry(R - 0.03, 0.005, 6, 64), pm.warmLed, 0, 0.585, 0, false).rotation.x = PI / 2
    e.shade.rect(cx, Y + 0.012, cz, 2 * R + 0.1, 2 * R + 0.1, 0, 0.35)
    // Big pups on top, facing out round the edge; squeeze one (its tag) and it bounces.
    const top = ['chase', 'marshall', 'skye', 'rubble', 'zuma']
    top.forEach((key, i) => {
      const a = PI + (i - 2) * 0.55
      const hold = live(g, `pup_${key}_${i}`, 'paw')
      hold.position.set(cx + Math.cos(a) * 0.48, Y + 0.64, cz + Math.sin(a) * 0.48)
      hold.rotation.y = Math.atan2(Math.cos(a), Math.sin(a))
      const p = plushPup(pm, hold, pupBy(key), 0, 0, 0, 0, 1.7)
      const b = button(p.tag, `squeeze_${key}`, 'Pup tag', 'Squeeze', 0, 0, 0.003, () => {
        play({ dur: 0.8, step: (q) => { const s2 = 1 - Math.sin(q * PI) * 0.12; p.g.scale.set(1.7 * (2 - s2), 1.7 * s2, 1.7 * (2 - s2)) }, done: () => p.g.scale.setScalar(1.7) }, hold)
      }, 'paw')
      mesh(b, new CylinderGeometry(0.015, 0.015, 0.002, 16), pm.plastic('#ffffff', 0.3), 0, 0, 0, false).visible = false
      info(s, hold, { ...pupCard(pm, pupBy(key)), body: `${pupCard(pm, pupBy(key)).body} Squeeze the pup tag and see.` }, 0.01)
    })
    // Boxes in the lower tier, facing out.
    ;['chase', 'marshall', 'skye', 'rocky', 'rubble', 'everest'].forEach((key, i) => {
      const a = (i / 6) * PI * 2 + 0.3
      const hold = at(g, cx + Math.cos(a) * (R - 0.27), Y + 0.09, cz + Math.sin(a) * (R - 0.27), Math.atan2(Math.cos(a), Math.sin(a)))
      windowBox(pm, hold, pupBy(key), 0, 0, 0.0, 0, 'plush')
      info(s, hold, boxCard([key], 'plush'), 0.005)
    })
  }

  /* ---------- the curved counter, right ---------- */
  {
    const x0 = 14.0
    const x1 = 16.9
    const z0 = -11.0
    const z1 = -10.45
    const d = z1 - z0
    const sh = new Shape()
    sh.moveTo(x1, -z0)
    sh.lineTo(x0 + d / 2, -z0)
    sh.absarc(x0 + d / 2, -(z0 + z1) / 2, d / 2, -PI / 2, -PI * 1.5, true)
    sh.lineTo(x1, -z1)
    sh.closePath()
    const body = new ExtrudeGeometry(sh, { depth: 0.82, bevelEnabled: false, curveSegments: 24 })
    body.rotateX(-PI / 2)
    mesh(g, body, pm.oak, 0, Y + 0.08, 0)
    const topGeo = new ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 })
    topGeo.rotateX(-PI / 2)
    mesh(g, topGeo, pm.oakEdge, 0, Y + 0.9, 0)
    const plinth = new ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false, curveSegments: 24 })
    plinth.rotateX(-PI / 2)
    const pl = mesh(g, plinth, pm.plastic('#2a2622', 0.8), 0, Y, 0)
    pl.scale.set(0.985, 1, 0.985)
    k.box(g, x1 - x0 - d / 2, 0.006, 0.01, pm.warmLed, (x0 + d / 2 + x1) / 2, Y + 0.004, z0 - 0.01, false)
    e.shade.rect((x0 + x1) / 2, Y + 0.012, (z0 + z1) / 2, x1 - x0 + 0.1, d + 0.1, 0, 0.4)
    // On it: the vase of olive branches, a dish of blind boxes, the till.
    branchVase(pm, g, x0 + 0.45, Y + 0.94, (z0 + z1) / 2)
    const blind = at(g, x0 + 1.15, Y + 0.94, (z0 + z1) / 2 - 0.05)
    mesh(blind, new CylinderGeometry(0.16, 0.14, 0.03, 32), pm.ceramic, 0, 0.015, 0)
    const bt = pm.canvas(128, 128, (cx, w, h) => {
      cx.fillStyle = '#2f7fd8'
      cx.fillRect(0, 0, w, h)
      pawPrint(cx, w / 2, h * 0.45, w * 0.5, '#ffffff')
      cx.fillStyle = '#f0c21f'
      cx.font = '800 22px "Manrope Variable", Arial, sans-serif'
      cx.textAlign = 'center'
      cx.fillText('MYSTERY', w / 2, h * 0.9)
    })
    const bm = pm.std({ map: bt, roughness: 0.4 }, 0.3)
    for (let i = 0; i < 9; i++) {
      const c = mesh(blind, new CylinderGeometry(0.035, 0.035, 0.05, 4), bm, Math.cos(i * 0.7) * 0.09 * (i % 3) * 0.6, 0.055 + (i > 6 ? 0.05 : 0), Math.sin(i * 0.7) * 0.09 * (i % 3) * 0.6)
      c.rotation.y = i
    }
    info(s, blind, { title: 'Mystery Pups', kind: 'Blind box · PAW Patrol', body: 'A sealed box with one of twelve mini pup figures inside: which pup will it be?', specs: ['Ages 3+', '12 to collect'], action: { label: `Add to bag · ${rupees(399)}`, run: () => { bag.push({ name: 'Mystery Pup blind box', price: 399 }); return `Added a Mystery Pup. ${bag.length} in your bag.` } } }, 0.01)
    const till = at(g, x0 + 2.0, Y + 0.94, (z0 + z1) / 2, PI)
    k.cyl(till, 0.07, 0.08, 0.012, pm.oakEdge, 0, 0.006, 0, 24)
    k.cyl(till, 0.01, 0.01, 0.2, pm.chrome, 0, 0.1, 0, 10)
    const head = at(till, 0, 0.28, 0)
    head.rotation.x = -0.35
    k.box(head, 0.34, 0.22, 0.02, pm.plastic('#f2efe8', 0.3), 0, 0, 0)
    const scr = pm.canvas(384, 240, (cx, w, h) => {
      cx.fillStyle = '#f7f2ea'
      cx.fillRect(0, 0, w, h)
      shield(cx, w * 0.2, h * 0.22, w * 0.26)
      cx.fillStyle = '#173f8a'
      cx.font = '700 24px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Your bag', w * 0.42, h * 0.25)
      cx.font = '500 18px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Tap to see it and pay', w * 0.08, h * 0.7)
    })
    const sm2 = pm.std({ map: scr, emissiveMap: scr, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.3 }, 0.1)
    glows.push(sm2)
    const tb = button(head, 'till', 'Till', 'See your bag and pay', 0, 0, 0.0105, () => show(checkoutCard()), 'paw')
    mesh(tb, new PlaneGeometry(0.32, 0.2), sm2, 0, 0, 0, false)
    // Two drawers on the staff side.
    for (let i = 0; i < 2; i++) {
      const dr = new Group()
      dr.name = `drawer_paw_counter_${i}`
      dr.userData.label = 'Drawer'
      dr.userData.slide = [0, 0, 0.3]
      dr.position.set(x0 + 1.0 + i * 0.9, Y + 0.78, z1 + 0.002)
      g.add(dr)
      k.box(dr, 0.8, 0.16, 0.018, pm.oak, 0, 0, 0).userData.front = true
      const c = new Group()
      c.name = 'contents'
      dr.add(c)
      k.box(c, 0.76, 0.006, 0.4, pm.card, 0, -0.07, -0.21, false)
      for (let j = 0; j < 4; j++) k.box(c, 0.16, 0.012, 0.22, pm.plastic(['#2f7fd8', '#f0c21f', '#c8302a', '#e98ab4'][j], 0.5), -0.28 + j * 0.19, -0.06, -0.2, false)
    }
  }

  /* ---------- the low shelf on the south wall ---------- */
  {
    const x0 = 11.9
    const x1 = 15.2
    const dep = 0.4
    const zc = ZS + dep / 2
    k.box(g, x1 - x0, 0.06, dep - 0.04, pm.plastic('#2a2622', 0.8), (x0 + x1) / 2, Y + 0.03, zc - 0.02)
    for (const x of [x0 + 0.015, (x0 + x1) / 2, x1 - 0.015]) k.box(g, 0.03, 0.9, dep, pm.oak, x, Y + 0.48, zc)
    for (const h of [0.06, 0.48, 0.9]) k.box(g, x1 - x0, 0.035, dep, pm.oakEdge, (x0 + x1) / 2, Y + h + 0.0175, zc)
    // Two drawers at the bottom, under the first shelf.
    for (let i = 0; i < 2; i++) {
      const xm = x0 + (x1 - x0) * (i + 0.5) / 2
      const dr = new Group()
      dr.name = `drawer_paw_low_${i}`
      dr.userData.label = 'Drawer'
      dr.userData.slide = [0, 0, 0.3]
      dr.position.set(xm, Y + 0.27, ZS + dep + 0.002)
      g.add(dr)
      k.box(dr, (x1 - x0) / 2 - 0.06, 0.38, 0.018, pm.oak, 0, 0, 0).userData.front = true
      k.box(dr, 0.16, 0.012, 0.012, pm.oakEdge, 0, 0.15, 0.012)
      const c = new Group()
      c.name = 'contents'
      dr.add(c)
      k.box(c, (x1 - x0) / 2 - 0.1, 0.006, 0.34, pm.card, 0, -0.17, -0.18, false)
      for (let j = 0; j < 3; j++) k.box(c, 0.3, 0.06, 0.24, pm.plastic(['#2f7fd8', '#c8302a', '#f0c21f'][j], 0.5), -0.4 + j * 0.4, -0.14, -0.18, false)
    }
    // On the shelf: boxed puzzles and a playset; on top, boxes and two vehicles.
    const puzzles = at(g, (x0 + x1) / 2 - 0.8, Y + 0.515, zc, 0)
    const pt = pm.canvas(256, 200, (cx, w, h) => {
      const gr = cx.createLinearGradient(0, 0, w, h)
      gr.addColorStop(0, '#3a8ee6')
      gr.addColorStop(1, '#1d4ea6')
      cx.fillStyle = gr
      cx.fillRect(0, 0, w, h)
      shield(cx, w * 0.5, h * 0.24, w * 0.4)
      cx.fillStyle = '#ffffff'
      cx.font = '800 26px "Manrope Variable", Arial, sans-serif'
      cx.textAlign = 'center'
      cx.fillText('48-PIECE PUZZLE', w / 2, h * 0.7)
      cx.font = '600 16px "Manrope Variable", Arial, sans-serif'
      cx.fillText('Adventure Bay · Ages 4+', w / 2, h * 0.85)
    })
    const pmat = pm.std({ map: pt, roughness: 0.5 }, 0.3)
    for (let i = 0; i < 4; i++) {
      const b = mesh(puzzles, new PlaneGeometry(0.26, 0.2), pmat, -0.45 + i * 0.3, 0.1, 0.045, false)
      void b
      k.box(puzzles, 0.26, 0.2, 0.06, pm.plastic('#1d4ea6', 0.5), -0.45 + i * 0.3, 0.1, 0.01)
    }
    info(s, puzzles, { title: 'Adventure Bay Puzzle', kind: 'Puzzle · PAW Patrol', body: 'A 48-piece jigsaw of the pups on a rescue in Adventure Bay, in thick card that little hands can manage.', specs: ['Ages 4+', '48 pieces, 70 × 50 cm finished'], action: { label: `Add to bag · ${rupees(799)}`, run: () => { bag.push({ name: 'Adventure Bay Puzzle', price: 799 }); return `Added the puzzle. ${bag.length} in your bag.` } } }, 0.005)
    const look = at(g, (x0 + x1) / 2 + 0.8, Y + 0.515, zc, 0)
    const lt = pm.canvas(256, 256, (cx, w, h) => {
      const gr = cx.createLinearGradient(0, 0, 0, h)
      gr.addColorStop(0, '#8fd0f4')
      gr.addColorStop(1, '#2f7fd8')
      cx.fillStyle = gr
      cx.fillRect(0, 0, w, h)
      // The Lookout tower drawn as a simple silhouette.
      cx.fillStyle = '#f2f2ee'
      cx.fillRect(w * 0.42, h * 0.3, w * 0.16, h * 0.5)
      cx.fillStyle = '#e83a2f'
      cx.beginPath()
      cx.ellipse(w * 0.5, h * 0.28, w * 0.2, h * 0.08, 0, 0, PI * 2)
      cx.fill()
      shield(cx, w * 0.5, h * 0.12, w * 0.36)
      cx.fillStyle = '#ffffff'
      cx.font = '800 22px "Manrope Variable", Arial, sans-serif'
      cx.textAlign = 'center'
      cx.fillText('LOOKOUT TOWER', w / 2, h * 0.92)
    })
    const lmat = pm.std({ map: lt, roughness: 0.5 }, 0.3)
    k.box(look, 0.5, 0.36, 0.16, pm.plastic('#2f7fd8', 0.5), 0, 0.18, 0)
    mesh(look, new PlaneGeometry(0.5, 0.36), lmat, 0, 0.18, 0.081, false)
    info(s, look, { title: 'Lookout Tower Playset', kind: 'Playset · PAW Patrol', body: 'The pups\' HQ: a tower with a working elevator, a periscope, a slide and a launcher; comes with Chase and his cruiser.', specs: ['Ages 3+', '76 cm tall when built', 'Includes Chase and vehicle'], action: { label: `Add to bag · ${rupees(7999)}`, run: () => { bag.push({ name: 'Lookout Tower Playset', price: 7999 }); return `Added the Lookout Tower. ${bag.length} in your bag.` } } }, 0.005)
    const topRow = at(g, (x0 + x1) / 2, Y + 0.935, zc, 0)
    ;['chase', 'skye', 'rubble', 'marshall', 'zuma'].forEach((key, i) => windowBox(pm, topRow, pupBy(key), -1.3 + i * 0.32, 0, 0, 0, 'figure'))
    info(s, topRow, boxCard(['chase', 'skye', 'rubble', 'marshall', 'zuma'], 'figure'), 0.005)
    vehicle(pm, g, VEHICLES[2], (x0 + x1) / 2 + 0.6, Y + 0.935, zc, 0.4, 1)
    vehicle(pm, g, VEHICLES[3], (x0 + x1) / 2 + 1.25, Y + 0.935, zc, -0.3, 1)
    e.shade.rect((x0 + x1) / 2, Y + 0.012, zc, x1 - x0, dep + 0.1, 0, 0.35)
  }

  /* ---------- the shopfront on x = 11.3 ---------- */
  {
    const fz0 = -16.0
    const fz1 = -9.8
    const glassTop = Y + e.glass
    const frame = lux.blackSteel
    box(s, FX - 0.075, FX + 0.075, Y + e.ceiling, e.soffit, fz0, fz1, e.m.wallPaint)
    mbox(g, 0.13, e.ceiling - e.glass, fz1 - fz0, pm.oak, FX - 0.075, (glassTop + Y + e.ceiling) / 2, (fz0 + fz1) / 2)
    const ft = pm.canvas(1600, 256, (cx, w, h) => {
      cx.clearRect(0, 0, w, h)
      shield(cx, w * 0.3, h * 0.5, h * 1.2)
      cx.fillStyle = '#ffffff'
      cx.textBaseline = 'middle'
      cx.font = `800 ${h * 0.36}px "Manrope Variable", Arial, sans-serif`
      cx.fillText('TOY SHOP', w * 0.42, h * 0.42)
      cx.font = `500 ${h * 0.14}px "Manrope Variable", Arial, sans-serif`
      cx.fillText('PLUSH · VEHICLES · PLAYSETS', w * 0.42, h * 0.74)
    })
    const fm = pm.std({ map: ft, emissiveMap: ft, emissive: '#ffffff', emissiveIntensity: 0.9, transparent: true, depthWrite: false }, 0.1)
    glows.push(fm)
    decal(g, fm, 3.4, 0.545, FX - 0.142, (glassTop + Y + e.ceiling) / 2, -12.9, -PI / 2)
    for (const zz of [fz0 + 0.06, DZ0 - 0.02, DZ1 + 0.02, fz1 - 0.06]) box(s, FX - 0.03, FX + 0.03, Y, glassTop, zz - 0.025, zz + 0.025, frame)
    box(s, FX - 0.035, FX + 0.035, glassTop - 0.05, glassTop, fz0, fz1, frame)
    box(s, FX - 0.035, FX + 0.035, Y + 2.68, Y + 2.73, DZ0, DZ1, frame)
    pane(s, g, FX, fz0 + 0.09, FX, DZ0 - 0.045, Y + 0.02, glassTop - 0.05)
    pane(s, g, FX, DZ1 + 0.045, FX, fz1 - 0.09, Y + 0.02, glassTop - 0.05)
    pane(s, g, FX, DZ0 + 0.01, FX, DZ1 - 0.01, Y + 2.73, glassTop - 0.05)
    const left = at(g, FX + 0.06, Y, DZ0, -PI / 2)
    swingLeaf(s, left, 'paw_l', 1.08, 2.64, frame, PI - 0.06, true)
    const right = at(g, FX + 0.06, Y, DZ1, PI / 2)
    swingLeaf(s, right, 'paw_r', 1.08, 2.64, frame, -(PI - 0.06), true)
    k.box(g, 0.25, 0.008, DZ1 - DZ0, pm.oakEdge, FX, Y + 0.004, (DZ0 + DZ1) / 2, false)
    e.shade.foot(FX - 0.08, fz0, FX - 0.08, fz1, Y + 0.01, 0.2, 0.25)
  }

  /* ---------- lighting and switches ---------- */
  for (const m of glows) display.glows.push(m)
  lamp(s, 14.0, Y + 2.5, -13.4, 8, 8, '#ffe8cc')
  lamp(s, 16.4, Y + 2.4, -12.9, 7, 6, '#ffe4c2')
  lamp(s, 15.2, Y + 2.5, -11.2, 5, 6, '#ffe8cc')
  lamp(s, 12.6, Y + 2.5, -15.0, 4, 5, '#ffe8cc')
  {
    const sw = new Group()
    sw.position.set(FX + 0.6, Y + 1.25, ZN + 0.012)
    sw.rotation.y = PI
    g.add(sw)
    const plate = switchPlate(k, sw, 'paw', ['switch', 'switch'], { plate: pm.oakEdge, rocker: pm.oakEdge, dark: pm.rubber, locator: lux.ledCool as MeshStandardMaterial }, [s.circuit, display])
    plate.traverse((o) => {
      if (o.name === 'switch_paw_0') o.userData.label = 'Shop lights'
      if (o.name === 'switch_paw_1') o.userData.label = 'Display lighting'
    })
    setCircuit(s.circuit, true)
    setCircuit(display, true)
  }
  return s
}
