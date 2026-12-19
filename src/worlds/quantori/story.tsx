'use client'

import type { StoryProps } from '../../components/project-dialog'
import { useGameProgress } from '../../components/use-game-progress'
import { remember } from '../../components/paths/memory'
import { Passage } from '../../components/paths/passage'
import { Moth } from '../../components/lumiprobe/pendant'

import '@/worlds/quantori/quantori.css'
import '@/worlds/quantori/quantori-note.css'
import '@/worlds/quantori/quantori-responsive.css'
import './moth.css'

import World from './world'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Heart, HeartCrack, RotateCcw, Syringe, Trophy } from 'lucide-react'
import { useDock } from './use-dock'
import { Agent, Turns } from './agent'
import { FullscreenButton, useFullscreen } from '../../components/fullscreen'
import { SceneBoundary } from '../../components/scene-boundary'
import { DURATION, LIVES, newGame } from './defense'
import { Jigsaw, Sparks } from './jigsaw'
import { isSolved } from './dock'
import { timeline, type Phase } from './layout'
import type { Launch } from './courier'
import {
  fitted,
  fanfare,
  oink,
  pickup,
  pop,
  sad,
} from '../../components/quantori/sound'

const steps: Record<Phase, [string, ReactNode]> = {
  dock: ['01 · Docking', 'Match the shadow to the gold outline.'],
  grail: ['01 · Docking', 'Three fragments, one molecule.'],
  papers: ['02 · Research', 'Rebuild the note.'],
  flight: ['03 · Study team', 'I also built tools for preclinical studies.'],
  ready: ['04 · After hours', 'Keep the patient safe until sunrise.'],
  play: [
    '04 · Night watch',
    <>
      <span className="q-mouse">Click</span>
      <span className="q-touch">Tap</span> and hold to spray serum. Collect gold
      capsules.
    </>,
  ],
  won: ['04 · Night watch', 'The patient stayed healthy.'],
  lost: ['04 · Night watch', 'The night shift is over.'],
}

