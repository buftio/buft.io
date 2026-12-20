import type { ShaderMaterial } from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ocular } from '../stage/iris'
import { ease, type Cue } from './take'
import { mainTitle, rate } from './edit'

export function Eye({ take }: Cue) {
  const shader = useRef<ShaderMaterial>(null)
  const params = useMemo(
    () => ({
      t: { value: 0 },
      zoom: { value: 0.51 },
      shut: { value: 0 },
      dark: { value: 0 },
      aspect: { value: take.notes.square ? 1 : 1.777778 },
      many: { value: take.id === 'nine' ? 1 : 0 },
    }),
    [take],
  )
  useFrame(() => {
    const uniforms = shader.current!.uniforms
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
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={shader}
        uniforms={params}
        depthTest={false}
        depthWrite={false}
        vertexShader={`varying vec2 uv0;void main(){uv0=position.xy;gl_Position=vec4(uv0,0.,1.);}`}
        fragmentShader={ocular}
      />
    </mesh>
  )
}
