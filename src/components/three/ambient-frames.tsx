import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

export function AmbientFrames({
  paused,
  keepOffscreen = false,
  fps = 30,
}: {
  paused: boolean
  keepOffscreen?: boolean
  fps?: number
}) {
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
        timer = window.setInterval(() => invalidate(), 1000 / fps)
      }
    }
    const observer = keepOffscreen
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          sync()
        })
    observer?.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      document.removeEventListener('visibilitychange', sync)
      observer?.disconnect()
      window.clearInterval(timer)
    }
  }, [paused, fps, keepOffscreen, canvas, invalidate])
  return null
}
