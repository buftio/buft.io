import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Vector3 } from 'three'
import { projects, projectPosition } from '@/lib/projects'
import type { SceneProps } from '../scene'
import { aboveWords } from './framing'

const positions = projects.map((_, i) => new Vector3(...projectPosition(i)))
const ring = Math.hypot(positions[0].x, positions[0].z)

export function useCreditPosition({
  credits,
  visited,
  active,
  preview,
  selected,
}: SceneProps) {
  const point = useMemo(() => new Vector3(), [])
  const roleCenter = useRef(0)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    const layer = credits.current
    const role = layer?.parentElement?.querySelector('.hero-role')
    if (!layer || !role || active !== -1 || selected !== null) return
    const align = () => {
      const { top, height } = role.getBoundingClientRect()
      roleCenter.current = Math.round(top + height / 2)
      invalidate()
    }
    const observer = new ResizeObserver(align)
    observer.observe(layer)
    observer.observe(role.parentElement!)
    align()
    return () => observer.disconnect()
  }, [active, credits, selected, invalidate])
  useFrame(({ camera, size }) => {
    const labels = credits.current
    if (!labels || selected !== null) return
    camera.updateMatrixWorld()
    const { width, height } = size
    const mobile = aboveWords(size)
    const eye = camera.position
    const radius = Math.hypot(eye.x, eye.z)
    for (const [i, flower] of positions.entries()) {
      const label = labels.children[i] as HTMLAnchorElement
      const featured = i === preview || i === Math.max(active, 0)
      const near = (flower.x * eye.x + flower.z * eye.z) / (radius * ring)
      if (!featured && (!visited.includes(projects[i].id) || near < 0.65)) {
        if (!label.hidden) label.hidden = true
        continue
      }
      point.copy(flower).project(camera)
      const first = mobile && active === -1 && i === 0
      const margin = width < 370 ? 18 : mobile ? 30 : 39
      const edge = Math.ceil(
        projects[i].name.length * 3.8 + (featured ? margin : 15),
      )
      const projected = Math.round(((point.x + 1) * width) / 2)
      const x = first ? Math.min(projected, width - edge) : projected
      const y = Math.round(((1 - point.y) * height) / 2 + (featured ? 13 : 7))
      const gap = roleCenter.current - y
      const baseline = first && height > 685 && gap >= -2 && gap <= 25 ? gap : 0
      const hide =
        near < 0.22 ||
        projected > width ||
        x < (mobile ? edge : width * (y > height * 0.73 ? 0.36 : 0.45)) ||
        x > width - edge ||
        y > height - 48
      if (label.hidden !== hide) label.hidden = hide
      if (hide) continue
      const place = `translate3d(${x}px,${y}px,0) translate(-50%, -50%)`
      if (label.style.transform !== place) label.style.transform = place
      const shift = baseline ? '0px ' + baseline + 'px' : ''
      if (label.style.translate !== shift) label.style.translate = shift
      label.toggleAttribute('data-near', !featured)
    }
  })
}
