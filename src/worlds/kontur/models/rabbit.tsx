'use client'

import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { Group, MathUtils, Vector3, type Mesh, type Ray } from 'three'
import { ivory } from '../../../three/clay/finishes'
import { itemGeometry } from '@/cameos/market/goods'
import { Miniatures, miniatures } from './miniatures'

const fur = miniatures()
const ears = miniatures()
fur.round(ivory, [-0.13, 0.15, 0], [0.51, 0.45, 0.38])
fur.round(ivory, [0.1, 0.36, 0], [0.42, 0.39, 0.4])
fur.round('#ffb394', [0.304, 0.34, 0], 0.074)
fur.round(ivory, [-0.39, 0.19, 0], 0.161)
for (const side of [-1, 1]) {
  fur.round('#312439', [0.258, 0.404, 0.112 * side], 0.06)
  fur.round(ivory, [0.129, 0.009, 0.114 * side], [0.21, 0.126, 0.131])
  ears.round(
    ivory,
    [-0.04, 0.148, 0.098 * side],
    [0.111, 0.381, 0.127],
    [side * 0.24, 0, 0.26],
  )
  ears.round(
    '#ef9977',
    [0.003, 0.15, 0.097 * side],
    [0.043, 0.262, 0.088],
    [side * 0.24, 0, 0.26],
  )
}

const x = -10.87
const home = -0.05
const patch = -2.08
const reach = 0.43
const { smoothstep, lerp } = MathUtils

export function rabbitState() {
  return {
    center: new Vector3(x, 0.35, home),
    tomato: new Vector3(x, 0.1, patch),
    age: 5,
  }
}
export type RabbitState = RefObject<ReturnType<typeof rabbitState>>

export function nearRabbit(rabbit: RabbitState, ray: Ray) {
  const { center, tomato } = rabbit.current
  return (
    ray.distanceToPoint(center) < 0.61 || ray.distanceToPoint(tomato) < 0.48
  )
}

export function feed(rabbit: RabbitState, reduced: boolean) {
  const state = rabbit.current
  if (reduced) state.age = state.age === 3 ? 5 : 3
  else if (state.age >= 3.9) state.age = 0
}

function advance(rabbit: RabbitState, dt: number) {
  rabbit.current.age += dt
  return rabbit.current.age
}

export function Rabbit({
  rabbit,
  reduced,
}: {
  rabbit: RabbitState
  reduced: boolean
}) {
  const body = useRef<Group>(null)
  const tips = useRef<Group>(null)
  const tomato = useRef<Mesh>(null)
  useFrame((_, delta) => {
    const state = rabbit.current
    const t = advance(rabbit, reduced ? 0 : Math.min(delta, 0.05))
    const bunny = body.current!
    const snack = tomato.current!
    const glance = reduced ? 0 : Math.max(0, t - 5) % 5
    const idle = smoothstep(glance, 0.47, 1.14) - smoothstep(glance, 2.08, 2.67)
    const out = smoothstep(t, 0.19, 1.02)
    const back = smoothstep(t, 1.64, 2.47)
    const turn = smoothstep(t, 1.23, 1.65)
    const yaw =
      t < 0.22
        ? lerp(bunny.rotation.y, Math.PI / 2, smoothstep(t, 0, 0.22))
        : (1 - 2 * turn + smoothstep(t, 2.46, 2.79)) * (Math.PI / 2)
    const stride = Math.sin((out + back) * Math.PI * 2)
    const hop = Math.abs(stride)
    const pick = smoothstep(t, 0.98, 1.14) - smoothstep(t, 1.19, 1.38)
    const chewing =
      !reduced && t > 2.8 && t < 3.9 ? Math.sin((t - 2.8) * 17) : 0
    bunny.position.set(x, hop * 0.34, lerp(home, patch + reach, out - back))
    bunny.rotation.set(
      0,
      yaw + idle * 1.19,
      0.15 * stride - 0.29 * pick + 0.065 * chewing + 0.1 * idle,
    )
    bunny.scale.y = 1 + 0.11 * hop + 0.09 * idle + 0.055 * chewing
    tips.current!.rotation.z =
      0.48 * hop + 0.27 * idle * Math.sin(t * 11) - 0.2 * pick
    state.center.copy(bunny.position).y += 0.35

    if (t >= 1.15 && t < 3.9) {
      const bite = reduced ? 0 : smoothstep(t, 2.88, 3.9)
      snack.scale.setScalar(1.15 * (1 - bite))
      bunny.localToWorld(
        snack.position.set(reach - 0.12 * bite, 0.12 + 0.12 * bite, 0),
      )
    } else {
      const drop = t < 3.9 ? 1 : smoothstep(t, 4.25, 4.77)
      snack.position.set(x, 2.28 * (1 - drop * drop), patch)
      snack.scale.setScalar(1.15 * (t < 3.9 ? 1 : smoothstep(t, 4.14, 4.37)))
    }
    state.tomato.copy(snack.position).y += 0.1
  })
  return (
    <>
      <group ref={body}>
        <Miniatures parts={fur} />
        <group ref={tips} position={[0.1, 0.5, 0]}>
          <Miniatures parts={ears} />
        </group>
      </group>
      <mesh
        ref={tomato}
        geometry={itemGeometry('tomato')}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial vertexColors roughness={0.9} />
      </mesh>
    </>
  )
}
