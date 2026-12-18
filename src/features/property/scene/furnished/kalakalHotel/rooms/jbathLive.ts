import { Group, Mesh, PlaneGeometry, PointLight, Shape, ShapeGeometry, Vector2, Vector3, type Material, type Matrix4, type MeshStandardMaterial, type Object3D } from 'three'
import { circuit, switchPlate } from '../../kalakalD65/fixtures'
import type { Kit } from '../../kit'
import { mergeStatic } from '../../optimize'
import type { Lighting } from '../../shared'
import { Room } from './parts'
import type { DeluxeFinishes } from './finishes'
import { basinRing, DECK, downlightSpots, MIXER, nicheOf, sconceXs, SHOWER_B, showerPoints, tubGeom, vanityBasins, wallFrame, WATER_RING } from './jbath'
import type { JBathFinishes } from './jbathFinishes'
import type { JBathSpec } from './jbathPlan'

/*
 * What a guest operates in a jacuzzi bathroom, and what moves — built once per room (the static
 * fabric is merged with the room's template, see ./jbath.ts), on the viewer's own contract:
 *
 *   door_     the bathroom door (into the bathroom), the shower's glass door (outward), the WC lid
 *   drawer_   the vanity's drawers, a face cloth and an amenity kit in each
 *   switch_   the light switch by the door (lamp, downlights, LED washes, sconces, on one circuit);
 *             the whirlpool's touch panel — or the water itself — runs the jets: the surface boils,
 *             foam rises and the underwater light cycles; the shower's thermostat handle runs the
 *             rain head; each basin's taps run its spout
 *
 * The parts are few and merged per leaf, so a room adds a few dozen draw calls, and they animate
 * only while something runs.
 */

const PI = Math.PI
const NONE = /(?!)/
let ids = 0

export interface JBathLive {
  group: Group
  lamp: PointLight
  /** Advances the water; returns whether anything is running. */
  tick: (dt: number) => boolean
  /** Its own materials, which want the building's reflections as the template's do. */
  materials: MeshStandardMaterial[]
}

interface Opts {
  k: Kit
  lighting: Lighting
  x: JBathFinishes
  d: DeluxeFinishes
  s: JBathSpec
  /** Bath frame → the room's parent (the level's group). */
  frame: Matrix4
  zone: string
}

/** A switch group run by `toggle`; it starts off. */
function tog(p: Object3D, name: string, label: string, run: (on: boolean) => void) {
  const g = new Group()
  g.name = `switch_hotel_${name}_${ids++}`
  g.userData.label = label
  g.userData.on = false
  g.userData.toggle = run
  p.add(g)
  return g
}

/** Merges a moving part's pieces into a mesh a material, in its own frame. */
function bake(g: Group) {
  mergeStatic(g, NONE)
  return g
}

const noPick = (m: Mesh) => ((m.raycast = () => {}), m)

