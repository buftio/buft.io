import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { GATE_TIME } from '@/lib/customs'
import {
  gold,
  ink,
  ivory,
  pine,
  red,
  wood,
  type Model,
  type XYZ,
} from '@/three/clay/shaded/model'
import { number, owns } from '../../story/types'
import {
  Dust,
  SetPiece,
  Shade,
  up,
  tau,
  damp,
  ease,
  type StageProps,
} from '../craft'
import { cable, Gate } from '../ground'
import { local } from '../shops'
import { sovereign } from './banks'

const route: XYZ[] = Array.from({ length: 20 }, (_, i) => [
  -8.46 + i * 0.86,
  0.076,
  4.65 - i * 0.513,
])
const arch: XYZ[] = Array.from({ length: 15 }, (_, i) => {
  const a = (1 - i / 14) * Math.PI
  return [8.28 + 1.04 * Math.cos(a), 2.34 + 1.04 * Math.sin(a), -5.292]
})
const lamps: XYZ[] = [
  ...route,
  ...[0.84, 1.31, 1.78].map<XYZ>((h) => [7.24, h, -5.292]),
  ...arch,
  ...[1.78, 1.31, 0.84].map<XYZ>((h) => [9.32, h, -5.292]),
]
const clock: XYZ[] = Array.from({ length: GATE_TIME }, (_, i) => {
  const a = (i * tau) / GATE_TIME
  return [-8.46 + 0.237 * Math.sin(a), 0.93 + 0.237 * Math.cos(a), 5.16]
})
export function street(m: Model) {
  m.box(wood, [-8.46, 0.76, 4.65], [0.92, 1.5, 0.86])
  m.box(gold, [-8.46, 1.51, 4.65], [1.11, 0.22, 1.02])
  m.box(ink, [-8.46, 1.627, 4.65], [0.64, 0.023, 0.14])
  m.ring(gold, [-8.46, 0.93, 5.1], 0.345)
  m.drum(ink, [-8.46, 0.93, 5.1], 0.318, 0.083, up)
  for (const p of clock) m.drum(ivory, p, 0.031, 0.04, up)
  for (const k of [-1, 1]) {
    m.box('#ad6234', [-8.46 + k * 0.39, 0.771, 5.077], [0.084, 1.35, 0.069])
    m.box(gold, [-8.46, 0.868 + k * 0.498, 5.087], [0.913, 0.068, 0.086])
  }
  for (const [x, , z] of route) {
    m.box('#6e4c46', [x, 0.018, z], [0.937, 0.045, 0.354], [0, 0.539, 0])
    m.box(gold, [x, 0.048, z], [0.731, 0.012, 0.085], [0, 0.539, 0])
  }
  for (const p of lamps.slice(route.length))
    m.oval('#c3803e', p, [0.079, 0.079, 0.058])
  for (let k = 0; k < 9; k++) {
    const z = -5.57 + k * 0.58
    m.box('#893c39', [8.28, 0.013, z], [2.08, 0.033, 0.578], undefined, 0, 0)
    for (const d of [-1, 1])
      m.box(
        gold,
        [8.28 + d * 0.89, 0.035, z],
        [0.057, 0.015, 0.578],
        undefined,
        0,
        0,
      )
  }
  for (const x of [4.92, 11.94])
    m.rod(wood, [x, 0, -6.35], [x, 5.42, -6.35], 0.069)
  cable(m, [4.92, 5.31, -6.35], [11.94, 5.31, -6.35], 12, 1.044)
  cable(m, [4.92, 5.31, -6.35], [0, 6.7, -10], 10, 1.31)
  cable(m, [11.94, 5.31, -6.35], [11.45, 6, -1.53], 9, 1.36)
}

