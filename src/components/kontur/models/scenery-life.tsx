'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Object3D, type Group, type InstancedMesh } from 'three'
import { Miniatures } from './miniatures'
import { Practicals } from '../../three/practicals'
import { freightTrain, stacks, track } from './railway'

const train = freightTrain()
const headlights = train.glass.items.map(({ position }) => ({
  position,
  color: '#ffab4b',
  radius: 1.25,
  bias: 0.44,
  strength: 0.72,
}))
const puff = new Object3D()
const count = 5

export function SceneryLife({ reduced }: { reduced: boolean }) {
  const engine = useRef<Group>(null)
  const steam = useRef<InstancedMesh>(null)
  const still = useRef(false)
  useFrame(({ clock }) => {
    const mesh = steam.current
    if (!engine.current || !mesh || (reduced && still.current)) return
    still.current = reduced
    const t = reduced ? 0 : clock.elapsedTime
    const x = ((t * 1.15 + 17.5) % 48) - 24
    engine.current.position.x = x
    for (let i = 0; i < mesh.count; i++) {
      const stack = Math.floor(i / count)
      const moving = stack === stacks.length
      const age = (t * (moving ? 0.56 : 0.26) + i / count + stack * 0.32) % 1
      const size = (moving ? 0.36 : 0.59) * Math.sin(age * Math.PI) + 0.001
      puff.position.set(
        (moving ? x + 0.45 : stacks[stack][0]) - age * (moving ? 1.35 : 0.74),
        (moving ? 1.42 : stacks[stack][1]) + age * (moving ? 1.02 : 1.72),
        (moving ? track : stacks[stack][2]) +
          Math.sin(i + age * 3) * age * 0.18,
      )
      puff.scale.set(size, size * 0.87, size)
      puff.updateMatrix()
      mesh.setMatrixAt(i, puff.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <group ref={engine} position={[-6.5, 0, track]}>
        <Miniatures parts={train} />
        <Practicals lights={headlights} />
      </group>
      <instancedMesh
        ref={steam}
        args={[undefined, undefined, count * (stacks.length + 1)]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.5, 9, 6]} />
        <meshStandardMaterial color="#fff4e4" roughness={1} />
      </instancedMesh>
    </>
  )
}
