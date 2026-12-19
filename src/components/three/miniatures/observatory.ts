import * as THREE from 'three'
import {
  band,
  brass,
  cherry,
  enamel,
  indigo,
  light,
  marine,
  mint,
  pearl,
  wire,
  type Sculptor,
} from './craft.ts'

export const observatory: Sculptor = (scope, atoms, cut) => {
  scope.drum(0, 0.056, 0, 0.336, 0.392, 0.096, indigo, 22)
  band(scope, 0, 0.118, 0, 0.305, 0.023, brass)
  scope.drum(0, 0.151, 0, 0.156, 0.31, 0.091, marine, 22)
  scope.drum(0, 0.195, 0, 0.14, 0.15, 0.08, light(mint))
  scope.drum(0, 0.244, 0, 0.185, 0.145, 0.064, brass)
  for (const side of [-1, 1]) {
    cut(side < 0 ? 'west' : 'east')
    const x = 0.441 * side
    wire(
      scope,
      [
        [0, 0.169, -0.021],
        [side * 0.33, 0.221, -0.021],
        [x, 0.396, 0],
        [x, 0.64, 0],
      ],
      0.043,
      marine,
    )
    scope.oval(x, 0.63, 0, 0.162, 0.166, 0.168, brass)
    scope.oval(x, 0.63, 0.07, 0.092, 0.091, 0.082, pearl)
  }
  cut('roof')
  for (const [r, size, z, color] of [
    [0.377, 0.059, -0.031, indigo],
    [0.392, 0.024, 0.034, brass],
    [0.339, 0.014, 0.019, light('#a7ffff')],
  ] as const) {
    scope.place(new THREE.TorusGeometry(r, size, 8, 36))(
      0,
      0.632,
      z,
      1,
      1,
      1,
      color,
    )
  }
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * i) / 6
    scope.oval(
      0.376 * Math.sin(angle),
      0.63 + 0.376 * Math.cos(angle),
      0.052,
      0.043,
      0.043,
      0.04,
      i % 3 === 0 ? pearl : enamel,
    )
  }
  const core: [number, number, number] = [0.004, -0.032, 0]
  for (const [x, y, z, color] of [
    [0.171, 0.127, 0.04, cherry],
    [-0.171, 0.083, -0.061, mint],
    [0.14, -0.156, -0.01, '#9b82fe'],
    [-0.086, -0.112, 0.166, enamel],
  ] as const) {
    wire(atoms, [core, [x, y, z]], 0.024, brass)
    atoms.oval(x, y, z, 0.129, 0.131, 0.134, color)
  }
  atoms.oval(...core, 0.198, 0.198, 0.198, light('#ffd476'))
  return (group, t, active, approach) => {
    group.position.set(0, 0.638, 0.033 + 0.22 * approach)
    group.rotation.set(
      0.15 * Math.sin(t * 0.82),
      t * 0.53 + active * 0.87,
      0.25 * Math.sin(t),
    )
    group.scale.setScalar(1 + 0.27 * active)
  }
}

export const microscope: Sculptor = (rig, barrel, cut) => {
  const hose = '#3d456f',
    edge = '#5ae8e8'
  rig.soft(0.026, 0.061, 0, 0.81, 0.132, 0.526, hose)
  rig.slab(0.026, 0.125, 0, 0.748, 0.039, 0.474, brass)
  rig.drum(-0.147, 0.142, 0, 0.095, 0.13, 0.049, marine)
  rig.drum(-0.147, 0.178, 0, 0.071, 0.084, 0.035, light('#e387fc'))
  cut('east')
  wire(
    rig,
    [
      [0.145, 0.119, -0.061],
      [0.34, 0.244, -0.061],
      [0.397, 0.461, -0.061],
      [0.308, 0.701, -0.061],
      [0.136, 0.782, -0.061],
      [-0.056, 0.771, -0.061],
    ],
    0.079,
    marine,
    10,
  )
  wire(
    rig,
    [
      [0.145, 0.115, 0.002],
      [0.332, 0.245, 0.002],
      [0.388, 0.461, 0.005],
      [0.309, 0.69, 0.004],
      [0.132, 0.771, 0.005],
      [-0.06, 0.758, 0.004],
    ],
    0.017,
    edge,
  )
  rig.oval(0.354, 0.323, 0.031, 0.164, 0.16, 0.149, brass)
  rig.oval(0.354, 0.323, 0.104, 0.075, 0.074, 0.036, indigo)
  rig.oval(-0.052, 0.746, 0, 0.247, 0.247, 0.231, hose)
  rig.oval(-0.052, 0.746, 0.128, 0.176, 0.176, 0.062, brass)
  rig.oval(-0.052, 0.746, 0.164, 0.095, 0.095, 0.035, pearl)
  cut('front')
  rig.slab(-0.096, 0.292, 0, 0.722, 0.077, 0.451, indigo)
  rig.slab(-0.154, 0.34, 0, 0.45, 0.042, 0.288, light(mint), 0, 0.1)
  rig.oval(-0.145, 0.376, 0.012, 0.144, 0.055, 0.137, light('#f392fd'))
  for (const x of [-0.348, 0.028])
    rig.slab(x, 0.352, 0.01, 0.042, 0.05, 0.316, brass)
  barrel.drum(0, 0, 0, 0.091, 0.089, 0.382, enamel)
  barrel.drum(0, 0.207, 0, 0.062, 0.077, 0.07, marine)
  barrel.drum(0, 0.281, 0, 0.068, 0.068, 0.109, indigo)
  barrel.drum(0, 0.324, 0, 0.113, 0.108, 0.066, brass)
  barrel.drum(0, 0.359, 0, 0.081, 0.082, 0.016, light('#8ae4ec'))
  barrel.drum(0, -0.179, 0, 0.133, 0.096, 0.065, brass)
  for (const s of [-1, 1]) {
    const yaw = 0.287 + s * 0.412
    barrel.soft(0.085 * s, -0.236, 0, 0.091, 0.161, 0.113, hose, s * 0.42)
    barrel.oval(
      0.108 * s,
      -0.302,
      0,
      0.093,
      0.056,
      0.103,
      light(s > 0 ? '#acf9ff' : '#e5c1ff'),
      yaw,
    )
  }
  return (part, time, active) => {
    const focus = 0.032 * Math.sin(time * 1.56) - 0.056 * active
    part.position.set(-0.184 + focus * 0.28, 0.793 + focus, -0.058)
    part.rotation.z = -0.263
  }
}
