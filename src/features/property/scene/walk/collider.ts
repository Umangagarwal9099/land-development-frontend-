import { DoubleSide, InstancedMesh, Line3, Matrix3, Matrix4, Mesh, MeshBasicMaterial, Ray, Sphere, Vector3, Box3, type Material, type Object3D } from 'three'
import type { ExtendedTriangle, MeshBVH } from 'three-mesh-bvh'
import { finishRaycast } from '../furnished/optimize'

/**
 * Nodes that aren't solid: room hotspots' floor overlays, the earth a basement is cut from in the
 * views from above, and the stand-ins over openings that are shown only until the real way down is.
 */
const GHOST = /^(room_|amenity_|earth$|void_)/

/**
 * Parts unseen on purpose that a walker still meets: the stand-ins for what is drawn some other
 * way (the boxes of a row of parked cars, an escalator's smooth step line).
 */
const UNSEEN_SOLID = /^(proxy_|esc_walk_)/

/**
 * Whether a part is there for a walker now: what is hidden is not. A model hides whole groups as
 * the view changes (the hotel's space plan, every floor of it, while a walk is on; a running tap's
 * water until it runs), and a hidden wall or slab left solid is an invisible barrier: it stood
 * across the hotel's lift lobbies and over its main stair. Asked only of parts already near the
 * walker, so the walk up the parents is a handful of steps for a few dozen parts.
 */
function present(mesh: Object3D) {
  if (!mesh.visible && !UNSEEN_SOLID.test(mesh.name)) return false
  for (let p = mesh.parent; p; p = p.parent) if (!p.visible) return false
  return true
}

/** Things that show but don't stop a walker: overlays, contact shadows and gauzy sheers. Glass stays solid. */
function isSolid(mesh: Mesh) {
  if (Array.isArray(mesh.material)) return true
  const m = mesh.material as Material
  if (mesh.renderOrder !== 0 || m instanceof MeshBasicMaterial) return false
  return !(m.transparent && m.opacity > 0.5)
}

interface Part {
  mesh: Mesh
  center: Vector3
  radius: number
}

const inverse = new Matrix4()
const normal = new Matrix3()
const world = new Vector3()
const localRay = new Ray()
const seg = new Line3()
const box = new Box3()
const near = new Vector3()
const onSeg = new Vector3()
const push = new Vector3()
const shift = new Vector3()
const reach = new Sphere()

/**
 * The house as a walker meets it: its real geometry, doors and drawers wherever they now stand,
 * tested through the raycast trees the model already prepared. Nothing is duplicated, and only
 * the parts near the walker are ever looked at.
 */
export class Collider {
  private parts: Part[] = []
  /**
   * Each part's centre in world space, x y z per part, read while a frame has them taken (see
   * `beginFrame`); between frames every query reads the matrices afresh.
   *
   * A walk asks the collider a dozen questions a frame (the walker's capsule and the ground under
   * it, each foot of the figure, the follow camera's boom, what is in reach), and each one used to
   * carry every part of the building into world space again: twelve thousand in the mall, about
   * 18 ms of every frame, which held a walk there to 15–20 fps. Nothing moves between those
   * questions, so the centres are taken once and the questions only compare distances. The
   * figures are the same ones applyMatrix4 gave each query: the same parts, the same matrices,
   * the same arithmetic.
   */
  private centres: Float64Array | null = null
  /**
   * The parts merged into a `static` group (see mergeStatic): baked into their group's space, so
   * they only move if the group does. Their centres are kept between frames and taken again only
   * when the first part's world matrix changes (every part of a group has the same one).
   */
  private still: { parts: number[]; seen: Float64Array | null }[] = []
  private moving: number[] = []
  /** Whether `centres` holds this frame's figures (between beginFrame and endFrame). */
  private framed = false

