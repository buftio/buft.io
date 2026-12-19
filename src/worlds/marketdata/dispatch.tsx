import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useTravel } from '../../components/world-travel'
import { Pin, type PathPin } from '../../components/paths/pin'
import { Handoff } from '../../components/paths/flight/handoff'
import { envelope, mail } from './mail'
import { swatch } from '../../components/paths/weave'
import {
  initialDesign,
  colorsFor,
  COLS,
  ROWS,
} from '../../components/marketdata/design'
import { brass, ivory, plum } from '../../three/clay/finishes'
import { Practicals } from '../../three/props/practicals'
import { clay, light, type Clay } from '../../three/clay/painted'
import { moored, unloaded, type Channel } from './channel'

const iron = '#28304b'
const teak = '#bd693d'
const blue = '#397985'
const ginger = '#ff9038'
const stripe = '#a94624'
const bulb = light('#fff7c6', {
  color: '#ffac3a',
  radius: 0.59,
  strength: 0.69,
  bias: 0.124,
})
const sill = 0.51
const facing = 0.12

function deskLamp({ drum, box, oval, place }: Clay) {
  const enamel = '#ffbd26'
  drum(0.846, sill + 0.03, 0.16, 0.186, 0.203, 0.068, plum)
  drum(0.846, sill + 0.068, 0.16, 0.154, 0.179, 0.052, enamel)
  for (const s of [-1, 1]) {
    box(
      0.923 + s * 0.028,
      sill + 0.272,
      0.16,
      0.035,
      0.414,
      0.04,
      brass,
      -0.389,
    )
    box(0.83, sill + 0.547 + s * 0.024, 0.16, 0.388, 0.031, 0.04, enamel, -0.5)
  }
  for (const [x, y] of [
    [0.846, 0.099],
    [0.997, 0.454],
    [0.663, 0.64],
  ]) {
    oval(x, sill + y, 0.16, 0.093, 0.093, 0.09, plum)
    oval(x, sill + y, 0.204, 0.043, 0.043, 0.024, enamel)
  }
  place(new THREE.SphereGeometry(0.218, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2))(
    0.532,
    sill + 0.483,
    0.238,
    1,
    1,
    1,
    enamel,
    -0.56,
    0,
    -0.36,
  )
  oval(
    0.532,
    sill + 0.483,
    0.238,
    0.43,
    0.056,
    0.43,
    light('#ffde6f'),
    -0.56,
    0,
    -0.36,
  )
  oval(0.505, sill + 0.446, 0.25, 0.174, 0.145, 0.178, bulb)
}

function runner({ box, window }: Clay) {
  const rug = swatch() ?? initialDesign
  const dyes = colorsFor(rug).map((c) => light(c))
  const x = 0.433
  const cell = 0.054
  box(x, sill + 0.005, 0.393, 0.564, 0.013, 0.361, ivory)
  box(x, 0.254, 0.565, 0.562, 0.526, 0.019, ivory)
  box(x, 0.269, 0.577, 0.536, 0.481, 0.009, dyes[1])
  for (let row = 0; row < ROWS; row++)
    for (let col = 0; col < COLS; col++) {
      const u = x + (col - (COLS - 1) / 2) * cell
      const color = dyes[rug.pixels[row * COLS + col]]
      if (row < 5)
        window(
          u,
          sill + 0.013,
          0.326 + row * cell,
          cell,
          cell,
          1,
          color,
          0,
          0,
          -Math.PI / 2,
        )
      else window(u, 0.45 - (row - 5) * cell, 0.583, cell, cell, 1, color)
    }
  for (let i = -6; i <= 6; i++)
    box(x + i * 0.04, -0.034, 0.57, 0.013, 0.054, 0.016, ivory)
}

