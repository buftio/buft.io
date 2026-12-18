import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setImmediate as tick, setTimeout as later } from 'node:timers/promises'
import { Scene, PerspectiveCamera, RGBFormat, RGBAFormat } from 'three'
import { attachFilm } from '../src/components/three/film.ts'
import { frameSky, lakeSky } from '../src/components/three/sunset.ts'

function stage(alpha = true) {
  const gl = {
    drawingBufferWidth: 877,
    drawingBufferHeight: 1899,
    lost: false,
    getContextAttributes: () => ({ alpha }),
    isContextLost: () => gl.lost,
  }
  const camera = new PerspectiveCamera()
  const scene = new Scene()
  const draws = []
  const compiled = []
  const allocated = []
  let target = null
  const renderer = {
    capabilities: { maxTextureSize: 8192 },
    outputColorSpace: 'srgb',
    autoClear: true,
    info: { autoReset: true },
    getContext: () => gl,
    getRenderTarget: () => target,
    setRenderTarget: (t) => {
      if (t?.texture && t.samples === 0)
        assert.equal(
          t.texture.generateMipmaps,
          false,
          'Do not downsample an empty target',
        )
      target = t
    },
    initRenderTarget: (t) => {
      allocated.push(t)
    },
    compile: (mesh) => compiled.push({ mesh, target }),
    render(mesh) {
      assert.equal(this.autoClear, false)
      assert.equal(this.info.autoReset, false)
      if (target)
        assert.equal(
          target.texture.generateMipmaps,
          true,
          'Downsample the rendered highlights',
        )
      draws.push({ mesh, target })
    },
  }
  // A frame as three draws it: the scene hooks bracket the view.
  const render = () => {
    scene.onBeforeRender(renderer, scene, camera, target)
    const view = target
    scene.onAfterRender(renderer, scene, camera)
    return view
  }
  return { gl, renderer, scene, draws, compiled, allocated, render }
}

test('draw the view into one antialiased frame with a depthless quarter-size glow, reused across frames', () => {
  const { gl, renderer, scene, draws, render } = stage()
  const detach = attachFilm(scene, renderer, 'port')
  const frame = render()
  assert.equal(frame.samples, 4)
  assert.equal(frame.texture.format, RGBAFormat)
  assert.equal(frame.texture.colorSpace, 'srgb')
  assert.deepEqual([frame.width, frame.height], [877, 1899])
  const [glow, print] = draws
  assert.equal(glow.target.width, 220)
  assert.equal(glow.target.height, 475)
  assert.equal(glow.target.depthBuffer, false)
  assert.equal(print.target, null)
  for (const pass of [glow, print])
    assert.equal(pass.mesh.material.uniforms.frame.value, frame.texture)
  assert.equal(renderer.getRenderTarget(), null)
  assert.equal(render(), frame)
  assert.equal(draws.length, 4)
  assert.equal(draws[2].target, glow.target)
  gl.drawingBufferWidth = 1920
  gl.drawingBufferHeight = 1080
  render()
  assert.deepEqual([frame.width, frame.height], [1920, 1080])
  assert.equal(draws[4].target.width, 480)
  assert.equal(draws[4].target.height, 270)
  const disposable = [
    frame,
    glow.target,
    glow.mesh.geometry,
    glow.mesh.material,
    print.mesh.material,
  ]
  const remaining = new Set(disposable)
  for (const object of disposable)
    object.addEventListener('dispose', () => remaining.delete(object))
  detach()
  assert.equal(remaining.size, 0)
  assert.equal(render(), null)
  assert.equal(draws.length, 6)
})

test('link the passes against the targets they draw to and allocate the frame before the first draw', async () => {
  const { gl, renderer, scene, draws, compiled, allocated, render } = stage()
  const detach = attachFilm(scene, renderer, 'lab')
  const [glow, print] = compiled
  assert.equal(compiled.length, 2)
  assert.equal(glow.target.width, 220)
  assert.equal(print.target, null)
  assert.equal(allocated.length, 0)
  assert.equal(renderer.getRenderTarget(), null)
  await later()
  const [frame] = allocated
  assert.equal(frame.width, 877)
  assert.equal(render(), frame)
  assert.equal(draws[0].mesh, glow.mesh)
  assert.equal(draws[1].mesh, print.mesh)
  detach()
  gl.lost = true
  attachFilm(scene, renderer, 'lab')
  await later()
  assert.equal(compiled.length, 2)
  assert.equal(allocated.length, 1)
})

