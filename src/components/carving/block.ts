import {
  chunks,
  chunk,
  clamp,
  count,
  half,
  index,
  pitch,
  origin,
  putChunk,
  stock,
  tile,
  tileId,
  tiles,
  trace,
  type Contact,
  type XYZ,
} from './field.ts'
import { deburr } from './deburr.ts'
import { Fracture, type Fragment } from './fracture.ts'

export type Tool = 'chisel' | 'roundel'
export const radius = { chisel: 2.81, roundel: 11.62 }
export type Blow = {
  tool: Tool
  at: XYZ
  axis: XYZ
  size: number
  reach: number
}
type Changes = Map<number, Int8Array>

export function strike(
  contact: Contact,
  dir: XYZ,
  tool: Tool,
  pressure = 1,
): Blow {
  const force = clamp(pressure, 0.34, 1.33)
  const { point: at, normal: n } = contact
  // The shaft must clear the near lip when working inside a hollow.
  const x = n.x - dir.x * 0.61,
    y = n.y - dir.y * 0.61,
    z = n.z - dir.z * 0.61
  const len = Math.hypot(x, y, z) || 1
  const size = radius[tool] * (0.56 + 0.44 * force)
  const reach =
    tool === 'roundel'
      ? size * (0.57 + 0.34 * force)
      : size * (0.84 + 0.43 * force)
  return { tool, at, axis: { x: x / len, y: y / len, z: z / len }, size, reach }
}

const all = Array.from({ length: chunks }, (_, i) => i)

function subtract(
  data: Int8Array,
  blow: Blow,
  remember?: (id: number) => void,
  cleared?: number[],
) {
  const { tool, at, axis, size, reach } = blow
  const round = tool === 'roundel'
  const margin = round ? size + 4 : reach * 1.6 + 4
  const offset = round ? size - reach : 0
  const cx = half + at.x + axis.x * offset
  const cy = half + at.y + axis.y * offset
  const cz = half + at.z + axis.z * offset
  const lo = (c: number) => Math.max(1, Math.floor(c - margin))
  const hi = (c: number) => Math.min(2 * half - 1, Math.ceil(c + margin))
  const x0 = lo(cx),
    y0 = lo(cy),
    z0 = lo(cz)
  const x1 = hi(cx),
    y1 = hi(cy),
    z1 = hi(cz)
  const taper = size / reach
  const slope = 1 / Math.sqrt(1 + taper * taper)
  let previous = -1,
    volume = 0
  for (let z = z0; z <= z1; z++) {
    const c = z - cz
    for (let y = y0; y <= y1; y++) {
      const b = y - cy,
        sq = b * b + c * c
      if (round && sq > margin * margin) continue
      let i = index(x0, y, z)
      for (let x = x0; x <= x1; x++, i++) {
        const old = data[i]
        if (old === 127) continue
        const a = x - cx,
          q = a * a + sq
        let cut: number
        if (round) {
          if (q > margin * margin) continue
          cut = size - Math.sqrt(q)
        } else {
          const length = a * axis.x + b * axis.y + c * axis.z
          const radial = Math.sqrt(Math.max(0, q - length * length))
          cut = Math.min(
            size - length,
            (size + taper * Math.min(0, length) - radial) * slope,
          )
        }
        const next = Math.min(127, Math.round(cut * pitch)) || 1
        if (next <= old) continue
        if (remember) {
          const id = tileId(
            Math.floor(x / tile),
            Math.floor(y / tile),
            Math.floor(z / tile),
          )
          if (previous !== id) remember(id)
          previous = id
        }
        if (old < 0 && next > 0) cleared?.push(i)
        if (old < 0) volume += Math.min(0, next) - old
        data[i] = next
      }
    }
  }
  return volume / pitch
}

// Only the pieces of the field touched by a stroke go into its undo record.
export class Block {
  readonly field = stock.slice()
  readonly dirty = new Set<number>(all)
  readonly modified = new Set<number>()
  readonly changed = new Set<number>()
  version = 0
  private cleared: number[] = []
  private fracture = new Fracture()
  private before: Changes = new Map()
  private past: Changes[] = []
  private future: Changes[] = []
  private probe = new Int8Array(count)
  private waiting: { blow: Blow; until: number }[] = []
  private active = false
  private travel = 0

  constructor(saved?: Changes | null) {
    if (saved)
      for (const [id, bytes] of saved) {
        putChunk(this.field, id, bytes)
        this.changed.add(id)
      }
  }
  get marked() {
    return this.changed.size > 0
  }
  get undoable() {
    return this.past.length > 0
  }
  get redoable() {
    return this.future.length > 0
  }

