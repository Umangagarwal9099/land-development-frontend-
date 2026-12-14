import { Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters } from 'three'
import type { Kit } from '../../kit'
import type { Lighting } from '../../shared'
import { rng, type Paint } from '../../textures'

/*
 * Terranova Square's own finishes for the ground floor, over the hotel lobby's palette (polished
 * cream marble, dark emperador, warm book-matched marble, walnut, bronze, brass, bouclé) and the
 * school's everyday ones (paint, tiles, laminates, LED panels). Specified as a grade-A office
 * lobby is: stone and walnut where visitors arrive, oak herringbone in the café, a charcoal
 * carpet tile in the business centre, large-format porcelain in the washrooms, epoxy and
 * painted blockwork behind the scenes. The building's identity is charcoal, bronze and ivory.
 */

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ roughness: 0.8, ...p })
const FONT = 'Manrope Variable, Helvetica, Arial, sans-serif'

/** A wayfinding plate: charcoal, a bronze rule, the room number and name in ivory. */
const plate = (num: string, name: string): Paint => (g, w, h) => {
  g.fillStyle = '#26282b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#a5875a'
  g.fillRect(w * 0.06, h * 0.5 - 1, w * 0.88, 2)
  g.fillStyle = '#efe9df'
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.font = `600 ${Math.round(h * 0.26)}px ${FONT}`
  g.fillText(num, w * 0.06, h * 0.28, w * 0.88)
  g.font = `500 ${Math.round(h * 0.2)}px ${FONT}`
  g.fillText(name, w * 0.06, h * 0.72, w * 0.88)
}

/** Oak herringbone, 70 × 420 mm blocks, oiled, each a little different: one metre a tile. */
const herringbone: Paint = (g, w, h) => {
  const r = rng(5101)
  g.fillStyle = '#9f7a52'
  g.fillRect(0, 0, w, h)
  const L = w * 0.42
  const T = w * 0.07
  for (let row = -2; row < 16; row++)
    for (let col = -2; col < 10; col++) {
      for (const side of [0, 1]) {
        const x = col * T * 2 + side * T
        const y = row * T * 2 + col * T * 2 - side * T
        g.save()
        g.translate(x, y)
        g.rotate(side ? -Math.PI / 4 : Math.PI / 4)
        const tone = 0.82 + r() * 0.3
        g.fillStyle = `rgb(${Math.round(176 * tone)},${Math.round(135 * tone)},${Math.round(92 * tone)})`
        g.fillRect(0, 0, L, T - 1.2)
        for (let k = 0; k < 7; k++) {
          g.fillStyle = `rgba(80,52,28,${0.05 + r() * 0.08})`
          g.fillRect(0, r() * T, L, 0.8 + r())
        }
        g.restore()
      }
    }
}

/** Charcoal carpet tiles, 500 mm, quarter-turned, a faint loop texture. */
const carpet = (base: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'
    g.fillRect(r() * w, r() * h, 1.2, 1.2)
  }
  for (const [x0, y0, turn] of [[0, 0, 0], [w / 2, 0, 1], [0, h / 2, 1], [w / 2, h / 2, 0]] as const)
    for (let k = 0; k < 26; k++) {
      g.fillStyle = 'rgba(0,0,0,.05)'
      if (turn) g.fillRect(x0 + (k * w) / 52, y0, 1, h / 2)
      else g.fillRect(x0, y0 + (k * h) / 52, w / 2, 1)
    }
  g.strokeStyle = 'rgba(0,0,0,.18)'
  g.strokeRect(0.5, 0.5, w / 2 - 1, h / 2 - 1)
  g.strokeRect(w / 2 + 0.5, h / 2 + 0.5, w / 2 - 1, h / 2 - 1)
}

/** Large-format porcelain, 1200 × 600, a soft stone cloud, hairline joints. */
const porcelain = (base: string, cloud: string, seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 60; i++) {
    const x = r() * w
    const y = r() * h
    const s = 20 + r() * 90
    const gr = g.createRadialGradient(x, y, 0, x, y, s)
    gr.addColorStop(0, cloud)
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(x - s, y - s, s * 2, s * 2)
  }
  g.fillStyle = 'rgba(0,0,0,.22)'
  g.fillRect(0, 0, w, 1.2)
  g.fillRect(0, h / 2, w, 1.2)
  g.fillRect(0, 0, 1.2, h)
}

