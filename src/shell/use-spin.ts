import { useEffect, useRef } from 'react'
import { projects } from '@/lib/projects'

const stride = () => Math.min(340, Math.max(180, window.innerWidth * 0.58))
const clamp = (n: number) => Math.max(-1, Math.min(projects.length - 1, n))
type Drag = {
  id: number
  x: number
  y: number
  stride: number
  from: number
  position: number
  time: number
  speed: number
  spinning: boolean
}

export function useSpin(navigate: (index: number) => void, enabled: boolean) {
  const drag = useRef<Drag | null>(null)
  useEffect(
    () => () => {
      drag.current = null
      document.documentElement.classList.remove('is-spinning')
    },
    [enabled],
  )
  const release = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    drag.current = null
    if (!current.spinning) return
    if (event.type !== 'pointerup' || event.timeStamp - current.time > 90)
      current.speed = 0
    const distance = current.position - current.from
    const momentum =
      Math.abs(distance * current.stride) < 28
        ? 0
        : Math.max(-0.57, Math.min(0.57, current.speed * 0.15))
    const destination = Math.round(clamp(current.position + momentum))
    const origin = Math.round(current.from)
    // A phone swipe advances one stop. The project strip can cross the whole lake.
    navigate(
      event.pointerType === 'touch'
        ? Math.max(origin - 1, Math.min(origin + 1, destination))
        : destination,
    )
    document.documentElement.classList.remove('is-spinning')
  }
  return {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      if (
        !enabled ||
        !event.isPrimary ||
        event.button !== 0 ||
        drag.current?.spinning
      )
        return
      const from = clamp(window.scrollY / window.innerHeight - 1)
      drag.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        stride: stride(),
        from,
        position: from,
        time: event.timeStamp,
        speed: 0,
        spinning: false,
      }
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      const current = drag.current
      if (!current || current.id !== event.pointerId) return
      if (!current.spinning && !(event.buttons & 1)) {
        drag.current = null
        return
      }
      const dx = event.clientX - current.x
      if (!current.spinning) {
        const dy = Math.abs(event.clientY - current.y)
        if (dy >= 8 && dy > Math.abs(dx)) {
          drag.current = null
          return
        }
        if (Math.abs(dx) < 8) return
        current.spinning = true
        event.currentTarget.setPointerCapture(event.pointerId)
        document.documentElement.classList.add('is-spinning')
      }
      const travel = -dx / current.stride
      const position = clamp(
        current.from +
          (event.pointerType === 'touch'
            ? Math.max(-1, Math.min(1, travel))
            : travel),
      )
      const dt = Math.max(1, event.timeStamp - current.time) / 1000
      current.speed =
        current.speed * 0.6 + ((position - current.position) / dt) * 0.4
      current.position = position
      current.time = event.timeStamp
      window.scrollTo({
        top: (position + 1) * window.innerHeight,
        behavior: 'instant',
      })
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture(event: React.PointerEvent<HTMLElement>) {
      // Touch starts with implicit capture on the canvas. Its release bubbles
      // when the figure takes over and must not end the new drag.
      if (event.target === event.currentTarget) release(event)
    },
  }
}
