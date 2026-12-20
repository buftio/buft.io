import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { LastLamp } from '../../director/lantern'
import { Take } from '../../director/take'
import { lastFlame } from '../../story/beats'
import { panes } from '../../story/types'
import { DistantFires } from './distant-fires'
import { Halo, type StageProps } from '../craft'

export function LastLight({ run }: StageProps) {
  const out = run.view.shot !== 0
  const take = useMemo(() => {
    const t = new Take(out ? 'snuff' : 'wait')
    t.block({ save: { pack: ['Paper lantern'] } })
    return t
  }, [out])
  useFrame(() => advance(take, run, out), -4)
  return (
    <>
      <hemisphereLight color="#ffe7e0" groundColor="#915467" intensity={0.26} />
      <directionalLight
        color="#88b8ff"
        position={[-5, 3, 4]}
        intensity={2.87}
      />
      <LastLamp
        take={take}
        count={panes(run.view.save)}
        backdrop={<DistantFires />}
      />
      {!out && <Halo at={[0, -0.327, 0.13]} size={0.33} strength={0.42} />}
    </>
  )
}

function advance(take: Take, run: StageProps['run'], out: boolean) {
  const elapsed = run.beatTime / lastFlame.snuff
  take.s = run.view.settings.reduced
    ? out
      ? 0
      : 3.32
    : out
      ? run.beatTime - lastFlame.snuff
      : 1.72 + elapsed * 2.28
  take.run.t = take.s + 4.823
}
