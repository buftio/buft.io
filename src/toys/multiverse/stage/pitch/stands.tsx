import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { Sculpture } from '@/three/clay/sculpture'
import { gold, ink, ivory, random, type Model } from '@/three/clay/shaded/model'
import { ease, Figurine, type StageProps } from '../craft'
import { kid, shoe } from '@/cameos/kickabout/kickabout'
import { sinceBell } from './flight'

function supporter(home: boolean) {
  const m = new Sculpture()
  const kit = home ? '#fa334d' : '#23b2e4'
  const skin = home ? '#eca27c' : '#bd7856'
  m.add(kit, new T.SphereGeometry(1, 8, 5).scale(0.28, 0.4, 0.22), [0, 0, 0])
  m.add(skin, new T.SphereGeometry(0.244, 9, 6), [0, 0.47, 0.06])
  m.add(
    ink,
    new T.SphereGeometry(1, 8, 4).scale(0.26, 0.16, 0.24),
    [0, 0.6, 0.04],
  )
  m.block(kit, [0, 0.69, 0.071], [0.51, 0.13, 0.49])
  m.block(ivory, [0, 0.22, 0.112], [0.51, 0.096, 0.21])
  for (const d of [-1, 1]) {
    m.block(ink, [0.085 * d, 0.49, 0.287], [0.04, 0.071, 0.03])
    m.block(kit, [0.29 * d, 0.1, 0.11], [0.095, 0.24, 0.12])
    m.oval(skin, [0.302 * d, 0.24, 0.117], [0.072, 0.084, 0.071])
  }
  return m.finish()
}
function spectators(home: boolean) {
  const rnd = random(home ? 593 : 492)
  const seats = []
  const d = home ? 1 : -1
  for (const end of [-1, 1]) {
    for (let row = 0; row < 6; row++)
      for (let i = 1; i <= 13; i++) {
        if (i % 6 === 0 || rnd() < 0.21) continue
        seats.push({
          x: -end * d * i * 1.01,
          y: 1.28 + row * 0.83,
          z: end * (9.74 + row * 1.12),
          yaw: end < 0 ? 0 : Math.PI,
          near: end > 0,
        })
      }
  }
  for (let row = 0; row < 4; row++)
    for (let j = -9; j <= 9; j++) {
      if (rnd() < 0.31) continue
      seats.push({
        x: d * (11.11 + row * 1.07),
        y: 0.842 + row * 0.59,
        z: j,
        yaw: (-d * Math.PI) / 2,
        near: false,
      })
    }
  const people = seats.map((p) => ({
    ...p,
    phase: rnd() * 6.28,
    scale: 0.79 + 0.24 * rnd(),
    delay: 0.59 + (p.z + 16) * 0.031 + 0.024 * p.x + rnd() * 0.12,
  }))
  return { people, body: supporter(home), actor: new T.Object3D() }
}

export function Supporters({
  run,
  home = false,
}: StageProps & { home?: boolean }) {
  const fans = useRef<T.InstancedMesh>(null)
  const { people, body, actor } = useMemo(() => spectators(home), [home])
  useFrame(() => {
    const { settings, beat } = run.view
    const moving = !settings.reduced
    const t = sinceBell(run)
    let count = 0
    for (const p of people) {
      if (p.near && (beat !== 'kick' || !moving)) continue
      const age = t - p.delay
      const wave = moving ? ease(age, 0, 0.26) : Number(t >= 0)
      const sway = moving ? Math.sin(run.t * 2.43 + p.phase) : 0
      const hop =
        moving && beat === 'kick' ? Math.abs(Math.sin(age * 7.2)) * 0.33 : 0
      actor.position.set(p.x, p.y + wave * (0.21 + hop) + 0.035 * sway, p.z)
      actor.rotation.set(0, p.yaw, sway * (0.066 + 0.11 * wave))
      actor.scale.setScalar(p.scale)
      actor.updateMatrix()
      fans.current!.setMatrixAt(count++, actor.matrix)
    }
    fans.current!.count = count
    fans.current!.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={fans}
      args={[body, undefined, people.length]}
      frustumCulled={false}
    >
      <meshStandardMaterial vertexColors roughness={0.78} />
    </instancedMesh>
  )
}

const red = () => kid(-1, true)
const blue = () => kid(1, false)
export function Mascot({
  run,
  guest = false,
}: StageProps & { guest?: boolean }) {
  const player = useRef<T.Group>(null)
  const boot = useRef<T.Group>(null)
  useFrame(() => {
    if (run.view.settings.reduced) {
      player.current!.position.y = 0.74
      player.current!.rotation.z = 0
      boot.current!.rotation.x = -0.52
      return
    }
    const t = run.t + (guest ? 1.2 : 0)
    const age = sinceBell(run) - (guest ? 0.22 : 0.09)
    const jump =
      run.view.beat === 'kick' && age > 0
        ? Math.abs(Math.sin(age * 6.4)) * Math.exp(-age * 0.63)
        : 0
    player.current!.position.y = 0.74 + jump * 0.65
    player.current!.rotation.z =
      0.059 * Math.sin(t * 2.71) + jump * (guest ? -0.31 : 0.31)
    boot.current!.rotation.x = -0.52 + Math.sin(t * 4) * 0.5 - jump * 0.67
  })
  return (
    <group
      ref={player}
      position={[7.28, 0.74, guest ? 3.62 : 2.8]}
      rotation-y={guest ? -1.34 : -1.07}
      scale={guest ? 1.11 : 1.28}
    >
      <Figurine build={guest ? blue : red} />
      <group ref={boot} position={[guest ? -0.083 : 0.083, 0.29, 0]}>
        <Figurine build={shoe} />
      </group>
    </group>
  )
}

export function dress(m: Model) {
  for (let j = -4; j < 4; j += 2)
    m.box(
      '#257355',
      [0, -0.009, 1 + 2 * j],
      [15.96, 0.022, 1.99],
      undefined,
      0,
      0,
    )
  for (const d of [-1, 1]) {
    const x = 6.68 + d * 1.78
    m.rod(ink, [x, 0, -6.52], [x, 4.04, -6.52], 0.13)
    for (const step of [0, 1, 2])
      for (const dir of [-1, 1])
        m.rod(
          '#bc7352',
          [x, 0.21, -4 - step + 0.39 * dir],
          [x, 1.41 + step * 1.24, -4 - step - 0.39 * dir],
          0.053,
        )
  }
  for (const i of [-1, 0, 1]) {
    m.box('#b62240', [0.99 * i, 1.57, -0.18], [0.88, 2.94, 0.088])
    for (const y of [0.39, 2.34, 2.54])
      m.box(ivory, [0.99 * i, y, -0.23], [0.88, 0.085, 0.032])
    m.ring(gold, [0.99 * i, 1.3, -0.24], 0.262)
    for (const face of [-0.278, 0.323])
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 0.4,
          b = a + Math.PI * 0.8
        m.rod(
          gold,
          [i * 0.99 + 0.21 * Math.sin(a), 1.3 + 0.21 * Math.cos(a), face],
          [i * 0.99 + 0.21 * Math.sin(b), 1.3 + 0.21 * Math.cos(b), face],
          0.012,
        )
      }
  }
}
