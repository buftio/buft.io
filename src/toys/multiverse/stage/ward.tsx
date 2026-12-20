import { useFrame } from '@react-three/fiber'
import { useRef, useMemo, useEffect } from 'react'
import * as T from 'three'
import { redstart } from '@/cameos/redstart'
import { Pig } from '@/cameos/ward/pig'
import { Patient } from '@/cameos/ward/patient'
import { Scientist } from '@/cameos/ward/scientist'
import { Virus } from '@/cameos/ward/virus'
import {
  Bench,
  Flasks,
  Microscope,
  Plant,
  ServerRack,
  Stool,
  Whiteboard,
} from '@/cameos/ward/lab'
import {
  type Model,
  gold,
  ink,
  pine,
  ivory,
  red,
  mint,
  half,
} from '@/three/clay/shaded/model'
import { has } from '../story/types'
import {
  SetPiece,
  Halo,
  Shade,
  Dust,
  Drift,
  type StageProps,
  up,
} from './craft'
import { Gate, Floor, Horizon } from './ground'
import { skyTown } from './shops'
import { shiftLetter } from './visits'

function chirp(r: ReturnType<typeof redstart>, t: number) {
  r.head.rotation.z = 0.17 * Math.sin(t * 4.45)
  r.first.rotation.x = 1.35 - 0.14 * Math.sin(t * 8)
  r.other.rotation.x = -r.first.rotation.x
  r.bird.rotation.y = -0.33 + 0.12 * Math.cos(t * 2.49)
}
export function Bird({
  run,
  thread = false,
}: StageProps & { thread?: boolean }) {
  const r = useMemo(
    () => redstart(new T.MeshBasicMaterial({ vertexColors: true })),
    [],
  )
  useEffect(() => () => r.dispose(), [r])
  useFrame(() => {
    const t = run.view.settings.reduced ? 1 : run.t
    chirp(r, t)
  })
  return (
    <group>
      <primitive object={r.bird} />
      {thread && (
        <mesh position={[0.327, 0.15, 0.112]} rotation-z={-0.15}>
          <torusGeometry args={[0.089, 0.008, 7, 18]} />
          <meshStandardMaterial
            color="#ed207c"
            emissive="#e11657"
            emissiveIntensity={0.46}
          />
        </mesh>
      )}
    </group>
  )
}

