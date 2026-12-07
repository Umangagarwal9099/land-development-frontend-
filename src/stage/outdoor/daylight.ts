import { Vector3 } from 'three'

/** The outdoor view's sun, sky and haze, shared by its lighting, its sky and the plan's fog. */

/** Toward the sun: south-east (north is −z, east +x), 48° up — mid-morning in Hyderabad. */
const SUN_ELEVATION = 48
const SUN_AZIMUTH = 138
export const SUN_DIR = (() => {
  const el = (SUN_ELEVATION * Math.PI) / 180
  const az = (SUN_AZIMUTH * Math.PI) / 180
  return new Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize()
})()

/** The haze the land fades into, which is also the sky's colour at the horizon: one seamless line. */
export const HORIZON_HAZE = '#b4cce8'
/** A clear sky straight overhead. */
export const ZENITH = '#1d5cc0'

/**
 * Fog distances, as multiples of the site's radius. A clear day: the land stays crisp for a
 * kilometre and more, then softens into the haze well before the ground ends.
 */
export const OUTDOOR_FOG = { near: 2.4, far: 8.5 }
