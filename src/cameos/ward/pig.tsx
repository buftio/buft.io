'use client'

import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { MathUtils, MeshStandardMaterial, type Group } from 'three'
import { timeline } from '../../lib/ward/timeline'
import { Bake, Slim } from '../../three/clay/bake'
import { Clay, palette, type GroupProps } from '../../three/clay/primitives'

export type PigProps = GroupProps & {
  since?: RefObject<number>
  contact?: RefObject<Group | null>
  still?: boolean
  curious?: RefObject<{ step: number; stride: number; sniff: number }>
}

export const tinted = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.92,
})
const pink = '#f5b0be'
const blush = '#e990a7'
const feet: [number, number][] = [
  [0.22, 0.19],
  [0.22, -0.19],
  [-0.24, 0.19],
  [-0.24, -0.19],
]

export function Pig({ since, contact, still, curious, ...props }: PigProps) {
  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const limbs = useRef<(Group | null)[]>([])
  const ears = useRef<(Group | null)[]>([])
  const eyes = useRef<Group>(null)
  const mouth = useRef<Group>(null)
  const smile = useRef<Group>(null)
  const tail = useRef<Group>(null)
  // The courier may be ready before the pig mounts. Once the phase clock
  // advances, move the hip before the courier reads its position.
  useFrame(
    ({ clock }) => {
      const group = body.current
      if (!group) return
      const t = still ? 1 : clock.elapsedTime
      const elapsed = since ? t - since.current : -1
      const { hit: impact, leap, land } = timeline.flight
      const s = elapsed - impact
      const run = elapsed - land - 0.14
      group.visible = run < 2.15
      if (!group.visible) return
      const hit = s >= 0 && run < 0
      const running = run >= 0
      const sniff = curious?.current.sniff ?? 0
      const stride = curious?.current.stride ?? 0
      const { smootherstep: smooth } = MathUtils
      const press = smooth(s, 0, 0.12) - smooth(elapsed, impact + 0.17, leap)
      const p = MathUtils.clamp((elapsed - leap) / (land - leap), 0, 1)
      const jump = 4 * p * (1 - p)
      const settle =
        smooth(elapsed, land - 0.026, land + 0.067) -
        smooth(elapsed, land + 0.067, land + 0.16)
      const stretch = jump * 0.09 - press * 0.145 - settle * 0.2
      if (head.current)
        head.current.rotation.z = sniff * 0.71 + press * 0.19 - jump * 0.13
      group.scale.set(1 - stretch * 0.23, 1 + stretch, 1 - stretch * 0.7)
      group.position.set(
        0.045 * press + p * 0.39 + (running ? run * run * 2 + run * 2.9 : 0),
        jump * 0.64 + (running ? Math.abs(Math.sin(run * 16)) * 0.14 : 0),
        0,
      )
      group.rotation.set(
        Math.sin(p * Math.PI * 2) * 0.13,
        Math.sin(t * 0.5) * 0.25 * (1 - smooth(elapsed, 0.32, 1.18)),
        jump * (0.44 - 0.66 * p) - smooth(run, 0, 0.18) * 0.08,
      )
      for (let i = 0; i < limbs.current.length; i++) {
        const leg = limbs.current[i]
        if (leg)
          leg.rotation.z = running
            ? Math.sin(run * 22 + (i % 2) * Math.PI) * 0.8
            : jump * (i < 2 ? 0.73 : -0.63) +
              Math.sin(curious?.current.step ?? 0) *
                stride *
                (i === 1 || i === 2 ? 0.62 : -0.62)
      }
      for (let i = 0; i < ears.current.length; i++) {
        const ear = ears.current[i]
        if (ear)
          ear.rotation.z =
            -0.32 +
            (hit
              ? Math.sin(s * 26 - i * 0.27) * (0.4 + 0.16 * press)
              : running
                ? Math.sin(run * 22 + i) * 0.25
                : Math.sin(t * 2 + i) * 0.07 + sniff * 0.65)
      }
      const blink = Math.pow(Math.max(0, Math.cos(t * 1.1)), 48)
      if (eyes.current)
        eyes.current.scale.y = hit
          ? 1 + jump * 0.48 - press * 0.91 - settle * 0.84
          : 1 - blink * 0.9
      if (mouth.current) mouth.current.scale.setScalar(hit ? 1 : 0)
      if (smile.current) smile.current.scale.setScalar(hit ? 0 : 1)
      if (tail.current)
        tail.current.rotation.x = Math.sin(t * (running ? 17 : 3)) * 0.3
    },
    contact ? -1 : 0,
  )
  const model = (
    <group {...props}>
      <group ref={body} name="pig" userData={{ live: true }}>
        {contact && (
          <group
            ref={contact}
            name="hip-contact"
            position={[-0.357, 0.614, 0.148]}
          />
        )}
        <Clay
          shape="sphere"
          color={pink}
          size={[0.9, 0.61, 0.6]}
          position={[-0.04, 0.46, 0]}
        />
        <Clay
          shape="sphere"
          color="#fac1cb"
          size={[0.66, 0.3, 0.51]}
          position={[-0.02, 0.32, 0]}
        />
        <group
          ref={head}
          name="pig-head"
          userData={{ live: true }}
          position={[0.38, 0.58, 0]}
        >
          <Clay shape="sphere" color={pink} size={[0.49, 0.47, 0.46]} />
          <Clay
            shape="sphere"
            color={blush}
            size={[0.14, 0.21, 0.29]}
            position={[0.225, -0.035, 0]}
          />
          <Clay
            shape="sphere"
            color="#f8bdc8"
            size={[0.055, 0.185, 0.26]}
            position={[0.29, -0.03, 0]}
          />
          {[-1, 1].map((side, i) => (
            <group key={side}>
              <Clay
                shape="sphere"
                color="#b2637d"
                size={[0.017, 0.044, 0.033]}
                position={[0.319, -0.03, side * 0.059]}
              />
              <Clay
                shape="sphere"
                color={blush}
                size={[0.105, 0.072, 0.033]}
                position={[0.12, -0.07, side * 0.195]}
                rotation={[0, side * 0.65, 0]}
              />
              <group
                ref={(node) => {
                  ears.current[i] = node
                }}
                name={`pig-ear-${i}`}
                userData={{ live: true }}
                position={[-0.04, 0.17, side * 0.14]}
                rotation={[side * 0.25, 0, -0.32]}
              >
                <Clay
                  shape="sphere"
                  color={pink}
                  size={[0.16, 0.245, 0.075]}
                  position={[0, 0.085, 0]}
                />
                <Clay
                  shape="sphere"
                  color={blush}
                  size={[0.095, 0.155, 0.019]}
                  position={[0.02, 0.09, side * 0.034]}
                />
              </group>
            </group>
          ))}
          <group
            ref={eyes}
            userData={{ live: true }}
            position={[0.13, 0.075, 0]}
          >
            {[-1, 1].map((side) => (
              <group
                key={side}
                position={[0, 0, side * 0.175]}
                rotation={[0, side * 0.85, 0]}
              >
                <Clay
                  shape="sphere"
                  color="#fff9ee"
                  size={[0.08, 0.104, 0.045]}
                />
                <Clay
                  shape="sphere"
                  color={palette.ink}
                  size={[0.046, 0.063, 0.027]}
                  position={[0.01, 0, side * 0.023]}
                />
                <Clay
                  shape="sphere"
                  color="#ffffff"
                  size={0.018}
                  position={[0.017, 0.018, side * 0.036]}
                />
              </group>
            ))}
          </group>
          <group
            ref={mouth}
            userData={{ live: true }}
            name="pig-surprise"
            position={[0.185, -0.15, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={0}
          >
            <Clay shape="sphere" color="#874359" size={[0.085, 0.105, 0.025]} />
            <Clay
              shape="torus"
              color={blush}
              size={[0.09, 0.11, 0.15]}
              position={[0, 0, 0.012]}
            />
          </group>
          <group
            ref={smile}
            userData={{ live: true }}
            position={[0.17, -0.14, 0]}
          >
            {[-1, 1].map((side) => (
              <Clay
                key={side}
                shape="smile"
                color="#ae667c"
                size={0.07}
                position={[0, 0, side * 0.108]}
                rotation={[0, side * 0.8, Math.PI]}
              />
            ))}
          </group>
        </group>
        <group
          ref={tail}
          name="pig-tail"
          userData={{ live: true }}
          position={[-0.485, 0.51, 0]}
        >
          <Clay
            shape="sphere"
            color={blush}
            size={[0.13, 0.045, 0.045]}
            position={[-0.035, 0.02, 0]}
          />
          <Clay
            shape="torus"
            color={blush}
            size={[0.15, 0.15, 0.24]}
            position={[-0.1, 0.07, 0]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Clay
            shape="sphere"
            color={pink}
            size={0.045}
            position={[-0.105, 0.125, 0.04]}
          />
        </group>
        {feet.map(([x, z], i) => (
          <group
            key={i}
            ref={(node) => {
              limbs.current[i] = node
            }}
            name={`pig-leg-${i}`}
            userData={{ live: true }}
            position={[x, 0.27, z]}
          >
            <Clay
              shape="sphere"
              color={pink}
              size={[0.15, 0.27, 0.15]}
              position={[0, -0.1, 0]}
            />
            <Clay
              color="#bf8594"
              size={[0.145, 0.075, 0.145]}
              position={[0.02, -0.23, 0]}
            />
            <Clay
              color="#9a6477"
              size={[0.012, 0.046, 0.01]}
              position={[0.086, -0.234, 0]}
            />
          </group>
        ))}
      </group>
    </group>
  )
  return (
    <Bake tint={tinted}>
      <Slim>{model}</Slim>
    </Bake>
  )
}
