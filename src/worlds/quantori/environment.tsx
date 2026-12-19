'use client'

import { useEffect, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { Pin, type PathPin } from '../../kit/pin'
import { useMemory } from '../../kit/memory'
import { Practicals, type Glow } from '../../three/props/practicals'
import { Steam } from '../../three/props/steam'
import { ivory, lamplight } from '../../three/clay/finishes'
import { MeshStandardMaterial } from 'three'
import { Sparkles } from '@react-three/drei'
import { Bake } from '../../three/clay/bake'
import { Clay, clay } from '../../three/clay/primitives'
import { PROTEIN } from './models/specimen'
import type { Phase } from './layout'
import {
  Bench,
  Flasks,
  Microscope,
  Monitor,
  Plant,
  Scientist,
  ServerRack,
  Stool,
  Whiteboard,
} from './models'
import { Thought, type Idea } from './thoughts'
import { ChemistryBench } from './chemistry-bench'

const crew: {
  angle: number
  action: 'think' | 'write' | 'peer'
  ideas: Idea[]
}[] = [
  { angle: -1.7, action: 'write', ideas: ['chart', 'molecule'] },
  { angle: -1.15, action: 'think', ideas: ['question', 'eureka'] },
  { angle: -0.6, action: 'peer', ideas: ['molecule', 'question'] },
  { angle: 0.6, action: 'think', ideas: ['eureka', 'chart'] },
  { angle: 1.15, action: 'write', ideas: ['molecule', 'eureka'] },
  { angle: 1.7, action: 'peer', ideas: ['question', 'chart'] },
]

export function Researchers({
  phase,
  matched,
  reduced,
}: {
  phase: Phase
  matched: number[]
  reduced: boolean
}) {
  const waiting = phase === 'dock'
  const [acknowledged, setAcknowledged] = useState(0)
  const assembled = matched.length === crew.length
  useEffect(() => {
    if (!matched.length || reduced) return
    const timer = window.setTimeout(
      () => setAcknowledged(matched.length),
      assembled ? 1450 : 850,
    )
    return () => window.clearTimeout(timer)
  }, [matched.length, reduced, assembled])
  const [prepared, setPrepared] = useState(0)
  // Bake one figure at a time during the final bind, before the camera pulls back.
  useEffect(() => {
    if (!waiting || prepared === crew.length) return
    const next = () => setPrepared(prepared + 1)
    if (typeof requestIdleCallback !== 'function') {
      const timer = window.setTimeout(next, 50)
      return () => window.clearTimeout(timer)
    }
    const id = requestIdleCallback(next)
    return () => cancelIdleCallback(id)
  }, [waiting, prepared])
  const figures = waiting ? crew.slice(0, prepared) : crew
  return (
    <group visible={!waiting}>
      {figures.map(({ angle, action, ideas }, i) => {
        const cheering =
          phase !== 'papers'
            ? i !== 4
            : !reduced &&
              matched.length > acknowledged &&
              (assembled || matched.at(-1) === i)
        const x = PROTEIN[0] + Math.sin(angle) * 2.6
        const z = PROTEIN[2] + Math.cos(angle) * 2.6
        return (
          <group key={i} position={[x, 0, z]}>
            <Bake tint={tintedClay}>
              <Scientist
                variant={i}
                action={cheering ? 'cheer' : action}
                rotation={[0, angle + Math.PI, 0]}
              />
            </Bake>
            {phase === 'papers' &&
              (i === 1 || i === 4) &&
              !matched.includes(i) && (
                <Thought
                  position={[0.25, 1.55, 0]}
                  ideas={ideas}
                  offset={i * 1.7}
                />
              )}
          </group>
        )
      })}
    </group>
  )
}

const pendant: Glow[] = [
  {
    position: [0, 3.18, 0],
    radius: 1.9,
    bias: 0.72,
    strength: 0.68,
    color: '#ff9248',
  },
  {
    position: [0, 3.14, 0],
    radius: 1.12,
    bias: 0.78,
    strength: 0.95,
    color: '#ffd37a',
  },
]
const bulbs: Glow[] = [
  {
    position: [0, 0.2, -2.51],
    radius: 0.94,
    bias: 0.37,
    strength: 0.32,
    color: '#4ff8ff',
  },
  ...[-1, 1].map((side): Glow => ({
    position: [1.23 * side, 0.2, -3.16],
    radius: 0.51,
    bias: 0.29,
    strength: 0.51,
    color: '#58eaff',
  })),
]

const nightTea = [[0, 0.28, 0, 0.73]] as const

type LabProps = { reduced: boolean; lamp: PathPin }

function NightShift({ reduced, lamp }: LabProps) {
  const narrow = useThree(({ size }) => size.width / size.height < 1.15)
  const hired = useMemory('aiko')
  const filled = useMemory('bottle')
  return (
    <group position={[narrow ? -3.35 : -4.1, 0, -6.65]}>
      <Pin link={lamp} position={[0, 3.36, 0]} />
      <Practicals lights={pendant} />
      {hired && (
        <Bake tint={tintedClay}>
          <Clay
            color="#526679"
            size={[1.24, 0.42, 0.83]}
            position={[-0.19, 0.21, -1.12]}
          />
          <Scientist
            variant="aiko"
            action="write"
            reduced={reduced}
            position={[-0.19, 0.42, -1.12]}
            rotation={[0, 0.14, 0]}
            scale={2.13}
          />
        </Bake>
      )}
      <Bake tint={tintedClay}>
        <group position={[0, 3.43, 0]}>
          <Clay
            shape="cylinder"
            color="#413455"
            size={[0.032, 7, 0.032]}
            position={[0, 3.6, 0]}
          />
          <Clay
            shape="cylinder"
            color="#b87948"
            size={[0.25, 0.26, 0.25]}
            position={[0, 0.47, 0]}
          />
          <mesh
            material={clay('#c97346')}
            position={[0, -0.105, 0]}
            scale={[0.695, 0.58, 0.695]}
            castShadow
          >
            <sphereGeometry
              args={[1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
          </mesh>
          {Array.from({ length: 16 }, (_, i) => (
            <mesh
              key={i}
              position={[0, -0.105, 0]}
              scale={[0.7, 0.58, 0.7]}
              material={clay('#efac5b')}
            >
              <sphereGeometry
                args={[1, 3, 10, (i * Math.PI) / 8, 0.023, 0, Math.PI / 2]}
              />
            </mesh>
          ))}
          <Clay
            shape="cylinder"
            color="#e59441"
            size={[1.44, 0.063, 1.44]}
            position={[0, -0.105, 0]}
          />
          <mesh position={[0, -0.146, 0]} scale={[0.68, 0.14, 0.68]}>
            <sphereGeometry args={[1, 24, 12]} />
            <meshBasicMaterial
              color={lamplight}
              toneMapped={false}
              fog={false}
            />
          </mesh>
          <pointLight
            position={[0, -0.46, 0.48]}
            color="#ffae56"
            intensity={6}
            distance={3.25}
          />
        </group>
        <group position={[-0.28, 0, 0]}>
          <ServerRack />
          <Clay
            color="#7f4339"
            size={[1.93, 0.09, 0.86]}
            position={[0, 1.282, 0]}
          />
          <Clay
            color="#e19259"
            size={[1.91, 0.026, 0.87]}
            position={[0, 1.316, 0]}
          />
          <group position={[-0.76, 1.33, 0.09]} rotation={[0, -0.17, 0]}>
            <Steam vents={nightTea} paused={reduced} />
            <Clay
              shape="cylinder"
              color="#e18056"
              size={[0.27, 0.26, 0.27]}
              position={[0, 0.13, 0]}
            />
            <Clay
              shape="torus"
              color="#e18056"
              size={[0.17, 0.17, 0.25]}
              position={[0.14, 0.14, 0]}
            />
            <Clay
              shape="cylinder"
              color={ivory}
              size={[0.28, 0.028, 0.28]}
              position={[0, 0.26, 0]}
            />
            <Clay
              shape="cylinder"
              color="#603243"
              size={[0.24, 0.01, 0.24]}
              position={[0, 0.275, 0]}
            />
            <Clay
              color="#fff4da"
              size={[0.012, 0.115, 0.012]}
              position={[-0.028, 0.217, 0.14]}
            />
            <Clay
              color="#ffc45a"
              size={[0.064, 0.07, 0.018]}
              position={[-0.028, 0.14, 0.14]}
              rotation={[0, 0, -0.21]}
            />
          </group>
        </group>
      </Bake>
      <Bake key={`${filled}-${hired}`} tint={tintedClay}>
        <ChemistryBench filled={filled} reduced={reduced} staffed={hired} />
      </Bake>
    </group>
  )
}

const tintedClay = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.92,
})

export function Lab({ reduced, lamp }: LabProps) {
  return (
    <>
      <Practicals lights={bulbs} />
      <NightShift reduced={reduced} lamp={lamp} />
      <Bake tint={tintedClay}>
        <group position={[-4.9, 0, -3.6]} rotation={[0, 1.05, 0]}>
          <Bench />
          <Monitor position={[0.35, 0.86, 0]} />
          <Flasks position={[-0.55, 0.86, 0.05]} scale={0.8} />
          <Stool position={[0, 0, 0.75]} />
        </group>
        <group position={[4.9, 0, -4.4]} rotation={[0, -0.95, 0]}>
          <Bench />
          <Microscope position={[-0.45, 0.86, 0]} />
          <Flasks position={[0.45, 0.86, 0]} />
          <Stool position={[-0.3, 0, 0.75]} />
        </group>
        <Whiteboard position={[2.4, 0, -7.6]} rotation={[0, -0.25, 0]} />
        <Plant position={[-6.4, 0, -1.4]} scale={1.2} />
        <Plant position={[6.6, 0, -6.6]} scale={1.4} />
        <Plant position={[-2.6, 0, -8]} />
      </Bake>
    </>
  )
}

/** Soft dust motes floating through the whole scene. */
export function Air() {
  return (
    <Sparkles
      count={130}
      scale={[22, 6, 16]}
      position={[1.5, 3, -2]}
      size={4}
      speed={0.15}
      opacity={0.5}
      color="#9df6ff"
    />
  )
}
