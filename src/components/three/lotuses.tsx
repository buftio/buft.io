import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { floatLotus } from './buoyancy'
import type { LakeSky } from './sunset'
import { projects, projectPosition } from '@/lib/projects'
import type { SceneProps } from '../scene'
import { ProjectReflection } from './project-reflection'
import { Flower } from './flower'
import type { Ripples } from './ripples'
import { ReflectionMaterial } from './valley'
import { FlameMaterial } from './fire'
import {
  petalCount,
  etchPetal,
  petalGeometry,
  petalTilt,
} from './lotus-geometry'

const count = projects.length
const lantern = {
  value: new Float32Array(
    projects.flatMap((p) => new THREE.Color(p.color).toArray()),
  ),
}
const centres = projects.map((_, i) => projectPosition(i))

export function Lotuses({
  active,
  preview,
  onPreview,
  selected,
  reduced,
  onOpen,
  ripples,
  sky,
}: SceneProps & { ripples: Ripples; sky: LakeSky }) {
  const showing = useMemo(() => ({ value: new Float32Array(count) }), [])
  const motion = useMemo(() => ({ value: new Float32Array(3 * count) }), [])
  useFrame(() => {
    if (reduced) return void motion.value.fill(0)
    for (let i = 0; i < count; i++) {
      const [x, , z] = centres[i]
      floatLotus(motion.value, i, x, z, sky.time.value, ripples)
    }
  })
  const petals = useRef<THREE.InstancedMesh>(null)
  const flames = useRef<THREE.InstancedMesh>(null)
  const water = useRef<THREE.InstancedMesh>(null)
  const pivot = useMemo(() => new THREE.Object3D(), [])
  const geometry = useMemo(() => petalGeometry(), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  function update(
    index: number,
    position: THREE.Vector3,
    scale: number,
    bloom: number,
  ) {
    const flower = petals.current!,
      fire = flames.current!,
      reflection = water.current!
    pivot.position.copy(position)
    pivot.rotation.set(-Math.PI / 2, 0, 0)
    pivot.scale.setScalar(scale * 4.8)
    pivot.updateMatrix()
    reflection.setMatrixAt(index, pivot.matrix)
    reflection.instanceMatrix.needsUpdate = true

    for (let i = 0; i < petalCount; i++) {
      const outer = i < 9
      const a = outer
        ? (i / 9) * 2 * Math.PI
        : ((i - 9) / 7) * 2 * Math.PI + 0.3
      pivot.rotation.set(petalTilt(outer, bloom), a, 0, 'YXZ')
      pivot.scale.setScalar(scale * (outer ? 1 : 0.76))
      pivot.updateMatrix()
      flower.setMatrixAt(index * petalCount + i, pivot.matrix)
    }
    flower.instanceMatrix.needsUpdate = true

    pivot.rotation.set(0, 0, 0)
    pivot.scale.setScalar(scale * (0.75 + 0.36 * bloom))
    pivot.updateMatrix()
    fire.setMatrixAt(index, pivot.matrix)
    fire.instanceMatrix.needsUpdate = true
  }

  return (
    <>
      <instancedMesh
        ref={petals}
        args={[geometry, undefined, count * petalCount]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          onBeforeCompile={(shader) => etchPetal(shader, motion, showing)}
          vertexColors
          metalness={0.1}
          roughness={0.4}
          side={THREE.DoubleSide}
          emissive="#fd5a10"
          emissiveIntensity={0.39}
        />
      </instancedMesh>
      <instancedMesh
        ref={water}
        args={[undefined, undefined, count]}
        renderOrder={-2}
        frustumCulled={false}
      >
        <planeGeometry />
        <ReflectionMaterial
          lights={lantern}
          showing={showing}
          ripples={ripples}
          reduced={reduced}
        />
      </instancedMesh>
      <instancedMesh
        ref={flames}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <planeGeometry />
        <FlameMaterial
          lantern={lantern}
          showing={showing}
          motion={motion}
          reduced={reduced}
        />
      </instancedMesh>
      <ProjectReflection
        active={active}
        sky={sky}
        reduced={reduced}
        ripples={ripples}
      />
      {projects.map((project, index) => (
        <Flower
          key={project.id}
          project={project}
          index={index}
          active={active === index}
          home={active === -1}
          showing={showing.value}
          sky={sky}
          motion={motion.value}
          open={selected === index}
          preview={preview === index}
          onPreview={onPreview}
          reduced={reduced}
          onOpen={onOpen}
          ripples={ripples}
          update={update}
        />
      ))}
    </>
  )
}
