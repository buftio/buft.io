import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group, Object3D } from 'three'
import { Shopper, shopperParts } from '@/cameos/hiring/shopper'
import { candidates } from '@/lib/hiring/candidates'
import {
  type Model,
  gold,
  ink,
  ivory,
  red,
  pine,
} from '@/three/clay/shaded/model'
import {
  SetPiece,
  ease,
  damp,
  up,
  Shade,
  type StageProps,
} from '../stage/craft'
import { reactions } from './reaction'

const shirts = [
  '#45677a',
  '#a95245',
  '#6d7950',
  '#257578',
  '#837595',
  '#48847d',
]

function spectacles(m: Model) {
  const teal = '#2acabf'
  for (const d of [-1, 1]) {
    m.ring(
      teal,
      [d * 0.077, 0.028, 0.184],
      0.065,
      [0, d * 0.216, 0],
      false,
      0.77,
    )
    m.oval(
      gold,
      [d * 0.159, -0.078, 0.079],
      [0.016, 0.024, 0.017],
      undefined,
      0.66,
    )
  }
  m.box(teal, [0, 0.035, 0.191], [0.045, 0.013, 0.014])
}
function cap(m: Model) {
  m.oval('#184e59', [0, 0.201, -0.034], [0.221, 0.102, 0.206])
  m.oval('#236970', [0, 0.164, 0.112], [0.208, 0.038, 0.128])
  m.oval(gold, [0, 0.218, 0.152], [0.031, 0.032, 0.013])
  for (const d of [-1, 1]) {
    for (const e of [-1, 1]) {
      m.box(
        ink,
        [d * 0.077, 0.03 + e * 0.044, 0.186],
        [0.143, 0.012, 0.013],
        [0, d * 0.22, 0],
      )
      m.box(
        ink,
        [d * (0.077 + e * 0.064), 0.03, 0.186 - e * 0.014],
        [0.013, 0.093, 0.013],
      )
    }
  }
  m.box(ink, [0, 0.036, 0.196], [0.036, 0.013, 0.014])
}
function collar(m: Model, index: number) {
  const shirt = shirts[index]
  const scarf = [pine, ink, red, '#d4943e', '#784773', '#29273e'][index]
  for (const d of [-1, 1]) {
    m.oval(shirt, [d * 0.185, -0.089, 0], [0.092, 0.093, 0.086])
  }
  m.drum(scarf, [0, 0.014, 0], 0.12, 0.1, undefined, 0.1, 0.085)
  m.ring(scarf, [0, -0.014, 0], 0.117, up, true)
  m.ring(scarf, [0, 0.014, 0], 0.112, up, true)
  for (const d of [-1, 1])
    m.box(
      gold,
      [d * 0.058, -0.059, 0.108],
      [0.13, 0.029, 0.05],
      [0, 0, d * 0.62],
    )
}

