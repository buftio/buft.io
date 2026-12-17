import {
  half,
  index,
  layer,
  pitch,
  side,
  tile,
  tileId,
  type XYZ,
} from './field.ts'

export type Fragment = {
  field: Int8Array
  tiles: Set<number>
  center: XYZ
  size: number
}

// Join overlapping runs of stone in adjacent rows. A crossing can open a
// tunnel without breaking the connection around it, even at a single cell.
export class Fracture {
  private start = new Int32Array(layer + 1)
  private lo: number[] = []
  private hi: number[] = []
  private parent: number[] = []
  private size: number[] = []
  private root(i: number) {
    const p = this.parent
    while (p[i] !== i) {
      p[i] = p[p[i]]
      i = p[i]
    }
    return i
  }
  private connect(a: number, b: number) {
    const { lo, hi, start } = this
    let i = start[a],
      j = start[b]
    while (i < start[a + 1] && j < start[b + 1]) {
      if (hi[i] > lo[j] && hi[j] > lo[i]) {
        const u = this.root(i),
          v = this.root(j)
        if (u !== v) {
          const from = this.size[u] < this.size[v] ? u : v
          const to = from === u ? v : u
          this.parent[from] = to
          this.size[to] += this.size[from]
          this.size[from] = 0
        }
      }
      if (hi[i] <= hi[j]) i++
      else j++
    }
  }
  split(
    data: Int8Array,
    capture: (id: number) => void,
    dirty: Set<number>,
    drop?: (piece: Fragment) => void,
  ) {
    let count = 0
    const { start, lo, hi, parent, size } = this
    // A border of empty cells surrounds the block.
    for (let row = 0; row < layer; row++) {
      const offset = row * side
      let x = 0
      while (x < side) {
        while (x < side && data[offset + x] >= 0) x++
        if (x >= side) break
        const first = x
        while (x < side && data[offset + x] < 0) x++
        lo[count] = first
        hi[count] = x
        parent[count] = count
        size[count] = x - first
        count++
      }
      start[row + 1] = count
      if (count === start[row]) continue
      if (row % side) this.connect(row, row - 1)
      if (row >= side) this.connect(row, row - side)
    }
    let keep = -1,
      largest = 0,
      total = 0
    for (let i = 0; i < count; i++) {
      if (size[i] > largest) {
        keep = i
        largest = size[i]
      }
      total += size[i]
    }
    if (total === largest) return
    // Retain the largest continuous mass. Use a separate surface only
    // for fragments big enough to see tumble away from the cut.
    let show = -1
    if (drop)
      for (let i = 0; i < count; i++)
        if (i !== keep && size[i] >= 40 && (show < 0 || size[i] > size[show]))
          show = i
    const piece = show < 0 ? null : new Int8Array(data.length).fill(pitch)
    let sx = 0,
      sy = 0,
      sz = 0
    const touched = new Set<number>()
    const cell = (v: number) => Math.floor(v / tile)
    for (let row = 0; row < layer; row++) {
      const y = row % side,
        z = (row / side) | 0
      for (let i = start[row]; i < start[row + 1]; i++) {
        const root = this.root(i)
        if (root === keep) continue
        const a = lo[i],
          b = hi[i],
          n = b - a
        const k = index(a, y, z)
        for (let x = cell(a); x <= cell(b - 1); x++)
          capture(tileId(x, cell(y), cell(z)))
        for (let tz = cell(z - 1); tz <= cell(z + 1); tz++)
          for (let ty = cell(y - 1); ty <= cell(y + 1); ty++)
            for (let tx = cell(a - 1); tx <= cell(b); tx++) {
              const neighbour = tileId(tx, ty, tz)
              dirty.add(neighbour)
              if (root === show) touched.add(neighbour)
            }
        if (piece && root === show) {
          sx += (a + b - 1) * n * 0.5
          sy += y * n
          sz += z * n
          piece.set(data.subarray(k, k + n), k)
        }
        for (let j = k; j < k + n; j++) data[j] = Math.max(pitch, -data[j])
      }
    }
    if (piece && drop) {
      const n = size[show]
      drop({
        field: piece,
        tiles: touched,
        center: { x: sx / n - half, y: sy / n - half, z: sz / n - half },
        size: n,
      })
    }
  }
}
