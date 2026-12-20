import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { MathUtils, TorusGeometry, type Group, type Object3D } from 'three'
import { light, painted } from '../../three/clay/painted'
import { Shopper, shopperParts } from './shopper'
import { PaintedMesh } from './painted-mesh'

const teal = '#218386'
const gold = '#bd9050'
const ink = '#28304b'
const trim = light('#f3b447')

function workClothes(aiko: boolean) {
  const { box, soft, oval, place, finish } = painted()
  const frame = aiko ? light('#25bbac') : ink
  const rim = place(new TorusGeometry(0.067, 0.011, 6, 19))
  for (const s of [-1, 1]) {
    const x = s * 0.077
    if (aiko) {
      rim(x, 0.83, 0.177, 1, 0.92, 1, frame, 0, s * 0.21)
      oval(s * 0.16, 0.725, 0.086, 0.03, 0.041, 0.03, trim)
    } else {
      for (const side of [-1, 1]) {
        soft(
          x,
          0.83 + side * 0.044,
          0.176,
          0.146,
          0.016,
          0.019,
          frame,
          0,
          s * 0.22,
        )
        soft(
          x + side * 0.063,
          0.83,
          0.176 - s * side * 0.014,
          0.017,
          0.089,
          0.019,
          frame,
        )
      }
    }
    box(
      s * 0.059,
      0.521,
      0.111,
      0.13,
      0.032,
      0.049,
      aiko ? trim : gold,
      s * 0.62,
    )
  }
  box(0, 0.836, 0.194, 0.036, 0.014, 0.014, frame)
  if (!aiko) {
    oval(0, 1.001, -0.034, 0.441, 0.204, 0.412, '#184e59')
    oval(0, 0.964, 0.112, 0.415, 0.075, 0.255, '#236970')
    oval(0, 1.018, 0.152, 0.061, 0.063, 0.025, trim)
    oval(0, 0.413, 0.145, 0.124, 0.232, 0.072, gold)
  }
  return finish()
}

export function WindowWorker({
  aiko,
  reduced,
  standing = false,
}: {
  aiko: boolean
  reduced: boolean
  standing?: boolean
}) {
  const uniform = useMemo(() => workClothes(aiko), [aiko])
  const worker = useRef<Group>(null)
  const arm = useRef<Object3D | undefined>(undefined)
  const age = useRef(0)
  const side = aiko ? -1 : 1
  useLayoutEffect(() => {
    arm.current = worker.current?.getObjectByName(
      aiko ? shopperParts.armL : shopperParts.armR,
    )
  }, [aiko])
  useFrame(({ invalidate }, delta) => {
    if (!arm.current || !worker.current?.parent?.visible) return
    age.current += Math.min(0.05, delta)
    const t = age.current
    const greeting = reduced
      ? 1
      : MathUtils.smootherstep(t, 0.06, 0.57) -
        MathUtils.smootherstep(t, 1.64, 2.27)
    const wave = reduced ? 0 : Math.sin(t * 13) * 0.27
    arm.current.rotation.z = side * (0.4 + greeting * (1.98 + wave))
    worker.current.rotation.y = standing ? 0 : side * (0.46 - 0.29 * greeting)
    if (!reduced && t < 2.27) invalidate()
  })
  return (
    <group ref={worker} name={aiko ? 'aiko' : 'samuel'}>
      <Shopper
        variant={aiko ? 3 : 4}
        pose={standing ? 'stand' : 'sit'}
        color={aiko ? '#6d7950' : teal}
      />
      <group position-y={standing ? 0.12 : 0}>
        <PaintedMesh parts={uniform} />
      </group>
    </group>
  )
}
