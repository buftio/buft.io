import type { SlideMeta } from '../slide-data'
import { loadTerrain, terrainTiles } from './mask'
import type { Terrain } from './terrain'

export async function landOf(meta: SlideMeta, signal: AbortSignal) {
  const tiles = await terrainTiles(meta, signal)
  signal.throwIfAborted()
  if (typeof Worker === 'undefined') return loadTerrain(meta, tiles)
  return new Promise<Terrain>((resolve, reject) => {
    const worker = new Worker(new URL('./terrain-worker.ts', import.meta.url), {
      type: 'module',
    })
    const done = () => {
      signal.removeEventListener('abort', done)
      worker.terminate()
    }
    signal.addEventListener('abort', done)
    worker.onmessage = (event: MessageEvent<Terrain | { error: string }>) => {
      done()
      if ('error' in event.data) reject(new Error(event.data.error))
      else resolve(event.data)
    }
    worker.onerror = () => {
      done()
      loadTerrain(meta, tiles).then(resolve, reject)
    }
    worker.postMessage({ meta, tiles })
  })
}
