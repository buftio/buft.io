'use client'

import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import { useRef, useState, type ReactNode } from 'react'
import { Group, MathUtils } from 'three'
import { Clay, type Piece } from '../glite/clay'

export function Reveal({
  show,
  paused,
  children,
}: {
  show: boolean
  paused: boolean
  children: ReactNode
}) {
  const group = useRef<Group>(null)
  const [initialScale] = useState(() => (show ? 1 : 0.001))
  useFrame((_, delta) => {
    if (!group.current) return
    const target = show ? 1 : 0.001
    const scale = group.current.scale.x
    if (scale === target && group.current.visible === show) return
    const next =
      paused || Math.abs(scale - target) < 0.001
        ? target
        : MathUtils.damp(scale, target, 7, Math.min(delta, 0.05))
    group.current.scale.setScalar(next)
    group.current.visible = next > 0.005
  })
  return (
    <group ref={group} scale={initialScale}>
      {children}
    </group>
  )
}

const sunglasses: Piece[] = [
  ['#463a31', [0, 0, 0], [0.06, 0.018, 0.027]],
  ...[-0.13, 0.13].flatMap((x): Piece[] => [
    ['#463a31', [x, 0, 0], [0.13, 0.09, 0.035]],
    ['#192e35', [x, 0, 0.024], [0.105, 0.065, 0.018]],
    ['#d2ecdf', [x - 0.032, 0.023, 0.04], [0.025, 0.01, 0.005]],
  ]),
]
const hat: Piece[] = [
  ['#ce9556', [0, 0, 0], [0.55, 0.055, 0.44]],
  ['#edc885', [0, 0.075, -0.035], [0.31, 0.18, 0.28]],
]

export function DesertHat({
  show,
  paused,
}: {
  show: boolean
  paused: boolean
}) {
  return (
    <Reveal show={show} paused={paused}>
      <group position={[0, 0.5, 0]} rotation={[0, 0, -0.12]}>
        <Clay pieces={hat} shape="smooth" />
        <mesh position={[0, 0.048, -0.035]}>
          <cylinderGeometry args={[0.288, 0.3, 0.065, 24]} />
          <meshStandardMaterial color="#865734" roughness={0.95} />
        </mesh>
      </group>
      <group position={[0, 0.29, 0.32]}>
        <Clay pieces={sunglasses} />
      </group>
    </Reveal>
  )
}

const cactus: Piece[] = [
  ['#6f9566', [0, 0.63, 0], [0.16, 0.72, 0.15]],
  ['#6f9566', [-0.23, 0.53, 0], [0.29, 0.1, 0.105]],
  ['#7ba072', [-0.43, 0.71, 0], [0.1, 0.29, 0.105]],
  ['#6f9566', [0.2, 0.82, 0], [0.26, 0.1, 0.105]],
  ['#7ba072', [0.39, 1, 0], [0.1, 0.29, 0.105]],
  ...[-0.08, 0, 0.08].map((x): Piece => [
    '#a3ba7d',
    [x, 0.64, 0.135],
    [0.012, 0.52, 0.014],
  ]),
  ['#d67d67', [0.01, 1.36, 0], [0.09, 0.055, 0.08]],
]

const sun: Piece[] = [
  ['#f3a02b', [0, 0, 0], [0.4, 0.4, 0.15]],
  ['#a06030', [0.04, -0.15, 0.147], [0.065, 0.025, 0.015]],
  ...Array.from({ length: 10 }, (_, i): Piece => {
    const a = (i * Math.PI) / 5
    return [
      '#eca14a',
      [Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0],
      [0.035, 0.09, 0.035],
      [0, 0, -a],
    ]
  }),
]

function Sun({ onSun }: { onSun: () => void }) {
  return (
    <Billboard
      position={[-0.7, 2.02, -1.25]}
      onClick={(e) => {
        e.stopPropagation()
        onSun()
      }}
    >
      <Clay pieces={sun} shape="smooth" />
      <group position={[0, 0.07, 0.15]} scale={1.15}>
        <Clay pieces={sunglasses} />
      </group>
    </Billboard>
  )
}

const twigs: Piece[] = Array.from({ length: 6 }, (_, i) => [
  i % 2 ? '#b37e43' : '#d0a169',
  [0, 0, 0],
  [1, 0.9, 1.1],
  [i * 0.8, i * 1.3, i * 0.6],
])

function Tumbleweed({ paused }: { paused: boolean }) {
  const root = useRef<Group>(null)
  const ball = useRef<Group>(null)
  const time = useRef(0)
  useFrame((_, delta) => {
    if (paused || !root.current || !ball.current) return
    time.current += Math.min(delta, 0.05)
    root.current.position.x = Math.sin(time.current * 0.45) * 1.65
    root.current.position.y =
      0.24 + Math.abs(Math.sin(time.current * 2.7)) * 0.035
    ball.current.rotation.z = -root.current.position.x * 4
  })
  return (
    <group ref={root} position={[0, 0.24, 1.5]}>
      <group ref={ball}>
        <Clay pieces={twigs} shape="ring" />
      </group>
    </group>
  )
}

const dunes: Piece[] = [
  ['#c28c4c', [0, -0.05, 0], [2.6, 0.15, 2.1]],
  ['#d79d54', [-1.05, 0.02, -0.6], [1.5, 0.36, 1.28]],
  ['#e2aa62', [1.45, 0, -0.55], [1.25, 0.46, 1.3]],
  ['#e6b575', [0, 0.015, 1.05], [2.15, 0.23, 0.94]],
  ['#ca8b46', [-0.5, 0, -1.45], [1.75, 0.52, 0.9]],
]

export function DesertEnvironment({
  show,
  paused,
  onSun,
}: {
  onSun: () => void
  show: boolean
  paused: boolean
}) {
  return (
    <Reveal show={show} paused={paused}>
      <Clay pieces={dunes} shape="smooth" />
      <group position={[-1.65, 0.22, -0.75]} rotation-y={0.5}>
        <Clay pieces={cactus} />
      </group>
      <group position={[1.8, 0.25, -0.4]} scale={0.8} rotation-y={0.3}>
        <Clay pieces={cactus} />
      </group>
      <group position={[-1.25, 0.12, 1.15]} scale={0.35} rotation-y={0.3}>
        <Clay pieces={cactus} />
      </group>
      {show && <Sun onSun={onSun} />}
      <Tumbleweed paused={paused || !show} />
    </Reveal>
  )
}
