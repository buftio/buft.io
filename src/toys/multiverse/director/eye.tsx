import { useRef } from 'react'
import type { ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { Iris } from '../stage/iris'
import { ease, type Cue } from './take'
import { mainTitle, rate } from './edit'

export function Eye({ take }: Cue) {
  const shader = useRef<ShaderMaterial>(null)
  useFrame(() => {
    const uniforms = shader.current!.uniforms
    uniforms.aspect.value = take.notes.square ? 1 : 1.777778
    uniforms.many.value = take.id === 'nine' ? 1 : 0
    const last = take.id === 'nine'
    const frame = take.screen * rate
    uniforms.t.value = take.s
    uniforms.zoom.value = last
      ? 0.424 * (1 - 0.03 * ((take.s * rate) / (rate - 1)))
      : 0.52 - 0.095 * take.p - 0.235 * ease(take.s, 1.16, 2.02)
    uniforms.shut.value = last
      ? ease(frame, mainTitle.lower, mainTitle.black - 1)
      : 0.88 * (1 - ease(take.s, -0.03, 0.435))
    uniforms.dark.value = last
      ? ease(frame, mainTitle.black - 10, mainTitle.black)
      : 0
  })
  return <Iris shader={shader} />
}
