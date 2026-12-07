import { CanvasTexture, Color, MeshStandardMaterial, NoColorSpace, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'

/**
 * Ground finishes for the outdoor view, painted on canvases at start-up (the kiosk runs offline,
 * so nothing is fetched): grass, open land, asphalt and paving. Each tiles in world space, and the
 * ground material breaks up the repeat with a second, rotated sample and a slow macro variation,
 * so a field a kilometre across doesn't read as wallpaper.
 */

// A small seeded generator, so the textures are the same on every visit.
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Tileable value noise: a lattice of `cells` × `cells` random values, wrapped at the edges. */
function valueNoise(size: number, cells: number, rand: () => number) {
  const lattice = new Float32Array(cells * cells).map(() => rand())
  const out = new Float32Array(size * size)
  const at = (x: number, y: number) => lattice[((y + cells) % cells) * cells + ((x + cells) % cells)]
  const fade = (t: number) => t * t * (3 - 2 * t)
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells
    const y0 = Math.floor(fy)
    const ty = fade(fy - y0)
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells
      const x0 = Math.floor(fx)
      const tx = fade(fx - x0)
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx
      out[y * size + x] = a + (b - a) * ty
    }
  }
  return out
}

/** Fractal noise in 0..1 from several octaves of tileable value noise. */
function fbm(size: number, baseCells: number, octaves: number, seed: number) {
  const rand = rng(seed)
  const out = new Float32Array(size * size)
  let amp = 1
  let total = 0
  for (let o = 0; o < octaves; o++) {
    const n = valueNoise(size, baseCells << o, rand)
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp
    total += amp
    amp *= 0.5
  }
  for (let i = 0; i < out.length; i++) out[i] /= total
  return out
}

type RGB = [number, number, number]
// Colours are kept in sRGB bytes here, as painted.
const srgb = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const lerp3 = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

function canvasTexture(size: number, paint: (img: ImageData, ctx: CanvasRenderingContext2D) => void, color = true): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  paint(img, ctx)
  // Painters that only fill pixels leave the canvas to be written here; the grass painter has
  // already written its pixels, then drawn its blades over them.
  if (ctx.getImageData(0, 0, 1, 1).data[3] === 0) ctx.putImageData(img, 0, 0)
  const t = new CanvasTexture(canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.anisotropy = 8
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace
  return t
}

function put(img: ImageData, i: number, [r, g, b]: RGB) {
  img.data[i * 4] = r
  img.data[i * 4 + 1] = g
  img.data[i * 4 + 2] = b
  img.data[i * 4 + 3] = 255
}

