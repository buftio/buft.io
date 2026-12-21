import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import {
  Color,
  MathUtils,
  Matrix4,
  Vector3,
  type Group,
  type InstancedMesh,
} from 'three'

const { clamp, smoothstep, lerp } = MathUtils
const sand = new Color('#ef9a35')
const sugar = new Color('#fffdf5')

// The two berries left on the shortcake. Follow their tilted surfaces
// so the dust stays put as the sponge squashes under them.
const grains = [-1, 1].flatMap((side) => {
  const x = side < 0 ? -0.095 : 0.092
  const z = side < 0 ? 0.042 : 0.061
  return [-0.57, 0.04, 0.63, 1.24, 1.86, 2.48].map((angle, i) => {
    const seed = i * 2.4 + side
    const latitude = 0.7 + Math.sin(seed) * 0.22
    const at = new Vector3(
      0.096 * Math.cos(latitude) * Math.sin(angle),
      0.123 * Math.sin(latitude),
      0.089 * Math.cos(latitude) * Math.cos(angle),
    ).applyAxisAngle(new Vector3(0, 0, 1), x * 2)
    return {
      at: at.add(new Vector3(x, 0.396, z)),
      side,
      start: 0.19 + 0.05 * Math.cos(seed),
      end: 0.69 + 0.034 * Math.sin(seed),
      spread: 0.16 + 0.105 * Math.cos(i * 4 + side),
      height: 0.54 + 0.17 * Math.sin(seed * 1.7),
      size: 0.013 + 0.004 * Math.cos(seed),
    }
  })
})

export function Sugar({
  phase,
  cake,
}: {
  phase: RefObject<number>
  cake: RefObject<Group | null>
}) {
  const dust = useRef<InstancedMesh>(null)
  const last = useRef(-1)
  const matrix = useMemo(() => new Matrix4(), [])
  const color = useMemo(() => new Color(), [])
  useFrame(() => {
    const mesh = dust.current
    const sponge = cake.current
    const p = phase.current
    if (!mesh || !sponge || last.current === p) return
    last.current = p
    mesh.visible = p > 0.14
    if (!mesh.visible) return
    grains.forEach(({ at, side, start, end, spread, height, size }, i) => {
      const t = clamp((p - start) / (end - start), 0, 1)
      const arc = 4 * t * (1 - t)
      const radius = (size + 0.016 * arc) * smoothstep(t, 0, 0.12)
      matrix
        .makeScale(radius, radius, radius)
        .setPosition(
          lerp(0.14 * side, at.x * sponge.scale.x, t) + side * spread * arc,
          lerp(0.12, at.y * sponge.scale.y + sponge.position.y, t) +
            height * arc,
          lerp(0.06, at.z * sponge.scale.z, t) - side * spread * arc * 0.52,
        )
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(
        i,
        color.lerpColors(sand, sugar, smoothstep(t, 0.31, 0.68)),
      )
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={dust}
      name="PowderedSugar"
      args={[undefined, undefined, grains.length]}
      frustumCulled={false}
      raycast={() => {}}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
