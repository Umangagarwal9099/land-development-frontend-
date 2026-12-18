import type { FurnishedDesign } from '../../../../api/types'
import { quietFor, whenIdle } from '../../../../lib/idle'
import { runSteps, type Steps } from '../../../../lib/steps'
import type { BasementSpec } from './basement'
import { buildKalakalA01, SITE as KALAKAL_A01_SITE } from './kalakalA01'
import { A01_BASEMENT } from './kalakalA01/basement'
import { buildKalakalClubhouse, PLOT as KALAKAL_CLUBHOUSE_PLOT, SITE as KALAKAL_CLUBHOUSE_SITE } from './kalakalClubhouse'
import { buildKalakalHotel, SITE as KALAKAL_HOTEL_SITE } from './kalakalHotel'
import { HOTEL_BASEMENT } from './kalakalHotel/basement'
import { buildKalakalHospital, SITE as KALAKAL_HOSPITAL_SITE } from './kalakalHospital'
import { HOSPITAL_BASEMENT } from './kalakalHospital/basement'
import { buildKalakalD65, kalakalD65Steps, SITE as KALAKAL_D65_SITE } from './kalakalD65'
import { buildKalakalMall, kalakalMallSteps, SITE as KALAKAL_MALL_SITE } from './kalakalMall'
import { MALL_BASEMENT } from './kalakalMall/basement'
import { buildNyshasHaven, SITE as NYSHAS_HAVEN_SITE } from './nyshasHaven'
import { DETAIL_RADIUS, LIVE_ON_PLAN, mergeStatic, prepareRaycastGradually } from './optimize'
import type { FurnishedModel } from './shared'

export type { FurnishedModel }

interface FurnishedDesignEntry {
  build: () => FurnishedModel
  /**
   * The same build in steps (see lib/steps), for a design whose build is long enough to be felt
   * in one piece: it can then be spread over idle moments, or over a loading screen that keeps
   * animating and shows real progress.
   */
  steps?: (onPlot: boolean) => Steps<FurnishedModel>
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
  'kalakal-d65': { build: () => buildKalakalD65(), steps: (onPlot) => kalakalD65Steps(!onPlot), buildOnPlot: () => buildKalakalD65(false), site: KALAKAL_D65_SITE, landscaped: true, optimized: true },
  'kalakal-mall': { build: () => buildKalakalMall(), steps: (onPlot) => kalakalMallSteps(!onPlot), buildOnPlot: () => buildKalakalMall(false), site: KALAKAL_MALL_SITE, landscaped: true, optimized: true, basement: MALL_BASEMENT },
  'kalakal-hotel': { build: () => buildKalakalHotel(), buildOnPlot: () => buildKalakalHotel(false), site: KALAKAL_HOTEL_SITE, landscaped: true, optimized: true, basement: HOTEL_BASEMENT },
  'kalakal-a01': { build: () => buildKalakalA01(), buildOnPlot: () => buildKalakalA01(false), site: KALAKAL_A01_SITE, landscaped: true, optimized: true, basement: A01_BASEMENT },
  'kalakal-clubhouse': { build: () => buildKalakalClubhouse(), buildOnPlot: () => buildKalakalClubhouse(false), siteCorner: KALAKAL_CLUBHOUSE_PLOT[0], site: KALAKAL_CLUBHOUSE_SITE, landscaped: true, optimized: true },
  'kalakal-hospital': { build: () => buildKalakalHospital(), buildOnPlot: () => buildKalakalHospital(false), site: KALAKAL_HOSPITAL_SITE, landscaped: true, optimized: true, basement: HOSPITAL_BASEMENT },
}

const built = new Map<string, FurnishedModel>()

const keyOf = (design: FurnishedDesign, onPlot: boolean) => `${design}${onPlot ? ':plot' : ''}`

/** Whether a design's model has been built and kept already, so it is there without building. */
export const isBuilt = (design: FurnishedDesign, onPlot = false) => built.has(keyOf(design, onPlot))

/** Whether a design's model is kept between visits (see `optimized`). */
export const isCached = (design: FurnishedDesign) => !!FURNISHED_DESIGNS[design].optimized

