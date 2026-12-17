import * as THREE from 'three'
import { Sculpt, type V } from '../spring/sculpt'
import { type Motion, type Table, bench } from './table'
import { type Tool, radius } from './block'
import { type Pose, unit, sin, cos, towards } from './pose'

const brass = '#e6a058',
  bright = '#ffda8b',
  iron = '#52687a',
  steel = '#a3c1c5'
const oxide = '#293748',
  length = 2.49
const rod: V = [0, 0, Math.PI / 2]

function chisel(tool: Tool) {
  const group = new THREE.Group()
  group.name = tool
  const fine = tool === 'chisel'
  const grip = new Sculpt(),
    metal = new Sculpt()
  const band = (tone: string, x: number, r: number, depth: number) =>
    metal.pillar(tone, [x, 0, 0], r, depth, 16, 1, rod)
  metal.stick(iron, [0.47, 0, 0], [length - 0.11, 0, 0], 0.102, 1.13, 8)
  metal.stick(steel, [0.66, 0.101, 0], [length - 0.12, 0.1, 0], 0.014, 1, 6)
  band(oxide, length - 0.142, 0.154, 0.132)
  band(brass, length - 0.176, 0.159, 0.043)
  metal.stick(
    '#95a6a8',
    [length - 0.112, 0, 0],
    [length - 0.024, 0, 0],
    0.154,
    1.18,
    14,
  )
  band(steel, length - 0.022, 0.18, 0.044)
  const color = fine ? '#a8422c' : '#21636a'
  const light = fine ? '#ef7941' : '#43afa7'
  grip.stick(color, [1.08, 0, 0], [2.28, 0, 0], 0.163, 1.06, 16)
  for (let i = 0; i < 21; i++) {
    const r = 0.16 + 0.024 * Math.sin((i / 20) * Math.PI)
    grip.pillar(
      i % 4 === 1 ? light : color,
      [1.14 + i * 0.052, 0, 0],
      r,
      0.043,
      18,
      1.017,
      rod,
    )
  }
  for (const x of [1.09, 2.246]) {
    band(oxide, x, 0.175, 0.124)
    band(brass, x, 0.18, 0.084)
    band(bright, x - 0.027, 0.184, 0.015)
  }
  band(brass, 0.855, 0.122, 0.042)
  band(steel, 0.76, 0.115, 0.034)
  for (const side of [-1, 1]) {
    const a: V = [0.68, 0.078 * side, 0]
    const b: V = [0.61, 0.052 * side, -0.084]
    const c: V = [0.61, 0.052 * side, 0.084]
    const slices = fine ? 4 : 16
    const edge = (i: number): V => {
      const t = (2 * i) / slices - 1
      const x = fine ? 0.044 * Math.abs(t) : 0.223 * (1 - Math.sqrt(1 - t * t))
      return [x, 0, t * radius[tool] * unit]
    }
    const shoulder = (p: V): V => [p[0] + 0.108, 0.052 * side, p[2]]
    metal.face(a, b, c, iron)
    for (let i = 0; i < slices; i++) {
      const p = edge(i),
        q = edge(i + 1)
      const r = shoulder(p),
        s = shoulder(q)
      metal.face(p, q, s, '#f8f4da')
      metal.face(p, s, r, i % 3 === 0 ? '#b6d9df' : '#eaffff')
      metal.face(a, r, s, i < slices * 0.6 ? '#7392a3' : '#9ab7c6')
      if (i === 0) metal.face(a, r, b, iron)
      if (i === slices - 1) metal.face(a, c, s, iron)
    }
    const tip = edge(slices)
    const p: V = [tip[0], 0, tip[2] * side]
    const r: V = [p[0] + 0.108, 0.052, p[2]],
      s: V = [r[0], -0.052, p[2]]
    const q: V = [0.61, 0.052, 0.084 * side],
      u: V = [0.61, -0.052, 0.084 * side]
    metal.face(p, s, r, steel)
    metal.face(s, r, q, iron)
    metal.face(q, u, s, oxide)
    metal.stick(bright, [0.984, 0.091, 0], [1.01, 0.094, 0], 0.022, 0.52)
  }
  grip.mesh(group)
  metal.mesh(group, 'metal')
  return group
}