/** Power-floated epoxy, a little mottled: the plant rooms and the stores. */
const epoxy: Paint = (g, w, h) => {
  const r = rng(5131)
  g.fillStyle = '#8d9192'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.015 + r() * 0.03})`
    const s = 4 + r() * 30
    g.beginPath()
    g.arc(r() * w, r() * h, s, 0, 7)
    g.fill()
  }
}

/** An abstract canvas: soft fields of stone, ochre and ink, a few gestural strokes. */
const canvasArt = (seed: number, palette: string[]): Paint => (g, w, h) => {
  const r = rng(seed)
  g.fillStyle = palette[0]
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9; i++) {
    g.fillStyle = palette[1 + (i % (palette.length - 1))]
    g.globalAlpha = 0.25 + r() * 0.35
    const x = r() * w
    const y = r() * h
    g.beginPath()
    g.ellipse(x, y, w * (0.12 + r() * 0.3), h * (0.08 + r() * 0.25), r() * 3, 0, 7)
    g.fill()
  }
  g.globalAlpha = 0.85
  g.strokeStyle = '#2a2724'
  g.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    g.lineWidth = 2 + r() * 7
    g.beginPath()
    let x = r() * w
    let y = r() * h
    g.moveTo(x, y)
    for (let k = 0; k < 5; k++) {
      x += (r() - 0.5) * w * 0.35
      y += (r() - 0.5) * h * 0.3
      g.lineTo(x, y)
    }
    g.stroke()
  }
  g.globalAlpha = 1
  // Canvas weave.
  for (let y = 0; y < h; y += 2) {
    g.fillStyle = 'rgba(255,255,255,.025)'
    g.fillRect(0, y, w, 1)
  }
}

/** The building's directory: every floor and who is on it. */
const directory: Paint = (g, w, h) => {
  g.fillStyle = '#121416'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#b8955d'
  g.font = `600 ${Math.round(w * 0.06)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText('TERRANOVA SQUARE', w * 0.08, h * 0.07)
  g.fillStyle = '#8b8f93'
  g.font = `500 ${Math.round(w * 0.032)}px ${FONT}`
  g.fillText('Building directory', w * 0.08, h * 0.115)
  const rows: [string, string, string][] = [
    ['4', 'Food Court', 'Restaurants · dining terrace'],
    ['3', 'Company A', 'Head office · by appointment'],
    ['2', 'Office Suites', '2-01 … 2-04 · shared meeting rooms'],
    ['1', 'Office Suites', '1-01 … 1-04 · shared meeting rooms'],
    ['G', 'Lobby', 'Reception · Café Brew · Business Centre'],
    ['B1', 'Parking', 'Lifts from the lobby'],
  ]
  rows.forEach(([lv, name, sub], i) => {
    const y = h * (0.2 + i * 0.125)
    g.fillStyle = 'rgba(255,255,255,.06)'
    g.fillRect(w * 0.06, y - h * 0.05, w * 0.88, h * 0.1)
    g.fillStyle = '#d8b67e'
    g.font = `700 ${Math.round(w * 0.075)}px ${FONT}`
    g.fillText(lv, w * 0.1, y)
    g.fillStyle = '#f1ede6'
    g.font = `600 ${Math.round(w * 0.045)}px ${FONT}`
    g.fillText(name, w * 0.27, y - h * 0.015)
    g.fillStyle = '#9aa0a4'
    g.font = `500 ${Math.round(w * 0.03)}px ${FONT}`
    g.fillText(sub, w * 0.27, y + h * 0.025)
  })
  g.fillStyle = '#6d7276'
  g.font = `500 ${Math.round(w * 0.03)}px ${FONT}`
  g.fillText('Visitors: please sign in at reception', w * 0.08, h * 0.95)
}

