'use client'

import {
  Clay,
  Instanced,
  type Item,
  type Vec3,
} from '../marketdata/models/clay'
import { CHANNEL, MAIN_TRACK, type Point } from './types'
import { memo } from 'react'

export const at = (p: Point, z = 0): Vec3 => [p.x - 50, 135 - p.y, z]

export const rand = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}

export const Ground = memo(function Ground() {
  return (
    <>
      {[
        [0, 82.5],
        [87.5, 100],
      ].map(([from, to]) => (
        <Clay
          key={from}
          shape="slab"
          size={[to - from, 5.5, 6]}
          color="#cbb388"
          position={at({ x: (from + to) / 2, y: 63.25 }, -5)}
        />
      ))}
    </>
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

function buildRails(points: Point[]) {
  const rails: Item[] = [],
    joints: Item[] = [],
    ties: Item[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1]
    const dx = b.x - a.x,
      dy = a.y - b.y
    const length = Math.hypot(dx, dy)
    const angle = Math.atan2(-dx, dy)
    const nx = (-dy / length) * 1.9,
      ny = (dx / length) * 1.9
    const mid = at({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
    for (const s of [-1, 1]) {
      rails.push({
        position: [mid[0] + nx * s, mid[1] + ny * s, 0],
        rotation: [0, 0, angle],
        scale: [0.7, length, 0.7],
      })
      for (const p of [a, b])
        joints.push({
          position: [p.x - 50 + nx * s, 135 - p.y + ny * s, 0],
          scale: 0.85,
        })
    }
    for (let t = 2.5; t < length; t += 5) {
      const p = {
        x: a.x + ((b.x - a.x) * t) / length,
        y: a.y + ((b.y - a.y) * t) / length,
      }
      ties.push({
        position: at(p, -1.1),
        rotation: [0, 0, angle + Math.PI / 2],
        scale: [0.58, 4.9, 0.58],
      })
    }
  }
  return { rails, joints, ties }
}
const mainRails = buildRails(MAIN_TRACK)
const feedRails = buildRails([{ x: 95.8, y: 50.7 }, ...CHANNEL.slice(0, 3)])
function RailSet({ set }: { set: ReturnType<typeof buildRails> }) {
  return (
    <>
      <Instanced shape="cylinder" color="#a06e40" items={set.rails} />
      <Instanced shape="sphere" color="#8a7f6c" items={set.joints} />
      <Instanced shape="cylinder" color="#664441" items={set.ties} />
    </>
  )
}
export const Rails = memo(function Rails() {
  return (
    <>
      <RailSet set={mainRails} />
      <RailSet set={feedRails} />
    </>
  )
})
