import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { ShaderMaterial } from 'three'
import { ease, type StageProps } from './craft'
import { Iris } from './iris'

export function Blink({ run }: StageProps) {
  const mat = useRef<ShaderMaterial>(null)
  useFrame(({ size }) => {
    if (!mat.current) return
    const t = run.since - 30
    const reduced = run.view.settings.reduced
    const u = mat.current.uniforms
    const aspect = size.width / size.height
    u.many.value = run.view.save.ending === 'watch' ? 1 : 0
    u.t.value = reduced ? 1 : t
    u.aspect.value = aspect
    u.zoom.value =
      Math.min(0.68, 0.88 / aspect) * (reduced ? 1 : 1 - 0.16 * ease(t, 0, 4.8))
    u.shut.value = ease(t, 4.86, 5.28)
    u.dark.value = ease(t, 5.19, 5.92)
  })
  return <Iris shader={mat} />
}
