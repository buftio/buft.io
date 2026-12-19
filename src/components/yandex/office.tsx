'use client'
import { SetPiece } from '../../three/arrival'
import { useFirstFrame } from '../../three/canvas/first-frame'

import { useFrame, useThree } from '@react-three/fiber'
import { PreparedCanvas as Canvas } from '@/three/canvas/prepared-canvas'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { type Object3D, Group, MathUtils, Vector3 } from 'three'
import { Clay } from '../../three/clay/primitives'
import { City } from './city'
import { Furniture } from './furniture'
import { DeskCat } from './desk-cat'
import { DeskLamp } from './lamp'
import { Lamplight } from './lamplight'
import { Shopper, shopperParts } from '../marketdata/models/people'
import type { PathPin } from '../paths/pin'
import { Observatory } from './observatory'
import { seatX, WindowSeat } from './window-seat'

export type OfficeStage =
  | 'brief'
  | 'review'
  | 'interview'
  | 'security'
  | 'offer'
  | 'counter'
  | 'hired'
  | 'rejected'
  | 'closed'
type Props = {
  cat: RefObject<HTMLButtonElement | null>
  observatory: PathPin
  harbor: PathPin
  air: RefObject<HTMLDivElement | null>
  cue: number
  candidate: number
  hour: number
  lit: boolean
  toggle: () => void
  stage: OfficeStage
  hired: number[]
  paused: boolean
  arrived: boolean
  onArrive: () => void
  onReady: () => void
}

const walk = 1.4
const reach = 2
const handoff = 2.6
const desk = new Vector3(0, 0.9, 1.4)
const hand = new Vector3()
const corner = new Vector3()
const shirts = [
  '#45677a',
  '#a95245',
  '#6d7950',
  '#bd9050',
  '#837595',
  '#48847d',
]
const ease = (from: number, to: number, t: number) =>
  MathUtils.smootherstep(t, from, to)

function useDeskCamera(brief: boolean, instant: boolean) {
  const { camera, gl, size, invalidate } = useThree()
  const briefHeight = useRef(0)
  const move = useRef<{
    lift: number
    zoom: number
    fromLift: number
    fromZoom: number
    age: number
  } | null>(null)
  const frame = useCallback(
    (lift: number, zoom: number) => {
      camera.position.set(0, lift + 1.96, 9)
      camera.lookAt(0, lift, 0)
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    },
    [camera],
  )
  useLayoutEffect(() => {
    const { width, height } = size
    // The brief folds away before the resize observer publishes the new frame.
    if (gl.domElement.parentElement?.clientHeight !== height) return
    const stacked = brief && width <= 950
    const available = brief
      ? stacked
        ? height - 208
        : height * 0.76
      : height - (width <= 760 ? 58 : 72)
    const minSpan = width > 950 ? (brief ? 11.4 : 12.5) : brief ? 7.9 : 8.2
    const zoom = MathUtils.clamp(available / 3.64, width / 24, width / minSpan)
    const lift = Math.max(1.54, height / zoom / 2 - 0.11)
    const oldHeight = briefHeight.current
    briefHeight.current = brief ? height : 0
    if (!brief && oldHeight && !instant) {
      // The canvas stays bottom-aligned as the brief closes. Preserve that
      // crop for the first frame, then settle into the interview framing.
      const pitch = 9 / Math.hypot(9, 1.96)
      const shift = (oldHeight - height) / (2 * camera.zoom * pitch)
      move.current = {
        lift,
        zoom,
        fromLift: camera.position.y - 1.96 - shift,
        fromZoom: camera.zoom,
        age: 0,
      }
    } else {
      move.current = null
      frame(lift, zoom)
    }
    invalidate()
  }, [camera, frame, size, gl, brief, instant, invalidate])
  useFrame((_, delta) => {
    const m = move.current
    if (!m) return
    const t = ease(0, 0.38, m.age)
    frame(
      MathUtils.lerp(m.fromLift, m.lift, t),
      MathUtils.lerp(m.fromZoom, m.zoom, t),
    )
    if (t === 1) move.current = null
    else m.age += Math.min(delta, 0.05)
  }, -2)
}

