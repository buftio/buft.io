import * as THREE from 'three'
import { bed, clamp, pools } from './channels'
import { dice, tau } from '../sculpt'

export function chips(root: THREE.Group) {
  const count = 112
  const next = dice(889)
  const flake = new THREE.IcosahedronGeometry(1)
  const mesh = new THREE.InstancedMesh(
    flake,
    new THREE.MeshBasicMaterial(),
    count,
  )
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const slots = Array.from({ length: count }, () => ({
    x: 0,
    z: 0,
    y: 0,
    start: -20,
    dx: 0,
    dy: 0,
    dz: 0,
    r: 0,
    life: 0,
  }))
  let pos = 0,
    last = -10
  const pin = new THREE.Object3D(),
    color = new THREE.Color()
  root.add(mesh)
  function burst(x: number, z: number, now: number, wet: boolean, n = 6) {
    if (n === 6 && now - last < 0.018) return
    last = now
    const spray = n > 7
    for (let j = 0; j < n; j++) {
      const s = slots[pos]
      const a = next() * tau,
        d = (0.44 + next() * 0.95) * (spray ? 1.17 : 0.76)
      s.x = x + 0.096 * Math.cos(a)
      s.z = z + 0.096 * Math.sin(a)
      s.y = bed(s.z) + 0.031
      s.start = now + next() * 0.046
      s.dx = d * Math.cos(a)
      s.dz = d * Math.sin(a)
      s.dy = (0.61 + next() * 1.61) * (spray ? 1.35 : 1)
      s.r = 0.012 + next() * (wet ? 0.022 : 0.032)
      s.life = (2 * s.dy) / 9.4 + 0.06
      color.set(
        wet ? (j % 3 ? '#a2f5f5' : '#fff5dc') : j % 3 ? '#b8a595' : '#ffd878',
      )
      mesh.setColorAt(pos, color)
      pos = (pos + 1) % count
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  let before = 0
  function update(t: number, arrived: number, tap: number, still: boolean) {
    if (still) {
      mesh.visible = false
      return
    }
    const chose = Math.max(arrived, tap)
    if (t >= arrived) {
      for (const age of [0.63, 0.925, 1.215]) {
        if (before < chose + age && t >= chose + age)
          burst(pools[0].x, pools[0].z, t, true, 19)
      }
    }
    before = t
    mesh.visible = t - last < 0.96
    if (!mesh.visible) return
    for (let i = 0; i < count; i++) {
      const s = slots[i],
        age = t - s.start
      if (age < 0 || age > s.life) pin.scale.setScalar(0)
      else {
        const z = s.z + s.dz * age
        const y = Math.max(bed(z) + 0.008, s.y + age * s.dy - 4.7 * age * age)
        pin.position.set(s.x + s.dx * age, y, z)
        pin.rotation.set(age * 13, i + age * 11, -age * 6)
        pin.scale.setScalar(s.r * clamp((s.life - age) * 14))
      }
      pin.updateMatrix()
      mesh.setMatrixAt(i, pin.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  return { burst, update }
}
