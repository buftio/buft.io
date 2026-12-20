import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import {
  keeperGeometry,
  pipGeometry,
  wandGeometry,
  moonGeometry,
} from '@/cameos/lamplighters/models'
import { Patient } from '@/cameos/ward/patient'
import { damp, ease, Figurine, Halo, type StageProps } from '../craft'

function Keepers({ run }: StageProps) {
  const wick = useRef<T.Group>(null),
    pip = useRef<T.Group>(null)
  const wand = useRef<T.Group>(null),
    tip = useRef<T.Group>(null)
  useFrame((_, dt) => {
    const w = run.watch
    const reduced = run.view.settings.reduced,
      t = reduced ? 0 : w.time
    const until = Math.max(...w.light)
    const aiming = w.playable && until > w.time
    const lane = w.light.indexOf(until) - 1
    const hiding = w.playable && w.hidden > w.time
    const sleeping = w.mode === 'safe',
      lost = w.mode === 'lost'
    const approach = (v: number, goal: number) =>
      reduced ? goal : damp(v, goal, 16, dt)
    const a = wick.current!,
      b = pip.current!,
      stick = wand.current!
    a.rotation.y = approach(a.rotation.y, aiming ? 1.15 - lane * 0.5 : 0.7)
    a.rotation.z = approach(
      a.rotation.z,
      lost ? -0.31 : aiming ? -0.2 : 0.04 * Math.sin(3 * t),
    )
    stick.rotation.x = approach(stick.rotation.x, aiming ? -0.39 : 0)
    stick.rotation.z = approach(
      stick.rotation.z,
      aiming ? -0.91 : -0.27 + 0.12 * Math.sin(t * 3),
    )
    tip.current!.scale.setScalar(aiming ? 1.92 : 0.86)
    b.position.y = 1.19 + 0.031 * Math.sin(t * 4)
    b.rotation.z = approach(
      b.rotation.z,
      sleeping ? 0.91 : hiding ? 0.68 : 0.09 * Math.cos(t * 3),
    )
    b.rotation.x = approach(b.rotation.x, sleeping ? 0.88 : lost ? 0.43 : -0.06)
  })
  return (
    <>
      <group
        ref={wick}
        position={[-1.07, 1.19, 1.74]}
        rotation-y={0.7}
        scale={0.82}
      >
        <Figurine build={keeperGeometry} />
        <group ref={wand} position={[0.47, 0.32, 0.26]} scale={0.56}>
          <Figurine build={wandGeometry} />
          <group position-y={3} ref={tip}>
            <mesh>
              <sphereGeometry args={[0.086, 10, 8]} />
              <meshBasicMaterial color="#fffed2" />
            </mesh>
            <Halo at={[0, 0, 0]} size={1.28} color="#ffb73f" strength={1.24} />
          </group>
        </group>
      </group>
      <group
        ref={pip}
        position={[1.04, 1.19, 1.74]}
        rotation-y={-0.72}
        scale={0.76}
      >
        <Figurine build={pipGeometry} />
      </group>
    </>
  )
}

const canopy = `
  varying vec3 view, n;
  varying vec2 v;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    v=uv;
    view=-p.xyz;
    n=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
  }`
const silk = `
  varying vec3 view,n;
  varying vec2 v;
  void main(){
    float edge=pow(1.-abs(dot(normalize(view),normalize(n))),2.);
    float band=1.-smoothstep(.0,.016,abs(v.y-.56));
    float star=abs(fract(v.x*20.)-.5)+abs(v.y-.605)*8.;
    float thread=1.-smoothstep(.0,.21,star);
    vec3 color=mix(vec3(.086,.073,.28),vec3(.32,.92,1.),edge);
    color+=vec3(.42,.56,.65)*(thread+band*.56);
    gl_FragColor=vec4(color,.83+.17*edge);
  }`

function Wake({ run }: StageProps) {
  const patient = useRef<T.Group>(null)
  const start = useRef(run.t)
  useFrame(() => {
    const k = run.view.settings.reduced
      ? 1
      : ease(run.t - start.current, 0.12, 1.21)
    patient.current!.rotation.x = -1.5 + 1.39 * k
    patient.current!.rotation.y = -0.63 * k
  })
  return (
    <>
      <group ref={patient} position={[0, 1.29, 2.83]} scale={1.52}>
        <Patient pose="stand" position={[0, -0.29, 0]} />
      </group>
      <mesh position={[0, 1.09, 3.44]} scale={[0.88, 0.29, 0.64]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#3bb3ad" />
      </mesh>
    </>
  )
}

export function Bedside({
  run,
  awake,
  night,
  safe,
}: StageProps & { awake: boolean; night: boolean; safe: boolean }) {
  const moon = useMemo(() => moonGeometry(0.09), [])
  const light = useRef<T.PointLight>(null)
  const veil = useRef<T.Group>(null)
  const hurt = useRef(-10)
  const last = useRef(-1)
  useFrame(({ clock }, dt) => {
    const w = run.watch,
      reduced = run.view.settings.reduced
    const dark = night && w.playable && w.time < w.hidden
    if (last.current !== w.hit) {
      last.current = w.hit
      if (w.hit >= 0 && !reduced) hurt.current = clock.elapsedTime
    }
    const shield = veil.current!
    const k = reduced
      ? Number(dark)
      : damp(shield.scale.x, Number(dark), 15, dt)
    shield.scale.setScalar(k)
    shield.visible = k > 0.012
    const hit = night && w.hit >= 0 && !reduced && w.time - w.hit < 0.45
    const lamp = light.current!
    lamp.color.set(hit ? '#ff3423' : dark ? '#8a99ff' : '#ffb456')
    lamp.intensity = hit ? 37 : dark ? 7 : night ? 16 : 18
  })
  return (
    <>
      {safe && night ? (
        <Wake run={run} />
      ) : (
        <group
          position={awake ? [1.75, 0, 2.76] : [0, 1, 3.23]}
          scale={1.52}
          rotation-y={awake ? -1 : 0}
        >
          <Patient pose={awake ? 'stand' : 'recline'} hurt={hurt} />
        </group>
      )}
      <pointLight ref={light} position={[0, 3.65, 3.51]} distance={7} />
      {night && <Keepers run={run} />}
      <group ref={veil} position={[0, 0.18, 2.85]} scale={0}>
        <mesh scale={[1.81, 2.13, 2.03]}>
          <sphereGeometry
            args={[1, 44, 24, 0, Math.PI * 2, 0, Math.PI / 2 + 0.09]}
          />
          <shaderMaterial
            vertexShader={canopy}
            fragmentShader={silk}
            transparent
            depthWrite={false}
          />
        </mesh>
        <mesh
          position={[0, 2.12, 0.8]}
          rotation={[-1.15, 0, -0.51]}
          scale={0.36}
          geometry={moon}
        >
          <meshBasicMaterial color="#ffde97" />
        </mesh>
        <Halo
          at={[0, 2.16, 0.87]}
          color="#7cbfff"
          size={1.65}
          strength={0.56}
        />
      </group>
    </>
  )
}
