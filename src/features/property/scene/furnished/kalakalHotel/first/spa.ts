import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three'
import { cabinetDoor, door, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import { mover, tube, type L1, type Motion } from './parts'
import { SUITE, SUITES, SW, WT, XA } from './plan'

/*
 * The Spa Treatment Suites (1-T1…T3): three rooms of 8.8 × 4.5 m off the spa corridor, the
 * building's south wall closed in stone behind them (no one is massaged against glass). Each is
 * laid out as a suite in a destination spa is, in two halves:
 *
 *   by the door     a robe wardrobe and hooks, a glass rain shower, a stone vanity with its basin,
 *                   where the guest changes and showers before and after
 *   treatment       warm oak underfoot, a back-lit onyx wall, the tables, the therapists' stools,
 *                   a trolley of oils and hot stones, a cabinet of linen and products
 *
 * Suites 1 and 3 are couples' suites, two tables side by side with a curtain that draws between
 * them; Suite 2 is the signature suite, one table, a stone soaking bath and a daybed.
 *
 * Tables rise and lower, the curtain draws, the onyx wall and the candles light, the shower and
 * taps run, the wardrobe and cabinets open.
 */

const PI = Math.PI
type Suite = (typeof SUITES)[number]

/**
 * A glass shower against a wall: stone on its three solid sides, a fixed glass panel and a glass
 * door on its open side, a rain head and a hand shower that run when the valve is turned. The
 * enclosure spans x0…x1, z0…z1; its glass is on the side `open` faces ('x+' — the +x face — or 'z−').
 */
export function shower(a: L1, name: string, x0: number, x1: number, z0: number, z1: number, open: 'x+' | 'z+' | 'z-', ceil: number) {
  const { h, f, p, g, x } = a
  const FL = a.fl
  // The tray: honed stone with a linear drain, a step down of 15 mm.
  h.span(g, p.greyMarbleHoned, x0, x1, FL - 0.015, FL + 0.003, z0, z1)
  const cx = (x0 + x1) / 2
  const cz = (z0 + z1) / 2
  if (open === 'x+') h.span(g, x.chrome, x0 + 0.08, x0 + 0.12, FL + 0.004, FL + 0.006, z0 + 0.1, z1 - 0.1)
  else h.span(g, x.chrome, x0 + 0.1, x1 - 0.1, FL + 0.004, FL + 0.006, open === 'z+' ? z0 + 0.08 : z1 - 0.12, open === 'z+' ? z0 + 0.12 : z1 - 0.08)
  // The glass: a fixed panel and a door, on the open side, in a slim brass channel.
  if (open === 'x+') {
    const mid = z0 + (z1 - z0) * 0.45
    h.span(g, a.x.glassPartition, x1 - 0.01, x1, FL + 0.01, FL + 2.1, z0, mid)
    h.span(g, f.brass, x1 - 0.015, x1 + 0.005, FL + 2.1, FL + 2.12, z0, z1)
    door(a, g, { name: `${name}_glass`, label: 'Shower door', hinge: [x1 - 0.005, z1], dir: [0, -1], swing: [1, 0], width: z1 - mid - 0.01, height: 2.08, y: FL + 0.015, leaf: a.x.glassPartition, handle: f.brass, t: 0.01 })
  } else {
    const zz = open === 'z+' ? z1 : z0
    const s = open === 'z+' ? -1 : 1
    const mid = x0 + (x1 - x0) * 0.45
    h.span(g, a.x.glassPartition, x0, mid, FL + 0.01, FL + 2.1, Math.min(zz, zz + s * 0.01), Math.max(zz, zz + s * 0.01))
    h.span(g, f.brass, x0, x1, FL + 2.1, FL + 2.12, Math.min(zz, zz + s * 0.015), Math.max(zz, zz + s * 0.015))
    door(a, g, { name: `${name}_glass`, label: 'Shower door', hinge: [x1, zz + s * 0.005], dir: [-1, 0], swing: [0, -s], width: x1 - mid - 0.01, height: 2.08, y: FL + 0.015, leaf: a.x.glassPartition, handle: f.brass, t: 0.01 })
  }
  // The rain head in the ceiling and the valve and hand shower on the back wall.
  const back = open === 'x+' ? { x: x0 + 0.02, z: cz } : { x: cx, z: open === 'z+' ? z0 + 0.02 : z1 - 0.02 }
  h.span(g, f.brass, cx - 0.15, cx + 0.15, FL + ceil - 0.012, FL + ceil - 0.004, cz - 0.15, cz + 0.15)
  const valve = toggle(g, `${name}_valve`, 'Shower', false, () => {})
  valve.position.set(back.x, FL + 1.05, back.z)
  h.cyl(valve, 0.06, 0.06, 0.02, f.brass, 0, 0, 0, 24).rotation[open === 'x+' ? 'z' : 'x'] = PI / 2
  h.box(valve, open === 'x+' ? 0.06 : 0.1, 0.02, open === 'x+' ? 0.1 : 0.06, f.brass, open === 'x+' ? 0.04 : 0, 0, open === 'x+' ? 0 : -Math.sign(back.z - cz) * 0.04).userData.front = true
  tube(g, [back.x, FL + 1.25, back.z], [back.x, FL + 1.9, back.z], 0.012, f.brass, 8)
  h.cyl(g, 0.03, 0.025, 0.2, f.brass, back.x + (open === 'x+' ? 0.04 : 0), FL + 1.6, back.z + (open === 'x+' ? 0 : -Math.sign(back.z - cz) * 0.04), 10)
  const rain = new Mesh(new CylinderGeometry(0.13, 0.15, ceil - 0.02, 20, 1, true), x.water)
  rain.position.set(cx, FL + (ceil - 0.02) / 2, cz)
  rain.visible = false
  const rg = mover(`${name}_rain`) // kept out of the merge so it can show and hide
  rg.add(rain)
  g.add(rg)
  valve.userData.toggle = (on: boolean) => (rain.visible = on)
  // A niche with the products.
  for (let i = 0; i < 3; i++) h.cyl(g, 0.025, 0.025, 0.17 - i * 0.02, i === 2 ? p.amberGlass : p.white, back.x + (open === 'x+' ? 0.05 : -0.1 + i * 0.06), FL + 1.3 + 0.085, back.z + (open === 'x+' ? -0.25 + i * 0.06 : -Math.sign(back.z - cz) * 0.05), 12)
  info(a, { min: new Vector3(x0, FL, z0), max: new Vector3(x1, FL + 2.2, z1) }, { title: 'Rain shower', kind: 'Spa · Shower', body: 'A walk-in shower lined in stone behind frameless glass, a 300 mm rain head in the ceiling, a hand shower on a brass rail, a thermostatic valve (turn it to run the water) and the spa’s own shampoo, conditioner and body wash.', specs: ['Rain head 300 mm', 'Thermostatic, 38 °C preset', 'Anti-slip honed tray'],
    action: { label: 'Run the shower', run: () => {
      valve.userData.on = !valve.userData.on
      ;(valve.userData.toggle as (v: boolean) => void)(valve.userData.on as boolean)
      return valve.userData.on ? 'The rain head runs at 38 °C.' : 'The water is off.'
    } } }, `${name}_shower`)
}

/** A massage table, long axis along local x (the face cradle at +x), its top rising and lowering on its column. */
function table(a: L1, name: string, x: number, z: number, ry: number) {
  const { h, f, p, x: m } = a
  const g = h.at(x, z, ry, a.fl)
  // The base: an oak plinth and a column that the top rides on.
  h.span(g, p.oakLight, -0.75, 0.75, 0, 0.12, -0.26, 0.26)
  h.span(g, f.walnut, -0.7, 0.7, 0.12, 0.14, -0.22, 0.22)
  const top = mover(`${name}_top`)
  top.position.y = 0.66
  g.add(top)
  for (const s of [-0.45, 0.45]) h.span(top, p.aluminium, s - 0.06, s + 0.06, -0.52, -0.06, -0.08, 0.08)
  h.soft(top, 1.9, 0.09, 0.74, 0.04, p.tableVinyl, 0, 0, 0)
  h.span(top, p.oakLight, -0.94, 0.94, -0.08, -0.045, -0.36, 0.36)
  // The face cradle at its head, the bolster under the knees, a towel folded over.
  h.soft(top, 0.28, 0.07, 0.32, 0.04, p.tableVinyl, 1.09, -0.02, 0)
  h.span(top, p.black, 1.13, 1.17, -0.005, 0.01, -0.07, 0.07)
  const bol = h.cyl(top, 0.1, 0.1, 0.62, p.tableVinyl, -0.55, 0.14, 0, 20)
  bol.rotation.x = PI / 2
  h.soft(top, 1.5, 0.025, 0.78, 0.012, p.terry, -0.15, 0.055, 0)
  h.soft(top, 0.36, 0.06, 0.3, 0.02, p.towel, -0.78, 0.09, 0)
  for (let i = 0; i < 5; i++) h.bead(top, 0.012, p.petal, 0.6 + Math.cos(i * 1.3) * 0.08, 0.062, Math.sin(i * 1.3) * 0.1)
  // A foot pedal that raises and lowers the top.
  const pedal = toggle(g, `${name}_lift`, 'Table height', false, () => {})
  pedal.position.set(0.55, 0.04, 0.3)
  h.box(pedal, 0.12, 0.03, 0.08, m.steelDark, 0, 0, 0).userData.front = true
  let goal = 0.66
  const lift: Motion = {
    tick(dt) {
      const d = goal - top.position.y
      if (Math.abs(d) < 0.002) return (top.position.y = goal), false
      top.position.y += Math.sign(d) * Math.min(Math.abs(d), dt * 0.06)
      return true
    },
  }
  pedal.userData.toggle = (on: boolean) => {
    goal = on ? 0.82 : 0.66
    a.anim.run(lift)
  }
  info(a, { min: new Vector3(x - 1.25, a.fl, z - 0.45), max: new Vector3(x + 1.25, a.fl + 0.9, z + 0.45) }, {
    title: 'Treatment table', kind: 'Spa · Massage table',
    body: 'A heated electric treatment table in soft-touch vinyl on an oak plinth, its height set to the therapist with the foot pedal (tap it), a face cradle at the head, a bolster for the knees, warmed towels and a scatter of petals.',
    specs: ['1.9 × 0.74 m', 'Height 660–820 mm, electric', 'Heated top, 4 settings'],
  }, `${name}_table`)
}

/** A therapist's saddle stool on castors. */
function stool(a: L1, x: number, z: number) {
  const { h, p } = a
  const s = h.at(x, z, 0, a.fl)
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * PI * 2
    tube(s, [0, 0.06, 0], [Math.cos(t) * 0.25, 0.04, Math.sin(t) * 0.25], 0.012, p.aluminium, 8)
    h.sphere(s, 0.02, p.black, Math.cos(t) * 0.25, 0.02, Math.sin(t) * 0.25)
  }
  h.cyl(s, 0.022, 0.022, 0.48, p.aluminium, 0, 0.3, 0, 10)
  h.cyl(s, 0.2, 0.18, 0.08, p.tableVinyl, 0, 0.56, 0, 24)
}

