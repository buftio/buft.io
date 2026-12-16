'use client'

import { useGameProgress } from '../use-game-progress'

import '@/app/kontur.css'
import '@/app/kontur-responsive.css'
import '@/app/kontur-guide.css'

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
  Landmark,
  Rocket,
  RotateCcw,
  SquareChevronUp,
  Stamp,
} from 'lucide-react'
import { FullscreenButton, useFullscreen } from '../fullscreen'
import { SceneBoundary } from '../scene-boundary'
import {
  boop,
  fanfare,
  pickup,
  pop,
  prepareTones,
  squeak,
} from '../quantori/sound'
import {
  BANKS,
  FACTORY,
  ROCKET,
  connectBanks,
  isOpen,
  newGame,
  register,
  type Game,
} from './factory'
import { cheer, chink, gate, lift, nag, thud } from './sound'
import type { Look } from './input'
import type { Signal } from './world'
import { key } from './map'

type Snapshot = {
  wallet: number
  tiles: number
  registered: boolean
  sold: boolean
  minted: boolean
  gray: number
  paper: number
  pressing: boolean
  hasCoin: boolean
  built: number
  banks: boolean
  gate: number
  opened: boolean
  imported: boolean
  openings: number
  rocket: number
  launched: boolean
}

const snap = (game: Game): Snapshot => ({
  wallet: game.wallet,
  tiles: game.tiles,
  registered: game.registered,
  sold: game.sold,
  minted: game.minted,
  gray: game.minted ? 0 : Math.min(game.tax.gray, 2),
  paper: game.minted ? 0 : Math.min(game.tax.paper, 1),
  pressing: !game.minted && game.tax.until >= 0,
  hasCoin:
    !game.minted &&
    (game.held?.item.kind === 'gray' || !!game.piles.get(key(5, 3))?.length),
  built: game.built,
  banks: game.banks,
  gate: Math.max(0, Math.ceil(game.gate - game.time)),
  opened: game.opened,
  imported: game.imported,
  openings: game.openings,
  rocket: game.rocket,
  launched: game.launched,
})

const subscribeCoarse = (onChange: () => void) => {
  const query = window.matchMedia('(pointer: coarse)')
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isCoarse = () => window.matchMedia('(pointer: coarse)').matches

function stepOf(s: Snapshot, touch: boolean): [string, string] {
  if (!s.registered)
    return ['01 · Start a business', 'Open the factory on your empty lot.']
  if (!s.sold)
    return [
      '01 · Make your first sale',
      `Drag goods to the shop, or tap the goods and then the shop. ${touch ? 'Hold' : 'Right-click'} to inspect.`,
    ]
  if (!s.minted)
    return [
      '02 · Mint a gold coin',
      s.pressing
        ? 'Payment received. The tax office is minting your gold.'
        : s.gray === 2
          ? 'Bring a sheet from your business to the tax office.'
          : s.hasCoin
            ? 'Take a gray coin from the shop to the tax office.'
            : 'Sell another item at the shop to earn a gray coin.',
    ]
  if (!s.built)
    return [
      '03 · Automate deliveries',
      s.tiles
        ? 'Drag a tile from the belt factory to the end of your belt. Tap the tile to turn it.'
        : 'Take a gold coin to the belt factory to make a conveyor tile.',
    ]
  if (!s.banks)
    return [
      '03 · Connect the banks',
      `Extend belts to the shop and tax office. Deposit ${BANKS} gold at the bank to speed up tax payments.`,
    ]
  if (!s.opened)
    return [
      '04 · Open customs',
      'Drop one gold coin at the border booth to open the gate for six seconds.',
    ]
  if (s.rocket < FACTORY)
    return [
      `04 · Rocket factory · ${s.rocket}/${FACTORY}`,
      'Take imports through the open gate to the shop. Bring five diamonds to the launch pad.',
    ]
  return [
    '05 · Launch the rocket',
    `Feed the rocket ${ROCKET} diamonds. Keep the gate paid and let the factory run.`,
  ]
}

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
}: {
  reduced: boolean
  onReady: () => void
}) {
  const game = useRef(newGame())
  const [state, setState] = useState(() => snap(newGame()))
  useGameProgress('kontur', state.registered, state.launched ? 'won' : null)
  const [failed, setFailed] = useState(false)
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
  const guide = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(stage)
  const close = useCallback(() => setLook(null), [])
  const onSignal = useCallback((signal: Signal) => {
    if (signal === 'denied' && !isOpen(game.current)) nag()
    else sounds[signal]()
    if (signal === 'broke') setBroke((n) => n + 1)
  }, [])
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
          I built Russia’s first online business registration service, a tax
          payment API and SDKs for three banks, and customs logs that halved the
          time to find bugs.
        </p>
      </header>
      {failed ? (
        <p className="k-fallback">{line}</p>
      ) : (
        <div className="k-stage" ref={stage} data-full={full ? '' : undefined}>
          <figure aria-label="A small clay factory: a shop, a tax office, a border with customs, and a rocket site">
            <SceneBoundary
              compact
              onFailure={() => {
                setFailed(true)
                onReady()
              }}
            >
              <World
                key={round}
                game={game}
                guide={guide}
                onChange={onChange}
                onSignal={onSignal}
                onInspect={setLook}
                inspecting={look !== null}
                registered={state.registered}
                stamped={stamped}
                onReady={onReady}
                reduced={reduced}
              />
            </SceneBoundary>
          </figure>
          <div className="k-guide" ref={guide} aria-hidden hidden>
            <i />
            <b />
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
          >
            <span>{state.launched ? 'Liftoff' : eyebrow}</span>
            {state.launched ? (
              <>
                <strong>Everything runs</strong>
                <p>
                  Useful software disappears into the task it helps you finish.
                  The factory keeps going without you.
                </p>
                <button onClick={restart}>
                  <RotateCcw size={14} /> Play again
                </button>
              </>
            ) : (
              <p>{line}</p>
            )}
            {state.sold && !state.minted && (
              <div className="k-receipt">
                <span
                  data-paid={state.pressing || state.gray === 2 || undefined}
                >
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
                <button
                  className="k-stamp"
                  disabled={stamped}
                  onClick={() => {
                    void prepareTones()
                    setStamped(true)
                    timers.current = [
                      window.setTimeout(thud, 260),
                      window.setTimeout(() => {
                        register(game.current)
                        pickup()
                        onChange()
                      }, 1100),
                    ]
                  }}
                >
                  <Stamp size={18} /> Register business
                </button>
                {stamped && <i className="k-approved">Approved</i>}
              </>
            )}
          </div>
          {state.imported && (
            <p className="k-note">
              The shop, the goods, and the rocket are made up. The registration
              service, the bank API, and the customs logs were real.
            </p>
          )}
          {state.registered && (
            <FullscreenButton full={full} onClick={onFull} className="k-full" />
          )}
          {look && (
            <Inspect
              game={game}
              look={look}
              reduced={reduced}
              onClose={close}
            />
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
              {state.built > 0 && !state.banks && (
                <button
                  className="k-buy"
                  disabled={state.wallet < BANKS}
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
      )}
    </article>
  )
}
