import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { silkmoth } from '@/travel/river/moth'
import { gingerCat } from '@/travel/flight/ginger'
import { finishClay, release } from '../stage/craft'
import { ease, mix, type Cue } from './take'

export function Silk({ take: t }: Cue) {
  const moth = useMemo(() => silkmoth(finishClay), [])
  useEffect(() => () => release(moth.root), [moth])
  useFrame(() => {
    if (t.id === 'wings') {
      const k = ease(t.s, 0.48, 1.64)
      const wave = Math.sin(t.s * 12.3)
      moth.fold(
        mix(1.31, 0.091, k) + 0.038 * wave + 0.32 * ease(t.s, 1.94, 2.52),
        mix(1.19, 0.21, ease(t.s, 0.59, 1.73)) - 0.039 * wave,
      )
    } else moth.fold(0.53 + 0.43 * Math.cos(t.s * 39))
  })
  return <primitive object={moth.root} />
}

function perch(root: T.Group, seconds: number) {
  const spine = root.children[0]
  const [coat, head, near, far, back, hind, tail] = spine.children
  const glance = ease(seconds, 0.52, 1.44)
  const squint = ease(seconds, 1.848, 1.95) - ease(seconds, 2.115, 2.37)
  const breath = Math.sin(seconds * 4.75)
  spine.rotation.set(-0.032, -1.902, 0)
  spine.position.y = 0
  coat.scale.set(1.04, 0.932 + 0.043 * breath, 1.05)
  head.position.set(
    0.081,
    0.18 + 0.13 * glance - 0.08 * squint + 0.013 * breath,
    0.456,
  )
  head.rotation.set(
    0.29 - 0.32 * glance + 0.17 * squint,
    0.17 + 1.315 * glance + 0.32 * ease(seconds, 1.63, 2.21),
    -0.18 + 0.27 * glance,
  )
  const eyes = head.children.find((o) => o instanceof T.Group)!
  eyes.scale.y = 1 - 0.954 * squint
  for (const [i, limb] of [near, far, back, hind].entries()) {
    const side = i % 2 ? 1 : -1
    const front = i < 2
    limb.position.set(
      side * (front ? 0.166 : 0.134),
      -0.06,
      front ? 0.292 : -0.33,
    )
    limb.rotation.set(front ? -0.733 : 0.691, 0, side * 0.093)
    limb.scale.y = front ? 0.748 : 0.638
  }
  tail.position.z = -0.524
  tail.rotation.set(0.483 + 0.283 * Math.sin(seconds * 3.93), -0.71, 0)
}
export function Tabby({ take: t }: Cue) {
  const { root, tick } = useMemo(() => {
    const root = new T.Group()
    return { root, tick: gingerCat(finishClay, root) }
  }, [])
  const body = useRef<T.Group>(null)
  useEffect(() => () => release(root), [root])
  useFrame(() => {
    const phase =
      t.id === 'beacon'
        ? 0.231 + 0.019 * t.p
        : t.id === 'leap'
          ? 0.06 + 0.719 * t.p
          : 0
    tick(phase, t.run.t)
    if (t.id === 'beacon') perch(root, t.s)
    body.current!.position.z = 0.9 - 2.28 * ease(phase, 0.25, 0.625)
  })
  return (
    <group ref={body}>
      <primitive object={root} />
    </group>
  )
}
