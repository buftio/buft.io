import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { random, type Model } from '@/three/clay/shaded/model'
import { SetPiece, tau, up } from '../stage/craft'
import { cable } from '../stage/ground'
import { Motes } from './effects'
import type { Cue } from './take'

function sand(x: number, z: number) {
  const ridge = z + 0.79 - 0.82 * Math.sin(0.714 * x + 0.33)
  const bluff = Math.exp(-((x + 1.37) ** 2) * 0.078)
  const fall = ridge < 0 ? 3.34 : 1.26 + bluff * 0.74
  const dune = Math.exp(-Math.pow(ridge / fall, 2)) * (0.7 + 1.38 * bluff)
  const slope = Math.exp(-((x - 2.51) ** 2 * 0.23 + (z + 2.86) ** 2 * 0.63))
  const lip = Math.sin(
    27.9 *
      (z + 0.27 * Math.cos(0.44 * z + x) + 0.103 * Math.sin(x + 1.43 * z)) +
      0.89 * Math.sin(4 * x + z) +
      x * 5.13,
  )
  return (
    dune +
    slope * 0.47 +
    lip * 0.0093 +
    0.102 * Math.sin(x * 2.1 + z * 2.16) * bluff -
    0.084
  )
}
function bank() {
  const geo = new T.PlaneGeometry(15.38, 11, 370, 330).rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  const colors = []
  const rnd = random(1749)
  const ember = new T.Color('#bd5734'),
    amber = new T.Color('#ffd080')
  const color = new T.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i) - 1
    const y = sand(x, z)
    pos.setXYZ(i, x, y, z)
    const slope = (sand(x - 0.06, z - 0.037) - y) * 4.85
    color.lerpColors(
      ember,
      amber,
      Math.min(1, Math.max(0.01, 0.17 + y * 0.27 + 0.083 * rnd() - slope)),
    )
    colors.push(color.r, color.g, color.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}
const trim = '#9f432f',
  plaster = '#e7954e',
  brass = '#ffd184',
  tile = '#126377'

