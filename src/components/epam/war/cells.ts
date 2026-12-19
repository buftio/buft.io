import { tileExists, tileUrl, type SlideMeta } from '../slide-data'
import { DEPOSITS, type Deposit } from './fat'

const LEVEL = 3
const SPAN = 1600
const WHITE = 205
const SMALL_UM = 25
const LARGE_UM = 160
const CELLS = 6

export type Patch = { data: ArrayLike<number>; size: number; um: number }

// The square around a candidate deposit, and the level-3 tiles under it.
export function patchArea(meta: SlideMeta, x: number, y: number) {
  const scale = 2 ** (meta.zmax - LEVEL)
  const size = Math.round(SPAN / scale)
  const x0 = Math.round(x / scale - size / 2)
  const y0 = Math.round(y / scale - size / 2)
  const tiles: { url: string; left: number; top: number }[] = []
  for (
    let ty = Math.floor(y0 / meta.tile);
    ty <= Math.floor((y0 + size) / meta.tile);
    ty++
  )
    for (
      let tx = Math.floor(x0 / meta.tile);
      tx <= Math.floor((x0 + size) / meta.tile);
      tx++
    ) {
      if (!tileExists(meta, LEVEL, tx, ty)) continue
      tiles.push({
        url: tileUrl(meta, LEVEL, tx, ty),
        left: tx * meta.tile - x0,
        top: ty * meta.tile - y0,
      })
    }
  return { size, um: scale * meta.mpp, tiles }
}

function cells({ data, size, um }: Patch) {
  const white = new Uint8Array(size * size)
  const r = size / 2
  for (let i = 0; i < white.length; i++) {
    const [x, y, p] = [i % size, Math.floor(i / size), i * 4]
    if ((x + 0.5 - r) ** 2 + (y + 0.5 - r) ** 2 > r * r || !data[p + 3])
      continue
    if (Math.min(data[p], data[p + 1], data[p + 2]) > WHITE) white[i] = 1
  }
  let count = 0
  const stack: number[] = []
  for (let i = 0; i < white.length; i++) {
    if (white[i] !== 1) continue
    white[i] = 2
    stack.push(i)
    let area = 0
    while (stack.length) {
      const j = stack.pop()!
      const x = j % size
      area++
      for (const k of [
        x > 0 ? j - 1 : -1,
        x < size - 1 ? j + 1 : -1,
        j - size,
        j + size,
      ])
        if (k >= 0 && k < white.length && white[k] === 1) {
          white[k] = 2
          stack.push(k)
        }
    }
    const across = 2 * Math.sqrt(area / Math.PI) * um
    if (across > SMALL_UM && across < LARGE_UM) count++
  }
  return count
}

// Run by scripts/bake-deposits.mjs: the slide never changes, so the kingdom
// ships the result instead of downloading level-3 tiles to recount the cells.
export async function fatty(
  found: Deposit[],
  patch: (d: Deposit) => Promise<Patch>,
) {
  const kept: Deposit[] = []
  for (const d of found) if (cells(await patch(d)) >= CELLS) kept.push(d)
  return kept.slice(0, DEPOSITS)
}
