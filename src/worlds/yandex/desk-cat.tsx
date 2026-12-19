import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Group, MathUtils, Vector3 } from 'three'
import { Clay, Instanced, type Item } from '../../three/clay/primitives'
import { AmbientFrames } from '../../three/canvas/ambient-frames'
import { ivory, plum } from '../../three/clay/finishes'
import { useTravel } from '../../components/world-travel'
import { catVoice } from './purr'

type Target = RefObject<HTMLButtonElement | null>
const ginger = '#ee863e'
const stripe = '#b54d26'
const coat: Item[] = [
  { color: ginger, position: [0, 0.22, 0], scale: [0.88, 0.52, 0.63] },
  ...[-0.21, -0.045, 0.12].map((x): Item => ({
    color: stripe,
    position: [x, 0.35, 0.169],
    scale: [0.084, 0.235, 0.224],
    rotation: [0, 0, 0.3],
  })),
]
coat.push({
  color: ginger,
  position: [0.318, 0.16, 0.09],
  scale: [0.51, 0.37, 0.43],
})
const legs: Item[] = []
const face: Item[] = [
  { color: ginger, position: [0, 0, 0], scale: [0.59, 0.52, 0.52] },
  { color: plum, position: [0, -0.028, 0.285], scale: [0.064, 0.047, 0.045] },
  {
    color: stripe,
    position: [0, 0.201, 0.124],
    scale: [0.052, 0.105, 0.103],
    rotation: [0.59, 0, 0],
  },
]
const whiskers: Item[] = []
const lids: Item[] = []
const eyes: Item[] = []
const ears: Item[] = [
  { color: ginger, position: [0, 0.085, 0], scale: [0.232, 0.253, 0.22] },
  {
    color: '#ffb996',
    position: [0, 0.093, 0.059],
    scale: [0.118, 0.146, 0.107],
  },
]
for (const s of [-1, 1]) {
  legs.push(
    {
      color: ginger,
      position: [-1.207 + s * 0.136, 1.268, -0.158],
      scale: [0.174, 0.161, 0.429],
      rotation: [0, 0.26, -0.055],
    },
    {
      color: ivory,
      position: [-1.16 + s * 0.145, 1.243, 0],
      scale: [0.19, 0.132, 0.26],
    },
  )
  face.push(
    {
      color: ivory,
      position: [s * 0.054, -0.072, 0.238],
      scale: [0.142, 0.116, 0.079],
    },
    {
      color: stripe,
      position: [s * 0.222, -0.045, 0.14],
      scale: [0.102, 0.033, 0.065],
      rotation: [0, s * 0.62, 0],
    },
  )
  for (const a of [-0.17, 0.14])
    whiskers.push({
      color: '#ffdc9a',
      position: [s * 0.172, -0.068 + a * 0.13, 0.237],
      scale: [0.184, 0.011, 0.013],
      rotation: [0, 0, s * a],
    })
  lids.push({
    color: plum,
    position: [s * 0.118, 0.042, 0.232],
    scale: [0.106, 0.068, 0.113],
    rotation: [0, s * 0.33, Math.PI],
  })
  eyes.push(
    {
      color: plum,
      position: [s * 0.118, 0, 0.231],
      scale: [0.093, 0.117, 0.081],
    },
    { color: ivory, position: [s * 0.118 - 0.012, 0.021, 0.268], scale: 0.026 },
  )
}
const wave = (
  time: number,
  from: number,
  up: number,
  hold: number,
  end: number,
) =>
  MathUtils.smootherstep(time, from, up) *
  (1 - MathUtils.smootherstep(time, hold, end))

function usePet(target: Target, reduced: boolean) {
  const invalidate = useThree((s) => s.invalidate)
  const action = useRef({ start: -Infinity, side: 1, count: 0 })
  useEffect(() => {
    const button = target.current
    if (!button) return
    const voice = catVoice()
    let timer: number | undefined
    const sleep = () => {
      button.removeAttribute('data-awake')
      invalidate()
    }
    const pet = (event: MouseEvent) => {
      const now = performance.now()
      const pose = action.current
      if (now - pose.start < 250) return
      const box = button.getBoundingClientRect()
      pose.side = event.detail
        ? event.clientX < box.left + box.width / 2
          ? -1
          : 1
        : -pose.side
      pose.start = now
      pose.count++
      button.toggleAttribute('data-awake', true)
      window.clearTimeout(timer)
      timer = window.setTimeout(sleep, reduced ? 1800 : 3000)
      invalidate()
      void voice.purr()
    }
    const visibility = () => {
      if (document.hidden) voice.stop()
    }
    button.addEventListener('click', pet)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      button.removeEventListener('click', pet)
      document.removeEventListener('visibilitychange', visibility)
      window.clearTimeout(timer)
      voice.close()
      button.removeAttribute('data-awake')
    }
  }, [target, invalidate, reduced])
  return action
}

