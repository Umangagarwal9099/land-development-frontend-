import { useSuspenseQuery } from '@tanstack/react-query'
import { useThree } from '@react-three/fiber'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Box3, MathUtils, Sphere, Vector3, type PerspectiveCamera } from 'three'
import { propertyQuery } from '../../../api/queries'
import type { Point2, Property } from '../../../api/types'
import { settle } from '../../../lib/async'
import { applyInset, BASE_SMOOTH_TIME, frameSphere } from '../../../lib/camera'
import { heroInset, NO_INSET, panelInset } from '../../../lib/layout'
import { useStageStore } from '../../../store/stage'
import { useViewerStore } from '../../../store/viewer'
import { useWalkStore } from '../../../store/walk'
import { Floor, Plinth, SceneLighting, StudioEnvironment, Trees, useFog } from '../../../stage/environment'
import { HORIZON_HAZE } from '../../../stage/outdoor/daylight'
import { FURNISHED_DESIGNS } from './furnished'
import { LEVEL_Y, type BasementSpec } from './furnished/basement'
import { ModelRoot } from './ModelRoot'
import { PropertyOutdoor } from './PropertyOutdoor'

const PLINTH_HEIGHT = 0.8

interface Site {
  minX: number
  minZ: number
  maxX: number
  maxZ: number
}

/** Extent of the building and its grounds; artist models without a placeholder get a generous default. */
function siteOf(property: Property): Site {
  // Furnished design models carry their own landscaped grounds.
  if (property.model.kind === 'furnished') return FURNISHED_DESIGNS[property.model.design].site
  if (property.model.kind !== 'placeholder') return { minX: -26, minZ: -26, maxX: 26, maxZ: 26 }
  const bs = property.model.blocks
  return {
    minX: Math.min(...bs.map((b) => b.x - b.w / 2)) - 6,
    maxX: Math.max(...bs.map((b) => b.x + b.w / 2)) + 6,
    minZ: Math.min(...bs.map((b) => b.z - b.d / 2)) - 6,
    maxZ: Math.max(...bs.map((b) => b.z + b.d / 2)) + 6,
  }
}

/** A hedge of trees around the plot boundary, leaving the front (+z) open as the approach. */
function boundaryTrees(site: Site): Point2[] {
  const out: Point2[] = []
  const step = 4.5
  for (let x = site.minX + 1.5; x <= site.maxX - 1.5; x += step) {
    out.push([x, site.minZ + 1.5])
    if (Math.abs(x) > 7) out.push([x, site.maxZ - 1.5])
  }
  for (let z = site.minZ + 1.5 + step; z <= site.maxZ - 1.5 - step; z += step) out.push([site.minX + 1.5, z], [site.maxX - 1.5, z])
  return out
}