function office(model: Clay) {
  const { soft, box, oval, drum, slab, tire } = model
  slab(0, -0.13, -0.205, 2.756, 0.342, 1.687, iron)
  for (let i = 0; i < 9; i++)
    box(0, 0.043, -0.928 + i * 0.181, 2.727, 0.054, 0.169, '#a76946')
  for (const side of [-1, 1]) {
    drum(side * 1.274, -0.149, 0.562, 0.068, 0.087, 0.61, iron)
    drum(side * 1.274, 0.159, 0.562, 0.082, 0.082, 0.036, brass)
    tire(side * 0.98, -0.108, 0.652, 0.32, 0.32, 0.31, iron)
    box(side * 1.195, 0.84, -0.426, 0.104, 1.512, 1.008, blue)
    box(side * 1.17, 1.01, 0.082, 0.106, 1.095, 0.109, teak)
    box(side * 1.17, 1.01, 0.144, 0.031, 1.047, 0.011, brass)
    box(side * 1.248, 0.91, -0.421, 0.032, 0.698, 0.769, iron)
    box(side * 1.26, 0.91, -0.421, 0.032, 0.596, 0.672, light('#eea453'))
    for (const post of [-0.117, 0.117])
      box(side * 1.277, 0.91, -0.421 + post, 0.026, 0.625, 0.029, teak)
    box(side * 1.28, 1.064, -0.421, 0.024, 0.034, 0.695, teak)
    slab(side * 1.297, 0.574, -0.421, 0.112, 0.065, 0.774, brass)
    oval(
      side * 1.273,
      0.221,
      0.562,
      0.077,
      0.089,
      0.077,
      light('#ffdc91', { color: '#ff9644', radius: 0.52, strength: 0.92 }),
    )
    box(side * 1.212, 0.203, 0.557, 0.026, 0.214, 0.04, iron)
  }
  slab(0, 0.262, -0.375, 2.484, 0.379, 1.028, blue)
  for (const y of [0.182, 0.321])
    box(0, y, 0.149, 2.427, 0.024, 0.04, '#6e9c94')
  box(0, 0.87, -0.898, 2.387, 1.412, 0.133, teak)
  box(0, 0.99, -0.823, 2.21, 0.991, 0.021, light('#ac522a'))
  for (const x of [-0.66, 0, 0.66]) {
    box(x, 1.04, -0.795, 0.589, 0.903, 0.048, plum)
    box(x, 1.04, -0.765, 0.546, 0.831, 0.023, light('#ffc36c'))
    box(x, 0.837, -0.745, 0.547, 0.028, 0.025, teak)
  }
  box(0, 0.393, 0.248, 2.51, 0.127, 0.473, teak)
  soft(0, sill - 0.051, 0.082, 2.616, 0.102, 0.949, '#edac64')
  box(0, sill - 0.051, 0.55, 2.49, 0.025, 0.02, '#ffcb77')
  slab(0, 1.583, -0.418, 2.623, 0.145, 1.252, iron)
  slab(0, 1.68, -0.439, 2.691, 0.113, 1.296, '#387e91', 0, 0, 0.088)
  for (let i = -5; i <= 5; i++)
    slab(i * 0.232, 1.742, -0.439, 0.027, 0.023, 1.244, '#6c99a5', 0, 0, 0.088)
  box(0, 1.537, 0.21, 2.514, 0.036, 0.044, '#ffc072')
  box(0, 1.487, 0.166, 2.25, 0.037, 0.044, light('#ffb760'))
  drum(0.887, 1.907, -0.721, 0.094, 0.121, 0.341, teak)
  drum(0.887, 2.071, -0.721, 0.146, 0.146, 0.073, iron)
  for (const k of [-1, 0, 1]) {
    slab(
      0.324,
      sill + 0.025 + 0.032 * (k + 1),
      0.238,
      0.379,
      0.037,
      0.269,
      k === 0 ? '#c7593b' : ivory,
      0,
      0.18 * k,
    )
  }
  for (const x of [-0.164, -0.022, 0.103]) {
    soft(x, 0.72, -0.368, 0.105, 0.455, 0.24, x < 0 ? '#3f7877' : '#bd4934')
    box(x, 0.751, -0.246, 0.062, 0.071, 0.013, ivory)
  }
  const ring = 1.106
  tire(ring, 0.466, 0.596, 0.422, 0.422, 0.43, '#ed522e')
  for (const s of [-1, 1]) {
    oval(ring + s * 0.158, 0.466, 0.601, 0.127, 0.088, 0.122, ivory)
    oval(ring, 0.466 + s * 0.158, 0.601, 0.088, 0.127, 0.122, ivory)
  }
  runner(model)
  deskLamp(model)
}

