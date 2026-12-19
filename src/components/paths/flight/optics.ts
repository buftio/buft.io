import { Group, TorusGeometry } from 'three'
import { apprentice } from '../wharf/cargo'
import {
  copper,
  gold,
  half,
  ink,
  ivory,
  pine,
  type Finish,
  type Model,
  type XYZ,
} from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

const fine = new TorusGeometry(1, 0.027, 8, 56)
const rim = new TorusGeometry(1, 0.114, 10, 56)
const fjord = '#173360'

function brass(m: Model, color: string) {
  m.put(rim, ink, [0, 0, -0.16], [1.015, 1.015, 1.35], undefined, 0.52)
  m.put(rim, color, [0, 0, -0.067], [1, 1, 1.35], undefined, 0.37)
  m.put(fine, gold, [0, 0, 0.06], [1.068, 1.068, 1], undefined, 0.62)
  m.put(fine, '#ffe4a6', [0, 0, 0.077], [0.904, 0.904, 1], undefined, 0.62)
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24
    const at = (r: number): XYZ => [r * Math.sin(a), r * Math.cos(a), 0.094]
    m.rod(
      j % 4 ? ivory : gold,
      at(0.955),
      at(j % 4 ? 0.988 : 1.029),
      j % 4 ? 0.007 : 0.013,
      0.33,
    )
    if (j % 12 === 6) m.drum(gold, at(1.007), 0.038, 0.043, [half, 0, 0], 0.45)
  }
}

export function loupe(finish: Finish): Actor {
  const body = new Group()
  const glass = sculpt(
    finish,
    (m) => {
      brass(m, pine)
      for (const s of [-1, 1]) {
        m.drum(copper, [s * 1.122, 0, -0.036], 0.143, 0.22, [0, 0, half])
        m.drum(gold, [s * 1.217, 0, -0.036], 0.159, 0.091, [0, 0, half], 0.7)
      }
      m.glow([-0.376, 0.76, 0.151], 0.63, '#ffe0a8')
    },
    body,
  )
  const juggler = sculpt(finish, (m) => apprentice(m, [0, -0.504, 0], 1), body)
  const hands = [-1, 1].map((s) =>
    sculpt(
      finish,
      (m) => {
        m.rod('#4d2f92', [0, 0, 0], [s * 0.246, 0.039, 0.062], 0.051)
        m.oval('#a576df', [s * 0.252, 0.065, 0.085], [0.109, 0.093, 0.094])
      },
      juggler,
      [s * 0.398, -0.184, 0.17],
    ),
  )
  const bead = sculpt(
    finish,
    (m) => {
      m.oval('#e33843', [0, 0, 0], [0.214, 0.214, 0.214], undefined, 0.8)
      m.oval(
        '#ffe0b9',
        [-0.07, 0.107, 0.172],
        [0.049, 0.035, 0.019],
        undefined,
        2,
      )
      m.glow([0, 0.027, 0.19], 0.48, '#ff9066')
    },
    body,
  )
  return {
    body,
    apex: [0.5, 0.438],
    size: 1.31,
    start: 0.36,
    end: 0.24,
    pose(t, time) {
      const spin = ease(t, 0.037, 0.645)
      const toss = Math.sin(Math.PI * spin)
      const through = ease(t, 0.33, 0.765)
      glass.rotation.set(
        0.136 * (1 - spin),
        -0.76 * (1 - spin),
        -0.52 + 0.8 * spin,
      )
      glass.scale.setScalar(1 + 9 * through ** 3)
      glass.visible = t < 0.738
      glass.position.z = -0.154
      juggler.position.y =
        -0.122 + 0.1 * Math.sin(time * 15) + 0.08 * ease(t, 0.728, 0.9)
      juggler.rotation.z = -0.18 + 0.4 * spin
      hands.forEach(
        (hand, i) =>
          (hand.rotation.z =
            (i ? 1 : -1) *
            (0.18 +
              0.73 *
                pulse(
                  t,
                  0.023 + 0.41 * i,
                  0.118 + 0.41 * i,
                  0.321 + 0.41 * i,
                ))),
      )
      bead.position.set(
        0.656 * (2 * spin - 1),
        -0.119 + 1.06 * toss + juggler.position.y,
        0.2 + 0.48 * toss,
      )
      bead.scale.setScalar((0.65 + 0.6 * toss) * (1 - ease(t, 0.634, 0.837)))
      body.rotation.y = -0.21 * Math.sin(2 * Math.PI * t)
    },
  }
}

