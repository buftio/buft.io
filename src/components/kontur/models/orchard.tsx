'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type InstancedMesh, Object3D, DoubleSide } from 'three'
import { Instanced, type Item } from '../../marketdata/models/clay'
import { W } from '../map'

const treeX = -W / 2 - 1.65
const orchard: Item[] = []
const grove = [
  [-2, 1.15, 0],
  [0.2, 0.6, -1.3],
  [3.9, 0.8, -0.5],
  [1.8, 0.52, -2.4],
]
for (const [z, h, offset] of grove) {
  const x = treeX + offset
  for (let i = 0; i < 15; i++) {
    const angle = 2.4 * i
    const r = Math.sqrt(i / 14) * h
    orchard.push({
      position: [
        x + Math.cos(angle) * r,
        h * 2.7 - r * 0.65,
        z + Math.sin(angle) * r,
      ],
      scale: [h * 0.83, h * 0.72, h * 0.75],
      color: ['#ffb199', '#ea887a', '#f3a5a0', '#ffd2b2'][i % 4],
    })
  }
}
const grass: Item[] = []
for (let i = 0; i < 85; i++) {
  const x = treeX - 1.6 + Math.abs(Math.sin(i * 1.89)) * 2.58
  const z = -4.5 + 9 * ((i * 0.618) % 1)
  grass.push({
    position: [x, 0.07, z],
    rotation: [0, i, 0.35],
    scale: [0.06, 0.16, 0.18],
    color: i % 3 ? '#6b9c57' : '#80b459',
  })
  if (i % 4 === 0)
    orchard.push({
      position: [x, 0.185, z],
      scale: 0.14,
      color: i % 3 ? '#ffe6a4' : '#ff7c4a',
    })
}
const trunks: Item[] = grove.map(([z, h, offset]) => ({
  position: [treeX + offset, h, z],
  scale: [h * 0.23, h * 2.2, h * 0.23],
  color: '#8f5740',
}))

const transform = new Object3D()
export function Orchard({ reduced }: { reduced: boolean }) {
  const drifting = useRef<InstancedMesh>(null)
  useFrame(({ clock }) => {
    const mesh = drifting.current
    if (!mesh) return
    const t = clock.elapsedTime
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
  return (
    <>
      <Instanced shape="sphere" items={orchard} />
      <Instanced shape="slab" items={grass} castShadow={false} />
      <Instanced shape="cylinder" items={trunks} />
      {!reduced && (
        <instancedMesh
          ref={drifting}
          args={[undefined, undefined, 30]}
          frustumCulled={false}
        >
          <circleGeometry args={[0.5, 5]} />
          <meshBasicMaterial color="#ffb69d" side={DoubleSide} />
        </instancedMesh>
      )}
    </>
  )
}
