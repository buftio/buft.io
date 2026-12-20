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
import { Maw } from './dawnhold/maw'
import { has, number } from '../story/types'
import { ease, SetPiece, Halo, Shade, tau, up, type StageProps } from './craft'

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

function keeper(m: Model) {
  m.drum(pine, [0, 0.13, 0], 0.202, 0.268, undefined, 0.6, 0.14)
  m.oval('#fba46b', [0, 0.365, 0], [0.182, 0.182, 0.171])
  m.oval(pine, [0, 0.471, 0], [0.201, 0.124, 0.207])
  m.drum(gold, [0, 0.441, 0], 0.212, 0.042)
  m.oval(red, [0, 0.612, -0.026], [0.051, 0.092, 0.068], [0.46, 0, 0])
  for (const d of [-1, 1])
    m.oval(ink, [0.063 * d, 0.372, 0.157], [0.024, 0.033, 0.022])
  m.box(gold, [0, 0.162, 0.178], [0.121, 0.121, 0.036], [0, 0, Math.PI / 4], 2)
}

function pike(m: Model) {
  m.drum(wood, [0, 0.181, 0], 0.019, 0.79)
  m.put(
    new T.OctahedronGeometry(0.061),
    '#acfaff',
    [0, 0.624, 0],
    [1, 2, 1],
    undefined,
    2,
  )
  m.oval('#efa06b', [0, 0, 0], [0.061, 0.058, 0.061])
}

function Answer({ run }: StageProps) {
  const guard = useRef<T.Group>(null)
  const spear = useRef<T.Group>(null)
  const ring = useRef<T.Mesh>(null)
  const gap = number(run.view.save, 'breach')
  useFrame(() => {
    const t =
      run.view.settings.reduced || run.view.beat !== 'ring' ? 8 : run.beatTime
    const raised = ease(t, 2.85, 3.63)
    guard.current!.scale.setScalar(raised + 0.112 * Math.sin(raised * Math.PI))
    spear.current!.rotation.z = -1.42 * (1 - ease(t, 3.47, 4.41))
    ring.current!.geometry.setDrawRange(
      0,
      Math.floor(100 * ease(t, 1.79, 3.12)) * 6,
    )
  })
  return (
    <>
      <mesh
        ref={ring}
        position-y={1.015}
        rotation={[-Math.PI / 2, 0, Math.PI / 2 - ((gap - 1) * tau) / 5]}
      >
        <ringGeometry args={[0.945, 1.016, 100]} />
        <meshBasicMaterial color="#82ffff" />
      </mesh>
      <group ref={guard} position-y={1.025} rotation-x={-0.21}>
        <SetPiece build={keeper} />
        <group ref={spear} position={[0.226, 0.231, 0.039]}>
          <SetPiece build={pike} />
        </group>
        <Halo
          at={[0, 0.164, 0.194]}
          color="#68feff"
          size={0.625}
          strength={0.54}
        />
      </group>
    </>
  )
}

function Beacon({ run, i }: StageProps & { i: number }) {
  const { save, beat, settings } = run.view
  const gap = number(save, 'breach')
  const last = i === gap
  const mark = has(save, 'mark')
  const swept = has(save, 'swept')
  const built = String(save.work.posts ?? '').includes(String(i + 1))
  const glow = useRef<T.Group>(null)
  const shaft = useRef<T.MeshBasicMaterial>(null)
  const a = ((i - 1) * tau) / 5
  const cyan = last && mark
  useFrame(() => {
    const t = settings.reduced ? 8 : run.beatTime
    const strike =
      beat === 'maw'
        ? 0.17 + i * 0.134
        : beat === 'ring'
          ? 1.79 + ((gap - i + 5) % 5) * 0.266
          : -1
    let on = swept || built ? 1 : 0
    if (last && swept) {
      if (beat === 'maw') on = 1 - ease(t, 3.61, 3.91)
      else if (beat === 'ring') on = ease(t, 1.69, 1.88)
      else on = mark ? 1 : 0
    }
    const flare = strike < 0 ? 0 : Math.exp(-Math.abs(t - strike) * 5.92)
    const lamp = glow.current!
    lamp.visible = on > 0
    lamp.scale.setScalar(on * (1 + 0.22 * flare))
    shaft.current!.opacity = flare * 0.331
  })
  return (
    <group position={[Math.sin(a) * 0.983, 0.979, -Math.cos(a) * 0.983]}>
      <SetPiece build={post} />
      <group ref={glow} position-y={0.53}>
        <Halo
          at={[0, 0, 0]}
          size={0.94}
          strength={0.86}
          color={cyan ? '#79fffd' : '#ffa13c'}
        />
        <mesh>
          <cylinderGeometry args={[0.124, 0.136, 0.192, 14]} />
          <meshBasicMaterial color={cyan ? '#abffff' : '#fff8c3'} />
        </mesh>
        <mesh position-y={0.74}>
          <cylinderGeometry args={[0.166, 0.037, 1.48, 12, 1, true]} />
          <meshBasicMaterial
            ref={shaft}
            transparent
            depthWrite={false}
            color={mark ? '#69feff' : '#ffcd4d'}
            blending={T.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  )
}

export function Field({ run }: StageProps) {
  const { save, beat, settings } = run.view
  const mark = has(save, 'mark')
  const eye = useRef<T.Group>(null)
  const last = useRef(0)
  useFrame(() => {
    const t = run.beatTime
    const k = settings.reduced ? 0.95 : ease(t, 2.93, 5.71)
    eye.current!.position.set(
      k * 3.6,
      2.731 + (settings.reduced ? 0 : 0.104 * Math.sin(t)),
      -k * 0.49,
    )
    const crossed = (n: number) => last.current < n && t >= n
    if (beat === 'maw' && crossed(3.71)) {
      run.music.rustle(291, 0.34, 0.81)
      run.music.tone(78, 0.24, 1.57)
    }
    if (beat === 'ring') {
      if (crossed(1.79)) run.music.bell(8, 3.6)
      if (crossed(3.62)) run.music.bell(5, 2.7)
    }
    last.current = beat ? t : 0
  })
  return (
    <group position={[-1.65, 0, -0.39]}>
      <SetPiece build={table} />
      <Shade r={1.81} d={1.43} />
      {(!mark || beat === 'ring') && <Maw run={run} />}
      {[0, 1, 2, 3, 4].map((i) => (
        <Beacon key={i} i={i} run={run} />
      ))}
      {mark && <Answer run={run} />}
      <group ref={eye} visible={beat === 'maw'}>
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
