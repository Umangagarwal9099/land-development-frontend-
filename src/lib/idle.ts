/*
 * Heavy one-off work (building a model in code takes from tens to hundreds of milliseconds) runs
 * one job per idle period, never several in the same frame, so animations and input keep their
 * frames while the work catches up.
 */

const queue: (() => void)[] = []
let pending = false

// Safari has no requestIdleCallback; a short timeout still yields to rendering and input.
const schedule = (run: () => void) =>
  typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 50)

/**
 * Idle work waits while the user is doing something.
 *
 * A browser hands out an idle period between two frames of a drag as readily as during a pause,
 * and these jobs are real work — building a model, building a raycast tree for a merged mesh,
 * which alone takes about 14 ms and cannot be stopped half way. Run mid-gesture that is a stutter
 * the user feels (measured: 117 ms frames through an orbit). So the queue stands back for a
 * moment after every pointer move, wheel turn and key press, and catches up the instant the hands
 * come off. Nothing here is needed for the next frame: a model built ahead for a property not yet
 * opened, raycast trees that the first hover can manage without.
 */
const QUIET_MS = 200
let activeUntil = 0

const markActive = () => {
  activeUntil = performance.now() + QUIET_MS
}

if (typeof window !== 'undefined')
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'touchmove'] as const)
    window.addEventListener(type, markActive, { passive: true, capture: true })

function next() {
  pending = false
  if (!queue.length) return
  const quiet = performance.now() - activeUntil
  if (quiet < 0) {
    // Still busy: look again once the quiet period would be over.
    pending = true
    setTimeout(next, Math.ceil(-quiet) + 1)
    return
  }
  queue.shift()?.()
  if (queue.length) {
    pending = true
    schedule(next)
  }
}

/** How long it has been since the visitor last touched the screen, a key or the wheel, in ms. */
export const quietFor = () => performance.now() - (activeUntil - QUIET_MS)

/** Queues `job` for an idle moment of its own; the returned function withdraws it if not yet run. */
export function whenIdle(job: () => void): () => void {
  queue.push(job)
  if (!pending) {
    pending = true
    schedule(next)
  }
  return () => {
    const i = queue.indexOf(job)
    if (i >= 0) queue.splice(i, 1)
  }
}
