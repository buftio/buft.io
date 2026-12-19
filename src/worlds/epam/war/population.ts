import type { Population, Sample } from './villager-worker'
import { folkOf, type Folk } from './villager-near'

export type Tile = { points: Float32Array; folk: Folk }
const LIMIT = 96

export function population() {
  let worker: Worker | undefined
  const tiles = new Map<string, Tile>()
  const pending = new Set<string>()
  const retry = new Map<string, number>()
  function receive({ data }: MessageEvent<Population | { key: string }>) {
    pending.delete(data.key)
    if (!('points' in data)) {
      retry.set(data.key, performance.now() + 10000)
      return
    }
    retry.delete(data.key)
    tiles.set(data.key, { points: data.points, folk: folkOf(data.traits) })
  }
  return {
    get(key: string) {
      const tile = tiles.get(key)
      if (tile) {
        tiles.delete(key)
        tiles.set(key, tile)
      }
      return tile
    },
    request(job: Sample) {
      if (
        pending.size >= 4 ||
        pending.has(job.key) ||
        (retry.get(job.key) ?? 0) > performance.now()
      )
        return
      if (!worker) {
        worker = new Worker(new URL('./villager-worker.ts', import.meta.url), {
          type: 'module',
        })
        worker.onmessage = receive
        worker.onerror = () => {
          for (const key of pending) retry.set(key, performance.now() + 10000)
          pending.clear()
          worker?.terminate()
          worker = undefined
        }
      }
      pending.add(job.key)
      worker.postMessage(job)
    },
    trim(visible: number) {
      const oldest = tiles.keys()
      while (tiles.size > Math.max(visible, LIMIT))
        tiles.delete(oldest.next().value!)
    },
    dispose() {
      worker?.terminate()
      worker = undefined
      pending.clear()
      tiles.clear()
    },
  }
}
