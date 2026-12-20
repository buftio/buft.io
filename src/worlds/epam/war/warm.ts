import type { BufferGeometry } from 'three'
import type { SlideMeta } from '../slide-data'
import { capitalSteps } from './capital'
import { noiseBytes } from './goo-field'
import { keepGeometry } from './keeps'
import { seepGeometry } from './seeps'
import { createWar, type War } from '../../../lib/dawnhold/sim.ts'
import { CASTLES, DEPOSITS, siteAt } from '../../../lib/dawnhold/sites.ts'
import type { Terrain } from './terrain'

export const CROWN = 'dawnhold'

type Shape = BufferGeometry | null
type Steps = Iterator<void, Shape>

const shelf = new Map<string, Shape[]>()
const wars = new WeakMap<Terrain, War>()

// Each castle or seep in view holds its own geometry. Disposing it frees the
// GPU buffers and puts it back on the shelf for the next visit.
function take(key: string, make: () => Shape): Shape {
  const shape = shelf.get(key)?.pop() ?? make()
  shape?.addEventListener('dispose', function back() {
    shape.removeEventListener('dispose', back)
    shelf.set(key, [...(shelf.get(key) ?? []), shape])
  })
  return shape
}

const once = (make: () => Shape): Steps => ({
  next: () => ({ done: true, value: make() }),
})

const castleSteps = (id: string) =>
  id === CROWN ? capitalSteps() : once(() => keepGeometry(id))

function finish(steps: Steps) {
  for (;;) {
    const step = steps.next()
    if (step.done) return step.value
  }
}

export const castleShape = (id: string) =>
  take(`castle:${id}`, () => finish(castleSteps(id)))!

export const seepShape = (id: string) =>
  take(`seep:${id}`, () => seepGeometry(id))

export function warOf(meta: SlideMeta, land: Terrain) {
  const war = wars.get(land)
  wars.delete(land)
  return war ?? createWar(meta, meta.tumors, land)
}

const idle = (run: () => void) =>
  typeof requestIdleCallback === 'function'
    ? requestIdleCallback(run, { timeout: 2000 })
    : setTimeout(run, 50)

export function warmUp(meta: SlideMeta, land: Terrain, ready: () => void) {
  let live = true
  const need = new Map<string, number>()
  const put = (key: string, make: () => Steps) => {
    const count = (need.get(key) ?? 0) + 1
    need.set(key, count)
    let steps: Steps | undefined
    return () => {
      const list = shelf.get(key) ?? []
      if (list.length >= count) return true
      const step = (steps ??= make()).next()
      if (step.done) shelf.set(key, [...list, step.value])
      return step.done
    }
  }
  const jobs = [
    () => void wars.set(land, createWar(meta, meta.tumors, land)),
    () => void noiseBytes(),
    ...land.castles.map((c) => {
      const id = siteAt(CASTLES, c)?.id ?? ''
      return put(`castle:${id}`, () => castleSteps(id))
    }),
    ...land.deposits.map((d) => {
      const id = siteAt(DEPOSITS, d)?.id ?? ''
      return put(`seep:${id}`, () => once(() => seepGeometry(id)))
    }),
  ]
  const next = () => {
    if (!live) return
    const job = jobs[0]
    if (!job) return ready()
    if (job() !== false) jobs.shift()
    idle(next)
  }
  idle(next)
  return () => {
    live = false
  }
}
