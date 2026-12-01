'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { preload } from 'react-dom'
import type { SceneProps } from '../scene'
import { SceneBoundary } from '../scene-boundary'

const Scene = dynamic(() => import('../scene').then((module) => module.Scene), {
  ssr: false,
})

const whenIdle = (run: () => void) => {
  if (!('requestIdleCallback' in window)) {
    const timer = setTimeout(run, 1000)
    return () => clearTimeout(timer)
  }
  const id = requestIdleCallback(run, { timeout: 3000 })
  return () => cancelIdleCallback(id)
}

export function GardenStart({
  landing,
  storyReady,
  ...scene
}: SceneProps & { landing: boolean; storyReady: boolean }) {
  if (landing)
    preload('/sitting.glb', {
      as: 'fetch',
      crossOrigin: 'anonymous',
      fetchPriority: 'high',
    })

  const [showScene, setShowScene] = useState(false)
  const [idle, setIdle] = useState(false)
  const startScene = landing || scene.selected === null || idle

  useEffect(() => {
    if (!storyReady || startScene) return
    return whenIdle(() => setIdle(true))
  }, [storyReady, startScene])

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
        <source media="(width < 700px)" srcSet="/garden-phone.webp" />
        <img src="/garden-desktop.webp" alt="" fetchPriority="high" />
      </picture>
      {showScene && (
        <SceneBoundary>
          <Scene {...scene} />
        </SceneBoundary>
      )}
    </>
  )
}
