import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { random } from '@/three/clay/shaded/model'
import { burr } from '../../director/lanes'
import type { Threat } from '../../watch'
import { ease, Halo, SetPiece, Shade, type StageProps } from '../craft'

const colors = ['#77ddff', '#ff5352', '#ffd165']
const vertex = `
  varying vec2 v;
  void main(){
    v=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const signal = `
  varying vec2 v;
  uniform float age, time, danger;
  void main(){
    float x=abs(v.x-.5)*2.;
    float y=v.y;
    float wave=sin(time*4.+y*14.);
    float run=1.-smoothstep(.0,.17,abs(y-age*3.2));
    float litMix=smoothstep(-.09,.04,age-.23*y)*(1.-smoothstep(1.1,1.65,age));
    float rim=smoothstep(.85,.97,x);
    vec3 cold=mix(vec3(.14,.66,.92),vec3(1.,.13,.24),danger);
    vec3 c=cold*(.078+.038*wave+.38*rim+danger*.27);
    c=mix(c,vec3(1.,.57,.14)*(.86+.23*rim)+vec3(.94,.68,.35)*run,litMix);
    gl_FragColor=vec4(c,1.);
  }`

function Sparks({
  age,
  kind,
}: {
  age: { current: number }
  kind: { current: number }
}) {
  const trail = useRef<T.Points>(null)
  const material = useRef<T.PointsMaterial>(null)
  const velocities = useMemo(() => {
    const rand = random(746)
    return Float32Array.from({ length: 3 * 124 }, (_, i) =>
      i % 3 === 1 ? 4.7 * rand() - 1.2 : 5.4 * (rand() - 0.5),
    )
  }, [])
  useFrame(() => {
    const t = age.current
    const p = trail.current!,
      m = material.current!
    p.visible = t >= 0 && t < 0.74
    if (!p.visible) return
    p.position.y = -3 * t * t
    p.scale.setScalar(0.054 + 0.71 * t)
    m.color.set(colors[kind.current])
    m.opacity = 1 - ease(t, 0.18, 0.74)
  })
  return (
    <points ref={trail} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[velocities, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        size={0.092}
        blending={T.AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </points>
  )
}

function Lane({ run, lane }: { lane: number } & StageProps) {
  const d = lane - 1
  const threat = useRef<T.Group>(null),
    bug = useRef<T.Group>(null)
  const last = useRef<Threat | undefined>(undefined)
  const burst = useRef<T.Group>(null),
    age = useRef(-1),
    kind = useRef(0)
  const material = useRef<T.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ age: { value: -1 }, time: { value: 0 }, danger: { value: 0 } }),
    [],
  )
  useFrame((_, dt) => {
    const w = run.watch,
      reduced = run.view.settings.reduced
    const t = reduced ? 0 : w.time
    const actor = threat.current!,
      body = bug.current!
    const o = w.threats.find(
      (o) => o.lane === lane && !o.cleared && o.start <= w.time,
    )
    const lit = w.light[lane] > w.time
    const elapsed = lit ? 1.65 + w.time - w.light[lane] : -1
    const shader = material.current!.uniforms
    shader.age.value = lit && (reduced || w.mode === 'paused') ? 0.7 : elapsed
    shader.time.value = t
    shader.danger.value = Number(!!o)
    if (last.current?.cleared && !reduced) {
      age.current = 0
      kind.current = lit ? 2 : w.hidden >= w.time ? 0 : 1
      burst.current!.position.copy(actor.position)
      burst.current!.position.y += 0.94
    } else if (age.current >= 0) {
      age.current += dt
    }
    last.current = o
    if (o) {
      const p = w.progress(o)
      actor.visible = true
      actor.position.set(d * (3.53 - 3 * p), 0, -6.84 + 8.39 * p)
      body.position.y = 1 + 0.11 * Math.sin(t * 7 + d)
      body.rotation.set(
        -0.4 - 0.12 * Math.cos(t * 7),
        0.26 * Math.sin(t * 4 + d) - d * 0.2,
        0.19 * Math.sin(t * 9) - d * 0.14,
      )
      body.scale.setScalar(
        reduced ? 1 : (0.84 + 0.19 * p) * (0.74 + 0.26 * ease(p, 0, 0.06)),
      )
    } else {
      const k = age.current
      actor.visible = !reduced && k >= 0 && k < 0.23
      if (actor.visible)
        body.scale.setScalar(
          (1 + 0.24 * ease(k, 0, 0.09)) * (1 - ease(k, 0.09, 0.23)),
        )
    }
  })
  return (
    <>
      <mesh
        position={[d * 1.81, 0.066, -2.63]}
        rotation={[-Math.PI / 2, -Math.atan(0.38 * d), 0, 'YXZ']}
      >
        <planeGeometry args={[1.52, 8.03]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          ref={material}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={signal}
        />
      </mesh>
      <group ref={threat} visible={false}>
        <Shade r={0.84} y={0.08} />
        <group ref={bug}>
          <SetPiece build={burr} />
          <Halo at={[0, 0, 0.32]} size={1.28} color="#ff381a" strength={0.47} />
          {[-1, 1].map((s) => (
            <Halo
              key={s}
              at={[s * 0.17, 0.06, 0.465]}
              size={0.34}
              color="#ff8c1f"
              strength={0.94}
            />
          ))}
        </group>
      </group>
      <group ref={burst}>
        <Sparks age={age} kind={kind} />
      </group>
    </>
  )
}
export function Lanes({ run }: StageProps) {
  const flash = useRef<T.PointLight>(null)
  useFrame(() => {
    const w = run.watch
    const until = Math.max(...w.light)
    const lane = w.light.indexOf(until) - 1
    const light = flash.current!
    light.position.set(lane * 1.58, 0.81, -2.28)
    light.intensity = until > w.time ? 12 : 0
  })
  return (
    <>
      <pointLight ref={flash} color="#ffae35" distance={5.8} />
      {[0, 1, 2].map((i) => (
        <Lane key={i} lane={i} run={run} />
      ))}
    </>
  )
}
