import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import * as T from 'three'
import { Origami } from '@/cameos/boat/skiff'
import { gold, ink, red, type Model } from '@/three/clay/shaded/model'
import { ornaments } from '../../director/lantern'
import { has } from '../../story/types'
import { Lantern } from '../cast'
import { ease, Halo, SetPiece, up, type StageProps } from '../craft'
import { Spark, Smoke } from './effects'

function fittings(m: Model) {
  for (const side of [-1, 1]) {
    for (let j = 0; j < 14; j++) {
      const a = (1.37 * j) / 13
      const x = side * 0.91 * Math.sin(a)
      const y = 0.82 - 0.71 * Math.cos(a)
      m.oval(
        j % 3 === 0 ? gold : '#bb6739',
        [x, y, 0.226],
        [0.022, 0.022, 0.012],
      )
    }
  }
  for (let i = 0; i < 4; i++)
    m.drum(gold, [-0.45, 1.3 + i * 0.027, 0], 0.031, 0.014)
  m.rod(ink, [-0.256, 1.42, 0], [-0.256, 1.22, 0], 0.006)
  m.ring(gold, [-0.256, 1.22, 0], 0.028)
  m.drum(gold, [-0.256, 1.141, 0], 0.071, 0.114, undefined, 0.7, 0.038)
  m.oval(red, [-0.256, 1.069, 0], [0.025, 0.027, 0.025])
  m.ring('#ae5837', [-0.256, 1.09, 0], 0.071, up)
}
export function Landing({
  run,
  children,
  elapsed,
  berth,
  angle,
}: StageProps & {
  children: ReactNode
  elapsed: () => number
  berth: [number, number]
  angle: number
}) {
  const hull = useRef<T.Group>(null)
  const foam = useRef<T.InstancedMesh>(null)
  const fleck = useRef(new T.Object3D())
  const count = 56
  const rang = useRef(false)
  useFrame(() => {
    const h = hull.current,
      f = foam.current
    if (!h || !f) return
    const t =
      run.view.beat === 'meet' || has(run.view.save, 'joined') ? 100 : elapsed()
    const meet = run.view.beat === 'meet'
    h.visible = t >= 0
    if (!h.visible) return
    const a = meet ? 1 : ease(t, 0.36, 2.04)
    const hit = Math.max(0, t - 1.89)
    const bounce = Math.exp(-hit * 4.2) * Math.sin(hit * 9)
    if (!rang.current && t > 1.89 && t < 2.2 && !meet) {
      rang.current = true
      run.music.rustle(390, 0.26, 0.41)
      run.music.bell(2, 0.98)
    }
    h.position.set(
      meet ? berth[0] : 7.14 + 5.53 * (1 - a) + 0.23 * bounce,
      -0.4,
      meet ? berth[1] : 1.34 + 2.49 * (1 - a),
    )
    h.rotation.set(-0.22 * bounce, angle - 0.46 * (1 - a), 0.139 * bounce)
    f.visible = !meet && t < 3.16
    if (!f.visible) return
    for (let i = 0; i < count; i++) {
      const k = (i % 28) / 28
      const side = i < 28 ? -1 : 1
      const widening = (0.28 + k * 0.82) * side
      const dot = fleck.current
      const fade = (1 - ease(t, 1.89, 3.16)) * (1 - k * 0.64)
      dot.position.set(
        widening,
        -0.035,
        0.19 - 2.17 * k + 0.049 * Math.sin(i * 2.4 + t * 7),
      )
      dot.rotation.y = side * 0.51
      dot.scale.set(
        0.034 * fade,
        0.016 * fade,
        (0.106 + 0.047 * Math.sin(i * 1.22 + t * 8)) * fade,
      )
      dot.updateMatrix()
      f.setMatrixAt(i, dot.matrix)
    }
    f.instanceMatrix.needsUpdate = true
  })
  return (
    <group ref={hull} scale={1.26}>
      <instancedMesh
        ref={foam}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 6, 4]} />
        <meshBasicMaterial
          color="#ffedc4"
          transparent
          opacity={0.68}
          depthWrite={false}
        />
      </instancedMesh>
      {children}
    </group>
  )
}

export function Crescent({ run }: StageProps) {
  const paper = useRef<T.Group>(null)
  useFrame(() => {
    if (!paper.current) return
    const t = run.view.settings.reduced ? 0 : run.t
    const ready = has(run.view.save, 'wave')
    paper.current.rotation.y = -0.21 + 0.11 * Math.sin(t * 1.82)
    paper.current.position.y =
      0.49 + (ready ? 0.16 + 0.052 * Math.cos(t * 2.43) : 0)
  })
  return (
    <>
      <SetPiece build={fittings} />
      {has(run.view.save, 'joined') && run.view.beat !== 'meet' && (
        <group ref={paper} scale={0.93}>
          <Origami />
          {has(run.view.save, 'wave') && (
            <Halo
              at={[0, 0.16, 0]}
              color="#ffcc73"
              strength={0.64}
              size={1.65}
            />
          )}
        </group>
      )}
    </>
  )
}

export function Relay({ run }: StageProps) {
  const hook = useRef<T.Group>(null)
  const t = () => (run.view.settings.reduced ? 10 : run.beatTime)
  useFrame(() => {
    if (!hook.current) return
    const s = t()
    const away = 1 - ease(s, 2.42, 3.49) + ease(s, 4.38, 5.62)
    hook.current.position.set(0.772 + away * 0.42, 1.084 + away * 0.66, 0.55)
    hook.current.rotation.z = -0.11 + 0.12 * Math.cos(s * 4.28)
  })
  return (
    <>
      <group ref={hook} rotation-y={-0.26} scale={0.83}>
        <Lantern on={run.view.save.flame} />
        <SetPiece build={ornaments} />
        <mesh position-y={0.268}>
          <cylinderGeometry args={[0.006, 0.007, 0.56, 6]} />
          <meshStandardMaterial color="#51273a" />
        </mesh>
      </group>
      <Smoke time={() => t() - 2.083} at={[0.022, 0.647, 0.27]} size={0.53} />
      <Spark
        progress={() => (t() - 3.54) / 0.91}
        from={
          run.view.save.flame ? [0.736, 0.79, 0.531] : [-0.127, 0.785, 0.265]
        }
        to={[0.022, 0.714, 0.273]}
        height={run.view.save.flame ? 0.18 : 0.072}
        scale={0.78}
      />
    </>
  )
}
