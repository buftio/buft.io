import { stitchedBall } from '../../../cameos/kickabout/ball'
import {
  Model,
  type XYZ,
  ink,
  ivory,
  gold,
  wood,
  copper,
  red,
  pine,
  half,
  zero,
} from '../../../three/clay/shaded/model'
import { COLS, ROWS, colorsFor, type RugDesign } from '../../../carpet/design'

export function runner(
  m: Model,
  design: RugDesign,
  [x, y, z]: XYZ,
  width: number,
) {
  const dyes = colorsFor(design)
  const k = width / (COLS + 1)
  m.box(dyes[0], [x, y, z], [width, k * (ROWS + 1), 0.06])
  m.rod(
    gold,
    [x - 0.56 * width, y + k * 7, z],
    [x + 0.56 * width, y + k * 7, z],
    0.04,
    0.52,
  )
  design.pixels.forEach((h, i) => {
    const col = i % COLS,
      row = Math.floor(i / COLS)
    m.box(
      dyes[h],
      [x + k * (col - 4), y + k * (6 - row), z + 0.04],
      [k * 1.01, k * 0.985, 0.032],
      zero,
      0,
      0,
    )
  })
  for (let i = -8; i <= 8; i++)
    m.rod(
      ivory,
      [x + k * i * 0.55, y - k * 7, z],
      [x + k * i * 0.55, y - k * (7.6 + 0.22 * Math.cos(i)), z + 0.025],
      0.015,
    )
}

export function cat(m: Model, [x, y, z]: XYZ, s: number) {
  const ginger = '#e88335',
    dark = '#9c4436',
    cream = '#ffe2b2'
  const at = (a: number, b: number, c: number): XYZ => [
    x + a * s,
    y + b * s,
    z + c * s,
  ]
  const oval = (t: string, a: XYZ, w: number, h = w, d = w, angle = 0) =>
    m.oval(t, a, [w * s, h * s, d * s], [0, 0, angle])
  oval(ginger, at(-0.12, 0.23, 0), 0.55, 0.31, 0.323)
  oval(cream, at(-0.053, 0.16, 0.176), 0.435, 0.145, 0.2)
  for (let i = 0; i < 3; i++)
    oval(
      dark,
      at(-0.28 - i * 0.12, 0.407 - i * 0.024, 0.194),
      0.033,
      0.114,
      0.036,
      -0.36,
    )
  for (const k of [-1, 1]) {
    oval(cream, at(0.32 + 0.174 * k, 0.071, 0.393), 0.118, 0.071, 0.13)
    const ear = at(0.28 + k * 0.202, 0.514, 0.17)
    m.drum(ginger, ear, 0.137 * s, 0.31 * s, [0, 0, -k * 0.36], 0, 0.022 * s, 4)
    oval(
      '#ed9b78',
      at(0.28 + k * 0.22, 0.544, 0.251),
      0.057,
      0.077,
      0.021,
      -k * 0.36,
    )
  }
  oval(ginger, at(0.28, 0.32, 0.182), 0.346, 0.294, 0.272)
  oval(cream, at(0.28, 0.252, 0.35), 0.261, 0.155, 0.115)
  for (const k of [-1, 1]) {
    m.rod(
      ink,
      at(0.28 + k * 0.055, 0.355, 0.458),
      at(0.28 + k * 0.105, 0.333, 0.455),
      0.018 * s,
    )
    m.rod(
      ink,
      at(0.28 + k * 0.105, 0.333, 0.455),
      at(0.28 + k * 0.164, 0.361, 0.43),
      0.018 * s,
    )
    oval(dark, at(0.28 + k * 0.062, 0.535, 0.358), 0.025, 0.064, 0.02, k * 0.31)
  }
  oval('#783434', at(0.28, 0.272, 0.472), 0.04, 0.03, 0.035)
  for (let i = 0; i < 10; i++) {
    const u = i / 9
    oval(
      i === 9 ? cream : i % 3 === 0 ? dark : ginger,
      at(
        -0.29 - 0.42 * Math.sin(u * 2.67),
        0.136 + 0.037 * Math.cos(u * 6),
        -0.11 + 0.48 * u,
      ),
      0.092,
      0.097,
      0.101,
    )
  }
}

export function pig(m: Model, [x, y, z]: XYZ, s: number, asleep = false) {
  const skin = '#fc9796'
  const at = (a: number, b: number, c: number): XYZ => [
    x + s * a,
    y + s * b,
    z + s * c,
  ]
  m.oval(skin, at(0, 0.38, 0), [s * 0.46, s * 0.412, s * 0.42])
  for (const k of [-1, 1]) {
    m.oval(
      '#d6657e',
      at(k * 0.302, 0.673, -0.034),
      [s * 0.145, s * 0.195, s * 0.08],
      [0, 0, -k * 0.63],
    )
    m.oval('#ffad9a', at(k * 0.197, 0.1, 0.144), [0.118 * s, 0.1 * s, 0.15 * s])
    m.oval(ink, at(k * 0.165, 0.476, 0.39), [
      s * 0.042,
      s * (asleep ? 0.014 : 0.064),
      s * 0.036,
    ])
  }
  m.oval('#ffb296', at(0, 0.32, 0.35), [s * 0.203, s * 0.138, s * 0.15])
  for (const k of [-1, 1])
    m.oval('#9a3d58', at(0.069 * k, 0.329, 0.492), [
      s * 0.03,
      s * 0.043,
      s * 0.022,
    ])
}

