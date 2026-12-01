'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector2 } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

export function GardenBloom({
  enabled,
  onDraw,
}: {
  enabled: boolean
  onDraw: () => void
}) {
  const { gl, scene, camera, size, viewport, invalidate } = useThree()
  const pipeline = useRef<EffectComposer | null>(null)

  useEffect(() => {
    const composer = new EffectComposer(gl)
    const render = new RenderPass(scene, camera)
    composer.renderToScreen = false
    composer.addPass(render)
    pipeline.current = composer
    return () => {
      pipeline.current = null
      render.dispose()
      composer.dispose()
    }
  }, [gl, scene, camera])

  useEffect(() => {
    pipeline.current?.setPixelRatio(viewport.dpr)
    pipeline.current?.setSize(size.width, size.height)
    invalidate()
  }, [invalidate, size.width, size.height, viewport.dpr])

  useEffect(() => {
    const composer = pipeline.current
    if (!enabled || !composer) return
    const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.65, 0.55, 1)
    const output = new OutputPass()
    composer.addPass(bloom)
    composer.addPass(output)
    composer.renderToScreen = true
    invalidate()
    return () => {
      composer.renderToScreen = false
      composer.removePass(bloom)
      composer.removePass(output)
      bloom.dispose()
      output.dispose()
    }
  }, [enabled, invalidate])

  useFrame((_, delta) => {
    pipeline.current?.render(delta)
    if (pipeline.current?.renderToScreen) onDraw()
  }, 1)

  return null
}
