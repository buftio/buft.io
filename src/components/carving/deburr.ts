import { layer, pitch, side, tile, tileId, offsets } from './field.ts'

// A diagonal pair of stone samples touching only at a point can pinch
// two walls together. Find the samples that can open each ambiguous cell.
function burr(mask: number) {
  const occupied = (i: number) => Boolean(mask & (1 << i))
  for (const axis of [1, 2, 4])
    for (const a of [0, axis]) {
      const b = a ^ (7 - axis)
      const face = offsets.map((_, i) => i).filter((i) => (i & axis) === a)
      const [c, d] = face.filter((i) => i !== a && i !== b)
      if (
        occupied(a) === occupied(b) &&
        occupied(c) === occupied(d) &&
        occupied(a) !== occupied(c)
      )
        return (occupied(a) ? [a, b] : [c, d]).map((j) => offsets[j])
    }
  for (let i = 0; i < 4; i++) {
    const opposite = (1 << i) | (1 << (7 - i))
    if (mask === opposite || mask === (255 ^ opposite))
      return offsets.filter((_, j) => occupied(j))
  }
  return null
}

const cases = Array.from({ length: 256 }, (_, mask) => burr(mask))
const cell = (v: number) => Math.floor(v / tile)
export function deburr(
  data: Int8Array,
  cleared: number[],
  capture: (id: number) => void,
  dirty: Set<number>,
) {
  // Only cells sharing a corner with a new cut can have changed sign.
  // Removing the thinnest point may in turn expose another tiny burr.
  for (let i = 0; i < cleared.length; i++) {
    const pos = cleared[i]
    if (data[pos] > pitch * 1.8) continue
    for (let j = 0; j < 8; j++) {
      const k = pos - offsets[j]
      let mask = 0
      for (let b = 0; b < 8; b++) if (data[k + offsets[b]] < 0) mask |= 1 << b
      const choices = cases[mask]
      if (!choices) continue
      let pick = k + choices[0]
      for (const off of choices) if (data[k + off] > data[pick]) pick = k + off
      const x = pick % side,
        y = Math.floor(pick / side) % side,
        z = Math.floor(pick / layer)
      capture(tileId(cell(x), cell(y), cell(z)))
      for (let tz = cell(z - 1); tz <= cell(z + 1); tz++)
        for (let ty = cell(y - 1); ty <= cell(y + 1); ty++)
          for (let tx = cell(x - 1); tx <= cell(x + 1); tx++)
            dirty.add(tileId(tx, ty, tz))
      data[pick] = 3
      cleared.push(pick)
    }
  }
  cleared.length = 0
}
