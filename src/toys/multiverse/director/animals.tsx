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
      const k = ease(t.s, 0.64, 1.49)
      const wave = Math.sin(t.s * 12.3)
      moth.fold(
        mix(1.31, 0.091, k) + 0.038 * wave + 0.18 * ease(t.s, 1.67, 1.94),
        mix(1.19, 0.21, ease(t.s, 0.7, 1.61)) - 0.039 * wave,
      )
    } else moth.fold(0.53 + 0.43 * Math.cos(t.s * 39))
  })
  return <primitive object={moth.root} />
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
    body.current!.position.z = 0.9 - 2.28 * ease(phase, 0.25, 0.625)
  })
  return (
    <group ref={body}>
      <primitive object={root} />
    </group>
  )
}
