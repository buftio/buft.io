'use client'

import { SetPiece } from '../../../three/arrival'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import {
  type InstancedMesh,
  type Group,
  type PlaneGeometry,
  Object3D,
  Matrix4,
  MathUtils,
} from 'three'
import { type RugDesign } from '../../../carpet/design'
import { LoomCloth } from '../../../carpet/loom-cloth'
import { Loom } from './loom'
import type { LoomPose } from '../../../carpet/loom-motion'
import { useRugTexture } from '../../../carpet/rug'
import { Figurine, joints } from '../../../cameos/weavers/figurine'
import { Clay } from '../../../three/clay/primitives'
import { Mill, weaversTea } from '../../../cameos/weavers/buildings'
import { Plume } from '../../../three/props/plume'
import { Steam as TeaSteam } from '../../../three/props/steam'

function liftHem(cloth: PlaneGeometry, t: number) {
  const { position, uv } = cloth.attributes
  const breeze = MathUtils.smoothstep(Math.sin(1.04 * t), 0, 1)
  const corner = position.count - cloth.parameters.widthSegments - 1
  if (!breeze && !position.getZ(corner)) return
  for (let i = corner; i < position.count; i++) {
    const distance = uv.getX(i)
    const lift = 0.1 * breeze * (1 - MathUtils.smoothstep(distance, 0, 0.85))
    position.setZ(i, lift * (0.74 + 0.26 * Math.sin(t * 4.6 - distance * 6)))
  }
  position.needsUpdate = true
  cloth.computeVertexNormals()
}

