import {
  Model,
  ink,
  pine,
  red,
  gold,
  copper,
  ivory,
  wood,
  half,
  zero,
  type XYZ,
} from '../../../three/clay/shaded/model'
import { banner, gable, lantern } from './buildings'
import { ball } from './cargo'

export function lighthouse(m: Model, beacon: boolean) {
  m.part('east')
  const cx = 0.46,
    cz = -0.38
  const at = (h: number): XYZ => [cx, h, cz]
  m.drum('#49677b', at(0.84), 1.21, 0.55, zero, 0.2, 1.01)
  for (let j = 0; j < 5; j++) {
    const r = 0.95 - j * 0.076
    m.drum(
      j % 2 === 1 ? red : ivory,
      at(1.19 + j * 0.545),
      r,
      0.554,
      zero,
      0.04,
      r - 0.076,
      24,
    )
    if (j % 2 === 1) {
      m.oval(ink, [cx, 1.235 + j * 0.545, cz + r - 0.02], [0.16, 0.22, 0.062])
      m.bulb([cx, 1.23 + j * 0.545, cz + r + 0.014], 0.096, 0.45)
    }
  }
  m.part('roof')
  m.drum(pine, at(3.776), 0.66, 0.244, zero, 0.31, 1.043)
  m.drum(ink, at(3.93), 1.09, 0.134)
  m.drum('#fed775', at(4.354), 0.59, 0.732, zero, 2, 0.59, 10)
  for (let j = 0; j < 10; j++) {
    const a = j * Math.PI * 0.2
    const p = (r: number, y: number): XYZ => [
      cx + Math.cos(a) * r,
      y,
      cz + Math.sin(a) * r,
    ]
    m.rod(pine, p(0.591, 3.916), p(0.591, 4.717), 0.039)
    m.rod(copper, p(1, 3.98), p(1, 4.294), 0.031)
  }
  m.ring(gold, at(4.301), 1, [half, 0, 0])
  m.drum(red, at(4.916), 0.887, 0.54, zero, 0.34, 0.172, 16)
  m.ring(ink, at(4.69), 0.818, [half, 0, 0])
  m.oval(gold, at(5.239), [0.14, 0.205, 0.14], zero, 0.77)
  m.glow([cx, 4.356, 0.31], beacon ? 2.47 : 1.68, '#ffd280')
  m.part('west')
  m.box('#df9262', [-1.18, 1.357, 0.078], [1.65, 1.4, 1.784])
  gable(m, [-1.18, 2.017, 0.078], 1.838, 2.091, 0.679, pine, ink)
  m.box(wood, [-1.18, 1.19, 0.974], [0.63, 1.035, 0.083])
  m.box('#ffc976', [-1.18, 1.421, 1.025], [0.466, 0.37, 0.021], zero, 2)
  lantern(m, [-1.792, 1.544, 1.002], 0.72)
  m.part('front')
  for (const k of [-1, 1]) {
    const x = 1.771 + 0.266 * k
    m.box(wood, [x, 0.976, 0.88], [0.556, 0.561, 0.586])
    m.box('#f5b363', [x, 1.017, 0.88], [0.12, 0.58, 0.598])
  }
  m.ring('#eff0d0', [0.465, 1.198, 1.12], 0.356, [0.14, 0, 0], true)
  for (const k of [-1, 1]) {
    m.box(red, [0.465 + k * 0.342, 1.207, 1.125], [0.17, 0.21, 0.19])
    m.box(red, [0.465, 1.205 + k * 0.34, 1.131], [0.2, 0.175, 0.188])
  }
}

