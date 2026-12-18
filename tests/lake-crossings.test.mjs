import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Group, Line3, Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { projects, projectAngle, projectPosition } from '../src/lib/projects.ts'
import { beaconMarker, harborZoom } from '../src/components/harbor/framing.ts'
import { approachLotus } from '../src/components/three/framing.ts'
import {
  ascent,
  lakeClear,
  lakeZoom,
  openingHeight,
} from '../src/components/three/launch.ts'
import { miniature } from '../src/components/three/miniatures/collection.ts'
import { parts } from '../src/components/paths/joints.ts'

const views = [
  [1440, 900],
  [390, 844],
  [844, 390],
  [768, 1024],
]
const identity = new Matrix4()

function closeUp(model, index, width, height, time) {
  const aspect = width / height
  const camera = new PerspectiveCamera(43, aspect)
  const plinth = new Group()
  plinth.position.fromArray(projectPosition(index))
  plinth.position.y += ascent(time) * openingHeight(aspect)
  const focus = plinth.position.clone()
  focus.y += 0.83
  const angle = projectAngle(index)
  camera.position.set(0, 2, 12.4)
  plinth.rotation.y = approachLotus(
    camera.position,
    focus,
    new Vector3(0, 0, -1),
    angle,
    aspect,
    1,
  )
  camera.lookAt(focus)
  camera.zoom = 1.24 + 0.88 * time ** 2
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  plinth.add(model.body)
  plinth.scale.setScalar(1.085)
  plinth.updateMatrixWorld()
  return camera
}

test('a tap on a distant flower takes the camera around the central rock', () => {
  for (const [width, height] of views) {
    for (const [i] of projects.entries()) {
      const flower = new Vector3().fromArray(projectPosition(i))
      const orbit = projectAngle(i - 5)
      const start = new Vector3(
        12.4 * Math.sin(orbit),
        1.4,
        12.4 * Math.cos(orbit),
      )
      const eye = start.clone()
      for (let s = 0; s <= 50; s++) {
        approachLotus(
          eye.copy(start),
          flower,
          start.clone().negate().normalize(),
          projectAngle(i),
          width / height,
          s / 50,
        )
        assert(Math.hypot(eye.x, eye.z) > 7)
      }
      assert(eye.distanceTo(flower) > 4)
    }
  }
})

test('a tapped flower across the lake stays in the phone frame throughout the turn', () => {
  const aspect = 390 / 844
  const camera = new PerspectiveCamera(43, aspect)
  const orbit = projectAngle(-1) + 0.31
  const eye = new Vector3(14.7 * Math.sin(orbit), 1.55, 14.7 * Math.cos(orbit))
  const look = new Vector3(
    1.2 * Math.sin(orbit) + 0.14 * Math.cos(orbit),
    -1.24,
    1.2 * Math.cos(orbit) - 0.14 * Math.sin(orbit),
  )
    .sub(eye)
    .normalize()
  for (const id of ['glite', 'marketdata', 'sperasoft']) {
    const index = projects.findIndex((p) => p.id === id)
    const flower = new Vector3().fromArray(projectPosition(index))
    flower.y += 0.83
    const sightline = new Line3(camera.position, flower)
    let clearance = 0
    for (let frame = 0; frame <= 60; frame++) {
      const t = frame / 60
      const direction = look.clone()
      approachLotus(
        camera.position.copy(eye),
        flower,
        direction,
        projectAngle(index),
        aspect,
        t,
      )
      direction.lerp(
        flower.clone().sub(camera.position).normalize(),
        1 - (1 - t) ** 2,
      )
      camera.lookAt(direction.add(camera.position))
      camera.zoom = 1 + 0.76 * t
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const point = flower.clone().project(camera)
      const nearest = sightline.closestPointToPoint(
        new Vector3(),
        true,
        new Vector3(),
      )
      const distance = Math.hypot(nearest.x, nearest.z)
      assert(distance >= clearance - 0.001, id + ' crossed behind the rock')
      clearance = distance
      assert(
        Math.max(Math.abs(point.x), Math.abs(point.y)) < 1,
        id + ' frame ' + frame,
      )
    }
  }
})