export function wardroom(m: Model) {
  for (const d of [-1, 1]) {
    m.box('#243956', [d * 4.73, 0.73, -8.66], [9.54, 1.46, 0.51])
    m.box('#8fc8bf', [d * 4.73, 1.48, -8.66], [9.54, 0.12, 0.71])
    for (let i = 0; i <= 6; i++) {
      const x = d * 1.52 * i
      m.box(pine, [x, 3.8, -8.65], [0.151, 5, 0.19])
      m.box(mint, [x, 1.532, -8.65], [0.25, 0.15, 0.33])
      if (i % 3 === 0) {
        m.drum('#2a354b', [x, 5.3, -8.33], 0.46, 0.37, undefined, 0.2, 0.211)
        m.bulb([x, 5.11, -8.33], 0.17, 1.74, '#87f6ff')
      }
    }
    for (let j = 0; j < 4; j++)
      m.box('#3b4865', [d * 4.58, 2.54 + j * 1.21, -8.68], [9.48, 0.095, 0.16])
    m.box('#2b3749', [d * 11.18, 0.49, 0], [0.194, 0.96, 17.57])
    for (let j = 0; j < 5; j++) {
      const x = d * 10.98,
        z = -7.74 + j * 3.88
      m.rod('#4e6572', [x, 0, z], [x, 3.96, z], 0.084)
      m.drum(pine, [x, 3.898, z], 0.476, 0.42, undefined, 0.31, 0.18)
      m.bulb([x, 3.69, z], 0.167, 2.19, '#ffc67c')
    }
  }
  for (const side of [-0.92, 0.92])
    for (const z of [1.73, 3.84]) {
      m.drum(ink, [side, 0.66, z], 0.068, 1.32)
      m.oval(gold, [side, 1.32, z], [0.119, 0.119, 0.119])
      m.ring(ink, [side, 0.151, z], 0.138)
    }
  m.box(pine, [0, 0.62, 2.8], [2.018, 0.286, 2.74])
  m.box(ivory, [0, 0.846, 2.8], [1.894, 0.26, 2.62], undefined, 0.06, 2)
  m.box(mint, [0, 1.023, 3.66], [1.902, 0.166, 0.86])
  for (const z of [1.73, 3.84])
    m.box('#aacbc8', [0, 1.03, z], [1.834, 0.245, 0.15])
  m.box('#843e49', [5.95, 0.21, 3.75], [2.42, 0.38, 1.9])
  m.box('#efb273', [5.95, 0.397, 3.75], [2.31, 0.25, 1.83], undefined, 0.08, 2)
  m.box(ivory, [-7.22, 1.39, 3.22], [1.1, 0.23, 0.81])
  for (let j = 0; j < 6; j++)
    m.box(red, [-7.21, 1.513, 3.22 - 0.29 + j * 0.107], [0.878, 0.014, 0.024])
  m.ring('#66d9e2', [-6.76, 2.82, -2.12], 0.998)
  m.ring(gold, [-6.76, 2.82, -2.12], 0.864)
  m.rod(ink, [-6.76, 1.321, -2.17], [-6.76, 2.31, -2.17], 0.116)
  for (const i of [-1, 0, 1]) {
    const a = -Math.atan(0.38 * i)
    m.box(pine, [i * 1.81, 0.016, -2.63], [1.67, 0.022, 8.03], [0, a, 0])
    for (const j of [-1, 1])
      m.box(
        '#a0b5c1',
        [i * 1.81 + j * 0.778, 0.031, -2.63],
        [0.064, 0.017, 8.04],
        [0, a, 0],
      )
    for (let n = 0; n < 10; n++) {
      const z = -6.16 + n * 0.81
      m.box(
        '#9bcacb',
        [i * (0.797 - 0.39 * z), 0.032, z],
        [0.267, 0.015, 0.267],
        [0, 0.78, 0],
      )
    }
    m.drum(pine, [i * 3.6, 0.06, -6.87], 0.84, 0.12)
    m.ring(gold, [i * 3.6, 0.133, -6.87], 0.682, up)
  }
}
function outline(m: Model) {
  for (const [x, y] of [
    [0, 0],
    [0, 1],
    [0, 2],
    [-1, 0],
  ]) {
    m.box(
      gold,
      [(x + 0.5) * 0.41, (1 - y) * 0.41, 0],
      [0.38, 0.38, 0.19],
      undefined,
      2,
    )
    m.box(
      '#734641',
      [(x + 0.5) * 0.41, (1 - y) * 0.41, 0.09],
      [0.293, 0.293, 0.05],
    )
  }
}
function Lane({ run, i }: StageProps & { i: number }) {
  const threat = useRef<T.Group>(null),
    flash = useRef<T.Group>(null)
  useFrame(() => {
    if (!threat.current || !flash.current) return
    const w = run.watch
    const o = w.active().find((o) => o.lane === i)
    threat.current.visible = !!o
    if (o) {
      const p = w.progress(o),
        t = run.view.settings.reduced ? 0 : w.time
      threat.current.position.set(
        (i - 1) * (3.6 - 2.93 * p),
        0.81 + 0.18 * Math.sin(7 * t),
        -6.84 + 8.44 * p,
      )
      threat.current.rotation.y = 0.32 * Math.cos(5 * t)
      threat.current.rotation.z = 0.27 * Math.cos(4 * t)
    }
    flash.current.visible = w.light[i] > w.time
  })
  return (
    <>
      <group ref={threat}>
        <group scale={1.48} rotation-x={-0.7}>
          <Virus kind={i} />
        </group>
        <Halo at={[0, 0, 0]} color="#ff3747" size={2.16} strength={0.86} />
      </group>
      <group
        ref={flash}
        position={[(i - 1) * 1.81, 0.079, -2.58]}
        rotation-y={-Math.atan(0.38 * (i - 1))}
      >
        <mesh rotation-x={-half}>
          <planeGeometry args={[1.48, 8.23]} />
          <meshBasicMaterial
            transparent
            depthWrite={false}
            opacity={0.74}
            color="#ffbd43"
            blending={T.AdditiveBlending}
          />
        </mesh>
        <Halo at={[0, 0.48, 0]} color="#ff9a4a" size={6.58} />
        <pointLight
          position={[0, 1, 0]}
          color="#fbc276"
          intensity={22}
          distance={6}
        />
      </group>
    </>
  )
}
export function Ward({ run }: StageProps) {
  const { save: s, panel, settings } = run.view,
    awake = has(s, 'morning')
  const night = panel === 'encounter'
  const veil = useRef<T.Group>(null)
  useFrame(() => {
    if (veil.current)
      veil.current.visible = night && run.watch.time < run.watch.hidden
  })
  return (
    <>
      <Floor type="marble" color="#546772" />
      <Horizon
        air={awake ? '#ff9671' : '#263257'}
        top="#12122e"
        sun={awake ? '#ffc97e' : '#9ccaff'}
      />
      <SetPiece build={skyTown} position={[0, -2, -6]} scale={1.25} />
      <SetPiece build={wardroom} />
      <group position={[-6.76, 2.82, -2.06]}>
        <Drift run={run}>
          <SetPiece build={outline} />
        </Drift>
      </group>
      <group position={[-6.75, 0, -1.96]} scale={1.92}>
        <Bench />
        <Microscope position={[-0.59, 0.86, 0]} />
        <Flasks bubbling={!settings.reduced} position={[0.61, 0.864, 0]} />
      </group>
      <group position={[-7.22, 0, 3.22]} scale={1.61}>
        <Bench />
      </group>
      {s.doors[4] && (
        <SetPiece
          build={shiftLetter}
          position={[-7.11, 1.432, 3.39]}
          rotation-y={-0.32}
        />
      )}
      <ServerRack position={[-8.23, 0, -6.67]} scale={1.89} />
      <Plant position={[-9.86, 0, -4]} scale={2.45} />
      <Whiteboard position={[7.13, 0, -2.76]} scale={1.78} />
      <Stool position={[3.49, 0, -2.48]} scale={1.51} />
      <Scientist
        variant={4}
        action={awake ? 'cheer' : 'think'}
        position={[6.37, 0, -0.87]}
        rotation-y={-0.74}
        scale={1.55}
        reduced={settings.reduced}
      />
      <group position={[0, 1, 3.23]} scale={1.52}>
        <Patient pose={awake ? 'stand' : 'recline'} />
      </group>
      {!has(s, 'pig') && (
        <Pig
          position={[5.95, 0.517, 3.75]}
          scale={1.22}
          rotation-y={-2.61}
          still={settings.reduced}
        />
      )}
      <Shade x={0} z={2.85} r={1.76} d={2.35} />
      <Shade x={-6.75} z={-1.8} r={2.68} d={1.43} />
      <Shade x={5.95} z={3.75} r={1.7} />
      <Shade x={6.37} z={-0.87} r={0.81} />
      <pointLight
        color="#6bbfff"
        position={[-6, 3, 0]}
        intensity={28}
        distance={9}
      />
      <pointLight
        color="#ffa95e"
        position={[4.53, 2.54, 4.37]}
        intensity={31}
        distance={9}
      />
      <pointLight
        color="#ffb456"
        position={[0, 3.2, 3.11]}
        intensity={25}
        distance={7}
      />
      <group ref={veil} position={[0, 0.25, 2.73]}>
        <mesh>
          <sphereGeometry args={[2.04, 36, 24]} />
          <meshStandardMaterial color="#2a2650" transparent opacity={0.68} />
        </mesh>
        <Halo at={[0, 1.57, 0]} size={5.68} color="#686eff" />
      </group>
      {night && [0, 1, 2].map((i) => <Lane key={i} i={i} run={run} />)}
      <Gate at={[6.34, 0, -5.84]} open={has(s, 'denial3')} />
      {has(s, 'denial3') && (
        <group position={[3.49, 0.93, -2.48]} scale={1.27}>
          <Bird run={run} />
        </group>
      )}
      <Dust run={run} color="#9de0ff" high={8} count={261} />
    </>
  )
}
