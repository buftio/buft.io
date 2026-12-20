import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import {
  copper,
  gold,
  ink,
  ivory,
  mint,
  random,
  red,
  wood,
  type Model,
} from '@/three/clay/shaded/model'
import { ornaments } from '../../director/lantern'
import { has } from '../../story/types'
import { Lantern } from '../cast'
import { Halo, SetPiece, Shade, ease, tau, up, type StageProps } from '../craft'
import { useElapsed } from './effects'

function vigil(m: Model) {
  // The thread, a pot of tea and the split wood left from the long watch.
  for (const [x, z, r] of [
    [-1.63, -0.52, 0.18],
    [-1.81, -0.23, 0.105],
  ]) {
    for (const y of [0.015, 0.294]) m.drum(wood, [x, y, z], r * 1.07, 0.03)
    for (let i = 0; i < 9; i++)
      m.drum(
        i % 3 === 0 ? '#b34425' : '#df7237',
        [x, 0.04 + i * 0.03, z],
        r * 0.91,
        0.027,
      )
    m.drum(ink, [x, 0.309, z], r * 0.34, 0.008)
  }
  const x = -0.17,
    z = -0.78
  m.oval('#284559', [x, 0.177, z], [0.26, 0.19, 0.24], undefined, 0.63)
  m.drum(copper, [x, 0.339, z], 0.163, 0.033)
  m.drum(ink, [x, 0.362, z], 0.132, 0.02)
  m.oval(gold, [x, 0.391, z], [0.044, 0.034, 0.044])
  m.ring(ink, [x, 0.33, z], 0.209)
  m.rod('#335367', [x + 0.147, 0.143, z], [x + 0.339, 0.291, z], 0.057)
  m.ring(gold, [x + 0.34, 0.289, z], 0.054, [1.57, 0, -0.86])
  m.drum(mint, [0.24, 0.074, -0.63], 0.092, 0.154, undefined, 0.38, 0.12)
  m.ring(ivory, [0.24, 0.151, -0.63], 0.11, up)
  m.drum('#5d2326', [0.24, 0.153, -0.63], 0.101, 0.006)
  for (let i = 0; i < 6; i++) {
    const y = 0.072 + (i < 3 ? 0 : i < 5 ? 0.109 : 0.218)
    const z = -3.54 + (i < 3 ? i * 0.149 : i < 5 ? (i - 2.5) * 0.148 : 0.148)
    const d = 0.89 + Math.sin(i) * 0.066
    m.rod('#704035', [0.07, y, z], [d, y, z], 0.078)
    m.rod('#c98d53', [d, y, z], [d + 0.008, y, z], 0.065)
  }
  const rnd = random(126)
  const leaf = new T.ConeGeometry(0.055, 1, 4)
  for (let i = 0; i < 87; i++) {
    const a = (i * tau) / 87
    const x = (5.7 + rnd() * 0.71) * Math.cos(a)
    const z = (4.51 + rnd() * 0.59) * Math.sin(a)
    for (let j = -2; j <= 2; j++) {
      const length = 0.087 + 0.235 * rnd()
      m.put(
        leaf,
        ['#998034', '#737047', '#4a6c50', '#bf8231', '#325451'][j + 2],
        [x + 0.043 * j, length * 0.29, z + 0.09 * rnd()],
        [0.63, length, 0.44],
        [rnd() - 0.5, a, j * 0.34],
      )
    }
    if (i % 3 !== 1) continue
    for (let j = 0; j < 4; j++) {
      const y = 0.14 + 0.132 * rnd()
      const h = x + 0.178 * rnd()
      m.rod('#74563a', [x, 0, z], [h, y, z], 0.009)
      m.oval(j === 3 ? red : '#ffae40', [h, y, z], [0.043, 0.052, 0.043])
    }
  }
  leaf.dispose()
}

function Tracing({ run }: StageProps) {
  const traced = useElapsed(run, has(run.view.save, 'carved'))
  const brush = useRef<T.Group>(null)
  useFrame(() => {
    if (!brush.current) return
    const t = traced()
    brush.current.visible = t > 0 && t < 0.88
    brush.current.position.x = -0.92 + 1.22 * (ease(t, 0, 0.72) - 0.5)
    brush.current.scale.setScalar(1 - ease(t, 0.55, 0.88))
  })
  return (
    <group ref={brush} position={[0, 0.72, -1.544]}>
      <Halo at={[0, 0, 0]} color="#ffac44" strength={1.64} size={0.84} />
      <mesh>
        <octahedronGeometry args={[0.041]} />
        <meshBasicMaterial color="#fffec0" />
      </mesh>
    </group>
  )
}

