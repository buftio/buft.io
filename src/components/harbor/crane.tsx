import { brass } from '../three/finishes'
import { Practicals } from '../three/practicals'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { clay, light, type Clay } from './clay'

const amber = light('#ffba66')
const lamp = light('#fff0c4', {
  color: '#ff9139',
  radius: 0.49,
  strength: 0.68,
})
const red = light('#ff735d', { color: '#ff3f34', radius: 0.28, strength: 0.61 })
const iron = '#27344e'
const paint = '#fff0ce'
const mast = 0.19
const rail = 1.939
const span = 1.033
const pontoon = mast + span
const cart = mast - span
const deck = -0.117
const bed = 0.114

export function container(
  model: Clay,
  x: number,
  y: number,
  z: number,
  color: string,
) {
  const { soft, box } = model
  soft(x, y, z, 0.395, 0.207, 0.56, color)
  for (const k of [-1, 0, 1]) {
    box(x + 0.093 * k, y, z + 0.282, 0.023, 0.158, 0.017, color)
    box(x + 0.093 * k, y + 0.104, z, 0.023, 0.014, 0.485, color)
  }
  box(x - 0.116, y + 0.036, z + 0.298, 0.075, 0.04, 0.01, paint)
}

export function dock(model: Clay) {
  const { soft, box, drum, oval, slab, tire } = model
  const x = mast,
    z = rail
  drum(x, 0.064, z, 0.266, 0.286, 0.13, iron)
  for (const side of [-1, 1]) {
    soft(x + side * 0.105, 0.49, z, 0.089, 0.8, 0.25, brass, side * 0.16)
  }
  soft(x, 0.84, z, 0.39, 0.09, 0.39, iron)
  keeper(model)
  slab(cart, bed - 0.027, z, 0.502, 0.054, 0.68, '#755553')
  for (const k of [-1, 1]) {
    box(cart, bed - 0.026, z + 0.34 * k, 0.44, 0.042, 0.036, brass)
    for (const j of [-1, 1])
      tire(cart + j * 0.168, 0.047, z + k * 0.27, 0.1, 0.1, 0.095, iron)
  }

  const teal = '#1e5470'
  const marine = '#408394'
  const p = pontoon
  soft(p, -0.303, 2.01, 0.752, 0.314, 1.532, teal)
  soft(p, -0.235, 2.01, 0.761, 0.053, 1.55, '#d76145')
  slab(p, deck - 0.025, 2.01, 0.761, 0.05, 1.56, '#d9a475')
  for (let i = 0; i < 10; i++)
    box(p, deck + 0.001, 1.285 + 0.149 * i, 0.68, 0.004, 0.014, '#825044')
  for (const k of [-1, 1]) {
    box(p + k * 0.361, deck + 0.024, 2.01, 0.036, 0.064, 1.521, paint)
    box(p + k * 0.264, deck + 0.009, rail, 0.019, 0.019, 0.592, brass)
    for (let i = 0; i < 3; i++)
      tire(
        p + 0.394 * k,
        -0.201,
        1.55 + 0.52 * i,
        0.17,
        0.17,
        0.17,
        iron,
        0,
        Math.PI / 2,
      )
    drum(p + k * 0.282, deck + 0.055, 2.675, 0.026, 0.032, 0.105, iron, 8)
    oval(
      p + k * 0.282,
      deck + 0.108,
      2.675,
      0.049,
      0.05,
      0.049,
      k === 1 ? light('#78f3cd') : red,
    )
  }
  soft(p, 0.014, 1.511, 0.558, 0.28, 0.45, marine)
  soft(p, 0.173, 1.511, 0.495, 0.196, 0.397, paint)
  soft(p, 0.178, 1.511, 0.501, 0.106, 0.408, amber)
  for (const dx of [-1, 0, 1])
    box(p + dx * 0.14, 0.175, 1.718, 0.02, 0.128, 0.016, iron)
  slab(p, 0.282, 1.511, 0.59, 0.069, 0.495, teal)
  drum(p + 0.178, 0.382, 1.475, 0.05, 0.055, 0.166, iron, 10)
  drum(p + 0.178, 0.438, 1.475, 0.052, 0.053, 0.045, paint, 10)
  drum(p - 0.094, 0.416, 1.46, 0.013, 0.015, 0.234, iron, 8)
  oval(p - 0.094, 0.533, 1.46, 0.062, 0.068, 0.062, lamp)
  for (const k of [-1, 1])
    tire(p + k * 0.176, -0.216, 2.801, 0.16, 0.16, 0.16, iron)
}

