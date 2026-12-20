import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { random } from '@/three/clay/shaded/model'
import { tau } from '../stage/craft'
import { ease, mix, ramp, type Cue, type Take } from './take'

const steps = 76
function runner(i: number) {
  const rnd = random(131 + i * 91)
  const a = (i * tau) / 15
  const knot = (u: number) => {
    const r = 0.134 + 1.47 * u
    const b =
      a + 0.117 * Math.sin(u * 13 + i) + 0.11 * Math.sin(u * 7.4 + i * 5)
    const h = 0.027 * Math.sin(u * 24 + i) + 0.045 * Math.cos(7.9 * u - i)
    return new T.Vector3(r * Math.sin(b), 1.037 + h, r * Math.cos(b))
  }
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: 30 }, (_, j) => knot(j / 29)),
  )
  const stem = new T.TubeGeometry(curve, steps, 0.041, 7, false)
  const pts = stem.attributes.position
  for (let j = 0; j < pts.count; j++) {
    const t = Math.floor(j / 8) / steps
    const p = new T.Vector3()
      .fromBufferAttribute(pts, j)
      .lerp(curve.getPointAt(t), 0.13 + 0.38 * t)
    pts.setXYZ(j, p.x, p.y, p.z)
  }
  const spurs = Array.from({ length: 16 }, (_, j) => {
    const u = 0.062 + (j + 0.36 * rnd()) / 17
    const loc = curve.getPointAt(u)
    const q = a + (j % 2 === 0 ? 1.33 : -1.28)
    const h = 0.076 + 0.24 * rnd()
    const v = new T.Vector3(Math.sin(q), 1.2 + rnd(), Math.cos(q)).normalize()
    const bend = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      v,
    )
    return { loc, u, h, bend }
  })
  return { stem, spurs, curve }
}

function reach(t: Take, i: number) {
  const gap = i >= 12 || i < 4
  const phase = 0.058 * Math.sin(13 * i)
  if (t.id === 'outposts')
    return (
      mix(0.886, 0.19, ease(t.s, 0.4, 0.814)) +
      ease(t.s, 0.942 + phase, 1.476) * (gap ? 0.771 : 0.117)
    )
  if (t.id === 'maw')
    return 0.189 + 0.76 * ramp(t.s + 0.063 * Math.sin(i * 2.5), 0, 0.938)
  if (t.id === 'ring') return 0.95
  if (t.id === 'sweep') return 0.95 - 0.818 * ease(t.s, 0.014 + phase, 0.964)
  return 0.132 + ease(t.s, 0.593 + phase, 1.951) * (gap ? 0.86 : 0.149)
}

function moveRoots(
  t: Take,
  roots: ReturnType<typeof runner>[],
  buds: T.InstancedMesh,
  spines: T.InstancedMesh,
) {
  const step = new T.Object3D()
  let k = 0
  roots.forEach(({ stem, spurs, curve }, i) => {
    const length = reach(t, i)
    stem.setDrawRange(0, Math.ceil(steps * length) * 42)
    spurs.forEach(({ loc, u, bend, h }) => {
      const q = ease(length, u - 0.035, u + 0.053)
      step.position.copy(loc)
      step.quaternion.copy(bend)
      step.scale.setScalar(0.055 * q)
      step.updateMatrix()
      buds.setMatrixAt(k, step.matrix)
      step.scale.set(q * 0.043, h * q, q * 0.043)
      step.updateMatrix()
      spines.setMatrixAt(k++, step.matrix)
    })
    step.position.copy(curve.getPointAt(length))
    step.scale.setScalar(0.04)
    step.updateMatrix()
    buds.setMatrixAt(roots.length * 16 + i, step.matrix)
  })
  buds.instanceMatrix.needsUpdate = spines.instanceMatrix.needsUpdate = true
}