function striker() {
  const group = new THREE.Group()
  const wood = new Sculpt()
  const drum = (x: number, tone: string, r: number, w: number) =>
    wood.pillar(tone, [x, 0, 0], r, w, 16, 1, rod)
  wood.stick('#7a3a27', [0.4, 0.08, 0.04], [0.5, -0.52, 1.21], 0.086, 1.32, 12)
  wood.stick(
    '#bd5b34',
    [0.489, -0.45, 1.05],
    [0.51, -0.59, 1.32],
    0.128,
    0.86,
    12,
  )
  drum(0.403, '#9b4b2c', 0.292, 0.772)
  for (const side of [-1, 1]) {
    drum(0.403 + side * 0.342, '#dc8842', 0.326, 0.114)
    drum(0.403 + side * 0.401, '#f4be73', 0.278, 0.004)
    drum(0.403 + side * 0.246, '#502f2c', 0.31, 0.066)
    drum(0.403 + side * 0.221, brass, 0.316, 0.022)
  }
  wood.mesh(group)
  return group
}

function stand(root: THREE.Group) {
  const holder = new THREE.Group()
  root.add(holder)
  const tray = new Sculpt()
  tray.box('#391d26', [0, 0, 0], [6.78, 0.136, 1.16])
  tray.box('#995132', [0, 0.071, 0], [6.74, 0.047, 1.12])
  for (const side of [-1, 1]) {
    tray.box('#4b2526', [side * 1.665, 0.094, -0.05], [3.237, 0.033, 0.935])
    tray.box('#73432e', [side * 1.665, 0.113, -0.035], [3.195, 0.038, 0.888])
    tray.box('#dfa65b', [0, 0.103, side * 0.535], [6.74, 0.021, 0.023])
    tray.box('#eac474', [side * 3.323, 0.103, 0], [0.035, 0.019, 1.115])
    for (const z of [-0.456, 0.456])
      tray.pillar(brass, [side * 3.308, 0.13, z], 0.044, 0.025, 12)
    for (const u of [1.1, 2.53]) {
      tray.box('#401d21', [side * u, 0.157, -0.107], [0.14, 0.077, 0.51])
      tray.box('#b26137', [side * u, 0.193, -0.107], [0.118, 0.023, 0.474])
    }
  }
  tray.box('#d28846', [0, 0.108, 0], [0.036, 0.021, 1.04])
  tray.mesh(holder)
  const slots = (['chisel', 'roundel'] as const).map((tool, i) => {
    const dir = i === 0 ? -1 : 1
    const model = chisel(tool)
    model.rotation.y = dir === -1 ? Math.PI : 0
    model.rotation.x = 0.2 * dir
    const glint = new Sculpt()
    for (const z of [-0.507, 0.407])
      glint.box('#ffc876', [dir * 1.667, 0.155, z], [3.18, 0.02, 0.021])
    for (const x of [0.08, 3.258])
      glint.box('#ffbb57', [dir * x, 0.155, -0.05], [0.021, 0.02, 0.93])
    const lit = glint.mesh(holder, 'light')
    holder.add(model)
    return { tool, model, lit, dir }
  })
  return { holder, slots }
}

