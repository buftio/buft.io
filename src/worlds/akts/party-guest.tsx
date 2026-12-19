'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import { Group, MathUtils, Vector3, type MeshBasicMaterial } from 'three'
import { Figurine, joints } from './models/figurine'
import { FloorCushion, TeaTray } from './models/party-props'
import { Rug } from '../../components/marketdata/rug'
import { colorsFor, type Carpet } from '../../components/marketdata/design'
import {
  ARRIVAL_END,
  type Run,
  type WorkshopClock,
} from '../../components/marketdata/workshop-state'
import { type PartyPlace } from './party-layout'

export function PartyGuest({
  carpet,
  index,
  place,
  run,
  clock,
  origin,
  originScale,
  originTilt,
  partyTop,
  marker,
  focused,
  paused,
  controls,
  onFly,
}: {
  carpet: Carpet
  index: number
  place: PartyPlace
  run?: Run
  clock: RefObject<WorkshopClock>
  origin: Vector3
  originScale: number
  originTilt: number
  partyTop: number
  marker: RefObject<HTMLSpanElement | null>
  focused: boolean
  paused: boolean
  controls: RefObject<Map<string, HTMLButtonElement>>
  onFly: (id: string) => void
}) {
  const { camera, size, gl, invalidate } = useThree()
  const root = useRef<Group>(null)
  const person = useRef<Group>(null)
  const cloth = useRef<Group>(null)
  const shadow = useRef<Group>(null)
  const shade = useRef<MeshBasicMaterial>(null)
  const time = useRef(index * 1.7)
  const flying = carpet.flying ?? index % 3 === 2
  const lift = useRef(flying ? 1 : 0)
  const v = useMemo(() => new Vector3(), [])
  const target = useMemo(() => new Vector3(), [])
  const colors = colorsFor(carpet.design)
  const activity = index % 4
  const pose = (['sit', 'dance', 'recline', 'wave'] as const)[activity]
  useFrame((_, delta) => {
    if (!root.current) return
    if (!paused) time.current += Math.min(delta, 0.05)
    const t = time.current
    const progress =
      clock.current.runs.find((r) => r.id === carpet.id)?.progress ??
      ARRIVAL_END
    root.current.visible = progress >= 0.95
    if (!root.current.visible) return
    const spread = paused ? 1 : MathUtils.smoothstep(progress, 0.95, 0.97)
    if (cloth.current) cloth.current.scale.z = 0.16 + 0.84 * spread
    const flight = MathUtils.clamp((progress - 1) / (ARRIVAL_END - 1), 0, 1)
    const eased =
      paused && progress >= 1 ? 1 : MathUtils.smoothstep(flight, 0, 1)
    lift.current = paused
      ? Number(flying)
      : MathUtils.clamp(
          lift.current + (flying ? 1 : -1) * Math.min(delta, 0.05) * 1.25,
          0,
          1,
        )
    if (lift.current > 0 && lift.current < 1) invalidate()
    const height = MathUtils.smoothstep(lift.current, 0, 1)
    const sway = paused ? 0 : height * eased
    target.set(
      place.x + Math.sin(t * 0.65) * 0.15 * sway,
      MathUtils.lerp(0.045, 1.8, height) + Math.sin(t * 1.5) * 0.085 * sway,
      place.z + Math.cos(t * 0.6) * 0.11 * sway,
    )
    root.current.position.lerpVectors(origin, target, eased)
    root.current.position.y += Math.sin(eased * Math.PI) * 2.4
    root.current.position.x +=
      Math.sin(eased * Math.PI) * (place.x - origin.x > 0 ? 0.8 : -0.8)
    root.current.scale.setScalar(MathUtils.lerp(originScale, 1, eased))
    root.current.rotation.set(
      originTilt * (1 - eased) + Math.sin(t * 1.3) * 0.035 * sway,
      MathUtils.lerp(-0.3, place.angle, eased),
      Math.sin(eased * Math.PI) * 0.12 + Math.sin(t) * 0.06 * sway,
    )
    if (shadow.current && shade.current) {
      const touchdown = MathUtils.smoothstep(eased, 0.81, 1)
      shadow.current.visible = touchdown > 0
      shadow.current.position.set(
        root.current.position.x,
        -0.012,
        root.current.position.z,
      )
      shadow.current.scale.setScalar(1 - 0.22 * height)
      shade.current.opacity = touchdown * (0.21 - height * 0.125)
    }
    if (person.current) {
      const dance = !paused && activity === 1 ? (1 - height) * eased : 0
      person.current.scale.setScalar(0.8 * spread)
      person.current.position.y =
        0.025 + Math.abs(Math.sin(t * 3)) * 0.1 * dance
      person.current.position.z = activity === 0 ? -0.43 * eased : 0
      const upper = person.current.getObjectByName(joints.upper)
      if (upper)
        upper.rotation.z =
          Math.sin(t * 3) * 0.16 * dance - root.current.rotation.z * 0.75
      const arm = activity === 3 && person.current.getObjectByName(joints.armR)
      if (arm) arm.rotation.z = 2.35 + (paused ? 0 : Math.sin(t * 5) * 0.27)
    }
    root.current.updateWorldMatrix(true, false)
    const control = controls.current.get(carpet.id)
    if (control) {
      v.set(0, 0.55, 0).applyMatrix4(root.current.matrixWorld).project(camera)
      control.style.transform = `translate(${((v.x + 1) * size.width) / 2 - 50}px, ${((1 - v.y) * size.height) / 2 - partyTop - 55}px)`
      control.style.zIndex = String(Math.round(100 - v.z * 50))
    }
    if (focused && marker.current && progress >= 0.95) {
      root.current.getWorldPosition(v).project(camera)
      marker.current.style.transform = `translate(${((v.x + 1) * size.width) / 2}px, ${((1 - v.y) * size.height) / 2}px)`
    }
  })
  return (
    <group>
      <group ref={shadow} visible={!run}>
        <mesh rotation={[-Math.PI / 2, 0, place.angle]} scale={[0.7, 1, 1]}>
          <circleGeometry args={[1, 32]} />
          <meshBasicMaterial
            ref={shade}
            color="#632744"
            opacity={0.12}
            transparent
            depthWrite={false}
          />
        </mesh>
      </group>
      <group
        ref={root}
        name={`party-guest-${carpet.id}`}
        visible={!run || run.progress >= 0.95}
        position={[place.x, flying ? 1.8 : 0.045, place.z]}
        rotation={[0, place.angle, 0]}
        onClick={(event) => {
          if (run) return
          event.stopPropagation()
          onFly(carpet.id)
        }}
        onPointerOver={(event) => {
          if (run) return
          event.stopPropagation()
          gl.domElement.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          gl.domElement.style.cursor = ''
        }}
      >
        <group ref={cloth}>
          <Rug design={carpet.design} width={1.35} length={1.85} />
        </group>
        <group
          ref={person}
          position={[0, 0.025, activity === 0 ? -0.43 : 0]}
          scale={0.8}
        >
          <Figurine pose={pose} color={colors[2]} variant={index} />
        </group>
        {!run && activity === 0 && (
          <>
            <group
              position={[0, 0.025, 0.55]}
              rotation={[0, Math.PI, 0]}
              scale={0.7}
            >
              <Figurine pose="sit" color={colors[1]} variant={index + 3} />
            </group>
            <group position={[0.16, 0.022, 0.07]} scale={0.55}>
              <TeaTray color={colors[1]} cups={2} />
            </group>
          </>
        )}
        {!run && activity === 2 && (
          <group position={[0, 0.025, -0.48]} scale={[0.75, 0.4, 0.75]}>
            <FloorCushion color={colors[1]} />
          </group>
        )}
      </group>
    </group>
  )
}
