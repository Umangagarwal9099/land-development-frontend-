import { Group, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3, type Material, type Object3D } from 'three'
import { cabinetDoor, doublePair, drawer, info, lamp, lightSwitch, toggle } from '../ground/interact'
import { downlight, floor, wallX, wallZ } from '../ground/shell'
import { rectPts } from '../lobby/parts'
import { bake, bar, button, canvasMat, liveScreen, mover, seeded, tube, type L1, type Motion } from './parts'
import { GAMES, WT } from './plan'
import { attract, GAME_TITLES, gameOver, home, makeGame, type Game, type GameKind } from './screens'
import { glazing } from './shell'

/*
 * The Indoor Games Area (1-16): 9.0 × 9.0 m, glass to the north over the lane, laid out as a
 * private members' games room:
 *
 *   billiards       an 8-ft walnut table on the glass under a three-shade pendant, its
 *                   table-tennis conversion top stored in a wall cabinet beside it, a cue rack
 *   tables          air hockey and foosball along the kids' club wall
 *   arcade          two walnut cabinets by the door
 *   lounge          a console lounge on the yoga studio's wall — a 75" screen, a leather sofa —
 *                   and a games table set for chess, with the board games on a shelf by the door
 *
 * Club carpet, walnut dado under taupe felt panels (the room is loud: the felt is acoustic), a
 * plaster ceiling at 3.2 m with a walnut-lined coffer over the billiards.
 *
 * Everything plays. The billiards table breaks (8-ball or 9-ball) with the balls running on a
 * small physics model — rolling friction, cushions, collisions, pockets — or converts to table
 * tennis and plays a rally; the air hockey and foosball tables play points to a score; the
 * arcade cabinets and the console run their games on their screens.
 */

const PI = Math.PI

/* ---------- the room ---------- */

/** The club wall finish over a stretch of wall: walnut dado and rail, felt panels over, a stone skirting. */
function clubWall(a: L1, axis: 'x' | 'z', at: number, from: number, to: number, facing: 1 | -1, top: number) {
  const { h, f, p, g } = a
  const FL = a.fl
  const sp = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Material) => {
    const [a0, a1] = [Math.min(at + facing * o0, at + facing * o1), Math.max(at + facing * o0, at + facing * o1)]
    if (axis === 'z') h.span(g, m, a0, a1, FL + y0, FL + y1, u0, u1)
    else h.span(g, m, u0, u1, FL + y0, FL + y1, a0, a1)
  }
  sp(from, to, 0, 0.12, 0, 0.026, f.stoneDark)
  sp(from, to, 0.12, 0.96, 0, 0.02, f.walnut)
  sp(from, to, 0.96, 1.0, 0, 0.04, f.walnut)
  sp(from, to, 1.0, 1.012, 0, 0.032, f.bronze)
  // Raised fields in the dado, a panel to every 0.6 m or so.
  const n = Math.max(1, Math.round((to - from) / 0.62))
  const w = (to - from) / n
  for (let i = 0; i < n; i++) sp(from + i * w + 0.06, from + (i + 1) * w - 0.06, 0.22, 0.86, 0.02, 0.028, f.walnut)
  // Felt over, in panels 1.2 m or so wide with a shadow gap between.
  const m = Math.max(1, Math.round((to - from) / 1.2))
  const v = (to - from) / m
  for (let i = 0; i < m; i++) sp(from + i * v + 0.015, from + (i + 1) * v - 0.015, 1.06, top - 0.18, 0, 0.03, p.feltTaupe)
  sp(from, to, top - 0.14, top - 0.12, 0, 0.022, f.bronze)
}

/** A framed print on a wall, with a brass picture light over it. */
function print(a: L1, axis: 'x' | 'z', at: number, u: number, y: number, w: number, ht: number, facing: 1 | -1, art: Material) {
  const { h, f, g } = a
  const FL = a.fl
  const put = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Material) => {
    const [a0, a1] = [Math.min(at + facing * o0, at + facing * o1), Math.max(at + facing * o0, at + facing * o1)]
    if (axis === 'z') return h.span(g, m, a0, a1, FL + y0, FL + y1, u0, u1)
    return h.span(g, m, u0, u1, FL + y0, FL + y1, a0, a1)
  }
  const fr = 0.035
  put(u - w / 2, u + w / 2, y - ht / 2, y + ht / 2, 0.03, 0.04, a.x.paper)
  for (const [u0, u1, y0, y1] of [[u - w / 2 - fr, u + w / 2 + fr, y + ht / 2, y + ht / 2 + fr], [u - w / 2 - fr, u + w / 2 + fr, y - ht / 2 - fr, y - ht / 2], [u - w / 2 - fr, u - w / 2, y - ht / 2, y + ht / 2], [u + w / 2, u + w / 2 + fr, y - ht / 2, y + ht / 2]])
    put(u0, u1, y0, y1, 0.03, 0.065, f.walnut)
  // The print itself, matted: drawn to fit, so a box with its image on the face.
  const iw = w - 0.14
  const ih = ht - 0.14
  const c = axis === 'z' ? [at + facing * 0.042, u] : [u, at + facing * 0.042]
  const m = h.box(g, axis === 'z' ? 0.002 : iw, ih, axis === 'z' ? iw : 0.002, art, c[0], FL + y, c[1])
  if (axis === 'z') m.rotation.y = facing > 0 ? 0 : PI
  else m.rotation.y = facing > 0 ? 0 : PI
  // The picture light.
  put(u - 0.22, u + 0.22, y + ht / 2 + 0.1, y + ht / 2 + 0.13, 0.08, 0.16, f.brass)
  put(u - 0.2, u + 0.2, y + ht / 2 + 0.098, y + ht / 2 + 0.1, 0.09, 0.15, a.lit.lamp)
  put(u - 0.02, u + 0.02, y + ht / 2 + 0.1, y + ht / 2 + 0.2, 0.0, 0.1, f.brass)
}

/* ---------- the billiards table, its cue rack and its table-tennis top ---------- */

const BW = 0.56 // half the playing surface across (8-ft table: 1.12 × 2.24 m)
const BL = 1.12 // half its length
const BR = 0.0286 // ball radius (57.2 mm)
const BED = 0.765 // the cloth
const BALL_COLOURS = ['#f4efe2', '#e2a823', '#1f3f93', '#be2a22', '#4a2a7c', '#df6a1d', '#1d6a3a', '#6b1e1b', '#121212']

interface Ball { o: Group; x: number; z: number; vx: number; vz: number; on: boolean }

