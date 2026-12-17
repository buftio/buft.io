import { CHANNEL, JUNCTION, MAIN_TRACK, type Point } from './types.ts'

export const supply = [{ x: CHANNEL[0].x, y: 50.7 }, ...CHANNEL.slice(0, 3)]
const half = 1.9

const direction = (a: Point, b: Point) => ({ x: b.x - a.x, y: b.y - a.y })
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x

function normal(a: Point, b: Point) {
  const { x, y } = direction(a, b)
  const len = Math.hypot(x, y)
  return { x: y / len, y: -x / len }
}

function offset(points: Point[], side: number) {
  const normals = points.slice(1).map((p, i) => normal(points[i], p))
  return points.map(({ x, y }, i) => {
    const a = normals[i - 1] ?? normals[i]
    const b = normals[i] ?? a
    const run = (side * half) / (1 + a.x * b.x + a.y * b.y)
    return { x: x + (a.x + b.x) * run, y: y + (a.y + b.y) * run }
  })
}

// Cut a gap between the two rails where the reserve balls join the chute.
function join(branch: Point[], a: Point, b: Point) {
  const top = branch[branch.length - 2]
  const path = direction(top, branch[branch.length - 1])
  const rail = direction(a, b)
  const t = cross(direction(top, a), rail) / cross(path, rail)
  const end = { x: top.x + t * path.x, y: top.y + t * path.y }
  branch[branch.length - 1] = end
  return end
}

function edges() {
  const right = offset(MAIN_TRACK, 1)
  const fork = MAIN_TRACK.indexOf(JUNCTION)
  const upper = offset(supply, -1)
  const lower = offset(supply, 1)
  const before = join(upper, right[fork - 1], right[fork])
  const after = join(lower, right[fork], right[fork + 1])
  return [
    offset(MAIN_TRACK, -1),
    [...right.slice(0, fork), before],
    [after, ...right.slice(fork + 1)],
    upper,
    lower,
  ]
}

export const railLines = edges()
