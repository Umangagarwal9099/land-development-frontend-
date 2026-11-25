import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, Group, LatheGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
  type Object3D,
} from 'three'
import { ledChannel, panel, playPanel, type GameMaterials } from './gameArt'
import { at, mesh, PI } from './kit'

/*
 * The children's play park: a soft play frame of padded posts and netted decks with a tube slide
 * and a crawl tunnel, a ball pit, a padded climbing wall, the toddlers' corner with its soft
 * shapes and play panels, kiddie rides, the shoe cubbies at the gate and seating for the adults.
 *
 * Everything is built the way soft play is: no sharp edges, padded posts, netting instead of
 * rails, and a quiet palette of sage, clay, ochre and cream so it sits inside a premium mall
 * rather than shouting primary colours at it.
 */

export const PLAY = {
  clay: '#d98a62',
  sage: '#8aa882',
  ochre: '#e6b655',
  sky: '#7aa6cf',
  cream: '#f0e7d8',
  plum: '#a3698f',
} as const

/** A padded post: a soft sleeve over a steel core, with a cap. */
function post(gm: GameMaterials, p: Object3D, x: number, z: number, h: number, colour: string) {
  const g = at(p, x, 0, z)
  mesh(g, new CylinderGeometry(0.045, 0.045, h, 10), gm.brushed, 0, h / 2, 0, false)
  mesh(g, new CylinderGeometry(0.075, 0.075, h - 0.1, 14), gm.foam(colour), 0, (h - 0.1) / 2 + 0.05, 0)
  mesh(g, new SphereGeometry(0.075, 12, 8), gm.foam(colour), 0, h - 0.05, 0, false)
  return g
}

/** A netted panel between two posts. */
function netPanel(gm: GameMaterials, p: Object3D, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) {
  const len = Math.hypot(x1 - x0, z1 - z0)
  const g = at(p, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0))
  const net = mesh(g, new PlaneGeometry(len, y1 - y0), gm.netting, 0, 0, 0, false)
  net.rotation.y = PI / 2
  net.raycast = () => {}
  // The padded rail top and bottom, so the barrier reads from across the floor.
  for (const dy of [-(y1 - y0) / 2 + 0.03, (y1 - y0) / 2 - 0.03])
    mesh(g, new CylinderGeometry(0.035, 0.035, len, 8), gm.foam(PLAY.cream), 0, dy, 0, false).rotation.x = PI / 2
  return g
}

/** A padded deck: a soft-topped platform with its edge rolls. */
function deck(gm: GameMaterials, p: Object3D, x: number, y: number, z: number, w: number, d: number, colour: string) {
  const g = at(p, x, y, z)
  mesh(g, new BoxGeometry(w, 0.08, d), gm.greyPlastic, 0, -0.04, 0)
  const top = mesh(g, new BoxGeometry(w, 0.04, d), gm.foam(colour), 0, 0.02, 0)
  top.receiveShadow = true
  for (const s of [-1, 1]) {
    mesh(g, new BoxGeometry(w, 0.07, 0.07), gm.foam(PLAY.cream), 0, 0.0, s * (d / 2 - 0.02), false)
    mesh(g, new BoxGeometry(0.07, 0.07, d), gm.foam(PLAY.cream), s * (w / 2 - 0.02), 0.0, 0, false)
  }
  return g
}

/* ---------- the frame ---------- */

/**
 * The soft play frame: posts and netted sides round two decks, a padded stair up, a bridge
 * between them, a crawl tunnel beneath and the spiral tube slide down.
 */
