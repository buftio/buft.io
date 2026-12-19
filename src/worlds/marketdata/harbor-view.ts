import type { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import {
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type RefObject,
} from 'react'
import * as THREE from 'three'
import { useTravelCamera } from '../../three/travel-camera'
import { useTravel } from '../../travel/world-travel'

import {
  beaconMarker,
  harborZoom,
  home,
  shots,
  target,
  framing as fit,
} from './framing'

const { lerp, damp, euclideanModulo, smootherstep } = THREE.MathUtils
type Aim = {
  step: number
  reset: number
  visit: number
  reduced: boolean
  full: boolean
}
type Orbit = ComponentRef<typeof OrbitControls>

export function useHarborView(
  ref: RefObject<Orbit | null>,
  { step, reset, visit, reduced, full }: Aim,
) {
  useTravelCamera()
  const travel = useTravel()
  const bounds = useRef<DOMRect | null>(null)
  const lamp = useMemo(() => new THREE.Vector3(), [])
  const manual = useRef(false)
  const framing = useRef(Number(full))
  const motion = useRef({
    time: 1,
    size: 1,
    originSize: 1,
    center: new THREE.Vector3(...target),
    origin: new THREE.Spherical().copy(home),
  })
  const get = useThree((s) => s.get)
  const beacon = useRef<ReturnType<typeof beaconMarker> | null>(null)
  useLayoutEffect(() => {
    const controls = ref.current
    if (!controls) return
    manual.current = false
    const shot = shots[step]
    const m = motion.current
    const damping = controls.enableDamping
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = damping
    m.center.copy(controls.target)
    m.originSize = m.size
    m.origin.setFromVector3(
      controls.object.position.clone().sub(controls.target),
    )
    m.origin.theta =
      shot.theta +
      euclideanModulo(m.origin.theta - shot.theta + Math.PI, Math.PI * 2) -
      Math.PI
    m.time = 0
    get().invalidate()
  }, [ref, step, reset, visit, get])
  useFrame(({ camera, size, gl, invalidate }, delta) => {
    if (!ref.current || !(camera instanceof THREE.OrthographicCamera)) return
    const { width, height } = size
    if (!width || !height) return

    const depth = travel.current.focusAmount
    if (!depth) bounds.current = null
    const dt = Math.min(delta, 0.05)

    const m = motion.current
    const controls = ref.current
    if (manual.current) {
      if (Math.abs(m.size - 1) > 0.001) {
        m.size = reduced ? 1 : damp(m.size, 1, 7, dt)
        invalidate()
      }
      if (controls.target.distanceToSquared(shots[0].center) > 0.00001) {
        lamp.copy(controls.target)
        controls.target.lerp(
          shots[0].center,
          reduced ? 1 : 1 - Math.exp(-dt * 6),
        )
        camera.position.add(controls.target).sub(lamp)
        controls.update()
        invalidate()
      }
    } else if (m.time < 1) {
      const shot = shots[step]
      m.time = reduced ? 1 : Math.min(1, m.time + dt / 0.98)
      const k = smootherstep(m.time, 0, 1)
      m.size = lerp(m.originSize, shot.zoom, k)
      controls.target.lerpVectors(m.center, shot.center, k)
      camera.position
        .setFromSphericalCoords(
          home.radius,
          lerp(m.origin.phi, shot.phi, k),
          lerp(m.origin.theta, shot.theta, k),
        )
        .add(controls.target)
      controls.update()
      invalidate()
    }
    const frame = Number(full)
    framing.current =
      reduced || Math.abs(framing.current - frame) < 0.001
        ? frame
        : THREE.MathUtils.damp(framing.current, frame, 10, dt)
    const blend = framing.current
    if (blend !== frame) invalidate()
    const tilt = ref.current.getPolarAngle()
    const { zoom, x, y } = fit(width, height, tilt, blend, m.size)
    const priorZoom = camera.zoom
    camera.zoom = harborZoom(zoom, travel.current.depth)
    if (depth > 0) {
      camera.updateMatrixWorld()
      lamp.set(2.2, 1.68, 0.42).applyMatrix4(camera.matrixWorldInverse)
      const toX = x - zoom * lamp.x
      const toY = y + zoom * lamp.y
      const bloom = travel.current.bloom
      if (bloom) {
        const marker = (beacon.current ??= beaconMarker(
          () => gl.domElement.getBoundingClientRect(),
          travel.current,
        ))
        marker.offsetX = toX
        marker.offsetY = toY
        marker.zoom = zoom
        bloom.track(marker)
      }
      camera.setViewOffset(
        width,
        height,
        lamp.x * camera.zoom + toX * (1 - depth),
        -lamp.y * camera.zoom + toY * (1 - depth),
        width,
        height,
      )
      const rect = (bounds.current ??= gl.domElement.getBoundingClientRect())
      travel.current.aim(
        (rect.left + width / 2 - toX * (1 - depth)) / innerWidth,
        (rect.top + height / 2 - toY * (1 - depth)) / innerHeight,
      )
    } else if (
      !camera.view ||
      camera.view.fullWidth !== width ||
      camera.view.fullHeight !== height ||
      camera.view.offsetX !== x ||
      camera.view.offsetY !== y ||
      priorZoom !== zoom
    )
      camera.setViewOffset(width, height, x, y, width, height)
  }, -0.5)

  return manual
}
