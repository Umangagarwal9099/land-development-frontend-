import {
  BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, Group, LatheGeometry, PlaneGeometry, RingGeometry, SphereGeometry,
  TorusGeometry, Vector2, type Material, type Object3D,
} from 'three'
import { ledChannel, panel } from './gameArt'
import { fasciaArt, menuBoard, priceCard, type FoodMaterials, type MenuSection } from './foodKit'
import { at, mesh, PI } from './kit'

/*
 * The equipment a food-court kitchen is actually fitted with, each piece built facing local +z
 * and then placed and turned: the serving counter and its tray slide, sneeze guards and heated
 * displays, the cook line (tandoor, tawa, wok range, fryers, char grill, pizza oven, steamers,
 * rotisserie, bains-marie), refrigeration (chilled wells, glass-door uprights, bottle coolers),
 * stainless benches, sinks and pot shelves, the extraction canopy over them, and the lit fascia,
 * menu boards and price cards that face the hall.
 *
 * Sizes are the trade's: 1.05 m counter top, 0.9 m bench, 0.7 m bench depth, 2.0 m canopy
 * height, 0.325 × 0.53 m gastronorm pans, 1.8 m glass-door upright.
 */

const COUNTER_H = 1.05
const BENCH_H = 0.9

/* ---------- the counter ---------- */

/**
 * A serving counter across the front of an outlet: a clad base on a recessed stainless kick with
 * a lit shadow line, a honed stone top with a bullnose, and a tray slide on brackets in front.
 */
export function servingCounter(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, d: number, body: Material, top: Material, accent: Material, tray = true) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.12, d - 0.08), fm.inoxDark, 0, 0.06, -0.04, false)
  mesh(g, new BoxGeometry(w, COUNTER_H - 0.18, d), body, 0, 0.12 + (COUNTER_H - 0.18) / 2, 0)
  mesh(g, new BoxGeometry(w + 0.04, 0.06, d + 0.05), top, 0, COUNTER_H - 0.03, 0.01)
  mesh(g, new BoxGeometry(w + 0.045, 0.02, d + 0.055), accent, 0, COUNTER_H - 0.075, 0.012, false)
  // The lit shadow line under the top, and the glow in the kick.
  mesh(g, new BoxGeometry(w - 0.04, 0.016, 0.012), fm.warmStrip, 0, COUNTER_H - 0.1, d / 2 + 0.022, false)
  ledChannel(fm, g, [-w / 2 + 0.1, y + 0.135, d / 2 - 0.03], [w / 2 - 0.1, y + 0.135, d / 2 - 0.03], '#ffd9a0', true, 0.03)
  if (tray) {
    for (let i = 0; i <= Math.max(1, Math.round(w / 1.2)); i++) {
      const bx = -w / 2 + 0.2 + (i * (w - 0.4)) / Math.max(1, Math.round(w / 1.2))
      mesh(g, new BoxGeometry(0.06, 0.05, 0.3), fm.inox, bx, COUNTER_H - 0.1, d / 2 + 0.16, false)
    }
    mesh(g, new BoxGeometry(w, 0.035, 0.32), fm.inox, 0, COUNTER_H - 0.065, d / 2 + 0.17)
    mesh(g, new BoxGeometry(w, 0.012, 0.03), accent, 0, COUNTER_H - 0.042, d / 2 + 0.325, false)
  }
  return g
}

/** The glass sneeze guard over a counter: two panes on brushed posts with a stainless top rail. */
export function sneezeGuard(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h = 0.5) {
  const g = at(p, x, y, z, yaw)
  for (let i = 0; i <= Math.max(1, Math.round(w / 1.3)); i++) {
    const bx = -w / 2 + (i * w) / Math.max(1, Math.round(w / 1.3))
    mesh(g, new CylinderGeometry(0.018, 0.018, h, 10), fm.inox, bx, h / 2, 0, false)
  }
  mesh(g, new BoxGeometry(w, 0.012, 0.3), fm.glass, 0, h * 0.62, 0.14, false).rotation.x = 0.42
  mesh(g, new CylinderGeometry(0.016, 0.016, w, 10), fm.inox, 0, h, 0, false).rotation.z = PI / 2
  return g
}

/** A heated glass display on the counter: a lit case with sloping glass and shelves of food. */
export function hotDisplay(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, d = 0.7, h = 0.62) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.1, d), fm.inoxDark, 0, 0.05, 0, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.035, h, d), fm.brass, (sx * w) / 2, h / 2, 0, false)
  mesh(g, new BoxGeometry(w, 0.08, d), fm.inoxDark, 0, h, 0, false)
  mesh(g, new BoxGeometry(w - 0.08, h - 0.2, 0.012), fm.glass, 0, h / 2, -d / 2 + 0.02, false)
  // The sloping front glass, and the serving flap behind.
  const front = at(g, 0, h * 0.55, d / 2 - 0.06)
  front.rotation.x = -0.34
  mesh(front, new BoxGeometry(w - 0.08, h * 0.74, 0.012), fm.glass, 0, 0, 0, false)
  // Two lit shelves with a heat-lamp strip over each.
  for (const sy of [0.12, h * 0.52]) {
    mesh(g, new BoxGeometry(w - 0.1, 0.02, d - 0.12), fm.inox, 0, sy, 0, false)
    mesh(g, new BoxGeometry(w - 0.16, 0.02, 0.05), fm.heatLamp, 0, sy + h * 0.38, -d / 2 + 0.1, false)
  }
  return g
}

/** A chilled well in a counter: an insulated tub with gastronorm inserts and a glass hood. */
export function chilledWell(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, d = 0.7) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.2, d), fm.inox, 0, 0.1, 0, false)
  mesh(g, new BoxGeometry(w - 0.06, 0.1, d - 0.06), fm.std({ color: '#20252a', roughness: 0.5 }, 0.3), 0, 0.1, 0, false)
  for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.014, 0.014, 0.42, 8), fm.inox, (sx * (w - 0.1)) / 2, 0.41, -d / 2 + 0.06, false)
  mesh(g, new BoxGeometry(w, 0.012, d * 0.8), fm.glass, 0, 0.56, 0.02, false).rotation.x = 0.26
  mesh(g, new BoxGeometry(w - 0.1, 0.02, 0.04), fm.coolStrip, 0, 0.6, -d / 2 + 0.08, false)
  return g
}

/** A bank of gastronorm pans in a counter or well, filled with what the kitchen is serving. */
export function gnPans(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, fills: string[], ladles = true) {
  const g = at(p, x, y, z, yaw)
  const n = fills.length
  const pw = (w - 0.06) / n
  fills.forEach((colour, i) => {
    const px = -w / 2 + 0.03 + pw * (i + 0.5)
    mesh(g, new BoxGeometry(pw - 0.03, 0.12, 0.5), fm.inox, px, -0.06, 0, false)
    mesh(g, new BoxGeometry(pw - 0.06, 0.03, 0.46), fm.food(colour), px, 0.0, 0, false)
    // A little texture in the pan: lumps in a curry, grains in rice.
    for (let k = 0; k < 7; k++) {
      const r = ((Math.sin((i * 9 + k) * 12.9898) * 43758.5453) % 1 + 1) % 1
      mesh(g, new SphereGeometry(0.022, 7, 5), fm.food(colour, 0.55), px + (r - 0.5) * (pw - 0.12), 0.02, ((((r * 7) % 1) - 0.5) * 0.36), false)
    }
    if (ladles && i % 2 === 0) {
      const l = at(g, px + pw * 0.2, 0.06, -0.1, 0.4)
      l.rotation.z = -0.9
      mesh(l, new CylinderGeometry(0.008, 0.008, 0.26, 8), fm.inox, 0, 0.13, 0, false)
      mesh(l, new SphereGeometry(0.045, 10, 6, 0, PI * 2, PI / 2, PI / 2), fm.inox, 0, 0, 0, false)
    }
  })
  return g
}

