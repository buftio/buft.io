'use client'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type MeshStandardMaterial,
} from 'three'
import { DURATION, sunrise, type Game } from './defense'
import { timeline, type Phase } from './layout'

const turn = Math.PI * 2
const seconds = DURATION * 4

function chart() {
  const paper = document.createElement('canvas')
  paper.width = paper.height = 1280
  const g = paper.getContext('2d')!
  g.scale(64, 64)
  g.translate(10, 11)
  const wash = g.createRadialGradient(0, -2, 0, 0, -2, 10)
  wash.addColorStop(0, '#1e5578')
  wash.addColorStop(0.39, '#173b65')
  wash.addColorStop(0.69, '#1d2d55')
  wash.addColorStop(0.91, '#131d3f')
  wash.addColorStop(1, '#0a122f')
  g.fillStyle = wash
  g.fillRect(-10, -11, 20, 20)
  function line(r: number, w: number, col: string, start = 0, end = turn) {
    g.beginPath()
    g.lineWidth = w
    g.strokeStyle = col
    g.arc(0, 0, r, start, end)
    g.stroke()
  }
  function dot(x: number, y: number, r: number, color: string) {
    g.beginPath()
    g.fillStyle = color
    g.arc(x, y, r, 0, turn)
    g.fill()
  }
  function bloom(x: number, y: number, r: number, color: string) {
    const b = g.createRadialGradient(x, y, 0, x, y, r)
    b.addColorStop(0, color)
    b.addColorStop(1, color.slice(0, 7) + '00')
    g.fillStyle = b
    g.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  bloom(-4.6, -5.8, 3.3, '#bd7ed532')
  bloom(4, -2.9, 5, '#3da6cb33')
  bloom(0, -8.5, 3, '#f4b05e31')
  g.strokeStyle = '#8dceff16'
  g.lineWidth = 0.016
  g.beginPath()
  for (let i = -20; i < 20; i++) {
    g.moveTo(i * 0.5, -11)
    g.lineTo(i * 0.5, 9)
    g.moveTo(-10, i * 0.5 - 1)
    g.lineTo(10, i * 0.5 - 1)
  }
  g.stroke()
  let seed = 304
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 435; i++) {
    const x = rand() * 20 - 10,
      y = rand() * 20 - 11
    const r = 0.006 + rand() ** 5 * 0.03
    dot(x, y, r, '#d8f9ff88')
    if (r > 0.032) {
      bloom(x, y, 0.25, '#9fdaff55')
      g.fillStyle = '#f2faffb0'
      g.fillRect(x - 0.008, y - 0.076, 0.016, 0.15)
      g.fillRect(x - 0.064, y - 0.008, 0.13, 0.016)
    }
  }
  for (const r of [2.6, 4.35, 5.9, 7.4]) {
    line(r, 0.018, '#88d6f833')
    line(r - 0.07, 0.012, '#88d6f822')
  }
  line(8, 0.025, '#ffd8a9a1')
  line(8.07, 0.025, '#88d6f877')
  line(8.29, 0.43, '#090e2fb0')
  for (let i = 0; i < 180; i++) {
    g.rotate(turn / 180)
    g.fillStyle = i % 5 ? '#81bfe66b' : '#f5c171eb'
    g.fillRect(-0.013, -8.37, 0.026, i % 5 ? 0.092 : 0.24)
  }
  // A few star charts follow the diagrams printed on the note.
  for (const path of [
    [
      [-7, 0.42],
      [-6.8, -0.22],
      [-6.05, -0.5],
      [-5.53, -1.34],
      [-5.8, -2.1],
      [-5.27, -2.61],
    ],
    [
      [4.9, -4.7],
      [5.34, -4.88],
      [5.91, -4.58],
      [5.93, -3.96],
      [6.47, -3.65],
    ],
    [
      [1.53, 1.7],
      [2.18, 1.93],
      [2.71, 1.57],
      [3.12, 1.8],
      [3.64, 1.52],
      [4.58, 1.47],
    ],
    [
      [-2.84, -8.3],
      [-1.7, -8.77],
      [-1, -8.52],
      [-0.33, -9.1],
      [0.63, -8.73],
      [1.19, -9.12],
      [2.4, -8.67],
    ],
    [
      [-4.6, 1.38],
      [-4.12, 1.02],
      [-3.38, 1.06],
      [-2.98, 1.65],
      [-3.68, 1.92],
      [-4.12, 1.02],
    ],
  ]) {
    g.beginPath()
    for (const [x, y] of path) g.lineTo(x, y)
    g.lineWidth = 0.018
    g.strokeStyle = '#9ee4fc78'
    g.stroke()
    for (const [x, y] of path) {
      dot(x, y, 0.055, '#94ddff')
      dot(x, y, 0.026, '#fff2bb')
      bloom(x, y, 0.19, '#aedef75f')
    }
  }
  dot(0, 0, 1.71, '#091531')
  line(1.63, 0.076, '#183158')
  line(1.67, 0.015, '#9adaff')
  line(1.51, 0.04, '#628bb0')
  for (let i = 0; i < 60; i++) {
    g.rotate(turn / 60)
    g.fillStyle = i % 5 ? '#8fbdd88c' : '#ffdda5'
    g.fillRect(-0.012, -1.46, 0.024, i % 5 ? 0.06 : 0.13)
  }
  bloom(0, 0, 2.1, '#45d2ff')
  dot(0, 0, 1.16, '#18466a')
  line(1.19, 0.05, '#6bffff')
  line(1.11, 0.017, '#8ceaff')
  bloom(0, -0.35, 1.24, '#388f9a')
  bloom(0, 0, 0.62, '#0a183d')
  const edge = g.createRadialGradient(0, -1, 8.87, 0, -1, 9.95)
  edge.addColorStop(0, '#0b133400')
  edge.addColorStop(1, '#0b1334')
  g.fillStyle = edge
  g.fillRect(-10, -11, 20, 20)
  const tex = new CanvasTexture(paper)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  tex.repeat.set(4, 4)
  tex.offset.set(-1.5, -1.55)
  return tex
}

