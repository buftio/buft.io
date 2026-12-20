import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { gold, wood, type Model, type XYZ } from '@/three/clay/shaded/model'
import { has } from '../../story/types'
import { Traveller } from '../cast'
import { ease, Halo, SetPiece, Shade, up, type StageProps } from '../craft'

const wicks: XYZ[] = Array.from({ length: 9 }, (_, i) => [
  5.58 + 0.25 * Math.sin(i * 0.39),
  0.16,
  0.63 + i * 0.249,
])
function cleats(m: Model) {
  for (const [x, z] of [
    [5.51, 0.46],
    [5.49, 2.83],
    [-5.87, -0.5],
  ]) {
    m.drum(wood, [x, 0.21, z], 0.106, 0.49)
    m.drum(gold, [x, 0.455, z], 0.12, 0.039)
    for (let j = 0; j < 4; j++)
      m.ring('#e8b777', [x, 0.24 + j * 0.037, z], 0.123, up, true)
  }
  for (let i = 0; i < 9; i++) {
    const [x, , z] = wicks[i]
    m.drum('#9c573b', [x, 0.062, z], 0.1, 0.093)
    m.ring(gold, [x, 0.114, z], 0.094, up)
    m.rod('#332139', [x, 0.11, z], [x + 0.021, 0.201, z], 0.021)
    m.rod(
      '#de8c43',
      [x + 0.086, 0.06, z],
      [6.18, 0.05, 1.48 + (z - 1.5) * 0.21],
      0.012,
    )
  }
}
const knots: XYZ[] = [
  ...wicks,
  [5.49, 0.27, 2.83],
  [4.82, 0.07, 3.09],
  [3.94, 0.046, 2.64],
  [2.91, 0.044, 1.81],
  [2.37, 0.048, 1.31],
  [1.59, 0.048, 2.11],
  [0.03, 0.048, 2.65],
  [-1.7, 0.048, 2.03],
  [-2.59, 0.048, 0.63],
  [-3.41, 0.048, 0.22],
  [-4.7, 0.048, -0.16],
  [-5.87, 0.29, -0.5],
  [-6.86, 0.26, -0.51],
  [-7.43, -0.46, -0.51],
]
const thread = new T.CatmullRomCurve3(knots.map((p) => new T.Vector3(...p)))
const steps = 196
const bank = 0.87

function StringOfWicks({ run }: StageProps) {
  const cord = useRef<T.TubeGeometry>(null)
  const bead = useRef<T.Group>(null)
  const wave = useRef<T.Mesh<T.RingGeometry, T.MeshBasicMaterial>>(null)
  const start = useRef(has(run.view.save, 'net') ? run.t - 4 : undefined)
  const tug = useRef(has(run.view.save, 'black') ? run.t - 4 : undefined)
  useFrame(() => {
    if (!cord.current || !bead.current || !wave.current) return
    const { save, settings } = run.view
    if (!has(save, 'net')) return
    if (start.current === undefined) {
      start.current = run.t
      run.music.rustle(1420, 0.19, 1.6, 0.27, 0.54)
    }
    if (has(save, 'black') && tug.current === undefined) {
      tug.current = run.t
      run.music.rustle(478, 0.26, 1.27, 0.29, -0.72)
      run.music.tone(196, 0.12, 2.1, 0.38)
    }
    const wet = tug.current !== undefined
    const t = run.t - (tug.current ?? start.current)
    const progress = settings.reduced ? 1 : ease(t, 0, wet ? 0.54 : 2.58)
    const end = wet ? bank + (1 - bank) * progress : bank * progress
    cord.current.setDrawRange(0, Math.floor(end * steps) * 6 * 5)
    bead.current.visible = true
    thread.getPointAt(end, bead.current.position)
    bead.current.position.y += 0.065
    bead.current.scale.setScalar(
      settings.reduced ? 0.8 : 1 + 0.22 * Math.sin(run.t * 3.13),
    )
    const ring = settings.reduced ? 0.49 : ((t + 1.65) % 2.16) / 2.16
    wave.current.visible = wet && progress === 1
    wave.current.scale.setScalar(0.11 + ring * 1.47)
    wave.current.material.opacity = (1 - ring) * 0.81
  })
  return (
    <>
      <mesh visible={has(run.view.save, 'net')}>
        <tubeGeometry ref={cord} args={[thread, steps, 0.016, 5, false]} />
        <meshBasicMaterial color="#ffbc65" />
      </mesh>
      <group ref={bead} visible={false}>
        <mesh>
          <sphereGeometry args={[0.064, 12, 8]} />
          <meshBasicMaterial color="#fff5ce" />
        </mesh>
        <Halo at={[0, 0, 0]} size={0.97} color="#ffb043" />
      </group>
      <mesh
        ref={wave}
        visible={false}
        position={[-7.43, -0.436, -0.51]}
        rotation-x={-Math.PI / 2}
      >
        <ringGeometry args={[0.972, 1, 72]} />
        <meshBasicMaterial transparent depthWrite={false} color="#ffdda3" />
      </mesh>
    </>
  )
}

export function WestBank({ run }: StageProps) {
  const actor = useRef<T.Group>(null)
  const joined = useRef(has(run.view.save, 'stay') ? run.t - 4 : undefined)
  useFrame((_, dt) => {
    if (!actor.current) return
    const { save, settings } = run.view
    const stay = has(save, 'stay')
    if (stay && joined.current === undefined) joined.current = run.t
    const [x, z] = run.hero.at
    const face = stay ? Math.atan2(2.52, -1.54) : Math.atan2(x + 3.37, z - 1.59)
    const turn = face - actor.current.rotation.y
    actor.current.rotation.y +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) *
      (settings.reduced ? 1 : 1 - Math.exp(-4 * dt))
    const bow =
      joined.current === undefined || settings.reduced
        ? 0
        : ease(run.t - joined.current, 0, 0.58) -
          ease(run.t - joined.current, 0.67, 1.52)
    actor.current.rotation.x = bow * 0.21
  })
  return (
    <>
      <SetPiece build={cleats} />
      <StringOfWicks run={run} />
      <group position={[-3.37, 0.019, 1.59]} scale={1.106}>
        <group ref={actor} rotation-y={1.37}>
          <Traveller run={run} other />
        </group>
        <Shade r={0.62} />
        <Halo
          at={[0, 1.12, -0.21]}
          color="#78bcff"
          strength={0.32}
          size={2.3}
        />
      </group>
      <pointLight
        position={[-3.5, 2.71, 0.77]}
        color="#a3c5ff"
        intensity={4.82}
        distance={5.3}
      />
    </>
  )
}