/* ---------- the cook line ---------- */

/** A stainless prep bench with an undershelf on adjustable feet. */
export function prepBench(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, d = 0.7) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.05, d), fm.inox, 0, BENCH_H, 0)
  mesh(g, new BoxGeometry(w, 0.06, 0.1), fm.inox, 0, BENCH_H + 0.07, -d / 2 + 0.05, false)
  mesh(g, new BoxGeometry(w - 0.1, 0.03, d - 0.12), fm.inox, 0, 0.26, 0, false)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new CylinderGeometry(0.022, 0.022, BENCH_H, 8), fm.inoxDark, (sx * (w - 0.1)) / 2, BENCH_H / 2, (sz * (d - 0.1)) / 2, false)
  return g
}

/** The extraction canopy over a cook line: a stainless box with baffle filters and strip lights. */
export function hood(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, d = 1.1, top = 2.5) {
  const g = at(p, x, y, z, yaw)
  const H = 0.55
  const base = top - H
  mesh(g, new BoxGeometry(w, H, d), fm.inox, 0, base + H / 2, 0)
  // The sloped front and the grease gutter under it.
  const face = at(g, 0, base + 0.08, d / 2)
  face.rotation.x = 0.5
  mesh(face, new BoxGeometry(w, 0.3, 0.03), fm.inox, 0, 0.1, 0, false)
  mesh(g, new BoxGeometry(w, 0.05, 0.08), fm.inoxDark, 0, base - 0.02, d / 2 - 0.02, false)
  // Baffle filters in a row, set back under the canopy.
  const n = Math.max(2, Math.round(w / 0.5))
  for (let i = 0; i < n; i++) {
    const bx = -w / 2 + ((i + 0.5) * w) / n
    const f = at(g, bx, base + 0.14, 0.02)
    f.rotation.x = 0.5
    mesh(f, new BoxGeometry(w / n - 0.04, 0.4, 0.03), fm.inoxDark, 0, 0, 0, false)
    for (let k = 0; k < 5; k++) mesh(f, new BoxGeometry(w / n - 0.06, 0.02, 0.05), fm.inox, 0, -0.16 + k * 0.08, 0.03, false)
  }
  // Two strip lights under the canopy, and the riser duct up to the slab.
  for (const dz of [-d / 4, d / 4]) mesh(g, new BoxGeometry(w - 0.3, 0.03, 0.08), fm.coolStrip, 0, base - 0.01, dz, false)
  mesh(g, new BoxGeometry(Math.min(0.5, w * 0.4), 1.2, 0.4), fm.inoxDark, 0, top + 0.6, -d / 2 + 0.25, false)
  return g
}

/** A tandoor: a clay-lined drum in a stainless housing, glowing inside, with its skewers beside. */
export function tandoor(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.86, BENCH_H, 0.86), fm.inox, 0, BENCH_H / 2, 0)
  mesh(g, new CylinderGeometry(0.33, 0.33, 0.06, 28), fm.inoxDark, 0, BENCH_H + 0.02, 0, false)
  mesh(g, new CylinderGeometry(0.26, 0.26, 0.04, 24), fm.food('#8a3f22', 0.9), 0, BENCH_H + 0.04, 0, false)
  mesh(g, new CylinderGeometry(0.22, 0.22, 0.02, 24), fm.lit('#ff7a2a', 1.6), 0, BENCH_H + 0.03, 0, false)
  mesh(g, new TorusGeometry(0.29, 0.035, 8, 28), fm.inox, 0, BENCH_H + 0.05, 0, false).rotation.x = PI / 2
  // Skewers of kebab standing in a rack at the side, and the naan cushion on the rim.
  const rack = at(g, 0.33, BENCH_H, -0.3)
  for (let i = 0; i < 4; i++) {
    const s = at(rack, 0, 0, -0.04 + i * 0.05, 0.1 * i)
    s.rotation.z = 0.12
    mesh(s, new CylinderGeometry(0.006, 0.006, 0.9, 6), fm.inox, 0, 0.45, 0, false)
    for (let k = 0; k < 3; k++) mesh(s, new BoxGeometry(0.05, 0.07, 0.05), fm.food(k % 2 ? '#8e3b22' : '#b2512a'), 0.01, 0.3 + k * 0.12, 0, false)
  }
  mesh(g, new BoxGeometry(0.22, 0.07, 0.22), fm.food('#d9bb84'), -0.3, BENCH_H + 0.06, 0.3, false)
  return g
}

/** A flat griddle (tawa) on its stand, with a batter dispenser and a dosa spreading on it. */
export function tawa(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 1.2, dosa = true) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, BENCH_H - 0.1, 0.8), fm.inox, 0, (BENCH_H - 0.1) / 2, 0)
  mesh(g, new BoxGeometry(w, 0.08, 0.8), fm.std({ color: '#2b2b2e', roughness: 0.35, metalness: 0.4 }, 0.5), 0, BENCH_H - 0.02, 0)
  mesh(g, new BoxGeometry(w, 0.05, 0.06), fm.inox, 0, BENCH_H + 0.04, -0.37, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.05, 0.05, 0.8), fm.inox, (sx * w) / 2 - sx * 0.025, BENCH_H + 0.04, 0, false)
  if (dosa) {
    mesh(g, new CylinderGeometry(0.26, 0.26, 0.012, 28), fm.food('#e4c176', 0.75), w * 0.2, BENCH_H + 0.028, 0.02, false)
    mesh(g, new CylinderGeometry(0.1, 0.1, 0.02, 20), fm.food('#e9d79a', 0.75), w * 0.2 + 0.05, BENCH_H + 0.04, 0.02, false)
    // The batter pail and the ladle.
    mesh(g, new CylinderGeometry(0.1, 0.09, 0.16, 16), fm.inox, -w * 0.3, BENCH_H + 0.1, -0.2, false)
    const l = at(g, -w * 0.3 + 0.12, BENCH_H + 0.12, -0.2)
    l.rotation.z = -0.8
    mesh(l, new CylinderGeometry(0.007, 0.007, 0.22, 6), fm.inox, 0, 0.11, 0, false)
  }
  return g
}