test('an oversized canvas keeps its antialiasing but skips the highlights and releases the glow', () => {
  const { scene, renderer, gl, render, draws } = stage()
  const detach = attachFilm(scene, renderer, 'lake')
  render()
  const glow = draws[0].target
  let freed = 0
  glow.addEventListener('dispose', () => freed++)
  gl.drawingBufferWidth = 5120
  gl.drawingBufferHeight = 2880
  const frame = render()
  render()
  assert.deepEqual([frame.width, frame.height], [5120, 2880])
  assert.equal(freed, 1)
  assert.equal(draws.length, 4)
  assert.deepEqual(
    draws.slice(2).map((d) => d.target),
    [null, null],
  )
  assert.notEqual(draws[2].mesh, draws[1].mesh)
  gl.drawingBufferWidth = 877
  gl.drawingBufferHeight = 1899
  render()
  assert.equal(draws.length, 6)
  assert.equal(draws[4].target.width, 220)
  assert.equal(draws[5].mesh, draws[1].mesh)
  detach()
})

test('skip the carving magnifier, mirror, empty canvas and unsupported buffers while preserving the scene hooks', () => {
  const { gl, renderer, scene, draws, render } = stage(false)
  let count = 0
  function previous() {
    assert.equal(this, scene)
    count++
  }
  scene.onBeforeRender = scene.onAfterRender = previous
  const detach = attachFilm(scene, renderer, 'stone')
  const lens = {}
  renderer.setRenderTarget(lens)
  assert.equal(render(), lens)
  assert.equal(renderer.getRenderTarget(), lens)
  renderer.setRenderTarget(null)
  for (const [w, h] of [
    [0, 0],
    [9000, 200],
  ]) {
    gl.drawingBufferWidth = w
    gl.drawingBufferHeight = h
    assert.equal(render(), null)
  }
  assert.equal(count, 6)
  assert.equal(draws.length, 0)
  gl.drawingBufferWidth = 1200
  gl.drawingBufferHeight = 768
  const frame = render()
  assert.equal(frame.texture.format, RGBFormat)
  assert.equal(frame.texture.internalFormat, 'RGB8')
  detach()
  assert.equal(scene.onBeforeRender, previous)
  assert.equal(scene.onAfterRender, previous)
})

test('a failed offscreen draw leaves the canvas and render flags ready for the next frame', () => {
  const { renderer, scene, render } = stage()
  const detach = attachFilm(scene, renderer, 'lab')
  renderer.info.autoReset = false
  renderer.render = () => {
    throw Error('interrupted')
  }
  assert.throws(render, /interrupted/)
  assert.equal(renderer.getRenderTarget(), null)
  assert.equal(renderer.autoClear, true)
  assert.equal(renderer.info.autoReset, false)
  detach()
})

test('the screen light projects back to the painted disc through phone, landscape and ultrawide crops', () => {
  const sky = lakeSky()
  for (const [aspect, shore] of [
    [390 / 844, 0.114],
    [375 / 638, 0.19],
    [1, 0],
    [1.63, 0],
    [2.4, 0],
  ]) {
    sky.shore.value = shore
    for (const height of [-0.25, 0, 0.16, 0.46]) {
      sky.discHeight.value = height
      sky.daylight.value = height === 0 ? 1 : 0.37
      frameSky(sky, aspect, -0.013)
      const { x, y, z, w } = sky.sun.value
      const crop = sky.crop.value
      const u = x * crop.x + crop.z
      const v = y * crop.y + crop.w
      assert.ok(Math.abs(u - 0.6574) < 1e-7)
      assert.ok(
        Math.abs(v - Math.min(shore, v * 0.36) - (0.6825 + height)) < 1e-7,
      )
      assert.ok(Math.abs(z * crop.y - 0.128) < 1e-7)
      assert.equal(w, sky.daylight.value)
    }
  }
})
