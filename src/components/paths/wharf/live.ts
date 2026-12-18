import { moor } from '../boarding'
import { voyage } from './voyage'
import { WebGLRenderer } from 'three'
import { initialDesign, workshopKey } from '../../marketdata/design'
import { swatch } from '../weave'
import { buildHarbor, type Harbor } from './harbor'
import type { Tide } from './island'

// There's only one waterfront on screen. Keep its context warm for a
// crossing or Back, but let it go when the visitor stays to play.
let cached: WebGLRenderer | undefined
let timeout: number | undefined
function acquire() {
  if (cached) {
    const gl = cached
    cached = undefined
    clearTimeout(timeout)
    if (!gl.getContext().isContextLost()) return gl
    gl.dispose()
  }
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (context)
    return new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
}

function release(gl: WebGLRenderer) {
  gl.domElement.remove()
  if (cached || gl.getContext().isContextLost()) {
    gl.dispose()
    return
  }
  cached = gl
  timeout = window.setTimeout(() => {
    cached = undefined
    gl.dispose()
    gl.forceContextLoss()
  }, 20000)
}

export function animate(
  node: HTMLElement,
  tide: Omit<Tide, 'design'>,
  reduced: boolean,
) {
  const canvas = node.querySelector('.river-scene')!
  const page = node.closest('main')
  let gl: WebGLRenderer | undefined
  let building: ReturnType<typeof buildHarbor> | undefined
  let view: Harbor | undefined
  let frame = 0,
    clock = 0,
    last = 0,
    aim = 0,
    attention = 0,
    castOff = 0
  let visible = false,
    dirty = true,
    closed = false,
    failed = false

  function suspend() {
    cancelAnimationFrame(frame)
    frame = last = 0
  }
  function schedule() {
    if (
      closed ||
      failed ||
      !visible ||
      document.hidden ||
      page?.hasAttribute('data-crossing')
    ) {
      suspend()
      return
    }
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function resize() {
    dirty = true
    schedule()
  }
  function restore() {
    failed = false
    resize()
  }
  function fallback() {
    failed = true
    node.removeAttribute('data-live')
    suspend()
  }

  function paint(now: number) {
    frame = 0
    if (!gl) {
      gl = acquire()
      if (!gl) return
      gl.domElement.addEventListener('webglcontextlost', fallback)
      gl.domElement.addEventListener('webglcontextrestored', restore)
      canvas.append(gl.domElement)
      schedule()
      return
    }
    if (!view) {
      building ??= buildHarbor(gl, {
        ...tide,
        design: swatch() ?? initialDesign,
      })
      const step = building.next()
      if (step.done) {
        view = step.value
        building = undefined
      }
      schedule()
      return
    }
    if (dirty) {
      const { clientWidth: w, clientHeight: h } = node
      if (!w || !h) return
      view.size(w, h, window.devicePixelRatio)
      dirty = false
    }
    if (last && !reduced && now - last < 31.5) {
      schedule()
      return
    }
    const dt = last ? Math.min(0.083, (now - last) / 1000) : 0
    last = now
    clock += dt
    aim += (Math.sign(attention) - aim) * dt * 9
    castOff += ((attention === 2 ? 1 : 0) - castOff) * dt * 9
    view.draw(clock, aim, castOff)
    if (!node.hasAttribute('data-live')) node.dataset.live = ''
    if (!reduced) schedule()
  }

  const untie = moor(node, (link, swap, finish) => {
    if (!gl || !view || failed || closed || gl.getContext().isContextLost())
      return
    const screen = node
      .closest('dialog')
      ?.querySelector<HTMLElement>(':scope > .crossing')
    const rect = node.getBoundingClientRect()
    if (
      !screen ||
      !rect.width ||
      !rect.height ||
      rect.top >= innerHeight ||
      rect.bottom <= 0
    )
      return
    suspend()
    const renderer = gl
    const harbor = view
    gl = undefined
    view = undefined
    renderer.domElement.removeEventListener('webglcontextlost', fallback)
    renderer.domElement.removeEventListener('webglcontextrestored', restore)
    node.removeAttribute('data-live')
    const right = link.classList.contains('river-right')
    return voyage(
      renderer,
      harbor,
      clock,
      rect,
      screen,
      right,
      right && attention === 2,
      swap,
      finish,
      () => {
        release(renderer)
        if (!closed) resize()
      },
    )
  })

  function refresh(event: Event) {
    if (event instanceof StorageEvent && event.key && event.key !== workshopKey)
      return
    building = undefined
    view?.dispose()
    view = undefined
    resize()
  }
  function point(event: Event) {
    const el = event.target
    attention =
      el instanceof Element && el.matches('.river-ferry')
        ? 2
        : el instanceof Element && el.closest('.river-left')
          ? -1
          : el instanceof Element && el.closest('.river-right')
            ? 1
            : 0
  }
  function reset() {
    attention = 0
  }
  const visibility = new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.015
      schedule()
    },
    { threshold: 0.015 },
  )
  visibility.observe(node)
  const dimensions = new ResizeObserver(resize)
  dimensions.observe(node)
  const travel = new MutationObserver(schedule)
  if (page)
    travel.observe(page, {
      attributes: true,
      attributeFilter: ['data-crossing'],
    })
  document.addEventListener('visibilitychange', schedule)
  // The click target distinguishes the tug from its bank on touchscreens
  // where focus can change to the anchor before the click is delivered.
  node.addEventListener('click', point)
  node.addEventListener('pointerover', point)
  node.addEventListener('pointerout', reset)
  node.addEventListener('focusin', point)
  node.addEventListener('focusout', reset)
  const wool =
    tide.left === 'akts' || tide.right === 'akts' || tide.from === 'akts'
  if (wool) {
    window.addEventListener('buft:order', refresh)
    window.addEventListener('storage', refresh)
  }
  return () => {
    closed = true
    untie()
    suspend()
    visibility.disconnect()
    dimensions.disconnect()
    travel.disconnect()
    document.removeEventListener('visibilitychange', schedule)
    node.removeEventListener('click', point)
    node.removeEventListener('pointerover', point)
    node.removeEventListener('pointerout', reset)
    node.removeEventListener('focusin', point)
    node.removeEventListener('focusout', reset)
    window.removeEventListener('buft:order', refresh)
    window.removeEventListener('storage', refresh)
    node.removeAttribute('data-live')
    view?.dispose()
    if (gl) {
      gl.domElement.removeEventListener('webglcontextlost', fallback)
      gl.domElement.removeEventListener('webglcontextrestored', restore)
      release(gl)
    }
  }
}
