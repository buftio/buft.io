'use client'
import { SetPiece } from '../../three/arrival'
import { hasShortcutModifier } from '@/lib/keyboard'
import { useFirstFrame } from '../../three/canvas/first-frame'

import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { SceneCanvas as Canvas } from '@/three/canvas/scene-canvas'
import { useEffect, useRef, useMemo, type ComponentRef } from 'react'
import * as THREE from 'three'
import { remembers, useMemory } from '../../components/paths/memory'
import type { PathPin } from '../../components/paths/pin'
import { channel, steer, unloaded, type Channel } from './channel'
import { Dispatch } from './dispatch'
import { Shipping, fleetState, signal } from './shipping'
import { useHarborView } from './harbor-view'
import { target, start, setback } from './framing'
import { City } from './city'
import { Sea } from './sea'
import { AmbientFrames } from '../../three/canvas/ambient-frames'

type Props = {
  office: PathPin
  mail: boolean
  lab?: PathPin
  step: number
  onSelect: (step: number) => void
  onHover: (step: number | null) => void
  onTurn: (turned: boolean) => void
  reduced: boolean
  onReady: () => void
  reset: number
  visit: number
  full: boolean
}

// The skyline and quays share one baked mesh. Pick the three silhouettes
// without testing the triangles of the whole city on every pointer move.
const districts = [
  new THREE.Box3(
    new THREE.Vector3(-3.3, -0.2, 0.35),
    new THREE.Vector3(1.34, 0.73, 2.57),
  ),
  new THREE.Box3(
    new THREE.Vector3(-3.2, -0.2, -1.95),
    new THREE.Vector3(1.05, 1.53, 0.35),
  ),
  new THREE.Box3(
    new THREE.Vector3(1.48, -0.2, -1.7),
    new THREE.Vector3(3.45, 1.17, 1.65),
  ),
  new THREE.Box3(
    new THREE.Vector3(-1.57, 1.5, -1),
    new THREE.Vector3(-0.71, 2.39, -0.2),
  ),
  new THREE.Box3(
    new THREE.Vector3(1.78, 1.1, 0),
    new THREE.Vector3(2.62, 2.21, 0.84),
  ),
]