function billiards(a: L1, cx: number, cz: number) {
  const { h, f, p, x } = a
  const t = h.at(cx, cz, 0, a.fl)
  const C = GAMES.ceiling
  const RW = 0.12
  const OW = BW + 0.05 + RW
  const OL = BL + 0.05 + RW

  /* --- the table: a walnut body on six turned legs, the bed, cushions, rails, pockets --- */
  h.span(t, f.walnut, -OW + 0.03, OW - 0.03, 0.56, 0.72, -OL + 0.03, OL - 0.03)
  h.span(t, f.bronze, -OW + 0.04, OW - 0.04, 0.55, 0.56, -OL + 0.04, OL - 0.04)
  h.span(t, p.cloth, -BW - 0.05, BW + 0.05, 0.72, BED, -BL - 0.05, BL + 0.05)
  for (const s of [-1, 1]) {
    // Cushions along the long sides (split at the middle pockets) and across the ends.
    for (const [z0, z1] of [[-BL + 0.075, -0.065], [0.065, BL - 0.075]])
      h.span(t, p.cloth, s > 0 ? BW : -BW - 0.05, s > 0 ? BW + 0.05 : -BW, BED, BED + 0.036, z0, z1)
    h.span(t, p.cloth, -BW + 0.075, BW - 0.075, BED, BED + 0.036, s > 0 ? BL : -BL - 0.05, s > 0 ? BL + 0.05 : -BL)
    // The rails.
    h.span(t, f.walnut, s > 0 ? BW + 0.05 : -OW, s > 0 ? OW : -BW - 0.05, 0.7, 0.805, -OL, OL)
    h.span(t, f.walnut, -BW - 0.05, BW + 0.05, 0.7, 0.805, s > 0 ? BL + 0.05 : -OL, s > 0 ? OL : -BL - 0.05)
    // The sights: mother-of-pearl diamonds let into the rails.
    for (const k of [-3, -2, -1, 1, 2, 3]) h.cyl(t, 0.008, 0.008, 0.002, x.ivory, s * (BW + 0.05 + RW / 2), 0.806, (k * BL) / 4, 4)
    for (const k of [-1, 0, 1]) h.cyl(t, 0.008, 0.008, 0.002, x.ivory, (k * BW) / 2, 0.806, s * (BL + 0.05 + RW / 2), 4)
    // The maker's plate on the apron.
    h.box(t, 0.2, 0.035, 0.004, x.gilt, 0, 0.64, s * (OL - 0.028))
  }
  const pockets: [number, number][] = [[-BW, -BL], [BW, -BL], [-BW, 0], [BW, 0], [-BW, BL], [BW, BL]]
  for (const [px, pz] of pockets) {
    const mid = pz === 0
    const hx = px + Math.sign(px) * (mid ? 0.035 : 0.02)
    const hz = mid ? 0 : pz + Math.sign(pz) * 0.02
    h.cyl(t, 0.058, 0.058, 0.09, p.black, hx, BED - 0.005, hz, 20)
    h.ring(t, hx, hz, 0.803, 0.06, 0.007, f.bronze, 24)
    h.cyl(t, 0.07, 0.05, 0.12, p.oxblood, hx, 0.62, hz, 16)
  }
  for (const s of [-1, 1])
    for (const lz of [-OL + 0.16, 0, OL - 0.16]) {
      const lx = s * (OW - 0.13)
      h.cyl(t, 0.085, 0.07, 0.3, f.walnut, lx, 0.4, lz, 16)
      h.cyl(t, 0.07, 0.1, 0.16, f.walnut, lx, 0.17, lz, 16)
      h.cyl(t, 0.1, 0.1, 0.035, f.walnut, lx, 0.535, lz, 16)
      h.cyl(t, 0.075, 0.08, 0.05, f.bronze, lx, 0.025, lz, 16)
    }

  /* --- the pendant: three shades on a bronze bar, 0.95 m over the bed --- */
  h.span(t, f.bronze, -0.025, 0.025, 1.9, 1.93, -1.08, 1.08)
  for (const zz of [-0.9, 0.9]) tube(t, [0, 1.93, zz], [0, C, zz], 0.004, f.bronze, 6)
  for (const zz of [-0.78, 0, 0.78]) {
    tube(t, [0, 1.9, zz], [0, 1.86, zz], 0.012, f.bronze, 10)
    h.cyl(t, 0.075, 0.19, 0.15, p.frame, 0, 1.79, zz, 32)
    h.cyl(t, 0.184, 0.184, 0.004, a.lit.lamp, 0, 1.712, zz, 32)
    h.ring(t, 0, zz, 1.715, 0.19, 0.006, f.brass, 40)
  }
  h.span(a.g, f.bronze, cx - 0.06, cx + 0.06, a.fl + C - 0.01, a.fl + C, cz - 0.96, cz - 0.84)
  h.span(a.g, f.bronze, cx - 0.06, cx + 0.06, a.fl + C - 0.01, a.fl + C, cz + 0.84, cz + 0.96)

  /* --- the balls --- */
  const rack = mover('balls')
  t.add(rack)
  const SPH = new SphereGeometry(BR, 20, 14)
  const BAND = new SphereGeometry(BR * 1.004, 20, 6, 0, PI * 2, PI / 2 - 0.42, 0.84)
  const mats = BALL_COLOURS.map((c) => p.gloss(c))
  for (const m of mats) (m as MeshStandardMaterial).roughness = 0.08
  const balls: Ball[] = []
  for (let n = 0; n <= 15; n++) {
    const o = new Group()
    const stripe = n > 8
    o.add(new Mesh(SPH, stripe ? mats[0] : mats[n === 0 ? 0 : n]))
    if (stripe) o.add(new Mesh(BAND, mats[n - 8]))
    o.rotation.set(n * 1.7, n * 2.3, n * 0.9)
    rack.add(o)
    balls.push({ o, x: 0, z: 0, vx: 0, vz: 0, on: true })
  }
  const place = (b: Ball) => {
    b.o.position.set(b.x, BED + BR, b.z)
    b.o.visible = b.on
  }
  const D = BR * 2 + 0.0006
  const apex = -BL / 2
  /** Racks the balls for 8-ball (fifteen in a triangle) or 9-ball (nine in a diamond); the cue ball on the head spot. */
  const rackUp = (game: '8' | '9') => {
    const rows = game === '8' ? [[1], [9, 2], [10, 8, 3], [11, 7, 14, 4], [5, 13, 15, 6, 12]] : [[1], [2, 3], [4, 9, 5], [6, 7], [8]]
    for (const b of balls) b.on = false
    rows.forEach((row, i) =>
      row.forEach((n, j) => {
        const b = balls[n]
        b.on = true
        b.x = (j - (row.length - 1) / 2) * D
        b.z = apex - i * D * 0.866
        b.vx = b.vz = 0
      }),
    )
    const cue = balls[0]
    Object.assign(cue, { on: true, x: 0.012, z: BL / 2, vx: 0, vz: 0 })
    balls.forEach(place)
  }
  rackUp('8')

  /* --- the cue that strikes the break --- */
  const cue = mover('cue_stick')
  cue.rotation.order = 'YXZ'
  cue.visible = false
  t.add(cue)
  const maple = canvasMat(16, 256, (g, w, hh) => {
    const gr = g.createLinearGradient(0, 0, 0, hh)
    gr.addColorStop(0, '#d9c29a')
    gr.addColorStop(0.62, '#d2b88c')
    gr.addColorStop(0.63, '#1a1210')
    gr.addColorStop(1, '#2a1a12')
    g.fillStyle = gr
    g.fillRect(0, 0, w, hh)
  }, { roughness: 0.35 })
  const shaft = h.cyl(cue, 0.0145, 0.0065, 1.47, maple, 0, 0, 0.735, 14)
  shaft.rotation.x = PI / 2
  const tip = h.cyl(cue, 0.0066, 0.0066, 0.012, x.ivory, 0, 0, 0.004, 10)
  tip.rotation.x = PI / 2

  /* --- the table-tennis conversion top, laid over the rails when wanted --- */
  const TY = 0.84
  const tt = mover('tt_top')
  tt.visible = false
  t.add(tt)
  const ttMat = canvasMat(256, 460, (g, w, hh) => {
    g.fillStyle = '#163a5e'
    g.fillRect(0, 0, w, hh)
    g.strokeStyle = '#f4f4f0'
    g.lineWidth = 4
    g.strokeRect(2, 2, w - 4, hh - 4)
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(w / 2, 0)
    g.lineTo(w / 2, hh)
    g.stroke()
  }, { roughness: 0.5 })
  h.box(tt, 1.525, 0.02, 2.74, ttMat, 0, TY - 0.01, 0)
  for (const [px, pz] of [[-0.6, -1.0], [0.6, -1.0], [-0.6, 1.0], [0.6, 1.0]]) h.cyl(tt, 0.04, 0.04, 0.03, p.rubberBlack, px, 0.82, pz, 10)
  h.box(tt, 1.83, 0.1525, 0.004, p.net, 0, TY + 0.076, 0)
  h.box(tt, 1.83, 0.015, 0.006, p.white, 0, TY + 0.152, 0)
  for (const s of [-1, 1]) {
    h.cyl(tt, 0.008, 0.008, 0.16, p.frame, s * 0.915, TY + 0.08, 0, 8)
    h.span(tt, p.frame, s * 0.915 - 0.02, s * 0.915 + 0.02, TY - 0.03, TY + 0.005, -0.03, 0.03)
  }
  const pong = mover('tt_ball')
  pong.visible = false
  t.add(pong)
  h.sphere(pong, 0.02, p.white, 0, 0, 0)
  const bats = [-1, 1].map((s) => {
    const b = mover('tt_bat')
    b.visible = false
    t.add(b)
    const blade = h.cyl(b, 0.078, 0.078, 0.012, s > 0 ? p.gloss('#a3201c') : p.black, 0, 0, 0, 24)
    blade.rotation.x = PI / 2
    h.box(b, 0.028, 0.1, 0.024, p.birch, 0, -0.11, 0)
    b.position.set(0, TY + 0.25, s * 1.55)
    return b
  })

  /* --- play --- */
  const pocketAt: [number, number, number][] = pockets.map(([px, pz]) => [px, pz, pz === 0 ? 0.052 : 0.075])
  const q = new Quaternion()
  const axis = new Vector3()
  let scratch = false
  const roll = (dt: number) => {
    const n = 8
    let moving = false
    for (let s = 0; s < n; s++) {
      const hh = dt / n
      for (const b of balls) {
        if (!b.on) continue
        b.x += b.vx * hh
        b.z += b.vz * hh
        const sp = Math.hypot(b.vx, b.vz)
        if (sp > 0) {
          // Rolling resistance and a little air: a hard break runs for six or seven seconds.
          const k = Math.max(0, sp - (0.32 + 0.12 * sp) * hh) / sp
          b.vx *= k
          b.vz *= k
          axis.set(b.vz, 0, -b.vx).normalize()
          q.setFromAxisAngle(axis, (sp * hh) / BR)
          b.o.quaternion.premultiply(q)
        }
        for (const [px, pz, r] of pocketAt) {
          if (Math.hypot(b.x - px, b.z - pz) < r || (pz === 0 && Math.abs(b.z) < 0.05 && Math.abs(b.x) > BW - BR - 0.004)) {
            b.on = false
            b.vx = b.vz = 0
            if (b === balls[0]) scratch = true
            break
          }
        }
        if (!b.on) continue
        const lx = BW - BR
        const lz = BL - BR
        if (Math.abs(b.x) > lx) ((b.x = Math.sign(b.x) * lx), (b.vx = -b.vx * 0.78))
        if (Math.abs(b.z) > lz) ((b.z = Math.sign(b.z) * lz), (b.vz = -b.vz * 0.78))
      }
      for (let i = 0; i < balls.length; i++) {
        const A = balls[i]
        if (!A.on) continue
        for (let j = i + 1; j < balls.length; j++) {
          const B = balls[j]
          if (!B.on) continue
          const dx = B.x - A.x
          const dz = B.z - A.z
          const d = Math.hypot(dx, dz)
          if (d >= 2 * BR || d === 0) continue
          const nx = dx / d
          const nz = dz / d
          const rel = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz
          const push = (2 * BR - d) / 2
          A.x -= nx * push
          A.z -= nz * push
          B.x += nx * push
          B.z += nz * push
          if (rel <= 0) continue
          const j_ = rel * 0.97
          A.vx -= j_ * nx
          A.vz -= j_ * nz
          B.vx += j_ * nx
          B.vz += j_ * nz
        }
      }
    }
    for (const b of balls) {
      place(b)
      if (b.on && Math.hypot(b.vx, b.vz) > 0.004) moving = true
    }
    return moving
  }

  type Mode = 'idle' | 'break' | 'rally'
  let mode: Mode = 'idle'
  let clock = 0
  let struck = false
  let aim = new Vector3()
  let power = 6.5
  let shots = 0
  const motion: Motion = {
    tick(dt) {
      clock += dt
      if (mode === 'break') {
        const c = balls[0]
        // Draw back, strike, follow through; the cue lifts away once the balls are running.
        const gap = clock < 0.45 ? 0.03 + 0.22 * (clock / 0.45) : clock < 0.53 ? 0.25 - 0.27 * ((clock - 0.45) / 0.08) : -0.02 - Math.min(0.06, (clock - 0.53) * 0.4)
        if (!struck) cue.position.set(c.x - aim.x * (gap + BR), BED + BR + 0.01, c.z - aim.z * (gap + BR))
        if (clock >= 0.53 && !struck) {
          struck = true
          c.vx = aim.x * power
          c.vz = aim.z * power
        }
        if (clock > 1.1) cue.visible = false
        const moving = struck ? roll(dt) : true
        if (!moving || clock > 16) {
          if (scratch) {
            Object.assign(balls[0], { on: true, x: 0, z: BL / 2, vx: 0, vz: 0 })
            place(balls[0])
            scratch = false
          }
          mode = 'idle'
          return false
        }
        return true
      }
      if (mode === 'rally') {
        // A shot every 0.8 s, end to end: over the net, a bounce on the far half, to the other bat.
        const T = 0.8
        const k = Math.floor(clock / T)
        if (k >= shots) {
          pong.visible = false
          bats.forEach((b) => (b.visible = false))
          mode = 'idle'
          return false
        }
        const u = (clock % T) / T
        const from = k % 2 ? -1 : 1
        const r = seeded(k * 7 + 3)
        const x0 = (seeded(k * 7 + 2)() - 0.5) * 0.9
        const x1 = (r() - 0.5) * 0.9
        const zA = from * 1.45
        const zB = -from * 1.45
        const zb = -from * 0.65
        const split = 0.72
        let px: number, py: number, pz: number
        if (u < split) {
          const w = u / split
          px = x0 + (x1 - x0) * w * 0.8
          pz = zA + (zb - zA) * w
          py = TY + 0.22 * (1 - w) + 0.02 + 0.28 * 4 * w * (1 - w)
        } else {
          const w = (u - split) / (1 - split)
          px = x0 + (x1 - x0) * (0.8 + 0.2 * w)
          pz = zb + (zB - zb) * w
          py = TY + 0.02 + 0.2 * w + 0.18 * 4 * w * (1 - w)
        }
        pong.position.set(px, py, pz)
        // The receiving bat moves to meet it; the striking one follows through.
        const recv = bats[from > 0 ? 0 : 1]
        const hit = bats[from > 0 ? 1 : 0]
        recv.position.x += (x1 - recv.position.x) * Math.min(1, dt * 6)
        recv.rotation.y = 0
        hit.rotation.y = from * Math.max(0, 0.6 - u * 2)
        return true
      }
      return false
    },
  }
  const strike = (game: '8' | '9') => {
    rackUp(game)
    tt.visible = false
    store.visible = true
    rack.visible = true
    const c = balls[0]
    const target = balls[1]
    aim = new Vector3(target.x - c.x, 0, target.z - c.z).normalize()
    power = game === '8' ? 6.8 : 7.4
    cue.rotation.set(-0.08, Math.atan2(-aim.x, -aim.z), 0)
    cue.visible = true
    struck = false
    clock = 0
    mode = 'break'
    a.anim.run(motion)
  }
  const rally = () => {
    tt.visible = true
    store.visible = false
    rack.visible = false
    cue.visible = false
    pong.visible = true
    bats.forEach((b, i) => {
      b.visible = true
      b.position.set(0, TY + 0.24, (i ? 1 : -1) * 1.55)
    })
    clock = 0
    shots = 12
    mode = 'rally'
    a.anim.run(motion)
  }

  /* --- the store for the table-tennis top: a walnut wall cabinet beside the table --- */
  const zs = GAMES.z0 + WT / 2
  const FL = a.fl
  const cab = { x0: cx - 0.35, x1: cx + 1.35, y0: 0.42, y1: 2.08, d: 0.17 }
  h.span(a.g, f.walnut, cab.x0, cab.x1, FL + cab.y0, FL + cab.y0 + 0.03, zs, zs + cab.d)
  h.span(a.g, f.walnut, cab.x0, cab.x1, FL + cab.y1 - 0.03, FL + cab.y1, zs, zs + cab.d)
  for (const sx of [cab.x0, cab.x1 - 0.025]) h.span(a.g, f.walnut, sx, sx + 0.025, FL + cab.y0, FL + cab.y1, zs, zs + cab.d)
  h.span(a.g, p.feltSlate, cab.x0 + 0.025, cab.x1 - 0.025, FL + cab.y0 + 0.03, FL + cab.y1 - 0.03, zs, zs + 0.01)
  const store = mover('tt_store')
  a.g.add(store)
  for (const [i, zz] of [[0, zs + 0.035], [1, zs + 0.065]] as [number, number][]) {
    h.box(store, 1.525, 1.37, 0.018, ttMat, (cab.x0 + cab.x1) / 2 + i * 0.01, FL + cab.y0 + 0.03 + 0.69, zz)
    h.box(store, 1.525, 0.022, 0.024, p.frame, (cab.x0 + cab.x1) / 2 + i * 0.01, FL + cab.y0 + 0.045, zz)
  }
  for (const s of [-1, 1]) {
    const bat = h.cyl(store, 0.078, 0.078, 0.012, s > 0 ? p.gloss('#a3201c') : p.black, (cab.x0 + cab.x1) / 2 + s * 0.2, FL + 1.55, zs + 0.11, 24)
    bat.rotation.x = PI / 2
    h.box(store, 0.028, 0.1, 0.024, p.birch, (cab.x0 + cab.x1) / 2 + s * 0.2, FL + 1.44, zs + 0.11)
  }
  bake(store)
  const half = (cab.x1 - cab.x0) / 2
  cabinetDoor(a, a.g, 'tt_store_l', 'Table-tennis store', [cab.x0 + 0.002, FL + cab.y0 + 0.002, zs + cab.d + 0.01], [1, 0], [0, 1], half - 0.004, cab.y1 - cab.y0 - 0.004, f.walnut)
  cabinetDoor(a, a.g, 'tt_store_r', 'Table-tennis store', [cab.x1 - 0.002, FL + cab.y0 + 0.002, zs + cab.d + 0.01], [-1, 0], [0, 1], half - 0.004, cab.y1 - cab.y0 - 0.004, f.walnut)
  info(a, { min: new Vector3(cab.x0, FL + cab.y0, zs), max: new Vector3(cab.x1, FL + cab.y1, zs + cab.d + 0.03) }, {
    title: 'Table-tennis conversion top', kind: 'Games · Table tennis',
    body: 'A full-size table-tennis top in two halves (2.74 × 1.525 m when laid), with its net, posts and bats, kept in a walnut wall cabinet. It lays over the billiards rails on rubber feet, so the room plays table tennis without giving up 8 m² to a second table. Open the doors to see it; choose "Table tennis" at the billiards table to lay it and play a rally.',
    specs: ['ITTF-size playing surface, 19 mm board', 'Clip-on net and posts', 'Two bats, three-star balls'],
  }, 'tt_store')

  /* --- the cue rack on the wall at the table's end --- */
  const cr = h.at(cx - 1.9, zs, 0, FL)
  h.span(cr, f.walnut, -0.34, 0.34, 0.18, 1.78, 0, 0.02)
  h.span(cr, f.walnut, -0.36, 0.36, 0.16, 0.24, 0.02, 0.11)
  h.span(cr, f.walnut, -0.36, 0.36, 1.52, 1.58, 0.02, 0.07)
  for (let i = 0; i < 6; i++) {
    const ux = -0.25 + i * 0.1
    h.cyl(cr, 0.019, 0.016, 0.03, f.bronze, ux, 0.255, 0.07, 14)
    const c = h.cyl(cr, 0.0065, 0.0145, 1.47, maple, ux, 0.25 + 0.735, 0.07, 12)
    c.rotation.x = PI
    h.cyl(cr, 0.0066, 0.0066, 0.012, x.ivory, ux, 1.716, 0.07, 8)
    h.box(cr, 0.02, 0.02, 0.012, f.brass, ux, 1.55, 0.075)
  }
  for (const [ux, col] of [[-0.2, '#2c5b8a'], [0, '#2c5b8a'], [0.2, '#2c5b8a']] as [number, string][]) h.box(cr, 0.022, 0.022, 0.022, p.gloss(col), ux, 0.251, 0.03)
  // The scoring string over it: two rows of walnut beads on brass wires.
  for (const yy of [1.95, 2.03]) {
    tube(cr, [-0.45, yy, 0.05], [0.45, yy, 0.05], 0.002, f.brass, 4)
    for (let i = 0; i < 10; i++) h.bead(cr, 0.016, f.walnut, (i < 3 ? -0.42 + i * 0.034 : 0.12 + i * 0.034), yy, 0.05)
  }
  for (const s of [-1, 1]) h.span(cr, f.brass, s * 0.46 - 0.008, s * 0.46 + 0.008, 1.9, 2.08, 0, 0.06)
  info(a, cr, {
    title: 'Cue rack and scoring string', kind: 'Billiards · Accessories',
    body: 'Six two-piece maple cues with ebony butts and leather tips, standing in bronze cups, chalk on the rail, and a walnut-bead scoring string over them, as in the old billiard rooms.',
    specs: ['Cues 57", 18–21 oz', 'Chalk, bridge and triangle at the table'],
  }, 'cue_rack')

  info(a, { min: new Vector3(cx - OW, FL, cz - OL), max: new Vector3(cx + OW, FL + 0.86, cz + OL) }, {
    title: 'Billiards table', kind: 'Games · 8-ft pool table',
    body: 'An 8-ft slate-bed pool table in oiled walnut on six turned legs, its cloth a worsted blue-steel, its pockets bronze-rimmed with leather cups. Choose a game and break: the balls run, collide and drop as they would. Or lay the table-tennis top over it and play a rally.',
    specs: ['Playing surface 2.24 × 1.12 m', 'Three-piece 25 mm slate', 'Balls 57.2 mm, phenolic resin'],
    choices: { label: 'Game', options: ['8-ball · break', '9-ball · break', 'Rack the balls', 'Table tennis · play a rally', 'Back to billiards'] },
    action: {
      label: 'Play',
      run: (choice) => {
        const c = choice ?? '8-ball · break'
        if (c.startsWith('8-ball')) {
          strike('8')
          return 'Racked for 8-ball, the cue ball on the head spot — and the break.'
        }
        if (c.startsWith('9-ball')) {
          strike('9')
          return 'Nine balls in a diamond, the 1 at the apex, the 9 in the middle — and the break.'
        }
        if (c.startsWith('Table tennis')) {
          rally()
          return 'The conversion top is laid over the rails, net clipped on: a twelve-shot rally.'
        }
        tt.visible = false
        store.visible = true
        rack.visible = true
        mode = 'idle'
        rackUp('8')
        return c.startsWith('Back') ? 'The table-tennis top is back in its cabinet; the balls are racked for 8-ball.' : 'Racked for 8-ball, ready to break.'
      },
    },
  }, 'billiards')
  lamp(a, cx, FL + 1.55, cz, 4.2, 4.5, '#fff0d8')
}

