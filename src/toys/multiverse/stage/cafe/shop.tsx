import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { gold, ivory, type Model, type XYZ } from '@/three/clay/shaded/model'
import { SetPiece, tau, up, type StageProps } from '../craft'
import type { Pull } from './lamp'
import { cable } from '../ground'

const teal = '#116579'
const trim = '#933d30'
const gilt = '#ffd184'

export function awning(m: Model) {
  for (const side of [-1, 1]) {
    const x = side * 4.28
    m.box(teal, [x, 2.46, -4.28], [0.32, 5.02, 0.36])
    for (const y of [1.4, 4.48, 4.89]) {
      m.box(trim, [x, y, -4.27], [0.46, 0.17, 0.48])
      m.box(gilt, [x, y + 0.1, -4.27], [0.48, 0.046, 0.49])
    }
    m.oval(teal, [x, 5.16, -4.27], [0.21, 0.29, 0.21])
    m.oval(gilt, [x, 5.42, -4.27], [0.07, 0.1, 0.07])
    const shutter = side * 2.63
    m.box('#164458', [shutter, 2.97, -4.188], [1.22, 2.35, 0.16])
    for (let i = 0; i < 12; i++)
      m.box(
        i % 2 ? '#288c8d' : teal,
        [shutter, 2.03 + i * 0.17, -4.062],
        [1.04, 0.17, 0.107],
        [0.23, 0, 0],
      )
    m.box(gilt, [shutter, 1.81, -4.02], [1.32, 0.105, 0.33])
  }
  m.box(teal, [-4.41, 4.91, -1.16], [0.47, 0.34, 7.2])
  for (const y of [4.725, 5.09])
    m.box(trim, [-4.41, y, -1.16], [0.51, 0.07, 7.2])
  for (let i = 0; i < 5; i++) {
    const z = 2.32 - i * 1.66
    m.box(trim, [-4.61, 2.41, z], [0.18, 4.88, 0.22])
    m.box(gilt, [-4.62, 4.54, z], [0.24, 0.29, 0.33])
  }
  m.box(teal, [-4.4, 2.41, 2.37], [0.46, 4.86, 0.29])
  for (let i = 0; i < 14; i++)
    m.box(
      i % 2 ? gilt : '#dc7d51',
      [-4.4, 0.38 + i * 0.312, 2.52],
      [0.122, 0.122, 0.035],
      [0, 0, Math.PI / 4],
    )
  m.box(teal, [0, 4.91, -4.32], [8.56, 0.34, 0.41])
  for (const y of [4.725, 5.09]) m.box(trim, [0, y, -4.32], [8.64, 0.07, 0.45])
  for (let i = -14; i <= 14; i++)
    m.box(
      i % 2 ? gold : ivory,
      [i * 0.28, 4.91, -4.106],
      [0.113, 0.113, 0.046],
      [0, 0, Math.PI / 4],
    )
}

function posts(m: Model) {
  m.rod(trim, [-4.24, 0, -1.4], [-4.24, 3.85, -1.4], 0.103)
  m.rod(gilt, [-4.24, 2.77, -1.4], [-3.33, 3.58, -1.4], 0.048)
  m.rod(trim, [-4.29, 3.58, -1.4], [-2.38, 3.58, -1.4], 0.079)
  m.oval(gilt, [-2.38, 3.58, -1.4], [0.116, 0.115, 0.116])
  for (const side of [-1, 1]) {
    const x = side * 3.99
    m.rod(trim, [x, 0, -5.05], [x, 6.32, -5.05], 0.093)
    m.drum(gilt, [x, 6.44, -5.05], 0.198, 0.269, undefined, 0.3, 0.108)
    m.oval(gold, [x, 6.7, -5.05], [0.102, 0.18, 0.102])
  }
}

function sign(m: Model) {
  m.rod(gilt, [0, 0, 0], [0, -0.27, 0], 0.035)
  m.drum(teal, [0, -0.91, 0], 0.697, 0.14, up, 0.25, 0.697, 48)
  m.ring(trim, [0, -0.91, 0], 0.711)
  m.ring(gilt, [0, -0.91, 0.069], 0.648)
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    m.oval(
      gilt,
      [0.549 * Math.sin(a), -0.91 + 0.549 * Math.cos(a), 0.078],
      [0.022, 0.021, 0.019],
    )
  }
  m.drum(ivory, [-0.034, -1.003, 0.1], 0.166, 0.31, undefined, 0.22, 0.293)
  m.oval('#582c33', [-0.034, -0.84, 0.103], [0.251, 0.027, 0.179])
  m.ring(gilt, [0.235, -0.984, 0.139], 0.117, undefined, true)
  m.oval(gilt, [-0.024, -1.226, 0.122], [0.381, 0.043, 0.048])
  for (const side of [-1, 1]) {
    let p: XYZ = [side * 0.089, -0.779, 0.096]
    for (let i = 1; i <= 11; i++) {
      const q: XYZ = [
        side * 0.089 + Math.sin(i * 0.56) * 0.042,
        -0.779 + i * 0.026,
        0.096,
      ]
      m.rod(gilt, p, q, 0.021)
      p = q
    }
  }
}

const spans: [XYZ, XYZ, number, number][] = [
  [[3.99, 6.32, -5.05], [-3.99, 6.32, -5.05], 16, 1.19],
]
for (const side of [-1, 1]) {
  const pole: XYZ = [side * 7.47, 4.1, -6.55]
  spans.push(
    [[side * 3.99, 6.32, -5.05], pole, 8, 0.6],
    [pole, [side * 11.47, 3.57, 4.03], 11, 1.26],
  )
}
function wires(m: Model) {
  for (const [a, b, count, sag] of spans) cable(m, a, b, count, sag, false)
}

const sections = spans.map(([a, b, count, sag]) => (m: Model) => {
  for (let i = 1; i < count; i++) {
    const t = i / count
    m.bulb(
      [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) - 0.21,
        a[2] + (b[2] - a[2]) * t,
      ],
      0.098,
      0.89,
      i % 3 ? gilt : ivory,
    )
  }
})

export function Shop({ run }: StageProps) {
  const disk = useRef<Group>(null)
  useFrame(() => {
    disk.current!.rotation.z = run.view.settings.reduced
      ? 0
      : 0.026 + 0.127 * Math.sin(run.t * 3.68)
  })
  return (
    <>
      <SetPiece build={posts} />
      <group ref={disk} position={[-2.95, 3.58, -1.4]} rotation-y={0.094}>
        <SetPiece build={sign} />
      </group>
    </>
  )
}

const ignition = [0.92, 1.12, 1.28, 0.76, 0.89]
export function Lights({ time }: { time: Pull }) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    ref.current!.children.forEach((bulbs, i) => {
      bulbs.visible = time.current >= ignition[i]
    })
  })
  return (
    <>
      <SetPiece build={wires} />
      <group ref={ref}>
        {sections.map((build, i) => (
          <SetPiece key={i} build={build} />
        ))}
      </group>
    </>
  )
}
