'use client'

import type { StoryProps } from '../../components/project-dialog'
import { useGameProgress } from '../../components/use-game-progress'

import '@/worlds/epam/epam.css'
import '@/worlds/epam/epam-scan.css'

import { preload } from 'react-dom'
import World from './world'
import { Atlas, places } from './atlas'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ZoomCommand } from './controls'
import { Divider } from './comparison'
import { Observer } from '../../cameos/microscope/observer'
import { Eyepiece } from '../../cameos/microscope/eyepiece'
import { WoolRun } from './wool-run'
import { Stage } from './stage'
import {
  ChevronUp,
  ScanSearch,
  ChevronsRight,
  Droplet,
  Plus,
  Minus,
  Focus,
} from 'lucide-react'
import { FullscreenButton, useFullscreen } from '../../components/fullscreen'
import { SceneBoundary } from '../../components/scene-boundary'
import { Passage } from '../../components/paths/passage'
import {
  fitView,
  loadSlide,
  SLIDE_URL,
  scaleBar,
  type SlideMeta,
  type View,
} from './slide-data'
import { MINE, POST, SCAN } from './war/build'
import type { Status } from './war/war'
import { Victory } from './victory'

const COOLDOWN = 2
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const subscribeCoarse = (onChange: () => void) => {
  const query = window.matchMedia('(pointer: coarse)')
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isCoarse = () => window.matchMedia('(pointer: coarse)').matches

export default function EpamStory({
  reduced,
  onReady,
  onUnavailable,
}: StoryProps) {
  if (typeof window === 'undefined')
    preload(SLIDE_URL + '/slide.json', {
      as: 'fetch',
      crossOrigin: 'anonymous',
    })
  const [meta, setMeta] = useState<SlideMeta | null>(null)
  const touch = useSyncExternalStore(subscribeCoarse, isCoarse, () => false)
  const [terrain, setTerrain] = useState<'idle' | 'requested' | 'failed'>(
    'idle',
  )
  const [scan, setScan] = useState(0)
  const [round, setRound] = useState(0)
  const [status, setStatus] = useState<Status | null>(null)
  useGameProgress(
    'epam',
    scan > 0 && !!status,
    status?.won != null ? 'won' : null,
  )
  const [ready, setReady] = useState(0)
  const [more, setMore] = useState(false)
  const [opening, setOpening] = useState(false)
  const [comparing, setComparing] = useState(false)
  const cut = useRef(0)
  const showSlide = useCallback((x: number) => {
    cut.current = x
  }, [])
  const [index, visit] = useState<number | null>(null)
  const onLand = useCallback(() => setOpening(false), [])
  const visiting = index === null ? null : places[index]
  useEffect(() => {
    if (!opening && !visiting) return
    const exit = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      if (visiting) {
        setComparing(false)
        visit(null)
      } else setOpening(false)
    }
    window.addEventListener('keydown', exit, true)
    return () => window.removeEventListener('keydown', exit, true)
  }, [opening, visiting])
  const stage = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(stage)
  const mill = useRef<HTMLAnchorElement>(null)
  const millStop =
    status &&
    !opening &&
    !comparing &&
    !full &&
    visiting?.id === 'weavers-quarter'
      ? mill
      : null
  const zoom = useRef<ZoomCommand | null>(null)
  const advance = status?.lighthouses === 1 && !!status.mines
  useEffect(() => {
    if (!advance || visiting) return
    const timer = window.setTimeout(() => zoom.current?.('frontier'), 1050)
    return () => window.clearTimeout(timer)
  }, [advance, visiting])
  const bar = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let subscribed = true
    loadSlide()
      .then((meta) => {
        if (subscribed) setMeta(meta)
      })
      .catch(() => {
        if (subscribed) onUnavailable()
      })
    return () => {
      subscribed = false
    }
  }, [onUnavailable])

  useEffect(() => {
    if (!meta || terrain !== 'idle') return
    const request = () => setTerrain('requested')
    if (!('requestIdleCallback' in window)) {
      const timer = setTimeout(request, 1500)
      return () => clearTimeout(timer)
    }
    const id = requestIdleCallback(request, { timeout: 3000 })
    return () => cancelIdleCallback(id)
  }, [meta, terrain])

  const onView = useCallback(
    (view: View, shot: string) => {
      if (stage.current && stage.current.dataset.shot !== shot)
        stage.current.dataset.shot = shot
      if (!meta) return
      const { px, label: text } = scaleBar(meta.mpp, view.scale)
      const width = `${px}px`
      if (bar.current && bar.current.style.width !== width)
        bar.current.style.width = width
      if (label.current && label.current.textContent !== text)
        label.current.textContent = text
    },
    [meta],
  )

  const cooldown =
    status && status.time < ready ? Math.ceil(ready - status.time) : 0
  const broke = !!status && status.fat < SCAN
  const preparing = scan > 0 && !status
  let scanLabel = 'Look inside'
  if (terrain === 'failed') scanLabel = 'Try again'
  else if (preparing) scanLabel = 'Preparing…'
  else if (broke) scanLabel = `Need ${SCAN} fat`
  else if (scan) scanLabel = `Scan · ${SCAN} fat`

  const onStatus = useCallback((next: Status) => setStatus(next), [])

  const onTerrainError = useCallback(() => {
    setOpening(false)
    setTerrain('failed')
    setScan(0)
  }, [])

  const onScan = () => {
    if (opening) return
    if (!scan) setOpening(!reduced)
    const lens = stage.current?.querySelector('figure')
    if (lens && !scan && !reduced && stage.current && meta) {
      const { width, height, x, y } = stage.current.getBoundingClientRect()
      const box = lens.getBoundingClientRect()
      const dx = box.x - x + (box.width - width) / 2
      const dy = box.y - y + (box.height - height) / 2
      const ratio =
        fitView(meta, box.width, box.height).scale /
        fitView(meta, width, height).scale
      const aperture = box.width * 0.48
      const radius = Math.max(width, height) * 0.74
      const timing = { duration: 540, easing: 'cubic-bezier(.4,0,.2,1)' }
      lens.animate(
        [
          {
            clipPath: `circle(${aperture}px at ${width / 2 + dx}px ${height / 2 + dy}px)`,
          },
          { clipPath: `circle(${radius}px at 50% 50%)` },
        ],
        timing,
      )
      const canvas = lens.querySelector('canvas')
      if (canvas) {
        // Keep the square preview at its original size until WebGL has resized.
        canvas.style.scale = String(1 / ratio)
        canvas.parentElement?.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${ratio})` },
            { transform: 'translate(0, 0) scale(1)' },
          ],
          timing,
        )
      }
      stage.current.querySelector('.e-objective')?.animate(
        [
          { opacity: 1, transform: 'translate(0, 0) scale(1)' },
          {
            opacity: 0,
            transform: `translate(${-dx}px, ${-dy}px) scale(${radius / aperture})`,
          },
        ],
        { ...timing, fill: 'forwards' },
      )
    }
    setTerrain('requested')
    setScan((n) => n + 1)
    setReady((status?.time ?? 0) + COOLDOWN)
  }

  const onReplay = () => {
    visit(null)
    setMore(false)
    zoom.current?.('fit')
    setRound((n) => n + 1)
    setStatus(null)
    setScan((n) => n + 1)
    setReady(COOLDOWN)
  }

  return (
    <article className="e-story" data-playing={scan ? '' : undefined}>
      <header className="e-intro">
        <span className="world-role">Software engineer</span>
        <h1 id="project-heading">EPAM</h1>
        <p>
          I built a viewer so 30+ scientists could search and annotate thousands
          of <span style={{ whiteSpace: 'nowrap' }}>10–30 GB</span> slides
          together. I hid a kingdom in this one.
        </p>
      </header>
      <div
        className="e-stage"
        ref={stage}
        data-visiting={visiting ? '' : undefined}
        data-opening={opening && status ? '' : undefined}
        data-full={full ? '' : undefined}
      >
        {(!scan || opening) && <Stage />}
        <figure aria-label="A microscope slide of a lymph node">
          <SceneBoundary compact onFailure={onUnavailable}>
            {meta && (
              <World
                meta={meta}
                zoom={zoom}
                prepare={terrain === 'requested'}
                scan={scan}
                round={round}
                reduced={reduced}
                onView={onView}
                opening={opening}
                millStop={millStop}
                cut={visiting && comparing ? cut : null}
                visiting={visiting}
                onLand={onLand}
                onReady={onReady}
                onStatus={onStatus}
                onTerrainError={onTerrainError}
              />
            )}
          </SceneBoundary>
        </figure>
        {visiting && comparing && (
          <Divider onChange={showSlide} reduced={reduced} />
        )}
        {millStop && (
          <Passage
            to="akts"
            label="Visit the AKTS mill from the Weavers’ Quarter"
            className="e-quarter-mill"
            carry="rug"
            pin={millStop}
          />
        )}
        {(!scan || opening) && (
          <div className="e-objective">
            <Eyepiece active={!scan && !reduced} />
          </div>
        )}
        {status && !opening && (
          <fieldset className="e-zoom" aria-label="Slide magnification">
            <button
              type="button"
              aria-label="Zoom in"
              title="Zoom in"
              onClick={() => zoom.current?.('in')}
            >
              <Plus size={18} />
            </button>
            <button
              type="button"
              aria-label={visiting ? 'Center this place' : 'Fit entire slide'}
              title={visiting ? 'Center this place' : 'Fit entire slide'}
              onClick={() => zoom.current?.('fit')}
            >
              <Focus size={17} />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              title="Zoom out"
              onClick={() => zoom.current?.('out')}
            >
              <Minus size={18} />
            </button>
          </fieldset>
        )}
        {opening && status && (
          <>
            <button className="e-skip" type="button" onClick={onLand}>
              Skip <ChevronsRight aria-hidden size={17} />
            </button>
            <div className="e-title e-castle" aria-hidden="true">
              <span>The last lit castle</span>Dawnhold
            </div>
            <div className="e-title e-blight" aria-hidden="true">
              <span>The spreading curse</span>The Blight
            </div>
          </>
        )}
        {status && !opening && (
          <Atlas
            index={index}
            comparing={comparing}
            toggle={() => setComparing((v) => !v)}
            visit={(i) => {
              setComparing(false)
              visit(i)
            }}
          />
        )}
        {status?.won != null && (
          <Victory
            key={round}
            status={status}
            time={clock(status.won)}
            onReplay={onReplay}
          />
        )}
        {status && !opening && (
          <FullscreenButton full={full} onClick={onFull} className="e-full" />
        )}
        <div
          className="e-hud"
          hidden={!!visiting || (opening && !!status)}
          data-more={more ? '' : undefined}
        >
          <div className="e-command">
            {status &&
              !opening &&
              status.lighthouses < 2 &&
              status.won == null &&
              !more && (
                <p className="e-first" aria-live="polite">
                  {!status.mines
                    ? 'Mine a gold pool to fuel the lights.'
                    : !status.lighthouses
                      ? 'Light a beacon at the edge of the ring.'
                      : 'Surround the dark islands with light.'}
                </p>
              )}
            <button
              type="button"
              className="e-scan"
              onClick={onScan}
              disabled={preparing || opening || cooldown > 0 || broke}
            >
              {scan ? (
                <ScanSearch className="e-scan-icon" size={16} aria-hidden />
              ) : (
                <Observer className="e-scan-icon" />
              )}
              <span className="e-scan-label">{scanLabel}</span>
            </button>
            {status && !opening && (
              <p className="e-war">
                <span className="e-long">
                  {status.contained} of {status.tumors} contained
                </span>
                <span className="e-short">
                  {status.contained}/{status.tumors}
                </span>
              </p>
            )}
            {status && !opening && (
              <p
                className="e-count"
                data-warriors={status.warriors}
                data-crowd={status.crowd}
                data-fallen={status.fallen}
                data-shown-fallen={status.shownFallen}
                data-shown-eaten={status.shownEaten}
                data-lost={status.lost}
              >
                <span>{clock(status.won ?? status.time)}</span>
                <span>{status.corrupted.toFixed(2)} mm² corrupted</span>
                <span>{status.warriors} warriors</span>
                <span>{status.fallen} fallen</span>
                <span>
                  Lighthouse {POST} · Mine {MINE}
                </span>
                <span>
                  {touch ? 'Hold' : 'Right-click'} a landmark to inspect it.
                </span>
                <span>
                  {(status.villagers - status.lost).toLocaleString('en')}{' '}
                  villagers safe
                </span>
              </p>
            )}
            {status && !opening && (
              <p className="e-meter" data-fat={Math.floor(status.fat)}>
                <span className="e-fat">
                  <Droplet size={15} fill="currentColor" />
                  {Math.floor(status.fat)} fat
                </span>
                <span>
                  {status.income >= 0 ? '+' : ''}
                  {status.income.toFixed(1)}/s
                </span>
              </p>
            )}
            {status && !opening && (
              <button
                type="button"
                className="e-more"
                onClick={() => setMore((m) => !m)}
                aria-expanded={more}
                aria-label={more ? 'Fewer stats' : 'More stats'}
              >
                <ChevronUp size={16} />
              </button>
            )}
          </div>
          <div className="e-scale" aria-hidden>
            <span className="e-bar" ref={bar} />
            <span ref={label} />
          </div>
        </div>
        {!scan && <WoolRun reduced={reduced} />}
        <p className="e-credit">
          CAMELYON16 tumor_091 · Radboud UMC and UMC Utrecht, CC0. Pathologists
          drew the outlines. I added the spreading curse.
        </p>
      </div>
    </article>
  )
}
