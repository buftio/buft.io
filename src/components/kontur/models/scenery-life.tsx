'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import {
  AdditiveBlending,
  Object3D,
  type Group,
  type InstancedMesh,
} from 'three'
import type { ModelProps } from './kit'
import { Miniatures, miniatures } from './miniatures'
import { Practicals } from '../../three/practicals'
import { freightTrain, stacks, track } from './railway'

const train = freightTrain()
const speed = 1.15
const drive = miniatures()
for (const side of [-1, 1]) {
  drive.slab('#f5c16b', [0, 0, side * 0.436], [1.02, 0.049, 0.038])
  for (const x of [-0.48, 0.48])
    drive.drum(
      '#fff3b6',
      [x, 0, side * 0.446],
      [0.078, 0.079, 0.078],
      [Math.PI / 2, 0, 0],
    )
}
const headlights = train.glass.items.map(({ position }) => ({
  position,
  color: '#ffab4b',
  radius: 1.25,
  bias: 0.44,
  strength: 0.72,
}))
const puff = new Object3D()
const count = 5

export function SceneryLife({ game, reduced }: ModelProps) {
  const engine = useRef<Group>(null)
  const coupling = useRef<Group>(null)
  const steam = useRef<InstancedMesh>(null)
  const still = useRef(false)
  useFrame(() => {
    const mesh = steam.current
    if (!engine.current || !mesh || (reduced && still.current)) return
    still.current = !!reduced
    const t = reduced ? 0 : game.current.time
    const distance = t * speed
    const x = ((distance + 17.5) % 48) - 24
    const spin = -distance / 0.185
    coupling.current!.position.set(
      Math.cos(spin) * 0.094,
      0.29 + Math.sin(spin) * 0.094,
      0,
    )
    engine.current.position.x = x
    for (let i = 0; i < mesh.count; i++) {
      const stack = Math.floor(i / count)
      const moving = stack === stacks.length
      const age = (t * (moving ? 0.56 : 0.26) + i / count + stack * 0.32) % 1
      const size = (moving ? 0.36 : 0.59) * Math.sin(age * Math.PI) + 0.001
      puff.position.set(
        (moving ? x + 0.45 : stacks[stack][0]) -
          age * (moving ? speed / 0.56 + 0.33 : 0.74),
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
      <group name="freight-train" ref={engine} position={[-6.5, 0, track]}>
        <Miniatures parts={train} />
        <group name="coupling-rods" ref={coupling}>
          <Miniatures parts={drive} />
        </group>
        <Practicals lights={headlights} />
        <mesh
          position={[2.22, 0.59, 0]}
          rotation={[0, 0, -0.17]}
          renderOrder={3}
        >
          <planeGeometry args={[2.9, 1.31]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
            vertexShader={`varying vec2 v;
         void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
            fragmentShader={`varying vec2 v;
          void main(){
           float falloff=1.-smoothstep(.0,1.,v.x);
           float cone=1.-smoothstep(.0,.05+v.x*.4,abs(v.y-.5));
           gl_FragColor=vec4(vec3(1.,.74,.36),cone*falloff*.37);
         }`}
          />
        </mesh>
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
