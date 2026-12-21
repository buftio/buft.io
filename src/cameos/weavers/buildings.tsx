'use client'

import type { ReactNode } from 'react'
import { Practicals, type Glow } from '../../three/props/practicals'
import {
  Instanced,
  type GroupProps,
  type Item,
} from '../../three/clay/primitives'
import {
  Studio,
  studio,
  piece,
  plum,
  walnut,
  honey,
  ivory,
  madder,
  jade,
  quarterTurn,
} from './studio'

const thread = [madder, '#328e88', honey, '#405780', '#e77854']
const sides = [-1, 1]
const eaves = Math.atan2(0.7, 1.2)

function lamp(
  model: ReturnType<typeof studio>,
  x: number,
  y: number,
  z: number,
) {
  model.cylinders.push(
    piece(plum, [x, y + 0.15, z], [0.035, 0.24, 0.035]),
    piece(honey, [x, y - 0.113, z], [0.119, 0.047, 0.119]),
  )
  model.beads.push(piece(walnut, [x, y + 0.098, z], [0.214, 0.116, 0.214]))
  model.lights.push(
    piece('#ffb13f', [x, y, z], [0.171, 0.234, 0.171]),
    piece('#fff4bc', [x, y + 0.005, z + 0.032], [0.134, 0.189, 0.145]),
  )
}

function diamond(
  model: ReturnType<typeof studio>,
  x: number,
  y: number,
  z: number,
  size: number,
) {
  model.slats.push(
    piece(honey, [x, y, z], [size, size, 0.038], [0, 0, Math.PI / 4]),
    piece(
      madder,
      [x, y, z + 0.022],
      [size * 0.6, size * 0.6, 0.018],
      [0, 0, Math.PI / 4],
    ),
    piece(
      ivory,
      [x, y, z + 0.034],
      [size * 0.25, size * 0.25, 0.015],
      [0, 0, Math.PI / 4],
    ),
  )
}

const mill = studio()
const canopy = studio()
const frame = studio()
const roof: Item[] = []
mill.boxes.push(
  piece(walnut, [0, 0.047, 0.075], [3.63, 0.12, 2.16]),
  piece('#f0b775', [0, 0.122, 0.075], [3.6, 0.046, 2.14]),
  piece(plum, [0, 0.84, -0.93], [3.6, 1.57, 0.14]),
)
canopy.boxes.push(
  piece(jade, [0, 1.442, 0.943], [3.62, 0.354, 0.151]),
  piece(plum, [0, 1.278, 1.017], [3.67, 0.08, 0.133]),
  piece(honey, [0, 1.617, 1.013], [3.74, 0.066, 0.111]),
)
for (const side of sides) {
  mill.boxes.push(
    piece('#e18d61', [side * 1.74, 0.805, 0], [0.127, 1.6, 2]),
    piece(walnut, [side * 1.729, 0.712, 1.035], [0.157, 1.324, 0.148]),
    piece(honey, [side * 1.729, 1.16, 1.035], [0.18, 0.082, 0.171]),
    piece(jade, [side * 1.729, 0.221, 1.035], [0.193, 0.222, 0.184]),
  )
  lamp(mill, side * 1.49, 1.056, 1.076)
}
for (let n = 0; n < 4; n++) {
  const z = n * 0.409 - 0.611
  mill.slats.push(piece(plum, [1.811, 0.875, z], [0.034, 0.797, 0.371]))
  for (const s of sides) {
    mill.slats.push(
      piece('#ffba56', [1.833, 0.875, z + s * 0.079], [0.021, 0.7, 0.13]),
      piece('#ffe8a1', [1.846, 0.984, z + s * 0.079], [0.012, 0.417, 0.124]),
    )
  }
}
for (let i = 0; i < 3; i++) {
  const x = -1.2 + i * 1.2
  roof.push(piece('#a33740', [x - 0.6, 1.6, 0], [1.2, 0.7, 2.1]))
  canopy.boxes.push(
    piece('#db5038', [x, 1.95, 0], [1.401, 0.076, 2.159], [0, 0, eaves]),
    piece('#762535', [x + 0.586, 2.298, 0], [0.092, 0.085, 2.194]),
    piece(walnut, [x + 0.617, 1.94, 0], [0.058, 0.603, 1.778]),
  )
  for (let n = 0; n <= 6; n++) {
    canopy.slats.push(
      piece(
        '#f78650',
        [x - 0.024, 1.99, n * 0.345 - 1.035],
        [1.386, 0.025, 0.031],
        [0, 0, eaves],
      ),
    )
  }
  for (let n = 0; n < 5; n++) {
    canopy.slats.push(
      piece(
        '#f9c969',
        [x + 0.656, 1.945, n * 0.343 - 0.686],
        [0.02, 0.48, 0.296],
      ),
    )
  }
  diamond(canopy, x + 0.292, 1.834, 1.064, 0.175)
}
for (const [y, diameter, height, color] of [
  [2.167, 0.335, 0.8, walnut],
  [2.381, 0.346, 0.074, ivory],
  [2.535, 0.415, 0.09, madder],
  [2.584, 0.274, 0.021, plum],
] as const)
  canopy.cylinders.push(
    piece(color, [1.45, y, -0.6], [diameter, height, diameter]),
  )

