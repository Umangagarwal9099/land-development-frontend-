import { Group, Vector3, type Material, type Object3D } from 'three'
import { arcRing } from '../lobby/parts'
import { cabinetDoor, drawer, info, lamp, toggle, type Area } from './interact'
import { ADMIN, FL, GM, WT } from './plan'

/*
 * The two cabins off the south corridor: Administration & Accounts, and the General Manager's.
 *
 * Both are carpeted in a charcoal loop pile, plastered warm white, and glazed along the podium's
 * south face behind roller blinds. Every drawer runs out, every cupboard opens, every screen can
 * be switched off and on, and each piece of equipment explains itself when tapped.
 */

const PI = Math.PI
const SOUTH_FACE = ADMIN.x0 + 0.06

/* ---------- shared pieces ---------- */

/** The window wall along the podium's south face: glass in slim bronze frames, roller blinds half down. */
function windowWall(a: Area, z0: number, z1: number, height: number) {
  const { h, f, x, g } = a
  const xg = SOUTH_FACE
  h.panel(g, x.glassPartition, xg, xg + 0.012, FL + 0.08, FL + height - 0.05, z0, z1)
  const n = Math.max(2, Math.round((z1 - z0) / 1.5))
  for (let i = 0; i <= n; i++) {
    const z = z0 + (i * (z1 - z0)) / n
    h.span(g, f.bronze, xg - 0.02, xg + 0.03, FL, FL + height, z - 0.025, z + 0.025)
  }
  h.span(g, f.stoneDark, xg, xg + 0.25, FL, FL + 0.08, z0, z1)
  // A blind a bay, each at its own height, in a recessed head box.
  h.span(g, f.bronze, xg + 0.02, xg + 0.14, FL + height - 0.12, FL + height, z0, z1)
  for (let i = 0; i < n; i++) {
    const za = z0 + (i * (z1 - z0)) / n + 0.04
    const zb = z0 + ((i + 1) * (z1 - z0)) / n - 0.04
    const drop = 0.9 + ((i * 37) % 5) * 0.12
    h.panel(g, x.blind, xg + 0.08, xg + 0.09, FL + height - 0.12 - drop, FL + height - 0.12, za, zb)
    h.span(g, f.bronze, xg + 0.075, xg + 0.095, FL + height - 0.15 - drop, FL + height - 0.12 - drop, za, zb)
  }
}

/** A task chair: five-star base on castors, gas lift, mesh back, upholstered seat. Facing local +z. */
function taskChair(a: Area, p: Object3D, x: number, z: number, ry: number, seat: Material) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, FL, z)
  c.rotation.y = ry
  p.add(c)
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * PI * 2
    const arm = h.box(c, 0.3, 0.03, 0.04, m.plastic, Math.cos(t) * 0.15, 0.085, Math.sin(t) * 0.15)
    arm.rotation.y = -t
    h.sphere(c, 0.025, m.plastic, Math.cos(t) * 0.3, 0.03, Math.sin(t) * 0.3)
  }
  h.cyl(c, 0.025, 0.03, 0.34, m.steelDark, 0, 0.27, 0, 12)
  h.soft(c, 0.5, 0.08, 0.48, 0.03, seat, 0, 0.48, 0.02)
  h.box(c, 0.05, 0.4, 0.04, m.plastic, 0, 0.6, -0.22)
  h.soft(c, 0.46, 0.52, 0.04, 0.02, m.mesh, 0, 0.86, -0.25).rotation.x = -0.12
  for (const s of [-1, 1]) {
    h.box(c, 0.04, 0.2, 0.04, m.plastic, s * 0.26, 0.6, 0)
    h.soft(c, 0.06, 0.03, 0.26, 0.01, m.plastic, s * 0.26, 0.71, 0.02)
  }
  return c
}

