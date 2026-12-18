import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import { Vector3, type Group } from 'three'
import { useTravel } from '../../world-travel'
import type { Prop } from './director'

// A landing can move while the new room opens. Keep aiming at its mesh,
// including any movement from the room's own camera and the dialog zoom.
export function Handoff({
  prop,
  position,
  departure = false,
  offset,
  children,
}: {
  prop: Prop | Prop[]
  position?: [number, number, number]
  departure?: boolean
  offset?: [number, number, number]
  children?: ReactNode
}) {
  const travel = useTravel()
  const target = useRef<Group>(null)
  const point = useMemo(() => new Vector3(), [])
  useFrame(({ camera, gl, invalidate }) => {
    const flight = travel.current.flight
    const mesh = target.current!
    if (
      !flight ||
      (Array.isArray(prop) ? !prop.includes(flight.prop) : flight.prop !== prop)
    ) {
      mesh.visible = true
      return
    }
    mesh.visible = departure ? flight.progress < 0.1 : flight.progress >= 0.91
    if (!departure && flight.progress >= 0.5 && !mesh.visible) {
      if (offset) mesh.localToWorld(point.set(...offset))
      else mesh.getWorldPosition(point)
      point.project(camera)
      if (
        Math.abs(point.x) < 1 &&
        Math.abs(point.y) < 1 &&
        Math.abs(point.z) <= 1
      ) {
        const rect = gl.domElement.getBoundingClientRect()
        flight.aim(
          rect.left + rect.width * (0.5 + point.x / 2),
          rect.top + rect.height * (0.5 - point.y / 2),
        )
      }
    }
    invalidate()
  })
  return (
    <group ref={target} position={position}>
      {children}
    </group>
  )
}
