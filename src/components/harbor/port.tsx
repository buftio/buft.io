'use client'
import { useFirstFrame } from '../three/first-frame'

import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'
import { launchBoat } from '../three/skiff'
import { launch } from './launch'
import { City } from './city'
import { Sea } from './sea'
import { useTravelCamera } from '../three/travel-camera'
import { AmbientFrames } from '../three/ambient-frames'

type Props = {
  step: number
  onSelect: (step: number) => void
  onHover: (step: number | null) => void
  onTurn: (turned: boolean) => void
  reduced: boolean
  onReady: () => void
  reset: number
  full: boolean
}
const destinations: [number, number, number][] = [
  [-1.32, -0.31, 1.94],
  [-1.14, -0.31, -0.6],
  [2.2, -0.31, 0.42],
]
const target: [number, number, number] = [0, 0.59, 0]
const view = new THREE.Vector3(5, 6, 10).sub(new THREE.Vector3(...target))
const setback = 40
const start = view
  .setLength(view.length() + setback)
  .add(new THREE.Vector3(...target))
  .toArray()
const home = new THREE.Spherical().setFromVector3(
  new THREE.Vector3(...start).sub(new THREE.Vector3(...target)),
)

function Routes({ step, reduced }: { step: number; reduced: boolean }) {
  const clock = useRef(0)
  const pulse = useRef<THREE.Group>(null)
  const boats = useRef<THREE.InstancedMesh>(null)
  const hull = useMemo(() => launch(), [])
  const boat = useMemo(() => new THREE.Object3D(), [])
  const beacon = useRef<THREE.Group>(null)
  const arcs = useMemo(
    () =>
      destinations.slice(1).map((to, i) => {
        const a = new THREE.Vector3(...destinations[i]).setY(
          i === 0 ? 0.65 : 2.26,
        )
        const b = new THREE.Vector3(...to).setY(i === 0 ? 2.26 : 1.68)
        const c = a.clone().lerp(b, 0.5).setY(3.7)
        return new THREE.QuadraticBezierCurve3(a, c, b)
      }),
    [],
  )
  const packets = useRef<THREE.Mesh[]>([])
  useFrame((_, delta) => {
    if (!reduced) clock.current += Math.min(delta, 0.05)
    const t = clock.current
    const fleet = boats.current!
    for (let i = 0; i < fleet.count; i++) {
      const a = (i === 0 ? 1.95 : i === 1 ? -1.67 : 0.57) - t * 0.14
      const x = Math.cos(a)
      const z = Math.sin(a)
      boat.position.set(5.45 * x, -0.28, 3.38 * z)
      boat.rotation.set(
        0,
        Math.atan2(3.38 * x, 5.45 * z),
        0.018 * Math.sin(t * 1.9 + i),
      )
      boat.updateMatrix()
      fleet.setMatrixAt(i, boat.matrix)
    }
    fleet.instanceMatrix.needsUpdate = true
    beacon.current!.rotation.y = t * 0.54 - 0.21
    const beam = step === 2 ? 1.35 : 1
    beacon.current!.scale.setScalar(
      reduced
        ? beam
        : THREE.MathUtils.damp(
            beacon.current!.scale.x,
            beam,
            4,
            Math.min(delta, 0.05),
          ),
    )
    pulse.current!.scale.setScalar(1 + 0.075 * Math.sin(t * 2.4))
    packets.current.forEach((packet, i) => {
      const p = (t * 0.28 + i * 0.32 + 0.34) % 1
      arcs[i].getPoint(p, packet.position)
      packet.scale.setScalar(
        THREE.MathUtils.smoothstep(Math.min(p, 1 - p), 0, 0.09),
      )
    })
  })
  return (
    <>
      <instancedMesh
        ref={boats}
        args={[undefined, undefined, 3]}
        frustumCulled={false}
      >
        <bufferGeometry {...hull} />
        <meshBasicMaterial vertexColors toneMapped={false} />
      </instancedMesh>
      <group ref={pulse} position={destinations[step]}>
        {[1, 1.18].map((r) => (
          <mesh key={r} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r, r + 0.028, 80]} />
            <meshBasicMaterial
              color="#76ffdb"
              transparent
              opacity={0.7}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
      <group ref={beacon} position={[2.2, 1.68, 0.42]}>
        <mesh rotation-z={Math.PI / 2} position-x={2.5}>
          <cylinderGeometry args={[0.14, 0.76, 5, 24, 1, true]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            forceSinglePass
            blending={THREE.AdditiveBlending}
            vertexShader={`
              varying float distanceToTip;
              varying float thickness;
              void main(){
                distanceToTip=uv.y;
                thickness=abs((normalMatrix * normal).z);
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
              }
            `}
            fragmentShader={`
              varying float distanceToTip;
              varying float thickness;
              void main(){
                float shaft = distanceToTip * distanceToTip;
                gl_FragColor=vec4(1.,.745,.329,shaft*(.29 + .23*thickness)*smoothstep(.0,.4,thickness));
              }
            `}
          />
        </mesh>
      </group>
      {arcs.map((arc, i) => (
        <group key={i}>
          <mesh>
            <tubeGeometry args={[arc, 36, 0.016, 5, false]} />
            <meshBasicMaterial
              color="#7ef9eb"
              transparent
              opacity={step >= i + 1 ? 0.94 : 0.34}
              toneMapped={false}
            />
          </mesh>
          <mesh
            ref={(el) => {
              if (el) packets.current[i] = el
            }}
          >
            <icosahedronGeometry args={[0.078, 1]} />
            <meshBasicMaterial color="#fffac5" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  )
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
  step,
  reduced,
  onReady,
  reset,
  full,
  onSelect,
  onHover,
  onTurn,
}: Props) {
  const travel = useTravelCamera()
  const bounds = useRef<DOMRect | null>(null)
  const lamp = useMemo(() => new THREE.Vector3(), [])
  const focus = useRef(0)
  const framing = useRef(Number(full))
  const returning = useRef<{ from: THREE.Spherical; time: number } | null>(null)
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null)
  const get = useThree((s) => s.get)
  useEffect(() => {
    const { gl, camera } = get()
    const canvas = gl.domElement
    canvas.tabIndex = 0
    canvas.setAttribute(
      'aria-label',
      'Drag or use the arrow keys to orbit the harbor. Select a landmark to explore a project stage.',
    )
    const key = (event: KeyboardEvent) => {
      const controls = ref.current
      if (!controls || event.altKey || event.ctrlKey || event.metaKey) return
      const dx =
        Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')
      const dy =
        Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')
      if (!dx && !dy) return
      event.preventDefault()
      event.stopPropagation()
      returning.current = null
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
    const district = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.set(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      )
      ray.setFromCamera(pointer, camera)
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
    const leave = () => onHover(null)
    const down = (e: PointerEvent) => {
      start = e.isPrimary && e.button === 0 ? e : null
    }
    const moved = (e: PointerEvent) =>
      start &&
      Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 6
    const move = (e: PointerEvent) => {
      if (moved(e)) {
        onTurn(true)
        start = null
        leave()
      } else if (!e.buttons && e.pointerType !== 'touch') onHover(district(e))
    }
    const up = (e: PointerEvent) => {
      if (start?.pointerId === e.pointerId && !moved(e)) {
        const step = district(e)
        if (step !== null) onSelect(step)
      }
      start = null
    }
    const cancel = () => {
      start = null
      leave()
    }
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('keydown', key)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', cancel)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('keydown', key)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', cancel)
    }
  }, [get, onHover, onSelect, onTurn])
  useEffect(() => {
    const controls = ref.current!
    const from = new THREE.Spherical().setFromVector3(
      controls.object.position.clone().sub(controls.target),
    )
    from.theta =
      home.theta +
      THREE.MathUtils.euclideanModulo(
        from.theta - home.theta + Math.PI,
        2 * Math.PI,
      ) -
      Math.PI
    const damping = controls.enableDamping
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = damping
    controls.target.set(...target)
    if (reset && damping) returning.current = { from, time: 0 }
    else controls.object.position.set(...start)
    controls.update()
    get().invalidate()
  }, [get, reset])
  useFrame(({ camera, size, gl, invalidate }, delta) => {
    if (!ref.current || !(camera instanceof THREE.OrthographicCamera)) return
    const { width, height } = size
    if (!width || !height) return
    const portrait = width / height <= 1.15 || (width <= 720 && height > 500)
    const depth = travel.current.depth
    if (!depth) bounds.current = null
    const dt = Math.min(delta, 0.05)
    const move = returning.current
    if (move) {
      move.time += dt
      const k = reduced ? 1 : THREE.MathUtils.smoothstep(move.time, 0, 0.45)
      camera.position
        .setFromSphericalCoords(
          home.radius,
          THREE.MathUtils.lerp(move.from.phi, home.phi, k),
          THREE.MathUtils.lerp(move.from.theta, home.theta, k),
        )
        .add(ref.current.target)
      ref.current.update()
      if (k === 1) returning.current = null
    }
    focus.current =
      reduced || Math.abs(focus.current - step) < 0.001
        ? step
        : THREE.MathUtils.damp(focus.current, step, 5, dt)
    const frame = Number(full)
    framing.current =
      reduced || Math.abs(framing.current - frame) < 0.001
        ? frame
        : THREE.MathUtils.damp(framing.current, frame, 10, dt)
    const blend = framing.current
    if (returning.current || blend !== frame || focus.current !== step)
      invalidate()
    const tilt = ref.current.getPolarAngle()
    const halfHeight = 4.05 * Math.cos(tilt) + 0.95 * Math.sin(tilt) + 0.38
    const availableWidth = portrait
      ? 0.95
      : THREE.MathUtils.lerp(0.6, 0.95, blend)
    const availableHeight = THREE.MathUtils.lerp(
      portrait ? 0.46 : 0.78,
      0.92,
      blend,
    )
    const zoom =
      Math.min(
        (width * availableWidth) / 8.2,
        (height * availableHeight) / Math.max(6.1, 2 * halfHeight),
      ) *
      (1 + 0.045 * focus.current)
    const x = portrait ? 0 : -width * 0.165 * (1 - blend)
    const y = portrait ? height * 0.15 * (1 - blend) : 0
    const priorZoom = camera.zoom
    camera.zoom = zoom * (1 + 5 * depth * depth)
    if (depth > 0) {
      camera.updateMatrixWorld()
      lamp.set(2.2, 1.68, 0.42).applyMatrix4(camera.matrixWorldInverse)
      const toX = x - zoom * lamp.x
      const toY = y + zoom * lamp.y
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
  })
  useEffect(launchBoat, [])
  useFirstFrame(onReady)
  return (
    <>
      <OrbitControls
        ref={ref}
        target={target}
        onStart={() => {
          returning.current = null
        }}
        enableZoom={false}
        enablePan={false}
        enableDamping={!reduced}
        minPolarAngle={0.42}
        maxPolarAngle={1.31}
      />
      <Routes step={step} reduced={reduced} />
    </>
  )
}

export default function Port(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: start, near: 0.1, far: 80 + setback }}
      dpr={[1, 1.5]}
      frameloop="demand"
      resize={{ scroll: false, offsetSize: true }}
    >
      <color attach="background" args={['#11263e']} />
      <fog attach="fog" args={['#10243d', 13 + setback, 24 + setback]} />
      <Sea reduced={props.reduced} />
      <City step={props.step} reduced={props.reduced} />
      <AmbientFrames paused={props.reduced} />
      <Camera {...props} />
    </Canvas>
  )
}
