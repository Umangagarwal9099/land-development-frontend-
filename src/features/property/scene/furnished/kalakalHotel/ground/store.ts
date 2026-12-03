import { Group, Vector3, type Material } from 'three'
import { chairStack, chiavari, trestle } from './furniture'
import { cabinetDoor, info, lamp, type Area } from './interact'
import { FL, STORE, WT } from './plan'

/*
 * The banquet furniture and equipment store, the L of rooms off the service corridor behind the
 * hall. Everything the hall changes between events lives here, each kind in its own place so a
 * team can turn the room round overnight:
 *
 *   by the doors     chairs nested ten high on their dollies; round table tops on edge in their
 *                    trolleys; trestle tables folded on a cart
 *   along the wall   heavy-duty racks of catering equipment (chafing dishes, beverage urns,
 *                    candelabra, vases) and the linen cupboards, their doors opening on folded
 *                    cloths and napkins
 *   in the far bay   stage deck platforms stacked on their trolley, the lectern, backdrop frames,
 *                    rolled carpet runners, and the hot-box trolleys
 *
 * Every group can be tapped to say what it is and how many; the cupboards and hot boxes open.
 */

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

function dolly(a: Area, x: number, z: number) {
  const { h, x: m } = a
  h.span(a.g, m.steelDark, x - 0.3, x + 0.3, FL + 0.08, FL + 0.11, z - 0.3, z + 0.3)
  for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) h.sphere(a.g, 0.04, m.rubber, x + dx, FL + 0.04, z + dz)
}