export function apprentice(
  m: Model,
  [x, y, z]: XYZ,
  s: number,
  squint = false,
) {
  const at = (a: number, b: number, c: number): XYZ => [
    x + s * a,
    y + s * b,
    z + s * c,
  ]
  for (const k of [-1, 1])
    m.oval('#3d286e', at(k * 0.19, 0.096, 0.047), [
      s * 0.15,
      s * 0.095,
      s * 0.18,
    ])
  m.oval(
    '#9162d6',
    at(0, 0.53, 0),
    [s * 0.53, s * 0.505, s * 0.472],
    zero,
    0.26,
  )
  for (const k of [-1, 1]) {
    if (squint) {
      m.rod(
        '#362058',
        at(k * 0.087, 0.532, 0.503),
        at(k * 0.204, 0.472, 0.492),
        0.031 * s,
      )
      m.rod(
        '#362058',
        at(k * 0.204, 0.472, 0.492),
        at(k * 0.31, 0.538, 0.428),
        0.031 * s,
      )
      continue
    }
    const h = 0.234 * s
    m.oval('#442666', at(0.195 * k, 0.55, 0.38), [0.219 * s, h, s * 0.097])
    m.oval(ivory, at(0.195 * k, 0.55, 0.415), [0.2 * s, h * 0.94, s * 0.106])
    m.oval(ink, at(0.195 * k + 0.035, 0.53, 0.493), [
      0.11 * s,
      h * 0.65,
      s * 0.059,
    ])
    m.oval('#fff7e6', at(0.195 * k + 0.003, 0.6, 0.549), [
      0.045 * s,
      0.053 * s,
      0.021 * s,
    ])
  }
  for (const k of [-1, 1]) {
    m.rod(
      ink,
      at(0.027, 0.232, 0.389),
      at(0.027 + 0.068 * k, 0.27, 0.414),
      0.021 * s,
    )
    m.oval('#ea8caa', at(k * 0.297, 0.304, 0.347), [
      s * 0.069,
      s * 0.034,
      s * 0.039,
    ])
  }
  m.rod('#9963c4', at(0, 0.91, 0), at(0.088, 1.155, 0), s * 0.036)
  m.oval(gold, at(0.086, 1.137, 0), [0.067 * s, 0.07 * s, 0.068 * s], zero, 1.6)
}

export function flask(m: Model, [x, y, z]: XYZ, s: number, tone = '#49eaca') {
  m.drum(pine, [x, y + 0.47 * s, z], s * 0.165, s * 0.85)
  m.oval(
    '#306d88',
    [x, y + 0.33 * s, z],
    [s * 0.392, s * 0.38, s * 0.392],
    zero,
    0.83,
  )
  m.oval(
    tone,
    [x, y + 0.262 * s, z + 0.021 * s],
    [s * 0.395, s * 0.273, s * 0.39],
    zero,
    0.61,
  )
  m.ring('#bbefeb', [x, y + 0.865 * s, z], s * 0.17, [half, 0, 0], true)
  m.drum('#b4724e', [x, y + 0.961 * s, z], s * 0.125, s * 0.168)
  m.ring(gold, [x, y + 0.65 * s, z], s * 0.175, [half, 0, 0])
  m.oval(
    '#f7fbc5',
    [x - 0.178 * s, y + 0.504 * s, z + 0.286 * s],
    [s * 0.087, s * 0.118, s * 0.048],
    [0, 0, -0.52],
    2,
  )
  m.glow([x, y + 0.306 * s, z + 0.39 * s], s * 0.57, tone)
}

const leather = stitchedBall(1)
export function ball(m: Model, at: XYZ, r: number) {
  m.put(leather, ivory, at, [r, r, r], [0.32, 0.36, -0.18], 0.075)
}

export function winding(m: Model, center: XYZ, s: number, angle = 0) {
  const [x, y, z] = center
  const magenta = '#db2878'
  m.oval(magenta, center, [s, s * 0.92, s * 0.88], zero, 0.24)
  for (let i = 0; i < 7; i++) {
    m.ring(
      i % 2 ? '#ff75a8' : '#a52a6e',
      center,
      s * (0.87 + 0.065 * Math.sin(i)),
      [0, angle + i * 0.397, 0.2 * i],
    )
  }
  m.rod(
    gold,
    [x - 0.64 * s, y - 0.8 * s, z],
    [x + 0.7 * s, y + 1.23 * s, z],
    0.048 * s,
  )
}

export function fruitCrate(
  m: Model,
  [x, y, z]: XYZ,
  s: number,
  oranges = true,
) {
  for (let i = 0; i < 2; i++)
    for (const k of [-1, 0, 1]) {
      m.oval(
        oranges ? '#f87925' : red,
        [
          x + (k * 0.309 - i * 0.07) * s,
          y + (0.38 + i * 0.208) * s,
          z + (i * 0.24 - 0.09) * s,
        ],
        [s * 0.206, s * 0.193, s * 0.2],
        zero,
        0.23,
      )
      m.oval(
        '#579a46',
        [
          x + (k * 0.309 - 0.044) * s,
          y + (0.52 + i * 0.203) * s,
          z + (0.24 * i - 0.045) * s,
        ],
        [s * 0.122, s * 0.071, s * 0.08],
        [0, 0, -0.52],
      )
    }
  m.box(wood, [x, y + 0.148 * s, z], [1.16 * s, 0.3 * s, 0.681 * s])
  for (let j = 0; j < 3; j++)
    m.box(
      j % 2 ? copper : '#e18b43',
      [x, y + (0.07 + 0.145 * j) * s, z + 0.348 * s],
      [1.19 * s, 0.122 * s, 0.084 * s],
    )
  for (const k of [-1, 1])
    m.box(
      '#ffb962',
      [x + k * 0.496 * s, y + 0.208 * s, z + 0.4 * s],
      [s * 0.089, s * 0.407, s * 0.04],
    )
}
