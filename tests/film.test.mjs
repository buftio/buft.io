import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Scene, PerspectiveCamera, RGBFormat, RGBAFormat } from 'three'
import { attachFilm } from '../src/components/three/film.ts'
import { frameSky, lakeSky } from '../src/components/three/sunset.ts'

function stage(alpha = true) {
  const gl = {
    TEXTURE0: 33984,
    drawingBufferWidth: 877,
    drawingBufferHeight: 1899,
    getContextAttributes: () => ({ alpha }),
  }
  const camera = new PerspectiveCamera()
  const scene = new Scene()
  const draws = []
  let target = null
  let active = gl.TEXTURE0
  const renderer = {
    capabilities: { maxTextureSize: 8192 },
    autoClear: true,
    info: { autoReset: true },
    state: {
      activeTexture: (slot) => {
        active = slot
      },
    },
    getContext: () => gl,
    getRenderTarget: () => target,
    setRenderTarget: (t) => {
      if (t?.texture)
        assert.equal(
          t.texture.generateMipmaps,
          false,
          'Do not downsample an empty target',
        )
      target = t
    },
    copyFramebufferToTexture: (frame) => {
      assert.equal(
        active,
        gl.TEXTURE0,
        'The frame copy must not overwrite the glow texture',
      )
      draws.push({ frame })
    },
    render(mesh, view) {
      assert.equal(view, camera)
      assert.equal(this.autoClear, false)
      assert.equal(this.info.autoReset, false)
      if (target)
        assert.equal(
          target.texture.generateMipmaps,
          true,
          'Downsample the rendered highlights',
        )
      // The final shader samples both textures and leaves the glow unit active.
      active = gl.TEXTURE0 + Number(target === null)
      draws.push({ mesh, target })
    },
  }
  const render = () => scene.onAfterRender(renderer, scene, camera)
  return { gl, renderer, scene, draws, render }
}

test('one resolved frame and a depthless quarter-size glow, reused across frames', () => {
  const { gl, renderer, scene, draws, render } = stage()
  const detach = attachFilm(scene, renderer, 'port')
  render()
  const [copy, glow, print] = draws
  assert.equal(copy.frame.format, RGBAFormat)
  assert.deepEqual(copy.frame.image, { width: 877, height: 1899 })
  assert.equal(glow.target.width, 220)
  assert.equal(glow.target.height, 475)
  assert.equal(glow.target.depthBuffer, false)
  assert.equal(print.target, null)
  render()
  assert.equal(draws.length, 6)
  assert.equal(draws[3].frame, copy.frame)
  assert.equal(draws[4].target, glow.target)
  gl.drawingBufferWidth = 1920
  gl.drawingBufferHeight = 1080
  render()
  assert.deepEqual(draws[6].frame.image, { width: 1920, height: 1080 })
  assert.equal(draws[7].target.width, 480)
  assert.equal(draws[7].target.height, 270)
  const disposable = [
    copy.frame,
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
  render()
  assert.equal(draws.length, 9)
})

test('release the full-size copy and glow while an oversized canvas bypasses the effect', () => {
  const { scene, renderer, gl, render, draws } = stage()
  const detach = attachFilm(scene, renderer, 'lake')
  render()
  const freed = []
  for (const t of [draws[0].frame, draws[1].target])
    t.addEventListener('dispose', () => freed.push(t))
  gl.drawingBufferWidth = 5120
  gl.drawingBufferHeight = 2880
  render()
  render()
  assert.equal(freed.length, 2)
  assert.equal(draws.length, 3)
  gl.drawingBufferWidth = 877
  gl.drawingBufferHeight = 1899
  render()
  assert.equal(draws.length, 6)
  assert.deepEqual(draws[3].frame.image, { width: 877, height: 1899 })
  assert.equal(draws[4].target.width, 220)
  detach()
})

test('skip the carving magnifier, mirror, empty canvas and oversized buffers while preserving the scene hook', () => {
  const { gl, renderer, scene, draws, render } = stage(false)
  let count = 0
  function previous() {
    assert.equal(this, scene)
    count++
  }
  scene.onAfterRender = previous
  const detach = attachFilm(scene, renderer, 'stone')
  const lens = {}
  renderer.setRenderTarget(lens)
  render()
  assert.equal(renderer.getRenderTarget(), lens)
  renderer.setRenderTarget(null)
  for (const [w, h] of [
    [0, 0],
    [9000, 200],
    [5120, 2880],
  ]) {
    gl.drawingBufferWidth = w
    gl.drawingBufferHeight = h
    render()
  }
  assert.equal(count, 4)
  assert.equal(draws.length, 0)
  gl.drawingBufferWidth = 1200
  gl.drawingBufferHeight = 768
  render()
  assert.equal(draws[0].frame.format, RGBFormat)
  assert.equal(draws[0].frame.internalFormat, 'RGB8')
  detach()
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
