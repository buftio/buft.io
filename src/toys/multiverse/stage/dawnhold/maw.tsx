import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { type Model, type XYZ, random } from '@/three/clay/shaded/model'
import { has, number } from '../../story/types'
import { ease, Halo, SetPiece, tau, type StageProps } from '../craft'

// The hooked petal from the siege close-up. Bake the two rows together
// so the whole flower costs one clay draw when seen from across town.
function flower(m: Model) {
  const petal = new T.SphereGeometry(1, 12, 12)
  const p = petal.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + 1) / 2
    p.setXYZ(
      i,
      p.getX(i) * 0.123 * (1.18 - t),
      0.46 * t,
      0.097 * (1 - t) * p.getZ(i) + 0.17 * Math.sin(t * 3.4) - 0.04 * t,
    )
  }
  petal.computeVertexNormals()
  m.oval('#300e32', [0, 0.127, 0], [0.371, 0.344, 0.371], undefined, 1.2)
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18
    const inner = i % 2 === 0
    const r = inner ? 0.236 : 0.33
    m.put(
      petal,
      inner ? '#b61942' : '#740b37',
      [r * Math.sin(a), inner ? 0.204 : 0.061, r * Math.cos(a)],
      [1, inner ? 1.07 : 0.81, 1],
      [0, a, 0],
      1.45,
    )
    m.oval(
      '#ff345b',
      [0.355 * Math.sin(a), 0.151, 0.355 * Math.cos(a)],
      [0.026, 0.025, 0.026],
      undefined,
      2,
    )
  }
}

function bramble(m: Model, n: number, span: number, length: number) {
  const rnd = random(135)
  for (let i = 0; i < n; i++) {
    const a = span * ((i + 0.5) / n - 0.5)
    const knots: T.Vector3[] = []
    for (let j = 0; j <= 14; j++) {
      const r = 0.15 + (length * j) / 14
      const angle = a + 0.14 * Math.sin(j * 0.79 + i * 2.536)
      const y = 0.018 + 0.026 * Math.cos(j * 1.44 + i)
      const point: XYZ = [r * Math.sin(angle), y, -r * Math.cos(angle)]
      knots.push(new T.Vector3(...point))
      if (j % 2 === 0 || j < 3) continue
      const h = 0.056 + 0.091 * rnd()
      m.oval(
        j % 3 ? '#d72b53' : '#9f1642',
        point,
        [0.055, 0.058, 0.055],
        undefined,
        1.39,
      )
      m.drum(
        '#991336',
        [point[0], y + h * 0.54, point[2]],
        0.043,
        h,
        [0.17, 0, rnd() - 0.5],
        1.21,
        0.002,
        6,
      )
    }
    const vine = new T.TubeGeometry(
      new T.CatmullRomCurve3(knots),
      32,
      0.029,
      6,
      false,
    )
    m.put(vine, '#8b153b', [0, 0, 0], undefined, undefined, 1.32)
  }
}
function roots(m: Model) {
  bramble(m, 13, tau, 0.637)
}
function escape(m: Model) {
  bramble(m, 5, 1.17, 1.407)
}

export function Maw({ run }: StageProps) {
  const bloom = useRef<T.Group>(null)
  const base = useRef<T.Group>(null)
  const runners = useRef<T.Group>(null)
  const light = useRef<T.PointLight>(null)
  const heart = useRef<T.Group>(null)
  const { save, beat, settings } = run.view
  const dark = number(save, 'breach')
  const failed = has(save, 'swept')
  const fixed = has(save, 'mark')
  useFrame(() => {
    const t = settings.reduced ? 8 : run.beatTime
    const collapse = beat === 'ring' ? ease(t, 2.18, 3.63) : +fixed
    const breach = beat === 'maw' ? ease(t, 3.54, 5.95) : +failed
    const sweep =
      beat === 'maw'
        ? ease(t, 0.43, 1.32) * (1 - ease(t, 3.13, 4.45))
        : +has(save, 'watching') * (1 - breach)
    const pulse = settings.reduced ? 0 : Math.sin(7.1 * run.t) * (1 - sweep)
    const open = 1 - collapse
    const width = (1 + pulse * 0.048 - 0.24 * sweep) * open
    bloom.current!.scale.set(
      width,
      open * (1 - 0.45 * sweep - 0.071 * pulse),
      width,
    )
    base.current!.scale.setScalar((1 - sweep * 0.7) * open)
    runners.current!.scale.setScalar(breach * (1 - ease(collapse, 0, 0.77)))
    heart.current!.position.y = 0.505 + pulse * 0.048
    light.current!.intensity = (0.81 + 0.164 * pulse - 0.4 * sweep) * open
  })
  return (
    <group position-y={1.025}>
      <group ref={base}>
        <SetPiece build={roots} />
      </group>
      <group ref={runners} rotation-y={(-(dark - 1) * tau) / 5}>
        <SetPiece build={escape} />
      </group>
      <group ref={bloom}>
        <SetPiece build={flower} />
        <group ref={heart}>
          <mesh scale={[0.183, 0.206, 0.18]} rotation-z={0.34}>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              color="#de2437"
              emissive="#ff3019"
              emissiveIntensity={1.28}
              roughness={0.17}
            />
          </mesh>
          <Halo
            at={[0, 0.046, 0]}
            size={0.87}
            color="#ff1034"
            strength={0.57}
          />
        </group>
      </group>
      <pointLight
        ref={light}
        color="#ff1237"
        position={[0, 0.74, 0.18]}
        distance={2.55}
      />
    </group>
  )
}
