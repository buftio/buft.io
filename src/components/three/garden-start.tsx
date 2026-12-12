'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { preload } from 'react-dom'
import type { SceneProps } from '../scene'
import { SceneBoundary } from '../scene-boundary'

const Scene = dynamic(() => import('../scene').then((module) => module.Scene), {
  ssr: false,
})

export function GardenStart({
  landing,
  ...scene
}: SceneProps & { landing: boolean }) {
  if (landing) {
    preload('/fonts/cormorant.woff2', {
      as: 'font',
      type: 'font/woff2',
      crossOrigin: 'anonymous',
    })
    preload('/valley.webp', {
      as: 'image',
      crossOrigin: 'anonymous',
      fetchPriority: 'high',
    })
    preload('/sitting.glb', {
      as: 'fetch',
      crossOrigin: 'anonymous',
      fetchPriority: 'high',
    })
  }

  const [showScene, setShowScene] = useState(false)
  const startScene = landing || scene.selected === null

  useEffect(() => {
    if (!startScene || showScene) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setShowScene(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [startScene, showScene])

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
