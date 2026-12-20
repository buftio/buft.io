import * as T from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pig } from '@/cameos/ward/pig'
import { SetPiece } from '../stage/craft'
import type { Model } from '@/three/clay/shaded/model'
import { ease, type Cue, type V } from './take'

export function pillow(m: Model) {
  m.oval('#185066', [-0.881, 0.175, -0.35], [0.886, 0.481, 0.764])
  m.oval('#255b70', [-0.61, 0.071, -0.21], [0.973, 0.446, 0.851])
  m.oval('#da9254', [-0.143, -0.108, -0.017], [1.421, 0.32, 1.027])
  m.oval('#f9e1b3', [0, 0.084, 0], [0.963, 0.182, 0.638])
  m.oval('#fce8c1', [0, 0.118, 0.37], [0.826, 0.184, 0.312])
  for (let k = 0; k < 72; k++) {
    const point = (j: number): V => [
      0.966 * Math.cos((j * Math.PI) / 36),
      0.094 + 0.017 * Math.cos(j * 0.47),
      0.652 * Math.sin((j * Math.PI) / 36),
    ]
    m.rod('#de9650', point(k), point(k + 1), 0.012)
  }
}

export function eiderdown(columns = 132, rows = 192) {
  const surface = new T.PlaneGeometry(1, 1, columns, rows)
  const pts = surface.getAttribute('position')
  const color = new T.Color(),
    rgb: number[] = []
  for (let i = 0; i < pts.count; i++) {
    const u = pts.getX(i) + 0.5,
      v = pts.getY(i) + 0.5
    const x = u * 1.42 - 1.176,
      z = 1.96 * v - 0.98
    const c = Math.cos(38 * x + 4.7 * z),
      r = Math.cos(27.53 * z)
    const y =
      0.415 +
      0.018 * c +
      0.021 * r +
      0.106 * Math.exp(-((x + 0.32) ** 2 + z * z) * 3.8) +
      0.062 * Math.sin(z * 4.2 + x * 8.6) -
      0.37 * ease(z, 0.757, 0.98) -
      0.42 * (1 - ease(x, -1.185, -0.876)) -
      0.389 * ease(u, 0.666, 1) -
      0.33 * (1 - ease(z, -0.98, -0.519))
    const right = x + 0.14 * Math.cos(z * 3.55) - 0.111 * Math.sin(z * 2.51)
    pts.setXYZ(i, right, y, z)
    const tx = Math.abs(((u * 7) % 1) - 0.5),
      tz = Math.abs(((v * 10) % 1) - 0.5)
    const diamond = tx + tz
    const trim = u > 0.876 || v > 0.904 || v < 0.099
    const tint =
      (u > 0.838 && u < 0.871) ||
      (v > 0.889 && v < 0.906) ||
      (u > 0.965 && u < 0.983) ||
      diamond < 0.09
    color.set(
      tint
        ? '#ffbf63'
        : trim
          ? '#713f66'
          : diamond < 0.45
            ? '#238592'
            : '#1d6476',
    )
    color.multiplyScalar(0.94 + 0.056 * (i % 2) - 0.072 * (c + r))
    rgb.push(color.r, color.g, color.b)
  }
  surface.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  surface.computeVertexNormals()
  return surface
}

export function WardPig({
  take: t,
  asleep = false,
}: Cue & { asleep?: boolean }) {
  const animal = useRef<T.Group>(null)
  const lashes = useRef<T.Group>(null)
  useFrame(() => {
    const rig = animal.current!
    const body = rig.getObjectByName('pig')!
    const head = rig.getObjectByName('pig-head')!
    const eyes = head.children.find(
      (c) => c.position.x === 0.13 && c.position.y === 0.075,
    )!
    const wiggle =
      Math.exp(-(((t.s - 0.398) / 0.078) ** 2)) -
      0.57 * Math.exp(-(((t.s - 0.49) / 0.082) ** 2))
    const breath = Math.sin(t.s * 3.49)
    const alive = t.id === 'feast'
    body.rotation.y = 0.017 * breath
    body.scale.y = (asleep ? 0.83 : 1) + 0.022 * breath
    head.rotation.z =
      (asleep ? -0.137 : alive ? -0.31 + 0.48 * ease(t.s, 0.18, 0.71) : 0.075) +
      0.035 * breath
    head.rotation.y = alive ? -0.3 * ease(t.p, 0, 0.73) : -0.057
    if (lashes.current && lashes.current.parent !== head)
      head.add(lashes.current)
    eyes.visible = !asleep
    eyes.scale.y = 1 - 0.94 * Math.exp(-(((t.s - 0.661) / 0.038) ** 2))
    for (const i of [0, 1])
      head.getObjectByName('pig-ear-' + i)!.rotation.z =
        -0.325 + 0.52 * wiggle * (i ? 0.47 : 1) + 0.06 * breath
  }, 3)
  return (
    <group ref={animal}>
      <Pig still />
      {asleep && (
        <group ref={lashes}>
          {[-1, 1].map((i) => (
            <mesh
              key={i}
              position={[0.128, 0.082, i * 0.182]}
              rotation={[-0.066, i * 0.842, 3.24]}
              scale={[1, 0.61, 1]}
            >
              <torusGeometry args={[0.038, 0.007, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#692b4a" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

export function Cot({ take: t }: Cue) {
  const quilt = useMemo(() => eiderdown(), [])
  return (
    <group position={[5.95, 0.525, 3.75]}>
      <SetPiece
        build={pillow}
        position={[0.192, 0.019, 0.104]}
        rotation-y={-0.314}
      />
      {t.id !== 'gone' && (
        <group
          position={[-0.058, 0.045, 0.013]}
          scale={1.29}
          rotation-y={t.id === 'pig' ? -1.091 : -0.967}
        >
          <WardPig take={t} asleep={t.id !== 'pig'} />
        </group>
      )}
      <mesh
        geometry={quilt}
        position={[-0.22, 0.207, -0.17]}
        castShadow
        receiveShadow
        rotation-y={-0.36}
      >
        <meshStandardMaterial
          vertexColors
          side={T.DoubleSide}
          roughness={0.93}
        />
      </mesh>
    </group>
  )
}
