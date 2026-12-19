import { useFrame } from '@react-three/fiber'
import { type RefObject, useRef } from 'react'
import type { Group } from 'three'
import {
  honey,
  ivory,
  Miniature,
  plum,
  StillLife,
} from '../../three/clay/sculpture'
import { useMemory } from '../../components/paths/memory'
import { Practicals } from '../../three/props/practicals'
import { at } from './stage'

const pine = '#167d78'
const cherry = '#d6382c'
const cedar = '#b35430'
const leaf = '#498646'
const skin = '#efad78'
const mint = '#a9c7a0'

function fruit(
  m: Miniature,
  x: number,
  y: number,
  z: number,
  r: number,
  tomato: boolean,
) {
  m.oval(
    tomato ? '#eb3923' : '#ff9713',
    [x, y, z],
    [r, r * (tomato ? 0.86 : 0.95), r],
  )
  m.oval(
    leaf,
    [x + 0.22 * r, y + 0.89 * r, z],
    [r * 0.52, r * 0.19, r * 0.31],
    0.35,
  )
  if (tomato)
    m.oval(
      leaf,
      [x - 0.29 * r, y + 0.83 * r, z],
      [r * 0.44, r * 0.16, r * 0.24],
      -0.32,
    )
}

function crate(m: Miniature, x: number, y: number, z: number, w: number) {
  m.block(cedar, [x, y, z], [w, 0.28, 0.36], 0.035)
  for (const h of [-0.09, 0.065])
    m.block('#da8b47', [x, y + h, z + 0.18], [w, 0.12, 0.05])
  for (const side of [-1, 1]) {
    m.block(
      '#ffd08b',
      [x + side * (w / 2 - 0.07), y + 0.02, z + 0.21],
      [0.091, 0.33, 0.075],
    )
  }
}

function kiosk() {
  const m = new Miniature()
  m.block('#603240', [0, 0.68, -0.33], [1.69, 1.34, 0.19], 0.03)
  for (let i = -3; i <= 3; i++)
    m.block('#86454a', [i * 0.22, 0.87, -0.21], [0.197, 0.96, 0.04])
  for (const s of [-1, 1]) {
    m.block(cedar, [s * 0.82, 0.79, 0.04], [0.12, 1.58, 0.23], 0.03)
    m.block(honey, [s * 0.82, 0.8, 0.16], [0.069, 1.54, 0.041])
    m.block(pine, [s * 0.82, 0.38, 0.17], [0.17, 0.18, 0.17], 0.02)
    m.stroke('#734324', 0.017, [
      [s * 0.68, 1.35, 0.06],
      [s * 0.68, 1.09, 0.06],
    ])
    m.oval(ivory, [s * 0.68, 1.09, 0.06], [0.073, 0.086, 0.073])
  }
  m.block(pine, [0, 0.25, 0.135], [1.79, 0.5, 0.51], 0.035)
  m.block('#ffcb76', [0, 0.43, 0.384], [1.79, 0.058, 0.067])
  m.block(cedar, [0, 0.055, 0.15], [1.84, 0.1, 0.58], 0.015)
  m.block(ivory, [0, 0.523, 0.16], [1.86, 0.084, 0.55], 0.021)
  for (let i = -4; i <= 4; i++) {
    const color = i % 2 ? ivory : cherry
    m.block(color, [i * 0.215, 1.54, 0.035], [0.215, 0.074, 0.76], 0.012, 0.41)
    m.block(color, [i * 0.215, 1.335, 0.37], [0.215, 0.143, 0.067], 0.013)
    m.oval(color, [i * 0.215, 1.279, 0.371], [0.107, 0.083, 0.037])
  }
  m.block(pine, [0, 1.748, -0.23], [1.86, 0.105, 0.36], 0.023)
  crate(m, 0, 1.85, -0.16, 1.1)
  fruit(m, -0.225, 2.084, -0.1, 0.209, true)
  fruit(m, 0.219, 2.092, -0.1, 0.193, false)
  for (let i = 0; i < 4; i++) {
    const x = -0.764 + i * 0.169
    fruit(m, x, 0.633, 0.28, 0.095, i !== 2)
    if (i < 3) fruit(m, x + 0.084, 0.733, 0.225, 0.088, i === 1)
  }
  crate(m, 1.12, 0.177, 0.21, 0.79)
  crate(m, 1.12, 0.475, 0.21, 0.74)
  crate(m, 1.66, 0.184, 0.36, 0.61)
  for (let i = 0; i < 3; i++) {
    fruit(m, 0.928 + 0.204 * i, 0.677, 0.22, 0.117, false)
    fruit(m, 1.508 + 0.163 * i, 0.388, 0.4, 0.091, true)
  }
  fruit(m, 1.067, 0.821, 0.15, 0.124, false)
  fruit(m, 2.03, 0.108, 0.45, 0.101, false)
  return m.finish()
}

