'use client'

import { hasShortcutModifier } from '@/lib/keyboard'
import { ArrowLeft } from 'lucide-react'
import { preload } from 'react-dom'
import dynamic from 'next/dynamic'
import { Brand } from './brand'
import { useReaderReturn } from './use-reader-return'
import { Crossing, useTravel } from './world-travel'
import { useState, useEffect, useCallback, type Ref } from 'react'
import { projects } from '@/lib/projects'
import { loadSlide, warmLens } from './epam/slide-data'
import { SceneBoundary } from './scene-boundary'
import { StoryPrint } from './story-print'
import { ProjectMark } from './project-mark'
import { BarSteps, StoryEnd } from './story-end'

type OpenProject = (index: number, anchor?: `#${string}`) => void
export type StoryProps = {
  onSwitch: OpenProject
  reduced: boolean
  onReady: () => void
  onUnavailable: () => void
}
type World = {
  skin: string
  Story: React.ComponentType<StoryProps>
  warm: () => Promise<{ default: React.ComponentType<StoryProps> }>
  ready?: React.ComponentType<StoryProps>
}

// Next extracts route CSS from literal imports inside dynamic(). The second
// import starts the same chunk while the camera is still moving toward it.
const worlds: Record<string, World> = {
  marketdata: {
    skin: 'harbor-dialog',
    Story: dynamic(() => import('./harbor/story')),
    warm: () => import('./harbor/story'),
  },
  glite: {
    skin: 'glite-dialog',
    Story: dynamic(() => import('./glite/story')),
    warm: () => import('./glite/story'),
  },
  akts: {
    skin: 'market-dialog',
    Story: dynamic(() => import('./marketdata/story')),
    warm: () => import('./marketdata/story'),
  },
  yandex: {
    skin: 'yandex-dialog',
    Story: dynamic(() => import('./yandex/story')),
    warm: () => import('./yandex/story'),
  },
  sperasoft: {
    skin: 'spera-dialog',
    Story: dynamic(() => import('./sperasoft/story')),
    warm: () => import('./sperasoft/story'),
  },
  lumiprobe: {
    skin: 'lumiprobe-dialog',
    Story: dynamic(() => import('./lumiprobe/story')),
    warm: () => import('./lumiprobe/story'),
  },
  quantori: {
    skin: 'quantori-dialog',
    Story: dynamic(() => import('./quantori/story')),
    warm: () => import('./quantori/story'),
  },
  kontur: {
    skin: 'kontur-dialog',
    Story: dynamic(() => import('./kontur/story')),
    warm: () => import('./kontur/story'),
  },
  epam: {
    skin: 'epam-dialog',
    Story: dynamic(() => import('./epam/story')),
    warm: () => import('./epam/story'),
  },
}

async function loadWorld(world: World) {
  const entry = await world.warm()
  world.ready = entry.default
  return entry.default
}

// Keep the server-rendered story on direct visits. During travel we normally
// have the module in hand already, so mount it without suspending the dialog.
function Visit({
  world,
  index,
  ...props
}: StoryProps & { world: World; index: number }) {
  const [Story, setStory] = useState(() => world.ready)
  const [error, setError] = useState<Error | null>(null)
  useEffect(() => {
    if (Story) return
    let active = true
    loadWorld(world).then(
      (page) => {
        if (active) setStory(() => page)
      },
      (cause) => {
        if (active) setError(cause)
      },
    )
    return () => {
      active = false
    }
  }, [Story, world])
  if (error) throw error
  return Story ? <Story {...props} /> : <StoryPrint index={index} />
}

function warmCafe() {
  preload('/glite-room.glb', {
    as: 'fetch',
    crossOrigin: 'anonymous',
    fetchPriority: 'low',
  })
}

export function warmStory(index: number) {
  const { id } = projects[index]
  if (id === 'glite') warmCafe()
  const story = loadWorld(worlds[id])
  if (id === 'epam')
    void Promise.all([loadSlide(), story])
      .then(([meta]) => {
        const css = getComputedStyle(document.documentElement)
        const diameter = parseFloat(css.getPropertyValue('--e-aperture'))
        warmLens(meta, diameter, window.devicePixelRatio)
      })
      .catch(() => {})
  else void story.catch(() => {})
}

