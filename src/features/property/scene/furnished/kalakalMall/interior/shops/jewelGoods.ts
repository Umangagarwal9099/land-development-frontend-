import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry, MeshPhysicalMaterial, MeshStandardMaterial, OctahedronGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type Material, type Object3D } from 'three'
import type { FloorCtx } from '../shell'
import { lathe } from './cafe'
import { at, mesh, PI } from './kit'

/*
 * The jewellery of SHARA (2-07), made to its real sizes: black velvet busts and necklaces round
 * their necks (a diamond rivière graduated to the centre, a temple necklace of gold coins with its
 * Lakshmi pendant, a polki choker with emerald drops, a solitaire on a fine chain, layered gold
 * chains, a South Sea pearl strand); rings (a platinum solitaire on its four claws, a halo, an
 * emerald cocktail ring, a plain band); earrings (jhumkas, studs, ruby drops); bangles, a diamond
 * kada, a tennis bracelet; velvet boxes with lids that lift; velvet trays. Diamonds are cut as
 * brilliants (a crown over a pavilion, flat-faceted) with a little fire; gold, rose gold and
 * platinum are polished metals.
 */

export function jewelMaterials(e: FloorCtx) {
  const env = e.m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.5) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  return {
    std,
    phys,
    gold22: std({ color: '#e7b45a', metalness: 1, roughness: 0.14 }, 1.5),
    gold18: std({ color: '#e3c07a', metalness: 1, roughness: 0.12 }, 1.5),
    rose: std({ color: '#e5a98e', metalness: 1, roughness: 0.14 }, 1.5),
    platinum: std({ color: '#e4e6e9', metalness: 1, roughness: 0.1 }, 1.6),
    diamond: phys({ color: '#ffffff', metalness: 0.25, roughness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 2.2, flatShading: true }, 3.5),
    polki: phys({ color: '#f4f1e8', metalness: 0.3, roughness: 0.08, clearcoat: 1, flatShading: true }, 2.0),
    emerald: phys({ color: '#0f8a4c', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.88, flatShading: true }, 1.8),
    ruby: phys({ color: '#b3122e', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.9, flatShading: true }, 1.8),
    pearl: phys({ color: '#f6f0e4', roughness: 0.18, clearcoat: 1, sheen: 1, sheenColor: '#ffe9f0', iridescence: 0.6 }, 1.0),
    velvet: phys({ color: '#141214', roughness: 0.9, sheen: 1, sheenRoughness: 0.5, sheenColor: '#5a5560' }, 0.04),
    velvetCream: phys({ color: '#e9e0cf', roughness: 0.9, sheen: 0.8, sheenColor: '#ffffff' }, 0.05),
    satin: phys({ color: '#efe6d6', roughness: 0.35, sheen: 1, sheenColor: '#ffffff' }, 0.2),
  }
}
export type JM = ReturnType<typeof jewelMaterials>

/* ---------- stones ---------- */

/** A round brilliant of diameter d: its crown and table over the pavilion, faceted. Table up. */
export function brilliant(M: JM, p: Object3D, d: number, x: number, y: number, z: number, mat?: Material) {
  const g = at(p, x, y, z, 0)
  const r = d / 2
  mesh(g, new CylinderGeometry(r * 0.56, r, r * 0.32, 8), mat ?? M.diamond, 0, r * 0.16, 0, false)
  mesh(g, new CylinderGeometry(r, 0.0001, r * 0.86, 8), mat ?? M.diamond, 0, -r * 0.43, 0, false)
  return g
}
/** A pear drop of length l, point up. */
function pear(_M: JM, p: Object3D, l: number, mat: Material, x: number, y: number, z: number) {
  const g = mesh(p, new SphereGeometry(l * 0.35, 10, 8), mat, x, y, z, false)
  g.scale.set(1, 1.45, 0.65)
  return g
}

/* ---------- busts and necklaces ---------- */

