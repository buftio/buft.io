'use client'

import type { StoryProps } from '../../components/project-dialog'
import { useGameProgress } from '../../components/use-game-progress'
import { Passage } from '../../components/paths/passage'
import { remember } from '../../components/paths/memory'

import '@/worlds/kontur/kontur.css'
import '@/worlds/kontur/kontur-responsive.css'
import '@/worlds/kontur/kontur-guide.css'
import '@/worlds/kontur/kontur-ticket.css'

import Inspect from './inspect'
import World from './world'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  Coins,
  Plus,
  Landmark,
  Rocket,
  RotateCcw,
  SquareChevronUp,
  Stamp,
} from 'lucide-react'
import { FullscreenButton, useFullscreen } from '../../components/fullscreen'
import { SceneBoundary } from '../../components/scene-boundary'
import {
  boop,
  fanfare,
  pickup,
  pop,
  prepareTones,
  squeak,
} from '../../components/quantori/sound'
import {
  BANKS,
  FACTORY,
  ROCKET,
  connectBanks,
  isOpen,
  newGame,
  register,
} from './factory'
import { cheer, chink, gate, lift, nag, thud } from './sound'
import type { Look } from './input'
import type { Signal } from './world'
import { snap, stepOf } from './ticket'
import { useTurnFocus } from './use-turn-focus'
import { nextJob, perform } from './orders'

