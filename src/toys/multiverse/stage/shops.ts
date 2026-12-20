import {
  type Model,
  type XYZ,
  gold,
  ink,
  red,
  wood,
  mint,
  random,
  pine,
  half,
} from '@/three/clay/shaded/model'
import { gable, lantern, office, shop } from '@/travel/river/buildings'
import { cable } from './ground'

export function registry(m: Model) {
  office(m, true)
}
export function grocer(m: Model) {
  shop(m, true)
}

export function local(
  m: Model,
  [x, y, z]: XYZ,
  s: number,
  coat: string,
  hat: string = ink,
  skin = '#eba071',
) {
  const at = (a: number, b: number, c: number): XYZ => [
    x + a * s,
    y + b * s,
    z + c * s,
  ]
  const size = (a: number, b: number, c: number): XYZ => [a * s, b * s, c * s]
  for (const d of [-1, 1]) {
    m.oval(ink, at(d * 0.12, 0.076, 0.061), size(0.121, 0.089, 0.169))
    m.oval(coat, at(d * 0.263, 0.525, 0), size(0.092, 0.19, 0.104), [
      0.25,
      0,
      0.213 * d,
    ])
    m.oval(skin, at(d * 0.281, 0.38, 0.079), size(0.079, 0.1, 0.079))
  }
  m.drum(
    coat,
    at(0, 0.409, 0),
    0.295 * s,
    0.542 * s,
    undefined,
    0.045,
    0.197 * s,
  )
  m.drum(ink, at(0, 0.306, 0), 0.271 * s, 0.054 * s)
  m.box(gold, at(0, 0.306, 0.268), size(0.083, 0.062, 0.024))
  m.oval(skin, at(0, 0.888, 0), size(0.337, 0.329, 0.32))
  m.oval(hat, at(0, 1.054, -0.043), size(0.352, 0.224, 0.326))
  m.oval(skin, at(0, 0.828, 0.301), size(0.051, 0.051, 0.072))
  for (const d of [-1, 1]) {
    m.oval(ink, at(d * 0.105, 0.898, 0.303), size(0.026, 0.042, 0.022))
    m.oval(skin, at(d * 0.323, 0.867, 0), size(0.059, 0.071, 0.052))
    m.box(ink, at(d * 0.107, 0.99, 0.285), size(0.111, 0.022, 0.041), [
      0,
      d * 0.29,
      -d * 0.13,
    ])
  }
  m.drum(hat, at(0, 1.109, 0), 0.394 * s, 0.056 * s)
  m.drum(
    coat,
    at(0, 1.229, -0.028),
    0.296 * s,
    0.18 * s,
    undefined,
    0.095,
    0.234 * s,
  )
  m.drum(gold, at(0, 1.162, -0.028), 0.301 * s, 0.035 * s)
}
export function crate(m: Model, [x, y, z]: XYZ, s = 1) {
  m.box('#984b32', [x, y + s * 0.5, z], [s, s, s])
  for (const d of [-1, 1]) {
    m.box(
      '#d78c4e',
      [x, y + (0.5 + 0.42 * d) * s, z],
      [1.063 * s, 0.152 * s, 1.06 * s],
    )
    m.box(
      '#dc8c55',
      [x + d * 0.412 * s, y + 0.5 * s, z],
      [0.138 * s, 0.92 * s, 1.05 * s],
    )
    m.box(
      '#eda566',
      [x, y + 0.5 * s, z + d * s * 0.511],
      [0.137 * s, 1.04 * s, 0.041 * s],
      [0, 0, Math.PI / 4],
    )
  }
}
export function skyTown(m: Model) {
  const rnd = random(739)
  for (let i = -6; i <= 6; i++) {
    const x = i * 3.6,
      h = 3 + 4 * rnd(),
      z = -14 - rnd() * 4
    const hue = [pine, '#814553', '#a16554', '#e08a52', '#805e71'][(i + 6) % 5]
    m.box(hue, [x, h * 0.5, z], [3.46, h, 4.02])
    gable(m, [x, h, z], 3.89, 4.39, 1.84, i % 2 ? red : pine, gold)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const y = h - 0.86 - j * 1.52
        m.box(wood, [x + d * 0.69, y, z + 2.01], [0.921, 1.144, 0.19])
        m.box(
          rnd() > 0.37 ? gold : ink,
          [x + d * 0.69, y, z + 2.118],
          [0.679, 0.912, 0.067],
          undefined,
          rnd() > 0.26 ? 1.9 : 0,
        )
        m.box(ink, [x + d * 0.69, y, z + 2.163], [0.056, 0.934, 0.044])
        m.box(ink, [x + d * 0.69, y, z + 2.163], [0.716, 0.054, 0.044])
      }
    }
    if (i % 2 === 0) lantern(m, [x, h - 2.4, z + 2.3], 0.91)
  }
  for (const d of [-1, 1]) {
    m.rod(ink, [d * 12, 0, -9], [d * 12, 6.6, -9], 0.08)
    cable(m, [0, 6.7, -10], [d * 12, 6.6, -9], 14, 1.68)
  }
  m.rod(wood, [0, 0, -10], [0, 7, -10], 0.12)
  m.drum(mint, [0, 6.64, -10], 0.196, 0.28, [half, 0, 0])
}
