import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ShaderMaterial } from 'three'
import { ocular } from '../../director/eye'
import { ease, type StageProps } from '../craft'

export function LastLook({ run }: StageProps) {
  const ref = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      zoom: { value: 0.44 },
      shut: { value: 0 },
      dark: { value: 0 },
      aspect: { value: 1 },
      many: { value: run.view.save.doors.filter(Boolean).length },
    }),
    [run],
  )
  useFrame(({ size }) => {
    if (!ref.current) return
    const s = run.since - 44.68
    const u = ref.current.uniforms
    ref.current.visible = s >= 0
    u.t.value = s
    u.aspect.value = size.width / size.height
    u.zoom.value =
      Math.max(0.44, 0.36 / u.aspect.value) - 0.016 * ease(s, 0, 1.34)
    u.shut.value = ease(s, 1, 1.66)
    u.dark.value = ease(s, 1.45, 1.81)
  })
  return (
    <mesh frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={ref}
        transparent
        depthWrite={false}
        depthTest={false}
        uniforms={uniforms}
        vertexShader="varying vec2 uv0;void main(){uv0=position.xy;gl_Position=vec4(uv0,0.,1.);}"
        fragmentShader={ocular}
      />
    </mesh>
  )
}