function shop(m: Model) {
  for (const d of [-1, 1]) {
    const x = d * 2.81
    m.rod(trim, [x, 0, -5.05], [x, 5.26, -5.05], 0.115)
    m.drum(brass, [x, 5.32, -5.05], 0.233, 0.231, undefined, 0.52, 0.104)
    m.oval('#f08d41', [x, 5.56, -5.05], [0.111, 0.174, 0.111])
    m.box(tile, [d * 4.31, 1.34, -4.26], [0.36, 2.79, 0.45])
    m.box(trim, [d * 4.31, 2.72, -4.26], [0.61, 0.25, 0.68])
    m.box(brass, [d * 4.31, 2.88, -4.26], [0.48, 0.071, 0.56])
    m.oval(tile, [d * 4.31, 2.965, -4.26], [0.2, 0.241, 0.2])
    m.rod(trim, [x, 4.41, -5.05], [d * 4.34, 2.74, -4.33], 0.052)
  }
  cable(m, [-2.81, 5.26, -5.05], [2.81, 5.26, -5.05], 13, 1.29)
  for (const [y, color] of [
    [2.346, brass],
    [2.491, tile],
    [2.64, trim],
  ] as const) {
    m.box(color, [0, y, -4.632], [9.146, 0.155, 0.49])
    m.box(color, [-4.51, y, -1.34], [0.433, 0.156, 6.941])
  }
  for (let i = 0; i < 37; i++) {
    const x = (i - 18) * 0.233
    m.box(
      i % 2 === 0 ? plaster : brass,
      [x, 2.496, -4.378],
      [0.086, 0.086, 0.032],
      [0, 0, 0.785],
    )
  }
  for (let i = 0; i < 5; i++) {
    const z = -4.332 + i * 1.578
    m.box(trim, [-4.152, 1.21, z], [0.54, 2.5, 0.231])
    m.box(plaster, [-3.84, 2.16, z], [0.13, 0.4, 0.43])
  }
  for (const d of [-1, 1]) {
    const x = 2.563 * d
    m.box(tile, [x, 1.241, -4.285], [1.02, 1.78, 0.231])
    for (let j = 0; j < 12; j++) {
      m.box(
        j % 2 ? '#197784' : '#265f76',
        [x, 2.046 - j * 0.14, -4.11],
        [0.871, 0.15, 0.141],
        [0.18, 0, 0],
      )
    }
  }
  for (let i = 0; i < 19; i++) {
    const x = (i - 9) * 0.418
    m.box(
      i % 2 ? '#fff0ca' : '#08737e',
      [x, 2.201, -4.363],
      [0.141, 0.137, 0.11],
      [0, 0, 0.785],
    )
  }
  m.rod(trim, [-3.97, 3.14, -1.86], [-2.02, 3.14, -1.86], 0.06)
  m.rod(brass, [-3.91, 2.11, -1.86], [-2.86, 3.14, -1.86], 0.047)
  m.rod(trim, [-3.93, 2.29, -1.86], [-3.93, 3.45, -1.86], 0.088)
  m.oval(brass, [-3.93, 3.48, -1.86], [0.117, 0.174, 0.117])
  for (let i = 0; i < 16; i++) {
    const x = -1.65 + Math.sin(i * 0.847) * 0.49,
      z = 0.1 + Math.cos(i * 0.73) * 0.46
    m.oval(brass, [x, sand(x, z) + 0.002, z], [0.014, 0.012, 0.022])
  }
}
function kettle(m: Model) {
  const enamel = '#068899'
  m.oval(enamel, [0, 0, 0], [0.34, 0.319, 0.34])
  m.ring(brass, [0, 0.164, 0], 0.283, up)
  m.ring(brass, [0, 0.206, 0], 0.254, up)
  m.oval(brass, [0, 0.252, 0], [0.236, 0.086, 0.231])
  m.oval(trim, [0, 0.383, 0], [0.069, 0.061, 0.069])
  m.ring(trim, [0.324, 0.065, 0], 0.186, undefined, true)
  m.rod(enamel, [-0.203, -0.048, 0], [-0.51, 0.11, 0], 0.081)
  m.drum(brass, [-0.517, 0.16, 0], 0.067, 0.189, [0, 0, 0.392], 0.1, 0.077)
  m.oval(enamel, [-0.511, 0.101, 0], [0.08, 0.095, 0.084])
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    m.box(
      brass,
      [0.336 * Math.sin(a), 0.037, 0.336 * Math.cos(a)],
      [0.09, 0.088, 0.015],
      [0, a, 0.786],
    )
  }
}
function sign(m: Model) {
  m.rod(brass, [0, 0, 0], [0, -0.27, 0], 0.029)
  m.drum(tile, [0, -0.88, 0], 0.67, 0.132, up, 0.19, 0.67, 48)
  m.ring(brass, [0, -0.88, 0.071], 0.64)
  m.ring('#883c27', [0, -0.88, 0.058], 0.676)
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    m.oval(
      brass,
      [0.558 * Math.sin(a), -0.88 + 0.558 * Math.cos(a), 0.069],
      [0.018, 0.017, 0.019],
    )
  }
  m.drum(
    '#ffdaa0',
    [-0.034, -1.012, 0.103],
    0.168,
    0.311,
    undefined,
    0.24,
    0.31,
  )
  m.ring(brass, [0.247, -0.972, 0.123], 0.114, undefined, true)
  m.oval(brass, [-0.024, -1.226, 0.122], [0.373, 0.041, 0.049])
  for (const d of [-1, 1]) {
    let x = d * 0.093
    for (let k = 1; k <= 12; k++) {
      const u = d * 0.093 + Math.sin(0.55 * k) * 0.04
      m.rod(
        brass,
        [x, -0.807 + (k - 1) * 0.024, 0.093],
        [u, -0.807 + k * 0.024, 0.093],
        0.019,
      )
      x = u
    }
  }
}
export function Buried({ take }: Cue) {
  const dune = useMemo(() => bank(), [])
  const disk = useRef<T.Group>(null)
  useFrame(() => {
    disk.current!.rotation.z = 0.098 + Math.sin(take.s * 4.67) * 0.127
  })
  return (
    <>
      <mesh geometry={dune} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.934} />
      </mesh>
      <SetPiece build={shop} />
      <SetPiece
        build={kettle}
        scale={1.39}
        position={[-0.72, sand(-0.72, 0.887) - 0.025, 0.887]}
        rotation={[-0.17, 0.32, -0.423]}
      />
      <group ref={disk} position={[-2.53, 3.14, -1.86]} rotation-y={0.296}>
        <SetPiece build={sign} />
      </group>
      <Motes
        take={take}
        flow={[3.9, 0.125, 0.338]}
        spread={[5.63, 0.481, 1.82]}
        at={[-3.8, 1.102, 0]}
        wind={0.142}
        density={2298}
        speed={0.27}
        power={0.68}
        tint="#ffc482"
        size={0.017}
      />
      <directionalLight position={[-6, 3, 3]} intensity={1.6} color="#ffac68" />
    </>
  )
}
