import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, LinearFilter, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace, TorusGeometry, Vector3,
  type BufferGeometry, type Material, type Object3D,
} from 'three'
import { mergeStatic } from '../../optimize'
import type { Area } from '../ground/interact'
import type { FirstFinishes } from './finishes'

/*
 * What every first-floor area is built with: the ground floor's Area (its builder, the lobby's
 * and ground floor's palettes, its circuit and lamps, standing at the first floor's level), the
 * first floor's own finishes, and the floor's animator — the one clock every moving part runs on.
 *
 * The animator is how the floor stays cheap. Nothing moves until a visitor starts it (a
 * treadmill, a break at the billiards table, a screen switched on); then that one piece is ticked
 * from the model's frame hook until it stops, and the stage goes back to rendering on demand.
 */

export interface L1 extends Area {
  p: FirstFinishes
  anim: Animator
}

/** Something that moves: ticked each frame while it says it is still moving. */
export interface Motion {
  tick: (dt: number) => boolean
}

export class Animator {
  private live = new Set<Motion>()
  /** Starts (or keeps) a motion running. */
  run(m: Motion) {
    this.live.add(m)
  }
  /** Advances every running motion; true while any is still running (the stage keeps drawing). */
  tick(dt: number) {
    let any = false
    for (const m of this.live) {
      if (m.tick(dt)) any = true
      else this.live.delete(m)
    }
    return any
  }
  get busy() {
    return this.live.size > 0
  }
}

let movers = 0
/** A group for a part that moves: named so the merge leaves it (and what is in it) whole. */
export function mover(name: string) {
  const g = new Group()
  g.name = `anim_${name}_${movers++}`
  return g
}

/** What the first floor's merge must keep whole: everything operated, and everything that moves. */
export const LIVE_FIRST = /^(door_|drawer_|switch_|spin_|room_|amenity_|button_|info_|goto_|anim_)/

const PI = Math.PI
const UP = new Vector3(0, 1, 0)
const tubes = new Map<string, BufferGeometry>()

/** A round tube from a to b (frames, rails, handlebars): a cylinder turned onto the line. */
export function tube(p: Object3D, a: [number, number, number], b: [number, number, number], r: number, mat: Material, seg = 12) {
  const va = new Vector3(...a)
  const vb = new Vector3(...b)
  const d = vb.clone().sub(va)
  const len = d.length()
  const key = `${r.toFixed(4)}|${len.toFixed(3)}|${seg}`
  let geo = tubes.get(key)
  if (!geo) tubes.set(key, (geo = new CylinderGeometry(r, r, len, seg)))
  const m = new Mesh(geo, mat)
  m.position.copy(va).add(vb).multiplyScalar(0.5)
  m.quaternion.setFromUnitVectors(UP, d.normalize())
  m.receiveShadow = true
  p.add(m)
  return m
}

/** A square steel section from a to b (machine frames are box section, not round). */
export function bar(p: Object3D, a: [number, number, number], b: [number, number, number], s: number, mat: Material, t = s) {
  const va = new Vector3(...a)
  const vb = new Vector3(...b)
  const d = vb.clone().sub(va)
  const len = d.length()
  const g = new Group()
  g.position.copy(va).add(vb).multiplyScalar(0.5)
  g.quaternion.setFromUnitVectors(UP, d.normalize())
  p.add(g)
  const geo = boxGeo(s, len, t)
  const m = new Mesh(geo, mat)
  m.receiveShadow = true
  g.add(m)
  return g
}

