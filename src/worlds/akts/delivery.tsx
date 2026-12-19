'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, Vector3, type Object3D } from 'three'
import { DeliveryTruck, Cart } from './models/vehicles'
import { Figurine, joints } from './models/figurine'
import {
  apron,
  pickup,
  rugWidth,
} from '../../components/marketdata/loom-motion'
import { Rug } from '../../components/marketdata/rug'
import { colorsFor } from '../../components/marketdata/design'
import {
  type Run,
  type WorkshopClock,
} from '../../components/marketdata/workshop-state'
import { type JourneyLayout } from './journey-layout'

const { smoothstep, lerp } = MathUtils
const up = new Vector3(0, 1, 0)
const truckSize = 0.65
const truckClearance = truckSize * 1.48

function stops(layout: JourneyLayout, narrow: boolean) {
  const millSize = narrow ? 0.97 : 1
  const fromMill = new Vector3(0, 0.26, apron)
    .multiplyScalar(millSize)
    .applyAxisAngle(up, -0.35)
    .add(new Vector3(...layout.mill))
  const stock = new Vector3(0, 0.03, 1.04)
    .multiplyScalar(narrow ? 0.87 : 0.95)
    .applyAxisAngle(up, -0.25)
    .add(new Vector3(...layout.storage))
  const shelf = new Vector3(-0.64, 0.062, 1.59)
    .multiplyScalar(narrow ? 0.9 : 1)
    .applyAxisAngle(up, 0.25)
    .add(new Vector3(...layout.shop))
  const home = new Vector3(...layout.owner)
  home.y = 0.045
  return {
    fromMill,
    stock,
    shelf,
    home,
    from: stock.clone().sub(layout.roads.flight.getPointAt(0)),
    to: shelf.clone().sub(layout.roads.flight.getPointAt(1)),
    roadLength: layout.roads.truck.getLength(),
  }
}

function toss(
  roll: Group,
  from: Vector3,
  to: Vector3,
  startAngle: number,
  endAngle: number,
  progress: number,
) {
  roll.position.lerpVectors(from, to, progress)
  roll.position.y += Math.sin(progress * Math.PI) * 0.54
  const turn = endAngle - startAngle
  roll.rotation.y =
    startAngle + Math.atan2(Math.sin(turn), Math.cos(turn)) * progress
}

