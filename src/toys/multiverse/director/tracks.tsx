import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { Traveller } from '../stage/cast'
import { Motes } from './effects'
import { underfoot } from './frost'
import { Pilgrim } from './pilgrim'
import { ease, mix, orbit, type Cue, type Take } from './take'

export const steps = ['tracks']
export function trackCamera(t: Take) {
  const s = t.s
  t.dark = true
  if (t.notes.square) {
    trail(t)
    return
  }
  const yaw = ease(s, 1.388, 3.033)
  const up = ease(s, 2.872, 3.69)
  const pull = ease(s, 0.22, 1.541)
  const q = Math.sin(Math.PI * yaw)
  const z = -1.592 + 0.955 * Math.min(s, 1.932) + 0.934 * up
  t.look(
    orbit(
      [mix(-0.409, -0.013, pull), 0.015 + 0.324 * up, z],
      0.608 + 0.494 * pull - 0.198 * q - 0.26 * yaw + 1.036 * up,
      -0.65 + 0.273 * pull - 2.715 * yaw,
      0.351 + 0.303 * pull + 0.337 * q + 0.234 * yaw - 0.699 * up,
      38 + 3 * q - 7 * yaw + 1 * up,
      13,
      -0.144 + 0.101 * pull - 0.121 * q + 0.043 * up,
    ),
  )
  t.grade({
    exposure: 1.116,
    shadow: 0,
    glow: 0.938,
    warmth: -0.216,
    gain: 0.485 + 0.515 * ease(s, 0, 0.369),
    sat: 0.876,
    vignette: 0.76,
  })
}
function trail(t: Take) {
  const s = t.s
  const swing = ease(s, -0.08, 2.94)
  const up = ease(s, 2.81, 3.74)
  const tilt = Math.sin(swing * Math.PI)
  const z = -1.845 + 0.982 * Math.min(s, 2.32) + 0.878 * up
  const open = ease(s, -0.15, 0.334)
  t.look(
    orbit(
      [-0.012 * (1 - swing), 0.018 + 0.332 * up, z],
      0.836 - 0.683 * tilt + 1.153 * up,
      -2.986 - 0.278 * swing,
      1.036 + 0.24 * open + 0.306 * tilt + 0.194 * swing - 1.226 * up,
      52 + 0.86 * tilt - 10 * up,
      9,
      0.077 - 0.281 * tilt - 0.094 * swing,
    ),
  )
  t.grade({
    exposure: 1.024,
    shadow: 0,
    glow: 1.133,
    warmth: -0.324,
    sat: 1.09,
    vignette: 0.963,
  })
}
function Ground({ take: t }: Cue) {
  const floor = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    floor.current!.uniforms.seconds.value = t.s
  })
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[160, 160]} />
      <shaderMaterial
        ref={floor}
        defines={t.notes.square ? { TWO_TRAILS: 1 } : {}}
        uniforms={{ seconds: { value: 0 } }}
        vertexShader={`
     varying vec3 spot;
     void main(){vec4 pt=modelMatrix*vec4(position,1.);spot=pt.xyz;gl_Position=projectionMatrix*viewMatrix*pt;}`}
        fragmentShader={underfoot}
      />
    </mesh>
  )
}
function Hem({ take: t, other = false }: Cue & { other?: boolean }) {
  const cloth = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    cloth.current!.uniforms.seconds.value = t.s
  })
  return (
    <mesh>
      <planeGeometry args={[1, 1, 140, 38]} />
      <shaderMaterial
        ref={cloth}
        side={T.DoubleSide}
        uniforms={{ seconds: { value: 0 }, side: { value: other ? 1 : 0 } }}
        vertexShader={`
    uniform float seconds,side;
    varying vec3 fabric;
    varying vec2 hem;
    void main(){
     float x=uv.x-.5,y=uv.y;
     float a=2.83*x;
     float wave=sin(16.*a+1.38*seconds+side)*.011+sin(7.*a-1.21*seconds)*.027;
     float len=.151+.049*cos(4.1*a+.18)+.018*sin(16.*a+side+seconds*.86)+.061*abs(x);
     float r=.397-y*.146+wave*(1.-y*.66);
     vec3 p=vec3(sin(a)*r,len+.968*y,-cos(a)*r-.179);
     p.z-=.126*(1.-y)*(.5+.46*sin(2.*seconds+side));
     p.x+=.026*sin(seconds*2.4+y*5.7)*(1.-y);
     fabric=vec3(wave,x,y);
     hem=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`}
        fragmentShader={`
    varying vec3 fabric;
    varying vec2 hem;
    uniform float side;
    void main(){
     vec2 p=hem*vec2(23.,29.);
     float y=fabric.z;
     float light=.267+fabric.x*6.16+.244*sin(p.x*1.26)+.19*sin(p.x*2.66-y*2.741);
     float lace=1.-smoothstep(.05,.097,abs(dot(abs(fract(p)-.5),vec2(1))-.359));
     float braid=(step(y,.083)*step(.043,y)*lace+step(y,.024)+step(.088,y)*step(y,.092));
     vec3 dye=mix(vec3(.041,.009,.021),vec3(.003,.009,.028),side);
     vec3 fringe=mix(vec3(.817,.376,.123),vec3(.093,.427,1.33),side);
     float nap=.039*fract(sin(dot(floor(p*14.),vec2(12.61,42.15)))*544.87);
     vec3 c=dye*(.16+light)+fringe*braid*(.09+.41*light+nap);
     c+=fringe*(1.-smoothstep(.0,.017,y))*.637;
     c+=vec3(.091,.34,.92)*pow(abs(fabric.y)*2.,19.);
     gl_FragColor=vec4(c,1.);
    }`}
      />
    </mesh>
  )
}
function Pair({ take: t }: Cue) {
  const figures = useRef<T.Group>(null)
  useFrame(() => {
    const pair = figures.current!
    pair.visible = t.s >= 2.591
  })
  return (
    <group ref={figures} position-z={1.361} position-y={0.017}>
      <group position-x={-0.412}>
        <Traveller run={t.run} />
        <Hem take={t} />
      </group>
      <group position-x={0.412}>
        <Pilgrim at={[0, 0, 0]} facing={0} />
        <Hem take={t} other />
      </group>
    </group>
  )
}
export function Tracks({ take: t }: Cue) {
  return (
    <>
      <color attach="background" args={['#141c39']} />
      <fogExp2 attach="fog" args={['#09224a', 0.059]} />
      <Ground take={t} />
      <Pair take={t} />
      <pointLight
        position={[0, 1.12, 2.32]}
        intensity={2.31}
        distance={3.5}
        color="#5391ff"
      />
      <Motes
        take={t}
        at={[0, 0.57, 2.721]}
        spread={[2.931, 0.837, 1.083]}
        density={116}
        size={0.0157}
        power={1.53}
        span={3.521}
        flow={[-0.237, -0.131, -0.062]}
        speed={0.051}
        tint="#55bcff"
      />
      <Motes
        take={t}
        at={[0, 0.53, 0]}
        spread={[3.1, 0.57, 4.733]}
        density={761}
        size={0.0045}
        power={1.15}
        span={4.39}
        flow={[-0.188, -0.066, -0.018]}
        gravity={0.016}
        speed={0.028}
        tint="#65cfff"
      />
      {Array.from({ length: 12 }, (_, k) => {
        const second = k >= 7,
          i = second ? k - 5 : k
        return (
          <Motes
            key={k}
            take={t}
            start={i * 0.5 + (second ? 5 / 60 : 0)}
            at={[
              (second ? 1 : -1) * 0.412 +
                ((i + Number(second)) % 2 ? 1 : -1) * 0.107,
              0.01,
              -1.735 + i * 0.488,
            ]}
            spread={[0.089, 0.002, 0.156]}
            speed={0.132}
            flow={[0.031, 0.192, 0.054]}
            density={42}
            power={2.42}
            size={0.0033}
            gravity={0.436}
            wind={-0.047}
            tint={second ? '#50c4ff' : '#ffb87f'}
            seed={53 * k + 71}
            span={0.49}
          />
        )
      })}
    </>
  )
}
