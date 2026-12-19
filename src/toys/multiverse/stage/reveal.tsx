import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { type Model } from '@/three/clay/shaded/model'
import { type StageProps, ease, Halo, SetPiece, Shade, mix } from './craft'
import { Traveller } from './cast'
import { lastFlame } from '../story/beats'
import type { Run } from '../run'
export function revealShot(
  eye: T.Vector3,
  target: T.Vector3,
  run: Run,
  small: boolean,
) {
  const { shot, settings } = run.view
  if (shot < 3) {
    const k = settings.reduced ? 0.6 : ease(run.beatTime, 0, 1.96)
    eye.set(
      0.12 - 0.53 * k,
      1.136 + 0.098 * k,
      (small ? 4.59 : 4.18) - 0.339 * k,
    )
    target.set(-0.43, 0.984 + 0.018 * k, 2.32)
    return small ? 48 : 35
  }
  const time = run.beatTime - lastFlame.tracks
  const k = settings.reduced ? 0.54 : ease(time, 0, 12.46)
  const lift = settings.reduced ? 1 : ease(time, 1.41, 5.19)
  eye.set(
    mix(0.31, -0.67 + 1.36 * k, lift),
    mix(0.61, 1.607, lift),
    (small ? 8.57 : 6.51) - k * 1.25,
  )
  target.set(0.17 + 0.31 * k, 0.046 + 1.233 * lift, mix(3.47, 1.9, lift))
  return small ? 54 : 32 + 3 * lift
}
function Footsteps(m: Model) {
  for (let i = 0; i < 8; i++)
    for (const d of [-1, 1]) {
      const side = i % 2 ? 1 : -1
      const x = 0.175 + d * 0.895 + 0.101 * side
      const z = 2.217 + 0.424 * i
      const ink = d < 0 ? '#553a32' : '#447da1'
      m.oval(ink, [x, 0.046, z], [0.085, 0.016, 0.13], [0, 0.126 * side, 0])
      m.oval(ink, [x + side * 0.023, 0.046, z + 0.155], [0.064, 0.014, 0.057])
    }
}
export function Twins({ run }: StageProps) {
  const first = useRef<T.Group>(null),
    second = useRef<T.Group>(null)
  const beat = run.view.beat
  const play = beat === 'twin' || beat === 'embrace'
  useFrame(() => {
    if (!second.current) return
    const t = run.view.settings.reduced
      ? 6
      : run.beatTime - (beat === 'twin' ? lastFlame.tracks : 0)
    const hug = beat === 'embrace' ? ease(t, 0.6, 3.42) : 0
    const show = beat === 'twin' ? ease(t, 0.127, 3.23) : 1
    second.current.visible = beat !== 'twin' || t >= 0
    second.current.position.set(
      1.07 - 0.59 * hug,
      0.032,
      1.86 - (1 - show) * 1.143 - 0.072 * hug,
    )
    second.current.rotation.y =
      beat === 'twin'
        ? -0.074 - 1.356 * ease(t, 1.63, 3.81)
        : beat === 'embrace'
          ? -1.43
          : Math.atan2(run.hero.at[0] - 1.07, run.hero.at[1] - 1.86)
    if (first.current) {
      first.current.position.set(-0.721 + 0.65 * hug, 0.032, 1.86 + 0.08 * hug)
      first.current.rotation.y =
        beat === 'twin' ? -0.288 + ease(t, 2.61, 5.21) * 1.788 : 1.52
    }
  })
  return (
    <>
      <SetPiece build={Footsteps} />
      {play && (
        <group ref={first} scale={1.13}>
          <Traveller run={run} />
          <Shade r={0.61} />
        </group>
      )}
      <group ref={second} scale={1.13}>
        <Traveller run={run} other />
        <Shade r={0.63} />
      </group>
      <pointLight
        position={[0.88, 1.87, 0.71]}
        color="#99e6ff"
        intensity={play ? 16 : 3.62}
        distance={5}
      />
      {play && (
        <>
          <pointLight
            position={[-2.51, 2.43, 1.45]}
            color="#ff6936"
            intensity={9.14}
            distance={5.46}
          />
          <Halo
            at={[1.07, 1.4, 0.51]}
            size={3.47}
            color="#86d8ff"
            strength={0.64}
          />
        </>
      )}
    </>
  )
}
