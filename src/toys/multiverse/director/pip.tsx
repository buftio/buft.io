import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { pipGeometry } from '@/cameos/lamplighters/models'
import { Figurine } from '../stage/craft'
import { arc, ease, type Cue, type V } from './take'

function bare() {
  return pipGeometry(false)
}
export function Snuffer({ take: t }: Cue) {
  const pip = useRef<T.Group>(null)
  const shade = useRef<T.Group>(null)
  const arm = useRef<T.Mesh>(null),
    stem = useRef<T.Mesh>(null)
  const paw = useRef<T.Mesh>(null)
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  const vertical = new T.Vector3(0, 1, 0)
  function link(o: T.Mesh, p: T.Vector3, q: T.Vector3) {
    o.position.copy(p).lerp(q, 0.5)
    o.scale.y = p.distanceTo(q)
    o.quaternion.setFromUnitVectors(vertical, c.copy(q).sub(p).normalize())
  }
  useFrame(() => {
    const sec = t.s - 2
    const k = ease(sec, 0, 0.697)
    const ask = ease(sec, 0.61, 1.076)
    const lower = ease(sec, 1.543, 2)
    const straining = Math.sin(k * Math.PI)
    const at: V = [
      0.256 + 0.123 * straining + 0.003 * lower,
      -0.489 + 0.343 * k + 0.034 * Math.sin(k * 3.142) - 0.003 * lower,
      0.002 - 0.157 * (1 - k) + 0.035 * lower,
    ]
    const actor = pip.current!
    actor.visible = sec >= 0
    actor.position.set(...at)
    actor.rotation.set(
      -ask * 0.482 + 0.62 * lower,
      -0.581 - ask * 0.153,
      0.21 * straining + 0.08 * ask + 0.844 * lower,
    )
    const cover = shade.current!,
      rod = stem.current!,
      hand = paw.current!,
      sleeve = arm.current!
    cover.visible = rod.visible = hand.visible = sleeve.visible = actor.visible
    actor.localToWorld(a.set(-0.247, 0.413, 0.16))
    b.set(
      ...arc(
        [at[0] - 0.081, at[1] + 0.081, at[2] + 0.064],
        [0.118, -0.199, 0.126],
        lower,
      ),
    )
    link(sleeve, a, b)
    hand.position.copy(b)
    const snuff = arc(
      [at[0] - 0.138, at[1] + 0.176, at[2] + 0.081],
      [0.019, -0.288, 0.044],
      lower,
    )
    cover.position.set(...snuff)
    cover.rotation.z = 0.423 * (1 - lower)
    cover.localToWorld(a.set(0, 0.069, 0))
    link(rod, a, b)
  })
  return (
    <>
      <group ref={pip} scale={0.167}>
        <Figurine build={bare} />
      </group>
      <mesh ref={arm}>
        <cylinderGeometry args={[0.011, 0.015, 1, 12]} />
        <meshStandardMaterial color="#694b98" />
      </mesh>
      <mesh ref={stem}>
        <cylinderGeometry args={[0.0036, 0.0048, 1, 12]} />
        <meshStandardMaterial
          color="#cc8541"
          metalness={0.42}
          roughness={0.28}
        />
      </mesh>
      <mesh ref={paw}>
        <sphereGeometry args={[0.018, 16, 12]} />
        <meshStandardMaterial color="#65498c" />
      </mesh>
      <group ref={shade}>
        <mesh position-y={0.031}>
          <cylinderGeometry args={[0.009, 0.037, 0.067, 16, 1, true]} />
          <meshStandardMaterial
            color="#302138"
            side={T.DoubleSide}
            roughness={0.33}
            metalness={0.34}
          />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.037, 0.004, 8, 24]} />
          <meshStandardMaterial color="#ffa256" metalness={0.36} />
        </mesh>
        <mesh position-y={0.069}>
          <sphereGeometry args={[0.011, 16, 12]} />
          <meshStandardMaterial color="#e7a355" />
        </mesh>
      </group>
    </>
  )
}