/** Blades of grass as short strokes over a mottled base, for a mown lawn or an open meadow. */
function grassTexture(seed: number, palette: { base: RGB[]; blades: string[]; soil?: RGB; soilAmount?: number }) {
  const size = 512
  const rand = rng(seed)
  const n1 = fbm(size, 4, 5, seed + 1)
  const n2 = fbm(size, 16, 3, seed + 2)
  return canvasTexture(size, (img, ctx) => {
    for (let i = 0; i < size * size; i++) {
      const [a, b, c] = palette.base
      let col = lerp3(lerp3(a, b, clamp01(n1[i] * 1.6 - 0.3)), c, clamp01(n2[i] * 1.4 - 0.5))
      if (palette.soil) col = lerp3(col, palette.soil, smooth(0.62, 0.78, n1[i] * 0.6 + n2[i] * 0.5) * (palette.soilAmount ?? 1))
      const grain = 0.9 + rand() * 0.2
      put(img, i, [col[0] * grain, col[1] * grain, col[2] * grain])
    }
    ctx.putImageData(img, 0, 0)
    ctx.lineCap = 'round'
    for (let k = 0; k < 9000; k++) {
      const x = rand() * size
      const y = rand() * size
      const len = 2 + rand() * 5
      const ang = -Math.PI / 2 + (rand() - 0.5) * 1.4
      ctx.strokeStyle = palette.blades[Math.floor(rand() * palette.blades.length)]
      ctx.globalAlpha = 0.35 + rand() * 0.4
      ctx.lineWidth = 0.6 + rand() * 0.9
      for (const [ox, oy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) {
        if ((ox && Math.abs(x + ox - size / 2) > size / 2 + 8) || (oy && Math.abs(y + oy - size / 2) > size / 2 + 8)) continue
        ctx.beginPath()
        ctx.moveTo(x + ox, y + oy)
        ctx.lineTo(x + ox + Math.cos(ang) * len, y + oy + Math.sin(ang) * len)
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
  })
}

/** Fine aggregate in a dark binder, with faint wear. */
function asphaltTexture() {
  const size = 512
  const rand = rng(77)
  const n = fbm(size, 8, 4, 78)
  return canvasTexture(size, (img) => {
    for (let i = 0; i < size * size; i++) {
      const base = 96 + (n[i] - 0.5) * 22
      const r = rand()
      const v = r > 0.985 ? base + 45 * rand() : r < 0.05 ? base - 18 : base + (rand() - 0.5) * 16
      put(img, i, [v, v + 1, v + 3])
    }
  })
}

/** Grey concrete pavers, 0.5 m square, with darker joints and per-paver tone. */
function paverTexture() {
  const size = 512
  const per = 4 // pavers across the tile (the tile is 2 m)
  const rand = rng(91)
  const tones = Array.from({ length: per * per }, () => 0.9 + rand() * 0.16)
  const n = fbm(size, 8, 4, 92)
  return canvasTexture(size, (img) => {
    const cell = size / per
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x
        const cx = Math.floor(x / cell)
        const cy = Math.floor(y / cell)
        const jx = Math.min(x % cell, cell - (x % cell))
        const jy = Math.min(y % cell, cell - (y % cell))
        const joint = Math.min(jx, jy) < 2.2
        const t = tones[cy * per + cx] * (0.93 + n[i] * 0.14) * (0.96 + rand() * 0.08)
        const base: RGB = joint ? [118, 114, 106] : [196, 192, 182]
        put(img, i, [base[0] * t, base[1] * t, base[2] * t])
      }
    }
  })
}

/** Slow greyscale noise, sampled at hundreds of metres to vary any ground's tone. */
function macroTexture() {
  const size = 256
  const n = fbm(size, 4, 5, 501)
  return canvasTexture(
    size,
    (img) => {
      for (let i = 0; i < size * size; i++) {
        const v = n[i] * 255
        put(img, i, [v, v, v])
      }
    },
    false,
  )
}

let cache: ReturnType<typeof paintAll> | null = null

function paintAll() {
  return {
    /** A mown lawn: parks, verges and the site's own planted ground. */
    lawn: grassTexture(11, { base: [srgb('#566f3c'), srgb('#627a45'), srgb('#4b6337')], blades: ['#6e8a4d', '#455c33', '#7b9358', '#58713d'] }),
    /** Open land round the site: mixed grass with bare, sun-dried earth showing through. */
    meadow: grassTexture(23, {
      base: [srgb('#7b7a59'), srgb('#8b8663'), srgb('#6a7049')],
      blades: ['#8f8c62', '#666c45', '#a09a70', '#77794f'],
      soil: srgb('#a38e70'),
      soilAmount: 0.9,
    }),
    /** A vacant plot: kept clear, short grass with a little earth. */
    plot: grassTexture(37, {
      base: [srgb('#77805a'), srgb('#858a62'), srgb('#6a7650')],
      blades: ['#8c9264', '#626e45', '#9a9a6c'],
      soil: srgb('#a48f70'),
      soilAmount: 0.7,
    }),
    asphalt: asphaltTexture(),
    pavers: paverTexture(),
    macro: macroTexture(),
  }
}

export function outdoorTextures() {
  cache ??= paintAll()
  return cache
}

interface GroundOptions {
  map: Texture
  /** Metres covered by one repeat of the map. */
  tile: number
  /** Tints at the two ends of the macro variation, multiplied over the map. */
  tintA?: string
  tintB?: string
  /** Metres covered by one repeat of the macro variation. */
  macroScale?: number
  roughness?: number
  vertexColors?: boolean
  polygonOffset?: number
}

/**
 * A standard material whose map is laid in world space (x, z), so any flat or extruded geometry
 * can take it without UVs, and whose repeat is hidden by mixing a second sample and a macro tint.
 */
export function groundMaterial({ map, tile, tintA = '#ffffff', tintB = '#ffffff', macroScale = 420, roughness = 0.95, vertexColors = false, polygonOffset }: GroundOptions) {
  const m = new MeshStandardMaterial({ map, roughness, metalness: 0, vertexColors })
  if (polygonOffset) {
    m.polygonOffset = true
    m.polygonOffsetFactor = polygonOffset
    m.polygonOffsetUnits = polygonOffset
  }
  const uniforms = {
    uTile: { value: tile },
    uMacro: { value: outdoorTextures().macro },
    uMacroScale: { value: macroScale },
    uTintA: { value: new Color(tintA) },
    uTintB: { value: new Color(tintB) },
  }
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGroundXZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGroundXZ = (modelMatrix * vec4(transformed, 1.0)).xz;')
    shader.fragmentShader = shader.fragmentShader
      // The land is never part of a section: a building's scene cuts its model with clipping
      // planes round the site (see RoomSection), which would otherwise crop the land to the site.
      .replace('#include <clipping_planes_fragment>', '')
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vGroundXZ;\nuniform float uTile;\nuniform sampler2D uMacro;\nuniform float uMacroScale;\nuniform vec3 uTintA;\nuniform vec3 uTintB;',
      )
      .replace(
        '#include <map_fragment>',
        `{
          vec2 gUv = vGroundXZ / uTile;
          // A second sample, scaled and turned, so the repeat never lines up.
          vec2 r = mat2(0.8, -0.6, 0.6, 0.8) * gUv * 0.37 + vec2(0.31, 0.67);
          vec3 g = mix(texture2D(map, gUv).rgb, texture2D(map, r).rgb, 0.42);
          float m1 = texture2D(uMacro, vGroundXZ / uMacroScale).r;
          float m2 = texture2D(uMacro, vGroundXZ / (uMacroScale * 0.17) + 0.5).r;
          g *= mix(uTintA, uTintB, smoothstep(0.25, 0.75, m1));
          g *= 0.93 + 0.14 * m2;
          diffuseColor.rgb *= g;
        }`,
      )
  }
  // One program for every ground that shares these defines.
  m.customProgramCacheKey = () => 'ground'
  return m
}
