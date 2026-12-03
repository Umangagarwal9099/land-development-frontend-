import { CylinderGeometry, Group, Mesh, type Material, type Object3D } from 'three'
import type { Area } from './interact'

/*
 * The banquet furniture itself, shared by the hall that uses it and the store that keeps it: the
 * gilt chiavari chair with its ivory cushion, the round table of ten under its floor-length linen,
 * and the trestle table. Each is built in its own local frame and placed by the caller.
 */

const PI = Math.PI

/**
 * A chiavari chair: turned gilt spindles, a ladder back of five rungs, an ivory cushion; facing
 * local +z, standing on y = 0. The classic five-star ballroom chair.
 */
export function chiavari(a: Area, p: Object3D, x: number, y: number, z: number, ry: number, cushion = true) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, y, z)
  c.rotation.y = ry
  p.add(c)
  const gilt = m.gilt
  // Four legs, the back two running on up into the back's uprights.
  for (const [lx, lz] of [[-0.19, 0.2], [0.19, 0.2]]) h.cyl(c, 0.013, 0.011, 0.45, gilt, lx, 0.225, lz, 8)
  for (const lx of [-0.18, 0.18]) {
    const up = h.cyl(c, 0.013, 0.011, 0.92, gilt, lx, 0.46, -0.19, 8)
    up.rotation.x = -0.06
  }
  // Seat frame and stretchers.
  h.box(c, 0.42, 0.03, 0.03, gilt, 0, 0.45, 0.2)
  h.box(c, 0.38, 0.03, 0.03, gilt, 0, 0.45, -0.19)
  for (const s of [-1, 1]) h.box(c, 0.03, 0.03, 0.4, gilt, s * 0.19, 0.45, 0.0)
  h.box(c, 0.38, 0.012, 0.012, gilt, 0, 0.2, 0.2)
  h.box(c, 0.36, 0.012, 0.012, gilt, 0, 0.2, -0.19)
  // The ladder back: a top rail and spindled rungs.
  h.box(c, 0.38, 0.05, 0.022, gilt, 0, 0.9, -0.215)
  for (let i = 0; i < 3; i++) h.box(c, 0.36, 0.012, 0.014, gilt, 0, 0.58 + i * 0.1, -0.205)
  for (let i = -2; i <= 2; i++) h.cyl(c, 0.006, 0.006, 0.2, gilt, i * 0.065, 0.68, -0.205, 6)
  if (cushion) h.soft(c, 0.4, 0.05, 0.4, 0.02, m.ivory, 0, 0.485, 0.01)
  return c
}

/** A banquet round under floor-length linen: the cloth is a drum falling to the floor. */
export function roundTable(a: Area, p: Object3D, x: number, y: number, z: number, r: number, cloth: Material = a.x.linenCloth) {
  const { h } = a
  const c = new Group()
  c.position.set(x, y, z)
  p.add(c)
  h.cyl(c, r + 0.005, r + 0.005, 0.03, cloth, 0, 0.745, 0, 56)
  // The drop: a skirt with soft folds, a fraction wider at the floor.
  const skirt = new Mesh(new CylinderGeometry(r + 0.01, r + 0.06, 0.75, 72, 1, true), cloth)
  skirt.position.y = 0.375
  c.add(skirt)
  const n = 24
  for (let i = 0; i < n; i++) {
    const t = (i / n) * PI * 2
    const fold = new Mesh(new CylinderGeometry(0.012, 0.03, 0.72, 6), cloth)
    fold.position.set(Math.cos(t) * (r + 0.03), 0.37, Math.sin(t) * (r + 0.03))
    fold.rotation.set(Math.sin(t) * 0.04, 0, -Math.cos(t) * 0.04)
    c.add(fold)
  }
  return c
}

/** A folded trestle table, 1.8 × 0.75 m, standing on its edge. */
export function trestle(a: Area, p: Object3D, x: number, y: number, z: number, ry: number) {
  const { h, f, x: m } = a
  const c = new Group()
  c.position.set(x, y, z)
  c.rotation.y = ry
  p.add(c)
  h.box(c, 1.8, 0.75, 0.04, f.walnut, 0, 0.4, 0)
  h.box(c, 1.6, 0.6, 0.03, m.steelDark, 0, 0.42, 0.035)
  return c
}

/** A stack of chiavari chairs, `n` high, nested one on another as they are carried. */
export function chairStack(a: Area, p: Object3D, x: number, y: number, z: number, ry: number, n: number) {
  for (let i = 0; i < n; i++) chiavari(a, p, x, y + i * 0.095, z + i * 0.012, ry, i === n - 1)
}
