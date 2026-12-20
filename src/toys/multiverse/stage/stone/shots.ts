import { useRef } from 'react'
import type { Vector3 } from 'three'
import type { Run } from '../../run'
import { has } from '../../story/types'
import { ease, mix } from '../craft'

export const lotus = [-8.57, -7.14]

export function useStoneShot(run: Run) {
  const last = useRef({ id: '', start: 0, yaw: 0, pitch: 0, distance: 0 })
  return (eye: Vector3, aim: Vector3, aspect: number) => {
    const { mode, shot, settings, panel, save, selected, note, beat } = run.view
    const small = aspect < 1
    const camera = last.current
    if (save.chapter !== 0 || settings.reduced || beat) {
      camera.id = ''
      return
    }
    if (mode === 'intro' && shot === 1) {
      const k = ease(run.since, 6.8, 17.9)
      const crane = ease(k, 0.04, 0.96)
      const pan = -1.38 * Math.sin(Math.PI * k)
      eye.set(
        pan,
        mix(-0.24, 2.47, crane),
        small ? 10 + k * 16.58 : 7.2 + 6.86 * k,
      )
      aim.set(
        pan * 0.26,
        mix(0.11, 0.79, k) + 0.86 * Math.sin(k * Math.PI),
        3.3 * (1 - k),
      )
      return small ? 68 : 39 + (1 - k) * 3
    }
    if (mode === 'intro' && shot === 4) {
      eye.set(0.59, 3.62, small ? 24.72 : 14.81)
      aim.set(0.09, 0.26, 0.36)
      return small ? 73 : 41
    }
    const hero = run.hero
    if (mode !== 'play') {
      camera.id = ''
      return
    }
    if (panel === 'inspect' && selected) {
      camera.id = selected.id
      camera.yaw = hero.yaw
      camera.pitch = hero.pitch
      camera.distance = hero.distance
      camera.start = run.t
    } else if (
      panel ||
      !note ||
      run.t - camera.start >
        (camera.id === 'fire' && has(save, 'wick')
          ? 2.57
          : camera.id === 'water'
            ? 1.23
            : 0.72) ||
      hero.walking ||
      hero.toward ||
      hero.yaw !== camera.yaw ||
      hero.pitch !== camera.pitch ||
      hero.distance !== camera.distance
    ) {
      camera.id = ''
      return
    }
    const [x, z] = hero.at
    switch (camera.id) {
      case 'water':
        if (has(save, 'joined')) {
          aim.set(-6.07, -0.57, 0.46)
          eye.set(-7.9, 3.85, small ? 6.36 : 4.71)
          return small ? 68 : 42
        }
        eye.set(lotus[0] + 0.81, 0.76, lotus[1] + (small ? 5.23 : 4.27))
        aim.set(lotus[0], -0.38, lotus[1])
        return small ? 56 : 38
      case 'fire': {
        const approach = Math.atan2(x + 0.85, z - 0.05)
        const a = approach + (Math.cos(approach - 1.33) < -0.81 ? 1.33 : -1.33)
        aim.set(mix(-0.85, x, 0.44), small ? 0.46 : 0.69, mix(0.05, z, 0.44))
        const reach = small ? 5.74 : 4.87
        eye.set(aim.x + reach * Math.sin(a), 1.84, aim.z + reach * Math.cos(a))
        const pan = has(save, 'wick')
          ? ease(run.t - camera.start, 0.47, 1.38)
          : 0
        eye.set(
          mix(eye.x, 6.04, pan),
          mix(eye.y, 3.24, pan),
          mix(eye.z, 7.96, pan),
        )
        aim.set(
          mix(aim.x, 7.35, pan),
          mix(aim.y, 0.51, pan),
          mix(aim.z, 1.42, pan),
        )
        return small ? 53 : 38
      }
      case 'stone':
        aim.set(-0.9, 0.47, -1.65)
        eye.set(x > -0.9 ? -2.44 : 0.64, 1.32, 0.37)
        return small ? 70 : 36
      case 'lantern':
        aim.set(3.42, 1.27, -1.14)
        eye.set(5.49, 1.87, 1.58)
        return small ? 52 : 36
      case 'moon':
        aim.set(6.84, 0.049, 1.32)
        eye.set(5.66, 2.18, small ? 6.84 : 5.24)
        return small ? 64 : 37
    }
  }
}