export function telescope(finish: Finish): Actor {
  const body = new Group()
  const barrel = sculpt(
    finish,
    (m) => {
      brass(m, fjord)
      for (const s of [-1, 1]) {
        m.drum(pine, [s * 1.06, -0.019, -0.57], 0.179, 0.34, [0, 0, half])
        m.drum(gold, [s * 1.241, -0.019, -0.57], 0.122, 0.05, [0, 0, half], 0.8)
      }
      for (let j = 1; j < 6; j++) {
        const r = 1 - j * 0.03
        m.put(
          rim,
          j === 5 || j === 1 ? gold : fjord,
          [0, 0, -0.22 * j],
          [r, r, 1.54],
          undefined,
          0.53,
        )
      }
    },
    body,
  )
  const stars = sculpt(
    finish,
    (m) => {
      m.drum(
        '#112649',
        [0, 0, -0.056],
        0.877,
        0.16,
        [half, 0, 0],
        0.17,
        0.874,
        48,
      )
      m.oval('#1b4274', [0, 0, 0.038], [0.854, 0.854, 0.091], undefined, 0.3)
      for (let j = 1; j < 51; j++) {
        const r = 0.818 * Math.sqrt(j / 51),
          a = 2.4 * j
        const u = j % 7 ? 0.012 : 0.023
        m.oval(
          j % 3 ? '#c3f2ff' : gold,
          [r * Math.cos(a), r * Math.sin(a), 0.137],
          [u, u, u],
          undefined,
          2,
        )
      }
      m.oval(
        '#a9eaff',
        [-0.422, 0.514, 0.118],
        [0.18, 0.04, 0.014],
        [0, 0, 0.71],
        2,
      )
      m.glow([-0.423, 0.49, 0.134], 0.59, '#69d9fb')
    },
    barrel,
  )
  const chain: XYZ[] = [
    [-0.193, 0.423, 0.21],
    [-0.208, 0.11, 0.274],
    [0.065, -0.097, 0.184],
    [-0.079, -0.38, 0.264],
    [0.214, -0.509, 0.22],
    [0.456, -0.292, 0.34],
  ]
  const constellation = sculpt(
    finish,
    (m) => {
      chain.forEach((p, i) => {
        if (i) m.rod('#ffce72', chain[i - 1], p, 0.021, 2)
        m.oval('#fff1ae', p, [0.063, 0.063, 0.063], undefined, 2)
        m.glow(p, 0.347, '#ffd163')
      })
    },
    body,
  )
  return {
    body,
    apex: [0.51, 0.405],
    start: 0.123,
    size: 1.44,
    end: 0.64,
    pose(t, time) {
      const turn = ease(t, 0.021, 0.409)
      const zoom = ease(t, 0.373, 0.812)
      barrel.rotation.set(
        -0.33 * (1 - turn),
        1.19 * (1 - turn),
        -0.42 * (1 - turn),
      )
      barrel.scale.setScalar(1 + 10 * zoom ** 3)
      barrel.visible = t < 0.78
      stars.scale.setScalar(1 - ease(t, 0.495, 0.654))
      stars.rotation.z = -0.721 + 1.1 * turn + time * 0.19
      constellation.visible = t > 0.12
      constellation.rotation.set(
        0,
        0.95 * (1 - turn),
        -0.7 + 0.67 * turn + 0.29 * Math.sin(t * 6),
      )
      constellation.position.z = 0.188
      constellation.scale.setScalar(
        ease(t, 0.121, 0.311) * (1 + 1.8 * pulse(t, 0.408, 0.666, 0.96)),
      )
    },
  }
}