/* ---------- air hockey ---------- */

function airHockey(a: L1, cx: number, cz: number) {
  const { h, f, p, x } = a
  const g = h.at(cx, cz, 0, a.fl)
  const LX = 0.92
  const WZ = 0.47
  const OX = 1.0
  const OZ = 0.55
  const TOP = 0.785
  h.span(g, p.black, -OX + 0.12, OX - 0.12, 0, 0.12, -OZ + 0.12, OZ - 0.12)
  h.span(g, p.lacquer, -OX + 0.01, OX - 0.01, 0.12, 0.74, -OZ + 0.01, OZ - 0.01)
  h.span(g, f.walnut, -OX, OX, 0.12, 0.16, -OZ, OZ)
  const deck = canvasMat(512, 256, (c, w, hh) => {
    c.fillStyle = '#f2f3f1'
    c.fillRect(0, 0, w, hh)
    c.fillStyle = 'rgba(40,44,50,.22)'
    for (let i = 6; i < w; i += 10) for (let j = 6; j < hh; j += 10) c.fillRect(i, j, 1.5, 1.5)
    c.strokeStyle = '#b8322a'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(w / 2, 0)
    c.lineTo(w / 2, hh)
    c.stroke()
    c.beginPath()
    c.arc(w / 2, hh / 2, hh * 0.18, 0, PI * 2)
    c.stroke()
    c.strokeStyle = '#24508c'
    c.lineWidth = 3
    for (const s of [0, 1]) {
      c.beginPath()
      c.arc(s ? w : 0, hh / 2, hh * 0.26, s ? PI / 2 : -PI / 2, s ? (3 * PI) / 2 : PI / 2)
      c.stroke()
      c.beginPath()
      c.moveTo(s ? w * 0.75 : w * 0.25, 0)
      c.lineTo(s ? w * 0.75 : w * 0.25, hh)
      c.stroke()
    }
  }, { roughness: 0.18, clearcoat: 0.6 })
  h.box(g, LX * 2, 0.02, WZ * 2, deck, 0, TOP - 0.01, 0)
  // The rails: brushed aluminium, open at the goals.
  for (const s of [-1, 1]) {
    h.span(g, p.aluminium, -OX, OX, 0.74, 0.825, s > 0 ? WZ : -OZ, s > 0 ? OZ : -WZ)
    for (const [z0, z1] of [[-WZ, -0.13], [0.13, WZ]]) h.span(g, p.aluminium, s > 0 ? LX : -OX, s > 0 ? OX : -LX, 0.74, 0.825, z0, z1)
    h.span(g, p.black, s > 0 ? LX : -OX + 0.02, s > 0 ? OX - 0.02 : -LX, 0.7, 0.79, -0.13, 0.13)
    h.span(g, p.rubberBlack, s > 0 ? LX - 0.004 : -LX, s > 0 ? LX : -LX + 0.004, TOP, 0.8, -WZ, -0.13)
    h.span(g, p.rubberBlack, s > 0 ? LX - 0.004 : -LX, s > 0 ? LX : -LX + 0.004, TOP, 0.8, 0.13, WZ)
    // The puck return under each goal.
    h.span(g, p.black, s * (OX + 0.005) - 0.005, s * (OX + 0.005) + 0.005, 0.5, 0.6, -0.12, 0.12)
  }
  h.box(g, 0.3, 0.035, 0.004, x.gilt, 0, 0.45, -OZ - 0.002)

  // Mallets and puck.
  const puck = mover('puck')
  g.add(puck)
  h.cyl(puck, 0.031, 0.031, 0.006, p.gloss('#c0392b'), 0, 0.003, 0, 20)
  const mallet = (col: string) => {
    const m = mover('mallet')
    g.add(m)
    const mat = p.gloss(col)
    h.cyl(m, 0.048, 0.05, 0.02, mat, 0, 0.01, 0, 24)
    h.cyl(m, 0.016, 0.02, 0.05, mat, 0, 0.045, 0, 14)
    h.sphere(m, 0.022, mat, 0, 0.075, 0)
    return m
  }
  const mA = mallet('#1f2e44')
  const mB = mallet('#7a1f1c')

  // The score: an LED panel on the room side.
  const score = [0, 0]
  let flash = ''
  const led = liveScreen(a, 256, 64, (c, w, hh) => {
    c.fillStyle = '#060606'
    c.fillRect(0, 0, w, hh)
    c.font = `700 ${hh * 0.62}px "SF Mono", Menlo, monospace`
    c.textAlign = 'center'
    c.fillStyle = '#ff5a3c'
    c.fillText(flash || `${score[0]}  :  ${score[1]}`, w / 2, hh * 0.74)
  }, 1.2)
  h.box(g, 0.42, 0.1, 0.006, led.mat, 0, 0.6, -OZ - 0.004)

  type S = { x: number; z: number; vx: number; vz: number }
  const pk: S = { x: 0, z: 0, vx: 0, vz: 0 }
  const ms = [{ x: -0.75, z: 0, side: -1, o: mA }, { x: 0.75, z: 0, side: 1, o: mB }]
  const put = () => {
    puck.position.set(pk.x, TOP, pk.z)
    for (const m of ms) m.o.position.set(m.x, TOP, m.z)
  }
  put()
  let time = 0
  let pause = 0
  let live = false
  let rand = seeded(5)
  const serve = () => {
    Object.assign(pk, { x: 0, z: (rand() - 0.5) * 0.3, vx: (rand() < 0.5 ? -1 : 1) * (0.9 + rand() * 0.4), vz: (rand() - 0.5) * 1.2 })
  }
  const motion: Motion = {
    tick(dt) {
      time += dt
      if (pause > 0) {
        pause -= dt
        if (pause <= 0) {
          flash = ''
          led.draw(0)
          if (time > 26 || Math.max(...score) >= 7) {
            live = false
            Object.assign(pk, { x: 0, z: 0, vx: 0, vz: 0 })
            put()
            return false
          }
          serve()
        }
        return true
      }
      const n = 6
      for (let s = 0; s < n; s++) {
        const hh = dt / n
        pk.x += pk.vx * hh
        pk.z += pk.vz * hh
        pk.vx *= 1 - hh * 0.08
        pk.vz *= 1 - hh * 0.08
        if (Math.abs(pk.z) > WZ - 0.031) ((pk.z = Math.sign(pk.z) * (WZ - 0.031)), (pk.vz = -pk.vz * 0.92))
        if (Math.abs(pk.x) > LX - 0.031) {
          if (Math.abs(pk.z) < 0.11) {
            score[pk.x > 0 ? 0 : 1]++
            flash = 'GOAL'
            led.draw(0)
            pause = 1.2
            pk.vx = pk.vz = 0
            pk.x = Math.sign(pk.x) * (LX + 0.05)
            put()
            return true
          }
          pk.x = Math.sign(pk.x) * (LX - 0.031)
          pk.vx = -pk.vx * 0.92
        }
        for (const m of ms) {
          // Each player guards the goal mouth and strikes when the puck is in their half.
          const own = Math.sign(pk.x) === m.side
          const tx = own && Math.abs(pk.x) < 0.85 ? pk.x - m.side * 0.07 : m.side * 0.78
          const tz = Math.max(-WZ + 0.05, Math.min(WZ - 0.05, pk.z * (own ? 1 : 0.5)))
          const v = 1.3 * hh
          m.x += Math.max(-v, Math.min(v, tx - m.x))
          m.z += Math.max(-v, Math.min(v, tz - m.z))
          m.x = m.side < 0 ? Math.min(-0.06, Math.max(-LX + 0.05, m.x)) : Math.max(0.06, Math.min(LX - 0.05, m.x))
          const dx = pk.x - m.x
          const dz = pk.z - m.z
          const d = Math.hypot(dx, dz)
          if (d < 0.079 && d > 0) {
            const nx = dx / d
            const nz = dz / d
            const dot = pk.vx * nx + pk.vz * nz
            if (dot < 0) ((pk.vx -= 2 * dot * nx), (pk.vz -= 2 * dot * nz))
            pk.vx += nx * 0.9
            pk.vz += nz * 0.9
            const sp = Math.hypot(pk.vx, pk.vz)
            if (sp > 2.6) ((pk.vx *= 2.6 / sp), (pk.vz *= 2.6 / sp))
            pk.x = m.x + nx * 0.08
            pk.z = m.z + nz * 0.08
          }
        }
      }
      put()
      return true
    },
  }
  const start = () => {
    if (!live) {
      score[0] = score[1] = 0
      time = 0
      rand = seeded(Math.floor(performance.now()))
    }
    live = true
    flash = ''
    led.draw(0)
    pause = 0
    serve()
    a.anim.run(motion)
  }
  const b = button(g, 'hockey_start', 'Start air hockey', start)
  b.position.set(0.8, 0.6, -OZ - 0.006)
  const k = h.cyl(b, 0.02, 0.02, 0.012, p.gloss('#c0392b'), 0, 0, 0, 16)
  k.rotation.x = PI / 2
  h.cyl(b, 0.027, 0.027, 0.006, p.satin, 0, 0, 0.004, 16).rotation.x = PI / 2
  info(a, { min: new Vector3(cx - OX, a.fl, cz - OZ), max: new Vector3(cx + OX, a.fl + 0.9, cz + OZ) }, {
    title: 'Air hockey table', kind: 'Games · Air hockey',
    body: 'A 7-ft air-powered hockey table: a lacquered cabinet on a walnut band, a perforated playfield on a cushion of air, brushed-aluminium rails, and an LED score panel. Press the red button on its side, or play from here: points to seven.',
    specs: ['Playfield 1.84 × 0.94 m', '1,600 W blower', 'Mallets 96 mm, pucks 62 mm'],
    action: { label: 'Play a game', run: () => (start(), 'Puck down — first to seven.') },
  }, 'air_hockey')
}

