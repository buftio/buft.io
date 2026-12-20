import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { castle } from '@/travel/river/landmarks'
import { tug } from '@/travel/river/boat'
import { Drill } from './dawnhold/drill'
import { Square } from './dawnhold/square'
import { Notice } from './wall'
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
  damp,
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
import { Twins } from './reveal'
import { lensBody } from './lens'
import { Sign } from './sign'
import { whaleRib, village, relief } from './citadel'
import { Field } from './field'
import { glassBead } from './visits'

export function queen(m: Model) {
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
export function hand(m: Model) {
  m.rod('#ac295e', [0, 0, 0], [0.03, 0.298, 0.01], 0.118)
  m.oval('#b55dc5', [0.03, 0.416, 0.01], [0.126, 0.151, 0.11])
  m.ring(gold, [0.03, 0.28, 0.005], 0.116, up)
}
function Crown({ run }: StageProps) {
  const ruler = useRef<T.Group>(null)
  const wave = useRef<T.Group>(null)
  const start = useRef(0)
  useFrame(() => {
    const { settings, selected, save } = run.view
    const queen = ruler.current!
    const looking = selected?.id === 'queen'
    if (!looking) start.current = run.t
    const t = settings.reduced ? 0 : looking ? run.t - start.current : run.t % 6
    const watch = has(save, 'waved')
    const turn = ease(t, 1.21, 1.94) * (looking ? 1 : 1 - ease(t, 4.3, 5.7))
    const salute = (a: number) =>
      ease(t, a, a + 0.32) * (1 - ease(t, a + 1, a + 1.38))
    const lift = watch ? 0 : salute(0.07) + salute(1.73)
    queen.rotation.y = watch ? -0.24 : 0.21 - 0.68 * turn
    queen.rotation.x = watch ? 0.29 : 0.07 + 0.09 * Math.sin(Math.PI * turn)
    wave.current!.rotation.z = settings.reduced
      ? -0.87
      : -2.55 + lift * (1.7 + 0.49 * Math.sin(t * 9.48))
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
        {[-1, 1].map((d) => (
          <mesh key={d} position={[d * 0.139 - 0.019, 0.679, 0.485]}>
            <sphereGeometry args={[0.015, 8, 6]} />
            <meshBasicMaterial color="#fffcc3" />
          </mesh>
        ))}
        <group ref={wave} position={[0.35, 0.459, 0.031]}>
          <SetPiece build={hand} />
        </group>
      </group>
      <pointLight
        position={[0.25, 3.37, 4.1]}
        color="#ffad55"
        intensity={17}
        distance={7.6}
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
export function Bazaar({ run }: StageProps) {
  const bought = owns(run.view.save, 'Glass jar')
  const merchant = useRef<T.Group>(null)
  const jar = useRef<T.Group>(null)
  const lift = useRef(0)
  useFrame((_, dt) => {
    if (!merchant.current || !jar.current) return
    const { selected, settings } = run.view
    const offer = selected?.id === 'bazaar' ? 1 : 0
    const k = (lift.current = settings.reduced
      ? offer
      : damp(lift.current, offer, 4, dt))
    merchant.current.rotation.set(-0.13 * k, 0.24 + 0.16 * k, -0.09 * k)
    jar.current.position.set(
      0.58 - 0.16 * k,
      0.818 + 0.32 * k,
      1.362 + 0.11 * k,
    )
    jar.current.rotation.z =
      k * (-0.124 + (settings.reduced ? 0 : 0.043 * Math.sin(run.t * 6.5)))
  })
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
          <group ref={merchant} position={[-0.56, 0.56, 0.14]} scale={1.23}>
            <Figurine build={folkGeometry} />
            <Figurine build={topHatGeometry} />
          </group>
          <group ref={jar} position={[0.58, 0.818, 1.362]} scale={0.78}>
            <mesh position={[-0.24, -0.04, -0.15]} scale={[0.54, 0.165, 0.39]}>
              <sphereGeometry args={[1, 14, 9]} />
              <meshStandardMaterial color="#6751b4" />
            </mesh>
            <mesh position-y={0.366}>
              <cylinderGeometry args={[0.411, 0.422, 0.78, 16]} />
              <meshStandardMaterial
                color="#a6fbce"
                transparent
                depthWrite={false}
                opacity={0.27}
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
export function Kingdom({ run }: StageProps) {
  const s = run.view.save
  const dark = has(s, 'spent') || !s.flame
  const get = useThree((state) => state.get)
  useLayoutEffect(() => {
    const { scene } = get()
    const original = scene.fog
    const mist = new T.FogExp2(dark ? '#192548' : '#263762', 0.026)
    scene.fog = mist
    return () => {
      if (scene.fog === mist) scene.fog = original
    }
  }, [get, dark])
  return (
    <>
      <Horizon
        sun={dark ? '#99b8ff' : '#c7dafe'}
        air={dark ? '#182c57' : '#405580'}
        top="#0c1432"
      />
      <Floor type="moss" color="#30445c" />
      <Square run={run} />
      <SetPiece build={relief} />
      <SetPiece build={village} />
      <SetPiece build={whaleRib} />
      <Figurine
        build={diggerGeometry}
        position={[-4.24, 0, 7.56]}
        rotation-y={1.37}
      />
      <Notice run={run} />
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
      <Dust run={run} count={795} color={dark ? '#aad6ff' : '#ffcb85'} />
    </>
  )
}
