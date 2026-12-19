import Link from 'next/link'
import { House, Mouse } from 'lucide-react'
import { useRef, type PointerEvent } from 'react'
import { projects } from '@/lib/projects'
import { ProjectMark } from '../kit/project-mark'
import { projectPath, enhance } from '../kit/project-link'

type Props = {
  visited: string[]
  active: number
  preview: number | null
  onPreview: (index: number | null) => void
  navigate: (index: number) => void
  open: (index: number) => void
}

export function ProjectTrail({
  visited,
  active,
  preview,
  onPreview,
  navigate,
  open,
}: Props) {
  const gesture = useRef<{
    pointer: number
    start: number
    index: number
    dragging: boolean
  } | null>(null)
  const blockClick = useRef(false)

  const scrub = (event: PointerEvent<HTMLElement>) => {
    const drag = gesture.current
    if (!drag || drag.pointer !== event.pointerId) return
    const nav = event.currentTarget
    if (!drag.dragging) {
      if (Math.abs(event.clientX - drag.start) < 8) return
      drag.dragging = true
      nav.setPointerCapture(event.pointerId)
      nav.dataset.scrubbing = ''
      blockClick.current = true
      onPreview(null)
    }
    const { left, width } = nav.getBoundingClientRect()
    const slot = Math.floor(
      ((event.clientX - left) / width) * (projects.length + 1),
    )
    const index = Math.max(-1, Math.min(projects.length - 1, slot - 1))
    if (drag.index === index) return
    drag.index = index
    navigate(index)
  }
  const release = (event: PointerEvent<HTMLElement>) => {
    if (gesture.current?.pointer !== event.pointerId) return
    delete event.currentTarget.dataset.scrubbing
    gesture.current = null
  }
  const marker = (index: number) => ({
    className: [
      active === index && 'current',
      preview === index && 'is-preview',
    ]
      .filter(Boolean)
      .join(' '),
    'aria-current': active === index ? ('step' as const) : undefined,
    draggable: false,
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && !gesture.current?.dragging)
        onPreview(index)
    },
    onFocus: (event: React.FocusEvent) => {
      if (event.target.matches(':focus-visible')) onPreview(index)
    },
    onBlur: () => onPreview(null),
  })
  return (
    <>
      <div className="scroll-note" aria-hidden="true">
        <span />
        <Mouse size={21} strokeWidth={1.4} />
        <span />
      </div>
      <nav
        className="project-nav project-tabs"
        aria-label="Projects"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          blockClick.current = false
          gesture.current = {
            pointer: event.pointerId,
            start: event.clientX,
            index: active,
            dragging: false,
          }
        }}
        onPointerMove={scrub}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={(event) => {
          if (event.currentTarget === event.target) release(event)
        }}
        onPointerLeave={() => onPreview(null)}
        onClickCapture={(event) => {
          if (blockClick.current && event.detail) {
            event.preventDefault()
            event.stopPropagation()
          }
          blockClick.current = false
        }}
      >
        <Link
          href="/"
          prefetch={false}
          onClick={enhance(() => navigate(-1))}
          aria-label="Home"
          {...marker(-1)}
        >
          <span className="nav-title">Home</span>
          <House
            className="project-mark home-mark"
            size={19}
            strokeWidth={1.6}
          />
          <i />
        </Link>
        {projects.map((item, index) => (
          <a
            key={item.id}
            href={projectPath(index)}
            onClick={enhance(() =>
              active === index ? open(index) : navigate(index),
            )}
            aria-label={item.name}
            data-visited={visited.includes(item.id) || undefined}
            {...marker(index)}
          >
            <span className="nav-title">{item.name}</span>
            <ProjectMark project={item} />
            <i />
          </a>
        ))}
      </nav>
    </>
  )
}
