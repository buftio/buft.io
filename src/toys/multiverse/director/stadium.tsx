import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { random, type Model } from '@/three/clay/shaded/model'
import { trajectory } from '../story/pitch'
import { Figurine, SetPiece, Shade, tau } from '../stage/craft'
import { ground, grandstand, flares } from '../stage/pitch'
import { hide, stitches } from './leather'
import { Pilgrim } from './pilgrim'
import { Sky } from './horizon'
import { Motes } from './effects'
import { PitchLights } from './garland'
import { Arena } from './arena'
import { impact } from './edit'
import { arc, ease, move, ramp, see, type V, type Cue, type Take } from './take'

const arcOfBall = trajectory(50, 12, 1)
function rebound(y: number, elapsed: number) {
  const gravity = 8.4
  let v = 1.21
  while (v > 0.038) {
    const down = Math.sqrt(v * v + 2 * gravity * (y - 0.25))
    const contact = (v + down) / gravity
    if (elapsed <= contact) return y + elapsed * (v - (gravity * elapsed) / 2)
    elapsed -= contact
    y = 0.25
    v = down * 0.56
  }
  return 0.25
}
function state(t: Take) {
  const after = Math.max(0, t.run.beatTime - impact.hit)
  const x = t.id === 'turf' ? 0 : 11.5 * ramp(t.run.beatTime, 0.38, impact.hit)
  const y = arcOfBall.y(x)
  const ball: V = [
    1.9 * after,
    after > 0 ? rebound(y, after) : y + 0.042 * ramp(1 - x),
    5.5 - 0.945 * x + 4.1 * after,
  ]
  const swing = Math.sin(after * 5.52) * 1.04 * Math.exp(-after * 0.91)
  return { ball, spin: -x * 3.49 + after * 9.8, swing }
}

export function pitchCamera(t: Take) {
  const {
    ball: [, y, z],
  } = state(t)
  const { s, dolly: p } = t
  t.dark = true
  t.grade({ glow: 0.62, vignette: 0.62, sat: 0.72, exposure: 0.75 })
  if (t.id === 'turf') {
    const rake = ease(s, 0.058, 1.923)
    const throwToBall = ease(s, 0.283, 1.681)
    t.look(
      move(
        see(
          [2.741, 0.442, 8.762],
          [0.117, 1.018, 3.933],
          37,
          15,
          12.96,
          -0.059,
        ),
        see([0.172, 0.124, 6.596], [0.166, 0.26, 5.542], 36, 19, 0.964, -0.083),
        0.44 * p + 0.56 * rake,
        1 - (1 - throwToBall) ** 6,
      ),
    )
    return
  }
  if (t.id === 'kick') {
    const k = ease(s, 0.17, 2.08)
    t.grade({ exposure: 1.08, sat: 0.91 })
    t.look(
      move(
        see([1.03, y - 0.29, z + 0.81], [0, y, z - 0.26], 32, 14, 1.24, -0.22),
        see(
          [1.88, y + 0.16, z + 0.05],
          [0, y + 0.04, z - 0.36],
          31,
          8,
          1.9,
          0.05,
        ),
        k,
      ),
    )
    return
  }
  if (t.id === 'bell') {
    const hit = Math.exp(-s * 9)
    const bank = ease(s, 0.23, 0.46)
    const lift = ease(s, 0.24, 1.79) * 0.85 + p * 0.15
    const from: V = arc([-1.53, 2.96, -6.24], [-0.87, 10.49, -18.63], lift)
    const aim: V = arc(
      [0, 3.08, -5.81],
      [0.75, 2.12, 1.22],
      ease(s, 0.29, 1.99),
    )
    from[0] -= Math.sin(lift * 3.3) * 2.6
    aim[2] -= 0.86 * state(t).swing * Math.exp(-s * 1.98)
    aim[1] += 0.39 * Math.sin(4.4 * s) * Math.exp(-s * 1.98)
    if (t.notes.square) aim[2] += 0.188 * (1 - ease(s, 0.048, 0.233))
    from[1] += 3.04 * Math.sin(lift * 3.41) + 0.067 * hit * Math.sin(s * 98)
    from[1] += 1.48 * Math.exp(-Math.pow((s - 0.56) / 0.233, 2))
    from[0] += 0.58 * Math.exp(-Math.pow((s - 0.42) / 0.21, 2))
    from[2] += 1.42 * Math.sin(s * 4.31) * Math.exp(-s * 1.23)
    t.look(
      see(
        from,
        aim,
        t.notes.square ? 46 + 22 * ease(s, 0.31, 1.43) : 31 + 12 * p,
        13 - 9 * p,
        0,
        -0.14 + 0.23 * Math.sin(p * 3.54) + hit * 0.04 * Math.sin(72 * s),
      ),
    )
    t.grade({
      exposure: 1.04,
      glow: 0.77,
      warmth: 0.14,
      sat: 1.04,
      flare: [
        0.596,
        0.47,
        hit * 1.45 +
          bank * 0.16 +
          1.13 * Math.exp(-Math.pow((s - 0.58) / 0.12, 2)),
      ],
    })
    return
  }
  t.grade({ exposure: 0.68, vignette: 0.72, glow: 0.77, sat: 0.64 })
  const pull = t.id === 'empty' ? 0 : ease(s, 0.328, 2.426)
  const time = t.screen - 1715 / 60
  t.run.t = 2.14 + time
  t.look(
    see(
      [1.63 + 0.769 * pull, 2.78 + 0.59 * pull, -3.47 - 2.856 * pull],
      [5.05 + 0.236 * pull, 5.22 + 0.49 * pull, -15.47],
      30 - 3.1 * pull,
      8,
      13 - 3.2 * pull,
    ),
  )
}

