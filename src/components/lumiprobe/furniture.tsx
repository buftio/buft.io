'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useLayoutEffect, useRef, type ReactNode } from 'react'
import {
  Float32BufferAttribute,
  Group,
  PlaneGeometry,
  type MeshStandardMaterial,
} from 'three'
import {
  Clay,
  clay,
  geo,
  Instanced,
  type Item,
} from '../marketdata/models/clay'
import { turned, glaze } from './pottery'
import type { Element } from './molecule'
import { tones, glowMaterial } from './palette'
import {
  BASE_HEIGHT,
  DISH_HEIGHT,
  FACING,
  KEY_HEIGHT,
  PITCH,
  TRASH,
  panelFoot,
  type View,
  type Pad,
  type Panel,
  type Spot,
} from './projection'
import { propPoses, type Pose } from './prop-placement'
import type { BoardPlacement } from './board-motion'

const SIN = Math.sin(PITCH)
const COS = Math.cos(PITCH)
/* Deterministic scatter for beads resting in a dish, in units of dish radius. */
const PILE: [number, number, number][] = Array.from({ length: 8 }, (_, i) => {
  const angle = i * 2.4 + 0.6
  const reach = i === 0 ? 0 : 0.36 + (i % 3) * 0.14
  return [Math.cos(angle) * reach, (i % 2) * 0.02, Math.sin(angle) * reach]
})

/* Offset from a camera-facing panel's centre toward the camera. */
const toward = (t: number): [number, number, number] => [0, t * COS, t * SIN]

function saucer(well: string, edge: string) {
  return turned([
    [0, 0, '#976979'],
    [0.7, 0, '#976979'],
    [0.9, 0.07, tones.dish],
    [1, DISH_HEIGHT, edge],
    [0.99, DISH_HEIGHT + 0.055, edge],
    [0.94, DISH_HEIGHT + 0.09, '#fff6dc'],
    [0.85, DISH_HEIGHT + 0.08, '#fff8e5'],
    [0.79, DISH_HEIGHT + 0.02, '#b3a1af'],
    [0.7, DISH_HEIGHT, well],
    [0, DISH_HEIGHT, well],
  ])
}

const dishes = {
  C: saucer(tones.dishWell, '#457487'),
  O: saucer(tones.dishWell, tones.oxygen),
  empty: saucer(tones.dish, tones.dishWell),
}

export function Dish({
  spot,
  radius,
  element,
  count,
  dim,
  invite,
  reduced,
}: {
  spot: Spot
  radius: number
  element: Element
  count: number
  dim: boolean
  invite: boolean
  reduced: boolean
}) {
  const bead = element === 'C' ? 0.17 : 0.15
  const tone = element === 'C' ? tones.carbon : tones.oxygen
  const pile = useRef<Group>(null)
  useLayoutEffect(() => {
    if (!pile.current || (invite && !reduced)) return
    pile.current.children.forEach((item, i) => {
      item.position.y = DISH_HEIGHT + bead + PILE[i][1]
      item.scale.setScalar(1)
    })
  }, [invite, reduced, bead, count])
  useFrame(({ clock }) => {
    if (!pile.current || !invite || reduced) return
    pile.current.children.forEach((item, i) => {
      const phase =
        (clock.elapsedTime + i * 0.15 + (element === 'O' ? 1.3 : 0)) % 3
      const hop = phase < 0.85 ? Math.sin((phase / 0.85) * Math.PI) : 0
      item.position.y = DISH_HEIGHT + bead + PILE[i][1] + hop * 0.3
      item.scale.set(1 - hop * 0.08, 1 + hop * 0.12, 1 - hop * 0.08)
    })
  })
  return (
    <group position={[spot.x, 0, spot.z]}>
      <mesh
        geometry={dim ? dishes.empty : dishes[element]}
        material={glaze}
        scale={[radius, 1, radius]}
        castShadow
        receiveShadow
        dispose={null}
      />
      <group ref={pile}>
        {PILE.slice(0, count).map(([px, py, pz], i) => (
          <group
            key={i}
            position={[px * radius, DISH_HEIGHT + bead + py, pz * radius]}
          >
            <Clay shape="sphere" color={tone} size={bead * 2} />
            {element === 'O' && (
              <Clay
                shape="sphere"
                color={tones.hydrogen}
                size={0.16}
                position={[bead * 0.75, 0.06, bead * 0.5]}
              />
            )}
          </group>
        ))}
      </group>
    </group>
  )
}

