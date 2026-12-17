import * as THREE from 'three'
import type { Motion } from './table'
import type { Block } from './block'
import { type Pose, bench, top, centerZ, unit } from './pose'
import { type Contact, sample, normal } from './field'

export function chips(root: THREE.Group, stone: Block, model: Pose) {
  const max = 128
  const batch = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshLambertMaterial({ flatShading: true }),
    max,
  )
  batch.name = 'stone-flakes'
  batch.frustumCulled = false
  batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  batch.count = 0
  const pose = new THREE.Object3D()
  const pool = Array.from({ length: max }, () => ({
    born: -10,
    x: 0,
    y: 0,
    z: 0,
    dx: 0,
    dy: 0,
    dz: 0,
    yaw: 0,
    size: 0,
    end: 0,
    bounce: 0,
  }))
  const tint = [
    '#afe0c9',
    '#7fa696',
    '#fff0cd',
    '#87aea8',
    '#e1eecc',
    '#456571',
  ].map((c) => new THREE.Color(c))
  for (let i = 0; i < max; i++) batch.setColorAt(i, tint[i % tint.length])
  root.add(batch)
  let next = 0
  let budget = 0
  const dir = new THREE.Vector3(),
    p = new THREE.Vector3(),
    v = new THREE.Vector3(),
    local = new THREE.Vector3()
  const inverse = new THREE.Quaternion()
  function burst(where: Contact, volume: number, frame: Motion) {
    const { x, y, z } = model.world(where.point, p)
    model.direction(where.normal, dir)
    const cut = frame.tool === 'chisel'
    budget += volume / (cut ? 54 : 1725)
    const count = Math.min(8, Math.floor(budget))
    budget -= Math.floor(budget)
    for (let i = 0; i < count; i++) {
      const chip = pool[next++ % max]
      const yaw = frame.heading + Math.PI + (Math.random() - 0.5) * 3.64
      const speed = 0.58 + Math.random() * 2.35
      const reach = (Math.random() - 0.5) * (cut ? 0.13 : 0.39)
      chip.x = x - reach * Math.sin(yaw)
      chip.y = y + 0.096 * dir.y
      chip.x += 0.096 * dir.x
      chip.z = z + reach * Math.cos(yaw) + 0.096 * dir.z
      chip.dx = Math.cos(yaw) * speed + dir.x * 1.9
      chip.dy = 1.1 + Math.random() * 2.11
      chip.dz = Math.sin(yaw) * speed + dir.z * 1.9
      chip.yaw = yaw
      chip.size = (0.023 + Math.random() * 0.054) * (cut ? 0.7 : 1)
      chip.born = frame.t
      chip.end = frame.t + 0.56 + Math.random() * 0.34
      chip.bounce = 0
    }
  }
  function update({ t, dt, still }: Motion) {
    inverse.copy(model.rotation).invert()
    let n = 0
    if (!still)
      for (const chip of pool) {
        if (chip.end <= t) continue
        const time = t - chip.born
        const delta = Math.min(dt, time)
        if (chip.bounce < 2) {
          chip.x += chip.dx * delta
          chip.z += chip.dz * delta
          chip.dy -= 17 * delta
          chip.y += chip.dy * delta
          local
            .set(chip.x, chip.y, chip.z)
            .sub(model.center)
            .applyQuaternion(inverse)
            .multiplyScalar(1 / unit)
          const d = sample(stone.field, local.x, local.y, local.z) * unit
          if (d < chip.size * 0.35) {
            model.direction(normal(stone.field, local.x, local.y, local.z), dir)
            v.set(chip.dx, chip.dy, chip.dz)
            const impact = v.dot(dir)
            if (impact < 0) {
              v.addScaledVector(dir, -1.45 * impact).multiplyScalar(0.72)
              chip.dx = v.x
              chip.dy = v.y
              chip.dz = v.z
              const gap = chip.size * 0.35 - d
              chip.x += dir.x * gap
              chip.y += dir.y * gap
              chip.z += dir.z * gap
            }
          }
          const floor =
            (Math.hypot(chip.x, chip.z - centerZ) < 2.74 ? top : bench) +
            chip.size * 0.24
          if (chip.y < floor && chip.dy < 0) {
            chip.y = floor
            chip.dy *= -0.3
            chip.dx *= 0.53
            chip.dz *= 0.53
            chip.bounce++
          }
        }
        const size = chip.size * Math.min(1, (chip.end - t) / 0.24)
        pose.position.set(chip.x, chip.y, chip.z)
        pose.scale.set(size, size * 0.39, size * 0.67)
        pose.rotation.set(
          chip.bounce < 2 ? time * 13 : 0,
          chip.yaw + time * 4,
          0,
        )
        pose.updateMatrix()
        batch.setMatrixAt(n++, pose.matrix)
      }
    batch.count = n
    if (n) batch.instanceMatrix.needsUpdate = true
  }
  return { burst, update }
}
