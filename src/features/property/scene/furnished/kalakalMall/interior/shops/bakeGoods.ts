import {
  BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace,
  TorusGeometry, Vector2, Vector3, type Material, type Object3D,
} from 'three'
import { rng } from '../../../textures'
import type { FloorCtx } from '../shell'
import { lathe, tube } from './cafe'
import { mesh, PI } from './kit'

/*
 * The bakes of Crown & Crust (2-10), made as a pâtissier shapes them: the croissant rolled from a
 * triangle, its layers ridged round its body and its tips tapering, baked darker on top; pain au
 * chocolat with its two bars showing; danishes with custard and fruit; cinnamon swirls with their
 * icing; cupcakes in fluted cases; choux, éclairs, fruit tarts, macarons, scones; sourdough and
 * baguettes; a celebration cake. And the house's goods: navy tins with the gold crown, white
 * canisters; a traditional two-group espresso machine; the prismatic glass pendants.
 */

const SERIF = '"Cormorant Garamond", Didot, Georgia, serif'
const SANS = '"Manrope Variable", "Helvetica Neue", Arial, sans-serif'

export function bakeMaterials(e: FloorCtx) {
  const env = e.m.env
  const mark = <T extends Material>(x: T) => ((x.userData.interior = true), x)
  const std = (p: ConstructorParameters<typeof MeshStandardMaterial>[0], reflect = 0.5) => mark(new MeshStandardMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  const phys = (p: ConstructorParameters<typeof MeshPhysicalMaterial>[0], reflect = 0.5) => mark(new MeshPhysicalMaterial({ envMap: env, envMapIntensity: reflect, ...p }))
  return {
    std,
    phys,
    /** Baked dough, glazed: vertex colours carry the browning. */
    crust: phys({ vertexColors: true, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.3, sheenColor: '#ffd9a0' }, 0.25),
    crustMatte: phys({ vertexColors: true, roughness: 0.85 }, 0.06),
    chocolate: phys({ color: '#3a1d10', roughness: 0.25, clearcoat: 0.6 }, 0.4),
    custard: phys({ color: '#f2c94c', roughness: 0.3, clearcoat: 0.5 }, 0.3),
    cream: phys({ color: '#fbf5e9', roughness: 0.6, sheen: 0.4, sheenColor: '#ffffff' }, 0.1),
    icing: phys({ color: '#fbfaf6', roughness: 0.35, clearcoat: 0.3 }, 0.2),
    sugar: std({ color: '#fbfaf7', roughness: 0.95 }, 0.02),
    raspberry: phys({ color: '#b3122e', roughness: 0.35, clearcoat: 0.5 }, 0.3),
    blueberry: phys({ color: '#2b2f5c', roughness: 0.4, clearcoat: 0.3, sheen: 0.6, sheenColor: '#9aa0d0' }, 0.2),
    strawberry: phys({ color: '#d42b2b', roughness: 0.3, clearcoat: 0.6 }, 0.3),
    apricot: phys({ color: '#f29b30', roughness: 0.25, clearcoat: 0.8 }, 0.4),
    pistachio: phys({ color: '#a8c686', roughness: 0.6 }, 0.1),
    rose: phys({ color: '#f0b8c4', roughness: 0.6 }, 0.1),
    lemon: phys({ color: '#f4e38a', roughness: 0.6 }, 0.1),
    vanilla: phys({ color: '#f4ead2', roughness: 0.6 }, 0.1),
    cocoa: phys({ color: '#7a4a32', roughness: 0.6 }, 0.1),
    caseGold: std({ color: '#d9bb7a', roughness: 0.5, metalness: 0.4 }, 0.5),
    caseWhite: std({ color: '#f6f2ea', roughness: 0.6 }, 0.1),
    flour: std({ color: '#f3efe6', roughness: 0.95 }, 0.02),
    navy: phys({ color: '#18233f', roughness: 0.35, clearcoat: 0.4 }, 0.5),
    navyMatte: std({ color: '#1b2744', roughness: 0.55 }, 0.25),
    gold: std({ color: '#d1ad62', metalness: 1, roughness: 0.25 }, 1.2),
    brass: std({ color: '#c9a25c', metalness: 1, roughness: 0.3 }, 1.1),
    steel: std({ color: '#b9bdc2', metalness: 1, roughness: 0.18 }, 1.1),
    brushed: std({ color: '#c7cace', metalness: 1, roughness: 0.32 }, 1.0),
    black: std({ color: '#121212', roughness: 0.4 }, 0.4),
    porcelain: phys({ color: '#fbfaf7', roughness: 0.15, clearcoat: 0.8 }, 0.5),
    glass: phys({ color: '#f4f8f7', roughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false, clearcoat: 1 }, 1.6),
    prism: phys({ color: '#f7f4ec', roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, emissive: '#ffe9c4', emissiveIntensity: 0.35, depthWrite: false }, 1.4),
    bulb: std({ color: '#fff3dc', emissive: '#ffd89a', emissiveIntensity: 2.4, roughness: 0.3 }, 0),
  }
}
export type BM = ReturnType<typeof bakeMaterials>

/* ---------- sweeping a body along a curve ---------- */

/**
 * A body swept along a curve: rings of radius r(t) (flattened by `squash` vertically), coloured by
 * how they face: browned on top, pale beneath. Its ends close.
 */
function sweep(curve: CatmullRomCurve3, r: (t: number) => number, segs: number, ring: number, squash: number, top: string, under: string, flat = true) {
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const ct = new Color(top)
  const cu = new Color(under)
  const tmp = new Color()
  const up = new Vector3(0, 1, 0)
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const c = curve.getPoint(t)
    const tan = curve.getTangent(t)
    const side = new Vector3().crossVectors(tan, up).normalize()
    const nup = new Vector3().crossVectors(side, tan).normalize()
    const rr = Math.max(0.0005, r(t))
    for (let j = 0; j <= ring; j++) {
      const a = (j / ring) * PI * 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const y = sa * rr * squash
      const p = c.clone().addScaledVector(side, ca * rr).addScaledVector(nup, flat ? Math.max(y, -rr * squash * 0.35) : y)
      pos.push(p.x, p.y, p.z)
      tmp.copy(cu).lerp(ct, Math.max(0, Math.min(1, sa * 0.7 + 0.45)))
      col.push(tmp.r, tmp.g, tmp.b)
    }
  }
  for (let i = 0; i < segs; i++)
    for (let j = 0; j < ring; j++) {
      const a = i * (ring + 1) + j
      const b = a + ring + 1
      idx.push(a, b, a + 1, a + 1, b, b + 1)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
/** Vertex colours for a lathe: browned on top, pale at the base. */
function browned(geo: BufferGeometry, top: string, under: string, h: number) {
  const pos = geo.getAttribute('position')
  const ct = new Color(top)
  const cu = new Color(under)
  const tmp = new Color()
  const col: number[] = []
  for (let i = 0; i < pos.count; i++) {
    tmp.copy(cu).lerp(ct, Math.max(0, Math.min(1, pos.getY(i) / h)))
    col.push(tmp.r, tmp.g, tmp.b)
  }
  geo.setAttribute('color', new Float32BufferAttribute(col, 3))
  return geo
}

export type Bake = 'croissant' | 'almond' | 'painchoc' | 'danish' | 'raspberry' | 'cinnamon' | 'cupcake' | 'redvelvet' | 'puff' | 'eclair' | 'tart' | 'macaron' | 'scone' | 'sourdough' | 'baguette'

/** One bake, on local y = 0, its long axis along x. */
export function bake(M: BM, p: Object3D, kind: Bake, seed = 1) {
  const g = new Group()
  p.add(g)
  const r = rng(seed * 31 + 7)
  switch (kind) {
    case 'croissant':
    case 'almond': {
      // The crescent: the body ridged where the dough was rolled, the tips tapering and curling in.
      const R = 0.058
      const pts: Vector3[] = []
      for (let i = 0; i <= 12; i++) {
        const a = -1.25 + (i / 12) * 2.5
        pts.push(new Vector3(Math.sin(a) * R, 0, R * 0.6 - Math.cos(a) * R))
      }
      const curve = new CatmullRomCurve3(pts)
      const geo = sweep(curve, (t) => 0.028 * Math.pow(Math.sin(PI * t), 0.75) * (0.86 + 0.18 * Math.pow(Math.abs(Math.cos(PI * 4.5 * t)), 0.6)) + 0.003, 60, 18, 0.72, '#a8611f', '#e3b46c')
      const m = mesh(g, geo, M.crust, 0, 0.016, 0)
      void m
      if (kind === 'almond') {
        for (let i = 0; i < 14; i++) {
          const t = 0.2 + r() * 0.6
          const q = curve.getPoint(t)
          const fl = mesh(g, new PlaneGeometry(0.012, 0.007), M.caseWhite, q.x + (r() - 0.5) * 0.02, 0.036 + r() * 0.004, q.z + (r() - 0.5) * 0.01, false)
          fl.rotation.set(-PI / 2 + (r() - 0.5) * 0.5, 0, r() * PI)
        }
        const su = mesh(g, new SphereGeometry(0.03, 12, 6, 0, PI * 2, 0, PI / 2), M.sugar, 0, 0.03, -0.005, false)
        su.scale.set(1.3, 0.25, 0.6)
      }
      break
    }
    case 'painchoc': {
      const body = new CatmullRomCurve3([new Vector3(-0.055, 0, 0), new Vector3(0, 0.002, 0), new Vector3(0.055, 0, 0)])
      mesh(g, sweep(body, (t) => 0.034 * (0.85 + 0.15 * Math.sin(PI * t)), 20, 20, 0.62, '#a5601f', '#e0b06a'), M.crust, 0, 0.02, 0)
      for (const sx of [-1, 1]) for (const dz of [-0.012, 0.012]) mesh(g, new CylinderGeometry(0.004, 0.004, 0.006, 8), M.chocolate, sx * 0.058, 0.02, dz, false).rotation.z = PI / 2
      break
    }
    case 'danish':
    case 'raspberry': {
      const geo = browned(new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.05, 0), new Vector2(0.055, 0.008), new Vector2(0.053, 0.02), new Vector2(0.044, 0.024), new Vector2(0.036, 0.016), new Vector2(0.001, 0.014)], 32), '#b46c27', '#e8bb74', 0.024)
      geo.computeVertexNormals()
      mesh(g, geo, M.crust)
      const fill = mesh(g, new SphereGeometry(0.034, 20, 8, 0, PI * 2, 0, PI / 2), kind === 'danish' ? M.custard : M.custard, 0, 0.012, 0, false)
      fill.scale.y = 0.25
      if (kind === 'danish') {
        const ap = mesh(g, new SphereGeometry(0.022, 16, 10, 0, PI * 2, 0, PI / 2), M.apricot, 0.004, 0.018, 0, false)
        ap.scale.y = 0.55
      } else for (let i = 0; i < 6; i++) mesh(g, new SphereGeometry(0.008, 10, 8), M.raspberry, Math.cos(i) * 0.015, 0.022, Math.sin(i) * 0.015, false)
      const glaze = mesh(g, new TorusGeometry(0.045, 0.003, 4, 24), M.icing, 0, 0.022, 0, false)
      glaze.rotation.x = PI / 2
      break
    }
    case 'cinnamon': {
      const pts: Vector3[] = []
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * PI * 5
        const rr = 0.008 + (i / 60) * 0.038
        pts.push(new Vector3(Math.cos(a) * rr, 0, Math.sin(a) * rr))
      }
      mesh(g, sweep(new CatmullRomCurve3(pts), () => 0.012, 160, 10, 1.6, '#9a5520', '#d9a35c', false), M.crust, 0, 0.018, 0)
      for (let i = 0; i < 5; i++) {
        const z = -0.026 + i * 0.013
        const half = Math.sqrt(Math.max(0, 0.03 * 0.03 - z * z))
        tube(g, [-half, 0.034, z], [half, 0.034, z + 0.004], 0.0022, M.icing, 4)
      }
      break
    }
    case 'cupcake':
    case 'redvelvet': {
      // The fluted case, the cake rising out of it, the piped swirl, a berry or gold.
      const ribbed = new LatheGeometry([new Vector2(0.024, 0), new Vector2(0.032, 0.04), new Vector2(0.033, 0.041), new Vector2(0.001, 0.041)], 36)
      const pos = ribbed.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        const a = Math.atan2(pos.getZ(i), pos.getX(i))
        const k = 1 + 0.035 * Math.cos(a * 18)
        pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k)
      }
      ribbed.computeVertexNormals()
      mesh(g, ribbed, kind === 'cupcake' ? M.caseGold : M.caseWhite)
      const cake = mesh(g, new SphereGeometry(0.033, 20, 10, 0, PI * 2, 0, PI / 2), kind === 'cupcake' ? M.vanilla : M.raspberry, 0, 0.041, 0, false)
      cake.scale.y = 0.35
      const fr = kind === 'cupcake' ? M.cream : M.icing
      for (let i = 0; i < 3; i++) {
        const t = mesh(g, new TorusGeometry(0.024 - i * 0.007, 0.01 - i * 0.002, 10, 28), fr, 0, 0.055 + i * 0.013, 0, false)
        t.rotation.x = PI / 2
      }
      mesh(g, new SphereGeometry(0.007, 12, 10), fr, 0, 0.095, 0, false).scale.y = 1.5
      if (kind === 'redvelvet') for (let i = 0; i < 8; i++) mesh(g, new SphereGeometry(0.0015, 4, 4), M.raspberry, (r() - 0.5) * 0.03, 0.08 + r() * 0.015, (r() - 0.5) * 0.03, false)
      else mesh(g, new SphereGeometry(0.008, 12, 10), M.strawberry, 0.004, 0.103, 0, false)
      break
    }
    case 'puff': {
      const s = mesh(g, new SphereGeometry(0.038, 20, 14), M.crust, 0, 0.03, 0)
      s.scale.y = 0.78
      ;(s.geometry as BufferGeometry).setAttribute('color', browned(s.geometry as BufferGeometry, '#b06a28', '#e0b06a', 0.04).getAttribute('color'))
      const cap = mesh(g, new SphereGeometry(0.039, 20, 8, 0, PI * 2, 0, PI * 0.3), M.sugar, 0, 0.03, 0, false)
      cap.scale.y = 0.8
      break
    }
    case 'eclair': {
      const c = new CatmullRomCurve3([new Vector3(-0.065, 0, 0), new Vector3(0, 0, 0), new Vector3(0.065, 0, 0)])
      mesh(g, sweep(c, (t) => 0.017 * Math.pow(Math.sin(PI * t), 0.25) + 0.002, 24, 16, 0.9, '#b06a28', '#e3b46c'), M.crust, 0, 0.016, 0)
      const top = mesh(g, sweep(c, (t) => 0.0172 * Math.pow(Math.sin(PI * t), 0.25) + 0.002, 24, 16, 0.9, '#3a1d10', '#3a1d10'), M.chocolate, 0, 0.0175, 0, false)
      top.scale.set(0.97, 0.75, 0.9)
      top.position.y = 0.02
      break
    }
    case 'tart': {
      const shell = browned(new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.042, 0), new Vector2(0.046, 0.004), new Vector2(0.046, 0.022), new Vector2(0.041, 0.023), new Vector2(0.04, 0.012), new Vector2(0.001, 0.012)], 32), '#c47e34', '#d9a35c', 0.023)
      shell.computeVertexNormals()
      mesh(g, shell, M.crustMatte)
      mesh(g, new CylinderGeometry(0.04, 0.04, 0.006, 28), M.custard, 0, 0.018, 0, false)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2
        const st = mesh(g, new CylinderGeometry(0.001, 0.012, 0.02, 10), M.strawberry, Math.cos(a) * 0.022, 0.028, Math.sin(a) * 0.022, false)
        st.rotation.z = Math.cos(a) * 0.6
        st.rotation.x = -Math.sin(a) * 0.6
      }
      for (let i = 0; i < 6; i++) mesh(g, new SphereGeometry(0.0055, 10, 8), M.blueberry, (r() - 0.5) * 0.02, 0.024, (r() - 0.5) * 0.02, false)
      break
    }
    case 'macaron': {
      const cols = [M.pistachio, M.rose, M.lemon, M.vanilla, M.cocoa]
      const c = cols[seed % cols.length]
      const shell = new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.019, 0), new Vector2(0.021, 0.004), new Vector2(0.018, 0.009), new Vector2(0.001, 0.011)], 24)
      mesh(g, shell, c, 0, 0, 0)
      mesh(g, new CylinderGeometry(0.0175, 0.0175, 0.005, 20), M.cream, 0, 0.012, 0, false)
      const top = mesh(g, shell, c, 0, 0.026, 0)
      top.rotation.x = PI
      g.rotation.x = 0
      break
    }
    case 'scone': {
      const geo = browned(new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.034, 0), new Vector2(0.036, 0.02), new Vector2(0.03, 0.036), new Vector2(0.012, 0.042), new Vector2(0.001, 0.042)], 14), '#b9772f', '#e6c088', 0.042)
      const pos = geo.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        const k = 1 + (r() - 0.5) * 0.06
        pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * (1 + (r() - 0.5) * 0.04), pos.getZ(i) * k)
      }
      geo.computeVertexNormals()
      mesh(g, geo, M.crustMatte)
      break
    }
    case 'sourdough': {
      const s = mesh(g, new SphereGeometry(0.09, 28, 18), M.crustMatte, 0, 0.05, 0)
      s.scale.set(1, 0.6, 1)
      browned(s.geometry as BufferGeometry, '#7a4316', '#b97a3c', 0.09)
      for (const a of [0, PI / 2]) {
        const cut = mesh(g, new TorusGeometry(0.06, 0.004, 4, 20, PI * 0.9), M.flour, 0, 0.098, 0, false)
        cut.rotation.set(PI / 2, 0, a + 0.15)
        cut.scale.set(1, 1, 0.4)
      }
      break
    }
    case 'baguette': {
      const c = new CatmullRomCurve3([new Vector3(-0.3, 0, 0), new Vector3(0, 0.004, 0), new Vector3(0.3, 0, 0)])
      mesh(g, sweep(c, (t) => 0.03 * Math.pow(Math.sin(PI * t), 0.3) + 0.002, 40, 16, 0.85, '#8a4c1a', '#d29a55'), M.crust, 0, 0.026, 0)
      for (let i = 0; i < 5; i++) {
        const sl = mesh(g, new PlaneGeometry(0.06, 0.008), M.flour, -0.2 + i * 0.1, 0.052, 0, false)
        sl.rotation.set(-PI / 2, 0, 0.6)
      }
      break
    }
  }
  return g
}