test('every flower opens in one draw and closes without changing the model', () => {
  for (const [index, { id, color }] of projects.entries()) {
    const model = miniature(id, color)
    const { body } = model
    const { attributes, index: faces } = body.geometry
    const panels = body.material.uniforms.joints.value
    const ids = new Set(attributes.joint.array)
    assert(ids.has(parts.indexOf('pier')) && ids.has(parts.indexOf('sign')), id)
    assert.equal(attributes.position.count, attributes.joint.count)
    assert.equal(body.children.length, 0)
    assert.equal(body.geometry.groups.length, 0)
    for (let i = 0; i < faces.count; i += 3) {
      const panel = attributes.joint.getX(faces.getX(i))
      assert.equal(attributes.joint.getX(faces.getX(i + 1)), panel, id)
      assert.equal(attributes.joint.getX(faces.getX(i + 2)), panel, id)
    }
    for (const [width, height] of views) {
      const aspect = width / height
      for (const time of [0.11, 0.33, lakeClear]) {
        const camera = closeUp(model, index, width, height, time)
        model.tick(time, 1, 0, 1)
        model.open(time, aspect)
        assert(
          [...ids].some((i) => !panels[i].equals(identity)),
          id,
        )
        for (const i of ids) {
          assert(panels[i].elements.every(Number.isFinite), id)
          assert(panels[i].determinant() > 0, id)
        }
        if (time === lakeClear) {
          const v = new Vector3()
          for (let i = 0; i < attributes.position.count; i++) {
            v.fromBufferAttribute(attributes.position, i)
            if (i >= body.material.uniforms.split.value)
              v.applyMatrix4(body.material.uniforms.actor.value)
            v.applyMatrix4(panels[attributes.joint.getX(i)])
              .applyMatrix4(body.matrixWorld)
              .project(camera)
            assert(
              Math.max(Math.abs(v.x), Math.abs(v.y)) * lakeZoom > 1,
              id + ' ' + width + ' has a piece left on screen',
            )
          }
        }
        model.open(0, aspect)
        assert(
          panels.every((m) => m.equals(identity)),
          id,
        )
        assert.equal(body.geometry.index, faces)
      }
    }
    model.dispose()
  }
})

test('the lamp follows the current camera even when the lake draws before the harbor', () => {
  const travel = { depth: 0, focusAmount: 0 }
  for (const [width, height] of views) {
    const marker = beaconMarker(() => ({ x: 18, y: 28, width, height }), travel)
    marker.offsetX = -width * 0.32
    marker.offsetY = height * 0.05
    marker.zoom = width / 12
    for (const focus of [1, 0.73, 0.4, 0.18, 0]) {
      travel.focusAmount = focus
      travel.depth = focus * 0.747
      const box = marker.getBoundingClientRect()
      const x = 18 + width / 2 - marker.offsetX * (1 - focus)
      const y = 28 + height / 2 - marker.offsetY * (1 - focus)
      assert(Math.abs(box.x + box.width / 2 - x) < 0.001)
      assert(Math.abs(box.y + box.height / 2 - y) < 0.001)
      assert.equal(box.width, 0.74 * harborZoom(marker.zoom, travel.depth))
      assert.equal(box.height, box.width)
    }
  }
})

test('the cat, rug, beacon, planet and flask meet their targets as the room zooms out', () => {
  for (const [id, part, pivot] of [
    ['yandex', 'sign', [0.025, 0.318, 0.06]],
    ['akts', 'front', [0, 0.428, 0.113]],
    ['marketdata', 'front', [0, 0.899, 0]],
    ['sperasoft', 'roof', [0, 0.557, 0]],
    ['lumiprobe', 'front', [0, 0.45, 0]],
  ]) {
    const index = projects.findIndex((p) => p.id === id)
    const model = miniature(id, projects[index].color)
    for (const [width, height] of views) {
      for (const time of [0.34, 0.42, 0.61]) {
        const camera = closeUp(model, index, width, height, time)
        const x = width * (0.33 + 0.32 * time)
        const y = height * (0.6 - time * 0.1)
        const neck = 42
        const labelOffset = id === 'lumiprobe' ? neck * 2 * 0.43 : 0
        const element = {
          style: { width: '81px', getPropertyValue: () => neck + 'px' },
          getBoundingClientRect: () => ({
            left: x - 81,
            right: x + 81,
            top: y - 52 + labelOffset,
            bottom: y + 52 + labelOffset,
            width: 162,
            height: 104,
          }),
        }
        const target = model.aim(model.body, camera, { width, height }, element)
        model.open(time, width / height, target)
        const matrix =
          model.body.material.uniforms.joints.value[parts.indexOf(part)]
        if (id === 'lumiprobe') {
          const fraction = (matrix.elements[0] * 0.88) / target.width
          assert(time === 0.61 ? fraction < 0.02 : fraction > 0.99)
        }
        const p = new Vector3(...pivot)
          .applyMatrix4(matrix)
          .applyMatrix4(model.body.matrixWorld)
          .project(camera)
        assert(Math.abs(((1 + lakeZoom * p.x) * width) / 2 - x) < 0.1, id)
        assert(Math.abs(((1 - lakeZoom * p.y) * height) / 2 - y) < 0.1, id)
      }
    }
    model.dispose()
  }
})