/** The therapists' trolley: oak, three shelves, oils, a stone warmer, towels. */
function trolley(a: L1, x: number, z: number, ry: number) {
  const { h, f, p } = a
  const t = h.at(x, z, ry, a.fl)
  for (const yy of [0.12, 0.45, 0.8]) h.span(t, p.oakLight, -0.3, 0.3, yy, yy + 0.025, -0.22, 0.22)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    tube(t, [sx * 0.28, 0.06, sz * 0.2], [sx * 0.28, 0.85, sz * 0.2], 0.012, f.brass, 8)
    h.sphere(t, 0.025, p.black, sx * 0.28, 0.03, sz * 0.2)
  }
  for (let i = 0; i < 4; i++) {
    h.cyl(t, 0.03, 0.03, 0.12, p.amberGlass, -0.2 + i * 0.09, 0.885, -0.1, 14)
    h.cyl(t, 0.012, 0.012, 0.03, p.black, -0.2 + i * 0.09, 0.96, -0.1, 8)
  }
  h.cyl(t, 0.12, 0.11, 0.1, p.black, 0.12, 0.875, 0.08, 24)
  for (let i = 0; i < 7; i++) {
    const s = h.sphere(t, 0.035, p.pebble, 0.12 + Math.cos(i) * 0.06, 0.93, 0.08 + Math.sin(i) * 0.06)
    s.scale.y = 0.5
  }
  for (let i = 0; i < 3; i++) h.cyl(t, 0.05, 0.05, 0.36, p.towel, -0.1 + i * 0.11, 0.53, 0, 14).rotation.x = PI / 2
  h.cyl(t, 0.08, 0.06, 0.06, f.ceramicDark, 0.15, 0.17, 0, 18)
  info(a, t, { title: 'Treatment trolley', kind: 'Spa · Therapist’s trolley', body: 'An oak and brass trolley with the treatment’s oils (warmed), a basalt hot-stone warmer, rolled hot towels and a singing bowl.', specs: ['Signature oils: sandalwood, vetiver, coconut', 'Basalt stones at 52 °C'] }, 'trolley')
}

