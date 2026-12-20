import type { Chapter, Point, Spot } from './story/types.ts'

export const stepLength = 1.03
const length = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const reach = (s: Spot) => s.radius + 1.04

export function terrain(chapter: Chapter) {
  const [w, h] = chapter.bounds
  const obstacles = chapter.spots
    .filter((s) => s.radius > 0.08)
    .map((s) => [...s.at, s.radius])
  const all = [...obstacles, ...(chapter.blocks ?? [])]
  const round = chapter.site === 'lake'
  function free([x, z]: Point) {
    if (
      Math.abs(x) > w ||
      Math.abs(z) > h ||
      (round && (x / w) ** 2 + (z / h) ** 2 > 1)
    )
      return false
    if (
      chapter.walls?.some(
        ([x0, z0, x1, z1]) =>
          x > x0 - 0.24 && x < x1 + 0.24 && z > z0 - 0.24 && z < z1 + 0.24,
      )
    )
      return false
    return all.every(
      ([cx, cz, r]) => (x - cx) ** 2 + (z - cz) ** 2 > (r + 0.22) ** 2,
    )
  }
  function clear(start: Point, end: Point) {
    const steps = Math.ceil(length(start, end) * 5)
    for (let i = 1; i <= steps; i++)
      if (
        !free([
          start[0] + ((end[0] - start[0]) * i) / steps,
          start[1] + ((end[1] - start[1]) * i) / steps,
        ])
      )
        return false
    return true
  }
  function path(start: Point, end: Point, range = 0): Point[] {
    if (length(start, end) <= range) return []
    if (!range && clear(start, end)) return [end]
    type Node = { at: Point; distance: number; priority: number; parent?: Node }
    const root: Node = { at: start, distance: 0, priority: 0 }
    let best = root
    const queue = [root]
    const visited = new Map<string, number>()
    const directions = [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]
    while (queue.length) {
      let n = 0
      for (let i = 1; i < queue.length; i++)
        if (queue[i].priority < queue[n].priority) n = i
      const cur = queue[n]
      queue[n] = queue[queue.length - 1]
      queue.pop()
      const d = length(cur.at, end)
      if (d < length(best.at, end)) best = cur
      if (d <= Math.max(range, 0.31)) break
      for (const [dx, dz] of directions) {
        const at: Point = [cur.at[0] + dx * 0.4, cur.at[1] + dz * 0.4]
        const key = Math.round(at[0] * 100) + ',' + Math.round(at[1] * 100)
        const distance = cur.distance + Math.hypot(dx, dz) * 0.4
        if ((visited.get(key) ?? Infinity) < distance + 0.00001 || !free(at))
          continue
        visited.set(key, distance)
        queue.push({
          at,
          distance,
          priority: distance + length(at, end) * 1.12,
          parent: cur,
        })
      }
    }
    const points: Point[] = []
    while (best.parent) {
      points.unshift(best.at)
      let parent = best.parent
      while (parent.parent && clear(parent.parent.at, best.at))
        parent = parent.parent
      best = parent
    }
    return points
  }
  return { path, free, clear }
}

