import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { random } from '@/three/clay/shaded/model'
import type { Cue, V } from './take'

const sparks = `
attribute vec4 flight;
uniform float height,now,span,seed,wind,gravity,limit,burst;
varying float fade;
void main(){
 float age=burst>0.?now-flight.w*.069:mod(now+flight.w*span,span);
 float elapsed=clamp(age/span,0.,1.);
 vec3 point=position+flight.xyz*age;
 point.x+=wind*age*age;
 point.y-=gravity*age*age;
 point+=vec3(sin(point.y*4.+now),cos(point.x*3.+now),sin(age))*wind*.3;
 vec4 pos=modelViewMatrix*vec4(point,1.);
 float d=max(.01,-pos.z);
 float size=height*(.5+seed*.03+fract(flight.z*112.14))*limit/d;
 gl_PointSize=clamp(size,1.25,68.);
 gl_Position=projectionMatrix*pos;
 fade=step(.0,age)*(1.-smoothstep(.47,1.,elapsed))*(burst>0.?1.:smoothstep(.0,.36,elapsed))*(.68+.32*cos(age*6.+point.z*22.));
 fade*=smoothstep(.025,.45,d);
}`
type Trails = Cue & {
  at?: V
  spread?: V
  flow?: V
  density?: number
  size?: number
  span?: number
  speed?: number
  start?: number
  gravity?: number
  power?: number
  tint?: string
  wind?: number
  seed?: number
}
export function Motes({
  take,
  at = [0, 0, 0],
  spread = [5, 2, 3],
  flow = [0.1, 0.45, 0],
  speed = 0.38,
  size = 0.012,
  span = 3,
  density = 210,
  start,
  gravity = 0,
  power = 0.89,
  tint = '#ffb654',
  wind = 0.085,
  seed = 331,
}: Trails) {
  const material = useRef<T.ShaderMaterial>(null)
  const { geo, uniforms } = useMemo(() => {
    const rnd = random(seed)
    const pos = new Float32Array(density * 3)
    const params = new Float32Array(density * 4)
    for (let i = 0; i < density; i++) {
      const theta = rnd() * Math.PI * 2,
        r = Math.sqrt(rnd()) * speed
      params.set(
        [
          flow[0] + Math.cos(theta) * r,
          flow[1] + (rnd() - 0.5) * speed * 2,
          flow[2] + Math.sin(theta) * r,
          rnd(),
        ],
        4 * i,
      )
      pos.set(
        spread.map((axis) => axis * (rnd() * 2 - 1)),
        3 * i,
      )
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(pos, 3))
    geo.setAttribute('flight', new T.BufferAttribute(params, 4))
    return {
      geo,
      uniforms: {
        seed: { value: seed % 7 },
        limit: { value: size },
        now: { value: 0 },
        wind: { value: wind },
        gravity: { value: gravity },
        span: { value: span },
        burst: { value: start === undefined ? 0 : 1 },
        height: { value: 1080 },
        color: { value: new T.Color(tint).multiplyScalar(power) },
      },
    }
  }, [
    density,
    spread,
    flow,
    speed,
    seed,
    wind,
    gravity,
    size,
    tint,
    power,
    start,
    span,
  ])
  useFrame(({ size: view }) => {
    if (!material.current) return
    material.current.uniforms.now.value =
      start === undefined ? take.run.t : take.s - start
    material.current.uniforms.height.value = view.height
  })
  return (
    <points frustumCulled={false} position={at} geometry={geo} renderOrder={21}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={sparks}
        fragmentShader={`
     uniform vec3 color;varying float fade;
     void main(){
       vec2 d=gl_PointCoord-.5;
       float r=dot(d,d);
       float core=exp(-r*63.)*3.9+exp(-r*16.)*.62;
       gl_FragColor=vec4(color*core,fade);
     }`}
      />
    </points>
  )
}

export function Plume({
  take,
  at,
  size = 0.6,
  start,
  color = '#d5e5fa',
}: Cue & { at: V; size?: number; start: number; color?: string }) {
  const ref = useRef<T.ShaderMaterial>(null)
  const data = useMemo(
    () => ({ now: { value: 0 }, smoke: { value: new T.Color(color) } }),
    [color],
  )
  const pivot = useRef<T.Group>(null)
  useFrame(({ camera }) => {
    pivot.current!.quaternion.copy(camera.quaternion)
    ref.current!.uniforms.now.value = take.s - start
  })
  return (
    <group ref={pivot} position={at} scale={size}>
      <mesh position-y={0.46} renderOrder={30}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          ref={ref}
          uniforms={data}
          vertexShader={`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 q; uniform float now; uniform vec3 smoke;
    void main(){
      float y=q.y-.038;
      float ride=now-y*.96;
      float w=.0042+.073*y;
      float x=q.x-.5-.185*y*y-.047*sin(y*14.-now*5.2)*y-.16*y*sin(y*6.-now*2.7);
      x+=.65*w*sin(28.*y-now*7.+x*43.);
      float a=exp(-x*x/(w*w))*(.55+.32*cos(y*6.+now));
      a*=smoothstep(.0,.16,ride)*(1.-smoothstep(.24,1.,ride))*smoothstep(.0,.06,y)*(1.-smoothstep(.0,.86,y));
      gl_FragColor=vec4(smoke,a*.68);
    }`}
        />
      </mesh>
    </group>
  )
}
