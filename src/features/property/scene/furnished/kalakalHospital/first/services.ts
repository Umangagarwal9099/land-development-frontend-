import { Group, LatheGeometry, Mesh, RingGeometry, Vector2, type Material } from 'three'
import type { FirstRoom } from './plan'
import { box3, card, door, floorOf, light, tileCeiling, type SA } from '../ground/parts'

function wc(a: SA, x: number, z: number, name: string) {
  const { h, x: mats } = a
  const unit = h.at(x, z, 0, a.fl)
  h.soft(unit, 0.36, 0.3, 0.54, 0.12, mats.porcelain, 0, 0.32, 0.27)
  h.soft(unit, 0.37, 0.025, 0.46, 0.1, mats.porcelain, 0, 0.48, 0.3)
  const seat = new Mesh(new RingGeometry(0.14, 0.19, 32), mats.porcelain)
  seat.position.set(0, 0.5, 0.3)
  seat.rotation.x = -Math.PI / 2
  unit.add(seat)
  const lid = new Group()
  lid.name = `door_hotel_school_${name}_lid`
  lid.userData.label = 'Toilet lid'
  lid.userData.verbs = ['Lift', 'Lower']
  lid.userData.axis = 'x'
  lid.userData.openAngle = -1.5
  lid.position.set(0, 0.5, 0.07)
  unit.add(lid)
  h.soft(lid, 0.37, 0.025, 0.46, 0.1, mats.porcelain, 0, 0, 0.23).userData.front = true
  card(a, unit, 'Wall-hung WC', a.place, 'A commercial-grade wall-hung WC with concealed cistern, compact laminate cubicle and stainless hardware.', ['Dual-flush concealed cistern', 'Compact laminate privacy partitions'], `${name}_wc`)
}

interface WCSetup {
  count: number
  urinals?: number
  finish: Material
}

function buildWashroom(a: SA, room: FirstRoom, setup: WCSetup, id: string) {
  const { h, g, s, x: mats } = a
  const r = room.rects[0]
  const x0 = r.x0 + 0.24
  const x1 = r.x1 - 0.24
  const z0 = r.z0 + 0.24
  const z1 = r.z1 - 0.24
  floorOf(a, s.wetFloor, r)
  tileCeiling(a, r, 2.82, 2, 0.12)
  light(a, (x0 + x1) / 2, (z0 + z1) / 2, 2.62, 3.2, 6)
  h.span(g, s.tileWall, x0, x0 + 0.01, a.fl, a.fl + 2.4, z0, z1)
  h.span(g, s.tileWall, x1 - 0.01, x1, a.fl, a.fl + 2.4, z0, z1)
  h.span(g, s.tileWall, x0, x1, a.fl, a.fl + 2.4, z0, z0 + 0.01)
  h.span(g, s.tileWall, x0, x1, a.fl, a.fl + 2.4, z1 - 0.01, z1)

  const cols = setup.count
  const cubicleWidth = Math.min(0.95, (x1 - x0 - 0.2) / cols)
  const cubicleDepth = 1.42
  const cubicleStart = x0 + (x1 - x0 - cols * cubicleWidth) / 2
  const front = z0 + cubicleDepth
  for (let i = 0; i <= cols; i++) {
    const x = cubicleStart + i * cubicleWidth
    h.span(g, setup.finish, x - 0.012, x + 0.012, a.fl + 0.16, a.fl + 2.0, z0, front)
  }
  h.span(g, mats.chrome, cubicleStart, cubicleStart + cols * cubicleWidth, a.fl + 2, a.fl + 2.04, front - 0.025, front + 0.015)
  for (let i = 0; i < cols; i++) {
    const left = cubicleStart + i * cubicleWidth
    const doorWidth = Math.min(0.62, cubicleWidth - 0.18)
    const doorStart = left + (cubicleWidth - doorWidth) / 2
    h.span(g, setup.finish, left + 0.012, doorStart, a.fl + 0.16, a.fl + 1.95, front - 0.012, front + 0.012)
    h.span(g, setup.finish, doorStart + doorWidth, left + cubicleWidth - 0.012, a.fl + 0.16, a.fl + 1.95, front - 0.012, front + 0.012)
    door(a, g, {
      name: `${id}_cubicle_${i}`,
      label: 'Washroom cubicle',
      hinge: [doorStart, front],
      dir: [1, 0],
      swing: [0, -1],
      width: doorWidth,
      height: 1.85,
      y: a.fl + 0.16,
      leaf: setup.finish,
      t: 0.025,
      handle: mats.chrome,
    })
    wc(a, left + cubicleWidth / 2, z0 + 0.12, `${id}_${i}`)
  }

  if (setup.urinals) {
    for (let i = 0; i < setup.urinals; i++) {
      const z = front + 0.5 + i * 0.78
      h.soft(g, 0.24, 0.58, 0.34, 0.08, mats.porcelain, x1 - 0.23, a.fl + 1.0, z)
      h.cyl(g, 0.012, 0.012, 0.38, mats.chrome, x1 - 0.07, a.fl + 1.52, z, 10)
      h.span(g, setup.finish, x1 - 0.52, x1 - 0.04, a.fl + 0.55, a.fl + 1.55, z + 0.32, z + 0.35)
    }
  }

  const basinCount = Math.max(1, Math.min(3, Math.floor((z1 - z0) / 1.3)))
  const vanityX = x0 + 0.38
  const vanityZ0 = z0 + cubicleDepth + 0.45
  const vanityZ1 = Math.min(z1 - 0.3, vanityZ0 + 0.62)
  h.span(g, s.solid, vanityX - 0.3, vanityX + 0.25, a.fl + 0.67, a.fl + 0.82, vanityZ0, vanityZ1)
  h.span(g, a.f.mirror, vanityX - 0.31, vanityX - 0.29, a.fl + 1.1, a.fl + 2.15, vanityZ0, vanityZ1)
  const basin = new LatheGeometry(
    [new Vector2(0, 0.006), new Vector2(0.09, 0.012), new Vector2(0.16, 0.04), new Vector2(0.18, 0.08), new Vector2(0.13, 0.11), new Vector2(0, 0.12)],
    28,
  )
  for (let i = 0; i < basinCount; i++) {
    const z = vanityZ0 + ((i + 0.5) * (vanityZ1 - vanityZ0)) / basinCount
    const bowl = new Mesh(basin, mats.porcelain)
    bowl.position.set(vanityX, a.fl + 0.78, z)
    g.add(bowl)
    h.cyl(g, 0.015, 0.015, 0.2, mats.chrome, vanityX - 0.08, a.fl + 0.93, z, 12)
    h.soft(g, 0.11, 0.18, 0.08, 0.015, s.white, vanityX - 0.26, a.fl + 1.0, z + 0.24)
  }
  card(a, box3(vanityX - 0.32, a.fl + 0.65, vanityZ0, vanityX + 0.28, a.fl + 2.2, vanityZ1), 'Washbasin and mirror', room.name, 'A solid-surface vanity with ceramic basins, touch-free taps, a full-width mirror and easy-clean porcelain finishes.', [`${basinCount} basin${basinCount === 1 ? '' : 's'}`, 'Sensor taps', 'Slip-resistant porcelain floor'], `${id}_vanity`)
}

