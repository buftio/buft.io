import { test } from 'node:test'
import assert from 'node:assert/strict'
import { OrthographicCamera, Vector3 } from 'three'
import {
  shots,
  home,
  framing,
  setback,
} from '../src/components/harbor/framing.ts'
import { sail, passingBoat } from '../src/components/harbor/tug-route.ts'

test('the lighthouse picks a near-side tug with room for both flashes', () => {
  for (const [width, height] of [
    [320, 575],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1440, 900],
    [1920, 1080],
  ]) {
    const camera = new OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      0.1,
      80 + setback,
    )
    const shot = shots[2]
    camera.position
      .setFromSphericalCoords(home.radius, shot.phi, shot.theta)
      .add(shot.center)
    camera.lookAt(shot.center)
    camera.updateMatrixWorld()
    const screen = new Vector3()
    for (const fullscreen of [0, 1]) {
      const { x, y, zoom } = framing(
        width,
        height,
        shot.phi,
        fullscreen,
        shot.zoom,
      )
      camera.zoom = zoom
      camera.setViewOffset(width, height, x, y, width, height)
      for (let i = 0; i < 450; i++) {
        const time = i / 10
        const index = passingBoat(camera, time, screen, false)
        for (const delay of [1.17, 1.85]) {
          sail(screen, index, time + delay)
          screen.y += 0.3
          screen.project(camera)
          const label =
            width +
            'px, fullscreen ' +
            fullscreen +
            ', t=' +
            time +
            ', tug ' +
            index
          assert(
            screen.x > (x ? -0.205 : -0.93) &&
              screen.x < 0.93 &&
              Math.abs(screen.y) < 0.85,
            'cropped at ' + label,
          )
          assert(screen.z < -0.15, 'on far side at ' + label)
        }
      }
    }
  }
})

test('each tug and its wake point along the channel, even through the turn', () => {
  const start = new Vector3()
  const end = new Vector3()
  const bow = new Vector3()
  for (let i = 0; i < 450; i++) {
    const yaw = sail(start, 0, i / 10)
    sail(end, 0, i / 10 + 0.001)
    bow.set(Math.cos(yaw), 0, -Math.sin(yaw))
    assert(bow.dot(end.sub(start).normalize()) > 0.9999)
  }
})
