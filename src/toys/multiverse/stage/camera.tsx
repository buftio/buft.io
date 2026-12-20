'use client'

/**
 * Import cameraBeat from './camera' in a chapter stage. Call once on the
 * change that earns the shot, after closing the panel (never during render).
 *
 * cameraBeat(run, { at: [x, 1, z], distance: 5 })  // push in along the player's view
 * cameraBeat(run, { at: [2, 1, 0], from: [5, 3, 4], seconds: 3 })  // reveal
 *
 * Positions are world coordinates. The camera eases in, holds and returns
 * over two seconds by default. Portrait screens get extra room. A new cue
 * replaces the old one. Moving, turning, zooming, a panel or a story scene
 * cancels it. Reduced motion skips it. Puzzle and input clocks keep running.
 */
export { cameraBeat } from './cast/direction'
import { direct } from './cast/direction'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as T from 'three'
import { attachFilm } from '@/three/canvas/film'
import type { Run } from '../run'
import { projectMarker } from '../markers'
import type { Point } from '../story/types'
import { ease, mix, type StageProps } from './craft'
import { finalCamera } from './ending-camera'
import { input } from './input'
import { meetingShot } from './meeting'
import { revealShot } from './reveal'

const target = new T.Vector3(),
  eye = new T.Vector3()
