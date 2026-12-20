import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { tug } from '@/travel/river/boat'
import { useRugTexture } from '@/carpet/rug'
import { net } from '../story/mill'
import { LakeWater } from '../stage/lake-water'
import { SetPiece, Halo, tau } from '../stage/craft'
import { sail, pennant } from '../stage/mill'
import { Rock } from '../stage/shore'
import { Motes } from './effects'
import { arc, mix, move, see, ease, type Take, type Cue, type V } from './take'

export const returnTrip = ['diamond', 'sail']
const sailing = (t: Take) => -0.465 + 1.039 * t.dolly
const fall = (t: Take) => -0.427 + 0.043 * Math.sin(6.271 * t.p)
const point = (angle: number, y: number): V => [
  3.941 * Math.sin(angle),
  y,
  4.138 * Math.cos(angle),
]
const center = 0.271
const mast = 0.774
function offset(angle: number, x: number, y: number, z: number): V {
  const o = point(angle, y)
  return [
    o[0] + x * Math.cos(angle) + z * Math.sin(angle),
    y,
    o[2] - x * Math.sin(angle) + z * Math.cos(angle),
  ]
}
export function tripCamera(t: Take) {
  t.dark = true
  if (t.id === 'diamond') {
    t.grade({ warmth: 0.124, glow: 0.62, exposure: 1.306 })
    return t.look(
      move(
        see([0.471, -0.035, 0.588], [0.018, 0.24, 0], 35, 14, 0.809, -0.238),
        see([0, center, 1.301], [0, center, 0], 32, 17),
        t.dolly,
      ),
    )
  }
  const k = t.dolly
  const a = sailing(t)
  t.grade({
    warmth: mix(-0.088, -0.12, k),
    glow: 0.718,
    exposure: 1.064,
    sat: 0.971,
  })
  const start = offset(a, mast, fall(t) + 2.361 + center, 0.134 + 0.075)
  const eye = offset(a, mast, start[1], 1.301 - 0.234 + 0.075)
  const target = arc(start, [0.334, 1.125, 2.892], k)
  if (t.notes.square) target[0] += 1.475 * ease(k, 0.54, 1)
  t.look(
    see(
      arc(eye, [2.736, 1.682, 11.428], 1 - (1 - k) ** 1.864),
      target,
      32 + (t.notes.square ? 18.3 : 5.33) * k,
      17 - 10 * k,
      0,
      -0.092 * Math.sin(Math.PI * k),
    ),
  )
}
function Cloth({ take: t }: Cue) {
  const rug = useRugTexture(net)
  const textile = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    textile.current!.uniforms.wind.value =
      t.id === 'sail' ? ease(t.p, 0, 0.61) : 0
    textile.current!.uniforms.clock.value = t.s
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
          cold: { value: Number(t.id === 'sail') },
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
function Ripples({ take: t }: Cue) {
  const foam = useRef<T.InstancedMesh>(null)
  const drop = useRef(new T.Object3D())
  useFrame(() => {
    const bead = drop.current
    const p = sailing(t)
    for (let i = 0; i < 274; i++) {
      const u = Math.abs((i / 137 + t.s * 0.836) % 1)
      const a = p + 0.252 - 1.409 * u + 0.026 * Math.sin(i * 91)
      const radius =
        (i % 2 ? 1 : -1) *
        (0.411 + u * 2.101 + 0.221 * Math.cos(i * 133 - 6 * t.s))
      const x = (3.941 + radius) * Math.sin(a),
        z = (4.138 + radius) * Math.cos(a)
      const high = (1 - u) * (1 - u)
      const l = 0.046 + 0.028 * Math.sin(i + 17 * u)
      bead.position.set(x, -0.443 + 0.067 * high * Math.cos(5 * i + 21 * u), z)
      bead.rotation.y = -a
      bead.scale.set(l * high + 0.023, 0.006 + high * 0.019, l * high * 0.645)
      bead.updateMatrix()
      foam.current!.setMatrixAt(i, bead.matrix)
    }
    foam.current!.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={foam}
      args={[undefined, undefined, 274]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshBasicMaterial
        color="#98d4f3"
        transparent
        opacity={0.612}
        depthWrite={false}
      />
    </instancedMesh>
  )
}
function Passage({ take: t }: Cue) {
  const boat = useRef<T.Group>(null)
  useFrame(() => {
    const hull = boat.current!
    hull.position.set(...point(sailing(t), fall(t)))
    hull.rotation.set(
      0.028 * Math.sin(t.p * tau),
      sailing(t),
      -0.041 * Math.sin(Math.PI * t.p),
      'YXZ',
    )
  })
  return (
    <>
      <LakeWater run={t.run} low={false} resolution={2} />
      <group position={[-2.572, 0.423, 0.354]} scale={1.868}>
        <Rock />
      </group>
      <pointLight
        color="#557fff"
        intensity={15.91}
        distance={8.11}
        position={[-2.843, 2.521, 1.715]}
      />
      <group ref={boat}>
        <SetPiece build={tug} />
        <group position={[mast, 0, 0.134]}>
          <SetPiece build={pennant} />
          <SetPiece build={sail} />
          <group position={[0, 2.361, 0.075]}>
            <Cloth take={t} />
          </group>
          {[-1, 1].map((i) => (
            <group key={i} position={[i * 1.16, 2.18, 0.026]}>
              <Halo
                at={[0, 0, 0.098]}
                size={1.022}
                color="#ffb23f"
                strength={0.641}
              />
              <pointLight
                intensity={3.28}
                distance={3.31}
                color="#ff9f33"
                position={[0, -0.069, 0.24]}
              />
            </group>
          ))}
        </group>
        <Motes
          take={t}
          at={[-1.53, 0.08, 0.04]}
          spread={[0.538, 0.041, 0.849]}
          size={0.014}
          density={78}
          span={0.896}
          flow={[-3.79, 0.668, 0]}
          speed={0.723}
          gravity={2.23}
          tint="#9adfff"
        />
      </group>
      <Ripples take={t} />
      <Motes
        take={t}
        at={[0, 0.92, 0]}
        spread={[9, 3.11, 8.5]}
        density={749}
        size={0.016}
        speed={0.086}
        power={0.91}
      />
    </>
  )
}
export function Voyage({ take: t }: Cue) {
  return t.id === 'sail' ? <Passage take={t} /> : <Cloth take={t} />
}
