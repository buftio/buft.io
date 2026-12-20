import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ShaderMaterial } from 'three'
import { Iris } from '../iris'
import { ease, type StageProps } from '../craft'

export function LastLook({ run }: StageProps) {
  const ref = useRef<ShaderMaterial>(null)
  const count = run.view.save.doors.filter(Boolean).length
  useFrame(({ size }) => {
    if (!ref.current) return
    const s = run.since - 44.68
    const u = ref.current.uniforms
    ref.current.visible = s >= 0
    u.many.value = 1
    u.fireCount.value = count
    u.t.value = s
    u.aspect.value = size.width / size.height
    u.zoom.value =
      Math.max(0.44, 0.36 / u.aspect.value) - 0.016 * ease(s, 0, 1.34)
    u.shut.value = ease(s, 1, 1.66)
    u.dark.value = ease(s, 1.45, 1.81)
  })
  return <Iris shader={ref} live overlay />
}