const steamPuff = new Object3D()
function Steam({
  still,
  whistle,
  motion,
}: {
  motion: RefObject<LoomPose>
  still: boolean
  whistle: RefObject<number>
}) {
  const smoke = useRef<InstancedMesh>(null)
  useFrame(({ clock }) => {
    const batch = smoke.current
    if (!batch) return
    const density = batch.geometry.attributes.density
    const fade = 1 - 0.57 * motion.current.focus
    const wind =
      1 -
      MathUtils.smoothstep(whistle.current, 0.16, 0.46) +
      MathUtils.smoothstep(whistle.current, 1.2, 1.85)
    for (let i = 0; i < 6; i++) {
      const age = ((still ? 0 : clock.elapsedTime * 0.24) + i / 6) % 1
      steamPuff.position.set(
        1.45 + age * age * 0.88 + 0.048 * Math.sin(age * 14),
        2.56 + age * 0.99,
        -0.6 - age * 0.3,
      )
      steamPuff.scale.setScalar(
        wind * MathUtils.smoothstep(age, 0, 0.15) * (0.135 + 0.42 * age),
      )
      steamPuff.updateMatrix()
      density.setX(i, 0.86 * (1 - MathUtils.smoothstep(age, 0.18, fade)))
      batch.setMatrixAt(i, steamPuff.matrix)
    }
    let count = 6
    for (const delay of [0.29, 0.76]) {
      const p = (whistle.current - delay) / 1.24
      if (p <= 0 || p >= 1) continue
      const radius = 0.1 + 0.55 * p
      const size = (0.125 + p * 0.092) * (1 - MathUtils.smoothstep(p, 0.69, 1))
      for (let i = 0; i < 20; i++) {
        const angle = (i * Math.PI * 2) / 20
        steamPuff.position.set(
          1.45 + 0.44 * p * p + radius * Math.cos(angle),
          2.58 + 1.88 * p - Math.sin(angle + p) * radius * 0.23,
          -0.6 - 0.12 * p + radius * Math.sin(angle),
        )
        steamPuff.scale.setScalar(size * (1 + 0.1 * Math.sin(4 * angle)))
        steamPuff.updateMatrix()
        density.setX(count, 1 - MathUtils.smoothstep(p, 0.8, 1))
        batch.setMatrixAt(count++, steamPuff.matrix)
      }
    }
    density.needsUpdate = true
    batch.count = count
    batch.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={smoke}
      name="mill-steam"
      args={[undefined, undefined, 46]}
      frustumCulled={false}
    >
      <Plume count={46} />
    </instancedMesh>
  )
}
export function MillDetails({
  motion,
  working,
  design,
  still,
}: {
  design: RugDesign
  motion: RefObject<LoomPose>
  working: boolean
  still: boolean
}) {
  const map = useRugTexture(design)
  const cloth = useRef<PlaneGeometry>(null)
  const hinge = useRef<Group>(null)
  const worker = useRef<Group>(null)
  const arm = useRef<Object3D | null>(null)
  const upper = useRef<Object3D | null>(null)
  const cord = useRef<Group>(null)
  const whistle = useRef(10)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    arm.current = worker.current?.getObjectByName(joints.armR) ?? null
    upper.current = worker.current?.getObjectByName(joints.upper) ?? null
  }, [])
  useFrame(({ clock }, delta) => {
    const t = still ? 0 : clock.elapsedTime
    if (hinge.current) hinge.current.rotation.x = -0.81 * motion.current.focus
    if (cloth.current) liftHem(cloth.current, t)
    if (!still) whistle.current += Math.min(delta, 0.08)
    const age = whistle.current
    const tug =
      MathUtils.smoothstep(age, 0.09, 0.35) -
      MathUtils.smoothstep(age, 0.52, 0.88)
    const look =
      MathUtils.smoothstep(age, 0.36, 0.93) -
      MathUtils.smoothstep(age, 1.42, 1.98)
    if (arm.current)
      arm.current.rotation.z =
        2.28 -
        tug * 1.21 +
        Math.sin(t * 6) * 0.24 * (0.5 + 0.5 * Math.cos(t * 1.1)) * (1 - tug)
    if (cord.current) cord.current.scale.y = 1 + tug * 0.54
    if (upper.current) {
      const { focus, packing, shuttle } = motion.current
      const watch = focus * (1 - look)
      upper.current.rotation.set(
        (0.19 + 0.03 * packing) * watch - 0.26 * look,
        (0.39 + 0.058 * shuttle) * watch + 0.75 * look,
        -0.13 * watch + 0.18 * look,
      )
    }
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
    <group
      onClick={(event) => {
        event.stopPropagation()
        whistle.current = still ? (whistle.current === 1.15 ? 10 : 1.15) : 0
        invalidate()
      }}
    >
      <SetPiece from={[0, -1.53, 0]} start={0.01} end={0.68}>
        <Mill
          cutaway={(lid, frame) => (
            <>
              <group name="mill-hinge" position={[0, 1.6, -1.03]} ref={hinge}>
                <group position={[0, -1.6, 1.03]}>
                  {lid}
                  <SetPiece
                    from={[0, 1.22, 0]}
                    turn={[0.11, 0, -0.02]}
                    start={0.34}
                    end={1}
                  >
                    <mesh
                      name="roof-carpet"
                      rotation={[-Math.PI / 2, 0, Math.atan2(0.7, 1.2), 'ZXY']}
                      position={[-0.048, 2.035, 0]}
                      receiveShadow
                    >
                      <planeGeometry ref={cloth} args={[0.98, 1.65, 8, 4]} />
                      <meshStandardMaterial map={map} roughness={0.92} />
                    </mesh>
                  </SetPiece>
                  <instancedMesh
                    ref={trim}
                    args={[undefined, undefined, 13]}
                    position={[0, 1.45, 1.027]}
                  >
                    <planeGeometry args={[0.26, 0.26]} />
                    <meshStandardMaterial map={map} />
                  </instancedMesh>
                  <Steam motion={motion} still={still} whistle={whistle} />
                </group>
              </group>
              <Loom design={design} map={map} motion={motion} working={working}>
                {frame}
              </Loom>
            </>
          )}
        />
        {working && <LoomCloth design={design} motion={motion} map={map} />}
        <TeaSteam vents={weaversTea} paused={still} />
        <group ref={cord} name="whistle-cord" position={[-0.84, 1.3, 1.12]}>
          <Clay
            shape="cylinder"
            color="#ffe299"
            size={[0.019, 0.45, 0.019]}
            position={[0, -0.225, 0]}
            castShadow={false}
          />
          <Clay
            shape="torus"
            color="#ffb643"
            size={[0.12, 0.11, 0.2]}
            position={[0, -0.45, 0]}
            castShadow={false}
          />
        </group>
        <SetPiece from={[-0.94, 0, 0.1]} start={0.24}>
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
        </SetPiece>
      </SetPiece>
    </group>
  )
}
