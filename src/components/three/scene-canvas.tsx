'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { useLayoutEffect, type ComponentProps, type ReactNode } from 'react'
import type { Vector4 } from 'three'
import { attachFilm, type Film } from './film'
import { release } from './release'

type Options = { film?: Film; sun?: Vector4 }

function Lifetime({ children, film, sun }: { children: ReactNode } & Options) {
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    // Restoring a WebGL context clears the last frame of an idle scene.
    const canvas = renderer.domElement
    const redraw = () => invalidate()
    canvas.addEventListener('webglcontextrestored', redraw)
    return () => {
      canvas.removeEventListener('webglcontextrestored', redraw)
      release(scene, renderer)
    }
  }, [scene, renderer, invalidate])
  useLayoutEffect(() => {
    if (film) return attachFilm(scene, renderer, film, sun)
  }, [scene, renderer, film, sun])
  return children
}

export function SceneCanvas({
  children,
  film,
  sun,
  ...props
}: ComponentProps<typeof Canvas> & Options) {
  return (
    <Canvas {...props}>
      <Lifetime film={film} sun={sun}>
        {children}
      </Lifetime>
    </Canvas>
  )
}
