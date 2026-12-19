import { WebGLRenderer } from 'three'

// The water and the travelling props can take turns using the same context.
// Keep one free for quick trips, then return the memory to the device.
let cached: WebGLRenderer | undefined
let timeout: number | undefined
export function acquire() {
  if (cached) {
    const gl = cached
    cached = undefined
    clearTimeout(timeout)
    if (!gl.getContext().isContextLost()) return gl
    gl.dispose()
  }
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
    })
    if (!context) return undefined
    const gl = new WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    })
    gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
    return gl
  } catch {
    // A device at its WebGL limit can still follow the link.
    return undefined
  }
}

// Allocate at the default thumbnail size. The waterfront can use this same
// context if it comes into view before a link is followed.
export function warmRenderer() {
  if (cached && !cached.getContext().isContextLost()) return cached
  const gl = acquire()
  if (gl) release(gl)
  return gl
}

export function release(gl: WebGLRenderer) {
  gl.domElement.remove()
  if (gl.getContext().isContextLost()) {
    gl.dispose()
    return
  }
  if (cached) {
    drop(gl)
    return
  }
  cached = gl
  timeout = window.setTimeout(() => {
    cached = undefined
    drop(gl)
  }, 20000)
}

// A spare freed on purpose loses its context too; that loss is not news
// for the renderer still parked here.
const dropped = new WeakSet<EventTarget>()
export const wasDropped = (canvas: EventTarget | null) =>
  !!canvas && dropped.has(canvas)

function drop(gl: WebGLRenderer) {
  dropped.add(gl.domElement)
  gl.dispose()
  gl.forceContextLoss()
}