export function chisels(root: THREE.Group, table: Table, pose: Pose) {
  const { holder, slots } = stand(root)
  const hand = new THREE.Group()
  hand.name = 'in-hand'
  const narrow = chisel('chisel')
  const wide = chisel('roundel')
  const mallet = striker()
  hand.add(narrow, wide, mallet)
  root.add(hand)
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.924, 1, 52),
    new THREE.MeshBasicMaterial({
      color: '#ffedb6',
      transparent: true,
      depthTest: false,
      opacity: 0.89,
    }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.renderOrder = 9
  root.add(marker)
  const axis = new THREE.Vector3()
  const side = new THREE.Vector3()
  const edge = new THREE.Vector3()
  const n = new THREE.Vector3()
  const plane = new THREE.Vector3(0, 0, 1)
  const basis = new THREE.Matrix4()
  let heading = -0.68
  function update(frame: Motion) {
    const { t, tool, down, pointer, contact, still } = frame
    const fine = tool === 'chisel'
    holder.position.set(0, bench + 0.08, table.rack)
    holder.scale.set(
      table.rackWidth / 6.78,
      1,
      Math.max(1, Math.min(1.42, 64 / table.scale)),
    )
    for (const { model, dir, tool: kind, lit } of slots) {
      const on = !frame.inspecting && tool === kind
      lit.visible = on
      const age = t - frame.selected
      const bounce =
        !still && on && age < 0.37 ? Math.sin((Math.PI * age) / 0.37) : 0
      const high = frame.over === kind && !still
      const lift = high ? 0.142 : on ? 0.035 : 0
      model.position.set(dir * 0.391, 0.38 + lift + 0.12 * bounce, -0.079)
      model.rotation.z = dir * (0.044 * bounce + (high ? 0.061 : 0))
      model.visible = !on || !contact
    }
    hand.visible = !!contact
    marker.visible = !!pointer && (!!contact || pose.within(pointer))
    if (!pointer) return
    if (!contact) {
      marker.quaternion.setFromUnitVectors(plane, towards)
      marker.position.set(pointer.x, 0, pointer.z)
      marker.scale.setScalar(Math.max(radius[tool] * unit, 5 / table.scale))
      marker.material.opacity = 0.5
      return
    }
    const gap = frame.heading - heading
    heading +=
      Math.atan2(Math.sin(gap), Math.cos(gap)) *
      (still ? 1 : 1 - Math.exp(-24 * frame.dt))
    const age = t - frame.hit
    const pull = still ? 0 : Math.sin(Math.min(1, age / 0.117) * Math.PI)
    pose.world(contact.point, marker.position)
    pose.direction(contact.normal, n)
    if (n.lengthSq() < 0.1 || n.dot(towards) < 0) n.copy(towards)
    marker.quaternion.setFromUnitVectors(plane, n)
    marker.position.addScaledVector(n, 0.011)
    const r = radius[tool] * unit * (0.55 + 0.45 * pointer.pressure)
    marker.scale.setScalar(Math.max(r, 5 / table.scale))
    marker.material.opacity = down ? 0.38 : 0.85
    const dz = Math.sin(heading)
    side.set(Math.cos(heading), -sin * dz, cos * dz)
    side.addScaledVector(n, -n.dot(side))
    if (side.lengthSq() < 0.03) side.set(0, 0, 1).cross(n)
    side.normalize()
    axis
      .copy(n)
      .multiplyScalar(fine ? 1.02 : 0.89)
      .addScaledVector(side, 0.8)
      .addScaledVector(towards, 0.48)
      .normalize()
    edge.crossVectors(side, n).normalize()
    side.crossVectors(edge, axis).normalize()
    edge.crossVectors(axis, side).normalize()
    hand.quaternion.setFromRotationMatrix(basis.makeBasis(axis, side, edge))
    hand.position
      .copy(marker.position)
      .addScaledVector(axis, down ? 0.021 * pull : 0.16)
    narrow.visible = fine
    wide.visible = !fine
    mallet.visible = !still && down && age < 0.198
    mallet.position.set(
      length + 0.3 * pull + Math.max(0, age - 0.117) * 6,
      0.06 * pull,
      0,
    )
    mallet.rotation.z = -0.15 * pull
  }
  return update
}
