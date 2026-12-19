import { Euler, Matrix4, Vector3, type Camera, type Mesh } from 'three'
import { ease } from '../../../three/clay/joints.ts'
import {
  ascent,
  bottleFill,
  lakeZoom,
  openingHeight,
  type LandingMarker,
} from '../launch.ts'
import type { ProjectId } from '../../../lib/projects.ts'

type Point = [number, number, number]
const zero: Point = [0, 0, 0]

export function landing(id: ProjectId) {
  const center = new Vector3()
  const target = { center, width: 0, height: 0 }
  return (
    body: Mesh,
    camera: Camera,
    size: { width: number; height: number },
    element: LandingMarker,
  ) => {
    const box = element.getBoundingClientRect()
    if (
      !box.width ||
      !box.height ||
      box.bottom < 0 ||
      box.top > size.height ||
      box.right < 0 ||
      box.left > size.width
    )
      return
    body.localToWorld(center.set(0, 0.48, 0.1))
    center.applyMatrix4(camera.matrixWorldInverse)
    const pixels =
      (lakeZoom *
        size.height *
        camera.projectionMatrix.elements[5] *
        body.matrixWorld.getMaxScaleOnAxis()) /
      (-2 * center.z)
    center.applyMatrix4(camera.projectionMatrix)
    const x = box.left + box.width / 2
    let y = box.top + box.height / 2
    let { width, height } = box
    if (id === 'lumiprobe' && element.style) {
      const scale = width / parseFloat(element.style.width)
      const neck = scale * parseFloat(element.style.getPropertyValue('--neck'))
      if (!neck) return
      y -= neck * 0.43
      width = neck * 0.89
      height = neck * 1.45
    }
    center.x = ((2 * x) / size.width - 1) / lakeZoom
    center.y = (1 - (2 * y) / size.height) / lakeZoom
    body.worldToLocal(center.unproject(camera))
    target.width = width / pixels
    target.height = height / pixels
    return target
  }
}

type Target = { center: Vector3; width: number; height: number }

