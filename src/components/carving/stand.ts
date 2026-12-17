import * as THREE from 'three'
import { Sculpt, tau } from '../spring/sculpt'
import { centerZ, top } from './pose'

export function stand(root: THREE.Group) {
  const foot = new Sculpt()
  const turn = new Sculpt()
  foot.pillar('#3c1d23', [0, -0.159, 0], 2.636, 0.082, 80, 0.99)
  foot.pillar('#a85a34', [0, -0.118, 0], 2.588, 0.034, 80)
  turn.pillar('#62292a', [0, -0.064, 0], 2.742, 0.117, 80)
  turn.pillar('#44202a', [0, -0.011, 0], 2.656, 0.02, 80)
  for (const r of [2.437, 2.598, 2.712])
    turn.hoop('#bd743d', [0, -0.002, 0], r, 0.015, [Math.PI / 2, 0, 0], 96)
  for (let i = 0; i < 80; i++) {
    const a = (tau * i) / 80
    const height = i % 5 ? 0.044 : 0.104
    turn.box(
      i % 5 ? '#ad673b' : '#ffcb82',
      [Math.sin(a) * 2.514, 0.002, Math.cos(a) * 2.514],
      [0.024, 0.013, height],
      [0, a, 0],
    )
  }
  const base = foot.mesh(root)
  const disk = turn.mesh(root)
  base.position.set(0, top, centerZ)
  disk.position.copy(base.position)
  for (const mesh of [base, disk]) mesh.layers.enable(1)
  return disk
}
