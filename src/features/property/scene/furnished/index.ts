import type { FurnishedDesign } from '../../../../api/types'
import { whenIdle } from '../../../../lib/idle'
import type { BasementSpec } from './basement'
import { buildKalakalA01, SITE as KALAKAL_A01_SITE } from './kalakalA01'
import { A01_BASEMENT } from './kalakalA01/basement'
import { buildKalakalClubhouse, PLOT as KALAKAL_CLUBHOUSE_PLOT, SITE as KALAKAL_CLUBHOUSE_SITE } from './kalakalClubhouse'
import { buildKalakalHotel, SITE as KALAKAL_HOTEL_SITE } from './kalakalHotel'
import { HOTEL_BASEMENT } from './kalakalHotel/basement'
import { buildKalakalHospital, SITE as KALAKAL_HOSPITAL_SITE } from './kalakalHospital'
import { HOSPITAL_BASEMENT } from './kalakalHospital/basement'
import { buildKalakalD65, SITE as KALAKAL_D65_SITE } from './kalakalD65'
import { buildKalakalMall, SITE as KALAKAL_MALL_SITE } from './kalakalMall'
import { MALL_BASEMENT } from './kalakalMall/basement'
import { buildNyshasHaven, SITE as NYSHAS_HAVEN_SITE } from './nyshasHaven'
import { DETAIL_RADIUS, LIVE_ON_PLAN, mergeStatic, prepareRaycastGradually } from './optimize'
import type { FurnishedModel } from './shared'

export type { FurnishedModel }

interface FurnishedDesignEntry {
  build: () => FurnishedModel
  /** Extent of the landscaped grounds, for the plinth and camera bounds. */
  site: { minX: number; maxX: number; minZ: number; maxZ: number }
  /** The design plants its own boundary, so the scene adds no hedge of trees around the plot. */
  landscaped?: boolean
  /** Builds the home for its plot on the master plan, without the surroundings the plan already draws. */
  buildOnPlot?: () => FurnishedModel
  /**
   * Built once, its static parts merged into one mesh per material and its raycast trees prepared,
   * then kept: re-entering the property is instant. For designs with thousands of small parts.
   */
  optimized?: boolean
  /** Basement parking levels under the building (see basement/), for the camera and the section view. */
  basement?: BasementSpec
  /**
   * For a design much taller than the usual few storeys: its highest point, metres. The camera's
   * pivot may then rise to half of it (otherwise it stays below 14 m), so its upper floors can be
   * looked at and orbited.
   */
  height?: number
  /**
   * For a design standing on a master plan's amenity site: where the site's first corner (the
   * amenity polygon's first point) lies in the model's own frame. The plan places the model by it.
   */
  siteCorner?: [number, number]
}

/** Every furnished design: how to build it, and the extent of its landscaped grounds. */
export const FURNISHED_DESIGNS: Record<FurnishedDesign, FurnishedDesignEntry> = {
  'nyshas-haven': { build: buildNyshasHaven, site: NYSHAS_HAVEN_SITE, landscaped: true },
  'kalakal-d65': { build: () => buildKalakalD65(), buildOnPlot: () => buildKalakalD65(false), site: KALAKAL_D65_SITE, landscaped: true, optimized: true },
  'kalakal-mall': { build: () => buildKalakalMall(), buildOnPlot: () => buildKalakalMall(false), site: KALAKAL_MALL_SITE, landscaped: true, optimized: true, basement: MALL_BASEMENT },
  'kalakal-hotel': { build: () => buildKalakalHotel(), buildOnPlot: () => buildKalakalHotel(false), site: KALAKAL_HOTEL_SITE, landscaped: true, optimized: true, basement: HOTEL_BASEMENT },
  'kalakal-a01': { build: () => buildKalakalA01(), buildOnPlot: () => buildKalakalA01(false), site: KALAKAL_A01_SITE, landscaped: true, optimized: true, basement: A01_BASEMENT },
  'kalakal-clubhouse': { build: () => buildKalakalClubhouse(), buildOnPlot: () => buildKalakalClubhouse(false), siteCorner: KALAKAL_CLUBHOUSE_PLOT[0], site: KALAKAL_CLUBHOUSE_SITE, landscaped: true, optimized: true },
  'kalakal-hospital': { build: () => buildKalakalHospital(), buildOnPlot: () => buildKalakalHospital(false), site: KALAKAL_HOSPITAL_SITE, landscaped: true, optimized: true, basement: HOSPITAL_BASEMENT },
}

const built = new Map<string, FurnishedModel>()

/** Whether a design's model has been built and kept already, so it is there without building. */
export const isBuilt = (design: FurnishedDesign, onPlot = false) => built.has(`${design}${onPlot ? ':plot' : ''}`)

/** Whether a design's model is kept between visits (see `optimized`). */
export const isCached = (design: FurnishedDesign) => !!FURNISHED_DESIGNS[design].optimized

/**
 * The model for a design: on its own site, or (`onPlot`) for its plot on the master plan.
 * Optimised designs are built once and reused; others are built fresh for each visit.
 */
export function furnishedModel(design: FurnishedDesign, onPlot = false): FurnishedModel {
  const entry = FURNISHED_DESIGNS[design]
  const build = onPlot ? entry.buildOnPlot! : entry.build
  if (!entry.optimized) return build()
  const key = `${design}${onPlot ? ':plot' : ''}`
  let model = built.get(key)
  if (!model) {
    const mark = import.meta.env.DEV ? performance.now() : 0
    model = build()
    if (import.meta.env.DEV) console.log(`[perf] build ${key}: ${Math.round(performance.now() - mark)} ms`)
    const merged = import.meta.env.DEV ? performance.now() : 0
    if (onPlot) mergeStatic(model.root, LIVE_ON_PLAN, DETAIL_RADIUS)
    else mergeStatic(model.root)
    if (import.meta.env.DEV) console.log(`[perf] mergeStatic ${key}: ${Math.round(performance.now() - merged)} ms`)
    // Off the critical path: the model goes on screen first, its raycast trees catch up behind it
    // (the biggest meshes first, so picking is fast straight away). A walk waits for the rest.
    prepareRaycastGradually(model.root)
    built.set(key, model)
  }
  return model
}

/** Builds an optimised design's model in idle time, so entering the property doesn't stall. */
export function prewarmFurnished(design: FurnishedDesign, onPlot = false) {
  if (!FURNISHED_DESIGNS[design].optimized || built.has(`${design}${onPlot ? ':plot' : ''}`)) return
  whenIdle(() => furnishedModel(design, onPlot))
}
