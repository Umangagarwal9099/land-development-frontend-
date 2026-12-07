import { useMemo } from 'react'
import type { Point2 } from '../../../api/types'
import { Daylight, Planting } from '../../../stage/outdoor/DaylightScene'
import type { TreeKind, TreeSpot } from '../../../stage/outdoor/trees'

interface Box {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

interface Props {
  /** The building's site: its own grounds, roads and approaches, as the design models them. */
  site: Box
  radius: number
  /** The design's highest point, which the sun's shadow must reach. */
  top: number
  /** Over a basement, the land is left open (see Daylight). */
  hole?: Box
  /** A plot hedge (for designs without grounds of their own), planted as real trees. */
  hedge: Point2[]
}

/**
 * A single building in the open on a clear day: the same sky, sun and land as the master plan's
 * outdoor view, with trees scattered over the land round about. They keep well clear of the site,
 * so the roads and approaches the design models at its edges stay open.
 */
export function PropertyOutdoor({ site, radius, top, hole, hedge }: Props) {
  const trees = useMemo(() => surroundingTrees(site, radius), [site, radius])
  const hedgeTrees = useMemo<TreeSpot[]>(() => hedge.map(([x, z], i) => ({ kind: i % 3 === 0 ? 'columnar' : 'canopy', x, z, scale: 0.7 })), [hedge])
  return (
    <>
      {/* The sky and land reach as far as the camera's far plane (40 radii) allows. */}
      <Daylight site={site} top={top} radius={radius} skyRadius={radius * 34} landSize={radius * 64} hole={hole} under="sunk" />
      <Planting spots={hedgeTrees} castShadow />
      <Planting spots={trees.near} castShadow />
      <Planting spots={trees.far} />
    </>
  )
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Clumps and single trees on the open land, thinning with distance; none within the site's margin. */
function surroundingTrees(site: Box, radius: number) {
  const rand = rng(9157)
  const margin = 14
  const cx = (site.minX + site.maxX) / 2
  const cz = (site.minZ + site.maxZ) / 2
  const clear = ([x, z]: Point2) => x < site.minX - margin || x > site.maxX + margin || z < site.minZ - margin || z > site.maxZ + margin
  const near: TreeSpot[] = []
  const far: TreeSpot[] = []
  const reach = radius * 14
  for (let k = 0; k < 160; k++) {
    const ang = rand() * Math.PI * 2
    const dist = radius * 1.1 + Math.pow(rand(), 0.9) * reach
    const c: Point2 = [cx + Math.cos(ang) * dist, cz + Math.sin(ang) * dist]
    const count = rand() < 0.35 ? 1 : 3 + Math.floor(rand() * 8)
    const spread = 5 + rand() * 16
    for (let i = 0; i < count; i++) {
      const p: Point2 = [c[0] + (rand() - 0.5) * spread * 2, c[1] + (rand() - 0.5) * spread * 2]
      if (!clear(p)) continue
      const r = rand()
      const kind: TreeKind = r < 0.45 ? 'spreading' : r < 0.9 ? 'canopy' : 'columnar'
      const spot = { kind, x: p[0], z: p[1], scale: 0.75 + rand() * 0.5 }
      // Only trees near the site can cast into the sun's shadow, which is framed to the site.
      ;(Math.hypot(p[0] - cx, p[1] - cz) < radius * 2 ? near : far).push(spot)
    }
  }
  return { near, far }
}