/** An optimised design's model once its parts are built: merged, kept, its raycast trees queued. */
function finish(design: FurnishedDesign, onPlot: boolean, model: FurnishedModel, started: number) {
  const key = keyOf(design, onPlot)
  if (import.meta.env.DEV) console.log(`[perf] build ${key}: ${Math.round(performance.now() - started)} ms`)
  const merged = import.meta.env.DEV ? performance.now() : 0
  if (onPlot) mergeStatic(model.root, LIVE_ON_PLAN, DETAIL_RADIUS)
  else mergeStatic(model.root)
  if (import.meta.env.DEV) console.log(`[perf] mergeStatic ${key}: ${Math.round(performance.now() - merged)} ms`)
  // Off the critical path: the model goes on screen first, its raycast trees catch up behind it
  // (the biggest meshes first, so picking is fast straight away). A walk waits for the rest.
  prepareRaycastGradually(model.root)
  built.set(key, model)
  return model
}

/**
 * The model for a design: on its own site, or (`onPlot`) for its plot on the master plan, built
 * here and now in one piece. Optimised designs are built once and reused; others are built fresh
 * for each visit. On screen, prefer `buildFurnished`, which never holds the thread for long.
 */
export function furnishedModel(design: FurnishedDesign, onPlot = false): FurnishedModel {
  const entry = FURNISHED_DESIGNS[design]
  const build = onPlot ? entry.buildOnPlot! : entry.build
  if (!entry.optimized) return build()
  const key = keyOf(design, onPlot)
  const model = built.get(key)
  if (model) return model
  // Already under way in the queue: finish it here rather than build a second one.
  const job = jobs.find((j) => j.key === key)
  if (job && job === jobs[0]) return drain(job)
  return finish(design, onPlot, build(), performance.now())
}

/*
 * Every build goes through one queue, one at a time: a stepped build is never interleaved with
 * another (the designs share painters and caches, and some fit-outs set a mode for their length).
 * The model being entered is urgent — built in slices of URGENT_SLICE_MS, with the thread handed
 * back between them so the loading screen animates — and jumps the queue as soon as the build in
 * hand is done (which, while anything urgent waits, is hurried along the same way). Everything else (a plan's plot models, a property built ahead of its visit) runs a
 * step per idle moment, and waits while the visitor is touching the screen (see lib/idle), so an
 * orbit of the plan is never held up by a model being built behind it.
 */
interface Job {
  key: string
  design: FurnishedDesign
  onPlot: boolean
  /** 0 urgent (being entered), 1 a plot on the plan on screen, 2 built ahead of a visit. */
  priority: number
  steps: Steps<FurnishedModel> | null
  started: number
  progress: number
  listeners: Set<(fraction: number) => void>
  promise: Promise<FurnishedModel>
  resolve: (m: FurnishedModel) => void
  reject: (e: unknown) => void
}

const jobs: Job[] = []
let ticket = 0
let cancelScheduled: (() => void) | null = null
const URGENT_SLICE_MS = 30

/** A handle on a queued build: its promise, and a way to stop waiting urgently for it. */
export interface FurnishedBuild {
  promise: Promise<FurnishedModel>
  /** The caller no longer needs it now: it finishes in idle time instead (and is kept, if optimised). */
  release: () => void
}

/**
 * Builds a design's model without holding the thread for long (see the queue above). `urgent`
 * for the model about to be shown; `onProgress` hears 0…1 for a stepped build.
 */
export function buildFurnished(
  design: FurnishedDesign,
  onPlot = false,
  { priority = 0, onProgress }: { priority?: 0 | 1 | 2; onProgress?: (fraction: number) => void } = {},
): FurnishedBuild {
  const key = keyOf(design, onPlot)
  const done = built.get(key)
  if (done) return { promise: Promise.resolve(done), release: () => {} }
  let job = jobs.find((j) => j.key === key && FURNISHED_DESIGNS[design].optimized)
  if (!job) {
    let resolve!: (m: FurnishedModel) => void
    let reject!: (e: unknown) => void
    const promise = new Promise<FurnishedModel>((res, rej) => {
      resolve = res
      reject = rej
    })
    job = { key, design, onPlot, priority, steps: null, started: 0, progress: 0, listeners: new Set(), promise, resolve, reject }
    jobs.push(job)
  }
  const j = job
  if (priority < j.priority) j.priority = priority
  if (onProgress) {
    j.listeners.add(onProgress)
    onProgress(j.progress)
  }
  reorder()
  schedule()
  return {
    promise: j.promise,
    release: () => {
      if (onProgress) j.listeners.delete(onProgress)
      if (j.priority === 0 && !j.listeners.size) {
        j.priority = 2
        reorder()
        schedule()
      }
    },
  }
}

