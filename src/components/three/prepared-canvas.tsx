'use client'

import { useThree } from '@react-three/fiber'
import { SceneCanvas as Canvas } from '@/components/three/scene-canvas'
import { Suspense, useLayoutEffect, useState, type ComponentProps } from 'react'
import { Object3D, type Camera, type Scene, type WebGLRenderer } from 'three'

// A slow phone links a dozen programs per room. Hand them to the driver a few
// at a time so the transition keeps painting between the slices.
function compileInSlices(
  gl: WebGLRenderer,
  scene: Scene,
  camera: Camera,
  active: () => boolean,
) {
  const queue: Object3D[] = []
  scene.traverse((object) => void queue.push(object))
  // Stand in for the scene so its lights are counted once, as in a render.
  const slice = new Object3D()
  slice.traverseVisible = () => {}
  let next = 0
  let budget = 6
  slice.traverse = (visit) => {
    const end = performance.now() + budget
    while (next < queue.length && performance.now() < end) visit(queue[next++])
  }
  const compiled: Promise<unknown>[] = []
  const finished = new Promise<void>((resolve) => {
    function step() {
      if (!active()) return resolve()
      try {
        compiled.push(gl.compileAsync(slice, camera, scene))
      } catch {
        return resolve()
      }
      if (next < queue.length) setTimeout(step)
      else void Promise.all(compiled).then(() => resolve())
    }
    step()
  })
  // Out of time: hand the driver the rest now rather than in the first frame.
  function rest() {
    if (next >= queue.length) return
    budget = Infinity
    try {
      gl.compile(slice, camera, scene)
    } catch {}
  }
  return { finished, rest }
}

// Give the browser a paint between assembling the models and compiling their
// materials. Keep the cover up until the scene has rendered a real frame.
function Prepare({ done }: { done: (ready: boolean) => void }) {
  const get = useThree((s) => s.get)
  useLayoutEffect(() => {
    let active = true
    let timer = 0
    let rest = () => {}
    function finish() {
      if (active) done(true)
    }
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        const { gl, scene, camera } = get()
        if (!gl.extensions.has('KHR_parallel_shader_compile')) return finish()
        // Textures ask the driver for this limit on their first upload.
        gl.capabilities.getMaxAnisotropy()
        const slices = compileInSlices(gl, scene, camera, () => active)
        rest = slices.rest
        slices.finished.then(finish, finish)
      })
    })
    const fallback = window.setTimeout(() => {
      rest()
      finish()
    }, 350)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      clearTimeout(timer)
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