/** Six CCTV feeds on the security room's wall: grey scenes with their camera labels. */
const cctv = (seed: number): Paint => (g, w, h) => {
  const r = rng(seed)
  const labels = ['CAM 01 · LOBBY', 'CAM 02 · ENTRANCE', 'CAM 03 · B1 RAMP', 'CAM 04 · LIFT LOBBY', 'CAM 05 · SERVICE COURT', 'CAM 06 · B2 NORTH']
  for (let i = 0; i < 6; i++) {
    const cx = (i % 3) * (w / 3)
    const cy = Math.floor(i / 3) * (h / 2)
    const gr = g.createLinearGradient(cx, cy, cx, cy + h / 2)
    gr.addColorStop(0, '#59616a')
    gr.addColorStop(0.55, '#3f464d')
    gr.addColorStop(1, '#2b3036')
    g.fillStyle = gr
    g.fillRect(cx + 2, cy + 2, w / 3 - 4, h / 2 - 4)
    // A floor, a wall, a figure or a car: blocks in perspective.
    g.fillStyle = 'rgba(200,205,210,.18)'
    g.beginPath()
    g.moveTo(cx + 2, cy + h / 2 - 2)
    g.lineTo(cx + w / 6, cy + h * 0.26)
    g.lineTo(cx + w / 3 - 2, cy + h / 2 - 2)
    g.fill()
    for (let k = 0; k < 3; k++) {
      g.fillStyle = `rgba(${150 + r() * 60},${150 + r() * 60},${150 + r() * 60},.35)`
      g.fillRect(cx + 10 + r() * (w / 3 - 40), cy + h * 0.2 + r() * h * 0.18, 8 + r() * 22, 10 + r() * 30)
    }
    g.fillStyle = '#e9edf0'
    g.font = `600 ${Math.round(h * 0.035)}px monospace`
    g.textAlign = 'left'
    g.textBaseline = 'top'
    g.fillText(labels[i], cx + 8, cy + 8)
    g.fillStyle = '#ff5b4d'
    g.beginPath()
    g.arc(cx + w / 3 - 14, cy + 14, 4, 0, 7)
    g.fill()
  }
}

/** The café's backlit menu: drinks and prices in ivory on charcoal. */
const menu = (title: string, items: [string, string][]): Paint => (g, w, h) => {
  g.fillStyle = '#1d1f1e'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c9a46a'
  g.font = `700 ${Math.round(h * 0.09)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(title, w * 0.07, h * 0.12)
  g.fillRect(w * 0.07, h * 0.2, w * 0.86, 2)
  items.forEach(([name, price], i) => {
    const y = h * (0.3 + i * 0.1)
    g.fillStyle = '#efe9df'
    g.font = `500 ${Math.round(h * 0.058)}px ${FONT}`
    g.textAlign = 'left'
    g.fillText(name, w * 0.07, y)
    g.textAlign = 'right'
    g.fillText(price, w * 0.93, y)
  })
}

/** A presentation on a meeting room's screen. */
const slide = (title: string, sub: string, accent: string): Paint => (g, w, h) => {
  g.fillStyle = '#f4f2ee'
  g.fillRect(0, 0, w, h)
  g.fillStyle = accent
  g.fillRect(0, 0, w * 0.035, h)
  g.fillStyle = '#1f2326'
  g.font = `700 ${Math.round(h * 0.085)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(title, w * 0.09, h * 0.18)
  g.fillStyle = '#6b7075'
  g.font = `500 ${Math.round(h * 0.045)}px ${FONT}`
  g.fillText(sub, w * 0.09, h * 0.28)
  const bars = [0.42, 0.55, 0.5, 0.68, 0.74, 0.86]
  bars.forEach((v, i) => {
    g.fillStyle = i === bars.length - 1 ? accent : '#b9bdc0'
    g.fillRect(w * (0.1 + i * 0.075), h * (0.88 - v * 0.5), w * 0.05, h * v * 0.5)
  })
  g.fillStyle = '#1f2326'
  g.font = `600 ${Math.round(h * 0.05)}px ${FONT}`
  g.fillText('Occupancy  94%', w * 0.62, h * 0.5)
  g.fillText('Tenants  11', w * 0.62, h * 0.62)
  g.fillText('Visitors / day  320', w * 0.62, h * 0.74)
}

/** A building-management screen: the floors and their plant, all green. */
const bms: Paint = (g, w, h) => {
  g.fillStyle = '#10161b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#7fc4e8'
  g.font = `600 ${Math.round(h * 0.06)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText('BMS · Terranova Square', w * 0.05, h * 0.08)
  const items = ['AHU-G', 'AHU-1', 'AHU-2', 'AHU-3', 'Chiller', 'Lift 1', 'Lift 2', 'DG set', 'Fire panel', 'Pumps']
  items.forEach((n, i) => {
    const x = w * (0.05 + (i % 2) * 0.47)
    const y = h * (0.22 + Math.floor(i / 2) * 0.15)
    g.fillStyle = 'rgba(255,255,255,.06)'
    g.fillRect(x, y - h * 0.05, w * 0.43, h * 0.1)
    g.fillStyle = '#d9e2e8'
    g.font = `500 ${Math.round(h * 0.045)}px ${FONT}`
    g.fillText(n, x + w * 0.02, y)
    g.fillStyle = '#3fd07a'
    g.beginPath()
    g.arc(x + w * 0.39, y, h * 0.018, 0, 7)
    g.fill()
  })
}

/** A lift's position indicator: the floor and an arrow, amber on black. */
const indicator = (text: string): Paint => (g, w, h) => {
  g.fillStyle = '#060707'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ffb347'
  g.font = `700 ${Math.round(h * 0.7)}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, w / 2, h / 2 + h * 0.04)
}