/** A monitor on a stand, its screen switched on, facing local +z from (x, z) at desk height. */
function monitor(a: Area, p: Object3D, x: number, z: number, y: number, ry: number, screen: Material, name: string) {
  const { h, x: m } = a
  const c = new Group()
  c.position.set(x, y, z)
  c.rotation.y = ry
  p.add(c)
  h.box(c, 0.22, 0.012, 0.16, m.plastic, 0, 0.006, 0)
  h.box(c, 0.04, 0.3, 0.03, m.plastic, 0, 0.16, -0.04)
  h.box(c, 0.6, 0.36, 0.03, m.plastic, 0, 0.36, -0.01)
  const face = h.box(c, 0.57, 0.33, 0.004, screen, 0, 0.36, 0.006)
  const off = h.box(c, 0.57, 0.33, 0.004, m.blackGlass, 0, 0.36, 0.0062)
  off.visible = false
  const power = toggle(c, `${name}_screen`, 'Monitor', true, (on) => {
    face.visible = on
    off.visible = !on
  })
  // The switch's grip: the power key on the bezel.
  h.box(power, 0.02, 0.02, 0.01, m.indicator, 0.27, 0.2, 0.01).userData.front = true
  // Keyboard and mouse before it.
  h.box(c, 0.44, 0.02, 0.14, m.plastic, 0, 0.01, 0.3)
  h.soft(c, 0.06, 0.03, 0.1, 0.015, m.plastic, 0.3, 0.015, 0.3)
  return c
}

/**
 * A desk: a walnut top on bronze-black steel legs, a modesty panel, and a three-drawer pedestal
 * whose drawers run out. Built with the user's side at local −z (they face +z, across the top).
 */
function desk(a: Area, p: Object3D, name: string, cx: number, cz: number, ry: number, w: number, d: number, top: Material) {
  const { h, f, x } = a
  const g = new Group()
  g.position.set(cx, FL, cz)
  g.rotation.y = ry
  p.add(g)
  h.box(g, w, 0.035, d, top, 0, 0.74, 0)
  for (const s of [-1, 1]) {
    h.box(g, 0.05, 0.72, d - 0.1, x.steelDark, s * (w / 2 - 0.05), 0.36, 0)
  }
  h.box(g, w - 0.14, 0.34, 0.018, f.walnut, 0, 0.5, d / 2 - 0.06)
  // The pedestal under the right of the top, its drawers facing the user.
  const px = w / 2 - 0.3
  h.box(g, 0.42, 0.62, d - 0.16, f.walnut, px, 0.34, 0.02)
  for (let i = 0; i < 3; i++) {
    const y = 0.56 - i * 0.2
    drawer(a, g, `${name}_${i}`, i === 0 ? 'Desk drawer' : 'Filing drawer', [px, y, -0.05], [0.38, 0.17, d - 0.3], f.walnut, [0, -1], 0.32)
  }
  return g
}

/** A four-drawer filing cabinet against a wall, its drawers facing (ox, oz). */
function filing(a: Area, p: Object3D, name: string, cx: number, cz: number, out: [number, number], body: Material) {
  const { h } = a
  const w = 0.47
  const d = 0.62
  const across = out[0] !== 0
  h.box(p, across ? d : w, 1.32, across ? w : d, body, cx, FL + 0.66, cz)
  for (let i = 0; i < 4; i++) {
    const y = FL + 1.16 - i * 0.31
    drawer(a, p, `${name}_${i}`, 'Filing cabinet drawer', [cx + out[0] * 0.01, y, cz + out[1] * 0.01], [w - 0.03, 0.28, d - 0.02], body, out, 0.5)
  }
}