export function softFrame(gm: GameMaterials, p: Object3D, x: number, z: number, w: number, d: number) {
  const g = at(p, x, 0, z)
  const H1 = 1.1
  const H2 = 2.0
  const posts: [number, number][] = []
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) posts.push([(sx * w) / 2, (sz * d) / 2])
  posts.push([0, -d / 2], [0, d / 2])
  const cols = [PLAY.clay, PLAY.sage, PLAY.ochre, PLAY.sky, PLAY.plum, PLAY.clay]
  posts.forEach(([px, pz], i) => post(gm, g, px, pz, 2.55, cols[i % cols.length]))
  // The lower deck over half the frame, the upper over the other half.
  deck(gm, g, -w / 4, H2, 0, w / 2 - 0.1, d - 0.2, PLAY.clay)
  deck(gm, g, w / 4, H1, 0, w / 2 - 0.1, d - 0.2, PLAY.sage)
  // Netting round the open sides of both decks.
  for (const [y0, y1, x0, x1] of [[H2, H2 + 0.85, -w / 2, 0], [H1, H1 + 0.85, 0, w / 2]] as const) {
    for (const s of [-1, 1]) netPanel(gm, g, x0 + 0.05, (s * d) / 2, x1 - 0.05, (s * d) / 2, y0, y1)
    netPanel(gm, g, x0 === -w / 2 ? x0 : x1, -d / 2, x0 === -w / 2 ? x0 : x1, d / 2, y0, y1)
  }
  // The padded stair up to the lower deck, at the near end.
  for (let i = 0; i < 6; i++) {
    const sy = (i + 1) * (H2 / 6)
    mesh(g, new BoxGeometry(0.7, 0.1, 0.3), gm.foam(i % 2 ? PLAY.ochre : PLAY.cream), -w / 2 + 0.35, sy - 0.05, d / 2 + 0.75 - i * 0.3)
  }
  for (const s of [-1, 1]) netPanel(gm, g, -w / 2 + 0.05 + s * 0.3, d / 2 + 0.9, -w / 2 + 0.05 + s * 0.3, d / 2 - 0.05, 0.3, H2 + 0.8)
  // The padded steps down from the upper deck to the lower one.
  for (let i = 0; i < 4; i++) {
    const sy = H2 - (i + 1) * ((H2 - H1) / 4)
    mesh(g, new BoxGeometry(0.26, 0.1, d - 0.7), gm.foam(i % 2 ? PLAY.clay : PLAY.cream), 0.08 + i * 0.26, sy - 0.05, 0)
    mesh(g, new BoxGeometry(0.26, (H2 - H1) / 4, d - 0.7), gm.foam(PLAY.cream), 0.08 + i * 0.26, sy - (H2 - H1) / 8 - 0.1, 0, false)
  }
  // The crawl tunnel under the lower deck.
  const tube = new CatmullRomCurve3([
    new Vector3(-w / 2 - 0.3, 0.32, 0.1), new Vector3(-w / 4, 0.34, -0.25), new Vector3(0.1, 0.32, 0.2), new Vector3(w / 4, 0.34, -0.1),
  ])
  mesh(g, new TubeGeometry(tube, 28, 0.33, 12, false), gm.std({ color: PLAY.sky, roughness: 0.6, side: DoubleSide }, 0.1), 0, 0, 0)
  // The slide: an open flume off the lower deck, its bed curving out to the landing mat.
  const flume = at(g, w / 2 - 0.05, 0, -d / 4)
  const steps = 9
  const bedAt = (t: number) => {
    const y = H1 + 0.06 - (H1 - 0.06) * (t * t * 0.55 + t * 0.45)
    return [0.25 + t * 1.5, y] as [number, number]
  }
  for (let i = 0; i < steps; i++) {
    const [x0, y0] = bedAt(i / steps)
    const [x1, y1] = bedAt((i + 1) / steps)
    const len = Math.hypot(x1 - x0, y1 - y0)
    const seg = at(flume, (x0 + x1) / 2, (y0 + y1) / 2, 0)
    seg.rotation.z = Math.atan2(y1 - y0, x1 - x0)
    mesh(seg, new BoxGeometry(len + 0.02, 0.045, 0.62), gm.std({ color: PLAY.ochre, roughness: 0.38 }, 0.35), 0, 0, 0)
    for (const sz of [-1, 1]) mesh(seg, new BoxGeometry(len + 0.02, 0.17, 0.055), gm.foam(PLAY.clay), 0, 0.085, sz * 0.31, false)
  }
  // The hood at the top of the slide, so it reads as a mouth off the deck.
  const mouth = at(flume, 0.2, H1 + 0.26, 0)
  mesh(mouth, new TorusGeometry(0.4, 0.06, 8, 16, PI), gm.foam(PLAY.clay), 0, 0, 0, false).rotation.set(PI / 2, 0, PI / 2)
  // The landing mat at its foot.
  mesh(g, new BoxGeometry(1.0, 0.12, 0.95), gm.foam(PLAY.cream), w / 2 + 1.8, 0.06, -d / 4)
  return g
}

/* ---------- the ball pit ---------- */