function dispatcher(model: Clay) {
  const { soft, box, oval, drum } = model
  const cap = '#184e59'
  const skin = '#f7d7c4'
  const x = -0.793
  oval(x, 0.781, -0.244, 0.619, 0.702, 0.466, '#218386')
  soft(x, 0.768, 0.006, 0.135, 0.37, 0.07, '#bd9050')
  for (const side of [-1, 1]) {
    soft(
      x + side * 0.142,
      0.835,
      -0.026,
      0.084,
      0.33,
      0.102,
      '#46aba0',
      side * -0.48,
    )
    oval(x + side * 0.256, 1.169, -0.228, 0.126, 0.152, 0.091, skin)
  }
  oval(x, 1.168, -0.235, 0.514, 0.521, 0.512, skin)
  oval(x, 1.317, -0.264, 0.545, 0.35, 0.527, '#d9c27a')
  drum(x, 1.438, -0.249, 0.271, 0.28, 0.137, cap)
  oval(x, 1.505, -0.249, 0.588, 0.138, 0.56, cap)
  oval(x, 1.37, -0.082, 0.552, 0.075, 0.452, '#236970')
  oval(x, 1.457, 0.017, 0.084, 0.084, 0.035, brass)
  box(x, 1.193, 0.012, 0.131, 0.033, 0.055, iron)
  for (const s of [-1, 1]) {
    soft(x + 0.105 * s, 1.193, 0.017, 0.19, 0.147, 0.042, iron)
    soft(x + 0.105 * s, 1.193, 0.039, 0.133, 0.094, 0.025, skin)
    oval(x + 0.09 * s, 1.197, 0.061, 0.045, 0.069, 0.022, plum)
  }
}

function cat(model: Clay) {
  const { oval } = model
  oval(-0.534, 0.733, 0.253, 0.816, 0.466, 0.551, ginger)
  oval(-0.236, 0.733, 0.384, 0.5, 0.392, 0.372, ginger)
  for (const k of [-1, 0, 1])
    oval(-0.557 + k * 0.133, 0.841, 0.418, 0.074, 0.212, 0.171, stripe, 0.28)
  for (const s of [-1, 1]) {
    oval(-0.167 + 0.143 * s, 0.583, 0.403, 0.186, 0.166, 0.371, ginger)
    oval(-0.167 + 0.143 * s, 0.583, 0.586, 0.175, 0.142, 0.222, ivory)
  }
}

function face() {
  const model = clay()
  const { oval, place, box } = model
  oval(0, 0, 0, 0.623, 0.558, 0.51, ginger)
  const ear = place(new THREE.ConeGeometry(1, 1, 8))
  for (const s of [-1, 1]) {
    ear(s * 0.188, 0.219, -0.032, 0.137, 0.297, 0.131, ginger, -0.262 * s)
    ear(
      s * 0.188,
      0.23,
      0.024,
      0.077,
      0.197,
      0.089,
      light('#ffb398'),
      -0.262 * s,
    )
    oval(0.064 * s, -0.081, 0.237, 0.161, 0.13, 0.08, ivory)
    oval(0.244 * s, -0.045, 0.127, 0.086, 0.031, 0.058, stripe, 0, s * 0.58)
    for (const line of [-1, 1])
      box(
        s * 0.205,
        -0.077 + line * 0.027,
        0.244,
        0.177,
        0.011,
        0.014,
        ivory,
        s * line * 0.14,
      )
  }
  for (const k of [-1, 0, 1])
    oval(
      k * 0.062,
      0.197,
      0.158,
      0.039,
      0.114,
      0.098,
      stripe,
      k * 0.19,
      0,
      0.54,
    )
  oval(0, -0.038, 0.282, 0.068, 0.051, 0.034, plum)
  return model.finish()
}

function dispatch(away: boolean, hired: boolean) {
  const desk = clay()
  office(desk)
  if (away) {
    mail(desk, hired)
    const paper = clay()
    envelope(paper, hired)
    return { room: desk.finish(), lights: desk.lights, letter: paper.finish() }
  }
  const coat = clay()
  cat(coat)
  const eyes = clay()
  const tail = clay()
  for (const s of [-1, 1]) {
    eyes.oval(0.124 * s, 0, 0.236, 0.09, 0.109, 0.058, '#291629')
    eyes.oval(0.124 * s - 0.012, 0.019, 0.268, 0.024, 0.024, 0.013, ivory)
  }
  tail.oval(0, -0.189, 0, 0.158, 0.474, 0.152, ginger)
  tail.oval(0, -0.273, 0, 0.163, 0.093, 0.152, stripe)
  tail.oval(0.042, -0.398, 0, 0.173, 0.155, 0.148, ivory, -0.42)
  return {
    room: desk.finish(),
    lights: desk.lights,
    coat: coat.finish(),
    head: face(),
    eyes: eyes.finish(),
    tail: tail.finish(),
  }
}

const { smoothstep } = THREE.MathUtils
function flash(t: number) {
  return smoothstep(t, 0, 0.13) - smoothstep(t, 0.24, 0.55)
}
const lamps = [
  {
    position: [0, 0, 0] as [number, number, number],
    color: '#ffbd4c',
    radius: 1.06,
    strength: 1.32,
    bias: 0.25,
  },
]

