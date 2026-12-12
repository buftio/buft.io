import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

export function AmbientFrames({
  paused,
  keepOffscreen = false,
}: {
  paused: boolean
  keepOffscreen?: boolean
}) {
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    invalidate()
    if (paused) return
    let visible = true
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    observer.observe(canvas)
    const timer = window.setInterval(() => {
      if (!document.hidden && (visible || keepOffscreen)) invalidate()
    }, 1000 / 30)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [paused, keepOffscreen, canvas, invalidate])
  return null
}
