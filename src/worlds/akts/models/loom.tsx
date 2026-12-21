import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import type { Group, Mesh, PlaneGeometry, Texture } from 'three'
import { Weaving } from '../../../cameos/weavers/weaving'
import {
  Studio,
  honey,
  walnut,
  studio,
  piece,
} from '../../../cameos/weavers/studio'
import { colorsFor, type RugDesign } from '../../../carpet/design'
import { rugWidth, type LoomPose } from '../../../carpet/loom-motion'

function Bobbins({ design }: { design: RugDesign }) {
  const rack = useMemo(() => {
    const model = studio()
    model.boxes.push(piece(walnut, [-0.9, 1.293, 0.867], [0.18, 0.06, 0.575]))
    model.cylinders.push(piece(honey, [-0.84, 1.288, 1.12], [0.09, 0.1, 0.09]))
    colorsFor(design).forEach((color, i) => {
      const x = i < 2 ? -1.32 : 1.32
      const y = 0.71 + (i % 2) * 0.51
      model.boxes.push(piece(walnut, [x, y - 0.21, -0.39], [0.63, 0.07, 0.89]))
      model.cylinders.push(
        piece(color, [x, y, -0.16], [0.337, 0.29, 0.337]),
        piece(honey, [x, y + 0.159, -0.16], [0.38, 0.044, 0.38]),
        piece(honey, [x, y - 0.159, -0.16], [0.38, 0.044, 0.38]),
        piece(walnut, [x, y + 0.195, -0.16], [0.093, 0.054, 0.093]),
      )
    })
    return model
  }, [design])
  return <Studio model={rack} />
}

const segments = 16

// Sample the same print as the cloth going through the roller. Each pass
// draws the next strip from the edge to the boat, then the reed packs it.
function Filling({
  motion,
  map,
}: {
  motion: RefObject<LoomPose>
  map: Texture
}) {
  const bed = useRef<Mesh<PlaneGeometry>>(null)
  const pick = useRef<Mesh<PlaneGeometry>>(null)
  useFrame(() => {
    if (!bed.current || !pick.current) return
    const { woven, yarn, packing, sign, shuttle, threading } = motion.current
    const cloth = bed.current.geometry.attributes.uv
    const lead = 0.2 * motion.current.focus
    bed.current.visible = lead > 0 && woven < 1
    pick.current.visible = bed.current.visible && threading
    if (!bed.current.visible) return
    const top = Math.min(1, woven + lead)
    const next = Math.min(1, yarn + lead)
    for (let i = 0; i < 4; i++) cloth.setY(i, i < 2 ? top : woven)
    cloth.needsUpdate = true
    if (!pick.current.visible) return
    const { position, uv } = pick.current.geometry.attributes
    const span = Math.min(1, Math.max(0, 0.5 + (sign * shuttle) / rugWidth))
    const slack = 1 - packing
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const u = sign > 0 ? t * span : 1 - (1 - t) * span
      const sag = Math.sin(t * Math.PI) * span * 0.048
      const y = 0.603 + slack * (0.12 - sag)
      for (let j = 0; j < 2; j++) {
        const index = i + j * (segments + 1)
        position.setXYZ(index, (u - 0.5) * rugWidth, y + (1 - j) * 0.039, 0.759)
        uv.setXY(index, u, next + (0.5 - j) * 0.052)
      }
    }
    position.needsUpdate = uv.needsUpdate = true
  })
  return (
    <>
      <mesh ref={bed} name="loom-web" position={[0, 0.52, 0.748]}>
        <planeGeometry args={[rugWidth, 0.17]} />
        <meshStandardMaterial map={map} roughness={1} />
      </mesh>
      <mesh ref={pick} name="loom-row" frustumCulled={false}>
        <planeGeometry args={[1, 1, segments, 1]} />
        <meshStandardMaterial map={map} roughness={1} />
      </mesh>
    </>
  )
}

export function Loom({
  motion,
  design,
  map,
  working,
  children,
}: {
  motion: RefObject<LoomPose>
  design: RugDesign
  map: Texture
  working: boolean
  children: ReactNode
}) {
  const frame = useRef<Group>(null)
  const warp = useRef<Group>(null)
  useFrame(() => {
    if (!frame.current || !warp.current) return
    const { focus } = motion.current
    const rise = 1.06 * focus
    // Extend both up to the same beam, keeping the feet and roller fixed.
    frame.current.scale.y = 1 + rise / (1.108 - 0.145)
    frame.current.position.y = 0.145 * (1 - frame.current.scale.y)
    warp.current.scale.y = 1 + rise / (1.108 - 0.435)
    warp.current.position.y = 0.435 * (1 - warp.current.scale.y)
  })
  return (
    <>
      <Bobbins design={design} />
      <group ref={frame}>{children}</group>
      <group ref={warp}>
        <Weaving design={design} motion={motion} working={working} />
        {working && <Filling map={map} motion={motion} />}
      </group>
    </>
  )
}