/** A tall two-door cupboard, shelves of box files inside, its doors opening towards (ox, oz). */
function cupboard(a: Area, p: Object3D, name: string, cx: number, cz: number, w: number, out: [number, number], body: Material) {
  const { h, x } = a
  const d = 0.45
  const across = out[0] !== 0
  const H = 2.1
  // The carcass: back, sides, top and shelves, open towards the room.
  const at = (u: number, o: number) => (across ? [cx + out[0] * o, cz + u] : [cx + u, cz + out[1] * o]) as [number, number]
  const box = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, m: Material) => {
    const [ax, az] = at(u0, o0)
    const [bx, bz] = at(u1, o1)
    h.span(p, m, Math.min(ax, bx), Math.max(ax, bx), FL + y0, FL + y1, Math.min(az, bz), Math.max(az, bz))
  }
  box(-w / 2, w / 2, 0, H, -d / 2, -d / 2 + 0.02, body)
  for (const s of [-1, 1]) box(s * w / 2 - (s > 0 ? 0.02 : 0), s * w / 2 + (s < 0 ? 0.02 : 0), 0, H, -d / 2, d / 2 - 0.02, body)
  box(-w / 2, w / 2, H - 0.02, H, -d / 2, d / 2 - 0.02, body)
  box(-w / 2, w / 2, 0, 0.08, -d / 2, d / 2 - 0.02, body)
  for (let i = 1; i < 5; i++) {
    const y = 0.08 + (i * (H - 0.1)) / 5
    box(-w / 2 + 0.02, w / 2 - 0.02, y - 0.02, y, -d / 2 + 0.02, d / 2 - 0.03, body)
    // Box files on the shelf below.
    const n = Math.floor((w - 0.06) / 0.085)
    for (let j = 0; j < n; j++) {
      const u = -w / 2 + 0.05 + j * 0.085
      box(u, u + 0.075, y - (H - 0.1) / 5 + 0.02, y - (H - 0.1) / 5 + 0.33, -d / 2 + 0.05, d / 2 - 0.1, j % 3 === 2 ? x.folderRed : x.folder)
    }
  }
  // The two doors, hinged at the outer edges, closing in the middle.
  const [lx, lz] = at(-w / 2, d / 2)
  const [rx, rz] = at(w / 2, d / 2)
  const dir: [number, number] = across ? [0, 1] : [1, 0]
  cabinetDoor(a, p, `${name}_l`, 'Cupboard', [lx, FL + 0.08, lz], dir, out, w / 2 - 0.005, H - 0.1, body)
  cabinetDoor(a, p, `${name}_r`, 'Cupboard', [rx, FL + 0.08, rz], [-dir[0], -dir[1]], out, w / 2 - 0.005, H - 0.1, body)
}

/* ---------- Administration & Accounts ---------- */