const subscribeCoarse = (onChange: () => void) => {
  const query = window.matchMedia('(pointer: coarse)')
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isCoarse = () => window.matchMedia('(pointer: coarse)').matches

const sounds: Record<Signal, () => void> = {
  sold: pop,
  denied: boop,
  back: () => {},
  built: squeak,
  coin: chink,
  broke: boop,
  lift,
}

export default function KonturStory({
  reduced,
  onReady,
  onUnavailable,
}: StoryProps) {
  const [first] = useState(newGame)
  const game = useRef(first)
  const [state, setState] = useState(() => snap(first))
  useGameProgress('kontur', state.registered, state.launched ? 'won' : null)
  const [round, setRound] = useState(0)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onChange = useCallback(() => {
    const next = snap(game.current)
    setState((old) => {
      if (!old.launched && next.launched) fanfare()
      if (next.openings > old.openings) (next.openings === 1 ? cheer : gate)()
      return JSON.stringify(old) === JSON.stringify(next) ? old : next
    })
  }, [])
  const [broke, setBroke] = useState(0)
  const [look, setLook] = useState<Look | null>(null)
  const [stamped, setStamped] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const port = useRef<HTMLAnchorElement>(null)
  const guide = useRef<HTMLDivElement>(null)
  useTurnFocus(stage)
  const [full, onFull] = useFullscreen(stage)
  const close = useCallback(() => setLook(null), [])
  const onSignal = useCallback((signal: Signal) => {
    if (signal === 'denied' && !isOpen(game.current)) nag()
    else sounds[signal]()
    if (signal === 'broke') setBroke((n) => n + 1)
  }, [])
  const stamp = useCallback(() => {
    if (game.current.registered || timers.current.length) return
    void prepareTones()
    setStamped(true)
    timers.current = [
      window.setTimeout(thud, 260),
      window.setTimeout(
        () => {
          register(game.current)
          remember('trading')
          pickup()
          timers.current = []
          onChange()
        },
        reduced ? 350 : 1100,
      ),
    ]
  }, [onChange, reduced])
  const restart = () => {
    if (full) onFull()
    game.current = newGame()
    setState(snap(game.current))
    setBroke(0)
    setLook(null)
    setStamped(false)
    setRound((n) => n + 1)
  }

  const touch = useSyncExternalStore(subscribeCoarse, isCoarse, () => false)
  const [eyebrow, line] = stepOf(state, touch)
  const debrief = state.imported && !state.link && !state.needsPermit
  return (
    <article
      className="k-story"
      data-playing={state.registered ? '' : undefined}
    >
      <header className={state.registered ? 'sr-only' : 'k-intro'}>
        <div>
          <span>Software engineer</span>
          <h1 id="project-heading">Kontur</h1>
        </div>
        <p>
          I built online registration for new businesses. Stamp the form to open
          yours.
        </p>
      </header>
      <div
        className="k-stage"
        ref={stage}
        data-full={full ? '' : undefined}
        data-flight={state.inFlight && !reduced ? '' : undefined}
      >
        <figure aria-label="A small clay factory: a shop, a tax office, a border with customs, and a rocket site">
          <SceneBoundary compact onFailure={onUnavailable}>
            <World
              key={round}
              game={game}
              guide={guide}
              port={port}
              onChange={onChange}
              onSignal={onSignal}
              onStamp={stamp}
              onInspect={setLook}
              inspecting={look !== null}
              registered={state.registered}
              stamped={stamped}
              onReady={onReady}
              reduced={reduced}
            />
          </SceneBoundary>
        </figure>
        <Passage
          pin={port}
          label="Follow the train carrying oranges to MarketData harbor"
          className="k-harbor"
          carry="train"
          to="marketdata"
        />
        <div className="k-guide" ref={guide} hidden>
          <i aria-hidden />
          <b aria-hidden />
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              const g = game.current
              const job = nextJob(g)
              if (job && perform(g, job)) {
                onSignal('route' in job ? 'built' : 'sold')
                onChange()
              }
            }}
          >
            <Plus aria-hidden size={21} />
          </button>
        </div>
        <div
          className={
            state.launched
              ? 'k-step is-done'
              : !state.registered
                ? `k-step is-intro${stamped ? ' is-stamped' : ''}`
                : 'k-step'
          }
          aria-live="polite"
          data-paid={state.paid || undefined}
        >
          <span>
            {state.launched ? 'Customs · ' + ROCKET + '/' + ROCKET : eyebrow}
          </span>
          {state.launched ? (
            <>
              <strong className="k-paid">Cleared for orbit</strong>
              <p>
                I wrote Kontur’s customs logs. QA could find bugs twice as fast
                without waiting for a developer.
              </p>
              <button onClick={restart}>
                <RotateCcw size={14} /> Play again
              </button>
            </>
          ) : (
            <p className={debrief ? 'k-filing' : undefined}>
              {debrief
                ? 'Customs cleared. The shop is sending diamonds to the launch pad.'
                : line}
            </p>
          )}
          {state.paid && <strong className="k-paid">Paid</strong>}
          {state.sold && !state.minted && (
            <div className="k-receipt">
              <span data-paid={state.pressing || state.gray === 2 || undefined}>
                {state.pressing ? 2 : state.gray}/2 coins
              </span>
              <span
                data-paid={state.pressing || state.paper === 1 || undefined}
              >
                {state.pressing ? 1 : state.paper}/1 sheet
              </span>
            </div>
          )}
          {!state.registered && (
            <>
              <button className="k-stamp" disabled={stamped} onClick={stamp}>
                <Stamp size={18} /> Open for business
              </button>
              {stamped && <i className="k-approved">Approved</i>}
            </>
          )}
        </div>
        {state.imported && !debrief && !state.launched && (
          <p className="k-note">
            I wrote the customs logs. QA found bugs twice as fast without
            waiting for a developer.
          </p>
        )}
        {state.registered && (
          <FullscreenButton full={full} onClick={onFull} className="k-full" />
        )}
        {look && (
          <Inspect game={game} look={look} reduced={reduced} onClose={close} />
        )}
        {state.registered && (
          <div className="k-hud">
            <span className="k-wallet" aria-label={`${state.wallet} gold`}>
              <Coins size={15} /> {state.wallet}
            </span>
            {state.minted && (
              <span
                key={broke}
                className={
                  broke ? 'k-wallet k-tiles is-broke' : 'k-wallet k-tiles'
                }
                aria-label={`${state.tiles} belt tiles`}
              >
                <SquareChevronUp size={15} /> {state.tiles}
                {broke > 0 && !state.tiles && (
                  <em>Drop gold into the factory</em>
                )}
              </span>
            )}
            {state.minted && !state.banks && state.wallet >= BANKS && (
              <button
                className="k-buy"
                onClick={() => {
                  connectBanks(game.current)
                  pickup()
                  onChange()
                }}
              >
                <Landmark size={14} /> Connect banks · {BANKS}
              </button>
            )}
            {state.opened && (
              <span className={state.gate ? 'is-open' : 'is-closed'}>
                Gate {state.gate ? `${state.gate}s` : 'closed'}
              </span>
            )}
            {state.rocket >= FACTORY && (
              <span>
                <Rocket size={14} /> {state.rocket}/{ROCKET}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
