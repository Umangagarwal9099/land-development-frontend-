import { seeded } from './parts'

/*
 * What the games room's screens show: five small games drawn on a canvas, each a few seconds of
 * self-playing play (the guest pressed start; the cabinet plays the demo of their game). All are
 * original: a comet shooter, a brick breaker, a night drive, a top-down football match and a
 * daylight kart race. Each steps its own state and draws it at whatever size its screen is.
 */

export interface Game {
  title: string
  score: number
  step: (dt: number) => void
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void
}

export type GameKind = 'comet' | 'brick' | 'drive' | 'football' | 'kart'

export const GAME_TITLES: Record<GameKind, string> = {
  comet: 'COMET RUN',
  brick: 'BRICKFALL',
  drive: 'NIGHT DRIVE',
  football: 'MATCHDAY',
  kart: 'COAST KARTS',
}

const MONO = '"SF Mono", Menlo, Consolas, monospace'
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif'
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/** The score line along a screen's top. */
function hud(g: CanvasRenderingContext2D, w: number, h: number, left: string, right: string) {
  g.font = `700 ${Math.round(h * 0.055)}px ${MONO}`
  g.fillStyle = '#efe7cf'
  g.textAlign = 'left'
  g.fillText(left, w * 0.03, h * 0.075)
  g.textAlign = 'right'
  g.fillText(right, w * 0.97, h * 0.075)
  g.textAlign = 'center'
}

/* ---------- comet run: a ship holds the bottom of the screen against falling comets ---------- */

