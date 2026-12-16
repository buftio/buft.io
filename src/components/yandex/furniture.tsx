import { ivory, brass, plum } from '../three/finishes'
import { Instanced, type Item, type Vec3 } from '../marketdata/models/clay'

const ink = '#203c48'
const jade = '#338783'
const coral = '#d75b46'
const wood = '#915038'
const ginger = '#ee863e'

function part(
  color: string,
  position: Vec3,
  scale: Vec3 | number,
  rotation?: Vec3,
): Item {
  return { color, position, scale, rotation }
}

const boxes = [
  part('#96a69a', [0, -0.18, 0], [13, 0.2, 7]),
  part('#397675', [0, 5, -2.7], [20, 12, 0.2]),
  part('#603b39', [0, 0.65, 1.35], [19, 0.24, 2.4]),
  part('#c37c4e', [0, 0.81, 1.35], [19, 0.09, 2.45]),
  part('#275c5e', [0, 0.875, 1.7], [10.7, 0.03, 1.6]),
  part('#33585c', [-4.96, 1.2, -1.85], [1.8, 2.3, 0.72]),
  part(wood, [-4.96, 2.36, -1.85], [1.88, 0.08, 0.81]),
  part(wood, [0, 0.64, -2.25], [11.2, 0.16, 0.5]),
  part('#d69457', [0, 0.72, -2.24], [11.25, 0.06, 0.55]),
]
const strips = [
  part('#5e3939', [0, 3.08, -2.4], [10.96, 4.98, 0.16]),
  part(wood, [0, 3.69, -2.26], [10.9, 0.09, 0.11]),
  part('#c98b56', [0, 3.65, -2.195], [10.9, 0.018, 0.025]),
  part('#d39756', [0, 0.735, 2.554], [19, 0.018, 0.012]),
  part('#a69766', [0, 0.891, 2.39], [10.3, 0.002, 0.022]),
]
const round = [
  part('#c55b38', [4.44, 0.46, -1.42], [0.86, 0.92, 0.86]),
  part('#e1804c', [4.44, 0.9, -1.42], [0.95, 0.16, 0.95]),
  part(plum, [4.44, 0.982, -1.42], [0.82, 0.015, 0.82]),
  part(ivory, [4.44, 0.77, -1.42], [0.87, 0.05, 0.87]),
  part('#385345', [4.4, 1.83, -1.42], [0.065, 1.77, 0.065], [0, 0, 0.05]),
]
const soft: Item[] = []

for (const x of [-3.95, -2.49, 2.49, 3.95]) {
  strips.push(
    part('#653a34', [x, 3.08, -2.24], [0.105, 4.9, 0.1]),
    part('#c38b5a', [x - 0.045, 3.08, -2.18], [0.018, 4.9, 0.02]),
  )
}
for (const y of [0.53, 1.2, 1.87]) {
  boxes.push(
    part('#568580', [-4.96, y, -1.45], [1.68, 0.6, 0.11]),
    part(brass, [-4.96, y, -1.32], [0.44, 0.08, 0.1]),
    part(ivory, [-4.42, y + 0.08, -1.38], [0.25, 0.13, 0.04]),
  )
}

for (const [i, side] of [-1, 1, -1, 1, -1, 1, 0].entries()) {
  const y = 1.42 + i * 0.235
  const x = 4.42 - i * 0.012 + side * (0.46 - i * 0.024)
  const z = -1.39 + (i % 3) * 0.065
  const angle = -side * (1.27 - i * 0.11)
  const leaf = [
    '#287469',
    '#4e9a72',
    '#7fb258',
    '#398b70',
    '#99bb59',
    '#64a967',
    '#b4c75c',
  ][i]
  round.push(
    part(
      '#476344',
      [(x + 4.4) / 2, y - 0.16, -1.4],
      [0.041, 0.6, 0.041],
      [0, 0, -side * 0.88],
    ),
  )
  soft.push(
    part(leaf, [x, y, z], [0.44, 0.86, 0.25], [0, 0, angle]),
    part('#c3ce73', [x, y, z + 0.12], [0.028, 0.57, 0.019], [0, 0, angle]),
  )
}

