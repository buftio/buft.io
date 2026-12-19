'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  DoubleSide,
  MathUtils,
  type Group,
  type Mesh,
  type Texture,
} from 'three'
import { colorsFor, type RugDesign } from './design'
import { clothGeometry, shapeCloth } from './cloth'
import {
  apron,
  bundleRadius,
  head,
  rugWidth,
  type LoomPose,
} from './loom-motion'
import { Instanced, type Item } from '../../three/clay/primitives'

const roll = clothGeometry()
shapeCloth(roll, 1, 1)
roll.translate(0, 0, head - apron)

function Ends({ color }: { color: string }) {
  const discs = useMemo<Item[]>(
    () =>
      [-1, 1].flatMap((side) =>
        ['#6f3433', color, '#562339', color].map((tint, i) => ({
          color: tint,
          position: [side * (rugWidth / 2 + 0.001 * i), 0, 0] as [
            number,
            number,
            number,
          ],
          rotation: [0, 0, Math.PI / 2] as [number, number, number],
          scale: [0.26 - 0.065 * i, 0.009, 0.26 - 0.065 * i] as [
            number,
            number,
            number,
          ],
        })),
      ),
    [color],
  )
  return <Instanced shape="cylinder" items={discs} castShadow={false} />
}

export function RolledCloth({
  width,
  map,
  color,
}: {
  width: number
  map: Texture
  color: string
}) {
  return (
    <group scale={[width / rugWidth, 1, 1]}>
      <mesh geometry={roll} castShadow>
        <meshStandardMaterial map={map} side={DoubleSide} roughness={1} />
      </mesh>
      <group position={[0, bundleRadius, 0]}>
        <Ends color={color} />
      </group>
    </group>
  )
}

const tassels: Item[] = Array.from({ length: 25 }, (_, i) => {
  const long = 0.104 + 0.02 * Math.sin(i * 5)
  return {
    position: [(i - 12) * 0.049, 0, long / 2 - 0.01],
    rotation: [0, Math.cos(i * 5.5) * 0.13, 0],
    scale: [0.024, 0.017, long],
  }
})

export function LoomCloth({
  design,
  motion,
  map,
}: {
  map: Texture
  design: RugDesign
  motion: RefObject<LoomPose>
}) {
  const color = colorsFor(design)[3]
  const shape = useMemo(() => clothGeometry(), [])
  const cloth = useRef<Mesh>(null)
  const fringe = useRef<Group>(null)
  const ends = useRef<Group>(null)
  const last = useRef({ woven: -1, wound: -1 })
  useEffect(() => () => shape.dispose(), [shape])
  useFrame(() => {
    if (!cloth.current || !fringe.current || !ends.current) return
    const { woven, wound } = motion.current
    if (woven === last.current.woven && wound === last.current.wound) return
    last.current.woven = woven
    last.current.wound = wound
    cloth.current.visible = woven > 0 && wound < 1
    const { y, z, radius } = shapeCloth(shape, woven, wound)
    ends.current.position.set(0, y + radius, z)
    ends.current.visible = wound > 0.01 && wound < 1
    ends.current.scale.set(1, radius / bundleRadius, radius / bundleRadius)
    fringe.current.position.set(0, y, z)
    fringe.current.rotation.x = 0.24 - 0.29 * Math.sin(woven * Math.PI * 12)
    fringe.current.scale.z = 1 - MathUtils.smoothstep(wound, 0, 0.05)
    fringe.current.visible = woven > 0 && wound < 0.05
  })
  return (
    <group position={[0, 0.26, head]}>
      <mesh
        name="warp-output"
        ref={cloth}
        geometry={shape}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial map={map} side={DoubleSide} roughness={1} />
      </mesh>
      <group ref={fringe}>
        <Instanced
          shape="slab"
          items={tassels}
          color={color}
          castShadow={false}
        />
      </group>
      <group ref={ends}>
        <Ends color={color} />
      </group>
    </group>
  )
}
