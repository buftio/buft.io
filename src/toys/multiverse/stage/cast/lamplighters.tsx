import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { gold, ink, ivory, type Model } from '@/three/clay/shaded/model'
import { ease, Halo, SetPiece, up, type StageProps } from '../craft'
import { type Acting, touch } from './acting'

function cap(m: Model) {
  m.drum(
    '#71f6da',
    [0.18, 0.555, 0],
    0.38,
    0.925,
    [0, 0, 0.89],
    0.16,
    0.012,
    14,
  )
  m.ring('#c0ffe2', [0.538, 0.269, 0], 0.366, [Math.PI / 2, 0.89, 0])
  m.oval(ivory, [0.596, 0.716, 0], [0.121, 0.121, 0.121])
}
function hat(m: Model) {
  m.drum(ink, [0, 0.467, -0.02], 0.39, 0.05)
  m.drum(ink, [0, 0.767, -0.02], 0.253, 0.594, undefined, 0.13, 0.27)
  m.drum('#19baa5', [0, 0.543, -0.02], 0.284, 0.096)
  m.oval(gold, [0.154, 0.548, 0.22], [0.044, 0.044, 0.035], undefined, 0.9)
  m.box(ivory, [0, -0.15, 0.46], [0.49, 0.06, 0.062])
  m.rod(ivory, [0.124, -0.15, 0.31], [0.124, -0.51, 0.31], 0.027)
}
function face(m: Model, pip: boolean) {
  m.oval(pip ? '#6a52c9' : '#3d2c94', [0, 0, 0], [0.5, 0.5, 0.5])
  if (pip) cap(m)
  else hat(m)
}
function oldWick(m: Model) {
  face(m, false)
}
function pipCap(m: Model) {
  face(m, true)
}
function whites(m: Model) {
  for (const side of [-1, 1])
    m.oval('#fffaf4', [side * 0.172, 0, 0], [0.153, 0.153, 0.153])
}
function eyes(m: Model) {
  for (const side of [-1, 1]) {
    m.oval('#20132c', [side * 0.16, 0, 0], [0.078, 0.078, 0.069])
    m.oval(
      ivory,
      [side * 0.16 - 0.019, 0.033, 0.058],
      [0.018, 0.018, 0.018],
      undefined,
      2,
    )
  }
}
function shoe(m: Model) {
  m.oval(ink, [0, 0, 0.035], [0.128, 0.121, 0.163])
  m.oval('#914538', [0, -0.068, 0.035], [0.128, 0.051, 0.158])
}
function bell(m: Model) {
  m.drum('#241a37', [0, 0.133, 0], 0.17, 0.289, undefined, 0.6, 0.042, 16)
  m.ring('#e49246', [0, 0, 0], 0.17, up)
  m.oval(gold, [0, 0.286, 0], [0.045, 0.046, 0.045])
}
function coal(m: Model) {
  m.oval('#fff294', [0, 0, 0], [0.068, 0.095, 0.068], undefined, 2)
  m.ring(gold, [0, -0.038, 0], 0.065, up)
}
function cane(m: Model) {
  m.drum('#47203b', [0, 0.5, 0], 0.028, 1, undefined, 0.1, 0.019)
  m.drum(gold, [0, 0.12, 0], 0.037, 0.066)
  m.drum(gold, [0, 0.92, 0], 0.033, 0.061)
}

type Pace = { phase: number; speed: number; working: number }
const end = new T.Vector3(),
  from = new T.Vector3(),
  goal = new T.Vector3()
const vertical = new T.Vector3(0, 1, 0)

