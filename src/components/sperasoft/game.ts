import type { Point } from './types.ts'

export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n))
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export function along(points: Point[], travelled: number): Point {
  let remaining = travelled
  for (let i = 1; i < points.length; i++) {
    const length = distance(points[i - 1], points[i])
    if (remaining <= length) {
      const t = length ? remaining / length : 1
      return {
        x: points[i - 1].x + (points[i].x - points[i - 1].x) * t,
        y: points[i - 1].y + (points[i].y - points[i - 1].y) * t,
      }
    }
    remaining -= length
  }
  return { ...points[points.length - 1] }
}
export const pathLength = (points: Point[]) =>
  points.slice(1).reduce((sum, point, i) => sum + distance(point, points[i]), 0)
