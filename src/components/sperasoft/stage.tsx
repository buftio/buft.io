'use client'

import { Instanced, type Item, type Vec3 } from '../../three/clay/primitives'
import { MAIN_TRACK, type Point } from './types'
import { railLines, supply } from './track'
import { memo } from 'react'

export const at = (p: Point, z = 0): Vec3 => [p.x - 50, 135 - p.y, z]

export const rand = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}

export const Ground = memo(function Ground() {
  return (
    <mesh position={at({ x: 50, y: 63.25 }, -2)} receiveShadow>
      <planeGeometry args={[100, 5.5]} />
      <shadowMaterial
        color="#442439"
        transparent
        opacity={0.57}
        depthWrite={false}
      />
    </mesh>
  )
})
const trees: Item[] = []
const trunks: Item[] = []
for (const [x, s] of [
  [1, 1],
  [4, 0.72],
  [18, 0.68],
  [29, 1.1],
  [53, 0.75],
  [72, 0.92],
  [99, 0.93],
]) {
  const y = 61 - 3 * s
  trunks.push({
    position: at({ x, y }, -6),
    scale: [0.7 * s, 6 * s, 0.8],
    color: '#694634',
  })
  for (let n = 0; n < 3; n++) {
    trees.push({
      position: [x - 50, 135 - y + (3 + n * 1.8) * s, -5],
      scale: [(6 - n) * s, 5 * s, 2 * s],
      color: ['#21414b', '#28535a', '#48736b'][n],
    })
  }
}
const snowPines = trees.map((item, i) => ({
  ...item,
  color: ['#26434a', '#87abb1', '#ffffe3'][i % 3],
}))
export const Surroundings = memo(function Surroundings({
  snow,
}: {
  snow: boolean
}) {
  return (
    <>
      <Instanced shape="cone" items={snow ? snowPines : trees} />
      <Instanced shape="slab" items={trunks} />
    </>
  )
})

const bars: Item[] = []
const pins: Item[] = []
const pinned = new Set<Point>()
for (const line of railLines) {
  line.forEach((p, i) => {
    if (!pinned.has(p)) {
      pinned.add(p)
      pins.push({ position: at(p), scale: 1.09, color: '#864527' })
      pins.push({ position: at(p, 0.43), scale: 0.61, color: '#ffda81' })
    }
    if (!i) return
    const a = line[i - 1]
    const dx = p.x - a.x
    const dy = p.y - a.y
    bars.push({
      position: at({ x: a.x + dx / 2, y: a.y + dy / 2 }),
      rotation: [0, 0, Math.atan2(-dx, -dy)],
      scale: [0.68, Math.hypot(dx, dy), 0.68],
      color: '#c7833c',
    })
  })
}
for (const points of [MAIN_TRACK, supply]) {
  points.slice(1).forEach((p, i) => {
    const a = points[i]
    const dx = p.x - a.x
    const dy = p.y - a.y
    const n = Math.round(Math.hypot(dx, dy) / 5)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      bars.push({
        position: at({ x: a.x + dx * t, y: a.y + dy * t }, -1.62),
        rotation: [0, 0, Math.atan2(-dy, dx)],
        scale: [0.64, 4.93, 0.64],
        color: j % 3 ? '#673538' : '#7d4132',
      })
    }
  })
}
export const Rails = memo(function Rails() {
  return (
    <>
      <Instanced shape="cylinder" items={bars} />
      <Instanced shape="bead" items={pins} />
    </>
  )
})