/* ---------- foosball ---------- */

function foosball(a: L1, cx: number, cz: number) {
  const { h, f, p } = a
  const g = h.at(cx, cz, 0, a.fl)
  const FX = 0.6
  const FZ = 0.34
  const OX = 0.72
  const OZ = 0.39
  const FIELD = 0.78
  const ROD = 0.865
  // The cabinet: walnut sides and ends, the goals let into the ends, on four square legs.
  for (const s of [-1, 1]) {
    h.span(g, f.walnut, -OX, OX, 0.6, 0.93, s > 0 ? FZ : -OZ, s > 0 ? OZ : -FZ)
    h.span(g, f.walnut, s > 0 ? FX : -OX, s > 0 ? OX : -FX, 0.6, 0.93, -FZ, FZ)
    h.span(g, p.black, s > 0 ? FX - 0.003 : -FX, s > 0 ? FX : -FX + 0.003, FIELD, FIELD + 0.075, -0.095, 0.095)
    h.span(g, f.brass, -0.2, 0.2, 0.928, 0.934, s * (OZ - 0.02) - 0.006, s * (OZ - 0.02) + 0.006)
    for (const sz of [-1, 1]) {
      bar(g, [s * (OX - 0.08), 0, sz * (OZ - 0.08)], [s * (OX - 0.08), 0.6, sz * (OZ - 0.08)], 0.075, f.walnut, 0.075)
      h.cyl(g, 0.03, 0.035, 0.03, f.bronze, s * (OX - 0.08), 0.015, sz * (OZ - 0.08), 12)
    }
    // The score counters on each end: brass beads on a rod.
    tube(g, [s * (OX - 0.03), 0.945, -0.15], [s * (OX - 0.03), 0.945, 0.15], 0.003, f.brass, 4)
    for (let i = 0; i < 5; i++) h.bead(g, 0.012, p.white, s * (OX - 0.03), 0.945, -0.14 + i * 0.028)
  }
  h.span(g, f.walnut, -OX + 0.02, OX - 0.02, 0.6, 0.62, -OZ + 0.02, OZ - 0.02)
  const pitch = canvasMat(512, 290, (c, w, hh) => {
    for (let i = 0; i < 10; i++) {
      c.fillStyle = i % 2 ? '#2f6b45' : '#2b6440'
      c.fillRect((i * w) / 10, 0, w / 10 + 1, hh)
    }
    c.strokeStyle = 'rgba(245,245,240,.9)'
    c.lineWidth = 3
    c.strokeRect(6, 6, w - 12, hh - 12)
    c.beginPath()
    c.moveTo(w / 2, 6)
    c.lineTo(w / 2, hh - 6)
    c.stroke()
    c.beginPath()
    c.arc(w / 2, hh / 2, hh * 0.16, 0, PI * 2)
    c.stroke()
    for (const s of [0, 1]) c.strokeRect(s ? w - 6 - w * 0.1 : 6, hh * 0.3, w * 0.1, hh * 0.4)
  }, { roughness: 0.85 })
  h.box(g, FX * 2, 0.01, FZ * 2, pitch, 0, FIELD - 0.005, 0)

  // The rods: eight, men on each, the handles on their team's side.
  const XS = [-0.525, -0.375, -0.225, -0.075, 0.075, 0.225, 0.375, 0.525]
  const TEAM = [0, 0, 1, 0, 1, 0, 1, 1]
  const MEN = [1, 2, 3, 5, 5, 3, 2, 1]
  const SPREAD: Record<number, number[]> = { 1: [0], 2: [-0.12, 0.12], 3: [-0.2, 0, 0.2], 5: [-0.24, -0.12, 0, 0.12, 0.24] }
  const RANGE: Record<number, number> = { 1: 0.1, 2: 0.14, 3: 0.1, 5: 0.06 }
  const kit = [p.gloss('#ece4d2'), p.gloss('#23272e')]
  const rods = XS.map((rx, i) => {
    const r = mover('foos_rod')
    r.position.set(rx, ROD, 0)
    g.add(r)
    const side = TEAM[i] ? -1 : 1
    tube(r, [0, 0, -0.62], [0, 0, 0.62], 0.008, p.satin, 10)
    tube(r, [0, 0, side * 0.62], [0, 0, side * 0.86], 0.008, p.satin, 10)
    const grip = h.cyl(r, 0.019, 0.019, 0.13, f.walnut, 0, 0, side * 0.82, 14)
    grip.rotation.x = PI / 2
    for (const sz of [-1, 1]) {
      const bump = h.cyl(r, 0.014, 0.014, 0.012, p.rubberBlack, 0, 0, sz * 0.31, 10)
      bump.rotation.x = PI / 2
    }
    for (const oz of SPREAD[MEN[i]]) {
      const m = kit[TEAM[i]]
      h.box(r, 0.03, 0.05, 0.022, m, 0, -0.012, oz)
      h.bead(r, 0.014, m, 0, 0.03, oz)
      h.box(r, 0.026, 0.046, 0.018, m, 0, -0.06, oz)
      h.box(r, 0.032, 0.008, 0.024, m, 0, -0.082, oz)
    }
    bake(r)
    return { r, x: rx, team: TEAM[i], men: SPREAD[MEN[i]], range: RANGE[MEN[i]], kick: -1 }
  })
  const ballG = mover('foos_ball')
  ballG.visible = false
  g.add(ballG)
  h.sphere(ballG, 0.017, p.white, 0, 0, 0)

  const goals = [0, 0]
  const bl = { x: 0, z: 0, vx: 0, vz: 0 }
  let time = 0
  let pause = 0
  let rand = seeded(9)
  const serve = () => {
    Object.assign(bl, { x: 0, z: -FZ + 0.04, vx: (rand() - 0.5) * 0.3, vz: 0.7 + rand() * 0.3 })
    ballG.visible = true
  }
  const motion: Motion = {
    tick(dt) {
      time += dt
      for (const rd of rods) {
        if (rd.kick >= 0) {
          rd.kick += dt
          const u = rd.kick / 0.24
          const dir = rd.team ? -1 : 1
          rd.r.rotation.z = dir * (u < 0.4 ? -0.7 * (u / 0.4) : u < 0.7 ? -0.7 + 1.9 * ((u - 0.4) / 0.3) : 1.2 * (1 - (u - 0.7) / 0.3))
          if (u >= 1) ((rd.kick = -1), (rd.r.rotation.z = 0))
        }
      }
      if (pause > 0) {
        pause -= dt
        if (pause <= 0) {
          if (time > 24 || Math.max(...goals) >= 5) {
            ballG.visible = false
            return rods.some((r) => r.kick >= 0)
          }
          serve()
        }
        return true
      }
      const n = 5
      for (let s = 0; s < n; s++) {
        const hh = dt / n
        bl.x += bl.vx * hh
        bl.z += bl.vz * hh
        bl.vx *= 1 - hh * 0.25
        bl.vz *= 1 - hh * 0.25
        if (Math.abs(bl.z) > FZ - 0.017) ((bl.z = Math.sign(bl.z) * (FZ - 0.017)), (bl.vz = -bl.vz * 0.8))
        if (Math.abs(bl.x) > FX - 0.017) {
          if (Math.abs(bl.z) < 0.085) {
            goals[bl.x > 0 ? 0 : 1]++
            ballG.visible = false
            pause = 1.0
            return true
          }
          bl.x = Math.sign(bl.x) * (FX - 0.017)
          bl.vx = -bl.vx * 0.8
        }
        for (const rd of rods) {
          // Each rod slides to put its nearest man on the ball, and kicks it on when it arrives.
          const near = rd.men.reduce((b, o) => (Math.abs(bl.z - o) < Math.abs(bl.z - b) ? o : b))
          const want = Math.max(-rd.range, Math.min(rd.range, bl.z - near))
          rd.r.position.z += Math.max(-hh * 1.2, Math.min(hh * 1.2, want - rd.r.position.z))
          const dir = rd.team ? -1 : 1
          const aligned = Math.abs(bl.z - (near + rd.r.position.z)) < 0.03
          if (Math.abs(bl.x - rd.x) < 0.025 && aligned && bl.vx * dir < 0.35 && rd.kick < 0 && rand() < 0.55) {
            rd.kick = 0
            bl.vx = dir * (0.9 + rand() * 1.1)
            bl.vz += (rand() - 0.5) * 0.9
            bl.x = rd.x + dir * 0.03
          }
        }
      }
      ballG.position.set(bl.x, FIELD + 0.017, bl.z)
      ballG.rotation.z -= (bl.vx * dt) / 0.017
      ballG.rotation.x += (bl.vz * dt) / 0.017
      if (time > 30) {
        ballG.visible = false
        return false
      }
      return true
    },
  }
  const start = () => {
    goals[0] = goals[1] = 0
    time = 0
    pause = 0
    rand = seeded(Math.floor(performance.now()))
    serve()
    a.anim.run(motion)
  }
  info(a, { min: new Vector3(cx - OX, a.fl, cz - OZ - 0.3), max: new Vector3(cx + OX, a.fl + 1.0, cz + OZ + 0.3) }, {
    title: 'Foosball table', kind: 'Games · Table football',
    body: 'A tournament table football in solid walnut: telescopic chrome rods (so they never reach the player on the other side), weighted ivory and charcoal men, a felt pitch and brass score beads. Drop the ball and play to five.',
    specs: ['Pitch 1.20 × 0.68 m', '8 rods, 22 men', 'Cork balls, 35 mm'],
    action: { label: 'Kick off', run: () => (start(), 'Ball in from the side — first to five.') },
  }, 'foosball')
}