function field(m: Model) {
  ground(m, 0.87)
  for (const s of [-1, 1]) {
    const foot: V = [s * 1.86, 3.93, -6.35]
    const hinge: V = [0, 4.14, -6.05]
    m.rod('#544560', foot, hinge, 0.05)
    m.rod('#ce913e', [s * 1.86, 3.84, -6.35], [s * 0.23, 4, -6.09], 0.026)
    m.oval('#efb251', foot, [0.15, 0.17, 0.15])
  }
  m.rod('#674150', [0, 4.21, -6.05], [0, 3.85, -6.05], 0.11)
  m.oval('#e9ab51', [0, 4.27, -6.05], [0.12, 0.15, 0.12])
}
function terraces(m: Model) {
  grandstand(m, false, false)
}
function relief(m: Model) {
  m.rod('#432335', [0, 0.17, 0], [0, -0.64, 0], 0.067)
  m.oval('#edaf49', [0, -0.18, 0], [0.13, 0.12, 0.13])
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    const mark = (angle: number, r: number, y: number): V => [
      r * Math.sin(angle),
      y,
      r * Math.cos(angle),
    ]
    const jewel = mark(a, 0.444, -0.82)
    m.oval(i % 3 ? '#8f4120' : '#53abbb', jewel, [0.031, 0.047, 0.033])
    for (const d of [-1, 1]) {
      const side = mark(a + d * 0.12, 0.443, -0.82)
      m.rod('#ffca58', mark(a, 0.418, -0.74), side, 0.009)
      m.rod('#ffca58', mark(a, 0.466, -0.9), side, 0.011)
    }
  }
}
const section = [
  [0, -0.21],
  [0.17, -0.22],
  [0.18, -0.259],
  [0.26, -0.265],
  [0.306, -0.32],
  [0.341, -0.36],
  [0.353, -0.43],
  [0.352, -0.469],
  [0.375, -0.481],
  [0.371, -0.51],
  [0.366, -0.523],
  [0.381, -0.601],
  [0.4, -0.7],
  [0.423, -0.706],
  [0.431, -0.724],
  [0.415, -0.744],
  [0.466, -0.915],
  [0.501, -0.927],
  [0.535, -0.949],
  [0.542, -0.981],
  [0.598, -1.026],
  [0.596, -1.064],
  [0.572, -1.081],
  [0.51, -1.071],
  [0.456, -1.021],
  [0.369, -0.855],
  [0.286, -0.472],
  [0.24, -0.361],
  [0, -0.332],
].map(([x, y]) => new T.Vector2(x, y))
function Bronze({ take }: Cue) {
  const pivot = useRef<T.Group>(null),
    hammer = useRef<T.Group>(null)
  useFrame(() => {
    pivot.current!.rotation.x = state(take).swing
    hammer.current!.rotation.x =
      0.62 *
      Math.sin(6.76 * take.s) *
      Math.exp(-take.s * 0.97) *
      (take.id === 'bell' ? 1 : 0)
  })
  return (
    <group ref={pivot} position={[0, 3.91, -6.05]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[section, 112]} />
        <meshStandardMaterial
          color="#c1762e"
          metalness={0.58}
          roughness={0.29}
          side={T.DoubleSide}
        />
      </mesh>
      <SetPiece build={relief} />
      {[
        [0.36, 0.46],
        [0.391, 0.625],
        [0.414, 0.7],
        [0.48, 0.921],
        [0.595, 1.051],
      ].map(([r, d]) => (
        <mesh key={r} rotation-x={Math.PI / 2} position-y={-d}>
          <torusGeometry args={[r, 0.014, 10, 96]} />
          <meshStandardMaterial
            color="#ffd163"
            metalness={0.31}
            roughness={0.26}
          />
        </mesh>
      ))}
      <group ref={hammer} position-y={-0.321}>
        <mesh position-y={-0.41}>
          <cylinderGeometry args={[0.033, 0.05, 0.81, 16]} />
          <meshStandardMaterial color="#712f1a" />
        </mesh>
        <mesh position-y={-0.858}>
          <sphereGeometry args={[0.155, 32, 24]} />
          <meshStandardMaterial color="#894220" metalness={0.42} />
        </mesh>
      </group>
    </group>
  )
}
function Turf() {
  const blades = useMemo(() => {
    const rnd = random(771),
      pts: number[] = [],
      colors: number[] = []
    for (let i = 0; i < 63000; i++) {
      const x = (rnd() - 0.5) * 7.16,
        z = 3.521 + 5.69 * rnd()
      const y = (0.026 + rnd() * 0.053) * ease(z, 3.56, 5.4)
      const w = 0.0027 + 0.006 * rnd(),
        tilt = (rnd() - 0.48) * 0.041
      pts.push(x - w, 0, z, x + w, 0, z, x + tilt, y, z - 0.019)
      const v = 0.2 + rnd() * 0.53
      colors.push(
        0.013,
        0.06,
        0.034,
        0.01,
        0.042,
        0.026,
        0.12 * v,
        0.48 * v,
        0.18 * v,
      )
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={blades} receiveShadow>
      <meshStandardMaterial vertexColors side={T.DoubleSide} roughness={0.28} />
    </mesh>
  )
}

function Flood({ take: t, side: d }: Cue & { side: number }) {
  const bank = useRef<T.PointLight>(null)
  const bulbs = useMemo(() => new T.MeshBasicMaterial(), [])
  const x = d < 0 ? -7 : 6.6,
    z = d < 0 ? -1 : -2
  const outbreak = d < 0 ? 0.22 : 0.305
  useFrame(() => {
    const power =
      ease(t.s, outbreak, outbreak + 0.059) *
      (1 + 1.4 * Math.exp(-Math.max(0, t.s - outbreak - 0.059) * 13))
    bank.current!.intensity = 163 * power
    bulbs.color.setRGB(4.6 * power, 3.8 * power, 2.1 * power)
  })
  return (
    <group position={[x, 5.62, z - 0.18]}>
      <pointLight ref={bank} color="#ffdb93" distance={17} position-z={-0.94} />
      {Array.from({ length: 10 }, (_, i) => (
        <mesh
          key={i}
          position={[(Math.floor(i / 2) - 2) * 0.64, i % 2 ? 0.421 : -0.421, 0]}
          material={bulbs}
        >
          <sphereGeometry args={[0.23, 16, 12]} />
        </mesh>
      ))}
      <Motes
        take={t}
        at={[0, 0, -0.27]}
        spread={[1.6, 0.6, 0.13]}
        start={outbreak}
        span={1.64}
        speed={3.59}
        gravity={4}
        flow={[0, 3, 0]}
        density={330}
        size={0.032}
        power={6}
      />
    </group>
  )
}
export function Stadium({ take: t }: Cue) {
  const ball = useRef<T.Group>(null),
    shine = useRef<T.PointLight>(null),
    lights = useRef<T.Group>(null),
    shadow = useRef<T.Group>(null)
  const stands = t.id === 'empty' || t.id === 'stands'
  const win = t.id === 'bell'
  useFrame(() => {
    const { ball: b, spin } = state(t)
    ball.current!.position.set(...b)
    ball.current!.rotation.set(spin, 0.5 + 0.27 * spin, -0.7)
    if (shadow.current) {
      shadow.current.position.set(b[0], 0, b[2])
      const size = 1 + 0.18 * b[1]
      shadow.current.scale.set(size, 1, size)
    }
    shine.current!.intensity = win
      ? 5.7 + 19 * Math.exp(-6 * t.s)
      : stands
        ? 0
        : 2.92
    if (lights.current) lights.current.visible = t.s > 0.279
  })
  return (
    <>
      <Sky
        take={t}
        sun={stands ? [0.285, 0.36, -1] : [-0.45, 0.31, -1]}
        brightness={stands ? 0.82 : 0.58}
      />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <meshStandardMaterial color="#276850" />
      </mesh>
      <SetPiece build={field} />
      {!win && !stands && <PitchLights take={t} />}
      <SetPiece build={win ? grandstand : terraces} />
      <SetPiece build={win ? grandstand : terraces} rotation-y={Math.PI} />
      <Bronze take={t} />
      <pointLight
        ref={shine}
        position={[-0.84, 3.69, -4.97]}
        color="#ffb249"
        distance={4.21}
      />
      <group ref={ball} visible={!stands}>
        <Figurine build={hide} />
        <SetPiece build={stitches} />
      </group>
      {t.id === 'turf' && (
        <>
          <Turf />
          <pointLight
            position={[0.61, 0.53, 6.17]}
            color="#89ceff"
            intensity={0.63}
            distance={2.1}
          />
          <Shade z={5.5} r={0.412} y={0.051} />
          <pointLight
            position={[-0.31, 0.53, 5.27]}
            intensity={1.8}
            distance={1.86}
            color="#ffbb6e"
          />
        </>
      )}
      {!stands && (
        <pointLight
          position={[2, 5.1, -1.5]}
          intensity={4.5}
          color="#f29a47"
          distance={6}
        />
      )}
      {win && (
        <>
          <Arena take={t} />
          <group ref={shadow}>
            <Shade y={0.043} r={0.295} />
          </group>
          <group ref={lights}>
            <SetPiece build={flares} />
          </group>
          <Flood take={t} side={-1} />
          <Flood take={t} side={1} />
          <Motes
            take={t}
            at={[0, 3, -5.63]}
            spread={[0.11, 0.07, 0.06]}
            start={-0.06}
            span={1.13}
            speed={4.3}
            flow={[0, 0.4, -2.2]}
            density={850}
            power={8}
            gravity={3}
          />
        </>
      )}
      {t.id === 'stands' && <Pilgrim at={[6.02, 4.95, -15.21]} size={1.25} />}
      <Motes
        take={t}
        at={[0, 3, -3]}
        spread={[10, 6, 12]}
        density={2000}
        wind={0.2}
        size={0.016}
        power={0.52}
        tint="#7bb8ed"
      />
    </>
  )
}
