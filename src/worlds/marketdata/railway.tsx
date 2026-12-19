import { steel, train } from '@/cameos/harbor/rail'
import { Handoff } from '../../travel/flight/handoff'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { ivory } from '../../three/clay/finishes'
import { Practicals } from '../../three/props/practicals'
import { light, type Painted } from '../../three/clay/painted'
import type { Channel } from './channel'

const track = 1.92

export function rails({ slab, box, drum }: Painted) {
  slab(-3.341, -0.067, track, 0.675, 0.112, 0.604, '#52617a')
  for (const z of [track - 0.218, track + 0.218]) {
    drum(-3.58, -0.166, z, 0.064, 0.079, 0.442, steel)
    drum(-3.58, 0.069, z, 0.072, 0.072, 0.045, light('#ffb563'))
    box(-2.411, 0.043, z, 2.387, 0.022, 0.044, ivory)
  }
  for (let i = 0; i < 14; i++)
    box(-3.515 + i * 0.167, 0.02, track, 0.088, 0.038, 0.524, '#a8684e')
}

export function Railway({
  channel,
  trading,
  reduced,
}: {
  channel: Channel
  trading: boolean
  reduced: boolean
}) {
  const coach = useRef<THREE.Group>(null)
  const { shell, lights } = useMemo(() => train(trading), [trading])
  useFrame(() => {
    const pullIn = reduced
      ? 1
      : THREE.MathUtils.smoothstep(channel.time, 0, 2.3)
    coach.current!.position.x = -1.595 - 0.436 * (1 - pullIn)
  })
  return (
    <group
      ref={coach}
      name="kontur-freight"
      scale-x={0.92}
      position={[-1.595, 0, track]}
    >
      <Handoff prop="train" position={[-0.5, 0.36, 0]} />
      <mesh>
        <bufferGeometry {...shell} />
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <Practicals lights={lights} />
    </group>
  )
}
