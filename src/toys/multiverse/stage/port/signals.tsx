import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  type Model,
  gold,
  ink,
  ivory,
  mint,
  pine,
  red,
  wood,
} from '@/three/clay/shaded/model'
import { type StageProps, ease, Halo, SetPiece, Shade, tau, up } from '../craft'
import { local } from '../shops'
import { has, number } from '../../story/types'
import { logs, stalled } from '../../story/port'

function hardware(m: Model) {
  for (const s of [-1, 1]) {
    for (const y of [0.58, 1.55]) {
      m.drum(gold, [5.38 + 0.26 * s, y, 4.032], 0.099, 0.119, up)
      m.drum(ink, [5.38 + 0.26 * s, y, 4.095], 0.063, 0.048, up)
    }
    for (const y of [0.19, 1.79])
      m.box(gold, [5.38 + 0.511 * s, y, 3.56], [0.109, 0.091, 0.83])
    m.rod(
      ink,
      [5.38 + 0.521 * s, 0.62, 3.86],
      [5.38 + 0.68 * s, 0.34, 3.86],
      0.041,
    )
    m.rod(
      ink,
      [5.38 + 0.68 * s, 0.34, 3.86],
      [5.38 + 0.68 * s, 0.02, 3.86],
      0.041,
    )
  }
  m.ring(gold, [5.38, 2.3, 3.663], 0.383)
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    m.box(
      wood,
      [5.38 + 0.309 * Math.sin(a), 2.3 + 0.309 * Math.cos(a), 3.654],
      [0.028, 0.071, 0.018],
      [0, 0, -a],
    )
  }
  m.oval(red, [5.38, 2.3, 3.69], [0.051, 0.051, 0.044])
  for (let i = 0; i < 2; i++) {
    const x = 4.969 + 0.822 * i
    m.drum(ink, [x, 2.088, 3.86], 0.133, 0.17, up)
    m.oval('#6d343e', [x, 2.088, 3.94], [0.101, 0.101, 0.073])
  }
  m.drum(ink, [-6.59, 0.48, -4.96], 0.093, 0.96)
  m.drum(gold, [-6.59, 0.93, -4.86], 0.109, 0.28, up)
  m.rod(ink, [-6.59, 0.92, -4.93], [-7.51, 0.92, -4.93], 0.042)
  m.rod(ink, [-8.04, 1.193, -5.14], [-8.04, 0.92, -4.93], 0.042)
  m.rod(ink, [6.57, 0, -5.17], [6.57, 3.24, -5.17], 0.067)
  m.rod(gold, [6.57, 0.32, -5.17], [6.57, 3.21, -5.17], 0.044)
  m.drum(gold, [6.57, 0.156, -5.17], 0.197, 0.312)
  m.bulb([6.57, 3.286, -5.17], 0.094, 0.62)
  for (const d of [-1, 1])
    m.rod(
      ivory,
      [6.45, 0.37, -5.17 + d * 0.046],
      [6.547, 3.17, -5.17 + d * 0.046],
      0.015,
    )
}

function wheel(m: Model) {
  m.ring(red, [0, 0, 0], 0.339, undefined, true)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    m.rod(gold, [0, 0, 0], [0.336 * Math.cos(a), 0.336 * Math.sin(a), 0], 0.028)
  }
  m.drum(ink, [0, 0, 0], 0.088, 0.113, up)
  m.drum(ivory, [0, 0.336, 0.066], 0.044, 0.178, up)
}
function hand(m: Model) {
  local(m, [0, 0, 0], 1.15, pine, ink)
  m.box(red, [0, 0.763, 0.22], [0.424, 0.1, 0.154])
}
export function cargo(m: Model) {
  for (const side of [-1, 1])
    for (let j = 0; j < 2; j++) {
      const x = side * 0.139,
        z = j * 0.211 + 0.046
      m.box(j ? '#b14035' : pine, [x, -0.027, z], [0.267, 0.174, 0.202])
      m.box(gold, [x, -0.025, z], [0.04, 0.179, 0.208])
      m.box(ivory, [x, 0.062, z], [0.177, 0.01, 0.019])
    }
}
export function ShipSignal({ run }: StageProps) {
  const start = useRef(number(run.view.save, 'repaired') === 3 ? -5 : Infinity)
  const reply = useRef<T.Group>(null)
  useFrame(() => {
    const ready = number(run.view.save, 'repaired') === 3
    if (ready && start.current === Infinity) start.current = run.t
    const t = run.t - start.current
    const flash =
      ease(t, 0.81, 0.98) -
      ease(t, 1.11, 1.32) +
      ease(t, 1.42, 1.59) -
      ease(t, 1.8, 2.12)
    const g = reply.current!
    g.visible = ready
    g.scale.setScalar(run.view.settings.reduced ? 0.49 : 0.34 + flash * 0.82)
  })
  return (
    <group ref={reply} position={[-0.094, 0.533, -0.55]}>
      <Halo at={[0, 0, 0]} color="#fff3a7" size={1.21} strength={1.7} />
    </group>
  )
}

