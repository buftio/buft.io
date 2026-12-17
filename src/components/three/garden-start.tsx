'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { shrinePath } from '@/lib/site'
import type { SceneProps } from '../scene'
import { GardenPoster } from './garden-poster'
import { SceneBoundary } from '../scene-boundary'

const Scene = dynamic(() => import('../scene').then((module) => module.Scene), {
  loading: () => null,
})

const PaperBoat = dynamic(() =>
  import('../paper-boat').then((m) => m.PaperBoat),
)

export function GardenStart({
  landing,
  flat,
  onUnavailable,
  ...scene
}: SceneProps & {
  landing: boolean
  flat: boolean
  onUnavailable: (value: boolean) => void
}) {
  if (landing) {
    for (const font of [
      'cormorant',
      'manrope-extrabold',
      'manrope-regular',
      'dm-mono',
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
  const [showScene, setShowScene] = useState(landing)
  useEffect(() => {
    if (!landing) return
    for (const model of ['/sitting.glb', '/rock.glb'])
      preload(model, {
        as: 'fetch',
        crossOrigin: 'anonymous',
        fetchPriority: 'low',
      })
  }, [landing])
  // Mount on the first return and keep that canvas for later crossings.
  if (!showScene && scene.selected === null) setShowScene(true)

  return (
    <>
      <GardenPoster night={flat && scene.night} full={showScene} />
      {flat && scene.paperBoat && scene.active === -1 && <PaperBoat />}
      {showScene && (
        <SceneBoundary
          onFailure={() => onUnavailable(true)}
          onRetry={async () => {
            const { clearLake } = await import('../scene')
            clearLake()
            onUnavailable(false)
          }}
        >
          <Scene {...scene} stoneLink={stoneLink} visitor={visitor} />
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
            aria-label="Carve a stream · Stone Shrine"
            draggable={false}
          />
        </SceneBoundary>
      )}
    </>
  )
}