  begin() {
    this.finish()
    this.probe.set(this.field)
    this.travel = 0
    this.active = true
  }
  hit(from: XYZ, dir: XYZ) {
    return trace(this.active ? this.probe : this.field, from, dir)
  }
  // The tool reads the surface just ahead of the cut. Leave its recent
  // footprint alone until it has passed, even with dense pen events.
  advance(distance: number) {
    this.travel += distance
    while (this.waiting.length && this.waiting[0].until < this.travel) {
      subtract(this.probe, this.waiting.shift()!.blow)
    }
  }
  private capture = (id: number) => {
    if (!this.before.has(id)) this.before.set(id, chunk(this.field, id))
    this.changed.add(id)
    this.modified.add(id)
  }
  cut(blow: Blow) {
    if (!this.active) return 0
    const removed = subtract(this.field, blow, this.capture, this.cleared)
    if (!removed) return 0
    this.waiting.push({ blow, until: this.travel + blow.size * 2.58 })
    const { at, size } = blow
    const margin = 1.22 * size + 4
    const low = (v: number) =>
      Math.max(0, Math.floor((v + half - margin) / tile))
    const high = (v: number) =>
      Math.min(tiles - 1, Math.floor((v + half + margin) / tile))
    for (let z = low(at.z); z <= high(at.z); z++)
      for (let y = low(at.y); y <= high(at.y); y++)
        for (let x = low(at.x); x <= high(at.x); x++)
          this.dirty.add(tileId(x, y, z))
    this.version++
    return removed
  }
  cleave(axis: XYZ, offset: number) {
    if (!this.active) return
    const { x: a, y: b, z: c } = axis
    for (let z = 1; z < 2 * half; z++)
      for (let y = 1; y < 2 * half; y++) {
        const base = b * (y - half) + c * (z - half) - offset
        if (Math.abs(base) > half * Math.abs(a) + 6) continue
        const low =
          Math.abs(a) < 1e-6
            ? 1
            : Math.max(1, Math.ceil(half - base / a - 6 / Math.abs(a)))
        const high =
          Math.abs(a) < 1e-6
            ? 2 * half - 1
            : Math.min(
                2 * half - 1,
                Math.floor(half - base / a + 6 / Math.abs(a)),
              )
        let k = index(low, y, z),
          previous = -1
        for (let x = low; x <= high; x++, k++) {
          const distance = 1.17 - Math.abs(base + a * (x - half))
          const value = Math.round(distance * pitch) || 1
          if (value <= this.field[k]) continue
          const id = tileId(
            Math.floor(x / tile),
            Math.floor(y / tile),
            Math.floor(z / tile),
          )
          if (previous !== id) this.capture(id)
          previous = id
          if (this.field[k] < 0 && value > 0) this.cleared.push(k)
          this.field[k] = value
        }
      }
    const radius = tile / 2,
      pad = (radius + 1) * (Math.abs(a) + Math.abs(b) + Math.abs(c)) + 2.2
    for (const id of all) {
      const [x, y, z] = origin(id)
      const d =
        (x + radius - half) * a +
        (y + radius - half) * b +
        (z + radius - half) * c -
        offset
      if (Math.abs(d) <= pad) this.dirty.add(id)
    }
    this.version++
  }
  finish(drop?: (fragment: Fragment) => void) {
    this.waiting.length = 0
    if (this.active && this.before.size) {
      deburr(this.field, this.cleared, this.capture, this.dirty)
      this.fracture.split(this.field, this.capture, this.dirty, drop)
    }
    this.active = false
    if (!this.before.size) return false
    this.past.push(this.before)
    this.before = new Map()
    this.future = []
    let stored = this.past.reduce((n, c) => n + c.size, 0)
    while (stored > 512 || this.past.length > 48)
      stored -= this.past.shift()!.size
    return true
  }
  private swap(change: Changes) {
    for (const [id, bytes] of change) {
      this.modified.add(id)
      const current = chunk(this.field, id)
      putChunk(this.field, id, bytes)
      change.set(id, current)
      const original = chunk(stock, id)
      if (bytes.some((v, i) => v !== original[i])) this.changed.add(id)
      else this.changed.delete(id)
    }
    for (const id of all) this.dirty.add(id)
    this.version++
  }
  undo(redo = false) {
    this.finish()
    const top = (redo ? this.future : this.past).pop()
    if (!top) return false
    this.swap(top)
    ;(redo ? this.past : this.future).push(top)
    return true
  }
  reset() {
    this.finish()
    if (!this.marked) return false
    for (const id of this.changed) this.before.set(id, chunk(stock, id))
    this.swap(this.before)
    return this.finish()
  }
}
