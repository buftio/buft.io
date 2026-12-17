export const side = 129
export const half = (side - 1) / 2
export const extent = half - 4.25
export const layer = side * side
export const count = side * layer
export const pitch = 28
export const tile = 32
export const tiles = (side - 1) / tile
export const chunks = tiles ** 3
export const offsets = [
  0,
  1,
  side,
  side + 1,
  layer,
  layer + 1,
  layer + side,
  layer + side + 1,
]
export const tileId = (x: number, y: number, z: number) =>
  x + tiles * (y + tiles * z)
export const origin = (id: number) => [
  (id % tiles) * tile,
  (Math.floor(id / tiles) % tiles) * tile,
  Math.floor(id / (tiles * tiles)) * tile,
]
export const index = (x: number, y: number, z: number) =>
  x + side * y + layer * z
export const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n))

export type XYZ = { x: number; y: number; z: number }
export type Contact = { point: XYZ; normal: XYZ; distance: number }

// Distances are measured in grid cells. Negative is stone, positive is air.
// A narrow band around the boundary is enough to locate a sub-cell cut.
export function distance(x: number, y: number, z: number) {
  const bevel = 3.7
  const edge = extent - bevel
  const dx = Math.abs(x) - edge,
    dy = Math.abs(y) - edge,
    dz = Math.abs(z) - edge
  const m = Math.max(dx, dy, dz)
  if (m <= 0) return m - bevel
  return (
    Math.sqrt(
      Math.max(0, dx) ** 2 + Math.max(0, dy) ** 2 + Math.max(0, dz) ** 2,
    ) - bevel
  )
}

function makeStock() {
  const stock = new Int8Array(count)
  stock.fill(-127)
  for (let z = 0; z < side; z++)
    for (let y = 0; y < side; y++) {
      const inner = Math.abs(y - half) < 54 && Math.abs(z - half) < 54
      for (let x = 0; x < side; x++) {
        if (inner && x === 11) x = side - 11
        stock[index(x, y, z)] = clamp(
          Math.round(pitch * distance(x - half, y - half, z - half)),
          -127,
          127,
        )
      }
    }
  return stock
}
export const stock = makeStock()

export function chunk(data: Int8Array, id: number) {
  const result = new Int8Array(tile ** 3)
  const [x, y, z] = origin(id)
  let k = 0
  for (let dz = 0; dz < tile; dz++)
    for (let dy = 0; dy < tile; dy++) {
      const i = index(x, y + dy, z + dz)
      result.set(data.subarray(i, i + tile), k)
      k += tile
    }
  return result
}

export function putChunk(data: Int8Array, id: number, bytes: Int8Array) {
  const [x, y, z] = origin(id)
  let k = 0
  for (let dz = 0; dz < tile; dz++)
    for (let dy = 0; dy < tile; dy++) {
      const i = index(x, y + dy, z + dz)
      data.set(bytes.subarray(k, k + tile), i)
      k += tile
    }
}

export function sample(data: Int8Array, x: number, y: number, z: number) {
  const a = x + half,
    b = y + half,
    c = z + half
  const u = Math.floor(a),
    v = Math.floor(b),
    w = Math.floor(c)
  if (
    u < 0 ||
    v < 0 ||
    w < 0 ||
    u >= side - 1 ||
    v >= side - 1 ||
    w >= side - 1
  )
    return 4
  const p = a - u,
    q = b - v,
    r = c - w
  const i = index(u, v, w),
    j = i + layer
  const lo =
    (1 - q) * ((1 - p) * data[i] + p * data[i + 1]) +
    q * ((1 - p) * data[i + side] + p * data[i + side + 1])
  const hi =
    (1 - q) * ((1 - p) * data[j] + p * data[j + 1]) +
    q * ((1 - p) * data[j + side] + p * data[j + side + 1])
  return ((1 - r) * lo + r * hi) / pitch
}

export function normal(data: Int8Array, x: number, y: number, z: number) {
  const a = sample(data, x + 0.68, y, z) - sample(data, x - 0.68, y, z)
  const b = sample(data, x, y + 0.68, z) - sample(data, x, y - 0.68, z)
  const c = sample(data, x, y, z + 0.68) - sample(data, x, y, z - 0.68)
  const size = Math.sqrt(a * a + b * b + c * c) || 1
  return { x: a / size, y: b / size, z: c / size }
}

// Start at the bounding box. After the near wall is removed we can hit
// the inside wall, or pass straight through a finished bore.
export function trace(data: Int8Array, from: XYZ, dir: XYZ): Contact | null {
  let enter = 0,
    exit = Infinity
  for (const k of ['x', 'y', 'z'] as const) {
    const d = dir[k],
      o = from[k]
    if (Math.abs(d) < 1e-7) {
      if (Math.abs(o) > extent) return null
    } else {
      const a = (-extent - 0.15 - o) / d,
        b = (extent + 0.15 - o) / d
      enter = Math.max(enter, Math.min(a, b))
      exit = Math.min(exit, Math.max(a, b))
    }
  }
  let t = enter,
    last = enter,
    prev = 0
  while (t <= exit) {
    const value = sample(
      data,
      from.x + t * dir.x,
      from.y + t * dir.y,
      from.z + t * dir.z,
    )
    if (value <= 0) {
      if (prev > 0) t = last + ((t - last) * prev) / (prev - value)
      const x = from.x + t * dir.x,
        y = from.y + t * dir.y,
        z = from.z + t * dir.z
      return { point: { x, y, z }, normal: normal(data, x, y, z), distance: t }
    }
    prev = value
    last = t
    t += Math.max(0.21, value * 0.84)
  }
  return null
}