const p = new T.Vector3()
const portraits: Record<string, number> = {
  skiff: 1.2,
  still: -1.06,
  pillow: 0.56,
  friend: -0.59,
  coals: 0.43,
  ledger: 0.38,
  spinner: 0.71,
  loom: 0.11,
  feast: -0.226,
  float: -1.15,
  spoon: 0.876,
  order: -0.12,
  sandals: 1.06,
  rail: 0.053,
  arch: -0.57,
  lantern: 0.94,
  lamp: 0.274,
  parcel: -0.31,
  lampdesk: 0.54,
  cover: 0.14,
  barge: -0.32,
  greatwall: 0.78,
  child: 0.575,
  queen: 0.11,
  bazaar: -0.36,
  campaign: -1.2,
  compare: -0.52,
  twin: -0.6,
  ark: -0.31,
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
  ladder: 0.366,
  weavers: -0.37,
  gatehouse: -0.21,
  wardgate: -0.34,
  clerk: 1.13,
  seal: 0.66,
  files: 0.58,
  structure: -0.56,
  route: -0.527,
  register: -0.79,
  stamp: -0.74,
  gate: -0.42,
  mint: -0.66,
  net: -0.51,
  kit: 0.32,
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
          mix(small ? 13.86 : 11.3, small ? 16.12 : 9.96, k),
        )
        target.set(0.3 * k, mix(0.16, 0.73, k), 0)
        fov = small ? 69 : 44
        break
      }
      case 2: {
        const k = settings.reduced ? (time < 26 ? 0.18 : 0.947) : s(18, 30)
        eye.set(mix(1.26, 0.39, k), mix(0.647, 1.42, k), mix(3.47, 2.63, k))
        target.set(
          mix(0.036, -0.064, k),
          mix(0.245, 1.253, k),
          mix(1.24, 0.276, k),
        )
        fov = small ? 48 : 36
        break
      }
      case 3:
        eye.set(0.18, 2.6, 1)
        target.set(0.1, 2.6, 0)
        break
      case 4:
        eye.set(small ? 0.32 : 1.4, small ? 5.3 : 3.43, small ? 17.71 : 10.67)
        target.set(0.13, 0.04, -0.1)
        fov = small ? 69 : 40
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
  } else if (mode === 'end' || run.view.beat === 'return') {
    fov = finalCamera(run, small, eye, target)
  } else if (panel === 'encounter' && save.chapter === 6) {
    eye.set(0, small ? 20.7 : 16.45, small ? 14.2 : 11.25)
    target.set(0, 0.35, -0.53)
    fov = small ? 52 : 44
  } else if (run.view.beat === 'loom') {
    const k = settings.reduced ? 0.52 : ease(run.beatTime, 0, 7.32)
    eye.set(0.59 - 2.61 * k, 2.118 + 1.71 * k, (small ? 4.14 : 2.19) - k * 1.7)
    target.set(-0.61, 1.48 - 0.478 * k, -3.03)
    fov = small ? 52 : 42
  } else if (run.view.beat === 'meet') {
    fov = meetingShot(
      eye,
      target,
      settings.reduced ? 3.88 : run.beatTime,
      small,
    )
  } else if (run.view.beat === 'hire') {
    const k = settings.reduced ? 1 : ease(run.beatTime, 0, 2.74)
    eye.set(
      0.081 + 0.413 * k,
      (small ? 5.51 : 4.04) - 0.31 * k,
      0.756 - 0.416 * k,
    )
    target.set(0.481, 1.881, -0.427 - 0.112 * k)
    fov = small ? 54 : 32
  } else if (run.view.beat === 'cake') {
    const k = settings.reduced ? 0.69 : ease(run.beatTime, 1, 7.23)
    eye.set(5.81 - 1.03 * k, 2.03 + 5.81 * k, (small ? 6.32 : 4.91) - 0.28 * k)
    target.set(5.31, 1.193 - 0.32 * k, 1.51)
    fov = small ? 53 : 35 + k * 14
  } else if (run.view.beat === 'child') {
    const k = settings.reduced ? 0.22 : ease(run.beatTime, 0, 5)
    eye.set(-4.11 - k * 1.128, 1.59 - 0.511 * k, -0.29 - 0.44 * k)
    target.set(-6.41, 0.85, -3.64)
    fov = small ? 55 : 37
  } else if (run.view.beat === 'twin') {
    if (shot < 3) {
      const k = settings.reduced ? 1 : ease(run.beatTime, 0, 1.32)
      eye.set(
        0.34 + 0.084 * k,
        0.047 - 0.11 * k,
        (small ? 1.65 : 1.34) - 0.11 * k,
      )
      target.set(0.066, -0.238, 0.025)
      fov = small ? 54 : 36
    } else fov = revealShot(eye, target, run, small)
  } else if (run.view.beat === 'embrace') {
    const k = settings.reduced ? 0.63 : ease(run.beatTime, 0, 6.5)
    eye.set(1.42 - 2.68 * k, 1.72 - 0.34 * k, (small ? 6.72 : 5.8) - 1.32 * k)
    target.set(0.18, 1.24 + 0.11 * k, 1.86)
    fov = small ? 52 : 34
  } else if (run.view.beat === 'maw' || run.view.beat === 'ring') {
    const k = settings.reduced ? 0.5 : ease(run.beatTime, 0, 7.13)
    eye.set(
      -3.23 + 2.53 * k,
      3.31 + 1.052 * k,
      (small ? 4.68 : 3.52) - k * 1.48,
    )
    target.set(-1.65, 1.37, -0.39)
    fov = small ? 53 : 41
  } else if (run.view.beat === 'bird') {
    const k = settings.reduced ? 0.71 : ease(run.beatTime, 0, 5.52)
    eye.set(4.26 - 0.91 * k, 1.29 + 0.53 * k, 0.05 - 1.09 * k)
    target.set(3.49, 1.09, -2.48)
    fov = 40
  } else if (run.view.beat === 'glass') {
    const k = settings.reduced ? 0.65 : ease(run.beatTime, 0, 5.61)
    eye.set(3.27 + 1.38 * k, 3.24 - 0.94 * k, 2.71 - 2.62 * k)
    target.set(4.15, 1.78, -1.95)
    fov = small ? 58 : 42
  } else if (run.view.beat === 'stripe') {
    const k = settings.reduced ? 0.56 : ease(run.beatTime, 0, 4.65)
    eye.set(2.19 - 0.84 * k, 1.96, 1.48 - k * 1.73)
    target.set(1.63, 1.43, -2.76)
    fov = small ? 62 : 45
  } else if (run.view.beat === 'beacon') {
    const k = settings.reduced ? 0.54 : ease(run.beatTime, 0, 5.84)
    eye.set(-5.38 + 8.81 * k, 3.68 + 2.83 * k, 1.73 + 5.61 * k)
    target.set(-0.88, 4.39 - 1.18 * k, -3.93)
    fov = small ? 62 : 45
  } else if (run.view.beat === 'kick' && !settings.reduced) {
    const k = ease(run.beatTime, 0.35, 2.65)
    const r = ease(run.beatTime, 2.6, 5)
    const v = 4.5 - 10 * k
    eye.set(-4.8 - 0.75 * r, 1.45 + 1.1 * k + 1.97 * r, v + 2.8 + 3 * r)
    target.set(0, 1.2 + 1.3 * k + 2 * Math.sin(k * Math.PI), v)
    fov = small ? 64 : 48
  } else {
    const h = run.hero
    const z = small ? 1.14 : 1
    const focus = !!selected && panel === 'inspect' && !settings.reduced
    const from = h.at
    const at = focus ? selected.at : from
    const page = focus && selected.id.startsWith('print-')
    const hand =
      focus &&
      ['sandals', 'spoon', 'order', 'float', 'kit', 'parcel'].includes(
        selected.id,
      )
    const detail = hand || page
    const shotAngle = focus
      ? page
        ? h.yaw
        : (portraits[selected.id] ?? h.yaw)
      : h.yaw
    const approach = Math.atan2(from[0] - at[0], from[1] - at[1])
    const offset = Math.atan2(
      Math.sin(shotAngle - approach),
      Math.cos(shotAngle - approach),
    )
    const angle =
      hand && Math.abs(offset) < 0.632
        ? shotAngle + (offset < 0 ? -1 : 1) * (0.632 - Math.abs(offset))
        : shotAngle
    const inspect = detail ? 0.92 : focus ? 0.65 : 0
    const pitch = page
      ? 1.01
      : hand
        ? selected.id === 'order'
          ? 0.372
          : 0.83
        : focus
          ? selected.id === 'rail' || selected.id === 'feast'
            ? 0.704
            : 0.49
          : h.pitch
    const distance =
      (focus
        ? detail
          ? 4.54
          : Math.min(h.distance, 7.1 + selected.radius * 1.24)
        : h.distance) * z
    const lift = focus
      ? selected.id === 'dock'
        ? 1.42
        : Math.min(2.85, selected.height) * 0.43
      : 1.02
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
  const reserved: Point[] = []
  for (const o of run.area.spots) {
    const node = document.getElementById('mv-' + o.id)
    if (!node) continue
    p.set(o.at[0], o.height + 0.35, o.at[1]).project(camera)
    const active =
      run.area.task.targets.includes(o.id) ||
      (o.id.startsWith('print-') &&
        !run.view.save.flags.includes('copy-' + run.view.save.chapter))
    const behind = p.z > 1
    const dx = (behind ? -p.x : p.x) * width * 0.5
    const dy = (behind ? p.y : -p.y) * height * 0.5
    const {
      x: left,
      y: pos,
      off,
      below,
    } = projectMarker(width, height, dx, dy, behind, active ? reserved : [])
    if (active) reserved.push([left, pos])
    node.style.visibility = off && !active ? 'hidden' : 'visible'
    if (off && !active) continue
    const edge = String(off)
    const side = left < 116 ? 'left' : left > width - 116 ? 'right' : ''
    if (node.dataset.edge !== edge) node.dataset.edge = edge
    if (node.dataset.side !== side) node.dataset.side = side
    node.style.setProperty('--label-top', below ? '41px' : 'auto')
    node.style.transform =
      'translate3d(' + left.toFixed(1) + 'px,' + pos.toFixed(1) + 'px,0)'
    if (off) node.style.setProperty('--bearing', Math.atan2(dy, dx) + 'rad')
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
    const aspect = size.width / size.height
    const fov = compose(run, aspect)
    direct(run, eye, target, aspect)
    const key = mode + c + '-' + shot + '-' + (run.view.beat ?? '')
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
