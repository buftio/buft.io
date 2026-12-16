'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { Practicals } from '../three/practicals'
import { launch } from './launch'

const light = new THREE.Vector3(2.2, 1.68, 0.42)
const glimmer = (color: string) => [
  {
    position: [0, 0, 0] as [number, number, number],
    color,
    radius: 0.93,
    strength: 2.4,
    bias: 0.26,
  },
  {
    position: [0, 0, 0] as [number, number, number],
    color: '#fffce1',
    radius: 0.21,
    strength: 2.9,
    bias: 0.26,
  },
]
const amber = glimmer('#ffae54')
const green = glimmer('#53ffea')

export function fleetState() {
  return {
    lamps: Array.from({ length: 3 }, () => new THREE.Vector3()),
    time: 0,
    age: 7.25,
    boat: -1,
    fromBoat: false,
  }
}

type Fleet = RefObject<ReturnType<typeof fleetState>>

export function signal(fleet: Fleet, boat = -1) {
  fleet.current.boat = boat
  fleet.current.fromBoat = boat !== -1
  fleet.current.age = 0
}

function passingBoat(
  lamps: THREE.Vector3[],
  camera: THREE.Camera,
  screen: THREE.Vector3,
) {
  let best = -Infinity
  let chosen = 0
  lamps.forEach((lamp, i) => {
    screen.copy(lamp).project(camera)
    // Leave room for the tug to keep moving while the view zooms in.
    const visible = Math.abs(screen.x) < 0.7 && Math.abs(screen.y) < 0.91
    const score = (visible ? 2 : 0) - screen.z
    if (score > best) {
      best = score
      chosen = i
    }
  })
  return chosen
}

const { smoothstep, damp } = THREE.MathUtils
const glow = (t: number) =>
  smoothstep(t, 0, 0.17) * (1 - smoothstep(t, 0.27, 0.61))

function advance(
  fleet: Fleet,
  dt: number,
  camera: THREE.Camera,
  temp: THREE.Vector3,
) {
  const state = fleet.current
  state.time += dt
  state.age += dt
  if (state.age >= 9) signal(fleet)
  if (state.age < 2.34 && state.boat < 0)
    state.boat = passingBoat(state.lamps, camera, temp)
}

export function Shipping({
  fleet,
  step,
  reduced,
}: {
  fleet: Fleet
  step: number
  reduced: boolean
}) {
  const boats = useRef<THREE.InstancedMesh>(null)
  const hull = useMemo(() => launch(), [])
  const boat = useMemo(() => new THREE.Object3D(), [])
  const beacon = useRef<THREE.Group>(null)
  const tower = useRef<THREE.Group>(null)
  const reply = useRef<THREE.Group>(null)
  const temp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }, delta) => {
    const state = fleet.current
    const dt = reduced ? 0 : Math.min(delta, 0.05)
    advance(fleet, dt, camera, temp)
    const t = state.time
    const hulls = boats.current!
    for (let i = 0; i < hulls.count; i++) {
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
      state.lamps[i].set(-0.014, 0.3, 0).applyMatrix4(boat.matrix)
      hulls.setMatrixAt(i, boat.matrix)
    }
    hulls.instanceMatrix.needsUpdate = true

    const age = state.age
    const tracking = age < 2.34
    const beam = beacon.current!
    const size = step === 2 ? 1.35 : 1
    const ease = (a: number, b: number) => (reduced ? b : damp(a, b, 8, dt))
    let pitch = 0
    let length = size
    if (tracking) {
      const lamp = state.lamps[state.boat]
      const direction = temp.copy(lamp).sub(light)
      const angle = Math.atan2(-direction.z, direction.x) - beam.rotation.y
      beam.rotation.y += ease(0, Math.atan2(Math.sin(angle), Math.cos(angle)))
      pitch = Math.atan2(direction.y, Math.hypot(direction.x, direction.z))
      length = direction.length() / 4
      reply.current!.position.copy(lamp)
    } else if (!reduced) beam.rotation.y += dt * 0.54
    beam.rotation.z = ease(beam.rotation.z, pitch)
    const width = ease(beam.scale.y, size)
    beam.scale.set(ease(beam.scale.x, length), width, width)
    const first = glow(age)
    const answer = glow(age - 0.71) + glow(age - 1.39)
    const shine = reduced && tracking
    const send = shine ? 1 : state.fromBoat ? answer : first
    const receive = shine ? 1 : state.fromBoat ? first : answer
    tower.current!.scale.setScalar(send * 1.58)
    tower.current!.visible = send > 0
    reply.current!.scale.setScalar(receive)
    reply.current!.visible = receive > 0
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

      <group ref={tower} position={light}>
        <Practicals lights={amber} />
      </group>
      <group ref={reply}>
        <Practicals lights={green} />
      </group>
      <group ref={beacon} position={light} rotation-y={-0.21}>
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
    </>
  )
}
