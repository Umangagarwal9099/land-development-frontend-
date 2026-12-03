import { Group, Vector3, type CanvasTexture, type Material, type Object3D } from 'three'
import { cabinetDoor, door, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import { canvasMat, liveScreen, tube, type L1, type Motion } from './parts'
import { MR1, MR2, WT } from './plan'
import { glazing } from './shell'

/*
 * The meeting rooms (1-19, 1-20) off the south corridor, side by side, glass on the south face.
 * Two rooms for two ways of meeting, not one room twice:
 *
 *   Meeting Room 1 · The Boardroom      8.8 × 4.6 m. A 5 m walnut table for eleven on a dark
 *       carpet, high-back leather chairs, an 86" display over a media credenza at the far end
 *       with a video-conferencing bar, ceiling microphones, felt acoustic panels between walnut
 *       fins, a lit slot following the table.
 *
 *   Meeting Room 2 · The Studio         8.8 × 4.4 m. A collaborative room in oak and warm felt:
 *       a rounded table for eight, a 75" interactive whiteboard, a glass writing wall the length
 *       of the room with the last session's notes still on it, a lounge pair by the window, a
 *       coffee point, felt drum pendants.
 *
 * The displays switch on and run (slides and a video call; a whiteboard that draws), the glass
 * wall can be wiped and drawn again, chairs draw back, the credenza and coffee point open, the
 * coffee machine pours, the sheers draw.
 */

const PI = Math.PI
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif'

type Room = typeof MR1 | typeof MR2

/** The shell both rooms share: walls, the glass, the door from the corridor, a sheer that draws. */
function shell(a: L1, R: Room, name: string, label: string, floorMat: Material) {
  const { h, f, g, x } = a
  const FL = a.fl
  floor(a, floorMat, R)
  wallZ(a, f.plaster, R.x1, R.z0, R.z1, [[R.door.z0, R.door.z1, 2.4]])
  if (R === MR1) wallX(a, f.plaster, R.z0, R.x0, R.x1)
  wallX(a, f.plaster, R.z1, R.x0, R.x1)
  glazing(a, 'z', R.x0 + 0.02, R.z0 + 0.08, R.z1 - 0.08, 1, R.ceiling, f.bronze)
  // The door: a full-height glass leaf with a frosted band, in a bronze frame.
  const first = R === MR1
  door(a, g, { name, label, hinge: [R.x1, first ? R.door.z0 : R.door.z1], dir: [0, first ? 1 : -1], swing: [-1, 0], width: R.door.z1 - R.door.z0, height: 2.39, y: FL, leaf: a.x.glassPartition, handle: f.bronze, t: 0.02, vision: a.x.frosted })
  for (const zz of [R.door.z0 - 0.05, R.door.z1]) h.span(g, f.bronze, R.x1 - WT / 2 - 0.02, R.x1 + WT / 2 + 0.02, FL, FL + 2.45, zz, zz + 0.05)
  h.span(g, f.bronze, R.x1 - WT / 2 - 0.02, R.x1 + WT / 2 + 0.02, FL + 2.39, FL + 2.45, R.door.z0, R.door.z1)
  h.box(g, 0.006, 0.12, 0.5, x.plate(first ? 'MEETING ROOM 1' : 'MEETING ROOM 2', first ? 'The Boardroom · 11' : 'The Studio · 8'), R.x1 + WT / 2 + 0.006, FL + 1.62, first ? R.door.z0 - 0.45 : R.door.z1 + 0.45)
  // A sheer at the glass on a track, drawn by hand from either end.
  const xs = R.x0 + 0.2
  h.span(g, f.bronze, xs - 0.02, xs + 0.02, FL + R.ceiling - 0.08, FL + R.ceiling - 0.05, R.z0 + 0.1, R.z1 - 0.1)
  for (const [i, z0, dir] of [[0, R.z0 + 0.12, 1], [1, R.z1 - 0.82, -1]] as [number, number, number][]) {
    const dg = new Group()
    dg.name = `drawer_hotel_${name}_sheer_${i}`
    dg.userData.label = 'Sheer'
    dg.userData.slide = [0, 0, dir * 1.4]
    g.add(dg)
    h.drapeZ(dg, xs, z0, z0 + 0.7, FL + 0.02, FL + R.ceiling - 0.08, 6, 0.035, f.sheer)
  }
}

/** A chair that draws back from the table when tapped (the viewer's slide), built facing −z in its own frame. */
function pullChair(a: L1, name: string, x: number, z: number, ry: number, out: [number, number], build: (c: Group) => void) {
  const cg = new Group()
  cg.name = `drawer_hotel_${name}`
  cg.userData.label = 'Chair'
  cg.userData.slide = [out[0] * 0.35, 0, out[1] * 0.35]
  cg.position.set(x, a.fl, z)
  a.g.add(cg)
  const c = new Group()
  c.rotation.y = ry
  cg.add(c)
  build(c)
}

/** A five-star swivel base with castors, under a seat at `y`. */
function starBase(a: L1, c: Object3D, y: number, mat: Material) {
  const { h, p } = a
  h.cyl(c, 0.028, 0.028, y - 0.1, mat, 0, (y - 0.1) / 2 + 0.07, 0, 10)
  h.cyl(c, 0.045, 0.045, 0.12, p.black, 0, y - 0.08, 0, 12)
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * PI * 2
    tube(c, [0, 0.08, 0], [Math.cos(t) * 0.31, 0.06, Math.sin(t) * 0.31], 0.016, mat, 8)
    h.sphere(c, 0.025, p.black, Math.cos(t) * 0.31, 0.027, Math.sin(t) * 0.31)
  }
}

