'use client'

import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { type InstancedMesh, type Group, Object3D, Matrix4 } from 'three'
import { type RugDesign } from '../design'
import { useRugTexture } from '../rug'
import { Figurine, joints } from './figurine'

const steamPuff = new Object3D()
function Steam({ still }: { still: boolean }) {
  const smoke = useRef<InstancedMesh>(null)
  useFrame(({ clock }) => {
    const batch = smoke.current
    if (!batch) return
    for (let i = 0; i < 6; i++) {
      const age = ((still ? 0 : clock.elapsedTime * 0.24) + i / 6) % 1
      steamPuff.position.set(
        1.45 + age * age * 0.85,
        2.56 + age * 0.99,
        -0.6 - age * 0.3,
      )
      steamPuff.scale.setScalar(Math.sin(age * Math.PI) * (0.16 + 0.28 * age))
      steamPuff.updateMatrix()
      batch.setMatrixAt(i, steamPuff.matrix)
    }
    batch.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={smoke}
      args={[undefined, undefined, 6]}
      frustumCulled={false}
    >
      <sphereGeometry args={[0.5, 12, 8]} />
      <meshBasicMaterial
        color="#fff8e4"
        transparent
        opacity={0.88}
        depthWrite={false}
      />
    </instancedMesh>
  )
}
export function MillDetails({
  design,
  still,
}: {
  design: RugDesign
  still: boolean
}) {
  const map = useRugTexture(design)
  const worker = useRef<Group>(null)
  const arm = useRef<Object3D | null>(null)
  useLayoutEffect(() => {
    arm.current = worker.current?.getObjectByName(joints.armR) ?? null
  }, [])
  useFrame(({ clock }) => {
    const t = still ? 0 : clock.elapsedTime
    if (arm.current)
      arm.current.rotation.z =
        2.28 + Math.sin(t * 6) * 0.24 * (0.5 + 0.5 * Math.cos(t * 1.1))
  })
  const trim = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const batch = trim.current
    if (!batch) return
    const matrix = new Matrix4()
    for (let i = 0; i < 13; i++)
      batch.setMatrixAt(i, matrix.makeTranslation((i - 6) * 0.26, 0, 0))
    batch.instanceMatrix.needsUpdate = true
    batch.computeBoundingSphere()
  }, [])
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, Math.atan2(0.7, 1.2), 'ZXY']}
        position={[-0.048, 2.035, 0]}
        receiveShadow
      >
        <planeGeometry args={[0.98, 1.65]} />
        <meshStandardMaterial map={map} roughness={0.92} />
      </mesh>
      <group ref={worker}>
        <Figurine
          weaver
          position={[-1.185, 0.145, 1.115]}
          rotation={[0, 0.45, 0]}
          variant={1}
          color="#277c81"
          scale={0.8}
          pose="wave"
        />
      </group>
      <instancedMesh
        ref={trim}
        args={[undefined, undefined, 13]}
        position={[0, 1.45, 1.027]}
      >
        <planeGeometry args={[0.26, 0.26]} />
        <meshStandardMaterial map={map} />
      </instancedMesh>
      <Steam still={still} />
    </>
  )
}
