import { Group } from 'three'
import { silkmoth } from '../wharf/moth'
import { gold, ink, ivory, type Finish } from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

export function lanternMoth(finish: Finish): Actor {
  const body = new Group()
  const { root, fold } = silkmoth(finish)
  body.add(root)
  const path = (u: number) => {
    const flutter = Math.sin(Math.PI * u)
    return [
      0.66 * Math.sin(2 * Math.PI * (u - 0.06)) * flutter,
      -0.36 * Math.sin(Math.PI * 3 * u + 0.57) * flutter,
    ] as const
  }
  const dust = Array.from({ length: 11 }, (_, i) =>
    sculpt(
      finish,
      (m) => {
        const hue = i % 3 ? '#fff3ab' : '#88f5d9'
        m.oval(hue, [0, 0, 0], [0.024, 0.033, 0.021], undefined, 2)
        m.glow([0, 0, 0.018], 0.231, hue)
      },
      body,
    ),
  )
  return {
    body,
    apex: [0.504, 0.35],
    size: 1.017,
    pose(t, time) {
      const [x, y] = path(t)
      const beat = time * 32
      const intensity = pulse(t, 0.001, 0.29, 0.97)
      root.position.set(x, y + 0.07 * Math.sin(beat * 0.5) * intensity, 0)
      root.rotation.set(
        -0.126 + 0.28 * Math.sin(t * 6),
        0.43 * Math.sin(t * 10),
        0.43 * Math.cos(8 * t) - 0.62,
      )
      fold(
        0.55 + 0.572 * Math.sin(beat) * intensity,
        0.46 + 0.573 * Math.sin(beat - 0.76) * intensity,
      )
      dust.forEach((mote, i) => {
        const gap = 0.084 + 0.0101 * i
        const [x, y] = path(Math.max(0, t - gap))
        mote.position.set(
          x + 0.31 * Math.sin(3 * i),
          y - 0.058 * i + 0.14 * Math.cos(13 * time + i),
          -0.22,
        )
        mote.scale.setScalar(
          intensity * (0.63 + 0.354 * Math.sin(beat * 0.45 + i)),
        )
      })
    },
  }
}

const pink = '#ffadc0',
  cheek = '#ed788f',
  dark = '#9d4466'

export function piglet(finish: Finish): Actor {
  const body = new Group()
  const pig = sculpt(
    finish,
    (m) => {
      m.oval(pink, [0.04, 0, 0], [0.48, 0.349, 0.418])
      m.oval('#ffd0ce', [0, -0.12, 0.058], [0.41, 0.27, 0.39])
      m.ring(cheek, [0.53, 0.11, -0.064], 0.108, [-0.168, 0.44, 0.28], true)
    },
    body,
  )
  const head = sculpt(
    finish,
    (m) => {
      m.oval(pink, [0, 0, 0], [0.453, 0.415, 0.41])
      for (const s of [-1, 1]) {
        m.oval(
          pink,
          [s * 0.224, 0.34, 0],
          [0.115, 0.213, 0.098],
          [0, 0, -s * 0.372],
        )
        m.oval(
          cheek,
          [s * 0.224, 0.36, 0.04],
          [0.076, 0.142, 0.079],
          [0, 0, -s * 0.372],
        )
        m.oval(ivory, [s * 0.192, 0.087, 0.337], [0.076, 0.089, 0.068])
        m.oval(ink, [s * 0.19, 0.094, 0.378], [0.052, 0.063, 0.051])
        m.oval(
          ivory,
          [s * 0.19 - 0.012, 0.117, 0.423],
          [0.014, 0.014, 0.012],
          undefined,
          2,
        )
        m.oval(
          cheek,
          [s * 0.314, -0.058, 0.27],
          [0.08, 0.041, 0.031],
          [0, s * 0.75, 0],
        )
      }
      m.oval(cheek, [0, -0.084, 0.387], [0.219, 0.151, 0.126])
      m.oval('#ffc2b0', [0, -0.084, 0.441], [0.204, 0.134, 0.102])
      for (const s of [-1, 1])
        m.oval(dark, [0.079 * s, -0.061, 0.536], [0.03, 0.045, 0.014])
    },
    pig,
  )
  const feet = Array.from({ length: 4 }, (_, i) =>
    sculpt(
      finish,
      (m) => {
        m.oval(pink, [0, -0.091, 0], [0.101, 0.176, 0.109])
        m.box(
          dark,
          [0, -0.223, 0.013],
          [0.165, 0.097, 0.197],
          undefined,
          0.051,
          2,
        )
      },
      pig,
      [i % 2 ? 0.23 : -0.23, -0.196, i < 2 ? 0.212 : -0.221],
    ),
  )
  const atoms = sculpt(
    finish,
    (m) => {
      const p: [number, number, number] = [0, 0, 0]
      for (const s of [-1, 1]) {
        const v: [number, number, number] = [0.195 * s, 0.174, -s * 0.057]
        m.rod(gold, p, v, 0.036, 0.68)
        m.oval(
          s === -1 ? '#4fc3d6' : ivory,
          v,
          [0.106, 0.106, 0.106],
          undefined,
          0.36,
        )
      }
      m.oval('#f5a947', p, [0.149, 0.149, 0.149], undefined, 0.35)
      m.glow([0, 0.06, 0.1], 0.67, '#ffca60')
    },
    body,
  )
  return {
    body,
    start: 0.157,
    apex: [0.62, 0.467],
    size: 1.25,
    end: 0.198,
    pose(t, time) {
      const hop = Math.sin(Math.PI * ease(t, 0.175, 0.798))
      const nose = pulse(t, 0.21, 0.41, 0.59)
      const step = Math.sin(31 * time)
      pig.position.set(
        0.235 * hop,
        0.204 * hop -
          0.15 +
          0.075 * Math.abs(step) +
          0.45 * ease(t, 0.675, 0.89),
        0,
      )
      pig.rotation.set(
        0.085,
        0.27 - 0.31 * hop,
        -0.126 + 0.178 * step * (1 - hop),
      )
      pig.scale.y =
        1 -
        0.129 * pulse(t, 0.003, 0.14, 0.34) -
        0.184 * pulse(t, 0.58, 0.756, 0.885)
      head.position.set(-0.31, 0.114 + 0.098 * nose, 0.124)
      head.rotation.set(
        -0.345 * nose,
        -0.48 - 0.35 * nose,
        -0.183 * nose + 0.092 * step,
      )
      feet.forEach(
        (leg, i) =>
          (leg.rotation.z =
            (i % 3 ? -1 : 1) * step * 0.68 + (i % 2 ? 0.38 : -0.62) * hop),
      )
      const up = ease(t, 0.405, 0.904)
      atoms.rotation.set(time, -0.7 + 2 * up, time * 3.83)
      atoms.position.set(
        -0.93 - 1.17 * up,
        0.16 + 0.196 * nose + 1.02 * Math.sin(Math.PI * up),
        0.219,
      )
      atoms.scale.setScalar(1.026 * (1 - ease(t, 0.715, 0.872)))
    },
  }
}