/** A wok range: burner wells in a stainless top with woks in them and a splash back. */
export function wokRange(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, n = 2) {
  const w = 0.6 * n + 0.2
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, BENCH_H - 0.08, 0.85), fm.inox, 0, (BENCH_H - 0.08) / 2, 0)
  mesh(g, new BoxGeometry(w, 0.06, 0.85), fm.inoxDark, 0, BENCH_H - 0.01, 0, false)
  mesh(g, new BoxGeometry(w, 0.5, 0.05), fm.inox, 0, BENCH_H + 0.25, -0.4, false)
  for (let i = 0; i < n; i++) {
    const bx = -w / 2 + 0.1 + 0.6 * (i + 0.5)
    mesh(g, new CylinderGeometry(0.21, 0.21, 0.05, 24), fm.std({ color: '#1a1a1c', roughness: 0.6 }, 0.2), bx, BENCH_H + 0.01, 0, false)
    mesh(g, new CylinderGeometry(0.1, 0.1, 0.02, 16), fm.lit('#3fa0ff', 1.2), bx, BENCH_H - 0.01, 0, false)
    // The wok: a hemisphere with a long handle, and a little of what is in it.
    const wok = at(g, bx, BENCH_H + 0.05, 0)
    mesh(wok, new SphereGeometry(0.22, 18, 10, 0, PI * 2, PI / 2, PI / 2), fm.std({ color: '#2d2721', roughness: 0.42, metalness: 0.5 }, 0.5), 0, 0.14, 0, false)
    mesh(wok, new CylinderGeometry(0.012, 0.012, 0.3, 8), fm.std({ color: '#3a2a1c', roughness: 0.7 }, 0.1), 0, 0.14, 0.3, false).rotation.x = PI / 2
    for (let k = 0; k < 6; k++) {
      const r = ((Math.sin((i * 5 + k) * 7.137) * 43758.5453) % 1 + 1) % 1
      mesh(wok, new BoxGeometry(0.04, 0.02, 0.04), fm.food(['#c2552a', '#6f8f3a', '#d9a63a'][k % 3]), (r - 0.5) * 0.2, 0.08, ((((r * 5) % 1) - 0.5) * 0.2), false)
    }
    // The tap and the pot rail behind.
    if (i === 0) mesh(g, new CylinderGeometry(0.012, 0.012, 0.34, 8), fm.inox, bx - 0.28, BENCH_H + 0.2, -0.36, false)
  }
  return g
}

/** A twin fry station: two vats with baskets, and a dump station beside them. */
export function fryer(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, n = 2) {
  const w = 0.42 * n + 0.44
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, BENCH_H - 0.06, 0.8), fm.inox, 0, (BENCH_H - 0.06) / 2, 0)
  for (let i = 0; i < n; i++) {
    const bx = -w / 2 + 0.06 + 0.42 * (i + 0.5)
    mesh(g, new BoxGeometry(0.36, 0.1, 0.62), fm.inoxDark, bx, BENCH_H - 0.04, 0, false)
    mesh(g, new BoxGeometry(0.32, 0.03, 0.58), fm.food('#c89a36', 0.3), bx, BENCH_H - 0.015, 0, false)
    // The basket, hung on the rail with its handle out.
    const b = at(g, bx, BENCH_H + 0.02, 0)
    mesh(b, new BoxGeometry(0.28, 0.12, 0.5), fm.std({ color: '#9aa0a6', roughness: 0.45, metalness: 0.7 }, 0.6), 0, 0.02, 0, false)
    mesh(b, new CylinderGeometry(0.012, 0.012, 0.24, 8), fm.std({ color: '#1f1f22', roughness: 0.6 }, 0.1), 0, 0.1, 0.34, false).rotation.x = PI / 2
    for (let k = 0; k < 5; k++) mesh(b, new BoxGeometry(0.07, 0.03, 0.03), fm.food('#d9a84a'), -0.08 + k * 0.04, 0.07, (k % 2) * 0.12 - 0.06, false)
  }
  // The dump station with its heat lamp.
  mesh(g, new BoxGeometry(0.4, 0.1, 0.6), fm.inox, w / 2 - 0.22, BENCH_H - 0.04, 0, false)
  mesh(g, new BoxGeometry(0.36, 0.02, 0.06), fm.heatLamp, w / 2 - 0.22, BENCH_H + 0.46, 0, false)
  for (const sx of [-1, 1]) mesh(g, new CylinderGeometry(0.012, 0.012, 0.5, 8), fm.inox, w / 2 - 0.22 + sx * 0.17, BENCH_H + 0.25, 0, false)
  return g
}

/** A char grill: a bed of coals under cast bars, with skewers laid across it. */
export function charGrill(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 1.1) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, BENCH_H - 0.08, 0.8), fm.inox, 0, (BENCH_H - 0.08) / 2, 0)
  mesh(g, new BoxGeometry(w - 0.06, 0.14, 0.72), fm.std({ color: '#1b1917', roughness: 0.85 }, 0.05), 0, BENCH_H - 0.05, 0, false)
  mesh(g, new BoxGeometry(w - 0.12, 0.04, 0.66), fm.lit('#ff5a1e', 1.3), 0, BENCH_H - 0.06, 0, false)
  for (let i = 0; i < Math.round((w - 0.1) / 0.06); i++)
    mesh(g, new BoxGeometry(0.02, 0.025, 0.7), fm.std({ color: '#26231f', roughness: 0.7, metalness: 0.4 }, 0.2), -w / 2 + 0.06 + i * 0.06, BENCH_H + 0.01, 0, false)
  for (let i = 0; i < 4; i++) {
    const sk = at(g, -w / 2 + 0.2 + i * 0.22, BENCH_H + 0.05, 0)
    mesh(sk, new CylinderGeometry(0.005, 0.005, 0.66, 6), fm.inox, 0, 0, 0, false).rotation.x = PI / 2
    for (let k = 0; k < 4; k++) mesh(sk, new BoxGeometry(0.05, 0.05, 0.07), fm.food(k % 2 ? '#7d3a21' : '#a8532c'), 0, 0.01, -0.22 + k * 0.14, false)
  }
  return g
}

/** A domed pizza oven on a clad stand, its mouth glowing, with the peel beside it. */
export function pizzaOven(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, skin: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(1.5, 0.75, 1.3), fm.inoxDark, 0, 0.375, 0, false)
  const dome = mesh(g, new SphereGeometry(0.72, 26, 16, 0, PI * 2, 0, PI / 2), skin, 0, 0.75, 0)
  dome.scale.set(1, 0.78, 1)
  mesh(g, new CylinderGeometry(0.75, 0.78, 0.1, 28), fm.inox, 0, 0.78, 0, false)
  // The mouth: an arched opening with the fire inside, and the flue over it.
  const mouth = at(g, 0, 0.98, 0.6)
  mesh(mouth, new BoxGeometry(0.62, 0.42, 0.22), fm.std({ color: '#1a1512', roughness: 0.9 }, 0), 0, 0, 0, false)
  mesh(mouth, new BoxGeometry(0.52, 0.3, 0.02), fm.lit('#ff7a2a', 1.5), 0, -0.02, 0.1, false)
  mesh(mouth, new TorusGeometry(0.36, 0.05, 8, 20, PI), fm.inox, 0, -0.04, 0.12, false)
  mesh(g, new CylinderGeometry(0.16, 0.2, 0.9, 16), fm.inoxDark, 0, 1.75, 0.1, false)
  // The peel leaning on the stand and a pizza on the counter beside the mouth.
  const peel = at(g, 0.85, 0, 0.5)
  peel.rotation.z = -0.22
  mesh(peel, new CylinderGeometry(0.014, 0.014, 1.5, 8), fm.std({ color: '#3a2a1c', roughness: 0.7 }, 0.1), 0, 0.75, 0, false)
  mesh(peel, new BoxGeometry(0.34, 0.02, 0.34), fm.inox, 0.06, 1.5, 0, false)
  return g
}

