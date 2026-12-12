import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'

const vertexShader = `
  varying vec2 surface;
  void main(){
    surface = vec2(position.x, -position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const fragmentShader = `
  varying vec2 surface;
  uniform float time;

  float wake(vec2 p, float lane) {
    float z = abs(p.y - lane);
    float stitch = smoothstep(.24, .28, abs(fract(p.x*2.)-.5));
    return (1.-smoothstep(.004, .015 + .65*fwidth(p.y), z)) * (.26+.74*stitch);
  }

  void main(){
    vec2 p = surface;
    float swell = sin(p.x*3. + p.y*9. + time*.72);
    float chop = sin(4.3*p.x - p.y*18. + swell - time);
    float wave = sin(1.4*p.x + p.y*30. + chop*1.7 + time*2.);
    float broken = smoothstep(.22, .98, wave) * smoothstep(-.92, .82, chop);
    vec3 sea = mix(vec3(.03,.11,.20),vec3(.034,.286,.373),exp(-.022*dot(p,p)));
    sea += vec3(.03,.055,.06)*swell*.27 + vec3(.046,.069,.08)*broken;
    float docks = max(abs(p.x+1.27)-1.78,0.) + abs(p.y-2.38);
    float beacon = length((p-vec2(2.2,1.42))*vec2(2.,.76));
    float lamps = pow(max(0.,cos((p.x+3.)*15.+chop*.9)),3.);
    sea += vec3(.9,.49,.18)*exp(-2.8*docks)*(.17+broken)*(.24+.76*lamps);
    sea += vec3(.96,.64,.26)*exp(-1.45*beacon)*(.24+broken);
    sea += vec3(.2,.64,.62)*wake(p,2.95);
    sea += vec3(.44,.28,.14)*(wake(p,3.9)+wake(p,-2.75));
    gl_FragColor=vec4(sea,1.);
  }
`

export function Sea({ reduced }: { reduced: boolean }) {
  const sea = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useFrame((_, delta) => {
    if (!reduced && sea.current)
      sea.current.uniforms.time.value += Math.min(delta, 0.06)
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.33}>
      <planeGeometry args={[128, 128]} />
      <shaderMaterial
        ref={sea}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
