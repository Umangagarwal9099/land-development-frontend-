// n8ao ships no type declarations; this covers the part of its API the stage uses.
declare module 'n8ao' {
  import type { Camera, Color, Scene, WebGLRenderTarget } from 'three'
  import { Pass } from 'three/examples/jsm/postprocessing/Pass.js'

  export class N8AOPass extends Pass {
    constructor(scene: Scene, camera: Camera, width?: number, height?: number)
    configuration: {
      aoRadius: number
      distanceFalloff: number
      intensity: number
      aoSamples: number
      denoiseSamples: number
      denoiseRadius: number
      halfRes: boolean
      gammaCorrection: boolean
      color: Color
      screenSpaceRadius: boolean
    }
    beautyRenderTarget: WebGLRenderTarget
  }
}