export function castle(m: Model) {
  const stone = '#edd2a2',
    tiles = '#22b1ae'
  function tower(x: number, z: number, r: number, top: number, flag = false) {
    const p = (y: number): XYZ => [x, y, z]
    m.drum(stone, p((top + 0.56) / 2), r, top - 0.56, zero, 0.115, r * 0.92, 14)
    m.drum(gold, p(top - 0.332), r * 1.055, 0.091)
    m.drum(pine, p(top), r * 1.219, 0.153)
    m.oval(
      tiles,
      p(top + 0.183 * r),
      [r * 1.203, r * 1.18, r * 1.203],
      zero,
      0.523,
    )
    m.drum(
      tiles,
      p(top + r * 1.288),
      r * 0.64,
      r * 0.722,
      zero,
      0.423,
      0.08,
      16,
    )
    m.ring(gold, p(top + r * 0.718), r * 1.018, [half, 0, 0])
    m.oval(gold, p(top + r * 1.674), [0.118, 0.173, 0.118], zero, 0.7)
    if (flag) banner(m, p(top + r * 1.75), 0.762, '#cd3264')
    for (const a of [-0.99, 0, 0.99]) {
      const w = (d: number): XYZ => [
        x + Math.sin(a) * (r * 0.93 + d),
        top - 0.674,
        z + Math.cos(a) * (r * 0.93 + d),
      ]
      m.oval(ink, w(0), [0.114, 0.253, 0.086], [0, a, 0])
      m.oval('#ffcd78', w(0.039), [0.079, 0.184, 0.071], [0, a, 0], 2)
    }
  }
  m.part('roof')
  tower(-0.04, -0.575, 0.743, 3.291, true)
  for (const k of [-1, 1]) {
    m.part(k < 0 ? 'west' : 'east')
    m.box(stone, [0.855 * k, 1.46, -0.14], [1.666, 1.81, 2.145], zero, 0, 0)
    m.box(pine, [0.017 * k, 1.46, -0.14], [0.026, 1.81, 2.14], zero, 0, 0)
    for (const y of [0.79, 2.15]) {
      m.box(gold, [0.011 * k, y, -0.14], [0.021, 0.093, 2.14], zero, 0.4, 0)
      m.box(copper, [0.55 * k, y, 0.939], [1.092, 0.089, 0.052], zero, 0.18)
    }
    for (const z of [-0.85, -0.14, 0.57]) {
      m.oval(ink, [0.011 * k, 1.48, z], [0.021, 0.44, 0.188])
      m.oval('#ffc267', [0.007 * k, 1.48, z], [0.022, 0.37, 0.13], zero, 1.52)
    }
    tower(k * 1.395, -0.578, 0.505, 2.668, k === 1)
    tower(k * 1.54, 0.878, 0.44, 2.157)
    m.box(tiles, [0.881 * k, 1.84, 0.971], [0.398, 1.224, 0.135])
  }
  m.part('sign')
  for (let i = -2; i <= 2; i++)
    m.box(stone, [i * 0.448, 2.431, 0.873], [0.28, 0.323, 0.319])
  m.drum('#482536', [0, 1.47, 0.951], 0.595, 0.201, [half, 0, 0])
  m.box('#482536', [0, 1.108, 0.951], [1.189, 0.871, 0.211])
  m.oval('#ffcb6b', [0, 1.294, 0.974], [0.433, 0.582, 0.099], zero, 2)
  m.glow([0, 1.13, 1.14], 1.19, '#ffa92d')
  m.part('front')
  for (const k of [-1, 1]) lantern(m, [k * 0.777, 0.949, 1.406], 0.832)
}

export function stadium(m: Model) {
  m.box('#707599', [0, 0.894, 0], [4.588, 0.49, 3.117])
  m.box('#327862', [0, 1.128, 0], [4.465, 0.196, 3.034])
  for (let i = -2; i <= 2; i++)
    m.box(
      '#4ba476',
      [0.884 * i, 1.234, 0],
      [0.439, 0.029, 2.777],
      zero,
      0.02,
      0,
    )
  m.ring(ivory, [0, 1.267, 0], 0.672, [half, 0, 0])
  m.part('roof')
  for (let i = 0; i < 5; i++) {
    m.box(
      i % 2 ? red : '#285976',
      [0, 1.362 + 0.213 * i, -0.51 - 0.28 * i],
      [4.59, 0.277, 0.348],
    )
    for (let j = 0; j < 13; j++) {
      const hue = [red, '#f9944b', ivory, '#272840', '#4486bd', gold][
        (i * 13 + j * 5) % 6
      ]
      m.oval(
        hue,
        [j * 0.335 - 2, 1.56 + 0.213 * i, -0.456 - 0.28 * i],
        [0.121, 0.164, 0.11],
      )
    }
  }
  m.box(pine, [0, 2.779, -1.63], [4.966, 0.18, 1.661], [-0.153, 0, 0])
  m.box('#f49847', [0, 2.899, -0.797], [5.016, 0.13, 0.11])
  for (const k of [-1, 1]) {
    m.part('roof')
    m.rod(ink, [k * 1.921, 1.46, -1.569], [k * 1.921, 3.916, -1.556], 0.083)
    m.box(
      '#49576f',
      [k * 1.921, 3.968, -1.557],
      [1.313, 0.754, 0.184],
      [0, -k * 0.193, 0],
    )
    for (let i = -1; i <= 1; i++)
      for (const r of [-1, 1]) {
        m.bulb(
          [k * 1.92 + i * 0.368, 3.962 + r * 0.166, -1.39 + i * 0.073 * k],
          0.127,
          0.714,
          '#fff8d4',
        )
      }
    m.part(k < 0 ? 'west' : 'east')
    for (const z of [0.012, 0.987])
      m.rod(ivory, [k * 1.999, 1.13, z], [k * 1.999, 1.873, z], 0.05)
    m.rod(ivory, [k * 1.999, 1.873, 0.012], [k * 1.999, 1.873, 0.987], 0.05)
  }
  m.part('roof')
  banner(m, [-0.37, 2.826, -1.68], 1.081, red)
  m.part('front')
  ball(m, [0, 1.745, 0.861], 0.904)
  for (let j = -5; j <= 5; j++)
    m.box(j % 2 ? red : ivory, [j * 0.385, 0.893, 1.596], [0.381, 0.38, 0.162])
}
