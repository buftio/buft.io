'use client'

import { useEffect, useState } from 'react'
import { Practicals, type Glow } from '../three/practicals'
import { Steam } from '../three/steam'
import { ivory, lamplight } from '../three/finishes'
import { MeshStandardMaterial } from 'three'
import { Sparkles } from '@react-three/drei'
import { Bake } from './bake'
import { Clay, clay } from '../marketdata/models/clay'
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
    const id = window.requestIdleCallback?.(() => setPrepared(prepared + 1))
    return () => {
      if (id !== undefined) window.cancelIdleCallback(id)
    }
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

const bulbs: Glow[] = [
  {
    position: [-4.22, 3.21, -6.65],
    radius: 1.64,
    bias: 0.58,
    strength: 0.63,
    color: '#ff9248',
  },
  {
    position: [-4.22, 3.18, -6.65],
    radius: 0.72,
    bias: 0.58,
    strength: 0.92,
    color: '#ffd37a',
  },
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

function NightShift({ reduced }: { reduced: boolean }) {
  return (
    <>
      <group position={[-4.22, 3.43, -6.65]}>
        <Clay
          shape="cylinder"
          color="#413455"
          size={[0.032, 7, 0.032]}
          position={[0, 3.6, 0]}
        />
        <Clay
          shape="cylinder"
          color="#b87948"
          size={[0.19, 0.24, 0.19]}
          position={[0, 0.26, 0]}
        />
        <mesh
          material={clay('#25646d')}
          position={[0, -0.105, 0]}
          scale={[0.44, 0.41, 0.44]}
          castShadow
        >
          <sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <Clay
          shape="cylinder"
          color="#e59441"
          size={[0.92, 0.06, 0.92]}
          position={[0, -0.105, 0]}
        />
        <mesh position={[0, -0.146, 0]} scale={[0.435, 0.18, 0.435]}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshBasicMaterial color={lamplight} toneMapped={false} fog={false} />
        </mesh>
        <pointLight
          position={[0, -0.4, 0.44]}
          color="#ffae56"
          intensity={9}
          distance={3.25}
        />
      </group>
      <group position={[-5, 0, -7.2]} rotation={[0, 0.35, 0]}>
        <ServerRack />
        <group position={[0.47, 1.24, 0.06]} rotation={[0, -0.54, 0]}>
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
    </>
  )
}

/** The lab around the protein: the supercomputer, benches, a whiteboard, plants. */
const tintedClay = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.92,
})

export function Lab({ reduced }: { reduced: boolean }) {
  return (
    <>
      <Practicals lights={bulbs} />
      <Bake tint={tintedClay}>
        <NightShift reduced={reduced} />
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
