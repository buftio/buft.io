import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, MathUtils, type Group } from 'three'
import {
  Miniature,
  StillLife,
  honey,
  ivory,
  jam,
  plum,
} from '../../three/clay/sculpture'
import { Handoff } from '../../components/paths/flight/handoff'
import { useTravel } from '../../components/world-travel'
import { stitchedBall } from './ball'
import { Rug } from '../../carpet/rug'
import type { RugDesign } from '../../carpet/design'
import { BaseShadow } from '../../three/props/base-shadow'
import { Pin, type PathPin } from '../../components/paths/pin'
import { useMemory, useAtMatch } from '../../components/paths/memory'

const roll = 0.625
const radius = 0.142
const night = '#18253c'

export function football() {
  return stitchedBall(1)
}

export function kid(side: number, star: boolean, holding = false) {
  const m = new Miniature()
  const stripe = side > 0 ? '#ffba31' : '#e42f46'
  const skin = side > 0 ? '#ad5b39' : '#f59f6b'
  const hair = side > 0 ? '#331e2a' : '#6a2726'
  const shorts = side > 0 ? '#184e63' : night
  m.disc(shorts, [0, 0.287, 0], 0.138, 0.107, 0.15)
  m.disc(stripe, [0, 0.426, 0], 0.135, 0.202, 0.16)
  m.disc(ivory, [0, 0.406, 0], 0.145, 0.032, 0.152)
  m.disc(ivory, [0, 0.515, 0], 0.131, 0.048, 0.145)
  m.oval(skin, [0, 0.671, 0.012], [0.198, 0.192, 0.19])
  for (const d of [-1, 1]) {
    m.oval(skin, [d * 0.194, 0.649, 0], [0.04, 0.05, 0.038])
    if (holding) {
      m.oval(stripe, [d * 0.168, 0.468, 0.044], [0.074, 0.082, 0.097])
      m.oval(skin, [d * 0.207, 0.445, 0.144], [0.053, 0.057, 0.106])
      m.oval(skin, [d * 0.214, 0.463, 0.237], [0.067, 0.068, 0.064])
    } else {
      m.oval(
        stripe,
        [d * 0.162, 0.466, -0.008],
        [0.069, 0.113, 0.067],
        d * 0.81,
      )
      m.oval(
        skin,
        [d * 0.244, 0.417, d * 0.027],
        [0.048, 0.085, 0.053],
        d * 0.86,
      )
      m.oval(skin, [d * 0.288, 0.38, d * 0.044], [0.055, 0.055, 0.059])
    }
    m.oval(night, [d * 0.072, 0.674, 0.19], [0.019, 0.029, 0.013])
    m.oval(
      '#f57660',
      [d * 0.117, 0.627, 0.153],
      [0.036, 0.016, 0.009],
      0,
      d * 0.58,
    )
  }
  m.oval(hair, [0, 0.775, -0.046], [0.219, 0.149, 0.207])
  if (side > 0) {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI * 0.2
      m.oval(
        hair,
        [Math.sin(a) * 0.16, 0.783 + Math.cos(a) * 0.028, Math.cos(a) * 0.155],
        [0.088, 0.089, 0.093],
      )
    }
    m.oval(hair, [-0.05, 0.87, 0.02], [0.142, 0.093, 0.143])
  } else {
    m.oval(hair, [-0.06, 0.798, 0.103], [0.155, 0.073, 0.11], 0.3)
    m.oval(hair, [0.138, 0.747, 0.067], [0.07, 0.12, 0.088], 0.44)
    m.oval(honey, [0, 0.866, -0.17], [0.079, 0.071, 0.079])
    m.oval(hair, [0, 0.864, -0.274], [0.117, 0.095, 0.143])
    m.oval(hair, [0, 0.793, -0.352], [0.083, 0.125, 0.082], -0.35)
  }
  if (star) {
    m.rim('#ffce49', [0, 0.792, 0], 0.211, 0.024)
    m.oval(ivory, [0, 0.797, 0.211], [0.039, 0.039, 0.015])
  }
  // The outside leg stays planted while the other foot swings from the hip.
  const foot = side * 0.083
  m.oval(ivory, [foot, 0.161, -0.026], [0.056, 0.125, 0.061])
  m.oval(shorts, [foot, 0.241, -0.012], [0.075, 0.062, 0.078])
  m.oval(night, [foot, 0.063, 0], [0.076, 0.064, 0.111])
  return m.finish()
}