function comet(seed: number): Game {
  const r = seeded(seed)
  let ship = 0.5
  let fire = 0
  let spawn = 0
  let t = 0
  const stars = Array.from({ length: 70 }, () => ({ x: r(), y: r(), v: 0.04 + r() * 0.3 }))
  const rocks: { x: number; y: number; s: number; v: number; a: number }[] = []
  const shots: { x: number; y: number }[] = []
  const bursts: { x: number; y: number; t: number }[] = []
  const game: Game = {
    title: GAME_TITLES.comet,
    score: 0,
    step(dt) {
      t += dt
      for (const s of stars) s.y = (s.y + s.v * dt) % 1
      spawn -= dt
      if (spawn < 0) {
        spawn = 0.35 + r() * 0.4
        rocks.push({ x: 0.08 + r() * 0.84, y: -0.08, s: 0.025 + r() * 0.035, v: 0.16 + r() * 0.24, a: r() * 6 })
      }
      // The pilot dodges what is about to hit and lines up on the nearest comet otherwise.
      const threat = rocks.find((k) => k.y > 0.45 && k.y < 0.88 && Math.abs(k.x - ship) < k.s + 0.06)
      const aim = rocks.filter((k) => k.y < 0.65).sort((p, q) => q.y - p.y)[0]
      const target = threat ? ship + (ship < threat.x ? -0.25 : 0.25) : aim ? aim.x : 0.5
      ship = clamp(ship + clamp(target - ship, -0.7 * dt, 0.7 * dt), 0.06, 0.94)
      fire -= dt
      if (fire < 0) {
        fire = 0.2
        shots.push({ x: ship, y: 0.85 })
      }
      for (const s of shots) s.y -= 1.2 * dt
      for (const k of rocks) {
        k.y += k.v * dt
        k.a += dt
      }
      for (let i = rocks.length - 1; i >= 0; i--) {
        const k = rocks[i]
        const hit = shots.findIndex((s) => Math.hypot(s.x - k.x, (s.y - k.y) * 0.75) < k.s + 0.01)
        if (hit >= 0) {
          shots.splice(hit, 1)
          rocks.splice(i, 1)
          bursts.push({ x: k.x, y: k.y, t: 0 })
          game.score += k.s < 0.04 ? 150 : 100
        } else if (k.y > 1.1) rocks.splice(i, 1)
      }
      for (let i = shots.length - 1; i >= 0; i--) if (shots[i].y < 0.08) shots.splice(i, 1)
      for (let i = bursts.length - 1; i >= 0; i--) if ((bursts[i].t += dt) > 0.45) bursts.splice(i, 1)
    },
    draw(g, w, h) {
      const bg = g.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#04050d')
      bg.addColorStop(1, '#0d1024')
      g.fillStyle = bg
      g.fillRect(0, 0, w, h)
      for (const s of stars) {
        g.fillStyle = `rgba(220,226,255,${0.25 + s.v * 2})`
        g.fillRect(s.x * w, s.y * h, s.v > 0.2 ? 2 : 1, s.v > 0.2 ? 2 : 1)
      }
      for (const k of rocks) {
        const R = k.s * w
        g.fillStyle = '#7d7369'
        g.beginPath()
        for (let i = 0; i < 9; i++) {
          const q = (i / 9) * Math.PI * 2 + k.a
          const rr = R * (0.82 + 0.18 * Math.sin(i * 2.3 + k.x * 10))
          g.lineTo(k.x * w + Math.cos(q) * rr, k.y * h + Math.sin(q) * rr)
        }
        g.fill()
        g.fillStyle = '#5a524a'
        g.beginPath()
        g.arc(k.x * w - R * 0.25, k.y * h - R * 0.2, R * 0.28, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = '#ffd36b'
      for (const s of shots) g.fillRect(s.x * w - 1, s.y * h - 6, 2, 9)
      for (const b of bursts) {
        g.strokeStyle = `rgba(255,170,80,${1 - b.t / 0.45})`
        g.lineWidth = 2
        g.beginPath()
        g.arc(b.x * w, b.y * h, 4 + b.t * w * 0.12, 0, Math.PI * 2)
        g.stroke()
      }
      // The ship, its engine flickering.
      const sx = ship * w
      const sy = 0.88 * h
      const u = w * 0.035
      g.fillStyle = `rgba(255,140,60,${0.6 + 0.4 * Math.sin(t * 40)})`
      g.beginPath()
      g.moveTo(sx - u * 0.35, sy + u * 0.7)
      g.lineTo(sx, sy + u * (1.3 + 0.3 * Math.sin(t * 33)))
      g.lineTo(sx + u * 0.35, sy + u * 0.7)
      g.fill()
      g.fillStyle = '#9fe6ff'
      g.beginPath()
      g.moveTo(sx, sy - u)
      g.lineTo(sx + u, sy + u * 0.8)
      g.lineTo(sx, sy + u * 0.45)
      g.lineTo(sx - u, sy + u * 0.8)
      g.fill()
      hud(g, w, h, `SCORE ${String(game.score).padStart(6, '0')}`, 'HI 048200')
    },
  }
  return game
}

/* ---------- brickfall: a paddle and a ball against a wall of bricks ---------- */

function brick(seed: number): Game {
  const r = seeded(seed)
  const COLS = 10
  const ROWS = 6
  let bricks = new Array(COLS * ROWS).fill(true)
  let pad = 0.5
  let bx = 0.5
  let by = 0.8
  let vx = 0.35
  let vy = -0.55
  let t = 0
  const COLOURS = ['#d9534f', '#e8834a', '#e7c35a', '#6fbf73', '#4fa3d1', '#8c6bd1']
  const game: Game = {
    title: GAME_TITLES.brick,
    score: 0,
    step(dt) {
      t += dt
      const n = 4
      for (let s = 0; s < n; s++) {
        const h = dt / n
        bx += vx * h
        by += vy * h
        if (bx < 0.02 || bx > 0.98) {
          vx = -vx
          bx = clamp(bx, 0.02, 0.98)
        }
        if (by < 0.12) {
          vy = Math.abs(vy)
          by = 0.12
        }
        const col = Math.floor(bx * COLS)
        const row = Math.floor((by - 0.16) / 0.04)
        if (row >= 0 && row < ROWS && col >= 0 && col < COLS && bricks[row * COLS + col]) {
          bricks[row * COLS + col] = false
          vy = -vy
          game.score += (ROWS - row) * 10
          if (bricks.every((b) => !b)) bricks = new Array(COLS * ROWS).fill(true)
        }
        if (by > 0.9 && vy > 0 && Math.abs(bx - pad) < 0.085) {
          vy = -Math.abs(vy) * 1.01
          vx = clamp(vx + (bx - pad) * 3 + (r() - 0.5) * 0.1, -0.75, 0.75)
        }
        if (by > 1.02) {
          bx = pad
          by = 0.86
          vy = -0.55
          vx = (r() - 0.5) * 0.6
        }
      }
      const target = bx + Math.sin(t * 1.3) * 0.04
      pad = clamp(pad + clamp(target - pad, -0.9 * dt, 0.9 * dt), 0.08, 0.92)
    },
    draw(g, w, h) {
      g.fillStyle = '#08080f'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#3a3a52'
      g.lineWidth = 2
      g.strokeRect(1, h * 0.1, w - 2, h * 0.9)
      for (let row = 0; row < ROWS; row++)
        for (let col = 0; col < COLS; col++) {
          if (!bricks[row * COLS + col]) continue
          g.fillStyle = COLOURS[row]
          g.fillRect((col / COLS) * w + 1, (0.16 + row * 0.04) * h + 1, w / COLS - 2, 0.04 * h - 2)
        }
      g.fillStyle = '#d9dbe6'
      g.fillRect((pad - 0.08) * w, 0.9 * h, 0.16 * w, 0.022 * h)
      g.fillStyle = '#ffffff'
      g.fillRect(bx * w - 3, by * h - 3, 6, 6)
      hud(g, w, h, `SCORE ${String(game.score).padStart(5, '0')}`, `ROUND 1`)
    },
  }
  return game
}

/* ---------- the drive: a road into the distance, rivals to pass (night for the arcade, day for the karts) ---------- */

function drive(seed: number, day: boolean): Game {
  const r = seeded(seed)
  let pos = 0
  let speed = 0.2
  let px = 0
  let t = 0
  const rivals = [{ z: 0.5, lane: -0.5 }, { z: 0.9, lane: 0.5 }, { z: 1.4, lane: 0 }]
  const sky = day ? ['#7fb3d8', '#d9ecf5'] : ['#0b0d24', '#3a2550']
  const grass = day ? ['#5f9a4a', '#56903f'] : ['#0f1a14', '#0b140f']
  const road = day ? ['#6d6d70', '#666669'] : ['#2a2a30', '#25252b']
  const game: Game = {
    title: day ? GAME_TITLES.kart : GAME_TITLES.drive,
    score: 0,
    step(dt) {
      t += dt
      speed = Math.min(1, speed + dt * 0.25)
      pos += speed * dt * 3
      game.score += Math.round(speed * dt * 300)
      // Rivals fall back as they are passed, and come again further up the road.
      for (const c of rivals) {
        c.z -= (speed - 0.55) * dt * 0.5
        if (c.z < -0.05) {
          c.z = 1.1 + r() * 0.6
          c.lane = [-0.5, 0, 0.5][Math.floor(r() * 3)]
          game.score += 500
        }
      }
      const near = rivals.find((c) => c.z < 0.35 && Math.abs(c.lane - px) < 0.3)
      const target = near ? (near.lane > 0 ? -0.45 : 0.45) : Math.sin(t * 0.4) * 0.2
      px += clamp(target - px, -dt * 1.2, dt * 1.2)
    },
    draw(g, w, h) {
      const hz = h * 0.42
      const s = g.createLinearGradient(0, 0, 0, hz)
      s.addColorStop(0, sky[0])
      s.addColorStop(1, sky[1])
      g.fillStyle = s
      g.fillRect(0, 0, w, hz)
      // The skyline (or the hills).
      const curve = Math.sin(pos * 0.08) * 0.9
      for (let i = 0; i < 14; i++) {
        const bw = w * (0.05 + ((i * 37) % 7) * 0.008)
        const bh = h * (day ? 0.04 + ((i * 13) % 5) * 0.012 : 0.06 + ((i * 29) % 9) * 0.015)
        const x = ((i / 14) * w * 1.2 - curve * w * 0.15 - w * 0.1 + w) % (w * 1.2) - w * 0.1
        g.fillStyle = day ? '#8fae9a' : '#14132a'
        g.fillRect(x, hz - bh, bw, bh)
        if (!day) {
          g.fillStyle = 'rgba(255,214,140,.55)'
          for (let wy = hz - bh + 4; wy < hz - 3; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 6) if (((wx * 7 + wy * 3) | 0) % 5 === 0) g.fillRect(wx, wy, 2, 2)
        }
      }
      // The road, a scanline at a time.
      const at = (p: number) => w / 2 + curve * (1 - p) * (1 - p) * w * 0.45 - px * p * w * 0.32
      for (let y = Math.ceil(hz); y < h; y += 2) {
        const p = (y - hz) / (h - hz)
        const depth = 1 / (p + 0.02)
        const band = Math.floor(depth * 1.4 + pos * 6) % 2
        const rw = w * (0.03 + 0.9 * p)
        const cx = at(p)
        g.fillStyle = grass[band]
        g.fillRect(0, y, w, 2)
        g.fillStyle = band ? '#c9c9c9' : '#b23a3a'
        g.fillRect(cx - rw * 0.56, y, rw * 1.12, 2)
        g.fillStyle = road[band]
        g.fillRect(cx - rw / 2, y, rw, 2)
        if (band) {
          g.fillStyle = '#e8e2c8'
          g.fillRect(cx - rw * 0.17 - rw * 0.008, y, rw * 0.016, 2)
          g.fillRect(cx + rw * 0.17 - rw * 0.008, y, rw * 0.016, 2)
        }
      }
      // Rivals, far ones first.
      const car = (cx: number, cy: number, cw: number, body: string) => {
        g.fillStyle = 'rgba(0,0,0,.35)'
        g.fillRect(cx - cw * 0.55, cy - cw * 0.06, cw * 1.1, cw * 0.12)
        g.fillStyle = body
        g.fillRect(cx - cw / 2, cy - cw * 0.42, cw, cw * 0.38)
        g.fillRect(cx - cw * 0.36, cy - cw * 0.66, cw * 0.72, cw * 0.26)
        g.fillStyle = '#ff3b30'
        g.fillRect(cx - cw * 0.46, cy - cw * 0.3, cw * 0.16, cw * 0.07)
        g.fillRect(cx + cw * 0.3, cy - cw * 0.3, cw * 0.16, cw * 0.07)
      }
      for (const c of [...rivals].sort((p, q) => q.z - p.z)) {
        if (c.z > 1.2) continue
        const p = 1 / (1 + c.z * 9)
        const y = hz + p * (h - hz)
        const rw = w * (0.03 + 0.9 * p)
        car(at(p) + c.lane * rw * 0.34, y, rw * 0.26, day ? '#2f5fa8' : '#5b6b8a')
      }
      car(w / 2, h * 0.97, w * 0.24, day ? '#c8302b' : '#b8b8c4')
      hud(g, w, h, `${Math.round(120 + speed * 140)} KM/H`, `SCORE ${String(game.score).padStart(6, '0')}`)
    },
  }
  return game
}

/* ---------- matchday: five a side, top down ---------- */

function football(seed: number): Game {
  const r = seeded(seed)
  const home = [[0.1, 0.5], [0.28, 0.3], [0.28, 0.7], [0.42, 0.42], [0.45, 0.62]]
  const away = home.map(([x, y]) => [1 - x, 1 - y])
  const players = [...home.map(([x, y]) => ({ x, y, hx: x, hy: y, team: 0 })), ...away.map(([x, y]) => ({ x, y, hx: x, hy: y, team: 1 }))]
  const ball = { x: 0.5, y: 0.5, vx: 0, vy: 0 }
  const goals = [0, 0]
  let t = 0
  let pause = 0
  const kickoff = () => {
    ball.x = 0.5
    ball.y = 0.5
    ball.vx = (r() - 0.5) * 0.2
    ball.vy = (r() - 0.5) * 0.2
    players.forEach((p) => ((p.x = p.hx), (p.y = p.hy)))
  }
  const game: Game = {
    title: GAME_TITLES.football,
    score: 0,
    step(dt) {
      t += dt
      if (pause > 0) {
        pause -= dt
        if (pause <= 0) kickoff()
        return
      }
      ball.x += ball.vx * dt
      ball.y += ball.vy * dt
      ball.vx *= 1 - dt * 0.9
      ball.vy *= 1 - dt * 0.9
      if (ball.y < 0.06 || ball.y > 0.94) ((ball.vy = -ball.vy), (ball.y = clamp(ball.y, 0.06, 0.94)))
      if (ball.x < 0.04 || ball.x > 0.96) {
        if (ball.y > 0.4 && ball.y < 0.6) {
          goals[ball.x < 0.5 ? 1 : 0]++
          game.score = goals[0] * 1000 + goals[1]
          pause = 1.5
          return
        }
        ball.vx = -ball.vx
        ball.x = clamp(ball.x, 0.04, 0.96)
      }
      for (const team of [0, 1]) {
        const mine = players.filter((p) => p.team === team)
        const chaser = mine.reduce((b, p) => (Math.hypot(p.x - ball.x, p.y - ball.y) < Math.hypot(b.x - ball.x, b.y - ball.y) ? p : b))
        for (const p of mine) {
          const shift = (ball.x - 0.5) * 0.5
          const tx = p === chaser ? ball.x : clamp(p.hx + shift, 0.05, 0.95)
          const ty = p === chaser ? ball.y : p.hy + (ball.y - 0.5) * 0.3
          const d = Math.hypot(tx - p.x, ty - p.y)
          const v = (p === chaser ? 0.32 : 0.18) * dt
          if (d > 0.001) ((p.x += ((tx - p.x) / d) * Math.min(v, d)), (p.y += ((ty - p.y) / d) * Math.min(v, d)))
        }
        if (Math.hypot(chaser.x - ball.x, chaser.y - ball.y) < 0.022) {
          const gx = team === 0 ? 1 : 0
          const aim = 0.5 + (r() - 0.5) * 0.5
          const dx = gx - ball.x
          const dy = aim - ball.y
          const d = Math.hypot(dx, dy)
          const power = 0.55 + r() * 0.45
          ball.vx = (dx / d) * power
          ball.vy = (dy / d) * power + (r() - 0.5) * 0.4
        }
      }
    },
    draw(g, w, h) {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 ? '#2f7a3c' : '#358443'
        g.fillRect((i * w) / 12, 0, w / 12 + 1, h)
      }
      g.strokeStyle = 'rgba(255,255,255,.85)'
      g.lineWidth = 2
      const m = 0.04
      g.strokeRect(w * m, h * 0.06, w * (1 - 2 * m), h * 0.88)
      g.beginPath()
      g.moveTo(w / 2, h * 0.06)
      g.lineTo(w / 2, h * 0.94)
      g.stroke()
      g.beginPath()
      g.arc(w / 2, h / 2, h * 0.14, 0, Math.PI * 2)
      g.stroke()
      for (const s of [0, 1]) {
        const x = s ? w * (1 - m) - w * 0.12 : w * m
        g.strokeRect(x, h * 0.28, w * 0.12, h * 0.44)
        g.fillStyle = 'rgba(255,255,255,.9)'
        g.fillRect(s ? w * (1 - m) : w * m - 5, h * 0.4, 5, h * 0.2)
      }
      for (const p of players) {
        g.fillStyle = 'rgba(0,0,0,.3)'
        g.beginPath()
        g.arc(p.x * w + 2, p.y * h + 2, h * 0.022, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = p.team ? '#b23a48' : '#f1f1ee'
        g.strokeStyle = p.team ? '#5c1520' : '#1d3557'
        g.beginPath()
        g.arc(p.x * w, p.y * h, h * 0.022, 0, Math.PI * 2)
        g.fill()
        g.stroke()
      }
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(ball.x * w, ball.y * h, h * 0.011, 0, Math.PI * 2)
      g.fill()
      // The scoreboard.
      g.fillStyle = 'rgba(10,14,20,.82)'
      g.fillRect(w * 0.36, h * 0.012, w * 0.28, h * 0.075)
      g.fillStyle = '#f2ead2'
      g.font = `700 ${Math.round(h * 0.05)}px ${SANS}`
      g.textAlign = 'center'
      const mins = Math.min(90, Math.floor(t * 3))
      g.fillText(`TRN ${goals[0]} – ${goals[1]} VIS   ${mins}'`, w / 2, h * 0.068)
    },
  }
  return game
}

export function makeGame(kind: GameKind, seed = 1): Game {
  if (kind === 'comet') return comet(seed)
  if (kind === 'brick') return brick(seed)
  if (kind === 'football') return football(seed)
  return drive(seed, kind === 'kart')
}

/** A cabinet's attract screen, while no one is playing: the title and its call to press start. */
export function attract(g: CanvasRenderingContext2D, w: number, h: number, kind: GameKind) {
  const bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#0a0b1c')
  bg.addColorStop(1, '#1b1030')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(214,181,122,.35)'
  g.lineWidth = 2
  g.strokeRect(w * 0.05, h * 0.07, w * 0.9, h * 0.86)
  const title = g.createLinearGradient(0, h * 0.3, 0, h * 0.48)
  title.addColorStop(0, '#ffe3a1')
  title.addColorStop(1, '#e0893c')
  g.fillStyle = title
  g.textAlign = 'center'
  g.font = `800 ${Math.round(h * 0.14)}px ${SANS}`
  g.fillText(GAME_TITLES[kind], w / 2, h * 0.46)
  g.fillStyle = '#e9e4d6'
  g.font = `600 ${Math.round(h * 0.06)}px ${MONO}`
  g.fillText('PRESS START', w / 2, h * 0.66)
  g.fillStyle = 'rgba(233,228,214,.55)'
  g.font = `500 ${Math.round(h * 0.042)}px ${MONO}`
  g.fillText('FREE PLAY · TERRANOVA', w / 2, h * 0.84)
}

/** The screen at the end of a game: its score over the last frame. */
export function gameOver(g: CanvasRenderingContext2D, w: number, h: number, game: Game) {
  g.fillStyle = 'rgba(4,4,10,.62)'
  g.fillRect(0, 0, w, h)
  g.textAlign = 'center'
  g.fillStyle = '#ffd38a'
  g.font = `800 ${Math.round(h * 0.12)}px ${SANS}`
  g.fillText('GAME OVER', w / 2, h * 0.47)
  g.fillStyle = '#ece6d4'
  g.font = `600 ${Math.round(h * 0.06)}px ${MONO}`
  g.fillText(game.title === GAME_TITLES.football ? 'FULL TIME' : `SCORE ${game.score}`, w / 2, h * 0.62)
}

/** The console's home screen: the three games as tiles, the first highlighted. */
export function home(g: CanvasRenderingContext2D, w: number, h: number, pick: number) {
  const bg = g.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#101826')
  bg.addColorStop(1, '#1d2a3d')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.textAlign = 'left'
  g.fillStyle = '#e8e6df'
  g.font = `600 ${Math.round(h * 0.06)}px ${SANS}`
  g.fillText('Games', w * 0.06, h * 0.16)
  g.font = `400 ${Math.round(h * 0.04)}px ${SANS}`
  g.fillStyle = 'rgba(232,230,223,.6)'
  g.textAlign = 'right'
  g.fillText('Guest · Games Room', w * 0.94, h * 0.16)
  const tiles: [string, string, string][] = [['MATCHDAY', '#2f7a3c', 'Football · 2 players'], ['COAST KARTS', '#c8642b', 'Racing · 4 players'], ['COMET RUN', '#3b2e6b', 'Arcade classic']]
  tiles.forEach(([name, col, sub], i) => {
    const x = w * (0.06 + i * 0.305)
    const y = h * 0.26
    const tw = w * 0.28
    const th = h * 0.5
    g.fillStyle = col
    g.fillRect(x, y, tw, th)
    const sh = g.createLinearGradient(0, y, 0, y + th)
    sh.addColorStop(0, 'rgba(255,255,255,.12)')
    sh.addColorStop(1, 'rgba(0,0,0,.35)')
    g.fillStyle = sh
    g.fillRect(x, y, tw, th)
    if (i === pick) {
      g.strokeStyle = '#f4f1e8'
      g.lineWidth = 4
      g.strokeRect(x - 3, y - 3, tw + 6, th + 6)
    }
    g.fillStyle = '#ffffff'
    g.textAlign = 'left'
    g.font = `800 ${Math.round(h * 0.055)}px ${SANS}`
    g.fillText(name, x + tw * 0.07, y + th * 0.86)
    g.fillStyle = 'rgba(232,230,223,.75)'
    g.font = `400 ${Math.round(h * 0.035)}px ${SANS}`
    g.fillText(sub, x, y + th + h * 0.07)
  })
}
