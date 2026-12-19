import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type Group } from 'three'
import {
  Miniature,
  StillLife,
  ivory,
  honey,
  plum,
} from '../../three/clay/sculpture'
import { Handoff } from '../../components/paths/flight/handoff'
import { Pin, type PathPin } from '../../components/paths/pin'
import { useMemory } from '../../components/paths/memory'
import { Practicals } from '../../three/props/practicals'
import { BaseShadow } from '../../three/props/base-shadow'

const thread = '#ed257f'
const lilac = '#8a55c6'
const ink = '#311c47'

export function shuttle() {
  const m = new Miniature()
  m.block('#643449', [0.03, 0.195, 0], [1.57, 0.19, 0.78], 0.08)
  m.block('#e59750', [0.03, 0.29, 0], [1.66, 0.08, 0.82], 0.037)
  m.block('#367b77', [0.03, 0.328, 0], [1.58, 0.023, 0.76], 0.011)
  for (const side of [-1, 1]) {
    const x = 0.54 * side
    m.oval(ink, [x, 0.136, 0.35], [0.16, 0.16, 0.061])
    m.oval(honey, [x, 0.136, 0.409], [0.107, 0.107, 0.027])
    m.oval(plum, [x, 0.136, 0.432], [0.046, 0.046, 0.024])
    m.oval(ink, [-0.405 + 0.106 * side, 0.398, 0.095], [0.091, 0.07, 0.111])
  }
  // Pull the same strand through the window of the mill.
  m.stroke('#9a1d5d', 0.042, [
    [0.4, 0.75, -0.22],
    [0.81, 0.475, -0.11],
    [1.06, 0.168, -0.64],
    [1.36, 0.24, -1.23],
    [1.51, 1.18, -1.38],
  ])
  m.stroke('#ff6c9e', 0.015, [
    [0.4, 0.78, -0.19],
    [0.81, 0.506, -0.07],
    [1.06, 0.205, -0.61],
    [1.36, 0.27, -1.21],
    [1.51, 1.19, -1.35],
  ])
  return m.finish()
}
export function spinner() {
  const m = new Miniature()
  m.oval(lilac, [0, 0, 0], [0.293, 0.305, 0.275])
  m.oval('#e32b7a', [0, -0.169, 0.025], [0.286, 0.069, 0.248])
  m.stroke(thread, 0.054, [
    [-0.146, -0.152, 0.057],
    [-0.311, -0.132, 0.094],
    [-0.404, -0.223, 0.056],
  ])
  m.oval('#ffdf85', [-0.212, 0.122, 0.163], [0.054, 0.06, 0.035])
  m.disc('#ffaf37', [-0.116, 0.336, -0.013], 0.026, 0.146, 0.133)
  m.oval('#5df6ca', [-0.116, 0.415, -0.013], [0.04, 0.04, 0.04])
  for (const side of [-1, 1]) {
    const x = side * 0.101
    m.oval(ivory, [x, 0.027, 0.232], [0.1, 0.111, 0.062])
    m.oval(ink, [x + 0.021, 0.022, 0.28], [0.057, 0.067, 0.03])
    m.oval('#fff9e6', [x + 0.037, 0.047, 0.311], [0.016, 0.017, 0.009])
  }
  m.stroke(ink, 0.01, [
    [-0.04, -0.074, 0.267],
    [0.001, -0.094, 0.265],
    [0.045, -0.068, 0.267],
  ])
  m.stroke(ink, 0.052, [
    [0.18, -0.102, 0.026],
    [0.284, -0.076, 0.07],
    [0.323, 0.037, 0.091],
  ])
  m.oval(honey, [0.32, 0.081, 0.091], [0.049, 0.06, 0.051])
  return m.finish()
}
export function skein() {
  const m = new Miniature()
  m.oval('#a70850', [0, 0, 0], [0.372, 0.372, 0.372])
  for (let belt = 0; belt < 3; belt++) {
    for (let i = -2; i <= 2; i++) {
      const r = 0.377 + belt * 0.014,
        v = i * 0.063,
        k = Math.sqrt(r * r - v * v)
      const a = (belt - 1) * 1.05 + i * 0.037
      const s = Math.sin(a),
        c = Math.cos(a)
      m.stroke(
        i % 2 ? thread : '#ff5487',
        0.032,
        Array.from({ length: 17 }, (_, index) => {
          const u = (index * Math.PI) / 8,
            x = k * Math.sin(u)
          return [x * c - v * s, x * s + v * c, k * Math.cos(u)]
        }),
      )
    }
  }
  return m.finish()
}
const light = [
  {
    position: [-0.26, 1.127, 0.23] as [number, number, number],
    radius: 0.57,
    color: '#ffcf63',
    strength: 0.88,
  },
]

export function Spinner({
  link,
  paused,
  working,
}: {
  link: PathPin
  paused: boolean
  working: boolean
}) {
  const ball = useRef<Group>(null)
  const apprentice = useRef<Group>(null)
  const time = useRef(0)
  const lit = useMemory('lantern')
  useFrame((_, delta) => {
    if (!apprentice.current || !ball.current || paused) return
    const t = (time.current += Math.min(0.07, delta) * (working ? 2.6 : 1.03))
    const wind = Math.sin((Math.min(1, (t % 5) / 2.6) * Math.PI) / 2) ** 2
    const turn = Math.floor(t / 5) + wind
    ball.current.rotation.x = -turn * Math.PI * 2
    apprentice.current.rotation.z = 0.14 - Math.sin(wind * 2 * Math.PI) * 0.24
    apprentice.current.rotation.y = 0.45 - 0.49 * Math.sin(wind * Math.PI)
  })
  return (
    <group rotation={[0, 0.11, 0]}>
      <BaseShadow width={2.45} depth={1.59} height={-0.16} />
      <StillLife build={shuttle} />
      <group
        position={[-0.402, 0.686, 0]}
        rotation={[-0.17, 0.45, 0.14]}
        ref={apprentice}
      >
        <StillLife build={spinner} />
      </group>
      <group position={[0.327, 0.75, 0]} rotation={[0, 0, -0.49]} ref={ball}>
        <Handoff prop="yarn" departure>
          <StillLife build={skein} />
        </Handoff>
      </group>
      {lit && (
        <>
          <Practicals lights={light} />
          <mesh position={light[0].position}>
            <sphereGeometry args={[0.092, 12, 8]} />
            <meshBasicMaterial color="#ffe895" toneMapped={false} />
          </mesh>
        </>
      )}
      <Pin link={link} position={[0, 0.64, 0.03]} />
    </group>
  )
}
