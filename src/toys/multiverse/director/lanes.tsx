import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import {
  keeperGeometry,
  pipGeometry,
  wandGeometry,
} from '@/cameos/lamplighters/models'
import { type Model, random } from '@/three/clay/shaded/model'
import { Figurine, Halo, SetPiece, tau } from '../stage/craft'
import { Motes } from './effects'
import { ease, type Cue, type V } from './take'

export function burr(m: Model) {
  const dark = '#271330',
    rnd = random(612)
  m.oval(dark, [0, 0, 0], [0.462, 0.434, 0.447])
  for (let j = 0; j < 30; j++) {
    const h = 1 - (2 * (j + 0.5)) / 30
    const r = Math.sqrt(1 - h * h),
      a = j * 2.399
    const d = new T.Vector3(r * Math.sin(a), h, r * Math.cos(a))
    if (d.z > 0.72) continue
    const p = d.clone().multiplyScalar(0.38)
    const needle = new T.ConeGeometry(0.112, 0.273 + 0.23 * rnd(), 8)
    needle.translate(0, 0.133, 0)
    needle.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d),
    )
    m.put(needle, j % 2 ? dark : '#651b3d', p.toArray())
    m.oval('#ac2440', p.toArray(), [0.122, 0.12, 0.115])
  }
  for (const d of [-1, 1]) {
    m.oval(
      '#ff7426',
      [d * 0.174, 0.063, 0.416],
      [0.125, 0.087, 0.045],
      [0, d * 0.38, d * 0.495],
      2,
    )
    m.oval('#340e26', [d * 0.165, 0.059, 0.451], [0.033, 0.071, 0.027])
  }
  for (let j = 0; j < 9; j++) {
    const a = (tau * j) / 9
    m.oval(
      '#891a40',
      [0.307 * Math.sin(a), 0.27 * Math.cos(a), 0.311],
      [0.051, 0.054, 0.046],
    )
  }
}
function Lane({ take: t, d }: Cue & { d: number }) {
  const light = useRef<T.MeshBasicMaterial>(null)
  const flash = useRef<T.PointLight>(null)
  const bug = useRef<T.Group>(null)
  const start = t.id === 'blast' ? 0.013 : 0.69
  const middle = d === 0
  useFrame(() => {
    const now = t.s - start
    const burst = t.id === 'blast'
    const lit = middle ? ease(now, 0, 0.172) : 0
    const m = light.current!
    m.color.setRGB(0.034 + 3.21 * lit, 0.269 + 0.979 * lit, 0.516 - 0.264 * lit)
    flash.current!.intensity = middle ? 4 + lit * 27 : 1.24
    const z = burst
      ? -2.43 + 0.32 * t.p
      : middle
        ? -4.73 + 3.19 * t.s - 4.03 * ease(now, 0.12, 0.82)
        : -6.29 + 2.96 * t.s
    const actor = bug.current!
    actor.position.set(
      d * (0.797 - 0.39 * z),
      0.93 + 0.09 * Math.sin(9 * t.s + d),
      z,
    )
    actor.rotation.set(
      0.16 * Math.sin(5 * t.s),
      0.31 * Math.sin(t.s * 4.1 + d),
      0.28 * Math.sin(11.32 * t.s) - d * 0.28,
    )
    actor.scale.setScalar(
      burst
        ? 1 + 0.41 * ease(now, 0.071, 0.148) - 1.41 * ease(now, 0.143, 0.221)
        : 1,
    )
    actor.visible = d !== -1 && (!burst || middle) && actor.scale.x > 0.01
  })
  return (
    <>
      <mesh
        position={[d * 1.81, 0.069, -2.62]}
        rotation-y={-Math.atan(d * 0.38)}
      >
        <boxGeometry args={[1.46, 0.019, 8.03]} />
        <meshBasicMaterial
          ref={light}
          transparent
          opacity={middle ? 0.62 : 0.17}
        />
      </mesh>
      <pointLight
        ref={flash}
        position={[d * 1.42, 0.44, -1.84]}
        color={middle ? '#ff8b1a' : '#388cff'}
        distance={5.4}
      />
      <group ref={bug}>
        <SetPiece build={burr} />
      </group>
    </>
  )
}
function Pair({ take: t }: Cue) {
  const pip = useRef<T.Group>(null),
    wand = useRef<T.Group>(null),
    tip = useRef<T.PointLight>(null)
  useFrame(() => {
    const k = ease(t.s, 0.308, 0.697) - 0.29 * ease(t.s, 0.738, 1.14)
    pip.current!.position.y = 1.148 + 0.052 * Math.cos(t.s * 9)
    pip.current!.rotation.z = 0.19 * Math.sin(t.s * 7.5)
    wand.current!.rotation.set(-1.06 * k, -0.08, 0.02 - 0.93 * k)
    tip.current!.intensity = 0.16 + 3.46 * k
  })
  return (
    <>
      <group position={[-0.976, 1.146, 1.791]} rotation-y={0.914} scale={0.767}>
        <Figurine build={keeperGeometry} />
        <mesh position={[0.472, 0.344, 0.22]} scale={[0.135, 0.128, 0.126]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color="#281e5e" />
        </mesh>
        <group ref={wand} position={[0.51, 0.25, 0.22]} scale={0.489}>
          <Figurine build={wandGeometry} />
          <Halo at={[0, 3, 0]} size={1.95} />
          <pointLight
            ref={tip}
            position={[0, 3, 0.067]}
            color="#ffc237"
            distance={4.1}
          />
        </group>
      </group>
      <group
        ref={pip}
        position={[0.87, 1.083, 1.82]}
        rotation-y={-1.09}
        scale={0.697}
      >
        <Figurine build={pipGeometry} />
      </group>
    </>
  )
}
export function NightLanes({ take: t }: Cue) {
  const blast = t.id === 'blast'
  const center: V = blast ? [0, 0.92, -2.34] : [0, 0.26, -1.628]
  return (
    <>
      {[-1, 0, 1].map((d) => (
        <Lane key={d} d={d} take={t} />
      ))}
      {!blast && <Pair take={t} />}
      <Motes
        take={t}
        start={blast ? 0.146 : 0.705}
        at={center}
        flow={[0, 0.71, 0.58]}
        spread={[0.33, 0.113, 0.52]}
        size={0.013}
        power={5.9}
        speed={blast ? 7.78 : 2.48}
        density={565}
        gravity={2.54}
        span={0.9}
      />
      {blast && (
        <Motes
          take={t}
          at={center}
          start={0.163}
          flow={[0, 0.23, 0]}
          spread={[0.31, 0.31, 0.24]}
          speed={6.51}
          size={0.032}
          density={348}
          span={0.56}
          power={2.61}
          tint="#ff2546"
        />
      )}
    </>
  )
}
