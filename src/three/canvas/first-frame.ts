import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'

// Fiber runs frame callbacks before gl.render. Wait until the following paint
// opportunity so first-use shader compilation cannot consume the camera move.
export function FirstFrame({ onReady }: { onReady: () => void }) {
  const requested = useRef<number | null>(null)
  useLayoutEffect(
    () => () => {
      if (requested.current !== null) cancelAnimationFrame(requested.current)
      requested.current = null
    },
    [onReady],
  )
  useFrame(({ size }) => {
    if (requested.current === null && size.width && size.height)
      requested.current = requestAnimationFrame(onReady)
  })
  return null
}
