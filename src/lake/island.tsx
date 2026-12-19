import { addAfterEffect, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Group } from 'three'
import type { LakeSky } from './sunset'

// On a skipped opening there is no breach to hide a late island. Keep
// one frame of the empty lake over it while the seated pose fades in.
function dissolve(canvas: HTMLCanvasElement) {
  const water = document.createElement('canvas')
  water.width = canvas.width
  water.height = canvas.height
  const context = water.getContext('2d')
  if (!context) return
  context.drawImage(canvas, 0, 0)
  water.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.after(water)
  const fade = water.animate({ opacity: [1, 0] }, 220)
  fade.onfinish = () => water.remove()
  return water
}

export function Island({
  sky,
  children,
}: {
  sky: LakeSky
  children: ReactNode
}) {
  const group = useRef<Group>(null)
  const get = useThree((state) => state.get)
  useLayoutEffect(() => {
    const island = group.current!
    if (!sky.dawn.value) return
    const { gl, camera, scene, invalidate } = get()
    island.visible = false
    let active = true
    let water: HTMLCanvasElement | undefined
    let detach: (() => void) | undefined
    const show = () => {
      island.visible = true
      invalidate()
    }
    // Let the mount finish before linking the island programs.
    const frame = requestAnimationFrame(() => {
      void gl.compileAsync(island, camera, scene).then(() => {
        if (!active) return
        if (sky.arrival.value < 1) return show()
        // Copy before WebGL discards the drawing buffer.
        detach = addAfterEffect(() => {
          detach?.()
          water = dissolve(gl.domElement)
          show()
        })
        // A still lake needs a frame for the water and one for the island.
        invalidate(2)
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      active = false
      detach?.()
      water?.remove()
    }
  }, [get, sky])
  return <group ref={group}>{children}</group>
}
