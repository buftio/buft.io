'use client'

import { prepareFlight } from './flight/director'
import { placeReader } from './journey'
import { River } from './river/river'
import { WorldIndex } from './world-index'
import { ArrowLeft } from 'lucide-react'
import { preload } from 'react-dom'
import dynamic from 'next/dynamic'
import { Brand } from '../shell/brand'
import { useReaderReturn } from '../kit/use-reader-return'
import { Crossing } from './crossing'
import { useTravel } from './world-travel'
import {
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  type Ref,
} from 'react'
import { projects, type ProjectId } from '@/lib/projects'
import { cafeModel } from '@/lib/models'
import { loadSlide, warmLens } from '../worlds/epam/slide-data'
import { SceneBoundary } from '../kit/scene-boundary'
import { StoryPrint } from './story-print'
import { ProjectMark } from '../kit/project-mark'
import { StoryEnd } from '../shell/story-end'

import { PassageContext, type OpenProject } from './passage'
import { prebuild } from './prebuild'
import { watchBar } from '../three/canvas/under-bar'

export type StoryProps = {
  onSwitch: OpenProject
  reduced: boolean
  onReady: () => void
  onPreview?: () => void
  onUnavailable: () => void
}
type World = {
  skin: string
  Story: React.ComponentType<StoryProps>
  warm: () => Promise<{ default: React.ComponentType<StoryProps> }>
  ready?: React.ComponentType<StoryProps>
  pending?: ReturnType<World['warm']>
}

// Next extracts route CSS from literal imports inside dynamic(). The second
// import starts the same chunk while the camera is still moving toward it.
const worlds: Record<ProjectId, World> = {
  marketdata: {
    skin: 'harbor-dialog',
    Story: dynamic(() => import('../worlds/marketdata/story')),
    warm: () => import('../worlds/marketdata/story'),
  },
  glite: {
    skin: 'glite-dialog',
    Story: dynamic(() => import('../worlds/glite/story')),
    warm: () => import('../worlds/glite/story'),
  },
  akts: {
    skin: 'akts-dialog',
    Story: dynamic(() => import('../worlds/akts/story')),
    warm: () => import('../worlds/akts/story'),
  },
  yandex: {
    skin: 'yandex-dialog',
    Story: dynamic(() => import('../worlds/yandex/story')),
    warm: () => import('../worlds/yandex/story'),
  },
  sperasoft: {
    skin: 'spera-dialog',
    Story: dynamic(() => import('../worlds/sperasoft/story')),
    warm: () => import('../worlds/sperasoft/story'),
  },
  lumiprobe: {
    skin: 'lumiprobe-dialog',
    Story: dynamic(() => import('../worlds/lumiprobe/story')),
    warm: () => import('../worlds/lumiprobe/story'),
  },
  quantori: {
    skin: 'quantori-dialog',
    Story: dynamic(() => import('../worlds/quantori/story')),
    warm: () => import('../worlds/quantori/story'),
  },
  kontur: {
    skin: 'kontur-dialog',
    Story: dynamic(() => import('../worlds/kontur/story')),
    warm: () => import('../worlds/kontur/story'),
  },
  epam: {
    skin: 'epam-dialog',
    Story: dynamic(() => import('../worlds/epam/story')),
    warm: () => import('../worlds/epam/story'),
  },
}

async function loadWorld(world: World) {
  if (world.ready) return world.ready
  try {
    const entry = await (world.pending ??= world.warm())
    world.ready = entry.default
    return entry.default
  } finally {
    world.pending = undefined
  }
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

// The first child moves the dialog into the top layer before React measures
// the room inside it, so the room is styled once, and marks a scrolled page.
function openTop(mark: HTMLElement | null) {
  const dialog = mark?.parentElement
  if (!mark || !(dialog instanceof HTMLDialogElement)) return
  if (!dialog.matches(':modal')) {
    dialog.close()
    dialog.showModal()
  }
  const observer = new IntersectionObserver(
    (entries) =>
      dialog.toggleAttribute('data-scrolled', !entries.at(-1)?.isIntersecting),
    { root: dialog },
  )
  observer.observe(mark)
  const bar = dialog.querySelector<HTMLElement>(':scope > .project-window-bar')
  const unwatch = bar ? watchBar(dialog, bar) : undefined
  return () => {
    observer.disconnect()
    unwatch?.()
  }
}

function warmCafe() {
  preload(cafeModel, {
    as: 'fetch',
    crossOrigin: 'anonymous',
    fetchPriority: 'low',
  })
}

export function warmStory(index: number, tentative = false) {
  const { id } = projects[index]
  if (worlds[id].pending && (id !== 'epam' || tentative)) return
  if (id === 'glite') warmCafe()
  const story = loadWorld(worlds[id])
  prebuild(id, story)
  if (id === 'epam')
    void Promise.all([loadSlide(), story])
      .then(([meta]) => {
        const css = getComputedStyle(document.documentElement)
        const diameter = parseFloat(css.getPropertyValue('--e-aperture'))
        warmLens(meta, diameter, window.devicePixelRatio, tentative)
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
  useLayoutEffect(() => {
    if (loaded !== index && print !== index) return
    const page =
      travel.current.root?.querySelector<HTMLElement>('.project-dialog')
    if (page) placeReader(page)
    travel.current.ready(index)
  }, [index, loaded, print, travel])
  useEffect(() => {
    if (reduced || print === index || opened.id === 'glite') return
    if (loaded === index) return prepareFlight(travel.current.root)
  }, [reduced, print, index, opened.id, loaded, travel])
  const onPreview = useCallback(
    () => travel.current.ready(index, true),
    [travel, index],
  )
  const props = { onSwitch, reduced, onReady, onPreview, onUnavailable }
  return (
    <dialog
      open
      className={`project-dialog ${skin}`}
      ref={ref}
      data-project={opened.slug}
      onCancel={(event) => {
        event.preventDefault()
        if (reader) window.history.back()
        else onClose()
      }}
      aria-labelledby="project-heading"
    >
      <i
        ref={openTop}
        aria-hidden="true"
        style={{ position: 'absolute', top: 0, width: 1, height: 8 }}
      />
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
        <WorldIndex index={index} onSwitch={onSwitch} />
      </div>
      <PassageContext.Provider value={onSwitch}>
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
              <StoryPrint
                index={index}
                retry={() => window.location.reload()}
              />
            }
          >
            {prerendered ? (
              <Story {...props} />
            ) : (
              <Visit world={worlds[opened.id]} index={index} {...props} />
            )}
          </SceneBoundary>
        )}
        <River
          key={opened.id}
          index={index}
          reduced={reduced}
          prerendered={prerendered}
        />
      </PassageContext.Provider>
      <StoryEnd />
      <Crossing />
    </dialog>
  )
}
