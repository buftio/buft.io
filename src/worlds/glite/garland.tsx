import { useLayoutEffect, useMemo, useRef } from 'react'
import { useArrival } from '../../three/arrival'
import { attachLights } from './opening'
import {
  type Group,
  InstancedMesh,
  Matrix4,
  QuadraticBezierCurve3,
  Vector3,
} from 'three'
import { Practicals, type Glow } from '../../three/props/practicals'

export function Garland({ lit }: { lit: boolean }) {
  const bulbs = useRef<InstancedMesh>(null)
  const wire = useMemo(
    () =>
      new QuadraticBezierCurve3(
        new Vector3(-2.13, 2.38, 1.37),
        new Vector3(-1.02, 1.99, -1.17),
        new Vector3(2.12, 2.45, -1.78),
      ),
    [],
  )
  const garland = useRef<Group>(null)
  const hang = useMemo(() => attachLights(wire.v0, wire.v2), [wire])
  useArrival((t) => {
    if (garland.current) hang(garland.current, t)
  })
  const lights = useMemo<Glow[]>(
    () =>
      wire
        .getSpacedPoints(15)
        .slice(1, -1)
        .map((p) => ({
          position: [p.x, p.y - 0.04, p.z],
          radius: 0.38,
          color: '#ffae52',
          strength: 0.64,
        })),
    [wire],
  )
  useLayoutEffect(() => {
    if (!bulbs.current) return
    const spots = bulbs.current
    const matrix = new Matrix4()
    lights.forEach(({ position }, i) => {
      spots.setMatrixAt(i, matrix.makeTranslation(...position))
    })
    spots.instanceMatrix.needsUpdate = true
    spots.computeBoundingSphere()
  }, [lights])
  return (
    <group ref={garland}>
      <mesh>
        <tubeGeometry args={[wire, 36, 0.011, 4, false]} />
        <meshBasicMaterial color="#554438" />
      </mesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, lights.length]}>
        <sphereGeometry args={[0.058, 10, 8]} />
        <meshStandardMaterial
          color="#ffdda2"
          emissive="#ffae41"
          emissiveIntensity={lit ? 2 : 0}
        />
      </instancedMesh>
      <group visible={lit}>
        <Practicals lights={lights} />
      </group>
    </group>
  )
}
