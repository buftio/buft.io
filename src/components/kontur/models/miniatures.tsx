'use client'

import { clay, Instanced, type Vec3 } from '../../marketdata/models/clay'

type Part = {
  color: string
  position: Vec3
  scale: Vec3 | number
  rotation?: Vec3
}

function pieces() {
  const items: Part[] = []
  return Object.assign(
    (color: string, position: Vec3, scale: Vec3 | number, rotation?: Vec3) => {
      items.push({ color, position, scale, rotation })
    },
    { items },
  )
}

export function miniatures() {
  return {
    box: pieces(),
    slab: pieces(),
    round: pieces(),
    drum: pieces(),
    wedge: pieces(),
    glass: pieces(),
  }
}

export type SetPieces = ReturnType<typeof miniatures>
const shapes = {
  box: 'box',
  slab: 'slab',
  round: 'bead',
  drum: 'cylinder',
  wedge: 'wedge',
  glass: 'slab',
} as const
const amber = clay('#ffffff', 'kontur-lamps')
amber.emissive.set('#ffad47')
amber.emissiveIntensity = 0.82
export function Miniatures({ parts }: { parts: SetPieces }) {
  return (Object.keys(parts) as (keyof SetPieces)[]).map((shape) => {
    const { items } = parts[shape]
    const lit = shape === 'glass'
    return items.length ? (
      <Instanced
        key={shape}
        shape={shapes[shape]}
        items={items}
        finish={lit ? amber : undefined}
        castShadow={!lit}
        receiveShadow={!lit}
      />
    ) : null
  })
}
