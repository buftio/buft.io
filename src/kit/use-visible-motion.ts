'use client'

import { useEffect, type RefObject } from 'react'

// Pair with animation-play-state: var(--motion-state, paused).
export function useVisibleMotion(
  ref: RefObject<HTMLElement | SVGElement | null>,
  enabled = true,
) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const set = (running: boolean) =>
      element.style.setProperty(
        '--motion-state',
        running ? 'running' : 'paused',
      )
    if (!enabled) {
      set(false)
      return () => {
        element.style.removeProperty('--motion-state')
      }
    }
    let visible = false
    const sync = () => set(visible && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      element.style.removeProperty('--motion-state')
    }
  }, [ref, enabled])
}