export function buildJBathLive(o: Opts): JBathLive {
  const { k, lighting, x, d, s } = o
  const classic = s.style === 'classic'
  const st = classic ? x.classic : x.taupe
  const tag = o.zone.replace(/^room_hotel_/, '')
  const g = new Group()
  g.name = `jbath_live_${tag}`
  g.applyMatrix4(o.frame)
  g.userData.spec = s
  const r = new Room(k, d, g)
  const H = s.H

  /* --- the circuit: one lamp, and the room's own copies of everything that glows --- */
  const c = circuit()
  const led = x.makeLed() as MeshStandardMaterial
  const shade = x.makeShade() as MeshStandardMaterial
  const disc = lighting.glow((x.downlight as MeshStandardMaterial).clone(), 0.3)
  c.glows.push(led, shade, disc)
  const lamp = new PointLight('#ffe4c2', 4.6, 3.8, 2)
  lamp.position.copy(new Vector3(...s.lamp).applyMatrix4(o.frame))
  lighting.light(lamp, 1)
  c.lights.push(lamp)

  const glow = new Group()
  g.add(glow)
  for (const [u, v] of downlightSpots(s)) r.cyl(glow, 0.042, 0.042, 0.004, disc, u, H - 0.019, v, 18)
  const t = s.tub
  const tg = tubGeom(s)
  const tf = wallFrame(glow, s, t.wall, tg.c)
  // The bulkhead's wash, at the top of its slot against the tub wall; the apron's lit toe.
  r.span(tf, led, -tg.L / 2 + 0.03, tg.L / 2 - 0.03, H - 0.072, H - 0.064, 0.17, 0.19)
  r.span(tf, led, -tg.L / 2 + 0.03, tg.L / 2 - 0.03, 0.058, 0.066, tg.D - 0.085, tg.D - 0.07)
  // The niche's strip.
  const n = nicheOf(s)
  r.span(glow, led, 0.025, SHOWER_B - 0.005, n.y1 - 0.008, n.y1 - 0.002, n.z0 + 0.02, n.z1 - 0.02)
  const v = s.vanity
  const L = v.a1 - v.a0
  const vf = wallFrame(glow, s, v.wall, (v.a0 + v.a1) / 2)
  if (classic) {
    // Drum shades on the sconces.
    for (const sx of sconceXs(s)) r.cyl(vf, 0.065, 0.08, 0.15, shade, sx, 1.76, 0.15, 24)
  } else {
    // The mirror's halo on the stone round it, and the lit toe under the floating case.
    const y0 = 1.0
    const y1 = Math.min(H - 0.32, 2.05)
    const hw = L / 2 - 0.04
    for (const [a0, a1, b0, b1] of [[-hw - 0.02, hw + 0.02, y1, y1 + 0.02], [-hw - 0.02, hw + 0.02, y0 - 0.02, y0], [-hw - 0.02, -hw, y0, y1], [hw, hw + 0.02, y0, y1]])
      r.span(vf, led, a0, a1, b0, b1, 0.021, 0.0225)
    r.span(vf, led, -L / 2 + 0.04, L / 2 - 0.04, 0.416, 0.42, 0.05, v.depth - 0.06)
  }
  bake(glow)

  /* --- the bathroom door: into the bathroom, hinged on its spec's side --- */
  const dz = s.door
  const zh = dz[dz.hinge]
  const zl = dz.hinge === 'z0' ? dz.z1 : dz.z0
  const sgn = zl > zh ? 1 : -1
  const dw = Math.abs(zl - zh) - 0.006
  const door = new Group()
  door.name = `door_hotel_${tag}_bath_${ids++}`
  door.userData.label = 'Bathroom door'
  door.position.set(s.X + 0.035, 0, zh + sgn * 0.003)
  door.rotation.y = -sgn * PI / 2
  // A positive turn carries the leaf's free end towards (−sin yaw, −cos yaw); it must go to −x.
  door.userData.openAngle = (Math.sin(door.rotation.y) > 0 ? 1 : -1) * (PI / 2 - 0.12)
  g.add(door)
  const leaf = new Group()
  door.add(leaf)
  const dh = dz.h - 0.01
  r.box(leaf, dw, dh, 0.045, classic ? st.cabinet : x.lacquer, dw / 2, dh / 2 + 0.005, 0)
  if (classic) {
    // Two raised-and-fielded panels each face, as the suite's own doors.
    for (const side of [-1, 1])
      for (const [y0, y1] of [[0.2, 0.95], [1.12, dh - 0.22]]) {
        const zz = side * 0.026
        for (const [a0, a1, b0, b1] of [[0.09, dw - 0.09, y0, y0 + 0.035], [0.09, dw - 0.09, y1 - 0.035, y1], [0.09, 0.125, y0, y1], [dw - 0.125, dw - 0.09, y0, y1]])
          r.box(leaf, a1 - a0, b1 - b0, 0.008, st.trim, (a0 + a1) / 2, (b0 + b1) / 2, zz)
      }
  } else {
    for (const side of [-1, 1]) r.box(leaf, dw - 0.16, 0.004, 0.004, x.gap, dw / 2, 1.05, side * 0.023)
  }
  for (const side of [-1, 1]) {
    r.box(leaf, 0.03, 0.16, 0.012, st.metal, dw - 0.08, 1.04, side * 0.028)
    const lever = r.box(leaf, 0.13, 0.02, 0.02, st.metal, dw - 0.14, 1.06, side * 0.055)
    r.box(leaf, 0.02, 0.02, 0.03, st.metal, dw - 0.08, 1.06, side * 0.04)
    if (side < 0) lever.userData.front = true
  }
  bake(leaf)

  /* --- the shower's glass door: outward, hinged on the wall at its end --- */
  const sh = s.shower
  const sp = showerPoints(s)
  const szh = sh.door === 'z0' ? sh.z0 + 0.003 : sh.z1 - 0.003
  const ssg = sh.door === 'z0' ? 1 : -1
  const sdw = sp.door - 0.006
  const sdoor = new Group()
  sdoor.name = `door_hotel_${tag}_shower_${ids++}`
  sdoor.userData.label = 'Shower door'
  sdoor.position.set(sh.x1, 0.014, szh)
  sdoor.rotation.y = -ssg * PI / 2
  sdoor.userData.openAngle = (Math.sin(sdoor.rotation.y) > 0 ? -1 : 1) * (PI / 2 - 0.25)
  g.add(sdoor)
  const glass = new Group()
  sdoor.add(glass)
  const gh = 2.03
  r.box(glass, sdw, gh, 0.01, x.screen, sdw / 2, gh / 2, 0)
  for (const [w, h, cx, cy] of [[0.003, gh, sdw - 0.0015, gh / 2], [sdw, 0.003, sdw / 2, gh - 0.0015], [sdw, 0.003, sdw / 2, 0.0015]]) r.box(glass, w, h, 0.0105, x.glassEdge, cx, cy, 0)
  for (const y of [0.3, 1.75]) r.box(glass, 0.07, 0.06, 0.03, st.metal, 0.035, y, 0)
  for (const side of [-1, 1]) {
    const bar = r.cyl(glass, 0.011, 0.011, 0.45, st.metal, sdw - 0.07, 1.05, side * 0.04, 12)
    if (side > 0) bar.userData.front = true
    for (const y of [0.85, 1.25]) r.box(glass, 0.016, 0.016, 0.03, st.metal, sdw - 0.07, y, side * 0.022)
  }
  bake(glass)

  /* --- the WC lid, lifting about its hinge --- */
  const wf = wallFrame(g, s, s.wc.wall, s.wc.a)
  const lid = new Group()
  lid.name = `door_hotel_${tag}_wclid_${ids++}`
  lid.userData.label = 'WC lid'
  lid.userData.axis = 'x'
  lid.userData.openAngle = -1.5
  lid.position.set(0, 0.43, 0.27)
  wf.add(lid)
  const lidIn = new Group()
  lid.add(lidIn)
  const lm = r.cyl(lidIn, 0.18, 0.175, 0.022, x.seat, 0, 0.0, 0.225, 32)
  lm.scale.z = 1.4
  for (const sx of [-0.08, 0.08]) r.cyl(lidIn, 0.014, 0.014, 0.03, st.metal, sx, -0.005, 0.0, 10).rotation.z = PI / 2
  bake(lidIn)

  /* --- the vanity's drawers --- */
  const basins = vanityBasins(s)
  const vl = wallFrame(g, s, v.wall, (v.a0 + v.a1) / 2)
  const TOP = 0.86
  basins.forEach((bx, i) => {
    const bw = (v.basins === 2 ? L / 2 : L) - (classic ? 0.1 : 0.04)
    const y0 = classic ? 0.62 : 0.445
    const y1 = classic ? 0.8 : 0.81
    const dr = new Group()
    dr.name = `drawer_hotel_${tag}_vanity_${ids++}`
    dr.userData.label = 'Vanity drawer'
    dr.userData.slide = [0, 0, 0.32]
    dr.position.set(bx, (y0 + y1) / 2, v.depth - 0.03)
    vl.add(dr)
    const body = new Group()
    dr.add(body)
    const hgt = y1 - y0
    r.box(body, bw, hgt, 0.018, st.cabinet, 0, 0, 0.009).userData.front = true
    r.box(body, bw - 0.04, 0.012, 0.36, st.trim, 0, -hgt / 2 + 0.02, -0.18)
    for (const sx of [-1, 1]) r.box(body, 0.012, hgt - 0.05, 0.36, st.trim, sx * (bw / 2 - 0.03), -0.01, -0.18)
    r.box(body, bw - 0.04, hgt - 0.05, 0.012, st.trim, 0, -0.01, -0.36)
    if (classic) for (const sx of [-0.16, 0.16]) r.bead(body, 0.014, st.metal, sx, 0, 0.026)
    else r.box(body, bw * 0.5, 0.012, 0.03, st.metal, 0, hgt / 2 - 0.006, 0.02)
    bake(body)
    // What a hotel puts in one: a folded face cloth, an amenity kit, a comb in its sleeve.
    const contents = new Group()
    contents.name = 'contents'
    contents.visible = false
    dr.add(contents)
    r.soft(contents, 0.2, 0.03, 0.2, 0.01, st.towel, -bw / 4, -hgt / 2 + 0.042, -0.17)
    r.box(contents, 0.16, 0.05, 0.1, x.bottle, bw / 4, -hgt / 2 + 0.051, -0.14)
    r.box(contents, 0.18, 0.012, 0.04, x.lacquer, bw / 4, -hgt / 2 + 0.032, -0.27)
    void i
  })

  /* --- running water --- */
  const water = x.makeWater()
  const foam = x.makeFoam()
  const streaks: Material[] = []
  const uw = (x.makeLed() as MeshStandardMaterial).clone()
  uw.emissive.set('#000000')
  const run = { jets: false, rain: false, taps: basins.map(() => false) }
  let clock = 0

  // The whirlpool: the water's surface (tapping it runs the jets, as the panel does), the foam on
  // it, and the underwater lights at the head end.
  const twf = wallFrame(g, s, t.wall, tg.c)
  const wr = basinRing(tg, WATER_RING)
  const shapeOf = (pts: [number, number][]) => new ShapeGeometry(new Shape(pts.map(([px, pz]) => new Vector2(px, -pz))), 24).rotateX(-PI / 2)
  const surface = new Mesh(shapeOf(wr.pts), water)
  surface.position.y = wr.y
  surface.renderOrder = 1
  const froth = noPick(new Mesh(shapeOf(wr.pts), foam))
  froth.position.y = wr.y + 0.004
  froth.renderOrder = 2
  froth.visible = false
  twf.add(froth)
  const lowRing = basinRing(tg, 5)
  const lzs = lowRing.pts.map((p) => p[1])
  const lzc = (Math.min(...lzs) + Math.max(...lzs)) / 2
  const lx0 = Math.min(...lowRing.pts.map((p) => p[0]))
  const lx1 = Math.max(...lowRing.pts.map((p) => p[0]))
  const ends = [tg.headMin ? lx0 : null, tg.headMax ? lx1 : null].filter((e): e is number => e !== null)
  for (const e of ends.length ? ends : [lx0]) {
    const u = r.cyl(twf, 0.028, 0.028, 0.006, uw, e + (e === lx0 ? 0.02 : -0.02), lowRing.y + 0.03, lzc, 18)
    u.rotation.z = PI / 2
  }
  const jets = tog(twf, `${tag}_jets`, 'Whirlpool jets', (on) => {
    run.jets = on
    froth.visible = on
    ;(water.normalScale as Vector2).setScalar(on ? 0.55 : 0.18)
    if (!on) uw.emissive.set('#000000')
  })
  jets.add(surface)
  // The touch panel, let into the deck by the wall at the head end.
  const px = tg.headMin && !tg.headMax ? tg.bx0 + 0.25 : tg.headMax && !tg.headMin ? tg.bx1 - 0.25 : tg.bx0 + 0.3
  const panel = r.box(jets, 0.18, 0.006, 0.05, x.panel, px, DECK + 0.003, 0.07)
  panel.userData.front = true

  // The shower: the thermostat's flow handle runs the rain head.
  const rainMat = x.makeStreaks()
  streaks.push(rainMat)
  const rain = new Group()
  rain.visible = false
  g.add(rain)
  const [ru, rz] = sp.rain
  for (const a of [0, PI / 2, PI / 4, -PI / 4]) {
    const p = noPick(new Mesh(new PlaneGeometry(0.27, H - 0.08), rainMat))
    p.position.set(ru, (H - 0.08) / 2, rz)
    p.rotation.y = a
    p.renderOrder = 3
    rain.add(p)
  }
  const handle = tog(g, `${tag}_shower`, 'Rain shower', (on) => {
    run.rain = on
    rain.visible = on
  })
  handle.position.set(SHOWER_B + 0.05, 1.05, sp.tz + 0.035)
  r.cyl(handle, 0.02, 0.02, 0.03, st.metal, 0, 0, 0, 16).rotation.z = PI / 2
  r.box(handle, 0.02, 0.1, 0.018, st.metal, 0.02, -0.04, 0).userData.front = true

  // The basins: each one's taps run its spout.
  basins.forEach((bx, i) => {
    const mat = x.makeStreaks()
    streaks.push(mat)
    const fall = new Group()
    fall.visible = false
    vl.add(fall)
    const [sx, sy, sz, bottom] = classic ? [bx, TOP + 0.2, v.depth * 0.56, TOP - 0.12] : [bx, 1.11, v.depth * 0.52 - 0.02, TOP + 0.04]
    for (const a of [0, PI / 2]) {
      const p = noPick(new Mesh(new PlaneGeometry(0.016, sy - bottom), mat))
      p.position.set(sx, (sy + bottom) / 2, sz)
      p.rotation.y = a
      p.renderOrder = 3
      fall.add(p)
    }
    const taps = tog(vl, `${tag}_tap`, 'Basin mixer', (on) => {
      run.taps[i] = on
      fall.visible = on
    })
    if (classic) {
      for (const hx of [-0.13, 0.13])
        for (const a of [0, PI / 2]) {
          const h = new Group()
          h.position.set(bx + hx, TOP + 0.05, MIXER)
          h.rotation.y = a + PI / 4
          taps.add(h)
          r.cyl(h, 0.006, 0.006, 0.1, st.metal, 0, 0, 0, 8).rotation.z = PI / 2
        }
      for (const hx of [-0.13, 0.13]) r.bead(taps, 0.015, st.metal, bx + hx, TOP + 0.056, MIXER).userData.front = true
    } else {
      r.cyl(taps, 0.016, 0.016, 0.03, st.metal, bx + 0.11, 1.12, 0.04, 14).rotation.x = PI / 2
      r.box(taps, 0.012, 0.012, 0.08, st.metal, bx + 0.11, 1.12, 0.09).userData.front = true
    }
  })

  /* --- the light switch, inside by the door on its latch side --- */
  const plateAt = zl + sgn * 0.16
  const pf = wallFrame(g, s, 'X', plateAt, 1.1)
  pf.position.x -= 0.02
  switchPlate(k, pf, `hotel_${tag}_bathlights`, ['switch', 'switch'], { plate: st.metal, rocker: st.metal, dark: x.gap, locator: led }, [c, c])
  for (const sw of pf.children[0]?.children ?? []) if (sw.name.startsWith('switch_')) sw.userData.label = 'Bathroom lights'

  const tick = (dt: number) => {
    const busy = run.jets || run.rain || run.taps.some(Boolean)
    if (!busy) return false
    clock += dt
    if (run.jets) {
      const nm = water.normalMap!
      nm.offset.x += dt * 0.32
      nm.offset.y += dt * 0.21 * Math.sin(clock * 1.7)
      const fm = foam.map!
      fm.offset.x = Math.sin(clock * 0.9) * 0.08
      fm.offset.y -= dt * 0.12
      fm.rotation = Math.sin(clock * 0.4) * 0.2
      // Chromotherapy: the underwater light drifts through warm white, aqua and violet.
      uw.emissive.setHSL((0.5 + clock * 0.03) % 1, 0.55, 0.5)
      uw.emissiveIntensity = 1.6
    }
    for (const m of streaks) {
      const map = (m as unknown as { map: { offset: Vector2 } }).map
      map.offset.y += dt * 2.4
    }
    return true
  }
  const materials = new Set<MeshStandardMaterial>()
  g.traverse((m) => {
    const mat = (m as Mesh).material
    if (mat && !Array.isArray(mat) && (mat as MeshStandardMaterial).isMeshStandardMaterial) materials.add(mat as MeshStandardMaterial)
  })
  return { group: g, lamp, tick, materials: [...materials] }
}