/** A black velvet necklace bust, front to +z: a weighted foot, the neck rising from the shoulders. */
export function bust(M: JM, p: Object3D, h = 1) {
  const g = new Group()
  p.add(g)
  g.scale.setScalar(h)
  lathe(g, [[0.001, 0], [0.06, 0], [0.062, 0.012], [0.03, 0.025], [0.022, 0.06]], M.velvet, 0, 0, 0, 32)
  const torso = new LatheGeometry([[0.022, 0.06], [0.07, 0.1], [0.1, 0.14], [0.105, 0.17], [0.085, 0.2], [0.045, 0.225], [0.034, 0.24], [0.033, 0.3], [0.03, 0.31], [0.001, 0.312]].map(([a, b]) => new Vector2(a, b)), 40)
  const m = mesh(g, torso, M.velvet, 0, 0, 0)
  m.scale.z = 0.5
  return g
}
/** The curve a necklace lies along on the bust: round the neck at the back, dropping to a V at the front. */
function neckCurve(drop: number, spread = 1, y0 = 0.255) {
  const pts: Vector3[] = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const a = (t - 0.5) * PI * 1.15
    const x = 0.062 * spread * Math.sin(a)
    const y = y0 - drop * Math.pow(Math.max(0, Math.cos(a)), 2.2)
    const zz = 0.022 + 0.03 * Math.cos(a) + drop * 0.12 * Math.cos(a)
    pts.push(new Vector3(x, y, zz))
  }
  return new CatmullRomCurve3(pts)
}

export type NecklaceKind = 'riviera' | 'temple' | 'polki' | 'solitaire' | 'layered' | 'pearl'
/** A necklace on its bust; returns the group (bust and necklace). */
export function necklaceOnBust(M: JM, p: Object3D, kind: NecklaceKind) {
  const g = new Group()
  p.add(g)
  bust(M, g)
  const n = new Group()
  g.add(n)
  switch (kind) {
    case 'riviera': {
      const c = neckCurve(0.06, 1.05)
      mesh(n, new TubeGeometry(c, 60, 0.0012, 5, false), M.platinum, 0, 0, 0, false)
      for (let i = 0; i <= 26; i++) {
        const t = 0.12 + (i / 26) * 0.76
        const q = c.getPoint(t)
        const size = 0.0035 + 0.0045 * Math.pow(Math.sin(PI * (t - 0.12) / 0.76), 1.5)
        const s = brilliant(M, n, size, q.x, q.y, q.z + 0.002)
        s.rotation.x = PI / 2 - 0.3
      }
      pear(M, n, 0.016, M.diamond, 0, c.getPoint(0.5).y - 0.012, c.getPoint(0.5).z + 0.004)
      break
    }
    case 'temple': {
      const c = neckCurve(0.075, 1.1)
      mesh(n, new TubeGeometry(c, 60, 0.0028, 6, false), M.gold22, 0, 0, 0, false)
      for (let i = 0; i <= 30; i++) {
        const t = 0.1 + (i / 30) * 0.8
        const q = c.getPoint(t)
        const coin = mesh(n, new CylinderGeometry(0.006, 0.006, 0.0012, 16), M.gold22, q.x, q.y - 0.008, q.z + 0.002, false)
        coin.rotation.x = PI / 2 - 0.2
      }
      const q = c.getPoint(0.5)
      const pd = mesh(n, new CylinderGeometry(0.018, 0.018, 0.003, 24), M.gold22, q.x, q.y - 0.025, q.z + 0.004, false)
      pd.rotation.x = PI / 2 - 0.2
      mesh(n, new TorusGeometry(0.018, 0.0018, 6, 24), M.gold22, q.x, q.y - 0.025, q.z + 0.006, false)
      brilliant(M, n, 0.008, q.x, q.y - 0.025, q.z + 0.008, M.ruby).rotation.x = PI / 2
      for (let i = 0; i < 5; i++) mesh(n, new SphereGeometry(0.0022, 8, 6), M.gold22, q.x - 0.012 + i * 0.006, q.y - 0.046, q.z + 0.004, false)
      break
    }
    case 'polki': {
      const c = neckCurve(0.03, 1.08, 0.262)
      for (let i = 0; i <= 22; i++) {
        const t = 0.1 + (i / 22) * 0.8
        const q = c.getPoint(t)
        const seg = mesh(n, new BoxGeometry(0.009, 0.012, 0.002), M.gold22, q.x, q.y, q.z + 0.001, false)
        seg.rotation.y = Math.atan2(q.x, 0.06) * 0.8
        const st = mesh(n, new CylinderGeometry(0.0042, 0.0042, 0.0012, 8), M.polki, q.x, q.y, q.z + 0.003, false)
        st.rotation.x = PI / 2
        if (i % 2 === 0) pear(M, n, 0.008, M.emerald, q.x, q.y - 0.012, q.z + 0.003)
      }
      break
    }
    case 'solitaire': {
      const c = neckCurve(0.07, 1.0)
      mesh(n, new TubeGeometry(c, 60, 0.0007, 4, false), M.gold18, 0, 0, 0, false)
      const q = c.getPoint(0.5)
      mesh(n, new TorusGeometry(0.004, 0.0008, 4, 12), M.gold18, q.x, q.y - 0.003, q.z + 0.002, false)
      brilliant(M, n, 0.0085, q.x, q.y - 0.011, q.z + 0.004).rotation.x = PI / 2 - 0.2
      break
    }
    case 'layered': {
      for (const [d, r] of [[0.035, 0.0011], [0.06, 0.0014], [0.085, 0.0018]] as const) mesh(n, new TubeGeometry(neckCurve(d, 1 + d), 60, r, 5, false), M.gold22, 0, 0, 0, false)
      const q = neckCurve(0.085, 1.085).getPoint(0.5)
      mesh(n, new CylinderGeometry(0.008, 0.008, 0.0015, 16), M.gold22, q.x, q.y - 0.01, q.z + 0.003, false).rotation.x = PI / 2
      break
    }
    case 'pearl': {
      const c = neckCurve(0.055, 1.05)
      for (let i = 0; i <= 34; i++) {
        const q = c.getPoint(0.08 + (i / 34) * 0.84)
        mesh(n, new SphereGeometry(0.0042, 12, 10), M.pearl, q.x, q.y, q.z + 0.002, false)
      }
      break
    }
  }
  return g
}

