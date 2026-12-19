'use client'

import { ivory } from '../../../three/clay/finishes'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { MathUtils, type Group, type MeshBasicMaterial, type Mesh } from 'three'
import { Bake, Clay, type ModelProps } from './kit'
import { Miniatures, miniatures } from './miniatures'
import { Practicals } from '../../../three/props/practicals'

const plot = miniatures()
const { box, slab, round, drum, glass } = plot
const teal = '#217479'
const dark = '#344454'
const gold = '#ffb52e'
const red = '#d74935'
const sequence = [2, 3, 1, 0]

box('#598773', [0, 0.055, 0], [1.92, 0.11, 1.92])
box('#9ac47c', [0, 0.113, 0], [1.89, 0.064, 1.89])
box('#cf9d71', [0, 0.15, 0], [1.47, 0.036, 1.47])
for (const x of [-0.81, 0.81]) {
  for (const z of [-0.81, 0.81]) {
    box('#9f6045', [x, 0.35, z], [0.097, 0.49, 0.097])
    box(dark, [x, 0.54, z], [0.14, 0.063, 0.14])
    glass('#ffe599', [x, 0.614, z], [0.108, 0.096, 0.108])
    round(teal, [x, 0.67, z], [0.161, 0.087, 0.161])
  }
  slab(ivory, [x, 0.49, 0], [0.027, 0.027, 1.62])
  slab(ivory, [x * 0.67, 0.49, 0.81], [0.52, 0.027, 0.027])
}
slab(ivory, [0, 0.49, -0.81], [1.62, 0.027, 0.027])
const yaw = 0.43
for (const offset of [-0.28, 0.28])
  box(
    '#8f5842',
    [-0.16 + offset * Math.cos(yaw), 0.49, -0.42 - offset * Math.sin(yaw)],
    [0.085, 0.72, 0.085],
  )

drum('#94573d', [0.56, 0.35, -0.35], [0.08, 0.46, 0.08])
box(teal, [0.56, 0.61, -0.35], [0.31, 0.25, 0.38])
round('#5faca0', [0.56, 0.72, -0.35], [0.31, 0.22, 0.38])
slab(dark, [0.56, 0.64, -0.15], [0.23, 0.049, 0.018])
round(gold, [0.737, 0.63, -0.36], 0.061)

for (let i = 0; i < 6; i++) {
  const row = Math.floor(i / 2)
  box(
    i % 2 ? '#cb6347' : '#e48459',
    [0.38 + (i % 2) * 0.266, 0.212 + row * 0.087, 0.44],
    [0.25, 0.085, 0.19],
    [0, (row % 2) * 0.09, 0],
  )
}
for (const z of [0.17, 0.41, 0.65])
  drum(
    '#f6d4a9',
    [-0.09 + 0.023 * Math.sin(12 * z), 0.19, z],
    [0.29, 0.046, 0.18],
    [0, z * 0.48, 0],
  )

box(dark, [-0.54, 0.27, 0.32], [0.36, 0.21, 0.46])
box(red, [-0.54, 0.36, 0.32], [0.38, 0.086, 0.48])
slab(ivory, [-0.54, 0.32, 0.564], [0.088, 0.085, 0.019])
drum(gold, [-0.54, 0.42, 0.35], [0.4, 0.042, 0.46])
round(gold, [-0.54, 0.45, 0.32], [0.352, 0.29, 0.366])
round('#ffdb66', [-0.54, 0.47, 0.32], [0.061, 0.29, 0.375])

const bulbs = glass.items.map(({ position }) => ({
  position,
  color: '#ff9634',
  radius: 0.77,
  strength: 0.71,
}))

drum(dark, [0.52, 1.04, -0.676], [0.057, 1.64, 0.057])
for (const [height, r] of [
  [1.06, 0.158],
  [1.83, 0.218],
  [1.87, 0.105],
])
  drum(gold, [0.52, height, -0.676], [r, 0.053, r])
box(dark, [0.52, 1.52, -0.676], [0.36, 0.63, 0.182])
for (const y of [1.38, 1.66]) {
  drum(gold, [0.52, y, -0.562], [0.236, 0.064, 0.236], [Math.PI / 2, 0, 0])
  box(dark, [0.52, y + 0.12, -0.548], [0.273, 0.044, 0.212], [-0.17, 0, 0])
}
const letter = miniatures()
letter.slab(ivory, [0, 0, 0.107], [0.221, 0.016, 0.25])
letter.slab(red, [0.061, 0.011, 0.173], [0.048, 0.005, 0.04])
for (const z of [0.081, 0.107])
  letter.slab('#bd8d69', [-0.035, 0.009, z], [0.085, 0.005, 0.008])
const flag = miniatures()
flag.slab(red, [0, 0.131, 0], [0.034, 0.27, 0.04])
flag.box(red, [0, 0.245, 0.051], [0.042, 0.101, 0.14])

