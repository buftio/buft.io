import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BALL_RADIUS } from '../src/components/sperasoft/football.ts'
import { distance } from '../src/components/sperasoft/game.ts'
import { MAIN_TRACK } from '../src/components/sperasoft/types.ts'
import { railLines, supply } from '../src/components/sperasoft/track.ts'

function gap(p, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const span = dx * dx + dy * dy
  const t = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / span),
  )
  return distance(p, { x: a.x + t * dx, y: a.y + t * dy })
}

test('both tracks give rolling balls clearance at the bends and through the junction', () => {
  const bars = railLines.flatMap((line) =>
    line.slice(1).map((p, i) => [line[i], p]),
  )
  for (const path of [MAIN_TRACK, supply]) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      const n = Math.ceil(distance(a, b) * 10)
      for (let j = 0; j <= n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n,
          y = a.y + ((b.y - a.y) * j) / n
        const near = Math.min(
          ...bars.map(([start, end]) => gap({ x, y }, start, end)),
        )
        assert.ok(near >= BALL_RADIUS + 0.34, `blocked at ${x},${y}`)
        assert.ok(near < 2.8, `open at ${x},${y}`)
      }
    }
  }
})
