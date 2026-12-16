import { useLayoutEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import type { Mesh, PlaneGeometry, ShaderMaterial } from 'three'

const vertex = /* glsl */ `
  varying vec2 coord;
  void main() {
    coord=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const fragment = /* glsl */ `
  varying vec2 coord;
  uniform float uOn;
  uniform float uEnd;
  uniform float uFlash;
  void main(){
    vec2 p=(coord-.5)*vec2(100.,82.);
    float x=p.x<0. ? p.x+42. : 44.25-p.x;
    vec2 d=vec2(x,32.15-abs(p.y));
    float along=dot(d,vec2(.855,.519));
    float span=dot(d,vec2(.519,-.855));
    float cone=1.-smoothstep(.22,1.,abs(span)/(4.2+max(0.,along)*.32));
    float ray=cone*smoothstep(0.,4.,along)*(1.-smoothstep(6.,45.,along));
    vec2 h=d*vec2(.82,1.2);
    float glow=exp(-dot(h,h)*.011);
    float core=exp(-dot(h,h)*.058);
    float edge=smoothstep(0.,4.,50.-abs(p.x))*smoothstep(0.,5.,41.-abs(p.y));
    float flash=uFlash*step(1.,p.y*uEnd);
    float amount=(ray*.165+glow*.48+core*.24)*uOn+flash*(.32*ray+.48*glow);
    gl_FragColor=vec4(mix(vec3(1.,.65,.24),vec3(1.,.94,.66),core+.34*ray),edge*amount);
  }
`

type Props = { on: boolean; reduced: boolean; end: number; flash: number }

export function Floodlights({ on, reduced, end, flash }: Props) {
  const ref = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null)
  const warm = useRef(0)
  const redraw = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    if (!on) warm.current = 0
    if (on && reduced) warm.current = 1
    redraw()
  }, [on, reduced, redraw])
  useFrame((_, dt) => {
    const shader = ref.current?.material
    if (!shader) return
    if (on && warm.current < 1) {
      warm.current = Math.min(1, warm.current + Math.min(dt, 0.05) * 2.1)
      redraw()
    }
    shader.uniforms.uOn.value = warm.current
    shader.uniforms.uEnd.value = end
    shader.uniforms.uFlash.value = reduced ? 0 : flash
  })
  return (
    <mesh ref={ref} position={[0, 135 - 221.5, 9]} renderOrder={4}>
      <planeGeometry args={[100, 82]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
        uniforms={{
          uOn: { value: 0 },
          uEnd: { value: 0 },
          uFlash: { value: 0 },
        }}
      />
    </mesh>
  )
}
