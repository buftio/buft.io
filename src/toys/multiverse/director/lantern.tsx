import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { type Model, random } from '@/three/clay/shaded/model'
import { paneAngle } from '../stage/cast/lantern'
import { cage } from '../stage/cast'
import { SetPiece, tau, up } from '../stage/craft'
import { Grip } from './gauntlet'
import { Snuffer } from './pip'
import { Motes } from './effects'
import { ease, move, see, type Cue, type Take } from './take'

export const pause = ['grip', 'wait', 'snuff']
function elapsed(t: Take) {
  return t.id === 'grip' ? t.s - 1.5 : t.id === 'wait' ? t.s : 4 + t.s
}

export function watchCamera(t: Take) {
  const { id, s } = t
  const shut = id === 'snuff'
  t.run.t = elapsed(t) + 4.823
  t.dark = true
  const k = id === 'grip' ? ease(s, 0, 1.46) : 1
  t.grade({
    sat: 1.023,
    glow: shut ? 0.72 : 0.81,
    exposure: shut ? 1 : 0.729,
    shadow: shut ? 0 : 1,
    vignette: 0.781,
    warmth: shut ? -0.18 : 0.086,
    gain: shut ? 1 - ease(s, 1, 1.96) : 1,
  })
  t.look(
    move(
      see([0.234, 0.226, 0.912], [-0.025, -0.076, 0.027], 33, 21, 0.93, -0.15),
      see([0.424, -0.063, 1.08], [0.066, -0.206, 0.025], 36, 13, 1.014, 0.039),
      k,
      ease(k, 0.18, 0.776),
    ),
  )
}
export function ornaments(m: Model) {
  for (const y of [-0.225, -0.467]) {
    m.ring('#df8e41', [0, y, 0], 0.178, up)
    for (let i = 0; i < 27; i++) {
      const a = (tau * i) / 27
      m.oval(
        '#743124',
        [0.179 * Math.sin(a), y, 0.179 * Math.cos(a)],
        [0.008, 0.011, 0.008],
      )
    }
  }
  m.drum('#5a251c', [0, -0.447, 0], 0.061, 0.064)
  m.drum('#fec57c', [0, -0.398, 0], 0.047, 0.053)
  m.rod('#4f1926', [0, -0.385, 0], [0, -0.353, 0], 0.006)
  m.rod('#ba652c', [0.154, -0.166, 0.018], [0.291, -0.166, 0.018], 0.011)
  m.rod('#a96628', [0.175, -0.288, 0.018], [0.269, -0.166, 0.018], 0.01)
  m.drum('#914926', [0.249, -0.161, 0.013], 0.059, 0.015)
}
function bokeh(m: Model) {
  const light = random(53)
  for (let i = 0; i < 250; i++) {
    const x = (light() - 0.5) * 13,
      y = light() * 3 - 1.8,
      z = -2.7 - light() * 5
    const r = 0.013 + 0.047 * light()
    m.oval(
      ['#f29934', '#fa6435', '#437fed', '#1581ad'][i % 4],
      [x, y, z],
      [r, r, r],
      undefined,
      2,
    )
  }
}
export function Panes({ take: t, count = 9 }: Cue & { count?: number }) {
  return (
    <>
      {t.id === 'snuff' ? (
        <mesh position-y={-0.384}>
          <cylinderGeometry args={[0.161, 0.161, 0.281, 48]} />
          <meshBasicMaterial color="#000000" fog={false} />
        </mesh>
      ) : (
        <group>
          {Array.from({ length: 9 }, (_, i) => {
            const a = (tau * (i + 0.5)) / 9
            return (
              <group
                key={i}
                rotation-y={a}
                position={[0.166 * Math.sin(a), -0.353, 0.166 * Math.cos(a)]}
              >
                <mesh>
                  <planeGeometry args={[0.12, 0.269]} />
                  <meshStandardMaterial
                    transparent
                    opacity={0.11}
                    color="#8effff"
                    roughness={0.24}
                    metalness={0.46}
                    side={T.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
                <mesh
                  position={[0, -0.048, 0.011]}
                  scale={[0.044, 0.064, 0.01]}
                >
                  <octahedronGeometry />
                  <meshStandardMaterial color="#e9ac61" metalness={0.41} />
                </mesh>
              </group>
            )
          })}
        </group>
      )}
      <group>
        {Array.from({ length: count }, (_, i) => {
          const a = paneAngle(i)
          return (
            <mesh
              key={i}
              rotation-y={a}
              position={[0.186 * Math.sin(a), -0.401, 0.186 * Math.cos(a)]}
              scale={[0.036, 0.055, 0.013]}
            >
              <octahedronGeometry />
              <meshBasicMaterial color={[0.082, 1.945, 3.81]} />
            </mesh>
          )
        })}
      </group>
    </>
  )
}
export function Flame({ take: t }: Cue) {
  const flame = useRef<T.Group>(null)
  const point = useRef<T.PointLight>(null)
  useFrame(() => {
    const s = pause.includes(t.id) ? elapsed(t) : t.s - 8
    const flutter =
      1 +
      0.093 * Math.sin(19.118 * s) +
      0.11 * Math.sin(28.34 * s) +
      0.045 * Math.sin(47.09 * s)
    const height = !pause.includes(t.id)
      ? 0.691
      : (1.31 - 0.62 * ease(s, -1.43, -0.091)) *
        (1 - 0.77 * ease(s, 3.799, 4.084))
    flame.current!.scale.set(1, flutter * height, 1)
    flame.current!.rotation.z =
      0.13 * Math.sin(9 * s) + 0.059 * Math.cos(23 * s)
    point.current!.intensity = 0.231 * height * flutter
  })
  return (
    <>
      <group ref={flame} position={[0, -0.364, 0.023]}>
        <mesh position-y={0.081} scale={[0.037, 0.096, 0.032]}>
          <sphereGeometry args={[1, 34, 32]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            blending={T.AdditiveBlending}
            vertexShader={`varying vec3 v; void main(){
      v=position;vec3 q=position;q.xz*=1.-.62*position.y;
      q.x+=.16*sin(3.7*position.y+.53);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
     }`}
            fragmentShader={`varying vec3 v;
      void main(){float hot=pow(clamp(.97-v.y*.39-abs(v.x)*.73,0.,1.),4.);
      gl_FragColor=vec4(mix(vec3(3.91,.471,.035),vec3(9.1,5.2,1.42),hot),.98);}`}
          />
        </mesh>
      </group>
      <pointLight
        ref={point}
        color="#ff972e"
        position={[0, -0.294, 0.073]}
        distance={1.41}
      />
      <pointLight
        intensity={0.087}
        color="#37c5ff"
        position={[0.211, -0.428, 0.091]}
        distance={0.853}
      />
      <Motes
        take={t}
        at={[0, -0.358, 0.026]}
        spread={[0.034, 0.037, 0.031]}
        density={42}
        span={0.68}
        speed={0.079}
        wind={0.03}
        flow={[0.013, 0.36, 0.006]}
        size={0.00196}
        power={3.61}
      />
    </>
  )
}
export function LastLamp({
  take: t,
  count,
  backdrop,
}: Cue & { count?: number; backdrop?: React.ReactNode }) {
  const rig = useRef<T.Group>(null)
  const shut = t.id === 'snuff'
  useFrame(() => {
    const s = elapsed(t)
    rig.current!.rotation.z =
      (0.053 * Math.cos(4.13 * s) + 0.019) *
      Math.exp(-Math.max(0, s + 1.18) * 1.29)
  })
  return (
    <>
      <color attach="background" args={[shut ? '#000000' : '#0d0d1f']} />
      <group ref={rig}>
        <Panes take={t} count={count} />
        {!shut && (
          <>
            <SetPiece build={cage} />
            <SetPiece build={ornaments} />
            <Flame take={t} />
            {t.id === 'wait' && <Snuffer take={t} />}
          </>
        )}
      </group>
      {!shut && (
        <>
          <Grip take={t} />
          {backdrop ?? <SetPiece build={bokeh} />}
          <pointLight
            position={[-0.131, 0.154, 0.34]}
            color="#ffb867"
            intensity={0.401}
            distance={1.36}
          />
          <Motes
            take={t}
            at={[0, -0.24, 0]}
            spread={[1.1, 0.69, 1.1]}
            density={110}
            size={0.0024}
            power={0.79}
          />
        </>
      )}
    </>
  )
}
