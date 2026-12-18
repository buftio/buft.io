import { useFrame, useThree, type GLProps } from '@react-three/fiber'
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { WebGLRenderer, type WebGLRendererParameters } from 'three'

// Fiber runs frame callbacks before gl.render. Wait until the following paint
// opportunity so first-use shader compilation cannot consume the camera move.
export function useFirstFrame(onReady: () => void) {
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
}

// A whole scrolling diorama can be several screens tall. Keep small canvases
// sharp and limit large ones to roughly two 1440 × 900 screens at 1.5x.
export function dioramaDpr(width: number, height: number, maxSize: number) {
  const pixels = Math.max(1, width * height)
  return Math.min(
    window.devicePixelRatio,
    1.5,
    maxSize / Math.max(1, width, height),
    Math.max(1, Math.sqrt(5_800_000 / pixels)),
  )
}

// Fiber measures the container after the canvas mounts. Supply the initial
// ratio before it allocates a multi-screen drawing buffer at the wrong size.
export function useDioramaResolution() {
  const [dpr, setDpr] = useState(1)
  const measured = useRef<[number, number] | null>(null)
  const measure = useCallback((canvas: HTMLCanvasElement | null) => {
    const box = canvas?.parentElement
    if (measured.current || !box?.clientWidth || !box.clientHeight) return
    measured.current = [box.clientWidth, box.clientHeight]
    setDpr(dioramaDpr(...measured.current, 8192))
  }, [])
  const gl = useMemo<GLProps>(
    () => (options) => {
      const renderer = new WebGLRenderer(options as WebGLRendererParameters)
      if (measured.current)
        renderer.setDrawingBufferSize(...measured.current, dpr)
      return renderer
    },
    [dpr],
  )
  return { gl, measure, dpr, setDpr }
}

// The Canvas prop is reapplied on each render, including every match update.
export function DioramaResolution({ set }: { set: (dpr: number) => void }) {
  const { width, height } = useThree((s) => s.size)
  const limit = useThree((s) => s.gl.capabilities.maxTextureSize)
  useLayoutEffect(() => {
    set(dioramaDpr(width, height, limit))
  }, [width, height, limit, set])
  return null
}
