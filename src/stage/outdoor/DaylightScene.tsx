import { Environment } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, Color, DirectionalLight, InstancedMesh, Object3D, ShaderMaterial, Vector3 } from 'three'
import { HORIZON_HAZE, SUN_DIR, ZENITH } from './daylight'
import { groundMaterial, outdoorTextures } from './textures'
import { treeGeometries, treeMaterial, type TreeKind, type TreeSpot } from './trees'

/**
 * A clear late morning, for any scene: the sky, the sun and its shadows, the sky's light and
 * reflections, and open land to the horizon. The master plan's outdoor view and a single
 * building's both stand in it; each adds its own streets and planting.
 */

interface Box {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

interface DaylightProps {
  /** What the sun's shadow must cover: the site, from the ground to `top` metres. */
  site: Box
  top: number
  /** The scene's size, which sets the light's distance and the shadow's offset. */
  radius: number
  /** How far the sky dome and the land reach; both must stay inside the camera's far plane. */
  skyRadius: number
  landSize: number
  /** Where the land is left open, over a basement. */
  hole?: Box
  /**
   * How the land keeps under what is laid on it. `offset` pushes it back in depth (the plan's roads
   * lie flush on it). `sunk` lowers it a few centimetres instead: a building's scene has its near
   * plane at 10 cm for interiors, and at that depth precision an offset drives far, grazing land
   * past the far plane, where it is dropped and the land looks cut off.
   */
  under?: 'offset' | 'sunk'
}

export function Daylight({ site, top, radius, skyRadius, landSize, hole, under = 'offset' }: DaylightProps) {
  const centre = useMemo<[number, number, number]>(() => [(site.minX + site.maxX) / 2, 0, (site.minZ + site.maxZ) / 2], [site])
  return (
    <>
      <Sunlight centre={centre} site={site} radius={radius} top={top} />
      <SkyDome radius={skyRadius} centre={centre} />
      <Environment resolution={256} frames={1} environmentIntensity={1.1}>
        <SkyDome radius={400} />
        {/* The land below the horizon, for what glass and metal reflect of it. */}
        <mesh rotation-x={-Math.PI / 2} position-y={-6}>
          <circleGeometry args={[380, 32]} />
          <meshBasicMaterial color="#5f6447" />
        </mesh>
      </Environment>
      <Land centre={centre} size={landSize} hole={hole} under={under} />
    </>
  )
}

/**
 * A clear blue sky as a dome: deep blue overhead paling to the haze at the horizon, a bright sun
 * with its glow, and the haze carried on below the horizon. Not tone-mapped, so its horizon is
 * exactly the colour the fog gives the far land (three.js fogs after tone mapping; with ambient
 * occlusion on, both are tone-mapped together by the output pass, so they still meet).
 */
function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      uZenith: { value: new Color(ZENITH) },
      uHorizon: { value: new Color(HORIZON_HAZE) },
      uSun: { value: SUN_DIR.clone() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = (modelMatrix * vec4(position, 0.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w; // always at the far plane
      }`,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSun;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.32));
        float s = max(dot(d, uSun), 0.0);
        // The sun's disc, its glare, and the brighter sky round it.
        col += vec3(1.0, 0.96, 0.86) * (smoothstep(0.99985, 0.99995, s) * 6.0 + pow(s, 64.0) * 0.45 + pow(s, 6.0) * 0.08);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

export function SkyDome({ radius, centre = [0, 0, 0] }: { radius: number; centre?: [number, number, number] }) {
  const material = useMemo(() => skyMaterial(), [])
  useEffect(() => () => material.dispose(), [material])
  return (
    <mesh position={centre} material={material} renderOrder={-1} frustumCulled={false} raycast={() => null}>
      <sphereGeometry args={[radius, 48, 24]} />
    </mesh>
  )
}

/**
 * The sun, a skylight and a little light thrown back off the ground. The sun's shadow is framed
 * to the site itself (not a sphere round it), so its texels go where the buildings stand.
 */
function Sunlight({ centre, site, radius, top }: { centre: [number, number, number]; site: Box; radius: number; top: number }) {
  const sun = useRef<DirectionalLight>(null)
  const [cx, , cz] = centre
  const distance = Math.max(radius * 2, 150)
  const position = useMemo<[number, number, number]>(() => [cx + SUN_DIR.x * distance, SUN_DIR.y * distance, cz + SUN_DIR.z * distance], [cx, cz, distance])

  useLayoutEffect(() => {
    const light = sun.current
    if (!light) return
    const cam = light.shadow.camera
    cam.position.set(...position)
    cam.lookAt(cx, 0, cz)
    cam.updateMatrixWorld()
    const v = new Vector3()
    let [minX, maxX, minY, maxY, minZ, maxZ] = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]
    const pad = Math.min(20, radius * 0.25)
    for (const x of [site.minX - pad, site.maxX + pad])
      for (const z of [site.minZ - pad, site.maxZ + pad])
        for (const y of [-2, top]) {
          v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse)
          ;[minX, maxX, minY, maxY, minZ, maxZ] = [Math.min(minX, v.x), Math.max(maxX, v.x), Math.min(minY, v.y), Math.max(maxY, v.y), Math.min(minZ, v.z), Math.max(maxZ, v.z)]
        }
    cam.left = minX
    cam.right = maxX
    cam.bottom = minY
    cam.top = maxY
    cam.near = Math.max(1, -maxZ - 10)
    cam.far = -minZ + 10
    cam.updateProjectionMatrix()
    light.shadow.needsUpdate = true
  }, [position, cx, cz, site, radius, top])

  return (
    <>
      <hemisphereLight args={['#cfe2f7', '#6f6a50', 0.85]} />
      <directionalLight
        ref={sun}
        position={position}
        intensity={3.1}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0003}
        // A whole layout tolerates a coarse offset; a single building's fine detail needs a small one.
        shadow-normalBias={radius > 150 ? 0.25 : 0.04}
      >
        <object3D attach="target" position={[cx, 0, cz]} />
      </directionalLight>
      {/* Bounce from the sunlit ground, from the side away from the sun. */}
      <directionalLight position={[cx - SUN_DIR.x * distance, distance * 0.15, cz - SUN_DIR.z * distance]} intensity={0.35} color="#d9d2bd" />
    </>
  )
}

/**
 * Open land to the horizon: grass and dry earth in drifts, kept just under the roads (and under a
 * building's own grounds, which sit at the same level). Left open over a basement (`hole`), as the
 * plinth was, so its ramps and stair can be seen going down.
 */
function Land({ centre, size, hole, under }: { centre: [number, number, number]; size: number; hole?: Box; under: 'offset' | 'sunk' }) {
  const material = useMemo(
    () => groundMaterial({ map: outdoorTextures().meadow, tile: 9, tintA: '#f2e9d6', tintB: '#d3dcb6', macroScale: 520, polygonOffset: under === 'offset' ? 6 : undefined }),
    [under],
  )
  const y = under === 'sunk' ? -0.05 : 0
  useEffect(() => () => material.dispose(), [material])
  const [cx, , cz] = centre
  const s = size / 2
  const pieces: [number, number, number, number][] = hole
    ? [[cx - s, cx + s, cz - s, hole.minZ], [cx - s, cx + s, hole.maxZ, cz + s], [cx - s, hole.minX, hole.minZ, hole.maxZ], [hole.maxX, cx + s, hole.minZ, hole.maxZ]]
    : [[cx - s, cx + s, cz - s, cz + s]]
  return (
    <>
      {pieces.map(([x0, x1, z0, z1], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} receiveShadow raycast={() => null} material={material}>
          <planeGeometry args={[x1 - x0, z1 - z0]} />
        </mesh>
      ))}
    </>
  )
}



const hash = (x: number, z: number) => {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453
  return s - Math.floor(s)
}
const TINTS = ['#ffffff', '#f2f6e4', '#fbf4e2', '#e9f0dc', '#fff8ec'].map((c) => new Color(c))
const KINDS: TreeKind[] = ['canopy', 'spreading', 'columnar', 'shrub']

/** Every tree of each kind as one instanced mesh. */
export function Planting({ spots, castShadow = false }: { spots: TreeSpot[]; castShadow?: boolean }) {
  const byKind = useMemo(() => KINDS.map((k) => [k, spots.filter((s) => s.kind === k)] as const).filter(([, s]) => s.length > 0), [spots])
  return (
    <>
      {byKind.map(([kind, list]) => (
        <TreeInstances key={kind} kind={kind} spots={list} castShadow={castShadow} />
      ))}
    </>
  )
}


function TreeInstances({ kind, spots, castShadow }: { kind: TreeKind; spots: TreeSpot[]; castShadow: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const o = new Object3D()
    spots.forEach((s, i) => {
      const h = hash(s.x, s.z)
      o.position.set(s.x, 0, s.z)
      o.rotation.set(0, h * Math.PI * 2, 0)
      o.scale.set(s.scale, s.scale * (0.9 + h * 0.2), s.scale)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
      mesh.setColorAt(i, TINTS[Math.floor(h * 97) % TINTS.length])
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
    invalidate()
  }, [spots, invalidate])
  return (
    <instancedMesh
      ref={ref}
      args={[treeGeometries()[kind], treeMaterial(), spots.length]}
      castShadow={castShadow}
      receiveShadow
      raycast={() => null}
      dispose={null}
    />
  )
}
