import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { type Model, half, gold, ivory, wood } from '@/three/clay/shaded/model'
import { Rug } from '@/carpet/rug'
import { net } from '../story/mill'
import { SetPiece } from '../stage/craft'
import { Motes } from './effects'
import { see, type Cue, type Take } from './take'

const warp = 54
const xFor = (i: number) => (i - (warp - 1) / 2) * 0.033
const pass = (t: number) => Math.PI * (t * 4 + 0.012)
const shed = (t: number) => 0.227 * Math.tanh(3.08 * Math.sin(pass(t)))
function wheel(m: Model) {
  for (const q of [-1, 1]) {
    const x = 1.688 * q
    m.rod('#4e2536', [x, -0.972, -0.26], [x, 0.94, -0.26], 0.083)
    m.rod(wood, [x, -0.101, -1.12], [x, -0.101, 1.37], 0.076)
    m.rod(gold, [x, -0.059, -1.12], [x, -0.059, 1.37], 0.034)
    for (const y of [-0.41, 0.253, -0.133, 0.15, 0.47]) {
      m.drum(gold, [x, y, -0.26], 0.111, 0.051)
      m.drum('#b74b29', [x, y + 0.051, -0.26], 0.091, 0.049)
    }
  }
  for (const z of [-1.06, 1.35]) {
    m.rod(gold, [-1.44, -0.094, z], [1.44, -0.094, z], 0.042)
    m.rod(wood, [-1.29, -0.094, z], [1.29, -0.094, z], 0.085)
    for (const x of [-1.065, -0.99, 0.99, 1.065]) {
      m.drum(gold, [x, -0.094, z], 0.12, 0.046, [0, 0, half])
    }
  }
}
function heddles(m: Model) {
  for (let i = 0; i < warp; i += 2) {
    const x = xFor(i)
    for (const q of [-1, 1]) {
      m.rod(gold, [x, 0.021 * q, 0], [x, 0.547 * q, 0], 0.0026)
      m.rod(wood, [x, 0.058 * q, 0], [x, 0.66 * q, 0], 0.0018)
      m.oval('#a86535', [x, 0.037 * q, 0], [0.005, 0.008, 0.004])
      m.rod(ivory, [x - 0.012, 0.004 * q, 0], [x, 0.024 * q, 0], 0.0021)
      m.rod(ivory, [x + 0.012, 0.004 * q, 0], [x, 0.024 * q, 0], 0.0021)
    }
    m.ring(gold, [x, 0, 0], 0.012)
  }
  for (const q of [-1, 1]) {
    m.box(wood, [0, 0.555 * q, 0], [2.18, 0.045, 0.075])
    m.box('#fbbe59', [0, 0.56 * q, 0.038], [2.17, 0.01, 0.006])
  }
}
function Thread({ take: t }: Cue) {
  const spindles = useRef<T.InstancedMesh>(null)
  const upper = useRef<T.Group>(null)
  const lower = useRef<T.Group>(null)
  const a = new T.Vector3(),
    b = new T.Vector3(),
    dir = new T.Vector3()
  const unit = new T.Vector3(0, 1, 0),
    temp = new T.Object3D()
  useLayoutEffect(() => {
    const color = new T.Color()
    const mesh = spindles.current!
    for (let i = 0; i < warp; i++) {
      color.set(
        i % 6 === 1
          ? '#ea2562'
          : i % 8 === 0
            ? '#fff5b1'
            : i % 2
              ? '#fc4392'
              : '#f9a94a',
      )
      mesh.setColorAt(i * 2, color)
      mesh.setColorAt(i * 2 + 1, color)
    }
    mesh.instanceColor!.needsUpdate = true
  }, [])
  useFrame(() => {
    const y = shed(t.s)
    upper.current!.position.y = y
    lower.current!.position.y = -y
    const mesh = spindles.current!
    for (let i = 0; i < warp; i++) {
      const x = xFor(i)
      a.set(
        x,
        (i % 2 ? -y : y) + 0.005 * Math.sin(5.23 * i + 67 * t.s),
        i % 2 ? -0.026 : -0.097,
      )
      for (let j = 0; j < 2; j++) {
        b.set(x, 0, j === 0 ? -1.06 : 1.351)
        temp.position.copy(a).lerp(b, 0.5)
        temp.scale.set(1, a.distanceTo(b), 1)
        temp.quaternion.setFromUnitVectors(
          unit,
          dir.subVectors(b, a).normalize(),
        )
        temp.updateMatrix()
        mesh.setMatrixAt(i * 2 + j, temp.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <group ref={upper} position-z={-0.097}>
        <SetPiece build={heddles} />
      </group>
      <group ref={lower} position={[0.033, 0, -0.026]}>
        <SetPiece build={heddles} />
      </group>
      <instancedMesh
        ref={spindles}
        args={[undefined, undefined, warp * 2]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.0057, 0.0057, 1, 7]} />
        <meshStandardMaterial roughness={0.421} metalness={0.13} />
      </instancedMesh>
    </>
  )
}
function bobbin(m: Model) {
  m.oval('#572234', [0, -0.022, 0], [0.303, 0.042, 0.083])
  m.oval('#d99539', [0, -0.015, 0], [0.298, 0.039, 0.085])
  m.oval('#b4362d', [0, -0.012, 0], [0.291, 0.041, 0.083])
  m.rod(gold, [-0.236, 0.034, 0], [0.236, 0.034, 0], 0.014)
  m.rod('#c82165', [-0.128, 0.034, 0], [0.128, 0.034, 0], 0.055)
  for (let i = 0; i < 25; i++) {
    m.ring(i % 4 ? '#f94d89' : ivory, [(i - 12) * 0.0097, 0.034, 0], 0.052, [
      0,
      half,
      0.04 * Math.cos(i),
    ])
  }
  for (const q of [-1, 1]) {
    m.oval(
      '#652833',
      [0.206 * q, 0.016, 0],
      [0.092, 0.038, 0.066],
      [0, 0, q * 0.28],
    )
    m.drum('#ffbe57', [0.127 * q, 0.033, 0], 0.061, 0.02, [0, 0, half])
    m.oval('#e6a634', [0.197 * q, 0.004, 0.061], [0.024, 0.021, 0.01])
    m.oval('#41cfc6', [0.197 * q, 0.004, 0.066], [0.015, 0.013, 0.009])
  }
  for (let k = 0; k < 24; k++) {
    m.oval(
      '#ffcb77',
      [(k - 11.5) * 0.013, -0.021, 0.077],
      [0.004, 0.005, 0.005],
    )
  }
}
function Weft({ take: t }: Cue) {
  const silk = useRef<T.Mesh>(null)
  const tail = new T.Vector3(),
    lead = new T.Vector3(),
    dir = new T.Vector3(),
    unit = new T.Vector3(0, 1, 0)
  useFrame(() => {
    const phase = pass(t.s),
      x = -1.122 * Math.cos(phase)
    const sign = Math.sin(phase) < 0 ? -1 : 1
    const dist = Math.abs(Math.sin(phase))
    tail.set(-sign * 0.923, -0.009, 0.881)
    lead.set(x - sign * 0.121, 0.021 + 0.007 * Math.sin(11 * phase), 0.312)
    const mesh = silk.current!
    mesh.position.copy(tail).lerp(lead, 0.5)
    mesh.scale.set(1, lead.distanceTo(tail), 1)
    mesh.quaternion.setFromUnitVectors(
      unit,
      dir.subVectors(lead, tail).normalize(),
    )
    mesh.visible = dist > 0.084
  })
  return (
    <mesh ref={silk}>
      <cylinderGeometry args={[0.005, 0.004, 1, 8]} />
      <meshStandardMaterial
        color="#ff6fa3"
        emissive="#bc1445"
        roughness={0.36}
      />
    </mesh>
  )
}
export function Shuttle({ take: t }: Cue) {
  const shuttle = useRef<T.Group>(null)
  useFrame(() => {
    const beat = pass(t.s)
    const x = -1.122 * Math.cos(beat)
    shuttle.current!.position.x = x
    shuttle.current!.rotation.y = 0.096 * Math.cos(beat)
    shuttle.current!.rotation.z = 0.029 * Math.sin(beat)
  })
  return (
    <>
      <SetPiece build={wheel} />
      <Thread take={t} />
      <Weft take={t} />
      <group ref={shuttle} position-z={0.277}>
        <SetPiece build={bobbin} />
        <pointLight
          position={[0, 0.14, 0.039]}
          color="#ff7c20"
          intensity={0.384}
          distance={1.241}
        />
      </group>
      <group position={[0, 0, 2.37]}>
        <Rug design={net} width={1.84} length={2.04} />
      </group>
      <Motes
        take={t}
        at={[0, 0.18, 0.076]}
        spread={[2, 0.44, 1.43]}
        size={0.004}
        power={2.43}
        density={460}
        flow={[-0.51, 0.17, 0]}
        speed={0.316}
      />
      <pointLight
        position={[-0.816, 0.121, -0.615]}
        intensity={4.16}
        color="#ff703c"
        distance={3.442}
      />
      <pointLight
        position={[0.56, 0.372, 0.65]}
        intensity={2.55}
        color="#ffd081"
        distance={2.438}
      />
      <pointLight
        position={[0.038, -0.651, 0.173]}
        intensity={1.419}
        color="#ff2888"
        distance={2.31}
      />
    </>
  )
}
export function loomCamera(t: Take) {
  const p = t.dolly,
    x = -Math.cos(pass(t.s))
  t.dark = true
  t.grade({ warmth: 0.063, exposure: 0.681, glow: 0.62, vignette: 0.713 })
  const dx = -0.288 + 0.51 * p
  const from: [number, number, number] = [
    dx + 0.438 * x,
    0.023 - 0.048 * p,
    1.017 + 0.333 * Math.sin(p * 3.14),
  ]
  const to: [number, number, number] = [
    (t.notes.square ? 1.07 : 0.888) * x,
    0.012,
    0.237,
  ]
  t.look(
    see(
      from,
      to,
      t.notes.square ? 45 : 38,
      12,
      Math.hypot(from[0] - 1.126 * x, from[2] - 0.29),
      0.167 - 0.273 * p,
    ),
  )
}
