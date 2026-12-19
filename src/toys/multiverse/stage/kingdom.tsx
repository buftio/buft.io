import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { castle } from '@/travel/river/landmarks'
import { tug } from '@/travel/river/boat'
import {
  cadetGeometry,
  costumeGeometry,
  sergeantGeometry,
} from '@/cameos/academy/folk'
import {
  shadyGeometry,
  stallGeometry,
  folkGeometry,
  topHatGeometry,
  blobGeometry,
} from '@/cameos/bazaar/shapes'
import { diggerGeometry } from '@/cameos/whale/folk'
import { type Model, ink, gold, mint, ivory } from '@/three/clay/shaded/model'
import { has, owns } from '../story/types'
import {
  Dust,
  Drift,
  ease,
  Figurine,
  SetPiece,
  Halo,
  Shade,
  tau,
  up,
  type StageProps,
} from './craft'
import { Horizon, Floor, Gate } from './ground'
import { Traveller } from './cast'
import { lensBody } from './lens'
import { Sign } from './sign'
import { greatWall, whaleRib, academy, village, relief } from './citadel'
import { Field } from './field'
import { glassBead } from './visits'

function queen(m: Model) {
  m.drum('#ac295e', [0, 0.26, 0], 0.48, 0.51, undefined, 0.211, 0.34)
  m.oval('#812989', [0, 0.602, 0], [0.426, 0.431, 0.42])
  m.ring(gold, [0, 0.933, 0], 0.27, up)
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    m.drum(
      gold,
      [0.26 * Math.sin(a), 1.011, 0.26 * Math.cos(a)],
      0.082,
      0.24,
      undefined,
      0.21,
      0.013,
    )
  }
  for (const d of [-1, 1]) {
    m.oval(ivory, [d * 0.134, 0.664, 0.373], [0.117, 0.134, 0.094])
    m.oval(ink, [d * 0.139, 0.653, 0.461], [0.049, 0.059, 0.024])
  }
  m.oval(gold, [0, 0.314, 0.375], [0.118, 0.121, 0.062])
  m.oval('#812989', [-0.38, 0.433, 0.2], [0.139, 0.19, 0.144])
}
function hand(m: Model) {
  m.rod('#ac295e', [0, 0, 0], [0.03, 0.298, 0.01], 0.118)
  m.oval('#b55dc5', [0.03, 0.416, 0.01], [0.126, 0.151, 0.11])
  m.ring(gold, [0.03, 0.28, 0.005], 0.116, up)
}
function Crown({ run }: StageProps) {
  const ruler = useRef<T.Group>(null)
  const wave = useRef<T.Group>(null)
  useFrame(() => {
    if (!ruler.current || !wave.current) return
    const t = run.view.settings.reduced ? 0.31 : run.t
    ruler.current.rotation.y = 0.341 * Math.tanh(6 * Math.sin(1.52 * t))
    wave.current.rotation.z = -0.86 + Math.sin(t * 7.21) * 0.61
  })
  return (
    <group position={[-0.72, -0.17, -8.03]}>
      <SetPiece build={castle} scale={1.68} position-y={-0.36} />
      <mesh position={[0, 1.104, 2.18]} castShadow>
        <cylinderGeometry args={[1.27, 0.93, 0.31, 14]} />
        <meshStandardMaterial color={gold} />
      </mesh>
      <group position={[0.112, 1.241, 2.494]} scale={1.48} ref={ruler}>
        <SetPiece build={queen} />
        <group ref={wave} position={[0.35, 0.459, 0.031]}>
          <SetPiece build={hand} />
        </group>
      </group>
      <pointLight
        position={[1, 2.87, 3.1]}
        color="#ffad55"
        intensity={8}
        distance={5}
      />
      <Halo at={[-0.08, 6.97, -0.78]} size={3.21} />
    </group>
  )
}
function redBooth() {
  return stallGeometry(0)
}
function greenBooth() {
  return stallGeometry(1)
}
function Bazaar({ run }: StageProps) {
  const bought = owns(run.view.save, 'Glass jar')
  return (
    <group position={[8.78, 0, 2.21]} rotation-y={-0.57}>
      <Shade r={2.17} d={1.78} />
      <Figurine build={shadyGeometry} scale={1.77} />
      <Figurine
        build={redBooth}
        scale={1.49}
        position={[-3.19, 0, -1.19]}
        rotation-y={0.48}
      />
      <Figurine
        build={greenBooth}
        scale={1.56}
        position={[3.41, 0, -1.1]}
        rotation-y={-0.46}
      />
      {!bought && (
        <>
          <group position={[-0.56, 0.56, 0.14]} scale={1.23}>
            <Figurine build={folkGeometry} />
            <Figurine build={topHatGeometry} />
          </group>
          <group position={[0.58, 0.818, 1.362]} scale={0.78}>
            <mesh position-y={0.366}>
              <cylinderGeometry args={[0.411, 0.422, 0.78, 16]} />
              <meshStandardMaterial
                color="#a6fbce"
                transparent
                depthWrite={false}
                opacity={0.41}
                roughness={0.17}
              />
            </mesh>
            <mesh position-y={0.79}>
              <cylinderGeometry args={[0.457, 0.457, 0.146, 16]} />
              <meshStandardMaterial color={gold} />
            </mesh>
            <Figurine build={blobGeometry} scale={0.64} />
            <group position={[0, 0.23, 0.43]}>
              <Sign line="TAME BLIGHT" width={0.91} height={0.196} />
            </group>
            <Halo at={[0, 0.46, 0.32]} size={1.142} color="#adff5c" />
          </group>
        </>
      )}
      <pointLight
        position={[0.15, 1.79, 1.96]}
        color="#ef9ee3"
        intensity={2.73}
        distance={4.82}
      />
      {Array.from({ length: 8 }, (_, i) => (
        <Drift run={run} key={i} strength={0.156} speed={1.4 + i * 0.13}>
          <mesh
            position={[
              Math.sin(i * 9) * 2.01,
              1.72 + i * 0.314,
              Math.cos(i * 3) * 1.158,
            ]}
          >
            <sphereGeometry args={[0.068 + i * 0.026, 12, 8]} />
            <meshStandardMaterial
              transparent
              opacity={0.56}
              color={i % 2 ? '#f27faa' : '#87e4f1'}
              roughness={0.178}
              metalness={0.67}
            />
          </mesh>
        </Drift>
      ))}
    </group>
  )
}
function Drill({ run }: StageProps) {
  const child = useRef<T.Group>(null)
  const guard = useRef<T.Group>(null)
  useFrame(() => {
    if (!child.current || !guard.current) return
    const k =
      run.view.beat === 'child' && !run.view.settings.reduced
        ? ease(run.beatTime, 0.71, 2.71)
        : has(run.view.save, 'turned')
          ? 1
          : 0
    child.current.rotation.y = 0.281 + k * Math.PI
    guard.current.rotation.y = 1.79 - k * 2.32
    guard.current.position.z = 0.54 + ease(k, 0.73, 1) * 1.41
  })
  return (
    <group position={[-6.34, 0, -3.63]} rotation-y={0.322}>
      <SetPiece build={academy} position={[-0.95, 0, -2.77]} />
      <Shade r={1} />
      <group ref={child}>
        <Figurine build={costumeGeometry} scale={1.32} />
        <mesh position={[0, 0.733, -0.691]} rotation={[0.27, Math.PI, 0.484]}>
          <planeGeometry args={[0.43, 0.326]} />
          <meshStandardMaterial color="#ffc998" side={T.DoubleSide} />
        </mesh>
      </group>
      <group position={[-1.49, 0, 0.4]} ref={guard}>
        <Figurine build={sergeantGeometry} scale={1.26} />
        <Shade r={0.63} />
      </group>
      <Figurine
        build={cadetGeometry}
        position={[1.327, 0, -0.513]}
        rotation-y={-0.83}
        scale={1.06}
      />
      <pointLight
        position={[0.44, 2.61, 1.31]}
        color="#ffc989"
        intensity={6.4}
        distance={4}
      />
    </group>
  )
}

