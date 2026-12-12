'use client'

import { useMemo } from 'react'
import {
  Clay,
  Instanced,
  palette,
  pick,
  rugColors,
  type GroupProps,
  type Item,
} from './clay'

import {
  Studio,
  studio,
  piece,
  honey,
  walnut,
  plum,
  ivory,
  quarterTurn,
} from './studio'

export type TeaTrayProps = GroupProps & {
  color?: string
  cups?: number
}

const rings: Item[] = [
  piece(honey, [0, 0.034, 0], [0.69, 0.69, 0.22], [quarterTurn, 0, 0]),
  piece(ivory, [-0.235, 0.155, -0.076], 0.153),
]

export function TeaTray({
  color = palette.teal,
  cups = 3,
  ...props
}: TeaTrayProps) {
  const model = useMemo(() => {
    const tray = studio()
    const count = Math.max(1, Math.min(4, Math.round(cups)))
    tray.cylinders.push(
      piece(walnut, [0, 0.015, 0], [0.72, 0.03, 0.72]),
      piece(ivory, [-0.119, 0.247, -0.076], [0.138, 0.026, 0.138]),
      piece(ivory, [0.159, 0.044, 0.109], [0.194, 0.021, 0.194]),
    )
    tray.beads.push(
      piece(color, [-0.119, 0.141, -0.076], [0.247, 0.233, 0.247]),
      piece(honey, [-0.119, 0.274, -0.076], 0.055),
      piece(
        color,
        [0.006, 0.184, -0.076],
        [0.062, 0.178, 0.066],
        [0, 0, -0.96],
      ),
    )
    for (let i = 0; i < count; i++) {
      const angle = 1.384 + (i / count) * Math.PI * 1.128
      const x = Math.cos(angle) * 0.258
      const z = Math.sin(angle) * 0.258
      tray.cylinders.push(
        piece(ivory, [x, 0.074, z], [0.112, 0.086, 0.112]),
        piece('#a34b27', [x, 0.118, z], [0.081, 0.009, 0.081]),
      )
    }
    for (const [x, y, z] of [
      [0.121, 0.065, 0.083],
      [0.191, 0.065, 0.093],
      [0.155, 0.065, 0.152],
      [0.155, 0.092, 0.116],
    ])
      tray.beads.push(piece(honey, [x, y, z], [0.071, 0.035, 0.071]))
    return tray
  }, [color, cups])
  return (
    <group {...props} name="tea-tray">
      <Studio model={model} />
      <Instanced shape="torus" items={rings} />
    </group>
  )
}

export type RadioProps = GroupProps & { color?: string }

export function Radio({ color = palette.terracotta, ...props }: RadioProps) {
  const model = useMemo(() => {
    const radio = studio()
    radio.boxes.push(
      piece(color, [0, 0.14, 0], [0.44, 0.28, 0.18]),
      piece(ivory, [0, 0.14, 0.09], [0.38, 0.203, 0.024]),
    )
    for (let i = 0; i < 5; i++)
      radio.boxes.push(
        piece(plum, [-0.153 + i * 0.036, 0.14, 0.108], [0.019, 0.125, 0.018]),
      )
    radio.cylinders.push(
      piece(
        honey,
        [0.1, 0.17, 0.114],
        [0.104, 0.024, 0.104],
        [quarterTurn, 0, 0],
      ),
      piece(
        plum,
        [0.1, 0.193, 0.127],
        [0.018, 0.011, 0.018],
        [quarterTurn, 0, 0],
      ),
      piece(
        plum,
        [0.053, 0.079, 0.112],
        [0.043, 0.022, 0.043],
        [quarterTurn, 0, 0],
      ),
      piece(
        plum,
        [0.139, 0.079, 0.112],
        [0.043, 0.022, 0.043],
        [quarterTurn, 0, 0],
      ),
      piece(
        palette.steel,
        [0.248, 0.432, -0.05],
        [0.016, 0.36, 0.016],
        [0, 0, -0.45],
      ),
    )
    radio.beads.push(piece(honey, [0.326, 0.594, -0.05], 0.045))
    return radio
  }, [color])
  return (
    <group {...props} name="radio">
      <Studio model={model} />
      <Clay shape="smile" color={plum} size={0.278} position={[0, 0.268, 0]} />
    </group>
  )
}

export type FloorCushionProps = GroupProps & {
  color?: string
  accent?: string
  variant?: number
  size?: number
  round?: boolean
}

export function FloorCushion({
  color,
  accent = palette.cream,
  variant = 0,
  size = 0.6,
  round = false,
  ...props
}: FloorCushionProps) {
  const fill = color ?? pick(rugColors, variant)
  const tassels = useMemo<Item[]>(() => {
    const r = size / 2 + 0.01
    return [
      { position: [-r, 0.06, -r], scale: 0.05 },
      { position: [r, 0.06, -r], scale: 0.05 },
      { position: [-r, 0.06, r], scale: 0.05 },
      { position: [r, 0.06, r], scale: 0.05 },
    ]
  }, [size])
  return (
    <group {...props} name="floor-cushion">
      {round ? (
        <Clay
          shape="sphere"
          color={fill}
          size={[size, 0.2, size]}
          position={[0, 0.1, 0]}
        />
      ) : (
        <Clay
          shape="box"
          color={fill}
          size={[size, 0.16, size]}
          position={[0, 0.08, 0]}
        />
      )}
      <Clay
        shape="sphere"
        color={accent}
        size={0.05}
        position={[0, round ? 0.185 : 0.15, 0]}
      />
      {!round && <Instanced shape="sphere" color={accent} items={tassels} />}
    </group>
  )
}

export type CushionRingProps = GroupProps & { radius?: number; count?: number }

export function CushionRing({
  radius = 0.9,
  count = 4,
  ...props
}: CushionRingProps) {
  const seats = Math.max(1, Math.min(8, Math.round(count)))
  return (
    <group {...props} name="cushion-ring">
      {Array.from({ length: seats }, (_, i) => {
        const angle = (i / seats) * Math.PI * 2 + Math.PI / seats
        return (
          <FloorCushion
            key={i}
            variant={i}
            round={i % 2 === 1}
            size={0.55}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          />
        )
      })}
    </group>
  )
}