export function shoe() {
  const m = new Miniature()
  m.oval('#27354a', [0, -0.052, 0], [0.074, 0.07, 0.075])
  m.oval(ivory, [0, -0.147, 0.002], [0.052, 0.112, 0.06])
  m.disc(jam, [0, -0.105, 0.002], 0.057, 0.027)
  m.oval(plum, [0, -0.228, 0.037], [0.079, 0.061, 0.11])
  return m.finish()
}

type Time = RefObject<number>
const beat = (t: number, center: number, width: number) =>
  Math.max(0, 1 - Math.abs(t - center) / width)

function Player({
  side,
  time,
  star,
  look,
}: {
  side: number
  time: Time
  star: boolean
  look: number
}) {
  const body = useRef<Group>(null)
  const leg = useRef<Group>(null)
  const make = useMemo(() => () => kid(side, star), [side, star])
  useFrame(() => {
    const t = (time.current + (side === 1 ? 0 : 2)) % 4
    const kick = Math.sin(beat(t, 0.56, 0.28) * Math.PI * 0.5)
    const draw = beat(t, 0.23, 0.23)
    const receive = beat(t, 3.4, 0.27)
    const lean = kick * 0.13 - draw * 0.09 - receive * 0.055
    body.current!.rotation.z = side * lean
    body.current!.rotation.x = 0.08 + receive * 0.11
    body.current!.position.y = -0.035 * (draw + receive) + 0.023 * kick
    leg.current!.rotation.x = 0.66 * draw - 0.91 * kick - 0.28 * receive
  })
  return (
    <group
      position={[-side * 0.963, 0, -0.045]}
      rotation={[0, side * 0.973 + look, 0]}
    >
      <BaseShadow width={0.62} depth={0.62} height={0.009} />
      <group ref={body}>
        <StillLife build={make} />
        <group position={[-side * 0.083, 0.288, 0.028]} ref={leg}>
          <StillLife build={shoe} />
        </group>
      </group>
    </group>
  )
}

function satchels() {
  const m = new Miniature()
  for (const side of [-1, 1]) {
    const x = side * 0.93
    const kit = side > 0 ? '#e42f46' : '#ffba31'
    const trim = side > 0 ? '#822944' : '#19526a'
    m.oval(plum, [x, 0.011, -0.01], [0.32, 0.008, 0.198])
    m.block(kit, [x, 0.231, -0.04], [0.425, 0.45, 0.235], 0.079)
    m.rim(honey, [x, 0.39, -0.042], 0.082, 0.014)
    m.stroke(trim, 0.024, [
      [x - 0.09, 0.417, -0.045],
      [x, 0.526, -0.045],
      [x + 0.09, 0.417, -0.045],
    ])
    m.block(trim, [x, 0.14, 0.082], [0.375, 0.226, 0.135], 0.045)
    m.block(ivory, [x, 0.185, 0.15], [0.32, 0.027, 0.015])
    m.block(honey, [x + side * 0.093, 0.161, 0.154], [0.033, 0.069, 0.014])
    for (const d of [-1, 1])
      m.block(ivory, [x + d * 0.11, 0.352, 0.08], [0.036, 0.167, 0.021], 0.009)
    m.disc('#369f99', [x - side * 0.235, 0.179, -0.07], 0.064, 0.293)
    m.disc(ivory, [x - side * 0.235, 0.347, -0.07], 0.046, 0.046)
    m.disc(kit, [x - side * 0.235, 0.383, -0.07], 0.04, 0.039)
    for (let i = 0; i < 4; i++) {
      const u = x + side * (i * 0.155 - 0.47),
        v = (i % 2 ? 0.11 : 0.32) - 0.08 * i
      m.oval('#613744', [u, 0.01, v], [0.059, 0.003, 0.032], 0, -0.36 * side)
      m.oval(
        '#603347',
        [u - side * 0.083, 0.01, v + 0.031],
        [0.026, 0.003, 0.029],
      )
    }
  }
  return m.finish()
}

