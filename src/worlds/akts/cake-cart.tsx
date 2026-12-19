import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import {
  Miniature,
  StillLife,
  ivory,
  jam,
  honey,
  plum,
} from '../../three/clay/sculpture'
import { shortcake } from '../glite/patisserie'
import { Handoff } from '../../components/paths/flight/handoff'
import { Pin, type PathPin } from '../../components/paths/pin'
import { useMemory } from '../../components/paths/memory'
import { Practicals } from '../../three/props/practicals'
import { BaseShadow } from '../../three/props/base-shadow'
import { Rug } from '../../components/marketdata/rug'
import type { RugDesign } from '../../components/marketdata/design'

const mint = '#258484'
const gold = '#f7ac50'
const window = '#f9c381'

export function stall() {
  const m = new Miniature()
  m.disc('#78434a', [0, -0.06, 0], 1.04, 0.16, 0.975)
  m.disc('#efaf81', [0, 0.028, 0], 1.04, 0.025)
  m.block(mint, [0, 0.44, -0.25], [1.53, 0.53, 0.68], 0.062)
  for (const x of [-0.69, 0.69]) {
    m.block(plum, [x, 1.135, -0.44], [0.078, 1.59, 0.08], 0.02)
    m.oval(honey, [x, 1.935, -0.44], [0.08, 0.08, 0.08])
    m.oval(plum, [x, 0.25, 0.004], [0.223, 0.223, 0.089])
    m.oval(honey, [x, 0.25, 0.091], [0.164, 0.164, 0.036])
    m.oval(jam, [x, 0.25, 0.127], [0.069, 0.069, 0.03])
  }
  m.block(window, [0, 1.24, -0.555], [1.27, 1.14, 0.04])
  m.block('#743b34', [0, 1.25, -0.541], [0.037, 1.18, 0.05])
  m.block('#743b34', [0, 1.458, -0.53], [1.35, 0.035, 0.06])
  m.block(gold, [0, 0.722, -0.25], [1.68, 0.08, 0.85], 0.034)
  m.block(ivory, [0, 0.768, -0.25], [1.67, 0.025, 0.83], 0.011)
  for (let i = -3; i <= 3; i++) {
    const color = i % 2 ? jam : ivory
    m.block(
      color,
      [i * 0.26, 1.846, -0.485],
      [0.264, 0.099, 0.787],
      0.022,
      0.27,
    )
    m.oval(color, [i * 0.26, 1.701, -0.108], [0.131, 0.126, 0.078])
  }
  m.disc('#b54842', [-0.17, 0.801, 0.06], 0.263, 0.037)
  m.disc(ivory, [-0.17, 0.819, 0.06], 0.251, 0.014)
  for (const i of [-1, 1]) {
    const x = 0.568 * i
    m.oval('#703e48', [x, 0.86, 0.1], [0.106, 0.12, 0.078])
    m.oval(ivory, [x, 0.956, 0.1], [0.113, 0.027, 0.077])
    m.oval('#73373b', [x, 0.969, 0.087], [0.084, 0.024, 0.063])
  }
  return m.finish()
}

export function strawberries() {
  const m = new Miniature()
  for (const x of [-0.24, 0.15]) {
    m.oval(jam, [x, 2.046, -0.47], [0.236, 0.258, 0.215], x * 1.04)
    for (const side of [-1, 1]) {
      m.oval(
        '#449960',
        [x + side * 0.084, 2.293, -0.469],
        [0.148, 0.063, 0.08],
        side * 0.32,
      )
      m.oval(honey, [x + side * 0.074, 2.042, -0.265], [0.018, 0.029, 0.022])
    }
  }
  return m.finish()
}

export function tutor() {
  const m = new Miniature()
  m.oval('#33ada2', [0, 0.156, 0], [0.25, 0.222, 0.181])
  m.oval(ivory, [0, 0.144, 0.081], [0.196, 0.158, 0.147])
  for (const sign of [-1, 1]) {
    m.oval(gold, [0.247 * sign, 0.159, 0], [0.06, 0.086, 0.068])
    m.oval(plum, [0.074 * sign, 0.16, 0.221], [0.022, 0.037, 0.02])
    m.oval('#ef8672', [0.109 * sign, 0.11, 0.201], [0.034, 0.023, 0.018])
    m.oval(ivory, [0.155 * sign, -0.045, 0.15], [0.057, 0.064, 0.062])
  }
  m.oval(plum, [0, 0.109, 0.22], [0.043, 0.023, 0.022])
  m.oval(mint, [0, 0.414, 0], [0.017, 0.085, 0.021])
  m.oval(honey, [0, 0.491, 0], [0.04, 0.04, 0.04])
  return m.finish()
}
const light = [
  {
    position: [0, 1.26, -0.13] as [number, number, number],
    color: '#ffd57d',
    radius: 1.18,
    strength: 0.29,
  },
]

export function CakeCart({
  link,
  paused,
  design,
}: {
  link: PathPin
  paused: boolean
  design: RugDesign
}) {
  const head = useRef<Group>(null)
  const served = useMemory('dessert')
  const time = useRef(0)
  useFrame((_, delta) => {
    if (!head.current) return
    const t = (time.current += paused ? 0 : Math.min(delta, 0.064))
    const peek = Math.pow(0.5 + 0.5 * Math.sin(t * 1.3), 4)
    head.current.rotation.z = -0.12 + 0.18 * peek
    head.current.rotation.y = -0.4 + 0.67 * peek
    head.current.position.y = 0.85 + 0.061 * peek
  })
  return (
    <>
      <BaseShadow width={2.9} depth={2.83} height={-0.21} />
      <StillLife build={stall} />
      {served && <StillLife build={strawberries} />}
      <group rotation={[0, Math.PI / 2, 0]} position={[0, 0.081, 0.46]}>
        <Rug design={design} width={0.69} length={1.18} />
      </group>
      <group position={[-0.17, 0.833, 0.06]} scale={served ? 0.7 : 0.57}>
        <Handoff prop="cake" departure>
          <StillLife build={shortcake} />
        </Handoff>
      </group>
      <group position={[0.244, 0.85, -0.16]} ref={head}>
        <StillLife build={tutor} />
      </group>
      <Practicals lights={light} />
      <Pin link={link} position={[0, 0.965, 0]} />
    </>
  )
}
