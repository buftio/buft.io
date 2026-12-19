import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  CylinderGeometry,
  MathUtils,
  SphereGeometry,
  TorusGeometry,
  type Group,
} from 'three'
import { painted, light } from '../../three/clay/painted'
import { Handoff } from '../../travel/flight/handoff'
import { Pin, type PathPin } from '../../kit/pin'
import { Practicals } from '../../three/props/practicals'
import { PaintedMesh } from '@/cameos/hiring/painted-mesh'

const ink = '#172744'
const enamel = '#3878a0'
const brass = '#efad56'
const turquoise = light('#9af1ee')
const brassLight = light('#ffe294', {
  color: '#ffae42',
  radius: 0.21,
  strength: 0.68,
  bias: 0.07,
})

function observatory() {
  const { soft, box, drum, oval, place, lights, finish } = painted()
  soft(0, 0, 0, 1.85, 0.5, 1.48, enamel)
  soft(0, 0.03, 0.61, 1.99, 0.125, 0.838, ink)
  soft(0, 0.102, 0.59, 2, 0.036, 0.89, '#907967')
  for (const x of [-0.87, -0.44, 0, 0.44, 0.87]) {
    drum(x, 0.047, 1.012, 0.038, 0.046, 0.225, ink)
    drum(x, 0.156, 1.012, 0.042, 0.042, 0.026, brass)
  }
  soft(0, 0.16, 0.2, 1.91, 0.14, 1.38, ink)
  soft(0, 0.235, 0.2, 1.95, 0.076, 1.48, '#79bfc3')
  soft(0, 0.28, 0.2, 1.89, 0.036, 1.44, brass)
  box(0, 0.72, -0.12, 1.8, 0.98, 0.94, light('#112846'))
  for (const side of [-1, 1]) {
    drum(side * 0.843, 0.74, 0.57, 0.063, 0.071, 0.95, enamel)
    for (const y of [0.33, 1.1])
      drum(side * 0.843, y, 0.57, 0.076, 0.076, 0.06, brass)
    for (let i = 0; i < 3; i++) {
      box(
        side * (0.13 + i * 0.27),
        0.045,
        1.034,
        0.082,
        0.025,
        0.018,
        i === 1 ? light('#ffbf76') : turquoise,
      )
    }
  }

  const dome = place(
    new SphereGeometry(1, 32, 12, 0, 2 * Math.PI, 0, Math.PI / 2),
  )
  dome(0, 1.17, 0, 0.89, 0.53, 0.78, '#3571a7')
  const rib = place(new TorusGeometry(1, 0.015, 6, 32, Math.PI))
  for (const yaw of [-Math.PI / 2, -0.82, -0.37, 0.37, 0.82]) {
    const radius = 1 / Math.hypot(Math.cos(yaw) / 0.89, Math.sin(yaw) / 0.78)
    rib(0, 1.17, 0, radius + 0.006, 0.539, 0.8, '#72a5b4', 0, yaw)
  }
  drum(0, 1.167, 0, 0.96, 0.98, 0.1, ink, 36)
  drum(0, 1.21, 0, 0.963, 0.965, 0.038, brass, 36)
  soft(0, 1.135, 0.51, 1.91, 0.083, 0.6, '#29648a')
  box(0, 1.088, 0.803, 1.76, 0.019, 0.024, turquoise)

  const ring = place(new TorusGeometry(0.5, 0.065, 6, 32))
  const aim = 0.54
  const barrel = place(new CylinderGeometry(0.5, 0.5, 1, 16))
  for (const [offset, size, length, paint] of [
    [0.35, 0.19, 0.7, ink],
    [0.48, 0.214, 0.039, brass],
    [0.651, 0.236, 0.17, enamel],
    [0.737, 0.258, 0.066, brass],
    [0.777, 0.199, 0.05, ink],
    [0.807, 0.159, 0.023, turquoise],
  ] as const) {
    const x = 0.12 + Math.cos(aim) * offset
    const y = 1.406 + Math.sin(aim) * offset
    barrel(x, y, 0.17, size, length, size, paint, aim - Math.PI / 2)
  }
  ring(-0.38, 0.7, 0.394, 0.746, 0.746, 0.72, '#237598')
  ring(-0.38, 0.7, 0.41, 0.69, 0.69, 0.24, light('#347594'))
  const chain = [
    [-0.435, 0.925],
    [-0.435, 0.76],
    [-0.34, 0.693],
    [-0.34, 0.55],
    [-0.19, 0.55],
  ]
  chain.forEach(([x, y], i) => {
    if (i) {
      const [a, b] = chain[i - 1]
      box(
        (x + a) / 2,
        (y + b) / 2,
        0.447,
        Math.hypot(x - a, y - b),
        0.038,
        0.033,
        light('#ffb536'),
        Math.atan2(y - b, x - a),
      )
    }
    oval(x, y, 0.47, 0.108, 0.108, 0.079, brassLight)
    oval(x, y, 0.513, 0.057, 0.057, 0.02, light('#fff9bb'))
  })
  for (const [x, y] of [
    [-0.59, 0.75],
    [-0.17, 0.69],
  ]) {
    ring(x, y, 0.45, 0.128, 0.128, 0.12, turquoise)
  }
  for (let i = 0; i < 14; i++) {
    const x = 0.07 + ((i * 29) % 68) / 100
    const y = 0.48 + ((i * 17) % 57) / 100
    const size = i % 3 ? 0.017 : 0.034
    oval(x, y, 0.37, size, size, 0.01, i % 2 ? turquoise : light('#ffedb1'))
  }
  return { shell: finish(), lights }
}

