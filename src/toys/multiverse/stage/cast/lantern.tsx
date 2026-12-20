import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { type Model, ink, gold } from '@/three/clay/shaded/model'
import type { Run } from '../../run'
import { ease, Halo, SetPiece, tau, up } from '../craft'
import { touch, type Acting } from './acting'
export function cage(m: Model) {
  const bronze = '#743c27'
  m.ring(bronze, [0, -0.08, 0], 0.094)
  m.drum(ink, [0, -0.168, 0], 0.205, 0.1, undefined, 0.45, 0.12, 9)
  m.drum(gold, [0, -0.201, 0], 0.186, 0.025, undefined, 0.55, 0.186, 9)
  m.drum(bronze, [0, -0.516, 0], 0.151, 0.083, undefined, 0.65, 0.2, 9)
  m.drum(gold, [0, -0.548, 0], 0.11, 0.032, undefined, 0.25, 0.15, 9)
  m.rod('#c43927', [0, -0.55, 0], [0, -0.75, 0], 0.023)
  m.drum('#cf3024', [0, -0.716, 0], 0.06, 0.154, undefined, 0.12, 0.024, 8)
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9,
      x = Math.sin(a) * 0.18,
      z = Math.cos(a) * 0.18
    m.rod(bronze, [x, -0.186, z], [x, -0.5, z], 0.014)
  }
}

export function paneAngle(i: number) {
  return (tau * (i % 2 === 0 ? i + 1 : -i)) / 18
}

function glove(m: Model) {
  m.oval('#492532', [0, 0.024, -0.017], [0.103, 0.066, 0.078])
  m.oval('#985034', [0, 0.077, -0.019], [0.087, 0.019, 0.047])
  for (let i = 0; i < 4; i++) {
    const x = 0.055 - i * 0.037
    const y = 0.05 - Math.abs(i - 1) * 0.004
    m.rod('#542834', [x, y, 0.022], [x, y - 0.068, 0.062], 0.021)
    m.rod('#71382e', [x, y - 0.068, 0.062], [x, y - 0.097, 0.028], 0.018)
    m.oval(
      '#dc9140',
      [x, y - 0.027, 0.058],
      [0.015, 0.012, 0.009],
      undefined,
      0.87,
    )
  }
  m.rod('#733931', [-0.068, 0.034, 0.014], [-0.082, -0.013, 0.059], 0.029)
}

function brass(m: Model) {
  cage(m)
  for (const y of [-0.22, -0.47]) m.ring('#d58436', [0, y, 0], 0.178, up)
  m.drum('#9b4c2b', [0, -0.445, 0], 0.062, 0.063)
  m.drum('#ffcf8e', [0, -0.409, 0], 0.045, 0.046)
  m.rod(ink, [0, -0.394, 0], [0, -0.361, 0], 0.009)
}

function Sparks({ acting, on }: { acting: Acting; on: boolean }) {
  const sparks = useRef<T.InstancedMesh>(null)
  const mote = useMemo(() => new T.Object3D(), [])
  useFrame(() => {
    const t = acting.spark - touch
    const group = sparks.current!
    group.visible = t >= 0 && t < 0.91
    if (!group.visible) return
    for (let i = 0; i < group.count; i++) {
      const a = i * 13.74
      const age = Math.max(0, t - i * 0.003)
      const r = age * (0.81 + 0.28 * Math.cos(i))
      mote.position.set(
        Math.cos(a) * r,
        age * (0.53 + Math.sin(i) * 0.47) +
          (on ? -0.91 * age * age : 0.37 * age),
        Math.sin(a) * r,
      )
      mote.scale.setScalar((on ? 0.025 : 0.018) * (1 - ease(age, 0.08, 0.824)))
      mote.updateMatrix()
      group.setMatrixAt(i, mote.matrix)
    }
    group.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={sparks}
      args={[undefined, undefined, 28]}
      position-y={-0.33}
      frustumCulled={false}
    >
      <octahedronGeometry args={[1]} />
      <meshBasicMaterial color={on ? [5, 2, 0.29] : [0.35, 1.68, 3.4]} />
    </instancedMesh>
  )
}

type LampProps = {
  on: boolean
  panes?: number
  run?: Run
  acting?: Acting
  tiny?: boolean
}
export function Lantern({ on, panes = 0, run, acting, tiny }: LampProps) {
  const flame = useRef<T.Group>(null)
  const lamp = useRef<T.PointLight>(null)
  const paper = useRef<T.MeshStandardMaterial>(null)
  const tip = useRef<T.Group>(null)
  useFrame(() => {
    const t = run && !run.view.settings.reduced ? run.t : 0
    const phase = acting?.spark ?? Infinity
    const k = on
      ? ease(phase, touch - 0.03, touch + 0.09)
      : 1 - ease(phase, touch - 0.08, touch + 0.029)
    const flicker =
      1 + 0.07 * Math.sin(t * 19.118) + 0.059 * Math.cos(t * 28.34)
    const strength =
      k * (flicker + 0.42 * (1 - ease(phase, touch + 0.074, touch + 0.46)))
    const outline = flame.current!
    outline.visible = k > 0.002
    outline.scale.set(k, k * flicker, k)
    outline.rotation.z = 0.093 * Math.sin(t * 9) + 0.076 * Math.cos(t * 23)
    if (acting) tip.current!.getWorldPosition(acting.lamp)
    if (lamp.current)
      lamp.current.intensity = tiny ? 0.032 : 0.1 + strength * 4.69
    paper.current!.emissiveIntensity = 0.045 + 0.69 * strength
    paper.current!.opacity = 0.43 + 0.23 * k
  }, -1.5)
  return (
    <>
      <SetPiece build={brass} />
      {acting && <SetPiece build={glove} />}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.171, 0.171, 0.29, 9]} />
        <meshStandardMaterial
          ref={paper}
          color="#b1744b"
          emissive="#ff7021"
          transparent
          depthWrite={false}
          roughness={0.46}
          metalness={0.21}
        />
      </mesh>
      <group ref={tip} position-y={-0.325} />
      <group ref={flame} position-y={-0.373}>
        <mesh position-y={0.056} scale={[0.05, 0.086, 0.05]}>
          <sphereGeometry args={[1, 14, 12]} />
          <shaderMaterial
            vertexShader={`varying vec3 v; void main(){
          v=position; vec3 p=position; p.xz*=1.-.64*p.y; p.x+=.17*sin(3.6*p.y);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`}
            fragmentShader={`varying vec3 v;void main(){
            float hot=pow(clamp(.97-v.y*.39-abs(v.x)*.73,0.,1.),4.);
            gl_FragColor=vec4(mix(vec3(4.,.82,.031),vec3(12.,7.,3.),hot),1.);}`}
          />
        </mesh>
        <Halo at={[0, 0.053, 0]} size={1.07} strength={0.72} />
      </group>
      {Array.from({ length: panes }, (_, i) => {
        const a = paneAngle(i)
        return (
          <mesh
            key={i}
            position={[0.185 * Math.sin(a), -0.388, 0.185 * Math.cos(a)]}
            rotation-y={a}
            scale={[0.039, 0.063, 0.012]}
          >
            <octahedronGeometry />
            <meshBasicMaterial color={[0.082, 1.945, 3.81]} />
          </mesh>
        )
      })}
      {run && (
        <pointLight
          ref={lamp}
          color="#ff913a"
          distance={4.2}
          position={[0.12, -0.26, 0.15]}
        />
      )}
      {acting && <Sparks acting={acting} on={on} />}
    </>
  )
}