/* ---------- the arcade cabinets ---------- */

let tokens = 1
function arcade(a: L1, x: number, z: number, ry: number, kinds: GameKind[], n: number) {
  const { h, f, p } = a
  const g = h.at(x, z, ry, a.fl)
  const W = 0.7
  // Walnut sides in three pieces (the cabinet's profile), lacquer between.
  for (const s of [-1, 1]) {
    const sx0 = s * (W / 2) - (s > 0 ? 0.025 : 0)
    const sx1 = sx0 + 0.025
    h.span(g, f.walnut, sx0, sx1, 0, 0.92, -0.42, 0.22)
    h.span(g, f.walnut, sx0, sx1, 0.92, 1.04, -0.42, 0.42)
    h.span(g, f.walnut, sx0, sx1, 1.04, 1.88, -0.42, 0.1)
    h.span(g, f.walnut, sx0, sx1, 1.62, 1.88, 0.1, 0.22)
  }
  const ix = W / 2 - 0.025
  h.span(g, p.lacquer, -ix, ix, 0, 1.86, -0.42, -0.4)
  h.span(g, p.lacquer, -ix, ix, 0.0, 0.92, 0.2, 0.22)
  h.span(g, p.lacquer, -ix, ix, 1.86, 1.88, -0.42, 0.22)
  h.span(g, p.black, -ix, ix, 0, 0.06, 0.12, 0.22)
  // The coin door.
  h.span(g, p.aluminium, -0.15, 0.15, 0.42, 0.74, 0.22, 0.226)
  for (const s of [-1, 1]) {
    h.span(g, a.x.indicatorRed, s * 0.07 - 0.018, s * 0.07 + 0.018, 0.64, 0.68, 0.226, 0.229)
    h.span(g, p.black, s * 0.07 - 0.004, s * 0.07 + 0.004, 0.645, 0.675, 0.229, 0.231)
  }
  // The control panel, sloping to the player.
  const cp = new Group()
  cp.position.set(0, 0.985, 0.29)
  cp.rotation.x = 0.2
  g.add(cp)
  const panelArt = canvasMat(256, 96, (c, w, hh) => {
    c.fillStyle = '#121114'
    c.fillRect(0, 0, w, hh)
    c.strokeStyle = 'rgba(214,181,122,.7)'
    c.lineWidth = 2
    c.strokeRect(5, 5, w - 10, hh - 10)
  }, { roughness: 0.35 })
  h.box(cp, W - 0.05, 0.04, 0.26, panelArt, 0, 0, 0)
  h.cyl(cp, 0.03, 0.03, 0.003, p.black, -0.17, 0.021, 0.02, 16)
  h.cyl(cp, 0.006, 0.006, 0.07, p.satin, -0.17, 0.055, 0.02, 8)
  h.sphere(cp, 0.019, p.gloss('#b3261e'), -0.17, 0.095, 0.02)
  const btn = ['#b3261e', '#e2b13c', '#2c5b8a', '#b3261e', '#e2b13c', '#2c5b8a']
  btn.forEach((col, i) => {
    const bx = -0.02 + (i % 3) * 0.055
    const bz = i < 3 ? -0.02 : 0.04
    h.cyl(cp, 0.019, 0.019, 0.006, p.black, bx, 0.022, bz, 16)
    h.cyl(cp, 0.014, 0.014, 0.012, p.gloss(col), bx, 0.028, bz, 16)
  })
  // The screen, tilted back in its bezel; the marquee over it.
  const sc = new Group()
  sc.position.set(0, 1.33, 0.03)
  sc.rotation.x = -0.2
  g.add(sc)
  h.box(sc, W - 0.05, 0.58, 0.03, p.black, 0, 0, 0)
  let kind = kinds[0]
  let mode: 'attract' | 'play' | 'over' = 'attract'
  let game: Game | null = null
  let on = true
  const screen = liveScreen(a, 320, 240, (c, w, hh) => {
    if (mode === 'attract' || !game) attract(c, w, hh, kind)
    else {
      game.draw(c, w, hh)
      if (mode === 'over') gameOver(c, w, hh, game)
    }
  }, 0.95)
  const face = h.box(sc, 0.48, 0.36, 0.004, screen.mat, 0, 0.02, 0.016)
  const marq = liveScreen(a, 512, 128, (c, w, hh) => {
    const gr = c.createLinearGradient(0, 0, w, 0)
    gr.addColorStop(0, '#1b0f2e')
    gr.addColorStop(0.5, '#3a1b3e')
    gr.addColorStop(1, '#1b0f2e')
    c.fillStyle = gr
    c.fillRect(0, 0, w, hh)
    c.fillStyle = '#ffd38a'
    c.textAlign = 'center'
    c.font = `800 ${hh * 0.46}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    c.fillText(GAME_TITLES[kind], w / 2, hh * 0.64)
    c.fillStyle = 'rgba(255,211,138,.6)'
    c.font = `600 ${hh * 0.14}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    c.fillText(`TERRANOVA ARCADE · No. ${n}`, w / 2, hh * 0.88)
  }, 1.1)
  const marquee = h.box(g, W - 0.05, 0.2, 0.012, marq.mat, 0, 1.74, 0.21)
  h.box(g, W - 0.05, 0.05, 0.01, a.x.speakerGrille, 0, 1.61, 0.12)

  let acc = 0
  let time = 0
  const motion: Motion = {
    tick(dt) {
      if (!on || mode === 'attract' || !game) return false
      time += dt
      if (mode === 'play') {
        game.step(dt)
        acc += dt
        if (acc > 1 / 30) {
          acc = 0
          screen.draw(time)
        }
        if (time > 30) {
          mode = 'over'
          screen.draw(time)
        }
        return true
      }
      if (time > 34) {
        mode = 'attract'
        game = null
        screen.draw(0)
        return false
      }
      return true
    },
  }
  const power = toggle(g, `arcade_power_${n}`, 'Cabinet power', true, () => {})
  power.position.set(W / 2 + 0.003, 0.18, -0.3)
  h.box(power, 0.006, 0.03, 0.018, p.black, 0, 0, 0).userData.front = true
  const setOn = (v: boolean) => {
    on = v
    face.material = v ? screen.mat : screen.off
    marquee.material = v ? marq.mat : p.black
    if (!v) ((mode = 'attract'), (game = null))
    screen.draw(0)
  }
  power.userData.toggle = setOn
  const start = (k?: GameKind) => {
    if (k && k !== kind) {
      kind = k
      marq.draw(0)
    }
    if (!on) {
      power.userData.on = true
      setOn(true)
    }
    game = makeGame(kind, tokens++ * 13)
    mode = 'play'
    time = 0
    acc = 1
    a.anim.run(motion)
  }
  const st = button(cp, `arcade_start_${n}`, 'Start', () => start())
  st.position.set(0.22, 0.028, -0.085)
  h.cyl(st, 0.012, 0.012, 0.012, p.white, 0, 0, 0, 14)
  info(a, g, {
    title: `Arcade cabinet No. ${n}`, kind: 'Games · Arcade',
    body: 'A full-size upright arcade cabinet built in walnut and black lacquer, with a 19" screen, an eight-way stick, six buttons and free play. Pick a game and play, or press its start button.',
    specs: kinds.map((k) => `${GAME_TITLES[k]}`),
    choices: { label: 'Game', options: kinds.map((k) => GAME_TITLES[k]) },
    action: {
      label: 'Play',
      run: (choice) => {
        const k = kinds.find((q) => GAME_TITLES[q] === choice) ?? kind
        start(k)
        return `${GAME_TITLES[k]} — free play, thirty seconds of it.`
      },
    },
  }, `arcade_${n}`)
}

