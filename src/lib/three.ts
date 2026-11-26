import { Material, Mesh, Texture, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three'
import { KTX2Loader } from 'three-stdlib'

// Decoders are served from public/ (see scripts/copy-decoders.mjs) so nothing depends on a CDN.
export const DRACO_PATH = `${import.meta.env.BASE_URL}decoders/draco/`
const BASIS_PATH = `${import.meta.env.BASE_URL}decoders/basis/`

let ktx2Loader: KTX2Loader | null = null

/** One shared KTX2 loader — each instance spins up its own transcoder workers. */
export function getKtx2Loader(gl: WebGLRenderer): KTX2Loader {
  if (!ktx2Loader) {
    ktx2Loader = new KTX2Loader().setTranscoderPath(BASIS_PATH)
    ktx2Loader.detectSupport(gl)
  }
  return ktx2Loader
}

/**
 * Frees GPU memory for a model that is leaving the screen. Without this a kiosk that browses
 * properties all day steadily leaks VRAM until the browser crashes.
 */
export function disposeObject(root: Object3D) {
  root.traverse((obj) => {
    if (!(obj instanceof Mesh)) return
    obj.geometry?.dispose()
    const materials: Material[] = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) value.dispose()
      }
      material.dispose()
    }
  })
}

/** Walks up from a clicked mesh to the nearest ancestor whose name satisfies `match`. */
export function findNamedAncestor(obj: Object3D | null, match: (name: string) => boolean): Object3D | null {
  for (let o = obj; o; o = o.parent) {
    if (o.name && match(o.name)) return o
  }
  return null
}

/**
 * Puts a model on the GPU without stalling a frame: its textures go up a few per frame (a big
 * upload takes milliseconds of its own), then its shaders compile, in parallel where the browser
 * supports it. Drawing a model whose shaders aren't ready blocks the main thread until they link.
 * `onProgress` gets 0..1 over the uploads; `live()` returning false abandons the work.
 */
export function prepareOnGpu(
  root: Object3D,
  gl: WebGLRenderer,
  camera: Camera,
  scene: Scene,
  { onProgress, live = () => true }: { onProgress?: (fraction: number) => void; live?: () => boolean } = {},
): Promise<void> {
  const textures = new Set<Texture>()
  root.traverse((o) => {
    const mats = (o as Mesh).material
    if (!mats) return
    for (const m of Array.isArray(mats) ? mats : [mats]) for (const v of Object.values(m)) if (v instanceof Texture) textures.add(v)
  })
  const queue = [...textures]
  const total = Math.max(1, queue.length)
  return new Promise((resolve) => {
    const upload = () => {
      if (!live()) return resolve()
      const end = performance.now() + UPLOAD_SLICE_MS
      while (queue.length && performance.now() < end) gl.initTexture(queue.pop()!)
      onProgress?.(1 - queue.length / total)
      if (queue.length) yieldThen(upload)
      else compileAll(root, gl, camera, scene).then(resolve, resolve)
    }
    yieldThen(upload)
  })
}

/**
 * Compiles every program the model can ever need, including the parts it is not showing yet.
 *
 * three.js compiles what it can see (`compile` walks the *visible* graph), and a model shows a
 * floor's fittings only while that floor can be seen. Left out, those programs link the first
 * time the floor is revealed — synchronously, inside that frame: measured at 350 ms, a visible
 * lurch mid-orbit. Everything is shown for the length of the compile, then put back exactly as
 * it was, so it is all linked once, behind the loading screen, and revealing costs nothing.
 */
function compileAll(root: Object3D, gl: WebGLRenderer, camera: Camera, scene: Scene): Promise<void> {
  const hidden: Object3D[] = []
  root.traverse((o) => {
    if (!o.visible) {
      hidden.push(o)
      o.visible = true
    }
  })
  const done = () => {
    // The shadow pass draws through depth materials of its own, which `compile` does not reach:
    // one shadow map drawn here, with everything still shown, links those too, so a floor coming
    // into view later costs no more than drawing it.
    try {
      gl.shadowMap.needsUpdate = true
      gl.render(scene, camera)
    } catch {
      // A renderer torn down mid-load has nothing to warm.
    }
    for (const o of hidden) o.visible = false
    gl.shadowMap.needsUpdate = true
  }
  return gl.compileAsync(root, camera, scene).then(done, done)
}

/**
 * How long each slice of texture uploading may hold the main thread. A thousand finishes at a
 * few milliseconds each is seconds of work however it is divided; what matters is that the
 * loading screen keeps animating, so the thread is handed back between slices.
 */
const UPLOAD_SLICE_MS = 12

/**
 * Hands the thread back for a turn, then continues. A task queued this way runs as soon as the
 * browser has drawn, rather than waiting for the next animation frame: paced by frames, a 12 ms
 * slice every 16.7 ms left the thread idle a third of the time, and uploading a mall's twelve
 * hundred finishes spent most of its wall-clock time waiting (measured: 13 s of a 35 s load).
 */
let sinceFrame = 0
const yieldThen = (job: () => void) => {
  // Every so often the wait is for a frame instead, so the loading screen's own animation gets one.
  if (++sinceFrame % 6 === 0) {
    requestAnimationFrame(job)
    return
  }
  const channel = new MessageChannel()
  channel.port1.onmessage = () => {
    channel.port1.close()
    job()
  }
  channel.port2.postMessage(0)
}
