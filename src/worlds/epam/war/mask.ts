import {
  TERRAIN_LEVEL as LEVEL,
  tileExists,
  tileUrl,
  loadTile,
  type SlideMeta,
} from '../slide-data'
import baked from './fat-deposits.json'
import { CELL } from '../../../lib/dawnhold/sim.ts'
import { terrain } from './terrain'

export type TerrainTile = { x: number; y: number; blob: Blob }

export function terrainTiles(meta: SlideMeta, signal: AbortSignal) {
  const span = 2 ** (meta.zmax - LEVEL) * meta.tile
  const jobs: Promise<TerrainTile>[] = []
  for (let y = 0; y * span < meta.height; y++)
    for (let x = 0; x * span < meta.width; x++) {
      if (!tileExists(meta, LEVEL, x, y)) continue
      jobs.push(
        loadTile(tileUrl(meta, LEVEL, x, y), signal).then((blob) => ({
          x,
          y,
          blob,
        })),
      )
    }
  return Promise.all(jobs)
}

export async function loadTerrain(meta: SlideMeta, tiles: TerrainTile[]) {
  const cols = Math.ceil(meta.width / CELL)
  const rows = Math.ceil(meta.height / CELL)
  const scale = 2 ** (meta.zmax - LEVEL)
  const per = CELL / scale
  const canvas = new OffscreenCanvas(cols * per, rows * per)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('no 2d context')
  await Promise.all(
    tiles.map(async ({ x, y, blob }) => {
      const bitmap = await createImageBitmap(blob)
      try {
        context.drawImage(bitmap, x * meta.tile, y * meta.tile)
      } finally {
        bitmap.close()
      }
    }),
  )
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  const land = terrain(
    data,
    canvas.width,
    cols,
    rows,
    per,
    CELL,
    meta.mpp,
    meta.tumors,
  )
  return { ...land, deposits: baked.deposits }
}