export function buildAdmin(a: Area) {
  const { h, f, x, g } = a
  const R = ADMIN
  const z0 = R.z0 + WT / 2
  const z1 = R.z1 - WT / 2
  const xE = R.x1 - WT / 2
  windowWall(a, z0, z1, R.ceiling)
  // The ceiling: a plaster field with two long recessed linear lights over the desks.
  const y = FL + R.ceiling
  h.plate(g, [[SOUTH_FACE, z0], [xE, z0], [xE, z1], [SOUTH_FACE, z1]], [], y, f.soffit)
  for (const lx of [-10.25, -8.55, -6.1]) {
    h.span(g, f.bronze, lx - 0.06, lx + 0.06, y - 0.03, y, 11.2, 14.4)
    h.span(g, a.lit.led, lx - 0.04, lx + 0.04, y - 0.035, y - 0.025, 11.25, 14.35)
  }
  lamp(a, -9.4, FL + 2.4, 12.7, 4.5, 6.5, '#fff0dc')
  lamp(a, -5.6, FL + 2.4, 12.6, 3.5, 6.0, '#fff0dc')

  // The storage wall along the back: filing cabinets, cupboards of box files, a shelf of binders.
  const sz = z0 + 0.31
  for (let i = 0; i < 4; i++) filing(a, g, `admin_file_${i}`, -11.35 + i * 0.5, sz, [0, 1], x.polyGrey)
  cupboard(a, g, 'admin_cupboard_0', -8.75, z0 + 0.235, 0.9, [0, 1], f.walnut)
  cupboard(a, g, 'admin_cupboard_1', -7.8, z0 + 0.235, 0.9, [0, 1], f.walnut)
  cupboard(a, g, 'admin_cupboard_2', -6.85, z0 + 0.235, 0.9, [0, 1], f.walnut)
  // Open document shelving to the corner, ring binders on it.
  for (let i = 0; i < 5; i++) {
    const sy = FL + 0.1 + i * 0.42
    h.span(g, f.walnut, -6.35, -4.15, sy, sy + 0.025, z0, z0 + 0.35)
    if (i < 4) for (let j = 0; j < 24; j++) h.span(g, j % 4 === 0 ? x.folderRed : x.folder, -6.3 + j * 0.09, -6.3 + j * 0.09 + 0.07, sy + 0.025, sy + 0.34, z0 + 0.03, z0 + 0.31)
  }
  for (const sx of [-6.37, -4.15]) h.span(g, f.walnut, sx - 0.02, sx, FL, FL + 2.0, z0, z0 + 0.35)
  info(a, { min: new Vector3(-6.4, FL, z0), max: new Vector3(-4.1, FL + 2.0, z0 + 0.36) }, { title: 'Document shelving', kind: 'Records · Accounts', body: 'Open walnut shelving for the current year\'s ledgers, GST returns, payroll and purchase files, colour-coded by department: blue for operations, red for statutory returns.', specs: ['5 shelves, 2.2 m wide', 'Current year on open shelves; prior years archived in the cupboards'] }, 'shelving')

  // Four workstations, back to back in a bench, each with a screen, a pedestal and a task chair.
  const benchX = -9.4
  for (const [i, dz] of [[0, 12.2], [1, 13.85]] as [number, number][]) {
    for (const s of [-1, 1]) {
      const cx = benchX + s * 0.4
      // Each side's user sits on the bench's outside, facing in to the screen between them.
      const ry = s < 0 ? PI / 2 : -PI / 2
      desk(a, g, `admin_desk_${i}_${s}`, cx, dz, ry, 1.5, 0.78, f.walnut)
      monitor(a, g, cx - s * 0.12, dz, FL + 0.758, ry - PI, i === 0 ? x.screenSheet : x.screenPms, `admin_${i}_${s}`)
      taskChair(a, g, cx + s * 0.75, dz, ry, f.leather)
    }
    // The bench's screen between the two sides, and its cable spine.
    h.span(g, x.frosted, benchX - 0.01, benchX + 0.01, FL + 0.76, FL + 1.18, dz - 0.74, dz + 0.74)
  }
  // The head of accounts' desk by the door, facing into the room.
  desk(a, g, 'admin_head', -5.95, 12.6, -PI / 2, 1.7, 0.8, f.walnut)
  monitor(a, g, -6.1, 12.6, FL + 0.758, PI / 2, x.screenSheet, 'admin_head')
  taskChair(a, g, -5.25, 12.6, -PI / 2, f.leather)
  for (const vz of [12.1, 13.1]) taskChair(a, g, -6.85, vz, PI / 2, x.mesh)
  // The copier and the safe against the corridor wall.
  const copier = new Group()
  g.add(copier)
  h.span(copier, x.plasticLight, xE - 0.68, xE - 0.04, FL, FL + 1.0, 11.0, 11.62)
  h.span(copier, x.plastic, xE - 0.66, xE - 0.06, FL + 1.0, FL + 1.14, 11.02, 11.6)
  h.span(copier, x.blackGlass, xE - 0.6, xE - 0.4, FL + 1.14, FL + 1.16, 11.05, 11.3)
  for (let i = 0; i < 3; i++) drawer(a, copier, `admin_copier_${i}`, 'Paper tray', [xE - 0.36, FL + 0.2 + i * 0.24, 11.31], [0.6, 0.2, 0.55], x.plasticLight, [-1, 0], 0.35)
  info(a, copier, { title: 'Multifunction copier', kind: 'Office equipment · A3 colour', body: 'The administration office\'s networked copier, printer and scanner: guest folios, statutory returns and the night audit pack are printed here.', specs: ['A3/A4 colour, 45 ppm', 'Secure release by staff card', 'Three paper trays'] }, 'copier')
  const safe = new Group()
  g.add(safe)
  h.span(safe, x.steelDark, xE - 0.62, xE - 0.05, FL, FL + 0.8, 11.75, 12.3)
  const sd = cabinetDoor(a, safe, 'admin_safe', 'Cash safe', [xE - 0.625, FL + 0.04, 11.78], [0, 1], [-1, 0], 0.49, 0.72, x.steelDark)
  a.h.cyl(sd, 0.05, 0.05, 0.03, f.brass, 0.25, 0.42, -0.03, 20).rotation.x = PI / 2
  info(a, safe, { title: 'Cash safe', kind: 'Security · Burglary grade III', body: 'The cashier\'s safe for the day\'s floats and takings, opened by dual control: the head of accounts and the duty manager.', specs: ['Grade III, 120 litres', 'Dual-key and time-lock'] }, 'safe')
  // A plant, and the shade under the furniture.
  h.tree(h.at(-11.2, 14.4, 0, FL), 0, 0, 1.4, 2)
  for (const s of [-1, 1]) for (const dz of [12.2, 13.85]) a.shade(benchX + s * 0.4, dz, 0.9, 0.25)
}