function Camera({
  route,
  step,
  reduced,
  onReady,
  reset,
  visit,
  full,
  onSelect,
  onHover,
  onTurn,
}: Props & { route: Channel }) {
  const fleet = useRef(fleetState())
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null)
  const get = useThree((s) => s.get)
  const manual = useHarborView(ref, { step, reset, visit, reduced, full })
  useFrame((_, delta) => {
    steer(route, step !== 0 || (!visit && route.delivered), delta, reduced)
  }, -0.4)
  useEffect(() => {
    if (step !== 0) signal(fleet)
    else fleet.current.age = 6
    get().invalidate()
  }, [get, step, visit, reduced])
  useEffect(() => {
    const { gl, camera, scene } = get()
    const load = scene.getObjectByName('freight')
    const cargo = new THREE.Vector3()
    const axis = new THREE.Vector3()
    const bow = new THREE.Vector3()
    const stern = new THREE.Vector3()
    const canvas = gl.domElement
    canvas.tabIndex = 0
    canvas.setAttribute(
      'aria-label',
      'Signal the lighthouse with Enter or Space to guide the freighter to the quay. Drag or use the arrow keys to orbit the harbor.',
    )
    canvas.setAttribute('aria-keyshortcuts', 'Enter Space')
    canvas.setAttribute('role', 'button')
    const activate = (event: MouseEvent) => {
      if (event.detail === 0) onSelect(2)
    }
    const key = (event: KeyboardEvent) => {
      const controls = ref.current
      if (!controls || hasShortcutModifier(event)) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        event.stopPropagation()
        if (!event.repeat) onSelect(2)
        return
      }
      const dx =
        Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')
      const dy =
        Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')
      if (!dx && !dy) return
      event.preventDefault()
      event.stopPropagation()
      manual.current = true
      onTurn(true)
      if (dx)
        controls.setAzimuthalAngle(
          controls.getAzimuthalAngle() + (dx * Math.PI) / 8,
        )
      if (dy) controls.setPolarAngle(controls.getPolarAngle() + dy * 0.16)
    }
    const ray = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const hit = new THREE.Vector3()
    const tug = () =>
      fleet.current.lamps.findIndex(
        (lamp) =>
          ray.ray.distanceToPoint(lamp) < Math.max(0.46, 24 / camera.zoom),
      )
    const district = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.set(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      )
      ray.setFromCamera(pointer, camera)
      if (route.progress < 1) {
        axis.set(Math.sin(route.yaw), 0, Math.cos(route.yaw))
        bow.copy(route.position).addScaledVector(axis, -0.57)
        stern.copy(route.position).addScaledVector(axis, 0.57)
        if (
          ray.ray.distanceSqToSegment(bow, stern) <
            Math.max(0.413, 22 / camera.zoom) ** 2 ||
          ray.ray.distanceToPoint(route.lamp) < Math.max(0.36, 18 / camera.zoom)
        )
          return step === 0 ? 1 : 2
      }
      if (load) {
        cargo.set(0, -0.12, 0)
        load.localToWorld(cargo)
        if (ray.ray.distanceToPoint(cargo) < Math.max(0.34, 17 / camera.zoom))
          return step === 0 || route.age < unloaded ? 1 : 0
      }
      let nearest = Infinity
      let index: number | null = null
      districts.forEach((box, i) => {
        if (!ray.ray.intersectBox(box, hit)) return
        const distance = hit.distanceToSquared(ray.ray.origin)
        if (distance < nearest) {
          nearest = distance
          index = i < 3 ? i : i - 2
        }
      })
      return index
    }
    let start: PointerEvent | null = null
    const leave = () => {
      canvas.style.cursor = ''
      onHover(null)
    }
    const down = (e: PointerEvent) => {
      start = e.isPrimary && e.button === 0 ? e : null
    }
    const moved = (e: PointerEvent) =>
      start &&
      Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 6
    const move = (e: PointerEvent) => {
      if (moved(e)) {
        manual.current = true
        onTurn(true)
        start = null
        leave()
      } else if (!e.buttons && e.pointerType !== 'touch') {
        const step = district(e)
        canvas.style.cursor = step === null && tug() !== -1 ? 'pointer' : ''
        onHover(step)
      }
    }
    const up = (e: PointerEvent) => {
      if (start?.pointerId === e.pointerId && !moved(e)) {
        const step = district(e)
        if (step !== null) onSelect(step)
        const boat = step === null ? tug() : -1
        if (boat !== -1) {
          signal(fleet, boat)
          get().invalidate()
        }
      }
      start = null
    }
    const cancel = () => {
      start = null
      leave()
    }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('keydown', key)
    canvas.addEventListener('click', activate)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', cancel)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('keydown', key)
      canvas.removeEventListener('click', activate)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', cancel)
    }
  }, [get, manual, route, step, onHover, onSelect, onTurn])
  useFirstFrame(onReady)
  return (
    <>
      <OrbitControls
        ref={ref}
        target={target}
        enableZoom={false}
        enablePan={false}
        enableDamping={!reduced}
        minPolarAngle={0.42}
        maxPolarAngle={1.31}
      />
      <Shipping fleet={fleet} step={step} reduced={reduced} channel={route} />
    </>
  )
}

export default function Port(props: Props) {
  const route = useMemo(() => channel(remembers('beacon')), [])
  const trading = useMemory('trading')
  const samuel = useMemory('samuel')
  return (
    <Canvas
      film="port"
      orthographic
      camera={{ position: start, near: 0.1, far: 80 + setback }}
      dpr={[1, 1.5]}
      frameloop="demand"
      resize={{ scroll: false, offsetSize: true }}
    >
      <color attach="background" args={['#11263e']} />
      <fog attach="fog" args={['#10243d', 13 + setback, 24 + setback]} />
      <Sea lab={props.lab} reduced={props.reduced} channel={route} />
      <City channel={route} reduced={props.reduced} trading={trading} />
      <SetPiece from={[1.15, 0, 1.07]} turn={[0, 0.12, 0]} start={0.21} end={1}>
        <Dispatch
          pin={props.office}
          away={props.mail}
          channel={route}
          reduced={props.reduced}
          samuel={samuel}
        />
      </SetPiece>
      <AmbientFrames paused={props.reduced} />
      <Camera {...props} route={route} />
    </Canvas>
  )
}