export function opening(id: ProjectId, panels: Matrix4[]) {
  const [base, west, east, roof, front, actor] = panels
  const angles = new Euler()
  const shift = new Vector3()
  const origin = new Vector3()
  function move(panel: Matrix4, x: number, y: number, z: number) {
    shift.setFromMatrixPosition(panel)
    panel.setPosition(shift.add(origin.set(x, y, z)))
  }
  function turn(
    matrix: Matrix4,
    t: number,
    hinge: Point,
    travel: Point,
    rotate: Point = zero,
    grow = 0,
  ) {
    const [pitch, yaw, roll] = rotate
    matrix.makeRotationFromEuler(angles.set(pitch * t, yaw * t, roll * t))
    if (grow) matrix.scale(shift.setScalar(1 + grow))
    origin.fromArray(hinge).applyMatrix4(matrix)
    shift.fromArray(travel).multiplyScalar(t).sub(origin)
    matrix.setPosition(origin.fromArray(hinge).add(shift))
  }

  function join(
    panel: Matrix4,
    t: number,
    point: Point,
    target: Target,
    span: number,
    height?: number,
    fraction = 1,
  ) {
    const scale = (target.width * fraction) / span
    const stretch = height ? (target.height * fraction) / height : scale
    panel.makeScale(
      1 + t * (scale - 1),
      1 + t * (stretch - 1),
      1 + t * (scale - 1),
    )
    origin.fromArray(point).applyMatrix4(panel)
    shift.fromArray(point).lerp(target.center, t).sub(origin)
    panel.setPosition(shift)
  }

  function sides(width: number, t: number, yaw: number, roll: number) {
    turn(west, t, [-0.42, 0.22, 0], [-width, 0.09, 0.47], [0, -yaw, roll])
    turn(east, t, [0.42, 0.22, 0], [width, 0.09, 0.47], [0, yaw, -roll])
  }

  return (time: number, aspect: number, target?: Target) => {
    if (!time) {
      for (const matrix of panels) matrix.identity()
      return
    }
    const lift = ease(time / 0.8)
    const part = ease((time - 0.054) / 0.77)
    const drop = ascent(time)
    const pass = ease((time - 0.1) / 0.76)
    const settle = ease((time - 0.06) / 0.246)
    const height = openingHeight(aspect)
    const width = 0.94 + 1.16 * Math.max(1, aspect)
    const radius = Math.max(width, height)
    turn(base, drop, zero, [0, -height, 0], [0.19, 0, 0])
    switch (id) {
      case 'glite': {
        const rim: Point = [-0.063, 0.435, 0]
        turn(base, drop, rim, [0.94, -height * 1.2, 0.58], [0.85, 0.18, -0.62])
        actor.copy(base)
        const tip = ease(time / 0.61)
        turn(
          front,
          tip,
          rim,
          [0, 0.142, 0.24],
          [1.38, 0, 0],
          radius * 2.2 * pass,
        )
        move(front, 0, 0, 0.56 * ease((time - 0.17) / 0.43))
        break
      }
      case 'quantori':
        sides(width, part, 0.48, 0.96)
        turn(
          roof,
          pass,
          [0, 0.632, 0],
          [0, -0.05, 0.36],
          [-0.14, 0, -0.77],
          radius * 2.2 * pass,
        )
        turn(
          actor,
          lift,
          [0, 0.638, 0],
          [0.52, height, 1.25],
          [0.08, 2.95, 1.27],
          0.91 * lift,
        )
        move(actor, 0, 0, 0.39 * ease(time / 0.3))
        break
      case 'yandex':
        turn(
          west,
          lift,
          [-0.36, 0.13, -0.114],
          [-width, 0.8, 0.52],
          [-0.06, 0.22, 1.11],
        )
        roof.copy(west)
        if (target) join(front, settle, [0.025, 0.318, 0.06], target, 0.91)
        else front.copy(base)
        actor.copy(front)
        break
      case 'akts':
        sides(width, part, 0.78, 0.57)
        turn(roof, lift, [0, 0.842, 0], [0, height, 0.42], [-0.25, 0, 0])
        if (target) join(front, settle, [0, 0.428, 0.113], target, 0.71, 0.592)
        else front.copy(base)
        turn(actor, lift, [0, 0.71, 0], [width, 0.54, 0.69], [0.12, 0, 0.26])
        break
      case 'marketdata': {
        const lamp: Point = [0, 0.899, 0]
        if (target) {
          const flash = Math.sin(Math.PI * ease(time / 0.365))
          join(front, settle, lamp, target, 0.45)
          turn(roof, flash, lamp, [-0.14, 0.28, 0.05], [-0.16, 1.62, 0.29])
          roof.premultiply(front)
          actor.copy(front)
        } else {
          front.copy(base)
          turn(roof, lift, lamp, [0, height, 0.56], [-0.34, 2.1, 0])
          actor.copy(roof)
        }
        return origin.fromArray(lamp).applyMatrix4(actor)
      }
      case 'epam':
        turn(
          east,
          lift,
          [0.15, 0.13, 0],
          [width, height * 0.49, 0.36],
          [0, -0.73, -0.58],
        )
        actor.copy(east)
        turn(
          front,
          part,
          [-0.15, 0.33, 0],
          [-width, 0.14, 0.93],
          [0.58, 0.03, 0.15],
        )
        break
      case 'sperasoft':
        if (target) join(roof, settle, [0, 0.557, 0], target, 0.932)
        else turn(roof, part, [0, 0.557, 0], [width * 0.72, height, 0.12])
        front.copy(roof)
        turn(
          actor,
          part,
          [0.22, 0.48, 0.71],
          [-width, height * 0.94, 1.18],
          [-0.8, 4.67, 0.2],
          1.2 * part,
        )
        move(actor, 0, 0, 0.36 * ease(time / 0.2))
        break
      case 'kontur':
        sides(width, part, 1.24, 0)
        turn(roof, lift, [0, 0.78, -0.3], [0, height, 0.33], [-0.53, 0, 0])
        turn(
          actor,
          lift,
          [0, 1.1, -0.11],
          [0.34, height * 1.14, 0.67],
          [Math.PI * 2, 0.22, 0.31],
        )
        front.copy(base)
        break
      case 'lumiprobe': {
        const pop = 1 - (1 - Math.min(1, time / 0.72)) ** 2
        const drop = 1 - 0.99 * bottleFill(time) ** 3
        if (target) join(front, settle, [0, 0.45, 0], target, 0.88, 0.87, drop)
        else front.copy(base)
        turn(roof, pop, [0, 0.88, 0], [-0.68, height, 0.71], [0.33, 0, 1.62])
        turn(
          actor,
          pass,
          [0.225, 1, 0.185],
          [width, 0.41, 1.16],
          [0.11, 0, -0.56],
          1.97 * pass,
        )
        move(actor, 0, -0.39 * Math.sin(pass * Math.PI), 0)
        break
      }
      default:
        id satisfies never
    }
  }
}
