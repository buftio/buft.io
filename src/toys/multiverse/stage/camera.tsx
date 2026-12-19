'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as T from 'three'
import { attachFilm } from '@/three/canvas/film'
import type { Run } from '../run'
import { ease, mix, type StageProps } from './craft'
import { input } from './input'

const target = new T.Vector3(),
  eye = new T.Vector3()
const p = new T.Vector3()
const portraits: Record<string, number> = {
  table: 0.96,
  dock: 0.14,
  piglet: 0.57,
  bed: -0.77,
  researcher: -0.43,
  juggler: 0.62,
  beads: 0.22,
  amber: 0.45,
  indigo: 0.14,
  rose: -0.15,
  lens: -0.54,
  clerk: 1.13,
  seal: 0.66,
  files: 0.58,
  structure: -0.56,
  route: 0.59,
  register: -0.79,
  stamp: -0.74,
  gate: -0.42,
  mint: -0.66,
  net: -0.51,
  kit: 0.32,
  rail: 0.27,
  wire: -0.41,
  ship: -0.59,
  signal: -0.69,
  hollow: -0.64,
  clock: -0.78,
}
function compose(run: Run, aspect: number) {
  const { mode, shot, settings, save, panel, selected } = run.view
  const small = aspect < 1
  const start = mode === 'intro' || (mode === 'end' && save.ending === 'watch')
  let fov = 39
  const t = settings.reduced ? 0 : run.t
  const time = run.since
  if (mode === 'title') {
    const offset = small ? 0 : Math.min(2.55, aspect * 0.982)
    eye.set(
      0.54 + 0.31 * Math.sin(t * 0.067),
      small ? 1.13 : 1.42,
      small ? 7.11 : 7.38,
    )
    target.set(-offset, small ? 1.22 : 1.32, -0.05)
    fov = small ? 49 : 41
  } else if (start) {
    const s = (a: number, b: number) =>
      settings.reduced ? 0.56 : ease(time, a, b)
    switch (shot) {
      case 0:
      case 1: {
        const k = s(7, 17.9)
        eye.set(
          0.94 * k,
          mix(-0.32, 2.02, k),
          mix(11.3, small ? 10.61 : 8.88, k),
        )
        target.set(0.3 * k, mix(0.16, 0.73, k), 0)
        fov = small ? 56 : 44
        break
      }
      case 2: {
        const k = s(18, 30)
        eye.set(mix(1.73, 0.39, k), mix(0.84, 1.42, k), mix(3, 2.63, k))
        target.set(
          mix(0.235, -0.064, k),
          mix(0.42, 1.253, k),
          mix(0.92, 0.276, k),
        )
        fov = small ? 48 : 36
        break
      }
      case 3:
        eye.set(0.18, 2.6, 1)
        target.set(0.1, 2.6, 0)
        break
      case 4:
        eye.set(1.4, 3.43, small ? 14 : 10.28)
        target.set(0.13, 0.04, -0.1)
        fov = small ? 58 : 40
        break
      case 5: {
        const k = s(52, 64)
        eye.set(1.67 - 0.91 * k, 2.11 + 4.96 * k, 3.18 - 0.42 * k)
        target.set(0.79, 0.33 - 0.78 * k, 1.39 + 1.04 * k)
        fov = 49
        break
      }
      default: {
        const k = s(64, 76)
        eye.set(0.32, 4.7 - 5 * k, small ? 9.18 : 7.05)
        target.set(-1.92 + 3.84 * k, 0.21 + 0.43 * k, 0)
        fov = 44
      }
    }
  } else if (panel === 'encounter' && save.chapter === 6) {
    eye.set(0, small ? 20.7 : 16.45, small ? 14.2 : 11.25)
    target.set(0, 0.35, -0.53)
    fov = small ? 52 : 44
  } else if (run.view.beat === 'bird' && !settings.reduced) {
    const k = ease(run.beatTime, 0, 5.52)
    eye.set(4.26 - 0.91 * k, 1.29 + 0.53 * k, 0.05 - 1.09 * k)
    target.set(3.49, 1.09, -2.48)
    fov = 40
  } else if (run.view.beat === 'glass' && !settings.reduced) {
    const k = ease(run.beatTime, 0, 5.61)
    eye.set(3.27 + 1.38 * k, 3.24 - 0.94 * k, 2.71 - 2.62 * k)
    target.set(4.15, 1.78, -1.95)
    fov = small ? 58 : 42
  } else if (run.view.beat === 'stripe' && !settings.reduced) {
    const k = ease(run.beatTime, 0, 4.65)
    eye.set(2.19 - 0.84 * k, 1.96, 1.48 - k * 1.73)
    target.set(1.63, 1.43, -2.76)
    fov = small ? 62 : 45
  } else if (run.view.beat === 'beacon' && !settings.reduced) {
    const k = ease(run.beatTime, 0, 5.84)
    eye.set(-9.14 + 11.85 * k, 2.45 + 3.87 * k, 2.87 + 4.81 * k)
    target.set(-1.04, 3.6, -3.82)
    fov = small ? 62 : 45
  } else if (run.view.beat === 'kick' && !settings.reduced) {
    const k = ease(run.beatTime, 0.35, 2.65)
    const r = ease(run.beatTime, 2.6, 5)
    const v = 4.5 - 10 * k
    eye.set(-4.8 - 3.1 * r, 1.45 + 1.1 * k + 2.5 * r, v + 2.8 + 3 * r)
    target.set(0, 1.2 + 1.3 * k + 2 * Math.sin(k * Math.PI), v)
    fov = small ? 64 : 48
  } else {
    const h = run.hero
    const z = small ? 1.14 : 1
    const focus = !!selected && panel === 'inspect' && !settings.reduced
    const from = h.at
    const at = focus ? selected.at : from
    const angle = focus ? (portraits[selected.id] ?? h.yaw) : h.yaw
    const inspect = focus ? 0.65 : 0
    const pitch = focus ? Math.min(0.49, h.pitch) : h.pitch
    const distance =
      (focus
        ? Math.min(h.distance, 7.1 + selected.radius * 1.24)
        : h.distance) * z
    const lift = focus ? Math.min(2, selected.height) * 0.43 : 1.02
    target.set(mix(from[0], at[0], inspect), lift, mix(from[1], at[1], inspect))
    const d = distance * Math.cos(pitch)
    eye.set(
      target.x + Math.sin(angle) * d,
      target.y + Math.sin(pitch) * distance,
      target.z + Math.cos(angle) * d,
    )
    fov = small ? 51 : 39
    if (mode === 'travel' && !settings.reduced) {
      const k = ease(time, 0, 3.2)
      eye.y += k * 4.3
      eye.z -= k * d * 0.65
      fov += k * 13
    }
  }
  return fov
}
function placeMarkers(
  run: Run,
  camera: T.Camera,
  width: number,
  height: number,
) {
  for (const o of run.area.spots) {
    const node = document.getElementById('mv-' + o.id)
    if (!node) continue
    p.set(o.at[0], o.height + 0.35, o.at[1]).project(camera)
    const x = (p.x * 0.5 + 0.5) * width,
      y = (0.5 - p.y * 0.5) * height
    const active = run.area.task.targets.includes(o.id)
    const small = width < 710
    const top = small ? 123 : 108,
      bottom = height - (small ? 121 : 125)
    const off = p.z > 1 || x < 32 || x > width - 32 || y < top || y > bottom
    node.style.visibility = off && !active ? 'hidden' : 'visible'
    node.dataset.edge = off ? 'true' : 'false'
    const left = Math.max(29, Math.min(width - 29, x))
    const pos = Math.max(top, Math.min(bottom, y))
    node.style.transform =
      'translate3d(' + left.toFixed(1) + 'px,' + pos.toFixed(1) + 'px,0)'
    if (off)
      node.style.setProperty('--bearing', Math.atan2(y - pos, x - left) + 'rad')
  }
}
export function Director({ run, low }: StageProps & { low: boolean }) {
  const { camera, gl, scene } = useThree()
  const last = useRef('')
  const look = useRef(new T.Vector3())
  const c = run.view.save.chapter
  useEffect(() => input(run, gl.domElement, camera), [camera, gl, run])
  useEffect(
    () =>
      low
        ? undefined
        : attachFilm(
            scene,
            gl,
            c === 0 || c === 10 ? 'lake' : c === 1 ? 'cafe' : 'port',
          ),
    [scene, gl, low, c],
  )
  useEffect(() => {
    run.update({ ready: true })
    const lost = (event: Event) => {
      event.preventDefault()
      run.update({ flat: true })
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [run, gl])
  useFrame(({ size, camera }, dt) => {
    if (!(camera instanceof T.PerspectiveCamera)) return
    const { mode, settings, shot } = run.view
    const fov = compose(run, size.width / size.height)
    const key = mode + c + '-' + shot
    const amount =
      last.current !== key || settings.reduced || mode !== 'play'
        ? 1
        : 1 - Math.exp(-dt * 8)
    camera.fov = mix(camera.fov, fov, amount)
    camera.position.lerp(eye, amount)
    look.current.lerp(target, amount)
    camera.lookAt(look.current)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (mode === 'play' && !run.view.panel)
      placeMarkers(run, camera, size.width, size.height)
    last.current = key
  }, -5)
  return null
}
