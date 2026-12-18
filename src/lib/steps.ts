/**
 * A build that can pause between its parts. Each `yield` marks a point where the work so far is
 * complete and nothing is half-made, so the thread can be handed back (to draw the loading screen,
 * or to keep an orbit smooth while a model is built ahead in the background). A yielded number is
 * how far along the build is, 0…1.
 *
 * The parts run in exactly the order a plain call would run them; only the pauses differ, so a
 * stepped build makes the same model as running it straight through.
 */
export type Steps<T> = Generator<number | void, T, void>

/** Runs a stepped build straight through, as a plain call. */
export function runSteps<T>(steps: Steps<T>): T {
  for (;;) {
    const r = steps.next()
    if (r.done) return r.value
  }
}