function Office({
  cat,
  observatory,
  harbor,
  air,
  candidate,
  cue,
  hour,
  lit,
  toggle,
  stage,
  hired,
  paused,
  arrived,
  onArrive,
  onReady,
}: Props) {
  const invalidate = useThree((s) => s.invalidate)
  useDeskCamera(stage === 'brief', paused || arrived)
  const person = useRef<Group>(null)
  const parts = useRef<{ arm?: Object3D; head?: Object3D; held?: Object3D }>({})
  useLayoutEffect(() => {
    parts.current = {
      arm: person.current?.getObjectByName(shopperParts.armR),
      head: person.current?.getObjectByName(shopperParts.head),
      held: person.current?.getObjectByName(shopperParts.handR),
    }
  }, [candidate])
  const paper = useRef<Group>(null)
  const newHire = useRef<Group>(null)
  const scanner = useRef<Group>(null)
  const actionAge = useRef(0)
  const arrival = useRef(0)
  const announced = useRef(false)
  useLayoutEffect(() => {
    actionAge.current = 0
    invalidate()
  }, [stage, candidate, cue, arrived, invalidate])
  useLayoutEffect(() => {
    if (arrived) return
    arrival.current = 0
    announced.current = false
  }, [arrived, candidate])
  useFirstFrame(onReady)
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    actionAge.current += step
    const present = stage !== 'closed' && stage !== 'brief'
    const entering = present && !arrived && !paused
    const hiredNow = stage === 'hired'
    const leaving = stage === 'rejected'
    const returning = entering && leaving && arrival.current < walk
    const waiting = entering && !returning
    const t = paused ? 5 : waiting ? 0 : actionAge.current
    const duration =
      hiredNow || leaving
        ? 1.25
        : stage === 'security'
          ? 1.08
          : stage === 'offer'
            ? 0.9
            : 0.72
    if (!paused && present && stage !== 'review' && t < duration) invalidate()
    const travel = hiredNow || leaving ? ease(0.14, 1.25, t) : 0
    if (waiting) {
      arrival.current += step * (stage === 'review' ? 1 : 3)
      if (arrival.current < handoff) invalidate()
    }
    const a = entering ? Math.min(arrival.current, handoff) : handoff
    if (waiting && a >= handoff && !announced.current) {
      announced.current = true
      onArrive()
    }
    const approach = ease(0, walk, a)
    const lower = ease(walk, reach, a)
    const release = ease(reach, handoff, a)
    if (newHire.current) newHire.current.visible = !hiredNow || travel === 1
    if (person.current) {
      const visitor = person.current
      visitor.visible = present && travel < 1
      const destination = hiredNow
        ? seatX(candidate, hired.indexOf(candidate))
        : -7.8
      const sit = hiredNow ? ease(0.46, 1, travel) : 0
      const moving = (!returning && approach < 1) || (travel > 0 && travel < 1)
      const stride = moving
        ? Math.sin(
            (approach + travel * (returning ? approach : 1)) * Math.PI * 5,
          )
        : 0
      visitor.position.set(
        MathUtils.lerp(-7.8 * (1 - approach), destination, travel),
        Math.abs(stride) * 0.048 + 0.25 * sit,
        -0.43 - 1.14 * sit,
      )
      visitor.scale.setScalar(1.7 - (hiredNow ? 0.48 * travel : 0))
      visitor.rotation.y =
        0.3 * (1 - approach) +
        (leaving
          ? -1.15 * ease(0, 0.55, t)
          : Math.sign(destination) * 0.52 * Math.sin(travel * Math.PI))
      const { arm, head } = parts.current
      const wave = hiredNow
        ? 1 - ease(0.15, 0.8, t)
        : stage === 'offer'
          ? ease(0, 0.34, t)
          : 0
      if (arm) {
        arm.rotation.x = (-2.02 + 0.66 * lower) * (1 - release)
        arm.rotation.z =
          0.25 +
          wave * (2.1 + Math.sin(t * 10) * 0.15 * (1 - ease(0.2, 0.9, t)))
      }
      if (head) {
        const nod = Math.sin(Math.PI * ease(0.05, 0.68, t))
        head.rotation.x =
          stage === 'interview' ? nod * 0.17 : 0.16 * Math.sin(lower * Math.PI)
        head.rotation.y =
          stage === 'counter'
            ? Math.sin(ease(0, 0.72, t) * Math.PI * 2) * 0.2
            : 0
        head.rotation.z = stride * 0.025 - wave * 0.11
      }
    }
    if (paper.current) {
      const sheet = paper.current
      sheet.visible = present && (!returning || travel < 1)
      sheet.rotation.x = 0.36 * (1 - lower)
      if (a < handoff && parts.current.held) {
        parts.current.held.getWorldPosition(hand)
        corner.set(-0.4, 0, 0.31).applyQuaternion(sheet.quaternion)
        sheet.position.copy(hand).add(corner).lerp(desk, release)
        sheet.position.y = Math.max(desk.y, sheet.position.y)
      } else sheet.position.copy(desk)
    }
    if (scanner.current) {
      scanner.current.visible =
        !waiting && stage === 'security' && (paused || t < 1.08)
      scanner.current.position.x = paused
        ? 0
        : 0.56 * (2 * ease(0, 1.08, t) - 1)
    }
  }, -1)
  return (
    <>
      <ambientLight color="#dedaff" intensity={0.37 - hour * 0.05} />
      <hemisphereLight args={['#d1dbff', '#855275', 1.13]} />
      <directionalLight
        position={[-6, 10, 6]}
        color={hour < 4 ? '#ffe4ba' : '#ffbd8c'}
        intensity={2.42 - hour * 0.22}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-normalBias={0.035}
        shadow-bias={-0.0002}
      />
      <directionalLight
        position={[4 - hour * 1.3, 3.4, -7]}
        color={hour === 6 ? '#98caff' : '#ffc16c'}
        intensity={5.3 - hour * 0.38}
      />
      <City hour={hour} air={air} harbor={harbor} lit={lit} reduced={paused} />
      <Observatory link={observatory} lit={lit} reduced={paused} />
      <Furniture />
      <DeskCat
        target={cat}
        reduced={paused}
        waiting={stage === 'brief'}
        arriving={!arrived && stage === 'review'}
        stamped={stage === 'hired' || stage === 'rejected'}
      />
      <SetPiece from={[1.7, 0, 0]} start={0.15} end={0.84}>
        <DeskLamp lit={lit} toggle={toggle} />
        <Lamplight lit={lit} />
      </SetPiece>
      <group key={candidate} ref={person} position={[0, 0, -0.1]} scale={1.7}>
        <Shopper
          variant={candidate + 1}
          pose={stage === 'hired' || stage === 'offer' ? 'wave' : 'stand'}
          color={shirts[candidate]}
        />
      </group>
      <SetPiece
        from={[-1.42, 0.99, -0.8]}
        turn={[-0.24, 0.37, 0.15]}
        start={0.26}
        end={1}
      >
        <group ref={paper} position={[0, 0.9, 1.4]} rotation={[0, 0.13, 0]}>
          <Clay color="#f4eedb" size={[1.3, 0.02, 0.75]} />
          {[0, 1, 2].map((i) => (
            <Clay
              key={i}
              color="#8f9484"
              size={[0.5 + i * 0.2, 0.012, 0.015]}
              position={[0, 0.018, -0.12 + i * 0.11]}
            />
          ))}
          <group ref={scanner}>
            <Clay
              color="#9bc9a7"
              size={[0.025, 0.02, 0.72]}
              position={[0, 0.04, 0]}
            />
          </group>
        </group>
      </SetPiece>
      {hired.map((variant, i) => (
        <group
          key={variant}
          visible={variant !== candidate || stage !== 'hired'}
          ref={variant === candidate ? newHire : undefined}
          position={[seatX(variant, i), 0.4, -1.57]}
          scale={1.22}
        >
          <WindowSeat
            candidate={variant}
            color={shirts[variant]}
            reduced={paused}
          />
        </group>
      ))}
    </>
  )
}

export default function HiringOffice(props: Props) {
  return (
    <Canvas
      film="desk"
      orthographic
      frameloop="demand"
      shadows="percentage"
      resize={{ offsetSize: true, scroll: false }}
      camera={{ position: [0, 3.5, 9], zoom: 70, near: 0.1, far: 60 }}
      dpr={[1, 1.5]}
    >
      <Office {...props} />
    </Canvas>
  )
}
