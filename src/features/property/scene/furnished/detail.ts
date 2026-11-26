import { Mesh, type Object3D, type PerspectiveCamera } from 'three'

/*
 * Fine detail, drawn only while it can be seen.
 *
 * A design model built in code is mostly small parts: products on a shelf, cutlery on a table,
 * handles, nozzles, bottles. Each is its own draw call (it has to be: they are picked by name and
 * carry their own info), and a mall's five fitted floors come to some eight thousand of them. Few
 * carry many triangles — measured, those eight thousand calls cost about 53 ms of a 76 ms frame,
 * while the merged shell, with seven times their triangles, costs 35 ms. Draw calls, not geometry,
 * are what the frame is spent on.
 *
 * So each small part is taken off the drawn layer while it would cover less than a pixel on
 * screen, where it can add nothing but shimmer, and put back before it could be seen to be
 * missing. Nothing is simplified and nothing is thrown away: the same geometry, materials and
 * hierarchy stand, and the parts return the moment the camera comes near.
 *
 * Layers, not `visible`: the model's own code owns `visible` (floors, hotspots, basement levels,
 * services) and this must not fight it. A part off layer 0 is skipped by the renderer and by the
 * shadow pass, while an ancestor hidden by `visible` still hides everything under it as before.
 * The walker's collider raycasts the BVH trees directly, so walking and reaching are untouched.
 */

/** Parts with a world radius above this are structure, not detail, and are always drawn. */
const MAX_RADIUS = 0.6
/** Shown once it would cover this many pixels, hidden again below `hide`: hysteresis, so an edge doesn't flicker. */
const SHOW = 1.15
const HIDE = 0.85

/** Hotspot overlays and stand-ins: the model shows and hides these itself. */
const OWNED = /^(room_|amenity_|void_|earth$)/

export class DetailLod {
  /** Pixels across at which a part starts being drawn, and below which it stops. */
  show = SHOW
  hide = HIDE
  private parts: Mesh[] = []
  /** Per part: local bounding-sphere centre (x, y, z) and world radius. */
  private spheres: Float32Array = new Float32Array(0)
  private shown: Uint8Array = new Uint8Array(0)

  constructor(root: Object3D) {
    root.updateMatrixWorld(true)
    const centres: number[] = []
    const visit = (o: Object3D) => {
      if (OWNED.test(o.name)) return
      for (const child of o.children) visit(child)
      if (!(o instanceof Mesh)) return
      // Instanced and skinned meshes are one call for many parts already.
      if ((o as { isInstancedMesh?: boolean }).isInstancedMesh || (o as { isSkinnedMesh?: boolean }).isSkinnedMesh) return
      const g = o.geometry
      if (!g.boundingSphere) g.computeBoundingSphere()
      const s = g.boundingSphere
      if (!s) return
      const radius = s.radius * o.matrixWorld.getMaxScaleOnAxis()
      if (radius > MAX_RADIUS || radius <= 0) return
      this.parts.push(o)
      centres.push(s.center.x, s.center.y, s.center.z, radius)
    }
    visit(root)
    this.spheres = new Float32Array(centres)
    this.shown = new Uint8Array(this.parts.length).fill(1)
  }

  get size() {
    return this.parts.length
  }

  /**
   * Draws the detail that is worth drawing for this camera. Returns true if anything changed, so
   * the caller can ask for another frame and redraw the shadow map.
   *
   * Each part's own distance is used (a shop on this floor stays detailed while the floor above
   * goes plain), measured from its bounding sphere in world space so doors and drawers that have
   * swung or slid out are measured where they now stand.
   */
  frame(camera: PerspectiveCamera, viewportHeight: number): boolean {
    const n = this.parts.length
    if (n === 0) return false
    const s = this.spheres
    const shown = this.shown
    const cam = camera.position
    // Pixels across, for a part of radius r at distance d:  2 r H / (2 d tan(fov/2))
    const perMetre = viewportHeight / (2 * Math.tan((camera.fov * Math.PI) / 360))
    let changed = false
    for (let i = 0; i < n; i++) {
      const part = this.parts[i]
      const e = part.matrixWorld.elements
      const lx = s[i * 4]
      const ly = s[i * 4 + 1]
      const lz = s[i * 4 + 2]
      const dx = e[0] * lx + e[4] * ly + e[8] * lz + e[12] - cam.x
      const dy = e[1] * lx + e[5] * ly + e[9] * lz + e[13] - cam.y
      const dz = e[2] * lx + e[6] * ly + e[10] * lz + e[14] - cam.z
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const pixels = (2 * s[i * 4 + 3] * perMetre) / Math.max(d, 1e-3)
      const was = shown[i] === 1
      const now = was ? pixels > this.hide : pixels >= this.show
      if (now === was) continue
      shown[i] = now ? 1 : 0
      // Layer 0 is what the camera and the shadow cameras draw; layer 1 is drawn by nothing.
      part.layers.set(now ? 0 : 1)
      changed = true
    }
    return changed
  }

  /** Puts every part back on the drawn layer (leaving the model as it was found). */
  dispose() {
    for (let i = 0; i < this.parts.length; i++)
      if (this.shown[i] === 0) {
        this.parts[i].layers.set(0)
        this.shown[i] = 1
      }
    this.parts = []
  }
}