const bin = turned([
  [0, 0, tones.tinDark],
  [0.34, 0, tones.tinDark],
  [0.39, 0.04, tones.tinDark],
  [0.39, 0.105, '#898599'],
  [0.37, 0.13, tones.tin],
  [TRASH.radius, TRASH.height - 0.14, '#a7bfcc'],
  [TRASH.radius + 0.025, TRASH.height - 0.11, tones.tinDark],
  [TRASH.radius + 0.025, TRASH.height - 0.045, '#becdd3'],
  [TRASH.radius, TRASH.height, '#eee3d7'],
  [TRASH.radius - 0.05, TRASH.height, tones.tinDark],
  [0.32, 0.12, '#35283c'],
  [0, 0.12, '#35283c'],
])

export function Trash({
  spot,
  open,
  reduced,
}: {
  spot: Spot
  open: boolean
  reduced: boolean
}) {
  const lid = useRef<Group>(null)
  const target = open ? -1.1 : 0
  useLayoutEffect(() => {
    if (reduced && lid.current) lid.current.rotation.x = target
  }, [reduced, target])
  useFrame((_, delta) => {
    const group = lid.current
    if (!group || reduced) return
    group.rotation.x += (target - group.rotation.x) * Math.min(1, delta * 10)
  })
  const { radius, height } = TRASH
  return (
    <group position={[spot.x, 0, spot.z]}>
      {open && (
        <Clay
          shape="torus"
          color={tones.oxygen}
          size={[radius * 3.4, radius * 3.4, 0.5]}
          position={[0, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      )}
      <mesh
        geometry={bin}
        material={glaze}
        castShadow
        receiveShadow
        dispose={null}
      />
      <group
        ref={lid}
        position={[0, height, -radius]}
        rotation={reduced ? [target, 0, 0] : undefined}
      >
        <Clay
          shape="cylinder"
          color={open ? tones.oxygen : tones.tinDark}
          size={[radius * 2.2, 0.08, radius * 2.2]}
          position={[0, 0.04, radius]}
        />
        <Clay
          shape="smile"
          color={tones.ring}
          size={[0.32, 0.25, 0.38]}
          position={[0, 0.075, radius]}
        />
      </group>
    </group>
  )
}

function FacingSlab({
  panel,
  color,
  depth = 0.06,
  inset = 0,
  lift = 0,
  material,
}: {
  panel: Panel
  color: string
  depth?: number
  inset?: number
  lift?: number
  material?: MeshStandardMaterial
}) {
  const [dx, dy, dz] = toward(lift)
  return (
    <mesh
      geometry={geo.box}
      material={material ?? clay(color)}
      position={[panel.x + dx, panel.y + dy, panel.z + dz]}
      rotation={FACING}
      scale={[panel.w - inset * 2, depth, panel.h - inset * 2]}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}

function Turned({ pose, children }: { pose: Pose; children: ReactNode }) {
  return (
    <group position={pose.pivot} rotation={[0, pose.yaw, 0]}>
      <group position={[-pose.pivot[0], -pose.pivot[1], -pose.pivot[2]]}>
        {children}
      </group>
    </group>
  )
}

function Tilted({ pose, children }: { pose: Pose; children: ReactNode }) {
  return (
    <group position={pose.pivot} rotation={[pose.lean, 0, 0]}>
      <group position={[-pose.pivot[0], -pose.pivot[1], -pose.pivot[2]]}>
        {children}
      </group>
    </group>
  )
}

export function Laptop({ view, glow }: { view: View; glow: boolean }) {
  const { layout } = view
  const pose = propPoses(view).laptop
  const { screen, base, keys } = layout
  const foot = panelFoot(screen)
  const frontSpace = base.d - keys[0].d - 0.3
  const keycaps = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i): Item => {
        const w = (base.w - 0.44) / 10
        const row = Math.floor(i / 10)
        return {
          scale: [w - 0.045, 0.055, frontSpace * 0.15],
          position: [
            base.x + ((i % 10) - 4.5) * w,
            BASE_HEIGHT + 0.045,
            keys[0].z + keys[0].d / 2 + frontSpace * (0.15 + row * 0.21),
          ],
          color: i === 29 ? tones.oxygen : row === 0 ? '#f0dfc8' : '#c6b7b8',
        }
      }),
    [base, keys, frontSpace],
  )
  return (
    <Turned pose={pose}>
      <Clay
        shape="box"
        color="#9990a2"
        size={[base.w, BASE_HEIGHT, base.d]}
        position={[base.x, BASE_HEIGHT / 2, base.z]}
      />
      <Clay
        shape="box"
        color={tones.shell}
        size={[base.w - 0.12, 0.03, base.d - 0.16]}
        position={[base.x, BASE_HEIGHT + 0.005, base.z]}
      />
      {keys.map((key: Pad, i) => (
        <group key={i} position={[key.x, BASE_HEIGHT, key.z]}>
          <Clay
            shape="box"
            color="#9a8499"
            size={[key.w, KEY_HEIGHT, key.d]}
            position={[0, KEY_HEIGHT / 2, 0]}
          />
          <Clay
            shape="box"
            color={tones.key}
            size={[key.w - 0.06, 0.04, key.d - 0.08]}
            position={[0, KEY_HEIGHT - 0.01, 0]}
          />
        </group>
      ))}
      <Instanced shape="slab" items={keycaps} />
      <Clay
        shape="box"
        color="#787482"
        size={[base.w * 0.28, 0.025, frontSpace * 0.21]}
        position={[
          base.x,
          BASE_HEIGHT + 0.018,
          base.z + base.d / 2 - frontSpace * 0.14,
        ]}
      />
      <Clay
        shape="cylinder"
        color="#8a8794"
        size={[0.14, screen.w * 0.7, 0.14]}
        position={foot}
        rotation={[0, 0, Math.PI / 2]}
      />
      <Tilted pose={pose}>
        <FacingSlab
          panel={{ ...screen, w: screen.w + 0.18, h: screen.h + 0.18 }}
          color={tones.shell}
          depth={0.09}
        />
        <FacingSlab
          panel={screen}
          color={glow ? tones.screenLit : tones.screen}
          depth={0.03}
          lift={0.06}
          material={glow ? glowMaterial : undefined}
        />
        <Clay
          shape="sphere"
          color="#28242f"
          size={0.055}
          position={[
            screen.x,
            screen.y + (screen.h / 2 + 0.045) * SIN + 0.04 * COS,
            screen.z - (screen.h / 2 + 0.045) * COS + 0.04 * SIN,
          ]}
        />
      </Tilted>
    </Turned>
  )
}

