import { BufferGeometry, Float32BufferAttribute } from 'three'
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
} from '../../three/clay/shaded/model'
import {
  runner,
  cat,
  apprentice,
  pig,
  flask,
  fruitCrate,
  ball,
  winding,
} from './cargo'
import { banner } from './buildings'
import { silkmoth } from './moth'
import type { Tide } from './island'

function hull(m: Model) {
  const outline = [
    [-1.86, 0.19],
    [-1.755, 0.465],
    [-1.42, 0.682],
    [-0.756, 0.774],
    [0.345, 0.792],
    [1.02, 0.71],
    [1.579, 0.46],
    [1.959, 0.127],
    [2.008, 0],
  ]
  const rim = [
    ...outline,
    ...outline
      .slice(0, -1)
      .reverse()
      .map(([x, z]) => [x, -z]),
  ]
  function layer(
    color: string,
    base: number,
    top: number,
    a: number,
    b: number,
    shine = 0.14,
  ) {
    const xyz: number[] = [],
      idx: number[] = []
    const n = rim.length
    for (const [x, z] of rim) {
      const sheer = 0.274 * Math.pow(Math.max(0, x * 0.495), 3) + 0.062 * x * x
      xyz.push(
        x * a,
        base + sheer * base * 0.694,
        z * a,
        x * b,
        top + sheer * top * 0.694,
        z * b,
      )
    }
    xyz.push(0, top, 0)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      idx.push(i * 2, j * 2, i * 2 + 1, j * 2, j * 2 + 1, i * 2 + 1)
      if (top === 1) idx.push(2 * n, j * 2 + 1, i * 2 + 1)
    }
    const shape = new BufferGeometry()
    shape.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    shape.setIndex(idx)
    shape.computeVertexNormals()
    m.put(shape, color, zero, undefined, zero, shine)
  }
  layer(ink, -0.081, 0.198, 0.746, 0.856)
  layer(copper, 0.197, 0.275, 0.857, 0.911)
  layer(red, 0.275, 0.824, 0.91, 1.02)
  layer(ivory, 0.821, 0.914, 1.025, 1.013)
  layer(gold, 0.912, 1, 1.017, 0.991, 0.38)
}

function cabin(m: Model) {
  m.box('#aa4433', [-0.662, 1.182, 0.036], [1.43, 0.428, 1.154])
  m.box(ivory, [-0.673, 1.633, 0.036], [1.356, 0.887, 1.093])
  for (const q of [-1, 1]) {
    for (const j of [-1, 1]) {
      m.box(
        pine,
        [-0.674 + j * 0.3, 1.69, q * 0.542 + 0.035],
        [0.555, 0.597, 0.063],
      )
      m.box(
        '#ffd883',
        [-0.674 + j * 0.3, 1.693, q * 0.551 + 0.042 * q + 0.035],
        [0.447, 0.486, 0.037],
        zero,
        2,
      )
    }
    m.box(
      '#ffd092',
      [-0.673 + q * 0.68, 1.686, 0.033],
      [0.052, 0.481, 0.821],
      zero,
      2,
    )
    m.box(pine, [-0.673 + q * 0.716, 1.7, 0.033], [0.06, 0.619, 0.076])
    for (let i = -1; i < 2; i++) {
      const x = i * 0.876 - 0.342,
        z = q * (0.864 - 0.062 * Math.abs(i))
      m.rod('#e69849', [x, 0.92, z * 0.883], [x, 0.73, z], 0.041)
      m.ring(ink, [x, 0.562, z], 0.209, [q * -0.156, 0, 0], true)
      m.ring('#ce805c', [x, 0.559, z + 0.017 * q], 0.164, [-q * 0.156, 0, 0])
    }
  }
  m.glow([-0.69, 1.664, 0.856], 1.078, '#ff8935')
  m.box(pine, [-0.671, 2.103, 0.047], [1.664, 0.161, 1.35], zero, 0.25)
  m.box('#447678', [-0.701, 2.19, 0.047], [1.533, 0.072, 1.227])
  m.drum(ink, [-1.068, 2.459, 0.12], 0.198, 0.594, [0, 0, 0.117])
  m.drum(red, [-1.103, 2.709, 0.12], 0.229, 0.207, [0, 0, 0.117])
  m.drum(gold, [-1.111, 2.822, 0.12], 0.239, 0.056, [0, 0, 0.117])
  m.drum(ink, [-1.118, 2.865, 0.12], 0.169, 0.034)
  banner(m, [-0.438, 2.093, 0.011], 0.911, red)
  m.drum(wood, [1.691, 1.363, 0], 0.113, 0.421)
  m.bulb([1.693, 1.622, 0], 0.144, 1.089)
  m.bulb([-1.613, 1.212, 0.09], 0.087, 0.451, '#ff4b2e')
  for (const k of [-1, 1]) {
    const a: XYZ = [1.681, 1.503, 0],
      b: XYZ = [1.216, 1.428, k * 0.474]
    m.rod(ivory, a, b, 0.029)
    m.rod(ivory, b, [1.194, 1.098, k * 0.474], 0.027)
  }
}

