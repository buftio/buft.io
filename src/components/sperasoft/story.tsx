'use client'

import type { StoryProps } from '../project-dialog'
import { useGameProgress } from '../use-game-progress'
import { useVisibleMotion } from '../use-visible-motion'

import '@/app/sperasoft.css'
import '@/app/sperasoft-sky.css'

import GameScene from './scene'
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { ArrowDown, StepForward } from 'lucide-react'
import { FullscreenButton, useFullscreen } from '../fullscreen'
import { SceneBoundary } from '../scene-boundary'
import { useGame } from './use-game'
import { clamp } from './game'
import { Pitch } from './pitch'
import { JumpDream } from './jump-dream'
import { WORLD_HEIGHT, WORLD_TOP, worldPercent, type Point } from './types'
import { fans } from './fan-layout'
import { Valley } from './valley'
import { LooseBalls } from './loose-balls'

const debugData = (value: unknown) =>
  process.env.NODE_ENV === 'development' ? JSON.stringify(value) : undefined

function Pennant({ side }: { side: 'home' | 'away' }) {
  const flag = useRef<HTMLSpanElement>(null)
  useVisibleMotion(flag)
  return (
    <span
      ref={flag}
      className={`spera-pennant is-${side}`}
      aria-hidden="true"
    />
  )
}

