'use client'

import { useMemo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Origami } from '@/cameos/boat/skiff'
import { lighting } from '@/three/clay/shaded/light'
import { freight } from '@/travel/flight/rail'
import { kit } from '@/travel/flight/thread'
import { dispatch } from '@/travel/flight/window'
import { flyingRug } from '@/travel/flight/rug'
import { piglet, lanternMoth } from '@/travel/flight/visitors'
import { loupe } from '@/travel/flight/optics'
import { delivery } from '@/travel/flight/channel'
import { shortcake } from '@/travel/flight/pastry'
import { ease, release, type StageProps } from './craft'

const finish = lighting()
finish.morning.value = 0.64
const actors = [
  null,
  kit,
  freight,
  delivery,
  (f: typeof finish) => dispatch(f, false),
  piglet,
  lanternMoth,
  loupe,
  flyingRug,
  shortcake,
]

const tunnel = `varying vec2 coord;uniform float t,aspect;
  float hash(float u){return fract(sin(u*94.4)*47482.737);}
  void main(){
    vec2 p=coord*vec2(aspect,1.);
    float a=atan(p.y,p.x);
    float r=length(p);
    float go=smoothstep(0.,.32,t);
    float iris=go*3.1-r;
    float wave=cos(a*9.+t*2.)*.054+sin(a*3.+t*1.6)*.21;
    float streaks=0.;
    for(int i=0;i<3;i++){
      float d=float(i)*.33;
      float id=floor((a+3.142)*(49.+d*37.));
      float b=hash(id+d*12.);
      float fall=fract(t*1.8+b*17.);
      float q=abs(r-fall*fall*3.);
      streaks+=exp(-q*17.)*smoothstep(.824,.987,b);
    }
    vec3 c=mix(vec3(.043,.038,.101),vec3(.51,.16,.113),exp(-r*1.67));
    c+=vec3(.24,.22,.29)*smoothstep(.4,1.,.4+.48*sin(9.*a+3.*r-6.*t))*exp(-abs(r-.65)*3.);
    c+=vec3(1.,.57,.21)*(.61*exp(-abs(iris+wave)*14.)+.44*streaks);
    c+=vec3(1.,.65,.38)*smoothstep(.88,1.01,t);
    gl_FragColor=vec4(c*(.28+.72*smoothstep(-.61,.01,iris+wave)),1.);
  }`
export function Crossing({ run }: StageProps) {
  const c = run.view.save.chapter
  const prop = useMemo(() => actors[c]?.(finish), [c])
  const pivot = useRef<T.Group>(null)
  const uniforms = useMemo(
    () => ({ t: { value: 0 }, aspect: { value: 1 } }),
    [],
  )
  const mat = useRef<T.ShaderMaterial>(null)
  useEffect(
    () => () => {
      if (prop) {
        release(prop.body)
        prop.dispose?.()
      }
    },
    [prop],
  )
  const local = useMemo(() => new T.Vector3(), [])
  useFrame(({ camera, size }) => {
    if (!pivot.current || !mat.current) return
    const t = Math.min(1, run.since / 4.1)
    mat.current.uniforms.t.value = t
    mat.current.uniforms.aspect.value = size.width / size.height
    prop?.pose(t, run.since)
    const g = pivot.current
    const rise = ease(t, 0.03, 0.4),
      fall = ease(t, 0.64, 1)
    g.quaternion.copy(camera.quaternion)
    const x = (t - 0.5) * 1.3,
      y = -0.44 + rise * 0.55 - 0.53 * fall
    g.position
      .copy(camera.position)
      .add(local.set(x, y, -3.87).applyQuaternion(camera.quaternion))
    g.scale.setScalar(
      Math.max(0.001, (rise - fall) * (prop ? (prop.size ?? 1) * 0.54 : 1.96)) *
        (size.width < size.height ? 0.74 : 1),
    )
    if (!prop) g.rotateX(0.31).rotateY(Math.sin(t * 5.7) * 0.6)
  })
  return (
    <>
      <mesh renderOrder={-90} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          depthTest={false}
          depthWrite={false}
          vertexShader={`varying vec2 coord;void main(){coord=position.xy;gl_Position=vec4(position.xy,.0,1.);}`}
          fragmentShader={tunnel}
        />
      </mesh>
      <group ref={pivot} renderOrder={60}>
        {prop ? <primitive object={prop.body} /> : <Origami />}
      </group>
    </>
  )
}