export class Walker {
  at: Point = [0, 0]
  yaw = 0
  face = Math.PI
  distance = 13
  pitch = 0.56
  stride = 0
  walking = false
  keys = new Set<string>()
  route: Point[] = []
  near?: Spot
  toward?: Spot
  ground: ReturnType<typeof terrain>
  constructor(chapter: Chapter) {
    this.ground = terrain(chapter)
    this.enter(chapter, chapter.start)
  }
  enter(c: Chapter, pos: Point) {
    this.stop()
    this.ground = terrain(c)
    this.at = this.ground.free(pos) ? pos : c.start
    this.yaw = c.yaw ?? -0.33
    this.pitch = c.pitch ?? 0.59
    this.face = this.yaw + Math.PI * 0.78
    this.distance = c.distance ?? 14
    this.near = undefined
  }
  follow(count: number) {
    const positions: Point[] = []
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1
      const row = 1 + Math.floor(i / 2) * 0.91
      const bearing =
        (this.walking
          ? this.face + Math.PI
          : this.yaw + 0.44 * Math.sin(this.face)) +
        side * Math.atan2(0.78, row)
      let best: Point = this.at
      let cost = Infinity
      const radii = [Math.hypot(row, 0.78), 1.09, 1.82, 2.53]
      for (let k = 0; k < radii.length && cost > 0; k++) {
        for (let j = 0; j < 16; j++) {
          const turn = (Math.ceil(j / 2) * Math.PI) / 8
          const penalty = turn + k * 0.69
          if (penalty >= cost) break
          const a = bearing + turn * side * (j % 2 ? 1 : -1)
          const p: Point = [
            this.at[0] + radii[k] * Math.sin(a),
            this.at[1] + radii[k] * Math.cos(a),
          ]
          if (
            positions.some((o) => length(o, p) < 0.696) ||
            !this.ground.free(p) ||
            !this.ground.clear(this.at, p)
          )
            continue
          best = p
          cost = penalty
        }
      }
      positions.push(best)
    }
    return positions
  }
  stop() {
    this.walking = false
    this.keys.clear()
    this.toward = undefined
    this.route = []
  }
  go(point: Point, spot?: Spot) {
    this.stop()
    this.toward = spot
    this.route = this.ground.path(this.at, point, spot ? reach(spot) - 0.13 : 0)
  }
  turn(dx: number, dy = 0) {
    this.yaw += dx
    this.pitch = Math.min(1.19, Math.max(0.31, this.pitch + dy))
  }
  zoom(amount: number) {
    this.distance = Math.max(6, Math.min(24, this.distance * Math.exp(amount)))
  }
  step(dt: number, chapter: Chapter, fast: boolean) {
    const key = (a: string, b: string) =>
      Number(this.keys.has(a) || this.keys.has(b))
    const side = key('d', 'arrowright') - key('a', 'arrowleft')
    const ahead = key('w', 'arrowup') - key('s', 'arrowdown')
    this.turn((key('e', 'e') - key('q', 'q')) * dt * 1.65)
    let dx = 0,
      dz = 0
    const speed = (fast ? 4.8 : 3.7) * (this.keys.has('shift') ? 1.5 : 1)
    if (side || ahead) {
      this.toward = undefined
      this.route = []
      const n = Math.hypot(side, ahead)
      dx =
        ((side * Math.cos(this.yaw) - ahead * Math.sin(this.yaw)) *
          speed *
          dt) /
        n
      dz =
        ((-side * Math.sin(this.yaw) - ahead * Math.cos(this.yaw)) *
          speed *
          dt) /
        n
      const [x, z] = this.at
      if (!this.ground.free([x + dx, z + dz])) {
        if (this.ground.free([x + dx, z])) dz = 0
        else if (this.ground.free([x, z + dz])) dx = 0
        else dx = dz = 0
      }
    } else if (this.route.length) {
      const next = this.route[0]
      const amount = Math.min(
        1,
        (dt * speed) / Math.max(0.0001, length(next, this.at)),
      )
      dx = (next[0] - this.at[0]) * amount
      dz = (next[1] - this.at[1]) * amount
      if (amount === 1) this.route.shift()
    }
    this.walking = !!(dx || dz)
    if (this.walking) {
      this.at = [this.at[0] + dx, this.at[1] + dz]
      this.stride += (Math.hypot(dx, dz) * Math.PI) / stepLength
      this.face = Math.atan2(dx, dz)
    }
    this.near = chapter.spots
      .filter((o) => !o.hidden && length(this.at, o.at) <= reach(o) + 0.32)
      .sort(
        (a, b) =>
          length(a.at, this.at) - a.radius - (length(b.at, this.at) - b.radius),
      )[0]
    if (!this.route.length && this.toward) {
      const goal = this.toward
      this.toward = undefined
      if (length(goal.at, this.at) <= reach(goal) + 0.18) {
        this.face = Math.atan2(goal.at[0] - this.at[0], goal.at[1] - this.at[1])
        return goal
      }
    }
  }
}
