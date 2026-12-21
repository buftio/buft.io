import { Practicals, type Glow } from '../../../three/props/practicals'
import {
  piece,
  studio,
  Studio,
  plum,
  honey,
  ivory,
  walnut,
} from '../../../cameos/weavers/studio'
import { Instanced, type Item } from '../../../three/clay/primitives'

const home = studio()
const lobes: Item[] = []
const glow: Glow[] = []
const wood = '#63314a'
const spruce = '#265661'
const tile = '#a84244'
const gold = '#f39654'
const sides = [-1, 1]
home.cylinders.push(
  piece('#817565', [0, -0.23, 0], [2.35, 0.2, 2.17]),
  piece('#418576', [0, -0.105, 0], [2.36, 0.13, 2.21]),
)
home.boxes.push(
  piece(wood, [0, 0.03, 0], [1.85, 0.13, 1.49]),
  piece('#ea9868', [0, 0.606, -0.11], [1.57, 1.1, 1.06]),
  piece('#b95347', [0.52, 1.49, -0.32], [0.23, 0.79, 0.23]),
  piece('#502e47', [0.52, 1.88, -0.32], [0.31, 0.1, 0.31]),
  piece(walnut, [0, 1.088, 0.44], [1.68, 0.15, 0.1]),
  piece(wood, [0, 0.472, 0.47], [0.52, 0.8, 0.14]),
  piece(spruce, [0, 0.45, 0.53], [0.39, 0.741, 0.084]),
  piece('#aa6551', [0, 0.011, 0.824], [0.86, 0.09, 0.35]),
  piece('#d29165', [0, 0.065, 0.7], [0.76, 0.077, 0.21]),
)
home.beads.push(piece(honey, [0.098, 0.392, 0.578], 0.068))
home.slats.push(
  piece(honey, [0, 0.679, 0.578], [0.167, 0.167, 0.012], [0, 0, Math.PI / 4]),
  piece(wood, [0, 0.679, 0.591], [0.098, 0.098, 0.014], [0, 0, Math.PI / 4]),
)
for (let i = 0; i < 10; i++)
  home.slats.push(
    piece(
      wood,
      [0, 1.172 + i * 0.058, -0.11],
      [1.54 - i * 0.155, 0.061, 1.042],
    ),
  )
for (const sign of sides) {
  const pitch = -sign * 0.668
  home.boxes.push(
    piece(
      wood,
      [sign * 0.455, 1.401, -0.083],
      [1.24, 0.12, 1.47],
      [0, 0, pitch],
    ),
    piece(wood, [sign * 0.52, 0.627, 0.46], [0.37, 0.566, 0.138]),
    piece(spruce, [sign * 0.52, 0.343, 0.551], [0.47, 0.084, 0.134]),
    piece(walnut, [sign * 0.772, 0.587, 0.435], [0.102, 1.04, 0.105]),
  )
  for (let i = 0; i < 8; i++) {
    home.boxes.push(
      piece(
        i % 2 ? tile : '#ba5046',
        [sign * 0.486, 1.477, -0.713 + i * 0.178],
        [1.234, 0.096, 0.184],
        [0, 0, pitch],
      ),
    )
  }
  for (const col of sides)
    for (const row of sides) {
      home.slats.push(
        piece(
          row === 1 ? '#ffd572' : '#ffad53',
          [sign * 0.52 + col * 0.072, 0.62 + row * 0.111, 0.54],
          [0.115, 0.19, 0.029],
        ),
      )
    }
  glow.push({
    position: [sign * 0.52, 0.65, 0.575],
    color: '#ff912e',
    strength: 0.8,
    radius: 0.72,
  })
  for (let i = 0; i < 3; i++) {
    home.beads.push(
      piece(
        i % 2 ? '#348070' : '#266453',
        [sign * (0.569 + i * 0.166), 0.18, 0.528],
        [0.25, 0.29, 0.22],
      ),
    )
    home.lights.push(
      piece(
        i === 1 ? ivory : gold,
        [sign * (0.57 + i * 0.17), 0.23, 0.62],
        0.072,
      ),
    )
  }
}
home.boxes.push(piece(plum, [0, 1.892, -0.086], [0.155, 0.096, 1.556]))
home.cylinders.push(
  piece(honey, [0, 1.412, 0.442], [0.338, 0.097, 0.338], [Math.PI / 2, 0, 0]),
)
home.lights.push(piece('#ffdf83', [0, 1.412, 0.478], [0.275, 0.275, 0.04]))
glow.push({
  position: [0, 1.412, 0.49],
  color: '#ffaf42',
  strength: 1,
  radius: 0.51,
})
for (const a of [0, Math.PI / 2]) {
  home.slats.push(
    piece(wood, [0, 1.412, 0.51], [0.035, 0.26, 0.022], [0, 0, a]),
  )
}
for (const x of [-0.915, 0.941]) {
  home.cylinders.push(piece(walnut, [x, 0.201, -0.18], [0.111, 0.49, 0.111]))
  for (let i = 0; i < 3; i++)
    lobes.push(
      piece(
        i === 0 ? spruce : i === 1 ? '#1f6a64' : '#418377',
        [x, 0.465 + i * 0.17, -0.18],
        [0.63 - i * 0.114, 0.525, 0.63 - i * 0.114],
      ),
    )
}

export function Cottage({ narrow }: { narrow: boolean }) {
  const side = narrow ? -1 : 1
  return (
    <group
      position={[side * 0.92, 0, -1.01]}
      rotation-y={-side * 0.43}
      scale={narrow ? 0.87 : 0.91}
    >
      <Studio model={home} />
      <Instanced items={lobes} shape="cone" />
      <Practicals lights={glow} diffuse />
    </group>
  )
}