function boom() {
  const model = clay()
  const { box, soft, oval } = model
  const x = 0,
    z = 0
  for (const side of [-1, 1]) {
    box(x + 0.42, 1.09, z + side * 0.086, 1.68, 0.077, 0.055, brass)
    box(x + 0.42, 1.24, z + side * 0.086, 1.68, 0.05, 0.055, brass)
  }
  for (let i = 0; i < 12; i++)
    box(
      x - 0.35 + i * 0.14,
      1.165,
      z,
      0.032,
      0.21,
      0.16,
      brass,
      i % 2 ? 0.75 : -0.75,
    )
  soft(x, 0.981, z, 0.33, 0.23, 0.34, brass)
  soft(x, 0.995, z, 0.35, 0.106, 0.36, amber)
  soft(x - 0.31, 1.01, z, 0.21, 0.27, 0.33, '#48657c')
  box(x, 1.41, z, 0.063, 0.35, 0.073, brass)
  box(x + 0.58, 1.41, z, 1.21, 0.024, 0.024, iron, -0.26)
  box(x - 0.19, 1.41, z, 0.48, 0.025, 0.025, iron, 0.68)
  oval(x, 1.61, z, 0.086, 0.084, 0.086, red)
  box(span, 1.12, 0, 0.372, 0.115, 0.243, iron)
  box(span, 1.12, 0.122, 0.27, 0.039, 0.009, amber)
  return { structure: model.finish(), lights: model.lights }
}
function rigging() {
  const cables = clay()
  const cargo = clay()
  for (const side of [-1, 1]) {
    cables.box(side * 0.139, -0.5, 0, 0.018, 1, 0.024, iron)
    cables.box(side * 0.139, 0, 0, 0.064, 0.11, 0.21, iron)
  }
  cargo.box(0, 0, 0, 0.4, 0.05, 0.23, brass)
  container(cargo, 0, -0.129, 0, '#fc4c32')
  for (const k of [-1, 1]) {
    cargo.box(0, -0.125, k * 0.292, 0.098, 0.071, 0.014, paint)
    cargo.box(k * 0.203, -0.13, 0, 0.018, 0.071, 0.241, paint)
  }
  return { cables: cables.finish(), cargo: cargo.finish() }
}

const pier = { x: -0.263, z: 2.19 }
const reach = 0.168

function keeper({ soft, oval, drum }: Clay) {
  const { x, z } = pier
  for (const side of [-1, 1])
    soft(x + side * 0.04, 0.047, z, 0.06, 0.093, 0.085, iron)
  drum(x, 0.148, z, 0.059, 0.085, 0.163, brass, 10)
  oval(x, 0.258, z, 0.12, 0.122, 0.121, '#a25f45')
  oval(x, 0.302, z, 0.142, 0.107, 0.142, '#ea5d40')
  drum(x, 0.289, z, 0.08, 0.08, 0.03, '#ff7954', 12)
  soft(x - 0.044, 0.158, z - 0.048, 0.063, 0.13, 0.059, brass, -0.31)
}

function signalLamp() {
  const arm = clay()
  arm.soft(reach / 2, 0, 0, reach, 0.061, 0.067, brass)
  arm.oval(reach, 0, 0, 0.059, 0.06, 0.06, '#b97952')
  const lantern = clay()
  lantern.drum(0, -0.062, 0, 0.036, 0.039, 0.071, lamp, 8)
  lantern.drum(0, -0.026, 0, 0.028, 0.046, 0.024, iron, 8)
  lantern.drum(0, -0.1, 0, 0.044, 0.04, 0.017, iron, 8)
  return { sleeve: arm.finish(), lamp: lantern.finish(), glow: lantern.lights }
}

