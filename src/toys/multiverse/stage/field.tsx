import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  type Model,
  ink,
  red,
  wood,
  gold,
  pine,
  mint,
} from '@/three/clay/shaded/model'
import { blobGeometry } from '@/cameos/bazaar/shapes'
import { has, number } from '../story/types'
import {
  ease,
  Figurine,
  SetPiece,
  Halo,
  Shade,
  tau,
  up,
  type StageProps,
} from './craft'

export function table(m: Model) {
  m.drum(ink, [0, 0.37, 0], 1.36, 0.74, undefined, 0.22, 0.84, 12)
  m.drum(wood, [0, 0.8, 0], 1.66, 0.194)
  m.drum('#24525b', [0, 0.912, 0], 1.54, 0.077)
  m.ring(gold, [0, 0.89, 0], 1.58, up)
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40
    m.box(
      gold,
      [Math.sin(a) * 1.336, 0.966, Math.cos(a) * 1.336],
      [0.041, 0.035, i % 5 ? 0.06 : 0.144],
      [0, a, 0],
    )
  }
  for (let i = 0; i < 5; i++) {
    const a = ((i - 1) * tau) / 5
    m.rod(
      mint,
      [Math.sin(a) * 0.983, 0.965, -Math.cos(a) * 0.983],
      [Math.sin(a + tau / 5) * 0.983, 0.965, -Math.cos(a + tau / 5) * 0.983],
      0.031,
    )
  }
  m.drum('#612344', [0, 0.978, 0], 0.51, 0.045)
  m.ring('#b33857', [0, 1, 0], 0.46, up)
}
export function post(m: Model) {
  m.drum(ink, [0, 0.051, 0], 0.19, 0.151)
  m.drum(pine, [0, 0.26, 0], 0.164, 0.41, undefined, 0.09, 0.099)
  m.drum(gold, [0, 0.404, 0], 0.17, 0.06)
  m.oval('#ffce89', [0, 0.531, 0], [0.114, 0.134, 0.114])
  m.drum(red, [0, 0.68, 0], 0.165, 0.175, undefined, 0.16, 0.011)
}
function growth(m: Model) {
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9,
      x = Math.cos(a),
      z = Math.sin(a)
    let px = 0,
      pz = 0
    for (let j = 0; j < 7; j++) {
      const nx = x * (j + 1) * 0.199 + 0.121 * Math.sin(i + j * 0.96),
        nz = z * (j + 1) * 0.199 + 0.162 * Math.sin(i * 42 + j * 0.78)
      m.rod('#6a183d', [px, 1, pz], [nx, 1, nz], 0.053)
      m.oval(
        j % 2 ? '#d8305a' : '#72163e',
        [nx, 1, nz],
        [0.034 + j * 0.007, 0.064, 0.063],
      )
      px = nx
      pz = nz
    }
  }
}
export function Field({ run }: StageProps) {
  const { save, beat, settings } = run.view
  const mark = has(save, 'mark'),
    lit = has(save, 'swept')
  const thorns = useRef<T.Group>(null),
    eye = useRef<T.Group>(null)
  const last = useRef<T.Group>(null)
  const dark = number(save, 'breach')
  useFrame(() => {
    if (!thorns.current || !eye.current || !last.current) return
    const t = run.beatTime
    const k = beat === 'maw' ? ease(t, 2.32, 6.21) : 1
    const r = beat === 'ring' ? ease(t, 2.16, 3.14) : mark ? 1 : 0
    const v = lit ? Math.max(0.002, k * (1 - r)) : 0
    thorns.current.scale.set(v, 1, v)
    eye.current.visible = beat === 'maw'
    eye.current.position.set(k * 3.6, 2.731 + 0.214 * Math.sin(t), -k * 0.49)
    last.current.visible = mark ? r > 0.51 : beat === 'maw' && k < 0.59
    if (settings.reduced) thorns.current.visible = v > 0.5
  })
  return (
    <group position={[-1.65, 0, -0.39]}>
      <SetPiece build={table} />
      <Shade r={1.81} d={1.43} />
      <group ref={thorns}>
        <SetPiece build={growth} />
      </group>
      {!mark && (
        <Figurine build={blobGeometry} scale={0.67} position-y={0.992} />
      )}
      {Array.from({ length: 5 }, (_, i) => {
        const a = ((i - 1) * tau) / 5
        return (
          <group
            key={i}
            position={[Math.sin(a) * 0.983, 0.979, -Math.cos(a) * 0.983]}
          >
            <SetPiece build={post} />
            {(lit ||
              String(save.work.posts ?? '').includes(String(i + 1)) ||
              i === dark) && (
              <group
                ref={i === dark ? last : undefined}
                visible={i !== dark || mark}
              >
                <Halo
                  at={[0, 0.53, 0]}
                  size={1.091}
                  strength={0.77}
                  color={dark === i ? '#81fffd' : '#ffae49'}
                />
                <mesh position-y={0.53}>
                  <sphereGeometry args={[0.128, 12, 8]} />
                  <meshBasicMaterial
                    color={dark === i ? '#abffff' : '#fffcd2'}
                  />
                </mesh>
              </group>
            )}
          </group>
        )
      })}
      <group ref={eye} visible={false}>
        <pointLight color="#ffb947" intensity={3.7} distance={3.34} />
        <mesh position-y={-0.845}>
          <coneGeometry args={[0.87, 1.69, 36]} />
          <meshBasicMaterial
            color="#ffed99"
            transparent
            opacity={0.146}
            depthWrite={false}
            blending={T.AdditiveBlending}
          />
        </mesh>
        <Halo at={[0, 0, 0]} size={1.56} />
        <mesh>
          <octahedronGeometry args={[0.195]} />
          <meshBasicMaterial color="#fffdd4" />
        </mesh>
      </group>
    </group>
  )
}
