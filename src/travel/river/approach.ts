import type { Group, OrthographicCamera } from 'three'
import type { water } from './water'
import { ease, unfold } from './unfold'

export const tilt = 0.335
export const surface = 0.427
export const heightOf = (width: number, height: number) =>
  Math.max(10.58, (17 * height) / width)
export const spacing = (width: number) => Math.min(width * 0.277, 12.66)

type Sky = ReturnType<typeof water>['uniforms']
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Match every point of the original river before raising the camera to
// full screen. Pan in pixels so a narrow screen never loses the building.
export function approach(
  view: OrthographicCamera,
  sky: Sky,
  bank: Group,
  other: Group,
  boat: Group,
  city: Group,
  rect: DOMRect,
  width: number,
  height: number,
  ferry: boolean,
) {
  const unit = rect.height / heightOf(rect.width, rect.height)
  const baseline = height - rect.bottom + rect.height * surface
  const origin = bank.position.x
  const sway = bank.rotation.y
  const size = bank.scale.x
  const dock = Math.min(width / 5.46, height / 5.1)
  const direction = Math.sign(origin)
  const open = unfold(bank)
  return (travel: number, cover: number, pass: number) => {
    const turn = ease(travel)
    const pan = ease(travel * (ferry ? 1 : 1.17))
    const entry = ease(pass)
    const u = mix(unit, dock, turn) * (1 + entry * 1.24)
    const horizon = mix(baseline, height * 0.5 - 1.9 * u, turn)
    const band = mix(rect.height, Math.min(height, width * 1.52), cover)
    const h = band / u,
      w = width / u
    const angle = mix(tilt, 0.103, turn)
    view.position.set(0, 50 * Math.sin(angle), 50 * Math.cos(angle))
    view.lookAt(0, 0, 0)
    view.left = -w / 2
    view.right = w / 2
    view.top = (height - horizon) / u
    view.bottom = -horizon / u
    view.updateProjectionMatrix()
    bank.position.x = (origin * (1 - pan) * unit) / u
    bank.rotation.y = sway * (1 - turn)
    bank.scale.setScalar(mix(size, 1, turn))
    other.position.x = bank.position.x - 2 * origin

    // The tug follows the same arc as the camera and banks into the jetty.
    // It passes under the camera before the set opens.
    const sail = ferry ? ease(travel * 1.5) : 0
    const alongside = ease((travel - 0.58 + pass) / 0.71)
    const wake = bank.position.x - origin + boat.position.x * (1 - sail)
    boat.position.x = mix(
      wake + sail * (origin - 1.74),
      -direction * (0.5 * w + 3.4),
      alongside,
    )
    boat.position.z += turn * (ferry ? 5.7 : 10) + alongside * 8
    boat.rotation.z += sail * 0.066 * (1 - alongside)
    boat.rotation.y += sail * 0.68
    boat.visible = alongside < 1
    const sink = Math.sin(angle)
    city.scale.setScalar(
      ((1 - ease((travel - 0.5) * 2)) * Math.sqrt(band / rect.height) * unit) /
        u,
    )
    city.position.x = -direction * turn * 3.1 * city.scale.x
    city.position.z = (-h * (0.579 - surface)) / sink
    city.position.y = 0
    city.visible = travel < 0.985
    const show = ease(pass / 0.54)
    sky.windowBox.value.set(height / band, surface - horizon / band, show)
    sky.size.value.set(w, h)
    sky.barge.value.set(boat.position.x, -boat.position.z * sink)
    sky.bank.value = Math.abs(bank.position.x)
    open(pass, w / 2, height / (2 * u))
  }
}