/** Water, a glass, a pad and pen at a place, facing −z, at table height `y`. */
function setting(a: L1, p_: Object3D, y: number) {
  const { h, f, x, p } = a
  h.box(p_, 0.15, 0.006, 0.21, x.paper, 0, y + 0.003, 0.02)
  h.box(p_, 0.006, 0.006, 0.14, p.black, 0.1, y + 0.004, 0.02)
  h.cyl(p_, 0.032, 0.03, 0.2, f.clearGlass, 0.2, y + 0.1, -0.12, 14)
  h.cyl(p_, 0.012, 0.012, 0.03, p.black, 0.2, y + 0.215, -0.12, 8)
  h.cyl(p_, 0.033, 0.03, 0.1, f.clearGlass, 0.12, y + 0.05, -0.18, 14)
}

/* ---------- Meeting Room 1: the boardroom ---------- */

type Mode = 'off' | 'slides' | 'call' | 'share'

function boardScreen(g: CanvasRenderingContext2D, w: number, h: number, mode: Mode, slide: number, t: number) {
  g.textAlign = 'left'
  if (mode === 'share') {
    g.fillStyle = '#0f1b24'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#d6b57a'
    g.font = `300 ${h * 0.09}px ${SANS}`
    g.textAlign = 'center'
    g.fillText('Share your screen', w / 2, h * 0.38)
    g.fillStyle = 'rgba(236,240,242,.8)'
    g.font = `400 ${h * 0.05}px ${SANS}`
    g.fillText('Connect to  TERRANOVA-MR1   ·   code 4821', w / 2, h * 0.55)
    g.fillText('or plug in at the table', w / 2, h * 0.64)
    return
  }
  if (mode === 'call') {
    const people: [string, string][] = [['Mumbai · Head Office', '#3d5a6c'], ['Singapore', '#5a4a3c'], ['London', '#3c5a48'], ['Terranova · MR1', '#4a3c5a']]
    people.forEach(([n, col], i) => {
      const x0 = (i % 2) * (w / 2)
      const y0 = Math.floor(i / 2) * (h / 2)
      const gr = g.createLinearGradient(0, y0, 0, y0 + h / 2)
      gr.addColorStop(0, col)
      gr.addColorStop(1, '#151a1e')
      g.fillStyle = gr
      g.fillRect(x0 + 2, y0 + 2, w / 2 - 4, h / 2 - 4)
      // A figure: shoulders and head, and a talking glow on whoever is speaking.
      const speak = Math.floor(t / 2.5) % 4 === i
      const cx = x0 + w / 4
      const cy = y0 + h * 0.3
      g.fillStyle = 'rgba(230,222,210,.75)'
      g.beginPath()
      g.arc(cx, cy - h * 0.04, h * 0.065, 0, PI * 2)
      g.fill()
      g.beginPath()
      g.ellipse(cx, cy + h * 0.13, h * 0.14, h * 0.09, 0, PI, 0)
      g.fill()
      if (speak) {
        g.strokeStyle = '#d6b57a'
        g.lineWidth = 4
        g.strokeRect(x0 + 4, y0 + 4, w / 2 - 8, h / 2 - 8)
      }
      g.fillStyle = 'rgba(0,0,0,.45)'
      g.fillRect(x0 + 10, y0 + h / 2 - 34, g.measureText(n).width + 40, 24)
      g.fillStyle = '#eef0f2'
      g.font = `500 ${h * 0.04}px ${SANS}`
      g.fillText(n, x0 + 18, y0 + h / 2 - 16)
    })
    return
  }
  g.fillStyle = '#f4f1ea'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1c2b36'
  g.fillRect(0, 0, w * 0.012, h)
  g.fillStyle = '#9a7a46'
  g.font = `600 ${h * 0.035}px ${SANS}`
  g.fillText(`TERRANOVA HOTELS & RESORTS  ·  ${slide + 1} / 4`, w * 0.06, h * 0.08)
  g.fillStyle = '#1c2b36'
  const titles = ['Quarterly Review', 'Occupancy & average rate', 'Guest satisfaction', 'Priorities for next quarter']
  g.font = `300 ${h * (slide === 0 ? 0.11 : 0.075)}px ${SANS}`
  g.fillText(titles[slide], w * 0.06, h * (slide === 0 ? 0.48 : 0.2))
  if (slide === 0) {
    g.fillStyle = '#6b6f72'
    g.font = `400 ${h * 0.045}px ${SANS}`
    g.fillText('Board of Directors  ·  First Floor Boardroom', w * 0.06, h * 0.58)
  } else if (slide === 1) {
    const vals = [72, 78, 81, 86, 84, 91]
    vals.forEach((v, i) => {
      const bh = (v / 100) * h * 0.55
      g.fillStyle = i === 5 ? '#9a7a46' : '#2f4b5e'
      g.fillRect(w * (0.08 + i * 0.13), h * 0.88 - bh, w * 0.08, bh)
      g.fillStyle = '#1c2b36'
      g.font = `500 ${h * 0.035}px ${SANS}`
      g.fillText(`${v}%`, w * (0.085 + i * 0.13), h * 0.86 - bh)
    })
  } else if (slide === 2) {
    g.strokeStyle = '#2f4b5e'
    g.lineWidth = 4
    g.beginPath()
    const pts = [4.3, 4.4, 4.5, 4.5, 4.6, 4.7, 4.8]
    pts.forEach((v, i) => g.lineTo(w * (0.08 + i * 0.13), h * (0.85 - (v - 4.2) * 0.9)))
    g.stroke()
    g.fillStyle = '#9a7a46'
    g.font = `300 ${h * 0.12}px ${SANS}`
    g.fillText('4.8', w * 0.72, h * 0.45)
    g.font = `400 ${h * 0.035}px ${SANS}`
    g.fillText('average review score', w * 0.72, h * 0.52)
  } else {
    ;['Open the first-floor recreation level', 'Spa programme and memberships', 'Corporate packages for the boardroom', 'Sustainability report'].forEach((s, i) => {
      g.fillStyle = '#9a7a46'
      g.fillRect(w * 0.07, h * (0.34 + i * 0.13) - h * 0.022, h * 0.02, h * 0.02)
      g.fillStyle = '#1c2b36'
      g.font = `400 ${h * 0.05}px ${SANS}`
      g.fillText(s, w * 0.1, h * (0.34 + i * 0.13))
    })
  }
}

