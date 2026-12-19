import { useEffect, useRef, useState } from 'react'
import { Compass, X } from 'lucide-react'
import { hasShortcutModifier } from '@/lib/keyboard'
import { projects } from '@/lib/projects'
import { ProjectMark } from '../kit/project-mark'
import type { OpenProject } from './passage'

export function WorldIndex({
  index,
  onSwitch,
}: {
  index: number
  onSwitch: OpenProject
}) {
  const [focused, setFocused] = useState<number | null>(null)
  const [open, expand] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    nav.current
      ?.querySelector<HTMLButtonElement>('.current')
      ?.focus({ preventScroll: true })
    const dismiss = (event: Event) => {
      const target = event.target as Node
      if (!nav.current?.contains(target) && !trigger.current?.contains(target))
        expand(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      trigger.current?.focus({ preventScroll: true })
      expand(false)
    }
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss, true)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss, true)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="world-compass"
        aria-label="Projects"
        aria-expanded={open}
        aria-controls="world-index"
        onClick={() => expand(!open)}
      >
        {open ? <X size={21} /> : <Compass size={23} strokeWidth={1.55} />}
      </button>
      <nav
        ref={nav}
        className="dialog-nav project-tabs"
        aria-label="Projects"
        id="world-index"
        data-expanded={open || undefined}
      >
        {projects.map((item, at) => (
          <button
            key={item.id}
            data-trip={item.id}
            onClick={() => {
              if (open) {
                trigger.current?.focus({ preventScroll: true })
                expand(false)
              }
              onSwitch(at)
            }}
            tabIndex={(focused ?? index) === at ? 0 : -1}
            onFocus={() => setFocused(at)}
            onBlur={() => setFocused(null)}
            onKeyDown={(event) => {
              if (hasShortcutModifier(event)) return
              const count = projects.length
              const next = new Map([
                ['Home', 0],
                ['End', count - 1],
                ['ArrowRight', (at + 1) % count],
                ['ArrowLeft', (at + count - 1) % count],
                ['ArrowDown', open ? (at + 3) % count : undefined],
                ['ArrowUp', open ? (at + count - 3) % count : undefined],
              ]).get(event.key)
              if (next === undefined) return
              event.preventDefault()
              event.stopPropagation()
              nav.current
                ?.querySelectorAll('button')
                [next].focus({ preventScroll: true })
            }}
            className={index === at ? 'current' : ''}
            aria-label={item.name}
            aria-current={index === at ? 'page' : undefined}
          >
            <span className="nav-title">
              {item.name}
              <span> · {item.period}</span>
            </span>
            <ProjectMark project={item} />
            <i />
          </button>
        ))}
      </nav>
    </>
  )
}
