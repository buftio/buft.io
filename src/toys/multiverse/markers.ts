import type { Point } from './story/types.ts'

export function projectMarker(
  width: number,
  height: number,
  dx: number,
  dy: number,
  behind: boolean,
  reserved: Point[],
) {
  const halfWidth = width * 0.5,
    halfHeight = height * 0.5
  const compact = width <= 800 || height <= 560
  const top = Math.min(
    height * 0.39,
    compact ? 152 : Math.max(139, Math.min(198, width * 0.068 + 74)),
  )
  const bottom = height - Math.min(height * 0.33, compact ? 96 : 122)
  const scale = Math.max(
    Math.abs(dx) / (halfWidth - 34),
    Math.abs(dy) / (dy < 0 ? halfHeight - top : bottom - halfHeight),
    0.0001,
  )
  const off = behind || scale > 1
  const left = halfWidth + (off ? dx / scale : dx),
    pos = halfHeight + (off ? dy / scale : dy)
  const pin = (x: number, y: number) => ({
    x,
    y,
    off,
    below: y < top + 53 && y + 56 < bottom,
  })
  if (!reserved.length) return pin(left, pos)
  const valid = (x: number, y: number) =>
    x >= 26 &&
    x <= width - 26 &&
    y >= top - 0.01 &&
    y <= bottom + 0.01 &&
    reserved.every(([a, b]) => Math.abs(a - x) >= 151 || Math.abs(b - y) >= 89)
  if (valid(left, pos)) return pin(left, pos)
  for (const d of [94, -94, 188, -188]) {
    if (valid(left, pos + d)) return pin(left, pos + d)
  }
  for (const d of [162, -162, 324, -324]) {
    if (valid(left + d, pos)) return pin(left + d, pos)
  }
  return pin(left, pos)
}