/** A single home (villa, farmhouse, commercial block) on its plot, with rooms and amenities to explore. */
export default function PropertyScene({ slug }: { slug: string }) {
  const { data: property } = useSuspenseQuery(propertyQuery(slug))
  const mode = useStageStore((s) => s.mode)
  const setSceneReady = useStageStore((s) => s.setSceneReady)

  const site = useMemo(() => siteOf(property), [property])
  const landscaped = property.model.kind === 'furnished' && FURNISHED_DESIGNS[property.model.design].landscaped
  const trees = useMemo(() => (landscaped ? [] : boundaryTrees(site)), [site, landscaped])
  // A tall design's own height, which its site box (and the section planes drawn from it) must clear.
  const height = property.model.kind === 'furnished' ? (FURNISHED_DESIGNS[property.model.design].height ?? 0) : 0
  const siteBox = useMemo(() => new Box3(new Vector3(site.minX, -1, site.minZ), new Vector3(site.maxX, Math.max(20, height + 2), site.maxZ)), [site, height])
  const radius = Math.hypot(site.maxX - site.minX, site.maxZ - site.minZ) / 2

  // Below ground the plinth gives way to the section of earth the basement level is cut from.
  const basement = property.model.kind === 'furnished' ? FURNISHED_DESIGNS[property.model.design].basement : undefined
  const activeLevel = useViewerStore((st) => st.activeLevel)
  const levelY = basement && activeLevel !== null && activeLevel < 0 ? LEVEL_Y[activeLevel] : null
  // Walking down into the basements, the light changes with them.
  const walkBelow = useWalkStore((st) => st.active && st.below)
  // The building in the open on a clear day (as on the master plan), except below ground, which
  // keeps the car park's own light.
  const outdoor = useStageStore((st) => st.outdoor)
  const underground = levelY !== null || walkBelow
  const open = outdoor && !underground
  // Outdoors, the land stays crisp far beyond the site before it softens into the sky's haze.
  useFog(radius * (open ? 4 : 3), radius * (open ? 26 : 9), open ? HORIZON_HAZE : undefined)
  // The plinth and floor stay open over the basement, so the ramps and stair can be seen going down.
  const hole = useMemo(() => (basement ? { minX: basement.box.x0 - 0.3, maxX: basement.box.x1 + 0.3, minZ: basement.box.z0 - 0.3, maxZ: basement.box.z1 + 0.3 } : undefined), [basement])

  const gl = useThree((st) => st.gl)
  const invalidate = useThree((st) => st.invalidate)
  const daylight = useStageStore((st) => st.daylight)
  const onReady = useCallback(() => {
    // oxlint-disable-next-line react/immutability -- the renderer is configured imperatively
    gl.shadowMap.needsUpdate = true
    setSceneReady(true)
  }, [gl, setSceneReady])
  // A tall design lets the camera's pivot rise with it.
  const pivotTop = Math.max(PIVOT_TOP, height / 2)
  usePropertyCamera(property, site, radius, basement, pivotTop)

  // The property's shadows only change when the sun moves or something in the model does, so the
  // shadow maps aren't re-rendered on every frame the camera moves: only when asked (needsUpdate).
  useEffect(() => {
    // oxlint-disable-next-line react/immutability -- the renderer is configured imperatively
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [gl])
  useEffect(() => {
    // oxlint-disable-next-line react/immutability -- the renderer is configured imperatively
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [gl, daylight, open, invalidate])

  return (
    <group>
      {open ? (
        <PropertyOutdoor site={site} radius={radius} top={siteBox.max.y} hole={hole} hedge={trees} />
      ) : (
        <>
          <SceneLighting radius={radius} center={[(site.minX + site.maxX) / 2, 0, (site.minZ + site.maxZ) / 2]} underground={underground} />
          <Floor y={levelY === null ? -PLINTH_HEIGHT : levelY - PLINTH_HEIGHT - 0.02} size={radius * 30} hole={levelY === null ? hole : undefined} />
          {levelY === null && <Plinth {...site} height={PLINTH_HEIGHT} color="#1d2320" hole={hole} />}
          <Trees points={trees} scale={0.8} />
          {/* The stage leaves reflections to the outdoor view while it is on; below ground, the studio's. */}
          {outdoor && <StudioEnvironment />}
        </>
      )}
      <ModelRoot property={property} site={siteBox} interactive={mode === 'explore'} onReady={onReady} />
    </group>
  )
}

/** How high the camera's pivot may rise over a design of the usual few storeys. */
const PIVOT_TOP = 14

function usePropertyCamera(property: Property, site: Site, radius: number, basement: BasementSpec | undefined, pivotTop: number) {
  const controls = useStageStore((s) => s.controls)
  const mode = useStageStore((s) => s.mode)
  const setHome = useStageStore((s) => s.setHome)
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const selectedRoomId = useViewerStore((s) => s.selectedRoomId)
  const aboutOpen = useViewerStore((s) => s.aboutOpen)
  const preset = useViewerStore((s) => s.preset)

  const sphere = useMemo(
    () => new Sphere(new Vector3((site.minX + site.maxX) / 2, 2, (site.minZ + site.maxZ) / 2), radius * 0.8),
    [site, radius],
  )

  useLayoutEffect(() => {
    if (!controls) return
    camera.near = 0.1
    camera.far = radius * 40
    camera.updateProjectionMatrix()
    controls.minDistance = 4
    controls.maxDistance = radius * 4
    controls.minPolarAngle = 0
    // Just above the ground: close enough for an eye-level look at the facade.
    controls.maxPolarAngle = MathUtils.degToRad(86)
    controls.setBoundary(new Box3(new Vector3(site.minX, 0, site.minZ), new Vector3(site.maxX, pivotTop, site.maxZ)))
    return () => controls.setBoundary()
  }, [controls, camera, site, radius, pivotTop])

  // A preset may set its own lens (to match a photograph); every other view uses the stage's lens.
  const baseFov = useRef((camera as PerspectiveCamera).fov)
  useEffect(() => {
    const cam = camera as PerspectiveCamera
    const fov = baseFov.current
    return () => {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
  }, [camera])
  const setLens = useCallback(
    (fov: number) => {
      const cam = camera as PerspectiveCamera
      const from = cam.fov
      if (Math.abs(from - fov) < 0.01) return
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 900)
        cam.fov = MathUtils.lerp(from, fov, t * t * (3 - 2 * t))
        cam.updateProjectionMatrix()
        invalidate()
        if (t < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    },
    [camera, invalidate],
  )

  // Set while a preset changes the level itself, so the level's own flight (below) stands aside.
  const presetLevel = useRef(false)
  const goToPreset = useCallback(
    async (id: string | undefined, smoothTime = 0.9) => {
      if (!controls) return
      const p = property.presets.find((x) => x.id === id) ?? property.presets[0]
      if (!p) return
      // A view below ground takes the visitor to its level; any other view comes back up.
      const viewer = useViewerStore.getState()
      const level = p.level ?? null
      const current = viewer.activeLevel !== null && viewer.activeLevel < 0 ? viewer.activeLevel : null
      if (basement && level !== current) {
        presetLevel.current = true
        viewer.setActiveLevel(level)
      }
      // The pivot is held inside the boundary as the flight sets off, so lower it first.
      if (basement) controls.setBoundary(new Box3(new Vector3(site.minX, level === null ? 0 : LEVEL_Y[level], site.minZ), new Vector3(site.maxX, pivotTop, site.maxZ)))
      setLens(p.fov ?? baseFov.current)
      controls.smoothTime = smoothTime
      void controls.setFocalOffset(0, 0, 0, true)
      await settle(controls.setLookAt(...p.position, ...p.target, true), 2500)
      controls.smoothTime = BASE_SMOOTH_TIME
      if (useViewerStore.getState().aboutOpen) applyInset(controls, panelInset())
    },
    [controls, property.presets, setLens, basement, site, pivotTop],
  )

  useEffect(() => {
    setHome(() => {
      useViewerStore.getState().selectRoom(null, null)
      void goToPreset(undefined)
    })
    return () => setHome(null)
  }, [goToPreset, setHome])

  const last = useRef<{ mode: string; room: string | null } | null>(null)
  useEffect(() => {
    if (!controls) return
    const prev = last.current
    last.current = { mode, room: selectedRoomId }

    if (!prev) {
      // Arrive from above: start high over the plot and descend to the first preset.
      const p = property.presets[0]
      const [x, y, z] = p?.position ?? [30, 28, 30]
      void controls.setLookAt(x * 2.4, y * 3.2 + 40, z * 2.4, 0, 0, 0, false)
      void controls.setFocalOffset(0, 0, 0, false)
    }
    if (mode === 'attract') {
      void frameSphere(controls, sphere, { polar: 62, inset: heroInset(), distanceScale: 0.95, smoothTime: 1.4 })
      return
    }
    // Room selection flights live in ModelRoot, next to the room geometry.
    if (selectedRoomId) return
    if (!prev || prev.mode !== mode) {
      void goToPreset(undefined, 1.3)
      return
    }
    applyInset(controls, aboutOpen ? panelInset() : NO_INSET)
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [controls, mode, selectedRoomId, aboutOpen, sphere])

  useEffect(() => {
    if (preset) void goToPreset(preset.id)
  }, [preset, goToPreset])

  // Changing level: the camera's pivot may go down to the level's floor, and the camera descends
  // to look into it from above, or returns to the building.
  const activeLevel = useViewerStore((s) => s.activeLevel)
  const lastLevel = useRef<number | null>(null)
  useEffect(() => {
    if (!controls || !basement) return
    const below = activeLevel !== null && activeLevel < 0
    const was = lastLevel.current
    lastLevel.current = below ? activeLevel : null
    const y = below ? LEVEL_Y[activeLevel] : 0
    controls.setBoundary(new Box3(new Vector3(site.minX, y, site.minZ), new Vector3(site.maxX, pivotTop, site.maxZ)))
    if (presetLevel.current) {
      presetLevel.current = false
      return
    }
    if (useViewerStore.getState().roomViewId) return
    if (below) {
      const b = basement.box
      const sphere = new Sphere(new Vector3((b.x0 + b.x1) / 2, y, (b.z0 + b.z1) / 2), Math.hypot(b.x1 - b.x0, b.z1 - b.z0) * 0.42)
      void frameSphere(controls, sphere, { polar: 46, smoothTime: 1.1 })
    } else if (was !== null && !property.floors.some((f) => f.level === activeLevel && f.focus)) void goToPreset(undefined, 1.1)
  }, [controls, basement, activeLevel, site, goToPreset, property.floors, pivotTop])

  // A floor of a building with floors above it: the building is cut away above it (RoomSection)
  // and the camera looks down into it from above its front; back to the building, the first view.
  const lastUpper = useRef<number | null>(null)
  useEffect(() => {
    if (!controls) return
    const floor = activeLevel !== null && activeLevel >= 0 ? property.floors.find((f) => f.level === activeLevel && f.focus) : undefined
    const was = lastUpper.current
    lastUpper.current = floor ? activeLevel : null
    // A room opening flies to it itself.
    if (useViewerStore.getState().roomViewId) return
    if (floor?.focus && floor.cutY !== undefined) {
      const [x0, z0, x1, z1] = floor.focus
      const sphere = new Sphere(new Vector3((x0 + x1) / 2, floor.cutY - 2.4, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0) * 0.46)
      void frameSphere(controls, sphere, { polar: 40, smoothTime: 1.1 })
    } else if (was !== null && activeLevel === null) void goToPreset(undefined, 1.1)
  }, [controls, activeLevel, property.floors, goToPreset])
}
