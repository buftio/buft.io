import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { useRugTexture } from '@/carpet/rug'
import { net } from '../../story/mill'
import { has } from '../../story/types'
import { damp, type StageProps } from '../craft'

const vertex = `
uniform float clock, wind, raised;
varying vec2 p;
varying float shade;
void main(){
  p=uv;
  vec3 q=position;
  float drop=1.-uv.y;
  float fold=sin(uv.x*32.+.36*cos(uv.y*11.))+sin(uv.y*31.-uv.x*5.)*.424;
  q.y+=1.41*drop*(1.-raised);
  q.z+=.006*fold+.004*sin(uv.y*17.)+(1.-raised)*.051*sin(uv.y*41.);
  q.z+=wind*(sin(uv.y*3.142)*(.161+.023*sin(uv.x*17.+clock*9.))+.012*drop*cos(uv.x*21.-clock*6.));
  q.x+=wind*.079*sin(uv.y*3.672+clock*3.61)*drop;
  shade=.94+fold*.117+.21*uv.y+.068*sin(16.*uv.x+11.*uv.y)+(1.-raised)*.36*cos(uv.y*41.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`
const fragment = `
uniform sampler2D cloth;
uniform float cold, wind;
varying vec2 p;
varying float shade;
void main(){
  vec2 weave=p*vec2(293.,253.);
  vec2 thread=fract(weave)-.5;
  float fine=1.-smoothstep(.223,.77,max(fwidth(weave.x),fwidth(weave.y)));
  float ht=mix(thread.x,thread.y,mod(floor(weave.x)+floor(weave.y),2.));
  float sheen=1.-smoothstep(.0,.491,abs(ht+.04));
  vec3 dye=texture2D(cloth,p).rgb*(shade+fine*((sheen-.49)*.79+.11*cos(ht*49.)));
  vec3 glow=mix(vec3(1.44,.88,.59),vec3(.86,.96,1.42),cold);
  glow+=vec3(.85,.4,.13)*wind*(1.-2.*min(p.x,1.-p.x));
  gl_FragColor=vec4(glow*dye+vec3(.014,.003,.005)+vec3(.027*sheen*fine),1.);
  #include <colorspace_fragment>
}`

export function CarpetSail({ run }: StageProps) {
  const cloth = useRugTexture(net)
  const lake = run.view.save.chapter === 10
  const raised = lake || has(run.view.save, 'woven') ? 1 : 0.19
  const mat = useRef<T.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      cloth: { value: cloth },
      cold: { value: Number(lake) },
      raised: { value: raised },
      clock: { value: 0 },
      wind: { value: 0 },
    }),
    [cloth, lake, raised],
  )
  useFrame((_, dt) => {
    const uniforms = mat.current!.uniforms
    const reduced = run.view.settings.reduced
    uniforms.clock.value = reduced ? 0 : run.t
    const target = run.view.beat === 'return' ? 1 : lake ? 0.64 : 0.38
    uniforms.wind.value = reduced
      ? 0.27
      : damp(uniforms.wind.value, target * raised, 3, dt)
  })
  return (
    <mesh
      position={[0, 2.361, lake ? -0.095 : 0.095]}
      rotation-y={lake ? Math.PI : 0}
    >
      <planeGeometry args={[1.54, 1.41, 42, 40]} />
      <shaderMaterial
        ref={mat}
        side={T.DoubleSide}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </mesh>
  )
}
