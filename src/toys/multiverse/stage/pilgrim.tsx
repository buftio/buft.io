import { useMemo, useRef } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { whaleGeometry } from '@/cameos/whale/folk'
import { Traveller } from './cast'
import { ease, type StageProps } from './craft'

const body = `
  varying vec2 fin;
  varying float rib;
  uniform float time;
  void main(){
    vec3 p=position;
    fin=p.xy;
    rib=1.-smoothstep(.41,.73,color.r);
    p.y+=sin(2.4*time+3.*p.x)*.081*smoothstep(.15,1.51,-p.x);
    p.y+=sin(1.7*time)*.052*p.y;
    p.xy+=.006*vec2(sin(time*2.+p.y*32.),cos(p.x*34.+time));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`
const ghost = `
  varying vec2 fin;
  varying float rib;
  uniform float time;
  void main(){
    if(cameraPosition.y<-.46)discard;
    vec2 uv=fin;
    float seam=sin(uv.y*52.+sin(uv.x*17.+time)*2.1+time*1.4)+cos(uv.x*12.+uv.y*26.-time);
    float shimmer=pow(.5+.25*seam,4.);
    float mist=.39+.61*smoothstep(.0,.32,abs(uv.y));
    float light=.094+.117*mist+.135*shimmer;
    gl_FragColor=vec4(mix(vec3(.48,.76,.95),vec3(.57,.93,1.),shimmer),light+rib*.136);
  }`

export function Pilgrim({ run }: StageProps) {
  const walker = useRef<T.Group>(null)
  const shadow = useRef<T.Group>(null)
  const glow = useRef<T.ShaderMaterial>(null)
  const u = useMemo(() => ({ time: { value: 0 } }), [])
  const whale = useMemo(() => whaleGeometry(), [])
  useFrame(() => {
    const k = run.view.settings.reduced ? 0.5 : ease(run.since, 64, 76)
    if (walker.current) walker.current.position.x = -2.1 + 4.2 * k
    if (shadow.current) shadow.current.position.x = -3.66 + 7.12 * k
    if (glow.current)
      glow.current.uniforms.time.value = run.view.settings.reduced
        ? 0
        : run.since
  })
  return (
    <>
      <group
        ref={walker}
        position={[0, -0.45, 0]}
        rotation-y={1.06}
        scale={1.64}
      >
        <Traveller run={run} other stride={5.4} />
      </group>
      <group
        ref={shadow}
        position={[0, -0.45, 0.27]}
        rotation={[-Math.PI / 2, 0, -0.26]}
        scale={2.27}
      >
        <mesh geometry={whale} renderOrder={4}>
          <shaderMaterial
            ref={glow}
            transparent
            depthWrite={false}
            vertexColors
            vertexShader={body}
            fragmentShader={ghost}
            uniforms={u}
          />
        </mesh>
      </group>
    </>
  )
}