/* ---------- the General Manager's cabin ---------- */

export function buildGM(a: Area) {
  const { h, f, x, g } = a
  const R = GM
  const z0 = R.z0 + WT / 2
  const z1 = R.z1 - WT / 2
  const xE = R.x1 - WT / 2
  windowWall(a, z0, z1, R.ceiling)
  // The ceiling: a plaster field with a lit tray over the desk.
  const y = FL + R.ceiling
  const tray = { x0: -11.2, x1: -7.6, z0: 15.6, z1: 18.8 }
  h.plate(g, [[SOUTH_FACE, z0], [xE, z0], [xE, z1], [SOUTH_FACE, z1]], [[[tray.x0, tray.z0], [tray.x1, tray.z0], [tray.x1, tray.z1], [tray.x0, tray.z1]]], y, f.soffit)
  h.ribbon(g, [[tray.x0, tray.z0], [tray.x1, tray.z0], [tray.x1, tray.z1], [tray.x0, tray.z1]], y - 0.02, y + 0.12, a.lit.led)
  h.plate(g, [[tray.x0, tray.z0], [tray.x1, tray.z0], [tray.x1, tray.z1], [tray.x0, tray.z1]], [], y + 0.12, f.soffitField)
  lamp(a, -9.4, FL + 2.5, 17.2, 4.5, 6.5, '#ffe4c0')
  lamp(a, -5.2, FL + 2.4, 17.6, 3.0, 5.5, '#ffe4c0')
  // A wool rug under the desk group.
  h.span(g, f.rugLounge, -11.0, -7.4, FL - 0.002, FL + 0.012, 15.5, 18.9)

  // The executive desk: a slab of dark marble on a walnut pedestal and a bronze leg, the GM's
  // back to the window; a leather chair behind it, two visitors' chairs before it.
  const dz = 17.2
  h.span(g, f.stoneTop, -10.15, -9.2, FL + 0.72, FL + 0.77, dz - 1.15, dz + 1.15)
  h.span(g, f.walnut, -10.1, -9.25, FL, FL + 0.72, dz + 0.45, dz + 1.1)
  h.span(g, f.bronze, -10.05, -9.3, FL, FL + 0.72, dz - 1.1, dz - 1.04)
  h.span(g, f.walnut, -9.3, -9.25, FL + 0.3, FL + 0.72, dz - 1.05, dz + 0.45)
  for (let i = 0; i < 3; i++) drawer(a, g, `gm_desk_${i}`, i === 0 ? 'Desk drawer' : 'Desk file drawer', [-9.69, FL + 0.6 - i * 0.2, dz + 0.78], [0.62, 0.17, 0.55], f.walnut, [-1, 0], 0.3)
  monitor(a, g, -9.45, dz - 0.35, FL + 0.77, -PI / 2 + 0.25, x.screenPms, 'gm')
  h.span(g, f.leather, -9.95, -9.5, FL + 0.77, FL + 0.775, dz + 0.1, dz + 0.65)
  h.orchid(g, -9.45, dz + 0.85, FL + 0.77, 0.9)
  h.books(g, -9.7, dz - 0.85, FL + 0.77, 2)
  // The GM's chair: a high-backed leather executive chair.
  const chair = taskChair(a, g, -10.75, dz, PI / 2, f.leather)
  h.soft(chair, 0.52, 0.42, 0.06, 0.03, f.leather, 0, 1.25, -0.27).rotation.x = -0.12
  for (const vz of [dz - 0.6, dz + 0.6]) {
    const c = new Group()
    c.position.set(-8.55, FL, vz)
    c.rotation.y = -PI / 2
    g.add(c)
    h.solid(c, arcRing(0, 0, 0.27, 0.34, -1.9, 1.9, 18), 0.08, 0.78, f.boucle, 0.03)
    h.cyl(c, 0.3, 0.3, 0.1, f.boucleDeep, 0, 0.44, 0, 32)
    for (const [lx, lz] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) h.cyl(c, 0.014, 0.01, 0.4, f.bronze, lx, 0.2, lz, 8)
  }
  info(a, { min: new Vector3(-11.1, FL, dz - 1.2), max: new Vector3(-8.2, FL + 1.3, dz + 1.2) }, { title: "General Manager's desk", kind: 'Executive furniture', body: 'A slab of honed dark emperador marble on a walnut pedestal of three drawers and a single bronze leg, with a leather writing pad. The GM sits with the window at their back, visitors facing them across the stone.', specs: ['2.3 × 0.95 m, 40 mm marble top', 'Walnut pedestal with soft-close drawers', 'High-back leather executive chair'] }, 'desk')

  // The credenza under the window, behind the chair: walnut, its doors opening.
  h.span(g, f.walnut, -11.75, -11.3, FL + 0.1, FL + 0.66, 15.5, 18.9)
  h.span(g, f.stoneTop, -11.77, -11.28, FL + 0.66, FL + 0.7, 15.48, 18.92)
  for (let i = 0; i < 4; i++) cabinetDoor(a, g, `gm_credenza_${i}`, 'Credenza', [-11.29, FL + 0.12, 15.5 + i * 0.85], [0, 1], [1, 0], 0.84, 0.52, f.walnut)
  h.object(g, -11.5, 16.1, FL + 0.7, 0.3, true)
  h.books(g, -11.5, 18.2, FL + 0.7, 3)

  // The library wall on the cabin's west side: walnut shelving to the ceiling over cupboards.
  const wz = z0
  const bx0 = -8.0
  const bx1 = xE - 0.1
  h.span(g, f.walnut, bx0, bx1, FL, FL + 0.8, wz, wz + 0.42)
  for (let i = 0; i < 4; i++) cabinetDoor(a, g, `gm_library_${i}`, 'Cupboard', [bx0 + i * ((bx1 - bx0) / 4), FL + 0.06, wz + 0.425], [1, 0], [0, 1], (bx1 - bx0) / 4 - 0.01, 0.68, f.walnut)
  h.span(g, f.stoneTop, bx0, bx1, FL + 0.8, FL + 0.83, wz, wz + 0.44)
  for (let i = 0; i < 5; i++) {
    const sy = FL + 1.25 + i * 0.36
    h.span(g, f.walnut, bx0, bx1, sy, sy + 0.025, wz, wz + 0.3)
    if (i < 4) {
      let bx = bx0 + 0.08
      let n = 0
      while (bx < bx1 - 0.4) {
        const run = 0.25 + ((n * 37) % 7) * 0.06
        if (n % 3 === 1) h.object(g, bx + 0.12, wz + 0.15, sy + 0.025, 0.18, n % 2 === 0)
        else for (let j = 0; j < Math.floor(run / 0.035); j++) h.span(g, [x.folder, f.book, x.folderRed, f.leather][(j + n) % 4], bx + j * 0.035, bx + j * 0.035 + 0.03, sy + 0.025, sy + 0.25 + ((j * 13) % 5) * 0.012, wz + 0.04, wz + 0.26)
        bx += run + 0.12
        n++
      }
    }
  }
  for (const sx of [bx0, bx1 - 0.02]) h.span(g, f.walnut, sx, sx + 0.02, FL + 0.83, FL + R.ceiling - 0.05, wz, wz + 0.3)
  h.span(g, a.lit.led, bx0, bx1, FL + R.ceiling - 0.08, FL + R.ceiling - 0.06, wz + 0.26, wz + 0.29)

  // The meeting table for four by the door, and its chairs.
  const mt = { x: -5.35, z: 17.75 }
  h.cyl(g, 0.55, 0.55, 0.04, f.stoneTop, mt.x, FL + 0.74, mt.z, 48)
  h.cyl(g, 0.06, 0.08, 0.7, f.bronze, mt.x, FL + 0.37, mt.z, 16)
  h.cyl(g, 0.3, 0.32, 0.02, f.bronze, mt.x, FL + 0.01, mt.z, 32)
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * PI * 2 + PI / 4
    const c = new Group()
    c.position.set(mt.x + Math.cos(t) * 0.8, FL, mt.z + Math.sin(t) * 0.8)
    c.rotation.y = Math.atan2(-Math.cos(t), -Math.sin(t))
    g.add(c)
    h.soft(c, 0.46, 0.08, 0.44, 0.03, f.boucle, 0, 0.46, 0)
    h.soft(c, 0.44, 0.38, 0.06, 0.03, f.boucle, 0, 0.72, -0.2).rotation.x = -0.1
    for (const [lx, lz] of [[0.19, 0.18], [-0.19, 0.18], [0.19, -0.18], [-0.19, -0.18]]) h.cyl(c, 0.012, 0.01, 0.42, f.walnut, lx, 0.21, lz, 8)
  }
  info(a, { min: new Vector3(mt.x - 1.2, FL, mt.z - 1.2), max: new Vector3(mt.x + 1.2, FL + 0.9, mt.z + 1.2) }, { title: 'Meeting table', kind: 'Executive furniture', body: 'A round table of dark marble on a bronze column for the GM\'s one-to-ones and the morning briefing with heads of department, with four bouclé chairs on walnut legs.', specs: ['1.1 m diameter', 'Seats four'] }, 'meeting')
  // A framed landscape on the north wall, a floor lamp and a plant.
  h.span(g, f.bronze, -8.0, -6.0, FL + 1.25, FL + 2.35, z1 - 0.04, z1)
  h.panel(g, f.stone, -7.94, -6.06, FL + 1.31, FL + 2.29, z1 - 0.045, z1 - 0.04)
  h.cyl(g, 0.16, 0.18, 0.02, f.bronze, -11.4, FL + 0.01, 15.55, 24)
  h.cyl(g, 0.012, 0.012, 1.45, f.bronze, -11.4, FL + 0.74, 15.55, 8)
  h.cyl(g, 0.18, 0.2, 0.28, a.lit.lamp, -11.4, FL + 1.55, 15.55, 24)
  h.tree(h.at(-4.0, 15.6, 0, FL), 0, 0, 1.6, 3)
  a.shade(-9.7, dz, 1.3, 0.3)
  a.shade(mt.x, mt.z, 0.9, 0.3)
}
