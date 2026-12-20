'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { shrinePath } from '@/lib/site'
import type { SceneProps } from './scene'
import type { Echo } from './reflection-material'
import { warmModels } from './lake-models'
import { Dawn } from './dawn'
import { GardenPoster } from './poster'
import { SceneBoundary } from '../kit/scene-boundary'

const Scene = dynamic(() => import('./scene').then((module) => module.Scene), {
  loading: () => null,
})

const OtherShore = dynamic(() => import('./other-shore'), { ssr: false })
const PaperBoat = dynamic(() => import('./paper-boat').then((m) => m.PaperBoat))

export function GardenStart({
  landing,
  flat,
  onUnavailable,
  onFollow,
  ...scene
}: SceneProps & {
  landing: boolean
  flat: boolean
  onUnavailable: (value: boolean) => void
  onFollow: () => void
}) {
  if (landing) {
    for (const font of [
      'fraunces-light',
      'manrope-semibold',
      'manrope-regular',
    ])
      preload('/fonts/' + font + '.woff2', {
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      })
    preload('/valley.avif', {
      type: 'image/avif',
      as: 'image',
      crossOrigin: 'anonymous',
      fetchPriority: 'low',
    })
  }

  const visitor = useRef<HTMLButtonElement>(null)
  const stoneLink = useRef<HTMLAnchorElement>(null)
  const [done, finish] = useState(!landing)
  useEffect(() => {
    if (done) return
    const skip = (event: Event) => {
      if (
        event instanceof KeyboardEvent &&
        (event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          ['Shift', 'Meta', 'Control', 'Alt', 'AltGraph', 'CapsLock'].includes(
            event.key,
          ))
      )
        return
      finish(true)
    }
    const events = ['pointerdown', 'keydown', 'wheel', 'click']
    for (const type of events) window.addEventListener(type, skip, true)
    return () => {
      for (const type of events) window.removeEventListener(type, skip, true)
    }
  }, [done])
  const [echo, setEcho] = useState<Echo>()
  const [late, reveal] = useState(false)
  const home = scene.selected === null && scene.active === -1
  useEffect(() => {
    if (!home || !(done || flat) || late) return
    const wait = setTimeout(() => reveal(true), scene.reduced ? 900 : 6200)
    return () => clearTimeout(wait)
  }, [home, done, flat, late, scene.reduced])
  const [showScene, setShowScene] = useState(landing)
  useEffect(() => {
    if (landing) warmModels()
  }, [landing])
  // Mount on the first return and keep that canvas for later crossings.
  if (!showScene && scene.selected === null) setShowScene(true)

  return (
    <>
      {flat || !showScene ? (
        <GardenPoster night={flat && scene.night} full={showScene} />
      ) : (
        <>
          <Dawn night={scene.night} />
          <noscript>
            <GardenPoster night={false} full />
          </noscript>
        </>
      )}
      {flat && scene.paperBoat && scene.active === -1 && <PaperBoat />}
      {showScene && (
        <SceneBoundary
          onFailure={() => onUnavailable(true)}
          onRetry={async () => {
            const { clearLake } = await import('./scene')
            clearLake()
            onUnavailable(false)
          }}
        >
          <Scene
            {...scene}
            echo={home ? echo : undefined}
            skip={done || !landing}
            finish={finish}
            stoneLink={stoneLink}
            visitor={visitor}
          />
          <button
            ref={visitor}
            hidden={scene.active !== -1 || scene.selected !== null}
            className="visitor-call"
            aria-label="Call the redstart"
            aria-pressed="false"
            type="button"
          >
            <i aria-hidden="true" />
          </button>
          <a
            ref={stoneLink}
            hidden={scene.active !== -1 || scene.selected !== null}
            className="stone-door"
            href={shrinePath}
            aria-label="Stone carving"
            draggable={false}
          />
        </SceneBoundary>
      )}
      {home && late && (
        <OtherShore
          key={flat ? 'poster' : 'water'}
          flat={flat}
          reduced={scene.reduced}
          onFollow={onFollow}
          setEcho={setEcho}
        />
      )}
    </>
  )
}
