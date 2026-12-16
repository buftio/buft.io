'use client'

import { ShelfProps } from './shelf-props'
import { Desktop } from './desktop'
import { Clay } from '../marketdata/models/clay'
import type { Element } from './molecule'
import { tones } from './palette'
import { Dish, Trash, Laptop, Clipboard } from './furniture'
import { Bottle } from './bottles'
import { bottles, type View } from './projection'
import type { Celebration } from './use-lab'
import type { BoardPlacement } from './board-motion'

export function Scenery({
  view,
  task,
  completed,
  solved,
  celebration,
  overTrash,
  supply,
  board,
  reduced,
}: {
  view: View
  task: number
  completed: number[]
  solved: boolean
  celebration: Celebration
  overTrash: boolean
  supply: Record<Element, number>
  board: BoardPlacement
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
          hop={celebration?.task === index ? celebration.serial : null}
          reduced={reduced}
        />
      ))}
      {!view.narrow && <ShelfProps view={view} />}
      <Dish
        spot={layout.dishes.C}
        radius={layout.dishRadius}
        element="C"
        count={supply.C}
        dim={supply.C === 0}
      />
      <Dish
        spot={layout.dishes.O}
        radius={layout.dishRadius}
        element="O"
        count={supply.O}
        dim={supply.O === 0}
      />
      <Trash spot={layout.trash} open={overTrash} reduced={reduced} />
      <Laptop view={view} glow={solved} />
      <Clipboard placement={board} />
    </group>
  )
}
