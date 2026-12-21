'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { Handoff } from '../../travel/flight/handoff'
import { Practicals } from '../../three/props/practicals'
import { Wakes, reflectSignal } from './wakes'
import { launch } from '../../cameos/boat/hull'
import { Fairway } from './fairway'
import { moored, type Channel } from './channel'
import { passingBoat, sail, tugCount } from './tug-route'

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
const distress = glimmer('#ff4128')

export function fleetState() {
  return {
    lamps: Array.from({ length: tugCount }, () => new THREE.Vector3()),
    time: 0,
    age: 6,
    boat: -1,
    fromBoat: false,
  }
}

type Fleet = RefObject<ReturnType<typeof fleetState>>

export function signal(fleet: Fleet, boat = -1, delay = 0) {
  fleet.current.boat = boat
  fleet.current.fromBoat = boat !== -1
  fleet.current.age = -delay
}

const { smoothstep, damp } = THREE.MathUtils
const glow = (t: number) =>
  smoothstep(t, 0, 0.17) * (1 - smoothstep(t, 0.27, 0.61))

function advance(
  fleet: Fleet,
  dt: number,
  camera: THREE.OrthographicCamera,
  temp: THREE.Vector3,
  reduced: boolean,
) {
  const state = fleet.current
  state.time += dt
  state.age += dt
  if (state.age >= 0 && state.age < 2.34 && state.boat < 0)
    state.boat = passingBoat(camera, state.time, temp, reduced)
}

export function Shipping({
  fleet,
  channel,
  step,
  reduced,
}: {
  fleet: Fleet
  channel: Channel
  step: number
  reduced: boolean
}) {
  const boats = useRef<THREE.InstancedMesh>(null)
  const hull = useMemo(() => launch(), [])
  const foam = useRef<THREE.ShaderMaterial>(null)
  const boat = useMemo(() => new THREE.Object3D(), [])
  const beacon = useRef<THREE.Group>(null)
  const tower = useRef<THREE.Group>(null)
  const reply = useRef<THREE.Group>(null)
  const waiting = useRef<THREE.Group>(null)
  const temp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, invalidate }, delta) => {
    const state = fleet.current
    const dt = reduced ? 0 : Math.min(delta, 0.05)
    advance(fleet, dt, camera as THREE.OrthographicCamera, temp, reduced)
    const t = state.time
    const hulls = boats.current!
    for (let i = 0; i < hulls.count; i++) {
      const angle = sail(boat.position, i, t)
      boat.rotation.set(0, angle, 0.018 * Math.sin(t * 1.9 + i))
      boat.updateMatrix()
      state.lamps[i].set(-0.014, 0.3, 0).applyMatrix4(boat.matrix)
      hulls.setMatrixAt(i, boat.matrix)
    }
    hulls.instanceMatrix.needsUpdate = true

    const age = state.age
    const tracking = age >= 0 && age < 2.34
    if (age < 2.34 && !reduced) invalidate()
    const beam = beacon.current!
    const escort = (!state.fromBoat || !tracking) && channel.age < moored
    const size = escort
      ? channel.age > 0
        ? 0.92
        : 0.67
      : step === 2
        ? 1.35
        : 1
    const distressAge = (channel.time + 0.13) % 5.8
    const warning = reduced
      ? 1
      : 0.28 + 0.66 * (glow(distressAge) + glow(distressAge - 0.75))
    waiting.current!.position.copy(channel.lamp)
    waiting.current!.visible = channel.age < 0.34
    waiting.current!.scale.setScalar(
      warning * (1 - smoothstep(channel.age, 0.0, 0.34)),
    )
    const ease = (a: number, b: number) => (reduced ? b : damp(a, b, 8, dt))
    let pitch = 0
    let length = size
    if (tracking || escort) {
      const lamp = escort ? channel.lamp : state.lamps[state.boat]
      const direction = temp.copy(lamp).sub(light)
      const angle = Math.atan2(-direction.z, direction.x) - beam.rotation.y
      beam.rotation.y += ease(0, Math.atan2(Math.sin(angle), Math.cos(angle)))
      pitch = Math.atan2(direction.y, Math.hypot(direction.x, direction.z))
      length = direction.length() / 5
      reply.current!.position.copy(lamp)
    } else if (!reduced) beam.rotation.y += dt * 0.54
    beam.rotation.z = ease(beam.rotation.z, pitch)
    const width = ease(beam.scale.y, size)
    beam.scale.set(ease(beam.scale.x, length), width, width)
    const beat = age - (state.fromBoat ? 0 : 0.245)
    const first = glow(beat)
    const answer = glow(beat - 0.71) + glow(beat - 1.39)
    const shine = reduced && tracking
    const send = shine ? 1 : state.fromBoat ? answer : first
    const receive = shine ? 1 : state.fromBoat ? first : answer
    if (foam.current)
      reflectSignal(
        foam.current,
        t,
        state.boat,
        escort ? 0 : receive,
        channel.age,
      )
    tower.current!.scale.setScalar(send * (reduced ? 1.12 : 1.58))
    tower.current!.visible = send > 0
    const docking = escort ? smoothstep(channel.progress, 0.36, 0.82) : 0
    reply.current!.scale.setScalar(receive * (1.16 - 0.84 * docking))
    reply.current!.visible = receive > 0
  })
  return (
    <>
      <Handoff prop="beacon" position={light.toArray()} />
      <Wakes ref={foam} />
      <Fairway channel={channel} />
      <instancedMesh
        name="harbor-tugs"
        ref={boats}
        args={[undefined, undefined, tugCount]}
        frustumCulled={false}
      >
        <bufferGeometry {...hull} />
        <meshBasicMaterial vertexColors toneMapped={false} />
      </instancedMesh>

      <group name="harbor-call" ref={tower} position={light}>
        <Practicals lights={amber} />
      </group>
      <group name="freighter-distress" ref={waiting}>
        <Practicals lights={distress} />
      </group>
      <group name="harbor-reply" ref={reply}>
        <Practicals lights={green} />
      </group>
      <group
        name="harbor-beacon"
        ref={beacon}
        position={light}
        rotation-y={-1.97}
      >
        <mesh rotation-z={Math.PI / 2} position-x={2.5}>
          <cylinderGeometry args={[0.14, 0.76, 5, 24, 1, true]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            vertexShader={`
              varying float distanceToTip;
              varying float thickness;
              void main(){
                distanceToTip=uv.y;
                thickness=abs(normalize(normalMatrix * normal).z);
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
              }
            `}
            fragmentShader={`
              varying float distanceToTip;
              varying float thickness;
              void main(){
                float shaft = distanceToTip * (.64 + .36*distanceToTip);
                float haze=shaft*(.26+.33*thickness)*smoothstep(.0,.51,thickness);
                float hot=shaft*pow(thickness,5.);
                gl_FragColor=vec4(1.,.76+.14*hot,.39+.27*hot,haze);
              }
            `}
          />
        </mesh>
      </group>
    </>
  )
}
