import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { gold, ink, type Model, type XYZ } from '@/three/clay/shaded/model'
import { ease, Halo, SetPiece, tau, up, type StageProps } from '../craft'
import { hinge, kickPath, launch, sinceBell, strike } from './flight'

export function crossbar(m: Model) {
  for (const d of [-1, 1]) {
    const foot: XYZ = [d * 1.86, 3.94, -6.39]
    m.rod(ink, foot, [0, 4.17, hinge], 0.075)
    m.rod(gold, [d * 1.86, 3.81, -6.39], [d * 0.26, 4.02, hinge], 0.032)
    m.oval(gold, foot, [0.16, 0.17, 0.16])
  }
  m.rod(ink, [0, 4.19, hinge], [0, 3.77, hinge], 0.11)
  m.oval(gold, [0, 4.29, hinge], [0.12, 0.15, 0.12])
}

const section = [
  [0, -0.17],
  [0.18, -0.18],
  [0.21, -0.27],
  [0.32, -0.33],
  [0.36, -0.46],
  [0.38, -0.79],
  [0.42, -0.99],
  [0.47, -1.15],
  [0.51, -1.21],
  [0.57, -1.53],
  [0.66, -1.63],
  [0.71, -1.69],
  [0.73, -1.78],
  [0.71, -1.81],
  [0.59, -1.8],
  [0.43, -1.52],
  [0.28, -0.74],
  [0.26, -0.46],
  [0, -0.34],
].map(([r, y]) => new T.Vector2(r, y))

function filigree(m: Model) {
  m.rod('#673138', [0, 0.12, 0], [0, -0.36, 0], 0.077)
  m.oval(gold, [0, -0.15, 0], [0.16, 0.106, 0.16])
  for (const [r, d] of [
    [0.364, 0.56],
    [0.4, 0.9],
    [0.46, 1.095],
    [0.51, 1.205],
    [0.575, 1.54],
    [0.71, 1.71],
  ]) {
    m.put(
      new T.TorusGeometry(r, 0.024, 6, 56),
      '#ffcd66',
      [0, -d, 0],
      undefined,
      up,
      1.22,
    )
  }
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    const mark = (r: number, y: number, shift = 0): XYZ => [
      r * Math.sin(a + shift),
      y,
      r * Math.cos(a + shift),
    ]
    m.oval(
      i % 3 ? '#8d381e' : '#38b8cb',
      mark(0.552, -1.37),
      [0.049, 0.078, 0.049],
      undefined,
      1.17,
    )
    for (const d of [-1, 1]) {
      const side = mark(0.555, -1.37, (d * tau) / 48)
      m.rod(gold, mark(0.524, -1.22), side, 0.013, 1.18)
      m.rod(gold, mark(0.58, -1.52), side, 0.013, 1.18)
    }
  }
}

function clapper(m: Model) {
  m.rod('#572838', [0, 0, 0], [0, -1.52, 0], 0.055)
  m.oval('#a74c26', [0, -1.56, 0], [0.176, 0.201, 0.176], undefined, 0.89)
  m.ring(gold, [0, -1.56, 0], 0.175, up)
}

export function Bronze({ run }: StageProps) {
  const pivot = useRef<T.Group>(null)
  const hammer = useRef<T.Group>(null)
  const shine = useRef<T.PointLight>(null)
  const glow = useRef<T.Group>(null)
  const previous = useRef(0)
  useFrame(() => {
    const { beat, settings } = run.view
    const t = sinceBell(run)
    const moving = beat === 'kick' && !settings.reduced
    const age = moving ? Math.max(0, t) : 0
    pivot.current!.rotation.x =
      Math.sin(age * 5.52) * 0.9 * Math.exp(-age * 1.13)
    hammer.current!.rotation.x =
      -0.59 * Math.sin(age * 7.2) * Math.exp(-age * 1.09)
    const flash = moving && t >= 0 ? Math.exp(-t * 7.1) : 0
    const awake = settings.reduced ? Number(t >= 0) : ease(t, 0, 0.38)
    const y = kickPath(run)(0).y
    shine.current!.position.y = y + 0.34
    shine.current!.intensity = 2.9 + 20 * flash + 3 * awake
    glow.current!.position.y = y
    glow.current!.scale.setScalar(0.16 + 0.93 * flash + 0.21 * awake)
    if (beat === 'kick') {
      const before = previous.current
      if (before < launch && run.beatTime >= launch) {
        run.music.rustle(378, 0.49, 0.26)
        run.music.tone(92, 0.33, 0.34)
        run.music.rustle(1160, 0.12, 1.92, 0.58, 0.42)
      }
      if (before < strike && t >= 0) {
        run.music.tone(174.61, 0.28, 4.38)
        run.music.tone(349.23, 0.11, 3.15)
        run.music.rustle(2610, 0.29, 0.46)
        run.music.rustle(563, 0.37, 2.91, 1.12)
      }
      previous.current = run.beatTime
    } else previous.current = 0
  })
  return (
    <>
      <group ref={pivot} position={[0, 3.91, hinge]}>
        <mesh castShadow receiveShadow>
          <latheGeometry args={[section, 64]} />
          <meshStandardMaterial
            color="#d68839"
            metalness={0.56}
            roughness={0.29}
            side={T.DoubleSide}
          />
        </mesh>
        <SetPiece build={filigree} />
        <group ref={hammer} position-y={-0.39}>
          <SetPiece build={clapper} />
        </group>
      </group>
      <pointLight
        ref={shine}
        color="#ffb553"
        position={[0.91, 3.2, -5.6]}
        distance={4.8}
      />
      <group ref={glow} position-z={hinge + 0.59}>
        <Halo at={[0, 0, 0]} color="#ffbc61" size={2.83} strength={1.12} />
      </group>
    </>
  )
}
