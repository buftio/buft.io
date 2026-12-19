'use client'

import { Maximize2, Minimize2 } from 'lucide-react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'

function disableSiblings(element: HTMLElement, boundary: HTMLElement) {
  const hidden: HTMLElement[] = []
  for (
    let child = element;
    child !== boundary && child.parentElement;
    child = child.parentElement
  ) {
    for (const sibling of child.parentElement.children) {
      if (
        sibling !== child &&
        sibling instanceof HTMLElement &&
        !sibling.inert
      ) {
        sibling.inert = true
        hidden.push(sibling)
      }
    }
  }
  return () => {
    for (const sibling of hidden) sibling.inert = false
  }
}

export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const [full, setFull] = useState(false)
  const top = useRef<number | null>(null)
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === target.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [target])
  useLayoutEffect(() => {
    const stage = target.current
    const dialog = stage?.closest('dialog')
    if (!stage || !dialog) return
    if (!full) {
      if (top.current === null) return
      dialog.scrollTo({ top: top.current })
      top.current = null
      stage
        .querySelector<HTMLButtonElement>('.full-toggle')
        ?.focus({ preventScroll: true })
      return
    }

    const restore = disableSiblings(stage, dialog)
    stage
      .querySelector<HTMLButtonElement>('.full-toggle')
      ?.focus({ preventScroll: true })
    const escape = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.fullscreenElement
      )
        return
      event.preventDefault()
      setFull(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      restore()
      window.removeEventListener('keydown', escape)
    }
  }, [full, target])
  const toggle = () => {
    if (full) {
      if (document.fullscreenElement) void document.exitFullscreen()
      else setFull(false)
      return
    }
    top.current = target.current?.closest('dialog')?.scrollTop ?? null
    if (!document.fullscreenEnabled) setFull(true)
    else void target.current?.requestFullscreen().catch(() => setFull(true))
  }
  return [full, toggle] as const
}

export function FullscreenButton({
  full,
  onClick,
  className,
}: {
  full: boolean
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={`full-toggle ${full ? 'is-done' : ''} ${className ?? ''}`}
      onClick={onClick}
      aria-label={full ? 'Exit full screen' : 'Full screen'}
      title={full ? 'Exit full screen' : 'Full screen'}
    >
      {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
    </button>
  )
}
