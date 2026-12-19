import {
  Group,
  Mesh,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { Model } from '../../../three/clay/shaded/model'
import { lighting } from '../../../three/clay/shaded/light'
import { ferry } from './boat'
import { island, type Tide } from './island'
import { water } from './water'
import { waterfront } from './horizon'

import { approach, heightOf, spacing, surface, tilt } from './approach'

export type Harbor = {
  size(width: number, height: number, pixelRatio: number): void
  draw(time: number, aim?: number, castOff?: number): void
  enter(
    rect: DOMRect,
    width: number,
    height: number,
    right: boolean,
    byBoat: boolean,
  ): (t: number, travel: number, cover: number, pass: number) => void
  dispose(): void
}

// Yield between models so a scroll and a tap can paint as the banks are
// built. Nothing is uploaded to the renderer until the first draw.
export function* buildHarbor(
  gl: WebGLRenderer,
  tide: Tide,
): Generator<void, Harbor> {
  const stage = new Scene()
  const models = new Group()
  const view = new OrthographicCamera(-1, 1, 1, -1, 0.1, 104)
  view.position.set(0, 50 * Math.sin(tilt), 50 * Math.cos(tilt))
  view.lookAt(0, 0, 0)
  const image = new WebGLRenderTarget(1, 1)
  const { plane, uniforms } = water(tide, image.texture)
  const finish = lighting()
  finish.morning.value = uniforms.weather.value.x
  const left = island(new Model(finish), 1, tide)
  yield
  const right = island(new Model(finish), -1, tide)
  yield
  const tug = ferry(new Model(finish), tide)
  yield
  const city = waterfront(new Model(finish), tide)
  models.add(city, left.root, right.root, tug.root)
  stage.add(plane, models)

  function resolution(w: number, h: number, ratio: number) {
    const scale = Math.min(ratio, 2, Math.sqrt(1100000 / (w * h)))
    const pixels = Math.round(w * scale),
      rows = Math.round(h * scale)
    gl.setSize(pixels, rows, false)
    gl.setClearColor(0, 0)
    image.setSize(Math.ceil(pixels * 0.59), Math.ceil(rows * 0.59))
  }
  function size(w: number, h: number, ratio: number) {
    resolution(w, h, ratio)
    const height = heightOf(w, h)
    const width = (height * w) / h
    uniformSize(width, height)
  }

  function uniformSize(width: number, height: number) {
    view.left = -width * 0.5
    view.right = -view.left
    view.top = height * (1 - surface)
    view.bottom = -height * surface
    view.updateProjectionMatrix()
    const space = spacing(width)
    left.root.position.x = -space
    right.root.position.x = space
    city.position.z = (-height * (0.579 - surface)) / Math.sin(tilt)
    uniforms.size.value.set(width, height)
    uniforms.bank.value = space
  }

  function drift(t: number, width: number) {
    return (
      Math.sin(t * 0.422) *
      Math.min(0.082 * width, 2.74, Math.max(0.39, 0.27 * width - 5.3))
    )
  }

  function draw(t: number, aim = 0, castOff = 0) {
    const x = drift(t, uniforms.size.value.x)
    left.stir(t, Math.max(-aim, 0))
    right.stir(t, Math.max(aim, 0))
    tug.sail(t, x, castOff)
    uniforms.time.value = t
    uniforms.barge.value.set(x, -tug.root.position.z * Math.sin(tilt))
    paint()
  }

  function enter(
    rect: DOMRect,
    width: number,
    height: number,
    starboard: boolean,
    byBoat: boolean,
  ) {
    const riverWidth = uniforms.size.value.x
    const bank = starboard ? right : left
    const far = starboard ? left : right
    const glide = approach(
      view,
      uniforms,
      bank.root,
      far.root,
      tug.root,
      city,
      rect,
      width,
      height,
      byBoat,
    )
    resolution(width, height, window.devicePixelRatio)
    return (t: number, travel: number, cover: number, pass: number) => {
      const x = drift(t, riverWidth)
      bank.stir(t, 0)
      tug.sail(t, x, byBoat ? 1 : 0)
      uniforms.time.value = t
      glide(travel, cover, pass)
      paint()
    }
  }
  function paint() {
    plane.visible = false
    finish.mirror.value = models.scale.y = -1
    gl.setRenderTarget(image)
    gl.render(stage, view)
    finish.mirror.value = models.scale.y = 1
    plane.visible = true
    gl.setRenderTarget(null)
    gl.render(stage, view)
  }

  function dispose() {
    const gone = new Set()
    stage.traverse((child) => {
      if (child instanceof Mesh && !gone.has(child.geometry)) {
        child.geometry.dispose()
        gone.add(child.geometry)
      }
    })
    finish.clay.dispose()
    finish.lights.dispose()
    plane.material.dispose()
    image.dispose()
    gl.renderLists.dispose()
  }
  return { draw, dispose, size, enter }
}