export default function SperasoftStory({
  reduced,
  onReady,
  onUnavailable,
}: StoryProps) {
  const game = useGame(reduced)
  useGameProgress(
    'sperasoft',
    !!game.scene.grenade ||
      game.scene.throwProgress > 0 ||
      game.scene.gate > 0 ||
      game.scene.outcome !== 'setup',
    game.scene.outcome === 'won' || game.scene.outcome === 'lost'
      ? game.scene.outcome
      : null,
  )
  const world = useRef<HTMLDivElement>(null)
  const planet = useRef<HTMLDivElement>(null)
  useVisibleMotion(planet, !reduced)
  const pitch = useRef<HTMLDivElement>(null)
  const { setPitchLive } = game
  useEffect(() => {
    const zone = pitch.current
    if (!zone) return
    // Give the stadium a head start before it crosses the bottom edge.
    const watch = new IntersectionObserver(
      ([entry]) => setPitchLive(entry.isIntersecting),
      { root: zone.closest('dialog'), rootMargin: '0px 0px 650px' },
    )
    watch.observe(zone)
    return () => watch.disconnect()
  }, [setPitchLive])
  const [scrolled, setScrolled] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(frame)
  const released = game.scene.gate >= 1
  const canThrow =
    !game.scene.grenade &&
    game.scene.trooper.grounded &&
    !game.scene.walking &&
    game.scene.gate === 0 &&
    (game.scene.throwCharging || game.scene.throwProgress === 0)
  useEffect(() => {
    if (!released) return
    const dialog = world.current?.closest('dialog')
    const hide = () => setScrolled(true)
    dialog?.addEventListener('scroll', hide, { once: true })
    return () => dialog?.removeEventListener('scroll', hide)
  }, [released])
  const drag = useRef<(Point & { pointerId: number }) | null>(null)
  const keyboardAim = useRef({ x: 44, y: -38 })
  const point = (event: PointerEvent): Point => {
    const rect = world.current!.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * WORLD_HEIGHT + WORLD_TOP,
    }
  }
  const aimFrom = (event: PointerEvent) => {
    if (drag.current?.pointerId !== event.pointerId) return
    const current = point(event)
    keyboardAim.current = {
      x: clamp((drag.current.x - current.x) * 3, -40, 66),
      y: clamp((drag.current.y - current.y) * 3, -62, -4),
    }
    game.aim(
      keyboardAim.current,
      (Math.hypot(drag.current.x - current.x, drag.current.y - current.y) * 3) /
        70,
    )
  }
  return (
    <article
      className="spera-story"
      data-score={debugData(game.scene.score)}
      data-clock={game.scene.clock}
      data-wall={game.scene.wallBroken ? 'open' : 'intact'}
      data-trooper={debugData(game.scene.trooper)}
      data-gate={game.scene.gate}
      data-bricks={game.scene.wallBricks.length}
      data-paused={game.scene.paused}
      data-outcome={game.scene.outcome}
      data-arrived={game.arrived}
      data-exploding={!!game.scene.explosion}
      data-throw-progress={game.scene.throwProgress}
      data-throw-charging={game.scene.throwCharging}
      data-throw-strength={game.scene.throwStrength}
      data-ball={debugData(game.scene.football)}
      data-keeper={debugData(game.scene.keeper)}
      data-player={debugData(game.scene.player)}
      data-balls={debugData(game.scene.balls)}
      data-fan-pokes={debugData(game.scene.fanPokes)}
    >
      <div className="spera-sky">
        <div className="spera-planet" ref={planet} aria-hidden="true">
          <div className="spera-orbit">
            <i />
          </div>
        </div>
        <header className="spera-intro">
          <span>Software engineer</span>
          <h1 id="project-heading">Sperasoft</h1>
          <p>
            I built gameplay and artist tools for Halo and team management
            systems for FIFA 2022.
          </p>
          <button
            className="spera-to-match"
            onClick={() => {
              pitch.current?.scrollIntoView({
                block: 'center',
                behavior: reduced ? 'instant' : 'smooth',
              })
              world.current
                ?.querySelector<HTMLButtonElement>('.spera-match button')
                ?.focus({ preventScroll: true })
            }}
          >
            Go to football <ArrowDown size={15} aria-hidden="true" />
          </button>
        </header>
        <aside className="spera-narrative spera-halo">
          <h3>Behind the throw</h3>
          <p>
            Grenades were one example. I built the editor tools designers used
            to set up how they behave, and an in-engine testing framework that
            kept the editor stable. Drag back on the trooper to throw.
          </p>
        </aside>
      </div>
      <div
        className="spera-frame"
        ref={frame}
        data-full={full ? '' : undefined}
      >
        <div
          className="spera-world"
          ref={world}
          data-floodlights={game.scene.pitchLive || undefined}
        >
          <div className="spera-pitch-zone" ref={pitch} aria-hidden="true" />
          <figure
            className="spera-canvas"
            aria-label="Grenade playground connected by football chutes to a stadium"
          >
            <Valley />
            <SceneBoundary compact onFailure={onUnavailable}>
              <GameScene state={game.scene} onReady={onReady} />
            </SceneBoundary>
          </figure>
          <aside className="spera-narrative spera-artists">
            <h3>For the artists</h3>
            <p>
              My Maya and Perforce integrations cut a typical art task from 4
              hours to 2.
            </p>
          </aside>
          <aside className="spera-narrative spera-fifa">
            <h3>Over to FIFA</h3>
            <p>
              On FIFA 2022 I worked with designers and QA on how players manage
              their team.
            </p>
          </aside>
          {!released && (
            <span className="spera-sign" aria-hidden="true">
              get there
              <ArrowDown size={16} />
            </span>
          )}
          <FullscreenButton
            full={full}
            onClick={onFull}
            className="spera-full"
          />
          <div className="spera-tools">
            {reduced && released && (
              <button
                className="spera-icon"
                aria-label="Advance footballs"
                onClick={game.advance}
              >
                <StepForward size={22} />
              </button>
            )}
          </div>
          <JumpDream scene={game.scene} />
          <button
            className="spera-throw-area"
            aria-label="Throw grenade. Drag back and release, or aim with arrow keys and press Enter."
            disabled={!canThrow}
            style={
              {
                '--tx': `${game.scene.trooper.x}%`,
                '--ty': `${worldPercent(game.scene.trooper.y)}%`,
              } as CSSProperties
            }
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              if (drag.current) return
              drag.current = { ...point(event), pointerId: event.pointerId }
              game.aim(keyboardAim.current, 0)
            }}
            onPointerMove={aimFrom}
            onPointerUp={(event) => {
              if (drag.current?.pointerId !== event.pointerId) return
              aimFrom(event)
              drag.current = null
              game.throwGrenade()
            }}
            onLostPointerCapture={(event) => {
              if (drag.current?.pointerId !== event.pointerId) return
              drag.current = null
              game.cancelThrow()
            }}
            onPointerCancel={(event) => {
              if (drag.current?.pointerId !== event.pointerId) return
              drag.current = null
              game.cancelThrow()
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                drag.current = null
                game.cancelThrow()
                return
              }
              const shift = {
                ArrowLeft: [-3, 0],
                ArrowRight: [3, 0],
                ArrowUp: [0, -3],
                ArrowDown: [0, 3],
              }[event.key]
              if (shift) {
                event.preventDefault()
                keyboardAim.current = {
                  x: clamp(keyboardAim.current.x + shift[0], -40, 66),
                  y: clamp(keyboardAim.current.y + shift[1], -62, -4),
                }
                game.aim(keyboardAim.current)
              }
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                game.throwGrenade()
              }
            }}
          />
          <Pitch game={game} />
          <LooseBalls
            balls={game.scene.balls}
            world={world}
            grab={game.grabBall}
            move={game.moveBall}
            drop={game.dropBall}
          />
          {fans.map((fan, id) => (
            <button
              key={id}
              className="spera-fan-hit"
              aria-label={
                reduced
                  ? `Poke fan ${id + 1}`
                  : `Start a wave with fan ${id + 1}`
              }
              data-fan={id}
              style={{
                left: `${fan.x.toFixed(2)}%`,
                top: `${worldPercent(fan.y - 1.6)}%`,
              }}
              onClick={() => game.pokeFan(id)}
            >
              {fan.flag && <Pennant side={fan.flag} />}
            </button>
          ))}
          {(game.scene.outcome === 'won' || game.scene.outcome === 'lost') && (
            <aside className="spera-narrative spera-ending">
              <h3>Full time</h3>
              <p>
                Most of what I built at Sperasoft was for the people making the
                game: designers, artists, and QA.
              </p>
            </aside>
          )}
        </div>
      </div>
      {released && !scrolled && (
        <span className="spera-scroll-cue" aria-hidden="true">
          <ArrowDown size={26} />
        </span>
      )}
      <output className="sr-only" aria-live="polite">
        {game.message}
      </output>
    </article>
  )
}