/* ---------- rings, earrings, bangles ---------- */

export type RingKind = 'sol' | 'halo' | 'emerald' | 'band'
/** A ring standing upright in a slot (its head up), the band in the xz plane turned to face +z. */
export function ring(M: JM, p: Object3D, kind: RingKind) {
  const g = new Group()
  p.add(g)
  const metal = kind === 'sol' ? M.platinum : kind === 'halo' ? M.rose : kind === 'band' ? M.gold22 : M.gold18
  const r = 0.009
  const band = mesh(g, new TorusGeometry(r, kind === 'band' ? 0.0022 : 0.0012, 10, 40), metal, 0, r, 0)
  band.scale.z = kind === 'band' ? 1.8 : 1.4
  if (kind === 'band') return g
  const top = 2 * r + 0.001
  if (kind === 'emerald') {
    const e = mesh(g, new BoxGeometry(0.009, 0.004, 0.007), M.emerald, 0, top + 0.003, 0, false)
    e.rotation.y = PI / 2
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2
      brilliant(M, g, 0.0018, Math.cos(a) * 0.0065, top + 0.002, Math.sin(a) * 0.006)
    }
  } else {
    const s = kind === 'sol' ? 0.0068 : 0.005
    brilliant(M, g, s, 0, top + 0.004, 0)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI / 4
      mesh(g, new CylinderGeometry(0.0005, 0.0005, 0.006, 4), metal, Math.cos(a) * s * 0.45, top + 0.002, Math.sin(a) * s * 0.45, false)
    }
    if (kind === 'halo') for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2
      brilliant(M, g, 0.0014, Math.cos(a) * 0.0042, top + 0.003, Math.sin(a) * 0.0042)
    }
  }
  return g
}

