import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { projects } from '@/lib/projects'
import type { SceneProps } from '../scene'
import { Flower } from './flower'
import { ReflectionMaterial } from './valley'
import { FlameMaterial } from './fire'

function petalGeometry() {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const copper = new THREE.Color('#a12112'),
    gold = new THREE.Color('#ffe097')
  const rows = 7,
    columns = 4
  for (let y = 0; y <= rows; y++) {
    const t = y / rows
    for (let x = 0; x <= columns; x++) {
      const s = (x / columns) * 2 - 1
      const width = Math.sin(Math.PI * t) * 0.44
      positions.push(
        s * width,
        t * 1.42,
        Math.sin(t * Math.PI) * 0.32 + s * s * 0.16,
      )
      const color = copper
        .clone()
        .lerp(gold, Math.pow(Math.abs(s), 4) * 0.48 + t * t * 0.52)
      colors.push(color.r, color.g, color.b)
      if (y < rows && x < columns) {
        const stride = columns + 1
        const a = y * stride + x
        indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride)
      }
    }
  }
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const count = projects.length
const petalCount = 16

export function Lotuses({ active, selected, reduced, onOpen }: SceneProps) {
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
      pivot.rotation.set(
        (outer ? 0.55 : 0.24) + bloom * (outer ? 1.04 : 0.98),
        a,
        0,
        'YXZ',
      )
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
        <ReflectionMaterial reduced={reduced} />
      </instancedMesh>
      <instancedMesh
        ref={flames}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <planeGeometry />
        <FlameMaterial reduced={reduced} />
      </instancedMesh>
      {projects.map((project, index) => (
        <Flower
          key={project.id}
          project={project}
          index={index}
          active={active === index}
          near={Math.abs(index - Math.max(0, active)) <= 1}
          open={selected === index}
          reduced={reduced}
          onOpen={onOpen}
          update={update}
        />
      ))}
    </>
  )
}
