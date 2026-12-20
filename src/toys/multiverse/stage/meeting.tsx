import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as T from 'three'
import { Crescent, Landing, Relay } from './stone/launch'
import {
  hullGeometry,
  keeperGeometry,
  pipGeometry,
  wandGeometry,
} from '@/cameos/lamplighters/models'
import { type Model, gold, ink, ivory } from '@/three/clay/shaded/model'
import { has } from '../story/types'
import {
  Drift,
  Figurine,
  Halo,
  SetPiece,
  ease,
  up,
  type StageProps,
} from './craft'

const x = 8.22,
  z = 2.12,
  angle = -0.88

export function meetingShot(
  eye: T.Vector3,
  target: T.Vector3,
  t: number,
  small: boolean,
) {
  const k = ease(t, 0.28, 6.48)
  const a = angle + 0.149 - 0.296 * k
  const d = small ? 3.74 - 0.21 * k : 2.99 - 0.54 * k
  eye.set(x + Math.sin(a) * d, 0.86 - 0.29 * k, z + Math.cos(a) * d)
  const spark = ease(t, 2.33, 3.54) - ease(t, 4.07, 5.36)
  target.set(
    x - 0.135 + 0.109 * spark,
    0.411 + 0.068 * spark,
    z + 0.243 + 0.122 * spark,
  )
  return small ? 64 : 31
}
function taper(m: Model) {
  m.drum(gold, [0, 0.046, 0], 0.135, 0.042)
  m.ring(gold, [0, 0.061, 0], 0.128, up)
  m.drum(ivory, [0, 0.148, 0], 0.064, 0.185)
  m.rod(ink, [0, 0.235, 0], [0.01, 0.287, 0], 0.009)
}
export function Guests({ run }: StageProps) {
  const keeper = useRef<T.Group>(null)
  const pip = useRef<T.Group>(null)
  const wand = useRef<T.Group>(null)
  const fire = useRef<T.Group>(null)
  const glow = useRef<T.PointLight>(null)
  useFrame(() => {
    if (!pip.current || !wand.current || !fire.current || !glow.current) return
    const t =
      run.view.settings.reduced || run.view.beat !== 'meet' ? 6 : run.beatTime
    const snuff = ease(t, 1.48, 2.21) - ease(t, 2.83, 3.54)
    const light = ease(t, 3.34, 4.46) - ease(t, 4.91, 5.88)
    const k = 1 - ease(t, 1.911, 2.13) + ease(t, 4.33, 4.65)
    const s = run.view.settings.reduced ? 0 : run.t
    const startle = ease(t, 2.04, 2.31) - ease(t, 2.42, 3.13)
    const hop = ease(t, 4.39, 4.63) - ease(t, 4.63, 4.98)
    if (keeper.current) {
      keeper.current.rotation.z =
        -0.12 * light + 0.144 * startle + 0.025 * Math.cos(s * 2.51)
      keeper.current.rotation.y =
        0.31 * startle + 0.17 * light + 0.093 * Math.sin(s * 1.56)
    }
    pip.current.position.y = 0.38 + 0.057 * hop
    pip.current.rotation.x = -0.23 * hop
    pip.current.rotation.z =
      -0.128 * hop + 0.331 * snuff + 0.078 * Math.sin(s * 2.23)
    pip.current.rotation.y = -0.384 * (1 - snuff) + 0.32 * ease(t, 5.56, 6.36)
    wand.current.rotation.z = -0.153 - 0.626 * light + 0.11 * Math.sin(s * 2.08)
    fire.current.scale
      .set(1, 0.96 + 0.11 * Math.cos(t * 31), 1)
      .multiplyScalar(Math.max(0.0001, k))
    glow.current.intensity =
      0.029 + k * (0.49 + 0.054 * Math.cos(s * 31) + 0.52 * hop)
  })
  return (
    <>
      <group ref={keeper} position={[-0.389, 0.38, 0.194]} scale={0.337}>
        <Figurine build={keeperGeometry} rotation-y={0.26} />
        <group ref={wand} position={[0.501, 0.251, 0.22]} scale={0.328}>
          <Figurine build={wandGeometry} />
          <Halo at={[0, 3, 0]} size={1.3} strength={0.97} />
          <pointLight
            position={[0, 3, 0.08]}
            distance={0.71}
            color="#ff9f37"
            intensity={0.062}
          />
        </group>
      </group>
      <group position={[0.354, 0.38, 0.211]} scale={0.345} ref={pip}>
        <Figurine build={pipGeometry} />
      </group>
      <group position={[0.013, 0.38, 0.269]}>
        <SetPiece build={taper} />
        <group ref={fire} position={[0.005, 0.265, 0]}>
          <mesh position-y={0.072} scale={[0.048, 0.095, 0.052]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#fff7ab" />
          </mesh>
          <Halo at={[0, 0.067, 0]} size={0.9} strength={1.34} />
        </group>
        <pointLight
          ref={glow}
          color="#ff9e38"
          position={[0, 0.39, 0.193]}
          distance={1.426}
        />
      </group>
    </>
  )
}
export function Moonboat({
  run,
  elapsed,
}: StageProps & { elapsed: () => number }) {
  const meet = run.view.beat === 'meet'
  return (
    <Landing run={run} elapsed={elapsed} berth={[x, z]} angle={angle}>
      <Drift run={run} strength={meet ? 0.021 : 0.054}>
        <Figurine build={hullGeometry} />
        <Crescent run={run} />
        {meet && <Relay run={run} />}
        {(meet || !has(run.view.save, 'joined')) && <Guests run={run} />}
      </Drift>
    </Landing>
  )
}
