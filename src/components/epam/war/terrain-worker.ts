import type { SlideMeta } from '../slide-data'
import { loadTerrain, type TerrainTile } from './mask'

self.onmessage = (
  event: MessageEvent<{ meta: SlideMeta; tiles: TerrainTile[] }>,
) =>
  loadTerrain(event.data.meta, event.data.tiles).then(
    (land) =>
      self.postMessage(land, {
        transfer: [land.tissue.buffer, land.folk.buffer],
      }),
    (error) => self.postMessage({ error: String(error) }),
  )
