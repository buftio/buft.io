import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import type { Group } from 'three'
import { useTravel } from '../components/world-travel'

// Amount of travel left, with a small rebound as the prop lands.
export function remaining(progress: number, start: number, end: number) {
  const p = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  if (p === 1) return 0
  if (p > 0.8) return -0.024 * Math.sin((p - 0.8) * Math.PI * 5)
  const t = p / 0.8
  return 1 - t * t * (3 - 2 * t)
}

// Run before the camera projects hit areas. Demand-driven scenes need a
// last frame at their exact rest pose even when the transition is skipped.
export function useArrival(place: (progress: number) => void) {
  const travel = useTravel()
  const settled = useRef(false)
  useFrame(({ invalidate }) => {
    if (settled.current) return
    const t = travel.current.arrival
    place(t)
    if (t === 1) settled.current = true
    else invalidate()
  }, -8)
}

type Vector = [number, number, number]
type Props = {
  children: ReactNode
  from: Vector
  turn?: Vector
  start?: number
  end?: number
}

export function SetPiece({
  children,
  from,
  turn,
  start = 0.12,
  end = 0.94,
}: Props) {
  const prop = useRef<Group>(null)
  useArrival((time) => {
    const object = prop.current
    if (!object) return
    const t = remaining(time, start, end)
    object.position.set(from[0] * t, from[1] * t, from[2] * t)
    if (turn) object.rotation.set(turn[0] * t, turn[1] * t, turn[2] * t)
  })
  return <group ref={prop}>{children}</group>
}
