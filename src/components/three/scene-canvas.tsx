'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { useLayoutEffect, type ComponentProps, type ReactNode } from 'react'
import { release } from './release'

function Lifetime({ children }: { children: ReactNode }) {
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)
  useLayoutEffect(() => () => release(scene, renderer), [scene, renderer])
  return children
}

export function SceneCanvas({
  children,
  ...props
}: ComponentProps<typeof Canvas>) {
  return (
    <Canvas {...props}>
      <Lifetime>{children}</Lifetime>
    </Canvas>
  )
}
