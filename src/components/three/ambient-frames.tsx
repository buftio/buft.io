import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { useTravel } from '../world-travel'

export function AmbientFrames({
  paused,
  keepOffscreen = false,
  fps = 30,
  minVisible = 0,
}: {
  paused: boolean
  keepOffscreen?: boolean
  fps?: number
  minVisible?: number
}) {
  const travel = useTravel()
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    invalidate()
    if (paused) return
    let visible = keepOffscreen
    let timer: number | undefined
    function sync() {
      if (!visible || document.hidden) {
        window.clearInterval(timer)
        timer = undefined
      } else if (timer === undefined) {
        invalidate()
        // Moving cameras request their own frames. CSS can zoom the other
        // scenes using the last draw while the light passes over them.
        timer = window.setInterval(() => {
          if (!travel.current.depth) invalidate()
        }, 1000 / fps)
      }
    }
    const observer = keepOffscreen
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            visible =
              entry.isIntersecting && entry.intersectionRatio >= minVisible
            sync()
          },
          { threshold: minVisible },
        )
    observer?.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      document.removeEventListener('visibilitychange', sync)
      observer?.disconnect()
      window.clearInterval(timer)
    }
  }, [paused, fps, keepOffscreen, canvas, invalidate, travel, minVisible])
  return null
}