export function Lot({
  game,
  reduced,
  stamped,
}: ModelProps & { stamped: boolean }) {
  const envelope = useRef<Group>(null)
  const redLamp = useRef<MeshBasicMaterial>(null)
  const greenLamp = useRef<MeshBasicMaterial>(null)
  const sparks = useRef<(Mesh | null)[]>([])
  const signal = useRef<Group>(null)
  const approval = useRef(0)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    if (stamped) invalidate()
  }, [stamped, invalidate])
  const tall = useThree(({ size }) => size.width / size.height < 0.8)
  const sign = useRef<Group>(null)
  const ribbons = useRef<Group>(null)
  useFrame((_, dt) => {
    const t = reduced ? 0 : game.current.time
    const gust = Math.max(0, Math.sin(t * 0.87 - 0.64)) ** 4
    if (stamped) approval.current += Math.min(dt, 0.05)
    const accepted = reduced
      ? Number(stamped)
      : MathUtils.smootherstep(approval.current, 0.23, 0.61)
    const go = reduced ? stamped : approval.current >= 0.26
    if (redLamp.current && greenLamp.current) {
      redLamp.current.color.set(go ? '#691d2c' : '#ff473d')
      greenLamp.current.color.set(go ? '#79ffad' : '#194244')
    }
    for (let i = 0; i < sparks.current.length; i++) {
      const light = sparks.current[i]
      if (!light) continue
      const age = approval.current - 0.28 - sequence[i] * 0.105
      const progress = MathUtils.smootherstep(age, 0, 0.2)
      light.visible = go
      light.scale.setScalar(
        (reduced ? 1 : progress * (1 + 0.68 * Math.sin(progress * Math.PI))) *
          0.174,
      )
    }
    if (envelope.current) {
      envelope.current.rotation.x =
        (0.21 - gust * (0.54 + 0.18 * Math.sin(15 * t))) * (1 - accepted)
      envelope.current.position.z = -0.153 - accepted * 0.265
    }
    if (signal.current)
      signal.current.rotation.x =
        accepted * 1.52 + gust * 0.058 * (1 - accepted)
    if (sign.current)
      sign.current.rotation.z = Math.sin(t * 0.75) * 0.022 + gust * 0.038
    if (ribbons.current)
      ribbons.current.rotation.x = 0.08 + Math.sin(t * 1.8) * 0.16 + gust * 0.4
  })
  return (
    <group name="business-lot" rotation-y={tall ? Math.PI / 2 : 0}>
      <Miniatures parts={plot} />
      <Practicals lights={bulbs} />
      <mesh position={[0.52, 1.66, -0.512]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshBasicMaterial ref={redLamp} color="#ff473d" toneMapped={false} />
      </mesh>
      <mesh position={[0.52, 1.38, -0.512]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshBasicMaterial ref={greenLamp} color="#194244" toneMapped={false} />
      </mesh>
      {bulbs.map((lamp, i) => (
        <mesh
          key={i}
          ref={(node) => {
            sparks.current[i] = node
          }}
          position={lamp.position}
        >
          <sphereGeometry args={[0.5, 9, 6]} />
          <meshBasicMaterial color="#fff7b5" toneMapped={false} />
        </mesh>
      ))}
      <group
        name="registration-letter"
        ref={envelope}
        position={[0.56, 0.64, -0.153]}
      >
        <Miniatures parts={letter} />
      </group>
      <group name="mailbox-flag" ref={signal} position={[0.741, 0.63, -0.36]}>
        <Miniatures parts={flag} />
      </group>
      <group ref={ribbons} position={[0, 0.49, -0.81]}>
        <Bake>
          {Array.from({ length: 7 }, (_, i) => (
            <Clay
              key={i}
              color={[red, gold, teal][i % 3]}
              shape="cone"
              size={[0.18, 0.25, 0.024]}
              position={[-0.63 + i * 0.21, -0.116, 0]}
              rotation={[0, 0, Math.PI]}
            />
          ))}
        </Bake>
      </group>
      <group
        name="lot-sign"
        ref={sign}
        position={[-0.16, 0.87, -0.34]}
        rotation={[-0.56, yaw, 0]}
      >
        <Bake>
          <Clay color={teal} size={[1.09, 0.7, 0.098]} />
          <Clay
            color={ivory}
            size={[0.99, 0.6, 0.037]}
            position={[0, 0, 0.058]}
          />
          <Clay
            color={dark}
            shape="torus"
            size={[0.22, 0.19, 0.078]}
            position={[0, 0.124, 0.095]}
          />
          <Clay
            color={red}
            size={[0.55, 0.34, 0.093]}
            position={[0, -0.042, 0.105]}
          />
          <Clay
            color="#f27647"
            size={[0.56, 0.135, 0.04]}
            position={[0, 0.054, 0.15]}
          />
          <Clay
            color={gold}
            size={[0.09, 0.103, 0.044]}
            position={[0, -0.004, 0.183]}
          />
          {[-0.408, 0.408].map((x) => (
            <Clay
              key={x}
              shape="sphere"
              color="#be8d54"
              size={0.064}
              position={[x, 0, 0.078]}
            />
          ))}
        </Bake>
      </group>
    </group>
  )
}
