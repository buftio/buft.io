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

function Routes({ step, reduced }: { step: number; reduced: boolean }) {
  const clock = useRef(0)
  const pulse = useRef<THREE.Group>(null)
  const boats = useRef<THREE.InstancedMesh>(null)
  const hull = useMemo(() => launch(), [])
  const boat = useMemo(() => new THREE.Matrix4(), [])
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
      boat
        .makeRotationZ(0.036 * Math.sin(t * 1.9 + i))
        .setPosition(
          ((t * 0.64 + i * 5.7 + 1.6) % 15) - 7.5,
          -0.28,
          i === 0 ? 2.95 : i === 1 ? -2.75 : 3.9,
        )
      fleet.setMatrixAt(i, boat)
    }
    fleet.instanceMatrix.needsUpdate = true
    beacon.current!.rotation.y = t * 0.54 + 0.3
    beacon.current!.scale.setScalar(step === 2 ? 1.35 : 1)
    pulse.current!.scale.setScalar(1 + 0.075 * Math.sin(t * 2.4))
    packets.current.forEach((packet, i) =>
      arcs[i].getPoint((t * 0.28 + i * 0.32 + 0.34) % 1, packet.position),
    )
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
        <mesh rotation-z={Math.PI / 2} position-x={1.9}>
          <coneGeometry args={[0.52, 3.8, 20, 1, true]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            forceSinglePass
            blending={THREE.AdditiveBlending}
            vertexShader={`
              varying float distanceToTip;
              void main(){
                distanceToTip=uv.y;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
              }
            `}
            fragmentShader={`
              varying float distanceToTip;
              void main(){
                gl_FragColor=vec4(1.,.813,.478, distanceToTip*distanceToTip*.44);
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

function Camera({ step, reduced, onReady, reset, full }: Props) {
  const travel = useTravelCamera()
  const bounds = useRef<DOMRect | null>(null)
  const lamp = useMemo(() => new THREE.Vector3(), [])
  const focus = useRef(0)
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null)
  const get = useThree((s) => s.get)
  useEffect(() => {
    const controls = ref.current!
    const damping = controls.enableDamping
    controls.enableDamping = false
    controls.update()
    controls.enableDamping = damping
    controls.object.position.set(...start)
    controls.target.set(...target)
    controls.update()
    get().invalidate()
  }, [get, reset])
  useFrame(({ camera, size, gl }, delta) => {
    if (!ref.current || !(camera instanceof THREE.OrthographicCamera)) return
    const { width, height } = size
    if (!width || !height) return
    const portrait = width / height <= 1.15 || (width <= 720 && height > 500)
    const depth = travel.current.depth
    if (!depth) bounds.current = null
    focus.current = reduced
      ? step
      : THREE.MathUtils.damp(focus.current, step, 5, Math.min(delta, 0.06))
    const tilt = ref.current.getPolarAngle()
    const halfHeight = 4.05 * Math.cos(tilt) + 0.95 * Math.sin(tilt) + 0.38
    const availableWidth = full || portrait ? 0.95 : 0.6
    const availableHeight = full ? 0.92 : portrait ? 0.46 : 0.78
    const zoom =
      Math.min(
        (width * availableWidth) / 8.2,
        (height * availableHeight) / Math.max(6.1, 2 * halfHeight),
      ) *
      (1 + 0.045 * focus.current)
    const x = full || portrait ? 0 : -width * 0.165
    const y = !full && portrait ? height * 0.15 : 0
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
      resize={{ offsetSize: true }}
    >
      <color attach="background" args={['#11263e']} />
      <fog attach="fog" args={['#10243d', 13 + setback, 24 + setback]} />
      <Sea reduced={props.reduced} />
      <City />
      <AmbientFrames paused={props.reduced} />
      <Camera {...props} />
    </Canvas>
  )
}
