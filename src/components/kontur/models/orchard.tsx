'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type InstancedMesh, Object3D, DoubleSide } from 'three'
import { W } from '../map'
import type { ModelProps } from './kit'
import type { SetPieces } from './miniatures'

const treeX = -W / 2 - 1.65
const grove = [
  [-2, 1.15, 0],
  [0.2, 0.6, -1.3],
  [3.9, 0.8, -0.5],
  [1.8, 0.52, -2.4],
]

export function plantOrchard({ round, wedge, drum }: SetPieces) {
  for (const [z, h, offset] of grove) {
    const x = treeX + offset
    drum('#8f5740', [x, h, z], [h * 0.23, h * 2.2, h * 0.23])
    for (let i = 0; i < 15; i++) {
      const angle = 2.4 * i
      const r = Math.sqrt(i / 14) * h
      round(
        ['#ffb199', '#ea887a', '#f3a5a0', '#ffd2b2'][i % 4],
        [x + Math.cos(angle) * r, h * 2.7 - r * 0.65, z + Math.sin(angle) * r],
        [h * 0.83, h * 0.72, h * 0.75],
      )
    }
  }
  for (let i = 0; i < 72; i++) {
    const x = treeX - 1.6 + Math.abs(Math.sin(i * 1.89)) * 2.58
    const z = -4.5 + 9 * ((i * 0.618) % 1)
    if (Math.abs(x + 10.87) < 0.42 && Math.abs(z + 0.05) < 0.3) continue
    for (const side of [-1, 1])
      wedge(
        side < 0 ? '#3b825e' : '#84af5c',
        [x, -0.051, z],
        [0.108, 0.19 + 0.069 * Math.sin(i), 0.049],
        [0, i + side * 1.09, -0.35],
      )
    if (i % 4 === 0) round(i % 3 ? '#ffe6a4' : '#ff7c4a', [x, 0.15, z], 0.14)
  }
}

const transform = new Object3D()
export function Orchard({ game, reduced }: ModelProps) {
  const drifting = useRef<InstancedMesh>(null)
  useFrame(() => {
    const mesh = drifting.current
    if (!mesh) return
    const t = game.current.time
    for (let i = 0; i < mesh.count; i++) {
      const age = (t * 0.15 + i * 0.618) % 1
      transform.position.set(
        treeX + age * 1.6 + Math.sin(i + age * 8) * 0.56,
        2.5 - age * 2.5,
        -2.2 + 5 * ((i * 0.477) % 1) + age,
      )
      transform.rotation.set(i + t, i + age * 5, i)
      transform.scale.setScalar(0.105 * Math.sin(age * Math.PI))
      transform.updateMatrix()
      mesh.setMatrixAt(i, transform.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return reduced ? null : (
    <instancedMesh
      ref={drifting}
      args={[undefined, undefined, 30]}
      frustumCulled={false}
    >
      <circleGeometry args={[0.5, 5]} />
      <meshBasicMaterial color="#ffb69d" side={DoubleSide} />
    </instancedMesh>
  )
}
