import { Group, type Object3D } from 'three'
import { Tris } from '../kalakalMall/skin'
import type { HotelCtx } from './ctx'
import { BACK_BLOCK, backTop, PODIUM_ROOF, superellipse } from './plan'
import { overrunBox } from './liftOverrun'
import { band, cap, fins, path, rail, type PP } from './shell'

/*
 * The floors behind the drum: a rounded block of four storeys on the podium's roof, reaching
 * forward to the drum's back, glazed and banded like the drum itself (black glass on silver
 * mullions at 1.5 m, a silver band at every floor, a fine transom halfway up each storey), with a
 * silver parapet round its roof.
 */
export function buildBackBlock(ctx: HotelCtx, parent: Object3D) {
  const { c, k } = ctx
  const g = new Group()
  g.name = 'back_block'
  parent.add(g)
  const { x, z, hx, hz, floors, floor } = BACK_BLOCK
  const plan = superellipse(x, z, hx, hz, 3.2, 120)
  const p = path(plan, 'closed')
  const top = backTop()
  const glass = new Tris()
  const bands = new Tris()
  // Where the guest lifts' enclosure stands against the block's rounded corner (liftOverrun.ts),
  // it is the block's face on the floors it covers, so the glass stops at it there.
  const cut = overrunBox()
  const runs = outside(p, (q) => q.x > cut.x0 - 0.05 && q.x < cut.x1 + cut.t + 0.05 && q.z > cut.z0 - 0.05 && q.z < cut.z1 + cut.t + 0.05)
  for (let i = 0; i < floors; i++) {
    const y0 = PODIUM_ROOF + i * floor
    const y1 = y0 + floor
    for (const r of y1 + 0.3 <= cut.y1 + 0.15 ? runs : [p]) {
      band(glass, r, 0, y0, y1 - 0.45)
      fins(k, g, r, 0.07, y0, y1 - 0.45, 1.5, 0.07, 0.16, c.fin, false)
      // The silver band over each floor's slab, and a fine transom halfway up the glass.
      rail(bands, r, -0.05, 0.12, y1 - 0.5, y1 + 0.3, false)
      rail(bands, r, 0.0, 0.06, y0 + floor / 2, y0 + floor / 2 + 0.05, false)
    }
  }
  // The roof inside a silver parapet.
  rail(bands, p, -0.05, 0.14, top - 0.05, top + 0.75, false)
  cap(bands, plan, top - 0.05, false)
  const roof = new Tris()
  cap(roof, plan, top + 0.4, true)
  roof.mesh(c.roof, g, 'back_block_roof', false)
  glass.mesh(c.darkGlass, g, 'back_block_glass', false)
  bands.mesh(c.silver, g, 'back_block_bands')
}

/** The runs of a closed path that lie outside a region, each an open path of its own. */
function outside(p: PP[], inRegion: (q: PP) => boolean): PP[][] {
  const n = p.length - 1
  const start = p.findIndex((q) => !inRegion(q))
  if (start < 0) return []
  if (!p.some((q) => inRegion(q))) return [p]
  const out: PP[][] = []
  let run: PP[] = []
  // Each run measured afresh from its own start (a run may cross the outline's seam).
  const keep = () => {
    if (run.length > 1) {
      let s = 0
      out.push(run.map((q, i) => ({ ...q, s: i ? (s += Math.hypot(q.x - run[i - 1].x, q.z - run[i - 1].z)) : 0 })))
    }
    run = []
  }
  for (let k = 0; k <= n; k++) {
    const q = p[(start + k) % n]
    if (inRegion(q)) keep()
    else run.push(q)
  }
  keep()
  return out
}
