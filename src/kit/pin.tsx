import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { Vector3, type Group } from 'three'

export type PathPin = RefObject<HTMLAnchorElement | null>

// The picture lives in the scene. The link lives next to its canvas, so it
// can receive focus, open in another tab and scroll with the rest of the page.
export function Pin({
  link,
  position,
}: {
  link: PathPin
  position?: [number, number, number]
}) {
  const mark = useRef<Group>(null)
  const point = useMemo(() => new Vector3(), [])
  const last = useRef({
    x: -1,
    y: -1,
    element: null as HTMLAnchorElement | null,
  })
  useLayoutEffect(() => {
    const tracked = last.current
    return () => {
      tracked.element?.removeAttribute('data-pinned')
      tracked.element = null
    }
  }, [link])
  useFrame(({ camera, size }) => {
    const node = mark.current
    const hit = link.current
    if (!node || !hit) return
    let visible = node.visible
    for (let part = node.parent; part && visible; part = part.parent)
      visible = part.visible
    node.getWorldPosition(point).project(camera)
    const x = Math.round(((point.x + 1) * size.width) / 2)
    const y = Math.round(((1 - point.y) * size.height) / 2)
    const before = last.current
    if (
      !visible ||
      !(
        Math.abs(point.z) <= 1 &&
        x >= 0 &&
        y >= 0 &&
        x <= size.width &&
        y <= size.height
      )
    ) {
      if (before.element) {
        before.element.removeAttribute('data-pinned')
        before.element = null
      }
      return
    }
    if (before.element !== hit) {
      before.element = hit
      hit.setAttribute('data-pinned', '')
    } else if (before.x === x && before.y === y) return
    before.x = x
    before.y = y
    hit.style.setProperty('transform', `translate3d(${x}px,${y}px,0)`)
  })
  return <group ref={mark} position={position} />
}
