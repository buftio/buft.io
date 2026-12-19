import { build, canBuild, isOpen, type Game } from './factory.ts'
import { key, type Dir } from './map.ts'

type Track = [number, number, Dir]
export type Route = {
  id: 'produce' | 'coins' | 'paper' | 'imports' | 'shop' | 'diamonds'
  title: string
  path: Track[]
}
export const routes: Route[] = [
  {
    id: 'produce',
    title: 'Supply the shop',
    path: [
      [3, 2, 0],
      [4, 2, 0],
    ],
  },
  {
    id: 'coins',
    title: 'Send coins',
    path: [
      [5, 3, 1],
      [5, 4, 1],
    ],
  },
  {
    id: 'paper',
    title: 'Send paperwork',
    path: [
      [3, 6, 0],
      [4, 6, 0],
    ],
  },
  {
    id: 'imports',
    title: 'Through customs',
    path: [
      [18, 4, 2],
      [17, 4, 2],
    ],
  },
  {
    id: 'shop',
    title: 'Imports to shop',
    path: [
      [15, 4, 2],
      [14, 4, 2],
      [13, 4, 2],
      [12, 4, 2],
      [11, 4, 3],
      [11, 3, 3],
      [11, 2, 2],
      [10, 2, 2],
      [9, 2, 2],
      [8, 2, 2],
      [7, 2, 2],
    ],
  },
  {
    id: 'diamonds',
    title: 'Supply the rocket',
    path: [
      [6, 3, 0],
      [7, 3, 0],
    ],
  },
]

function missing(game: Game, route: Route) {
  return route.path.filter(([x, y]) => !game.belts.has(key(x, y)))
}

export function nextRoute(g: Game) {
  if (!g.minted || g.launched) return
  for (const route of routes) {
    if (route.id === 'imports' && (!g.banks || !g.opened)) return
    if (route.path.some(([x, y]) => !g.belts.has(key(x, y)))) return route
  }
}

export function linkCost(g: Game, route: Route) {
  return missing(g, route).length
}

export function connect(g: Game, route: Route) {
  if (nextRoute(g) !== route) return false
  if (route.id === 'imports' && !isOpen(g)) return false
  const gap = missing(g, route)
  if (g.tiles < gap.length || gap.some(([x, y]) => !canBuild(g, x, y)))
    return false
  for (const [x, y, dir] of gap) build(g, x, y, dir)
  return true
}