export function Dispatch({
  pin,
  channel,
  reduced,
  samuel,
  away,
}: {
  away: boolean
  pin: PathPin
  channel: Channel
  reduced: boolean
  samuel: boolean
}) {
  const travel = useTravel()
  const asleep = useRef<THREE.Group>(null)
  const { room, lights, head, eyes, tail, coat, letter } = useMemo(
    () => dispatch(away, samuel),
    [away, samuel],
  )
  const keeper = useMemo(() => {
    if (!samuel) return null
    const model = clay()
    dispatcher(model)
    return model.finish()
  }, [samuel])
  const catHead = useRef<THREE.Group>(null)
  const eyelids = useRef<THREE.Mesh>(null)
  const swish = useRef<THREE.Mesh>(null)
  const answer = useRef<THREE.Group>(null)
  const mark = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    const t = channel.time
    const age = channel.age
    if (catHead.current) {
      const flight = travel.current.flight
      const push =
        flight?.prop === 'cat' ? smoothstep(flight.progress, 0, 0.123) : 0
      const cat = asleep.current!
      cat.visible = push < 1
      cat.scale.set(1 + 0.1 * push, 1 - 0.135 * push, 1 + 0.18 * push)
      cat.position.set(0.07 * push, 0.067 * push, -0.026 * push)
      const peek =
        smoothstep(t % 10, 1.2, 1.67) - smoothstep(t % 10, 2.53, 3.35)
      const look = Math.max(
        peek,
        smoothstep(age, 0.44, 0.94) -
          smoothstep(age, unloaded + 0.23, unloaded + 1.42),
      )
      const blink =
        smoothstep(t % 6, 0.76, 0.91) - smoothstep(t % 6, 0.95, 1.12)
      const up = reduced ? 1 : Math.max(push, look)
      catHead.current!.position.y =
        0.805 + 0.159 * up + 0.007 * Math.sin(t * 2.1)
      catHead.current!.rotation.set(-0.26, 0.225 - 0.345 * up, 0.095 * up)
      eyelids.current!.scale.y =
        0.177 +
        0.823 *
          Math.max(up, 0.77 - 0.49 * smoothstep(age, moored, unloaded)) *
          (1 - blink)
      swish.current!.rotation.z = -0.37 - 0.12 * Math.sin(t * 2.18) - 0.48 * up
    }
    const beat = age - unloaded
    const reply = channel.open ? flash(beat - 0.03) + flash(beat - 0.71) : 0
    answer.current!.scale.setScalar(0.16 + reply)
    const view = camera.matrixWorld.elements
    mark.current!.visible =
      view[8] * Math.sin(facing) + view[10] * Math.cos(facing) > 0.32
  }, -0.25)
  return (
    <group
      name="dispatch-office"
      position={[5.19, 0, 5.21]}
      scale={0.88}
      rotation-y={facing}
    >
      <mesh>
        <bufferGeometry {...room} />
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      {letter && (
        <Handoff prop="mail" departure>
          <mesh>
            <bufferGeometry {...letter} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
        </Handoff>
      )}
      {keeper && (
        <mesh name="samuel" position={[0.171, -0.095, 0.102]}>
          <bufferGeometry {...keeper} />
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
      )}
      <Practicals lights={lights} />
      <group
        ref={answer}
        position={[0.505, sill + 0.446, 0.25]}
        name="dispatch-answer"
      >
        <Practicals lights={lamps} />
      </group>
      {head && (
        <group ref={asleep}>
          <mesh>
            <bufferGeometry {...coat} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <mesh ref={swish} position={[-0.813, 0.735, 0.584]}>
            <bufferGeometry {...tail} />
            <meshBasicMaterial vertexColors toneMapped={false} />
          </mesh>
          <group
            ref={catHead}
            name="ginger-cat"
            position={[-0.16, 0.805, 0.48]}
          >
            <mesh>
              <bufferGeometry {...head} />
              <meshBasicMaterial vertexColors toneMapped={false} />
            </mesh>
            <mesh ref={eyelids} position-y={0.037}>
              <bufferGeometry {...eyes} />
              <meshBasicMaterial vertexColors toneMapped={false} />
            </mesh>
          </group>
        </group>
      )}
      <group ref={mark}>
        <Pin link={pin} position={[0, 0.912, 0.389]} />
      </group>
    </group>
  )
}