function Chase({
  run,
  seconds,
  changed,
}: StageProps & { seconds: number; changed: { current: number } }) {
  const mat = useRef<T.ShaderMaterial>(null)
  const positions = useMemo(
    () => new Float32Array([...lamps, ...clock].flat()),
    [],
  )
  const uniforms = useMemo(
    () => ({
      progress: { value: 0 },
      seconds: { value: 0 },
      height: { value: 0 },
    }),
    [],
  )
  useFrame(({ gl, size }) => {
    const u = mat.current!.uniforms
    u.height.value = size.height * gl.getPixelRatio()
    u.progress.value = run.view.settings.reduced
      ? 50
      : Math.min(50, (run.t - changed.current) * 31)
    u.seconds.value = seconds
  })
  return (
    <points visible={seconds > 0} renderOrder={8}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={`uniform float progress,seconds,height;
        varying float light;
        void main(){
          float i=float(gl_VertexID);
          float lag=progress-i;
          float clock=i-${lamps.length.toFixed(1)};
          light=clock>=0.?1.-step(seconds,clock):smoothstep(-.8,.9,lag);
          vec4 v=modelViewMatrix*vec4(position,1.);
          v.z+=.086;
          gl_Position=projectionMatrix*v;
          float diameter=clock>=0.?.38:(i<${route.length.toFixed(1)}?1.55:1.06);
          gl_PointSize=height*projectionMatrix[1][1]*diameter*.5/max(.1,-v.z);
        }`}
        fragmentShader={`varying float light;
        void main(){
          float r=length(gl_PointCoord-.5);
          float core=1.-smoothstep(.042,.068,r);
          float haze=pow(max(0.,1.-2.*r),4.);
          gl_FragColor=vec4(vec3(1.,.82,.46)*core+vec3(1.,.48,.1)*haze,light);
        }`}
      />
    </points>
  )
}
function sentry(m: Model) {
  local(m, [0, 0, 0], 1.44, pine)
  m.box('#b33138', [0, 0.71, 0.46], [0.525, 0.491, 0.072], [0.15, 0, -0.12])
  m.ring(gold, [0, 0.71, 0.507], 0.11)
}
function hand(m: Model) {
  m.rod(gold, [0, 0, 0], [0, 0.174, 0], 0.018)
  m.drum(red, [0, 0, 0], 0.047, 0.048, up)
}
export function Crossing({
  run,
  barrier,
}: StageProps & { barrier: (m: Model) => void }) {
  const arm = useRef<T.Group>(null),
    guard = useRef<T.Group>(null),
    dial = useRef<T.Group>(null),
    payment = useRef<T.Group>(null)
  const glow = useRef<T.PointLight>(null)
  const seconds = number(run.view.save, 'toll'),
    open = seconds > 0
  const changed = useRef(-Infinity),
    was = useRef(open)
  useFrame((_, dt) => {
    const still = run.view.settings.reduced
    if (was.current !== open) {
      changed.current = run.t
      was.current = open
      run.music.rustle(open ? 760 : 312, 0.35, 0.35)
      if (open) {
        run.music.tone(857, 0.15, 0.276)
        run.music.tone(1286, 0.085, 0.631, 0.12)
      }
    }
    const t = still ? 3 : run.t - changed.current
    const lift = open ? ease(t, 0.46, 1.23) : 1 - ease(t, 0, 0.31)
    arm.current!.rotation.z = 1.46 * lift
    glow.current!.intensity = 1.1 + lift * 19
    const yaw = Math.atan2(
      run.hero.at[0] - 9.59,
      Math.max(0.7, run.hero.at[1] + 4.09),
    )
    guard.current!.rotation.y = still
      ? -0.86
      : damp(guard.current!.rotation.y, yaw, 5, dt)
    guard.current!.rotation.x = still
      ? 0
      : 0.11 * Math.sin(3.14 * lift) + 0.032 * Math.sin(run.t * 2)
    dial.current!.rotation.z = (-(GATE_TIME - seconds) * tau) / GATE_TIME
    payment.current!.visible =
      owns(run.view.save, 'One gold') || (open && t < 0.32)
    payment.current!.position.y = open
      ? 2.12 - 1.1 * ease(t, 0, 0.32)
      : 2.024 + (still ? 0 : 0.045 * Math.sin(run.t * 3.4))
    payment.current!.rotation.y = open || still ? 0 : 0.31 * Math.sin(run.t * 2)
  })
  return (
    <>
      <group ref={payment} position={[-8.46, 2.024, 4.65]}>
        <SetPiece build={sovereign} />
      </group>
      <group ref={dial} position={[-8.46, 0.93, 5.183]}>
        <SetPiece build={hand} />
      </group>
      <Gate at={[8.28, 0, -5.62]} open={open} />
      <Chase run={run} seconds={seconds} changed={changed} />
      <group ref={arm} position={[6.7, 1.28, -5.12]}>
        <SetPiece build={barrier} />
      </group>
      <group ref={guard} position={[9.59, 0, -4.09]} rotation-y={-0.86}>
        <SetPiece build={sentry} />
        <Shade r={0.54} />
      </group>
      <pointLight
        position={[8.28, 2.35, -4.56]}
        ref={glow}
        color="#ffa13c"
        distance={5.48}
      />
      {open && (
        <group position={[8.28, 0, -4.72]}>
          <Dust run={run} span={3.47} count={112} high={3.54} />
        </group>
      )}
    </>
  )
}
