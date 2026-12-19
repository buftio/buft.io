import { Group } from 'three'
import {
  gold,
  half,
  ink,
  ivory,
  mint,
  pine,
  red,
  type Finish,
} from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'
import { gingerCat } from './ginger'

const teak = '#ad643d'
const frame = '#673640'
function casement(finish: Finish, parent: Group) {
  const window = sculpt(
    finish,
    (m) => {
      m.box(frame, [0, -1.13, 0.035], [3.76, 0.23, 0.5])
      m.box('#e49a55', [0, -1.016, 0.011], [3.97, 0.117, 0.78])
      m.box(pine, [0, 1.195, -0.035], [3.89, 0.31, 0.54])
      m.box(mint, [0, 1.339, 0], [4.06, 0.068, 0.682])
      m.box(gold, [0, 1.068, 0.229], [3.55, 0.067, 0.051])
      for (const s of [-1, 1]) {
        m.box(teak, [s * 1.656, 0.053, 0], [0.21, 2.138, 0.358])
        m.box(gold, [s * 1.64, 0.047, 0.182], [0.036, 2.087, 0.055])
        m.box(frame, [s * 1.814, 0.04, -0.135], [0.124, 2.11, 0.312])
        for (const y of [-0.62, 0.684])
          m.drum(gold, [s * 1.535, y, 0.229], 0.056, 0.308)
        for (let i = 0; i < 6; i++) {
          const x = s * (0.154 + i * 0.278)
          m.rod(
            ink,
            [x, 1.04, 0.09],
            [x, 0.956 + 0.037 * i * 0.32, 0.09],
            0.009,
          )
          m.bulb([x, 0.924 + 0.013 * i, 0.09], 0.048, 0.32)
        }
      }
    },
    parent,
  )
  const doors = [-1, 1].map((s) =>
    sculpt(
      finish,
      (m) => {
        const x = -s * 0.76
        for (const h of [-0.911, 0.911]) {
          m.box(teak, [x, h, 0], [1.564, 0.12, 0.154])
          m.box('#f4c476', [x, h, 0.072], [1.6, 0.036, 0.019])
        }
        for (const u of [0, x * 2])
          m.box(pine, [u, 0, 0], [0.094, 1.925, 0.124])
        m.box(pine, [x, 0, 0], [0.061, 1.864, 0.091])
        m.box(teak, [x, 0.281, 0], [1.5, 0.057, 0.067])
        m.rod(gold, [x * 2, -0.167, 0.069], [x * 2, -0.167, 0.162], 0.041)
        m.oval(gold, [x * 2, -0.167, 0.186], [0.078, 0.079, 0.065])
      },
      window,
      [s * 1.536, 0, 0.205],
    ),
  )
  return (t: number) => {
    window.visible = t > 0.087 && t < 0.702
    if (!window.visible) return
    const out = ease(t, 0.34, 0.704)
    window.scale.setScalar(
      (0.885 + 9.1 * out * out * out) * ease(t, 0.082, 0.145),
    )
    window.position.z = 0.045 - 1.4 * out
    window.rotation.set(
      0.055 - 0.075 * out,
      0.15 * (1 - ease(t, 0.091, 0.52)),
      0.012,
    )
    doors.forEach(
      (door, i) =>
        (door.rotation.y =
          (i === 0 ? -1 : 1) *
          (0.374 + 1.68 * ease(t, 0.092 + 0.018 * i, 0.341))),
    )
  }
}

function post(finish: Finish, room: Group) {
  const letter = sculpt(
    finish,
    (m) => {
      m.box('#dca05b', [0, 0, 0], [1.55, 0.95, 0.073])
      m.box(ivory, [0, 0.014, 0.017], [1.55, 0.95, 0.06])
      for (const s of [-1, 1]) {
        m.rod('#c77c4b', [0, -0.06, 0.056], [s * 0.74, 0.421, 0.056], 0.016)
        m.rod(
          '#d89959',
          [s * 0.245, 0.08, 0.056],
          [s * 0.74, -0.409, 0.056],
          0.01,
        )
        m.box(
          '#dd6434',
          [s * 0.71, 0.11, 0.046],
          [0.033, 0.094, 0.019],
          [0, 0, -0.32],
        )
      }
      m.drum(red, [0, -0.056, 0.061], 0.224, 0.081, [half, 0, 0])
      m.ring('#ff8948', [0, -0.056, 0.107], 0.196)
      m.oval(ivory, [0, -0.105, 0.106], [0.077, 0.055, 0.023])
      for (const n of [-1, 0, 1])
        m.oval(
          ivory,
          [n * 0.087, -0.003 - 0.024 * Math.abs(n), 0.11],
          [0.025, 0.041, 0.018],
          [0, 0, -0.48 * n],
        )
    },
    room,
  )
  return (t: number, time: number) => {
    letter.position.set(
      0.35 * Math.sin(t * 8) * Math.sin(Math.PI * t),
      0.12 * Math.sin(t * 9),
      1,
    )
    letter.rotation.set(
      0.42 * Math.cos(time * 11) + 1.13 * ease(t, 0.67, 0.94),
      0.2 - 1.31 * pulse(t, 0.049, 0.216, 0.445),
      0.21 * Math.sin(time * 14),
    )
  }
}

export function dispatch(finish: Finish, mail: boolean): Actor {
  const body = new Group()
  const open = casement(finish, body)
  const leap = mail ? post(finish, body) : gingerCat(finish, body)
  return {
    body,
    apex: [0.509, 0.416],
    start: mail ? 0.126 : 0.218,
    size: 1.16,
    pose(t, time) {
      open(t)
      leap(t, time)
    },
  }
}
