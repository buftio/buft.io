import { ease } from '../../components/paths/joints.ts'

export const lakeZoom = 1.42
export const lakeClear = 0.57

export type LandingMarker = {
  getBoundingClientRect(): DOMRect
  style?: CSSStyleDeclaration
}

export function openingHeight(aspect: number) {
  return 1.32 + 0.74 * Math.max(1, 1 / aspect)
}

export function ascent(open: number) {
  return ease((open - 0.055) / 0.64)
}

export function bottleFill(open: number) {
  return ease((open - 0.43) / 0.18)
}

export function prepareInLake(delay: number, ready: () => void) {
  let idle = 0
  const timer = window.setTimeout(() => {
    if (typeof requestIdleCallback === 'function')
      idle = requestIdleCallback(ready)
    else ready()
  }, delay)
  return () => {
    clearTimeout(timer)
    if (idle) cancelIdleCallback(idle)
  }
}

export function launch(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>(
    '.garden-canvas.is-live canvas',
  )
  const home = canvas?.parentElement
  if (!canvas || !home) return
  // While the new WebGL context starts, the camera in the lake keeps
  // moving. Give it its own clock so the new scene can already face home.
  const start = performance.now()
  const push = canvas.animate(
    [{ transform: 'scale(1)' }, { transform: `scale(${lakeZoom})` }],
    { duration: 542, easing: 'cubic-bezier(.43,0,.49,1)', fill: 'both' },
  )
  root.dataset.launch = ''
  let startTime: number | undefined
  let target: LandingMarker | null = null
  return {
    revealAt: start + 380,
    descent: 524,
    open: 0,
    face: 0,
    approach: 0,
    zoom: 1,
    rise: 0,
    time: 0,
    beacon: null as { x: number; y: number } | null,
    get target() {
      return target
    },
    track(marker: LandingMarker | null) {
      target = marker
    },
    advance(lake: number, aspect: number) {
      const elapsed = performance.now() - start
      startTime ??= lake - elapsed * 0.001
      this.time = startTime + elapsed * 0.001
      this.approach = ease(elapsed / 462)
      this.rise = openingHeight(aspect) * ascent(this.open)
      this.zoom =
        1 +
        0.195 * this.approach +
        0.134 * ease(elapsed / 1080) +
        0.83 * this.open ** 2
    },
    reveal() {
      const screen = root.querySelector('.project-dialog > .crossing')
      if (screen) screen.append(canvas)
    },
    stop() {
      if (canvas.parentElement !== home) home.append(canvas)
      push.cancel()
      delete root.dataset.launch
    },
  }
}

export type Launch = NonNullable<ReturnType<typeof launch>>