export function buildMeeting1(a: L1) {
  const { h, f, p, g } = a
  const R = MR1
  const FL = a.fl
  const C = R.ceiling
  const xe = R.x1 - WT / 2
  const zs = R.z0 + WT / 2
  const zn = R.z1 - WT / 2
  const T = { x0: -10.4, x1: -5.4, z: 12.7, w: 1.3 }
  shell(a, R, 'mr1', 'Meeting Room 1', p.carpetBoard)

  /* --- the walls: walnut fins with felt between, on both long walls --- */
  for (const [zz, s] of [[zs, 1], [zn, -1]] as [number, 1 | -1][]) {
    const z0 = Math.min(zz, zz + s * 0.06)
    const z1 = Math.max(zz, zz + s * 0.06)
    h.span(g, f.stoneDark, R.x0 + 0.1, xe, FL, FL + 0.1, Math.min(zz, zz + s * 0.025), Math.max(zz, zz + s * 0.025))
    for (let xx = R.x0 + 0.4; xx < xe - 0.3; xx += 0.9) {
      h.span(g, p.feltSlate, xx + 0.04, xx + 0.86, FL + 0.1, FL + C - 0.1, Math.min(zz, zz + s * 0.03), Math.max(zz, zz + s * 0.03))
      h.span(g, f.walnut, xx - 0.04, xx + 0.04, FL + 0.1, FL + C - 0.02, z0, z1)
    }
  }

  /* --- the ceiling: plaster, a walnut-slatted raft over the table, a lit slot along it --- */
  const raft = rectPts(T.x0 - 0.2, T.x1 + 0.2, T.z - 1.2, T.z + 1.2)
  h.plate(g, rectPts(R.x0, R.x1, R.z0, R.z1), [], FL + C, f.soffit)
  h.plate(g, raft, [], FL + C - 0.16, p.feltSlate)
  h.ribbon(g, raft, FL + C - 0.2, FL + C - 0.16, f.walnut)
  for (let zz = T.z - 1.15; zz < T.z + 1.15; zz += 0.12) {
    if (Math.abs(zz - T.z) < 0.08) continue
    h.span(g, f.walnut, T.x0 - 0.15, T.x1 + 0.15, FL + C - 0.24, FL + C - 0.16, zz, zz + 0.05)
  }
  h.span(g, a.lit.led, T.x0, T.x1, FL + C - 0.245, FL + C - 0.24, T.z - 0.04, T.z + 0.04)
  // Ceiling microphone arrays and downlights round the raft.
  for (const mx of [-9.0, -6.8]) h.span(g, p.white, mx - 0.3, mx + 0.3, FL + C - 0.255, FL + C - 0.245, T.z + 0.2, T.z + 0.8)
  for (const [dx, dz] of [[-11.2, 11.2], [-11.2, 14.2], [-4.2, 11.2], [-4.2, 14.2], [-7.9, 10.9], [-7.9, 14.5]] as [number, number][]) downlight(a, dx, dz, FL + C)

  /* --- the table: walnut, a leather inlay at each place, a power and data rail down its centre --- */
  const t = h.at((T.x0 + T.x1) / 2, T.z, 0, FL)
  const L = T.x1 - T.x0
  h.soft(t, L, 0.045, T.w, 0.02, f.walnut, 0, 0.735, 0)
  h.span(t, p.aluminium, -L / 2 + 0.6, L / 2 - 0.6, 0.758, 0.7585, -0.05, 0.05)
  for (const s of [-1, 1]) {
    h.span(t, f.walnut, s * (L / 2 - 0.9) - 0.4, s * (L / 2 - 0.9) + 0.4, 0, 0.712, -0.3, 0.3)
    h.span(t, f.bronze, s * (L / 2 - 0.9) - 0.42, s * (L / 2 - 0.9) + 0.42, 0, 0.02, -0.32, 0.32)
  }
  h.span(t, f.walnut, -L / 2 + 0.9, L / 2 - 0.9, 0.62, 0.712, -0.15, 0.15)
  const seats: [number, number, number][] = []
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) seats.push([-L / 2 + 0.6 + i * 0.95, s, s > 0 ? 0 : PI])
  for (const [sx, s] of seats) {
    h.span(t, f.leather, sx - 0.3, sx + 0.3, 0.7575, 0.759, s * 0.3, s * 0.62)
    const pg = new Group()
    pg.position.set(sx, 0, s * 0.42)
    pg.rotation.y = s > 0 ? 0 : PI
    t.add(pg)
    setting(a, pg, 0.758)
    // A pop-up power and data box at each pair of places.
    if (s > 0) h.span(t, p.black, sx - 0.08, sx + 0.08, 0.758, 0.765, -0.04, 0.04)
  }
  // The speakerphone puck at the centre.
  h.cyl(t, 0.11, 0.12, 0.03, p.black, 0, 0.773, 0, 28)
  h.cyl(t, 0.1, 0.1, 0.002, a.x.speakerGrille, 0, 0.789, 0, 24)
  h.ring(t, 0, 0, 0.79, 0.1, 0.003, a.x.indicator, 32)
  info(a, { min: new Vector3(T.x0, FL, T.z - T.w / 2), max: new Vector3(T.x1, FL + 0.8, T.z + T.w / 2) }, {
    title: 'Boardroom table', kind: 'Meeting Room 1 · Table for 11',
    body: 'A 5 m boardroom table in quarter-cut walnut with a leather writing inlay at every place, a brushed-aluminium rail of pop-up power, USB-C and HDMI down its centre, and a 360° speakerphone; ceiling microphone arrays over it pick up every seat.',
    specs: ['5.0 × 1.3 m, 11 seats', 'Power · USB-C · HDMI at every pair of places', 'Beam-forming ceiling microphones'],
  }, 'mr1_table')
  // The chairs: high-back leather executive chairs, five a side and one at the head by the glass.
  const exec = (c: Group) => {
    starBase(a, c, 0.47, p.satin)
    h.soft(c, 0.52, 0.1, 0.5, 0.04, f.leather, 0, 0.5, 0)
    const back = h.soft(c, 0.5, 0.72, 0.09, 0.05, f.leather, 0, 0.95, 0.27)
    back.rotation.x = 0.12
    for (const sx of [-1, 1]) {
      h.soft(c, 0.06, 0.04, 0.32, 0.015, f.leather, sx * 0.28, 0.7, 0.02)
      tube(c, [sx * 0.28, 0.5, 0.15], [sx * 0.28, 0.68, 0.1], 0.012, p.satin, 8)
    }
  }
  seats.forEach(([sx, s], i) => pullChair(a, `mr1_chair_${i}`, (T.x0 + T.x1) / 2 + sx, T.z + s * 0.92, s > 0 ? 0 : PI, [0, s], exec))
  pullChair(a, 'mr1_chair_head', T.x0 - 0.5, T.z, -PI / 2, [-1, 0], exec)

  /* --- the far wall: an 86" display over a walnut media credenza, the VC bar over the screen --- */
  let mode: Mode = 'off'
  let slide = 0
  let ct = 0
  const scr = liveScreen(a, 768, 432, (c, w, hh) => boardScreen(c, w, hh, mode === 'off' ? 'slides' : mode, slide, ct), 0.85)
  const tv = toggle(g, 'mr1_display', 'Display', false, () => {})
  const DZ = T.z
  h.box(tv, 0.04, 1.12, 1.94, p.black, xe - 0.06, FL + 1.55, DZ)
  const face = h.box(tv, 0.004, 1.08, 1.9, scr.off, xe - 0.082, FL + 1.55, DZ)
  face.rotation.y = PI
  face.userData.front = true
  const calling: Motion = {
    tick(dt) {
      if (mode !== 'call') return false
      ct += dt
      scr.draw(ct)
      return true
    },
  }
  const set = (m: Mode) => {
    mode = m
    tv.userData.on = m !== 'off'
    face.material = m === 'off' ? scr.off : scr.mat
    scr.draw(ct)
    if (m === 'call') a.anim.run(calling)
  }
  tv.userData.toggle = (on: boolean) => set(on ? 'slides' : 'off')
  // The video bar: camera, microphones, speakers, a privacy shutter.
  h.soft(g, 0.08, 0.07, 0.9, 0.02, p.plastic, xe - 0.06, FL + 2.17, DZ)
  h.box(g, 0.004, 0.05, 0.84, a.x.speakerGrille, xe - 0.101, FL + 2.17, DZ)
  h.cyl(g, 0.025, 0.025, 0.01, p.black, xe - 0.104, FL + 2.17, DZ, 18).rotation.z = PI / 2
  h.box(g, 0.004, 0.006, 0.006, a.x.indicator, xe - 0.104, FL + 2.2, DZ + 0.05)
  info(a, { min: new Vector3(xe - 0.12, FL + 0.9, DZ - 1.0), max: new Vector3(xe, FL + 2.25, DZ + 1.0) }, {
    title: 'Display & video conferencing', kind: 'Meeting Room 1 · AV',
    body: 'An 86" 4K display with a video-conferencing bar over it (wide-angle camera that frames whoever is speaking, a microphone array, stereo speakers) and ceiling microphones over the table. Present wirelessly or from the table, or join a call.',
    specs: ['86" 4K, 500 nits', '4K PTZ camera, auto-framing', 'Teams · Zoom · Webex', 'Wireless presentation'],
    choices: { label: 'Do', options: ['Next slide', 'Previous slide', 'Start video call', 'Share a screen', 'Switch off'] },
    action: {
      label: 'Go',
      run: (c) => {
        const k = c ?? 'Next slide'
        if (k === 'Switch off') return (set('off'), 'Display off.')
        if (k === 'Start video call') return (set('call'), 'Calling Mumbai, Singapore and London — the camera frames the room.')
        if (k === 'Share a screen') return (set('share'), 'Ready to share: connect to TERRANOVA-MR1 with code 4821.')
        if (mode === 'slides') slide = (slide + (k === 'Previous slide' ? 3 : 1)) % 4
        set('slides')
        return `Slide ${slide + 1} of 4.`
      },
    },
  }, 'mr1_display')
  // The credenza under it: walnut, four doors (one the AV rack), water and glasses on top.
  const cr = { z0: 11.35, z1: 13.85 }
  h.span(g, f.walnut, xe - 0.45, xe, FL + 0.1, FL + 0.72, cr.z0, cr.z1)
  h.span(g, f.stoneTop, xe - 0.47, xe, FL + 0.72, FL + 0.75, cr.z0 - 0.02, cr.z1 + 0.02)
  h.span(g, p.black, xe - 0.42, xe, FL, FL + 0.1, cr.z0 + 0.05, cr.z1 - 0.05)
  const n = 4
  const cw = (cr.z1 - cr.z0) / n
  for (let i = 0; i < n; i++) {
    const z0 = cr.z0 + i * cw
    cabinetDoor(a, g, `mr1_credenza_${i}`, i === 1 ? 'AV rack' : 'Cupboard', [xe - 0.452, FL + 0.11, i % 2 ? z0 + cw - 0.003 : z0 + 0.003], [0, i % 2 ? -1 : 1], [-1, 0], cw - 0.006, 0.6, f.walnut)
  }
  for (let k = 0; k < 3; k++) h.span(g, p.black, xe - 0.38, xe - 0.05, FL + 0.2 + k * 0.15, FL + 0.28 + k * 0.15, cr.z0 + cw + 0.04, cr.z0 + 2 * cw - 0.04)
  for (let i = 0; i < 6; i++) h.cyl(g, 0.032, 0.03, 0.2, f.clearGlass, xe - 0.25, FL + 0.85, cr.z0 + 0.25 + i * 0.09, 14)
  h.tray(g, xe - 0.25, cr.z1 - 0.4, FL + 0.75, 0.3, 0.4)
  for (let i = 0; i < 6; i++) h.cyl(g, 0.033, 0.03, 0.1, f.clearGlass, xe - 0.3 + (i % 2) * 0.1, FL + 0.8, cr.z1 - 0.52 + Math.floor(i / 2) * 0.1, 14)
  lightSwitch(a, xe - 0.03, R.door.z0 - 0.25, FL + 1.2, -1, 0, 'Boardroom lights')
  // A tall plant at the glass corner, and the room's clock over the door.
  h.cyl(g, 0.22, 0.18, 0.5, f.ceramicDark, R.x0 + 0.45, FL + 0.25, zn - 0.45, 24)
  h.tree(g, R.x0 + 0.45, zn - 0.45, 1.9, 5)

  lamp(a, -7.9, FL + 2.6, T.z, 4.0, 7.5, '#fff1df')
  lamp(a, -4.4, FL + 2.5, T.z, 2.4, 4.5, '#fff1df')
}