export type EarKind = 'jhumka' | 'studs' | 'drops'
/** A pair of earrings on a small cream pad, side by side. */
export function earrings(M: JM, p: Object3D, kind: EarKind) {
  const g = new Group()
  p.add(g)
  for (const sx of [-1, 1]) {
    const e = at(g, sx * 0.016, 0, 0, 0)
    if (kind === 'studs') brilliant(M, e, 0.006, 0, 0.004, 0).rotation.x = PI / 2
    else if (kind === 'drops') {
      brilliant(M, e, 0.004, 0, 0.032, 0).rotation.x = PI / 2
      mesh(e, new CylinderGeometry(0.0006, 0.0006, 0.008, 4), M.gold18, 0, 0.026, 0, false)
      pear(M, e, 0.016, M.ruby, 0, 0.014, 0)
    } else {
      // A jhumka: a stud of gold, a bell beneath it, a fringe of tiny beads.
      mesh(e, new CylinderGeometry(0.006, 0.006, 0.002, 16), M.gold22, 0, 0.045, 0, false).rotation.x = PI / 2
      lathe(e, [[0.001, 0.038], [0.004, 0.036], [0.01, 0.02], [0.013, 0.012], [0.0128, 0.011], [0.001, 0.011]], M.gold22, 0, 0, 0, 20)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2
        mesh(e, new SphereGeometry(0.0014, 6, 4), M.gold22, Math.cos(a) * 0.012, 0.008, Math.sin(a) * 0.012, false)
      }
    }
  }
  return g
}
/** Bangles: a pair of gold bangles standing on edge, or a diamond kada, or a tennis bracelet lying flat. */
export function bangles(M: JM, p: Object3D, kind: 'pair' | 'kada' | 'tennis') {
  const g = new Group()
  p.add(g)
  if (kind === 'tennis') {
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * PI * 2
      const x = Math.cos(a) * 0.03
      const z = Math.sin(a) * 0.026
      mesh(g, new BoxGeometry(0.0042, 0.003, 0.0042), M.platinum, x, 0.0015, z, false)
      brilliant(M, g, 0.0034, x, 0.004, z)
    }
    return g
  }
  const r = 0.03
  for (const dz of kind === 'pair' ? [-0.006, 0.006] : [0]) {
    const b = mesh(g, new TorusGeometry(r, kind === 'kada' ? 0.0045 : 0.0028, 12, 64), M.gold22, 0, r + 0.004, dz)
    b.scale.z = kind === 'kada' ? 2.2 : 1.6
    if (kind === 'kada') for (let i = 0; i < 30; i++) {
      const a = (i / 30) * PI * 2
      brilliant(M, g, 0.0032, Math.cos(a) * (r + 0.004), r + 0.004 + Math.sin(a) * (r + 0.004), 0.006).rotation.x = PI / 2
    }
  }
  return g
}

/* ---------- boxes and trays ---------- */

/** A black velvet box, its lid hinged at the back (a door_ that lifts), a cream satin slot inside. */
export function box(M: JM, p: Object3D, w: number, d: number, id: string) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(w, 0.035, d), M.velvet, 0, 0.0175, 0)
  mesh(g, new BoxGeometry(w - 0.01, 0.003, d - 0.01), M.satin, 0, 0.036, 0, false)
  const lid = new Group()
  lid.name = `door_shara_${id}_lid`
  lid.userData.label = 'Box lid'
  lid.userData.axis = 'x'
  lid.userData.openAngle = 1.55
  lid.position.set(0, 0.035, -d / 2)
  lid.rotation.x = -1.6
  g.add(lid)
  mesh(lid, new BoxGeometry(w, 0.022, d), M.velvet, 0, 0.011, d / 2).userData.front = true
  mesh(lid, new BoxGeometry(w - 0.01, 0.002, d - 0.01), M.satin, 0, -0.0005, d / 2, false)
  return g
}
/** A velvet tray for a vitrine. */
export function tray(M: JM, p: Object3D, w: number, d: number, cream = false) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(w, 0.016, d), cream ? M.velvetCream : M.velvet, 0, 0.008, 0)
  return g
}
void OctahedronGeometry