/* ---------- the console lounge ---------- */

function lounge(a: L1) {
  const { h, f, p, g } = a
  const FL = a.fl
  const L = GAMES.lounge
  const zs = GAMES.z0 + WT / 2
  // The screen: 75", on the yoga studio's wall.
  const kinds: GameKind[] = ['football', 'kart', 'comet']
  let pick = 0
  let mode: 'home' | 'play' | 'over' = 'home'
  let game: Game | null = null
  const tv = liveScreen(a, 640, 360, (c, w, hh) => {
    if (mode === 'home' || !game) home(c, w, hh, pick)
    else {
      game.draw(c, w, hh)
      if (mode === 'over') gameOver(c, w, hh, game)
    }
  }, 0.9)
  const set = toggle(g, 'games_tv', 'Games console', false, () => {})
  h.box(set, 1.68, 0.96, 0.035, p.black, L.x, FL + 1.32, zs + 0.035)
  const face = h.box(set, 1.64, 0.92, 0.004, tv.off, L.x, FL + 1.32, zs + 0.054)
  face.userData.front = true
  let time = 0
  let acc = 0
  let on = false
  const motion: Motion = {
    tick(dt) {
      if (!on || !game || mode === 'home') return false
      time += dt
      if (mode === 'play') {
        game.step(dt)
        acc += dt
        if (acc > 1 / 30) ((acc = 0), tv.draw(time))
        if (time > 35) ((mode = 'over'), tv.draw(time))
        return true
      }
      if (time > 39) {
        mode = 'home'
        game = null
        tv.draw(0)
        return false
      }
      return true
    },
  }
  set.userData.toggle = (v: boolean) => {
    on = v
    face.material = v ? tv.mat : tv.off
    if (!v) ((mode = 'home'), (game = null))
    tv.draw(0)
  }
  // The media console under it: walnut, two drawers of controllers, the console in the middle.
  const c0 = L.x - 1.0
  const c1 = L.x + 1.0
  h.span(g, p.black, c0 + 0.08, c1 - 0.08, FL, FL + 0.1, zs, zs + 0.38)
  h.span(g, f.walnut, c0, c1, FL + 0.1, FL + 0.5, zs, zs + 0.03)
  h.span(g, f.walnut, c0, c1, FL + 0.47, FL + 0.5, zs, zs + 0.44)
  h.span(g, f.walnut, c0, c1, FL + 0.1, FL + 0.13, zs, zs + 0.44)
  for (const sx of [c0, L.x - 0.36, L.x + 0.34, c1 - 0.02]) h.span(g, f.walnut, sx, sx + 0.02, FL + 0.13, FL + 0.47, zs, zs + 0.44)
  const pad = (p_: Object3D, px: number, py: number, pz: number, ry = 0) => {
    const q_ = new Group()
    q_.position.set(px, py, pz)
    q_.rotation.y = ry
    p_.add(q_)
    h.soft(q_, 0.15, 0.03, 0.06, 0.012, p.plastic, 0, 0.015, 0)
    for (const s of [-1, 1]) {
      const grip = h.soft(q_, 0.045, 0.028, 0.08, 0.012, p.plastic, s * 0.06, 0.012, 0.035)
      grip.rotation.y = s * 0.3
      h.cyl(q_, 0.011, 0.011, 0.008, p.black, s * 0.03, 0.034, -0.008, 10)
    }
    return q_
  }
  for (const [i, dx] of [[0, c0 + 0.32], [1, c1 - 0.32]] as [number, number][]) {
    const d = drawer(a, g, `games_console_${i}`, 'Controllers', [dx, FL + 0.3, zs + 0.225], [0.62, 0.32, 0.42], f.walnut, [0, 1], 0.3, p.feltSlate)
    pad(d, -0.12, -0.13, -0.02, 0.1)
    pad(d, 0.12, -0.13, 0.0, -0.08)
    h.box(d, 0.12, 0.012, 0.012, f.bronze, 0, 0.06, 0.225)
  }
  h.span(g, p.white, L.x - 0.17, L.x + 0.17, FL + 0.13, FL + 0.215, zs + 0.08, zs + 0.38)
  h.span(g, p.black, L.x - 0.17, L.x + 0.17, FL + 0.215, FL + 0.235, zs + 0.08, zs + 0.38)
  h.span(g, a.x.indicator, L.x - 0.1, L.x + 0.1, FL + 0.2, FL + 0.203, zs + 0.38, zs + 0.382)
  h.span(g, p.black, L.x - 0.55, L.x + 0.55, FL + 0.5, FL + 0.57, zs + 0.18, zs + 0.28)
  h.span(g, a.x.speakerGrille, L.x - 0.54, L.x + 0.54, FL + 0.505, FL + 0.565, zs + 0.28, zs + 0.282)
  info(a, { min: new Vector3(L.x - 1.0, FL, zs), max: new Vector3(L.x + 1.0, FL + 1.85, zs + 0.45) }, {
    title: 'Console gaming', kind: 'Games · 75" screen and console',
    body: 'A 75" 4K screen over a walnut media console: the console in its open bay, four controllers in the drawers, a soundbar under the screen. Switch it on from the screen, or choose a game here and play.',
    specs: ['75" 4K HDR, 120 Hz', 'Four wireless controllers', 'Dolby Atmos soundbar'],
    choices: { label: 'Game', options: kinds.map((k) => GAME_TITLES[k]) },
    action: {
      label: 'Play',
      run: (choice) => {
        const k = kinds.find((q) => GAME_TITLES[q] === choice) ?? kinds[0]
        pick = kinds.indexOf(k)
        if (!on) {
          set.userData.on = true
          ;(set.userData.toggle as (v: boolean) => void)(true)
        }
        game = makeGame(k, tokens++ * 7)
        mode = 'play'
        time = 0
        acc = 1
        a.anim.run(motion)
        return `${GAME_TITLES[k]} is loading on the big screen.`
      },
    },
  }, 'console')

  // The rug, the sofa facing the screen, an armchair, the coffee table, a reading lamp.
  h.span(g, p.carpetWarm, 5.85, 9.3, FL, FL + 0.008, -5.3, -2.65)
  h.span(g, f.bronze, 5.9, 9.25, FL + 0.008, FL + 0.009, -5.25, -5.23)
  const so = h.at(L.x, L.z, 0, FL)
  for (const sx of [-1.05, 1.05]) for (const sz of [-0.38, 0.38]) h.cyl(so, 0.022, 0.018, 0.08, f.bronze, sx, 0.04, sz, 10)
  h.soft(so, 2.3, 0.2, 0.95, 0.04, p.cognac, 0, 0.18, 0)
  for (let i = -1; i <= 1; i++) {
    h.soft(so, 0.7, 0.16, 0.7, 0.06, p.cognac, i * 0.71, 0.36, -0.1)
    const back = h.soft(so, 0.7, 0.44, 0.18, 0.07, p.cognac, i * 0.71, 0.62, 0.27)
    back.rotation.x = 0.12
  }
  h.soft(so, 2.3, 0.56, 0.16, 0.05, p.cognac, 0, 0.52, 0.4)
  for (const s of [-1, 1]) h.soft(so, 0.16, 0.36, 0.95, 0.06, p.cognac, s * 1.07, 0.44, 0)
  h.soft(so, 0.42, 0.4, 0.13, 0.06, f.silkBronze, -0.82, 0.62, 0.17).rotation.z = 0.15
  h.soft(so, 0.4, 0.38, 0.12, 0.06, f.boucle, 0.85, 0.6, 0.18).rotation.z = -0.12
  h.soft(so, 0.34, 0.04, 0.6, 0.02, f.linen, 1.07, 0.64, 0.05)
  info(a, so, { title: 'Lounge sofa', kind: 'Games · Console lounge', body: 'A three-seat sofa in cognac aniline leather, deep enough to sit back in for a long game, facing the 75" screen.', specs: ['2.3 m, three seats', 'Aniline leather, feather-wrapped cushions'] }, 'sofa')
  const ac = h.at(9.2, -4.25, -0.75, FL)
  h.soft(ac, 0.8, 0.2, 0.82, 0.05, p.oxblood, 0, 0.2, 0)
  h.soft(ac, 0.6, 0.14, 0.62, 0.05, p.oxblood, 0, 0.36, -0.05)
  h.soft(ac, 0.8, 0.5, 0.16, 0.06, p.oxblood, 0, 0.55, 0.33)
  for (const s of [-1, 1]) h.soft(ac, 0.14, 0.3, 0.82, 0.05, p.oxblood, s * 0.33, 0.44, 0)
  for (const s of [-1, 1]) for (const t of [-1, 1]) h.cyl(ac, 0.018, 0.015, 0.1, f.bronze, s * 0.32, 0.05, t * 0.32, 8)
  // The coffee table: walnut on a bronze frame, with two controllers and a bowl.
  const ct = h.at(L.x, -4.5, 0, FL)
  h.span(ct, f.walnut, -0.6, 0.6, 0.36, 0.4, -0.26, 0.26)
  for (const s of [-1, 1]) {
    h.span(ct, f.bronze, s * 0.56 - 0.012, s * 0.56 + 0.012, 0, 0.36, -0.22, 0.22)
    h.span(ct, f.bronze, s * 0.56 - 0.012, s * 0.56 + 0.012, 0, 0.02, -0.24, 0.24)
  }
  h.span(ct, f.bronze, -0.56, 0.56, 0.1, 0.112, -0.2, 0.2)
  pad(ct, -0.3, 0.4, 0.05, 0.4)
  pad(ct, -0.1, 0.4, -0.08, -0.2)
  h.bowl(ct, 0.32, 0.0, 0.4, 0.13)
  h.books(ct, 0.0, 0.0, 0.112, 2)
  // A floor lamp by the sofa's end.
  const fl = h.at(5.9, -2.95, 0, FL)
  h.cyl(fl, 0.15, 0.16, 0.02, f.bronze, 0, 0.01, 0, 24)
  h.cyl(fl, 0.011, 0.011, 1.45, f.bronze, 0, 0.74, 0, 8)
  h.cyl(fl, 0.17, 0.21, 0.28, f.linen, 0, 1.5, 0, 28)
  h.cyl(fl, 0.15, 0.15, 0.005, a.lit.lamp, 0, 1.37, 0, 24)
  lamp(a, 5.9, FL + 1.45, -2.95, 1.6, 3.2, '#ffd9a8')
}

