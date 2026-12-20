import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { gable } from '@/travel/river/buildings'
import {
  gold,
  ink,
  pine,
  red,
  wood,
  type Model,
} from '@/three/clay/shaded/model'
import { has, number, owns } from '../../story/types'
import { SetPiece, Halo, up, ease, tau, type StageProps } from '../craft'
import { local } from '../shops'

export function sovereign(m: Model) {
  coin(m, false)
}
function silver(m: Model) {
  coin(m, true)
}
function coin(m: Model, pale: boolean) {
  m.drum(
    pale ? '#a4bcd0' : '#f8a52b',
    [0, 0, 0],
    0.28,
    0.076,
    up,
    0.54,
    0.28,
    32,
  )
  for (const d of [-1, 1]) {
    const z = d * 0.042
    m.ring(
      pale ? '#e1eef8' : '#ffdd73',
      [0, 0, z],
      0.25,
      undefined,
      false,
      0.66,
    )
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      m.oval(
        pale ? '#edf6ff' : '#ffe285',
        [0.201 * Math.cos(a), 0.201 * Math.sin(a), z],
        [0.014, 0.014, 0.009],
      )
    }
    for (const x of [-0.115, 0.115])
      for (const y of [-0.15, 0.15])
        m.rod(pale ? '#668395' : '#cc6322', [x, 0, z], [0, y, z], 0.019)
    m.oval(pale ? '#d8eafa' : '#ffed92', [0, 0, z], [0.042, 0.081, 0.022])
  }
}
const counters = [-1.68, 0, 1.68]
export function banks(m: Model) {
  m.box(pine, [0, 0.56, 0], [5.09, 1.12, 1.18])
  m.box(ink, [0, 1.107, 0], [5.06, 0.099, 1.22])
  for (let i = -17; i <= 17; i++) {
    const x = i * 0.14
    m.rod('#ac6444', [x, 1.14, -0.51], [x, 1.14, 0.52], 0.066)
  }
  for (const d of [-1, 1]) {
    m.box(gold, [0, 1.154, 0.558 * d], [5.17, 0.142, 0.139])
    m.box(wood, [0, 0.22, 0.574 * d], [5.14, 0.192, 0.123])
    for (let j = -5; j <= 5; j++) {
      const x = j * 0.458
      m.drum(gold, [x, 0.863, d * 0.596], 0.174, 0.048, up)
      m.drum(ink, [x, 0.863, d * 0.631], 0.129, 0.05, up)
      m.drum('#d47c42', [x, 0.863, d * 0.668], 0.052, 0.024, up)
    }
  }
  counters.forEach((x, i) => {
    gable(m, [x, 2.274, -0.37], 1.58, 0.96, 0.39, '#167c80', gold)
    for (const d of [-1, 1]) {
      m.rod(
        wood,
        [x + 0.618 * d, 1.12, -0.357],
        [x + 0.618 * d, 2.31, -0.357],
        0.055,
      )
      m.drum(gold, [x + 0.618 * d, 1.565, -0.357], 0.082, 0.11)
      for (let k = 0; k < 3 + i; k++)
        m.drum(gold, [x + d * 0.421, 1.476 + k * 0.047, -0.302], 0.109, 0.048)
    }
    m.box('#804330', [x, 1.32, -0.368], [1.21, 0.278, 0.49])
    m.box(gold, [x, 1.45, -0.368], [1.34, 0.074, 0.54])
    m.ring(gold, [x, 2.424, 0.116], 0.127)
    for (let k = 0; k <= i; k++) {
      m.drum(ink, [x + (k - i * 0.5) * 0.17, 1.359, -0.108], 0.076, 0.044, up)
    }
  })
}
function teller(m: Model) {
  local(m, [0, -0.34, 0], 0.787, red)
}
function lights(m: Model) {
  for (const [i, x] of counters.entries())
    for (let k = 0; k <= i; k++)
      m.bulb([x + (k - i * 0.5) * 0.17, 1.359, -0.069], 0.061, 0.43)
}
export function Conveyor({ run }: StageProps) {
  const coin = useRef<Group>(null),
    clerks = useRef<Group>(null),
    glint = useRef<Group>(null)
  const solved = has(run.view.save, 'belt')
  const start = useRef(0)
  useFrame(() => {
    const quiet = run.view.settings.reduced
    if (!solved) start.current = run.t
    const time = quiet ? 0 : run.t - start.current
    const phase = (time % 3.6) / 3.6
    const x = solved && !quiet ? -2.35 + 4.7 * phase : -2.24
    const wheel = coin.current!
    wheel.position.set(x, 1.49 + 0.012 * Math.sin(x * 22), 0.236)
    wheel.rotation.set(-0.08, 0.31 + 0.16 * Math.sin(x * 3), -x / 0.28)
    wheel.scale.setScalar(
      solved && !quiet ? ease(phase, 0, 0.06) * (1 - ease(phase, 0.94, 1)) : 1,
    )
    glint.current!.position.x = x
    clerks.current!.children.forEach((cashier, i) => {
      const offset = x - counters[i]
      const watch = solved ? offset : run.hero.at[0] - counters[i]
      const nod = solved && !quiet ? Math.exp(-offset * offset * 10) : 0
      cashier.rotation.y = quiet ? 0 : Math.atan2(watch, 1.6) * 0.57
      cashier.rotation.x = 0.21 * nod
      cashier.position.y =
        1.438 +
        0.016 * Math.sin(run.t * 2.6 + i * 2) * Number(!quiet) -
        0.061 * nod
    })
  })
  return (
    <>
      <group ref={clerks}>
        {counters.map((x) => (
          <group key={x} position={[x, 1.438, -0.386]}>
            <SetPiece build={teller} />
          </group>
        ))}
      </group>
      <group ref={coin}>
        <SetPiece build={solved ? sovereign : silver} />
      </group>
      <group ref={glint} visible={solved}>
        <Halo at={[0, 1.46, 0.188]} size={0.86} strength={0.55} />
      </group>
      {solved && <SetPiece build={lights} />}
    </>
  )
}

export function Tray({ run }: StageProps) {
  const coin = useRef<Group>(null)
  const s = run.view.save
  const ready = has(s, 'filed') && !owns(s, 'One gold') && !number(s, 'toll')
  const since = useRef(-Infinity)
  useFrame(() => {
    if (!ready) since.current = run.t
    const t = run.view.settings.reduced ? 1 : Math.min(1, run.t - since.current)
    coin.current!.position.y =
      1.892 + 0.34 * (1 - t) ** 2 + 0.2 * Math.abs(Math.sin(t * 9.42)) * (1 - t)
    coin.current!.rotation.x = 1.57 * t - 0.35 * Math.sin(t * 6.28)
  })
  return (
    <group visible={ready}>
      <group ref={coin} position={[2.328, 1.892, -2.779]}>
        <SetPiece build={sovereign} />
      </group>
      <Halo at={[2.328, 1.91, -2.779]} size={1.13} strength={0.57} />
    </group>
  )
}
