import type { Material, Object3D } from 'three'
import type { Room } from './parts'

export function buildWallTv(
  r: Room,
  g: Object3D,
  frame: Material,
  screen: Material,
  wall: { axis: 'u' | 'v'; at: number; center: number; y: number; width: number; height: number },
) {
  const border = 0.035
  const depth = 0.045
  const a0 = wall.center - wall.width / 2
  const a1 = wall.center + wall.width / 2
  const y0 = wall.y - wall.height / 2
  const y1 = wall.y + wall.height / 2
  const span = (mat: Material, along0: number, along1: number, bottom: number, top: number, face0: number, face1: number) => {
    if (wall.axis === 'v') r.span(g, mat, along0, along1, bottom, top, face0, face1)
    else r.span(g, mat, face0, face1, bottom, top, along0, along1)
  }

  span(frame, a0, a1, y0, y1, wall.at, wall.at + depth)
  span(screen, a0 + border, a1 - border, y0 + border, y1 - border, wall.at + depth, wall.at + depth + 0.008)
}

export function buildMiniFridge(
  r: Room,
  g: Object3D,
  materials: { body: Material; bezel: Material; door: Material; handle: Material },
  fridge: { u: number; v: number; width: number; height: number; depth: number; y?: number },
) {
  const u0 = fridge.u - fridge.width / 2
  const u1 = fridge.u + fridge.width / 2
  const y0 = fridge.y ?? 0.04
  const y1 = y0 + fridge.height
  const front = fridge.v + fridge.depth

  r.span(g, materials.body, u0, u1, y0, y1, fridge.v, front)
  r.span(g, materials.bezel, u0 + 0.012, u1 - 0.012, y0 + 0.018, y1 - 0.018, front, front + 0.012)
  r.span(g, materials.door, u0 + 0.026, u1 - 0.026, y0 + 0.032, y1 - 0.032, front + 0.012, front + 0.02)
  r.span(g, materials.bezel, u0 + 0.03, u1 - 0.03, y0 + fridge.height * 0.69, y0 + fridge.height * 0.69 + 0.012, front + 0.02, front + 0.024)
  r.span(g, materials.handle, u1 - 0.065, u1 - 0.045, y0 + fridge.height * 0.28, y0 + fridge.height * 0.72, front + 0.022, front + 0.04)
}
