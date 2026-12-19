import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, type RefObject } from 'react'
import * as THREE from 'three'
import { redstart } from '../cameos/redstart'
import { glaze } from './lotus/miniatures/glaze'
import type { Ripples } from './ripples'
import type { LakeSky } from './sunset'

export type VisitorButton = RefObject<HTMLButtonElement | null>

const ledge = new THREE.Vector3(-0.863, 0.605, -1.315)
const torso = new THREE.Vector3(0.52, 1.615, -0.07)

export function useVisitor(
  model: THREE.Object3D,
  mixer: THREE.AnimationMixer,
  button: VisitorButton,
  sky: LakeSky,
  ripples: Ripples,
  reduced: boolean,
) {
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)
  const state = useMemo(
    () => ({
      ...redstart(glaze('#ffa83e')),
      wrist: model.getObjectByName('RightHand')!,
      neck: model.getObjectByName('neck')!,
      rest: new THREE.Quaternion(),
      at: new THREE.Vector3(),
      point: new THREE.Vector3(),
      invited: false,
      elapsed: 0,
      turn: 0,
      posed: false,
      last: '',
    }),
    [model],
  )
  useLayoutEffect(() => {
    const hit = button.current
    if (!hit) return
    const call = () => {
      if (hit.hidden) return
      state.invited = !state.invited
      hit.setAttribute('aria-pressed', String(state.invited))
      invalidate()
    }
    hit.addEventListener('click', call)
    scene.add(state.bird)
    return () => {
      hit.removeEventListener('click', call)
      scene.remove(state.bird)
      state.dispose()
    }
  }, [state, scene, button, invalidate])
  useFrame(({ camera, size }, delta) => {
    const { bird, head, paint, neck, wrist, at, point, wings, first, other } =
      state
    const dt = Math.min(0.05, delta)
    if (state.posed) neck.quaternion.copy(state.rest)
    state.posed = false
    if (!reduced) mixer.update(dt)
    const hit = button.current
    bird.visible = !!hit && !hit.hidden
    if (!hit || !bird.visible) return
    const time = sky.time.value
    const was = state.elapsed
    const t = (state.elapsed = reduced
      ? Number(state.invited)
      : THREE.MathUtils.clamp(
          was + ((state.invited ? 1 : -1) * dt) / 1.03,
          0,
          1,
        ))
    if (t !== was && !reduced) {
      if (!t) ripples.add(-1.42, -0.73, 0.6)
      invalidate()
    }
    const hover = hit.matches(':hover, :focus-visible')
    const u = t * t * (3 - 2 * t),
      air = 4 * t * (1 - t)
    const attention = Math.min(1, u + air * 0.98 + (hover ? 0.17 : 0))
    state.turn = reduced
      ? u
      : THREE.MathUtils.damp(state.turn, attention, 7, dt)
    state.rest.copy(neck.quaternion)
    state.posed = true
    neck.rotateY(-0.49 * state.turn)
    neck.rotateX(-0.125 * state.turn - 0.078 * air)

    wrist.getWorldPosition(at)
    at.x -= 0.077
    at.y += 0.126
    at.z -= 0.118
    bird.position.lerpVectors(ledge, at, u)
    bird.position.x -= 0.708 * air
    bird.position.y += 0.839 * air
    bird.position.z += 0.341 * air
    bird.scale.setScalar(
      0.775 * THREE.MathUtils.smoothstep(sky.arrival.value, 0.62, 0.86),
    )
    const dx = (at.x - ledge.x) * 1.5 * air - 0.708 * (4 - 8 * t)
    const dz = (at.z - ledge.z) * 1.5 * air + 0.341 * (4 - 8 * t)
    const direction = state.invited ? 1 : -1
    const heading =
      air > 0.08 ? Math.atan2(-dz * direction, dx * direction) : -0.22
    const turn = heading - bird.rotation.y
    bird.rotation.y +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) *
      (reduced ? 1 : 1 - Math.exp(-15 * dt))
    const dip = reduced ? 0 : Math.max(0, Math.cos(1.14 * time)) ** 28
    head.rotation.y = 0.27 * Math.sin(time * 1.71) - 0.29 * state.turn
    head.rotation.z =
      0.12 + 0.097 * Math.sin(time * 3.7) - 0.44 * dip + 0.2 * state.turn
    wings.visible = air > 0.046
    if (wings.visible) {
      first.rotation.x = 0.25 + 0.86 * (1 - Math.sin(36 * time))
      other.rotation.x = -first.rotation.x
      wings.scale.y = Math.min(1, air * 4)
    }
    paint.uniforms.moon.value = sky.moon.value
    paint.uniforms.attention.value = attention

    const unit =
      (size.height * camera.projectionMatrix.elements[5]) /
      (2 * camera.position.distanceTo(torso))
    point.copy(torso).project(camera)
    const x = Math.round(((1 + point.x) * size.width) / 2 - unit * 0.568)
    const y = Math.round(((1 - point.y) * size.height) / 2 - unit * 0.975)
    point.copy(bird.position)
    point.y += 0.136
    point.project(camera)
    const bx = Math.round(((1 + point.x) * size.width) / 2 - x - 22)
    const by = Math.round(((1 - point.y) * size.height) / 2 - y - 21)
    const width = Math.round(unit * 1.14)
    const key = [x, y, bx, by, width].join('/')
    if (key === state.last) return
    state.last = key
    hit.style.width = width + 'px'
    hit.style.height = Math.round(unit * 1.96) + 'px'
    hit.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
    hit.querySelector('i')!.style.transform =
      'translate3d(' + bx + 'px,' + by + 'px,0)'
    hit.style.visibility = 'visible'
  })
}
