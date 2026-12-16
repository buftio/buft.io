'use client'

import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import { useRef, useState, type ReactNode } from 'react'
import { Group, MathUtils } from 'three'
import { Dunes, tumbleHeight } from '../glite/dunes'
import { Practicals, type Glow } from './practicals'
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

const sunlight: Glow[] = [
  {
    position: [0, 0, 0],
    radius: 1.32,
    bias: 0,
    strength: 0.93,
    color: '#ffd253',
  },
]

const sun: Piece[] = [
  ['#ffbb36', [0, 0, 0], [0.4, 0.4, 0.15]],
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
      onClick={(e) => {
        e.stopPropagation()
        onSun()
      }}
    >
      <Clay pieces={sun} shape="smooth" />
      <Practicals lights={sunlight} />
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
      tumbleHeight(root.current.position.x) +
      Math.abs(Math.sin(time.current * 2.7)) * 0.035
    ball.current.rotation.z = -root.current.position.x * 4
  })
  return (
    <group ref={root} position={[0, tumbleHeight(0), 1.5]}>
      <group ref={ball}>
        <Clay pieces={twigs} shape="ring" />
      </group>
    </group>
  )
}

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
    <>
      <Reveal show={show} paused={paused}>
        <Dunes />
        <Tumbleweed paused={paused || !show} />
      </Reveal>
      <group position={[-0.7, 2.02, -1.25]}>
        <Reveal show={show} paused={paused}>
          <Sun onSun={onSun} />
        </Reveal>
      </group>
    </>
  )
}
