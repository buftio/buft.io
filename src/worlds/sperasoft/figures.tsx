'use client'

import { memo } from 'react'
import { clay, Instanced, type Item } from '../../three/clay/primitives'
import { ivory, plum } from '../../three/clay/finishes'
const lamp = clay('#ffffff', 'sperasoft-lamp')
lamp.emissive.set('#ff9b31')
lamp.emissiveIntensity = 0.48

export const Beads = memo(function Beads({
  items,
  lit = false,
}: {
  items: Item[]
  lit?: boolean
}) {
  return (
    <Instanced
      shape="bead"
      items={items}
      finish={lit ? lamp : undefined}
      castShadow={!lit}
      receiveShadow={!lit}
    />
  )
})
const blue = '#1676df'
const red = '#e44235'
const kits = {
  striker: {
    shirt: blue,
    trim: '#9deaff',
    shorts: '#183971',
    base: '#164987',
    hair: '#502b2c',
    skin: '#db8959',
  },
  home: {
    shirt: '#139ed6',
    trim: ivory,
    shorts: '#212952',
    base: '#164987',
    hair: '#33203a',
    skin: '#965240',
  },
  keeper: {
    shirt: '#ffa91e',
    trim: plum,
    shorts: plum,
    base: '#c87920',
    hair: '#593238',
    skin: '#d78856',
  },
  defender: {
    shirt: red,
    trim: ivory,
    shorts: ivory,
    base: '#952d42',
    hair: '#803b26',
    skin: '#ffc189',
  },
  winger: {
    shirt: '#2e47c8',
    trim: '#ffc361',
    shorts: ivory,
    base: '#1d3473',
    hair: '#ffd97e',
    skin: '#ae5c3e',
  },
}
type Kit = keyof typeof kits

export const Base = memo(function Base({
  kit,
  diameter,
}: {
  kit: Kit
  diameter: number
}) {
  const { base, shirt } = kits[kit]
  const discs: Item[] = [base, shirt, base].map((color, i) => {
    const size = diameter - i * 0.32
    return {
      color,
      position: [0, 0, 0.3 + i * 0.23],
      scale: [size, i ? 0.22 : 0.6, size],
      rotation: [Math.PI / 2, 0, 0],
    }
  })
  return <Instanced shape="cylinder" items={discs} />
})

// The camera faces the pitch from +Z. Kit silhouettes point towards the opposing goal.
export const Figure = memo(function Figure({ kit }: { kit: Kit }) {
  const { shirt, trim, shorts, skin, hair } = kits[kit]
  const gloves = kit === 'keeper' || kit === 'home'
  const home = kit !== 'defender' && kit !== 'keeper'
  const pieces: Item[] = []
  function oval(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    depth = w,
    angle = 0,
  ) {
    pieces.push({
      color,
      position: [x, y, z],
      scale: [w, h, depth],
      rotation: [0, 0, angle],
    })
  }
  for (const side of [-1, 1]) {
    const step = gloves ? 0 : side * 0.22
    const knee = side * (gloves ? 1.2 : 0.95)
    oval(shirt, knee, 1.32 + step, 1.48, 0.93, 1.78, 0.92, -side * 0.2)
    oval(ivory, knee, 1.54 + step, 1.76, 0.88, 0.4, 0.55)
    oval(
      plum,
      knee * 1.22,
      (home ? 1.76 : 1.98) + step,
      1.37,
      1.2,
      1.12,
      0.93,
      -side * 0.3,
    )
    oval(shorts, side * 0.71, 0.87, 1.97, 1.76, 1.52, 1.3, -side * 0.15)

    const hand = gloves ? 2.17 : 2.09
    const reach = gloves ? -1.27 : -0.96 + step
    oval(shirt, side * 1.72, -0.14, 2.48, 1.34, 1.58, 1.46, side * 0.58)
    oval(trim, side * 1.91, -0.47, 2.65, 1.17, 0.56, 1.22, side * 0.48)
    oval(
      gloves ? plum : skin,
      side * hand,
      reach,
      2.62,
      gloves ? 1.42 : 0.91,
      gloves ? 1.56 : 1,
      1,
      side * 0.25,
    )
    if (gloves) {
      oval(ivory, side * hand, reach - 0.1, 2.89, 1.33, 1.28, 0.93)
      oval(
        ivory,
        side * (hand - 0.58),
        reach,
        2.99,
        0.58,
        0.85,
        0.55,
        side * 0.5,
      )
    }
  }
  oval(shirt, 0, -0.03, 2.67, 3.87, 2.71, 2.04)
  oval(trim, 0, -0.6, 3.48, 2.85, 1.81, 0.64)
  oval(skin, 0, -0.68, 4.38, 2.74, 2.61, 2.26)
  for (const side of [-1, 1]) {
    oval(skin, side * 1.27, -0.78, 4.44, 0.55, 0.72, 0.7)
    oval(plum, side * 0.53, -1.23, 5.31, 0.4, 0.51, 0.34)
  }
  oval('#ed8c62', 0, -1.59, 5.04, 0.43, 0.38, 0.47)
  oval(hair, 0, 0.01, 5.02, 2.92, 1.92, 1.66)
  if (kit === 'winger') {
    for (const i of [-2, -1, 0, 1, 2])
      oval(hair, i * 0.59, 0.52 - i * i * 0.14, 5.49, 1.18)
  } else if (gloves) {
    oval(shorts, 0, 0.03, 5.5, 3.02, 2.04, 1.33)
    oval(shirt, 0, -0.63, 5.93, 2.95, 0.82, 0.6)
  } else {
    oval(hair, -0.38, -0.25, 5.67, 2.12, 1, 0.96, 0.36)
    oval(hair, 0.53, 0.49, 5.5, 1.78, 1.44, 1.05, -0.28)
    if (home) oval(ivory, 0, -0.46, 5.97, 2.62, 0.4, 0.46, -0.09)
  }
  return (
    <group rotation={[0, 0, home ? Math.PI : 0]}>
      <Beads items={pieces} />
    </group>
  )
})