// Keep the warp at the front of the cutaway, where the roof can't hide it.
for (const s of sides) {
  frame.boxes.push(
    piece(walnut, [s * 0.963, 0.688, 0.564], [0.124, 1.132, 0.135]),
  )
  mill.boxes.push(piece(plum, [s * 0.963, 0.191, 0.641], [0.195, 0.113, 0.638]))
  frame.beads.push(piece(honey, [s * 0.963, 1.112, 0.64], 0.097))
}
frame.boxes.push(
  piece(walnut, [0, 1.108, 0.569], [2.152, 0.143, 0.173]),
  piece(honey, [0, 1.109, 0.659], [1.748, 0.057, 0.029]),
  piece('#482739', [0, 0.734, 0.498], [1.78, 0.727, 0.082]),
)
mill.boxes.push(
  piece(jade, [1.367, 0.278, 0.666], [0.535, 0.307, 0.665]),
  piece(honey, [1.367, 0.439, 0.666], [0.567, 0.056, 0.692]),
)
for (let i = 0; i < 3; i++) {
  const x = 1.36 + (i - 1) * 0.166
  const z = i === 1 ? 0.586 : 0.666
  mill.cylinders.push(
    piece(walnut, [x, 0.603, z], [0.056, 0.275, 0.056]),
    piece(thread[i], [x, 0.586, z], [0.144, 0.207, 0.144]),
    piece(ivory, [x, 0.698, z], [0.154, 0.027, 0.154]),
  )
}
// Keep the weaver's tea out of the light of the hanging lamp.
const tea: [number, number, number] = [1.19, 0.633, 0.92]
export const weaversTea = [[...tea, 0.49]] as const
mill.cylinders.push(
  piece(ivory, [tea[0], 0.549, tea[2]], [0.166, 0.164, 0.166]),
  piece(walnut, tea, [0.131, 0.009, 0.131]),
)
mill.beads.push(
  piece(ivory, [tea[0] + 0.094, 0.551, tea[2]], [0.077, 0.097, 0.056]),
)

const roller = [
  piece('#b96640', [0, 0, 0], [0.192, 2.031, 0.192], [0, 0, quarterTurn]),
  ...sides.flatMap((s) => [
    piece(plum, [s * 1.051, 0, 0], [0.266, 0.095, 0.266], [0, 0, quarterTurn]),
    piece(
      honey,
      [s * 1.106, 0.064, 0],
      [0.071, 0.086, 0.071],
      [0, 0, quarterTurn],
    ),
  ]),
]

