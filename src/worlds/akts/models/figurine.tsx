'use client'

import { useMemo } from 'react'
import {
  pick,
  type GroupProps,
  type Item,
  type Vec3,
} from '../../../three/clay/primitives'
import { Beads, honey, ivory, jade, madder, piece, plum } from './studio'

type Pose = 'push' | 'sit' | 'fly' | 'dance' | 'wave' | 'recline'

type Props = GroupProps & {
  pose: Pose
  variant: number
  color: string
  weaver?: boolean
}

const skins = ['#ffcd97', '#e6a071', '#be754e', '#8f543f', '#ffceb8']
const hair = ['#4b2735', '#352137', '#98422c', '#342133', '#bbb0a6']
const scarves = [madder, honey, jade, '#ef7650', '#d69c42']
const ink = '#26172c'

function face(variant: number, delighted: boolean, weaver: boolean) {
  const skin = pick(skins, variant)
  const locks = pick(hair, variant)
  const items: Item[] = [
    piece(skin, [0, 0, 0], [0.47, 0.44, 0.44]),
    piece(locks, [0, 0.067, -0.057], [0.51, 0.41, 0.46]),
    piece(locks, [-0.083, 0.149, 0.095], [0.31, 0.134, 0.2], [0, 0.23, 0.32]),
    piece(locks, [0.124, 0.134, 0.098], [0.218, 0.124, 0.18], [0, 0, -0.51]),
    piece(
      ink,
      [0, -0.08, 0.204],
      delighted ? [0.09, 0.075, 0.041] : [0.06, 0.025, 0.022],
    ),
    piece(skin, [0, -0.025, 0.219], [0.061, 0.054, 0.051]),
  ]
  if (delighted)
    items.push(piece('#ff917b', [0, -0.099, 0.219], [0.052, 0.026, 0.013]))
  for (const s of [-1, 1]) {
    items.push(
      piece(skin, [s * 0.218, -0.025, 0], [0.085, 0.117, 0.095]),
      piece(ink, [s * 0.086, 0.01, 0.204], [0.051, 0.068, 0.039]),
      piece(ivory, [s * 0.086 - 0.008, 0.025, 0.222], 0.016),
      piece(
        '#e87a64',
        [s * 0.147, -0.045, 0.163],
        [0.071, 0.042, 0.025],
        [0, s * 0.7, 0],
      ),
    )
  }
  if (weaver || variant % 4 === 1) {
    items.push(
      piece(locks, [0, 0.289, -0.088], [0.245, 0.225, 0.235]),
      piece(
        weaver ? madder : honey,
        [0, 0.168, -0.05],
        [0.482, 0.11, 0.457],
        [0.24, 0, -0.09],
      ),
      piece(honey, [-0.17, 0.211, 0.083], 0.108),
      piece(ivory, [-0.184, 0.226, 0.125], 0.047),
    )
  } else if (variant % 4 === 0) {
    items.push(
      piece(jade, [0.024, 0.211, -0.044], [0.51, 0.178, 0.449], [0, 0, -0.21]),
      piece(honey, [0.054, 0.304, -0.044], 0.077),
    )
  } else if (variant % 4 === 3) {
    for (const s of [-1, 1])
      items.push(piece(locks, [s * 0.211, 0.151, -0.058], 0.235))
  }
  return items
}

function limb(sleeve: string, skin: string, cuff: string) {
  return [
    piece(sleeve, [0, -0.119, 0], [0.166, 0.346, 0.169]),
    piece(cuff, [0, -0.245, 0], [0.147, 0.082, 0.15]),
    piece(skin, [0, -0.318, 0], [0.133, 0.149, 0.14]),
    piece(skin, [0, -0.305, 0.064], 0.071),
  ]
}

const boot = [
  piece(plum, [0, -0.093, 0], [0.165, 0.279, 0.166]),
  piece(ink, [0, -0.188, 0.048], [0.186, 0.112, 0.25]),
]