function Glass() {
  return (
    <>
      {[-1, 1].map((d) => (
        <group
          key={d}
          position={[d * 0.077, 0.028, 0.185]}
          rotation-y={d * 0.216}
        >
          <mesh>
            <circleGeometry args={[0.062, 32]} />
            <meshStandardMaterial
              color="#bddfed"
              transparent
              opacity={0.123}
              roughness={0.13}
              depthWrite={false}
            />
          </mesh>
          <mesh
            position={[-0.026, 0.03, 0.001]}
            rotation-z={-0.76}
            scale={[0.018, 0.004, 0.003]}
          >
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial
              color="#fff0bb"
              transparent
              opacity={0.63}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}
function highlights(m: Model) {
  for (const d of [-1, 1])
    m.oval(
      ivory,
      [d * 0.07 - 0.005, 0.039, 0.181],
      [0.006, 0.006, 0.006],
      undefined,
      2,
    )
}

export function Applicant({
  run,
  index,
  seat = 0,
}: StageProps & {
  index: number
  seat?: number
}) {
  const root = useRef<Group>(null)
  const details = useRef<Group>(null)
  const rig = useRef<Record<string, Object3D>>({})
  const cue = useRef({ start: 0, focused: false, look: 0 })
  const id = candidates[index].id
  const seated = seat !== 0
  const outfit = useMemo(() => (m: Model) => collar(m, index), [index])
  useLayoutEffect(() => {
    const base = root.current!,
      trim = details.current!
    const parts = rig.current
    for (const key of Object.values(shopperParts))
      parts[key] = base.getObjectByName(key)!
    const head = parts[shopperParts.head]
    head.add(trim)
    cue.current.start = run.t
    return () => {
      base.add(trim)
    }
  }, [run])
  useFrame((_, dt) => {
    const { panel, selected, save, settings } = run.view
    const focus =
      panel === 'book'
        ? !seated || save.work.hire === id
        : panel === 'inspect' &&
          selected?.id ===
            (seated ? (seat > 0 ? 'structure' : 'route') : 'files')
    const state = cue.current
    if (focus && !state.focused) state.start = run.t
    state.focused = focus
    const still = settings.reduced
    const t = still ? 3 : run.t - state.start
    const phase = still ? 0 : run.t * 2.1 + index
    const cueNow =
      panel === 'book' && focus && !still ? reactions.get(run) : undefined
    const age = cueNow ? run.t - cueNow.at : 10
    const gesture = cueNow?.gesture
    const beat = ease(age, 0, 0.23) - ease(age, 0.56, 1.12)
    const nod =
      gesture === 'agree' || gesture === 'leave' ? beat * Math.sin(age * 12) : 0
    const shake = gesture === 'doubt' ? beat * Math.sin(age * 15) : 0
    const lift = gesture === 'answer' ? beat : 0
    const read = gesture === 'read' ? beat : 0
    const enter = seated || !focus ? 1 : ease(t, 0, 0.84)
    const leave = gesture === 'leave' ? ease(age, 0.65, 1.6) : 0
    const walk = Math.sin(Math.PI * enter) + Math.sin(Math.PI * leave)
    const step = walk * Math.sin(t * 16)
    const wave = still
      ? 0
      : (ease(t, 0.08, 0.41) - ease(t, 1.02, 1.65)) * (seated ? 1 : 0.58)
    const { head, armL, armR, legL, legR } = shopperParts
    const parts = rig.current
    const g = root.current!
    const x = seated ? seat * 4.54 : 0.67
    const z = seated ? -3.5 : -2.5
    const [hx, hz] = run.hero.at
    const yaw = focus
      ? seated
        ? -0.18 * seat
        : -0.22
      : Math.max(-0.82, Math.min(0.82, Math.atan2(hx - x, hz - z)))
    state.look = still ? yaw : damp(state.look, yaw, 6, dt)
    g.position.set(
      x + (enter - 1) * 2.35 + leave * 2.7,
      (seated ? 0.79 : 0.18) + 0.046 * Math.abs(step),
      z - 0.43 * walk,
    )
    g.rotation.y = state.look + walk * 1.36 + leave * 1.64
    g.visible = leave < 1
    parts[head].rotation.set(
      0.34 * (1 - ease(t, 0.27, 1.38)) +
        0.22 * read +
        0.152 * nod +
        0.023 * Math.sin(phase) -
        0.067,
      0.29 * shake + 0.072 * Math.sin(phase * 0.61),
      0.054 * Math.sin(phase * 0.83) + 0.12 * lift,
    )
    const side = seat < 0 ? 1 : -1
    parts[side === 1 ? armR : armL].rotation.z =
      side * (0.32 + wave * (1.94 + 0.21 * Math.sin(t * 16)) + 0.89 * lift)
    parts[armL].rotation.x = 0.44 * step - 0.43 * lift
    parts[armR].rotation.x = -0.44 * step - 0.23 * read
    parts[legL].rotation.x = -0.61 * step
    parts[legR].rotation.x = 0.61 * step
  })
  return (
    <>
      <group ref={root} name={id} scale={seated ? 1.29 : 2.13}>
        <Shopper
          variant={index + 1}
          color={shirts[index]}
          pose={seated ? 'sit' : 'stand'}
        />
        <SetPiece build={outfit} position-y={seated ? 0.59 : 0.71} />
        <group ref={details}>
          <SetPiece build={highlights} />
          {id === 'aiko' && (
            <>
              <SetPiece build={spectacles} />
              <Glass />
            </>
          )}
          {id === 'samuel' && <SetPiece build={cap} />}
        </group>
      </group>
      {!seated && <Shade x={0.67} z={-2.5} r={0.79} d={0.51} />}
    </>
  )
}