export function Kickabout({
  design,
  ...props
}: {
  design: RugDesign
  paused: boolean
  link: PathPin
  look?: number
}) {
  const away = useAtMatch()
  return (
    <>
      <group rotation={[0, Math.PI / 2, 0]}>
        <Rug design={design} width={1.42} length={2.7} />
      </group>
      {away ? (
        <group position={[0, 0.02, 0]}>
          <Handoff prop="bags" departure>
            <StillLife build={satchels} />
          </Handoff>
          <Pin link={props.link} position={[0, 0.2, 0.08]} />
        </group>
      ) : (
        <Passing {...props} />
      )}
    </>
  )
}

function Passing({
  paused,
  link,
  look = 0,
}: {
  paused: boolean
  link: PathPin
  look?: number
}) {
  const travel = useTravel()
  const scale = useMemo(() => new Vector3(), [])
  const time = useRef(0.93)
  const ball = useRef<Group>(null)
  const shadow = useRef<Group>(null)
  const scored = useMemory('goal')
  useFrame(({ camera, invalidate }, dt) => {
    const flight = travel.current.pass
    const t = (time.current = paused
      ? 0.84
      : (time.current + Math.min(dt, 0.06)) % 4)
    const u = MathUtils.clamp(((t % 2) - 0.51) / 0.95, 0, 1)
    // Two impacts, losing height and forward speed on the first bounce.
    const p = u < 0.69 ? u / 0.69 : (u - 0.69) / 0.31
    const h = 4 * p * (1 - p) * (u < 0.69 ? 0.397 : 0.08)
    const x = (t < 2 ? 1 : -1) * roll * (2 * (u * (1.21 - u * 0.21)) - 1)
    const ballNode = ball.current!
    if (flight) {
      invalidate()
      const k = flight.time,
        u = k * k * (3 - 2 * k)
      const size =
        flight.size / (camera.zoom * ballNode.parent!.getWorldScale(scale).x)
      ballNode.scale.setScalar(MathUtils.lerp(radius, size, u))
      ballNode.position.set(
        x * (1 - u),
        MathUtils.lerp(radius + h, 0.38, u) + k * (1 - k) * 0.92,
        0.112 - 0.032 * u,
      )
      ballNode.rotation.set(
        0.23 - 4.8 * k,
        0.53,
        (-x / radius) * (1 - u) - 2.7 * k,
      )
      shadow.current!.position.x = x * (1 - u)
      shadow.current!.scale.setScalar((1 - h * 0.5) * (1 - u))
      return
    }
    ballNode.position.set(x, radius + h, 0.112)
    ballNode.rotation.set(0.23, 0.53, -x / radius)
    ballNode.scale.setScalar(radius)
    shadow.current!.position.x = x
    shadow.current!.scale.setScalar(1 - h * 0.5)
  }, -1)
  return (
    <group position={[0, 0.02, 0]}>
      <Player side={1} look={look} star={scored} time={time} />
      <Player side={-1} look={look} star={scored} time={time} />
      <group position={[0, 0, 0.112]} ref={shadow}>
        <BaseShadow width={0.39} depth={0.36} height={0.012} />
      </group>
      <group
        ref={ball}
        position={[0, 0.202, 0.112]}
        rotation={[0.23, 0.53, -0.77]}
        scale={radius}
      >
        <StillLife build={football} />
      </group>
      <Pin link={link} position={[0, 0.38, 0.08]} />
    </group>
  )
}
