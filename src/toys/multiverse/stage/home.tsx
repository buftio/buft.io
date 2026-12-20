import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { pipGeometry } from '@/cameos/lamplighters/models'
import { WindowWorker } from '@/cameos/hiring/worker'
import { shortcake } from '@/cameos/shortcake/shortcake'
import { net } from '../story/mill'
import { has } from '../story/types'
import { Rug } from '@/carpet/rug'
import {
  type Model,
  red,
  wood,
  ink,
  ivory,
  gold,
  mint,
  half,
} from '@/three/clay/shaded/model'
import { MillBoat } from './mill'
import { Ginger, Lantern, Traveller, Wick } from './cast'
import { Bird } from './ward'
import { Gate } from './ground'
import {
  ease,
  Figurine,
  Halo,
  SetPiece,
  Shade,
  tau,
  up,
  type StageProps,
} from './craft'

function Landing({ run }: StageProps) {
  const ref = useRef<T.Group>(null)
  const wake = useRef<T.InstancedMesh>(null)
  const fleck = useRef(new T.Object3D())
  useFrame(() => {
    if (!ref.current) return
    const k =
      run.view.beat === 'return' && !run.view.settings.reduced
        ? ease(run.beatTime, 0.22, 8.69)
        : 1
    const angle = -1.61 + k * 1.91
    ref.current.position.set(
      7.26 * Math.cos(angle),
      -0.43,
      5.85 * Math.sin(angle),
    )
    ref.current.rotation.y = -Math.atan2(
      5.85 * Math.cos(angle),
      -7.26 * Math.sin(angle),
    )
    if (!wake.current) return
    const foam = fleck.current
    const phase = run.beatTime * 3.6
    wake.current.visible = k < 0.999
    if (!wake.current.visible) return
    const strength = Math.min(1, (1 - k) * 10)
    for (let i = 0; i < 84; i++) {
      const f = (((i % 42) + phase) % 42) / 42
      const d =
        (i < 42 ? -1 : 1) * (0.67 + f * 0.77 + 0.073 * Math.sin(i * 17 + phase))
      const a = angle - 0.03 - 0.69 * f
      const size = (1 - f) * strength * (0.85 + 0.15 * Math.cos(phase + i * 4))
      foam.position.set(
        (7.26 + d) * Math.cos(a),
        -0.428,
        (5.85 + d) * Math.sin(a),
      )
      foam.rotation.y = half - a + 0.15 * Math.cos(i)
      foam.scale.set(0.093 * size, 0.012 * size, 0.023 * size)
      foam.updateMatrix()
      wake.current.setMatrixAt(i, foam.matrix)
    }
    wake.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <group ref={ref} scale={0.86}>
        <MillBoat run={run} />
        <Halo at={[0.2, 2.72, 0]} color="#ffc771" size={1.94} />
        <pointLight
          color="#ffb45a"
          intensity={3.9}
          distance={3.2}
          position={[1.34, 2.28, -1.43]}
        />
      </group>
      <instancedMesh
        ref={wake}
        args={[undefined, undefined, 84]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 7, 4]} />
        <meshBasicMaterial
          color="#a3d9ed"
          transparent
          opacity={0.49}
          depthWrite={false}
        />
      </instancedMesh>
    </>
  )
}
function pillow(m: Model) {
  m.oval(
    '#907c80',
    [0.759, 0.133, 1.094],
    [0.43, 0.263, 0.45],
    [0.05, 0, -0.074],
  )
  for (const d of [-1, 1]) {
    m.oval(wood, [-3.6 + d * 0.135, 0.038, 2.58], [0.112, 0.041, 0.223])
    m.oval('#ca8b47', [-3.6 + d * 0.135, 0.081, 2.58], [0.098, 0.022, 0.212])
    m.rod(
      red,
      [-3.6 + d * 0.135 - 0.081, 0.078, 2.58],
      [-3.6 + d * 0.135, 0.131, 2.48],
      0.016,
    )
    m.rod(
      red,
      [-3.6 + d * 0.135 + 0.081, 0.078, 2.58],
      [-3.6 + d * 0.135, 0.131, 2.48],
      0.016,
    )
  }
}
function salmon(m: Model) {
  m.oval('#eb7b56', [0, 0, 0], [0.411, 0.165, 0.119])
  m.oval('#f4d881', [0.031, -0.057, 0.021], [0.385, 0.105, 0.11])
  for (const d of [-1, 1]) {
    m.oval(
      '#c14e49',
      [-0.431, d * 0.079, 0],
      [0.194, 0.068, 0.042],
      [0, 0, -d * 0.61],
    )
    m.oval(
      '#ffa25b',
      [0, -0.039, d * 0.13],
      [0.113, 0.037, 0.051],
      [0, 0.5 * d, 0.4],
    )
    m.oval(ink, [0.251, 0.032, d * 0.097], [0.029, 0.029, 0.025])
  }
  for (let i = 0; i < 7; i++)
    m.oval(
      gold,
      [0.01 * i - 0.162, 0.151, 0],
      [0.039, 0.086, 0.032],
      [0, 0, 0.71],
    )
}
function Fish({ run }: StageProps) {
  const fish = useRef<T.Group>(null),
    ripple = useRef<T.Group>(null)
  useFrame(() => {
    if (!fish.current || !ripple.current) return
    const k = run.view.settings.reduced
      ? 0.52
      : Math.min(1, Math.max(0, (run.since - 36.18) / 1.63))
    fish.current.position.set(
      -3.11 + k * 2.69,
      -0.842 + 6.82 * k * (1 - k),
      5.82 - 0.12 * k,
    )
    fish.current.rotation.z = Math.atan2(6.82 * (1 - 2 * k), 2.69)
    fish.current.rotation.y = 0.03 + 0.112 * Math.sin(run.t * 16)
    const wave = ease(run.since, 37.71, 39.84)
    ripple.current.scale.setScalar(wave * 1.89)
    ripple.current.visible = wave > 0
    ripple.current.position.y = -0.446 - 0.013 * wave
  })
  return (
    <>
      <group ref={fish}>
        <SetPiece build={salmon} />
      </group>
      <group ref={ripple} position={[-0.47, -0.442, 5.71]}>
        {[0.5, 0.81, 1].map((v) => (
          <mesh key={v} rotation-x={-half}>
            <ringGeometry args={[v - 0.017, v, 49]} />
            <meshBasicMaterial
              color="#ffe8ab"
              transparent
              opacity={0.53}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </>
  )
}

function breakfast(m: Model) {
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    const x = Math.sin(a) * 0.76,
      z = 0.55 * Math.cos(a)
    m.drum(ivory, [x, 0.094, z], 0.178, 0.063)
    m.ring(gold, [x, 0.13, z], 0.175, up)
    m.oval('#ec9b57', [x, 0.154, z], [0.11, 0.041, 0.061])
    m.drum(mint, [x + 0.236, 0.141, z], 0.079, 0.137)
    m.drum('#341d2a', [x + 0.236, 0.213, z], 0.068, 0.007)
  }
  m.drum(wood, [0, 0.103, 0], 0.413, 0.088)
}
function Meal({ run }: StageProps) {
  const bird = useRef<T.Group>(null)
  useFrame(() => {
    if (!bird.current) return
    const s = run.since
    const n = run.view.settings.reduced ? 1 : ease(s, 46.79, 48.52)
    bird.current.position.set(
      0.21 - 2.41 * (1 - n),
      0.061 + 3.01 * (1 - n) * (1 - n),
      1.621 + 0.66 * (1 - n),
    )
    bird.current.rotation.z = -0.057 * Math.sin(s * 5)
  })
  const sleep = run.view.shot >= 7
  return (
    <>
      <group position={[-2.259, 0.014, 1.74]} rotation-y={0.46}>
        <group position-y={0.052} rotation-y={half}>
          <Rug design={net} width={1.79} length={2.73} />
        </group>
        <SetPiece build={breakfast} />
        <Figurine build={shortcake} scale={0.64} position-y={0.147} />
        <group
          position={[-0.722, 0.039, -0.86]}
          rotation-y={0.76}
          scale={0.541}
        >
          <Wick run={run} />
        </group>
        <group position={[0.312, 0.04, -0.88]} scale={0.54} rotation-y={-0.53}>
          <Figurine build={pipGeometry} />
        </group>
        <group position={[-1.19, 0.034, 0.381]} scale={0.52} rotation-y={1.1}>
          <Ginger run={run} />
        </group>
        {['aiko', 'samuel'].map(
          (id, i) =>
            has(run.view.save, id) && (
              <group
                key={id}
                position={[-0.729 + i * 1.48, 0, 1.228]}
                rotation-y={-2.94}
              >
                <WindowWorker
                  aiko={i === 0}
                  standing={false}
                  reduced={run.view.settings.reduced}
                />
              </group>
            ),
        )}
      </group>
      {sleep ? (
        <group
          position={[2.622, 0.481, 0.99]}
          rotation={[0, 0.034, half]}
          scale={1.052}
        >
          <Traveller run={run} />
        </group>
      ) : (
        <group
          position={[0.075, -0.403, 1.051]}
          rotation-y={-1.31}
          scale={1.19}
        >
          <Traveller run={run} seated />
        </group>
      )}
      <Shade x={1.52} z={0.983} r={1.242} d={0.397} />
      {run.view.shot === 5 && <Fish run={run} />}
      {sleep && (
        <group ref={bird} scale={1.27}>
          <Bird run={run} thread />
        </group>
      )}
    </>
  )
}
function Friend({
  run,
  id,
  index,
}: { id: string; index: number } & StageProps) {
  const ref = useRef<T.Group>(null)
  const side = index < 2 ? -1 : 1
  const light = useRef<T.Group>(null)
  const handoff = 2.36 + (index % 2) * 0.731 + (index > 1 ? 3.18 : 0)
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const s = run.since - handoff - 1.2
    if (light.current) {
      const lit = run.view.settings.reduced
        ? s >= -1
          ? 1
          : 0
        : ease(s, -1.2, -0.77)
      light.current.visible = lit > 0
      light.current.scale.setScalar(0.78 * lit)
      light.current.position.y = 0.792 + 0.23 * (1 - ease(s, -0.67, 0.86))
    }
    const k = run.view.settings.reduced ? (s < 3 ? 0 : 1) : ease(s, 0, 4.9)
    const x = (1.71 + (index % 2) * 0.71) * side - 0.421
    g.visible = k < 0.99
    g.position.set(
      x + (4.42 * side - x) * k,
      0.054 + (k > 0 ? 0.087 * Math.abs(Math.sin(s * 7.73)) : 0),
      0.781 + (index % 2) * 0.543 - k * 1.87,
    )
    g.rotation.y = side * (-1.28 + 3.62 * ease(k, 0, 0.137))
    g.scale.setScalar(1 - ease(k, 0.791, 1))
  })
  return (
    <group ref={ref}>
      <Shade r={0.516} d={0.417} />
      <group scale={index < 2 ? 0.516 : 1.05}>
        {id === 'wick' ? (
          <Wick run={run} />
        ) : id === 'pip' ? (
          <Figurine build={pipGeometry} />
        ) : (
          <WindowWorker
            aiko={id === 'aiko'}
            standing
            reduced={run.view.settings.reduced}
          />
        )}
      </group>
      <group ref={light} position={[0.18, 0.792, 0.291]} scale={0.78}>
        <Lantern on />
      </group>
    </group>
  )
}
function Relay({ run }: StageProps) {
  const other = useRef<T.Group>(null)
  const lamp = useRef<T.Group>(null)
  const { shot, save } = run.view
  useFrame(() => {
    if (!other.current || !lamp.current) return
    const s = run.since,
      reduced = run.view.settings.reduced
    const step = reduced ? (shot >= 2 ? 1 : 0) : ease(s, 12.5, 19.61)
    const dive = reduced ? (shot >= 3 ? 1 : 0) : ease(s, 18.71, 23.36)
    other.current.position.set(
      0.93 + step * 2.42,
      0.036 - 0.48 * ease(step, 0.51, 0.89) - 2.23 * dive,
      -0.31 + step * 5.92,
    )
    other.current.rotation.y = -1.32 + 1.797 * ease(step, 0, 0.11)
    lamp.current.visible = shot >= 1
    if (shot < 2) lamp.current.visible = s > 7.13
  })
  return (
    <>
      <group position={[-0.436, 0.035, 1.07]} rotation-y={-2.74} scale={1.132}>
        <Traveller run={run} />
      </group>
      {shot < 2 && (
        <>
          <Gate at={[-4.42, 0, -1.03]} turn={0.96} open />
          <Gate at={[4.42, 0, -1.03]} turn={-0.96} open />
          {[
            'wick',
            'pip',
            ...['aiko', 'samuel'].filter((id) => has(save, id)),
          ].map((id, i) => (
            <Friend key={id} run={run} index={i} id={id} />
          ))}
        </>
      )}
      <group ref={other} scale={1.14}>
        <Traveller run={run} other stride={shot === 2 ? 6.23 : undefined} />
        <group ref={lamp} position={[0.338, 1.073, 0.271]}>
          <Lantern on />
          <pointLight
            color="#ffc47a"
            intensity={2.91}
            distance={3.11}
            position-y={-0.312}
          />
        </group>
      </group>
    </>
  )
}
export function Home({ run }: StageProps) {
  const { mode, save, shot } = run.view
  const turns = save.ending === 'turns'
  return (
    <>
      {(has(save, 'pillow') || turns) && <SetPiece build={pillow} />}
      {mode === 'play' && (
        <>
          <Landing run={run} />
          <group
            position={[-3.37, 0.019, 1.59]}
            rotation-y={1.37}
            scale={1.106}
          >
            <Traveller run={run} other />
            <Shade r={0.62} />
          </group>
          <pointLight
            position={[-3.5, 2.71, 0.77]}
            color="#a3c5ff"
            intensity={3.352}
            distance={4.6}
          />
        </>
      )}
      {turns && shot < 5 && <Relay run={run} />}
      {turns && shot >= 5 && <Meal run={run} />}
    </>
  )
}