/** A ball pit: a padded kerb round a sunken floor, filled with balls. */
export function ballPit(gm: GameMaterials, p: Object3D, x: number, z: number, r: number, seed = 1) {
  const g = at(p, x, 0, z)
  mesh(g, new CylinderGeometry(r, r, 0.012, 36), gm.std({ color: '#e8e1d4', roughness: 0.8 }, 0.05), 0, 0.01, 0).receiveShadow = true
  // The kerb: a solid padded ring with a rolled top, open at one side so a toddler can climb in.
  const wall = gm.foam(PLAY.sage)
  for (let i = 0; i < 30; i++) {
    const a0 = (i / 30) * PI * 2 + 0.5
    if (a0 > PI * 1.72 && a0 < PI * 2.06) continue
    const seg = at(g, Math.cos(a0) * (r + 0.1), 0, Math.sin(a0) * (r + 0.1))
    seg.rotation.y = -a0
    mesh(seg, new BoxGeometry(0.22, 0.4, (r + 0.1) * 0.23), wall, 0, 0.2, 0, false)
    mesh(seg, new CylinderGeometry(0.1, 0.1, (r + 0.1) * 0.24, 10), gm.foam(PLAY.cream), 0, 0.42, 0, false).rotation.x = PI / 2
  }
  // The padded step at the opening.
  mesh(g, new BoxGeometry(0.7, 0.2, 0.44), gm.foam(PLAY.cream), 0, 0.1, r + 0.3, false)
  // The balls: a layer and a half, in four tones.
  const tones = [PLAY.clay, PLAY.sage, PLAY.ochre, PLAY.sky, PLAY.cream]
  let s = seed * 7211
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const balls = new Group()
  balls.name = 'pit_balls'
  g.add(balls)
  for (let i = 0; i < 210; i++) {
    const a = rnd() * PI * 2
    const rr = Math.sqrt(rnd()) * (r - 0.1)
    mesh(balls, new SphereGeometry(0.038, 9, 7), gm.foam(tones[Math.floor(rnd() * tones.length)]), Math.cos(a) * rr, 0.04 + rnd() * 0.1, Math.sin(a) * rr, false)
  }
  return g
}

/* ---------- climbing and the toddlers' corner ---------- */

/** A low padded climbing wall with moulded holds and a mat at its foot. */
export function climbWall(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, w: number, h: number) {
  const g = at(p, x, 0, z, yaw)
  mesh(g, new BoxGeometry(w, h, 0.12), gm.std({ color: '#d9d0bd', roughness: 0.75 }, 0.08), 0, h / 2, 0)
  for (const s of [-1, 1]) mesh(g, new BoxGeometry(0.08, h, 0.2), gm.foam(PLAY.cream), (s * w) / 2, h / 2, 0, false)
  mesh(g, new BoxGeometry(w + 0.16, 0.1, 0.24), gm.foam(PLAY.cream), 0, h, 0, false)
  const tones = [PLAY.clay, PLAY.sage, PLAY.ochre, PLAY.sky, PLAY.plum]
  let k = 0
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      k = (k * 37 + 11) % 97
      const hx = (i / 6 - 0.5) * (w - 0.3) + ((k % 7) - 3) * 0.02
      const hy = 0.25 + j * ((h - 0.4) / 3) + ((k % 5) - 2) * 0.03
      const hold = mesh(g, new SphereGeometry(0.055, 10, 7), gm.std({ color: tones[k % tones.length], roughness: 0.55 }, 0.2), hx, hy, 0.07, false)
      hold.scale.set(1, 0.8, 0.7)
    }
  mesh(g, new BoxGeometry(w + 0.2, 0.14, 0.9), gm.foam(PLAY.cream), 0, 0.07, 0.52)
  return g
}

/** A soft shape for the toddlers' corner: a wedge, a roll, an arch or a stepped block. */
export function softShape(gm: GameMaterials, p: Object3D, kind: 'wedge' | 'roll' | 'arch' | 'step' | 'disc', x: number, z: number, yaw: number, colour: string) {
  const g = at(p, x, 0, z, yaw)
  const mat = gm.foam(colour)
  if (kind === 'wedge') {
    const w = mesh(g, new CylinderGeometry(0.42, 0.42, 0.8, 3), mat, 0, 0.21, 0)
    w.rotation.set(PI / 2, 0, PI / 6)
    w.scale.set(1, 1, 0.55)
  } else if (kind === 'roll') {
    mesh(g, new CylinderGeometry(0.22, 0.22, 0.85, 18), mat, 0, 0.22, 0).rotation.z = PI / 2
  } else if (kind === 'arch') {
    const arch = mesh(g, new TorusGeometry(0.34, 0.14, 8, 18, PI), mat, 0, 0.0, 0)
    arch.rotation.y = PI / 2
    arch.scale.set(1, 1.2, 1)
  } else if (kind === 'disc') {
    mesh(g, new CylinderGeometry(0.4, 0.4, 0.14, 24), mat, 0, 0.07, 0)
    mesh(g, new CylinderGeometry(0.26, 0.26, 0.16, 20), gm.foam(PLAY.cream), 0, 0.2, 0)
  } else {
    for (let i = 0; i < 3; i++) mesh(g, new BoxGeometry(0.5, 0.17, 0.5 - i * 0.02), i === 1 ? gm.foam(PLAY.cream) : mat, 0, 0.085 + i * 0.17, i * 0.22)
  }
  return g
}

