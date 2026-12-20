import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import {
  cadetGeometry,
  costumeGeometry,
  sergeantGeometry,
} from '@/cameos/academy/folk'
import { type Model, gold, ink, ivory, wood } from '@/three/clay/shaded/model'
import { has } from '../../story/types'
import { academy } from '../citadel'
import {
  ease,
  Figurine,
  Halo,
  SetPiece,
  Shade,
  type StageProps,
} from '../craft'

function patch(m: Model) {
  m.box('#653446', [0, 0, 0], [0.51, 0.414, 0.054])
  m.box('#ffc28e', [0, 0, 0.032], [0.47, 0.371, 0.029])
  for (const d of [-1, 1]) {
    for (let i = -2; i <= 2; i++)
      m.box(
        ink,
        [i * 0.084, d * 0.164, 0.05],
        [0.032, 0.068, 0.012],
        [0, 0, d * 0.21],
      )
    for (let i = -1; i <= 1; i++)
      m.box(ink, [d * 0.219, i * 0.089, 0.05], [0.062, 0.027, 0.012])
  }
}

function spear(m: Model) {
  m.drum(wood, [0, 0, 0], 0.032, 1.41)
  m.drum(gold, [0, 0.6, 0], 0.059, 0.12)
  m.put(
    new T.OctahedronGeometry(0.111),
    ivory,
    [0, 0.775, 0],
    [0.86, 1.85, 0.52],
  )
  m.oval('#f19e6f', [0, 0, 0], [0.115, 0.125, 0.105])
}

export function Drill({ run }: StageProps) {
  const aspect = useThree((state) => state.size.width / state.size.height)
  const size =
    run.view.beat === 'child' ? Math.max(0.45, Math.min(1, aspect)) : 1
  const rise = (1 - size) * 0.74
  const child = useRef<T.Group>(null)
  const patrol = useRef<T.Group>(null)
  const previous = useRef(0)
  useFrame(() => {
    const { beat, settings, save } = run.view
    const scene = beat === 'child'
    const t = scene ? run.beatTime : 0
    const now = settings.reduced ? 0 : run.t
    const turn =
      scene && !settings.reduced ? ease(t, 0.98, 2.18) : +has(save, 'turned')
    const spotted = has(save, 'tick')
    const pass =
      scene && !settings.reduced ? ease(t, 2.31, 4.51) : spotted ? 0 : turn
    const freeze = scene ? 1 : 0
    const hop = Math.sin(turn * Math.PI)
    const pupil = child.current!
    pupil.rotation.y = 0.23 + turn * (Math.PI - 0.19)
    pupil.rotation.z = 0.041 * (1 - freeze) * Math.sin(now * 4.8) - hop * 0.144
    pupil.position.y = hop * 0.127
    patrol.current!.children.forEach((guard, i) => {
      const side = i === 0 ? -1 : 1
      const stride = Math.sin(pass * Math.PI * 5)
      guard.position.z = (i === 0 ? 0.16 : -0.46) + pass * 1.67
      guard.position.y = Math.abs(stride) * 0.086
      guard.rotation.y =
        side * (-1.34 + 1.47 * ease(pass, 0, 0.4) + 0.44 * ease(pass, 0.62, 1))
      guard.rotation.z =
        0.067 * stride + 0.04 * (1 - freeze) * Math.sin(now * 3.4 + i)
      guard.children[1].rotation.z =
        side * (spotted ? 0.92 : 0.12 + 0.32 * hop + 0.15 * stride)
    })
    if (scene) {
      if (previous.current < 1.12 && t >= 1.12)
        run.music.rustle(970, 0.19, 0.39)
      for (const at of [2.93, 3.29, 3.57, 3.86, 4.23]) {
        if (previous.current < at && t >= at) run.music.tone(141, 0.11, 0.12)
      }
    }
    previous.current = t
  })
  return (
    <group position={[-6.34, 0, -3.63]} rotation-y={0.322}>
      <SetPiece build={academy} position={[-0.95, 0, -2.77]} />
      {rise > 0 && (
        <mesh position-y={rise / 2} receiveShadow>
          <cylinderGeometry args={[2.18 * size, 2.3 * size, rise, 28]} />
          <meshStandardMaterial color="#8a5238" />
        </mesh>
      )}
      <group position-y={rise} scale={size}>
        <Shade r={1} />
        <group ref={child}>
          <Figurine build={costumeGeometry} scale={1.32} />
          <group
            position={[0, 0.819, -0.762]}
            rotation={[0.031, Math.PI, -0.193]}
          >
            <SetPiece build={patch} />
            {has(run.view.save, 'tick') && (
              <>
                <mesh position-z={0.065} rotation-z={Math.PI / 4}>
                  <ringGeometry args={[0.083, 0.14, 4]} />
                  <meshBasicMaterial color="#942445" />
                </mesh>
                <Halo at={[0, 0, 0.071]} size={0.46} strength={0.34} />
              </>
            )}
          </group>
        </group>
        <group ref={patrol}>
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[side * 1.38, 0, 0]}
              scale={side < 0 ? 1.21 : 1.08}
            >
              <Figurine build={side < 0 ? sergeantGeometry : cadetGeometry} />
              <SetPiece build={spear} position={[side * 0.4, 0.67, 0.34]} />
              <Shade r={0.58} />
            </group>
          ))}
        </group>
      </group>
      <pointLight
        position={[-0.22, 2.17, 1.64]}
        color="#ffcf8f"
        intensity={6.4}
        distance={4.8}
      />
      <Halo at={[0.86, 2.24, -1.45]} size={1.19} strength={0.57} />
    </group>
  )
}
