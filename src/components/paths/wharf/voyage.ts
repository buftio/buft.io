import type { WebGLRenderer } from 'three'
import { coverMs, openingMs, type Voyage } from '../boarding'
import type { Harbor } from './harbor'
import { ease } from './unfold'

const doorstepMs = 320

export function voyage(
  gl: WebGLRenderer,
  harbor: Harbor,
  time: number,
  rect: DOMRect,
  screen: HTMLElement,
  starboard: boolean,
  tug: boolean,
  swap: () => void,
  finish: () => void,
  release: () => void,
): Voyage {
  const canvas = gl.domElement
  const w = innerWidth,
    h = innerHeight
  const travel = harbor.enter(rect, w, h, starboard, tug)
  screen.append(canvas)
  let swapped = false,
    stopped = false
  let reveal: (() => void) | undefined
  let frame = 0,
    entry = -1,
    progress = 0
  const start = performance.now()
  function paint(now: number) {
    if (stopped) return
    const elapsed = Math.max(0, now - start)
    const cover = ease(elapsed / coverMs)
    const dock = Math.min(1, elapsed / 402)
    const top = Math.max(0, rect.top) * (1 - cover)
    const bottom = Math.max(0, h - rect.bottom) * (1 - cover)
    canvas.style.clipPath =
      cover === 1 ? '' : 'inset(' + top + 'px 0 ' + bottom + 'px)'
    if (entry < 0 && reveal && elapsed >= doorstepMs) {
      entry = now
      reveal()
    }
    const open = entry < 0 ? 0 : Math.min(1, (now - entry) / openingMs)
    progress = open
    travel(time + elapsed / 1000, dock, cover, open)
    if (!swapped && cover === 1) {
      swapped = true
      swap()
    }
    if (open === 1) finish()
    else if (!stopped) frame = requestAnimationFrame(paint)
  }
  paint(start)
  function lost() {
    if (!swapped) {
      swapped = true
      swap()
    }
    finish()
  }
  canvas.addEventListener('webglcontextlost', lost)
  return {
    get progress() {
      return progress
    },
    ready(show) {
      reveal = show
    },
    stop() {
      stopped = true
      cancelAnimationFrame(frame)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.style.clipPath = ''
      harbor.dispose()
      release()
    },
  }
}
