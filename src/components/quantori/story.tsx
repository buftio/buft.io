'use client'

import { useGameProgress } from '../use-game-progress'

import '@/app/quantori.css'
import '@/app/quantori-responsive.css'

import World from './world'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Heart, HeartCrack, RotateCcw, Siren, Trophy } from 'lucide-react'
import { recordDiscovery } from './notebook'
import { Agent } from './agent'
import { FullscreenButton, PlayCover, useFullscreen } from '../fullscreen'
import { SceneBoundary } from '../scene-boundary'
import { DURATION, LIVES, collect, fireAhead, newGame } from './defense'
import { Jigsaw, Page, Sparks } from './jigsaw'
import {
  ask,
  candidates,
  drop,
  isLocked,
  isPending,
  isSolved,
  move,
  newDock,
  occupant,
  pick,
  score,
  slots,
  tap,
} from './dock'
import { gunAt, timeline, type Phase } from './layout'
import { alarm, boop, fanfare, oink, pickup, pop, sad, squeak } from './sound'

const steps: Record<Phase, [string, ReactNode]> = {
  dock: [
    '01 · Docking',
    'Drag a fragment into each ring. Green fits here, gold fits another ring and gray misses.',
  ],
  grail: ['01 · Docking', 'A match.'],
  papers: ['02 · Research', 'Assemble the paper from six pieces.'],
  roll: [
    '03 · Preclinical',
    'Before people, a medicine is tested in preclinical studies. I built software for those too.',
  ],
  ready: [
    '04 · Patients',
    'Viruses are coming. Keep them away from the patient.',
  ],
  play: [
    '04 · Patients',
    <>
      <span className="q-mouse">Click</span>
      <span className="q-touch">Tap</span> anywhere to fire a syringe. Hold to
      spray. Grab golden capsules.
    </>,
  ],
  won: ['04 · Patients', 'The patient stayed healthy.'],
  lost: ['04 · Patients', 'The patient caught it.'],
}