export function buildServices(a: SA, room: FirstRoom, idPrefix = '') {
  const id = idPrefix ? `${idPrefix}_${room.key}` : room.key
  if (room.key === 'water') {
    const { h, g, s, x: mats } = a
    const r = room.rects[0]
    floorOf(a, s.porcelain, r)
    tileCeiling(a, r, 2.82, 2, 0.12)
    light(a, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, 2.6, 2.8, 5)
    const x = r.x0 + 0.55
    const z = (r.z0 + r.z1) / 2
    h.box(g, 1.0, 1.15, 0.48, mats.steel, x, a.fl + 0.575, z)
    h.box(g, 1.02, 0.04, 0.5, s.charcoal, x, a.fl + 1.18, z)
    for (const [i, y] of [0.78, 0.98].entries()) {
      h.cyl(g, 0.02, 0.02, 0.24, mats.chrome, x + 0.35, a.fl + y, z - 0.26, 12)
      h.cyl(g, 0.018, 0.018, 0.18, mats.chrome, x + 0.35, a.fl + y + 0.12, z - 0.17, 12)
      h.soft(g, 0.25, 0.18, 0.18, 0.02, mats.porcelain, x - 0.3, a.fl + y - 0.02, z - 0.12)
      card(a, box3(x - 0.5, a.fl + y - 0.15, z - 0.4, x + 0.5, a.fl + y + 0.25, z + 0.28), i === 0 ? 'Accessible bottle filler' : 'Filtered drinking water', room.name, 'A chilled, filtered drinking-water point with a bottle-filling spout and a lower accessible-height basin.', ['RO + UV filtration', 'Two drinking heights', 'Stainless-steel cabinet'], `${id}_water_station_${i}`)
    }
    return
  }
  const setup: WCSetup = room.key === 'boys_wc'
    ? { count: 2, urinals: 2, finish: a.s.laminateSky }
    : room.key === 'girls_wc'
      ? { count: 3, finish: a.s.laminateClay }
      : { count: 2, finish: a.s.laminateNavy }
  buildWashroom(a, room, setup, id)
}