/* ---------- Meeting Room 2: the studio ---------- */

type Board = 'Brainstorm' | 'Project plan' | 'Wiped clean'

/** The glass wall's notes: sticky notes and marker, or clean glass. */
function glassNotes(g: CanvasRenderingContext2D, w: number, h: number, b: Board) {
  g.fillStyle = '#f6f6f3'
  g.fillRect(0, 0, w, h)
  if (b === 'Wiped clean') {
    g.fillStyle = 'rgba(0,0,0,.03)'
    for (let i = 0; i < 6; i++) g.fillRect(w * (0.1 + i * 0.15), 0, w * 0.05, h)
    return
  }
  g.strokeStyle = '#1f2f3f'
  g.fillStyle = '#1f2f3f'
  g.lineWidth = 3
  g.font = `600 ${h * 0.06}px "Marker Felt", "Comic Sans MS", ${SANS}`
  g.textAlign = 'left'
  if (b === 'Brainstorm') {
    g.fillText('Guest journey — first floor', w * 0.04, h * 0.12)
    const notes: [number, number, string, string][] = [[0.06, 0.22, '#f3d36b', 'arrive'], [0.17, 0.3, '#f7a8a0', 'gym 6am'], [0.06, 0.5, '#9fd3c7', 'kids club'], [0.3, 0.24, '#f3d36b', 'spa'], [0.42, 0.4, '#a7c7e7', 'dinner'], [0.3, 0.56, '#f7a8a0', 'games'], [0.55, 0.22, '#9fd3c7', 'meetings'], [0.68, 0.48, '#f3d36b', 'late swim'], [0.82, 0.3, '#a7c7e7', 'feedback']]
    for (const [nx, ny, c, label] of notes) {
      g.fillStyle = c
      g.fillRect(w * nx, h * ny, w * 0.08, h * 0.15)
      g.fillStyle = '#1f2f3f'
      g.font = `500 ${h * 0.04}px "Marker Felt", "Comic Sans MS", ${SANS}`
      g.fillText(label, w * nx + 6, h * ny + h * 0.09)
    }
    g.beginPath()
    for (const [a0, b0, a1, b1] of [[0.14, 0.3, 0.17, 0.35], [0.25, 0.37, 0.3, 0.32], [0.38, 0.32, 0.42, 0.45], [0.5, 0.45, 0.55, 0.3], [0.63, 0.3, 0.68, 0.53], [0.76, 0.53, 0.82, 0.38]]) {
      g.moveTo(w * a0, h * b0)
      g.lineTo(w * a1, h * b1)
    }
    g.stroke()
    g.beginPath()
    g.ellipse(w * 0.46, h * 0.475, w * 0.07, h * 0.13, 0, 0, PI * 2)
    g.stroke()
  } else {
    g.fillText('Q1 plan', w * 0.04, h * 0.12)
    const rows = ['Fit-out', 'Staff training', 'Soft opening', 'Launch']
    rows.forEach((r, i) => {
      g.fillStyle = '#1f2f3f'
      g.font = `500 ${h * 0.045}px "Marker Felt", "Comic Sans MS", ${SANS}`
      g.fillText(r, w * 0.04, h * (0.3 + i * 0.16))
      g.fillStyle = ['#a7c7e7', '#9fd3c7', '#f3d36b', '#f7a8a0'][i]
      g.fillRect(w * (0.22 + i * 0.12), h * (0.23 + i * 0.16), w * (0.18 + (i % 2) * 0.08), h * 0.09)
    })
    g.beginPath()
    for (let k = 0; k < 7; k++) {
      g.moveTo(w * (0.22 + k * 0.1), h * 0.18)
      g.lineTo(w * (0.22 + k * 0.1), h * 0.9)
    }
    g.lineWidth = 1
    g.stroke()
  }
}

