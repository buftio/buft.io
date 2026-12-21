import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { floatLotus } from './buoyancy'
import type { LakeSky } from '../sunset'
import { projects, projectPosition } from '@/lib/projects'
import type { SceneProps } from '../scene'
import { useTravel } from '../../travel/world-travel'
import { ProjectReflection } from './project-reflection'
import { Flower } from './flower'
import type { Ripples } from '../ripples'
import { ReflectionMaterial } from '../reflection-material'
import { Embers, FlameMaterial } from '../fire'
import { petalCount, petalGeometry } from '../../three/props/lotus-geometry'
import { etchPetal, lightPetal } from './petal-shader'
import { bloomStride, poseStride } from './state'
import { frameOrder } from '../order'

const count = projects.length
const colors = projects.map((p) => new THREE.Color(p.color).toArray())
const lantern = { value: new Float32Array(colors.flat()) }
const centres = projects.map((_, i) => projectPosition(i))

export function Lotuses({
  visited,
  echo,
  active,
  preview,
  onPreview,
  selected,
  reduced,
  onOpen,
  ripples,
  sky,
}: SceneProps & { ripples: Ripples; sky: LakeSky }) {
  const projectLight = useMemo(
    () => ({
      value: new Float32Array(colors.flatMap((rgb) => [...rgb, 0])),
    }),
    [],
  )
  useLayoutEffect(() => {
    projects.forEach(({ id }, i) => {
      projectLight.value[i * 4 + 3] = Number(visited.includes(id))
    })
  }, [projectLight, visited])
  const blooms = useMemo(
    () => ({ value: new Float32Array(count * bloomStride) }),
    [],
  )
  const travel = useTravel()
  const motion = useMemo(
    () => ({ value: new Float32Array(count * poseStride) }),
    [],
  )
  // Sample after Valley advances the ripples and before each Flower reads
  // the pose, including on the first frame of a tap.
  useFrame(() => {
    if (reduced) {
      if (!travel.current.bloom) motion.value.fill(0)
      return
    }
    for (let i = 0; i < count; i++) {
      const [x, , z] = centres[i]
      floatLotus(motion.value, i, x, z, sky.time.value, ripples)
    }
  }, frameOrder.float)
  const petals = useRef<THREE.InstancedMesh>(null)
  const flames = useRef<THREE.InstancedMesh>(null)
  const water = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => petalGeometry(), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  useLayoutEffect(() => {
    const pivot = new THREE.Object3D()
    for (const [index, center] of centres.entries()) {
      pivot.position.set(...center)
      pivot.rotation.set(0, 0, 0)
      pivot.scale.setScalar(1)
      pivot.updateMatrix()
      flames.current!.setMatrixAt(index, pivot.matrix)
      pivot.rotation.x = -Math.PI / 2
      pivot.scale.setScalar(4.8)
      pivot.updateMatrix()
      water.current!.setMatrixAt(index, pivot.matrix)
      for (let i = 0; i < petalCount; i++) {
        const outer = i < 9
        const yaw = outer
          ? (i / 9) * 2 * Math.PI
          : ((i - 9) / 7) * 2 * Math.PI + 0.3
        pivot.rotation.set(0, yaw, 0)
        pivot.scale.setScalar(outer ? 1 : 0.76)
        pivot.updateMatrix()
        petals.current!.setMatrixAt(index * petalCount + i, pivot.matrix)
      }
    }
    for (const mesh of [petals, flames, water])
      mesh.current!.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <>
      <Embers
        sky={sky}
        reduced={reduced}
        blooms={blooms}
        projectLight={projectLight}
      />
      <instancedMesh
        ref={petals}
        args={[geometry, undefined, count * petalCount]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          onBeforeCompile={(shader) => {
            etchPetal(shader, motion, blooms, sky.dawn)
            lightPetal(shader, projectLight)
          }}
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
          echo={echo}
          lights={projectLight}
          blooms={blooms}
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
          blooms={blooms}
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
          blooms={blooms.value}
          sky={sky}
          motion={motion.value}
          open={selected === index}
          preview={preview === index}
          onPreview={onPreview}
          reduced={reduced}
          onOpen={onOpen}
          ripples={ripples}
        />
      ))}
    </>
  )
}
