import { type RefObject } from 'react'
import {
  Float32BufferAttribute,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  type Group,
} from 'three'
import { Clay, geo } from '../../three/clay/primitives'
import { Bake } from '../../three/clay/bake'
import { MUZZLE } from './defense'

const teal = '#137578'
const ink = '#16394c'
const ivory = '#fff5dc'
const brass = '#f7b653'
const enamel = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.36,
  metalness: 0.18,
})
const glass = new MeshStandardMaterial({
  color: '#c8f9ff',
  roughness: 0.18,
  opacity: 0.23,
  transparent: true,
  depthWrite: false,
})
const tonic = new MeshStandardMaterial({
  color: '#ffb32e',
  emissive: '#ec8613',
  emissiveIntensity: 0.64,
  roughness: 0.25,
})

function Ring({
  x,
  length,
  diameter,
  color,
}: {
  x: number
  length: number
  diameter: number
  color: string
}) {
  return (
    <Clay
      shape="cylinder"
      color={color}
      size={[diameter, length, diameter]}
      position={[x, 0, 0]}
      rotation={[0, 0, -Math.PI / 2]}
    />
  )
}

export function Syringe({
  piston,
  fluid,
}: {
  piston: RefObject<Group | null>
  fluid: RefObject<Group | null>
}) {
  return (
    <>
      <Bake tint={enamel}>
        <Ring x={-0.296} length={0.061} diameter={0.255} color={teal} />
        <Ring x={-0.258} length={0.015} diameter={0.245} color={brass} />
        <Clay
          shape="sphere"
          color={ivory}
          size={[0.058, 0.45, 0.23]}
          position={[-0.34, 0, 0]}
        />
        <Ring x={0.302} length={0.077} diameter={0.244} color={ivory} />
        <Ring x={0.268} length={0.018} diameter={0.25} color={brass} />
        <Ring x={0.352} length={0.05} diameter={0.169} color={teal} />
        <Ring x={0.406} length={0.104} diameter={0.093} color={brass} />
        <Ring
          x={(0.45 + MUZZLE) / 2}
          length={MUZZLE - 0.45}
          diameter={0.024}
          color="#d1e6ee"
        />
        <Clay
          shape="sphere"
          color={ivory}
          size={0.035}
          position={[MUZZLE - 0.016, 0, 0]}
        />
        <Clay
          shape="sphere"
          color="#fffdea"
          size={[0.42, 0.014, 0.012]}
          position={[0, 0.086, 0.073]}
        />
        {Array.from({ length: 9 }, (_, i) => (
          <Clay
            key={i}
            color={ink}
            size={[
              i % 4 === 0 ? 0.017 : 0.01,
              i % 2 === 0 ? 0.067 : 0.034,
              0.009,
            ]}
            position={[(i - 4) * 0.053, i % 2 === 0 ? -0.022 : -0.038, 0.111]}
            rotation={[0.24, 0, 0]}
          />
        ))}
        <group ref={piston} userData={{ live: true }} name="plunger">
          <Ring x={-0.223} length={0.052} diameter={0.198} color={ink} />
          <Ring x={-0.489} length={0.5} diameter={0.067} color={ivory} />
          <Ring x={-0.711} length={0.038} diameter={0.106} color={brass} />
          <Ring x={-0.755} length={0.066} diameter={0.259} color={teal} />
          <Clay
            shape="sphere"
            color="#65cdbd"
            size={[0.033, 0.195, 0.195]}
            position={[-0.785, 0, 0]}
          />
        </group>
      </Bake>
      <group ref={fluid} position={[0.27, 0, 0]}>
        <mesh
          geometry={geo.cylinder}
          material={tonic}
          position={[-0.235, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          scale={[0.184, 0.47, 0.184]}
          dispose={null}
        />
      </group>
      <mesh
        geometry={geo.cylinder}
        material={glass}
        rotation={[0, 0, -Math.PI / 2]}
        scale={[0.224, 0.54, 0.224]}
        dispose={null}
      />
      <group name="syringe-tip" position={[MUZZLE, 0, 0]} />
    </>
  )
}

// All drops share a single mesh and a highlight that travels with them.
const drop = new SphereGeometry(1, 12, 8)
const vertices = drop.attributes.position
const colors = new Float32Array(vertices.count * 3)
for (let i = 0; i < vertices.count; i++) {
  const x = vertices.getX(i),
    y = vertices.getY(i),
    z = vertices.getZ(i)
  const width = 0.09 * (1 + x * 0.64)
  vertices.setXYZ(i, x * (x < 0 ? 0.295 : 0.138), y * width, z * width)
  const shine = Math.max(0, 0.6 * y + 0.5 * z + 0.48 * x)
  colors.set([1, 0.41 + shine * 0.72, 0.047 + shine ** 3 * 1.36], 3 * i)
}
drop.setAttribute('color', new Float32BufferAttribute(colors, 3))
const honey = new MeshBasicMaterial({
  vertexColors: true,
  toneMapped: false,
  fog: false,
})
export function Drop() {
  return <mesh geometry={drop} material={honey} castShadow dispose={null} />
}
