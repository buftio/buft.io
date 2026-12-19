import { createContext, useContext, type RefObject } from 'react'

// The slice of a journey the 3D engine reads. travel/'s WorldTravel implements
// it, so three/ never depends on how a journey is run.
export interface TravelView {
  readonly depth: number
  readonly arrival: number
  follow(invalidate: () => void): () => void
}

export const TravelViewContext = createContext<RefObject<TravelView> | null>(
  null,
)

export function useTravelView() {
  const travel = useContext(TravelViewContext)
  if (!travel) throw new Error('Missing journey provider')
  return travel
}
