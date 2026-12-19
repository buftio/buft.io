'use client'

import { Canvas, useThree } from '@react-three/fiber'
import {
  useLayoutEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import type { Vector4 } from 'three'
import { attachFilm, type Film } from './film'
import { release } from './release'
import { sitUnderBar } from './under-bar'

type Options = { film?: Film; sun?: Vector4 }

function Lifetime({ children, film, sun }: { children: ReactNode } & Options) {
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
    // Each first extension query waits for the GPU to drain. Ask now, while
    // the new context has nothing queued, not after the room has uploaded.
    renderer.extensions.has('KHR_parallel_shader_compile')
    renderer.capabilities.getMaxAnisotropy()
    // Restoring a WebGL context clears the last frame of an idle scene.
    const canvas = renderer.domElement
    const redraw = () => invalidate()
    canvas.addEventListener('webglcontextrestored', redraw)
    return () => {
      canvas.removeEventListener('webglcontextrestored', redraw)
      release(scene, renderer)
    }
  }, [scene, renderer, invalidate])
  useLayoutEffect(() => sitUnderBar(renderer.domElement), [renderer])
  useLayoutEffect(() => {
    if (film) return attachFilm(scene, renderer, film, sun)
  }, [scene, renderer, film, sun])
  return children
}

// Context startup can consume a whole frame. Let the transition paint before
// asking Fiber to assemble the scene on the same thread.
function Assemble({ children }: { children: ReactNode }) {
  const [waiting, wait] = useState(
    () => !document.hidden && !!document.querySelector('main[data-crossing]'),
  )
  useLayoutEffect(() => {
    if (!waiting) return
    const frame = requestAnimationFrame(() => wait(false))
    return () => cancelAnimationFrame(frame)
  }, [waiting])
  return waiting ? null : children
}

// Offset sizes ignore the CSS zoom of a crossing. A zero debounce answers the
// first measurement at once; Fiber's default holds it back 50 ms.
const fitted = { offsetSize: true, scroll: false, debounce: 0 }

export function SceneCanvas({
  children,
  film,
  sun,
  gl,
  frameloop = 'demand',
  dpr = [1, 1.5],
  resize = fitted,
  ...props
}: ComponentProps<typeof Canvas> & Options) {
  // The finishing pass antialiases the view in its own target.
  return (
    <Canvas
      {...props}
      frameloop={frameloop}
      dpr={dpr}
      resize={resize}
      gl={film ? { ...gl, antialias: false } : gl}
    >
      <Lifetime film={film} sun={sun}>
        <Assemble>{children}</Assemble>
      </Lifetime>
    </Canvas>
  )
}