function boardShadow() {
  const falloff = [0, 0.32, 1, 0.32, 0]
  const edge = [-0.5, -0.45, 0.45, 0.5]
  const plane = new PlaneGeometry(1, 1, edge.length - 1, falloff.length - 1)
  const colors = []
  for (const strength of falloff) {
    for (const x of edge) {
      plane.attributes.position.setX(colors.length / 4, x)
      colors.push(1, 1, 1, Math.abs(x) === 0.5 ? 0 : strength)
    }
  }
  plane.setAttribute('color', new Float32BufferAttribute(colors, 4))
  return plane.rotateX(-Math.PI / 2)
}

const shadow = boardShadow()

export function Clipboard({ placement }: { placement: BoardPlacement }) {
  const { panel, pose } = placement
  const angle = PITCH + pose.lean
  const backY =
    pose.pivot[1] + (panel.h / 2) * Math.sin(angle) - 0.05 * Math.cos(angle)
  const backZ =
    pose.pivot[2] - (panel.h / 2) * Math.cos(angle) - 0.05 * Math.sin(angle)
  const legRise = backY - 0.04
  const legRun = legRise * 0.7
  return (
    <Turned pose={pose}>
      <mesh
        geometry={shadow}
        position={[pose.pivot[0], 0.012, pose.pivot[2] - 0.065]}
        scale={[panel.w + 0.43, 1, 0.72]}
      >
        <meshBasicMaterial
          color="#321434"
          vertexColors
          transparent
          opacity={0.61}
          depthWrite={false}
        />
      </mesh>
      <Tilted pose={pose}>
        <FacingSlab panel={panel} color={tones.board} depth={0.08} />
        <FacingSlab
          panel={{ ...panel, y: panel.y + 0.04 * SIN, z: panel.z - 0.04 * COS }}
          color={tones.paper}
          depth={0.03}
          inset={0.1}
          lift={0.055}
        />
        <group
          position={[
            panel.x,
            panel.y + (panel.h / 2 - 0.02) * SIN + 0.08,
            panel.z - (panel.h / 2 - 0.02) * COS,
          ]}
          rotation={FACING}
          scale={[Math.min(1, panel.w * 0.35), 1, 1]}
        >
          <Clay shape="box" color={tones.clip} size={[1, 0.1, 0.18]} />
          <Clay
            shape="cylinder"
            color="#ebb164"
            size={[0.082, 0.85, 0.082]}
            rotation={[0, 0, Math.PI / 2]}
            position={[0, 0.06, -0.015]}
          />
          <Clay
            shape="smile"
            color="#efa558"
            size={[0.38, 0.36, 0.35]}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.057, -0.02]}
          />
        </group>
      </Tilted>
      {/* A prop leg from the board's back down to the bench behind it. */}
      <Clay
        shape="box"
        color={tones.board}
        size={[panel.w * 0.3, 0.08, Math.hypot(legRise, legRun)]}
        position={[panel.x, 0.04 + legRise / 2, backZ - legRun / 2]}
        rotation={[-Math.atan2(legRise, legRun), 0, 0]}
      />
    </Turned>
  )
}