function body(pose: Pose, outfit: string, variant: number, weaver: boolean) {
  const scarf = weaver ? honey : pick(scarves, variant)
  const items = [
    piece(outfit, [0, 0.217, 0], [0.469, 0.541, 0.377]),
    piece(scarf, [0, 0.411, 0], [0.409, 0.133, 0.369]),
    piece(scarf, [-0.077, 0.32, 0.152], [0.104, 0.22, 0.076], [0, 0, -0.35]),
    piece(ivory, [0.037, 0.254, 0.185], 0.039),
    piece(ivory, [0.037, 0.154, 0.178], 0.039),
  ]
  if (weaver)
    items.push(
      piece('#f4cc91', [0, 0.111, 0.146], [0.371, 0.32, 0.104]),
      piece(madder, [0.041, 0.106, 0.197], [0.168, 0.108, 0.03]),
    )
  const raised = pose === 'dance' || pose === 'fly'
  for (const side of [-1, 1]) {
    if (side > 0 && pose === 'wave') continue
    const angle =
      side * (raised ? (pose === 'fly' ? 2.48 : 2.21 + side * 0.2) : 0.36)
    const forward = pose === 'push' || pose === 'sit'
    for (const part of limb(outfit, pick(skins, variant), scarf)) {
      const [, y, z] = part.position
      part.position = forward
        ? [
            0.204 * side,
            0.368 + (pose === 'sit' ? y * 0.6 : 0) + z,
            -y * (pose === 'sit' ? 0.8 : 1),
          ]
        : [side * 0.21 - y * Math.sin(angle), 0.369 + y * Math.cos(angle), z]
      part.rotation = forward
        ? [pose === 'sit' ? -0.93 : -Math.PI / 2, 0, 0]
        : [0, 0, angle]
      items.push(part)
    }
  }
  return items
}

const legs = (sitting: boolean, stretch: boolean) => {
  const length = stretch ? 0.445 : 0.31
  const items: Item[] = []
  for (const s of [-1, 1]) {
    if (sitting)
      items.push(
        piece(plum, [s * 0.101, 0, length / 2], [0.167, 0.16, length + 0.16]),
        piece(ink, [s * 0.101, 0.011, length + 0.035], [0.179, 0.188, 0.123]),
      )
    else
      for (const part of boot)
        items.push({
          ...part,
          position: [s * 0.112, part.position[1], part.position[2]],
        })
  }
  return items
}
const standing = legs(false, false)
const seated = legs(true, false)
const stretched = legs(true, true)

export function Figurine({
  pose,
  variant,
  color,
  weaver = false,
  ...props
}: Props) {
  const reclined = pose === 'recline'
  const delighted = pose === 'wave' || pose === 'fly' || pose === 'dance'
  const head = useMemo(
    () => face(variant, delighted, weaver),
    [variant, delighted, weaver],
  )
  const torso = useMemo(
    () => body(pose, color, variant, weaver),
    [pose, color, variant, weaver],
  )
  const arm = useMemo(
    () =>
      limb(
        color,
        pick(skins, variant),
        weaver ? honey : pick(scarves, variant),
      ),
    [color, variant, weaver],
  )
  const hips: Vec3 = [0, reclined ? 0.092 : pose === 'sit' ? 0.113 : 0.244, 0]
  return (
    <group {...props}>
      <group position={hips}>
        {pose === 'push' ? (
          <>
            <group name={joints.legL} position={[-0.105, 0, 0]}>
              <Beads items={boot} />
            </group>
            <group name={joints.legR} position={[0.105, 0, 0]}>
              <Beads items={boot} />
            </group>
          </>
        ) : (
          <Beads
            items={reclined ? stretched : pose === 'sit' ? seated : standing}
          />
        )}
        <group
          name={joints.upper}
          rotation={[reclined ? -1.03 : pose === 'fly' ? -0.15 : 0, 0, 0]}
        >
          <Beads items={torso} />
          {pose === 'wave' && (
            <group
              name={joints.armR}
              position={[0.212, 0.369, 0]}
              rotation={[0, 0, 2.35]}
            >
              <Beads items={arm} />
            </group>
          )}
          <group
            position={[0, 0.636, 0]}
            rotation={[reclined ? 0.38 : -0.35, 0, delighted ? -0.121 : 0.07]}
          >
            <Beads items={head} />
          </group>
        </group>
      </group>
    </group>
  )
}

export const joints = {
  legL: 'shopper-leg-l',
  legR: 'shopper-leg-r',
  upper: 'shopper-upper',
  armR: 'shopper-arm-r',
} as const