export function Crane({ step, reduced }: { step: number; reduced: boolean }) {
  const { structure, lights } = useMemo(() => boom(), [])
  const { cables, cargo } = useMemo(() => rigging(), [])
  const signal = useMemo(() => signalLamp(), [])
  const arm = useRef<THREE.Mesh>(null)
  const lantern = useRef<THREE.Group>(null)
  const hoist = useRef<THREE.Group>(null)
  const lines = useRef<THREE.Mesh>(null)
  const load = useRef<THREE.Mesh>(null)
  const head = useRef<THREE.Group>(null)
  const motion = useRef({ position: 0, velocity: 0, time: 0 })
  useFrame(({ invalidate }, delta) => {
    const { smoothstep, clamp, damp, lerp } = THREE.MathUtils
    const dt = Math.min(delta, 0.05)
    const state = motion.current
    const target = Number(step !== 0)
    state.time = reduced ? 0 : (state.time + dt) % 12.4
    if (reduced) {
      state.position = target
      state.velocity = 0
    } else if (state.position !== target) {
      const sign = target > state.position ? 1 : -1
      state.velocity = damp(state.velocity, sign / 3.02, 12, dt)
      state.position = clamp(state.position + state.velocity * dt, 0, 1)
      if (state.position === target) state.velocity = 0
      invalidate()
    }
    const p = state.position
    const t = state.time
    const raise = Math.max(
      (smoothstep(t, 0.45, 1.37) - smoothstep(t, 3.3, 4.16)) *
        (1 - smoothstep(p, 0.8, 1)),
      smoothstep(p, 0, 0.09) - smoothstep(p, 0.82, 1),
    )
    const angle = -0.42 + 1.14 * raise
    arm.current!.rotation.z = angle
    lantern.current!.position.set(
      reach * Math.cos(angle),
      reach * Math.sin(angle),
      0,
    )
    lantern.current!.rotation.z = 0.16 * Math.sin(t * 5) * raise

    const inspect =
      (smoothstep(t, 1.35, 2.93) - smoothstep(t, 4.1, 5.69)) *
      (1 - smoothstep(p, 0, 0.23))
    const swing = smoothstep(p, 0.231, 0.769)
    const sway = Math.sin(swing * Math.PI * 2) * 0.112
    const lift = smoothstep(p, 0, 0.26) - smoothstep(p, 0.74, 1)
    const floor = lerp(deck, bed, swing)
    const y = lerp(floor + 0.233, 0.824, lift) + inspect * 0.208 * (1 - lift)
    head.current!.rotation.y = -Math.PI * swing
    hoist.current!.rotation.x = sway
    lines.current!.scale.y = 1.07 - y
    load.current!.position.y = -lines.current!.scale.y
    load.current!.rotation.x = -sway
  })
  return (
    <>
      <group position={[pier.x + 0.022, 0.197, pier.z + 0.035]}>
        <mesh name="dockhand-sleeve" ref={arm}>
          <bufferGeometry {...signal.sleeve} />
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
        <group name="dockhand-lantern" ref={lantern}>
          <mesh>
            <bufferGeometry {...signal.lamp} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <Practicals lights={signal.glow} />
        </group>
      </group>
      <group ref={head} position={[mast, 0, rail]} name="quay-boom">
        <mesh>
          <bufferGeometry {...structure} />
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
        <Practicals lights={lights} />
        <group ref={hoist} position={[span, 1.07, 0]}>
          <mesh ref={lines} name="hoist-lines">
            <bufferGeometry {...cables} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <mesh ref={load} name="freight">
            <bufferGeometry {...cargo} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
        </group>
      </group>
    </>
  )
}
