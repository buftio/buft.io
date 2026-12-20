import type { Vector3 } from 'three'
import type { Run } from '../../run'
import { ease, mix } from '../craft'

export function flight(at: Vector3, t: number) {
  const k = ease(t, 2.1, 5.52)
  return at.set(
    5.45 + 1.72 * k,
    0.94 + 2.97 * k + 0.39 * Math.sin(Math.PI * k),
    4.74 - 2.94 * k,
  )
}

export function redstartShot(
  eye: Vector3,
  target: Vector3,
  time: number,
  small: boolean,
) {
  const k = ease(time, 1.25, 5.5)
  flight(target, time)
  eye.set(
    target.x - 0.08 + 0.41 * k,
    target.y + 0.32 - k,
    target.z + (small ? 2.42 : 1.94) + 0.68 * k,
  )
  target.x += small ? 0.03 : 0.19
  target.y += 0.26
  return small ? 47 : 34
}

export function watchShot(
  eye: Vector3,
  target: Vector3,
  run: Run,
  aspect: number,
) {
  const { mode, time } = run.watch
  const small = aspect < 1
  if (mode === 'ready' || mode === 'safe' || mode === 'lost') {
    const dawn = mode === 'safe'
    const shift = small ? 0 : 1.85
    const distance = 5.61 * Math.max(1, 1.76 / aspect)
    target.set(-shift, small ? -0.48 : 1.24, 2.32)
    eye.set(
      target.x + (dawn ? -1.36 : 1.34),
      small ? 4.58 : 3.16,
      small ? 9.26 : target.z + distance,
    )
    return small ? 60 : 44
  }
  const pull = run.view.settings.reduced ? 1 : ease(time, 0, 1.05)
  if (small) {
    const depth = Math.max(0, 4.62 / aspect - 5.5)
    eye.set(0, 7.9 + depth * 0.54, 9.4 + depth)
    target.set(0, 0.22, -1.86)
    return 52
  }
  eye.set(0, mix(3.8, 6.4, pull), mix(7.38, 8.7, pull))
  target.set(0, 0.24, -0.45)
  return 46
}