const boxes = new Map<string, BufferGeometry>()
function boxGeo(w: number, h: number, d: number) {
  const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}`
  let geo = boxes.get(key)
  if (!geo) boxes.set(key, (geo = new BoxGeometry(w, h, d)))
  return geo
}

/** A ring standing up in a plane (a flywheel's rim, a plate's lip), facing along local x. */
export function hoop(p: Object3D, r: number, tubeR: number, mat: Material, x: number, y: number, z: number, axis: 'x' | 'z' = 'x', seg = 32) {
  const m = new Mesh(new TorusGeometry(r, tubeR, 8, seg), mat)
  m.position.set(x, y, z)
  if (axis === 'x') m.rotation.y = PI / 2
  m.receiveShadow = true
  p.add(m)
  return m
}

/** A disc standing on edge (a weight plate, a flywheel), its faces along x or z. */
export function disc(a: L1, p: Object3D, r: number, t: number, mat: Material, x: number, y: number, z: number, axis: 'x' | 'z' = 'x', seg = 28) {
  const m = a.h.cyl(p, r, r, t, mat, x, y, z, seg)
  if (axis === 'x') m.rotation.z = PI / 2
  else m.rotation.x = PI / 2
  return m
}

/**
 * A screen whose picture can be repainted: its own canvas and texture (not the shared painted
 * cache, which hands out clones of one image), lit, and dark when switched off.
 */
export function liveScreen(a: L1, w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void, glow = 0.85) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  paint(g, w, h, 0)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.generateMipmaps = false
  tex.minFilter = LinearFilter
  const mat = a.p.glowing({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow, roughness: 0.18, metalness: 0.1 }, 0.5) as MeshStandardMaterial
  const off = a.p.black
  return {
    mat,
    off,
    /** Repaints the picture for time t (seconds since it started). */
    draw(t: number) {
      paint(g, w, h, t)
      tex.needsUpdate = true
    },
  }
}

/** A lit point, a small LED (a console's power light). */
export function led(a: L1, p: Object3D, x: number, y: number, z: number, on = true) {
  return a.h.box(p, 0.012, 0.012, 0.004, on ? a.x.indicator : a.x.iron, x, y, z)
}

/** Draws text centred, shrinking until it fits. */
export function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 600, font = '"Helvetica Neue", Helvetica, Arial, sans-serif') {
  let s = size
  g.font = `${weight} ${s}px ${font}`
  while (g.measureText(text).width > max && s > 6) {
    s -= 1
    g.font = `${weight} ${s}px ${font}`
  }
  g.fillText(text, x, y)
}

/** Seconds as m:ss. */
export const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

let buttons = 0
/** A push button (a game's start, a lamp's push switch): pressing runs `press` — the viewer's `button_` contract. */
export function button(p: Object3D, name: string, label: string, press: () => void) {
  const g = new Group()
  g.name = `button_hotel_${name}_${buttons++}`
  g.userData.label = label
  g.userData.press = press
  p.add(g)
  return g
}

/** Merges a moving part's own meshes, by material, in its own frame: one draw call a material, however many pieces. */
export function bake(g: Group) {
  mergeStatic(g, NOTHING)
  return g
}
const NOTHING = /(?!)/

/**
 * A painted surface that is not lit from within (a print, a playfield, a board): its own canvas,
 * drawn once, on a plain material.
 */
export function canvasMat(w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, o: { roughness?: number; metalness?: number; clearcoat?: number } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  paint(g, w, h)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return o.clearcoat
    ? new MeshPhysicalMaterial({ map: tex, roughness: o.roughness ?? 0.5, metalness: o.metalness ?? 0, clearcoat: o.clearcoat, clearcoatRoughness: 0.1, envMapIntensity: 0.5 })
    : new MeshStandardMaterial({ map: tex, roughness: o.roughness ?? 0.7, metalness: o.metalness ?? 0 })
}

/** A tiny seeded random, so a room's scatter (toys, books, balls) is the same on every build. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Runs `step(t)` for `secs` seconds on the floor's animator (t from 0 to secs), then `done`. */
export function play(a: L1, secs: number, step: (t: number, dt: number) => void, done?: () => void) {
  let t = 0
  a.anim.run({
    tick(dt) {
      t = Math.min(secs, t + dt)
      step(t, dt)
      if (t >= secs) {
        done?.()
        return false
      }
      return true
    },
  })
}
