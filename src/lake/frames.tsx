'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type RefObject } from 'react'

export function GardenFrames({
  visible,
  moving,
  reduced,
  behind,
  lowerDpr,
}: {
  visible: boolean
  moving: RefObject<boolean>
  reduced: boolean
  behind: boolean
  lowerDpr: (dpr: number) => void
}) {
  const invalidate = useThree((state) => state.invalidate)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sample = useRef({ frames: 0, seconds: 0, running: false })

  useEffect(() => {
    if (!visible || behind) return
    const wake = () => invalidate()
    wake()
    window.addEventListener('scroll', wake, { passive: true })
    if (!reduced)
      window.addEventListener('pointermove', wake, { passive: true })
    return () => {
      window.removeEventListener('scroll', wake)
      window.removeEventListener('pointermove', wake)
      clearTimeout(timer.current)
    }
  }, [behind, invalidate, reduced, visible])

  useFrame(({ viewport }, delta) => {
    if (!visible || behind) return
    clearTimeout(timer.current)
    const speed = sample.current
    if (moving.current && !reduced) {
      if (speed.running) {
        speed.frames++
        speed.seconds += Math.min(delta, 0.05)
        if (speed.frames === 9) {
          if (speed.seconds / speed.frames > 0.022 && viewport.dpr > 1)
            lowerDpr(Math.max(1, viewport.dpr - 0.25))
          speed.frames = 0
          speed.seconds = 0
        }
      }
      speed.running = true
      invalidate()
    } else {
      speed.running = false
      if (!reduced) timer.current = setTimeout(invalidate, 1000 / 30 - 8)
    }
  })
  return null
}