/* ---------- the games table and the board-game shelves ---------- */

function chessSet(a: L1, p_: Object3D, y: number) {
  const { h, p } = a
  const sq = 0.0525
  const ivory = p.gloss('#ece2cc')
  const ebony = p.gloss('#21160f')
  const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
  const piece = (kind: string, mat: Material, px: number, pz: number, face: number) => {
    h.cyl(p_, 0.016, 0.019, 0.008, mat, px, y + 0.004, pz, 14)
    const tall = { P: 0.028, R: 0.036, N: 0.04, B: 0.046, Q: 0.054, K: 0.06 }[kind] ?? 0.03
    h.cyl(p_, kind === 'P' ? 0.007 : 0.009, 0.013, tall, mat, px, y + 0.008 + tall / 2, pz, 12)
    const top = y + 0.008 + tall
    if (kind === 'P') h.bead(p_, 0.011, mat, px, top + 0.006, pz)
    else if (kind === 'R') h.cyl(p_, 0.013, 0.012, 0.014, mat, px, top + 0.007, pz, 12)
    else if (kind === 'N') {
      const head = h.box(p_, 0.014, 0.028, 0.026, mat, px, top + 0.01, pz + face * 0.004)
      head.rotation.x = face * 0.45
    } else if (kind === 'B') h.bead(p_, 0.01, mat, px, top + 0.008, pz)
    else {
      h.cyl(p_, 0.013, 0.01, 0.01, mat, px, top + 0.005, pz, 12)
      h.bead(p_, kind === 'K' ? 0.006 : 0.007, mat, px, top + 0.014, pz)
      if (kind === 'K') h.box(p_, 0.004, 0.016, 0.004, mat, px, top + 0.024, pz)
    }
  }
  for (let i = 0; i < 8; i++) {
    const px = (i - 3.5) * sq
    piece(back[i], ivory, px, 3.5 * sq, -1)
    piece('P', ivory, px, 2.5 * sq, -1)
    piece(back[i], ebony, px, -3.5 * sq, 1)
    piece('P', ebony, px, -2.5 * sq, 1)
  }
}

function gamesTable(a: L1) {
  const { h, f, p, x, g } = a
  const FL = a.fl
  const T = GAMES.boardTable
  const t = h.at(T.x, T.z, 0, FL)
  // A square walnut games table with a chessboard let into its top, on a bronze pedestal.
  const board = canvasMat(256, 256, (c, w, hh) => {
    c.fillStyle = '#3a2416'
    c.fillRect(0, 0, w, hh)
    const s = (w - 24) / 8
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? '#4a2c1a' : '#d8c39c'
      c.fillRect(12 + i * s, 12 + j * s, s, s)
    }
  }, { roughness: 0.3, clearcoat: 0.5 })
  h.span(t, f.walnut, -0.43, 0.43, 0.71, 0.745, -0.43, 0.43)
  h.box(t, 0.445, 0.002, 0.445, board, 0, 0.746, 0)
  h.span(t, f.walnut, -0.4, 0.4, 0.62, 0.71, -0.4, 0.4)
  h.cyl(t, 0.06, 0.07, 0.6, f.bronze, 0, 0.32, 0, 16)
  h.cyl(t, 0.26, 0.28, 0.025, f.bronze, 0, 0.0125, 0, 28)
  // The sets: chess laid out; backgammon and cards in the drawer of choices, put out when picked.
  const chess = mover('chess')
  t.add(chess)
  chessSet(a, chess, 0.747)
  bake(chess)
  const bg = mover('backgammon')
  bg.visible = false
  t.add(bg)
  const bgBoard = canvasMat(512, 256, (c, w, hh) => {
    c.fillStyle = '#2c3f33'
    c.fillRect(0, 0, w, hh)
    c.fillStyle = '#5a3a22'
    c.fillRect(w / 2 - 8, 0, 16, hh)
    for (let i = 0; i < 12; i++) {
      const half = i < 6 ? 0 : 1
      const px = 16 + (i % 6) * ((w / 2 - 32) / 6) + half * (w / 2)
      const pw = (w / 2 - 32) / 6
      for (const top of [true, false]) {
        c.fillStyle = (i + (top ? 0 : 1)) % 2 ? '#c9a46a' : '#7a2f25'
        c.beginPath()
        c.moveTo(px, top ? 6 : hh - 6)
        c.lineTo(px + pw / 2, top ? hh * 0.42 : hh * 0.58)
        c.lineTo(px + pw, top ? 6 : hh - 6)
        c.fill()
      }
    }
  }, { roughness: 0.6 })
  h.span(bg, f.walnut, -0.3, 0.3, 0.745, 0.765, -0.17, 0.17)
  h.box(bg, 0.57, 0.002, 0.31, bgBoard, 0, 0.766, 0)
  const r = seeded(4)
  for (let i = 0; i < 30; i++) {
    const side = i < 15 ? -1 : 1
    const col = Math.floor(r() * 6)
    h.cyl(bg, 0.016, 0.016, 0.007, i < 15 ? p.gloss('#efe6d0') : p.gloss('#3a1e16'), side * (0.04 + col * 0.042), 0.77 + (i % 3) * 0.007, (i % 2 ? 1 : -1) * (0.13 - (i % 3) * 0.032), 14)
  }
  for (const dx of [0.08, 0.11]) h.box(bg, 0.014, 0.014, 0.014, p.white, dx, 0.773, 0.0)
  bake(bg)
  const cards = mover('cards')
  cards.visible = false
  t.add(cards)
  for (let i = 0; i < 4; i++) {
    const hand = new Group()
    hand.position.set(Math.sin((i * PI) / 2) * 0.26, 0.748, Math.cos((i * PI) / 2) * 0.26)
    hand.rotation.y = (i * PI) / 2
    cards.add(hand)
    for (let k = 0; k < 7; k++) {
      const cd = h.box(hand, 0.063, 0.0006, 0.088, i % 2 ? p.white : x.paper, (k - 3) * 0.012, k * 0.0007, 0, )
      cd.rotation.y = (k - 3) * 0.12
    }
  }
  h.box(cards, 0.065, 0.02, 0.09, p.gloss('#7a2f25'), 0, 0.758, 0)
  for (let i = 0; i < 6; i++) h.box(cards, 0.02, 0.006, 0.04, p.white, -0.1 + i * 0.03, 0.75, 0.08)
  bake(cards)
  // Four low club chairs round it, set back so they can be drawn in.
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as [number, number][]) {
    const c = h.at(T.x + dx * 0.74, T.z + dz * 0.74, Math.atan2(dx, dz), FL)
    h.soft(c, 0.46, 0.1, 0.44, 0.04, x.velvet, 0, 0.45, -0.01)
    h.soft(c, 0.48, 0.36, 0.07, 0.035, x.velvet, 0, 0.68, 0.2).rotation.x = 0.1
    h.span(c, f.walnut, -0.23, 0.23, 0.36, 0.4, -0.22, 0.22)
    for (const s of [-1, 1]) for (const tz of [-1, 1]) h.cyl(c, 0.016, 0.012, 0.36, f.walnut, s * 0.2, 0.18, tz * 0.19, 8)
    for (const s of [-1, 1]) h.span(c, f.walnut, s * 0.23 - 0.015, s * 0.23 + 0.015, 0.4, 0.6, -0.18, 0.22)
  }
  const sets: Record<string, Group> = { Chess: chess, Backgammon: bg, 'Cards & dominoes': cards }
  info(a, { min: new Vector3(T.x - 0.45, FL, T.z - 0.45), max: new Vector3(T.x + 0.45, FL + 0.8, T.z + 0.45) }, {
    title: 'Games table', kind: 'Games · Board games',
    body: 'A walnut games table with a chessboard let into its top, set for chess with a weighted boxwood-and-ebony set. Pick another game and it is laid out instead; the rest are on the shelves by the door.',
    specs: ['Board 45 cm, squares 52 mm', 'Staunton pattern, 3" king'],
    choices: { label: 'Game', options: Object.keys(sets) },
    action: {
      label: 'Set the table',
      run: (choice) => {
        const k = choice && sets[choice] ? choice : 'Chess'
        for (const [n, s] of Object.entries(sets)) s.visible = n === k
        return `${k} is laid out on the games table.`
      },
    },
  }, 'games_table')

  // The board games on walnut shelves by the door, a cupboard under them.
  const xi = GAMES.x0 + WT / 2
  const z0 = 1.05
  const z1 = 2.85
  const D = 0.36
  for (const zz of [z0, (z0 + z1) / 2 - 0.0125, z1 - 0.025]) h.span(g, f.walnut, xi, xi + D, FL, FL + 2.1, zz, zz + 0.025)
  h.span(g, f.walnut, xi, xi + 0.015, FL, FL + 2.1, z0, z1)
  for (const yy of [0, 0.86, 1.28, 1.7, 2.08]) h.span(g, f.walnut, xi, xi + D, FL + yy, FL + yy + 0.025, z0, z1)
  const bays: [number, number][] = [[z0 + 0.025, (z0 + z1) / 2 - 0.0125], [(z0 + z1) / 2 + 0.0125, z1 - 0.025]]
  bays.forEach(([b0, b1], i) =>
    cabinetDoor(a, g, `games_cupboard_${i}`, 'Games cupboard', [xi + D + 0.012, FL + 0.03, i ? b1 : b0], [0, i ? -1 : 1], [1, 0], b1 - b0 - 0.004, 0.82, f.walnut),
  )
  const COLS = ['#6b2a24', '#22384f', '#2f4a39', '#e4dccb', '#1d1d1f', '#9a6a3e', '#7c6a4c', '#3e2f4a']
  const boxMats = COLS.map((c) => new MeshStandardMaterial({ color: c, roughness: 0.55 }))
  const rr = seeded(11)
  for (const yy of [0.885, 1.305, 1.725])
    for (const [b0, b1] of bays) {
      let zz = b0 + 0.02
      // Boxes stand on their long edges, a stack lies flat at the end of each run.
      while (zz < b1 - 0.22) {
        const t_ = 0.05 + rr() * 0.05
        const ht = 0.26 + rr() * 0.1
        h.span(g, boxMats[Math.floor(rr() * COLS.length)], xi + 0.03, xi + 0.03 + 0.28 + rr() * 0.03, FL + yy + 0.025, FL + yy + 0.025 + ht, zz, zz + t_)
        h.span(g, x.gilt, xi + 0.31, xi + 0.315, FL + yy + 0.1, FL + yy + 0.12, zz + 0.01, zz + t_ - 0.01)
        zz += t_ + 0.004
      }
      let yy2 = FL + yy + 0.025
      for (let k = 0; k < 3; k++) {
        const t_ = 0.05 + rr() * 0.04
        h.span(g, boxMats[Math.floor(rr() * COLS.length)], xi + 0.04, xi + 0.33, yy2, yy2 + t_, b1 - 0.2, b1 - 0.02)
        yy2 += t_
      }
    }
  h.orchid(g, xi + 0.18, (z0 + z1) / 2 + 0.3, FL + 2.105, 0.7)
  info(a, { min: new Vector3(xi, FL, z0), max: new Vector3(xi + D + 0.03, FL + 2.1, z1) }, {
    title: 'Board-game library', kind: 'Games · Library',
    body: 'Classic and modern board games, puzzles and card games on walnut shelves, more in the cupboards under them (open the doors): a staff member will set up any of them at the games table.',
    specs: ['About 40 games', 'Chess, backgammon, dominoes, cards, strategy games, puzzles'],
  }, 'library')
}