/** A stack of bamboo steamers on a steam table, with the lid lifted off the top one. */
export function steamerStack(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, tiers = 4) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(1.0, BENCH_H - 0.06, 0.8), fm.inox, 0, (BENCH_H - 0.06) / 2, 0)
  mesh(g, new BoxGeometry(0.92, 0.06, 0.72), fm.inoxDark, 0, BENCH_H - 0.02, 0, false)
  const bamboo = fm.food('#cfa968', 0.78)
  for (let i = 0; i < tiers; i++) {
    mesh(g, new CylinderGeometry(0.21, 0.21, 0.12, 20, 1, true), bamboo, -0.22, BENCH_H + 0.06 + i * 0.13, 0, false)
    mesh(g, new CylinderGeometry(0.205, 0.205, 0.01, 20), fm.food('#e8dcc2', 0.9), -0.22, BENCH_H + 0.03 + i * 0.13, 0, false)
    if (i < 2) for (let k = 0; k < 4; k++) {
      const a = (k / 4) * PI * 2
      mesh(g, new SphereGeometry(0.045, 10, 7), fm.food('#efe6d2'), -0.22 + Math.cos(a) * 0.1, BENCH_H + 0.07 + i * 0.13, Math.sin(a) * 0.1, false)
    }
  }
  mesh(g, new CylinderGeometry(0.215, 0.215, 0.07, 20), bamboo, -0.22, BENCH_H + 0.06 + tiers * 0.13, 0, false)
  // A second shorter stack and the stock pot beside it.
  for (let i = 0; i < 2; i++) mesh(g, new CylinderGeometry(0.21, 0.21, 0.12, 20, 1, true), bamboo, 0.2, BENCH_H + 0.06 + i * 0.13, 0.12, false)
  mesh(g, new CylinderGeometry(0.17, 0.17, 0.26, 20), fm.inox, 0.3, BENCH_H + 0.15, -0.2, false)
  return g
}

/** A rotisserie: a glass cabinet of spits turning over a lit bed. */
export function rotisserie(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(1.0, 0.6, 0.72), fm.inox, 0, 0.3, 0, false)
  mesh(g, new BoxGeometry(1.0, 1.0, 0.72), fm.inoxDark, 0, 1.1, 0, false)
  mesh(g, new BoxGeometry(0.88, 0.84, 0.02), fm.glass, 0, 1.12, 0.36, false)
  mesh(g, new BoxGeometry(0.86, 0.03, 0.6), fm.lit('#ff9a3a', 1.3), 0, 0.68, 0, false)
  for (let i = 0; i < 3; i++) {
    const sy = 0.82 + i * 0.22
    mesh(g, new CylinderGeometry(0.008, 0.008, 0.84, 6), fm.inox, 0, sy, 0, false).rotation.z = PI / 2
    for (let k = 0; k < 3; k++) {
      const b = mesh(g, new SphereGeometry(0.1, 12, 8), fm.food('#b9702f', 0.5), -0.26 + k * 0.26, sy, 0, false)
      b.scale.set(1.3, 0.9, 0.9)
    }
  }
  return g
}

/* ---------- refrigeration and storage ---------- */

/** A glass-door upright: a chiller or freezer with lit shelves of product. */
export function upright(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 0.75, h = 1.95, fill?: (g: Group, shelfY: number, i: number) => void) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, h, 0.72), fm.inoxDark, 0, h / 2, 0)
  mesh(g, new BoxGeometry(w - 0.08, h - 0.5, 0.02), fm.glass, 0, h / 2 - 0.05, 0.37, false)
  mesh(g, new BoxGeometry(w - 0.02, 0.26, 0.74), fm.inox, 0, h - 0.13, 0, false)
  mesh(g, new BoxGeometry(w - 0.16, 0.09, 0.02), fm.lit('#eaf2ff', 1.0), 0, h - 0.13, 0.38, false)
  mesh(g, new CylinderGeometry(0.016, 0.016, h - 0.7, 8), fm.inox, w / 2 - 0.07, h / 2 - 0.05, 0.4, false)
  const shelves = 4
  for (let i = 0; i < shelves; i++) {
    const sy = 0.26 + (i * (h - 0.8)) / shelves
    mesh(g, new BoxGeometry(w - 0.1, 0.018, 0.62), fm.std({ color: '#cfd4d8', roughness: 0.4, metalness: 0.5 }, 0.5), 0, sy, 0, false)
    mesh(g, new BoxGeometry(w - 0.14, 0.014, 0.03), fm.coolStrip, 0, sy + 0.04, -0.3, false)
    fill?.(g, sy, i)
  }
  return g
}

/** A bottle cooler under a counter: a glass door with rows of bottles behind it. */
export function bottleCooler(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 0.9, tints: string[] = ['#c23b2e', '#2f7a44', '#d8a52c']) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.84, 0.62), fm.inoxDark, 0, 0.42, 0, false)
  mesh(g, new BoxGeometry(w - 0.08, 0.64, 0.02), fm.glass, 0, 0.44, 0.32, false)
  for (let s = 0; s < 2; s++)
    for (let i = 0; i < Math.round(w / 0.1); i++) {
      const bx = -w / 2 + 0.08 + i * 0.1
      const by = 0.2 + s * 0.3
      mesh(g, new CylinderGeometry(0.035, 0.035, 0.18, 10), fm.food(tints[(i + s) % tints.length], 0.3), bx, by, 0.05, false)
      mesh(g, new CylinderGeometry(0.014, 0.018, 0.05, 8), fm.food(tints[(i + s) % tints.length], 0.3), bx, by + 0.11, 0.05, false)
    }
  return g
}

/** Wall shelves over a bench, with pots, pans, jars and tins on them. */
export function potShelf(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, tiers = 2) {
  const g = at(p, x, y, z, yaw)
  for (let t = 0; t < tiers; t++) {
    const sy = t * 0.42
    mesh(g, new BoxGeometry(w, 0.03, 0.34), fm.inox, 0, sy, 0, false)
    for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.04, 0.06, 0.34), fm.inox, (sx * w) / 2 - sx * 0.02, sy + 0.04, 0, false)
    const n = Math.max(2, Math.round(w / 0.34))
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + ((i + 0.5) * w) / n
      const r = ((Math.sin((t * 11 + i) * 5.711) * 43758.5453) % 1 + 1) % 1
      if (r < 0.4) mesh(g, new CylinderGeometry(0.11, 0.1, 0.16, 16), fm.inox, px, sy + 0.1, 0, false)
      else if (r < 0.72) mesh(g, new CylinderGeometry(0.1, 0.1, 0.2, 16), fm.std({ color: '#b9772f', roughness: 0.4, metalness: 0.7 }, 0.9), px, sy + 0.12, 0, false)
      else {
        mesh(g, new CylinderGeometry(0.075, 0.075, 0.22, 14), fm.glass, px, sy + 0.13, 0, false)
        mesh(g, new CylinderGeometry(0.07, 0.07, 0.14, 14), fm.food(['#c9a227', '#8d3b1e', '#d9d0b4'][i % 3]), px, sy + 0.09, 0, false)
      }
    }
  }
  return g
}

