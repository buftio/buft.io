import { Group } from 'three'
import { apprentice, fruitCrate, winding } from '../wharf/cargo'
import {
  copper,
  gold,
  half,
  ink,
  ivory,
  mint,
  pine,
  red,
  type Finish,
  type Model,
} from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

function axle(
  finish: Finish,
  parent: Group,
  x: number,
  r: number,
  front: number,
) {
  return sculpt(
    finish,
    (m) => {
      for (const side of [-1, 1]) {
        const z = side * front
        m.drum(ink, [0, 0, z], r, 0.111, [half, 0, 0])
        m.drum(red, [0, 0, z + side * 0.061], r * 0.74, 0.023, [half, 0, 0])
        for (let k = 0; k < 3; k++)
          m.box(
            copper,
            [0, 0, z + side * 0.079],
            [r * 1.44, 0.036, 0.023],
            [0, 0, (k * Math.PI) / 3],
          )
        m.drum(
          gold,
          [0, 0, z + side * 0.107],
          r * 0.244,
          0.068,
          [half, 0, 0],
          0.49,
        )
      }
    },
    parent,
    [x, 0, 0],
  )
}

function engine(m: Model) {
  const glow = '#ffcf6c'
  m.box('#81373a', [0, 0.186, 0], [3.57, 0.123, 0.146])
  for (const i of [-1, 0, 1]) {
    const x = i * 1.321
    m.box(
      i === 1 ? red : copper,
      [x, 0.189, 0],
      [i === 1 ? 1.28 : 1.195, 0.182, 0.81],
    )
    if (i !== 1) {
      m.box(mint, [x, 0.296, 0], [1.176, 0.249, 0.78])
      fruitCrate(m, [x, 0.382, 0], 0.916)
      continue
    }
    m.box(pine, [x - 0.337, 0.623, 0], [0.578, 0.804, 0.733])
    m.box(glow, [x - 0.337, 0.737, 0], [0.39, 0.264, 0.776], undefined, 2)
    m.box(ink, [x - 0.337, 1.048, 0], [0.749, 0.139, 1.009])
    m.box(mint, [x - 0.337, 1.118, 0], [0.693, 0.076, 0.887])
    m.drum(mint, [x + 0.26, 0.557, 0], 0.296, 0.781, [0, 0, half])
    for (const h of [0.035, 0.479])
      m.drum(gold, [x + h, 0.557, 0], 0.31, 0.072, [0, 0, half])
    m.drum(ink, [x + 0.658, 0.557, 0], 0.29, 0.145, [0, 0, half])
    m.bulb([x + 0.743, 0.602, 0], 0.116, 0.988)
    m.drum(ink, [x + 0.347, 0.962, 0], 0.093, 0.446, undefined, 0.225, 0.137)
    m.drum(gold, [x + 0.347, 1.161, 0], 0.161, 0.081)
  }
}

export function freight(finish: Finish): Actor {
  const body = new Group()
  const loco = sculpt(finish, engine, body)
  const wheels = [-1, 0, 1].flatMap((i) =>
    [-0.346, 0.346].map((x) => axle(finish, loco, i * 1.321 + x, 0.219, 0.385)),
  )
  const rails = sculpt(
    finish,
    (m) => {
      for (const s of [-1, 1]) {
        m.box('#352740', [0, -0.274, 0.389 * s], [22, 0.128, 0.103])
        m.box('#a299a2', [0, -0.232, 0.389 * s], [22, 0.057, 0.131])
      }
      for (let i = -24; i <= 24; i++) {
        m.box('#94503d', [i * 0.417, -0.367, 0], [0.185, 0.128, 1.198])
        m.box(copper, [i * 0.417, -0.31, 0.572], [0.096, 0.061, 0.074])
      }
    },
    body,
  )
  const steam = Array.from({ length: 8 }, (_, i) =>
    sculpt(
      finish,
      (m) => {
        m.oval(i % 2 ? '#c3cde5' : '#ffe0be', [0, 0, 0], [0.281, 0.304, 0.237])
        m.oval(ivory, [0.175, 0.038, 0.043], [0.181, 0.216, 0.187])
      },
      loco,
    ),
  )
  return {
    body,
    start: 0.096,
    end: 0.17,
    apex: [0.475, 0.462],
    size: 0.82,
    pose(t, time) {
      const run = pulse(t, 0.027, 0.43, 0.938)
      body.rotation.set(
        0.215 + 0.12 * run,
        -2.462 - 0.57 * run,
        -0.132 * run + 0.031,
      )
      loco.position.set(
        (t - 0.5) * 2.28 * run,
        -0.274 + 0.013 * Math.sin(time * 61),
        0,
      )
      wheels.forEach((wheel) => (wheel.rotation.z = -time * 24))
      rails.position.set(-(time * 5.26) % 0.417, -0.274, 0)
      rails.scale.x = 0.199 + 0.801 * run
      steam.forEach((puff, i) => {
        const a = (i / 8 + time * 1.775) % 1
        puff.position.set(
          1.656 - 3.21 * a ** 1.65,
          1.251 + 0.941 * a,
          0.074 * Math.sin(8 * a),
        )
        puff.scale.setScalar(
          0.01 + run * (0.34 + 1.14 * a) * Math.sin(Math.PI * a) ** 0.72,
        )
      })
    },
  }
}

