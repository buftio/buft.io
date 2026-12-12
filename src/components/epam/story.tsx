'use client'

import { useGameProgress } from '../use-game-progress'

import '@/app/epam.css'
import '@/app/epam-scan.css'

import { preload } from 'react-dom'
import World from './world'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ZoomCommand } from './controls'
import { Eyepiece } from './eyepiece'
import { ChevronUp, ScanSearch, Plus, Minus, Focus } from 'lucide-react'
import { FullscreenButton, useFullscreen } from '../fullscreen'
import { SceneBoundary } from '../scene-boundary'
import {
  loadSlide,
  SLIDE_URL,
  mb,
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
}: {
  reduced: boolean
  onReady: () => void
}) {
  preload(SLIDE_URL + '/slide.json', { as: 'fetch', crossOrigin: 'anonymous' })
  const [meta, setMeta] = useState<SlideMeta | null>(null)
  const touch = useSyncExternalStore(subscribeCoarse, isCoarse, () => false)
  const [failed, setFailed] = useState(false)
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
  const stage = useRef<HTMLDivElement>(null)
  const [full, onFull] = useFullscreen(stage)
  const zoom = useRef<ZoomCommand | null>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const loaded = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    loadSlide()
      .then(setMeta)
      .catch(() => {
        setFailed(true)
        onReady()
      })
  }, [onReady])

  useEffect(() => {
    if (touch || !meta || terrain !== 'idle') return
    const request = () => setTerrain('requested')
    if (!('requestIdleCallback' in window)) {
      const timer = setTimeout(request, 1500)
      return () => clearTimeout(timer)
    }
    const id = requestIdleCallback(request, { timeout: 3000 })
    return () => cancelIdleCallback(id)
  }, [touch, meta, terrain])

  const onView = useCallback(
    (view: View, widthPx: number, heightPx: number) => {
      if (!meta) return
      if (stage.current) {
        const near =
          view.scale * meta.width > widthPx * 1.05 ||
          view.scale * meta.height > heightPx * 1.05 ||
          Math.abs(view.x - meta.width / 2) * view.scale > 10 ||
          Math.abs(view.y - meta.height / 2) * view.scale > 10
        if (near !== stage.current.hasAttribute('data-near'))
          stage.current.toggleAttribute('data-near', near)
      }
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
  let scanLabel = 'Scan for tumor'
  if (terrain === 'failed') scanLabel = 'Retry scan'
  else if (preparing) scanLabel = 'Preparing scan…'
  else if (broke) scanLabel = `Scan needs ${SCAN} fat`
  else if (scan) scanLabel = `Scan · ${SCAN} fat`

  const onStatus = useCallback((next: Status) => setStatus(next), [])

  const onTerrainError = useCallback(() => {
    setTerrain('failed')
    setScan(0)
  }, [])

  const onExplore = () => {
    if (!full && terrain === 'idle') setTerrain('requested')
    onFull()
  }

  const onScan = () => {
    const lens = stage.current?.querySelector('figure')
    if (lens && !scan && !reduced && !full && stage.current) {
      const { width, height, x, y } = stage.current.getBoundingClientRect()
      const box = lens.getBoundingClientRect()
      const dx = box.x - x + (box.width - width) / 2
      const dy = box.y - y + (box.height - height) / 2
      lens.animate(
        [
          {
            clipPath: `circle(${box.width * 0.48}px)`,
            transform: `translate(${dx}px, ${dy}px)`,
          },
          { clipPath: 'circle(74vmax)', transform: 'translate(0, 0)' },
        ],
        { duration: 520, easing: 'cubic-bezier(.2,.75,.2,1)' },
      )
    }
    setTerrain('requested')
    setScan((n) => n + 1)
    setReady((status?.time ?? 0) + COOLDOWN)
  }

  const onReplay = () => {
    setRound((n) => n + 1)
    setStatus(null)
    setScan((n) => n + 1)
    setReady(COOLDOWN)
  }

  const onLoaded = useCallback(
    (tiles: number, bytes: number) => {
      if (!meta || !loaded.current) return
      loaded.current.textContent = `Loaded ${tiles.toLocaleString('en')} tiles · ${mb(bytes)} (${bytes > 0 && bytes / meta.bytes < 0.01 ? '<1' : Math.round((bytes / meta.bytes) * 100)}%)`
    },
    [meta],
  )

  return (
    <article className="e-story" data-playing={scan ? '' : undefined}>
      <header className="e-intro">
        <span className="world-role">Software engineer</span>
        <h1 id="project-heading">EPAM</h1>
        <p>
          I built a viewer for 30+ scientists to search thousands of 10–30 GB
          microscope slides and annotate them together with AI assistance.
        </p>
      </header>
      {failed ? (
        <p className="e-fallback">
          The slide could not load. It is a real lymph node section from the
          CAMELYON16 dataset, with tumor regions outlined by pathologists.
        </p>
      ) : (
        <div className="e-stage" ref={stage} data-full={full ? '' : undefined}>
          <figure aria-label="A zoomable microscope slide of a lymph node">
            <SceneBoundary
              compact
              onFailure={() => {
                setFailed(true)
                onReady()
              }}
            >
              {meta && (
                <World
                  meta={meta}
                  zoom={zoom}
                  prepare={terrain === 'requested'}
                  scan={scan}
                  round={round}
                  reduced={reduced}
                  onView={onView}
                  onLoaded={onLoaded}
                  onReady={onReady}
                  onStatus={onStatus}
                  onTerrainError={onTerrainError}
                />
              )}
            </SceneBoundary>
            {!scan && <Eyepiece />}
          </figure>
          {meta && (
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
                aria-label="Fit entire slide"
                title="Fit entire slide"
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
          <p className="e-hint">
            {scan
              ? touch
                ? 'Tap lit ground to build, gold rings to mine. Hold to inspect.'
                : 'Click inside the lit area to build a lighthouse, or a gold ring to mine fat. Right-click landmarks to inspect.'
              : touch
                ? 'Pinch to zoom. Drag to move.'
                : 'Scroll or pinch to zoom. Drag to move.'}
          </p>
          {status?.won != null && (
            <Victory
              key={round}
              status={status}
              time={clock(status.won)}
              onReplay={onReplay}
            />
          )}
          {meta && (
            <p className="e-stats" aria-live="off">
              <span>
                {meta.files.toLocaleString('en')} tiles · {mb(meta.bytes)} on
                the server
              </span>
              <span ref={loaded}>Loaded 0 tiles · 0.0 MB (0%)</span>
            </p>
          )}
          <FullscreenButton
            full={full}
            onClick={onExplore}
            className="e-full"
          />
          <div className="e-hud" data-more={more ? '' : undefined}>
            <div className="e-command">
              <button
                type="button"
                className="e-scan"
                onClick={onScan}
                disabled={preparing || cooldown > 0 || broke}
              >
                <ScanSearch size={16} aria-hidden />
                {scanLabel}
              </button>
              {status && (
                <p className="e-war" aria-live="polite">
                  <span className="e-long">
                    {status.contained} of {status.tumors} contained
                  </span>
                  <span className="e-short">
                    {status.contained}/{status.tumors}
                  </span>{' '}
                  · {clock(status.won ?? status.time)}
                </p>
              )}
              {status && (
                <p
                  className="e-count"
                  data-warriors={status.warriors}
                  data-crowd={status.crowd}
                  data-fallen={status.fallen}
                  data-shown-fallen={status.shownFallen}
                  data-shown-eaten={status.shownEaten}
                  data-lost={status.lost}
                >
                  <span>{status.corrupted.toFixed(2)} mm² corrupted</span>
                  <span>{status.warriors} warriors</span>
                  <span>{status.fallen} fallen</span>
                  <span>
                    {(status.villagers - status.lost).toLocaleString('en')}{' '}
                    villagers safe
                  </span>
                </p>
              )}
              {status && (
                <p className="e-meter" data-fat={Math.floor(status.fat)}>
                  <span className="e-fat">{Math.floor(status.fat)} fat</span>
                  <span>
                    {status.income >= 0 ? '+' : ''}
                    {status.income.toFixed(1)}/s
                  </span>
                  <span>
                    lighthouse {POST} · mine {MINE}
                  </span>
                </p>
              )}
              {status && (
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
          <p className="e-credit">
            CAMELYON16 tumor_091 · Radboud UMC and UMC Utrecht, CC0.
            Pathologists drew the outlines. The spread is fictional.
          </p>
        </div>
      )}
    </article>
  )
}
