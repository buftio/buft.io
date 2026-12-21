'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  Settings2,
  Volume2,
  VolumeX,
  ArrowLeft,
  SkipForward,
} from 'lucide-react'
import { Ending } from './ending'
import { Plates } from './plates'
import { WakingEye } from './waking-eye'
import { measurePage, track } from '@/lib/visit'
import { followProgress } from './progress'
import { Run } from './run'
import { binding, keyDown } from './keys'
import { shots, filmLength } from './prologue'
import { chapters, chapter } from './story'
import { Hud, Windows } from './hud'

const Stage = dynamic(() => import('./stage/stage'), { ssr: false })
export type Props = { run: Run }
class Fallback extends Component<
  Props & { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.run.update({ flat: true, ready: true })
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Crest() {
  return (
    <svg
      width="98"
      height="58"
      viewBox="0 0 98 58"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden
    >
      <circle cx="49" cy="25" r="19" strokeDasharray="1 4" />
      <path d="M5 38h27m34 0h27M17 33h9m46 0h9M49 4v6M49 49v5" />
      <path
        d="M49 44Q29 31 49 13Q69 31 49 44Z"
        fill="currentColor"
        fillOpacity=".15"
      />
      <path d="M49 44Q28 43 27 22Q44 23 49 44Q54 23 71 22Q70 43 49 44ZM49 44Q28 49 19 29L28 31M49 44Q70 49 79 29L70 31" />
      <path
        d="M49 38Q43 32 49 23Q55 32 49 38ZM1 38l3-2 3 2-3 2ZM91 38l3-2 3 2-3 2Z"
        fill="currentColor"
      />
    </svg>
  )
}
function Title() {
  return (
    <h1>
      Someone <span>Always</span> Blinks
    </h1>
  )
}
function Opening({ run }: Props) {
  const { canResume, ready, settings } = run.view
  const save = run.resume
  return (
    <div className="mv-opening">
      <Link className="mv-return mv-label" href="/" prefetch={false}>
        <ArrowLeft size={16} /> buft.io
      </Link>
      <h1 className="sr-only">Someone Always Blinks</h1>
      <button
        className="mv-start"
        onClick={() => run.start(canResume)}
        disabled={!ready}
      >
        <span>{canResume ? 'Continue' : 'Begin the watch'}</span>
      </button>
      {save && (
        <div className="mv-resume">
          {chapter(save).title} · {Math.floor(save.seconds / 60)} min{' '}
          <button onClick={() => run.start()}>New game</button>
        </div>
      )}
      <div className="mv-options">
        <button
          aria-label={settings.volume ? 'Mute sound' : 'Enable sound'}
          title={settings.volume ? 'Mute sound' : 'Enable sound'}
          onClick={() => {
            run.music.wake(0.52)
            run.settings({ volume: settings.volume ? 0 : 0.52 })
            run.music.bell()
          }}
        >
          {settings.volume ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          onClick={() => run.open('settings')}
          aria-label="Settings"
          title="Settings"
        >
          <Settings2 />
        </button>
      </div>
    </div>
  )
}
function Film({ run }: Props) {
  const { shot } = run.view
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0
    const draw = () => {
      const s = run.since
      const from =
          shot === 0 && run.view.mode === 'intro' ? 0.68 : shots[shot][0],
        to = shots[shot + 1]?.[0] ?? filmLength
      const shade = Math.max(0, Math.min(1, (s - from) * 1.45, (to - s) * 1.65))
      const node = ref.current
      if (node) {
        node.style.setProperty('--lit', String(shade))
        node.style.setProperty('--track', String(s / filmLength))
        node.style.setProperty(
          '--glimmer',
          String(
            Math.min(1, Math.max(0, s - from) * 0.6) *
              Math.max(0, Math.min(1, 8 - s)),
          ),
        )
      }
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [run, shot])
  return (
    <div className="mv-film" data-shot={shot} ref={ref}>
      <div className="mv-fade" />
      {shot === 0 && <div className="mv-origin" />}
      {shot === 7 && (
        <div className="mv-film-title">
          <Crest />
          <Title />
        </div>
      )}
      <p key={shot} aria-live="polite">
        {shots[shot][1]}
      </p>
      <button className="mv-skip mv-label" onClick={() => run.skip()}>
        {run.view.mode === 'end' ? 'Skip ending' : 'Skip intro'}{' '}
        <SkipForward size={14} />
      </button>
      <div className="mv-track" />
    </div>
  )
}
function useJourney(run: Run) {
  useEffect(() => {
    track('view', 'multiverse')
    const unmeasure = measurePage('multiverse')
    const progress = followProgress(run, (action, target) =>
      track(action, 'multiverse', target),
    )
    run.init()
    let frame = 0,
      last = performance.now()
    const tick = (now: number) => {
      if (!document.hidden)
        run.tick(Math.max(0, Math.min(0.24, (now - last) / 1000)))
      if (run.hero.walking) progress.play()
      last = now
      frame = requestAnimationFrame(tick)
    }
    const down = (e: KeyboardEvent) => keyDown(run, e)
    const up = (e: KeyboardEvent) => run.hero.keys.delete(binding(e))
    const blur = () => {
      run.hero.keys.clear()
      run.save()
    }
    const hidden = () => {
      last = performance.now()
      run.music.pause(document.hidden)
      blur()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    window.addEventListener('pagehide', blur)
    document.addEventListener('visibilitychange', hidden)
    frame = requestAnimationFrame(tick)
    return () => {
      progress.stop()
      unmeasure()
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      window.removeEventListener('pagehide', blur)
      document.removeEventListener('visibilitychange', hidden)
      run.music.close()
    }
  }, [run])
}
export function Game() {
  const [run] = useState(() => new Run())
  const view = useSyncExternalStore(run.subscribe, run.snapshot, run.snapshot)
  useJourney(run)
  const { mode, panel, settings, ready } = view
  const eye = mode === 'title' || (mode === 'intro' && view.shot === 0)
  return (
    <main
      className="mv"
      data-mode={mode}
      data-ready={ready || undefined}
      data-ending={view.save.ending}
      data-chapter={view.save.chapter}
      data-reduced={settings.reduced || undefined}
      data-flat={run.map || undefined}
    >
      {view.load && !run.map && (
        <Fallback run={run}>
          <Stage run={run} />
        </Fallback>
      )}
      {run.map && !eye && <Plates run={run} />}
      {eye ? <WakingEye run={run} /> : <div className="mv-frame" />}
      <div className="mv-overlay" inert={!!panel || !ready}>
        {mode === 'title' && <Opening run={run} />}
        {mode === 'intro' && <Film run={run} />}
        {mode === 'end' &&
          (view.save.ending === 'watch' && !view.curtain ? (
            <Film run={run} />
          ) : (
            <Ending run={run} />
          ))}
        {mode === 'play' && panel !== 'encounter' && <Hud run={run} />}
        {mode === 'travel' && (
          <>
            <div className="mv-passage">
              <small className="mv-label">
                {chapters[view.save.chapter + 1]?.(view.save).place}
              </small>
              <h2>{chapters[view.save.chapter + 1]?.(view.save).title}</h2>
            </div>
            <button className="mv-skip mv-label" onClick={() => run.skip()}>
              Skip crossing <SkipForward size={14} />
            </button>
          </>
        )}
      </div>
      {panel && <Windows run={run} />}
    </main>
  )
}
