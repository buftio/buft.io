import {
  Model,
  type XYZ,
  gold,
  ivory,
  zero,
  random,
} from '../../../three/clay/shaded/model'
import type { Tide } from './island'

export function waterfront(m: Model, tide: Tide) {
  const pick = random(28),
    blue = '#283954',
    dark = '#171f39'
  const farPort = tide.left !== 'marketdata' && tide.right !== 'marketdata'
  const instrument = tide.left !== 'quantori' && tide.right !== 'quantori'
  for (let j = -19; j <= 19; j++) {
    const x = j * 0.487,
      p = pick()
    const w = 0.254 + pick() * 0.297,
      h = 0.242 + p * 0.468 + Math.max(0, 0.195 * Math.cos(x * 1.73))
    const z = -0.733 + 0.438 * Math.sin(2.54 * x)
    m.box(
      p > 0.5 ? blue : '#3c3b54',
      [x, h * 0.464, z],
      [w, h, 0.44],
      zero,
      0,
      0,
    )
    if (p > 0.864) {
      m.drum(blue, [x + 0.04, h + 0.193, z], 0.113, 0.48, zero, 0.098, 0.072, 6)
      m.drum(
        '#782e39',
        [x + 0.04, h + 0.458, z],
        0.16,
        0.317,
        zero,
        0.06,
        0.012,
        6,
      )
    }
    if (j % 3 !== 0)
      m.drum(
        dark,
        [x, h + 0.038, z],
        w * 0.73,
        w * 0.574,
        [0, 0.786, 0],
        0.12,
        0.019,
        4,
      )
    for (let i = 0; i < 3; i++) {
      if (pick() > 0.39)
        m.box(
          pick() > 0.27 ? gold : ivory,
          [x + w * 0.29 * (i - 1), h * 0.52, z + 0.224],
          [0.064, 0.1, 0.032],
          zero,
          2,
          0,
        )
    }
  }
  m.box(blue, [0, 0.019, 0.044], [20.83, 0.256, 0.537])
  for (let j = -20; j <= 20; j++) {
    const h = pick()
    if (h < 0.36) continue
    m.bulb(
      [j * 0.485, 0.16, 0.311],
      0.046,
      0.165 + 0.196 * h,
      h > 0.37 ? '#ffcc7c' : '#ff8b49',
    )
  }
  if (farPort) {
    const x = -2.214
    for (let i = 0; i < 5; i++)
      m.drum(
        i % 2 ? '#bc4246' : '#d9b99e',
        [x, 0.327 + i * 0.218, 0.024],
        0.284 - i * 0.023,
        0.22,
        zero,
        0,
        0.265 - i * 0.023,
        10,
      )
    m.drum(blue, [x, 1.333, 0.024], 0.312, 0.134)
    m.drum('#ffc24d', [x, 1.523, 0.024], 0.163, 0.335, zero, 2)
    m.drum(dark, [x, 1.786, 0.024], 0.314, 0.239, zero, 0.2, 0.065, 9)
    m.bulb([x, 1.539, 0.208], 0.138, tide.beacon ? 1.535 : 0.79)
  }
  if (instrument) {
    const x = 2.095
    m.drum(blue, [x, 0.385, 0], 0.669, 0.752)
    m.oval('#397091', [x, 0.729, 0], [0.64, 0.663, 0.64])
    m.drum(dark, [x, 0.785, 0], 0.721, 0.125)
    m.drum(dark, [x + 0.49, 1.368, 0.222], 0.116, 1.326, [0, 0, -0.948])
    m.drum(gold, [x + 0.977, 1.721, 0.222], 0.16, 0.095, [0, 0, -0.948])
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.428
      const v: XYZ = [x + 0.666 * Math.sin(a), 0.519, 0.666 * Math.cos(a)]
      m.box('#ffd87d', v, [0.163, 0.174, 0.034], [0, a, 0], 2, 0)
    }
  }
  return m.group()
}
