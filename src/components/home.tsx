'use client'

import Link from 'next/link'
import { Mouse, ArrowLeft, ArrowRight, House, Moon, Sun } from 'lucide-react'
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
import { ProjectMark } from './project-mark'
import { useSpin } from './use-spin'
import { useAnalytics } from './use-analytics'
import { useGardenInput } from './use-garden-input'
import { focusHeading } from './focus-heading'
import { ContactLinks } from './story-end'
import { StoryCaption } from './story-caption'
import { ProjectDialog } from './project-dialog'
import { enhance, projectPath } from './project-link'
import { GardenStart } from './three/garden-start'
import { Experience } from './experience'
import { Soundscape } from './soundscape'
import { Brand } from './brand'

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
  const dived = useRef(initial !== null)
  const [quick, setQuick] = useState(initial !== null)
  const [active, setActive] = useState(-1)
  const [selected, setSelected] = useState<number | null>(initial)
  const selectedRef = useRef(selected)
  const focusAfterSwitch = useRef(false)

  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => getMotionQuery().matches,
    () => false,
  )
  const navigate = useCallback((index: number) => {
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

  const openProject = useCallback((index: number) => {
    const trigger = document.activeElement
    previousFocus.current =
      trigger instanceof HTMLElement &&
      trigger.matches('a, button:not(.flower-label)')
        ? trigger
        : null
    window.scrollTo({
      top: (index + 1) * window.innerHeight,
      behavior: 'instant',
    })
    setSelected(index)
    setQuick(dived.current)
    dived.current = true
    window.history.pushState({ dialog: true }, '', projectPath(index))
  }, [])

  const switchProject = useCallback((index: number) => {
    focusAfterSwitch.current = !!document.activeElement?.closest('.story-end')
    window.scrollTo({
      top: (index + 1) * window.innerHeight,
      behavior: 'instant',
    })
    setSelected(index)
    window.history.replaceState(
      { dialog: window.history.state?.dialog },
      '',
      projectPath(index),
    )
    dialog.current?.scrollTo({ top: 0 })
  }, [])

  const closeProject = useCallback(() => {
    const here = selectedRef.current ?? -1
    dialog.current?.close()
    setSelected(null)
    if (window.history.state?.dialog) {
      closing.current = here
      window.history.back()
    } else {
      navigate(here)
      window.history.replaceState(null, '', '/')
    }
  }, [navigate])

  useLayoutEffect(() => {
    selectedRef.current = selected
  }, [selected])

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
    const readPath = () => {
      if (closing.current !== null) {
        const here = closing.current
        closing.current = null
        navigate(here)
        const hash = here < 0 ? '' : `#${projects[here].slug}`
        window.history.replaceState(null, '', `/${hash}`)
        return
      }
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

  const [night, setNight] = useState(false)
  const [cv, showCV] = useState(false)
  useAnalytics(selected === null ? 'home' : projects[selected].id, cv)
  const spin = useSpin(navigate, selected === null && !cv)
  useGardenInput(navigate, selected === null && !cv)
  const isOpen = selected !== null
  useEffect(() => {
    if (!isOpen) return
    const element = dialog.current
    const focus = previousFocus.current
    const oldOverflow = document.body.style.overflow
    let backdropPress = false
    const isOutside = (event: MouseEvent) => {
      if (!element || event.target !== element) return false
      const bounds = element.getBoundingClientRect()
      return (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
    }
    const onPointerDown = (event: PointerEvent) => {
      backdropPress = event.button === 0 && isOutside(event)
    }
    const onPointerCancel = () => {
      backdropPress = false
    }
    const onClick = (event: MouseEvent) => {
      if (backdropPress && isOutside(event)) closeProject()
      backdropPress = false
    }
    element?.addEventListener('pointerdown', onPointerDown)
    element?.addEventListener('pointercancel', onPointerCancel)
    element?.addEventListener('click', onClick)
    document.body.style.overflow = 'hidden'
    element?.close()
    element?.showModal()
    const stopFocus = element ? focusHeading(element) : undefined
    return () => {
      stopFocus?.()
      element?.removeEventListener('pointerdown', onPointerDown)
      element?.removeEventListener('pointercancel', onPointerCancel)
      element?.removeEventListener('click', onClick)
      element?.close()
      document.body.style.overflow = oldOverflow
      requestAnimationFrame(() => {
        const target = focus?.isConnected
          ? focus
          : document.querySelector<HTMLElement>('.story-caption .enter-button')
        target?.focus({ preventScroll: true })
      })
    }
  }, [isOpen, closeProject])

  return (
    <main className={`portfolio ${reduced ? 'reduced-motion' : ''}`}>
      <figure
        className="world"
        {...spin}
        aria-label="A seated traveler among glowing lotuses on a mountain lake"
      >
        <GardenStart
          covered={cv}
          night={night}
          landing={initial === null}
          progress={progress}
          active={active}
          selected={selected}
          reduced={reduced}
          onOpen={openProject}
        />
      </figure>
      <div className="scene-shade" />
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
            <Soundscape active={active} paused={isOpen} />
          </div>
        </nav>
      </header>
      {!isOpen && (
        <div className="story-layer">
          <StoryCaption
            key={active}
            onCV={() => showCV(true)}
            index={active}
            onEnter={() => (active < 0 ? navigate(0) : openProject(active))}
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
        <div className="scroll-note">
          <Mouse size={18} strokeWidth={1.4} />
          <span>Scroll or drag</span>
        </div>
        <nav className="project-nav project-tabs" aria-label="Projects">
          <Link
            href="/"
            prefetch={false}
            onClick={(event) => enhance(() => navigate(-1))(event)}
            className={active === -1 ? 'current' : ''}
            aria-label="Home"
            aria-current={active === -1 ? 'step' : undefined}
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
              onClick={(event) =>
                enhance(() =>
                  active === index ? openProject(index) : navigate(index),
                )(event)
              }
              className={active === index ? 'current' : ''}
              aria-label={item.name}
              aria-current={active === index ? 'step' : undefined}
            >
              <span className="nav-title">{item.name}</span>
              <ProjectMark project={item} />
              <i />
            </a>
          ))}
        </nav>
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
      {cv && <Experience onOpen={openProject} onClose={() => showCV(false)} />}
      {selected !== null && (
        <ProjectDialog
          ref={dialog}
          index={selected}
          quick={quick}
          reduced={reduced}
          onClose={closeProject}
          onSwitch={switchProject}
        />
      )}
    </main>
  )
}
