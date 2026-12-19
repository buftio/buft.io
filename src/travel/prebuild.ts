import type { ProjectId } from '../lib/projects'

type Shelf = { shelf: (() => unknown)[] }

const shelves: Partial<Record<ProjectId, () => Promise<Shelf>>> = {
  glite: () => import('../worlds/glite/shelf'),
  akts: () => import('../worlds/akts/shelf'),
  quantori: () => import('../worlds/quantori/shelf'),
}
const started = new Set<string>()

const idle = (run: () => void) =>
  typeof requestIdleCallback === 'function'
    ? requestIdleCallback(run, { timeout: 2000 })
    : setTimeout(run, 50)

// Builds a world's procedural models ahead of the trip, one model per idle
// slice, so the arrival frame finds them ready.
export function prebuild(id: ProjectId, story: Promise<unknown>) {
  const open = shelves[id]
  if (!open || started.has(id)) return
  started.add(id)
  story.then(open).then(
    ({ shelf }) => {
      const jobs = [...shelf]
      const next = () => {
        jobs.shift()?.()
        if (jobs.length) idle(next)
      }
      idle(next)
    },
    () => started.delete(id),
  )
}
