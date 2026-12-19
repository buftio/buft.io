import { Group, TorusGeometry } from 'three'
import { tug } from '../river/boat'
import { remembers } from '../../kit/memory'
import {
  copper,
  gold,
  half,
  ink,
  ivory,
  pine,
  red,
  type Finish,
  type XYZ,
} from '../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

export function delivery(finish: Finish): Actor {
  const body = new Group()
  const lit = remembers('beacon')
  const boat = sculpt(
    finish,
    (m) => {
      tug(m)
      if (lit) m.bulb([-0.011, 2.224, 0.325], 0.103, 1.7, '#88ffe6')
    },
    body,
  )
  const parcel = sculpt(
    finish,
    (m) => {
      m.box('#ee9531', [0, 0, 0], [0.941, 0.694, 0.847])
      m.box(ivory, [0, 0, 0], [0.139, 0.715, 0.856])
      m.box(ivory, [0, 0, 0], [0.956, 0.713, 0.123])
      m.box('#fff4ce', [0.23, 0.08, 0.429], [0.231, 0.16, 0.014], [0, 0, -0.08])
      m.oval('#d23937', [0.232, 0.079, 0.44], [0.048, 0.048, 0.012])
    },
    body,
  )
  const wake = sculpt(
    finish,
    (m) => {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const u = i / 5
          m.oval(
            i % 2 ? '#27748f' : '#206383',
            [0.987 - 2.868 * u, 0, side * (0.38 + u * 0.384)],
            [1.02 - u * 0.2, 0.123, 0.639 - 0.296 * u],
            [0, side * 0.233, 0],
          )
          m.oval(
            '#42abb6',
            [0.984 - 2.951 * u, 0.049, side * (0.668 + u * 0.433)],
            [0.629, 0.087, 0.286 - 0.11 * u],
            [0, side * 0.243, 0],
          )
        }
      }
    },
    boat,
  )
  // The bow lifts ahead of the spray. Each ripple falls behind the stern.
  const crests = Array.from({ length: 4 }, (_, i) =>
    sculpt(
      finish,
      (m) => {
        const side = i % 2 ? 1 : -1
        for (let j = 0; j < 7; j++) {
          const u = j / 6
          const x = 1.66 - 3.11 * u
          const z = side * (0.29 + u * 0.928)
          m.oval(
            j % 2 ? '#77bfc9' : '#287e9a',
            [x, 0.139, z],
            [0.532, 0.08, 0.21],
            [0, side * 0.315, 0],
          )
          m.oval(
            '#aaf7ee',
            [x, 0.184, z + 0.11 * side],
            [0.512, 0.061, 0.081],
            [0, side * 0.318, 0],
          )
          m.oval(
            ivory,
            [x - 0.17, 0.222, z + 0.12 * side],
            [0.244, 0.044, 0.064],
            [0, side * 0.31, 0],
          )
        }
      },
      boat,
    ),
  )
  const spume = Array.from({ length: 9 }, (_, i) =>
    sculpt(
      finish,
      (m) => {
        const hue = i % 2 ? '#7dd9ed' : ivory
        m.oval(hue, [0, 0, 0], [0.054, 0.115, 0.064], [0, 0, 0.49])
      },
      boat,
    ),
  )
  return {
    body,
    start: 0.083,
    end: 0.188,
    size: 0.7,
    apex: [0.502, 0.505],
    pose(t, time) {
      const ride = pulse(t, 0.026, 0.413, 0.963)
      const lift =
        pulse(t, 0.06, 0.383, 0.539) - 0.59 * pulse(t, 0.399, 0.573, 0.867)
      boat.rotation.set(
        0.311 + 0.099 * Math.cos(time * 8.3),
        -0.15 - 1.41 * ease(t, 0.233, 0.844),
        0.064 + 0.29 * lift,
      )
      const unload = ease(t, 0.443, 0.86)
      const leap = 4 * unload * (1 - unload)
      boat.position.set((t - 0.5) * 2.024 * ride, -1.007 + 0.331 * lift, 0)
      parcel.position
        .set(0.717, 1.391, 0.009)
        .applyEuler(boat.rotation)
        .add(boat.position)
        .multiplyScalar(1 - unload)
      parcel.position.y += leap * 1.32
      parcel.position.x -= leap * 0.74
      parcel.rotation.set(
        boat.rotation.x + 0.149 * unload,
        boat.rotation.y + 0.768 * unload,
        boat.rotation.z * (1 - unload) - 0.27 * leap,
      )
      parcel.scale.setScalar(1 + 0.264 * leap)
      const turn = ease(t, 0.54, 0.85)
      boat.position.x += 2.48 * turn
      boat.position.y -= 0.6 * turn
      boat.scale.setScalar(1 - turn)
      boat.visible = turn < 1
      wake.scale.set(
        ride,
        1.2 * ride,
        ride * (1.01 + 0.118 * Math.cos(time * 11)),
      )
      crests.forEach((wave, i) => {
        const a = (time * 2.47 + Math.floor(i / 2) * 0.5) % 1
        wave.position.set(-1.52 * a, 0, (i % 2 ? 1 : -1) * 0.412 * a)
        wave.scale.setScalar(0.94 + 0.16 * a)
        wave.scale.y = ride * Math.sin(a * Math.PI) * 1.86
      })
      spume.forEach((drop, i) => {
        const a = (time * 1.94 + i / 9) % 1
        const arc = 4 * a * (1 - a)
        drop.position.set(
          1.52 - 2.73 * a,
          0.154 + arc * (0.683 + 0.392 * (i % 3)),
          (0.31 + a * 1.4) * (i % 3 ? 1 : -1),
        )
        drop.scale.setScalar(1.4 * arc * ride)
        drop.rotation.z = -0.792 + 1.9 * a
      })
    },
  }
}