export default function QuantoriStory({
  reduced,
  onReady,
}: {
  reduced: boolean
  onReady: () => void
}) {
  const [phase, setPhase] = useState<Phase>('dock')
  const [dock, setDock] = useState(newDock)
  const [note, setNote] = useState<string | null>(null)
  const [rolling, setRolling] = useState(false)
  const [failed, setFailed] = useState(false)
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
  const finished = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(stage)
  const docked = isSolved(dock)
  const pending = isPending(dock)
  useGameProgress(
    'quantori',
    phase !== 'dock' ||
      dock.tries.length > 0 ||
      dock.placed.some((value) => value !== null),
    phase === 'won' || phase === 'lost' ? phase : null,
  )

  useEffect(() => {
    if (phase !== 'dock' || !docked) return
    recordDiscovery(dock)
    const timer = setTimeout(() => setPhase('grail'), 900)
    return () => clearTimeout(timer)
  }, [phase, docked, dock])
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      const next = score(dock)
      setDock(next)
      setNote(null)
      if (isSolved(next)) pickup()
      else boop()
    }, 1000)
    return () => clearTimeout(timer)
  }, [pending, dock])
  useEffect(() => {
    if (phase === 'ready') alarm()
    if (phase === 'won') fanfare()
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
  useEffect(() => {
    if (phase !== 'roll') return
    const hit = setTimeout(squeak, timeline.roll.hit * 1000)
    const done = setTimeout(() => setPhase('ready'), timeline.roll.done * 1000)
    return () => {
      clearTimeout(hit)
      clearTimeout(done)
    }
  }, [phase])
  useEffect(() => {
    if (phase !== 'play') return
    const key = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        (event.code === 'Space' && event.target instanceof HTMLButtonElement)
      )
        return
      const turn = { ArrowLeft: 0.18, ArrowRight: -0.18 }[event.code]
      if (turn) game.current.aim += turn
      else if (event.code === 'Space') fireAhead(game.current, gunAt)
      else if (event.code === 'KeyE' && game.current.drops[0])
        collect(game.current, game.current.drops[0].id)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [phase])

  const onPick = useCallback(
    (index: number) => setDock((current) => pick(current, index)),
    [],
  )
  const onTap = useCallback(
    (index: number) => setDock((current) => tap(current, index)),
    [],
  )
  const onMove = useCallback(
    (index: number, slot: number | null) =>
      setDock((current) => move(current, index, slot)),
    [],
  )
  const onDrop = useCallback(
    (slot: number) => setDock((current) => drop(current, slot)),
    [],
  )
  const onAsk = () => {
    const answer = ask(dock)
    if (!answer) return
    setDock(answer.dock)
    const name = candidates[answer.dock.secret[answer.slot]].name
    setNote(
      `ran 4,096 poses: ${name} binds in the ${slots[answer.slot].name} pocket`,
    )
  }
  const solved = useCallback(() => {
    if (finished.current) return
    finished.current = true
    setRolling(true)
    setTimeout(() => {
      setRolling(false)
      setPhase('roll')
    }, 900)
  }, [])
  const onPig = useCallback(
    (streak: number) => {
      if (phase !== 'papers' || rolling || brute) return
      oink(streak)
      if (streak >= 10) setBrute(true)
    },
    [phase, rolling, brute],
  )
  useEffect(() => {
    if (!brute) return
    const roll = setTimeout(solved, 1500)
    const hide = setTimeout(() => setBrute(false), 3200)
    return () => {
      clearTimeout(roll)
      clearTimeout(hide)
    }
  }, [brute, solved])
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
    setDock(newDock())
    setNote(null)
    finished.current = false
    setPhase('dock')
  }

  const [eyebrow, line] = steps[phase]
  return (
    <article className="q-story">
      <header className={failed ? 'q-fallback-title' : 'sr-only'}>
        <h1 id="project-heading">Quantori</h1>
      </header>
      {failed ? (
        <ol className="q-fallback">
          {(['dock', 'papers', 'roll', 'ready'] as Phase[]).map((step) => (
            <li key={step}>
              <strong>{steps[step][0]}</strong> {steps[step][1]}
            </li>
          ))}
        </ol>
      ) : (
        <div
          className={`q-stage is-${phase}`}
          ref={stage}
          data-full={full ? '' : undefined}
        >
          <figure aria-label="A clay protein, a glowing molecule, researchers, a pig, and a patient">
            <SceneBoundary
              compact
              onFailure={() => {
                setFailed(true)
                onReady()
              }}
            >
              <World
                phase={phase}
                full={full}
                dock={dock}
                game={game}
                reduced={reduced}
                onTap={onTap}
                onMove={onMove}
                onDrop={onDrop}
                onGameChange={onGameChange}
                onReady={onReady}
                onPig={onPig}
              />
            </SceneBoundary>
          </figure>

          {phase === 'dock' && !full ? (
            <div className="q-intro">
              {!note && !dock.tries.length && !pending && (
                <>
                  <span className="world-role">Staff software engineer</span>
                  <div className="q-title" aria-hidden="true">
                    Quantori
                  </div>
                  <p>
                    I built an agent that ran molecular docking jobs on
                    supercomputers.
                  </p>
                </>
              )}
              <p className="q-instruction">
                {!note && !dock.tries.length && !pending
                  ? 'Tap a fragment or drag it into a ring.'
                  : line}
              </p>
              <Agent dock={dock} note={note} onAsk={onAsk} />
            </div>
          ) : (
            <div className="q-step" aria-live="polite">
              <span>{eyebrow}</span>
              <p>{line}</p>
              {phase === 'play' && (
                <p className="sr-only">
                  Keyboard: arrows aim, Space fires, E grabs a golden capsule.
                </p>
              )}
            </div>
          )}
          {phase !== 'dock' && <PlayCover full={full} onClick={onFull} />}
          <FullscreenButton full={full} onClick={onFull} className="q-full" />
          {phase === 'dock' && full && (
            <Agent dock={dock} note={note} onAsk={onAsk} />
          )}
          {phase === 'dock' && (
            <div className="q-controls sr-only">
              {candidates.map(({ name }, i) => (
                <button
                  key={name}
                  onClick={() =>
                    dock.placed[i] === null ? onPick(i) : onMove(i, null)
                  }
                  disabled={docked || isLocked(dock, i)}
                  aria-pressed={dock.selected === i}
                >
                  {isLocked(dock, i)
                    ? `${name} binds`
                    : dock.placed[i] !== null
                      ? `Take ${name} out`
                      : `Pick ${name}`}
                </button>
              ))}
              {dock.selected !== null &&
                slots.map(({ name }, slot) => (
                  <button
                    key={name}
                    disabled={isLocked(dock, occupant(dock, slot))}
                    onClick={(event) => {
                      event.currentTarget.parentElement
                        ?.querySelector<HTMLButtonElement>(
                          '[aria-pressed="true"]',
                        )
                        ?.focus()
                      onDrop(slot)
                    }}
                  >
                    Put it in the {name} pocket
                  </button>
                ))}
            </div>
          )}
          {phase === 'papers' && !rolling && <Jigsaw onSolved={solved} />}
          {brute && (
            <output className="q-egg">
              Sometimes brute force works as well.
            </output>
          )}
          {rolling && (
            <div className="q-rolling" aria-hidden="true">
              <Page />
              <Sparks count={36} reach={340} />
            </div>
          )}
          {(phase === 'play' || phase === 'won' || phase === 'lost') && (
            <div className="q-hud">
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
            <div className="q-card q-result q-alarm">
              <span className="q-badge" aria-hidden="true">
                <Siren size={22} />
              </span>
              <div>
                <span className="q-verdict">Outbreak</span>
                <strong>Viruses incoming</strong>
                <span className="q-stats">
                  The syringe is loaded. Hold them off for {DURATION}s.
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
                  {phase === 'won' ? 'Patient saved' : 'Patient caught it'}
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
                  <RotateCcw size={14} /> From the docking
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <footer className="q-outro">
        <p>
          As a staff engineer at Quantori, I also built a shared workspace for
          70+ researchers, preclinical study software and a data platform for
          AstraZeneca.
        </p>
        <p>
          The research tools were real. The characters and puzzles are
          fictional.
        </p>
      </footer>
    </article>
  )
}
