import type * as T from 'three'
import type { Run } from '../run'
import { ease } from './craft'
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
    const p = settings.reduced ? 1 : ease(run.beatTime, 0.2, 8.86),
      a = -1.61 + p * 1.91
    const x = 7.26 * Math.cos(a),
      z = 5.85 * Math.sin(a)
    const lead = a + 0.64 - 0.23 * p
    const distance = small ? 6.97 : 5.79
    eye.set(
      x + Math.cos(lead) * distance,
      1.52 + 3.51 * p,
      z + Math.sin(lead) * distance,
    )
    target.set(x * (0.97 - 0.23 * p), 0.83 - 0.21 * p, z * (0.95 - 0.2 * p))
    return small ? 58 : 40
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
        eye.set(1.032, 0.971 + 1.24 * k(12, 17), 2.059)
        target.set(0.026, 2.039, 0.288)
        break
      default:
        eye.set(
          -0.71 + 0.71 * k(17, 24),
          1.52 + k(17, 24) * 0.37,
          (small ? 9.13 : 6.81) - 1.81 * k(17, 24),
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
      eye.set(-0.428 + 1.621 * q, 3.722 + 1.41 * q, small ? 14.69 : 10.87)
      target.set(-0.318, 1.251, -0.14)
      return small ? 64 : 39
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
      const q = k(24.6, 35.3)
      eye.set(
        1.72 - 1.72 * q,
        1.51 + 3.09 * q,
        (small ? -37.76 : -21.94) - 0.75 * q,
      )
      target.set(0, 0.41 - q * 0.69, -6.93)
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
