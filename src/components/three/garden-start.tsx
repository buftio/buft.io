'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { preload } from 'react-dom'
import type { SceneProps } from '../scene'
import { SceneBoundary } from '../scene-boundary'

const Scene = dynamic(() => import('../scene').then((module) => module.Scene), {
  loading: () => null,
})

const portrait =
  '(min-height:501px) and ((max-width:699px) or (max-aspect-ratio:94/100))'

export function GardenStart({
  landing,
  ...scene
}: SceneProps & { landing: boolean }) {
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
  useEffect(() => {
    if (showScene || scene.selected !== null) return
    const frame = requestAnimationFrame(() => setShowScene(true))
    return () => cancelAnimationFrame(frame)
  }, [scene.selected, showScene])

  return (
    <>
      <picture className="garden-poster">
        {showScene && (
          <>
            <source
              media={portrait}
              type="image/avif"
              srcSet="/garden-phone.avif"
            />
            <source media={portrait} srcSet="/garden-phone.webp" />
            <source type="image/avif" srcSet="/garden-desktop.avif" />
          </>
        )}
        <img
          src={showScene ? '/garden-desktop.webp' : '/garden-backdrop.webp'}
          alt=""
          fetchPriority={landing ? 'high' : 'low'}
        />
      </picture>
      {showScene && (
        <SceneBoundary>
          <Scene {...scene} />
        </SceneBoundary>
      )}
    </>
  )
}
