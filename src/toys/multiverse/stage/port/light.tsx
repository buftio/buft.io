import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { gingerCat } from '@/travel/flight/ginger'
import { silkmoth } from '@/travel/river/moth'
import { type Model, gold, ink, ivory, wood } from '@/three/clay/shaded/model'
import { gallery } from '../../director/gallery'
import { has, number } from '../../story/types'
import {
  Dust,
  Halo,
  SetPiece,
  ease,
  finishClay,
  release,
  type StageProps,
  up,
} from '../craft'

const pattern = `
varying vec2 p;
uniform float both,level;
void main(){
  vec2 q=p-vec2(.5,.52);
  float phase=31.416*q.x+.094*sin(24.*p.y);
  float k=1.+both*both-2.*both*cos(phase);
  float core=smoothstep(1.06,3.63,k);
  vec3 c=mix(vec3(.056,.015,.072),vec3(1.45,.78,.18),core);
  c+=vec3(1.43,.8,.266)*pow(1.-both,1.4)*(.44+.56*exp(-8.*dot(q,q)));
  c*=.93+.065*sin(p.y*46.);
  gl_FragColor=vec4(c,level*(.78+.14*smoothstep(0.,.1,fract(4.*p.y))));
}`

export function Wall({ run }: StageProps) {
  const moth = useMemo(() => silkmoth(finishClay), [])
  useEffect(() => () => release(moth.root), [moth])
  const wall = useRef<T.ShaderMaterial>(null)
  const lamp = useRef<T.PointLight>(null)
  const sounding = useRef(false)
  const hoisted = useRef(
    number(run.view.save, 'repaired') === 3 ? -4 : Infinity,
  )
  useFrame(({ size }) => {
    const { beat, save, settings } = run.view
    const t = settings.reduced ? 0 : run.t
    const testing = beat === 'stripe'
    const ready = number(save, 'repaired') === 3
    const s = settings.reduced ? 2.8 : run.beatTime
    const open = testing ? ease(s, 1.02, 2.02) : Number(!save.flame)
    const lift = testing ? ease(s, 1.87, 3.51) - ease(s, 4.21, 5.72) : 0
    const portrait = size.width < size.height
    const reach = lift * (portrait ? 0.16 : 1)
    const wave = Math.cos(t * 6.4)
    const fold = testing
      ? 1.28 - open * 1.21 + 0.094 * lift
      : 0.25 + 0.135 * wave
    moth.fold(fold + lift * 0.079 * wave, fold * 0.88 - 0.053 * wave)
    moth.root.position.set(
      -0.11 * reach,
      lift * (0.14 + wave * 0.025),
      1.31 * reach,
    )
    moth.root.scale.setScalar(
      testing && portrait
        ? Math.min(0.94, (1.96 * size.width) / size.height)
        : 1,
    )
    moth.root.rotation.set(0, 0, 0.12 * lift + 0.021 * wave)
    const u = wall.current!.uniforms
    if (ready && hoisted.current === Infinity) hoisted.current = run.t
    u.level.value =
      ready && settings.reduced ? 1 : ease(run.t - hoisted.current, 0.82, 1.36)
    u.both.value = 1 - open
    lamp.current!.intensity = testing ? 0.19 + open * 3.39 : ready ? 1.03 : 0.31
    const chime = testing && s >= 1.42
    if (chime && !sounding.current) {
      run.music.rustle(2650, 0.105, 1.09, 0.07)
      run.music.tone(880, 0.06, 2.2, 0.26)
      run.music.tone(1318, 0.033, 1.94, 0.46)
    }
    sounding.current = chime
  })
  return (
    <>
      <group scale={0.64} position={[1.63, 1.56, -2.74]}>
        <primitive object={moth.root} />
      </group>
      <pointLight
        ref={lamp}
        position={[1.04, 2.09, -1.05]}
        color="#ffc285"
        distance={3.2}
      />
      <mesh position={[1.63, 1.52, -2.845]}>
        <planeGeometry args={[4.05, 2.64]} />
        <shaderMaterial
          ref={wall}
          transparent
          depthWrite={false}
          uniforms={{ both: { value: 1 }, level: { value: 0 } }}
          vertexShader="varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={pattern}
        />
      </mesh>
      {run.view.beat === 'stripe' && (
        <group position={[1.7, 0.54, -2.6]}>
          <Dust run={run} count={108} span={3.7} high={2.21} color="#ffcc71" />
        </group>
      )}
    </>
  )
}

function winding(m: Model) {
  m.rod(ink, [-1.54, 0.96, -2.89], [-1.54, 3.84, -2.89], 0.022)
  m.rod(gold, [-1.54, 3.84, -2.89], [-1.31, 3.84, -2.89], 0.041)
  m.rod(ink, [-1.31, 3.84, -2.89], [-1.31, 0.62, -2.89], 0.019)
  m.drum(wood, [-1.53, 1.48, -2.74], 0.127, 0.33, up)
  m.ring(gold, [-1.53, 1.48, -2.57], 0.392, undefined, true)
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 4
    m.rod(
      wood,
      [-1.53 - 0.398 * Math.sin(a), 1.48 - 0.398 * Math.cos(a), -2.57],
      [-1.53 + 0.398 * Math.sin(a), 1.48 + 0.398 * Math.cos(a), -2.57],
      0.032,
    )
  }
  m.drum(ivory, [-1.53, 1.48, -2.56], 0.106, 0.142, up)
  m.oval('#783343', [-2.44, 0.105, -2.16], [0.72, 0.133, 0.493])
  m.oval('#e2ac74', [-2.44, 0.174, -2.16], [0.644, 0.118, 0.424])
  m.ring(gold, [-2.11, 0.294, -1.89], 0.087, up, true)
  m.rod(gold, [-2.11, 0.286, -1.89], [-2.4, 0.285, -1.89], 0.033)
  m.box(gold, [-2.36, 0.294, -1.84], [0.062, 0.046, 0.095])
}