/* ---------- the room ---------- */

export function buildGames(a: L1) {
  const { h, f, p, g, x } = a
  const R = GAMES
  const FL = a.fl
  const C = R.ceiling
  const xi = R.x0 + WT / 2
  const zs = R.z0 + WT / 2
  const zn = R.z1 - WT / 2
  const xg = R.x1 - 0.1

  floor(a, p.carpetClub, R)
  wallZ(a, f.plaster, R.x0, R.z0, R.z1, [[R.door.z0, R.door.z1, 2.45]])
  wallX(a, f.plaster, R.z0, R.x0, R.x1)
  wallX(a, f.plaster, R.z1, R.x0, R.x1)
  glazing(a, 'z', R.x1 - 0.02, R.z0 + 0.08, R.z1 - 0.08, -1, C, f.bronze)
  clubWall(a, 'z', xi, zs, R.door.z0 - 0.12, 1, C)
  clubWall(a, 'z', xi, R.door.z1 + 0.12, zn, 1, C)
  clubWall(a, 'x', zs, xi, xg, 1, C)
  clubWall(a, 'x', zn, xi, xg, -1, C)
  // Heavy drapes stacked at the ends of the glass.
  h.drapeZ(g, R.x1 - 0.2, zs + 0.02, zs + 0.62, FL + 0.01, FL + C - 0.08, 5, 0.05, f.drape)
  h.drapeZ(g, R.x1 - 0.2, zn - 0.62, zn - 0.02, FL + 0.01, FL + C - 0.08, 5, 0.05, f.drape)
  h.span(g, f.bronze, R.x1 - 0.24, R.x1 - 0.18, FL + C - 0.08, FL + C - 0.05, zs + 0.02, zn - 0.02)

  /* --- the door: a pair of glass leaves in bronze, opening into the corridor --- */
  doublePair(a, g, { name: 'games', label: 'Games room', hinge: [R.x0, R.door.z0], dir: [0, 1], swing: [-1, 0], width: R.door.z1 - R.door.z0, height: 2.44, y: FL, leaf: a.x.glassPartition, handle: f.bronze, t: 0.02 })
  for (const zz of [R.door.z0, R.door.z1]) h.span(g, f.bronze, R.x0 - WT / 2 - 0.02, R.x0 + WT / 2 + 0.02, FL, FL + 2.5, zz - (zz === R.door.z0 ? 0.05 : 0), zz + (zz === R.door.z1 ? 0.05 : 0))
  h.span(g, f.bronze, R.x0 - WT / 2 - 0.02, R.x0 + WT / 2 + 0.02, FL + 2.44, FL + 2.5, R.door.z0, R.door.z1)
  h.box(g, 0.006, 0.12, 0.5, x.plate('GAMES ROOM', 'Billiards · Arcade · Lounge'), R.x0 - WT / 2 - 0.006, FL + 1.62, R.door.z0 - 0.45)
  lightSwitch(a, xi + 0.03, R.door.z1 + 0.22, FL + 1.2, 1, 0, 'Games room lights')

  /* --- the ceiling: plaster at 3.2 m, a walnut-lined coffer over the billiards --- */
  const P = R.pool
  const coffer = rectPts(P.x - 1.15, P.x + 1.15, P.z - 1.6, P.z + 1.6)
  h.plate(g, rectPts(R.x0, R.x1, R.z0, R.z1), [coffer], FL + C, f.soffit)
  h.ribbon(g, coffer, FL + C - 0.005, FL + C + 0.2, f.walnut)
  h.plate(g, coffer, [], FL + C + 0.2, p.feltSlate)
  h.ribbon(g, rectPts(P.x - 1.12, P.x + 1.12, P.z - 1.57, P.z + 1.57), FL + C + 0.17, FL + C + 0.19, a.lit.led)
  for (const [dx, dz] of [[6.5, -4.7], [8.3, -4.7], [6.5, -2.2], [8.3, -2.2], [9.9, -0.4], [7.0, 0.5], [7.0, 2.2], [9.4, 1.5], [12.4, 1.4], [13.6, 0.1], [10.0, -3.2], [10.0, -5.2]] as [number, number][]) downlight(a, dx, dz, FL + C)
  for (const [sx, sz] of [[8.0, -1.0], [12.0, 0.2]] as [number, number][]) {
    h.cyl(g, 0.11, 0.11, 0.008, f.ceiling, sx, FL + C - 0.004, sz, 24)
    h.cyl(g, 0.1, 0.1, 0.009, x.speakerGrille, sx, FL + C - 0.005, sz, 24)
  }

  /* --- the games --- */
  billiards(a, P.x, P.z)
  airHockey(a, R.hockey.x, R.hockey.z)
  foosball(a, R.foos.x, R.foos.z)
  arcade(a, R.arcade[0], zn - 0.43, PI, ['comet', 'brick', 'drive'], 1)
  arcade(a, R.arcade[1], zn - 0.43, PI, ['drive', 'comet', 'brick'], 2)
  lounge(a)
  gamesTable(a)

  /* --- the prints: a rack of balls, and two mid-century abstracts --- */
  const rackPrint = canvasMat(300, 380, (c, w, hh) => {
    c.fillStyle = '#efe7d6'
    c.fillRect(0, 0, w, hh)
    c.fillStyle = '#2a4a3a'
    c.fillRect(w * 0.1, hh * 0.1, w * 0.8, hh * 0.72)
    const r = w * 0.055
    const cols = ['#e2a823', '#1f3f93', '#be2a22', '#4a2a7c', '#df6a1d', '#1d6a3a', '#6b1e1b', '#121212']
    let k = 0
    for (let row = 0; row < 5; row++)
      for (let j = 0; j <= row; j++) {
        c.fillStyle = cols[k++ % cols.length]
        c.beginPath()
        c.arc(w / 2 + (j - row / 2) * r * 2.05, hh * 0.25 + row * r * 1.8, r, 0, PI * 2)
        c.fill()
      }
    c.fillStyle = '#f4efe2'
    c.beginPath()
    c.arc(w / 2, hh * 0.7, r, 0, PI * 2)
    c.fill()
    c.fillStyle = '#3a3026'
    c.font = `600 ${hh * 0.04}px Georgia, serif`
    c.textAlign = 'center'
    c.fillText('THE BREAK', w / 2, hh * 0.9)
  }, { roughness: 0.8 })
  const abstract = (seed: number) => canvasMat(380, 300, (c, w, hh) => {
    const r = seeded(seed)
    c.fillStyle = '#ece3d0'
    c.fillRect(0, 0, w, hh)
    const cols = ['#b5623a', '#2f5d62', '#d9a54a', '#3a3026', '#8b9a83']
    for (let i = 0; i < 7; i++) {
      c.fillStyle = cols[i % cols.length]
      c.globalAlpha = 0.92
      if (i % 2) c.fillRect(r() * w * 0.7, r() * hh * 0.7, w * (0.15 + r() * 0.25), hh * (0.1 + r() * 0.2))
      else {
        c.beginPath()
        c.arc(r() * w, r() * hh, w * (0.08 + r() * 0.12), PI * r(), PI * (1 + r()))
        c.fill()
      }
    }
    c.globalAlpha = 1
  }, { roughness: 0.8 })
  print(a, 'x', zn, 10.9, 1.75, 1.0, 0.8, -1, abstract(31))
  print(a, 'x', zn, 13.2, 1.75, 0.7, 0.9, -1, rackPrint)
  print(a, 'z', xi, -1.5, 1.75, 0.8, 0.65, 1, abstract(47))

  /* --- light --- */
  lamp(a, 7.6, FL + 2.85, -3.6, 4.0, 7.0)
  lamp(a, 9.6, FL + 2.85, 1.2, 4.2, 7.0)
  lamp(a, 12.6, FL + 2.85, 1.3, 3.2, 6.0)
}
