import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'
import { ease, type StageProps } from './craft'
import { ocular } from './iris'

export function Blink({ run }: StageProps) {
  const mat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      aspect: { value: 1 },
      zoom: { value: 0.5 },
      shut: { value: 0 },
      dark: { value: 0 },
      many: { value: run.view.save.ending === 'watch' ? 1 : 0 },
    }),
    [run],
  )
  useFrame(({ size }) => {
    if (!mat.current) return
    const t = run.since - 30
    const reduced = run.view.settings.reduced
    const u = mat.current.uniforms
    const aspect = size.width / size.height
    u.t.value = reduced ? 1 : t
    u.aspect.value = aspect
    u.zoom.value =
      Math.min(0.68, 0.88 / aspect) * (reduced ? 1 : 1 - 0.16 * ease(t, 0, 4.8))
    u.shut.value = ease(t, 4.86, 5.28)
    u.dark.value = ease(t, 5.19, 5.92)
  })
  return (
    <mesh frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        depthTest={false}
        uniforms={uniforms}
        vertexShader={`varying vec2 uv0;void main(){uv0=position.xy;gl_Position=vec4(uv0,0.,1.);}`}
        fragmentShader={ocular}
      />
    </mesh>
  )
}
