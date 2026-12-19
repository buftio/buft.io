import { ConeGeometry, Group, SphereGeometry } from 'three'
import { ink, ivory, type Finish } from '../../../three/clay/shaded/model'
import { ease, mix, pulse, sculpt } from './actor'

const ginger = '#ff913b',
  stripe = '#af4426',
  pink = '#ffae91'
const ear = new ConeGeometry(1, 1, 12)
const fur = new SphereGeometry(1, 24, 16)

function tabby(finish: Finish, spine: Group) {
  const head = sculpt(
    finish,
    (m) => {
      m.put(fur, ginger, [0, 0, 0], [0.402, 0.349, 0.357])
      for (const side of [-1, 1]) {
        m.put(
          ear,
          ginger,
          [side * 0.233, 0.315, -0.063],
          [0.174, 0.37, 0.18],
          [0, 0, -side * 0.275],
        )
        m.put(
          ear,
          pink,
          [side * 0.24, 0.334, 0.012],
          [0.114, 0.241, 0.134],
          [0, 0, -side * 0.268],
        )
        m.oval(ivory, [side * 0.074, -0.096, 0.336], [0.107, 0.085, 0.054])
        for (const line of [-1, 1]) {
          m.oval(
            stripe,
            [side * 0.33, -0.03 + 0.064 * line, 0.167],
            [0.075, 0.021, 0.04],
            [0, 0.61 * side, 0.09 * line],
          )
          m.rod(
            ivory,
            [side * 0.155, -0.092 + 0.015 * line, 0.348],
            [side * (0.423 + 0.03 * line), -0.098 + 0.055 * line, 0.345],
            0.007,
          )
        }
      }
      for (const k of [-1, 0, 1])
        m.oval(
          stripe,
          [k * 0.086, 0.24 + 0.02 * Math.abs(k), 0.205],
          [0.031, 0.1, 0.083],
          [0.54, 0, k * 0.206],
        )
      m.oval(ink, [0, -0.05, 0.397], [0.047, 0.033, 0.035])
    },
    spine,
  )
  const eyes = sculpt(
    finish,
    (m) => {
      for (const side of [-1, 1]) {
        m.oval('#29192b', [side * 0.158, 0, 0.323], [0.056, 0.073, 0.038])
        m.oval(
          ivory,
          [side * 0.158 - 0.015, 0.024, 0.355],
          [0.015, 0.018, 0.012],
          undefined,
          2,
        )
      }
    },
    head,
    [0, 0.042, 0],
  )
  return { head, eyes }
}

function leg(finish: Finish, spine: Group, side: number, front: boolean) {
  const limb = sculpt(
    finish,
    (m) => {
      m.oval(ginger, [0, -0.18, 0], [0.109, 0.268, 0.114])
      m.oval(stripe, [0, -0.322, 0], [0.096, 0.05, 0.101])
      m.oval(ivory, [0, -0.432, 0.024], [0.135, 0.144, 0.111])
      if (front) {
        m.oval('#db7966', [0, -0.409, -0.081], [0.058, 0.044, 0.018])
        for (const x of [-1, 0, 1])
          m.oval(
            pink,
            [0.059 * x, -0.488 + 0.022 * Math.abs(x), -0.072],
            [0.021, 0.025, 0.017],
          )
      }
    },
    spine,
  )
  return (reach: number, stretch: number) => {
    const s = stretch
    limb.position.set(
      side * (front ? 0.165 : 0.132),
      -0.102,
      front ? 0.307 + 0.154 * s : -0.338 - 0.062 * s,
    )
    limb.rotation.set(
      front ? -1.29 - 0.34 * reach - 0.13 * side * reach : 0.32 + 1.02 * reach,
      0,
      side * (0.126 + 0.27 * reach),
    )
    limb.scale.y = front ? 0.71 + 0.48 * reach : 0.52 + 0.56 * reach
  }
}

export function gingerCat(finish: Finish, room: Group) {
  const spine = new Group()
  room.add(spine)
  const coat = sculpt(
    finish,
    (m) => {
      m.put(fur, ginger, [0, 0, 0], [0.304, 0.3, 0.636])
      m.oval(ivory, [0, -0.116, 0.291], [0.275, 0.231, 0.261])
      for (const z of [-0.27, -0.058, 0.156]) {
        const h = 1 - z * z
        m.oval(
          stripe,
          [0, 0.149 * h, z],
          [0.276 * h, 0.177 * h, 0.046],
          [0.05, 0, 0],
        )
      }
    },
    spine,
  )
  const { head, eyes } = tabby(finish, spine)
  const legs = [true, false].flatMap((front) =>
    [-1, 1].map((side) => leg(finish, spine, side, front)),
  )
  let joint = spine
  const tail = Array.from({ length: 7 }, (_, i) => {
    const tuft = sculpt(
      finish,
      (m) => {
        const r = 0.113 - 0.003 * i
        m.oval(
          i === 6 ? ivory : i % 2 ? stripe : ginger,
          [0, 0, -0.087],
          [r, r, 0.146],
        )
      },
      joint,
      [0, 0, -0.152],
    )
    joint = tuft
    return tuft
  })
  return (t: number, time: number) => {
    const launch = ease(t, 0.091, 0.38)
    const stretch = launch - ease(t, 0.67, 0.887)
    const reach = ease(t, 0.125, 0.34) - ease(t, 0.62, 0.9)
    const tuck = pulse(t, 0.014, 0.108, 0.23) + pulse(t, 0.765, 0.89, 0.986)
    const arch = Math.sin(time * 7.7) * 0.032 * stretch
    const tilt = pulse(t, 0.14, 0.35, 0.64)
    spine.rotation.set(
      0.26 * reach - 0.55 * tilt,
      0.93 - 0.97 * launch - 0.37 * tilt + 0.86 * ease(t, 0.68, 0.937),
      -0.13 * stretch,
    )
    spine.position.set(
      0,
      0.075 * stretch - 0.07 * tuck,
      mix(-0.9, 1.38, ease(t, 0.25, 0.625)),
    )
    coat.scale.set(
      1 + 0.053 * tuck,
      1 - 0.163 * tuck + arch,
      1 + 0.238 * stretch,
    )
    head.position.set(
      0,
      0.093 + 0.089 * tilt + arch - 0.067 * tuck,
      0.421 + 0.215 * reach,
    )
    head.rotation.set(
      0.104 * reach + 0.267 * tilt,
      -0.71 + 0.82 * launch - 0.73 * ease(t, 0.69, 0.937),
      0.104 * stretch,
    )
    eyes.scale.y =
      0.147 + 0.853 * (ease(t, 0.039, 0.213) - ease(t, 0.799, 0.935))
    for (const limb of legs) limb(reach, stretch)
    tail[0].position.z = -0.435 - 0.153 * stretch
    tail.forEach((tuft, i) => {
      tuft.rotation.x =
        i === 0
          ? 0.095 + 0.65 * tilt
          : 0.24 * Math.sin(time * 8.1 - i * 0.61) * stretch - 0.03
      tuft.rotation.y =
        i === 0
          ? 0.64 - 0.19 * reach
          : 0.15 + 0.15 * Math.cos(time * 7 - i * 0.59)
    })
  }
}
