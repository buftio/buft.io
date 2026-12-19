import { Group } from 'three'
import {
  gold,
  half,
  ivory,
  mint,
  pine,
  type Finish,
} from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

const berry = '#ee2745'
const jam = '#b22a4c'

// Lift the layers off the cart in order, then stack them onto Glite's plate.
export function shortcake(finish: Finish): Actor {
  const body = new Group()
  const platter = sculpt(
    finish,
    (m) => {
      m.drum(
        '#aa5051',
        [0, -0.094, 0],
        0.853,
        0.086,
        undefined,
        0.21,
        1.018,
        36,
      )
      m.drum(ivory, [0, -0.029, 0], 1.016, 0.068, undefined, 0.165, 1.052, 36)
      m.ring(mint, [0, -0.016, 0], 0.977, [half, 0, 0], false, 0.24)
      m.drum(ivory, [0, 0.102, 0], 0.791, 0.207, undefined, 0.068, 0.791, 36)
      m.drum(
        '#eca966',
        [0, 0.126, 0],
        0.805,
        0.139,
        undefined,
        0.067,
        0.805,
        36,
      )
      m.drum('#da7642', [0, 0.197, 0], 0.797, 0.054, undefined, 0.08, 0.797, 36)
    },
    body,
  )
  const filling = sculpt(
    finish,
    (m) => {
      m.drum(jam, [0, 0.089, 0], 0.799, 0.18, undefined, 0.143, 0.799, 36)
      m.drum(
        '#f67069',
        [0, 0.007, 0],
        0.779,
        0.061,
        undefined,
        0.195,
        0.779,
        36,
      )
      for (let i = 0; i < 13; i++) {
        const a = (2 * Math.PI * i) / 13
        m.oval(
          '#ff9085',
          [0.763 * Math.sin(a), 0.091, 0.763 * Math.cos(a)],
          [0.126, 0.083, 0.063],
          [0, a, 0],
        )
      }
    },
    body,
  )
  const sponge = sculpt(
    finish,
    (m) => {
      m.drum('#ffd69f', [0, 0.1, 0], 0.797, 0.224, undefined, 0.056, 0.797, 36)
      m.drum(
        '#ffe6c9',
        [0, 0.028, 0],
        0.801,
        0.058,
        undefined,
        0.064,
        0.801,
        36,
      )
    },
    body,
  )
  const cream = sculpt(
    finish,
    (m) => {
      m.drum(ivory, [0, 0.084, 0], 0.821, 0.175, undefined, 0.106, 0.82, 36)
      for (let i = 0; i < 17; i++) {
        const a = (2 * Math.PI * i) / 17
        const x = Math.sin(a),
          z = Math.cos(a)
        m.oval(ivory, [0.677 * x, 0.167, 0.677 * z], [0.171, 0.141, 0.167])
        m.oval(
          ivory,
          [0.638 * x, 0.233, 0.644 * z],
          [0.106, 0.119, 0.119],
          [0.38, a, 0],
        )
        if (i % 2)
          m.oval(ivory, [0.789 * x, 0.051, 0.789 * z], [0.076, 0.115, 0.071])
      }
    },
    body,
  )
  const berries = [-1, 1, 0].map((side) =>
    sculpt(
      finish,
      (m) => {
        m.oval(berry, [0, 0, 0], [0.237, 0.313, 0.236], undefined, 0.22)
        for (let j = 0; j < 3; j++) {
          const y = -0.122 + 0.11 * j
          for (let i = -1; i <= 1; i++) {
            const a = i * 0.653 + 0.1 * j
            m.oval(
              '#ffcf8e',
              [0.217 * Math.sin(a), y, 0.223 * Math.cos(a)],
              [0.016, 0.029, 0.015],
            )
          }
        }
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * Math.PI) / 5
          m.oval(
            i % 2 ? '#66ac5a' : pine,
            [0.095 * Math.sin(a), 0.272, 0.095 * Math.cos(a)],
            [0.086, 0.042, 0.14],
            [0.24, a, 0],
          )
        }
        m.oval(
          ivory,
          [-0.088, 0.152, 0.168],
          [0.052, 0.03, 0.02],
          [0.182, -0.32, 0.54],
          2,
        )
        m.rod('#67a85d', [0, 0.277, 0], [0.01 + 0.046 * side, 0.373, 0], 0.024)
      },
      body,
    ),
  )
  return {
    body,
    apex: [0.518, 0.445],
    start: 0.106,
    end: 0.145,
    size: 0.845,
    pose(t, time) {
      const lift = pulse(t, 0.017, 0.324, 0.752)
      const rock = Math.sin(6.3 * t) * 0.187
      body.rotation.set(0.382 - 0.178 * lift, 0.415 * lift + rock, rock * 0.49)
      const base = -0.539 - 0.54 * lift + 0.54 * ease(t, 0.612, 0.913)
      platter.position.y = base
      filling.position.y = base + 0.239 + 0.374 * pulse(t, 0.035, 0.374, 0.616)
      sponge.position.y = base + 0.425 + 0.706 * pulse(t, 0.073, 0.404, 0.644)
      cream.position.y = base + 0.629 + 1.026 * pulse(t, 0.102, 0.428, 0.668)
      sponge.rotation.y = time * 5.81
      cream.rotation.y = -time * 4.12
      berries.forEach((fruit, i) => {
        const side = [-1, 1, 0][i]
        const hop = pulse(
          t,
          0.094 + i * 0.031,
          0.395 + i * 0.037,
          0.684 + i * 0.057,
        )
        fruit.position.set(
          side * (0.277 + 0.434 * hop),
          base + 1.051 + hop * (1.146 + 0.153 * i),
          i === 2 ? -0.289 : 0.15,
        )
        fruit.rotation.set(0.062 + hop * 1.94, 0, side * (-0.18 + 0.778 * hop))
      })
    },
  }
}

