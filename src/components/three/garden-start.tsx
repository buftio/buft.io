'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { preload } from 'react-dom'
import type { SceneProps } from '../scene'
import { SceneBoundary } from '../scene-boundary'

const Scene = dynamic(() => import('../scene').then((module) => module.Scene), {
  loading: () => null,
})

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
    preload('/valley.webp', {
      as: 'image',
      crossOrigin: 'anonymous',
      fetchPriority: 'low',
    })
    for (const model of ['/sitting.glb', '/rock.glb'])
      preload(model, {
        as: 'fetch',
        crossOrigin: 'anonymous',
        fetchPriority: 'low',
      })
  }

  const [showScene, setShowScene] = useState(landing)
  useEffect(() => {
    if (showScene || scene.selected !== null) return
    const frame = requestAnimationFrame(() => setShowScene(true))
    return () => cancelAnimationFrame(frame)
  }, [scene.selected, showScene])

  return (
    <>
      <picture className="garden-poster">
        <source
          media="(min-height:501px) and ((max-width:699px) or (max-aspect-ratio:94/100))"
          srcSet="/garden-phone.webp"
        />
        <img
          src="/garden-desktop.webp"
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