/* ---------- the house's goods ---------- */

let crownTex: CanvasTexture | null = null
/** The gold crown (and, below it, the name if `word`), on clear. */
export function crownTexture(word = false) {
  if (crownTex && !word) return crownTex
  const c = document.createElement('canvas')
  c.width = word ? 1024 : 512
  c.height = word ? 512 : 256
  const g = c.getContext('2d')!
  g.clearRect(0, 0, c.width, c.height)
  if (word) g.translate(256, 0)
  g.strokeStyle = '#ffffff'
  g.fillStyle = '#ffffff'
  g.lineWidth = 10
  g.lineJoin = 'round'
  // The crown: a band, five points topped by balls, an arch between each.
  const cx = 256
  const by = word ? 190 : 200
  g.beginPath()
  g.moveTo(cx - 140, by)
  g.lineTo(cx - 160, by - 120)
  g.lineTo(cx - 80, by - 50)
  g.lineTo(cx - 40, by - 150)
  g.lineTo(cx, by - 60)
  g.lineTo(cx + 40, by - 150)
  g.lineTo(cx + 80, by - 50)
  g.lineTo(cx + 160, by - 120)
  g.lineTo(cx + 140, by)
  g.closePath()
  g.stroke()
  g.fillRect(cx - 145, by, 290, 22)
  for (const [x, y] of [[cx - 160, by - 120], [cx - 40, by - 150], [cx + 40, by - 150], [cx + 160, by - 120], [cx, by - 70]]) {
    g.beginPath()
    g.arc(x, y - 12, 13, 0, PI * 2)
    g.fill()
  }
  for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.arc(cx - 100 + i * 50, by + 11, 6, 0, PI * 2)
    g.globalCompositeOperation = 'destination-out'
    g.fill()
    g.globalCompositeOperation = 'source-over'
  }
  if (word) {
    g.setTransform(1, 0, 0, 1, 256, 0)
    g.textAlign = 'center'
    g.font = `600 100px ${SERIF}`
    g.fillText('CROWN & CRUST', cx, 335)
    g.font = `600 38px ${SANS}`
    ;(g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '8px'
    g.fillText('ARTISAN BAKEHOUSE', cx, 405)
    g.fillRect(cx - 330, 392, 60, 4)
    g.fillRect(cx + 270, 392, 60, 4)
    g.font = `600 30px ${SANS}`
    g.fillText('LONDON', cx, 465)
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  if (!word) crownTex = t
  return t
}
let crownMat: MeshStandardMaterial | null = null
const crownDecal = (M: BM) => {
  if (!crownMat) {
    crownMat = new MeshStandardMaterial({ color: '#d1ad62', metalness: 1, roughness: 0.25, alphaMap: crownTexture(), transparent: true, alphaTest: 0.4, envMap: (M.gold as MeshStandardMaterial).envMap, envMapIntensity: 1.2 })
    crownMat.userData.interior = true
  }
  return crownMat
}

/** A navy tin with the gold crown: a biscuit tin (round) or a tea caddy (square). */
export function tin(M: BM, p: Object3D, kind: 'round' | 'caddy' | 'box') {
  const g = new Group()
  p.add(g)
  if (kind === 'round') {
    mesh(g, new CylinderGeometry(0.075, 0.075, 0.09, 40), M.navy, 0, 0.045, 0)
    mesh(g, new CylinderGeometry(0.077, 0.077, 0.022, 40), M.navy, 0, 0.09, 0)
    mesh(g, new TorusGeometry(0.077, 0.0018, 4, 48), M.gold, 0, 0.08, 0, false).rotation.x = PI / 2
    mesh(g, new PlaneGeometry(0.07, 0.035), crownDecal(M), 0, 0.05, 0.0755, false)
  } else if (kind === 'caddy') {
    mesh(g, new CylinderGeometry(0.035, 0.035, 0.12, 4), M.navy, 0, 0.06, 0).rotation.y = PI / 4
    mesh(g, new CylinderGeometry(0.02, 0.02, 0.02, 20), M.gold, 0, 0.13, 0)
    mesh(g, new PlaneGeometry(0.04, 0.02), crownDecal(M), 0, 0.07, 0.0255, false)
  } else {
    // A cake box: navy card, gold band and crown, a gold ribbon.
    mesh(g, new CylinderGeometry(0.1, 0.1, 0.1, 4), M.navyMatte, 0, 0.05, 0).rotation.y = PI / 4
    mesh(g, new PlaneGeometry(0.06, 0.03), crownDecal(M), 0, 0.06, 0.0712, false)
    mesh(g, new CylinderGeometry(0.1005, 0.1005, 0.01, 4), M.gold, 0, 0.08, 0).rotation.y = PI / 4
  }
  return g
}
/** A white ceramic canister with a domed lid and a knob. */
export function canister(M: BM, p: Object3D, h: number) {
  const g = new Group()
  p.add(g)
  lathe(g, [[0.001, 0], [0.05, 0], [0.055, 0.01], [0.055, h], [0.05, h + 0.004], [0.001, h + 0.004]], M.porcelain, 0, 0, 0, 32)
  lathe(g, [[0.001, h + 0.004], [0.056, h + 0.004], [0.05, h + 0.02], [0.02, h + 0.03], [0.012, h + 0.045], [0.001, h + 0.048]], M.porcelain, 0, 0, 0, 32)
  return g
}
/** A cake stand with a glass cloche over a celebration cake; returns the cloche to lift. */
export function cakeUnderCloche(M: BM, p: Object3D) {
  const g = new Group()
  p.add(g)
  lathe(g, [[0.001, 0], [0.07, 0], [0.072, 0.008], [0.02, 0.02], [0.018, 0.1], [0.14, 0.105], [0.145, 0.115], [0.001, 0.115]], M.porcelain, 0, 0, 0, 40)
  lathe(g, [[0.001, 0.115], [0.1, 0.115], [0.1, 0.19], [0.001, 0.19]], M.icing, 0, 0, 0, 40)
  mesh(g, new TorusGeometry(0.1, 0.004, 6, 40), M.cream, 0, 0.115, 0, false).rotation.x = PI / 2
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2
    mesh(g, new SphereGeometry(0.009, 8, 6), i % 3 ? M.raspberry : M.blueberry, Math.cos(a) * 0.075, 0.198, Math.sin(a) * 0.075, false)
  }
  const cl = new Group()
  g.add(cl)
  lathe(cl, [[0.148, 0.115], [0.148, 0.2], [0.13, 0.27], [0.08, 0.31], [0.02, 0.32], [0.001, 0.32]], M.glass, 0, 0, 0, 48, false)
  mesh(cl, new SphereGeometry(0.018, 16, 12), M.glass, 0, 0.335, 0, false)
  return { g, cloche: cl }
}
/** A small black price tent with the name and price in gold. */
export function priceTag(M: BM, p: Object3D, name: string, price: string) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 96
  const g = c.getContext('2d')!
  g.fillStyle = '#121212'
  g.fillRect(0, 0, 256, 96)
  g.fillStyle = '#d9bb7a'
  g.textAlign = 'center'
  g.font = `600 30px ${SERIF}`
  g.fillText(name, 128, 42, 240)
  g.font = `600 24px ${SANS}`
  g.fillText(price, 128, 80)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  const m = M.std({ map: t, roughness: 0.3 }, 0.3)
  const tag = new Group()
  p.add(tag)
  const pl = mesh(tag, new PlaneGeometry(0.07, 0.026), m, 0, 0.014, 0, false)
  pl.rotation.x = -0.35
  return tag
}

