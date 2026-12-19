'use client'

import { SceneCanvas as Canvas } from '@/three/canvas/scene-canvas'
import {
  startTransition,
  useCallback,
  useEffect,
  useState,
  type RefObject,
} from 'react'
import { Controls, type ZoomCommand } from './controls'
import type { Land } from './lands/registry'
import { Lands } from './lands/lands'
import { MillStop } from './mill-stop'
import type { PathPin } from '../../components/paths/pin'
import {
  EYE,
  GLASS,
  forgetPreview,
  type SlideMeta,
  type View,
} from './slide-data'
import { Tiles } from './tiles'
import { landOf } from './war/land'
import type { Terrain } from './war/terrain'
import { CASTLES } from './war/sites'
import { War, type Status, type Tap } from './war/war'
import { warmUp } from './war/warm'

const GRAB_PX = 24

export default function World({
  meta,
  prepare,
  zoom,
  scan,
  round,
  reduced,
  onView,
  opening,
  visiting,
  millStop,
  cut,
  onLand,
  onReady,
  onStatus,
  onTerrainError,
}: {
  meta: SlideMeta
  prepare: boolean
  zoom: RefObject<ZoomCommand | null>
  scan: number
  round: number
  reduced: boolean
  onView: (view: View, shot: string) => void
  opening: boolean
  cut: RefObject<number> | null
  visiting: Land | null
  millStop: PathPin | null
  onLand: () => void
  onReady: () => void
  onStatus: (status: Status) => void
  onTerrainError: () => void
}) {
  const [land, setLand] = useState<Terrain | null>(null)
  const [tap, setTap] = useState<(Tap & { round: number }) | null>(null)
  const [hold, setHold] = useState<{
    x: number
    y: number
    round: number
  } | null>(null)
  const [compiled, setCompiled] = useState(-1)
  const [prepared, setPrepared] = useState(false)
  const [started, setStarted] = useState(-1)
  const onCompiled = useCallback(() => setCompiled(round), [round])
  const playing = scan > 0 && land !== null

  const ready = playing && started === round
  useEffect(() => {
    if (!playing || compiled !== round) return
    // Let the lens resize before the first sweep measures its field of view.
    const frame = requestAnimationFrame(() => setStarted(round))
    return () => cancelAnimationFrame(frame)
  }, [compiled, playing, round])
  const active = ready && !visiting
  useEffect(() => {
    if (!prepare || land) return
    const stop = new AbortController()
    landOf(meta, stop.signal).then(
      (next) => !stop.signal.aborted && setLand(next),
      () => {
        if (stop.signal.aborted) return
        forgetPreview()
        onTerrainError()
      },
    )
    return () => stop.abort()
  }, [meta, land, prepare, onTerrainError])
  useEffect(() => {
    if (land && !playing)
      return warmUp(meta, land, () => startTransition(() => setPrepared(true)))
  }, [meta, land, playing])

  const onTap = useCallback(
    (x: number, y: number, scale: number) => {
      setHold(null)
      setTap({ x, y, at: performance.now(), grab: GRAB_PX / scale, round })
    },
    [round],
  )
  const onHold = useCallback(
    (x: number, y: number) => setHold({ x, y, round }),
    [round],
  )
  const onClose = useCallback(() => setHold(null), [])

  return (
    <Canvas
      orthographic
      frameloop={playing ? 'always' : 'demand'}
      resize={{ scroll: false, offsetSize: true, debounce: 0 }}
      camera={{ position: [0, 0, EYE], zoom: 0.01, near: 1, far: 2 * EYE }}
      dpr={[1, playing ? 1.5 : 2]}
      onCreated={({ gl }) => gl.setClearColor(GLASS)}
    >
      <Controls
        meta={meta}
        onView={onView}
        zoom={zoom}
        reduced={reduced}
        ready={ready}
        capital={
          land?.castles.find(
            (c) => c.x === CASTLES[0].x && c.y === CASTLES[0].y,
          ) ?? land?.castles[0]
        }
        opening={opening}
        onLand={onLand}
        visiting={visiting}
        onTap={active && !opening ? onTap : undefined}
        onHold={active && !opening ? onHold : undefined}
      />
      <Tiles cut={cut} meta={meta} opening={opening} onReady={onReady} />
      {land && (prepared || playing) && (
        <War
          key={round}
          meta={meta}
          land={land}
          scan={ready ? scan : 0}
          paused={opening || !!visiting}
          visiting={!!visiting}
          showFolk={!visiting || visiting.id === 'villagers'}
          onCompiled={onCompiled}
          onTap={onTap}
          tap={tap?.round === round ? tap : null}
          reduced={reduced}
          onStatus={onStatus}
        />
      )}
      <hemisphereLight args={['#f0f5ff', '#9764ac', 1.96]} />
      <directionalLight
        position={[-0.74, 0.84, 0.96]}
        color="#ffe5c7"
        intensity={3.6}
      />
      {ready && (
        <MillStop.Provider value={millStop}>
          <Lands
            key={`lands-${round}`}
            reduced={reduced}
            visiting={visiting}
            opening={opening}
            hold={hold?.round === round && active ? hold : null}
            onClose={onClose}
          />
        </MillStop.Provider>
      )}
    </Canvas>
  )
}
