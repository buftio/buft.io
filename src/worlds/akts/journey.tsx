'use client'
import { FirstFrame } from '../../three/canvas/first-frame'

import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { Group, Vector3, type Object3D } from 'three'
import { Warehouse, Shop } from '../../cameos/weavers/buildings'
import { Cottage } from './models/cottage'
import { MillDetails } from './models/mill-details'
import {
  loomSlot,
  loomPose,
  rollStart,
  head,
  rugLength,
  drumRadius,
} from '../../carpet/loom-motion'
import { CostSheet } from '../../carpet/cost-sheet'
import { type RugDesign } from '../../carpet/design'
import { type Run, type WorkshopClock } from '../../carpet/workshop-state'
import { type JourneyLayout } from './journey-layout'
import { Road, Island } from './ground'
import { Delivery } from './delivery'

type Props = {
  street: boolean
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
  street,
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
  const { rug: weaver, start } = loomSlot(queue)
  const invoice = queue.findLast((rug) => rug.progress >= 0.43) ?? queue[0]
  const focused = queue[0]?.id
  const factory = useRef<Group>(null)
  const motion = useRef(loomPose(0, 0))
  const roller = useRef<Object3D | undefined>(undefined)
  useLayoutEffect(() => {
    roller.current = factory.current?.getObjectByName('loom-roller')
  }, [])
  const invoiceClock = useRef({ progress: 0, time: 0 })
  const v = useMemo(() => new Vector3(), [])
  useFrame(() => {
    const mill = factory.current
    const current =
      weaver && clock.current.runs.find((rug) => rug.id === weaver.id)
    if (mill) {
      const p = current ? (paused ? rollStart : current.progress) : 0
      const pose = loomPose(p, start)
      motion.current = pose
      const focus = weaver?.id === focused && !paused ? pose.focus : 0
      const base = narrow ? 0.97 : 1
      mill.scale.setScalar(base * (1 + (narrow ? 0.07 : 0.11) * focus))
      mill.position.x = layout.mill[0] - focus * 0.12
      mill.rotation.y = -0.35 + focus * 0.135
      if (roller.current)
        roller.current.rotation.x = (-pose.woven * rugLength) / drumRadius
      if (current && weaver?.id === focused && marker.current) {
        v.set(0, 0.54 + 0.58 * focus, head + pose.follow * rugLength * 0.38)
        mill.localToWorld(v).project(camera)
        marker.current.style.transform = `translate(${((v.x + 1) * size.width) / 2}px,${((1 - v.y) * size.height) / 2}px)`
      }
    }
    invoiceClock.current.progress =
      clock.current.runs.find((rug) => rug.id === invoice?.id)?.progress ?? 0
    invoiceClock.current.time = clock.current.time
  }, -1)
  return (
    <>
      <FirstFrame onReady={onReady} />
      <Road curve={layout.roads.truck} />
      <group
        position={layout.mill}
        rotation={[0, -0.35, 0]}
        ref={factory}
        scale={narrow ? 0.97 : 1}
      >
        <Island radius={2.2} color="#dfae79" />
        <MillDetails
          design={weaver?.design ?? design}
          still={reduced}
          motion={motion}
          working={!!weaver}
        />
      </group>
      {street && (
        <>
          <Road curve={layout.roads.flight} flight />
          <Road curve={layout.roads.home} />
          <group
            position={layout.storage}
            rotation={[0, -0.25, 0]}
            scale={narrow ? 0.87 : 0.95}
          >
            <Island radius={1.9} />
            <Warehouse diffuse />
          </group>
          <group
            position={layout.shop}
            rotation={[0, 0.25, 0]}
            scale={narrow ? 0.9 : 1}
          >
            <Island radius={2} color="#dfad89" />
            <Shop diffuse />
          </group>
          <group position={layout.owner}>
            <Cottage narrow={narrow} />
            <group rotation={[0, -0.3, 0]}>
              <Island radius={1.45} color="#569889" />
            </group>
          </group>
        </>
      )}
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
      {street && (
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
      )}
    </>
  )
}