export function DeskCat({
  target,
  reduced,
  waiting,
  arriving,
  stamped,
}: {
  target: Target
  reduced: boolean
  waiting: boolean
  arriving: boolean
  stamped: boolean
}) {
  const travel = useTravel()
  const cat = useRef<Group>(null)
  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const tail = useRef<Group>(null)
  const ear = useRef<Group>(null)
  const open = useRef<Group>(null)
  const shut = useRef<Group>(null)
  const paws = useRef<Group>(null)
  const [anchor] = useState(() => new Vector3())
  const action = usePet(target, reduced)
  const approach = useRef(0)
  const thump = useRef(0)
  const turn = useRef(0)
  const alert = useRef(0)
  const reach = useRef(0)
  useFrame(({ camera, size, invalidate, clock }, delta) => {
    const button = target.current
    if (!button) return
    anchor.set(-1.43, 1.47, 1.52).project(camera)
    const zoom = camera.zoom
    const x = Math.round(((1 + anchor.x) * size.width) / 2)
    const y = Math.round(((1 - anchor.y) * size.height) / 2)
    const transform =
      'translate(' + x + 'px, ' + y + 'px) translate(-50%, -50%)'
    if (button.style.transform !== transform) {
      button.style.setProperty('transform', transform)
      button.style.setProperty(
        'width',
        Math.max(56, Math.round(zoom * 1.26)) + 'px',
      )
      button.style.setProperty(
        'height',
        Math.max(44, Math.round(zoom * 1.04)) + 'px',
      )
    }
    const flight = travel.current.flight
    const landing = flight?.prop === 'cat' ? flight.progress : 1
    cat.current!.visible = landing >= 0.91
    if (landing < 1) invalidate()
    cat.current!.position.y =
      0.065 * (1 - MathUtils.smoothstep(landing, 0.91, 0.955)) -
      0.045 * wave(landing, 0.923, 0.949, 0.96, 1)
    const pose = action.current
    const pet = Math.min(4, (performance.now() - pose.start) * 0.001)
    if (!reduced && pet < 3) invalidate()
    approach.current = arriving ? approach.current + Math.min(0.05, delta) : 0
    thump.current =
      stamped && !reduced ? thump.current + Math.min(0.05, delta) : 0
    const startle = wave(thump.current, 0.16, 0.31, 0.46, 1.04)
    const listen = wave(approach.current, 0.36, 0.85, 1.43, 2.45)
    const t = reduced ? 0 : clock.elapsedTime
    const goal = reduced
      ? Number(button.hasAttribute('data-awake'))
      : 1 - MathUtils.smootherstep(pet, 1.48, 2.57)
    const adjust = (value: number, target: number) =>
      reduced
        ? target
        : MathUtils.damp(value, target, 12, Math.min(delta, 0.05))
    const awake = adjust(alert.current, goal)
    alert.current = awake
    const lift = Math.max(awake, 0.58 * listen, startle * 0.72)
    const stretch = adjust(reach.current, pose.count % 2 === 0 ? awake : 0)
    reach.current = stretch
    const sleepy = waiting ? 1 : Math.max(awake, listen)
    const breath =
      sleepy * Math.sin(t * 2.06) * (0.88 + 0.12 * Math.cos(t * 1.03))
    const twitch =
      reduced || !waiting ? 0 : wave(t % 8.4, 1.25, 1.48, 1.56, 1.96)
    turn.current = reduced
      ? awake * pose.side
      : MathUtils.damp(
          turn.current,
          awake * pose.side,
          10,
          Math.min(delta, 0.12),
        )
    body.current!.scale.set(
      1 - 0.026 * breath,
      1 + 0.092 * breath + lift * 0.14,
      1 + 0.016 * breath,
    )
    head.current!.position.set(
      -1.16 + 0.06 * stretch,
      1.45 + 0.012 * breath + lift * 0.215,
      1.48 + stretch * 0.084,
    )
    head.current!.rotation.set(
      -0.18 * lift,
      turn.current * 0.38 + listen * 0.36 + startle * 0.29,
      turn.current * 0.24 + 0.08 * listen,
    )
    ear.current!.rotation.z =
      0.29 + twitch * 0.57 + 0.32 * lift - startle * 0.61
    tail.current!.rotation.z =
      0.43 +
      (reduced
        ? 0
        : 0.19 * Math.sin(t * 2.2) * sleepy + awake * 0.69 * Math.sin(t * 6.3))
    paws.current!.position.z = 1.64 + stretch * 0.15
    const peek = reduced
      ? awake
      : Math.max(
          listen * 0.74,
          startle,
          wave(pet, 0.08, 0.35, 0.72, 1.14),
          stretch * wave(pet, 1.18, 1.36, 1.58, 1.89),
        )
    open.current!.visible = peek > 0.19
    open.current!.scale.y = Math.max(0.01, peek)
    shut.current!.visible = !open.current!.visible
  })
  return (
    <group ref={cat}>
      <AmbientFrames paused={reduced || !waiting} fps={10} />
      <group ref={body} position={[-1.56, 1.16, 1.29]}>
        <Instanced items={coat} shape="sphere" />
      </group>
      <Clay
        shape="sphere"
        color={ginger}
        position={[-1.89, 1.29, 1.59]}
        size={[0.2, 0.29, 0.49]}
        rotation={[-0.45, 0, 0]}
      />
      <group ref={tail} position={[-1.905, 1.27, 1.79]}>
        <Clay
          shape="sphere"
          color={ginger}
          position={[0, -0.134, 0]}
          size={[0.18, 0.39, 0.18]}
        />
        <Clay
          shape="sphere"
          color={ivory}
          position={[0.028, -0.286, 0.014]}
          size={[0.21, 0.15, 0.17]}
          rotation={[0, 0, -0.19]}
        />
      </group>
      <group ref={paws}>
        <Instanced items={legs} shape="sphere" />
      </group>
      <group ref={head}>
        <Instanced items={face} shape="sphere" />
        <Instanced items={whiskers} shape="slab" castShadow={false} />
        <group ref={ear} position={[-0.16, 0.134, 0]}>
          <Instanced items={ears} shape="cone" />
        </group>
        <group position={[0.16, 0.134, 0]} rotation-z={-0.29}>
          <Instanced items={ears} shape="cone" />
        </group>
        <group ref={open} position-y={0.042}>
          <Instanced items={eyes} shape="sphere" castShadow={false} />
        </group>
        <group ref={shut}>
          <Instanced items={lids} shape="smile" castShadow={false} />
        </group>
      </group>
    </group>
  )
}