function piglet() {
  const pink = '#f5b0be'
  const blush = '#e990a7'
  const body = painted()
  body.oval(0.116, 0.128, -0.075, 0.577, 0.41, 0.489, pink)
  body.oval(0.14, 0.061, -0.045, 0.445, 0.285, 0.4, '#fac1cb')
  body.tire(0.427, 0.2, -0.044, 0.121, 0.121, 0.106, blush)
  const face = painted()
  face.oval(0, 0, 0, 0.505, 0.461, 0.438, pink)
  face.oval(0, -0.035, 0.204, 0.281, 0.178, 0.14, blush)
  face.oval(0, -0.027, 0.253, 0.249, 0.155, 0.086, '#ffbac8')
  const feet = painted()
  for (const side of [-1, 1]) {
    const x = side * 0.13
    face.oval(x, 0.203, 0, 0.131, 0.239, 0.09, pink, -side * 0.31)
    face.oval(x, 0.217, 0.031, 0.077, 0.146, 0.035, blush, -side * 0.31)
    face.oval(x, 0.068, 0.177, 0.078, 0.095, 0.048, light('#fff6e5'))
    face.oval(x, 0.069, 0.201, 0.05, 0.068, 0.026, '#281427')
    face.oval(x - 0.008, 0.085, 0.217, 0.015, 0.016, 0.006, light('#ffffff'))
    face.oval(side * 0.052, -0.027, 0.295, 0.031, 0.05, 0.017, '#883f65')
    face.oval(side * 0.167, -0.024, 0.159, 0.079, 0.043, 0.022, blush)
    feet.oval(
      x + 0.021,
      0.069,
      -0.09,
      0.112,
      0.28,
      0.112,
      pink,
      -0.18,
      0,
      -0.93,
    )
    feet.oval(x, 0, 0, 0.118, 0.111, 0.174, pink)
    feet.soft(x, -0.011, 0.069, 0.108, 0.077, 0.062, '#bd758c')
  }
  return { body: body.finish(), face: face.finish(), feet: feet.finish() }
}

function PigAtWindow({ lit, reduced }: { lit: boolean; reduced: boolean }) {
  const pig = useMemo(() => piglet(), [])
  const body = useRef<Group>(null)
  const face = useRef<Group>(null)
  const feet = useRef<Group>(null)
  const motion = useRef({ lit, age: 10, rise: 0 })
  useFrame(({ invalidate }, delta) => {
    const pose = motion.current
    if (pose.lit !== lit) {
      pose.age = 0
      pose.lit = lit
    }
    const dt = Math.min(delta, 0.05)
    pose.age += dt
    const up = !lit || pose.age < 1.24
    const rise = reduced
      ? lit
        ? 0.58
        : 1
      : MathUtils.damp(pose.rise, up ? 1 : 0, up ? 7 : 4.2, dt)
    pose.rise = rise
    if (!reduced && pose.age < 3) invalidate()
    const sniff = reduced
      ? 0
      : Math.sin(pose.age * 15) * Math.max(0, 1 - pose.age)
    body.current!.position.y = 0.2 + rise * 0.136
    body.current!.rotation.z = -rise * 0.2
    face.current!.position.set(
      -0.083 + 0.065 * rise,
      0.46 + 0.195 * rise,
      0.1 + 0.063 * rise,
    )
    face.current!.rotation.set(
      -0.1 - 0.23 * rise + 0.16 * sniff,
      -0.28 + rise * 0.6,
      0.2 * rise,
    )
    feet.current!.position.set(
      -0.048,
      0.204 + 0.145 * rise + 0.051 * Math.sin(Math.PI * rise),
      0.116 + 0.178 * rise,
    )
  })
  return (
    <group name="pig-at-window" position={[0.316, 0, 0.664]}>
      <group ref={body}>
        <PaintedMesh parts={pig.body} />
      </group>
      <group ref={face}>
        <PaintedMesh parts={pig.face} />
      </group>
      <group ref={feet}>
        <PaintedMesh parts={pig.feet} />
      </group>
    </group>
  )
}

export function Observatory({
  link,
  lit,
  reduced,
}: {
  link: PathPin
  lit: boolean
  reduced: boolean
}) {
  const { shell, lights } = useMemo(() => observatory(), [])
  return (
    <group name="quantori-observatory" position={[1.436, 0.92, -4.15]}>
      <PaintedMesh parts={shell} />
      <Practicals lights={lights} />
      <Handoff prop="pig" departure>
        <PigAtWindow lit={lit} reduced={reduced} />
      </Handoff>
      <Pin link={link} position={[0, 0.895, 0.57]} />
    </group>
  )
}