function Pennant({ run }: StageProps) {
  const flag = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    flag.current!.uniforms.t.value = run.view.settings.reduced ? 0 : run.t
  })
  return (
    <mesh>
      <planeGeometry args={[1, 1, 24, 3]} />
      <shaderMaterial
        ref={flag}
        side={T.DoubleSide}
        uniforms={{ t: { value: 0 } }}
        vertexShader={`uniform float t;varying vec2 p;varying float fold;
      void main(){p=uv;
        float x=p.x,w=x*9.-t*5.7;
        fold=.82+.18*cos(w);
        vec3 v=vec3(1.46*x,position.y*(.81-.22*x)+x*(.085*sin(w)-.12),x*.26*sin(w));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`}
        fragmentShader={`varying vec2 p;varying float fold;void main(){
        vec2 q=(p-vec2(.41,.5))*vec2(1.79,1.);
        float crossbar=1.-smoothstep(.048,.064,min(abs(q.x),abs(q.y)));
        float mark=1.-smoothstep(.241,.25,length(q));
        float hem=step(.445,abs(p.y-.5));
        vec3 c=mix(vec3(.72,.019,.027),vec3(1.,.8,.41),max(mark*(1.-crossbar),hem));
        gl_FragColor=vec4(c*fold,1.);
      }`}
      />
    </mesh>
  )
}