export function spoolCart(finish: Finish): Actor {
  const body = new Group()
  const cart = sculpt(
    finish,
    (m) => {
      m.box('#953b45', [0, 0.109, 0], [2.194, 0.182, 0.775])
      m.box('#f29c53', [0, 0.186, 0], [2.196, 0.13, 0.84])
      for (const s of [-1, 1]) {
        m.box(copper, [1.006 * s, 0.364, 0], [0.099, 0.331, 0.843])
        m.box(gold, [1.006 * s, 0.517, 0], [0.138, 0.063, 0.884])
        m.rod(
          gold,
          [-0.388, 0.551, 0.271 * s],
          [-0.097, 0.431, 0.313 * s],
          0.039,
        )
        m.box('#bc5650', [0.211, 0.321, 0.414 * s], [1.429, 0.203, 0.057])
      }
      m.bulb([1.094, 0.365, 0], 0.087, 0.638)
    },
    body,
  )
  const wheels = [-0.704, 0.674].map((x) => axle(finish, cart, x, 0.251, 0.405))
  const yarn = sculpt(finish, (m) => winding(m, [0, 0, 0], 0.553), cart)
  const friend = sculpt(
    finish,
    (m) => {
      apprentice(m, [0, 0, 0], 0.788)
      m.rod('#643fa4', [0.28, 0.315, 0.07], [0.478, 0.26, 0.155], 0.053)
      m.oval('#bd88ff', [0.451, 0.26, 0.159], [0.093, 0.082, 0.084])
    },
    cart,
  )
  const wave = sculpt(
    finish,
    (m) => {
      m.rod('#582d88', [0, 0, 0], [-0.148, 0.227, 0.112], 0.046)
      m.oval('#ac76ee', [-0.168, 0.255, 0.106], [0.097, 0.091, 0.084])
    },
    friend,
    [-0.314, 0.39, 0.091],
  )
  const yarnLine = sculpt(
    finish,
    (m) => {
      for (let i = 0; i < 72; i++) {
        const at = (j: number): [number, number, number] => [
          (j - 36) * 0.184,
          -0.53 + 0.076 * Math.sin(j * 0.468),
          0,
        ]
        m.rod(i % 3 ? '#d62b82' : '#ff6b96', at(i), at(i + 1), 0.041)
      }
    },
    body,
  )
  return {
    body,
    start: 0.211,
    size: 1.062,
    end: 0.266,
    apex: [0.5, 0.522],
    pose(t, time) {
      const pace = time * 19
      const bump = 0.062 * Math.sin(pace)
      body.rotation.set(
        0.154,
        0.39 - 0.668 * ease(t, 0.156, 0.826),
        -0.091 + 0.27 * ease(t, 0.296, 0.81),
      )
      cart.position.set(0.204 * Math.sin(6 * t), -0.245 + bump, 0)
      wheels.forEach((wheel) => (wheel.rotation.z = pace))
      friend.position.set(-0.595, 0.223 + 0.039 * Math.sin(pace - 0.334), 0.052)
      friend.rotation.z = -0.051 + 0.112 * Math.sin(pace * 0.45)
      wave.rotation.z = 0.312 + 0.62 * Math.sin(pace * 1.24)
      yarn.position.set(0.4, 0.798 - 0.71 * bump, 0)
      yarn.rotation.z = time * 7.81
      yarnLine.position.x = (time * 7.21) % 2.468
      yarnLine.scale.x = 0.18 + 0.82 * pulse(t, 0.017, 0.423, 0.912)
    },
  }
}
