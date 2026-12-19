'use client'

import type { StoryProps } from '../../components/project-dialog'
import { Passage } from '../../components/paths/passage'
import { bringTeamHome } from '../../components/paths/memory'
import { useGameProgress } from '../../components/use-game-progress'
import { useVisibleMotion } from '../../components/use-visible-motion'

import '@/worlds/sperasoft/sperasoft.css'
import '@/worlds/sperasoft/sperasoft-sky.css'
import '@/worlds/sperasoft/sperasoft-ramp.css'

import GameScene from './scene'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { placeReader } from '../../components/paths/journey'
import { ArrowDown, Snowflake, Sun, MoveRight } from 'lucide-react'
import { FullscreenButton, useFullscreen } from '../../components/fullscreen'
import { SceneBoundary } from '../../components/scene-boundary'
import { useGame } from './use-game'
import { Pitch } from './pitch'
import { RampControl, TrackBall } from './ramp-control'
import { squad, worldPercent } from './types'
import { START } from './course'
import { fans } from './fan-layout'
import { Night } from './night'
import { Drafting } from './drafting'
import { Cable } from './cable'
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
  const goals = game.scene.score[0]
  useEffect(() => {
    if (goals) bringTeamHome()
  }, [goals])
  useGameProgress(
    'sperasoft',
    game.scene.jump !== 'waiting' ||
      game.scene.missed ||
      game.scene.outcome !== 'setup',
    game.scene.outcome === 'won' || game.scene.outcome === 'lost'
      ? game.scene.outcome
      : null,
  )
  const world = useRef<HTMLDivElement>(null)
  const planet = useRef<HTMLDivElement>(null)
  useVisibleMotion(planet, !reduced)
  const pitch = useRef<HTMLDivElement>(null)
  const ramp = useRef<HTMLDivElement>(null)
  const studio = useRef<HTMLDivElement>(null)
  const [showRamp, setShowRamp] = useState(true)
  const [showStudio, setShowStudio] = useState(true)
  useEffect(() => {
    const top = ramp.current
    const middle = studio.current
    if (!top || !middle) return
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const set = entry.target === top ? setShowRamp : setShowStudio
          set(entry.isIntersecting)
        }
      },
      { root: top.closest('dialog'), rootMargin: '100px 0px' },
    )
    watch.observe(top)
    watch.observe(middle)
    return () => watch.disconnect()
  }, [])
  const { setPitchLive } = game
  // Visitors following the ball arrive below the ski jump. Render the field
  // on the first frame, before the observer can see the new scroll position.
  useLayoutEffect(() => {
    const page = pitch.current?.closest('dialog')
    if (!page || location.hash !== '#pitch') return
    placeReader(page)
    setPitchLive(true)
  }, [setPitchLive])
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
  const frame = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(frame)
  return (
    <article
      className="spera-story"
      data-score={debugData(game.scene.score)}
      data-clock={game.scene.clock}
      data-jump={game.scene.jump}
      data-attempt={game.scene.missed ? 'short' : undefined}
      data-paused={game.scene.paused}
      data-outcome={game.scene.outcome}
      data-arrived={game.arrived}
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
            I worked on Halo’s gameplay and editor tools, then built team
            management menus for FIFA 22.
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
            Straight to the pitch <ArrowDown size={15} aria-hidden="true" />
          </button>
        </header>
        <Cable />
        <aside className="spera-narrative spera-halo">
          <h2>Test run</h2>
          <p>
            I ran tests inside the game editor. Adjust the jump to ring the bell
            and send the ball to the stadium.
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
          data-snow={game.scene.snow || undefined}
        >
          <div
            className="spera-band"
            ref={ramp}
            aria-hidden="true"
            style={{ top: 0, bottom: 100 - worldPercent(72) + '%' }}
          />
          <div
            className="spera-band"
            ref={studio}
            aria-hidden="true"
            style={{
              top: worldPercent(84) + '%',
              bottom: 100 - worldPercent(126) + '%',
            }}
          />
          <div
            className="spera-pitch-zone"
            data-arrival="glite akts"
            ref={pitch}
            aria-hidden="true"
          />
          <figure
            className="spera-canvas"
            aria-label="A ski jump leads to a football stadium by an underground railway"
          >
            <Valley />
            <Night />
            <Drafting />
            <SceneBoundary compact onFailure={onUnavailable}>
              <GameScene
                state={game.scene}
                ramp={showRamp}
                workshop={showStudio}
                onReady={onReady}
              />
            </SceneBoundary>
          </figure>
          <aside className="spera-narrative spera-artists">
            <h2>For the artists</h2>
            <p>I linked Maya to Perforce and cut a four-hour task in half.</p>
          </aside>
          <button
            type="button"
            className="spera-season"
            aria-label="Snow on the pines"
            aria-pressed={game.scene.snow}
            style={{ top: worldPercent(108.8) + '%' }}
            onClick={game.changeSeason}
          >
            <MoveRight aria-hidden />
            <span>
              {game.scene.snow ? (
                <Sun aria-hidden />
              ) : (
                <Snowflake aria-hidden />
              )}
            </span>
          </button>
          <aside className="spera-narrative spera-fifa">
            <h2>Pick your captain</h2>
            <p>I built FIFA 22 squad menus with designers and QA.</p>
          </aside>
          {squad.map(({ kit, x, number }) => (
            <button
              key={kit}
              type="button"
              className="spera-captain"
              style={{ left: x + '%', top: worldPercent(168) + '%' }}
              aria-label={`Captain number ${number}`}
              aria-pressed={game.scene.captain === kit}
              onClick={() => game.select(kit)}
            >
              <span>{number}</span>
            </button>
          ))}
          <FullscreenButton
            full={full}
            onClick={onFull}
            className="spera-full"
          />
          {game.scene.jump === 'waiting' && (
            <i
              className="spera-glint"
              aria-hidden="true"
              style={{
                top: worldPercent(START.y - 0.92) + '%',
                left: START.x + 0.84 + '%',
              }}
            />
          )}
          <RampControl game={game} world={world} />
          <TrackBall game={game} full={full} />
          <Pitch game={game} />
          <Passage
            to="kontur"
            label="Follow the fruit seller to Kontur"
            className="spera-fruit-stall"
            carry="fruit"
            style={{ top: worldPercent(254.55) + '%' }}
          />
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
        </div>
      </div>
      <output className="sr-only" aria-live="polite">
        {game.message}
      </output>
    </article>
  )
}
