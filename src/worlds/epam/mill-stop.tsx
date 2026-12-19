import { createContext, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3, type Group } from 'three'
import { Pin, type PathPin } from '../../components/paths/pin'

export const MillStop = createContext<PathPin | null>(null)

export function MillPin({ link }: { link: PathPin }) {
  const mark = useRef<Group>(null)
  const last = useMemo(() => new Vector3(), [])
  const point = useMemo(() => new Vector3(), [])

  // Let the tour finish travelling and keep the marker clear of the controls.
  useFrame(({ camera, size: { width, height } }) => {
    const node = mark.current
    if (!node) return
    node.getWorldPosition(point).project(camera)
    const x = ((1 + point.x) * width) / 2
    const y = ((1 - point.y) * height) / 2
    const still = last.x === x && last.y === y && last.z === camera.zoom
    last.set(x, y, camera.zoom)
    const half = MathUtils.clamp(Math.min(width, height) * 0.075, 24, 50)
    const underZoom = width <= 870 && x + half > width - 220
    let top = 106
    if (x - half < 200 || underZoom) top = width <= 760 ? 142 : 165
    if (width < 365 && underZoom) top = 198
    node.visible =
      still &&
      camera.zoom >= 0.075 &&
      x > half &&
      x < width - half - 80 &&
      y > top &&
      y < height - 235
  }, -0.5)

  return (
    <group ref={mark} position={[0, 1.08, 0]} visible={false}>
      <Pin link={link} />
    </group>
  )
}
