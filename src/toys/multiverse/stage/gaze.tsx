'use client'

import { useEffect, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { TextureLoader, type ShaderMaterial } from 'three'
import { rockModel, sittingModel } from '@/lib/models'
import { ease, useModel, type StageProps } from './craft'
import { Iris } from './iris'

export function Gaze({ run }: StageProps) {
  useModel(sittingModel)
  useModel(rockModel)
  useLoader(TextureLoader, '/valley.webp')
  const shader = useRef<ShaderMaterial>(null)
  const start = useRef(run.t)
  const drawn = useRef(false)
  const { mode, settings } = run.view
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
    if (settings.reduced) return
    const timer = window.setInterval(() => {
      if (mode === 'intro' && run.since > 0.5) window.clearInterval(timer)
      else invalidate()
    }, 1000 / 30)
    return () => window.clearInterval(timer)
  }, [run, mode, settings.reduced, invalidate])
  useFrame(({ size }) => {
    const uniforms = shader.current!.uniforms
    const a = size.width / size.height
    const width = a <= 1 ? 1.44 * a : Math.min(1.14 * a, 1.68)
    uniforms.aspect.value = a
    uniforms.zoom.value = (0.4924 * 16) / (9 * width)
    uniforms.t.value = 0.6 + (settings.reduced ? 0 : run.t - start.current)
    const t = run.view.mode === 'intro' ? run.since : 0
    uniforms.shut.value = ease(t, 0, 0.255)
    uniforms.dark.value = ease(t, 0.15, 0.35)
    if (!drawn.current) {
      drawn.current = true
      requestAnimationFrame(() => {
        if (!run.map && run.view.mode === 'title')
          run.update({ ready: true, load: 'live' })
      })
    }
  })
  return <Iris shader={shader} live />
}