/** A meeting room's booking panel by its door: free or busy, the next booking. */
const booking = (room: string): Paint => (g, w, h) => {
  g.fillStyle = '#0f1214'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#2fbf71'
  g.fillRect(0, 0, w, h * 0.08)
  g.fillStyle = '#eef1f2'
  g.font = `600 ${Math.round(h * 0.11)}px ${FONT}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(room, w * 0.08, h * 0.26)
  g.fillStyle = '#2fbf71'
  g.font = `700 ${Math.round(h * 0.15)}px ${FONT}`
  g.fillText('Available', w * 0.08, h * 0.5)
  g.fillStyle = '#9aa1a6'
  g.font = `500 ${Math.round(h * 0.08)}px ${FONT}`
  g.fillText('Next: 14:30 – 15:30', w * 0.08, h * 0.74)
}

/** The café's name for its back wall: CAFÉ BREW in cream on the walnut. */
const cafeName: Paint = (g, w, h) => {
  g.clearRect(0, 0, w, h)
  g.fillStyle = '#ffffff'
  g.font = `700 ${Math.round(h * 0.55)}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('CAFÉ BREW', w / 2, h * 0.42)
  g.font = `500 ${Math.round(h * 0.17)}px ${FONT}`
  g.fillText('ROASTERY · KITCHEN', w / 2, h * 0.86)
}

