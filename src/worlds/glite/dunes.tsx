import { BufferAttribute, Color, MathUtils, PlaneGeometry } from 'three'
import { Pebbles, type Piece } from './pebbles'
import { sandstone } from './sand'
import { StillLife } from '../../three/clay/sculpture'

const plants = [
  [-1.96, -0.32, 1.03, 0.44],
  [1.78, -0.47, 0.84, 0.27],
  [-1.3, 1.15, 0.38, 0.75],
]
const shadows = [
  [-0.5, 0.82, 0.36, 0.96],
  [0.5, -0.82, 0.39, 0.94],
  [0, 0, 0.32, 0.95],
  [2.27, -1.33, 0.18, 0.87],
  ...plants.map(([x, z, size]) => [x, z, 0.27 * size, 0.89]),
]

function dune(x: number, z: number) {
  const ridge = Math.sin(3.4 * z + 1.1 * x + 0.9 * Math.sin(x * 2))
  const windswept = Math.sin(5.4 * x - 2.1 * z) * 0.042
  const slope = 0.13 + 0.061 * (x * x + z * z) + ridge * 0.095 + windswept
  const lip = MathUtils.smoothstep(
    (x / 3) ** 2 + ((z + 0.06) / 2.38) ** 2,
    0.64,
    1,
  )
  return slope * (1 - 0.7 * lip) - 0.21 * lip
}

export function sand() {
  const rings = 45
  const steps = 112
  const shape = new PlaneGeometry(1, 1, steps, rings)
  const positions = shape.attributes.position
  const colors = new Float32Array(positions.count * 3)
  const ochre = new Color('#dc8745')
  const cream = new Color('#ffdb86')
  const violet = new Color('#532343')
  const tint = new Color()
  const glow = new Color('#ffb355')
  for (let i = 0; i < positions.count; i++) {
    const angle = (i % (steps + 1)) * ((-2 * Math.PI) / steps)
    const r = Math.floor(i / (steps + 1)) / rings
    const d =
      r * (1 + r * (Math.sin(5 * angle) * 0.015 + Math.sin(9 * angle) * 0.014))
    const x = d * 3 * Math.cos(angle)
    const z = d * 2.38 * Math.sin(angle) - 0.06
    const edge = MathUtils.smoothstep(r, 0.93, 1)
    const y = dune(x, z) - 0.19 * edge
    const lines = Math.sin(29 * z + x * 8 + 2 * Math.sin(x * 3 + z))
    positions.setXYZ(i, x, y + lines * 0.003, z)
    let shade = 0
    for (const [cx, cz, radius, strength] of shadows) {
      const a = (x - cx) / radius
      const b = (z - cz) / radius
      shade +=
        strength * Math.exp(-a * a - b * b) +
        0.51 * Math.exp(-0.558 * (a - 0.38 * b) ** 2 - 0.129 * (b - 1.31) ** 2)
    }
    const wind = Math.sin(z * 19 + 7 * x - 4 * Math.sin(0.7 * z + 3 * x))
    const apron = MathUtils.smoothstep(r, 0.74, 1)
    tint
      .copy(ochre)
      .lerp(
        cream,
        MathUtils.clamp(y * 1.73 + 0.14 + lines * 0.079 + wind * 0.034, 0, 1),
      )
      .lerp(glow, 0.28 * apron)
      .lerp(
        violet,
        Math.min(0.974, 0.92 * shade + 0.605 * edge + 0.235 * apron),
      )
      .toArray(colors, i * 3)
  }
  shape.setAttribute('color', new BufferAttribute(colors, 3))
  shape.computeVertexNormals()
  return shape
}

function saguaro(x: number, z: number, size: number, turn: number): Piece[] {
  const result: Piece[] = []
  const y = dune(x, z) - 0.07
  function part(
    color: string,
    u: number,
    v: number,
    w: number,
    a: number,
    b: number,
    c: number,
    tilt = 0,
  ) {
    result.push([
      color,
      [
        x + size * (u * Math.cos(turn) + w * Math.sin(turn)),
        y + v * size,
        z + size * (w * Math.cos(turn) - u * Math.sin(turn)),
      ],
      [size * a, size * b, size * c],
      [0, turn, tilt],
    ])
  }
  part('#27816b', 0, 0.63, 0, 0.165, 0.72, 0.15)
  for (const s of [-1, 1]) {
    const elbow = s === 1 ? 0.81 : 0.49
    const height = s === 1 ? 0.28 : 0.33
    part('#338a6e', 0.23 * s, elbow, 0, 0.267, 0.1, 0.105, s * 0.2)
    part('#4d9d73', 0.397 * s, elbow + 0.2, 0, 0.1, height, 0.105)
    part('#85bc77', 0.398 * s, elbow + 0.2, 0.093, 0.012, height * 0.7, 0.013)
  }
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.55
    part(
      '#80b868',
      0.157 * Math.sin(a),
      0.63,
      0.142 * Math.cos(a),
      0.02,
      0.535,
      0.021,
    )
    for (let j = 0; j < 4; j++)
      part(
        '#e9d689',
        0.167 * Math.sin(a),
        0.34 + j * 0.2 + 0.06 * (i % 2),
        0.167 * Math.cos(a),
        0.015,
        0.021,
        0.014,
      )
  }
  for (const u of [-1, 0, 1])
    part(
      u ? '#eb4e54' : '#ff8355',
      u * 0.084,
      1.365,
      0,
      0.067,
      0.115,
      0.07,
      -u * 0.68,
    )
  part('#ffcf53', 0, 1.341, 0.061, 0.069, 0.053, 0.044)
  return result
}

const treasures: Piece[] = []
for (const [cx, cz, scale] of [
  [-1.47, 1.24, 0.8],
  [1.68, 0.04, 1],
  [1.94, 0.96, 0.65],
  [-2.37, 0.14, 0.75],
  [0.82, 1.77, 0.52],
]) {
  for (let i = -3; i <= 3; i++) {
    const f = i * 0.31
    const h = scale * (0.13 + 0.05 * Math.cos(i * 2))
    treasures.push([
      i % 2 ? '#79a970' : '#337c67',
      [cx + f * h, dune(cx, cz) + h * 0.55, cz + 0.06 * Math.sin(i * 1.9)],
      [0.046 * scale, h, 0.037 * scale],
      [0.4 * Math.cos(i), 0, -f],
    ])
  }
  for (let i = 0; i < 13; i++) {
    const x = cx + scale * (0.34 * Math.sin(i * 13.2) + 0.14)
    const z = cz + scale * (0.24 * Math.cos(i * 41.37) + 0.14)
    const size = scale * (i % 4 === 0 ? 0.069 : 0.029)
    treasures.push([
      i % 3 ? '#ab5742' : '#ffdb91',
      [x, dune(x, z), z],
      [size * 1.22, size * 0.81, size],
    ])
  }
}

export function Dunes() {
  return (
    <>
      <StillLife build={sand}>
        <meshStandardMaterial
          vertexColors
          roughness={0.92}
          onBeforeCompile={sandstone}
        />
      </StillLife>
      <Pebbles pieces={branches} />
      <Pebbles pieces={pebbles} shape="grain" />
    </>
  )
}

const cacti = plants.flatMap(([x, z, size, turn]) => saguaro(x, z, size, turn))
const branches = cacti.filter(([, , [x]]) => x > 0.025)
const pebbles = [...treasures, ...cacti.filter(([, , [x]]) => x <= 0.025)]

export function tumbleHeight(x: number) {
  return 0.185 + dune(x, 1.5)
}
