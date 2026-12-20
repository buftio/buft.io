import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Group } from 'three'
import { gingerCat } from '@/travel/flight/ginger'
import { has } from '../story/types'
import {
  damp,
  ease,
  finishClay,
  mix,
  release,
  type StageProps,
} from '../stage/craft'

export function DeskCat({ run }: StageProps) {
  const { root, tick } = useMemo(() => {
    const root = new Group()
    return { root, tick: gingerCat(finishClay, root) }
  }, [])
  const body = useRef<Group>(null)
  const pose = useRef<Group>(null)
  const jump = useRef({
    ready: has(run.view.save, 'denial2'),
    start: -5,
    landed: true,
    attention: 0,
  })
  useEffect(() => () => release(root), [root])
  useFrame((_, dt) => {
    const { settings, save } = run.view
    const ready = has(save, 'denial2')
    const cue = jump.current
    if (ready && !cue.ready && save.flame && !settings.reduced) {
      cue.start = run.t
      cue.landed = false
    }
    cue.ready = ready
    const t = settings.reduced ? 0 : run.t
    const p = ready
      ? settings.reduced
        ? 1
        : Math.min(1, (t - cue.start) / 1.16)
      : 0
    const watching =
      run.view.panel === 'inspect' && run.view.selected?.id === 'seal' && !ready
    cue.attention = settings.reduced
      ? Number(watching)
      : damp(cue.attention, Number(watching), 7, dt)
    const s = ease(p, 0.13, 0.88)
    const arch = 4 * s * (1 - s)
    const g = body.current!
    g.visible = !ready || save.flame
    if (!g.visible) return
    g.position.set(
      mix(-5.18, -1.36, s),
      1.54 + 0.22 * s + 1.55 * arch,
      mix(2.44, -1.12, s),
    )
    g.rotation.y = mix(-0.18, 2.38, ease(p, 0, 0.2)) - 2.66 * ease(p, 0.73, 1)
    g.scale.setScalar(0.69)
    const phase = p + 0.174 * cue.attention * (1 - p)
    tick(phase, t)
    pose.current!.position.z = 0.9 - 2.28 * ease(phase, 0.25, 0.625)
    if (!cue.landed && p >= 0.87) {
      cue.landed = true
      if (!settings.reduced) run.music.rustle(566, 0.24, 0.29)
    }
  })
  return (
    <group ref={body}>
      <group ref={pose}>
        <primitive object={root} />
      </group>
    </group>
  )
}
