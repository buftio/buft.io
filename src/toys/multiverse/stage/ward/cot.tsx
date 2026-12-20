import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { Pig } from '@/cameos/ward/pig'
import { starGeometry } from '@/cameos/lamplighters/models'
import { pillow, eiderdown } from '../../director/blanket'
import { has } from '../../story/types'
import { SetPiece, type StageProps } from '../craft'

function Sleeper({ run }: StageProps) {
  const rig = useRef<T.Group>(null)
  const closed = useRef<T.Group>(null)
  const head = useRef<T.Object3D>(null)
  useLayoutEffect(() => {
    const parent = rig.current!
    const lashes = closed.current!
    const face = parent.getObjectByName('pig-head')!
    head.current = face
    const eyes = face.children.find(
      (c) => c.position.x === 0.13 && c.position.y === 0.075,
    )
    if (!eyes) return
    eyes.visible = false
    face.add(lashes)
    return () => {
      eyes.visible = true
      parent.add(lashes)
    }
  }, [])
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    const breath = Math.sin(3 * t)
    rig.current!.scale.y = 1.07 + 0.023 * breath
    const face = head.current!
    face.rotation.z = -0.13 + 0.032 * breath
    face.rotation.y = -0.12
    const twitch =
      Math.pow(Math.max(0, Math.cos(1.43 * t)), 46) * Math.sin(25 * t)
    face.getObjectByName('pig-ear-1')!.rotation.z = -0.34 + 0.56 * twitch
  })
  return (
    <group
      ref={rig}
      position={[-0.058, 0.045, 0.013]}
      scale={1.29}
      rotation-y={-0.92}
    >
      <Pig still />
      <group ref={closed}>
        {[-1, 1].map((i) => (
          <mesh
            key={i}
            position={[0.128, 0.082, i * 0.182]}
            rotation={[-0.066, i * 0.842, 3.24]}
            scale={[1, 0.61, 1]}
          >
            <torusGeometry args={[0.038, 0.008, 6, 16, Math.PI]} />
            <meshStandardMaterial color="#572442" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Cot({ run }: StageProps) {
  const quilt = useMemo(() => eiderdown(48, 66), [])
  const star = useMemo(() => starGeometry(), [])
  return (
    <group position={[5.95, 0.525, 3.75]}>
      <SetPiece
        build={pillow}
        position={[0.192, 0.019, 0.104]}
        rotation-y={-0.314}
      />
      {!has(run.view.save, 'pig') && <Sleeper run={run} />}
      <mesh
        geometry={quilt}
        position={[-0.22, 0.207, -0.17]}
        castShadow
        receiveShadow
        rotation-y={-0.36}
      >
        <meshStandardMaterial
          vertexColors
          side={T.DoubleSide}
          roughness={0.93}
        />
      </mesh>
      <mesh
        geometry={star}
        position={[0.08, 0.328, 0.621]}
        rotation={[-1.22, 0.16, 0.24]}
        scale={[0.48, 0.48, 0.12]}
      >
        <meshStandardMaterial
          color="#ffce62"
          emissive="#f18c1a"
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  )
}
