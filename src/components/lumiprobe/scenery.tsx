'use client'

import { memo } from 'react'
import { ShelfProps } from './shelf-props'
import { Desktop } from './desktop'
import { Clay } from '../marketdata/models/clay'
import { tones } from './palette'
import { Dish, Trash, Laptop } from './furniture'
import { Bottle } from './bottles'
import { bottleTime } from './reaction-timing'
import { bottles, type View } from './projection'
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
        <Bottle
          key={index}
          index={index}
          view={view}
          current={index === task}
          done={completed.includes(index)}
          glow={solved && index === task}
          hop={celebration && bottleTime(celebration, index)}
          reduced={reduced}
        />
      ))}
      {!view.narrow && <ShelfProps view={view} />}
      <Dish
        spot={layout.dishes.C}
        radius={layout.dishRadius}
        element="C"
        count={carbon}
        dim={carbon === 0}
      />
      <Dish
        spot={layout.dishes.O}
        radius={layout.dishRadius}
        element="O"
        count={oxygen}
        dim={oxygen === 0}
      />
      <Trash spot={layout.trash} open={overTrash} reduced={reduced} />
      <Laptop view={view} glow={solved} />
    </group>
  )
})
