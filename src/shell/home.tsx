'use client'

import { ArrowLeft, ArrowRight, Moon, Sun } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { projects } from '@/lib/projects'
import { homeTitle } from '@/lib/site'
import { LotusCredits, useVisited } from '../lake/lotus-credits'
import { ProjectTrail } from './project-trail'
import { useSpin } from './use-spin'
import { useAnalytics } from './use-analytics'
import { useGardenInput } from './use-garden-input'
import { focusHeading } from './focus-heading'
import { ContactLinks } from './story-end'
import { StoryCaption } from './story-caption'
import { Crossing } from '../travel/crossing'
import { TravelProvider, WorldTravel } from '../travel/world-travel'
import { ProjectDialog, warmStory } from '../travel/project-dialog'
import { changePlace } from '../travel/journey'
import { projectPath } from '../kit/project-link'
import { GardenStart } from '../lake/start'
import { Soundscape } from './soundscape'
import { Brand } from './brand'

let homecoming:
  | { night: boolean; paperBoat: boolean; ambient: boolean }
  | undefined

let motionQuery: MediaQueryList | undefined
const getMotionQuery = () =>
  (motionQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)'))
const subscribeMotion = (callback: () => void) => {
  const media = getMotionQuery()
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

export function Home({ initial = null }: { initial?: number | null }) {
  const progress = useRef(-1)
  const pending = useRef<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const closing = useRef<number | null>(null)
  const travel = useRef(new WorldTravel())
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const route = travel.current
    route.root = root.current
    return () => route.cancel()
  }, [])
  useEffect(() => {
    const main = root.current
    if (!main) return
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string }
      }
    ).connection
    if (connection?.saveData || connection?.effectiveType?.includes('2g'))
      return
    let timer = 0
    function cancel() {
      clearTimeout(timer)
    }
    function intent(event: Event) {
      const el = (event.target as Element).closest<HTMLElement>(
        '[data-trip], [data-path]',
      )
      if (!el || main?.hasAttribute('data-crossing')) return
      const index = projects.findIndex(
        (item) => item.id === (el.dataset.path ?? el.dataset.trip),
      )
      if (index < 0 || el.hasAttribute('aria-current')) return
      cancel()
      if (event.type === 'pointerover') {
        timer = window.setTimeout(() => {
          if (el.isConnected && el.matches(':hover')) warmStory(index, true)
        }, 85)
      } else warmStory(index, event.type === 'focusin')
    }
    main.addEventListener('pointerover', intent)
    main.addEventListener('pointerout', cancel)
    main.addEventListener('focusin', intent)
    main.addEventListener('pointerdown', intent)
    return () => {
      cancel()
      main.removeEventListener('pointerover', intent)
      main.removeEventListener('pointerout', cancel)
      main.removeEventListener('focusin', intent)
      main.removeEventListener('pointerdown', intent)
    }
  }, [])
  const [returning] = useState(() =>
    initial === null ? homecoming : undefined,
  )
  useEffect(() => {
    homecoming = undefined
  }, [])
  const [paperBoat, setPaperBoat] = useState(returning?.paperBoat ?? false)
  const [flat, setFlat] = useState(false)
  const [active, setActive] = useState(-1)
  const [preview, setPreview] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(initial)
  const credits = useRef<HTMLDivElement>(null)
  const visited = useVisited(selected)
  const selectedRef = useRef(selected)
  const focusAfterSwitch = useRef(false)

  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => getMotionQuery().matches,
    () => false,
  )
  const navigate = useCallback((index: number) => {
    travel.current.cancelDeparture()
    const bounded = Math.max(-1, Math.min(projects.length - 1, index))
    pending.current = bounded
    progress.current = bounded
    if (document.activeElement?.closest('.story-caption')) {
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>('.story-caption .enter-button')
          ?.focus({ preventScroll: true })
      })
    }
    setActive(bounded)
    document.activeElement
      ?.closest('.project-nav')
      ?.querySelectorAll('a')
      [bounded + 1]?.focus({ preventScroll: true })
    window.scrollTo({
      top: (bounded + 1) * window.innerHeight,
      behavior: 'instant',
    })
  }, [])

  const openProject = useCallback(
    (index: number) => {
      setPreview(null)
      warmStory(index)
      const trigger = document.activeElement
      previousFocus.current =
        trigger instanceof HTMLElement && trigger.matches('a, button')
          ? trigger
          : null
      travel.current.go(null, index, reduced || flat, () => {
        window.scrollTo({
          top: (index + 1) * window.innerHeight,
          behavior: 'instant',
        })
        setSelected(index)
        window.history.pushState({ dialog: true }, '', projectPath(index))
      })
    },
    [reduced, flat],
  )

  const switchProject = useCallback(
    (index: number, anchor = '', through?: HTMLAnchorElement) => {
      warmStory(index)
      travel.current.go(
        selectedRef.current,
        index,
        reduced,
        () => {
          focusAfterSwitch.current =
            !document.activeElement?.closest('.dialog-nav')
          window.scrollTo({
            top: (index + 1) * window.innerHeight,
            behavior: 'instant',
          })
          setSelected(index)
          changePlace(index, anchor, through)
          dialog.current?.scrollTo({ top: 0, behavior: 'instant' })
          dialog.current?.removeAttribute('data-scrolled')
        },
        through,
      )
    },
    [reduced],
  )

  const closeProject = useCallback(() => {
    const here = selectedRef.current
    if (here === null) return
    // The lake is lazy on direct project links. Fetch its module and models
    // during the departure, before the dialog gives up its canvas.
    if (!root.current?.querySelector('.garden-canvas'))
      void import('../lake/scene').catch(() => {})
    const interrupted = !!travel.current.bloom
    travel.current.cancel()
    travel.current.go(here, null, reduced || flat || interrupted, () => {
      setSelected(null)
      const { dialog: fromLake, hops = 0 } = window.history.state ?? {}
      const steps = hops + Number(Boolean(fromLake))
      if (steps > 0 && steps < window.history.length) {
        closing.current = here
        window.history.go(-steps)
      } else {
        navigate(here)
        window.history.replaceState(null, '', '/')
      }
    })
  }, [navigate, reduced, flat])

  useLayoutEffect(() => {
    selectedRef.current = selected
    if (
      selected === null &&
      (flat || root.current?.querySelector('.garden-canvas.is-live'))
    )
      travel.current.ready(null)
  }, [selected, flat])

  useEffect(() => {
    if (!focusAfterSwitch.current || !dialog.current) return
    focusAfterSwitch.current = false
    return focusHeading(dialog.current)
  }, [selected])

  useEffect(() => {
    const onScroll = () => {
      progress.current = Math.max(
        -1,
        Math.min(projects.length - 1, window.scrollY / window.innerHeight - 1),
      )
      const nearest = Math.round(progress.current)
      if (pending.current !== null && nearest !== pending.current) return
      pending.current = null
      if (nearest >= 0) setPaperBoat(false)
      setActive(nearest)
    }
    const onResize = () => {
      if (selectedRef.current !== null)
        window.scrollTo({
          top: (selectedRef.current + 1) * window.innerHeight,
          behavior: 'instant',
        })
      onScroll()
    }
    const cancelPending = () => {
      pending.current = null
    }
    const readPath = (event?: Event) => {
      if (event?.type === 'hashchange' && travel.current.returning) return
      if (closing.current !== null) {
        const here = closing.current
        closing.current = null
        navigate(here)
        const hash = `#${projects[here].slug}`
        window.history.replaceState(null, '', `/${hash}`)
        return
      }
      travel.current.cancel()
      if (location.hash === '#paper-boat') setPaperBoat(true)
      const hashed = projects.findIndex(
        (item) => `#${item.slug}` === window.location.hash,
      )
      if (hashed >= 0 && !window.location.pathname.startsWith('/p/')) {
        setSelected(null)
        navigate(hashed)
        return
      }
      const index = projects.findIndex(
        (item) => `/p/${item.slug}` === window.location.pathname,
      )
      if (index >= 0 && index !== selectedRef.current) {
        focusAfterSwitch.current = true
        dialog.current?.scrollTo({ top: 0, behavior: 'instant' })
      }
      setSelected(index < 0 ? null : index)
      if (index < 0) {
        if (!window.location.hash) navigate(-1)
        return
      }
      window.scrollTo({
        top: (index + 1) * window.innerHeight,
        behavior: 'instant',
      })
    }
    window.history.scrollRestoration = 'manual'
    readPath()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('popstate', readPath)
    window.addEventListener('hashchange', readPath)
    window.addEventListener('wheel', cancelPending, { passive: true })
    window.addEventListener('touchstart', cancelPending, { passive: true })
    window.addEventListener('keydown', cancelPending)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('popstate', readPath)
      window.removeEventListener('hashchange', readPath)
      window.removeEventListener('wheel', cancelPending)
      window.removeEventListener('touchstart', cancelPending)
      window.removeEventListener('keydown', cancelPending)
    }
  }, [navigate])

  useEffect(() => {
    document.title =
      selected === null
        ? homeTitle
        : `${projects[selected].name}: ${projects[selected].title} — Igor Ostanin`
    if (selected !== null || window.location.pathname !== '/') return
    const hash = active < 0 ? '' : `#${projects[active].slug}`
    if (window.location.hash !== hash)
      window.history.replaceState(null, '', `/${hash}`)
  }, [active, selected])

  const [ambient, setAmbient] = useState(returning?.ambient ?? false)
  const [night, setNight] = useState(returning?.night ?? false)
  useAnalytics(selected === null ? 'home' : projects[selected].id)
  const spin = useSpin(navigate, selected === null)
  useGardenInput(navigate, openProject, selected === null, travel)
  const isOpen = selected !== null
  // The dialog enters the top layer in the same paint that switches the
  // transition cover. Closing it before React removes it exposes the lake.
  useLayoutEffect(() => {
    if (!isOpen) return
    const element = dialog.current
    const focus = previousFocus.current
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const stopFocus = element ? focusHeading(element) : undefined
    return () => {
      stopFocus?.()
      element?.close()
      document.body.style.overflow = oldOverflow
      requestAnimationFrame(() => {
        const target =
          focus
            ?.closest('.project-nav')
            ?.querySelector<HTMLElement>('a[aria-current="step"]') ??
          (focus?.isConnected
            ? focus
            : document.querySelector<HTMLElement>(
                '.story-caption .enter-button',
              ))
        target?.focus({ preventScroll: true })
      })
    }
  }, [isOpen])

  return (
    <TravelProvider travel={travel}>
      <main
        ref={root}
        className={`portfolio ${reduced ? 'reduced-motion' : ''}`}
      >
        <figure
          className="world"
          aria-label={
            paperBoat
              ? 'A paper boat drifts past the traveler on the lake'
              : 'A seated traveler among glowing lotuses on a mountain lake'
          }
          {...spin}
        >
          <GardenStart
            credits={credits}
            visited={visited}
            flat={flat}
            onUnavailable={setFlat}
            onFollow={() => {
              homecoming = { night, paperBoat, ambient }
            }}
            preview={preview}
            onPreview={setPreview}
            night={night}
            paperBoat={paperBoat}
            landing={initial === null}
            progress={progress}
            active={active}
            selected={selected}
            reduced={reduced}
            onOpen={openProject}
          />
        </figure>
        <div className="scene-shade" />
        {!isOpen && !flat && (
          <LotusCredits
            credits={credits}
            onOpen={openProject}
            onPreview={setPreview}
          />
        )}
        <header className={`site-header ${selected !== null ? 'is-open' : ''}`}>
          <button
            className="brand"
            onClick={() => navigate(-1)}
            aria-label="buft.io, home"
          >
            <Brand />
          </button>

          <nav aria-label="Contact and atmosphere">
            <ContactLinks />
            <div className="atmosphere">
              <button
                className="ambience"
                aria-label="Night view"
                aria-pressed={night}
                title={night ? 'Return to sunset' : 'Switch to moonlight'}
                onClick={() => setNight(!night)}
              >
                {night ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <Soundscape
                active={active}
                paused={isOpen}
                enabled={ambient}
                toggle={setAmbient}
              />
            </div>
          </nav>
        </header>
        {!isOpen && (
          <div className="story-layer">
            <StoryCaption
              flat={flat}
              key={active}
              index={active}
              onEnter={openProject}
            />
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {selected === null && active >= 0
            ? `${projects[active].name}: ${projects[active].title}`
            : ''}
        </p>
        <footer
          className={`journey-footer ${selected !== null ? 'is-hidden' : ''}`}
        >
          <ProjectTrail
            visited={visited}
            active={active}
            preview={preview}
            onPreview={setPreview}
            navigate={navigate}
            open={openProject}
          />
          <div className="journey-actions">
            <button
              aria-label="Previous project"
              onClick={() => navigate(active - 1)}
              disabled={active < 0}
            >
              <ArrowLeft size={19} />
            </button>
            <button
              aria-label="Next project"
              onClick={() => navigate(active + 1)}
              disabled={active === projects.length - 1}
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </footer>
        <div className="scroll-track" aria-hidden="true">
          <div />
          {projects.map((project) => (
            <div key={project.id} />
          ))}
        </div>
        {selected !== null && (
          <ProjectDialog
            ref={dialog}
            index={selected}
            prerendered={initial === selected}
            reduced={reduced}
            onClose={closeProject}
            onSwitch={switchProject}
          />
        )}
        <Crossing />
      </main>
    </TravelProvider>
  )
}