function light() {
  const window = document.createElement('canvas')
  window.width = window.height = 128
  const g = window.getContext('2d')!
  const glow = g.createRadialGradient(77, 9, 0, 77, 9, 81)
  glow.addColorStop(0, '#fff')
  glow.addColorStop(0.55, '#a6a6a6')
  glow.addColorStop(1, '#363636')
  g.fillStyle = glow
  g.fillRect(0, 0, 128, 128)
  for (let i = -4; i <= 4; i++) {
    g.fillStyle = '#14051636'
    g.beginPath()
    g.moveTo(76 + i * 13, 0)
    g.lineTo(79 + i * 13, 0)
    g.lineTo(64 + i * 23, 128)
    g.lineTo(60 + i * 23, 128)
    g.fill()
  }
  const texture = new CanvasTexture(window)
  texture.repeat.set(4, 4)
  texture.offset.set(-1.5, -1.55)
  return texture
}

export function NightWatch({
  game,
  phase,
  since,
  reduced,
}: {
  game: RefObject<Game>
  phase: Phase
  since: RefObject<number>
  reduced: boolean
}) {
  const paper = useMemo(() => chart(), [])
  const glow = useMemo(() => light(), [])
  useEffect(() => () => glow.dispose(), [glow])
  const floor = useRef<MeshStandardMaterial>(null)
  const dial = useRef<Mesh>(null)
  const compass = useRef<Group>(null)
  useEffect(() => () => paper.dispose(), [paper])
  useFrame(({ clock }) => {
    if (phase === 'papers') return
    if (!dial.current || !compass.current || !floor.current) return
    const enter =
      phase === 'flight'
        ? MathUtils.smootherstep(
            clock.elapsedTime - since.current,
            timeline.flight.rise,
            timeline.flight.done,
          )
        : 1
    floor.current.opacity = enter
    compass.current.scale.setScalar(Math.max(0.001, enter))
    const now = game.current
    const remain = Math.max(
      0,
      1 - (now.end < 0 ? now.time : now.end) / DURATION,
    )
    const dawn = sunrise(now)
    floor.current.emissive.setRGB(0.18 * dawn, 0.068 * dawn, 0.02 * dawn)
    dial.current.geometry.setDrawRange(0, 6 * Math.ceil(remain * seconds))
    if (!reduced) {
      const pulse = Math.max(0, 1 - (now.time - now.hurt) * 2)
      compass.current.scale.multiplyScalar(1 + 0.1 * pulse)
    }
  })
  return (
    <group position={[0, 0.004, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial
          ref={floor}
          map={paper}
          emissiveMap={glow}
          fog={false}
          transparent
          depthWrite={false}
          opacity={phase === 'flight' ? 0 : 1}
          roughness={0.82}
        />
      </mesh>
      <group ref={compass} position={[0, 0.004, 0]}>
        <mesh ref={dial} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <ringGeometry args={[1.52, 1.59, seconds, 1, Math.PI / 2]} />
          <meshBasicMaterial
            color="#ffd872"
            toneMapped={false}
            transparent
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  )
}