export default function QuantoriStory({
  reduced,
  onReady,
  onUnavailable,
}: StoryProps) {
  const [phase, setPhase] = useState<Phase>('dock')
  const { dock, dragAngle, rotate, handlers, hint, reset } = useDock(
    phase === 'dock',
    reduced,
  )
  const [matched, setMatched] = useState<number[]>([])
  const [launch, setLaunch] = useState<Launch | null>(null)
  const [brute, setBrute] = useState(false)
  const [hud, setHud] = useState({
    lives: LIVES,
    left: DURATION,
    popped: 0,
    shotgun: 0,
  })
  const game = useRef(newGame())
  const popped = useRef(0)
  const armed = useRef(-1)

  const controls = useRef<HTMLFieldSetElement>(null)
  const harbor = useRef<HTMLAnchorElement>(null)
  const lamp = useRef<HTMLAnchorElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(stage)
  const docked = isSolved(dock)
  useGameProgress(
    'quantori',
    phase !== 'dock' || dock.moved,
    phase === 'won' || phase === 'lost' ? phase : null,
  )

  useEffect(() => {
    if (phase !== 'dock' || !docked) return
    const timer = setTimeout(() => setPhase('grail'), reduced ? 520 : 960)
    return () => clearTimeout(timer)
  }, [phase, docked, reduced])
  useEffect(() => {
    if (phase === 'won') {
      remember('night-watch')
      fanfare()
    }
    if (phase === 'lost') sad()
  }, [phase])
  useEffect(() => {
    if (phase !== 'grail') return
    const timer = setTimeout(
      () => setPhase('papers'),
      (reduced ? 0.8 : timeline.grail) * 1000,
    )
    return () => clearTimeout(timer)
  }, [phase, reduced])
  const onDelivered = useCallback(() => setPhase('ready'), [])
  const onPig = useCallback(
    (streak: number) => {
      if (phase !== 'papers' || matched.length === 6 || brute) return
      oink(streak)
      if (streak >= 10) setBrute(true)
    },
    [phase, matched.length, brute],
  )
  useEffect(() => {
    if (!brute) return
    const timer = setTimeout(() => {
      setMatched([0, 1, 2, 3, 4, 5])
      setBrute(false)
    }, 830)
    return () => clearTimeout(timer)
  }, [brute])
  const send = (sheet: Launch) => {
    setLaunch(sheet)
    setPhase(reduced ? 'ready' : 'flight')
  }
  const onGameChange = useCallback(() => {
    const state = game.current
    if (state.popped > popped.current) pop()
    popped.current = state.popped
    if (state.shotgun !== armed.current && state.shotgun > state.time) pickup()
    armed.current = state.shotgun
    setHud({
      lives: state.lives,
      left: Math.max(
        0,
        Math.ceil(DURATION - (state.end < 0 ? state.time : state.end)),
      ),
      popped: state.popped,
      shotgun:
        state.status === 'play'
          ? Math.max(0, Math.ceil(state.shotgun - state.time))
          : 0,
    })
    if (state.status !== 'play')
      setPhase((current) => (current === 'play' ? state.status : current))
  }, [])
  const start = () => {
    game.current = newGame()
    popped.current = 0
    setHud({ lives: LIVES, left: DURATION, popped: 0, shotgun: 0 })
    setPhase('play')
  }
  const restart = () => {
    game.current = newGame()
    reset()
    setLaunch(null)
    setMatched([])
    setPhase('dock')
  }

  useEffect(() => {
    const view = stage.current
    if (!view || phase === 'dock') return
    if (!full) view.closest('dialog')?.scrollTo({ top: 0, behavior: 'instant' })
    const target = view.querySelector<HTMLElement>(
      phase === 'play' ? '.q-focus' : '.q-result button',
    )
    target?.focus({ preventScroll: true })
  }, [phase, full])
  const [eyebrow, line] = steps[phase]
  return (
    <article className="q-story">
      <header className="sr-only">
        <h1 id="project-heading">Quantori</h1>
      </header>
      <div
        className={`q-stage is-${phase}`}
        ref={stage}
        data-full={full ? '' : undefined}
      >
        <figure
          {...handlers}
          aria-label="A clay protein, a glowing molecule, researchers, a pig, and a patient"
        >
          <SceneBoundary compact onFailure={onUnavailable}>
            <World
              controls={controls}
              harbor={harbor}
              lamp={lamp}
              matched={matched}
              launch={launch}
              phase={phase}
              full={full}
              dock={dock}
              game={game}
              reduced={reduced}
              dragAngle={dragAngle}
              onGameChange={onGameChange}
              onReady={onReady}
              onPig={onPig}
              onDelivered={onDelivered}
            />
          </SceneBoundary>
        </figure>

        {!full && (phase === 'dock' || phase === 'won' || phase === 'lost') && (
          <Passage
            pin={lamp}
            to="lumiprobe"
            label="Follow the moth to Lumiprobe’s chemistry bench"
            carry="moth"
            className={`q-moth${reduced ? '' : ' is-flying'}`}
          >
            <Moth className="q-wings" />
          </Passage>
        )}

        {phase === 'dock' && !full && (
          <Passage
            pin={harbor}
            to="marketdata"
            className="q-lighthouse"
            carry="beacon"
            label="Cross the bay to the MarketData lighthouse"
          />
        )}
        {phase === 'dock' && !full ? (
          <div className="q-intro">
            <span className="world-role">Staff software engineer</span>
            <div className="q-title" aria-hidden="true">
              Quantori
            </div>
            <p>
              I built an agent that ran molecular docking jobs on
              supercomputers.
            </p>
            <p className="q-instruction">
              Match the <b>shadow</b> to the <b>outline</b>.
              <span className="sr-only">
                {' '}
                Drag horizontally or press the arrow keys to turn the molecule.
              </span>
            </p>
            <Agent dock={dock} onAsk={hint} />
          </div>
        ) : (
          <div
            className={
              phase === 'won' ||
              phase === 'lost' ||
              (phase === 'papers' && matched.length === 6)
                ? 'sr-only'
                : 'q-step'
            }
            aria-live="polite"
          >
            <span>{eyebrow}</span>
            <p>
              {phase === 'papers' && matched.length === 6
                ? 'The research is in.'
                : line}
            </p>
            {phase === 'play' && (
              <p className="sr-only">
                Use arrows to aim, hold Space to spray serum and press E for a
                golden capsule.
              </p>
            )}
          </div>
        )}
        <FullscreenButton full={full} onClick={onFull} className="q-full" />
        {phase === 'dock' && full && <Agent dock={dock} onAsk={hint} />}
        {phase === 'dock' && (
          <Turns controls={controls} dock={dock} rotate={rotate} />
        )}
        {phase === 'papers' && (
          <Jigsaw
            matched={matched}
            onMatch={(index) => {
              fitted(matched.length)
              setMatched((list) =>
                list.includes(index) ? list : [...list, index],
              )
            }}
            onPrepare={setLaunch}
            onSend={send}
          />
        )}
        {brute && (
          <output className="q-egg">The pig found the missing pieces.</output>
        )}
        {(phase === 'play' || phase === 'won' || phase === 'lost') && (
          <div className="q-hud q-focus" tabIndex={-1}>
            <span aria-label={`${hud.lives} of ${LIVES} hearts left`}>
              {Array.from({ length: LIVES }, (_, i) => (
                <Heart
                  key={i}
                  size={16}
                  fill={i < hud.lives ? 'currentColor' : 'none'}
                />
              ))}
            </span>
            <span>{hud.left}s</span>
            <span>{hud.popped} popped</span>
            {hud.shotgun > 0 && (
              <span className="q-shotgun">×5 {hud.shotgun}s</span>
            )}
          </div>
        )}
        {phase === 'ready' && (
          <div className="q-card q-result q-bonus">
            <span className="q-badge" aria-hidden="true">
              <Syringe size={22} />
            </span>
            <div>
              <span className="q-verdict">Bonus game</span>
              <strong>Night watch</strong>
              <span className="q-stats">
                Hold off the bugs for {DURATION}s.
              </span>
            </div>
            <div className="q-actions">
              <button onClick={start}>Start</button>
            </div>
          </div>
        )}
        {(phase === 'won' || phase === 'lost') && (
          <div className={`q-card q-result is-${phase}`}>
            {phase === 'won' && <Sparks count={30} reach={260} />}
            <span className="q-badge" aria-hidden="true">
              {phase === 'won' ? (
                <Trophy size={22} />
              ) : (
                <HeartCrack size={22} />
              )}
            </span>
            <div>
              <span className="q-verdict">
                {phase === 'won' ? 'Patient saved' : 'The shift ended early'}
              </span>
              <strong>
                {phase === 'won'
                  ? `${hud.popped} viruses popped`
                  : `Held out ${DURATION - hud.left}s`}
              </strong>
              <span className="q-stats">
                <span aria-label={`${hud.lives} of ${LIVES} hearts kept`}>
                  {Array.from({ length: LIVES }, (_, i) => (
                    <Heart
                      key={i}
                      size={13}
                      fill={i < hud.lives ? 'currentColor' : 'none'}
                    />
                  ))}
                </span>
                {phase === 'won'
                  ? `${hud.lives} of ${LIVES} hearts kept`
                  : `${hud.popped} popped`}
              </span>
            </div>
            <div className="q-actions">
              <button onClick={start}>
                {phase === 'won' ? 'Play again' : 'Try again'}
              </button>
              <button className="is-quiet" onClick={restart}>
                <RotateCcw size={14} /> Back to the lab
              </button>
            </div>
          </div>
        )}
      </div>
      <footer className="q-outro">
        <p>
          At Quantori, I turned a prototype into a workspace for 70+
          researchers. I also worked on software for preclinical studies and a
          data platform for AstraZeneca.
        </p>
      </footer>
    </article>
  )
}
