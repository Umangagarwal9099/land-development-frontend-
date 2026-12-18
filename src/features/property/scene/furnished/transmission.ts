import { Vector3, type Camera, type Material, type Mesh, type Object3D } from 'three'

/**
 * Refracting glass (a material with `transmission`) at full fidelity only where it can be seen to
 * refract: while the camera is within NEAR metres of a part made of it.
 *
 * three.js draws the whole scene a second time, every frame, whenever anything transmissive is in
 * view: it renders the opaque objects into a buffer for the glass to refract, and because that
 * pass has no tone mapping every opaque material switches program twice a frame. In the hotel
 * that was a handful of 3.5 cm bottles (the lobby's back bar, the suites, the baths), and it halved
 * the frame rate of the whole building: a walk there ran at 15 fps, and at 30 without the pass.
 * Further off than NEAR, a bottle is a few pixels across and its refraction can't be told from
 * plain see-through glass, so its material is drawn as that: the same surface over the same
 * share of the background (opacity = 1 − transmission), without the second pass. Within NEAR it
 * is the material exactly as designed.
 *
 * Such parts are kept out of the static merge (see mergeStatic), so each is culled on its own.
 */
const NEAR = 6

interface Glass {
  material: Material & { transmission: number; opacity: number; transparent: boolean }
  /** As designed: restored whenever the camera is near. */
  transmission: number
  opacity: number
  transparent: boolean
  parts: Mesh[]
  near: boolean
}

const at = new Vector3()
const centre = new Vector3()

export class TransmissionLod {
  private glass: Glass[] = []

  constructor(root: Object3D) {
    const byMaterial = new Map<Material, Glass>()
    root.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh || Array.isArray(mesh.material)) return
      const m = mesh.material as Glass['material']
      if (!(m.transmission > 0)) return
      let g = byMaterial.get(m)
      if (!g) byMaterial.set(m, (g = { material: m, transmission: m.transmission, opacity: m.opacity, transparent: m.transparent, parts: [], near: true }))
      g.parts.push(mesh)
    })
    this.glass = [...byMaterial.values()]
  }

  /** Puts every material back as designed (the model is leaving, or the parts are being looked for again). */
  dispose() {
    for (const g of this.glass) if (!g.near) this.apply(g, true)
    this.glass = []
  }

  /** Per frame: near or far for each glass material. Returns true when one changed (draw again). */
  frame(camera: Camera) {
    let changed = false
    const eye = camera.getWorldPosition(at)
    for (const g of this.glass) {
      let near = false
      for (const p of g.parts) {
        const s = p.geometry.boundingSphere ?? (p.geometry.computeBoundingSphere(), p.geometry.boundingSphere!)
        centre.copy(s.center).applyMatrix4(p.matrixWorld)
        if (centre.distanceTo(eye) - s.radius * p.matrixWorld.getMaxScaleOnAxis() < NEAR) {
          near = true
          break
        }
      }
      if (near !== g.near) {
        this.apply(g, near)
        changed = true
      }
    }
    return changed
  }

  private apply(g: Glass, near: boolean) {
    const m = g.material
    g.near = near
    m.transmission = near ? g.transmission : 0
    m.opacity = near ? g.opacity : g.opacity * (1 - g.transmission)
    m.transparent = near ? g.transparent : true
    m.needsUpdate = true
  }
}
