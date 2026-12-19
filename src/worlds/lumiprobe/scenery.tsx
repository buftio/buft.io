'use client'

import { SetPiece } from '../../three/arrival'
import { memo } from 'react'
import { ShelfProps } from './shelf-props'
import { Desktop } from './desktop'
import { Clay } from '../../three/clay/primitives'
import { tones } from './palette'
import { Dish, Trash, Laptop } from './furniture'
import { Bottle } from './bottles'
import { bottleTime } from './reaction-timing'
import { bottles, shelfSpacing, type View } from './projection'
import type { Celebration } from './use-lab'

export const Scenery = memo(function Scenery({
  view,
  task,
  completed,
  solved,
  celebration,
  overTrash,
  carbon,
  oxygen,
  reduced,
}: {
  view: View
  task: number
  completed: number[]
  solved: boolean
  celebration: Celebration
  overTrash: boolean
  carbon: number
  oxygen: number
  reduced: boolean
}) {
  const { layout } = view
  const width = view.span + 3
  const depth = layout.benchFront - layout.benchBack
  const centre = (layout.benchFront + layout.benchBack) / 2
  return (
    <group>
      <Desktop view={view} />
      <Clay
        shape="slab"
        color={tones.bench}
        size={[width, 0.5, depth]}
        position={[0, -0.25, centre]}
      />
      <Clay
        shape="slab"
        color={tones.apron}
        size={[width, 1.1, depth]}
        position={[0, -1.05, centre]}
      />

      {bottles.map((_, index) => (
        <SetPiece
          key={index}
          from={index === 0 ? [0, 0, 0] : [shelfSpacing(view) * 1.45, 0, 0]}
          start={0.06 + index * 0.071}
          end={0.71 + index * 0.071}
        >
          <Bottle
            index={index}
            view={view}
            current={index === task}
            done={completed.includes(index)}
            glow={solved && index === task}
            hop={celebration && bottleTime(celebration, index)}
            reduced={reduced}
          />
        </SetPiece>
      ))}
      {!view.narrow && <ShelfProps view={view} />}
      <SetPiece from={[-2.92, 0, 0]} start={0.03} end={0.76}>
        <Dish
          spot={layout.dishes.C}
          radius={layout.dishRadius}
          element="C"
          count={carbon}
          dim={carbon === 0}
        />
      </SetPiece>
      <SetPiece from={[-2.32, 0, 0]} start={0.07} end={0.85}>
        <Dish
          spot={layout.dishes.O}
          radius={layout.dishRadius}
          element="O"
          count={oxygen}
          dim={oxygen === 0}
        />
      </SetPiece>
      <Trash spot={layout.trash} open={overTrash} reduced={reduced} />
      <SetPiece from={[3.48, 0, 0]} start={0.12} end={0.8}>
        <Laptop view={view} glow={solved} />
      </SetPiece>
    </group>
  )
})