/* ---------- equipment ---------- */

/**
 * A traditional two-group espresso machine in polished steel: the body on its legs, the cup
 * warmer on top with white cups, two group heads with portafilters, steam wands, gauges, the
 * drip tray. Returns the group and the spouts' streams to animate. Front to +z.
 */
export function espresso(M: BM, p: Object3D) {
  const g = new Group()
  p.add(g)
  const W = 0.72
  const D = 0.55
  const H = 0.38
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new CylinderGeometry(0.015, 0.018, 0.06, 12), M.steel, sx * (W / 2 - 0.05), 0.03, sz * (D / 2 - 0.06))
  const body = mesh(g, new CylinderGeometry(1, 1, 1, 4), M.steel, 0, 0.06 + H / 2, 0)
  body.rotation.y = PI / 4
  body.scale.set((W / 2) * Math.SQRT2, H, (D / 2) * Math.SQRT2)
  mesh(g, new CylinderGeometry(1, 1, 1, 4), M.brushed, 0, 0.06 + H + 0.01, 0).scale.set((W / 2) * Math.SQRT2 - 0.01, 0.02, (D / 2) * Math.SQRT2 - 0.01)
  // Cups on the warmer.
  for (let i = 0; i < 10; i++) lathe(g, [[0.001, 0], [0.022, 0], [0.032, 0.05], [0.03, 0.05], [0.02, 0.004], [0.001, 0.004]], M.porcelain, -0.27 + (i % 5) * 0.13, 0.06 + H + 0.02, -0.12 + Math.floor(i / 5) * 0.12, 20)
  // Gauges, group heads, portafilters, wands, drip tray.
  for (const sx of [-1, 1]) {
    const gg = mesh(g, new CylinderGeometry(0.03, 0.03, 0.012, 24), M.black, sx * 0.1, 0.06 + H - 0.08, D / 2 + 0.006, false)
    gg.rotation.x = PI / 2
    mesh(g, new TorusGeometry(0.031, 0.004, 6, 24), M.steel, sx * 0.1, 0.06 + H - 0.08, D / 2 + 0.012, false)
  }
  const streams: Object3D[] = []
  for (const sx of [-1, 1]) {
    const gx = sx * 0.2
    mesh(g, new CylinderGeometry(0.045, 0.04, 0.07, 24), M.steel, gx, 0.06 + 0.22, D / 2 + 0.04)
    mesh(g, new CylinderGeometry(0.038, 0.034, 0.03, 24), M.steel, gx, 0.06 + 0.17, D / 2 + 0.05)
    tube(g, [gx, 0.06 + 0.17, D / 2 + 0.07], [gx, 0.06 + 0.16, D / 2 + 0.2], 0.009, M.black, 8)
    mesh(g, new CylinderGeometry(0.004, 0.003, 0.02, 8), M.steel, gx, 0.06 + 0.145, D / 2 + 0.05, false)
    const st = mesh(g, new CylinderGeometry(0.002, 0.002, 0.08, 6), M.chocolate, gx, 0.06 + 0.095, D / 2 + 0.05, false)
    st.visible = false
    streams.push(st)
    lathe(g, [[0.001, 0], [0.022, 0], [0.028, 0.05], [0.026, 0.05], [0.02, 0.004], [0.001, 0.004]], M.porcelain, gx, 0.06 + 0.03, D / 2 + 0.05, 20)
    tube(g, [sx * 0.33, 0.06 + 0.3, D / 2 + 0.01], [sx * 0.36, 0.06 + 0.08, D / 2 + 0.1], 0.006, M.steel, 8)
  }
  mesh(g, new CylinderGeometry(1, 1, 1, 4), M.black, 0, 0.06 + 0.02, D / 2 + 0.06).scale.set(0.42, 0.02, 0.1)
  return { g, streams }
}
/** A prismatic ribbed glass bell on a brass gallery and rod: the reference's pendants. */
export function prismPendant(M: BM, p: Object3D, drop: number, bulb: Material) {
  const g = new Group()
  p.add(g)
  mesh(g, new CylinderGeometry(0.04, 0.04, 0.015, 24), M.brass, 0, -0.008, 0)
  mesh(g, new CylinderGeometry(0.006, 0.006, drop, 8), M.brass, 0, -drop / 2, 0)
  const y0 = -drop
  lathe(g, [[0.03, 0], [0.04, -0.04], [0.035, -0.08], [0.06, -0.1], [0.055, -0.12]], M.brass, 0, y0, 0, 24)
  // The glass: a bell, its ribs as radial facets.
  const bell = new LatheGeometry([new Vector2(0.05, 0), new Vector2(0.07, -0.05), new Vector2(0.1, -0.13), new Vector2(0.14, -0.22), new Vector2(0.155, -0.25), new Vector2(0.15, -0.26)].map((v) => v), 36)
  const pos = bell.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i))
    const k = 1 + 0.03 * Math.abs(Math.cos(a * 18))
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k)
  }
  bell.computeVertexNormals()
  mesh(g, bell, M.prism, 0, y0 - 0.11, 0, false)
  mesh(g, new TorusGeometry(0.152, 0.005, 6, 48), M.brass, 0, y0 - 0.37, 0, false).rotation.x = PI / 2
  mesh(g, new SphereGeometry(0.045, 16, 12), bulb, 0, y0 - 0.22, 0, false).scale.y = 1.3
  return g
}
