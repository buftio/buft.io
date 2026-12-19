import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { useTravel } from '../components/world-travel'

// The camera follows display frames during travel. The scene's slower ambient
// timer takes over once the camera has arrived.
export function useTravelCamera() {
  const travel = useTravel()
  const invalidate = useThree((state) => state.invalidate)
  const sample = useRef({ frames: 0, seconds: 0, restore: 0 })
  useLayoutEffect(() => travel.current.follow(invalidate), [travel, invalidate])
  useFrame(({ viewport, setDpr }, dt) => {
    const speed = sample.current
    if (!travel.current.depth) {
      if (speed.restore) setDpr(speed.restore)
      speed.restore = speed.frames = speed.seconds = 0
      return
    }
    if (speed.restore || viewport.dpr <= 1) return
    // Ignore the first delta, which can include an idle interval.
    if (speed.frames++ === 0) return
    speed.seconds += Math.min(dt, 0.05)
    if (speed.frames < 6) return
    if (speed.seconds / 5 > 0.026) {
      speed.restore = viewport.dpr
      setDpr(1)
    }
    speed.frames = speed.seconds = 0
  })
  return travel
}
