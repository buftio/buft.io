import { memo } from 'react'
import {
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  LineBasicMaterial,
} from 'three'
import { Instanced, type Item } from '../../three/clay/primitives'
import { at } from './stage'

const tier = [0, 1, 2]
const plan = [
  new ConeGeometry(1, 1, 7),
  new CylinderGeometry(0.65, 0.65, 3, 7),
  new CylinderGeometry(7.5, 7.5, 1, 16),
]
const drawing = plan.map((shape) => new EdgesGeometry(shape))
const pencil = new LineBasicMaterial({
  color: '#c3ffef',
  toneMapped: false,
  transparent: true,
  opacity: 0.89,
})
const turntable: Item[] = [
  { position: [0, -6.6, 0], color: '#49283a', scale: [15.6, 1, 15.6] },
  { position: [0, -6, 0], color: '#b96539', scale: [15.1, 0.6, 15.1] },
  { position: [0, -5.53, 0], color: '#eeb969', scale: [14.9, 0.35, 14.9] },
  { position: [0, -5.28, 0], color: '#8e5236', scale: [12.6, 0.26, 12.6] },
  { position: [0, -3.94, 0], color: '#653133', scale: [1.3, 3, 1.3] },
]
function crown(colors: string[]): Item[] {
  return tier.map((i) => ({
    position: [0, -0.6 + i * 3.15, 0],
    scale: [11 - i * 2.4, 6.8, 11 - i * 2.4],
    color: colors[i],
  }))
}
const evergreen = crown(['#1d4343', '#316661', '#4e9280'])
const winter = crown(['#26434a', '#87abb1', '#ffffe3'])
const tacks: Item[] = Array.from({ length: 14 }, (_, i) => ({
  position: [
    Math.sin((i * Math.PI) / 7) * 7,
    -5.28,
    Math.cos((i * Math.PI) / 7) * 7,
  ],
  scale: 0.45,
  color: '#ffe6a3',
}))

export const Workshop = memo(function Workshop({ snow }: { snow: boolean }) {
  return (
    <>
      <group position={at({ x: 20, y: 108.8 }, -2)} rotation={[0.36, -0.33, 0]}>
        <lineSegments
          position={[0, -6, 0]}
          geometry={drawing[2]}
          material={pencil}
          dispose={null}
        />
        <lineSegments
          position={[0, -4, 0]}
          geometry={drawing[1]}
          material={pencil}
          dispose={null}
        />
        {tier.map((i) => (
          <lineSegments
            key={i}
            position={[0, -0.6 + i * 3.15, 0]}
            scale={[5.5 - i * 1.2, 6.8, 5.5 - i * 1.2]}
            geometry={drawing[0]}
            material={pencil}
            dispose={null}
          />
        ))}
      </group>
      <group position={at({ x: 49, y: 108.8 }, -2)} rotation={[0.36, -0.33, 0]}>
        <Instanced shape="cylinder" items={turntable} />
        <Instanced shape="bead" items={tacks} />
        <Instanced shape="cone" items={snow ? winter : evergreen} />
      </group>
    </>
  )
})
