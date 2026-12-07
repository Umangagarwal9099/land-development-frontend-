import { useThree } from '@react-three/fiber'
import { N8AOPass } from 'n8ao'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

/**
 * Screen-space ambient occlusion for the outdoor view (master plan or a building): the soft darkening where a
 * building meets the ground, in the inside corners of its massing, under canopies and eaves and
 * round the foot of every tree, which makes daylight read as daylight rather than a flat render.
 *
 * The AO pass draws the scene itself (multisampled, so edges stay as clean as the plain canvas),
 * darkens it, and the output pass applies the tone mapping and colour space the canvas would.
 * Returns null while off, and the stage draws straight to the canvas as usual.
 */
export function useAmbientOcclusion(enabled: boolean) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)

  const composer = useMemo(() => {
    if (!enabled) return null
    const c = new EffectComposer(gl)
    const ao = new N8AOPass(scene, camera, size.width * dpr, size.height * dpr)
    // Metres: a contact shadow a few metres deep, fading out over the site's distances.
    ao.configuration.aoRadius = 4
    ao.configuration.distanceFalloff = 1
    ao.configuration.intensity = 5
    ao.configuration.aoSamples = 16
    ao.configuration.denoiseSamples = 8
    ao.configuration.denoiseRadius = 10
    ao.configuration.halfRes = true
    ao.configuration.gammaCorrection = false
    ao.beautyRenderTarget.samples = 4
    c.addPass(ao)
    c.addPass(new OutputPass())
    // Development only: lets scripted checks inspect and tune the passes.
    if (import.meta.env.DEV) Object.assign(window, { __ao: ao })
    return c
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- sized in the effect below, not rebuilt
  }, [enabled, gl, scene, camera])

  useLayoutEffect(() => {
    if (!composer) return
    composer.setPixelRatio(dpr)
    composer.setSize(size.width, size.height)
  }, [composer, size.width, size.height, dpr])

  useEffect(
    () => () => {
      if (!composer) return
      for (const pass of composer.passes) pass.dispose()
      composer.dispose()
    },
    [composer],
  )

  return composer
}
