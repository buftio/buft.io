'use client'
import { useFirstFrame } from '../three/first-frame'

import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, Vector3, type Object3D } from 'three'
import { Warehouse, Shop } from './models/buildings'
import { Cottage } from './models/cottage'
import { MillDetails } from './models/mill-details'
import { Rug } from './rug'
import { CostSheet } from './cost-sheet'
import { type RugDesign } from './design'
import { type Run, type WorkshopClock } from './workshop-state'
import { type JourneyLayout } from './journey-layout'
import { Road, Island } from './ground'
import { Delivery } from './delivery'

type Props = {
  design: RugDesign
  queue: Run[]
  guestIds: string[]
  layout: JourneyLayout
  narrow: boolean
  clock: RefObject<WorkshopClock>
  marker: RefObject<HTMLSpanElement | null>
  paused: boolean
  reduced: boolean
  onReady: () => void
}

export default function Journey({
  design,
  queue,
  guestIds,
  layout,
  narrow,
  clock,
  marker,
  paused,
  reduced,
  onReady,
}: Props) {
  const { camera, size } = useThree()
  const traveling = queue.filter((rug) => rug.progress >= 0)
  const weaver = queue.find((rug) => rug.progress >= 0 && rug.progress < 0.207)
  const invoice = queue.findLast((rug) => rug.progress >= 0.43) ?? queue[0]
  const focused = queue[0]?.id
  const factory = useRef<Group>(null)
  const shuttle = useRef<Object3D | undefined>(undefined)
  const roller = useRef<Object3D | undefined>(undefined)
  useLayoutEffect(() => {
    shuttle.current = factory.current?.getObjectByName('loom-shuttle')
    roller.current = factory.current?.getObjectByName('loom-roller')
  }, [])
  const weaving = useRef<Group>(null)
  const invoiceClock = useRef({ progress: 0, time: 0 })
  const v = useMemo(() => new Vector3(), [])
  useFirstFrame(onReady)
  useFrame(() => {
    const p =
      clock.current.runs.find((rug) => rug.id === weaver?.id)?.progress ?? 1
    const woven = MathUtils.clamp(p / 0.186, 0, 1)
    if (shuttle.current)
      shuttle.current.position.x = paused
        ? 0
        : Math.sin(woven * Math.PI * 16) * 0.65
    if (roller.current && !paused)
      roller.current.rotation.x = (-woven * 1.65) / 0.096
    if (weaving.current) {
      const length =
        (0.06 + woven * 0.94) * (1 - MathUtils.smoothstep(p, 0.186, 0.207))
      weaving.current.visible = p >= 0 && p < 0.207
      weaving.current.scale.z = length
      weaving.current.position.z = 0.728 + (length * 1.65) / 2
      if (weaver?.id === focused && marker.current && p < 0.207) {
        weaving.current.getWorldPosition(v).project(camera)
        marker.current.style.transform = `translate(${((v.x + 1) * size.width) / 2}px, ${((1 - v.y) * size.height) / 2}px)`
      }
    }
    invoiceClock.current.progress =
      clock.current.runs.find((rug) => rug.id === invoice?.id)?.progress ?? 0
    invoiceClock.current.time = clock.current.time
  })
  return (
    <>
      <Road curve={layout.roads.truck} />
      <Road curve={layout.roads.flight} flight />
      <Road curve={layout.roads.home} />
      <group
        position={layout.mill}
        rotation={[0, -0.35, 0]}
        ref={factory}
        scale={narrow ? 0.97 : 1}
      >
        <Island radius={2.2} color="#dfae79" />
        <MillDetails design={weaver?.design ?? design} still={reduced} />
        {weaver && (
          <group ref={weaving} position={[0, 0.265, 0.728]}>
            <Rug design={weaver.design} width={1.05} length={1.65} />
          </group>
        )}
      </group>
      <group
        position={layout.storage}
        rotation={[0, -0.25, 0]}
        scale={narrow ? 0.87 : 0.95}
      >
        <Island radius={1.9} />
        <Warehouse />
      </group>
      <group
        position={layout.shop}
        rotation={[0, 0.25, 0]}
        scale={narrow ? 0.9 : 1}
      >
        <Island radius={2} color="#dfad89" />
        <Shop />
      </group>
      <group position={layout.owner}>
        <Cottage narrow={narrow} />
        <group rotation={[0, -0.3, 0]}>
          <Island radius={1.45} color="#569889" />
        </group>
      </group>
      {traveling.map((rug) => (
        <Delivery
          key={rug.id}
          rug={rug}
          variant={Math.max(0, guestIds.indexOf(rug.id))}
          clock={clock}
          layout={layout}
          narrow={narrow}
          paused={paused}
          marker={marker}
          focused={rug.id === focused}
        />
      ))}
      <group
        position={layout.sheet}
        rotation={[-1.15, 0, -0.08]}
        scale={narrow ? 0.78 : 1}
      >
        <CostSheet
          design={invoice?.design ?? design}
          name={invoice?.name}
          clock={invoiceClock}
          reduced={reduced}
        />
      </group>
    </>
  )
}
