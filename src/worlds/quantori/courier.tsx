import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  DoubleSide,
  MathUtils,
  Quaternion,
  SRGBColorSpace,
  Texture,
  Vector3,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from 'three'
import { MUZZLE, type Game } from './defense'
import { stationery } from './fold'
import { ARENA, GUN, timeline, type Phase } from './layout'
import { squeak } from '../../components/quantori/sound'
import { Syringe } from './syringe'

export type Launch = {
  x: number
  y: number
  width: number
  image: HTMLImageElement
}

const { smootherstep: smooth, lerp } = MathUtils
const base = new Vector3(...ARENA).add(new Vector3(...GUN))
const axis = new Vector3(1, 0, 0)
const size = 0.71

export function Courier({
  phase,
  since,
  launch,
  hand,
  hip,
  onDelivered,
  game,
  reduced,
}: {
  phase: Phase
  since: RefObject<number>
  hand: RefObject<Vector3>
  hip: RefObject<Group | null>
  onDelivered: () => void
  launch: Launch
  game: RefObject<Game>
  reduced: boolean
}) {
  const root = useRef<Group>(null)
  const paper = useRef<Mesh>(null)
  const print = useRef<MeshBasicMaterial>(null)
  const tool = useRef<Group>(null)
  const piston = useRef<Group>(null)
  const fluid = useRef<Group>(null)
  const { geo, fold, map, edge, seat, attitude, direction, destination, up } =
    useMemo(() => {
      const map = new Texture(launch.image)
      map.colorSpace = SRGBColorSpace
      map.anisotropy = 4
      map.needsUpdate = true
      return {
        ...stationery(),
        map,
        edge: new Vector3(),
        seat: new Vector3(),
        direction: new Vector3(),
        destination: new Vector3(),
        attitude: new Quaternion(),
        up: new Quaternion(),
      }
    }, [launch.image])
  const previous = useRef(-1)
  useEffect(
    () => () => {
      geo.dispose()
      map.dispose()
    },
    [geo, map],
  )
  useFrame(({ clock, camera }) => {
    const body = root.current
    if (
      phase === 'papers' ||
      !body ||
      !paper.current ||
      !print.current ||
      !tool.current ||
      !fluid.current ||
      !piston.current
    )
      return
    const { hit, leap, done } = timeline.flight
    const t =
      phase === 'flight' ? Math.max(0, clock.elapsedTime - since.current) : done
    if (phase === 'flight') {
      if (previous.current < hit && t >= hit && t < leap && !document.hidden)
        squeak()
      if (previous.current < done && t >= done) onDelivered()
    }
    const form = smooth(t, 0.76, 1.22)
    paper.current.visible = form < 1
    if (form < 1) {
      fold(smooth(t, 0.052, 1))
      print.current.opacity = 1 - smooth(form, 0.4, 1)
      paper.current.scale.x = 1 - 0.47 * form
    }
    previous.current = t
    tool.current.visible = form > 0
    tool.current.scale.set(0.36 + 0.64 * form, form, form)
    const toss = smooth(t, leap + 0.075, done - 0.16)
    const idle =
      reduced || phase === 'play'
        ? 0
        : Math.sin(clock.elapsedTime * 2.35) * smooth(t, leap + 0.35, done)
    if (toss < 1) {
      const reach = smooth(t, 0.52, 1.5)
      const arc = Math.sin(Math.PI * reach)
      const touch = smooth(t, hit - 0.26, hit) - smooth(t, hit + 0.181, leap)
      const wind = smooth(t, 1.4, hit - 0.27)
      const lift = smooth(t, hit + 0.18, leap + 0.16)
      const palm = hand.current
      seat.set(palm.x + 0.154 - 0.044 * wind, palm.y + 0.077, palm.z + 0.023)
      direction.set(1, 0.13 + 0.1 * wind + 0.43 * lift, 0.23).normalize()
      if (touch > 0 && hip.current) {
        const point = hip.current.getWorldPosition(edge)
        destination.subVectors(point, seat).normalize()
        direction.lerp(destination, touch).normalize()
        destination.copy(point).addScaledVector(direction, -MUZZLE * size)
        seat.lerp(destination, touch)
      }
      const rise = Math.sin(Math.PI * toss)
      seat.lerp(base, toss)
      seat.set(seat.x + rise * 0.47, seat.y + rise * 0.34, seat.z - rise * 0.17)
      attitude.setFromUnitVectors(axis, direction).slerp(up, toss)
      body.quaternion
        .copy(camera.quaternion)
        .slerp(attitude, smooth(t, 0.58, 1.39))
      if (reach < 1) {
        // Project the exact paper bounds into the moving camera, then land on the hand.
        camera.updateMatrixWorld()
        const point = body.position.set(launch.x, launch.y, 0).unproject(camera)
        edge.set(launch.x + 2 * launch.width, launch.y, 0).unproject(camera)
        const span = edge.distanceTo(point)
        point.sub(camera.position).multiplyScalar(6).add(camera.position)
        point.lerp(seat, reach)
        point.y += arc * 0.21
        body.scale.setScalar(lerp(span * 6, size, reach) + 0.29 * arc)
      } else {
        body.position.copy(seat)
        body.scale.setScalar(lerp(size, 1, toss))
      }
    } else {
      body.position.copy(base)
      body.rotation.set(0, phase === 'play' ? game.current.aim : 0, 0)
      body.scale.setScalar(1)
    }
    body.position.y += 0.044 * idle
    const firing = game.current.time - game.current.fired
    const stroke =
      phase === 'play' && !reduced && firing >= 0 && firing < 0.11
        ? Math.sin((Math.PI * firing) / 0.11) * 0.083
        : (smooth(t, hit, hit + 0.18) - smooth(t, leap + 0.37, done - 0.17)) *
          0.32
    piston.current.position.x = stroke
    fluid.current.scale.x = 1 - stroke / 0.47
  })
  return (
    <group ref={root} name="syringe">
      <mesh ref={paper} geometry={geo} frustumCulled={false}>
        <meshBasicMaterial
          ref={print}
          map={map}
          side={DoubleSide}
          vertexColors
          toneMapped={false}
          fog={false}
          transparent
          depthWrite={false}
        />
      </mesh>
      <group ref={tool}>
        <Syringe piston={piston} fluid={fluid} />
      </group>
    </group>
  )
}
