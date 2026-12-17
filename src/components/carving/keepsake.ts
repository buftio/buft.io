import { type Block } from './block.ts'
import { chunk, chunks, distance, stock, tile, trace } from './field.ts'
import { Pose, cos } from './pose.ts'

const key = 'buft.carving.v1'
const cells = tile ** 3
const cache = new WeakMap<Block, Map<number, string>>()

// Save only modified tiles. Repeated runs are common both in untouched
// stone and in the air behind a long cut.
function encode(block: Block, id: number) {
  const data = chunk(block.field, id)
  const bytes = new Uint8Array(data.buffer)
  const original = chunk(stock, id)
  for (let i = 0; i < cells; i++) bytes[i] = data[i] - original[i]
  const out = new Uint8Array(cells * 1.5)
  let start = 0,
    k = 0
  function literal(end: number) {
    out[k++] = end - start - 1
    for (let j = start; j < end; j++) out[k++] = bytes[j]
  }
  for (let i = 0; i < cells;) {
    let end = i + 1
    while (end < cells && end - i < 128 && bytes[end] === bytes[i]) end++
    if (end - i >= 3) {
      if (i > start) literal(i)
      out[k++] = 128 + end - i - 1
      out[k++] = bytes[i]
      start = i = end
    } else if (++i - start === 128 || i === cells) {
      literal(i)
      start = i
    }
  }
  const encoded = out.subarray(0, k)
  return (
    String(id).padStart(2, '0') +
    (encoded.toBase64?.() ?? btoa(String.fromCharCode(...encoded)))
  )
}

function decode(text: string, id: number) {
  const bytes = atob(text)
  const data = chunk(stock, id)
  let k = 0
  for (let i = 0; i < bytes.length;) {
    const length = bytes.charCodeAt(i++)
    const n = 1 + (length & 127)
    const same = length > 127
    if (k + n > cells || i + (same ? 1 : n) > bytes.length) return null
    for (let j = 0; j < n; j++) {
      const value = data[k] + bytes.charCodeAt(i + (same ? 0 : j))
      if (value > 127) return null
      data[k++] = value
    }
    i += same ? 1 : n
  }
  return k === cells ? data : null
}

export function loadCarving() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null')
    if (typeof data?.depth !== 'string' || data.depth.length > 3_100_000)
      return null
    const saved = new Map<number, Int8Array>()
    for (const encoded of data.depth.split('|')) {
      const id = Number(encoded.slice(0, 2))
      if (
        !Number.isInteger(id) ||
        id < 0 ||
        id >= chunks ||
        saved.has(id) ||
        encoded.length > 52000
      )
        return null
      const values = decode(encoded.slice(2), id)
      if (!values) return null
      saved.set(id, values)
    }
    const q = data.rotation
    const valid =
      Array.isArray(q) &&
      q.length === 4 &&
      q.every(Number.isFinite) &&
      Math.abs(Math.hypot(...q) - 1) < 0.001
    return { saved, rotation: valid ? q : undefined }
  } catch {
    return null
  }
}

// The little carving on the lake uses the same viewpoint as the bench.
function stamp(block: Block, pose: Pose) {
  const print = new Uint8Array(80 * 80)
  for (let y = 0; y < 80; y++)
    for (let x = 0; x < 80; x++) {
      const hit = trace(
        block.field,
        pose.origin((x - 39.5) * 0.081, ((y - 39.5) * 0.081) / cos),
        pose.ray,
      )
      if (!hit) continue
      const n = pose.direction(hit.normal)
      const p = hit.point
      const cut = Math.min(1, Math.max(0, -distance(p.x, p.y, p.z) / 1.4))
      print[y * 80 + x] = Math.round(32 + 12 * n.y - 7 * n.x + 164 * cut)
    }
  return btoa(String.fromCharCode(...print))
}

export function remember(block: Block, pose: Pose) {
  try {
    if (!block.marked) {
      localStorage.removeItem(key)
      return true
    }
    const stored = cache.get(block) ?? new Map<number, string>()
    cache.set(block, stored)
    const depth = [...block.changed]
      .sort((a, b) => a - b)
      .map((id) => {
        if (block.modified.has(id) || !stored.has(id))
          stored.set(id, encode(block, id))
        return stored.get(id)
      })
      .join('|')
    block.modified.clear()
    localStorage.setItem(
      key,
      JSON.stringify({
        depth,
        rotation: pose.rotation.toArray(),
        relief: stamp(block, pose),
        saved: Date.now(),
      }),
    )
    return true
  } catch {
    return false
  }
}