/** The interactive whiteboard: an app drawing as it is used. */
type App = 'Sketch' | 'Agenda' | 'Vote'
function whiteboard(g: CanvasRenderingContext2D, w: number, h: number, app: App | null, t: number) {
  g.fillStyle = '#fbfbf9'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#eceae4'
  g.fillRect(0, 0, w, h * 0.08)
  g.fillStyle = '#5a5f63'
  g.textAlign = 'left'
  g.font = `500 ${h * 0.04}px ${SANS}`
  g.fillText(app ? `Whiteboard  ·  ${app}` : 'Whiteboard  ·  Tap to start', w * 0.03, h * 0.055)
  for (const [i, c] of ['#1f2f3f', '#c0392b', '#2c7a5b', '#2c5b8a'].entries()) {
    g.fillStyle = c
    g.beginPath()
    g.arc(w * (0.8 + i * 0.045), h * 0.04, h * 0.018, 0, PI * 2)
    g.fill()
  }
  if (!app) return
  g.lineCap = 'round'
  g.lineJoin = 'round'
  if (app === 'Sketch') {
    // A plan of this floor sketched room by room.
    const rooms: [number, number, number, number, string][] = [[0.08, 0.2, 0.3, 0.35, 'GYM'], [0.08, 0.57, 0.3, 0.3, 'GAMES'], [0.4, 0.2, 0.22, 0.3, 'SPA'], [0.4, 0.52, 0.22, 0.35, 'KIDS'], [0.7, 0.2, 0.22, 0.32, 'MEET'], [0.7, 0.55, 0.22, 0.32, 'DINE']]
    const k = Math.min(rooms.length, t / 0.8)
    g.strokeStyle = '#1f2f3f'
    g.lineWidth = 4
    rooms.forEach(([rx, ry, rw, rh, n], i) => {
      const u = Math.max(0, Math.min(1, k - i))
      if (u <= 0) return
      const per = 2 * (rw * w + rh * h)
      g.setLineDash([per * u, per])
      g.strokeRect(rx * w, ry * h, rw * w, rh * h)
      g.setLineDash([])
      if (u >= 1) {
        g.fillStyle = '#2c5b8a'
        g.font = `600 ${h * 0.05}px "Marker Felt", "Comic Sans MS", ${SANS}`
        g.fillText(n, rx * w + 10, ry * h + h * 0.07)
      }
    })
  } else if (app === 'Agenda') {
    const items = ['Welcome & introductions', 'Review last quarter', 'Spa launch plan', 'Budget', 'Actions & owners']
    items.forEach((s, i) => {
      g.fillStyle = '#1f2f3f'
      g.font = `400 ${h * 0.055}px ${SANS}`
      g.fillText(s, w * 0.14, h * (0.22 + i * 0.14))
      g.strokeStyle = '#1f2f3f'
      g.lineWidth = 2
      g.strokeRect(w * 0.07, h * (0.18 + i * 0.14), h * 0.05, h * 0.05)
      if (t > 1 + i * 0.9) {
        g.strokeStyle = '#2c7a5b'
        g.lineWidth = 5
        g.beginPath()
        g.moveTo(w * 0.073, h * (0.205 + i * 0.14))
        g.lineTo(w * 0.083, h * (0.225 + i * 0.14))
        g.lineTo(w * 0.1, h * (0.18 + i * 0.14))
        g.stroke()
      }
    })
  } else {
    const opts: [string, number][] = [['Rooftop dinner', 7], ['Spa afternoon', 5], ['Billiards night', 4], ['Cooking class', 3]]
    opts.forEach(([s, v], i) => {
      const u = Math.min(1, t / 3)
      g.fillStyle = '#1f2f3f'
      g.font = `400 ${h * 0.05}px ${SANS}`
      g.fillText(s, w * 0.06, h * (0.25 + i * 0.17))
      g.fillStyle = ['#c0392b', '#2c7a5b', '#2c5b8a', '#d8b25e'][i]
      g.fillRect(w * 0.38, h * (0.2 + i * 0.17), w * 0.07 * v * u, h * 0.07)
      g.fillStyle = '#1f2f3f'
      g.fillText(String(Math.round(v * u)), w * 0.4 + w * 0.07 * v * u, h * (0.25 + i * 0.17))
    })
  }
}

