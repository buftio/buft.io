import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { useRugTexture } from '@/carpet/rug'
import { net } from '../../story/mill'

export function Cloth({
  time,
  wind,
}: {
  time: () => number
  wind?: () => number
}) {
  const rug = useRugTexture(net)
  const textile = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    textile.current!.uniforms.wind.value = wind?.() ?? 0
    textile.current!.uniforms.clock.value = time()
  })
  return (
    <mesh>
      <planeGeometry args={[1.54, 1.41, 102, 94]} />
      <shaderMaterial
        ref={textile}
        side={T.DoubleSide}
        uniforms={{
          cloth: { value: rug },
          clock: { value: 0 },
          wind: { value: 0 },
          cold: { value: Number(!!wind) },
        }}
        vertexShader={`
    uniform float wind,clock;
    varying vec2 p;
    varying float shade;
    void main(){
     p=uv;
     vec3 q=position;
     float fold=sin(uv.x*32.+.36*cos(uv.y*11.))+sin(uv.y*31.-uv.x*5.)*.424;
     q.z+=.006*fold+.004*sin(uv.y*17.);
     q.z+=wind*(sin(uv.y*3.147)*(.161+.023*sin(uv.x*17.+clock*13.))+.012*cos(uv.x*21.-clock*9.));
     q.x+=wind*.071*sin(uv.y*3.672+clock*3.61)*(1.-uv.y);
     shade=.93+fold*.117+.28*uv.y+.068*sin(16.*uv.x+11.*uv.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    }`}
        fragmentShader={`
    uniform sampler2D cloth;
    uniform float cold,wind;
    varying vec2 p;
    varying float shade;
    void main(){
     vec2 uv=p*vec2(293.,253.);
     vec2 thread=fract(uv)-.5;
     float fine=1.-smoothstep(.223,.77,max(fwidth(uv.x),fwidth(uv.y)));
     float parity=mod(floor(uv.x)+floor(uv.y),2.);
     float ht=mix(thread.x,thread.y,parity);
     float sheen=1.-smoothstep(.0,.491,abs(ht+.04));
     vec3 dye=texture2D(cloth,p).rgb;
     dye=dye*(shade+fine*((sheen-.49)*.79+.11*cos(ht*49.)));
     vec3 glow=mix(vec3(1.51,.771,.471),vec3(.71,.842,1.4),cold);
     glow+=vec3(.838,.403,.058)*wind*(1.-2.*min(p.x,1.-p.x));
     gl_FragColor=vec4(glow*dye+vec3(.014,.003,.005)+vec3(.027*sheen*fine),1.);
    }`}
      />
    </mesh>
  )
}