/** A double sink with a mixer tap and a drainer. */
export function sinkUnit(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 1.2) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, BENCH_H - 0.05, 0.7), fm.inox, 0, (BENCH_H - 0.05) / 2, 0)
  mesh(g, new BoxGeometry(w, 0.05, 0.7), fm.inox, 0, BENCH_H, 0, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(w / 2 - 0.12, 0.04, 0.5), fm.inoxDark, (sx * w) / 4, BENCH_H + 0.005, 0, false)
  mesh(g, new BoxGeometry(w, 0.3, 0.05), fm.inox, 0, BENCH_H + 0.15, -0.35, false)
  mesh(g, new CylinderGeometry(0.016, 0.016, 0.34, 10), fm.inox, 0, BENCH_H + 0.17, -0.28, false)
  const spout = at(g, 0, BENCH_H + 0.34, -0.28)
  spout.rotation.x = 0.9
  mesh(spout, new CylinderGeometry(0.012, 0.012, 0.22, 8), fm.inox, 0, 0.11, 0, false)
  return g
}

/* ---------- the face of the outlet ---------- */

/** The lit fascia band over a counter, with the outlet's name on it. */
export function fasciaBand(fm: FoodMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, w: number, h: number, brand: string, tag: string, unit: string, bg: string, ink: string, accent: string, script = false) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w + 0.08, h + 0.08, 0.1), fm.std({ color: '#161413', roughness: 0.6 }, 0.2), 0, 0, -0.055, false)
  mesh(g, new PlaneGeometry(w, h), panel(fm, `fascia_${key}`, 1024, Math.max(96, Math.round((1024 * h) / w)), fasciaArt(brand, tag, unit, bg, ink, accent, script), 1.35), 0, 0, 0.002, false)
  return g
}

/** A run of lit menu boards over a counter, in a slim dark frame. */
export function menuRun(fm: FoodMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, w: number, h: number, sections: MenuSection[], bg: string, ink: string, accent: string) {
  const g = at(p, x, y, z, yaw)
  const n = sections.length
  const bw = (w - 0.05 * (n - 1)) / n
  mesh(g, new BoxGeometry(w + 0.1, h + 0.1, 0.07), fm.std({ color: '#121111', roughness: 0.55 }, 0.25), 0, 0, -0.04, false)
  sections.forEach((sec, i) => {
    const bx = -w / 2 + bw / 2 + i * (bw + 0.05)
    mesh(g, new PlaneGeometry(bw, h), panel(fm, `menu_${key}_${i}`, 512, Math.round((512 * h) / bw), menuBoard(sec, bg, ink, accent), 1.25), bx, 0, 0.002, false)
  })
  return g
}

/** A small lit card propped on a counter: today's dish, or an offer. */
export function counterCard(fm: FoodMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, w: number, line: string, sub: string, bg: string, ink: string, accent: string) {
  const g = at(p, x, y, z, yaw)
  g.rotation.x = -0.16
  mesh(g, new BoxGeometry(w + 0.02, w * 0.68, 0.02), fm.std({ color: '#1a1817', roughness: 0.5 }, 0.3), 0, w * 0.34, 0, false)
  mesh(g, new PlaneGeometry(w, w * 0.64), panel(fm, `card_${key}`, 384, 246, priceCard(line, sub, bg, ink, accent), 1.1), 0, w * 0.34, 0.012, false)
  return g
}

/** A till on a counter: the screen on its stem, a card reader and a receipt printer. */
export function posStation(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new CylinderGeometry(0.06, 0.08, 0.1, 14), fm.inox, 0, 0.05, 0, false)
  const screen = at(g, 0, 0.1, 0)
  screen.rotation.x = -0.34
  mesh(screen, new BoxGeometry(0.3, 0.22, 0.03), fm.glossBlack, 0, 0.14, 0, false)
  mesh(screen, new PlaneGeometry(0.27, 0.19), fm.lit('#1f3f6b', 0.9), 0, 0.14, 0.018, false)
  mesh(g, new BoxGeometry(0.09, 0.03, 0.14), fm.glossBlack, 0.22, 0.015, 0.05, false)
  mesh(g, new BoxGeometry(0.14, 0.11, 0.17), fm.greyPlastic, -0.24, 0.055, 0.02, false)
  return g
}

/* ---------- the hall's own fittings ---------- */

/** A stack of trays and a cutlery and napkin caddy at the end of a counter. */
export function trayStack(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  for (let i = 0; i < 9; i++) mesh(g, new BoxGeometry(0.42, 0.016, 0.32), fm.food(i % 2 ? '#3b352f' : '#443d36', 0.5), 0, 0.01 + i * 0.018, 0, false)
  mesh(g, new BoxGeometry(0.2, 0.14, 0.26), fm.inox, 0.36, 0.07, 0, false)
  for (let i = 0; i < 3; i++) mesh(g, new BoxGeometry(0.05, 0.1, 0.05), fm.inox, 0.3 + i * 0.06, 0.16, 0, false)
  return g
}

/** A condiment and napkin station: a stone-topped island with sauces, straws and cutlery. */
export function condimentStation(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 1.2, body: Material = fm.inoxDark, top: Material = fm.counterStone) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.12, 0.6), fm.inoxDark, 0, 0.06, 0, false)
  mesh(g, new BoxGeometry(w, 0.82, 0.66), body, 0, 0.53, 0)
  mesh(g, new BoxGeometry(w + 0.04, 0.05, 0.7), top, 0, 0.965, 0)
  for (let i = 0; i < 4; i++) mesh(g, new CylinderGeometry(0.035, 0.035, 0.17, 12), fm.food(['#b32a22', '#d8c22c', '#2f6f3a', '#7a4a22'][i]), -w / 2 + 0.2 + i * 0.16, 1.07, -0.1, false)
  mesh(g, new BoxGeometry(0.22, 0.12, 0.2), fm.inox, w / 2 - 0.22, 1.05, 0.08, false)
  for (let i = 0; i < 14; i++) mesh(g, new BoxGeometry(0.03, 0.09, 0.002), fm.food('#f0ece2', 0.9), w / 2 - 0.3 + (i % 7) * 0.02, 1.07, 0.08 + Math.floor(i / 7) * 0.05, false)
  mesh(g, new CylinderGeometry(0.05, 0.05, 0.14, 12), fm.inox, w / 2 - 0.55, 1.06, -0.1, false)
  return g
}

/** A tray return and waste station: a clad cabinet with sorted openings and a tray shelf. */
export function binStation(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w = 1.4, body: Material = fm.inoxDark) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.98, 0.68), body, 0, 0.49, 0)
  mesh(g, new BoxGeometry(w + 0.04, 0.05, 0.72), fm.counterStone, 0, 1.0, 0)
  for (let i = 0; i < 2; i++) {
    const bx = -w / 4 + i * (w / 2)
    mesh(g, new BoxGeometry(w / 2 - 0.14, 0.26, 0.04), fm.std({ color: '#141414', roughness: 0.7 }, 0.1), bx, 0.72, 0.35, false)
    mesh(g, new BoxGeometry(w / 2 - 0.2, 0.03, 0.02), fm.food(i ? '#2f6f3a' : '#8a7a2a', 0.6), bx, 0.56, 0.36, false)
  }
  mesh(g, new BoxGeometry(w - 0.1, 0.03, 0.42), fm.inox, 0, 0.36, -0.1, false)
  for (let i = 0; i < 5; i++) mesh(g, new BoxGeometry(0.4, 0.016, 0.3), fm.food('#3b352f', 0.5), 0, 0.39 + i * 0.018, -0.1, false)
  return g
}