export function buildMeeting2(a: L1) {
  const { h, f, p, g, x } = a
  const R = MR2
  const FL = a.fl
  const C = R.ceiling
  const xe = R.x1 - WT / 2
  const zs = R.z0 + WT / 2
  const zn = R.z1 - WT / 2
  const T = { x: -7.3, z: 17.15, L: 3.4, W: 1.3 }
  shell(a, R, 'mr2', 'Meeting Room 2', p.carpetWarm)

  /* --- the walls: oak slats on the core wall, plaster elsewhere --- */
  h.span(g, p.slats, R.x0 + 1.6, xe - 1.7, FL + 0.1, FL + C - 0.05, zn - 0.04, zn)
  h.span(g, p.oakLight, R.x0 + 0.1, xe, FL, FL + 0.1, zn - 0.03, zn)

  /* --- the glass writing wall on the boardroom's side --- */
  const gw = { x0: -10.9, x1: -4.0, y0: 0.75, y1: 2.35 }
  const board: { b: Board } = { b: 'Brainstorm' }
  const notesMat = canvasMat(1024, 256, (c, w, hh) => glassNotes(c, w, hh, board.b), { roughness: 0.08, clearcoat: 1 })
  const notesTex = notesMat.map as CanvasTexture
  h.box(g, gw.x1 - gw.x0, gw.y1 - gw.y0, 0.012, notesMat, (gw.x0 + gw.x1) / 2, FL + (gw.y0 + gw.y1) / 2, zs + 0.012)
  h.span(g, p.aluminium, gw.x0, gw.x1, FL + gw.y0 - 0.06, FL + gw.y0 - 0.02, zs, zs + 0.07)
  for (let i = 0; i < 4; i++) h.box(g, 0.13, 0.016, 0.016, [p.black, p.gloss('#c0392b'), p.gloss('#2c5b8a'), p.gloss('#2c7a5b')][i], gw.x0 + 0.3 + i * 0.18, FL + gw.y0 - 0.012, zs + 0.04)
  h.box(g, 0.12, 0.05, 0.06, p.black, gw.x0 + 1.1, FL + gw.y0 - 0.0, zs + 0.04)
  info(a, { min: new Vector3(gw.x0, FL + gw.y0 - 0.1, zs), max: new Vector3(gw.x1, FL + gw.y1, zs + 0.08) }, {
    title: 'Glass writing wall', kind: 'Meeting Room 2 · Writing wall',
    body: 'A 7 m wall of back-painted low-iron glass to write on with dry-erase markers, a magnetic tray of markers and erasers under it — still carrying the last session’s notes. Wipe it, or put up a plan.',
    specs: ['6.9 × 1.6 m', 'Magnetic, ghost-free'],
    choices: { label: 'Board', options: ['Brainstorm', 'Project plan', 'Wiped clean'] },
    action: {
      label: 'Put up',
      run: (c) => {
        board.b = (c as Board) ?? 'Wiped clean'
        glassNotes((notesTex.image as HTMLCanvasElement).getContext('2d')!, 1024, 256, board.b)
        notesTex.needsUpdate = true
        return board.b === 'Wiped clean' ? 'Wiped clean.' : `${board.b} is on the wall.`
      },
    },
  }, 'mr2_wall')

  /* --- the interactive whiteboard on the corridor wall, on its own oak frame --- */
  let app: App | null = null
  let wt = 0
  const scr = liveScreen(a, 640, 360, (c, w, hh) => whiteboard(c, w, hh, app, wt), 0.8)
  const tv = toggle(g, 'mr2_board', 'Interactive whiteboard', true, () => {})
  const DZ = T.z
  h.span(tv, p.oakLight, xe - 0.06, xe, FL + 0.6, FL + 1.75, DZ - 1.0, DZ + 1.0)
  h.box(tv, 0.04, 0.98, 1.72, p.black, xe - 0.08, FL + 1.2, DZ)
  const face = h.box(tv, 0.004, 0.94, 1.66, scr.mat, xe - 0.102, FL + 1.2, DZ)
  face.rotation.y = PI
  face.userData.front = true
  tv.userData.toggle = (on: boolean) => (face.material = on ? scr.mat : scr.off)
  h.span(g, p.oakLight, xe - 0.3, xe, FL + 0.6, FL + 0.63, DZ - 0.6, DZ + 0.6)
  for (let i = 0; i < 2; i++) h.cyl(g, 0.008, 0.008, 0.15, p.plasticGrey, xe - 0.15, FL + 0.64, DZ - 0.2 + i * 0.05, 8).rotation.x = PI / 2
  const drawing: Motion = {
    tick(dt) {
      wt += dt
      scr.draw(wt)
      return wt < 6
    },
  }
  info(a, { min: new Vector3(xe - 0.3, FL + 0.6, DZ - 1.0), max: new Vector3(xe, FL + 1.75, DZ + 1.0) }, {
    title: 'Interactive whiteboard', kind: 'Meeting Room 2 · Collaboration',
    body: 'A 75" 4K touch display set at standing height in an oak frame: draw with the pens on its shelf or a finger, run an agenda, take a vote, and send the board to everyone when the session ends. It joins video calls too.',
    specs: ['75" 4K, 20-point touch', 'Two passive pens', 'Whiteboard, agenda and voting apps'],
    choices: { label: 'App', options: ['Sketch', 'Agenda', 'Vote'] },
    action: {
      label: 'Open',
      run: (c) => {
        app = (c as App) ?? 'Sketch'
        wt = 0
        tv.userData.on = true
        face.material = scr.mat
        a.anim.run(drawing)
        return app === 'Sketch' ? 'Sketching the floor plan.' : app === 'Agenda' ? 'Running through the agenda.' : 'Votes coming in.'
      },
    },
  }, 'mr2_board')

  /* --- the table: oak, rounded ends, a felt runner; eight chairs --- */
  const t = h.at(T.x, T.z, 0, FL)
  const tw = T.W
  h.soft(t, T.L - tw, 0.04, tw, 0.015, p.oakLight, 0, 0.735, 0)
  for (const s of [-1, 1]) {
    h.cyl(t, tw / 2, tw / 2, 0.04, p.oakLight, (s * (T.L - tw)) / 2, 0.735, 0, 40)
    tube(t, [s * 1.1, 0, -0.35], [s * 1.0, 0.715, -0.2], 0.03, p.oakLight, 10)
    tube(t, [s * 1.1, 0, 0.35], [s * 1.0, 0.715, 0.2], 0.03, p.oakLight, 10)
  }
  h.span(t, p.oakLight, -1.05, 1.05, 0.66, 0.715, -0.18, 0.18)
  h.span(t, p.feltSand, -1.0, 1.0, 0.755, 0.757, -0.16, 0.16)
  for (const sx of [-0.4, 0.4]) h.span(t, p.aluminium, sx - 0.1, sx + 0.1, 0.756, 0.764, -0.04, 0.04)
  const seatX = [-1.2, -0.4, 0.4, 1.2]
  for (const sx of seatX) for (const s of [-1, 1]) {
    const pg = new Group()
    pg.position.set(sx, 0, s * 0.4)
    pg.rotation.y = s > 0 ? 0 : PI
    t.add(pg)
    setting(a, pg, 0.756)
  }
  h.bowl(t, 0, 0.0, 0.757, 0.16)
  info(a, { min: new Vector3(T.x - T.L / 2, FL, T.z - tw / 2), max: new Vector3(T.x + T.L / 2, FL + 0.8, T.z + tw / 2) }, { title: 'Studio table', kind: 'Meeting Room 2 · Table for 8', body: 'A rounded oak table for eight on splayed legs, a felt runner down its middle, power and USB-C in two pop-ups.', specs: ['3.4 × 1.3 m', 'Seats 8'] }, 'mr2_table')
  const task = (c: Group) => {
    starBase(a, c, 0.46, p.aluminium)
    h.soft(c, 0.5, 0.09, 0.48, 0.04, p.feltSand, 0, 0.49, 0)
    const back = h.soft(c, 0.48, 0.42, 0.06, 0.04, p.feltSand, 0, 0.82, 0.25)
    back.rotation.x = 0.15
    tube(c, [0, 0.49, 0.22], [0, 0.66, 0.27], 0.018, p.aluminium, 8)
  }
  seatX.forEach((sx, i) => {
    for (const s of [-1, 1]) pullChair(a, `mr2_chair_${i}_${s}`, T.x + sx, T.z + s * 0.92, s > 0 ? 0 : PI, [0, s], task)
  })

  /* --- the lounge pair by the glass --- */
  for (const [lz, ry] of [[16.0, PI * 0.85], [18.3, PI * 0.15]] as [number, number][]) {
    const c = h.at(-10.95, lz, ry, FL)
    h.soft(c, 0.78, 0.2, 0.8, 0.06, p.feltSage, 0, 0.22, 0)
    h.soft(c, 0.62, 0.14, 0.62, 0.06, f.boucle, 0, 0.38, -0.04)
    h.soft(c, 0.78, 0.45, 0.16, 0.07, p.feltSage, 0, 0.55, 0.32)
    for (const s of [-1, 1]) h.soft(c, 0.12, 0.28, 0.78, 0.05, p.feltSage, s * 0.33, 0.45, 0)
    for (const s of [-1, 1]) for (const tz of [-1, 1]) h.cyl(c, 0.016, 0.012, 0.12, p.oakLight, s * 0.3, 0.06, tz * 0.3, 8)
  }
  h.cyl(g, 0.26, 0.26, 0.03, p.oakLight, -11.1, FL + 0.5, 17.15, 28)
  h.cyl(g, 0.04, 0.06, 0.48, p.oakLight, -11.1, FL + 0.24, 17.15, 12)
  h.books(g, -11.1, 17.15, FL + 0.515, 2)

  /* --- the coffee point on the core wall --- */
  const cp = { x0: -5.1, x1: -3.4 }
  h.span(g, p.oakLight, cp.x0, cp.x1, FL + 0.1, FL + 0.88, zn - 0.5, zn)
  h.span(g, f.stoneTop, cp.x0 - 0.02, cp.x1, FL + 0.88, FL + 0.91, zn - 0.52, zn)
  h.span(g, p.black, cp.x0 + 0.05, cp.x1 - 0.05, FL, FL + 0.1, zn - 0.45, zn)
  const cw = (cp.x1 - cp.x0) / 3
  for (let i = 0; i < 3; i++) cabinetDoor(a, g, `mr2_coffee_${i}`, i === 2 ? 'Fridge' : 'Cupboard', [cp.x0 + i * cw + (i === 1 ? cw - 0.003 : 0.003), FL + 0.11, zn - 0.502], [i === 1 ? -1 : 1, 0], [0, -1], cw - 0.006, 0.76, p.oakLight)
  // The bean-to-cup machine: tap it to pour.
  const mx = cp.x0 + 0.35
  const ct_ = FL + 0.91
  h.soft(g, 0.3, 0.42, 0.42, 0.03, p.black, mx, ct_ + 0.21, zn - 0.26)
  h.box(g, 0.18, 0.1, 0.004, a.f.screen, mx, ct_ + 0.33, zn - 0.47)
  const brew = toggle(g, 'mr2_coffee', 'Coffee machine', false, () => {})
  brew.position.set(mx, ct_ + 0.17, zn - 0.43)
  h.box(brew, 0.1, 0.04, 0.06, p.satin, 0, 0, 0).userData.front = true
  const stream = h.cyl(brew, 0.004, 0.004, 0.08, x.coffee, 0, -0.06, 0.0, 6)
  stream.visible = false
  h.cyl(g, 0.04, 0.035, 0.08, x.porcelain, mx, ct_ + 0.04, zn - 0.43, 16)
  brew.userData.toggle = (on: boolean) => (stream.visible = on)
  for (let i = 0; i < 6; i++) h.cyl(g, 0.04, 0.035, 0.08, x.porcelain, cp.x0 + 0.75 + (i % 3) * 0.1, ct_ + 0.04 + Math.floor(i / 3) * 0.08, zn - 0.3, 16)
  h.bowl(g, cp.x1 - 0.3, zn - 0.28, ct_, 0.14)
  for (let i = 0; i < 4; i++) h.cyl(g, 0.03, 0.03, 0.22, f.clearGlass, cp.x1 - 0.55 + i * 0.07, ct_ + 0.11, zn - 0.12, 12)
  info(a, { min: new Vector3(cp.x0, FL, zn - 0.52), max: new Vector3(cp.x1, FL + 1.4, zn) }, { title: 'Coffee point', kind: 'Meeting Room 2 · Refreshments', body: 'An oak counter with a bean-to-cup machine (tap the spout to pour), cups, still and sparkling water, fruit, and a fridge of juices and milk under it.', specs: ['Bean-to-cup espresso', 'Refreshed between sessions'] }, 'mr2_coffee')

  /* --- the ceiling: plaster, three felt drum pendants over the table --- */
  h.plate(g, rectPts(R.x0, R.x1, R.z0, R.z1), [], FL + C, f.soffit)
  for (const dx of [-1.05, 0, 1.05]) {
    const px = T.x + dx
    tube(g, [px, FL + 2.2, T.z], [px, FL + C, T.z], 0.003, p.black, 4)
    h.cyl(g, 0.3, 0.3, 0.22, p.feltSage, px, FL + 2.1, T.z, 36)
    h.cyl(g, 0.28, 0.28, 0.005, a.lit.lamp, px, FL + 1.987, T.z, 32)
  }
  for (const [dx, dz] of [[-11.0, 15.8], [-11.0, 18.6], [-4.3, 15.8], [-4.3, 18.6], [-9.2, 18.8], [-5.4, 15.6]] as [number, number][]) downlight(a, dx, dz, FL + C)
  lightSwitch(a, xe - 0.03, R.door.z1 + 0.25, FL + 1.2, -1, 0, 'Studio lights')

  lamp(a, T.x, FL + 1.85, T.z, 3.6, 6.5, '#ffe9cf')
  lamp(a, -10.6, FL + 2.4, 17.2, 2.2, 5.0, '#ffe9cf')
}
