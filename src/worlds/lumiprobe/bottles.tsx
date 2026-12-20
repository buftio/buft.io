'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Group } from 'three'
import { bottleFill } from '../../lake/lotus/launch'
import { Practicals, type Glow } from '../../three/props/practicals'
import { useTravel } from '../../travel/world-travel'
import { glaze, join, oval, turned } from '@/cameos/lampwork/pottery'
import { geo } from '../../three/clay/primitives'
import { recipes, tones, glowMaterial } from './palette'
import { SHELF_Y, bottles, bottleX, capHeight, type View } from './projection'
import { rebound } from './reaction-timing'

const enamel = glaze.clone()
enamel.roughness = 0.21
const glass: typeof enamel.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `float edge=1.-max(0.,normal.z);
    float window=abs(normal.x-.22*normal.y+.52);
    vec3 light=mix(vec3(.32,.69,.83),vec3(1.,.64,.28),smoothstep(.0,.41,normal.x));
    outgoingLight+=light*edge*edge*(.42+.28*normal.y);
    outgoingLight+=vec3(.41,.55,.56)*smoothstep(.0,.32,normal.y)*(1.-smoothstep(.02,.077,window));
    #include <opaque_fragment>`,
  )
}
enamel.onBeforeCompile = glass
const luminous = recipes.map(({ shoulder }) => {
  const material = enamel.clone()
  material.onBeforeCompile = glass
  material.emissive.set(shoulder)
  material.emissiveIntensity = 0.21
  return material
})
const lights = recipes.map(({ shoulder }, index): Glow[] => {
  const { radius, height } = bottles[index]
  return [
    {
      position: [0, height - 0.05, radius * 0.55],
      radius: radius * 3.8,
      strength: 0.33,
      bias: 0.49,
      color: shoulder,
    },
    {
      position: [0, height - 0.02, radius * 0.55],
      radius: radius * 1.04,
      strength: 0.44,
      bias: 0.54,
      color: '#fff1ad',
    },
    {
      position: [0, 0.05, radius * 0.7],
      radius: radius * 2.3,
      strength: 0.35,
      bias: 0.47,
      color: shoulder,
    },
  ]
})

const glassware = bottles.map(({ height, radius }, index) => {
  const { base, shoulder, width, taper, neck } = recipes[index]
  const r = radius * width
  const lip = height + radius * 0.55 + 0.25
  const waist = height * taper
  const shoulderY = waist + (lip - 0.17 - waist) * 0.42
  const body = turned([
    [0, 0, base],
    [r * 0.72, 0, base],
    [r * 0.9, 0.045, base],
    [r, 0.17, base],
    [r, waist - 0.15, base],
    [r * 1.018, waist - 0.13, shoulder],
    [r, waist - 0.1, base],
    [r * 0.97, waist, base],
    [r * 0.84, shoulderY, shoulder],
    [neck + 0.04, lip - 0.2, shoulder],
    [neck, lip - 0.15, base],
    [neck, lip - 0.105, base],
    [neck + 0.036, lip - 0.09, '#ffd891'],
    [neck + 0.036, lip - 0.04, '#ec9e47'],
    [neck, lip - 0.035, base],
    [neck, lip, base],
    [0, lip, base],
  ])
  const dash = oval('#fff7da', 0.037, 0.088, 0.032)
    .rotateX(-Math.atan2(0.13 * r, shoulderY - waist))
    .translate(
      0,
      shoulderY - 0.057,
      r * (0.84 + (0.13 * 0.057) / (shoulderY - waist)),
    )
    .rotateY(0.69)
  const fleck = oval('#fff8d5', 0.029, 0.035, 0.029)
    .translate(0, shoulderY, r * 0.84)
    .rotateY(0.39)
  return join(body, dash, fleck)
})

const stopper = turned([
  [0, -0.08, '#b7846e'],
  [0.163, -0.08, '#cfab8a'],
  [0.19, -0.052, '#fff4db'],
  [0.19, 0.046, '#ffecd4'],
  [0.174, 0.073, '#ffffff'],
  [0.148, 0.08, '#ffffff'],
  [0.121, 0.063, '#a48677'],
  [0.097, 0.074, '#ffffff'],
  [0, 0.08, '#ffffff'],
])
const caps = new Map(
  [tones.oxygen, tones.ring, tones.carbon].map((color) => {
    const material = glaze.clone()
    material.color.set(color)
    return [color, material] as const
  }),
)
export function Bottle({
  index,
  view,
  current,
  done,
  glow,
  hop,
  reduced,
}: {
  index: number
  view: View
  current: boolean
  done: boolean
  glow: boolean
  hop: number | null
  reduced: boolean
}) {
  const { radius } = bottles[index]
  const travel = useTravel()
  const vessel = useRef<Group>(null)
  const cap = useRef<Group>(null)
  const gleam = useRef<Group>(null)
  const capTone = done ? tones.ring : current ? tones.oxygen : tones.carbon
  const capY = capHeight(index)
  useFrame(({ invalidate }) => {
    if (!cap.current) return
    if (index === 0 && vessel.current) {
      const open = travel.current.bloom?.open ?? 1
      vessel.current.scale.setScalar(0.02 + 0.98 * bottleFill(open))
    }
    const t = reduced || hop === null ? Infinity : performance.now() - hop
    const first = t < 440
    const arc = first ? rebound(t, 440) : rebound(t - 440, 180)
    if (gleam.current)
      gleam.current.scale.setScalar(1 + arc * (first ? 0.45 : 0.08))
    cap.current.position.y = capY + arc * (first ? 0.21 : 0.035)
    cap.current.rotation.z = first ? arc * (0.14 - (0.3 * t) / 440) : 0
    if (t < 620) invalidate()
  })
  return (
    <group
      ref={vessel}
      name={'shelf-bottle-' + index}
      position={[bottleX(index, view), SHELF_Y, view.layout.shelfZ]}
    >
      {done && (
        <group ref={gleam}>
          <Practicals lights={lights[index]} />
        </group>
      )}
      {glow && (
        <mesh
          geometry={geo.torus}
          rotation={[-Math.PI / 2, 0, 0]}
          material={glowMaterial}
          position={[0, 0.02, 0]}
          scale={[radius * 2.8, radius * 2.8, 0.3]}
          receiveShadow
          dispose={null}
        />
      )}
      <mesh
        geometry={glassware[index]}
        material={done ? luminous[index] : enamel}
        castShadow
        receiveShadow
        dispose={null}
      />
      <group ref={cap} position={[0, capY, 0]}>
        <mesh
          geometry={stopper}
          material={glow ? glowMaterial : caps.get(capTone)}
          scale={index === 2 ? [1.28, 1, 1.28] : [1, 1, 1]}
          castShadow
          receiveShadow
          dispose={null}
        />
      </group>
    </group>
  )
}