export function Delivery({
  rug,
  variant,
  clock,
  layout,
  narrow,
  marker,
  focused,
  paused,
}: {
  rug: Run
  variant: number
  clock: RefObject<WorkshopClock>
  layout: JourneyLayout
  narrow: boolean
  marker: RefObject<HTMLSpanElement | null>
  focused: boolean
  paused: boolean
}) {
  const truck = useRef<Group>(null)
  const cloth = useRef<Group>(null)
  const customer = useRef<Group>(null)
  const roll = useRef<Group>(null)
  const wheels = useRef<Object3D[]>([])
  const legs = useRef<(Object3D | undefined)[]>([])
  const { camera, size } = useThree()
  const v = useMemo(() => new Vector3(), [])
  const tangent = useMemo(() => new Vector3(), [])
  const stop = useMemo(() => stops(layout, narrow), [layout, narrow])
  useLayoutEffect(() => {
    wheels.current = []
    truck.current?.traverse((object) => {
      if (object.name.startsWith('wheel-')) wheels.current.push(object)
    })
    legs.current = [joints.legL, joints.legR].map((name) =>
      customer.current?.getObjectByName(name),
    )
  }, [])
  useFrame(() => {
    const van = truck.current,
      sheet = cloth.current,
      shopper = customer.current,
      bundle = roll.current
    if (!van || !sheet || !shopper || !bundle) return
    const progress =
      clock.current.runs.find((run) => run.id === rug.id)?.progress ?? 1
    const p = paused && progress >= 0.43 && progress < 0.46 ? 0.46 : progress
    van.visible = p >= 0.186 && p < 0.46
    shopper.visible = p >= 0.675 && p < 0.95
    sheet.visible = p >= 0.493 && p < 0.742
    bundle.visible = (p >= pickup && p < 0.51) || (p >= 0.725 && p < 0.95)
    if (p < 0.186 || p >= 0.95) return

    if (van.visible) {
      const travel =
        smoothstep(p, 0.23, 0.43) * (stop.roadLength - truckClearance * 2)
      const fraction = (travel + truckClearance) / stop.roadLength
      const scale =
        truckSize *
        smoothstep(p, 0.186, 0.204) *
        (1 - smoothstep(p, 0.45, 0.46))
      van.scale.setScalar(scale)
      layout.roads.truck.getPointAt(fraction, van.position)
      layout.roads.truck.getTangentAt(fraction, tangent)
      van.rotation.y = Math.atan2(-tangent.z, tangent.x)
      for (const wheel of wheels.current)
        wheel.rotation.z = -travel / (truckSize * 0.2)
      v.set(-0.4, 0.48, 0)
        .multiplyScalar(scale)
        .applyAxisAngle(up, van.rotation.y)
        .add(van.position)
      if (p < 0.43) {
        const load = smoothstep(p, pickup, 0.23)
        const unit = narrow ? 0.97 : 1
        const size = lerp(unit, truckSize, load)
        toss(bundle, stop.fromMill, v, -0.35, van.rotation.y, load)
        bundle.scale.set(
          lerp((unit * rugWidth) / 0.8, truckSize, load),
          size,
          size,
        )
      } else {
        const unload = smoothstep(p, 0.43, 0.45)
        toss(bundle, v, stop.stock, van.rotation.y, -0.25, unload)
        bundle.scale.setScalar(lerp(truckSize, 1, unload))
      }
    }
    if (p >= 0.46 && p < 0.51) {
      bundle.position.copy(stop.stock)
      bundle.rotation.y = -0.25
      bundle.scale.setScalar(1 - smoothstep(p, 0.493, 0.51))
    }
    if (sheet.visible) {
      const fraction = smoothstep(p, 0.51, 0.69)
      const lift = Math.sin(fraction * Math.PI)
      const spread =
        smoothstep(p, 0.493, 0.51) * (1 - smoothstep(p, 0.725, 0.742))
      layout.roads.flight.getPointAt(fraction, sheet.position)
      sheet.position
        .addScaledVector(stop.from, 1 - fraction)
        .addScaledVector(stop.to, fraction)
      sheet.position.y +=
        lift * 1.85 + smoothstep(p, 0.493, 0.51) * (1 - fraction) * 0.28
      sheet.rotation.set(
        -Math.sin(fraction * Math.PI * 2) * 0.14,
        lerp(-0.25, 0.25, fraction),
        lift * 0.095,
      )
      sheet.scale.set(0.87 + 0.13 * lift, 1, spread * (0.82 + 0.18 * lift))
    }
    if (shopper.visible) {
      const fraction = smoothstep(p, 0.76, 0.93)
      layout.roads.home.getPointAt(fraction, shopper.position)
      layout.roads.home.getTangentAt(fraction, tangent)
      shopper.position.y = 0.025
      shopper.rotation.y = Math.atan2(tangent.x, tangent.z)
      shopper.scale.setScalar(
        0.8 * smoothstep(p, 0.675, 0.69) * (1 - smoothstep(p, 0.94, 0.95)),
      )
      const stride = paused ? 0 : Math.sin(fraction * Math.PI * 20) * 0.32
      const [left, right] = legs.current
      if (left) left.rotation.x = stride
      if (right) right.rotation.x = -stride
      if (bundle.visible) {
        v.set(0, 0.34 * 0.75, 0.41)
          .multiplyScalar(0.8)
          .applyAxisAngle(up, shopper.rotation.y)
          .add(shopper.position)
        if (p < 0.93) {
          const gather = smoothstep(p, 0.725, 0.742)
          const carry = smoothstep(p, 0.742, 0.76)
          toss(bundle, stop.shelf, v, 0.25, shopper.rotation.y, carry)
          bundle.scale.setScalar(gather * lerp(1, 0.42, carry))
        } else {
          const arrive = smoothstep(p, 0.93, 0.95)
          toss(bundle, v, stop.home, shopper.rotation.y, -0.3, arrive)
          bundle.scale.setScalar(lerp(0.42, 1.3, arrive))
        }
      }
    }
    if (focused && marker.current && progress >= pickup) {
      const target = sheet.visible ? sheet : bundle
      target.getWorldPosition(v).project(camera)
      marker.current.style.transform = `translate(${((v.x + 1) * size.width) / 2}px, ${((1 - v.y) * size.height) / 2}px)`
    }
  })
  return (
    <>
      <group ref={truck} visible={false}>
        <DeliveryTruck />
      </group>
      <group ref={roll} name="rug-roll" visible={false}>
        <Rug design={rug.design} width={0.8} rolled />
      </group>
      <group ref={cloth} visible={false}>
        <Rug design={rug.design} width={1.2} length={1.65} />
      </group>
      <group ref={customer} visible={false}>
        <Figurine
          pose="push"
          position={[0, 0, -0.25]}
          color={colorsFor(rug.design)[2]}
          variant={variant}
        />
        <group position={[0, 0, 0.41]} scale={0.75}>
          <Cart />
        </group>
      </group>
    </>
  )
}
