import { CylinderGeometry, Mesh, Vector3 } from 'three'
import { cabinetDoor, door, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import { tube, type L1 } from './parts'
import { CHANGE_G, type CHANGE_L, SW, WT, XA } from './plan'
import { shower } from './spa'

/*
 * The spa's changing rooms (1-04 Ladies, 1-05 Gents), side by side off the spa corridor, each
 * 8.8 m deep from its door to the building's south wall, laid out from dry to wet:
 *
 *   by the door   towel shelves and a hamper, the vanity — seated, with hairdryers, for the
 *                 ladies; standing, with grooming kit, for the gents
 *   lockers       oak lockers on both side walls, two tiers, keypad locks; an upholstered bench
 *                 down the middle; a full-length mirror
 *   wet           glass rain showers and changing cubicles along the stone-lined outer wall, on
 *                 an anti-slip honed floor
 *
 * Lockers, cubicles and shower doors open; showers, taps and hairdryers run.
 */

const PI = Math.PI
type Room = typeof CHANGE_L

export function buildChanging(a: L1, r: Room, who: 'Ladies' | 'Gents') {
  const { h, f, p, g, x } = a
  const FL = a.fl
  const C = r.ceiling
  const key = who.toLowerCase()
  const z0 = r.z0 + WT / 2
  const z1 = r.z1 - WT / 2
  const xd = XA - WT / 2
  const xo = SW + 0.1
  const wet = -14.55 // the wet zone, from here to the outer wall
  const lk = { x0: -14.25, x1: -11.65 } // the lockers' run
  const nearZ = r === CHANGE_G ? z0 : z1 // the wall the door is next to
  const farZ = r === CHANGE_G ? z1 : z0
  const toward = (zz: number) => (zz === z0 ? 1 : -1) as 1 | -1

  /* --- the shell --- */
  floor(a, f.travertine, { x0: wet, x1: XA, z0: r.z0, z1: r.z1 })
  floor(a, p.greyMarbleHoned, { x0: SW, x1: wet, z0: r.z0, z1: r.z1 })
  h.span(g, f.bronze, wet - 0.01, wet + 0.01, FL, FL + 0.002, z0, z1)
  wallZ(a, f.plaster, XA, r.z0, r.z1, [[r.door.z0, r.door.z1, 2.35]])
  wallX(a, f.plaster, r.z0, SW, XA)
  if (r === CHANGE_G) wallX(a, f.plaster, r.z1, SW, XA)
  h.span(g, f.travertine, SW, xo, FL, FL + C, r.z0, r.z1)
  for (const zz of [z0, z1]) {
    const s = toward(zz)
    h.span(g, f.travertine, xo, wet, FL, FL + C, Math.min(zz, zz + s * 0.02), Math.max(zz, zz + s * 0.02))
    h.span(g, f.stone, wet, xd, FL, FL + 0.12, Math.min(zz, zz + s * 0.02), Math.max(zz, zz + s * 0.02))
  }
  door(a, g, { name: `spa_change_${key}`, label: `${who}' changing`, hinge: [XA, r === CHANGE_G ? r.door.z0 : r.door.z1], dir: [0, r === CHANGE_G ? 1 : -1], swing: [-1, 0], width: r.door.z1 - r.door.z0, height: 2.34, y: FL, leaf: p.oakLight, handle: f.brass, t: 0.05 })
  for (const zz of [r.door.z0 - 0.05, r.door.z1]) h.span(g, f.bronze, XA - WT / 2 - 0.015, XA + WT / 2 + 0.015, FL, FL + 2.4, zz, zz + 0.05)
  h.span(g, f.bronze, XA - WT / 2 - 0.015, XA + WT / 2 + 0.015, FL + 2.35, FL + 2.4, r.door.z0, r.door.z1)
  h.box(g, 0.008, 0.38, 0.26, who === 'Ladies' ? x.signLadies : x.signGents, XA + WT / 2 + 0.006, FL + 1.6, r === CHANGE_G ? r.door.z1 + 0.3 : r.door.z0 - 0.3)
  lightSwitch(a, xd - 0.03, r === CHANGE_G ? r.door.z1 + 0.22 : r.door.z0 - 0.22, FL + 1.2, -1, 0, 'Changing room lights')

  /* --- the ceiling: plaster at 2.95 m, a lit slot down the room, downlights --- */
  h.plate(g, rectPts(SW, XA, r.z0, r.z1), [], FL + C, f.soffit)
  const cz = (r.z0 + r.z1) / 2
  h.span(g, a.lit.led, xo + 0.3, xd - 0.3, FL + C - 0.012, FL + C - 0.004, cz - 0.04, cz + 0.04)
  for (const dx of [-9.6, -11.0, -12.9, -15.0, -16.6]) for (const dz of [z0 + 0.7, z1 - 0.7]) downlight(a, dx, dz, FL + C)

  /* --- by the door: towels and the hamper --- */
  const tw = { x0: -11.25, x1: -9.85 }
  const tz = farZ
  const ts = toward(tz)
  h.span(g, p.oakLight, tw.x0, tw.x1, FL, FL + 2.1, Math.min(tz, tz + ts * 0.02), Math.max(tz, tz + ts * 0.02))
  for (const yy of [0.1, 0.55, 1.0, 1.45, 1.9]) h.span(g, p.oakLight, tw.x0, tw.x1, FL + yy, FL + yy + 0.025, Math.min(tz, tz + ts * 0.42), Math.max(tz, tz + ts * 0.42))
  for (const xx of [tw.x0, (tw.x0 + tw.x1) / 2, tw.x1 - 0.02]) h.span(g, p.oakLight, xx, xx + 0.02, FL, FL + 2.1, Math.min(tz, tz + ts * 0.42), Math.max(tz, tz + ts * 0.42))
  for (const yy of [0.575, 1.025, 1.475])
    for (let i = 0; i < 8; i++) {
      const roll = h.cyl(g, 0.06, 0.06, 0.38, p.towel, tw.x0 + 0.1 + (i % 4) * 0.15 + (i >= 4 ? 0.62 : 0) - (i >= 4 ? 0.6 : 0) + (i >= 4 ? 0.0 : 0), FL + yy + 0.06 + (i % 2) * 0.0, tz + ts * 0.22, 14)
      roll.rotation.x = PI / 2
    }
  for (let i = 0; i < 4; i++) h.span(g, p.towelGrey, tw.x0 + 0.08, tw.x1 - 0.08, FL + 1.925 + i * 0.03, FL + 1.95 + i * 0.03, Math.min(tz + ts * 0.05, tz + ts * 0.38), Math.max(tz + ts * 0.05, tz + ts * 0.38))
  h.cyl(g, 0.22, 0.2, 0.42, x.rope, tw.x1 - 0.25, FL + 0.32, tz + ts * 0.22, 24)
  h.soft(g, 0.34, 0.08, 0.34, 0.04, p.towel, tw.x1 - 0.25, FL + 0.52, tz + ts * 0.22)
  info(a, { min: new Vector3(tw.x0, FL, Math.min(tz, tz + ts * 0.42)), max: new Vector3(tw.x1, FL + 2.1, Math.max(tz, tz + ts * 0.42)) }, { title: 'Towels', kind: `Spa · ${who}' changing`, body: 'Bath sheets, hand towels and robes, laundered in the hotel and rolled, on oak shelves by the door; used ones in the rattan hamper below.', specs: ['Bath sheets 100 × 180 cm', 'Robes S–XL'] }, `${key}_towels`)

  /* --- the vanity on the door-side wall --- */
  const V = { x0: -11.55, x1: -9.65 }
  const vz = nearZ
  const vs = toward(vz)
  const vzz = (o: number) => vz + vs * o
  const zr = (o0: number, o1: number): [number, number] => [Math.min(vzz(o0), vzz(o1)), Math.max(vzz(o0), vzz(o1))]
  const seated = who === 'Ladies'
  const top = seated ? 0.76 : 0.88
  h.span(g, f.stoneTop, V.x0, V.x1, FL + top - 0.04, FL + top, ...zr(0, 0.55))
  h.span(g, p.oakLight, V.x0, V.x1, FL + top - 0.18, FL + top - 0.04, ...zr(0, 0.52))
  h.span(g, a.lit.led, V.x0 + 0.04, V.x1 - 0.04, FL + top - 0.185, FL + top - 0.18, ...zr(0.45, 0.5))
  h.span(g, f.bronze, V.x0, V.x1, FL + top + 0.15, FL + top + 1.25, ...zr(0, 0.02))
  h.span(g, f.mirror, V.x0 + 0.03, V.x1 - 0.03, FL + top + 0.18, FL + top + 1.22, ...zr(0.02, 0.025))
  for (const [i, bx] of [[0, -10.15], [1, -11.05]] as [number, number][]) {
    if (!seated) {
      h.cyl(g, 0.2, 0.16, 0.13, p.pebbleLight, bx, FL + top + 0.065, vzz(0.3), 36)
      h.cyl(g, 0.18, 0.15, 0.002, p.greyMarbleHoned, bx, FL + top + 0.131, vzz(0.3), 32)
      const tap = toggle(g, `${key}_tap_${i}`, 'Tap', false, () => {})
      tap.position.set(bx, FL + top + 0.32, vzz(0.03))
      h.box(tap, 0.025, 0.022, 0.2, f.brass, 0, 0, vs * 0.1).userData.front = true
      const st = h.cyl(tap, 0.005, 0.006, 0.18, x.water, 0, -0.1, vs * 0.19, 8)
      st.visible = false
      tap.userData.toggle = (on: boolean) => (st.visible = on)
    }
    // A hairdryer in its holster on the wall; tap it to run.
    const hd = toggle(g, `${key}_dryer_${i}`, 'Hairdryer', false, () => {})
    hd.position.set(bx + (seated ? 0 : 0.32), FL + top + 0.08, vzz(0.08))
    h.span(hd, f.brass, -0.03, 0.03, 0.06, 0.16, Math.min(0, vs * 0.03), Math.max(0, vs * 0.03))
    const body = h.cyl(hd, 0.03, 0.026, 0.15, p.black, 0, 0.17, vs * 0.1, 14)
    body.rotation.x = PI / 2
    body.userData.front = true
    h.cyl(hd, 0.014, 0.012, 0.1, p.black, 0, 0.11, vs * 0.07, 10)
    const air = new Mesh(new CylinderGeometry(0.025, 0.07, 0.25, 12, 1, true), x.water)
    air.rotation.x = vs * (PI / 2)
    air.position.set(0, 0.17, vs * 0.3)
    air.visible = false
    hd.add(air)
    hd.userData.toggle = (on: boolean) => (air.visible = on)
    if (seated) {
      const st = h.at(bx, vzz(0.85), 0, FL)
      h.cyl(st, 0.2, 0.19, 0.1, f.boucle, 0, 0.47, 0, 24)
      for (let k = 0; k < 4; k++) tube(st, [Math.cos(k * PI / 2 + 0.78) * 0.15, 0, Math.sin(k * PI / 2 + 0.78) * 0.15], [Math.cos(k * PI / 2 + 0.78) * 0.1, 0.42, Math.sin(k * PI / 2 + 0.78) * 0.1], 0.012, f.brass, 8)
    }
    // The amenities: cotton, combs, lotion (ladies); razors, aftershave, combs (gents).
    for (let k = 0; k < 3; k++) h.cyl(g, 0.025, 0.025, 0.12 + (k % 2) * 0.04, k === 1 ? p.amberGlass : p.white, bx - 0.22 + k * 0.07, FL + top + 0.07, vzz(0.12), 12)
  }
  if (seated) {
    // A basin at the vanity's end for the ladies, by the door.
    h.span(g, f.stoneTop, -9.6, -8.9, FL + 0.84, FL + 0.88, ...zr(0, 0.5))
    h.span(g, p.oakLight, -9.6, -8.9, FL + 0.66, FL + 0.84, ...zr(0, 0.48))
    h.cyl(g, 0.17, 0.14, 0.12, p.pebbleLight, -9.25, FL + 0.94, vzz(0.28), 36)
    h.cyl(g, 0.155, 0.13, 0.002, p.greyMarbleHoned, -9.25, FL + 1.001, vzz(0.28), 32)
    const tap = toggle(g, `${key}_tap_0`, 'Tap', false, () => {})
    tap.position.set(-9.25, FL + 1.2, vzz(0.03))
    h.box(tap, 0.025, 0.022, 0.2, f.brass, 0, 0, vs * 0.1).userData.front = true
    const st = h.cyl(tap, 0.005, 0.006, 0.18, x.water, 0, -0.1, vs * 0.19, 8)
    st.visible = false
    tap.userData.toggle = (on: boolean) => (st.visible = on)
  }
  info(a, { min: new Vector3(V.x0, FL, zr(0, 0.6)[0]), max: new Vector3(V.x1, FL + top + 1.3, zr(0, 0.6)[1]) }, {
    title: seated ? 'Dressing vanity' : 'Grooming vanity', kind: `Spa · ${who}' changing`,
    body: seated
      ? 'A seated dressing vanity in limestone and oak under a full-width mirror, two bouclé stools, wall-holstered hairdryers (tap to run), cotton, combs, hair ties, body lotion; a basin by the door.'
      : 'A standing vanity in limestone and oak, two basins with brass spouts (tap them), wall-holstered hairdryers, razors, shaving foam, aftershave and combs.',
    specs: ['Hairdryers 1,800 W', 'Mirror with demister'],
  }, `${key}_vanity`)

  /* --- the lockers, both walls, two tiers; the bench between --- */
  const cols = 5
  const cw = (lk.x1 - lk.x0) / cols
  let num = 1
  for (const zz of [z0, z1]) {
    const s = toward(zz)
    const zd = zz + s * 0.56
    h.span(g, p.oakLight, lk.x0, lk.x1, FL, FL + 0.1, Math.min(zz, zd), Math.max(zz, zd))
    h.span(g, p.black, lk.x0 + 0.02, lk.x1 - 0.02, FL, FL + 0.08, Math.min(zz, zd - s * 0.04), Math.max(zz, zd - s * 0.04))
    h.span(g, p.oakLight, lk.x0, lk.x1, FL + 2.0, FL + 2.04, Math.min(zz, zd), Math.max(zz, zd))
    h.span(g, f.stoneTop, lk.x0 - 0.01, lk.x1 + 0.01, FL + 2.04, FL + 2.06, Math.min(zz, zd + s * 0.01), Math.max(zz, zd + s * 0.01))
    for (let c = 0; c <= cols; c++) h.span(g, p.oakLight, lk.x0 + c * cw - 0.009, lk.x0 + c * cw + 0.009, FL + 0.1, FL + 2.0, Math.min(zz, zd), Math.max(zz, zd))
    for (let c = 0; c < cols; c++)
      for (let t = 0; t < 2; t++) {
        const y = 0.105 + t * 0.95
        h.span(g, p.white, lk.x0 + c * cw + 0.01, lk.x0 + (c + 1) * cw - 0.01, FL + y - 0.01, FL + y, Math.min(zz, zd), Math.max(zz, zd))
        if ((c + t) % 3 === 1) h.soft(g, 0.3, 0.12, 0.3, 0.05, p.towelGrey, lk.x0 + (c + 0.5) * cw, FL + y + 0.07, zz + s * 0.28)
        const d = cabinetDoor(a, g, `${key}_locker_${num}`, `Locker ${num}`, [lk.x0 + c * cw + 0.006, FL + y + 0.005, zd + s * 0.01], [1, 0], [0, s], cw - 0.012, 0.93, p.oakLight)
        h.box(d, 0.05, 0.07, 0.006, p.black, cw - 0.08, 0.55, s * 0.012 * (d.userData.openAngle > 0 ? -1 : 1))
        h.box(d, 0.06, 0.03, 0.002, x.plate(String(num), ''), cw / 2, 0.85, s * 0.012 * (d.userData.openAngle > 0 ? -1 : 1))
        num++
      }
  }
  info(a, { min: new Vector3(lk.x0, FL, z0), max: new Vector3(lk.x1, FL + 2.06, z0 + 0.6) }, { title: 'Lockers', kind: `Spa · ${who}' changing`, body: 'Oak lockers in two tiers, ten on each side, each with a keypad lock set by the guest, a hanger, a shelf, a robe and slippers, and a light that comes on with the door. Tap one to open it.', specs: [`${num - 1} lockers`, 'Keypad locks, 4-digit code', 'Ventilated'] }, `${key}_lockers`)
  // The bench down the middle: teak slats on a limestone plinth, a cushion along it.
  const bz = (r.z0 + r.z1) / 2
  h.span(g, f.stone, lk.x0 + 0.25, lk.x1 - 0.25, FL, FL + 0.38, bz - 0.18, bz + 0.18)
  for (let i = 0; i < 6; i++) h.span(g, a.x.teak, lk.x0 + 0.2, lk.x1 - 0.2, FL + 0.38, FL + 0.43, bz - 0.22 + i * 0.075, bz - 0.17 + i * 0.075)
  h.soft(g, lk.x1 - lk.x0 - 0.6, 0.05, 0.4, 0.02, f.linen, (lk.x0 + lk.x1) / 2, FL + 0.455, bz)
  info(a, { min: new Vector3(lk.x0 + 0.2, FL, bz - 0.25), max: new Vector3(lk.x1 - 0.2, FL + 0.5, bz + 0.25) }, { title: 'Changing bench', kind: `Spa · ${who}' changing`, body: 'Teak slats on a limestone plinth down the middle of the lockers, a linen cushion along it.', specs: ['2.2 m'] }, `${key}_bench`)
  // A full-length mirror at the lockers' end, on the far wall.
  h.span(g, f.bronze, lk.x1 + 0.12, lk.x1 + 0.82, FL + 0.15, FL + 2.0, Math.min(farZ, farZ + toward(farZ) * 0.02), Math.max(farZ, farZ + toward(farZ) * 0.02))
  h.span(g, f.mirror, lk.x1 + 0.15, lk.x1 + 0.79, FL + 0.18, FL + 1.97, Math.min(farZ, farZ + toward(farZ) * 0.025), Math.max(farZ, farZ + toward(farZ) * 0.025))

  /* --- the wet zone: showers and cubicles on the outer wall --- */
  const depth = 1.15
  const sx0 = xo + 0.02
  const sx1 = sx0 + depth
  const unitsSpec: ('shower' | 'cubicle')[] = who === 'Ladies' ? ['shower', 'shower', 'cubicle', 'cubicle', 'shower'] : ['shower', 'shower', 'shower', 'cubicle']
  const uw = (z1 - z0) / unitsSpec.length
  unitsSpec.forEach((kind, i) => {
    const a0 = z0 + i * uw
    const a1 = a0 + uw
    // Stone fins between the units.
    if (i > 0) h.span(g, f.travertine, sx0, sx1, FL, FL + 2.3, a0 - 0.03, a0 + 0.03)
    if (kind === 'shower') shower(a, `${key}_shower_${i}`, sx0, sx1, a0 + 0.03, a1 - 0.03, 'x+', C)
    else {
      // A changing cubicle: an oak door, a bench, hooks, a mirror.
      h.span(g, p.oakLight, sx1 - 0.03, sx1, FL + 0.1, FL + 2.3, a0 + 0.03, a0 + 0.1)
      h.span(g, p.oakLight, sx1 - 0.03, sx1, FL + 0.1, FL + 2.3, a1 - 0.1, a1 - 0.03)
      h.span(g, p.oakLight, sx1 - 0.03, sx1, FL + 2.0, FL + 2.3, a0 + 0.1, a1 - 0.1)
      door(a, g, { name: `${key}_cubicle_${i}`, label: 'Changing cubicle', hinge: [sx1 - 0.015, a0 + 0.1], dir: [0, 1], swing: [1, 0], width: uw - 0.26, height: 1.88, y: FL + 0.11, leaf: p.oakLight, handle: f.brass, t: 0.03 })
      h.span(g, a.x.teak, sx0 + 0.02, sx0 + 0.42, FL + 0.44, FL + 0.48, a0 + 0.08, a1 - 0.08)
      h.span(g, f.stone, sx0 + 0.02, sx0 + 0.4, FL, FL + 0.44, a0 + 0.1, a1 - 0.1)
      for (const hz of [a0 + 0.3, a1 - 0.3]) h.cyl(g, 0.012, 0.012, 0.06, f.brass, sx0 + 0.03, FL + 1.75, hz, 8).rotation.z = PI / 2
      h.span(g, f.mirror, sx0 + 0.005, sx0 + 0.01, FL + 0.9, FL + 1.9, a0 + 0.2, a1 - 0.2)
      info(a, { min: new Vector3(sx0, FL, a0), max: new Vector3(sx1, FL + 2.3, a1) }, { title: 'Changing cubicle', kind: `Spa · ${who}' changing`, body: 'A private cubicle to change in: a teak bench on stone, robe hooks, a mirror, an oak door that locks.', specs: [`${uw.toFixed(2)} × ${depth.toFixed(2)} m`] }, `${key}_cubicle_${i}`)
    }
  })
  // Robe hooks along the wet zone's side wall, and a teak duckboard before the showers.
  for (let i = 0; i < 4; i++) {
    const hx = wet + 0.25 - i * 0.3
    h.cyl(g, 0.012, 0.012, 0.06, f.brass, hx, FL + 1.75, z0 + 0.05, 8).rotation.x = PI / 2
    if (i % 2 === 0) h.soft(g, 0.3, 0.8, 0.12, 0.06, p.terry, hx, FL + 1.33, z0 + 0.1)
  }
  for (let i = 0; i < 9; i++) h.span(g, a.x.teak, sx1 + 0.15 + i * 0.09, sx1 + 0.2 + i * 0.09, FL, FL + 0.025, z0 + 0.3, z1 - 0.3)

  lamp(a, -10.5, FL + 2.5, cz, 3.2, 6.0, '#ffe3c0')
  lamp(a, -13.0, FL + 2.5, cz, 3.0, 6.0, '#ffe3c0')
  lamp(a, -16.0, FL + 2.5, cz, 2.8, 5.5, '#ffe3c0')
}