/** A wall of play panels: turning shapes, sliding numbers and a mirror, at a child's height. */
export function panelWall(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, n = 3) {
  const g = at(p, x, 0, z, yaw)
  const kinds = ['shapes', 'numbers', 'animals'] as const
  for (let i = 0; i < n; i++) {
    const px = (i - (n - 1) / 2) * 0.82
    mesh(g, new BoxGeometry(0.76, 0.76, 0.06), gm.oakPlain, px, 0.95, 0)
    const face = mesh(g, new PlaneGeometry(0.68, 0.68), panel(gm, `kp_${kinds[i % 3]}`, 384, 384, playPanel(kinds[i % 3], i + 1), 0.45), px, 0.95, 0.032, false)
    face.name = `button_kids_panel_${i}`
    for (const s of [-1, 1]) mesh(g, new CylinderGeometry(0.03, 0.03, 0.78, 10), gm.foam(PLAY.sage), px + s * 0.42, 0.95, 0, false)
  }
  return g
}

/* ---------- rides and seats ---------- */

/** A kiddie ride: a little car on its sprung base, with a card reader on the plinth. */
export function kiddieRide(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, colour: string, key: string) {
  const g = at(p, x, 0, z, yaw)
  g.name = `kids_${key}`
  mesh(g, new BoxGeometry(1.0, 0.16, 0.74), gm.graphite, 0, 0.08, 0)
  ledChannel(gm, g, [-0.42, 0.162, 0.34], [0.42, 0.162, 0.34], '#ffb43f', true, 0.028)
  const car = at(g, 0, 0.16, 0)
  car.name = `live_kids_${key}_car`
  mesh(car, new BoxGeometry(0.78, 0.26, 0.52), gm.gloss(colour), 0, 0.24, 0)
  mesh(car, new BoxGeometry(0.5, 0.24, 0.46), gm.gloss(colour), -0.04, 0.46, 0)
  mesh(car, new BoxGeometry(0.42, 0.18, 0.4), gm.glass, -0.04, 0.47, 0, false)
  mesh(car, new BoxGeometry(0.36, 0.06, 0.4), gm.foam(PLAY.cream), 0.12, 0.42, 0, false)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(car, new CylinderGeometry(0.1, 0.1, 0.06, 14), gm.rubber, sx * 0.26, 0.12, sz * 0.26).rotation.x = PI / 2
  mesh(car, new CylinderGeometry(0.07, 0.07, 0.02, 14), gm.charcoal, -0.16, 0.56, 0).rotation.set(PI / 2 - 0.5, 0, 0)
  for (const s of [-1, 1]) mesh(car, new SphereGeometry(0.045, 10, 8), gm.lit('#fff0cf', 1.0), 0.37, 0.28, s * 0.17, false)
  return g
}

/** A bench for the adults: an upholstered seat on a timber base with a back. */
export function parentBench(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, len: number, colour: string) {
  const g = at(p, x, 0, z, yaw)
  mesh(g, new BoxGeometry(0.62, 0.34, len), gm.oakPlain, 0, 0.17, 0)
  mesh(g, new BoxGeometry(0.66, 0.12, len), gm.std({ color: colour, roughness: 0.9 }, 0.04), 0, 0.4, 0)
  const back = at(g, -0.26, 0.46, 0)
  back.rotation.z = -0.1
  mesh(back, new BoxGeometry(0.12, 0.42, len), gm.std({ color: colour, roughness: 0.9 }, 0.04), 0, 0.21, 0)
  return g
}

/** The shoe cubbies at the gate, with a bench in front of them. */
export function cubbies(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, cols: number, rows = 4) {
  const g = at(p, x, 0, z, yaw)
  const w = cols * 0.32
  const h = rows * 0.3 + 0.1
  mesh(g, new BoxGeometry(w, h, 0.36), gm.oakPlain, 0, h / 2, 0)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      mesh(g, new BoxGeometry(0.27, 0.25, 0.3), gm.std({ color: '#efe9dd', roughness: 0.85 }, 0.05),
        (i - (cols - 1) / 2) * 0.32, 0.1 + j * 0.3 + 0.14, 0.04, false)
  mesh(g, new BoxGeometry(w + 0.1, 0.05, 0.4), gm.oakPlain, 0, h + 0.02, 0, false)
  return g
}