const fixtures: Glow[] = [
  ...sides.map((s): Glow => ({
    position: [s * 1.49, 1.05, 1.076],
    radius: 1.02,
    color: '#ff9141',
    strength: 0.86,
  })),
  ...[-0.55, 0, 0.55].map((z): Glow => ({
    position: [1.85, 0.88, z],
    radius: 0.63,
    color: '#ffa139',
    strength: 0.48,
  })),
]
const millLights: Glow[] = [
  {
    position: [-1.65, 2.24, -0.75],
    radius: 1.46,
    bias: 0.06,
    color: '#ffad55',
    strength: 0.74,
  },
  ...fixtures,
]
const shopLights: Glow[] = [
  {
    position: [-1.357, 1.268, 0.952],
    radius: 0.9,
    color: '#ff993e',
    strength: 0.95,
  },
  {
    position: [0.55, 1.15, 0.86],
    radius: 1.36,
    color: '#ff8428',
    strength: 0.48,
  },
]
const storageLights: Glow[] = [
  {
    position: [0, 1.39, 0.917],
    radius: 0.87,
    color: '#ff9d37',
    strength: 0.97,
  },
  ...sides.map((s): Glow => ({
    position: [s * 1.066, 1.254, 0.77],
    radius: 0.67,
    color: '#ffa139',
    strength: 0.48,
  })),
]

// A closed mill stays batched. The workshop hinges the canopy and raises the loom.
const closedMill = studio()
for (const key of Object.keys(mill) as (keyof typeof mill)[])
  closedMill[key].push(...mill[key], ...canopy[key], ...frame[key])

// The painted sun already glows behind the workshop. A second halo here
// would leave a bright spot on the inside of the open canopy.
const workshopLights = fixtures.map((light) => ({
  ...light,
  bias: light.radius * 0.68,
}))

export function Mill({
  cutaway,
  ...props
}: GroupProps & {
  cutaway?: (lid: ReactNode, loom: ReactNode) => ReactNode
}) {
  const gables = <Instanced shape="wedge" items={roof} />
  return (
    <group {...props} name="mill">
      <Studio model={cutaway ? mill : closedMill} />
      <Practicals lights={cutaway ? workshopLights : millLights} />
      {cutaway
        ? cutaway(
            <>
              <Studio model={canopy} />
              {gables}
            </>,
            <Studio model={frame} />,
          )
        : gables}
      <group name="loom-roller" position={[0, 0.364, 0.728]}>
        <Instanced shape="cylinder" items={roller} />
      </group>
    </group>
  )
}

const warehouse = studio()
warehouse.boxes.push(
  piece('#e6a86e', [0, 0.85, -0.15], [3, 1.7, 1.7]),
  piece(plum, [0, 1.741, -0.15], [3.184, 0.154, 1.894]),
  piece(jade, [0, 1.846, -0.15], [3.2, 0.152, 1.891]),
  piece('#284450', [0, 0.697, 0.71], [1.334, 1.416, 0.09]),
  piece(walnut, [0, 1.495, 0.733], [1.545, 0.182, 0.151]),
)
for (let i = -5; i <= 5; i++) {
  warehouse.boxes.push(
    piece('#31837b', [i * 0.297, 1.933, -0.15], [0.274, 0.071, 1.836]),
  )
}
for (const s of sides) {
  warehouse.boxes.push(
    piece(jade, [s * 0.298, 0.68, 0.765], [0.548, 1.319, 0.08]),
    piece(plum, [s * 1.066, 1.254, 0.718], [0.493, 0.547, 0.063]),
  )
  for (const t of sides)
    warehouse.slats.push(
      piece(
        '#ffc76a',
        [s * 1.066 + t * 0.105, 1.254, 0.762],
        [0.169, 0.447, 0.037],
      ),
    )
  warehouse.beads.push(piece(honey, [s * 0.081, 0.656, 0.823], 0.093))
  diamond(warehouse, s * 0.309, 0.972, 0.818, 0.184)
}
lamp(warehouse, 0, 1.39, 0.917)
for (let i = 0; i < 6; i++) {
  const x = [-1.31, -1.01, -0.71, -1.16, -0.86, -1.01][i]
  const y = [0.148, 0.148, 0.148, 0.402, 0.402, 0.655][i]
  warehouse.cylinders.push(
    piece(
      thread[i % 5],
      [x, y, 0.801],
      [0.295, 0.238, 0.295],
      [quarterTurn, 0, 0],
    ),
    piece(ivory, [x, y, 0.926], [0.196, 0.023, 0.196], [quarterTurn, 0, 0]),
    piece(walnut, [x, y, 0.941], [0.104, 0.015, 0.104], [quarterTurn, 0, 0]),
  )
}
for (const [x, y] of [
  [0.9, 0.186],
  [1.286, 0.186],
  [1.085, 0.56],
]) {
  warehouse.boxes.push(piece('#be7147', [x, y, 0.882], 0.374))
  warehouse.slats.push(
    piece(honey, [x, y, 0.882], [0.087, 0.384, 0.383]),
    piece(ivory, [x - 0.101, y + 0.062, 1.072], [0.091, 0.065, 0.016]),
  )
}

