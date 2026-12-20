import type * as T from 'three'
import type { Run } from '../run'
import { returning } from './lake/lights'
import { voyage, mast } from './lake/voyage'
import { ease, mix } from './craft'
export function finalCamera(
  run: Run,
  small: boolean,
  eye: T.Vector3,
  target: T.Vector3,
) {
  const { shot, settings, save, beat } = run.view
  const k = (a: number, b: number) =>
    settings.reduced ? 0.58 : ease(run.since, a, b)
  if (beat === 'return') {
    const { x, z, yaw, k } = voyage(run)
    const reveal = settings.reduced ? 1 : ease(run.beatTime, 0.34, 4.2)
    const harbour = ease(k, 0.51, 1)
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    const across = 0.86 * mast * (1 - reveal)
    const away = mix(0.19, 0, reveal)
    target.set(
      x + cos * across - sin * away,
      mix(1.84, 1.06, reveal) - 0.13 * harbour,
      z - sin * across - cos * away,
    )
    const distance =
      mix(small ? 1.57 : 1.08, small ? 8.87 : 6.35, reveal) + harbour * 1.63
    const lead = yaw - reveal * (0.24 + 0.39 * harbour)
    eye.set(
      target.x - Math.sin(lead) * distance,
      1.84 - reveal * 0.71 + 2.6 * harbour,
      target.z - Math.cos(lead) * distance,
    )
    target.x -= harbour * (small ? 0.97 : 1.48)
    return small ? 55 : 33 + reveal * 6
  }
  if (save.ending === 'wall') {
    switch (shot) {
      case 0:
        eye.set(-2.129 + 2.26 * k(0, 6), 1.67, small ? 6.2 : 4.88)
        target.set(-0.85, 1.042, 0.05)
        break
      case 1:
        eye.set(0.31, 1.67 - 0.88 * k(6, 11), 5.794)
        target.set(0.13, 0.36, -0.43)
        break
      case 2:
        eye.set(1.032, 1.05 + 1.04 * k(12, 17), small ? 3.52 : 2.12)
        target.set(0.026, 2.039, 0.288)
        break
      default:
        eye.set(
          -0.71 + 0.71 * k(17, 24),
          1.52 + k(17, 24) * 0.37,
          (small ? 11.46 : 7.35) - 1.81 * k(17, 24),
        )
        target.set(0, 1.91, 1.27)
    }
    return small ? 54 : 38
  }
  switch (shot) {
    case 0: {
      const q = k(0, 6)
      eye.set(-2 + 3.71 * q, 1.27 + 0.869 * q, 6.46)
      target.set(-0.642, 0.923, 0.132)
      return small ? 59 : 39
    }
    case 1: {
      const q = k(5.7, 12.6)
      eye.set(
        -0.428 + 1.621 * q,
        (small ? 6.6 : 3.722) + 1.41 * q,
        small ? 12.8 : 10.87,
      )
      target.set(small ? 0 : -0.318, 1.251, -0.14)
      return small ? 84 : 39
    }
    case 2: {
      const q = k(12.6, 19.3)
      eye.set(5.441 + 0.21 * q, 1.41 - 0.86 * q, 5.99 + 3.1 * q)
      target.set(0.926 + 2.5 * q, 1.029 - 0.62 * q, 0.55 + 4.636 * q)
      return small ? 56 : 37
    }
    case 3: {
      const q = k(19.3, 24.56)
      eye.set(4.67, 1.45 + 3.76 * q, 8.199 - 0.411 * q)
      target.set(3.422, -0.41, 5.371)
      return small ? 57 : 42
    }
    case 4: {
      const first = returning[save.doors.indexOf(true)]
      const q = settings.reduced ? 1 : ease(run.since, 24.66, 33.68)
      const lead = 1 - (1 - q) ** 2
      const x = first[0] * (1 - lead)
      const z = mix(first[1], -9.1, lead)
      eye.set(
        x - 1.06 * (1 - q),
        0.34 + (small ? 6.4 : 3.26) * q,
        z - mix(4.98, small ? 34.8 : 16.8, q),
      )
      target.set(x, 0.12 + 0.2 * q, z)
      return small ? 66 : 41
    }
    case 5: {
      const q = k(35.3, 40.8)
      eye.set(-2.377 + q * 1.41, 0.461 + 0.756 * q, 9.217)
      target.set(-1.421, 0.331, 5.93 - 2.48 * q)
      return small ? 61 : 43
    }
    case 6: {
      const q = k(40.8, 46.5)
      eye.set(-5.116 + 3.124 * q, 2.717 + 0.41 * q, 5.662)
      target.set(-1.803, 0.517, 1.42)
      return small ? 54 : 39
    }
    default: {
      const q = k(46.5, 53)
      eye.set(
        0.116 + 0.89 * q,
        0.914 - 0.391 * q,
        (small ? 6.19 : 5.35) - 0.722 * q,
      )
      target.set(1.128 - 0.31 * q, 0.432, 1.111)
      return small ? 56 : 34
    }
  }
}