/** A queue post with a retractable belt slung to the next. */
export function queuePost(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, span?: [number, number]) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(0.1, 0.13, 0.03, 16), fm.inoxDark, 0, 0.015, 0, false)
  mesh(g, new CylinderGeometry(0.025, 0.025, 0.93, 10), fm.inox, 0, 0.48, 0, false)
  mesh(g, new CylinderGeometry(0.045, 0.045, 0.12, 12), fm.inoxDark, 0, 0.94, 0, false)
  if (span) {
    const [dx, dz] = span
    const len = Math.hypot(dx, dz)
    const belt = at(g, dx / 2, 0.9, dz / 2, Math.atan2(dx, dz))
    mesh(belt, new BoxGeometry(0.006, 0.05, len), fm.food('#2b2b2e', 0.8), 0, 0, 0, false)
  }
  return g
}

/** A hanging number lantern over an outlet, so the hall can be navigated by number. */
export function stallNumber(fm: FoodMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, no: string, drop: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.42, 0.42, 0.42), fm.std({ color: '#171514', roughness: 0.6 }, 0.2), 0, 0, 0, false)
  const art = panel(fm, `no_${key}`, 128, 128, (c, w, h) => {
    c.fillStyle = '#171514'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#c8a04e'
    c.lineWidth = h * 0.045
    c.strokeRect(h * 0.1, h * 0.1, w - h * 0.2, h - h * 0.2)
    c.fillStyle = '#f4ead8'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `800 ${h * 0.46}px "Manrope Variable", Arial, sans-serif`
    c.fillText(no, w / 2, h * 0.54)
  }, 1.2)
  for (const [ax, az, ry] of [[0, 0.212, 0], [0, -0.212, PI], [0.212, 0, PI / 2], [-0.212, 0, -PI / 2]] as [number, number, number][])
    mesh(g, new PlaneGeometry(0.36, 0.36), art, ax, 0, az, false).rotation.y = ry
  mesh(g, new CylinderGeometry(0.008, 0.008, drop, 6), fm.inox, 0, 0.21 + drop / 2, 0, false)
  return g
}

/* ---------- drinks and dessert gear ---------- */

/** A two-group espresso machine with its grinder and a cup shelf. */
export function espressoBar(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, skin: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.78, 0.36, 0.52), skin, 0, 0.18, 0, false)
  mesh(g, new BoxGeometry(0.78, 0.14, 0.52), fm.inox, 0, 0.43, 0, false)
  mesh(g, new BoxGeometry(0.68, 0.02, 0.4), fm.inoxDark, 0, 0.51, 0, false)
  for (const sx of [-1, 1]) {
    mesh(g, new CylinderGeometry(0.035, 0.035, 0.1, 12), fm.chrome, sx * 0.18, 0.13, 0.24, false)
    mesh(g, new CylinderGeometry(0.012, 0.012, 0.1, 8), fm.chrome, sx * 0.18, 0.06, 0.3, false).rotation.x = PI / 2
    mesh(g, new CylinderGeometry(0.01, 0.01, 0.2, 8), fm.chrome, sx * 0.34, 0.18, 0.14, false).rotation.z = 0.5
  }
  mesh(g, new BoxGeometry(0.2, 0.46, 0.24), fm.inoxDark, 0.56, 0.23, 0, false)
  mesh(g, new CylinderGeometry(0.08, 0.09, 0.18, 14), fm.std({ color: '#1d1d20', roughness: 0.3 }, 0.4), 0.56, 0.55, 0, false)
  for (let i = 0; i < 6; i++) mesh(g, new CylinderGeometry(0.035, 0.028, 0.055, 12), fm.food('#f2efe8', 0.3), -0.3 + (i % 3) * 0.08, 0.53 + Math.floor(i / 3) * 0.06, -0.14, false)
  return g
}

/** A juice station: a cold press, two centrifugal juicers and a rack of fruit. */
export function juiceStation(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.46, 0.5, 0.42), fm.inox, -0.5, 0.25, 0, false)
  mesh(g, new BoxGeometry(0.3, 0.1, 0.26), fm.glass, -0.5, 0.16, 0.16, false)
  for (const sx of [0, 1]) {
    const j = at(g, 0.18 + sx * 0.44, 0, 0)
    mesh(j, new CylinderGeometry(0.14, 0.16, 0.3, 18), fm.chrome, 0, 0.15, 0, false)
    mesh(j, new CylinderGeometry(0.09, 0.09, 0.22, 16), fm.chrome, 0, 0.4, 0, false)
    mesh(j, new CylinderGeometry(0.06, 0.06, 0.1, 14), fm.glass, 0, 0.56, 0, false)
    mesh(j, new CylinderGeometry(0.055, 0.055, 0.1, 14), fm.food(sx ? '#d8a52c' : '#c75b2a', 0.3), 0, 0.2, 0.16, false)
  }
  return g
}

/** A soft-serve or shake machine: a stainless column with two levers and a drip tray. */
export function softServe(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(0.62, 0.92, 0.6), fm.inox, 0, 0.46, 0, false)
  mesh(g, new BoxGeometry(0.56, 0.16, 0.1), fm.inoxDark, 0, 0.56, 0.3, false)
  for (const sx of [-1, 1]) {
    mesh(g, new CylinderGeometry(0.035, 0.03, 0.08, 12), fm.chrome, sx * 0.13, 0.5, 0.3, false)
    mesh(g, new BoxGeometry(0.035, 0.22, 0.035), fm.chrome, sx * 0.13, 0.68, 0.3, false)
  }
  mesh(g, new BoxGeometry(0.46, 0.02, 0.18), fm.inoxDark, 0, 0.32, 0.26, false)
  mesh(g, new BoxGeometry(0.5, 0.1, 0.12), fm.lit('#eaf2ff', 0.8), 0, 0.88, 0.28, false)
  return g
}