export function Warehouse({
  diffuse,
  ...props
}: GroupProps & { diffuse?: boolean }) {
  return (
    <group {...props} name="warehouse">
      <Studio model={warehouse} />
      <Practicals lights={storageLights} diffuse={diffuse} />
    </group>
  )
}

const shop = studio()
shop.boxes.push(
  piece('#ffcf98', [0, 0.95, -0.15], [3, 1.9, 1.7]),
  piece(madder, [0, 1.98, -0.15], [3.224, 0.176, 1.896]),
  piece('#f4945b', [0, 2.072, -0.15], [2.978, 0.064, 1.678]),
  piece(walnut, [0, -0.014, 0.025], [3.311, 0.076, 2.07]),
  piece(plum, [0.55, 1.02, 0.72], [1.555, 1.152, 0.092]),
  piece('#ffad52', [0.55, 1.021, 0.768], [1.376, 0.982, 0.048]),
  piece(plum, [-0.85, 0.845, 0.719], [0.831, 1.571, 0.087]),
  piece(jade, [-0.85, 0.805, 0.77], [0.681, 1.464, 0.069]),
  piece(plum, [0, 2.274, 0.613], [1.86, 0.461, 0.145]),
  piece(jade, [0, 2.274, 0.694], [1.771, 0.382, 0.049]),
)
for (let i = -2; i <= 2; i++)
  diamond(shop, i * 0.322, 2.274, 0.724, i === 0 ? 0.237 : 0.141)
diamond(shop, -0.85, 0.939, 0.818, 0.309)
shop.beads.push(piece(honey, [-0.618, 0.627, 0.826], 0.086))
for (let i = 0; i < 9; i++) {
  const x = (i - 4) * 0.355
  const color = i % 2 ? ivory : madder
  shop.boxes.push(
    piece(color, [x, 1.723, 0.979], [0.354, 0.091, 0.764], [0.32, 0, 0]),
  )
  shop.beads.push(piece(color, [x, 1.585, 1.322], [0.362, 0.246, 0.153]))
}
for (let i = 0; i < 5; i++) {
  const x = 0.511 + (i - 2) * 0.245
  const height = 0.494 + 0.241 * Math.sin(i * 1.1 + 0.4)
  shop.cylinders.push(
    piece(thread[i], [x, 0.515 + height / 2, 0.845], [0.225, height, 0.225]),
    piece(ivory, [x, 0.515 + height, 0.845], [0.181, 0.035, 0.181]),
    piece(plum, [x, 0.537 + height, 0.845], [0.096, 0.016, 0.096]),
  )
}
shop.boxes.push(piece(walnut, [0.55, 0.473, 0.864], [1.611, 0.114, 0.324]))
lamp(shop, -1.357, 1.268, 0.952)
shop.cylinders.push(piece(madder, [1.352, 0.214, 0.926], [0.367, 0.324, 0.367]))
for (const s of [-1, 0, 1])
  shop.beads.push(
    piece(
      s === 0 ? jade : '#498e67',
      [1.352 + s * 0.093, 0.542, 0.926],
      [0.162, 0.531, 0.176],
      [0, 0, -s * 0.637],
    ),
  )
export function Shop({
  diffuse,
  ...props
}: GroupProps & { diffuse?: boolean }) {
  return (
    <group {...props} name="shop">
      <Studio model={shop} />
      <Practicals lights={shopLights} diffuse={diffuse} />
    </group>
  )
}
