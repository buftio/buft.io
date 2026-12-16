'use client'

import { ivory } from '../../three/finishes'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { Bake, Clay, type ModelProps } from './kit'
import { Miniatures, miniatures } from './miniatures'
import { Practicals } from '../../three/practicals'

const plot = miniatures()
const { box, slab, round, drum, glass } = plot
const teal = '#217479'
const dark = '#344454'
const gold = '#ffb52e'
const red = '#d74935'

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
slab(ivory, [0.56, 0.65, -0.1], [0.19, 0.018, 0.18], [-0.23, 0, 0])
slab(red, [0.728, 0.76, -0.36], [0.033, 0.27, 0.04])
box(red, [0.734, 0.886, -0.308], [0.043, 0.088, 0.14])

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
  radius: 0.66,
  strength: 0.66,
}))

export function Lot({ game, reduced }: ModelProps & { reduced: boolean }) {
  const tall = useThree(({ size }) => size.width / size.height < 0.8)
  const sign = useRef<Group>(null)
  const ribbons = useRef<Group>(null)
  useFrame(() => {
    const t = reduced ? 0 : game.current.time
    if (sign.current) sign.current.rotation.z = Math.sin(t * 0.75) * 0.025
    if (ribbons.current)
      ribbons.current.rotation.x = 0.08 + Math.sin(t * 1.8) * 0.16
  })
  return (
    <group name="business-lot" rotation-y={tall ? Math.PI / 2 : 0}>
      <Miniatures parts={plot} />
      <Practicals lights={bulbs} />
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