/** The self check-in kiosk's screen. */
const kiosk: Paint = (g, w, h) => {
  g.fillStyle = '#f5f2ec'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#26282b'
  g.fillRect(0, 0, w, h * 0.16)
  g.fillStyle = '#c9a46a'
  g.font = `700 ${Math.round(w * 0.075)}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('WELCOME', w / 2, h * 0.08)
  g.fillStyle = '#26282b'
  g.font = `600 ${Math.round(w * 0.07)}px ${FONT}`
  g.fillText('Visitor check-in', w / 2, h * 0.3)
  for (const [i, t] of ['I have an invitation (QR)', 'I am here to meet someone', 'Delivery / courier'].entries()) {
    g.fillStyle = '#ffffff'
    g.fillRect(w * 0.1, h * (0.42 + i * 0.16), w * 0.8, h * 0.12)
    g.strokeStyle = '#c9a46a'
    g.lineWidth = 3
    g.strokeRect(w * 0.1, h * (0.42 + i * 0.16), w * 0.8, h * 0.12)
    g.fillStyle = '#26282b'
    g.font = `500 ${Math.round(w * 0.05)}px ${FONT}`
    g.fillText(t, w / 2, h * (0.48 + i * 0.16))
  }
}

export type A01Finishes = ReturnType<typeof a01GroundFinishes>

export function a01GroundFinishes(k: Kit, lighting: Lighting) {
  const metric = (w: number, h: number, paint: Paint, mw: number, mh: number) => {
    const t = k.tex.painted(w, h, paint)
    t.repeat.set(1 / mw, 1 / mh)
    return t
  }
  const glow = (p: MeshStandardMaterialParameters, day: number) => lighting.glow(std(p), day)
  const screen = (w: number, h: number, paint: Paint, intensity = 0.85) => {
    const t = k.tex.painted(w, h, paint)
    return glow({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: intensity, roughness: 0.25, metalness: 0.1 }, 0.6)
  }
  const signs = new Map<string, MeshStandardMaterial>()
  const herring = metric(1024, 1024, herringbone, 1.2, 1.2)
  return {
    /* --- floors --- */
    herringbone: new MeshPhysicalMaterial({ map: herring, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.35 }),
    carpet: std({ map: metric(512, 512, carpet('#3a3b3d', 5111), 1.0, 1.0), roughness: 1 }),
    carpetWarm: std({ map: metric(512, 512, carpet('#59524a', 5112), 1.0, 1.0), roughness: 1 }),
    wetFloor: new MeshPhysicalMaterial({ map: metric(1024, 512, porcelain('#4a4b4c', 'rgba(120,118,112,.18)', 5121), 1.2, 0.6), roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.3 }),
    wetWall: new MeshPhysicalMaterial({ map: metric(1024, 512, porcelain('#e2dcd1', 'rgba(170,155,132,.18)', 5122), 1.2, 0.6), roughness: 0.22, clearcoat: 0.45, clearcoatRoughness: 0.2 }),
    epoxy: new MeshPhysicalMaterial({ map: metric(512, 512, epoxy, 3, 3), roughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
    /* --- walls --- */
    paintWarm: std({ color: '#e9e3d8', roughness: 0.92 }),
    paintGreige: std({ color: '#cfc6b7', roughness: 0.9 }),
    paintInk: std({ color: '#2c3133', roughness: 0.88 }),
    paintSage: std({ color: '#7e8a7b', roughness: 0.9 }),
    block: std({ color: '#d9d6cf', roughness: 0.95 }),
    concrete: std({ color: '#9a9893', roughness: 0.9 }),
    acoustic: new MeshPhysicalMaterial({ color: '#6f6a62', roughness: 0.96, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#d8cbb6') }),
    acousticBlue: new MeshPhysicalMaterial({ color: '#36475a', roughness: 0.96, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#9fb3c9') }),
    /* --- glass --- */
    /** The façade's glazing seen from inside: a faint grey-green with the street beyond. */
    facadeGlass: new MeshPhysicalMaterial({ color: '#aebfbe', metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide, envMapIntensity: 1.2 }),
    /** Bronze-tinted glass: the security room's screens, the gates' flaps. */
    tinted: new MeshPhysicalMaterial({ color: '#8a7a62', metalness: 0.1, roughness: 0.04, transparent: true, opacity: 0.28, depthWrite: false, side: DoubleSide, envMapIntensity: 1.0 }),
    frostBand: std({ color: '#eeebe5', roughness: 0.6, transparent: true, opacity: 0.75 }),
    /* --- metals and solids --- */
    stainless: std({ color: '#c3c7c9', metalness: 0.85, roughness: 0.28, envMapIntensity: 1.2 }),
    blackSteel: std({ color: '#1c1d1f', metalness: 0.55, roughness: 0.38 }),
    gunmetal: std({ color: '#3a3d40', metalness: 0.7, roughness: 0.35 }),
    corian: new MeshPhysicalMaterial({ color: '#f3f1ec', roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
    quartz: new MeshPhysicalMaterial({ color: '#e7e3dc', roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.12 }),
    terracotta: std({ color: '#a8603f', roughness: 0.85 }),
    /* --- soft --- */
    leatherBlack: new MeshPhysicalMaterial({ color: '#232325', roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.45 }),
    leatherCognac: new MeshPhysicalMaterial({ color: '#8b5a33', roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.45 }),
    velvetMoss: new MeshPhysicalMaterial({ color: '#4c5a45', roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: new Color('#a9bd97') }),
    woolCharcoal: new MeshPhysicalMaterial({ color: '#4a4a4b', roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#9b9b9b') }),
    woolCamel: new MeshPhysicalMaterial({ color: '#b39373', roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new Color('#f0d6b6') }),
    rug: std({ map: metric(512, 512, carpet('#8f8576', 5113), 0.8, 0.8), roughness: 1 }),
    rugDark: std({ map: metric(512, 512, carpet('#3d3a36', 5114), 0.8, 0.8), roughness: 1 }),
    /* --- plastics for the back of house --- */
    binGreen: std({ color: '#2f6b3d', roughness: 0.6 }),
    binBlue: std({ color: '#25507f', roughness: 0.6 }),
    binGrey: std({ color: '#3b3e41', roughness: 0.6 }),
    yellow: std({ color: '#e3b23c', roughness: 0.55 }),
    rackBlack: std({ color: '#151617', metalness: 0.5, roughness: 0.5 }),
    ledBlue: glow({ color: '#86c6ff', emissive: '#3aa0ff', emissiveIntensity: 1.6, roughness: 0.4 }, 1),
    ledAmber: glow({ color: '#ffd18a', emissive: '#ffa526', emissiveIntensity: 1.5, roughness: 0.4 }, 1),
    /* --- pictures, screens and signs --- */
    art: [
      std({ map: k.tex.painted(512, 384, canvasArt(5201, ['#e8e0d2', '#b89a72', '#7c8a86', '#d9c7a8', '#3b3a37'])), roughness: 0.9 }),
      std({ map: k.tex.painted(384, 512, canvasArt(5202, ['#d9d2c6', '#9a6e4c', '#c9b59a', '#475359'])), roughness: 0.9 }),
      std({ map: k.tex.painted(512, 384, canvasArt(5203, ['#efe9df', '#c0a57c', '#8f9a8c', '#e3d6c2'])), roughness: 0.9 }),
      std({ map: k.tex.painted(768, 384, canvasArt(5204, ['#e2dacd', '#a78462', '#5e6a69', '#cdb89a', '#2d2b29'])), roughness: 0.9 }),
    ],
    directory: screen(512, 900, directory, 0.75),
    kiosk: screen(384, 640, kiosk, 0.75),
    cctv: screen(1024, 480, cctv(5301), 0.8),
    cctvB: screen(1024, 480, cctv(5302), 0.8),
    boardSlide: screen(1024, 576, slide('Quarterly Review', 'Terranova Square · Facilities & Leasing', '#a5875a'), 0.8),
    meetingSlide: screen(1024, 576, slide('Project Kick-off', 'Business Centre · Meeting Room', '#3d6f8f'), 0.8),
    bms: screen(768, 432, bms, 0.8),
    menuDrinks: screen(768, 512, menu('COFFEE', [['Espresso', '₹140'], ['Americano', '₹170'], ['Cappuccino', '₹210'], ['Flat white', '₹230'], ['Café latte', '₹220'], ['Cold brew', '₹240']]), 0.7),
    menuFood: screen(768, 512, menu('KITCHEN', [['Butter croissant', '₹160'], ['Almond croissant', '₹190'], ['Banana bread', '₹150'], ['Avocado toast', '₹320'], ['Chicken panini', '₹340'], ['Masala chai', '₹120']]), 0.7),
    cafeName: lighting.glow(std({ color: '#f1e6d2', emissive: '#ffe2b0', emissiveIntensity: 0.7, alphaMap: k.tex.painted(1024, 320, cafeName), transparent: true, roughness: 0.4, depthWrite: false }), 0.2),
    liftG: screen(128, 96, indicator('G'), 1.0),
    bookingMeeting: screen(256, 192, booking('Meeting Room'), 0.8),
    bookingBoard: screen(256, 192, booking('Boardroom'), 0.8),
    sign: (num: string, name: string) => {
      const key = `${num}|${name}`
      let m = signs.get(key)
      if (!m) signs.set(key, (m = std({ map: k.tex.painted(320, 120, plate(num, name)), roughness: 0.45, metalness: 0.2 })))
      return m
    },
  }
}
