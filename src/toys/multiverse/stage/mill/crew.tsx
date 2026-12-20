import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Figurine, joints } from '@/cameos/weavers/figurine'
import { type XYZ, mint } from '@/three/clay/shaded/model'
import { damp, ease, Shade, type StageProps } from '../craft'
import { has } from '../../story/types'

const posts = {
  ledger: {
    at: [-5.04, 0, -0.55],
    color: '#75526a',
    size: 1.58,
    face: -0.36,
    variant: 3,
    flag: 'paid',
  },
  spinner: {
    at: [-6.81, 0, -3.25],
    color: '#be3048',
    size: 1.72,
    face: 0.23,
    variant: 1,
    flag: 'spool',
  },
  loom: {
    at: [-2.91, 0.291, -2.31],
    color: mint,
    size: 1.69,
    face: 0.46,
    variant: 1,
    flag: 'woven',
  },
} satisfies Record<
  string,
  {
    at: XYZ
    color: string
    size: number
    face: number
    variant: number
    flag: string
  }
>

export function Worker({
  run,
  post,
  children,
}: StageProps & { post: keyof typeof posts; children?: ReactNode }) {
  const spool = useRef<T.Group>(null)
  const ref = useRef<T.Group>(null)
  const { at, color, size, face, variant, flag } = posts[post]
  const ready = has(run.view.save, flag)
  const joined = useRef(ready ? -10 : Infinity)
  useLayoutEffect(() => {
    if (ready && joined.current === Infinity) joined.current = run.t
  }, [ready, run])
  useFrame((_, dt) => {
    const actor = ref.current!
    const body = actor.getObjectByName(joints.upper)!
    const hand = actor.getObjectByName(joints.armR)!
    const head = body.children.at(-1)!
    const x = run.hero.at[0] - at[0],
      z = run.hero.at[1] - at[2]
    const attention =
      run.view.selected?.id === post ? 1 : 1 - ease(Math.hypot(x, z), 1.2, 4.3)
    const reduced = run.view.settings.reduced
    const t = reduced ? 0 : run.t
    const phase = at[0] + t * 2.67
    const greet = reduced
      ? 0
      : Math.max(
          attention,
          ready ? 1 - ease(t - joined.current, 0.18, 1.93) : 0,
        )
    const guide = post === 'spinner' && !ready
    const aim =
      face + greet * T.MathUtils.clamp(Math.atan2(x, z) - face, -0.64, 0.64)
    actor.rotation.y = reduced ? face : damp(actor.rotation.y, aim, 6, dt)
    const lift = guide ? 1.44 : 0.58
    hand.rotation.z =
      lift +
      0.21 * Math.sin(phase) +
      greet * ((guide ? 0.71 : 1.61) + 0.49 * Math.sin(10 * t))
    hand.rotation.x = -0.36 + 0.23 * Math.cos(phase)
    body.rotation.x = 0.056 * Math.sin(phase) - 0.113 * greet
    body.rotation.z = 0.054 * Math.sin(phase * 0.82)
    head.rotation.x = -0.07 + 0.137 * Math.sin(0.78 * phase) - 0.23 * greet
    head.rotation.z = -0.073 + 0.084 * Math.cos(phase)
    if (spool.current) {
      const point = spool.current.position
      hand.localToWorld(point.set(0, -0.38, 0.055))
      actor.parent!.worldToLocal(point)
      spool.current.rotation.z = -0.32 + 0.12 * Math.sin(phase)
    }
  })
  return (
    <group position={at}>
      <group ref={ref} rotation-y={face}>
        <Figurine
          color={color}
          variant={variant}
          weaver={post !== 'ledger'}
          pose="wave"
          scale={size}
        />
      </group>
      {children && <group ref={spool}>{children}</group>}
      <Shade r={0.52} />
    </group>
  )
}