function seller() {
  const m = new Miniature()
  m.oval(mint, [0, 0.562, 0], [0.237, 0.29, 0.158])
  m.oval(pine, [0, 0.55, 0.097], [0.153, 0.21, 0.109])
  m.oval(skin, [0, 0.932, 0], [0.224, 0.209, 0.207])
  m.oval('#512d32', [0, 1.036, -0.052], [0.243, 0.153, 0.214])
  m.oval('#512d32', [-0.104, 1.062, 0.11], [0.136, 0.075, 0.113], 0.22)
  for (const s of [-1, 1]) {
    m.oval(skin, [s * 0.22, 0.938, 0], [0.046, 0.056, 0.038])
    m.oval(plum, [s * 0.078, 0.944, 0.196], [0.021, 0.03, 0.021])
    m.oval(
      '#ef7257',
      [s * 0.124, 0.88, 0.172],
      [0.039, 0.018, 0.012],
      0,
      s * 0.57,
    )
  }
  m.stroke(plum, 0.009, [
    [-0.046, 0.867, 0.193],
    [0, 0.85, 0.199],
    [0.046, 0.867, 0.193],
  ])
  m.oval('#f89c5b', [0, 0.908, 0.203], [0.04, 0.039, 0.037])
  m.oval(honey, [0, 0.733, 0.085], [0.174, 0.049, 0.089])
  return m.finish()
}

function sleeve() {
  const m = new Miniature()
  m.oval(mint, [0, -0.079, 0], [0.081, 0.122, 0.091])
  m.oval(skin, [0, -0.219, 0], [0.056, 0.124, 0.06])
  m.oval(skin, [0, -0.326, 0], [0.074, 0.073, 0.076])
  return m.finish()
}

function orange() {
  const m = new Miniature()
  fruit(m, 0, 0, 0, 0.121, false)
  return m.finish()
}

function fanCap() {
  const m = new Miniature()
  m.oval('#197de6', [0, 1.1, 0], [0.259, 0.158, 0.241])
  m.oval('#298ce2', [0.04, 1.047, 0.176], [0.243, 0.025, 0.172], 0.04)
  m.oval(honey, [0, 1.133, 0.235], [0.038, 0.038, 0.015])
  m.oval(honey, [0, 1.257, 0], [0.03, 0.021, 0.03])
  return m.finish()
}

const bulbs = [-0.68, 0.68].map((x) => ({
  position: [x, 1.09, 0.105] as [number, number, number],
  color: '#ffc15e',
  radius: 0.42,
  bias: 0.13,
  strength: 0.82,
}))

function hop(time: number, duration: number) {
  const p = time / duration
  return p > 0 && p < 1 ? 4 * p * (1 - p) : 0
}

export function FruitStall({
  time,
  reduced,
}: {
  time: RefObject<number>
  reduced: boolean
}) {
  const body = useRef<Group>(null)
  const left = useRef<Group>(null)
  const right = useRef<Group>(null)
  const toss = useRef<Group>(null)
  const trading = useMemory('trading')
  useFrame(() => {
    const t = time.current + (trading ? 0.22 : 0)
    const jump = reduced ? 0 : hop(t - 0.17, 0.46)
    const wave = reduced ? 0.87 : hop(t, 0.77)
    const arc = reduced ? 0 : hop(t + 0.09, 0.97)
    body.current!.position.y = -0.061 + 0.081 * jump
    body.current!.rotation.z = -0.059 + 0.095 * jump
    left.current!.rotation.z = -0.54 - wave * 1.73
    right.current!.rotation.z = 1.06 + wave * 1.31
    toss.current!.position.set(0.627 - arc * 0.052, 0.615 + arc * 0.469, 0.29)
    toss.current!.rotation.z = arc * 2.83
  })
  return (
    <group
      name="fruit-stall"
      position={at({ x: 10, y: 265.95 }, 2.95)}
      scale={10}
    >
      <StillLife build={kiosk} />
      <Practicals lights={bulbs} />
      <group ref={body} position={[0.139, -0.061, 0.017]} rotation-y={0.25}>
        <StillLife build={seller} />
        {trading && <StillLife build={fanCap} />}
        <group ref={left} position={[-0.21, 0.7, 0.034]}>
          <StillLife build={sleeve} />
        </group>
        <group ref={right} position={[0.21, 0.7, 0.034]}>
          <StillLife build={sleeve} />
        </group>
      </group>
      <group ref={toss}>
        <StillLife build={orange} />
      </group>
    </group>
  )
}
