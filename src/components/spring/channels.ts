export type Point = { x: number; z: number }

export const density = 26
export const width = 2 * 80 + 1
export const height = 2 * 75 + 1
export const span = (width - 1) / density
export const length = (height - 1) / density
export const grade = 0.091
export const bed = (z: number) => -z * grade
export const spring = { x: -0.42, z: -2.2, radius: 0.49 }
export const mouth = { x: -0.37, z: -1.54 }

export const pools = [
  { x: 0.4, z: -0.44, radius: 0.56, name: 'birdbath' },
  { x: -2, z: 1.18, radius: 0.5, name: 'waterwheel' },
  { x: 1.68, z: 1.67, radius: 0.63, name: 'lotus' },
] as const

export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const between = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const atX = (i: number) => (i % width) / density - span * 0.5
export const atZ = (i: number) => Math.floor(i / width) / density - length * 0.5

export function edge(x: number, z: number) {
  return Math.min(
    span / 2 - Math.abs(x),
    length / 2 - Math.abs(z),
    2.96 - (Math.abs(x) * 0.71 + Math.abs(z) * 0.71) * 0.82,
  )
}

function index(p: Point) {
  return (
    Math.round((p.x + span * 0.5) * density) +
    width * Math.round((p.z + length * 0.5) * density)
  )
}

const count = width * height
const source = index(spring)
const directions = [
  -width,
  1,
  width,
  -1,
  width - 1,
  width + 1,
  -width - 1,
  -width + 1,
]
const speed = density * 3.15
const beach = 0.38
const cutRadius = 0.184
const fixed = new Uint8Array(count)
const exposed = new Uint8Array(count)
export const spout = { x: -2.97, z: 1.22 }

function segment(x: number, z: number, a: Point, b: Point) {
  const u = b.x - a.x,
    v = b.z - a.z
  const t = clamp(((x - a.x) * u + (z - a.z) * v) / (u * u + v * v || 1))
  return Math.hypot(x - a.x - u * t, z - a.z - v * t)
}

for (let i = 0; i < count; i++) {
  const x = atX(i),
    z = atZ(i)
  const near = edge(x, z)
  exposed[i] = near > 0.078 ? 1 : 0
  if (near < 0.02) continue
  const notch = Math.min(
    segment(x, z, spring, mouth),
    segment(x, z, pools[1], spout),
  )
  let d = (cutRadius - notch) / 0.094
  for (const basin of [spring, ...pools]) {
    const r = Math.hypot(basin.x - x, basin.z - z)
    d = Math.max(d, (basin.radius + 0.047 - r) / 0.124)
  }
  fixed[i] = Math.round(255 * clamp(d))
}

export class Channels {
  readonly cuts = new Uint8Array(count)
  readonly surface = new Float32Array(count * 3)
  readonly arrival = new Float32Array(count).fill(Infinity)
  readonly fills = pools.map(() => Infinity)
  readonly history: Uint8Array[] = []
  private readonly queue = new Uint16Array(count)
  private readonly visited = new Uint8Array(count)
  private pending: Uint8Array | null = null
  private dirty = false
  spill = Infinity
  version = 0

  constructor(saved?: Uint8Array | null) {
    if (saved?.length === count) this.cuts.set(saved)
    this.solve(-1000)
  }

  get marked() {
    return this.cuts.some(Boolean)
  }

  get canUndo() {
    return this.history.length > 0
  }

  begin() {
    this.finish()
    this.pending = this.cuts.slice()
  }

  finish() {
    if (this.pending && this.dirty) {
      this.history.push(this.pending)
      if (this.history.length > 32) this.history.shift()
    }
    const changed = this.dirty
    this.pending = null
    this.dirty = false
    return changed
  }

  reset() {
    this.finish()
    if (!this.marked) return
    this.begin()
    this.cuts.fill(0)
    this.dirty = true
    this.finish()
    this.solve(-1000)
  }

  undo() {
    this.finish()
    const last = this.history.pop()
    if (!last) return
    this.cuts.set(last)
    this.solve(-1000)
  }

  wet(p: Point, now: number) {
    return edge(p.x, p.z) > 0 && this.arrival[index(p)] <= now
  }

  cut(a: Point, b: Point, now: number) {
    const x0 = Math.max(
      0,
      Math.floor((Math.min(a.x, b.x) + span * 0.5 - cutRadius) * density),
    )
    const x1 = Math.min(
      width - 1,
      Math.ceil((Math.max(a.x, b.x) + span * 0.5 + cutRadius) * density),
    )
    const z0 = Math.max(
      0,
      Math.floor((Math.min(a.z, b.z) + length * 0.5 - cutRadius) * density),
    )
    const z1 = Math.min(
      height - 1,
      Math.ceil((Math.max(a.z, b.z) + length * 0.5 + cutRadius) * density),
    )
    let changed = false
    for (let j = z0; j <= z1; j++) {
      for (let k = x0; k <= x1; k++) {
        const i = j * width + k
        if (!exposed[i] || fixed[i] === 255) continue
        const distance = segment(atX(i), atZ(i), a, b)
        const depth = Math.round(255 * clamp((cutRadius - distance) / 0.112))
        if (depth <= this.cuts[i] || depth <= fixed[i]) continue
        this.cuts[i] = depth
        changed = true
      }
    }
    if (changed) {
      this.dirty = true
      this.solve(now)
    }
    return changed
  }

  drift(to: Point, now: number) {
    let i = index(to)
    if (!this.wet(to, now)) return []
    const route: Point[] = []
    while (i !== source && route.length < count) {
      route.push({ x: atX(i), z: atZ(i) })
      const goal = this.surface[3 * i + 1]
      let best = -1,
        score = -1
      for (const d of directions) {
        const n = i + d
        if (this.arrival[n] > now || this.surface[3 * n + 1] >= goal) continue
        let weight = this.surface[n * 3] * 2
        for (const j of directions) weight += this.surface[3 * (n + j)] ?? 0
        weight -= 0.064 * Math.abs(atX(n) - spring.x)
        if (weight > score) {
          score = weight
          best = n
        }
      }
      if (best < 0) return []
      i = best
    }
    route.push(spring)
    return route.reverse()
  }

  private solve(now: number) {
    const { queue, visited, surface, arrival, cuts } = this
    visited.fill(0)
    for (let i = 0; i < count; i++)
      surface[3 * i] = Math.max(cuts[i], fixed[i]) / 255
    queue[0] = source
    visited[source] = 1
    arrival[source] = -1000
    surface[source * 3 + 1] = 0
    let head = 0,
      tail = 1
    // A new branch starts at the advancing wet edge. Connecting a dry river
    // carved in advance must never fill the entire river in a single frame.
    while (head < tail) {
      const i = queue[head++]
      const next = Math.max(now, arrival[i]) + 1 / speed
      for (const delta of directions) {
        const n = i + delta
        if (visited[n] || surface[3 * n] < beach) continue
        visited[n] = 1
        queue[tail++] = n
        surface[3 * n + 1] = surface[3 * i + 1] + 1 / density
        arrival[n] = Math.min(arrival[n], next)
      }
    }
    for (let i = 0; i < count; i++) {
      if (!visited[i]) arrival[i] = Infinity
      surface[3 * i + 2] = visited[i] ? arrival[i] : 1e8
    }
    for (let j = 0; j < pools.length; j++)
      this.fills[j] = arrival[index(pools[j])]
    this.spill = arrival[index(spout)]
    this.version++
  }
}
