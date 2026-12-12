import type { Point } from './types.ts'
import { clamp } from './game.ts'

export const STEP = 1 / 120
export const BALL_RADIUS = 1.4
export const BOOT = 3.65
export const GOAL_HALF = 9
export const FIELD = { left: 22.6, right: 77.4, top: 196, bottom: 247 }
export const CENTRE = { x: 50, y: 221.5 }
export const BLUE = { x: 50, y: 240 }
export const RED = { x: 50, y: 203 }
export type Ball = Point & { vx: number; vy: number }
const contact = BOOT + BALL_RADIUS

export function slide(
  from: Point,
  target: Point,
  speed: number,
  blue: boolean,
) {
  const dx =
    clamp(target.x, FIELD.left + contact, FIELD.right - contact) - from.x
  const dy =
    (blue ? clamp(target.y, 225.2, 240) : clamp(target.y, 203, 217.8)) - from.y
  const fraction = Math.min(1, (speed * STEP) / (Math.hypot(dx, dy) || 1))
  return { x: from.x + dx * fraction, y: from.y + dy * fraction }
}

export function strike(ball: Ball, before: Point, after: Point) {
  const dx = ball.x - after.x,
    dy = ball.y - after.y
  const distance = Math.hypot(dx, dy)
  if (distance >= contact) return
  const nx = distance ? dx / distance : 0
  const ny = distance ? dy / distance : after.y > CENTRE.y ? -1 : 1
  ball.x = after.x + nx * contact
  ball.y = after.y + ny * contact
  const vx = (after.x - before.x) / STEP,
    vy = (after.y - before.y) / STEP
  const approach = (ball.vx - vx) * nx + (ball.vy - vy) * ny
  if (approach >= 0) return
  // Reflect in the moving player's frame, with a little grip on glancing hits.
  const push = vx * nx + vy * ny
  ball.vx += (-1.88 * approach - 0.7 * push) * nx + 0.14 * vx
  ball.vy += (-1.88 * approach - 0.7 * push) * ny + 0.14 * vy
  const speed = Math.hypot(ball.vx, ball.vy) || 1
  const scale = clamp(speed, 35, 83) / speed
  ball.vx *= scale
  ball.vy *= scale
}

export function rebound(ball: Ball): 0 | 1 | null {
  const { left, right, top, bottom } = FIELD
  if (ball.x < left || ball.x > right) {
    ball.vx = (ball.x < left ? 1 : -1) * Math.abs(ball.vx)
    ball.x = clamp(ball.x, left, right)
  }
  if (ball.y < top || ball.y > bottom) {
    if (Math.abs(ball.x - CENTRE.x) < GOAL_HALF - BALL_RADIUS)
      return ball.y < top ? 0 : 1
    ball.vy = (ball.y < top ? 1 : -1) * Math.abs(ball.vy)
    ball.y = clamp(ball.y, top, bottom)
  }
  return null
}

export function advance(ball: Ball) {
  const speed = Math.hypot(ball.vx, ball.vy)
  if (speed > 33) {
    ball.vx *= 1 - STEP * 0.18
    ball.vy *= 1 - STEP * 0.18
  }
  // Graze the boards and the ball gradually curls back into play.
  if (Math.abs(ball.vy) < 13) ball.vy += (ball.vy < 0 ? -1 : 1) * STEP * 26
  ball.x += STEP * ball.vx
  ball.y += STEP * ball.vy
}
