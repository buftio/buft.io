import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as T from 'three'
import { apprentice } from '@/travel/river/cargo'
import { gold, ink, ivory, pine, type Model } from '@/three/clay/shaded/model'
import { has } from '../../story/types'
import {
  damp,
  ease,
  Halo,
  mix,
  SetPiece,
  Shade,
  tau,
  up,
  type StageProps,
} from '../craft'
import { Bead, Glass } from './glass'

function plinth(m: Model) {
  m.drum(pine, [0, 0.29, 0], 0.765, 0.58, undefined, 0.44, 0.63)
  for (const y of [0.07, 0.49, 0.59])
    m.drum(gold, [0, y, 0], y < 0.1 ? 0.78 : 0.71, 0.054)
  m.drum('#863451', [0, 0.627, 0], 0.69, 0.08)
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14
    m.box(
      i % 2 ? gold : ivory,
      [0.703 * Math.sin(a), 0.284, 0.703 * Math.cos(a)],
      [0.16, 0.16, 0.043],
      [0, a, Math.PI / 4],
    )
  }
}
function performer(m: Model) {
  apprentice(m, [0, 0, 0], 1.47)
  m.ring(ink, [0, 0.34, 0.04], 0.545, up)
  m.oval('#e54f5e', [0, 0.33, 0.57], [0.16, 0.107, 0.083])
}
function glove(m: Model) {
  m.oval('#8354c6', [0, 0, 0], [0.204, 0.182, 0.213])
  m.oval('#d39bf8', [0, 0.06, 0.086], [0.174, 0.145, 0.15])
  m.ring(gold, [0, -0.087, 0], 0.175, up)
}
function keepsake(m: Model) {
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7,
      x = 0.29 * Math.sin(a),
      z = 0.29 * Math.cos(a)
    m.box(i % 2 ? ivory : pine, [x, 0, z], [0.104, 0.13, 0.104], [0, a, 0])
    m.drum('#be483a', [x, 0.1, z], 0.098, 0.086, undefined, 0, 0, 5)
    m.bulb([x * 1.2, 0, z * 1.2], 0.02, 0.17)
  }
}

export function Juggler({ run }: StageProps) {
  const caught = has(run.view.save, 'strand')
  const body = useRef<T.Group>(null),
    hands = useRef<T.Group>(null),
    balls = useRef<T.Group>(null),
    village = useRef<T.Group>(null)
  const phase = useRef(0.18),
    focus = useRef(0)
  const handoff = useRef(caught ? 2 : 0)
  useFrame((_, dt) => {
    if (!body.current || !hands.current || !balls.current || !village.current)
      return
    const { settings, selected } = run.view
    const still = settings.reduced
    const watching = selected?.id === 'juggler'
    focus.current = still ? 0 : damp(focus.current, +watching, 5, dt)
    const look = focus.current
    const t = still ? 0 : run.t
    if (!still) phase.current += Math.min(dt, 0.06) * (2.98 - 1.45 * look)
    const spin = still ? 0.32 : phase.current
    if (caught) handoff.current = still ? 2 : handoff.current + dt
    const give = handoff.current
    const show = ease(give, 0.65, 1.37)
    const toss = 1 - ease(give, 0, 0.41)
    const bow = Math.sin(Math.min(1, give / 0.89) * Math.PI)
    const turn = -0.29 + 0.89 * look
    hands.current.rotation.y = turn
    balls.current.rotation.y = turn * toss
    body.current.rotation.set(
      -0.24 + 0.29 * bow + 0.05 * Math.cos(2 * t),
      turn + 0.17 * Math.sin(spin) * toss,
      0.071 * Math.sin(spin) * toss,
    )
    body.current.position.y = 0.65 + 0.018 * Math.cos(spin * 2) * toss
    hands.current.children.forEach((o, i) => {
      const side = i ? 1 : -1
      o.position.set(
        side * (0.796 - 0.373 * show),
        1.41 + 0.125 * Math.sin(spin * 2 + side) * toss + 0.31 * show,
        0.505 + 0.16 * show,
      )
    })
    balls.current.visible = give < 1
    balls.current.children.forEach((o, i) => {
      const a = spin + (i * tau) / 4.38
      const u = ease(give, 0.072 * i, 0.58 + 0.072 * i)
      const y = 1.73 + (i === 0 ? 1.39 : 1.09) * Math.cos(a) ** 2
      o.position.set(
        mix(0.86 * Math.sin(a), run.hero.at[0] - 4.65, u),
        mix(y, 1.28, u) + 0.69 * Math.sin(u * Math.PI),
        mix(0.72 + 0.161 * Math.sin(2 * a) - 0.1 * i, run.hero.at[1] - 3.44, u),
      )
      o.scale.setScalar(
        (1 + (i === 0 ? 0.43 : 0.12) * look) * (1 - ease(u, 0.77, 1)),
      )
    })
    village.current.visible = show > 0
    village.current.scale.setScalar(show)
    village.current.position.set(
      0.87 * Math.sin(turn),
      2.19 + 0.073 * Math.cos(2 * t),
      0.87 * Math.cos(turn),
    )
    village.current.rotation.y = 0.72 * t
  })
  return (
    <group position={[4.65, 0, 3.44]}>
      <Shade r={1.1} />
      <SetPiece build={plinth} />
      <group ref={body}>
        <SetPiece build={performer} />
      </group>
      <group ref={hands}>
        <SetPiece build={glove} />
        <SetPiece build={glove} />
      </group>
      <group ref={balls}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <Bead red={!i} />
            {!i && (
              <Halo
                at={[0, 0, 0]}
                color="#ff443a"
                size={1.32}
                strength={0.48}
              />
            )}
          </group>
        ))}
      </group>
      <group ref={village}>
        <mesh>
          <sphereGeometry args={[0.252, 28, 18]} />
          <Glass color="#35b5d1" />
        </mesh>
        <SetPiece build={keepsake} />
      </group>
    </group>
  )
}
