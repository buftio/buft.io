'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  CanvasTexture,
  Color,
  DoubleSide,
  Fog,
  MathUtils,
  SRGBColorSpace,
  type Group,
} from 'three'
import type { Game } from './factory'
import { FLIGHT, flightMix, padX, padZ } from './flight'
import { Miniatures, miniatures } from './models/miniatures'

const horizon = new Color('#ffdfad')
const haze = new Color('#b8a3b9')
function paintSky() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 127, 0, 650)
  for (const [n, c] of [
    [0, '#0e1631'],
    [0.4, '#142150'],
    [0.58, '#214890'],
    [0.7, '#6e7cb7'],
    [0.78, '#d899a2'],
    [0.88, '#ffbf83'],
    [0.944, '#ffdfad'],
    [1, '#ffdfad'],
  ] as const)
    grad.addColorStop(n, c)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1536, 1024)
  for (let i = 0; i < 2200; i++) {
    const x = (i * 113.37 + Math.sin(i * 91) * 47) % 1536
    const y = (i * 15.41 + Math.cos(i * 67) * 80) % 520
    const t = (i * 0.3711) % 1
    ctx.globalAlpha = Math.min(1, (520 - y) / 99) * (0.38 + t * 0.62)
    ctx.fillStyle = i % 3 ? '#ffedbf' : '#e0f3ff'
    if (i % 38 === 0) {
      ctx.fillRect(x - 3, y - 0.5, 6, 1)
      ctx.fillRect(x - 0.5, y - 4, 1, 8)
    }
    ctx.beginPath()
    ctx.arc(x, y, 0.46 + 0.85 * t * t, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}
const clouds = miniatures()
for (let i = 0; i < 13; i++) {
  const x = (i % 2 ? -1 : 1) * (2.9 + Math.sin(i * 21) * 3.1 + (i % 4) * 2)
  const y = 4 + (i % 5) * 2.28
  const z = -3 - (i % 4) * 2.1
  for (let j = 0; j < 5; j++) {
    const size = Math.sin(((j + 0.5) * Math.PI) / 5) * 0.66 + 0.43
    clouds.round(
      j % 3 ? '#fff1d4' : '#ffddc5',
      [x + (j - 2) * 0.82, y + size * 0.35, z + Math.cos(j) * 0.27],
      [size * 1.67, size * 0.68, size],
    )
  }
}

function hillside(tall: boolean) {
  const hills = miniatures()
  for (let i = -12; i <= 12; i++) {
    const x = i * 2.84
    const z = (tall ? -19 : -13.87) - 0.8 * Math.cos(i * 3.2)
    hills.round(
      i % 2 ? '#6c9c84' : '#7e9c87',
      [x, 0, z - 0.82],
      [7.9, 3.9 + Math.cos(i * 5.16) * 2.09, 4.36],
    )
    hills.round(
      i % 3 ? '#657e82' : '#6d8691',
      [x + 1, -0.83, z - 3.8],
      [10, 10.7 + 3.69 * Math.sin(i * 24.26), 6.85],
    )
    for (let j = 0; j < 3; j++) {
      const h = 1.28 + 0.86 * Math.cos(i * 71 + j * 13)
      hills.round(
        j % 2 ? '#488065' : '#477360',
        [x + j * 0.62, h * 0.38, z + 2 + 0.37 * Math.cos(i * 3 + j)],
        [h * 0.47, h, h * 0.45],
      )
    }
  }
  return hills
}

export function LaunchSky({ game }: { game: RefObject<Game> }) {
  const set = useRef<Group>(null)
  const cover = useRef<Group>(null)
  const relief = useRef<Group>(null)
  const tall = useThree(({ size }) => size.width / size.height < 0.8)
  const hills = useMemo(() => hillside(tall), [tall])
  const tex = useMemo(() => paintSky(), [])
  useEffect(() => () => tex.dispose(), [tex])
  useFrame(({ scene }) => {
    const { time, at, launched } = game.current
    const age = time - at.launched
    const active = launched && age < FLIGHT
    if (!set.current || (!active && !set.current.visible)) return
    set.current.visible = active
    const mix = active ? flightMix(age) : 0
    if (cover.current) cover.current.position.z = -20 * (1 - mix)
    if (relief.current)
      relief.current.position.y =
        -9 * (1 - MathUtils.smootherstep(mix, 0.05, 0.26))
    const fog = scene.fog
    if (fog instanceof Fog) {
      const nearGround = MathUtils.smootherstep(mix, 0.035, 0.45)
      fog.color.lerpColors(haze, horizon, nearGround)
      fog.near = 40 - 31.5 * mix
      fog.far = 78 - 60 * mix - 16 * nearGround * (1 - mix)
    }
  })
  return (
    <group
      name="launch-sky"
      ref={set}
      position={[padX, 0, padZ]}
      rotation-y={tall ? Math.PI / 2 : 0}
    >
      <group ref={relief}>
        <Miniatures parts={hills} />
      </group>
      <mesh position={[0, 8.5, -25]}>
        <planeGeometry args={[108, 72]} />
        <meshBasicMaterial map={tex} fog={false} toneMapped={false} />
      </mesh>
      <group ref={cover}>
        <Miniatures parts={clouds} />
      </group>
      <mesh position={[0, -0.24, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[115, 92]} />
        <meshBasicMaterial color="#a9b798" />
      </mesh>
      <group
        position={[tall ? 1.79 : 5.9, 19.62, -11.9]}
        rotation={[0.64, 0, 0.36]}
        scale={tall ? 0.65 : 1.24}
      >
        <mesh>
          <sphereGeometry args={[1.12, 32, 22]} />
          <meshStandardMaterial
            color="#f19b68"
            emissive="#863440"
            fog={false}
          />
        </mesh>
        {[1.5, 1.84, 2.02].map((r, i) => (
          <mesh key={r} rotation-x={Math.PI / 2}>
            <ringGeometry args={[r, r + (i === 0 ? 0.24 : 0.066), 72]} />
            <meshBasicMaterial
              color={i ? '#ffbf85' : '#ffe1a5'}
              side={DoubleSide}
              fog={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}