/** A lit arch over the play park's gate, with its name on it. */
export function playArch(gm: GameMaterials, p: Object3D, x: number, z: number, yaw: number, w: number, h: number, key: string, paint: Parameters<typeof panel>[4]) {
  const g = at(p, x, 0, z, yaw)
  for (const s of [-1, 1]) {
    mesh(g, new BoxGeometry(0.22, h, 0.3), gm.std({ color: PLAY.cream, roughness: 0.8 }, 0.1), (s * w) / 2, h / 2, 0)
    mesh(g, new CylinderGeometry(0.13, 0.13, h - 0.2, 14), gm.foam(s > 0 ? PLAY.clay : PLAY.sage), (s * w) / 2, (h - 0.2) / 2, 0.22)
  }
  const head = mesh(g, new TorusGeometry(w / 2 + 0.11, 0.15, 8, 22, PI), gm.std({ color: PLAY.cream, roughness: 0.8 }, 0.1), 0, h, 0)
  head.scale.set(1, 1, 1.9)
  mesh(g, new BoxGeometry(w + 0.22, 0.46, 0.28), gm.std({ color: PLAY.cream, roughness: 0.8 }, 0.1), 0, h + 0.23, 0)
  for (const s of [-1, 1]) mesh(g, new PlaneGeometry(w - 0.1, 0.36), panel(gm, key, 768, 192, paint, 1.2), 0, h + 0.23, s * 0.145, false).rotation.y = s > 0 ? 0 : PI
  return g
}

/** The interactive floor: a projected ring of shapes, with its projector on the ceiling. */
export function interactiveFloor(gm: GameMaterials, p: Object3D, x: number, z: number, r: number, top: number) {
  const g = at(p, x, 0, z)
  const art = panel(gm, 'kp_floor', 512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    const grd = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    grd.addColorStop(0, '#9fe6ff')
    grd.addColorStop(0.7, '#4aa6d8')
    grd.addColorStop(1, '#13324a')
    c.fillStyle = grd
    c.beginPath()
    c.arc(w / 2, h / 2, w / 2, 0, 7)
    c.fill()
    const tones = ['#ffd23f', '#ff8a5c', '#7cff9c', '#ffffff']
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2
      const rr = w * (0.16 + ((i * 7) % 5) * 0.06)
      c.fillStyle = tones[i % tones.length]
      c.globalAlpha = 0.85
      c.beginPath()
      c.arc(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr, w * 0.035, 0, 7)
      c.fill()
    }
    c.globalAlpha = 1
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.font = `800 ${w * 0.07}px "Manrope Variable", Arial`
    c.fillText('CATCH THE STARS', w / 2, h * 0.54)
  }, 1.1)
  const disc = mesh(g, new CylinderGeometry(r, r, 0.004, 48), art, 0, 0.016, 0, false)
  disc.name = 'button_kids_floor'
  // The projector overhead.
  mesh(g, new CylinderGeometry(0.006, 0.006, top - 2.6, 4), gm.blackSteel, 0, (top + 2.6) / 2, 0, false)
  const proj = at(g, 0, 2.5, 0)
  mesh(proj, new BoxGeometry(0.3, 0.16, 0.26), gm.glossBlack, 0, 0, 0, false)
  mesh(proj, new CylinderGeometry(0.05, 0.05, 0.06, 14), gm.lit('#cfe9ff', 1.4), 0, -0.1, 0, false)
  return g
}

/** A play tree: a soft trunk with felt canopy discs, for the toddlers' corner. */
export function playTree(gm: GameMaterials, p: Object3D, x: number, z: number, h = 1.9) {
  const g = at(p, x, 0, z)
  mesh(g, new LatheGeometry([[0.16, 0], [0.12, 0.3], [0.1, 0.8], [0.09, h * 0.7], [0.07, h * 0.78]].map(([r, y]) => new Vector2(r, y)), 14), gm.std({ color: '#b08a63', roughness: 0.9 }, 0.04), 0, 0, 0)
  const canopy = [[0.0, h * 0.74, 0.5, PLAY.sage], [0.3, h * 0.86, 0.36, '#9dba8e'], [-0.28, h * 0.9, 0.32, PLAY.sage], [0.05, h * 0.98, 0.3, '#b3cc9f']] as const
  for (const [dx, y, r, c] of canopy) {
    const ballc = mesh(g, new SphereGeometry(r, 14, 10), gm.std({ color: c, roughness: 0.95 }, 0.02), dx, y, dx * 0.4)
    ballc.scale.set(1, 0.7, 1)
  }
  return g
}
