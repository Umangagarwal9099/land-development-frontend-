import { BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, type Material, type Object3D } from 'three'
import type { FloorCtx } from '../shell'
import { at, mesh, PI } from './kit'

/*
 * CHANEL's fragrances for the boutique at 2-11, each bottle made to its real proportions: the N°5
 * flacon with its chamfered shoulders and the faceted stopper cut like the Place Vendôme; Coco
 * Mademoiselle's softened block and clear cap; Chance's round flacon; Gabrielle's thin-walled
 * rectangle; Bleu de Chanel's deep blue glass and black magnetic cap; Allure Homme Sport; a Les
 * Exclusifs bottle; the white bottles of the bath and body line; the white boxes and gift sets with
 * black grosgrain. Glass is clear with the juice inside at its fill level; labels are printed on
 * small canvases in the house's typography. Each stands on local y = 0, its front to +z.
 */

const SERIF = '"Cormorant Garamond", Didot, Georgia, serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

export type BottleKind = 'n5' | 'coco' | 'chance' | 'gabrielle' | 'bleu' | 'allure' | 'exclusif' | 'body' | 'lotion'

export function chanelMaterials(e: FloorCtx) {
  const env = e.m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.5) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const juices = new Map<string, Material>()
  const labels = new Map<string, Material>()
  return {
    std,
    phys,
    glass: phys({ color: '#f4f7f6', roughness: 0.02, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, ior: 1.5, specularIntensity: 1 }, 1.8),
    glassEdge: phys({ color: '#d9e3e1', roughness: 0.02, transparent: true, opacity: 0.34, clearcoat: 1, depthWrite: false }, 1.9),
    crystal: phys({ color: '#e9eeee', roughness: 0.02, transparent: true, opacity: 0.32, clearcoat: 1, flatShading: true, depthWrite: false }, 2.2),
    blueGlass: phys({ color: '#14244a', roughness: 0.05, transparent: true, opacity: 0.9, clearcoat: 1 }, 1.4),
    black: phys({ color: '#0d0d0e', roughness: 0.12, clearcoat: 1 }, 1.0),
    blackMatte: std({ color: '#121212', roughness: 0.5 }, 0.3),
    silver: std({ color: '#d9dcdf', metalness: 1, roughness: 0.12 }, 1.4),
    gold: std({ color: '#d8b46e', metalness: 1, roughness: 0.18 }, 1.3),
    whiteGloss: phys({ color: '#f8f7f4', roughness: 0.2, clearcoat: 0.8 }, 0.6),
    whiteCard: std({ color: '#f6f4ef', roughness: 0.55 }, 0.2),
    grosgrain: std({ color: '#101010', roughness: 0.7 }, 0.1),
    juice: (hex: string) => {
      let j = juices.get(hex)
      if (!j) juices.set(hex, (j = phys({ color: hex, roughness: 0.05, transparent: true, opacity: 0.72, depthWrite: false }, 0.6)))
      return j
    },
    /** A printed label: lines of type on a ground (or clear). Cached by its text. */
    label: (lines: [string, number, 'serif' | 'sans', number?][], ground: string | null, ink: string, w = 256, h = 256) => {
      const key = `${lines.map((l) => l[0]).join('|')}|${ground}|${ink}|${w}x${h}`
      let m = labels.get(key)
      if (m) return m
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const g = c.getContext('2d')!
      if (ground) {
        g.fillStyle = ground
        g.fillRect(0, 0, w, h)
      } else g.clearRect(0, 0, w, h)
      g.fillStyle = ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      let y = 0
      const total = lines.reduce((a, l) => a + l[1] * h * 1.25, 0)
      y = (h - total) / 2
      for (const [t, size, face, spacing] of lines) {
        const px = size * h
        g.font = `${face === 'serif' ? 600 : 600} ${px}px ${face === 'serif' ? SERIF : SANS}`
        ;(g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(spacing ?? 0) * px}px`
        g.fillText(t, w / 2, y + px * 0.65, w * 0.94)
        y += px * 1.25
      }
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      t.anisotropy = 8
      m = std({ map: t, transparent: !ground, alphaTest: ground ? 0 : 0.3, roughness: 0.4 }, 0.3)
      labels.set(key, m)
      return m
    },
  }
}
export type CM = ReturnType<typeof chanelMaterials>

/** A rounded rectangle w × h, its base at y0, centred on x. */
function rrect(w: number, h: number, r: number, y0 = 0) {
  const s = new Shape()
  s.moveTo(-w / 2 + r, y0)
  s.lineTo(w / 2 - r, y0)
  s.quadraticCurveTo(w / 2, y0, w / 2, y0 + r)
  s.lineTo(w / 2, y0 + h - r)
  s.quadraticCurveTo(w / 2, y0 + h, w / 2 - r, y0 + h)
  s.lineTo(-w / 2 + r, y0 + h)
  s.quadraticCurveTo(-w / 2, y0 + h, -w / 2, y0 + h - r)
  s.lineTo(-w / 2, y0 + r)
  s.quadraticCurveTo(-w / 2, y0, -w / 2 + r, y0)
  return s
}
/** A block w × h × d with chamfered (one segment) or rounded (several) edges, base on y = 0. */
function block(w: number, h: number, d: number, bevel: number, segs = 1, r = 0.002) {
  const g = new ExtrudeGeometry(rrect(w - 2 * bevel, h - 2 * bevel, r, bevel), { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: segs, curveSegments: 4 })
  g.translate(0, 0, -(d - 2 * bevel) / 2)
  return g
}

export interface BottleLook {
  kind: BottleKind
  /** Volume, to scale the flacon (100 ml = 1). */
  ml: number
  juice: string
  label: Material
  tester?: boolean
}

/** One bottle. Returns its group and its height. */
export function bottle(M: CM, p: Object3D, b: BottleLook) {
  const g = new Group()
  p.add(g)
  const s = Math.cbrt(b.ml / 100)
  const k = new Group()
  k.scale.setScalar(s)
  g.add(k)
  const J = M.juice(b.juice)
  let h = 0.1
  const cap = (geo: Object3D) => {
    if (!b.tester) k.add(geo)
  }
  switch (b.kind) {
    case 'n5': {
      // The flacon: a flat block, its edges chamfered; a thick base; the juice inside; the label;
      // the stopper an octagon cut in facets.
      const w = 0.066
      h = 0.092
      const d = 0.036
      mesh(k, block(w, h, d, 0.005, 1), M.glass, 0, 0, 0, false)
      mesh(k, block(w - 0.012, h * 0.74, d - 0.012, 0.002, 1), J, 0, 0.012, 0, false)
      mesh(k, new BoxGeometry(w - 0.006, 0.008, d - 0.006), M.glassEdge, 0, 0.004, 0, false)
      mesh(k, new PlaneGeometry(0.036, 0.034), b.label, 0, 0.05, d / 2 + 0.0004, false)
      mesh(k, new CylinderGeometry(0.007, 0.008, 0.008, 16), M.gold, 0, h + 0.004, 0, false)
      const st = new Group()
      st.position.y = h + 0.008
      const oct = mesh(st, new CylinderGeometry(0.022, 0.022, 0.016, 8), M.crystal, 0, 0.008, 0, false)
      oct.rotation.y = PI / 8
      oct.scale.z = 0.62
      const top = mesh(st, new CylinderGeometry(0.016, 0.022, 0.006, 8), M.crystal, 0, 0.019, 0, false)
      top.rotation.y = PI / 8
      top.scale.z = 0.62
      cap(st)
      h += 0.03
      break
    }
    case 'coco':
    case 'gabrielle':
    case 'allure':
    case 'exclusif': {
      const dims: Record<string, [number, number, number, number]> = { coco: [0.07, 0.098, 0.036, 0.008], gabrielle: [0.076, 0.1, 0.03, 0.003], allure: [0.06, 0.11, 0.042, 0.006], exclusif: [0.085, 0.135, 0.042, 0.004] }
      const [w, hh, d, bv] = dims[b.kind]
      h = hh
      mesh(k, block(w, h, d, bv, b.kind === 'coco' ? 4 : 1, 0.004), M.glass, 0, 0, 0, false)
      mesh(k, block(w - (b.kind === 'gabrielle' ? 0.006 : 0.014), h * 0.8, d - (b.kind === 'gabrielle' ? 0.006 : 0.014), 0.002, 1), J, 0, b.kind === 'gabrielle' ? 0.004 : 0.01, 0, false)
      mesh(k, new PlaneGeometry(w * 0.62, b.kind === 'exclusif' ? 0.05 : 0.03), b.label, 0, h * 0.48, d / 2 + 0.0004, false)
      mesh(k, new CylinderGeometry(0.007, 0.008, 0.008, 16), b.kind === 'gabrielle' ? M.gold : M.silver, 0, h + 0.004, 0, false)
      const c = new Group()
      c.position.y = h + 0.008
      if (b.kind === 'coco') mesh(c, block(0.04, 0.034, 0.028, 0.004, 3), M.glassEdge, 0, 0, 0, false)
      else if (b.kind === 'gabrielle') mesh(c, block(0.06, 0.014, 0.024, 0.002, 1), M.gold, 0, 0, 0, false)
      else if (b.kind === 'allure') {
        mesh(c, new CylinderGeometry(0.021, 0.021, 0.04, 32), M.black, 0, 0.02, 0, false)
        mesh(c, new CylinderGeometry(0.0215, 0.0215, 0.004, 32), M.silver, 0, 0.004, 0, false)
      } else mesh(c, block(0.05, 0.02, 0.03, 0.002, 1), M.black, 0, 0, 0, false)
      cap(c)
      h += b.kind === 'allure' ? 0.048 : b.kind === 'coco' ? 0.042 : 0.026
      break
    }
    case 'chance': {
      // Round, flattened: a disc of glass on its edge, the pink juice, the round silver cap.
      const r = 0.05
      h = 0.105
      const body = mesh(k, new SphereGeometry(1, 32, 20), M.glass, 0, r + 0.002, 0, false)
      body.scale.set(r, r, 0.024)
      const jj = mesh(k, new SphereGeometry(1, 28, 16, 0, PI * 2, PI * 0.3, PI * 0.7), J, 0, r + 0.002, 0, false)
      jj.scale.set(r * 0.86, r * 0.86, 0.019)
      mesh(k, new PlaneGeometry(0.03, 0.012), b.label, 0, r + 0.005, 0.0245, false)
      const c = new Group()
      c.position.y = 2 * r
      mesh(c, new CylinderGeometry(0.008, 0.008, 0.01, 16), M.silver, 0, 0.005, 0, false)
      const ball = mesh(c, new SphereGeometry(0.019, 24, 16), M.silver, 0, 0.026, 0, false)
      ball.scale.set(1, 0.8, 1)
      cap(c)
      h = 2 * r + 0.04
      break
    }
    case 'bleu': {
      const w = 0.07
      h = 0.1
      const d = 0.037
      mesh(k, block(w, h, d, 0.004, 1), M.blueGlass, 0, 0, 0, false)
      mesh(k, new PlaneGeometry(0.05, 0.03), b.label, 0, h * 0.55, d / 2 + 0.0006, false)
      const c = new Group()
      c.position.y = h
      mesh(c, block(0.048, 0.034, 0.03, 0.003, 2), M.black, 0, 0, 0, false)
      cap(c)
      h += 0.034
      break
    }
    case 'body':
    case 'lotion': {
      // The bath and body line: tall white bottles, a black flip cap (gel) or pump (lotion).
      h = 0.165
      mesh(k, block(0.058, h, 0.036, 0.006, 4, 0.01), M.whiteGloss, 0, 0, 0)
      mesh(k, new PlaneGeometry(0.044, 0.07), b.label, 0, h * 0.5, 0.0185, false)
      if (b.kind === 'body') {
        mesh(k, new CylinderGeometry(0.016, 0.016, 0.028, 24), M.black, 0, h + 0.014, 0, false)
        h += 0.028
      } else {
        mesh(k, new CylinderGeometry(0.014, 0.014, 0.012, 20), M.black, 0, h + 0.006, 0, false)
        mesh(k, new CylinderGeometry(0.004, 0.004, 0.03, 10), M.black, 0, h + 0.025, 0, false)
        mesh(k, new BoxGeometry(0.012, 0.01, 0.034), M.black, 0, h + 0.042, 0.01, false)
        h += 0.05
      }
      break
    }
  }
  g.userData.h = h * s
  return g
}

/** A boxed fragrance: the white box, black edges, its name. */
export function box(M: CM, p: Object3D, w: number, h: number, d: number, label: Material) {
  const g = new Group()
  p.add(g)
  mesh(g, new BoxGeometry(w, h, d), M.whiteCard, 0, h / 2, 0)
  for (const sy of [0.002, h - 0.002]) {
    mesh(g, new BoxGeometry(w + 0.001, 0.003, 0.001), M.grosgrain, 0, sy, d / 2 + 0.0002, false)
  }
  mesh(g, new PlaneGeometry(w * 0.8, h * 0.5), label, 0, h * 0.55, d / 2 + 0.0008, false)
  return g
}
/** A gift set: a deeper white box tied with black grosgrain and a white camellia. */
export function giftSet(M: CM, p: Object3D, w: number, h: number, d: number, label: Material) {
  const g = box(M, p, w, h, d, label)
  mesh(g, new BoxGeometry(w + 0.002, 0.012, d + 0.002), M.grosgrain, 0, h * 0.5, 0, false)
  mesh(g, new BoxGeometry(0.012, h + 0.002, d + 0.002), M.grosgrain, w * 0.28, h / 2, 0, false)
  const cam = at(g, w * 0.28, h + 0.006, 0, 0)
  for (let i = 0; i < 8; i++) {
    const pe = mesh(cam, new SphereGeometry(0.012, 10, 6), M.whiteGloss, Math.cos((i / 8) * PI * 2) * 0.008, 0, Math.sin((i / 8) * PI * 2) * 0.008, false)
    pe.scale.set(1, 0.35, 0.8)
    pe.rotation.y = (i / 8) * PI * 2
  }
  mesh(cam, new SphereGeometry(0.008, 10, 8), M.whiteGloss, 0, 0.004, 0, false)
  return g
}
/** A tester stand: a clear acrylic block on which the testers stand, a cup of blotters. */
export function blotterCup(M: CM, p: Object3D) {
  const g = new Group()
  p.add(g)
  mesh(g, new CylinderGeometry(0.03, 0.028, 0.07, 24, 1, true), M.blackMatte, 0, 0.035, 0)
  for (let i = 0; i < 10; i++) {
    const st = mesh(g, new BoxGeometry(0.012, 0.13, 0.001), M.whiteCard, Math.cos(i) * 0.012, 0.09, Math.sin(i) * 0.012, false)
    st.rotation.set(Math.sin(i * 2) * 0.12, i, Math.cos(i * 3) * 0.12)
  }
  return g
}
/** The double brass ring of the centre window: two circles, one set behind and off the other. */
export function doubleRing(M: CM, p: Object3D, r: number) {
  const g = new Group()
  p.add(g)
  mesh(g, new TorusGeometry(r, 0.011, 10, 120), M.gold, 0, 0, 0, false)
  mesh(g, new TorusGeometry(r * 0.88, 0.008, 10, 120), M.gold, -r * 0.08, -r * 0.02, -0.03, false)
  return g
}
