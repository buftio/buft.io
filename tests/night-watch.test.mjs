import test from 'node:test'
import assert from 'node:assert/strict'
import {
  approachFor,
  newGame,
  fireAhead,
  MUZZLE,
  step,
} from '../src/components/quantori/defense.ts'
import { station, ARENA } from '../src/components/quantori/layout.ts'
import { PerspectiveCamera, Vector3 } from 'three'

test('holding for the same length of time sends the same number of serum drops on a slower display', () => {
  const counts = [120, 60, 50, 30, 24, 20].map((hz) => {
    const game = newGame()
    for (let i = 0; i <= 5 * hz; i++) {
      game.time = i / hz
      fireAhead(game, { x: 0, y: 2, z: 0 })
    }
    return game.darts.length
  })
  assert.deepEqual([...new Set(counts)], [46])
})

test('the widest approaches start in view and clear the top controls', () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [844, 390],
    [1920, 1080],
  ]) {
    const aspect = width / height
    const { position, target, fov, x, y, scale } = station('play', aspect)
    const camera = new PerspectiveCamera(fov, aspect, 0.1, 80)
    camera.position.copy(position)
    camera.zoom = scale
    camera.setViewOffset(width, height, x * width, y * height, width, height)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    const game = newGame()
    const arc = approachFor(aspect)
    game.next = 0
    step(game, 0.01, arc)
    const actor = game.viruses[0]
    const origin = new Vector3(...ARENA)
    for (const big of [false, true])
      for (const angle of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) {
        Object.assign(actor, { angle, big, dist: 7.59 })
        step(game, 0.01, arc)
        const point = new Vector3(actor.x, 0.55, actor.z)
          .add(origin)
          .project(camera)
        assert.ok(Math.abs(point.x) < 0.945, `${width}px, actor at ${point.x}`)
        assert.ok(
          point.y < 0.64 && point.y > -0.84,
          `${width}px, actor at ${point.y}`,
        )
      }
  }
})

test('all five drops leave the same tip, even when aiming diagonally', () => {
  const gun = { x: -1.5, y: 2, z: 0.3 }
  const game = newGame()
  game.aim = 1.3
  game.shotgun = 1
  fireAhead(game, gun)
  assert.equal(game.darts.length, 5)
  for (const dart of game.darts) {
    assert.equal(dart.x, gun.x + Math.cos(game.aim) * MUZZLE)
    assert.equal(dart.z, gun.z - Math.sin(game.aim) * MUZZLE)
    assert.equal(dart.y, gun.y)
  }
  assert.equal(new Set(game.darts.map((dart) => dart.vz)).size, 5)
})