export function buildStore(a: Area) {
  const { h, f, x, g } = a
  const S = STORE
  const bx0 = S.b.x0 + WT / 2 + 0.05
  const bz0 = S.b.z0 + WT / 2
  const bz1 = S.b.z1 - WT / 2

  /* --- chairs: nine stacks of ten on their dollies, in a row along the far wall --- */
  for (let i = 0; i < 9; i++) {
    const cx = bx0 + 0.45 + i * 0.75
    dolly(a, cx, bz0 + 0.45)
    chairStack(a, g, cx, FL + 0.11, bz0 + 0.45, Math.PI, 10)
  }
  info(a, { min: V(bx0, FL, bz0), max: V(bx0 + 7.0, FL + 2.0, bz0 + 0.9) }, { title: 'Chiavari chairs', kind: 'Banquet furniture · Seating', body: 'Gilt beech chiavari chairs with ivory cushions, nested ten high on their dollies: the hall\'s full complement for a banquet of 220, with spares.', specs: ['90 in the store, 180 in the hall', 'Stack 10 high on a dolly', 'Cushions washable, in ivory and champagne'], inspect: () => {
    const g2 = new Group()
    chiavari(a, g2, 0, 0, 0, 0, true)
    return g2
  } }, 'chairs')

  /* --- round table tops on edge in their trolleys; trestles folded on a cart --- */
  for (let t = 0; t < 2; t++) {
    const tx = bx0 + 0.6 + t * 1.6
    const tz = bz1 - 0.55
    h.span(g, x.steelDark, tx - 0.55, tx + 0.55, FL + 0.08, FL + 0.12, tz - 0.4, tz + 0.4)
    for (const [dx, dz] of [[-0.5, -0.35], [0.5, -0.35], [-0.5, 0.35], [0.5, 0.35]]) h.sphere(g, 0.05, x.rubber, tx + dx, FL + 0.05, tz + dz)
    for (let i = 0; i < 6; i++) {
      const top = h.cyl(g, 0.9, 0.9, 0.035, f.walnut, tx, FL + 1.02, tz - 0.25 + i * 0.1, 48)
      top.rotation.x = Math.PI / 2
    }
    for (const dx of [-0.52, 0.52]) h.span(g, x.steelDark, tx + dx - 0.02, tx + dx + 0.02, FL + 0.12, FL + 1.0, tz - 0.35, tz + 0.35)
  }
  info(a, { min: V(bx0, FL, bz1 - 1.0), max: V(bx0 + 3.0, FL + 1.95, bz1) }, { title: 'Round banquet tables', kind: 'Banquet furniture · Tables', body: 'Spare 1.8 m round tops, seating ten, on edge in their trolleys; their folding legs ride in the trolley\'s base. The hall sets out up to 22 of them.', specs: ['1.8 m, seats 10', '12 spares on 2 trolleys'] }, 'rounds')
  const cart = new Group()
  g.add(cart)
  h.span(cart, x.steelDark, bx0 + 3.6, bx0 + 5.6, FL + 0.08, FL + 0.12, bz1 - 0.75, bz1 - 0.25)
  for (let i = 0; i < 6; i++) trestle(a, cart, bx0 + 4.6, FL + 0.12, bz1 - 0.65 + i * 0.07, 0)
  info(a, cart, { title: 'Trestle tables', kind: 'Banquet furniture · Tables', body: 'Folding 1.8 × 0.75 m trestles for registration desks, buffets and classroom layouts, dressed with fitted skirting in the hall.', specs: ['14 in the store', 'Folding steel legs'] }, 'trestles')

  /* --- linen cupboards along the store's north wall, doors opening on folded cloths --- */
  // Clear of the doors' swing.
  const lx1 = S.b.x1 - WT / 2 - 1.1
  const cx0 = lx1 - 2.4
  const cz = bz1 - 0.3
  h.span(g, f.walnut, cx0, lx1, FL, FL + 2.2, cz - 0.3, cz + 0.28)
  for (let i = 1; i < 5; i++) {
    const sy = FL + i * 0.42
    h.span(g, x.whiteSheet, cx0 + 0.03, lx1 - 0.03, sy, sy + 0.02, cz - 0.27, cz + 0.25)
    for (let j = 0; j < 8; j++) h.span(g, j % 3 === 2 ? x.ivory : x.linenCloth, cx0 + 0.08 + j * 0.29, cx0 + 0.32 + j * 0.29, sy + 0.02, sy + 0.2 + (j % 2) * 0.06, cz - 0.24, cz + 0.2)
  }
  for (let i = 0; i < 4; i++) cabinetDoor(a, g, `linen_${i}`, 'Linen cupboard', [cx0 + i * 0.6 + (i % 2 ? 0.6 : 0), FL + 0.04, cz - 0.305], i % 2 ? [-1, 0] : [1, 0], [0, -1], 0.59, 2.1, f.walnut)
  info(a, { min: V(cx0, FL, cz - 0.35), max: V(lx1, FL + 2.2, cz + 0.3) }, { title: 'Linen cupboards', kind: 'Banquet equipment · Linen', body: 'Floor-length white damask cloths for the rounds, champagne overlays and chair sashes, napkins folded in dozens, and fitted skirting for the trestles: laundered, pressed and stacked by event.', specs: ['300 cloths, 2,500 napkins', 'Ivory and champagne overlays'] }, 'linen')

  /* --- the far bay: catering racks, stage decks, the lectern, frames, carpet, hot boxes --- */
  const ax0 = S.a.x0 + WT / 2
  const ax1 = S.a.x1 - WT / 2
  const az0 = S.a.z0 + WT / 2
  // A heavy-duty rack along the bay's west wall: chafing dishes, urns, candelabra, vases.
  const rack = new Group()
  g.add(rack)
  for (const rz of [az0 + 0.1, az0 + 2.9]) for (const rx of [ax0 + 0.05, ax0 + 0.65]) h.span(rack, x.galvanised, rx, rx + 0.04, FL, FL + 2.2, rz, rz + 0.04)
  for (let i = 0; i < 4; i++) {
    const sy = FL + 0.2 + i * 0.55
    h.span(rack, x.galvanised, ax0 + 0.05, ax0 + 0.69, sy, sy + 0.03, az0 + 0.1, az0 + 2.94)
    for (let j = 0; j < 5; j++) {
      const z = az0 + 0.4 + j * 0.55
      if (i === 0) h.span(rack, x.steel, ax0 + 0.12, ax0 + 0.62, sy + 0.03, sy + 0.25, z - 0.2, z + 0.2)
      else if (i === 1) {
        h.cyl(rack, 0.14, 0.16, 0.42, x.steel, ax0 + 0.37, sy + 0.24, z, 20)
        h.cyl(rack, 0.03, 0.03, 0.05, x.steelDark, ax0 + 0.37, sy + 0.47, z, 10)
      } else if (i === 2) {
        h.cyl(rack, 0.08, 0.1, 0.03, x.gilt, ax0 + 0.37, sy + 0.045, z, 16)
        h.cyl(rack, 0.012, 0.012, 0.42, x.gilt, ax0 + 0.37, sy + 0.24, z, 8)
        for (const s of [-1, 1]) h.cyl(rack, 0.008, 0.008, 0.2, x.gilt, ax0 + 0.37, sy + 0.38, z + s * 0.08, 6).rotation.x = s * 0.7
      } else h.cyl(rack, 0.08, 0.06, 0.32, f.clearGlass, ax0 + 0.37, sy + 0.19, z, 16)
    }
  }
  info(a, rack, { title: 'Catering equipment rack', kind: 'Banquet equipment · Catering', body: 'Roll-top chafing dishes for the buffet line, stainless beverage urns, gilt candelabra and the glass cylinder vases for the table centrepieces.', specs: ['24 chafing dishes', '10 beverage urns', '40 candelabra, 60 vases'] }, 'rack')
  // Stage deck platforms stacked on their trolley.
  const decks = new Group()
  g.add(decks)
  for (let i = 0; i < 8; i++) {
    const y = FL + 0.12 + i * 0.1
    h.span(decks, f.walnut, ax0 + 1.0, ax0 + 3.0, y, y + 0.02, az0 + 0.3, az0 + 1.3)
    h.span(decks, x.stageCarpet, ax0 + 1.0, ax0 + 3.0, y + 0.02, y + 0.03, az0 + 0.3, az0 + 1.3)
    h.span(decks, x.galvanised, ax0 + 1.0, ax0 + 3.0, y + 0.03, y + 0.1, az0 + 0.3, az0 + 0.34)
  }
  h.span(decks, x.steelDark, ax0 + 0.95, ax0 + 3.05, FL + 0.06, FL + 0.12, az0 + 0.25, az0 + 1.35)
  info(a, decks, { title: 'Stage deck platforms', kind: 'Banquet equipment · Staging', body: 'Carpeted 2 × 1 m stage decks with adjustable legs (200–800 mm), for a second stage, a catwalk, or a raised head table.', specs: ['16 decks on 2 trolleys', 'Legs for 200, 400, 600 and 800 mm'] }, 'decks')
  // The lectern, standing ready.
  const lectern = new Group()
  lectern.position.set(ax1 - 0.9, FL, az0 + 3.3)
  g.add(lectern)
  h.box(lectern, 0.6, 1.05, 0.45, f.walnut, 0, 0.525, 0)
  h.box(lectern, 0.66, 0.04, 0.52, f.stoneTop, 0, 1.08, -0.02).rotation.x = 0.25
  h.box(lectern, 0.36, 0.1, 0.006, x.plate('TERRANOVA'), 0, 0.8, 0.228)
  info(a, lectern, { title: 'Lectern', kind: 'Banquet equipment · Staging', body: 'A walnut lectern with a dark stone reading slope, a gooseneck microphone point and a reading light, carrying the hotel\'s name.', specs: ['Built-in microphone and reading light'] }, 'lectern')
  // Backdrop frames and rolled carpet runners against the bay's south wall.
  for (let i = 0; i < 3; i++) h.span(g, x.galvanised, ax1 - 0.3 - i * 0.08, ax1 - 0.26 - i * 0.08, FL, FL + 2.6, az0 + 0.3, az0 + 2.5)
  for (let i = 0; i < 4; i++) h.cyl(g, 0.16, 0.16, 2.0, [x.stageCarpet, f.rugLounge, x.stageCarpet, x.ivory][i] as Material, ax0 + 2.05, FL + 0.17 + Math.floor(i / 2) * 0.32, az0 + 3.75 + (i % 2) * 0.34, 20).rotation.z = Math.PI / 2
  info(a, { min: V(ax1 - 0.5, FL, az0 + 0.3), max: V(ax1, FL + 2.6, az0 + 2.5) }, { title: 'Backdrop frames & carpet runners', kind: 'Banquet equipment · Décor', body: 'Aluminium frames for stage backdrops and photo walls, and rolled carpet runners for aisles and entrances.', specs: ['3 frames, 6 × 3 m', '4 runners, 20 m each'] }, 'frames')
  // Two hot-box trolleys, their doors opening.
  for (let i = 0; i < 2; i++) {
    const hx = ax0 + 1.2 + i * 0.9
    const hz = az0 + 2.45
    h.span(g, x.steel, hx - 0.38, hx + 0.38, FL + 0.15, FL + 1.75, hz - 0.35, hz + 0.35)
    for (const dz of [-0.28, 0.28]) for (const dx of [-0.3, 0.3]) h.sphere(g, 0.06, x.rubber, hx + dx, FL + 0.07, hz + dz)
    cabinetDoor(a, g, `hotbox_${i}`, 'Hot box', [hx - 0.36, FL + 0.2, hz + 0.355], [1, 0], [0, 1], 0.72, 1.5, x.steel)
  }
  info(a, { min: V(ax0 + 0.8, FL, az0 + 2.05), max: V(ax0 + 2.5, FL + 1.8, az0 + 2.85) }, { title: 'Banquet hot boxes', kind: 'Banquet equipment · Holding', body: 'Insulated, heated trolleys that hold plated mains at 70 °C between the banquet kitchen and the hall, 96 plates each.', specs: ['96 plates each', '65–85 °C'] }, 'hotboxes')

  lamp(a, -13.0, FL + 2.5, -19.3, 3.0, 6.0, '#f4f6ff')
  lamp(a, -10.9, FL + 2.5, -23.8, 2.6, 5.0, '#f4f6ff')
}