function Flare({ run }: StageProps) {
  const born = useRef(run.t)
  const flare = useRef<T.Group>(null)
  const tail = useRef<T.Mesh>(null)
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    const k = run.view.settings.reduced
      ? 0.44
      : ((t - born.current) % 4.3) / 4.3
    const h = run.view.settings.reduced ? 2.21 : 9 * k - 6 * k * k
    const g = flare.current!
    g.position.set(2.82 - 1.18 * k, 0.78 + h, -8.73)
    g.scale.setScalar(run.view.settings.reduced ? 1 : 1 - ease(k, 0.69, 0.98))
    tail.current!.scale.y = 0.92 * Math.min(1, h)
  })
  return (
    <group ref={flare}>
      <Halo at={[0, 0, 0]} size={4.5} color="#ff211b" strength={2.1} />
      <mesh>
        <sphereGeometry args={[0.112, 12, 10]} />
        <meshBasicMaterial color="#fff8dc" />
      </mesh>
      <mesh ref={tail} position-y={-0.45}>
        <coneGeometry args={[0.07, 1, 8]} />
        <meshBasicMaterial
          color="#ff3621"
          transparent
          opacity={0.67}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export function Signals({ run }: StageProps) {
  const relay = logs.find((l) => l.id === 'wire')!
  const minute = relay.stamp - (has(run.view.save, 'sync') ? relay.offset : 0)
  const repaired = number(run.view.save, 'repaired')
  const before = useRef(repaired)
  const last = useRef(run.view.note)
  const time = useRef(-10)
  const failed = useRef(-10)
  const wire = useRef<T.Group>(null)
  const brake = useRef<T.Group>(null)
  const cable = useRef<T.Group>(null)
  const hoist = useRef<T.Group>(null)
  const sailor = useRef<T.Group>(null)
  const status = useRef<T.MeshBasicMaterial>(null)
  useFrame(() => {
    const { settings, note } = run.view
    if (before.current !== repaired) {
      before.current = repaired
      time.current = run.t
      if (repaired === 1) {
        run.music.bell(7, 1.73)
        run.music.tone(587, 0.114, 1.39, 0.34)
      } else if (repaired === 2) {
        run.music.rustle(2850, 0.24, 0.77)
        run.music.tone(119, 0.21, 0.48)
      } else {
        run.music.tone(146.83, 0.21, 1.82, 0.18, 'triangle', 0.16)
        run.music.tone(220, 0.18, 1.54, 0.45, 'triangle', 0.17)
      }
    }
    if (last.current !== note && note?.line === stalled) {
      failed.current = run.t
      run.music.tone(143, 0.177, 0.24)
      run.music.tone(103, 0.2, 0.53, 0.14)
    }
    last.current = note
    const t = settings.reduced ? 0 : run.t
    const age = settings.reduced ? 10 : run.t - time.current
    const fail = settings.reduced ? 10 : run.t - failed.current
    const shudder = Math.sin(33 * fail) * (1 - ease(fail, 0, 0.7))
    const progress = (n: number) =>
      repaired === n
        ? ease(age, 0.03, n === 3 ? 1.24 : 0.69)
        : Number(repaired > n)
    const reset = progress(1),
      stop = progress(2),
      lift = progress(3)
    status
      .current!.color.set(reset > 0.7 ? '#74fff0' : '#ff3927')
      .multiplyScalar(reset > 0.7 ? 2 : 1.52 + 0.5 * Math.sin(t * 4.6))
    wire.current!.children.forEach((o, i) => {
      o.rotation.z = (i ? 1 : -1) * 0.492 * (1 - reset)
      o.scale.y = 1.14 - 0.14 * reset
    })
    brake.current!.rotation.z = -5.47 * stop + 0.37 * shudder
    cable.current!.rotation.z = 0.91 * (1 - stop) + 0.14 * shudder
    hoist.current!.position.y = 1.59 + 1.16 * lift + 0.135 * shudder
    const hand = sailor.current!
    const [x, z] = run.hero.at
    const near = 1 - ease(Math.hypot(x - 5.67, z + 5.64), 1.25, 4.58)
    hand.rotation.y =
      0.96 +
      0.21 * Math.cos(t * 0.87) +
      near * (Math.atan2(x - 5.67, Math.max(0.1, z + 5.64)) - 0.82) +
      lift * 0.93
    hand.rotation.z =
      0.032 * Math.sin(1.93 * t) + 0.16 * Math.sin(lift * Math.PI * 4)
    hand.position.y = Math.abs(Math.sin(lift * Math.PI * 4)) * 0.14
  })
  return (
    <>
      <SetPiece build={hardware} />
      <group position={[5.38, 2.3, 3.669]}>
        {[60, 720].map((period) => (
          <group key={period} rotation-z={(-minute * tau) / period}>
            <mesh position-y={period === 60 ? 0.147 : 0.098}>
              <boxGeometry
                args={
                  period === 60 ? [0.032, 0.294, 0.021] : [0.058, 0.196, 0.02]
                }
              />
              <meshBasicMaterial color={ink} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={wire} position={[5.38, 0.58, 4.102]}>
        {[-1, 1].map((s) => (
          <group key={s} position-x={s * 0.26} position-z={s * 0.045}>
            <mesh position={[0, 0.485, 0]}>
              <cylinderGeometry args={[0.053, 0.053, 0.97, 9]} />
              <meshStandardMaterial
                color={s === 1 ? mint : red}
                emissive={s === 1 ? mint : red}
                emissiveIntensity={0.37}
              />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[repaired ? 5.791 : 4.969, 2.088, 3.99]}>
        <sphereGeometry args={[0.099, 14, 10]} />
        <meshBasicMaterial ref={status} />
        <Halo
          at={[0, 0, 0]}
          size={1.29}
          color={repaired ? '#52ffcb' : '#ff4a21'}
        />
      </mesh>
      <group ref={brake} position={[-6.59, 0.93, -4.737]}>
        <SetPiece build={wheel} />
      </group>
      <group ref={cable} position={[-7.51, 0.92, -4.93]}>
        <mesh position-x={-0.272} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.043, 0.043, 0.544, 9]} />
          <meshStandardMaterial color={ink} />
        </mesh>
        <mesh position-x={-0.54}>
          <sphereGeometry args={[0.083, 12, 8]} />
          <meshBasicMaterial color={repaired >= 2 ? '#77ffcb' : '#ff5a18'} />
        </mesh>
      </group>
      <group ref={sailor} position={[5.71, 0, -5.64]}>
        <SetPiece build={hand} />
        <Shade r={0.58} d={0.44} />
      </group>
      <group ref={hoist} position={[6.57, 1.59, -5.17]}>
        <Pennant run={run} />
      </group>
      {repaired === 2 && <Flare run={run} />}
    </>
  )
}
