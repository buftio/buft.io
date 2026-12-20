import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { costumeGeometry, sergeantGeometry } from '@/cameos/academy/folk'
import { Bazaar } from '../stage/kingdom'
import { academy } from '../stage/citadel'
import { Figurine, SetPiece } from '../stage/craft'
import { ease, type Cue } from './take'
export function Disguise({ take: t }: Cue) {
  const child = useRef<T.Group>(null),
    market = useRef<T.Group>(null)
  const show = t.id === 'child'
  const sleeve = useRef<T.Mesh>(null),
    palm = useRef<T.Group>(null)
  useFrame(() => {
    if (child.current)
      child.current.rotation.y = -2.568 + 2.883 * ease(t.s, -0.039, 0.73)
    if (market.current) {
      const shop = market.current.children[0]
      shop.position.set(0, 0, 0)
      shop.rotation.y = 0
      const person = shop.children.find((o) => o.position.y === 0.56)
      const jar = shop.children.find((o) => o.scale.x === 0.78)
      const raise = ease(t.s, 0.052, 0.548)
      shop.children.forEach((o) => {
        if (o instanceof T.PointLight) o.intensity = 0.393
      })
      if (person) {
        person.rotation.y = 0.267 + 0.143 * raise
        person.rotation.z = -0.114 * raise
      }
      if (jar) {
        jar.position.set(
          0.551 - 0.084 * raise,
          0.818 + 0.245 * raise,
          1.326 + 0.114 * raise,
        )
        jar.children.at(-1)!.visible = false
        const clear = jar.children[0] as T.Mesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
        clear.material.opacity = 0.206
        clear.material.roughness = 0.423
        jar.rotation.z = -0.115 * raise
        const grip = jar.position.clone().add(new T.Vector3(-0.108, -0.016, 0))
        const mid = new T.Vector3(-0.261, 1.104, 0.47)
        palm.current!.position.copy(grip)
        const arm = sleeve.current!
        arm.position.copy(mid).lerp(grip, 0.5)
        arm.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          grip.clone().sub(mid).normalize(),
        )
        arm.scale.y = mid.distanceTo(grip)
      }
    }
  }, 2)
  return (
    <>
      {show ? (
        <>
          <SetPiece build={academy} position={[-1, 0, -3.09]} />
          <group ref={child}>
            <Figurine build={costumeGeometry} scale={1.32} />
            <mesh
              position={[0, 0.733, -0.691]}
              rotation={[0.27, Math.PI, 0.484]}
            >
              <planeGeometry args={[0.43, 0.326]} />
              <meshStandardMaterial color="#ffc998" side={T.DoubleSide} />
            </mesh>
          </group>
          <Figurine
            build={sergeantGeometry}
            position={[-1.36, 0, -1.126]}
            scale={1.26}
            rotation-y={0.37}
          />
        </>
      ) : (
        <group ref={market}>
          <Bazaar run={t.run} />
          <mesh ref={sleeve}>
            <cylinderGeometry args={[0.11, 0.147, 1, 14]} />
            <meshStandardMaterial color="#372879" />
          </mesh>
          <group ref={palm}>
            <mesh scale={[0.237, 0.112, 0.197]}>
              <sphereGeometry args={[1, 22, 16]} />
              <meshStandardMaterial color="#5a44a4" />
            </mesh>
            <mesh
              position={[-0.126, 0.063, 0.055]}
              scale={[0.103, 0.135, 0.076]}
            >
              <sphereGeometry args={[1, 18, 14]} />
              <meshStandardMaterial color="#5a44a4" />
            </mesh>
          </group>
        </group>
      )}
      <pointLight
        position={[-1.29, 2.109, 1.78]}
        color="#ffc763"
        intensity={6.842}
        distance={5.3}
      />
      <pointLight
        position={[0.765, 2.45, -0.65]}
        color="#d23661"
        intensity={8.35}
        distance={4.26}
      />
    </>
  )
}
