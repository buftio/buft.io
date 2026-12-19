import { IcosahedronGeometry } from 'three'
import type { RugDesign } from '../../carpet/design'
import type { ProjectId } from '../../lib/projects'
import {
  Model,
  gold,
  pine,
  ink,
  copper,
  ivory,
  wood,
  half,
  shadow,
  random,
  zero,
  type XYZ,
} from '../../three/clay/shaded/model'
import {
  café,
  shop,
  lantern,
  dome,
  conservatory,
  office,
  mill,
} from './buildings'
import { castle, lighthouse, stadium } from './landmarks'
import { silkmoth } from './moth'

export type Tide = {
  from: ProjectId
  left: ProjectId
  right: ProjectId
  design: RugDesign
  beacon: boolean
  dawn: boolean
  oranges: boolean
  atDesk: boolean
}

const pebble = new IcosahedronGeometry(1, 0)
function spruce(m: Model, [x, y, z]: XYZ, s: number) {
  m.rod(wood, [x, y, z], [x, y + 1.48 * s, z], 0.135 * s)
  for (let j = 0; j < 4; j++) {
    const v = 1 - j * 0.173
    m.drum(
      ['#1e3f49', '#20525a', '#286570', '#398383'][j],
      [x, y + s * (1.15 + j * 0.62), z],
      0.873 * v * s,
      1.379 * s,
      [0, j * 0.64, 0],
      0.06,
      0.032,
      9,
    )
  }
}
function dock(m: Model, side: number) {
  const r = random(69 + side)
  const bare = side * -1
  spruce(m, [bare * 1.972, 0.25, -1.308], 0.958)
  spruce(m, [bare * 2.651, 0.285, -0.618], 0.679)
  spruce(m, [side * 1.984, 0.352, -1.422], 0.781)
  for (let j = 0; j < 23; j++) {
    const a = (j * 2 * Math.PI) / 23
    const x = 2.604 * Math.cos(a)
    const z = 1.78 * Math.sin(a)
    const stone = ['#3b3d54', '#5d5765', '#494a5e', '#844d44'][j % 4]
    m.put(
      pebble,
      stone,
      [x, 0.073, z],
      [0.526 + r() * 0.253, 0.343 + r() * 0.28, 0.376 + r() * 0.28],
      [r(), r(), r()],
    )
    if (j < 13 && Math.abs(x) > 2.05) {
      m.oval(
        j % 2 === 1 ? '#567856' : '#c26337',
        [x, 0.43, z],
        [0.322, 0.214 + r() * 0.203, 0.352],
      )
    }
  }
  m.box('#473542', [0, 0.32, 0.03], [5.279, 0.436, 3.692], zero, 0.083, 2)
  m.box(wood, [0, 0.496, 0.03], [5.379, 0.218, 3.828])
  for (let j = -6; j <= 6; j++) {
    m.box(
      j % 2 ? '#c27f56' : '#cd915b',
      [j * 0.417, 0.604, 0.03],
      [0.406, 0.121, 3.88],
    )
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const x = (2.498 - j * 0.944) * s
      m.drum(shadow, [x, 0.438, 1.958], 0.117, 0.852)
      m.drum(copper, [x, 0.828, 1.958], 0.141, 0.134)
      m.ring(ivory, [x, 0.723, 1.958], 0.112, [half, 0, 0])
    }
    for (let j = 0; j < 4; j++) {
      const at = (i: number): XYZ => [
        (2.498 - i * 0.237) * s,
        0.754 - 0.254 * Math.sin(i * 0.785),
        2.04,
      ]
      m.rod('#f8cb8f', at(j), at(j + 1), 0.027)
    }
    for (const j of [-1, 1]) {
      const x = j * 2.5,
        z = s * 1.45
      m.drum(shadow, [x, 0.57, z], 0.095, 0.948)
      m.drum(gold, [x, 0.976, z], 0.115, 0.147)
      if (j === side && s === 1) lantern(m, [x, 1.267, z])
    }
  }
  m.ring(ink, [0.98, 0.341, 2.113], 0.271, [0.21, 0.064, -0.175], true)
  m.ring('#d5703c', [0.98, 0.341, 2.125], 0.271, [0.21, 0.064, -0.175])
  for (let j = 0; j < 6; j++)
    m.box(
      j % 2 ? '#aa6544' : '#c9814a',
      [-0.088, 0.46 - 0.042 * j, 1.924 + 0.131 * j],
      [1.343, 0.155, 0.236],
    )
  for (const s of [-1, 1]) {
    m.drum(shadow, [0.68 * s, 0.298, 2.54], 0.09, 0.66)
    m.drum(pine, [0.68 * s, 0.568, 2.54], 0.126, 0.102)
    m.bulb([0.68 * s, 0.681, 2.54], 0.078, 0.448)
  }
}

export function island(m: Model, side: number, state: Tide) {
  const id = side === 1 ? state.left : state.right
  dock(m, side)
  switch (id) {
    case 'akts':
      mill(m, state.design)
      break
    case 'glite':
      café(m)
      break
    case 'sperasoft':
      stadium(m)
      break
    case 'kontur':
      shop(m, state.oranges)
      break
    case 'marketdata':
      lighthouse(m, state.beacon)
      break
    case 'yandex':
      office(m, !state.atDesk)
      break
    case 'quantori':
      dome(m)
      break
    case 'lumiprobe':
      conservatory(m)
      break
    case 'epam':
      castle(m)
      break
    default:
      id satisfies never
  }
  const root = m.group()
  const moth = id === 'lumiprobe' ? silkmoth(m.finish) : undefined
  if (moth) {
    moth.root.scale.setScalar(0.732)
    root.add(moth.root)
  }
  return {
    root,
    stir(t: number, attention: number) {
      root.rotation.y = side * (0.309 - 0.089 * attention)
      root.scale.setScalar(1 + attention * 0.056)
      if (moth) {
        moth.root.position.set(
          -0.785 + 0.818 * Math.cos(t * 0.748),
          4.132 + 0.251 * Math.sin(t * 1.57),
          1.64 + 0.238 * Math.cos(t * 1.3),
        )
        moth.root.rotation.set(
          -0.151,
          0.42 * Math.sin(t * 1.35),
          0.257 * Math.sin(0.828 * t),
        )
        moth.fold(0.456 - 0.452 * Math.cos(12 * t))
      }
    },
  }
}