  constructor(root: Object3D) {
    // Raycast trees are built in idle time after a model goes on screen; a walker meets the house
    // through them, so any still waiting are finished before the first step.
    finishRaycast()
    root.updateMatrixWorld(true)
    const visit = (o: Object3D) => {
      if (GHOST.test(o.name)) return
      // Instanced parts (parked cars) are met through their own collision proxies instead.
      if (o instanceof Mesh && !(o instanceof InstancedMesh) && o.geometry.boundsTree && isSolid(o)) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
        const s = o.geometry.boundingSphere!
        this.parts.push({ mesh: o, center: s.center, radius: s.radius })
      }
      for (const c of o.children) visit(c)
    }
    visit(root)
    const groups = new Map<Object3D, number[]>()
    this.parts.forEach((part, i) => {
      const parent = part.mesh.parent
      // A merged mesh: its own matrix is the identity and never recomposed (see mergeStatic).
      if (parent?.name === 'static' && !part.mesh.matrixAutoUpdate) {
        const list = groups.get(parent) ?? []
        list.push(i)
        groups.set(parent, list)
      } else this.moving.push(i)
    })
    this.still = [...groups.values()].map((parts) => ({ parts, seen: null }))
  }

  /**
   * Takes every part's world centre for the questions that follow, until `endFrame`. Called where
   * nothing can move until the next call: at the start of a walk's frame, and again after the
   * lifts have run (a lift moves its car and brings its matrices up to date as it goes).
   */
  beginFrame() {
    const n = this.parts.length
    if (!this.centres || this.centres.length !== n * 3) this.centres = new Float64Array(n * 3)
    for (const group of this.still) {
      const e = this.parts[group.parts[0]].mesh.matrixWorld.elements
      const seen = group.seen
      let same = !!seen
      for (let k = 0; same && k < 16; k++) same = seen![k] === e[k]
      if (same) continue
      group.seen = Float64Array.from(e)
      for (const i of group.parts) this.take(i)
    }
    for (const i of this.moving) this.take(i)
    this.framed = true
  }

  private take(i: number) {
    const part = this.parts[i]
    const c = this.centres!
    world.copy(part.center).applyMatrix4(part.mesh.matrixWorld)
    c[i * 3] = world.x
    c[i * 3 + 1] = world.y
    c[i * 3 + 2] = world.z
  }

  /** Back to reading the matrices at each question (between frames, things may move). */
  endFrame() {
    this.framed = false
  }

  /** Part `i`'s centre in world space, into `world`. */
  private centreOf(i: number) {
    const c = this.centres
    if (this.framed) return world.set(c![i * 3], c![i * 3 + 1], c![i * 3 + 2])
    const part = this.parts[i]
    return world.copy(part.center).applyMatrix4(part.mesh.matrixWorld)
  }

  private near(i: number, at: Sphere) {
    this.centreOf(i)
    const r = this.parts[i].radius + at.radius
    return world.distanceToSquared(at.center) < r * r
  }

  /**
   * Pushes a capsule (the segment `a` … `b`, radius `r`) out of everything it overlaps. Returns
   * the world displacement in `out`; the caller decides which axes to honour.
   */
  capsule(a: Vector3, b: Vector3, r: number, out: Vector3) {
    out.set(0, 0, 0)
    reach.center.copy(a).add(b).multiplyScalar(0.5)
    reach.radius = a.distanceTo(b) / 2 + r
    for (let i = 0; i < this.parts.length; i++) {
      if (!this.near(i, reach) || !present(this.parts[i].mesh)) continue
      const { mesh } = this.parts[i]
      inverse.copy(mesh.matrixWorld).invert()
      seg.start.copy(a).add(out).applyMatrix4(inverse)
      seg.end.copy(b).add(out).applyMatrix4(inverse)
      shift.set(0, 0, 0)
      box.makeEmpty().expandByPoint(seg.start).expandByPoint(seg.end).expandByScalar(r)
      mesh.geometry.boundsTree!.shapecast({
        intersectsBounds: (bounds) => bounds.intersectsBox(box),
        intersectsTriangle: (tri: ExtendedTriangle) => {
          tri.closestPointToSegment(seg, near, onSeg)
          const d = near.distanceTo(onSeg)
          if (d >= r || d < 1e-5) return false
          push.subVectors(onSeg, near).multiplyScalar((r - d) / d)
          seg.start.add(push)
          seg.end.add(push)
          shift.add(push)
          return false
        },
      })
      if (shift.lengthSq() > 0) out.add(shift.applyMatrix3(normal.setFromMatrix4(mesh.matrixWorld)))
    }
    return out
  }

  /** Distance to the first surface along a ray, within `far`; Infinity if there is none. */
  raycast(ray: Ray, far: number, ignore?: Object3D) {
    let best = far
    let hit = false
    reach.radius = 0
    for (let i = 0; i < this.parts.length; i++) {
      const part = this.parts[i]
      const { mesh } = part
      reach.center.copy(this.centreOf(i))
      reach.radius = part.radius
      if (!ray.intersectsSphere(reach) || !present(mesh)) continue
      if (ignore && isWithin(mesh, ignore)) continue
      inverse.copy(mesh.matrixWorld).invert()
      localRay.copy(ray).applyMatrix4(inverse)
      const hitAt = (mesh.geometry.boundsTree! as MeshBVH).raycastFirst(localRay, DoubleSide, 0, best)
      if (hitAt && hitAt.distance < best) {
        best = hitAt.distance
        hit = true
      }
    }
    return hit ? best : Infinity
  }
}

function isWithin(o: Object3D, ancestor: Object3D) {
  for (let p: Object3D | null = o; p; p = p.parent) if (p === ancestor) return true
  return false
}
