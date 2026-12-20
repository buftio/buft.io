import { useFrame } from '@react-three/fiber'
import { useRef, useLayoutEffect } from 'react'
import * as T from 'three'
import { type Model } from '@/three/clay/shaded/model'
import { Traveller } from '../stage/cast'
import { SetPiece } from '../stage/craft'
import { ease, type Cue } from './take'

const hide = '#412033',
  edge = '#9c5531',
  gilt = '#d39144'
function palm(m: Model) {
  m.rod('#38283b', [-0.49, -0.12, -0.18], [-0.182, 0.06, -0.143], 0.092)
  m.rod('#5c333b', [-0.359, -0.044, -0.165], [-0.212, 0.044, -0.14], 0.098)
  m.rod(gilt, [-0.292, -0.01, -0.143], [-0.284, -0.002, -0.143], 0.101)
  m.rod('#39283d', [-0.338, 0.021, -0.328], [-0.154, 0.062, -0.119], 0.091)
  m.rod('#945036', [-0.203, 0.056, -0.165], [-0.158, 0.062, -0.12], 0.093)
  m.rod(gilt, [-0.21, 0.052, -0.173], [-0.205, 0.057, -0.165], 0.095)
  m.rod(gilt, [-0.16, 0.059, -0.126], [-0.152, 0.063, -0.117], 0.095)
  m.oval(hide, [-0.021, 0.05, -0.021], [0.103, 0.053, 0.068], [0, -0.09, 0.137])
  m.rod(hide, [-0.177, 0.071, -0.151], [-0.06, 0.058, -0.043], 0.075)
  m.rod(gilt, [-0.133, 0.063, -0.106], [-0.123, 0.064, -0.097], 0.081)
  m.rod(edge, [-0.121, 0.064, -0.095], [-0.094, 0.062, -0.07], 0.086)
  m.rod(gilt, [-0.104, 0.065, -0.077], [-0.097, 0.061, -0.069], 0.088)
  m.oval(
    edge,
    [-0.027, 0.089, -0.02],
    [0.086, 0.02, 0.056],
    [0.273, -0.1, 0.054],
  )
  m.oval(
    '#231929',
    [-0.031, 0.094, -0.019],
    [0.074, 0.018, 0.049],
    [0.273, -0.1, 0.054],
  )
  for (let i = -1; i <= 1; i++) {
    m.rod(
      gilt,
      [-0.036 + i * 0.039, 0.112, -0.032],
      [-0.054 + i * 0.039, 0.107, 0.016],
      0.0031,
    )
    for (let j = 0; j < 4; j++) {
      m.oval(
        gilt,
        [-0.001 + i * 0.04, 0.098, 0.004 + j * 0.012],
        [0.0038, 0.0037, 0.0046],
      )
    }
  }
}
function knuckle(m: Model) {
  m.oval(hide, [0, -0.012, 0.017], [0.0181, 0.022, 0.034], [0.65, 0, 0])
  m.oval(edge, [0, -0.003, 0.023], [0.017, 0.02, 0.03], [0.65, 0, 0])
  m.oval('#61343a', [0, -0.004, 0.023], [0.014, 0.022, 0.027], [0.65, 0, 0])
  m.rod(gilt, [0, 0.008, 0.039], [0, -0.004, 0.046], 0.002)
  m.rod(gilt, [-0.006, 0.003, 0.041], [0, -0.004, 0.046], 0.002)
  m.rod(gilt, [0.006, 0.003, 0.041], [0, -0.004, 0.046], 0.002)
}
function digit(m: Model) {
  m.oval(hide, [0, -0.021, 0], [0.017, 0.033, 0.0172])
  m.oval('#69352f', [0, -0.018, 0.007], [0.015, 0.023, 0.013])
  m.oval(hide, [0, -0.048, -0.008], [0.015, 0.021, 0.017], [0.696, 0, 0])
  for (let j = 0; j < 3; j++)
    m.rod(
      edge,
      [-0.011, -0.011 - j * 0.007, 0.018],
      [0.011, -0.012 - j * 0.007, 0.018],
      0.0016,
    )
}
function Finger({ take: t, n }: Cue & { n: number }) {
  const joint = useRef<T.Group>(null)
  const tip = useRef<T.Group>(null)
  useFrame(() => {
    const k = t.id === 'grip' ? ease(t.s, 0.227 + n * 0.065, 1.219) : 1
    joint.current!.rotation.x = 0.455 * (1 - k) + 0.035 * n
    tip.current!.rotation.x = -0.36 + 0.927 * k - 0.022 * n
  })
  return (
    <group
      ref={joint}
      position={[
        0.051 - 0.0341 * n,
        0.044 - Math.abs(n - 1) * 0.003,
        0.016 - 0.009 * Math.abs(n - 1.4),
      ]}
      scale={n === 3 ? 0.9 : 1}
    >
      <SetPiece build={knuckle} />
      <group ref={tip} position={[0, -0.025, 0.039]}>
        <SetPiece build={digit} />
      </group>
    </group>
  )
}
export function Grip({ take: t }: Cue) {
  const arm = useRef<T.Group>(null)
  const hand = useRef<T.Group>(null)
  useLayoutEffect(() => {
    const discard: T.BufferGeometry[] = []
    arm.current!.traverse((mesh) => {
      if (!(mesh instanceof T.SkinnedMesh)) return
      const g = mesh.geometry
      const { skinIndex: index, skinWeight: weight, position } = g.attributes
      const hidden = mesh.skeleton.bones.map((bone: T.Bone) =>
        /Left(Hand|ForeArm)/.test(bone.name),
      )
      const trim = (i: number) => hidden[index.getX(i)] && weight.getX(i) > 0.25
      const count = g.index?.count ?? position.count
      const triangles: number[] = []
      for (let i = 0; i < count; i += 3) {
        const face = [0, 1, 2].map((j) => g.index?.getX(i + j) ?? i + j)
        if (!face.some(trim)) triangles.push(...face)
      }
      if (triangles.length === count) return
      mesh.geometry = g.clone().setIndex(triangles)
      discard.push(mesh.geometry)
    })
    return () => discard.forEach((g) => g.dispose())
  }, [])
  const point = new T.Vector3(),
    bias = new T.Vector3()
  useFrame(() => {
    const root = arm.current!
    const wrist = root.getObjectByName('LeftHand')!
    root.children[0].children[1].visible = false
    wrist.scale.setScalar(0.136)
    const hold = t.id === 'grip' ? ease(t.s, 0.27, 1.255) : 1
    hand.current!.position.y = 0.013 * (1 - hold)
    root.position.set(0, 0, 0)
    wrist.getWorldPosition(point)
    bias.set(-0.157, 0.079 - 0.009 * hold, -0.124)
    root.position.copy(bias.sub(point))
  }, -1)
  return (
    <>
      <group ref={arm} rotation-y={0.31} scale={1.213}>
        <Traveller run={t.run} />
      </group>
      <group ref={hand}>
        <Glove take={t} />
      </group>
    </>
  )
}

function mitten(m: Model) {
  m.oval(hide, [0, 0.046, -0.017], [0.092, 0.058, 0.079], [0.19, 0.04, -0.13])
  m.oval(
    edge,
    [-0.006, 0.087, -0.019],
    [0.086, 0.019, 0.048],
    [0.12, 0.02, -0.087],
  )
  for (let i = -1; i <= 1; i++)
    m.rod(gilt, [0.029 * i, 0.105, -0.039], [0.032 * i, 0.095, 0.006], 0.003)
}
export function Glove({
  take: t,
  compact = false,
}: Cue & { compact?: boolean }) {
  return (
    <>
      <SetPiece build={compact ? mitten : palm} />
      {[0, 1, 2, 3].map((n) => (
        <Finger key={n} take={t} n={n} />
      ))}
      <SetPiece
        build={digit}
        position={[-0.071, 0.022, -0.016]}
        rotation={[1.047, -0.11, 1.19]}
        scale={1.25}
      />
    </>
  )
}