export function Pendant({ run }: StageProps) {
  const pivot = useRef<T.Group>(null)
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    if (!pivot.current) return
    pivot.current.rotation.z = 0.099 * Math.sin(t * 2.21)
    pivot.current.rotation.y = 0.36 * Math.sin(t * 1.22)
  })
  return (
    <group ref={pivot} position={[-1.56, 2.14, 0.24]} scale={1.41}>
      <Lantern on={false} />
      <SetPiece build={ornaments} />
    </group>
  )
}

function Echo({ run }: StageProps) {
  const wave = useRef<T.Group>(null)
  const answer = useRef<T.Group>(null)
  const time = useElapsed(run, run.view.selected?.id === 'water')
  const action = useElapsed(run, has(run.view.save, 'wave'))
  useFrame(() => {
    if (!wave.current || !answer.current) return
    const s = action() >= 0 ? action() + 0.51 : time()
    const ripple = (g: T.Group, t: number) => {
      g.visible = t > 0 && t < 4.82
      const k = (t % 2.4) / 2.4
      g.scale.setScalar(0.094 + 0.81 * ease(k))
      g.position.y = -0.445 - 0.02 * ease(k, 0.61, 1)
    }
    ripple(wave.current, s)
    ripple(answer.current, s - 0.47)
  })
  return (
    <>
      {[0, 1].map((i) => (
        <group
          ref={i ? answer : wave}
          key={i}
          position={[-7.08 - i * 1.06, -0.441, -0.27 + i * 0.09]}
        >
          {[0.62, 1].map((r) => (
            <mesh key={r} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[r - 0.022, r, 56]} />
              <meshBasicMaterial
                color={i ? '#8be8ff' : '#ffcc81'}
                transparent
                opacity={0.72}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

export function Watch({ run }: StageProps) {
  return (
    <>
      <Wind run={run} />
      <pointLight
        position={[2.3, 3.66, -2.46]}
        color="#85beff"
        intensity={18.51}
        distance={7.95}
      />
      <SetPiece build={vigil} />
      <Shade x={-1.71} z={-0.42} r={0.41} />
      <Shade x={-0.034} z={-0.77} r={0.61} d={0.32} />
      <Tracing run={run} />
      {has(run.view.save, 'joined') && <Echo run={run} />}
    </>
  )
}

export function Morning({ run }: StageProps) {
  const { mode, shot } = run.view
  return (
    <>
      <pointLight
        color="#599cff"
        position={[0.93, 2.31, -0.67]}
        intensity={13.4}
        distance={4.79}
      />
      {(mode === 'title' || shot === 1 || shot === 4) && <Wind run={run} />}
    </>
  )
}

function Wind({ run }: StageProps) {
  const play = run.view.mode === 'play'
  const count = play ? 36 : 16
  const leaves = useRef<T.InstancedMesh>(null)
  const pivot = useRef(new T.Object3D())
  useFrame(() => {
    const mesh = leaves.current
    if (!mesh || run.view.settings.reduced) return
    const p = pivot.current
    for (let i = 0; i < count; i++) {
      const t = run.t * (0.116 + 0.035 * Math.sin(i))
      const d = (t + i * 0.618) % 1
      const a = d * tau + i * 3.1
      const sx = play ? (i % 2 ? 4.51 : -5.23) : 3.23
      const z = play ? -1.6 : -0.2
      p.position.set(
        sx - 3.89 * d + 0.73 * Math.sin(a) + 1.56 * Math.sin(i * 45.21),
        4.41 - 4.59 * d + 0.146 * Math.sin(2 * a),
        z + 0.97 * Math.cos(1.51 * a) + 1.62 * Math.sin(i * 4.31),
      )
      p.rotation.set(0.68 * Math.sin(3.61 * a), a * 1.56, a)
      const size =
        (0.091 + 0.036 * Math.sin(i * 2)) *
        ease(d, 0, 0.084) *
        (1 - ease(d, 0.87, 1))
      p.scale.set(size * 0.54, size * 0.108, size)
      p.updateMatrix()
      mesh.setMatrixAt(i, p.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  if (run.view.settings.reduced) return null
  return (
    <instancedMesh
      args={[undefined, undefined, count]}
      ref={leaves}
      frustumCulled={false}
    >
      <octahedronGeometry args={[1]} />
      <meshStandardMaterial
        color="#ff922f"
        emissive="#9c2e04"
        roughness={0.66}
      />
    </instancedMesh>
  )
}
