import { PASSER } from './types.ts'
import type { Point, SceneState } from './types.ts'
import {
  BLUE,
  RED,
  CENTRE,
  slide,
  strike,
  STEP,
  advance,
  rebound,
  type Ball,
} from './football.ts'

export const TO_WIN = 3
export function createMatch(get: () => SceneState) {
  let ball: Ball
  let target = BLUE
  let direction = { x: 0, y: 0 }
  let rival = RED
  let serveSide = -1
  let elapsed = 0,
    ticks = 0,
    wait = 0
  function serve() {
    const s = get()
    const total = s.score[0] + s.score[1]
    const handoff = s.outcome === 'setup' && s.football === PASSER
    const start = handoff ? PASSER : CENTRE
    ball = {
      ...start,
      vx: serveSide * (total % 2 ? -1 : 1) * (10 + total * 2),
      vy: handoff ? -39 : 30,
    }
    s.goalAge = 0
    s.goalAt = null
    s.football = start
    s.player = target = BLUE
    s.keeper = rival = RED
    s.reaction = 'neutral'
    s.trace = []
    s.outcome = 'playing'
    wait = handoff ? 0 : 0.45
    ticks = 0
  }
  function goal(team: 0 | 1) {
    const s = get()
    s.goalAt = { x: ball.x, y: ball.y }
    s.goalAge = 0
    s.score = [...s.score]
    s.score[team]++
    s.reaction = team === 0 ? 'cheer' : 'slump'
    s.outcome =
      s.score[team] === TO_WIN ? (team === 0 ? 'won' : 'lost') : 'goal'
    direction = { x: 0, y: 0 }
    s.trace = []
    wait = 1.15
  }
  function movePlayer() {
    const p = get().player
    if (direction.x || direction.y) {
      target = { x: p.x + direction.x * 2, y: p.y + direction.y * 2 }
      return slide(p, target, 59, true)
    }
    return slide(p, target, 92, true)
  }
  function step() {
    const s = get()
    if (s.paused) return
    if (s.goalAt && s.goalAge < 1.15) {
      s.goalAge = Math.min(1.15, s.goalAge + STEP)
      const t = s.reduced ? 1 : Math.min(1, s.goalAge / 0.125)
      const pull = 1 - (1 - t) ** 3
      const side = s.reaction === 'cheer' ? -1 : 1
      const recoil = s.reduced
        ? 0
        : Math.sin(s.goalAge * 25) * Math.max(0, 1 - s.goalAge / 0.42) ** 2
      s.football = {
        x: s.goalAt.x,
        y: s.goalAt.y + side * (pull * 1.76 + recoil * 0.73),
      }
    }
    if (s.outcome !== 'playing' && s.outcome !== 'goal') return
    wait -= STEP
    if (s.outcome === 'goal') {
      if (wait <= 0) serve()
      return
    }
    const blue = movePlayer()
    const red = slide(s.keeper, rival, 24, false)
    if (wait <= 0) {
      elapsed += STEP
      // Red commits to a line for a fraction of a second. A late bank can beat it.
      if (ticks++ % 21 === 0) {
        const chase = ball.y < 223 && (ball.vy < 0 || ball.y < 215)
        rival = chase
          ? {
              x:
                ball.x +
                ball.vx * 0.09 +
                (ball.x - 50) * 0.1 +
                Math.sin(elapsed * 4) * 1.8,
              y: ball.y - 4,
            }
          : { x: 50 + (ball.x - 50) * 0.36, y: 205 }
      }
      advance(ball)
      strike(ball, s.player, blue)
      strike(ball, s.keeper, red)
      const team = rebound(ball)
      s.football = { x: ball.x, y: ball.y }
      if (team !== null) goal(team)
      else if (!s.reduced && ticks % 3 === 0)
        s.trace = [...s.trace.slice(-5), s.football]
    }
    s.player = blue
    s.keeper = red
  }
  return {
    step,
    toggle() {
      const s = get()
      if (
        s.outcome === 'setup' ||
        s.outcome === 'won' ||
        s.outcome === 'lost'
      ) {
        s.paused = false
        s.score = [0, 0]
        serveSide *= -1
        elapsed = 0
        serve()
      } else s.paused = !s.paused
      direction = { x: 0, y: 0 }
      target = s.player
    },
    pause() {
      const s = get()
      if (s.outcome === 'playing' || s.outcome === 'goal') s.paused = true
    },
    move(point: Point) {
      direction = { x: 0, y: 0 }
      target = point
    },
    steer(axis: Point) {
      direction = axis
      target = get().player
    },
    forceGoal: goal,
  }
}
