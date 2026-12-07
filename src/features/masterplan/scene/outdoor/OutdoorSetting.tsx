import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, MeshStandardMaterial } from 'three'
import type { MasterPlan, Point2 } from '../../../../api/types'
import { Daylight, Planting } from '../../../../stage/outdoor/DaylightScene'
import { buildOutdoorLayout, type Band, type Quad } from './layout'
import { groundMaterial, outdoorTextures } from '../../../../stage/outdoor/textures'

/**
 * The master plan as a real place on a clear late morning: a physical sky with the sun in the
 * south-east, its light and soft blue skylight on everything, reflections from that sky in the
 * glass, open land running to the haze, and the streets, footpaths, highway and planting round the
 * buildings. The buildings themselves are drawn exactly as on the plan; only their setting changes.
 */

interface Props {
  plan: MasterPlan
  radius: number
}

export function OutdoorSetting({ plan, radius }: Props) {
  const layout = useMemo(() => buildOutdoorLayout(plan, radius), [plan, radius])

  return (
    <group>
      {/* Land well past the fog's far edge from anywhere the camera can go. */}
      <Daylight site={layout.site} top={40} radius={radius} skyRadius={radius * 11} landSize={radius * 20} />
      {layout.bands.map((b, i) => (
        <BandMesh key={i} band={b} />
      ))}
      <Markings quads={layout.lines.flatMap((l) => l.quads)} />
      <Planting spots={layout.near} castShadow />
      <Planting spots={layout.far} />
    </group>
  )
}

// ---- streetscape ----

/** Raised bands as a top surface and kerb sides; flush ones (asphalt) as a top alone. */
function prism(quads: Quad[], height: number) {
  const top: number[] = []
  const sides: number[] = []
  const topN: number[] = []
  const sideN: number[] = []
  const y = height || 0.03
  for (const q of quads) {
    // Wind each quad to face up.
    const [a, b, c] = q
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0
    const pts: Point2[] = up ? q : [q[0], q[3], q[2], q[1]]
    for (const i of [0, 1, 2, 0, 2, 3]) {
      top.push(pts[i][0], y, pts[i][1])
      topN.push(0, 1, 0)
    }
    if (!height) continue
    for (let i = 0; i < 4; i++) {
      const p = pts[i]
      const r = pts[(i + 1) % 4]
      const nx = r[1] - p[1]
      const nz = -(r[0] - p[0])
      const l = Math.hypot(nx, nz) || 1
      for (const [x, yy, z] of [[p[0], 0, p[1]], [r[0], 0, r[1]], [r[0], height, r[1]], [p[0], 0, p[1]], [r[0], height, r[1]], [p[0], height, p[1]]]) {
        sides.push(x, yy, z)
        sideN.push(nx / l, 0, nz / l)
      }
    }
  }
  const make = (pos: number[], nor: number[]) => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
    g.computeBoundingSphere()
    return g
  }
  return { top: make(top, topN), sides: sides.length ? make(sides, sideN) : null }
}

const KERB = new MeshStandardMaterial({ color: '#b4afa4', roughness: 0.88 })

function BandMesh({ band }: { band: Band }) {
  const geo = useMemo(() => prism(band.quads, band.height), [band])
  const material = useMemo(() => {
    const t = outdoorTextures()
    switch (band.finish) {
      case 'pavers':
        return groundMaterial({ map: t.pavers, tile: 2, macroScale: 300 })
      case 'lawn':
        return groundMaterial({ map: t.lawn, tile: 6, tintA: '#ffffff', tintB: '#e8edd2' })
      case 'asphalt':
        return groundMaterial({ map: t.asphalt, tile: 5, tintA: '#ffffff', tintB: '#e4e2de', polygonOffset: 2, roughness: 0.92 })
    }
  }, [band.finish])
  useEffect(
    () => () => {
      geo.top.dispose()
      geo.sides?.dispose()
      material.dispose()
    },
    [geo, material],
  )
  return (
    <group>
      <mesh geometry={geo.top} material={material} receiveShadow raycast={() => null} />
      {geo.sides && <mesh geometry={geo.sides} material={KERB} receiveShadow raycast={() => null} dispose={null} />}
    </group>
  )
}

function Markings({ quads }: { quads: Quad[] }) {
  const geo = useMemo(() => prism(quads, 0).top.translate(0, 0.015, 0), [quads])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <mesh geometry={geo} receiveShadow raycast={() => null}>
      <meshStandardMaterial color="#ecebe4" roughness={0.7} />
    </mesh>
  )
}

