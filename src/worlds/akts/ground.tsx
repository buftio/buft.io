'use client'

import { useEffect, useMemo } from 'react'
import { Instanced, type Item } from '../../three/clay/primitives'
import { embroidery } from './felt'
import { BaseShadow } from '../../three/props/base-shadow'
import { Beads } from '../../cameos/weavers/studio'
import { CatmullRomCurve3, TubeGeometry } from 'three'

export function Road({
  curve,
  flight = false,
}: {
  curve: CatmullRomCurve3
  flight?: boolean
}) {
  const road = useMemo(
    () => new TubeGeometry(curve, 100, flight ? 0.025 : 0.18, 8, false),
    [curve, flight],
  )
  useEffect(() => () => road.dispose(), [road])
  const marks = useMemo<Item[]>(
    () =>
      flight
        ? []
        : Array.from({ length: 35 }, (_, i) => {
            const point = curve.getPointAt(i / 35)
            const tangent = curve.getTangentAt(i / 35)
            return {
              position: [point.x, 0.028, point.z],
              rotation: [0, Math.atan2(-tangent.z, tangent.x), 0],
              scale: [0.16, 0.006, 0.025],
            }
          }),
    [curve, flight],
  )
  return (
    <group>
      <mesh geometry={road} scale={[1, 0.12, 1]} receiveShadow>
        <meshStandardMaterial
          color={flight ? '#ffd383' : '#987179'}
          roughness={1}
          transparent
          opacity={flight ? 0.4 : 1}
        />
      </mesh>
      {!flight && (
        <Instanced
          shape="slab"
          color="#fff3d5"
          items={marks}
          castShadow={false}
        />
      )}
    </group>
  )
}

export function Island({
  radius = 1.8,
  color = '#d8b997',
}: {
  radius?: number
  color?: string
}) {
  const trunks = useMemo<Item[]>(
    () =>
      [-1, 1].map((side) => ({
        position: [side * radius * 0.92, 0.25, -0.08],
        scale: [0.11, 0.58, 0.11],
        color: '#855436',
      })),
    [radius],
  )
  const garden = useMemo<Item[]>(
    () =>
      [-1, 1].flatMap((side) => {
        const x = side * radius * 0.92
        const plants: Item[] = [
          {
            position: [x, 0.62, -0.08],
            scale: [0.51, 0.86, 0.51],
            color: '#155357',
          },
          {
            position: [x + 0.08, 0.52, 0.09],
            scale: [0.37, 0.48, 0.34],
            color: '#236d67',
          },
          {
            position: [x, 0.73, -0.07],
            scale: [0.47, 0.7, 0.47],
            color: '#419477',
          },
        ]
        for (let i = 0; i < 13; i++) {
          const a = (i * 0.45) / 12 + 0.13
          const px = side * radius * Math.cos(a) * 0.91
          const z = radius * 0.7 * Math.sin(a)
          plants.push({
            position: [px, 0.06, z],
            scale: [0.22, 0.21 + 0.06 * Math.sin(i * 2), 0.17],
            color: i % 2 ? '#3b7970' : '#5e9276',
          })
          if (i % 2)
            plants.push({
              position: [px, 0.18, z],
              scale: 0.092,
              color: i % 3 ? '#ffbc40' : '#e54a45',
            })
        }
        return plants
      }),
    [radius],
  )
  return (
    <group>
      <BaseShadow width={radius * 3.14} depth={radius * 2.25} height={-0.38} />
      <mesh position={[0, -0.12, 0]} scale={[1, 1, 0.7]} receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.96, 0.2, 72]} />
        <meshStandardMaterial
          color={color}
          roughness={1}
          onBeforeCompile={embroidery}
        />
      </mesh>
      <Beads items={garden} />
      <Instanced shape="cylinder" items={trunks} />
    </group>
  )
}