function load(m: Model, tide: Tide) {
  switch (tide.from) {
    case 'akts':
      m.box(wood, [0.712, 1.59, -0.206], [1.075, 1.237, 0.622])
      runner(m, tide.design, [0.74, 1.757, 0.158], 1.142)
      break
    case 'glite':
      ball(m, [0.72, 1.69, 0.143], 0.686)
      break
    case 'sperasoft':
      m.box(wood, [0.706, 1.281, 0.143], [1.181, 0.568, 0.713])
      for (const x of [0.268, 1.142])
        m.box(gold, [x, 1.281, 0.143], [0.138, 0.606, 0.751])
      ball(m, [0.726, 1.95, 0.149], 0.478)
      break
    case 'kontur':
      fruitCrate(m, [0.721, 1.03, 0.118], 1.39, tide.oranges)
      break
    case 'marketdata':
      if (tide.atDesk) {
        m.box(
          ivory,
          [0.756, 1.62, 0.108],
          [1.426, 1.016, 0.132],
          [-0.312, 0, -0.167],
        )
        for (const k of [-1, 1])
          m.rod(
            copper,
            [0.806 + k * 0.696, 2.107 - 0.118 * k, 0.061],
            [0.779, 1.559, 0.25],
            0.028,
          )
        m.drum(red, [0.755, 1.613, 0.275], 0.162, 0.115, [half - 0.31, 0, 0])
      } else cat(m, [0.818, 1.024, 0.109], 1.306)
      break
    case 'yandex':
      pig(m, [0.704, 1.021, 0.065], 1.358)
      break
    case 'quantori':
      flask(m, [0.722, 1.064, 0.138], 1.448)
      break
    case 'lumiprobe':
      apprentice(m, [0.745, 1.012, 0.016], 1.325)
      break
    case 'epam':
      winding(m, [0.731, 1.661, 0.115], 0.666, -0.286)
      break
    default:
      tide.from satisfies never
  }
}

export function tug(m: Model) {
  hull(m)
  cabin(m)
}

export function ferry(m: Model, tide: Tide) {
  tug(m)
  load(m, tide)
  const root = m.group()
  const moth = tide.from === 'quantori' ? silkmoth(m.finish) : undefined
  if (moth) {
    moth.root.scale.setScalar(0.684)
    root.add(moth.root)
  }
  return {
    root,
    sail(time: number, x: number, interest: number) {
      root.position.set(
        x,
        0.032 + 0.049 * Math.sin(time * 2.044),
        6.364 + 0.251 * Math.sin(time * 0.659),
      )
      root.rotation.set(
        0.055 * Math.cos(time * 1.64),
        -0.23 + 0.117 * Math.cos(time * 0.7),
        0.054 * Math.sin(time * 1.454),
      )
      root.scale.setScalar(1 + 0.072 * interest)
      if (moth) {
        moth.root.position.set(
          0.861 + 0.27 * Math.sin(2.343 * time),
          2.983 + 0.183 * Math.sin(3.213 * time),
          0.457,
        )
        moth.root.rotation.z = -0.18 + 0.26 * Math.sin(2.122 * time)
        moth.fold(0.55 - 0.525 * Math.cos(13 * time))
      }
    },
  }
}
