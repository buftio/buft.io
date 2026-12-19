'use client'

import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  Color,
  Object3D,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshStandardMaterial,
} from 'three'
import {
  colorsFor,
  COLS,
  ROWS,
  type RugDesign,
} from '../../../components/marketdata/design'
import {
  rugWidth,
  type LoomPose,
} from '../../../components/marketdata/loom-motion'
import { geo, Instanced } from '../../../three/clay/primitives'
import {
  piece,
  honey,
  ivory,
  plum,
  madder,
  walnut,
  jade,
  quarterTurn,
  Beads,
} from './studio'

const count = 23
const comb = [
  piece(walnut, [0, 0, 0], [1.635, 0.068, 0.046]),
  piece(honey, [0, 0, 0.031], [1.632, 0.023, 0.015]),
  ...Array.from({ length: count - 1 }, (_, i) =>
    piece(
      ivory,
      [rugWidth * ((i + 0.5) / (count - 1) - 0.5), -0.05, 0],
      [0.014, 0.06, 0.025],
    ),
  ),
  ...[-1, 1].map((side) =>
    piece(plum, [side * 0.78, 0, 0.015], [0.068, 0.119, 0.067]),
  ),
]
const boat = [
  piece(walnut, [0, -0.024, 0], [0.401, 0.095, 0.112]),
  piece(honey, [0, -0.011, 0.027], [0.39, 0.067, 0.112]),
  ...[-1, 1].map((side) =>
    piece(
      madder,
      [side * 0.128, 0.008, 0],
      [0.133, 0.092, 0.117],
      [0, 0, side * 0.33],
    ),
  ),
]
const spine = [madder, honey, ivory, jade].map((color, i) =>
  piece(color, [0, 0.465 + i * 0.04, 0.69], [1.73, 0.04, 0.042]),
)

function Warp({ motion }: { motion: RefObject<LoomPose> }) {
  const batch = useRef<InstancedMesh>(null)
  const bar = useMemo(() => new Object3D(), [])
  const last = useRef(-2)
  useLayoutEffect(() => {
    const thread = batch.current!
    const threadColor = new Color()
    for (let i = 0; i < count * 2; i++)
      thread.setColorAt(
        i,
        threadColor.set(Math.floor(i / 2) % 5 === 0 ? honey : ivory),
      )
    thread.instanceColor!.needsUpdate = true
  }, [])
  useFrame(() => {
    const mesh = batch.current
    const { shed } = motion.current
    if (!mesh || last.current === shed) return
    last.current = shed
    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1) - 0.5) * rugWidth
      const z = 0.732 + (i % 2 ? 1 : -1) * shed * 0.122
      for (let part = 0; part < 2; part++) {
        const y = part ? 1.083 : 0.585
        const endZ = part ? 0.61 : 0.68
        const dy = y - 0.747
        const dz = endZ - z
        bar.position.set(x, 0.747 + dy / 2, z + dz / 2)
        bar.scale.set(0.018, Math.hypot(dy, dz) + 0.006, 0.016)
        bar.rotation.set(Math.atan2(dz, dy), 0, 0)
        bar.updateMatrix()
        mesh.setMatrixAt(i * 2 + part, bar.matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={batch}
      args={[geo.slab, undefined, count * 2]}
      name="warp-threads"
      frustumCulled={false}
    >
      <meshStandardMaterial roughness={0.89} />
    </instancedMesh>
  )
}

function threadColors(design: RugDesign) {
  const palette = colorsFor(design)
  const colors = [...palette].map((value) => new Color(value))
  const yarn = []
  for (let row = ROWS - 1; row >= 0; row--) {
    const start = row * COLS
    const stitch = design.pixels
      .slice(start, start + COLS)
      .find((value) => value !== 0)
    yarn.push(colors[stitch ?? 0])
  }
  return [colors[3], ...yarn, colors[1]]
}

export function Weaving({
  design,
  motion,
  working,
}: {
  design: RugDesign
  motion: RefObject<LoomPose>
  working: boolean
}) {
  const shuttle = useRef<Group>(null)
  const reed = useRef<Group>(null)
  const bobbin = useRef<MeshStandardMaterial>(null)
  const filling = useRef<MeshStandardMaterial>(null)
  const yarn = useMemo(() => threadColors(design), [design])
  const line = useRef<Mesh>(null)
  useFrame(() => {
    const pick = shuttle.current
    const weft = line.current
    if (!pick || !weft || !reed.current || !bobbin.current || !filling.current)
      return
    const {
      shuttle: x,
      sign,
      crossing,
      packing,
      yarn: section,
      threading,
    } = motion.current
    pick.position.x = x
    pick.rotation.z = sign * Math.sin(Math.PI * crossing) * 0.119
    reed.current.position.y = 0.946 - packing * 0.286
    weft.visible = working && threading
    const side = rugWidth * 0.5
    const end = Math.min(side, Math.max(-side, x))
    weft.position.set((end - sign * side) * 0.5, 0.731 - packing * 0.124, 0.725)
    weft.scale.x = Math.max(0.001, side + sign * end)
    const tint = yarn[Math.floor(section * yarn.length)]
    bobbin.current.color.copy(tint)
    filling.current.color.copy(tint)
  })
  return (
    <>
      <Instanced shape="slab" items={spine} castShadow={false} />
      <Warp motion={motion} />
      <group name="loom-reed" ref={reed} position={[0, 0.946, 0.805]}>
        <Instanced shape="slab" items={comb} castShadow={false} />
      </group>
      <group name="loom-shuttle" ref={shuttle} position={[0, 0.747, 0.735]}>
        <Beads items={boat} />
        <mesh
          geometry={geo.cylinder}
          position={[0, 0.053, 0.018]}
          rotation={[0, 0, quarterTurn]}
          scale={[0.088, 0.175, 0.088]}
        >
          <meshStandardMaterial ref={bobbin} roughness={0.9} />
        </mesh>
      </group>
      <mesh
        name="loom-pick"
        ref={line}
        geometry={geo.slab}
        scale={[1, 0.026, 0.026]}
      >
        <meshStandardMaterial ref={filling} roughness={0.91} />
      </mesh>
    </>
  )
}
