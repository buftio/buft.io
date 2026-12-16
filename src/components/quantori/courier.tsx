import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  BufferGeometry,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  MathUtils,
  MeshBasicMaterial,
  Quaternion,
  SRGBColorSpace,
  Texture,
  Vector3,
  type Group,
} from 'three'
import { type Game } from './defense'
import { stationery } from './fold'
import { ARENA, GUN, type Phase } from './layout'

export type Launch = {
  x: number
  y: number
  width: number
  image: HTMLImageElement
}

const { smootherstep: smooth, lerp } = MathUtils
const base = new Vector3(...ARENA).add(new Vector3(...GUN))

export function Courier({
  phase,
  since,
  launch,
  hand,
  game,
  reduced,
}: {
  phase: Phase
  since: RefObject<number>
  hand: RefObject<Vector3>
  launch: Launch
  game: RefObject<Game>
  reduced: boolean
}) {
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const { geo, fold, map, edge, seat, attitude, orient } = useMemo(() => {
    const map = new Texture(launch.image)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    map.needsUpdate = true
    return {
      ...stationery(),
      map,
      edge: new Vector3(),
      seat: new Vector3(),
      attitude: new Quaternion(),
      orient: new Euler(),
    }
  }, [launch])
  const previous = useRef(0)
  const turn = useRef(0)
  useEffect(
    () => () => {
      geo.dispose()
      map.dispose()
    },
    [geo, map],
  )
  useFrame(({ clock, camera }, delta) => {
    const plane = root.current
    const pivot = body.current
    if (!plane || !pivot) return
    const t =
      phase === 'flight' ? Math.max(0, clock.elapsedTime - since.current) : 4
    const crease = Math.min(1, t / 1.12)
    if (crease !== previous.current) fold(crease)
    previous.current = crease
    const fly = smooth(t, 0.7, 1.74)
    const toss = smooth(t, 2.26, 3.16)
    const drift = Math.sin(Math.PI * toss)
    const arc = Math.sin(Math.PI * fly)
    const idle = reduced
      ? 0
      : Math.sin(clock.elapsedTime * 2.35) * smooth(t, 2.65, 3.17)
    const heading = phase === 'play' ? game.current.aim : 0
    const gap = heading - turn.current
    const shortest = Math.atan2(Math.sin(gap), Math.cos(gap))
    turn.current += reduced ? shortest : shortest * Math.min(1, delta * 20)
    const bank = MathUtils.clamp(shortest, -0.48, 0.48)
    pivot.rotation.y = turn.current
    const tilt = smooth(t, 0.69, 1.47)
    attitude.setFromEuler(
      orient.set(
        -Math.PI / 2 + 0.31 * arc + bank + 0.32 * (1 - toss) - 0.42 * drift,
        0.08 * arc + 0.2 * drift,
        -0.13 * arc + 0.03 * idle + 0.13 * drift,
      ),
    )
    if (toss < 1) {
      const at = hand.current
      seat.set(at.x + 0.257, at.y + 0.033, at.z + 0.04)
      seat.lerp(base, toss)
      seat.set(
        seat.x + drift * 0.86,
        seat.y + drift * 0.29,
        seat.z - drift * 0.22,
      )
      plane.quaternion.copy(camera.quaternion).slerp(attitude, tilt)
      if (fly < 1) {
        camera.updateMatrixWorld()
        // Project the exact paper bounds into the moving camera, then land on the hand.
        const point = plane.position
          .set(launch.x, launch.y, 0)
          .unproject(camera)
        edge.set(launch.x + 2 * launch.width, launch.y, 0).unproject(camera)
        const span = edge.distanceTo(point)
        point.sub(camera.position).multiplyScalar(6).add(camera.position)
        point.lerp(seat, fly)
        point.y += arc * 0.19
        point.x += arc * 0.115
        plane.scale.setScalar(lerp(span * 6, 0.91, fly) + 0.23 * arc)
      } else {
        plane.position.copy(seat)
        plane.scale.setScalar(lerp(0.91, 1.52, toss))
      }
    } else {
      plane.position.copy(base)
      plane.scale.setScalar(1.52)
      plane.quaternion.copy(attitude)
    }
    plane.position.sub(base)
    plane.position.y += 0.045 * idle
    if (phase === 'play') {
      const kick = game.current.time - game.current.fired
      if (kick < 0.15)
        plane.position.y += 0.072 * Math.sin((kick / 0.15) * Math.PI)
    }
  })
  return (
    <group ref={body} position={base}>
      <group ref={root} name="field-note">
        <mesh
          geometry={geo}
          frustumCulled={false}
          castShadow={phase !== 'flight'}
        >
          <meshBasicMaterial
            map={map}
            side={DoubleSide}
            vertexColors
            toneMapped={false}
            fog={false}
          />
        </mesh>
      </group>
    </group>
  )
}

// Each little folded note uses the same mesh. The burst needs no new buffers.
const wing = new BufferGeometry()
wing.setAttribute(
  'position',
  new Float32BufferAttribute(
    [
      -0.126, 0.04, -0.098, 0.153, 0.008, 0, -0.124, 0.018, 0, -0.126, 0.04,
      0.098, -0.124, 0.018, 0, 0.153, 0.008, 0, -0.124, 0.018, 0, 0.153, 0.008,
      0, -0.1, -0.046, 0,
    ],
    3,
  ),
)
wing.setAttribute(
  'color',
  new Float32BufferAttribute(
    [
      1, 0.73, 0.27, 1, 1, 1, 1, 0.81, 0.41, 1, 0.88, 0.52, 1, 0.67, 0.22, 1, 1,
      1, 0.81, 0.22, 0.12, 1, 0.69, 0.29, 0.84, 0.2, 0.09,
    ],
    3,
  ),
)
const vellum = new MeshBasicMaterial({
  vertexColors: true,
  side: DoubleSide,
  toneMapped: false,
  fog: false,
})
export function Letter() {
  return <mesh geometry={wing} material={vellum} castShadow dispose={null} />
}