// Turn the light past the viewer. The brightest moment hides the change of coast.
export function fresnel(finish: Finish): Actor {
  const body = new Group()
  const rail = new TorusGeometry(1, 0.026, 8, 40)
  const tower = sculpt(
    finish,
    (m) => {
      for (let j = 0; j < 5; j++) {
        const r = 0.745 + 0.174 * j
        m.drum(
          j % 2 ? red : ivory,
          [0, -1.37 - 1.125 * j, 0],
          r,
          1.13,
          undefined,
          0.106,
          r - 0.174,
          30,
        )
        if (j % 2) {
          m.oval(ink, [0, -1.36 - 1.125 * j, r - 0.096], [0.153, 0.249, 0.096])
          m.bulb([0, -1.36 - 1.125 * j, r - 0.016], 0.109, 0.44)
        }
      }
      m.drum(ink, [0, -6.57, 0], 1.678, 0.413)
      m.drum(pine, [0, -0.798, 0], 0.64, 0.244, undefined, 0.33, 1.03)
      m.drum(ink, [0, -0.655, 0], 1.034, 0.104)
      m.drum('#ffc652', [0, -0.009, 0], 0.396, 1.134, undefined, 2)
      for (let i = -4; i <= 4; i++) {
        m.drum(
          i % 2 ? '#ffb131' : '#fff1a2',
          [0, 0.115 * i, 0],
          0.516 - 0.012 * Math.abs(i),
          0.071,
          undefined,
          2,
        )
      }
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        const at = (r: number, h: number): XYZ => [
          Math.sin(a) * r,
          h,
          Math.cos(a) * r,
        ]
        m.rod(pine, at(0.636, -0.656), at(0.636, 0.576), 0.038)
        m.rod(copper, at(0.944, -0.637), at(0.944, -0.284), 0.028)
        m.oval(gold, at(0.95, -0.267), [0.046, 0.046, 0.046])
      }
      m.put(rail, gold, [0, -0.281, 0], [0.95, 0.95, 0.95], [half, 0, 0], 0.66)
      m.put(
        rail,
        '#d58747',
        [0, -0.469, 0],
        [0.95, 0.95, 0.95],
        [half, 0, 0],
        0.45,
      )
      m.drum(ink, [0, 0.596, 0], 0.794, 0.107)
      m.drum(red, [0, 0.874, 0], 0.912, 0.502, undefined, 0.361, 0.197)
      m.drum(gold, [0, 1.196, 0], 0.048, 0.27)
      m.oval(gold, [0, 1.348, 0], [0.083, 0.089, 0.083])
      m.glow([0, 0, 0.691], 1.667, '#ffc052')
    },
    body,
  )
  const light = sculpt(
    finish,
    (m) => {
      for (let i = 0; i < 38; i++) {
        const r = 0.51 + 0.093 * i + 0.004 * i * i
        m.glow([r, 0, 0], 0.45 + 0.233 * r, i < 16 ? '#533f22' : '#352816')
      }
    },
    tower,
  )
  const flare = sculpt(
    finish,
    (m) => {
      m.glow([0, 0, 0.91], 2.41, '#b76a24')
      m.glow([0, 0, 0.92], 1.47, '#dcad69')
    },
    tower,
  )
  return {
    body,
    start: 0.094,
    end: 0.079,
    size: 1.58,
    apex: [0.671, 0.368],
    pose(t, time) {
      const arc = ease(t, 0.08, 0.844)
      const flash = pulse(t, 0.331, 0.504, 0.673)
      tower.rotation.set(
        0.239 - 0.354 * Math.sin(arc * Math.PI),
        0.184 + 0.81 * arc,
        0,
      )
      tower.position.y = 0.133 * (1 - Math.sin(t * Math.PI))
      light.rotation.set(
        0,
        -tower.rotation.y - (Math.PI - 0.13) * (1 - arc),
        0.064 + 0.062 * Math.cos(time * 12),
      )
      flare.rotation.y = -tower.rotation.y
      light.scale.setScalar(1 - 0.79 * flash ** 3)
      flare.scale.setScalar(0.47 + 1.04 * flash ** 2)
    },
  }
}
