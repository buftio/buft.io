import { useThree } from '@react-three/fiber'
import { useEffect, type RefObject } from 'react'
import { useTravelView, type TravelView } from '../travel-view'

type Props = { paused: boolean; fps?: number } & (
  | { sync?: 'timer'; minVisible?: number }
  // A game clock advanced by these frames loses the time it does not draw,
  // so the display pace keeps going while the canvas is scrolled away.
  | { sync: 'display' }
)

export function Frames(props: Props) {
  const { paused, fps = 30 } = props
  const display = props.sync === 'display'
  const minVisible = props.sync === 'display' ? 0 : (props.minVisible ?? 0)
  const travel = useTravelView()
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    invalidate()
    if (paused) return
    if (!display)
      return onScreenTimer(canvas, travel, invalidate, fps, minVisible)
    const clock = displayClock(invalidate, () => true, fps)
    clock.start()
    return clock.stop
  }, [paused, display, fps, canvas, invalidate, travel, minVisible])
  return null
}

function onScreenTimer(
  canvas: HTMLCanvasElement,
  travel: RefObject<TravelView>,
  invalidate: () => void,
  fps: number,
  minVisible: number,
) {
  let visible = false
  let timer: number | undefined
  function sync() {
    if (!visible || document.hidden) {
      window.clearInterval(timer)
      timer = undefined
    } else if (timer === undefined) {
      invalidate()
      // Moving cameras request their own frames. CSS can zoom the other
      // scenes using the last draw while the light passes over them.
      timer = window.setInterval(() => {
        if (!travel.current.depth) invalidate()
      }, 1000 / fps)
    }
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= minVisible
      sync()
    },
    { threshold: minVisible },
  )
  observer.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  sync()
  return () => {
    document.removeEventListener('visibilitychange', sync)
    observer.disconnect()
    window.clearInterval(timer)
  }
}

export function displayClock(
  invalidate: () => void,
  running: () => boolean,
  fps = 60,
) {
  const gap = 1000 / fps
  let due = 0
  let frame = 0
  const tick = (now: number) => {
    frame = 0
    if (!running()) return
    if (now >= due - 2) {
      due = Math.max(due + gap, now + gap - 4)
      invalidate()
    }
    frame = requestAnimationFrame(tick)
  }
  return {
    start() {
      if (!frame) frame = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}