export function buildSuite(a: L1, s: Suite) {
  const { h, f, p, g, x } = a
  const FL = a.fl
  const C = SUITE.ceiling
  const z0 = s.z0 + WT / 2
  const z1 = s.z1 - WT / 2
  const xd = XA - WT / 2 // the door wall's inner face
  const xo = SW + 0.12 // the stone lining over the outer wall
  const cz = (s.z0 + s.z1) / 2
  const n = s.id.slice(-1)
  const D = { z0: s.z0 + 0.3, z1: s.z0 + 0.3 + SUITE.doorW }
  const split = -11.6 // where the treatment half begins

  /* --- the shell --- */
  floor(a, f.travertine, { x0: split, x1: XA, z0: s.z0, z1: s.z1 })
  floor(a, p.oakLight, { x0: SW, x1: split, z0: s.z0, z1: s.z1 })
  h.span(g, f.bronze, split - 0.01, split + 0.01, FL, FL + 0.002, z0, z1)
  wallZ(a, f.plaster, XA, s.z0, s.z1, [[D.z0, D.z1, 2.35]])
  wallX(a, f.plaster, s.z0, SW, XA)
  if (s === SUITES[SUITES.length - 1]) wallX(a, f.plaster, s.z1, SW, XA)
  // The outer wall lined in travertine, the back-lit onyx panel set into it.
  h.span(g, f.travertine, SW, xo, FL, FL + C, s.z0, s.z1)
  // Off, the onyx is just stone (its own map, barely lit); on, it is the lobby's back-lit onyx.
  const dim = new MeshStandardMaterial({ map: (f.onyx as MeshStandardMaterial).map, color: '#cdb79c', roughness: 0.3, envMapIntensity: 0.5 })
  const lit = mover(`${s.key}_mood`) // what the mood switch changes, kept out of the merge
  g.add(lit)
  const panel = h.span(lit, dim, xo - 0.01, xo + 0.02, FL + 0.35, FL + 2.55, cz - 1.3, cz + 1.3)
  for (const [zz0, zz1] of [[cz - 1.34, cz - 1.3], [cz + 1.3, cz + 1.34]]) h.span(g, f.bronze, xo, xo + 0.03, FL + 0.31, FL + 2.59, zz0, zz1)
  for (const yy of [0.31, 2.55]) h.span(g, f.bronze, xo, xo + 0.03, FL + yy, FL + yy + 0.04, cz - 1.34, cz + 1.34)
  // Oak battens on the side walls in the treatment half, warm plaster elsewhere, a stone skirting.
  for (const [zz, sg] of [[z0, 1], [z1, -1]] as [number, 1 | -1][]) {
    for (let xx = split - 0.15; xx > xo + 0.2; xx -= 0.16) h.span(g, p.oakLight, xx - 0.035, xx + 0.035, FL + 0.12, FL + C - 0.05, Math.min(zz, zz + sg * 0.05), Math.max(zz, zz + sg * 0.05))
    h.span(g, f.stone, xo, xd, FL, FL + 0.12, Math.min(zz, zz + sg * 0.02), Math.max(zz, zz + sg * 0.02))
  }
  // The door from the corridor: oak, solid, a name plate and a "treatment in progress" light.
  door(a, g, { name: `spa_${s.key}`, label: s.name, hinge: [XA, D.z1], dir: [0, -1], swing: [-1, 0], width: SUITE.doorW, height: 2.34, y: FL, leaf: p.oakLight, handle: f.brass, t: 0.05 })
  for (const zz of [D.z0 - 0.05, D.z1]) h.span(g, f.bronze, XA - WT / 2 - 0.015, XA + WT / 2 + 0.015, FL, FL + 2.4, zz, zz + 0.05)
  h.span(g, f.bronze, XA - WT / 2 - 0.015, XA + WT / 2 + 0.015, FL + 2.35, FL + 2.4, D.z0, D.z1)
  h.box(g, 0.006, 0.12, 0.42, x.plate(`SUITE ${n}`, s.kind === 'couple' ? 'Couples' : 'Signature'), XA + WT / 2 + 0.006, FL + 1.62, D.z1 + 0.42)
  const busy = h.box(lit, 0.006, 0.03, 0.12, x.iron, XA + WT / 2 + 0.006, FL + 1.85, D.z1 + 0.42)
  lightSwitch(a, xd - 0.03, D.z1 + 0.25, FL + 1.2, -1, 0, 'Suite lights')

  /* --- the ceiling: plaster, an oak-slatted cove over the treatment half --- */
  const cove = rectPts(xo + 0.5, split - 0.4, z0 + 0.45, z1 - 0.45)
  h.plate(g, rectPts(SW, XA, s.z0, s.z1), [cove], FL + C, f.soffit)
  h.ribbon(g, cove, FL + C - 0.005, FL + C + 0.18, f.soffit)
  h.plate(g, cove, [], FL + C + 0.18, p.feltSand)
  for (let xx = xo + 0.6; xx < split - 0.45; xx += 0.14) h.span(g, p.oakLight, xx, xx + 0.05, FL + C + 0.08, FL + C + 0.17, z0 + 0.48, z1 - 0.48)
  h.ribbon(g, rectPts(xo + 0.53, split - 0.43, z0 + 0.48, z1 - 0.48), FL + C + 0.02, FL + C + 0.035, a.lit.led)
  for (const [dx, dz] of [[-9.6, cz], [-10.9, z1 - 0.5], [-10.9, z0 + 0.6], [xo + 0.3, z0 + 0.3], [xo + 0.3, z1 - 0.3]] as [number, number][]) downlight(a, dx, dz, FL + C)

  /* --- by the door: robe hooks, a wardrobe, the shower, the vanity --- */
  // Robe hooks and slippers between the door and the wardrobe.
  for (let i = 0; i < 2; i++) {
    const hz = z0 + 0.03
    const hx = -9.2 - i * 0.4
    h.cyl(g, 0.012, 0.012, 0.07, f.brass, hx, FL + 1.75, hz + 0.035, 8).rotation.x = PI / 2
    h.soft(g, 0.32, 0.9, 0.12, 0.06, p.terry, hx, FL + 1.3, hz + 0.1)
    for (const sx of [-0.05, 0.05]) h.soft(g, 0.09, 0.03, 0.26, 0.02, p.terry, hx + sx, FL + 0.015, hz + 0.4)
  }
  // The wardrobe: oak, two doors, a robe and a safe inside.
  const W = { x0: -11.45, x1: -10.15, d: 0.58 }
  h.span(g, p.oakLight, W.x0, W.x1, FL, FL + 2.3, z0, z0 + 0.02)
  for (const xx of [W.x0, W.x1 - 0.02]) h.span(g, p.oakLight, xx, xx + 0.02, FL, FL + 2.3, z0, z0 + W.d)
  h.span(g, p.oakLight, W.x0, W.x1, FL + 2.28, FL + 2.3, z0, z0 + W.d)
  h.span(g, p.oakLight, W.x0, W.x1, FL, FL + 0.08, z0, z0 + W.d)
  tube(g, [W.x0 + 0.02, FL + 1.9, z0 + W.d / 2], [W.x1 - 0.02, FL + 1.9, z0 + W.d / 2], 0.012, f.brass, 8)
  h.soft(g, 0.36, 1.0, 0.14, 0.06, p.terry, W.x0 + 0.4, FL + 1.38, z0 + W.d / 2)
  h.span(g, p.black, W.x1 - 0.5, W.x1 - 0.1, FL + 0.1, FL + 0.4, z0 + 0.05, z0 + 0.45)
  h.box(g, 0.1, 0.05, 0.004, x.indicator, W.x1 - 0.3, FL + 0.34, z0 + 0.452)
  const half = (W.x1 - W.x0) / 2
  cabinetDoor(a, g, `${s.key}_ward_l`, 'Wardrobe', [W.x0, FL + 0.08, z0 + W.d + 0.01], [1, 0], [0, 1], half - 0.004, 2.2, p.oakLight)
  cabinetDoor(a, g, `${s.key}_ward_r`, 'Wardrobe', [W.x1, FL + 0.08, z0 + W.d + 0.01], [-1, 0], [0, 1], half - 0.004, 2.2, p.oakLight)
  info(a, { min: new Vector3(W.x0, FL, z0), max: new Vector3(W.x1, FL + 2.3, z0 + W.d) }, { title: 'Wardrobe', kind: 'Spa suite · Changing', body: 'An oak wardrobe with a robe, slippers and disposable underwear on its rail, and a safe for jewellery and phones.', specs: ['Waffle robe, sizes S–XL', 'Digital safe'] }, `${s.key}_wardrobe`)
  // The shower in the door-side corner of the far wall.
  shower(a, `${s.key}`, -10.25, xd, z1 - 1.15, z1, 'z-', C)
  h.span(g, f.stone, -10.25 - 0.08, -10.25, FL, FL + C, z1 - 1.15, z1)
  h.span(g, f.stone, -10.25, xd, FL, FL + C, z1 - 0.02, z1)
  // The vanity beside it: a stone slab on brass legs, a basin, a lit mirror, the amenities.
  const V = { x0: -11.5, x1: -10.45 }
  h.span(g, f.stoneTop, V.x0, V.x1, FL + 0.86, FL + 0.92, z1 - 0.52, z1)
  for (const vx of [V.x0 + 0.05, V.x1 - 0.05]) tube(g, [vx, FL, z1 - 0.45], [vx, FL + 0.86, z1 - 0.45], 0.012, f.brass, 8)
  h.span(g, p.oakLight, V.x0 + 0.04, V.x1 - 0.04, FL + 0.18, FL + 0.2, z1 - 0.45, z1)
  for (let i = 0; i < 3; i++) h.cyl(g, 0.045, 0.045, 0.3, p.towel, V.x0 + 0.2 + i * 0.11, FL + 0.245, z1 - 0.22, 14).rotation.z = PI / 2
  h.cyl(g, 0.2, 0.16, 0.12, p.pebbleLight, (V.x0 + V.x1) / 2, FL + 0.98, z1 - 0.27, 32)
  const tap = toggle(g, `${s.key}_tap`, 'Tap', false, () => {})
  tap.position.set((V.x0 + V.x1) / 2, FL + 1.2, z1 - 0.03)
  h.box(tap, 0.025, 0.022, 0.2, f.brass, 0, 0, -0.1).userData.front = true
  const stream = h.cyl(tap, 0.005, 0.006, 0.16, x.water, 0, -0.09, -0.19, 8)
  stream.visible = false
  tap.userData.toggle = (on: boolean) => (stream.visible = on)
  const mir = h.cyl(g, 0.34, 0.34, 0.012, f.mirror, (V.x0 + V.x1) / 2, FL + 1.65, z1 - 0.025, 40)
  mir.rotation.x = PI / 2
  const halo = h.cyl(g, 0.36, 0.36, 0.008, a.lit.led, (V.x0 + V.x1) / 2, FL + 1.65, z1 - 0.012, 40)
  halo.rotation.x = PI / 2
  for (let i = 0; i < 4; i++) h.cyl(g, 0.025, 0.025, 0.14 - (i % 2) * 0.03, i % 2 ? p.amberGlass : p.white, V.x0 + 0.12 + i * 0.06, FL + 0.99, z1 - 0.08, 12)
  info(a, { min: new Vector3(V.x0, FL, z1 - 0.55), max: new Vector3(V.x1, FL + 2.0, z1) }, { title: 'Vanity', kind: 'Spa suite · Vanity', body: 'A honed limestone slab on brass legs with a carved stone basin and a wall spout (tap it), a back-lit round mirror, rolled towels and the spa’s own amenities.', specs: ['Carved limestone basin'] }, `${s.key}_vanity`)

  /* --- the treatment half --- */
  const flames: Object3D[] = []
  const candle = (cx: number, y: number, cz_: number) => {
    h.cyl(g, 0.05, 0.05, 0.08, p.amberGlass, cx, y + 0.04, cz_, 16)
    h.cyl(g, 0.035, 0.035, 0.05, p.wax, cx, y + 0.03, cz_, 14)
    const fl = h.cyl(lit, 0.004, 0.008, 0.022, p.flame, cx, y + 0.07, cz_, 6)
    flames.push(fl)
  }
  // The onyx ledge under the panel, candles along it.
  h.span(g, f.stoneTop, xo, xo + 0.25, FL + 0.32, FL + 0.36, cz - 1.3, cz + 1.3)
  for (const dz of [-1.0, -0.6, 0.6, 1.0]) candle(xo + 0.13, FL + 0.36, cz + dz)
  if (s.kind === 'couple') {
    table(a, `${s.key}_a`, -14.4, cz - 0.85, 0)
    table(a, `${s.key}_b`, -14.4, cz + 0.85, 0)
    stool(a, -13.0, cz - 0.85)
    stool(a, -13.0, cz + 0.85)
    trolley(a, -16.6, z0 + 0.4, PI / 2)
    // The curtain between the tables, on a ceiling track: stacked at the glass end, drawn along.
    h.span(g, f.bronze, -16.9, -12.2, FL + C - 0.03, FL + C, cz - 0.015, cz + 0.015)
    const cg = new Group()
    cg.name = `drawer_hotel_${s.key}_curtain`
    cg.userData.label = 'Curtain'
    cg.userData.slide = [2.9, 0, 0]
    g.add(cg)
    h.drape(cg, cz, -16.85, -15.95, FL + 0.05, FL + C - 0.04, 6, 0.05, f.sheer)
  } else {
    table(a, `${s.key}_a`, -14.2, cz, 0)
    stool(a, -12.8, cz)
    trolley(a, -14.2, z0 + 0.35, 0)
    // The soaking bath: a carved stone tub in the corner by the onyx, a floor-standing spout.
    const B = { x: -16.35, z: z1 - 0.75 }
    const tub = h.at(B.x, B.z, 0, FL)
    h.soft(tub, 0.85, 0.58, 1.7, 0.3, p.pebbleLight, 0, 0.29, 0)
    h.soft(tub, 0.68, 0.05, 1.52, 0.25, x.water, 0, 0.5, 0)
    const sp = toggle(g, `${s.key}_bath`, 'Bath filler', false, () => {})
    sp.position.set(B.x + 0.55, FL, B.z - 0.55)
    tube(sp, [0, 0, 0], [0, 0.95, 0], 0.018, f.brass, 10)
    tube(sp, [0, 0.95, 0], [-0.2, 0.95, 0.1], 0.016, f.brass, 10).userData.front = true
    const fill = new Mesh(new CylinderGeometry(0.008, 0.01, 0.42, 8), x.water)
    fill.position.set(-0.2, 0.74, 0.1)
    fill.visible = false
    sp.add(fill)
    sp.userData.toggle = (on: boolean) => (fill.visible = on)
    for (let i = 0; i < 12; i++) h.bead(tub, 0.018, p.petal, Math.cos(i * 2.1) * 0.25, 0.53, Math.sin(i * 1.7) * 0.6)
    h.soft(g, 0.4, 0.06, 0.3, 0.02, p.towel, B.x + 0.6, FL + 0.03, B.z + 0.3)
    info(a, { min: new Vector3(B.x - 0.45, FL, B.z - 0.85), max: new Vector3(B.x + 0.75, FL + 1.0, B.z + 0.85) }, { title: 'Soaking bath', kind: 'Signature suite · Bath', body: 'A tub carved from one block of limestone, filled from a floor-standing brass spout (tap it) for a milk-and-rose soak after the treatment.', specs: ['1.7 m, 310 L', 'Rose, milk and salts drawn for each guest'] }, `${s.key}_bath`)
    // The daybed under the battens on the near wall, for resting after.
    const db = h.at(-12.75, z0 + 0.45, 0, FL)
    h.span(db, p.oakLight, -0.95, 0.95, 0.06, 0.32, -0.38, 0.38)
    h.soft(db, 1.86, 0.14, 0.74, 0.05, f.linen, 0, 0.39, 0)
    h.soft(db, 0.5, 0.36, 0.14, 0.06, f.boucle, -0.75, 0.6, -0.08).rotation.z = 0.25
    h.soft(db, 1.2, 0.03, 0.6, 0.02, p.terry, 0.25, 0.475, 0.02)
    info(a, db, { title: 'Daybed', kind: 'Signature suite · Rest', body: 'A linen daybed on an oak frame, a cashmere throw and a bolster, where the guest rests with tea after the treatment.', specs: ['1.9 × 0.76 m'] }, `${s.key}_daybed`)
  }
  // A cabinet of linen and products on the far wall's other corner.
  const K = { x0: -16.95, x1: -15.75 }
  const kz = s.kind === 'couple' ? z1 : z0
  const sg = s.kind === 'couple' ? -1 : 1
  h.span(g, p.oakLight, K.x0, K.x1, FL, FL + 0.9, Math.min(kz, kz + sg * 0.48), Math.max(kz, kz + sg * 0.48))
  h.span(g, f.stoneTop, K.x0 - 0.01, K.x1 + 0.01, FL + 0.9, FL + 0.93, Math.min(kz, kz + sg * 0.5), Math.max(kz, kz + sg * 0.5))
  cabinetDoor(a, g, `${s.key}_cab_l`, 'Linen cabinet', [K.x0 + 0.01, FL + 0.08, kz + sg * 0.49], [1, 0], [0, sg], 0.58, 0.78, p.oakLight)
  cabinetDoor(a, g, `${s.key}_cab_r`, 'Linen cabinet', [K.x1 - 0.01, FL + 0.08, kz + sg * 0.49], [-1, 0], [0, sg], 0.58, 0.78, p.oakLight)
  for (let i = 0; i < 5; i++) h.cyl(g, 0.03, 0.03, 0.15 + (i % 2) * 0.04, i % 2 ? p.amberGlass : p.white, K.x0 + 0.15 + i * 0.2, FL + 1.0 + (i % 2) * 0.02, kz + sg * 0.25, 14)
  for (let i = 0; i < 3; i++) h.span(g, p.towel, K.x0 + 0.1, K.x0 + 0.4, FL + 0.93 + i * 0.05, FL + 0.97 + i * 0.05, Math.min(kz + sg * 0.1, kz + sg * 0.4), Math.max(kz + sg * 0.1, kz + sg * 0.4))
  candle(K.x1 - 0.15, FL + 0.93, kz + sg * 0.25)

  // The mood switch: the onyx wall and the candles light together; the door's light shows "in treatment".
  for (const fl of flames) fl.visible = false
  const mood = toggle(g, `${s.key}_mood`, 'Mood lighting', false, () => {})
  mood.position.set(xd - 0.02, FL + 1.2, D.z1 + 0.42)
  h.box(mood, 0.02, 0.1, 0.07, f.brass, 0, 0, 0).userData.front = true
  mood.userData.toggle = (on: boolean) => {
    panel.material = on ? f.onyx : dim
    for (const fl of flames) fl.visible = on
    busy.material = on ? x.indicatorRed : x.iron
  }
  info(a, { min: new Vector3(xo - 0.02, FL + 0.3, cz - 1.35), max: new Vector3(xo + 0.28, FL + 2.6, cz + 1.35) }, {
    title: 'Back-lit onyx wall', kind: 'Spa suite · Feature wall',
    body: 'A wall of honey onyx lit from behind, set into the travertine that closes the suite off from the outside, with candles on a stone ledge. The switch by the door brings it up with the candles, and lights “in treatment” outside.',
    specs: ['2.6 × 2.2 m honey onyx', 'Dimmable 2200 K behind'],
    action: { label: 'Set the mood', run: () => {
      mood.userData.on = !mood.userData.on
      ;(mood.userData.toggle as (v: boolean) => void)(mood.userData.on as boolean)
      return mood.userData.on ? 'The onyx glows, the candles are lit.' : 'Back to the room’s light.'
    } },
  }, `${s.key}_onyx`)

  lamp(a, -14.2, FL + 2.6, cz, 2.8, 6.0, '#ffd9a8')
  lamp(a, -10.2, FL + 2.5, cz, 2.6, 5.0, '#ffe3c0')
}
