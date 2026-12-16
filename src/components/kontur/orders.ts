import {
  BANKS,
  ROCKET,
  grab,
  isOpen,
  release,
  type Game,
  type Item,
} from './factory.ts'
import { foreign, key, sites, type Site, BORDER, W, worth } from './map.ts'
import { connect, linkCost, nextRoute, type Route } from './routes.ts'

const names: Record<Site, string> = {
  shop: 'Shop',
  business: 'Business',
  tax: 'Tax office',
  bank: 'Bank',
  workshop: 'Belt factory',
  rocket: 'Rocket',
  booth: 'Customs',
}
export type Delivery = { site: Site; label: string; item: Item }
export type Job = Delivery | { route: Route; label: string }

function delivery(site: Site, item?: Item): Delivery | undefined {
  return item && { site, label: names[site], item }
}
export function needsPermit(g: Game) {
  if (isOpen(g)) return false
  if (!g.imported) return true
  let aboard = g.rocket
  for (const [position, belt] of g.belts) {
    if (position % W > BORDER) continue
    for (const item of belt.items)
      aboard += item.kind === 'diamond' ? item.n : (worth[item.kind] ?? 0)
  }
  for (const item of g.piles.get(key(6, 3)) ?? []) aboard += item.n
  return aboard < ROCKET
}

export function nextJob(g: Game): Job | undefined {
  if (!g.registered || g.launched) return
  const route = nextRoute(g)
  const locked = route?.id === 'imports' && !isOpen(g)
  const supply = route && linkCost(g, route) > g.tiles
  const goldTo = supply ? 'workshop' : g.banks ? 'booth' : 'bank'
  const held = g.held?.item
  if (held) {
    if (held.kind === 'gray' || held.kind === 'paper')
      return delivery('tax', held)
    if (held.kind === 'diamond') return delivery('rocket', held)
    if (held.kind === 'gold') return delivery(goldTo, held)
    if (foreign.includes(held.kind) && !isOpen(g)) return
    return delivery('shop', held)
  }
  if (route && !locked && !supply) return { route, label: route.title }
  const pile = (x: number, y: number) => g.piles.get(key(x, y))?.at(-1)
  if (g.minted) {
    if (!supply && (!g.banks ? g.wallet >= BANKS : !needsPermit(g))) return
    const gold = pile(6, 7) ?? pile(7, 6)
    if (gold) return delivery(goldTo, gold)
  }
  if (g.tax.until >= 0) return
  if (g.tax.gray >= 2 && !g.tax.paper && !g.belts.has(key(3, 6)))
    return delivery('tax', pile(3, 6))
  const coin = pile(5, 3)
  if (coin && !g.belts.has(key(5, 3))) return delivery('tax', coin)
  if (!g.belts.has(key(3, 2))) {
    const front = g.belts.get(key(2, 2))?.items[0]
    return delivery(
      'shop',
      front ??
        g.belts.get(key(1, 2))?.items[0] ??
        g.belts.get(key(0, 2))?.items[0],
    )
  }
}

// The same stock, acceptance checks and gate rules apply to keyboard play.
export function perform(g: Game, job: Job) {
  if (g.held) return false
  if ('route' in job) return connect(g, job.route)
  if (!grab(g, job.item.id)) return false
  const { x, y } = sites[job.site]
  return release(g, x, y) === 'taken'
}
