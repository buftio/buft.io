import { useLayoutEffect, useMemo, useRef } from 'react'
import { InstancedMesh, Matrix4, QuadraticBezierCurve3, Vector3 } from 'three'
import { Reveal } from '../three/glite-desert'

export function Garland({
  show,
  lit,
  paused,
}: {
  show: boolean
  lit: boolean
  paused: boolean
}) {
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
  useLayoutEffect(() => {
    if (!bulbs.current) return
    const spots = bulbs.current
    const matrix = new Matrix4()
    wire
      .getSpacedPoints(spots.count + 1)
      .slice(1, -1)
      .forEach((p, i) => {
        p.y -= 0.04
        spots.setMatrixAt(i, matrix.makeTranslation(p))
      })
    spots.instanceMatrix.needsUpdate = true
    spots.computeBoundingSphere()
  }, [wire])
  return (
    <Reveal show={show} paused={paused}>
      <mesh>
        <tubeGeometry args={[wire, 36, 0.011, 4, false]} />
        <meshBasicMaterial color="#554438" />
      </mesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, 14]}>
        <sphereGeometry args={[0.058, 10, 8]} />
        <meshStandardMaterial
          color="#ffdda2"
          emissive="#ffae41"
          emissiveIntensity={lit ? 2 : 0}
        />
      </instancedMesh>
    </Reveal>
  )
}