export function produce(finish: Finish): Actor {
  const body = new Group()
  const crate = sculpt(
    finish,
    (m) => {
      m.box('#7d453e', [0, -0.244, 0], [1.619, 0.081, 0.855])
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const y = -0.161 + 0.139 * i
          m.box(
            i % 2 ? '#c36934' : '#eb9146',
            [0, y, s * 0.437],
            [1.712, 0.116, 0.066],
          )
          m.box('#da8543', [s * 0.79, y, 0], [0.085, 0.124, 0.845])
          for (const j of [-1, 1])
            m.oval(gold, [s * 0.69, y, j * 0.526], [0.027, 0.025, 0.014])
        }
        m.box('#f7b95e', [s * 0.69, -0.024, 0.485], [0.139, 0.484, 0.067])
        m.box('#f7b95e', [s * 0.69, -0.024, -0.481], [0.139, 0.484, 0.067])
      }
      m.box(ivory, [0, 0, 0.492], [0.414, 0.245, 0.016])
      m.oval('#ff813e', [0, -0.01, 0.502], [0.092, 0.086, 0.021])
      m.oval(pine, [0.037, 0.063, 0.521], [0.065, 0.027, 0.01], [0, 0, 0.474])
    },
    body,
  )
  const fruit = Array.from({ length: 6 }, (_, i) =>
    sculpt(
      finish,
      (m) => {
        const peel = ['#ff6831', '#fca824', '#ff8c21'][i % 3]
        m.oval(peel, [0, 0, 0], [0.281, 0.268, 0.279], undefined, 0.254)
        m.oval(
          '#febd4b',
          [-0.092, 0.128, 0.213],
          [0.054, 0.026, 0.016],
          [0, 0, 0.592],
        )
        m.rod('#74372a', [0, 0.235, 0], [-0.03, 0.342, 0], 0.024)
        m.oval(
          '#69aa48',
          [0.083, 0.307, 0.02],
          [0.147, 0.048, 0.072],
          [0.07, 0.09, 0.417],
        )
        m.oval(
          '#3b8858',
          [-0.085, 0.281, 0.027],
          [0.094, 0.042, 0.065],
          [-0.15, 0, -0.344],
        )
      },
      crate,
    ),
  )
  return {
    body,
    apex: [0.456, 0.539],
    start: 0.147,
    end: 0.194,
    size: 1.02,
    pose(t, time) {
      const tilt =
        0.251 * pulse(t, 0.041, 0.218, 0.36) -
        0.193 * pulse(t, 0.228, 0.459, 0.714)
      const catchFruit = pulse(t, 0.565, 0.718, 0.825)
      crate.rotation.set(0.365, 0.49 * Math.sin(5.2 * t), tilt)
      crate.position.y = -0.259 + 0.21 * Math.sin(10 * t) - 0.128 * catchFruit
      fruit.forEach((orange, i) => {
        const j = (i % 3) - 1
        const step = ease(t, 0.102 + i * 0.021, 0.507 + i * 0.048)
        const jump = 4 * step * (1 - step)
        const height = 0.68 + 0.28 * (i % 2) + 0.215 * (i % 3)
        orange.position.set(
          0.513 * j + j * jump * 0.297,
          jump * height + (i < 3 ? 0.123 : 0.383),
          i < 3 ? 0.179 : -0.178,
        )
        orange.rotation.set(
          0.163 + jump * Math.sin(time * 14 + i),
          0.43 * j,
          i % 2 ? 0.2 + jump : -0.21 - jump,
        )
      })
    },
  }
}
