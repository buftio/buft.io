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
const ivory = light('#fff0c4', {
  color: '#ffbc60',
  radius: 0.28,
  strength: 0.31,
  bias: 0.022,
})
const glass = light('#92d9d6', {
  color: '#60eaff',
  radius: 0.31,
  strength: 0.21,
  bias: 0.022,
})
const red = light('#ff735d', { color: '#ff3f34', radius: 0.28, strength: 0.61 })
const iron = '#27344e'
const paint = '#fff0ce'
const roofs = ['#598996', '#586390', '#658aa8', '#97768d', '#417d8a']
const freight = ['#e76350', '#47b3a9', '#efab4d', '#6375ae']

function quay(model: Clay, x: number, z: number, w: number, d: number) {
  const { slab, drum, tire } = model
  const edge = z + d / 2
  slab(x, -0.205, z, w, 0.34, d, '#344362')
  slab(x, -0.043, z, w + 0.04, 0.086, d + 0.04, '#42617a')
  slab(x, -0.09, z, w + 0.018, 0.036, d + 0.018, '#b07151')
  const count = Math.round(w / 0.51)
  for (let i = 0; i < count; i++) {
    const post = x - w / 2 + ((i + 0.5) * w) / count
    drum(post, -0.14, edge, 0.048, 0.05, 0.42, iron, 8)
    drum(post, 0.066, edge, 0.05, 0.05, 0.037, lamp, 8)
    model.box(post, 0.005, edge - 0.057, 0.27, 0.008, 0.026, brass)
    if (i % 2) tire(post, -0.155, edge + 0.053, 0.195, 0.195, 0.195, iron)
  }
}

function skyline(model: Clay) {
  const { box, soft, window, drum, oval } = model
  function tower(x: number, z: number, floors: number, id: number) {
    const h = floors * 0.175 + 0.14
    const steel = roofs[id % roofs.length]
    model.slab(x, h / 2, z, 0.66, h, 0.66, steel)
    soft(x, h, z, 0.71, 0.085, 0.71, iron)
    box(x, h + 0.04, z, 0.669, 0.015, 0.669, id % 3 ? '#528fa7' : '#e7b085')
    soft(x, h + 0.08, z, 0.59, 0.1, 0.59, steel)
    for (const sign of [-1, 1]) {
      box(x + sign * 0.29, h / 2, z, 0.024, h, 0.67, iron)
      box(x, h / 2, z + sign * 0.29, 0.67, h, 0.024, iron)
    }
    for (let j = 0; j < floors; j++) {
      for (let side = 0; side < 4; side++) {
        const angle = (side * Math.PI) / 2
        const dx = Math.sin(angle)
        const dz = Math.cos(angle)
        for (const k of [-1, 0, 1]) {
          const seed = (j * 7 + k * 5 + id * 11 + side * 3) % 13
          const lamp =
            seed > 10 ? ivory : seed > 7 ? amber : seed === 5 ? glass : iron
          window(
            x + dx * 0.331 + dz * k * 0.163,
            0.17 + j * 0.175,
            z + dz * 0.331 - dx * k * 0.163,
            0.11,
            0.088,
            1,
            lamp,
            0,
            angle,
          )
        }
      }
    }
    if (id === 7) {
      drum(x, h + 0.18, z, 0.235, 0.235, 0.12, iron)
      drum(x, h + 0.25, z, 0.205, 0.205, 0.05, glass)
      oval(x, h + 0.29, z, 0.35, 0.34, 0.35, paint)
      model.lights.push({
        position: [x, h + 0.35, z],
        color: '#88ffec',
        radius: 0.94,
        strength: 0.65,
      })
      return
    }
    if (id % 3 === 1) {
      drum(x, h + 0.25, z, 0.15, 0.15, 0.24, '#b96755')
      drum(x, h + 0.27, z, 0.155, 0.155, 0.03, brass)
      drum(x, h + 0.42, z, 0.018, 0.19, 0.12, iron)
    } else {
      soft(x, h + 0.18, z, 0.32, 0.13, 0.36, steel)
      for (const k of [-1, 0, 1])
        box(x, h + 0.245, z + k * 0.074, 0.21, 0.008, 0.043, iron)
      if (floors >= 5) {
        box(x, h + 0.4, z, 0.026, 0.43, 0.026, iron)
        oval(x, h + 0.62, z, 0.065, 0.075, 0.065, red)
      }
    }
  }
  ;[4, 7, 5, 4, 8, 3, 4, 10, 3, 4].forEach((floors, i) => {
    tower(-2.76 + (i % 5) * 0.81, i < 5 ? -1.47 : -0.6, floors, i)
  })
  tower(2.14, -1.12, 4, 11)
  tower(2.92, -1.12, 6, 12)
}