function Keeper({ run }: StageProps) {
  const cat = useMemo(() => {
    const root = new T.Group()
    return { root, pose: gingerCat(finishClay, root) }
  }, [])
  useEffect(() => () => release(cat.root), [cat])
  useFrame(() => {
    const { beat, settings, save } = run.view
    const t = settings.reduced ? 0 : run.t
    const awake = has(save, 'turn')
    const s = beat === 'beacon' && !settings.reduced ? run.beatTime : 6
    const leap = ease(s, 3.26, 4.26)
    const drop = ease(s, 4.47, 5.66)
    const glance = awake ? ease(s, 0.61, 1.52) : 0
    const stretch = Math.sin(Math.PI * leap) + Math.sin(Math.PI * drop)
    cat.pose(0.014 + 0.196 * glance + 0.192 * stretch, t)
    const spine = cat.root.children[0]
    spine.position.setZ(0)
    spine.rotation.set(
      spine.rotation.x,
      -0.72 + 0.5 * glance - 0.87 * stretch,
      spine.rotation.z,
    )
    cat.root.position.set(
      -0.46 - 1.96 * leap,
      4.78 -
        1.61 * leap -
        2.63 * drop +
        0.54 * stretch +
        0.012 * Math.cos(4.2 * t),
      -2.78 + 0.59 * drop + 0.29 * stretch,
    )
  })
  return <primitive object={cat.root} scale={0.776} />
}

const light = `
  varying float fade,rim;
  void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    fade=smoothstep(.04,.8,uv.y);
    rim=abs(dot(normalMatrix*normal,normalize(v.xyz)));
    gl_Position=projectionMatrix*v;
  }
`
export function Lighthouse({ run }: StageProps) {
  const head = useRef<T.Group>(null)
  const target = useRef<T.Object3D>(null)
  const spot = useRef<T.SpotLight>(null)
  const weight = useRef<T.Group>(null)
  const last = useRef(has(run.view.save, 'turn') ? -8 : Infinity)
  useFrame(() => {
    const { save, settings, beat } = run.view
    const on = has(save, 'turn')
    if (on && last.current === Infinity) {
      last.current = run.t
      run.music.tone(73, 0.19, 3.78, 0.06, 'sine', 0.77)
      run.music.tone(220, 0.11, 4.01, 0.47, 'sine', 0.92)
    }
    const t = run.t - last.current
    const progress = on ? (settings.reduced ? 1 : ease(t, 0, 1.13)) : 0
    weight.current!.position.y = 2.92 - 2.44 * progress
    const g = head.current!
    const bearing = on && !settings.reduced ? -2.88 + 1.16 * t : 0.71
    g.rotation.y = bearing
    g.visible = on
    spot.current!.target = target.current!
    spot.current!.intensity = (beat === 'beacon' ? 101 : 59) * progress
    g.scale.x = g.scale.y = 0.28 + 0.72 * progress
  })
  return (
    <>
      <SetPiece
        build={gallery}
        position={[-0.8796, -0.72, -3.9212]}
        scale={1.24}
      />
      <SetPiece build={winding} />
      <group ref={weight} position={[-1.31, 2.92, -2.89]}>
        <mesh>
          <cylinderGeometry args={[0.116, 0.153, 0.43, 16]} />
          <meshStandardMaterial
            color="#ffc05a"
            roughness={0.27}
            metalness={0.38}
          />
        </mesh>
      </group>
      {!has(run.view.save, 'cat') && <Keeper run={run} />}
      <group ref={head} position={[-0.8796, 4.68, -3.9212]}>
        <object3D ref={target} position={[0, -3.8, 13]} />
        <spotLight
          ref={spot}
          position={[0, -0.18, 0.86]}
          penumbra={0.79}
          angle={0.255}
          distance={25}
          color="#ffbd50"
        />
        <Halo at={[0, 0, 0.76]} size={4.22} color="#ffda77" strength={0.96} />
        {[0.115, 0.222].map((width, i) => (
          <mesh
            key={width}
            position={[0, -2.48, 9]}
            rotation-x={-Math.PI / 2 + 0.269}
          >
            <cylinderGeometry args={[0.24, width * 18, 18.67, 32, 1, true]} />
            <shaderMaterial
              transparent
              depthWrite={false}
              side={T.DoubleSide}
              blending={T.AdditiveBlending}
              uniforms={{ power: { value: i ? 0.093 : 0.182 } }}
              vertexShader={light}
              fragmentShader="varying float fade,rim;uniform float power;void main(){gl_FragColor=vec4(1.,.642,.23,power*fade*pow(rim,1.62));}"
            />
          </mesh>
        ))}
      </group>
    </>
  )
}