/** A gelato cabinet: a chilled case of pans under a curved glass hood, with the scoop well. */
export function gelatoCase(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, flavours: string[], body: Material, top: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.12, 0.92), fm.inoxDark, 0, 0.06, 0, false)
  mesh(g, new BoxGeometry(w, 0.78, 1.0), body, 0, 0.51, 0)
  mesh(g, new BoxGeometry(w + 0.05, 0.05, 1.05), top, 0, 0.925, 0)
  // The chilled well with its pans of gelato, each with a scoop and a flag.
  mesh(g, new BoxGeometry(w - 0.12, 0.16, 0.76), fm.inox, 0, 1.0, 0, false)
  const n = flavours.length
  const pw = (w - 0.2) / n
  flavours.forEach((colour, i) => {
    const px = -w / 2 + 0.1 + pw * (i + 0.5)
    mesh(g, new BoxGeometry(pw - 0.025, 0.12, 0.34), fm.inox, px, 1.02, -0.16, false)
    const gel = mesh(g, new BoxGeometry(pw - 0.05, 0.07, 0.3), fm.food(colour, 0.55), px, 1.08, -0.16, false)
    gel.castShadow = false
    mesh(g, new SphereGeometry(0.055, 12, 8), fm.food(colour, 0.5), px, 1.13, -0.22, false)
    mesh(g, new BoxGeometry(0.05, 0.06, 0.004), fm.food('#f4efe4', 0.9), px, 1.2, -0.05, false)
    mesh(g, new CylinderGeometry(0.004, 0.004, 0.08, 6), fm.inox, px, 1.14, -0.05, false)
  })
  // The curved glass hood over the well, and the lit canopy above it.
  const hoodPts = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 11) * (PI * 0.62) - PI * 0.06
    return new Vector2(Math.max(0.02, Math.cos(a) * 0.52), Math.sin(a) * 0.5)
  })
  const hoodMesh = mesh(g, new LatheGeometry(hoodPts, 2, PI / 2, 0), fm.glass, 0, 1.08, 0.1, false)
  hoodMesh.scale.set(1, 1, 1)
  mesh(g, new BoxGeometry(w, 0.015, 0.62), fm.glass, 0, 1.56, -0.06, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.02, 0.5, 0.62), fm.glass, (sx * w) / 2, 1.3, -0.06, false)
  mesh(g, new BoxGeometry(w + 0.06, 0.1, 0.72), fm.inox, 0, 1.63, -0.06, false)
  mesh(g, new BoxGeometry(w - 0.1, 0.03, 0.5), fm.coolStrip, 0, 1.57, -0.06, false)
  return g
}

/** A cone and cup wall: a lit shelf of waffle cones, tubs and sundae glasses. */
export function coneWall(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, tiers = 3) {
  const g = at(p, x, y, z, yaw)
  for (let t = 0; t < tiers; t++) {
    const sy = t * 0.46
    mesh(g, new BoxGeometry(w, 0.035, 0.26), fm.batten([186, 150, 104], 10, 0.8), 0, sy, 0, false)
    ledChannel(fm, g, [-w / 2 + 0.05, y + sy - 0.02, 0.1], [w / 2 - 0.05, y + sy - 0.02, 0.1], '#ffd9a0', true, 0.02)
    const n = Math.max(3, Math.round(w / 0.26))
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + ((i + 0.5) * w) / n
      if (t % 2 === 0) {
        const cone = at(g, px, sy + 0.02, 0)
        mesh(cone, new ConeGeometry(0.052, 0.19, 14), fm.food('#c89a52', 0.75), 0, 0.1, 0, false)
      } else {
        mesh(g, new CylinderGeometry(0.058, 0.05, 0.14, 14), fm.food(i % 2 ? '#efe7d8' : '#e3d2b4', 0.7), px, sy + 0.09, 0, false)
        mesh(g, new CylinderGeometry(0.06, 0.06, 0.012, 14), fm.food('#b9a07a', 0.5), px, sy + 0.165, 0, false)
      }
    }
  }
  return g
}

/* ---------- small props ---------- */

/** A crate of fruit or vegetables on a shelf or the floor. */
export function produceCrate(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, colour: string, w = 0.42, d = 0.34) {
  const g = at(p, x, y, z, yaw)
  const timber = fm.batten([150, 112, 72], 6, 0.5)
  mesh(g, new BoxGeometry(w, 0.02, d), timber, 0, 0.01, 0, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.018, 0.16, d), timber, (sx * w) / 2, 0.08, 0, false)
  for (const sz of [-1, 1]) mesh(g, new BoxGeometry(w, 0.16, 0.018), timber, 0, 0.08, (sz * d) / 2, false)
  for (let i = 0; i < 12; i++) {
    const r = ((Math.sin(i * 17.31 + x) * 43758.5453) % 1 + 1) % 1
    const r2 = ((Math.sin(i * 9.13 + z) * 43758.5453) % 1 + 1) % 1
    mesh(g, new SphereGeometry(0.045 + r * 0.015, 10, 7), fm.food(colour, 0.6), (r - 0.5) * (w - 0.14), 0.07 + r2 * 0.08, (r2 - 0.5) * (d - 0.12), false)
  }
  return g
}

/** A stack of paper cups or bowls beside a counter. */
export function cupStack(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, n = 8, r = 0.042, tint = '#f2efe8') {
  const g = at(p, x, y, z)
  for (let i = 0; i < n; i++) mesh(g, new CylinderGeometry(r, r * 0.8, 0.03 + i * 0.012, 12), fm.food(tint, 0.5), 0, 0.02 + i * 0.012, 0, false)
  return g
}

/** A round brass tiffin carrier, stacked. */
export function tiffin(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, tiers = 3) {
  const g = at(p, x, y, z)
  const brass = fm.std({ color: '#b9892f', metalness: 0.8, roughness: 0.32 }, 1.0)
  for (let i = 0; i < tiers; i++) mesh(g, new CylinderGeometry(0.085, 0.085, 0.085, 18), brass, 0, 0.045 + i * 0.088, 0, false)
  mesh(g, new CylinderGeometry(0.088, 0.088, 0.014, 18), brass, 0, 0.045 + tiers * 0.088, 0, false)
  mesh(g, new TorusGeometry(0.055, 0.005, 6, 16, PI), brass, 0, 0.06 + tiers * 0.088, 0, false).rotation.y = PI / 2
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.008, tiers * 0.088 + 0.02, 0.012), brass, sx * 0.09, 0.05 + (tiers * 0.088) / 2, 0, false)
  return g
}

/** A domed cloche over a cake stand, on a counter. */
export function cakeDome(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, r = 0.16, colour = '#d8b08a') {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(r * 1.15, r * 1.15, 0.02, 24), fm.counterPale, 0, 0.01, 0, false)
  mesh(g, new CylinderGeometry(r, r, 0.12, 24), fm.food(colour, 0.6), 0, 0.08, 0, false)
  mesh(g, new CylinderGeometry(r * 0.96, r * 0.96, 0.02, 24), fm.food('#f0e6d2', 0.6), 0, 0.15, 0, false)
  mesh(g, new SphereGeometry(r * 1.2, 20, 12, 0, PI * 2, 0, PI / 2), fm.glass, 0, 0.02, 0, false)
  mesh(g, new SphereGeometry(0.018, 10, 7), fm.brass, 0, r * 1.22 + 0.02, 0, false)
  return g
}

/** A ring of cut fruit or a garnish bowl on a counter. */
export function garnishBowl(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, colour: string, r = 0.11) {
  const g = at(p, x, y, z)
  mesh(g, new CylinderGeometry(r, r * 0.8, 0.07, 18), fm.inox, 0, 0.035, 0, false)
  mesh(g, new CircleGeometry(r * 0.92, 18), fm.food(colour, 0.6), 0, 0.068, 0, false).rotation.x = -PI / 2
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    mesh(g, new SphereGeometry(0.022, 8, 6), fm.food(colour, 0.5), Math.cos(a) * r * 0.5, 0.08, Math.sin(a) * r * 0.5, false)
  }
  return g
}

