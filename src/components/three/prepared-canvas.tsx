'use client'

import { useThree } from '@react-three/fiber'
import { SceneCanvas as Canvas } from '@/components/three/scene-canvas'
import { Suspense, useLayoutEffect, useState, type ComponentProps } from 'react'

// Give the browser a paint between assembling the models and compiling their
// materials. Keep the cover up until the scene has rendered a real frame.
function Prepare({ done }: { done: (ready: boolean) => void }) {
  const get = useThree((s) => s.get)
  useLayoutEffect(() => {
    let active = true
    function finish() {
      if (active) done(true)
    }
    const frame = requestAnimationFrame(() => {
      const { gl, scene, camera } = get()
      if (!gl.extensions.has('KHR_parallel_shader_compile')) return finish()
      try {
        gl.compileAsync(scene, camera).then(finish, finish)
      } catch {
        finish()
      }
    })
    const fallback = window.setTimeout(finish, 350)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      clearTimeout(fallback)
    }
  }, [get, done])
  return null
}

export function PreparedCanvas({
  children,
  frameloop,
  ...props
}: ComponentProps<typeof Canvas>) {
  const [prepared, setPrepared] = useState(false)
  return (
    <Canvas {...props} frameloop={prepared ? frameloop : 'never'}>
      <Suspense fallback={null}>
        {children}
        {!prepared && <Prepare done={setPrepared} />}
      </Suspense>
    </Canvas>
  )
}
