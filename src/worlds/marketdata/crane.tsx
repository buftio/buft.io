import {
  amber,
  lamp,
  red,
  iron,
  paint,
  rail,
  deck,
  freighter,
} from '@/cameos/harbor/freighter'
import { brass } from '../../three/clay/finishes'
import { Handoff } from '../../travel/flight/handoff'
import { Practicals } from '../../three/props/practicals'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { light, painted, type Painted } from '../../three/clay/painted'
import { berth, moored, pickedUp, unloaded, type Channel } from './channel'
import { orangeCrate } from '@/cameos/harbor/rail'

const mast = 0.19
const span = 1.033
const cart = mast - span
const bed = 0.114

function freight(trading: boolean) {
  const model = painted()
  if (trading) {
    orangeCrate(model)
    return model.finish()
  }
  const { slab, box, place } = model
  const y = -0.129
  slab(0, y, 0, 0.395, 0.207, 0.56, '#ff432a')
  const stripe = (width: number, height: number, shift: number) =>
    place(
      new THREE.PlaneGeometry(width, height).applyMatrix4(
        new THREE.Matrix4().makeShear(0, 0, shift / height, 0, 0, 0),
      ),
    )
  const end = stripe(0.104, 0.19, 0.15)
  const flank = stripe(0.124, 0.19, -0.2)
  const roof = stripe(0.124, 0.39, 0.2)
  const turn = Math.PI / 2
  roof(0, -0.024, 0, 1, 1, 1, light(paint), turn, 0, -turn)
  for (const k of [-1, 1]) {
    end(0, y, k * 0.281, 1, 1, 1, light('#ffe2ad'), 0, k === 1 ? 0 : Math.PI)
    flank(k * 0.199, y, 0, 1, 1, 1, light('#ffedc9'), 0, k * turn)
    box(0, -0.025, k * 0.221, 0.358, 0.015, 0.025, '#ff6240')
    for (const side of [-1, 1])
      box(side * 0.192, y, k * 0.221, 0.027, 0.19, 0.025, '#ff6240')
  }
  const cargo = model.finish()
  const { position, color } = cargo.attributes
  for (let i = 0; i < position.count; i++) {
    const fill =
      0.1 + 0.3 * THREE.MathUtils.smoothstep(position.getY(i), -0.23, -0.03)
    color.setX(i, THREE.MathUtils.lerp(color.getX(i), 1, fill))
  }
  return cargo
}

export function dock(model: Painted) {
  const { soft, box, drum, slab, tire } = model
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
}

function boom() {
  const model = painted()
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
function rigging(trading: boolean) {
  const cables = painted()
  for (const side of [-1, 1]) {
    cables.box(side * 0.139, -0.5, 0, 0.018, 1, 0.024, iron)
    cables.box(side * 0.139, 0, 0, 0.064, 0.11, 0.21, iron)
  }
  cables.box(0, -1, 0, 0.4, 0.05, 0.23, brass)
  return { cables: cables.finish(), cargo: freight(trading) }
}

const pier = { x: -0.263, z: 2.19 }
const reach = 0.168

function keeper({ soft, oval, drum }: Painted) {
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
  const arm = painted()
  arm.soft(reach / 2, 0, 0, reach, 0.061, 0.067, brass)
  arm.oval(reach, 0, 0, 0.059, 0.06, 0.06, '#b97952')
  const lantern = painted()
  lantern.drum(0, -0.062, 0, 0.036, 0.039, 0.071, lamp, 8)
  lantern.drum(0, -0.026, 0, 0.028, 0.046, 0.024, iron, 8)
  lantern.drum(0, -0.1, 0, 0.044, 0.04, 0.017, iron, 8)
  return { sleeve: arm.finish(), lamp: lantern.finish(), glow: lantern.lights }
}

export function Crane({
  channel,
  trading,
}: {
  channel: Channel
  trading: boolean
}) {
  const vessel = useMemo(() => freighter(berth.x), [])
  const boat = useRef<THREE.Group>(null)
  const magnet = useRef<THREE.Group>(null)
  const { structure, lights } = useMemo(() => boom(), [])
  const { cables, cargo } = useMemo(() => rigging(trading), [trading])
  const signal = useMemo(() => signalLamp(), [])
  const arm = useRef<THREE.Mesh>(null)
  const lantern = useRef<THREE.Group>(null)
  const hoist = useRef<THREE.Group>(null)
  const lines = useRef<THREE.Mesh>(null)
  const load = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  useFrame(() => {
    const { smoothstep, lerp } = THREE.MathUtils
    const { age, position, yaw, roll } = channel
    const p = THREE.MathUtils.clamp(
      (age - pickedUp) / (unloaded - pickedUp),
      0,
      1,
    )
    const t = channel.time % 12.4
    const wave = smoothstep(t, 0.4, 1.3) - smoothstep(t, 2.75, 3.57)
    const raise = Math.max(
      wave * (1 - smoothstep(age, 0, 0.65)),
      smoothstep(age, 0, 0.65) - smoothstep(age, moored, moored + 0.76),
    )
    const angle = -0.42 + 1.14 * raise
    arm.current!.rotation.z = angle
    lantern.current!.position.set(
      reach * Math.cos(angle),
      reach * Math.sin(angle),
      0,
    )
    lantern.current!.rotation.z = 0.16 * Math.sin(t * 5) * raise

    const swing = smoothstep(p, 0.231, 0.769)
    const sway = Math.sin(swing * Math.PI * 2) * 0.112
    const lift = smoothstep(p, 0, 0.26) - smoothstep(p, 0.74, 1)
    const floor = lerp(deck, bed, swing)
    const grab = smoothstep(age, moored - 0.24, pickedUp)
    const release = smoothstep(age, unloaded + 0.39, unloaded + 1.41)
    const y = lerp(0.81, lerp(floor + 0.233, 0.824, lift), grab * (1 - release))
    head.current!.rotation.y = -Math.PI * swing
    hoist.current!.rotation.x = sway
    lines.current!.scale.y = 1.07 - y
    magnet.current!.position.y = -lines.current!.scale.y
    magnet.current!.rotation.x = -sway

    const hull = boat.current!
    hull.position.copy(position)
    hull.rotation.set(0, yaw, roll)
    const box = load.current!
    if (age < pickedUp) {
      box.position.set(0, deck + 0.233, rail - berth.z)
      hull.localToWorld(box.position)
      box.quaternion.copy(hull.quaternion)
    } else if (age >= unloaded) {
      box.position.set(cart, bed + 0.233, rail)
      box.rotation.set(0, -Math.PI, 0)
    } else {
      magnet.current!.getWorldPosition(box.position)
      magnet.current!.getWorldQuaternion(box.quaternion)
    }
  })
  return (
    <>
      <group ref={boat} name="harbor-freighter">
        <group position={[-berth.x, 0, -berth.z]}>
          <mesh>
            <bufferGeometry {...vessel.hull} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <Practicals lights={vessel.lights} />
        </group>
      </group>
      <group ref={load} name="freight">
        <Handoff prop="boat" offset={[0, -0.129, 0]}>
          <mesh>
            <bufferGeometry {...cargo} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
        </Handoff>
      </group>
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
          <group ref={magnet} />
        </group>
      </group>
    </>
  )
}