for (const [i, color] of [coral, jade, brass, '#71a99b'].entries()) {
  const x = -2.63 + i * 0.161
  const h = [0.75, 0.82, 0.69, 0.75][i]
  boxes.push(part(color, [x, 0.895 + h / 2, 1.17], [0.155, h, 0.71]))
  strips.push(
    part(ivory, [x, 0.77 + h, 1.53], [0.113, 0.14, 0.018]),
    part(ink, [x, 0.79 + h, 1.542], [0.076, 0.015, 0.01]),
    part(brass, [x, 0.74 + h, 1.542], [0.06, 0.012, 0.01]),
  )
  soft.push(part(ink, [x, 1.02, 1.535], [0.063, 0.063, 0.018]))
}
for (const [i, color] of ['#ffc86c', '#ffe9a8', '#92dcc0'].entries()) {
  const x = -2.59 + i * 0.39
  const y = 1.42 + (i % 2) * 0.1
  for (let line = 0; line < 3; line++) {
    strips.push(
      part(
        ink,
        [x, y + 0.05 - line * 0.045, -2.096],
        [0.19 - line * 0.04, 0.013, 0.01],
        [0, 0, (1 - i) * 0.14],
      ),
    )
  }
  strips.push(
    part(color, [x, y, -2.11], [0.31, 0.29, 0.02], [0, 0, (1 - i) * 0.14]),
    part(ivory, [x, y + 0.14, -2.09], [0.12, 0.072, 0.021], [0, 0, -0.14]),
  )
}

boxes.push(
  part(ink, [-1.41, 0.94, 1.32], [1.3, 0.09, 0.89]),
  part('#eed5ad', [-1.42, 1.03, 1.32], [1.16, 0.1, 0.77]),
  part(coral, [-1.38, 1.1, 1.34], [1.18, 0.045, 0.82], [0, -0.05, 0]),
  part(ivory, [-1.43, 1.15, 1.3], [1.18, 0.062, 0.75], [0, 0.05, 0]),
)

soft.push(
  part(ginger, [-1.56, 1.38, 1.29], [0.87, 0.52, 0.63]),
  part('#cd5e2e', [-1.78, 1.52, 1.44], [0.09, 0.22, 0.21], [0, 0, 0.37]),
  part('#cd5e2e', [-1.61, 1.53, 1.47], [0.095, 0.23, 0.24], [0, 0, 0.32]),
  part(ginger, [-1.89, 1.28, 1.59], [0.2, 0.29, 0.49], [-0.45, 0, 0]),
  part(ginger, [-1.83, 1.13, 1.79], [0.18, 0.4, 0.18], [0, 0, 0.45]),
  part(ivory, [-1.72, 1.005, 1.8], [0.23, 0.15, 0.17], [0, 0, 0.23]),
  part(ginger, [-1.16, 1.415, 1.47], [0.56, 0.46, 0.49]),
  part(ivory, [-1.16, 1.37, 1.688], [0.19, 0.12, 0.078]),
  part(plum, [-1.16, 1.408, 1.736], [0.058, 0.042, 0.032]),
)
const ears: Item[] = []
const eyelids: Item[] = []
for (const side of [-1, 1]) {
  const x = -1.16 + side * 0.16
  const tilt: Vec3 = [0, 0, -side * 0.28]
  ears.push(
    part(ginger, [x, 1.62, 1.48], [0.21, 0.25, 0.21], tilt),
    part('#fcab8b', [x, 1.62, 1.543], [0.115, 0.155, 0.09], tilt),
  )
  soft.push(part(ivory, [x, 1.229, 1.634], [0.18, 0.122, 0.22]))
  for (const angle of [-0.16, 0.12]) {
    strips.push(
      part(
        '#ffdf9c',
        [x + side * 0.027, 1.384 + angle * 0.125, 1.705],
        [0.144, 0.011, 0.012],
        [0, 0, side * angle],
      ),
    )
  }
  eyelids.push(
    part(
      plum,
      [-1.16 + side * 0.109, 1.47, 1.702],
      [0.109, 0.079, 0.119],
      [0, side * 0.33, Math.PI],
    ),
  )
}