function sheds(model: Clay, x: number, z: number, count: number) {
  const { box, soft, place, oval } = model
  const gable = place(new THREE.CylinderGeometry(1, 1, 1, 3))
  for (let i = 0; i < count; i++) {
    const a = x + i * 0.82
    const wall = ['#cd6858', '#d78a64', '#d4a871'][i % 3]
    model.slab(a, 0.208, z, 0.73, 0.42, 0.62, wall)
    gable(a, 0.485, z, 0.42, 0.619, 0.148, wall, 0, 0, -Math.PI / 2)
    for (const side of [-1, 1]) {
      soft(
        a + side * 0.193,
        0.53,
        z,
        0.48,
        0.071,
        0.73,
        '#365972',
        -side * 0.51,
      )
      box(
        a + side * 0.193,
        0.53,
        z + 0.368,
        0.47,
        0.047,
        0.025,
        paint,
        -side * 0.51,
      )
      for (const k of [-1, 0, 1])
        box(
          a + side * 0.198,
          0.564,
          z + k * 0.206,
          0.43,
          0.014,
          0.021,
          '#52859b',
          -side * 0.51,
        )
    }
    box(a, 0.17, z + 0.311, 0.45, 0.34, 0.022, iron)
    box(a, 0.22, z + 0.33, 0.37, 0.158, 0.018, i % 2 ? glass : amber)
    for (const k of [-1, 0, 1])
      box(a + k * 0.1, 0.22, z + 0.343, 0.018, 0.165, 0.014, iron)
    oval(a, 0.455, z + 0.316, 0.094, 0.094, 0.038, lamp)
  }
}