export function Briars({ take: t }: Cue) {
  const roots = useMemo(
    () => Array.from({ length: 15 }, (_, i) => runner(i)),
    [],
  )
  const buds = useRef<T.InstancedMesh>(null),
    spines = useRef<T.InstancedMesh>(null)
  useEffect(() => () => roots.forEach((r) => r.stem.dispose()), [roots])
  useFrame(() => moveRoots(t, roots, buds.current!, spines.current!))
  return (
    <>
      {roots.map(({ stem }, i) => (
        <mesh key={i} geometry={stem} castShadow receiveShadow>
          <meshStandardMaterial
            color={i % 2 ? '#701536' : '#471331'}
            roughness={0.306}
            emissive="#6e0d24"
            emissiveIntensity={0.382}
          />
        </mesh>
      ))}
      <instancedMesh
        ref={buds}
        args={[undefined, undefined, 255]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color="#b2284e"
          emissive="#fb1d42"
          emissiveIntensity={0.35}
          roughness={0.29}
        />
      </instancedMesh>
      <instancedMesh
        ref={spines}
        args={[undefined, undefined, 240]}
        frustumCulled={false}
        castShadow
      >
        <coneGeometry args={[1, 2, 7]} />
        <meshStandardMaterial
          color="#980f3b"
          roughness={0.332}
          metalness={0.27}
          emissive="#a3111b"
          emissiveIntensity={0.24}
        />
      </instancedMesh>
    </>
  )
}

function petal() {
  const g = new T.SphereGeometry(1, 24, 24)
  const v = g.attributes.position
  for (let j = 0; j < v.count; j++) {
    const y = v.getY(j),
      k = (y + 1) / 2
    v.setXYZ(
      j,
      v.getX(j) * 0.118 * (1.18 - k),
      0.46 * k,
      0.097 * (1 - k) * v.getZ(j) + 0.17 * Math.sin(k * 3.4) - 0.04 * k,
    )
  }
  g.computeVertexNormals()
  return g
}
export function Maw({ take: t }: Cue) {
  const thorn = useMemo(() => petal(), [])
  const heart = useRef<T.Group>(null),
    jaw = useRef<T.Group>(null)
  const light = useRef<T.PointLight>(null)
  useFrame(() => {
    const time = t.screen
    const q = reach(t, 0)
    const pulse = 0.054 * Math.sin(time * 9.35) + 0.031 * Math.sin(time * 19.14)
    heart.current!.scale.set(1 + pulse, 0.64 + 0.479 * q - pulse, 1 + pulse)
    jaw.current!.children.forEach((o, i) => {
      o.rotation.x = 0.24 + 0.168 * Math.cos(i + time * 3.71) + 0.44 * (1 - q)
      o.scale.y =
        (i % 2 === 0 ? 1.11 : 0.69) + 0.14 * Math.cos(time * 5 + i * 3)
    })
    light.current!.intensity = 0.68 + 0.6 * q + pulse
  })
  return (
    <group ref={heart} position-y={1.018}>
      <mesh position-y={0.132} castShadow receiveShadow>
        <icosahedronGeometry args={[0.384, 2]} />
        <meshStandardMaterial
          color="#300e32"
          roughness={0.31}
          metalness={0.34}
        />
      </mesh>
      <group ref={jaw}>
        {Array.from({ length: 17 }, (_, i) => {
          const a = (tau * i) / 17
          return (
            <mesh
              geometry={thorn}
              key={i}
              rotation-order="YXZ"
              rotation-y={a}
              position={[
                0.281 * Math.sin(a),
                0.092 + 0.173 * (i % 2),
                0.281 * Math.cos(a),
              ]}
              castShadow
            >
              <meshStandardMaterial
                color={i % 2 ? '#570d3b' : '#9b1434'}
                emissive="#8a0727"
                emissiveIntensity={0.31}
                metalness={0.37}
                roughness={0.254}
              />
            </mesh>
          )
        })}
      </group>
      <mesh position-y={0.476} rotation-z={0.233} scale={[0.19, 0.24, 0.187]}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color="#d92837"
          emissive="#ff3819"
          emissiveIntensity={1.324}
          roughness={0.15}
        />
      </mesh>
      <pointLight
        ref={light}
        position={[0, 0.687, 0.081]}
        distance={2.7}
        color="#ff1237"
      />
    </group>
  )
}
