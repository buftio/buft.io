import { isCarpet, type Carpet } from './design.ts'
import { ARRIVAL_END, spaceRuns, type Run } from './workshop-state.ts'

type Workshop = { carpets: Carpet[]; queue: Run[] }

export function readWorkshop(raw: string | null): Workshop {
  const saved = JSON.parse(raw ?? 'null')
  if (saved?.version !== 2) return { carpets: [], queue: [] }
  if (!Array.isArray(saved.carpets) || !Array.isArray(saved.queue))
    throw new Error('Invalid workshop')
  const carpets: Carpet[] = saved.carpets.filter(isCarpet)
  const seen = new Set(carpets.map((rug) => rug.id))
  const queue = saved.queue.filter((rug: Run) => {
    if (
      !isCarpet(rug) ||
      !Number.isFinite(rug.progress) ||
      rug.progress >= ARRIVAL_END ||
      seen.has(rug.id)
    )
      return false
    seen.add(rug.id)
    return true
  })
  return { carpets, queue: spaceRuns(queue) }
}

// Two tabs can finish different orders. A delivery outranks an in-flight copy,
// and only an explicit tap can change a guest's flight at the party.
export function combineWorkshops(
  saved: Workshop,
  local: Workshop,
  flight?: string,
): Workshop {
  const guests = new Map(saved.carpets.map((rug) => [rug.id, rug]))
  for (const rug of local.carpets)
    if (!guests.has(rug.id) || rug.id === flight) guests.set(rug.id, rug)
  const trucks = new Map<string, Run>()
  for (const rug of [...saved.queue, ...local.queue]) {
    if (guests.has(rug.id)) continue
    const known = trucks.get(rug.id)
    if (!known || known.progress < rug.progress) trucks.set(rug.id, rug)
  }
  return {
    carpets: [...guests.values()],
    queue: spaceRuns(
      [...trucks.values()].sort((a, b) => b.progress - a.progress),
    ),
  }
}
