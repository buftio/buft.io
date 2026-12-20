import { MathUtils, type Vector3 } from 'three'
import type { Run } from '../../run'
import { has, number } from '../../story/types'
import { trajectory, trials } from '../../story/pitch'
import { ease, mix } from '../craft'

export const strike = 2.6
export const launch = 0.38
export const hinge = -6.72

export function sinceBell(run: Run) {
  if (run.view.beat === 'kick') return run.beatTime - strike
  return has(run.view.save, 'bell') ? 2.6 : -strike
}

function bounce(y: number, t: number) {
  let speed = 1.21
  while (speed > 0.08) {
    const down = Math.sqrt(speed ** 2 + 19.6 * (y - 0.25))
    const contact = (speed + down) / 9.8
    if (t <= contact) return y + t * (speed - 4.9 * t)
    t -= contact
    y = 0.25
    speed = down * 0.53
  }
  return 0.25
}

function flight(angle: number, speed: number) {
  const { range } = trials[1]
  const { y } = trajectory(angle, speed, 1)
  const height = y(range)
  const contact = hinge + 0.24 + mix(0.68, 0.36, ease(height, 2.19, 3.35))
  return (time: number) => {
    const d = range * MathUtils.clamp(1 + time / (strike - launch), 0, 1)
    const age = Math.max(0, time)
    const roll = age * (1 - age * 0.19)
    return {
      x: 2.88 * roll,
      y: age > 0 ? bounce(height, age) : y(d) + 0.06 * (1 - ease(d)),
      z: 5.5 - d + (contact + 6) * ease(d, 8, range) + 4.45 * roll,
      spin: -d * 3.49 + 12 * roll,
    }
  }
}

const paths = new WeakMap<Run['view']['save'], ReturnType<typeof flight>>()
export function kickPath(run: Run) {
  const { save } = run.view
  let path = paths.get(save)
  if (!path) {
    path = flight(number(save, 'tilt', 50), number(save, 'power', 12))
    paths.set(save, path)
  }
  return path
}

export function pitchShot(
  eye: Vector3,
  target: Vector3,
  run: Run,
  aspect: number,
) {
  const path = kickPath(run)
  const t = sinceBell(run)
  const small = aspect < 1
  const wide = Math.max(
    41,
    (2 * Math.atan(9.8 / (16.8 * aspect)) * 180) / Math.PI,
  )
  if (run.view.settings.reduced) {
    eye.set(1, 8, 16)
    target.set(0, 2.1, 0)
    return wide
  }
  if (t < -0.17) {
    const { y, z } = path(t)
    const lift = ease(run.beatTime, 0.33, 1.58)
    eye.set(
      0.41 + lift * 1.61 + 0.12 * (1 - ease(run.beatTime, 0, 0.41)),
      y - 0.094 + 0.32 * lift,
      z + 1.34 - 0.68 * lift,
    )
    target.set(0, y + 0.04, z - 0.19)
    return small ? 57 : 35
  }
  const y = path(0).y
  const approach = path(Math.min(t, 0))
  const rise = ease(t, 0.18, 1.77)
  const pull = ease(t, 0.47, 1.86)
  const hit = Math.exp(-Math.abs(t) * 10)
  eye.set(
    1.92 +
      2.52 * Math.sin(rise * Math.PI) -
      rise * 2.83 -
      0.71 * ease(t, 1.35, 2.83),
    y +
      0.08 +
      (11.12 - y) * rise +
      2.34 * ease(t, 0.19, 0.59) * (1 - rise) +
      0.046 * hit * Math.sin(t * 88),
    -5.82 - 12.89 * pull,
  )
  target.set(
    0,
    mix(approach.y + Math.min(0.11, 2.78 - y), 2.83, rise),
    mix(approach.z - 0.23, -7.19, ease(t, 0, 0.24)) +
      8.46 * ease(t, 0.33, 1.82),
  )
  return mix(small ? 78 : 44, wide, ease(t, 0.19, 1.44))
}