export function ProjectDialog({
  ref,
  index,
  prerendered,
  reduced,
  onClose,
  onSwitch,
}: {
  ref: Ref<HTMLDialogElement>
  index: number
  prerendered: boolean
  reduced: boolean
  onClose: () => void
  onSwitch: OpenProject
}) {
  const [focused, setFocused] = useState<number | null>(null)
  const opened = projects[index]
  const reader = useReaderReturn()
  if (opened.id === 'glite' && prerendered) warmCafe()
  const { Story, skin } = worlds[opened.id]
  const [loaded, markLoaded] = useState<number | null>(null)
  const [print, setPrint] = useState<number | null>(null)
  const onUnavailable = useCallback(() => {
    setPrint(index)
    markLoaded(index)
  }, [index])
  const travel = useTravel()
  const onReady = useCallback(() => {
    markLoaded(index)
  }, [index])
  useEffect(() => {
    if (loaded === index || print === index) travel.current.ready(index)
  }, [index, loaded, print, travel])
  const props = { onSwitch, reduced, onReady, onUnavailable }
  return (
    <dialog
      open
      className={`project-dialog ${skin}`}
      ref={ref}
      data-project={opened.slug}
      onScroll={(event) => {
        const dialog = event.currentTarget
        dialog.toggleAttribute('data-scrolled', dialog.scrollTop > 8)
      }}
      onCancel={(event) => {
        event.preventDefault()
        if (reader) window.history.back()
        else onClose()
      }}
      aria-labelledby="project-heading"
    >
      <div
        className="project-window-bar"
        data-loading={(loaded !== index && print !== index) || undefined}
      >
        <div className="project-returns">
          {reader && (
            <button
              className="reader-back"
              onClick={() => window.history.back()}
              aria-label={'Back to ' + reader}
            >
              <ArrowLeft size={18} aria-hidden="true" /> {reader}
            </button>
          )}
          <button
            className="brand lake-link"
            onClick={onClose}
            aria-label="buft.io, close project and return to lake"
          >
            {!reader && (
              <ArrowLeft className="back-arrow" size={18} aria-hidden="true" />
            )}
            <Brand />
          </button>
        </div>
        <span className="world-name">
          <span>
            <ProjectMark project={opened} />
            {opened.name}
          </span>
          <small>{opened.period}</small>
        </span>
        <nav className="dialog-nav project-tabs" aria-label="Projects">
          {projects.map((item, at) => (
            <button
              key={item.id}
              onClick={() => onSwitch(at)}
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
                ]).get(event.key)
                if (next === undefined) return
                event.preventDefault()
                event.stopPropagation()
                event.currentTarget
                  .parentElement!.querySelectorAll('button')
                  [next].focus({ preventScroll: true })
              }}
              className={index === at ? 'current' : ''}
              aria-label={item.name}
              aria-current={index === at ? 'page' : undefined}
            >
              <span className="nav-title">
                {item.name} · {item.period}
              </span>
              <ProjectMark project={item} />
              <i />
            </button>
          ))}
        </nav>
        <BarSteps index={index} onSwitch={onSwitch} />
      </div>
      {print === index ? (
        <StoryPrint
          index={index}
          retry={() => {
            setPrint(null)
            markLoaded(null)
          }}
        />
      ) : (
        <SceneBoundary
          key={index}
          onFailure={onReady}
          fallback={
            <StoryPrint index={index} retry={() => window.location.reload()} />
          }
        >
          {prerendered ? (
            <Story {...props} />
          ) : (
            <Visit world={worlds[opened.id]} index={index} {...props} />
          )}
        </SceneBoundary>
      )}
      <StoryEnd index={index} onSwitch={onSwitch} />
      <Crossing />
    </dialog>
  )
}
