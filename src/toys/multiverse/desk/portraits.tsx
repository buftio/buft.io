import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PerspectiveCamera, Vector3, type PointLight } from 'three'
import { candidates } from '@/lib/hiring/candidates'
import { ease, type StageProps } from '../stage/craft'
import { has, number } from '../story/types'

const seal = {
  x: -4.96,
  y: 1.47,
  z: 2.72,
  side: 0.1,
  above: 0.91,
  height: 1.55,
}
const desk = {
  x: 0.67,
  y: 2.19,
  z: -2.5,
  side: -0.52,
  above: 0.27,
  height: 2.24,
}
const chair = {
  x: 4.54,
  y: 1.84,
  z: -3.5,
  side: -0.24,
  above: 0.08,
  height: 1.28,
}

export function Portraits({ run }: StageProps) {
  const light = useRef<PointLight>(null)
  const wide = useRef({ eye: new Vector3(), fov: 0 })
  const shot = useRef({ key: '', at: 0 })

  // Keep the roaming camera's position intact across the cut. Director composes at -5.
  useFrame(({ camera }) => {
    if (!wide.current.fov || !(camera instanceof PerspectiveCamera)) return
    camera.position.copy(wide.current.eye)
    camera.fov = wide.current.fov
    wide.current.fov = 0
  }, -6)
  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return
    const { save, panel, selected, settings } = run.view
    const ready = number(save, 'file') >= candidates.length
    const book = panel === 'book'
    const scene = book
      ? ready
        ? save.work.hire
        : 'files'
      : panel === 'inspect'
        ? selected?.id
        : undefined
    const seat =
      scene === 'structure' || scene === 'aiko'
        ? 1
        : scene === 'route' || scene === 'samuel'
          ? -1
          : 0
    const seated =
      seat && ready && (book || !has(save, seat > 0 ? 'aiko' : 'samuel'))
    const interview = scene === 'files' && !ready && has(save, 'denial2')
    const frame = seated
      ? chair
      : interview
        ? desk
        : scene === 'seal'
          ? seal
          : null
    const key = frame ? String(scene) + panel : ''
    const s = shot.current
    if (s.key !== key) {
      s.key = key
      s.at = run.t
    }
    const warm = light.current!
    if (run.view.beat === 'hire') {
      const shine = settings.reduced ? 1 : ease(run.beatTime, 1.28, 2.57)
      warm.position.set(-0.42 + 1.78 * shine, 2.59, -0.83)
      warm.intensity = 0.49
      return
    }
    if (!frame) {
      warm.position.set(2.51, 3.43, -0.16)
      warm.intensity = save.flame ? 6.4 : 1
      return
    }
    wide.current.eye.copy(camera.position)
    wide.current.fov = camera.fov
    const lift = settings.reduced ? 1 : ease(run.t - s.at, 0.25, 1.68)
    const small = size.width <= 720
    const stacked = small && book
    const side = seat || 1
    const x = frame.x * side
    const { y, z } = frame
    const distance = interview
      ? (book ? 2.66 : 3.47) - 0.25 * lift
      : 1.25 - 0.15 * lift
    camera.position.set(
      x + frame.side * side + 0.12 * lift,
      y + frame.above,
      z + distance,
    )
    camera.lookAt(x, y, z)
    const scale = stacked
      ? 3.34
      : small
        ? 1.34
        : book
          ? Math.max(1, 1.1 / camera.aspect)
          : 1
    const height = (interview && !book ? 3.04 : frame.height) * scale
    camera.fov = (2 * Math.atan((0.5 * height) / distance) * 180) / Math.PI
    camera.updateProjectionMatrix()
    // Shift the lens to centre the subject in the space beside or above the page.
    camera.projectionMatrix.elements[8] =
      book && !small ? Math.min(0.566, 620 / size.width + 0.05) : 0
    camera.projectionMatrix.elements[9] = stacked ? -0.73 : book ? -0.19 : -0.35
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    warm.position.set(x - 0.64, y + 0.61, z + 1.21)
    warm.intensity =
      frame === seal ? 1.37 : (save.flame ? 0.74 : 0.45) + lift * 2.85
  }, -4)
  return <pointLight ref={light} color="#ffbf79" distance={5} />
}