export function Lamplighter({
  run,
  pip,
  acting,
  travel,
}: StageProps & { pip: boolean; acting: Acting; travel: { current: Pace } }) {
  const body = useRef<T.Group>(null),
    gaze = useRef<T.Group>(null),
    pupils = useRef<T.Group>(null)
  const left = useRef<T.Group>(null),
    right = useRef<T.Group>(null)
  const root = useRef<T.Group>(null),
    handle = useRef<T.Group>(null),
    tip = useRef<T.Group>(null)
  const hand = useRef<T.Group>(null)
  const side = pip ? -1 : 1
  useFrame(() => {
    const { speed, phase, working } = travel.current
    const reduced = run.view.settings.reduced
    const t = reduced ? 0 : run.t
    const scan = Math.sin(t * (pip ? 2.24 : 1.14) + side)
    const breathe = Math.cos(t * (pip ? 3.83 : 2.51))
    const step = speed * Math.sin(phase)
    const jump = Math.sin(Math.PI * working)
    const dip =
      working *
      (ease(acting.spark, touch - 0.19, touch) -
        ease(acting.spark, touch + 0.13, touch + 0.41))
    const sway = 0.09 * step + 0.06 * scan + side * acting.miss * 0.32
    const rise = pip ? Math.abs(step) * 0.21 : 0.072 * step * step
    const lean =
      0.13 * speed - working * 0.08 + 0.14 * acting.miss - 0.24 * acting.win
    const head = body.current!
    head.rotation.set(lean, 0.21 * scan * (1 - speed), sway - side * dip * 0.24)
    head.position.y =
      0.577 +
      rise +
      0.024 * breathe -
      0.132 * dip +
      0.081 * jump -
      0.055 * acting.nod
    const blink = t % (pip ? 3.53 : 5.14)
    gaze.current!.scale.y =
      1 - 0.953 * (ease(blink, 0.92, 1.01) - ease(blink, 1.022, 1.125))
    pupils.current!.position.set(
      0.044 * scan,
      -0.028 + 0.02 * breathe - 0.028 * working,
      0.116,
    )
    for (const foot of [left.current!, right.current!]) {
      const sign = foot === left.current ? 1 : -1
      const up = Math.max(0, sign * step)
      foot.position.set(
        0.205 * sign,
        0.12 + 0.173 * up + 0.52 * rise,
        0.074 + sign * 0.215 * speed * Math.cos(phase),
      )
      foot.rotation.x = -0.46 * sign * step - 0.23 * working
    }
    const reach = hand.current!
    reach.position.set(
      0.464 * side,
      0.498 + rise + 0.085 * breathe - 0.092 * step,
      0.213 + 0.082 * working,
    )
    const tool = handle.current!
    from.copy(reach.position)
    const guide = (1 - speed) * (0.47 + 0.44 * scan)
    end.set(
      side * (pip ? 0.83 : 0.784) + 0.14 * step,
      (pip ? 1.57 : 2.1) -
        0.15 * step -
        0.34 * guide +
        0.46 * acting.win -
        0.61 * acting.miss,
      0.38 + guide * (pip ? 0.29 : 1.04),
    )
    if (working > 0) {
      root.current!.worldToLocal(goal.copy(acting.lamp))
      goal.y += (pip ? 0.765 : 0.35) * (1 - dip) + (pip ? 0.294 : 0)
      end.lerp(goal, working)
    }
    tool.position.copy(from)
    tool.scale.y = end.distanceTo(from)
    tool.quaternion.setFromUnitVectors(
      vertical,
      from.subVectors(end, from).normalize(),
    )
    tip.current!.position.copy(end)
    if (pip) tip.current!.position.y -= 0.286
    tip.current!.rotation.z = side * 0.32 * (1 - working)
  })
  return (
    <group ref={root}>
      <group ref={left}>
        <SetPiece build={shoe} />
      </group>
      <group ref={right}>
        <SetPiece build={shoe} />
      </group>
      <group ref={body}>
        <SetPiece build={pip ? pipCap : oldWick} />
        <group ref={gaze} position={[0, 0.11, 0.4]}>
          <SetPiece build={whites} />
          <group ref={pupils}>
            <SetPiece build={eyes} />
          </group>
        </group>
      </group>
      <group ref={hand}>
        <mesh>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color={pip ? '#7854b3' : '#503790'} />
        </mesh>
      </group>
      <group ref={handle}>
        <SetPiece build={cane} />
      </group>
      <group ref={tip}>
        <SetPiece build={pip ? bell : coal} />
        {!pip && <Halo at={[0, 0, 0]} size={0.92} strength={0.92} />}
      </group>
    </group>
  )
}