function Footsteps(m: Model) {
  for (let i = 0; i < 8; i++)
    for (const d of [-1, 1]) {
      const x = 1.16 + d * 0.827 + 0.114 * (i % 2),
        z = 1.86 + 0.421 * i
      m.oval(
        d < 0 ? '#523843' : '#406582',
        [x, 0.046, z],
        [0.093, 0.017, 0.156],
        [0, 0.12 * d, 0],
      )
    }
}
function Twins({ run }: StageProps) {
  const first = useRef<T.Group>(null),
    second = useRef<T.Group>(null)
  const beat = run.view.beat
  const play = beat === 'twin' || beat === 'embrace'
  useFrame(() => {
    if (!second.current) return
    const t = run.view.settings.reduced ? 6 : run.beatTime
    const hug = beat === 'embrace' ? ease(t, 0.6, 3.42) : 0
    const show = beat === 'twin' ? ease(t, 0.127, 3.23) : 1
    second.current.position.set(
      1.07 - 0.59 * hug,
      0.032,
      1.86 - (1 - show) * 1.143 - 0.072 * hug,
    )
    second.current.rotation.y = play
      ? -1.43 + 1.28 * (1 - show)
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

export function Kingdom({ run }: StageProps) {
  const s = run.view.save
  const dark = has(s, 'spent') || !s.flame
  return (
    <>
      <Horizon
        sun={dark ? '#99b8ff' : '#ffce8d'}
        air={dark ? '#223765' : '#b46a6f'}
        top="#201735"
      />
      <Floor type="moss" color="#658179" />
      <SetPiece build={relief} />
      <SetPiece build={village} />
      <SetPiece build={whaleRib} />
      <Figurine
        build={diggerGeometry}
        position={[-4.24, 0, 7.56]}
        rotation-y={1.37}
      />
      <group position={[-10.55, 0, 2.59]} rotation-y={0.77}>
        <SetPiece build={greatWall} />
        <group position={[0, 1.91, 1.292]}>
          <Sign
            head="DAYS WITHOUT AN INVASION"
            line="3,653"
            width={3.28}
            height={1.5}
          />
        </group>
        <Figurine
          build={cadetGeometry}
          position={[-1.83, 0, 1.52]}
          scale={1.17}
          rotation-y={0.63}
        />
      </group>
      <Crown run={run} />
      <Field run={run} />
      <Drill run={run} />
      <Bazaar run={run} />
      <SetPiece
        build={lensBody}
        scale={0.71}
        position={[4.89, 0, -3.83]}
        rotation-y={-0.47}
      >
        <mesh position={[0, 2.45, 0.04]} rotation-x={0.22}>
          <circleGeometry args={[1.328, 36]} />
          <meshStandardMaterial
            color={mint}
            transparent
            opacity={0.52}
            roughness={0.2}
          />
        </mesh>
        {s.doors[6] && (
          <Drift run={run} strength={0.118}>
            <SetPiece build={glassBead} position={[-0.66, 2.155, 0.649]} />
          </Drift>
        )}
        <Halo at={[0.51, 3.08, 0.14]} size={2.37} color="#8dffff" />
      </SetPiece>
      <group position={[10.65, 0.021, 8.88]} rotation-y={-0.46}>
        <Drift run={run} strength={0.062}>
          <SetPiece build={tug} />
          <group position={[0, 0.468, 0.848]}>
            <Sign line="SECOND CHANCE" width={2.16} height={0.294} />
          </group>
        </Drift>
      </group>
      {has(s, 'spent') && <Twins run={run} />}
      <Gate at={[10.02, 0, -6.65]} open={has(s, 'mark')} turn={-0.66} />
      <Dust run={run} color={dark ? '#aad6ff' : '#ffcb85'} />
    </>
  )
}
