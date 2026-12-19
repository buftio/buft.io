import * as THREE from 'three'
import type { Block } from './block'
import type { Fragment } from './fracture'
import { sample } from './field'
import { bench, centerZ, top, unit, towards, type Pose } from './pose'
import type { Surface } from './surface'
import type { Motion } from './table'

// Try the direction of gravity first. A plug with stone beneath it can
// still slide out through the mouth of the cut.
function exit(
  piece: Fragment,
  block: Block,
  pose: Pose,
  shell: THREE.Vector3[],
) {
  const gravity = new THREE.Vector3(0, -1, 0)
  const across = pose.direction(piece.center).normalize()
  const axes = [gravity, across, towards]
  for (let i = 0; i < 6; i++)
    axes.push(
      new THREE.Vector3()
        .setComponent(i >> 1, i % 2 ? 1 : -1)
        .applyQuaternion(pose.rotation),
    )
  const inverse = pose.rotation.clone().invert()
  let best = Infinity,
    chosen = gravity
  for (const dir of axes) {
    const d = dir.clone().applyQuaternion(inverse)
    let blocked = 0
    for (const p of shell) {
      for (let k = 2; k < 42; k += 5) {
        if (
          sample(block.field, p.x + d.x * k, p.y + d.y * k, p.z + d.z * k) < 0
        ) {
          blocked++
          break
        }
      }
    }
    const cost =
      blocked / shell.length +
      0.1 * dir.y -
      0.06 * dir.dot(across) -
      0.03 * dir.dot(towards)
    if (cost < best) {
      best = cost
      chosen = dir
    }
  }
  return chosen.clone()
}

export function offcut(
  root: THREE.Group,
  model: Block,
  pose: Pose,
  builder: Surface,
  material: THREE.Material,
) {
  const carrier = new THREE.Group()
  carrier.name = 'loose-stone'
  const piece = new THREE.Group()
  function clear() {
    for (const child of piece.children) (child as THREE.Mesh).geometry.dispose()
    piece.clear()
  }
  piece.scale.setScalar(unit)
  carrier.add(piece)
  root.add(carrier)
  carrier.visible = false
  const points: THREE.Vector3[] = []
  const velocity = new THREE.Vector3(),
    axis = new THREE.Vector3(),
    p = new THREE.Vector3()
  let age = 0,
    version = 0,
    spin = 0
  let pending: Fragment | null = null
  function drop(fragment: Fragment) {
    version = model.version
    pending = fragment
  }
  function release(fragment: Fragment) {
    const { field, tiles, center, size } = fragment
    clear()
    points.length = 0
    for (const id of tiles) {
      const { length, vertices, indices, positions, normals } = builder.build(
        field,
        id,
      )
      if (!length) continue
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions.slice(0, vertices * 3), 3),
      )
      geometry.setAttribute(
        'normal',
        new THREE.BufferAttribute(normals.slice(0, vertices * 3), 3),
      )
      geometry.setIndex(new THREE.BufferAttribute(indices.slice(0, length), 1))
      const tile = new THREE.Mesh(geometry, material)
      tile.receiveShadow = true
      piece.add(tile)
      for (let i = 0; i < vertices; i += Math.ceil(vertices / 38))
        points.push(new THREE.Vector3().fromArray(positions, i * 3))
    }
    if (!piece.children.length) return
    piece.position.copy(center).multiplyScalar(-unit)
    pose.world(center, carrier.position)
    carrier.quaternion.copy(pose.rotation)
    carrier.scale.setScalar(1)
    carrier.visible = true
    const away = exit(fragment, model, pose, points)
    for (const v of points) v.sub(center).multiplyScalar(unit)
    velocity.copy(away).multiplyScalar(3.6)
    velocity.y += 1.23
    axis.set(away.z + 0.17, 0.16, -away.x).normalize()
    age = 0
    spin = Math.min(7, 197 / Math.cbrt(size))
  }
  function update(frame: Motion) {
    if (pending) {
      if (model.version === version && !frame.still) release(pending)
      pending = null
    }
    if (!carrier.visible) return
    age += frame.dt
    if (age > 0.86 || frame.still || version !== model.version) {
      carrier.visible = false
      clear()
      return
    }
    const fade = THREE.MathUtils.smoothstep(age, 0.56, 0.86)
    carrier.scale.setScalar(1 - fade)
    carrier.position.addScaledVector(velocity, frame.dt)
    velocity.y -= frame.dt * 18
    carrier.rotateOnWorldAxis(axis, frame.dt * spin)
    let gap = 0
    for (const v of points) {
      p.copy(v)
        .applyQuaternion(carrier.quaternion)
        .multiplyScalar(1 - fade)
        .add(carrier.position)
      const floor = Math.hypot(p.x, p.z - centerZ) < 2.74 ? top : bench
      gap = Math.max(gap, floor - p.y)
    }
    if (gap > 0) {
      carrier.position.y += gap
      velocity.multiplyScalar(0.68)
      if (velocity.y < 0) velocity.y *= -0.37
      spin *= 0.7
    }
  }
  return { drop, update }
}