/** Highest priority first, except that a build already under way keeps its place at the head. */
function reorder() {
  const head = jobs[0]?.steps ? jobs.shift() : undefined
  jobs.sort((a, b) => a.priority - b.priority)
  if (head) jobs.unshift(head)
}

/** Starts a job's steps: a stepped design's, or its whole build as a single step. */
function begin(job: Job) {
  const entry = FURNISHED_DESIGNS[job.design]
  job.started = performance.now()
  job.steps = entry.steps
    ? entry.steps(job.onPlot)
    : (function* () {
        return (job.onPlot ? entry.buildOnPlot! : entry.build)()
      })()
}

/** Runs a job's remaining steps here and now. */
function drain(job: Job): FurnishedModel {
  if (!job.steps) begin(job)
  const model = complete(job, runSteps(job.steps!))
  schedule()
  return model
}

function complete(job: Job, raw: FurnishedModel): FurnishedModel {
  jobs.splice(jobs.indexOf(job), 1)
  const model = FURNISHED_DESIGNS[job.design].optimized ? finish(job.design, job.onPlot, raw, job.started) : raw
  for (const l of job.listeners) l(1)
  job.resolve(model)
  return model
}

/** Someone is waiting on a build to show it: the queue runs flat out, in slices. */
const urgent = () => jobs.some((j) => j.priority === 0)

function schedule() {
  cancelScheduled?.()
  cancelScheduled = null
  const job = jobs[0]
  if (!job) return
  const t = ++ticket
  const run = () => t === ticket && slice()
  if (urgent()) {
    const id = setTimeout(run, 0)
    cancelScheduled = () => clearTimeout(id)
    return
  }
  // A model built ahead of a visit waits for a real pause, not just a gap between two gestures:
  // a step it starts cannot be stopped, and one landing as the next drag begins is a stall.
  const wait = job.priority === 2 ? PREWARM_QUIET_MS - quietFor() : 0
  if (wait > 0) {
    const id = setTimeout(schedule, wait + 1)
    cancelScheduled = () => clearTimeout(id)
    return
  }
  cancelScheduled = whenIdle(run)
}

/** How long the visitor must have left the screen alone before a model is built ahead of a visit. */
const PREWARM_QUIET_MS = 1000

/** One slice of the head job: a single step in idle time, or steps for a few ms when urgent. */
function slice() {
  cancelScheduled = null
  const job = jobs[0]
  if (!job) return
  // Touched again since this slice was queued: wait for the next real pause.
  if (!urgent() && job.priority === 2 && quietFor() < PREWARM_QUIET_MS) return schedule()
  try {
    if (!job.steps) begin(job)
    const end = performance.now() + (urgent() ? URGENT_SLICE_MS : 0)
    do {
      const t0 = import.meta.env.DEV ? performance.now() : 0
      const r = job.steps!.next()
      if (import.meta.env.DEV) {
        const ms = performance.now() - t0
        if (ms > 60) console.log(`[perf] step ${job.key} @${job.progress.toFixed(2)}: ${Math.round(ms)} ms`)
      }
      if (r.done) {
        complete(job, r.value)
        break
      }
      if (typeof r.value === 'number' && r.value > job.progress) {
        job.progress = r.value
        for (const l of job.listeners) l(r.value)
      }
    } while (performance.now() < end)
  } catch (e) {
    jobs.splice(jobs.indexOf(job), 1)
    job.reject(e)
  }
  reorder()
  schedule()
}

/** Builds an optimised design's model ahead of its visit, a step per idle moment. */
export function prewarmFurnished(design: FurnishedDesign, onPlot = false) {
  if (!FURNISHED_DESIGNS[design].optimized || built.has(keyOf(design, onPlot))) return
  buildFurnished(design, onPlot, { priority: 2 })
}
