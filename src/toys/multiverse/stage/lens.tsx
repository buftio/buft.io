import { useRef } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { turned } from '@/cameos/lampwork/pottery'
import { pipGeometry } from '@/cameos/lamplighters/models'
import { conservatory } from '@/travel/river/buildings'
import { apprentice, flask } from '@/travel/river/cargo'
import {
  type Model,
  type XYZ,
  gold,
  ink,
  ivory,
  pine,
  mint,
  red,
  random,
  half,
} from '@/three/clay/shaded/model'
import { has, number } from '../story/types'
import { glass } from '../story/lens'
import {
  Dust,
  Figurine,
  Halo,
  SetPiece,
  Shade,
  tau,
  up,
  type StageProps,
} from './craft'
import { Floor, Gate, Horizon, cable } from './ground'
import { deskTable } from './desk'
import { Traveller } from './cast'
import { Bird } from './ward'

const colors = ['#ff8946', '#524bc7', '#eb5076']
export function bottles(m: Model) {
  glass.forEach(({ x, position }, i) => {
    const y = 0.86,
      z = -3.01,
      c = colors[i]
    m.drum('#432b42', [x, 0.42, z], 0.751, 0.864, undefined, 0.2, 0.587)
    m.drum(gold, [x, 0.839, z], 0.671, 0.106)
    const bottle = turned(
      [
        [0, 0, ink],
        [0.43, 0, pine],
        [0.54, 0.08, c],
        [0.575, 0.63, c],
        [0.52, 0.82, c],
        [0.28, 1.05, ivory],
        [0.223, 1.22, c],
        [0.228, 1.43, pine],
        [0.28, 1.46, ivory],
        [0.284, 1.58, gold],
        [0.182, 1.62, gold],
        [0.181, 1.37, pine],
        [0, 1.34, pine],
      ],
      32,
    )
    m.put(bottle, c, [x, y, z], undefined, undefined, 0.66)
    m.drum('#91562e', [x, y + 1.69, z], 0.19, 0.24)
    m.box('#f5e4b2', [x, y + 0.51, z + 0.55], [0.71, 0.56, 0.108])
    for (const j of [-1, 0, 1])
      m.oval(ink, [x + j * 0.198, y + 0.444, z + 0.637], [0.072, 0.072, 0.066])
    m.oval(
      red,
      [x + (position === 2 ? 0 : 0.198), y + 0.618, z + 0.63],
      [0.084, 0.084, 0.081],
    )
    m.glow([x, y + 0.88, z + 0.55], 1.78, c)
  })
}
export function arcade(m: Model) {
  const rnd = random(593)
  for (let j = -2; j <= 2; j++) {
    const x = j * 4.32,
      z = -8.71
    m.put(new T.TorusGeometry(2.16, 0.109, 8, 32, Math.PI), gold, [x, 4.21, z])
    m.put(new T.TorusGeometry(2.03, 0.053, 8, 32, Math.PI), pine, [x, 4.21, z])
    m.box('#146369', [x, 0.54, z], [4.32, 1.1, 0.49])
    for (let k = -3; k <= 3; k++) {
      m.rod(
        '#b9703b',
        [x + 0.67 * k, 1, z],
        [x + 0.67 * k, 4.21 + Math.sqrt(2.08 ** 2 - (k * 0.67) ** 2), z],
        0.049,
      )
      if (k < 3)
        m.rod(
          pine,
          [x + 0.67 * k, 4.12, z],
          [x + 0.67 * k + 0.67, 4.12, z],
          0.044,
        )
    }
    for (const d of [-1, 1]) {
      m.drum(pine, [x + d * 2.11, 2.11, z], 0.166, 4.26)
      m.drum(gold, [x + d * 2.11, 4.17, z], 0.258, 0.172)
    }
    m.rod(ink, [x, 6.23, z], [x, 5.29, z], 0.026)
    m.bulb([x, 5.21, z], 0.166, 1.43, '#ffe4b3')
    for (let k = 0; k < 9; k++) {
      const t = rnd() * 4 - 2,
        c = ['#3ea37f', '#0f574e', '#4f7751'][k % 3]
      m.oval(
        c,
        [x + t, 0.64 + rnd() * 0.94, z + 0.75],
        [0.26, 0.74, 0.23],
        [0.3 * rnd(), 0, (rnd() - 0.5) * 1.62],
      )
    }
  }
  for (const d of [-1, 1])
    for (let j = 0; j < 2; j++) {
      const x = d * 10.72,
        z = -3.86 + j * 6.1
      m.box('#2f493a', [x, 0.83, z], [1.18, 1.74, 5.89])
      for (let k = 0; k < 8; k++)
        flask(
          m,
          [x, 1.67, z + k * 0.672 - 2.34],
          0.69 + rnd() * 0.36,
          colors[k % 3],
        )
      m.rod(pine, [x, 0, z - 3], [x, 6, z - 3], 0.118)
      cable(m, [x, 6, z - 3], [x, 6, z + 3], 9, 0.81)
    }
  deskTable(m, [-4.62, 1.16, 1.52], 4.2, 1.81)
  for (let i = 0; i < 3; i++)
    flask(m, [-5.98 + i * 0.44, 1.2, 1.12], 0.65, colors[i])
  m.drum(ivory, [-4.38, 1.21, 1.93], 0.491, 0.072)
  for (let i = 0; i < 3; i++)
    m.oval(ink, [-4.66 + i * 0.266, 1.362, 1.94], [0.13, 0.13, 0.13])
  m.oval(red, [-4.42, 1.374, 1.6], [0.153, 0.153, 0.153])
  m.drum(gold, [-8.12, 0.521, 4.31], 0.42, 1.08, undefined, 0.31, 0.71)
  m.drum('#74cbd7', [-8.12, 1.061, 4.31], 0.613, 0.08)
  apprentice(m, [4.65, 0.05, 3.44], 1.19)
}
export function lensBody(m: Model) {
  m.drum('#165158', [0, 0.32, 0], 1.87, 0.67, undefined, 0.18, 1.58)
  for (const h of [0.09, 0.53, 0.66]) m.ring(gold, [0, h, 0], 1.73, up)
  m.drum('#4d2d40', [0, 0.839, 0], 1.63, 0.27)
  m.drum('#16454f', [0, 1, 0], 1.43, 0.113)
  for (const d of [-1, 1]) {
    m.drum(pine, [d * 1.68, 1.47, 0], 0.14, 2.11)
    m.drum(gold, [d * 1.58, 2.45, 0], 0.22, 0.51, [0, 0, half])
    m.ring(gold, [d * 1.68, 0.82, 0], 0.204, up)
  }
  m.ring('#cf7b34', [0, 2.45, 0], 1.42, [0.22, 0, 0])
  m.ring(gold, [0, 2.45, 0.148], 1.337, [0.22, 0, 0])
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28
    m.oval(
      i % 4 ? gold : ivory,
      [
        Math.sin(a) * 1.481,
        2.45 + 1.446 * Math.cos(a),
        0.16 + 0.323 * Math.cos(a),
      ],
      [0.05, 0.05, 0.05],
    )
  }
  for (let i = 0; i < 5; i++) {
    const a = ((i - 1) * tau) / 5
    const x = Math.sin(a) * 0.96,
      z = -0.84 * Math.cos(a)
    m.drum('#ac5341', [x, 1.18, z], 0.124, 0.26)
    m.ring(gold, [x, 1.315, z], 0.107, up)
  }
  m.box('#862e40', [0, 1.2, 0], [0.95, 0.23, 0.69])
  m.box('#d58b46', [0, 1.35, 0], [1.01, 0.08, 0.74])
  m.box(pine, [0, 1.42, 0], [0.848, 0.052, 0.639])
  for (let i = 0; i < 8; i++)
    m.box(gold, [-0.4 + i * 0.107, 1.452, 0], [0.012, 0.008, 0.622])
}
function Tiny({ run }: StageProps) {
  const s = run.view.save
  const a = ((number(s, 'breach') - 1) * tau) / 5
  const scar: XYZ = [0.96 * Math.sin(a), 1.469, -0.84 * Math.cos(a)]
  return (
    <group position={[4.15, 0, -1.83]}>
      <SetPiece build={lensBody} />
      <group visible={has(s, 'label')}>
        <Figurine
          build={pipGeometry}
          position={[0, 1.291, -0.55]}
          scale={0.81}
        />
        <group position={[0.071, 1.46, 0.04]} rotation-y={-0.6} scale={0.223}>
          <Traveller run={run} tiny />
        </group>
        {has(s, 'loupe') && (
          <>
            <mesh position={scar}>
              <sphereGeometry args={[0.133, 14, 12]} />
              <meshBasicMaterial color="#ff6c9e" />
            </mesh>
            <Halo at={scar} color="#ff5899" size={0.98} />
          </>
        )}
        <pointLight
          intensity={0.52}
          distance={3.6}
          color="#ffe1a4"
          position={[0.3, 2.56, 0.79]}
        />
      </group>
      <mesh position={[0, 2.45, 0]} rotation-x={0.22}>
        <circleGeometry args={[1.33, 48]} />
        <meshStandardMaterial
          color="#5dfff2"
          side={T.DoubleSide}
          transparent
          opacity={0.132}
          depthWrite={false}
          roughness={0.148}
          metalness={0.22}
        />
      </mesh>
      <Halo at={[0, 2.42, -0.92]} size={3.72} color="#87fff3" strength={0.55} />
      <Shade r={2.43} />
    </group>
  )
}
function Throws({ run }: StageProps) {
  const group = useRef<T.Group>(null)
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    group.current?.children.forEach((o, i) => {
      const n = t * 2.9 + i * half
      o.position.set(
        0.766 * Math.cos(n),
        1.13 + 1.27 * Math.sin(n) ** 2,
        0.66 + 0.245 * Math.sin(n),
      )
    })
  })
  return (
    <group ref={group} position={[4.65, 0, 3.44]}>
      {[ink, ink, red, ink].map((tone, i) => (
        <mesh key={i} castShadow>
          <sphereGeometry args={[0.172, 18, 12]} />
          <meshStandardMaterial
            color={tone}
            emissive={tone}
            emissiveIntensity={0.31}
            roughness={0.32}
          />
        </mesh>
      ))}
    </group>
  )
}
export function Glasshouse({ run }: StageProps) {
  return (
    <>
      <Horizon air="#efb881" top="#385b70" sun="#fffac2" />
      <Floor color="#38645c" type="marble" />
      <SetPiece build={bottles} />
      {run.view.save.doors[5] && (
        <group position={[-3.89, 2.47, -3.01]} scale={1.12}>
          <Bird run={run} />
        </group>
      )}
      <SetPiece build={arcade} />
      <Tiny run={run} />
      <Throws run={run} />
      <SetPiece
        build={conservatory}
        position={[-4.67, -1.12, -14.24]}
        scale={2.99}
      />
      <Gate at={[6.64, 0, -5.53]} open={has(run.view.save, 'loupe')} />
      <Shade x={4.65} z={3.44} r={1.08} />
      <Shade x={-4.5} z={1.48} r={2.7} d={1.39} />
      {glass.map((b) => (
        <Shade key={b.id} x={b.x} z={-3.01} r={1.16} />
      ))}
      <pointLight
        intensity={36}
        distance={8}
        color="#57cec8"
        position={[-3, 2.46, -2.67]}
      />
      <pointLight
        intensity={37}
        distance={7}
        color="#ffb269"
        position={[4.07, 3.61, 3.94]}
      />
      <Dust run={run} color={mint} count={467} />
    </>
  )
}
