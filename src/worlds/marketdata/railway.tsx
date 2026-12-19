import { Handoff } from '../../travel/flight/handoff'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { brass, ivory } from '../../three/clay/finishes'
import { Practicals } from '../../three/props/practicals'
import { painted, light, type Painted } from '../../three/clay/painted'
import type { Channel } from './channel'

const steel = '#25364d'
const enamel = '#259590'
const fruit = ['#ff9540', '#ffb82b', '#ff7634']
const track = 1.92

export function orangeCrate(model: Painted) {
  const { slab, box, oval } = model
  slab(0, -0.17, 0, 0.39, 0.126, 0.56, '#ce6841')
  for (const side of [-1, 1]) {
    box(0.191 * side, -0.11, 0, 0.033, 0.036, 0.566, brass)
    box(0, -0.11, 0.266 * side, 0.39, 0.036, 0.033, brass)
    box(0, -0.174, 0.281 * side, 0.131, 0.049, 0.01, ivory)
  }
  for (let i = 0; i < 6; i++)
    oval(
      ((i % 2) - 0.5) * 0.168,
      -0.063,
      (Math.floor(i / 2) - 1) * 0.166,
      0.17,
      0.165,
      0.17,
      fruit[i % 3],
    )
}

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

function train(trading: boolean) {
  const model = painted()
  const { box, soft, slab, oval, drum, place } = model
  const axle = place(new THREE.CylinderGeometry(0.5, 0.5, 1, 12))
  const wheel = (x: number, d: number, length: number, paint: string) =>
    axle(x, 0.15, 0, d, length, d, paint, 0, 0, Math.PI / 2)
  slab(-0.568, 0.194, 0, 1.955, 0.049, 0.083, steel)
  for (let i = 0; i < 3; i++) {
    const x = -0.691 * i
    soft(
      x,
      0.246,
      0,
      i ? 0.558 : 0.692,
      0.108,
      0.408,
      i ? '#e99d51' : '#da5037',
    )
    for (const side of [-1, 1]) {
      const at = x + side * (i ? 0.169 : 0.212)
      wheel(at, 0.204, 0.407, steel)
      wheel(at, 0.144, 0.44, '#dc5135')
      wheel(at, 0.06, 0.455, brass)
    }
    if (!i) continue
    slab(x, 0.347, 0, 0.57, 0.158, 0.405, enamel)
    if (trading) {
      for (let o = 0; o < 6; o++)
        oval(
          x + ((o % 3) - 1) * 0.155,
          0.453,
          o > 2 ? 0.082 : -0.082,
          0.163,
          0.155,
          0.16,
          fruit[(o + i) % 3],
        )
      oval(x - 0.065, 0.556, 0, 0.194, 0.188, 0.182, '#ffb433')
      oval(x + 0.086, 0.546, 0, 0.178, 0.175, 0.184, '#ff7e32')
    } else {
      for (const sign of [-1, 1]) {
        soft(
          x + sign * 0.13,
          0.478,
          0,
          0.237,
          0.199,
          0.315,
          i === 1 ? '#d56549' : '#6095ba',
        )
        box(x + sign * 0.13, 0.479, 0, 0.046, 0.204, 0.325, ivory)
      }
    }
    for (const side of [-1, 1]) {
      box(x, 0.411, 0.204 * side, 0.57, 0.029, 0.024, '#73ddd1')
      for (const j of [-1, 0, 1])
        box(x + j * 0.212, 0.358, 0.214 * side, 0.033, 0.126, 0.018, '#1d6e72')
    }
  }
  soft(-0.193, 0.44, 0, 0.275, 0.337, 0.36, enamel)
  soft(-0.193, 0.484, 0, 0.155, 0.13, 0.371, light('#ffdf8d'))
  slab(-0.193, 0.629, 0, 0.399, 0.072, 0.476, steel)
  slab(-0.193, 0.666, 0, 0.361, 0.039, 0.421, '#49b9ac')
  axle(0.127, 0.387, 0, 0.291, 0.438, 0.291, enamel, Math.PI / 2)
  for (const x of [0.029, 0.273])
    axle(x, 0.387, 0, 0.306, 0.039, 0.306, brass, Math.PI / 2)
  axle(0.344, 0.387, 0, 0.258, 0.059, 0.258, steel, Math.PI / 2)
  drum(0.209, 0.586, 0, 0.05, 0.047, 0.179, steel)
  drum(0.209, 0.671, 0, 0.079, 0.063, 0.049, brass)
  oval(
    0.381,
    0.416,
    0,
    0.068,
    0.105,
    0.105,
    light(ivory, { color: '#ffb649', radius: 0.578, strength: 0.82 }),
  )
  return { shell: model.finish(), lights: model.lights }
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