function container(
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

function crane(model: Clay) {
  const { soft, box, drum, oval } = model
  const x = 0.19,
    z = 1.88
  drum(x, 0.064, z, 0.266, 0.286, 0.13, iron)
  for (const side of [-1, 1]) {
    soft(x + side * 0.105, 0.49, z, 0.089, 0.8, 0.25, brass, side * 0.16)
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
  soft(x, 0.84, z, 0.39, 0.09, 0.39, iron)
  soft(x, 0.981, z, 0.33, 0.23, 0.34, brass)
  soft(x, 0.995, z, 0.35, 0.106, 0.36, amber)
  soft(x - 0.31, 1.01, z, 0.21, 0.27, 0.33, '#48657c')
  box(x, 1.41, z, 0.063, 0.35, 0.073, brass)
  box(x + 0.58, 1.41, z, 1.21, 0.024, 0.024, iron, -0.26)
  box(x - 0.19, 1.41, z, 0.48, 0.025, 0.025, iron, 0.68)
  oval(x, 1.61, z, 0.086, 0.084, 0.086, red)
}

function rigging() {
  const cables = clay()
  const cargo = clay()
  for (const side of [-1, 1]) {
    cables.box(side * 0.139, -0.5, 0, 0.018, 1, 0.024, iron)
    cables.box(side * 0.139, 0, 0, 0.064, 0.11, 0.21, iron)
  }
  cargo.box(0, 0, 0, 0.4, 0.05, 0.23, brass)
  container(cargo, 0, -0.129, 0, freight[0])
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

function lighthouse(model: Clay) {
  const { box, soft, drum, oval, place } = model
  const x = 2.2,
    z = 0.42
  drum(x, 0.061, z, 0.41, 0.46, 0.13, iron, 24)
  for (let i = 0; i < 5; i++) {
    const r = 0.359 - i * 0.034
    drum(
      x,
      0.25 + i * 0.258,
      z,
      r - 0.034,
      r,
      0.258,
      i % 2 ? '#e75440' : paint,
      24,
    )
  }
  soft(x, 0.243, z + 0.338, 0.145, 0.265, 0.064, iron)
  oval(x, 0.315, z + 0.375, 0.071, 0.073, 0.021, amber)
  for (let i = 0; i < 3; i++) {
    const yaw = 1.38 - 0.59 * i
    const r = 0.313 - 0.038 * i
    soft(
      x + r * Math.sin(yaw),
      0.51 + i * 0.286,
      z + r * Math.cos(yaw),
      0.081,
      0.14,
      0.044,
      iron,
      0,
      yaw,
    )
  }
  drum(x, 1.434, z, 0.363, 0.212, 0.115, iron, 24)
  drum(x, 1.504, z, 0.369, 0.369, 0.041, brass, 24)
  drum(x, 1.687, z, 0.205, 0.205, 0.326, amber, 24)
  drum(x, 1.694, z, 0.209, 0.209, 0.175, ivory, 24)
  model.lights.push({
    position: [x, 1.69, z],
    radius: 1.6,
    strength: 0.86,
    color: '#ff983b',
  })
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    const dx = Math.cos(a),
      dz = Math.sin(a)
    box(x + 0.344 * dx, 1.594, z + 0.344 * dz, 0.015, 0.152, 0.015, iron)
    if (i % 2 === 0)
      box(x + 0.207 * dx, 1.689, z + 0.207 * dz, 0.025, 0.336, 0.025, iron)
  }
  place(new THREE.TorusGeometry(0.345, 0.012, 5, 24))(
    x,
    1.67,
    z,
    1,
    1,
    1,
    iron,
    0,
    0,
    Math.PI / 2,
  )
  drum(x, 1.853, z, 0.321, 0.321, 0.057, iron, 24)
  drum(x, 1.969, z, 0.071, 0.328, 0.205, '#df483b', 24)
  oval(x, 2.099, z, 0.118, 0.14, 0.118, brass)
  drum(x, 2.231, z, 0.013, 0.025, 0.24, iron, 8)
  oval(x, 2.358, z, 0.075, 0.09, 0.075, red)
}

function walkways({ box, drum, oval }: Clay) {
  for (const [x, z] of [
    [-3.12, 0.01],
    [0.75, 0.76],
    [1.73, 1.02],
    [3.29, 0.93],
    [3.34, -0.43],
  ]) {
    drum(x, 0.289, z, 0.019, 0.023, 0.58, iron, 8)
    drum(x, 0.046, z, 0.042, 0.062, 0.09, brass, 8)
    oval(x, 0.566, z, 0.084, 0.153, 0.084, lamp)
    drum(x, 0.66, z, 0.022, 0.086, 0.064, iron, 8)
  }
  for (let i = 0; i < 7; i++) {
    box(0.58, 0.008, -0.19 + i * 0.13, 0.28, 0.012, 0.062, paint)
    box(2.96, 0.008, -0.57 + i * 0.045, 0.38, 0.012, 0.018, paint)
  }
  for (const x of [0.846, 1.72, 3.37])
    for (let i = 0; i < 6; i++)
      box(x, 0.006, -0.17 + i * 0.18, 0.024, 0.009, 0.089, brass)
}

function waterfront() {
  const model = clay()
  const { box, soft } = model
  quay(model, -1.15, -0.56, 4.2, 2.96)
  quay(model, 2.54, -0.18, 1.88, 2.75)
  quay(model, -1.27, 1.93, 3.62, 0.83)
  skyline(model)
  sheds(model, -2.74, 0.43, 4)
  sheds(model, 3.035, 0.11, 1)
  for (const x of [-2.92, 0.36]) {
    box(x, -0.055, 1.21, 0.29, 0.12, 0.78, '#415267')
    for (const side of [-0.13, 0.13])
      box(x + side, 0.055, 1.21, 0.02, 0.035, 0.78, glass)
  }
  soft(1.28, 0.04, -0.63, 0.82, 0.11, 0.46, '#4d697e')
  for (const z of [-0.85, -0.42]) {
    box(1.28, 0.17, z, 0.82, 0.03, 0.04, amber)
    for (const x of [0.95, 1.28, 1.61])
      box(x, 0.123, z, 0.04, 0.119, 0.04, iron)
  }
  ;[1, 2, 1, 3, 1, 2].forEach((count, i) => {
    for (let j = 0; j < count; j++)
      container(
        model,
        -2.707 + i * 0.427,
        0.104 + j * 0.219,
        1.92,
        freight[(i + j) % 4],
      )
  })
  crane(model)
  keeper(model)
  lighthouse(model)
  walkways(model)
  return { geometry: model.finish(), lights: model.lights }
}

export function City({ step, reduced }: { step: number; reduced: boolean }) {
  const { geometry, lights } = useMemo(() => waterfront(), [])
  const { cables, cargo } = useMemo(() => rigging(), [])
  const signal = useMemo(() => signalLamp(), [])
  const arm = useRef<THREE.Mesh>(null)
  const lantern = useRef<THREE.Group>(null)
  const hoist = useRef<THREE.Group>(null)
  const lines = useRef<THREE.Mesh>(null)
  const load = useRef<THREE.Mesh>(null)
  const phase = useRef(0)
  const elapsed = useRef(0)
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    elapsed.current = reduced ? 0 : (elapsed.current + dt) % 11.8
    const t = elapsed.current
    const { smoothstep, clamp } = THREE.MathUtils
    const raise = smoothstep(t, 0.45, 1.37) - smoothstep(t, 3.3, 4.16)
    const angle = -0.42 + 1.14 * raise
    arm.current!.rotation.z = angle
    lantern.current!.position.set(
      reach * Math.cos(angle),
      reach * Math.sin(angle),
      0,
    )
    lantern.current!.rotation.z = 0.16 * Math.sin(t * 5) * raise

    const remaining = step - phase.current
    const speed = dt * 1.45
    phase.current += reduced ? remaining : clamp(remaining, -speed, speed)
    const lift = smoothstep(phase.current, 0, 1)
    const travel = smoothstep(phase.current, 1, 2)
    const tension = smoothstep(t, 1.35, 2.93) - smoothstep(t, 4.1, 5.69)
    const shift = smoothstep(t, 2, 3.38) - smoothstep(t, 3.89, 5.16)
    const sway = 0.057 * Math.sin((t - 1.93) * 4) * tension
    hoist.current!.position.x = 1.235 - 0.48 * travel - 0.096 * shift
    hoist.current!.rotation.z = sway
    lines.current!.scale.y =
      0.474 - 0.26 * lift - (0.156 - 0.124 * lift) * tension
    load.current!.position.y = -lines.current!.scale.y
    load.current!.rotation.z = -sway
  })
  return (
    <>
      <mesh>
        <bufferGeometry {...geometry} />
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <Practicals lights={lights} />
      <group position={[pier.x + 0.022, 0.197, pier.z + 0.035]}>
        <mesh ref={arm}>
          <bufferGeometry {...signal.sleeve} />
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
        <group ref={lantern}>
          <mesh>
            <bufferGeometry {...signal.lamp} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <Practicals lights={signal.glow} />
        </group>
      </group>
      <group ref={hoist} position={[1.235, 1.07, 1.88]}>
        <mesh ref={lines}>
          <bufferGeometry {...cables} />
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
        <mesh ref={load}>
          <bufferGeometry {...cargo} />
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}