/** A hanging rail of lit ring pendants over a counter or a table. */
export function ringPendants(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, n: number, pitch: number, drop: number, r = 0.22) {
  const g = at(p, x, y, z, yaw)
  for (let i = 0; i < n; i++) {
    const px = (i - (n - 1) / 2) * pitch
    mesh(g, new CylinderGeometry(0.006, 0.006, drop, 6), fm.inoxDark, px, drop / 2, 0, false)
    mesh(g, new TorusGeometry(r, 0.022, 8, 28), fm.brass, px, 0, 0, false).rotation.x = PI / 2
    mesh(g, new TorusGeometry(r, 0.012, 6, 28), fm.warmStrip, px, -0.014, 0, false).rotation.x = PI / 2
  }
  return g
}

/** A lit shelf of bottles and glassware behind a bar. */
export function bottleShelf(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, tiers: number, back: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, tiers * 0.4 + 0.1, 0.06), back, 0, (tiers * 0.4) / 2, -0.07, false)
  for (let t = 0; t < tiers; t++) {
    const sy = t * 0.4
    mesh(g, new BoxGeometry(w, 0.03, 0.24), fm.counterPale, 0, sy, 0, false)
    mesh(g, new BoxGeometry(w + 0.01, 0.012, 0.25), fm.brass, 0, sy + 0.021, 0, false)
    mesh(g, new BoxGeometry(w - 0.05, 0.012, 0.02), fm.warmStrip, 0, sy + 0.035, -0.1, false)
    const n = Math.max(4, Math.round(w / 0.12))
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + ((i + 0.5) * w) / n
      const r = ((Math.sin((t * 13 + i) * 3.77) * 43758.5453) % 1 + 1) % 1
      if (r < 0.6) {
        mesh(g, new CylinderGeometry(0.032, 0.032, 0.2, 10), fm.food(['#c9622a', '#2f7a44', '#d8a52c', '#8d3b1e'][i % 4], 0.3), px, sy + 0.11, 0, false)
        mesh(g, new CylinderGeometry(0.012, 0.016, 0.07, 8), fm.food('#e8e2d4', 0.3), px, sy + 0.24, 0, false)
      } else {
        mesh(g, new CylinderGeometry(0.038, 0.028, 0.12, 12), fm.glass, px, sy + 0.07, 0, false)
      }
    }
  }
  return g
}

/** A round brass ring with the outlet's spice jars, hung as a back-bar feature. */
export function spiceRack(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, 0.03, 0.2), fm.batten([120, 84, 52], 8, 0.6), 0, 0, 0, false)
  const n = Math.max(4, Math.round(w / 0.17))
  const spices = ['#b5431f', '#d6a71f', '#7c8f33', '#8a5a2a', '#c96a1f', '#5d4126']
  for (let i = 0; i < n; i++) {
    const px = -w / 2 + ((i + 0.5) * w) / n
    mesh(g, new CylinderGeometry(0.055, 0.055, 0.16, 14), fm.glass, px, 0.1, 0, false)
    mesh(g, new CylinderGeometry(0.05, 0.05, 0.1, 14), fm.food(spices[i % spices.length], 0.85), px, 0.07, 0, false)
    mesh(g, new CylinderGeometry(0.057, 0.057, 0.018, 14), fm.brass, px, 0.19, 0, false)
  }
  return g
}

/** A lit niche of plates and bowls in a side wall. */
export function crockeryNiche(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, h: number, back: Material) {
  const g = at(p, x, y, z, yaw)
  mesh(g, new BoxGeometry(w, h, 0.06), back, 0, h / 2, -0.09, false)
  for (const sx of [-1, 1]) mesh(g, new BoxGeometry(0.06, h, 0.14), fm.brass, (sx * w) / 2, h / 2, -0.05, false)
  mesh(g, new BoxGeometry(w + 0.12, 0.06, 0.14), fm.brass, 0, h, -0.05, false)
  mesh(g, new BoxGeometry(w + 0.12, 0.06, 0.14), fm.brass, 0, 0, -0.05, false)
  const tiers = Math.max(2, Math.floor(h / 0.42))
  for (let t = 0; t < tiers; t++) {
    const sy = 0.12 + (t * (h - 0.2)) / tiers
    mesh(g, new BoxGeometry(w - 0.06, 0.02, 0.2), fm.brass, 0, sy, -0.02, false)
    mesh(g, new BoxGeometry(w - 0.12, 0.012, 0.02), fm.warmStrip, 0, sy + 0.012, -0.1, false)
    const n = Math.max(2, Math.round(w / 0.3))
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + ((i + 0.5) * w) / n
      for (let k = 0; k < 4; k++) mesh(g, new CylinderGeometry(0.1, 0.1, 0.012, 16), fm.food(k % 2 ? '#f0ece4' : '#e6ded2', 0.4), px, sy + 0.02 + k * 0.014, -0.02, false)
    }
  }
  return g
}

/** A rolled awning over a counter, as a market stall has. */
export function awning(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, yaw: number, w: number, reach: number, stripe: Material) {
  const g = at(p, x, y, z, yaw)
  const slope = at(g, 0, 0, 0)
  slope.rotation.x = -0.42
  mesh(slope, new BoxGeometry(w, 0.025, reach), stripe, 0, 0, reach / 2, false)
  mesh(g, new CylinderGeometry(0.05, 0.05, w, 14), fm.inoxDark, 0, 0.04, 0, false).rotation.z = PI / 2
  const lip = at(g, 0, -Math.sin(0.42) * reach, Math.cos(0.42) * reach)
  mesh(lip, new BoxGeometry(w, 0.16, 0.02), stripe, 0, -0.08, 0, false)
  mesh(lip, new CylinderGeometry(0.018, 0.018, w, 10), fm.brass, 0, -0.16, 0, false).rotation.z = PI / 2
  return g
}

/** A small round-ended chalkboard on an easel, outside a counter. */
export function aBoard(fm: FoodMaterials, p: Object3D, key: string, x: number, y: number, z: number, yaw: number, line: string, sub: string, accent: string) {
  const g = at(p, x, y, z, yaw)
  const timber = fm.batten([92, 64, 40], 5, 0.5)
  for (const s of [-1, 1]) {
    const leaf = at(g, 0, 0, s * 0.12)
    leaf.rotation.x = s * 0.18
    mesh(leaf, new BoxGeometry(0.66, 1.05, 0.035), timber, 0, 0.53, 0, false)
    mesh(leaf, new BoxGeometry(0.56, 0.9, 0.012), fm.std({ color: '#15171a', roughness: 0.85 }, 0.05), 0, 0.55, s * 0.024, false)
    mesh(leaf, new PlaneGeometry(0.5, 0.34), panel(fm, `ab_${key}`, 384, 262, priceCard(line, sub, '#15171a', '#f3ecdd', accent), 0.9), 0, 0.62, s * 0.032, false).rotation.y = s > 0 ? 0 : PI
  }
  return g
}

/** A ring of brass trim let into the floor, marking a kiosk's pad. */
export function padRing(fm: FoodMaterials, p: Object3D, x: number, y: number, z: number, r: number) {
  const g = at(p, x, y, z)
  mesh(g, new RingGeometry(r, r + 0.05, 56), fm.brass, 0, 0.006, 0, false).rotation.x = -PI / 2
  return g
}