const computer = [
  part('#c8b8a0', [0, 0.105, -0.06], [1.12, 0.2, 0.71]),
  part('#e6dbc0', [0, 0.7, 0], [1.28, 1.07, 0.86]),
  part('#637573', [0, 0.77, 0.421], [1.144, 0.785, 0.085]),
  part(ink, [0, 0.77, 0.453], [1.06, 0.698, 0.088]),
  part('#bbab92', [0, 0.06, 0.86], [1.3, 0.112, 0.51]),
  part(jade, [0.46, 0.28, 0.435], [0.108, 0.054, 0.043]),
  part('#98e6c9', [-0.283, 0.68, 0.5], [0.218, 0.105, 0.025]),
]
const portrait = [
  part('#98e6c9', [-0.283, 0.87, 0.504], [0.168, 0.168, 0.039]),
  part('#f9edce', [-0.43, 1.017, 0.495], [0.081, 0.037, 0.018], [0, 0, 0.32]),
]
const keys = [
  part('#95ddc0', [0.15, 0.91, 0.5], [0.46, 0.041, 0.03]),
  part('#95ddc0', [0.08, 0.799, 0.5], [0.32, 0.041, 0.03]),
  part('#ffcc5a', [0.016, 0.688, 0.5], [0.19, 0.041, 0.03]),
]
for (let i = 0; i < 6; i++) {
  keys.push(
    part('#837976', [-0.43 + i * 0.057, 0.277, 0.43], [0.023, 0.085, 0.018]),
  )
}
for (let i = 0; i < 33; i++) {
  keys.push(
    part(
      i === 21 ? coral : ivory,
      [((i % 11) - 5) * 0.106, 0.126, 0.69 + Math.floor(i / 11) * 0.111],
      [0.088, 0.04, 0.089],
    ),
  )
}
keys.push(part(ivory, [0, 0.126, 1.02], [0.54, 0.04, 0.075]))

const notepad = [
  part(coral, [0, 0.03, 0], [0.86, 0.06, 1.13]),
  part(ivory, [0, 0.1, 0], [0.8, 0.101, 1.08]),
  part(brass, [0, 0.167, -0.441], [0.34, 0.048, 0.158]),
  part('#eb9a26', [0.11, 0.189, 0.1], [0.065, 0.065, 0.83], [0, -0.54, 0]),
  part(coral, [-0.12, 0.189, 0.48], [0.066, 0.066, 0.085], [0, -0.54, 0]),
  part(plum, [0.34, 0.189, -0.282], [0.039, 0.039, 0.068], [0, -0.54, 0]),
]

export function Furniture() {
  return (
    <>
      <Instanced items={boxes} />
      <Instanced items={strips} shape="slab" />
      <Instanced items={soft} shape="sphere" />
      <Instanced items={round} shape="cylinder" />
      <Instanced items={ears} shape="cone" />
      <Instanced items={eyelids} shape="smile" castShadow={false} />
      <group position={[-3.57, 0.9, 0.78]} rotation={[0, 0.2, 0]}>
        <Instanced items={computer} />
        <Instanced items={keys} shape="slab" castShadow={false} />
        <Instanced shape="sphere" items={portrait} />
      </group>
      <group position={[2.43, 0.89, 1.58]} rotation={[0, -0.2, 0]}>
        <Instanced items={notepad} />
      </group>
    </>
  )
}
