import * as THREE from 'three'
import {
  band,
  brass,
  cherry,
  enamel,
  indigo,
  lathe,
  light,
  mint,
  pearl,
  wire,
  type Painted,
  type Sculptor,
} from './craft.ts'

function football(body: Painted) {
  body.place(new THREE.SphereGeometry(0.137, 18, 13))(0, 0, 0, 1, 1, 1, enamel)
  const shell = new THREE.IcosahedronGeometry(1)
  const v = shell.getAttribute('position')
  const edges = new Set<string>()
  for (let i = 0; i < v.count; i++) {
    const dir = new THREE.Vector3().fromBufferAttribute(v, i)
    const key = dir.toArray().join()
    if (edges.has(key)) continue
    edges.add(key)
    const patch = new THREE.CylinderGeometry(0.043, 0.059, 0.016, 5)
    patch.applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir,
      ),
    )
    dir.multiplyScalar(0.13)
    body.place(patch)(dir.x, dir.y, dir.z, 1, 1, 1, indigo)
  }
}

export const orbit: Sculptor = (sky, ball, cut) => {
  const tilt = new THREE.Euler(0.21, 0, 0.36)
  const y = 0.557
  sky.drum(0, 0.071, 0, 0.232, 0.342, 0.129, indigo)
  band(sky, 0, 0.082, 0, 0.274, 0.024, brass)
  sky.drum(0, 0.183, 0, 0.148, 0.087, 0.168, brass)
  cut('roof')
  sky.place(new THREE.SphereGeometry(0.36, 28, 20))(0, y, 0, 1, 1, 1, '#7357ab')
  for (const [a, b, color] of [
    [-0.75, -0.6, '#a876ab'],
    [-0.326, -0.22, '#513b7c'],
    [0.136, 0.357, '#b974ad'],
    [0.371, 0.407, '#ffc884'],
    [0.465, 0.665, '#eb8582'],
  ] as const) {
    const line: [number, number][] = []
    for (let i = 0; i <= 5; i++) {
      const v = a + (i * (b - a)) / 5
      line.push([0.363 * Math.sqrt(1 - v * v), 0.363 * v])
    }
    const band = new THREE.LatheGeometry(
      line.map((p) => new THREE.Vector2(...p)),
      28,
    )
    band.applyQuaternion(new THREE.Quaternion().setFromEuler(tilt))
    sky.place(band)(0, y, 0, 1, 1, 1, color)
  }
  cut('front')
  for (const [r, w, c] of [
    [0.491, 0.019, brass],
    [0.535, 0.008, pearl],
    [0.572, 0.012, '#e6878b'],
  ] as const) {
    const ring = new THREE.TorusGeometry(r, w, 6, 46)
    ring.rotateX(-Math.PI / 2)
    ring.applyQuaternion(new THREE.Quaternion().setFromEuler(tilt))
    sky.place(ring)(0, y, 0, 1, 1, 1, c)
  }
  cut('roof')
  sky.oval(-0.347, 0.817, -0.149, 0.137, 0.137, 0.137, '#ffa777')
  sky.oval(-0.397, 0.972, -0.082, 0.049, 0.049, 0.05, pearl)
  football(ball)
  let front: number | undefined
  return (part, t, attention, approach) => {
    const phase = t * 0.752 + attention * 0.24
    const orbit = phase - 0.29 * Math.sin(2 * phase) - 0.102
    if (!approach) front = undefined
    front ??= 1.24 + 2 * Math.PI * Math.round((orbit - 1.24) / (2 * Math.PI))
    const a = THREE.MathUtils.lerp(orbit, front, approach)
    part.position
      .set(0.733 * Math.cos(a), 0, 0.733 * Math.sin(a))
      .applyEuler(tilt)
    part.position.y += y
    part.rotation.set(0.26, t * 2.15, 0.46)
  }
}

export const prism: Sculptor = (vial, moth, cut) => {
  const purple = '#7d47d7'
  cut('front')
  lathe(
    vial,
    0,
    0,
    0,
    [
      [0, 0.022],
      [0.28, 0.022],
      [0.404, 0.086],
      [0.44, 0.139],
      [0.429, 0.189],
      [0.284, 0.469],
      [0, 0.468],
    ],
    purple,
  )
  band(vial, 0, 0.105, 0, 0.406, 0.035, brass)
  lathe(
    vial,
    0,
    0,
    0,
    [
      [0.284, 0.469],
      [0.121, 0.686],
      [0.123, 0.866],
      [0.141, 0.88],
    ],
    '#b1e6ff',
  )
  band(vial, 0, 0.471, 0, 0.282, 0.016, light('#f3a8ff'))
  band(vial, 0, 0.785, 0, 0.144, 0.029, brass)
  band(vial, 0, 0.842, 0, 0.144, 0.036, '#dcfaff')
  cut('roof')
  vial.drum(0, 0.907, 0, 0.116, 0.101, 0.117, '#bc5532', 12)
  band(vial, 0, 0.949, 0, 0.116, 0.012, brass)
  cut('front')
  wire(
    vial,
    [
      [-0.296, 0.164, 0.292],
      [-0.289, 0.205, 0.285],
      [-0.201, 0.416, 0.226],
    ],
    0.022,
    light('#ffe7ff'),
  )
  wire(
    vial,
    [
      [-0.174, 0.49, 0.178],
      [-0.093, 0.641, 0.114],
      [-0.078, 0.735, 0.094],
    ],
    0.013,
    pearl,
  )
  for (const [x, y, z, r] of [
    [0.052, 0.307, 0.362, 0.125],
    [0.23, 0.246, 0.29, 0.089],
    [-0.071, 0.187, 0.424, 0.059],
    [0.098, 0.391, 0.306, 0.061],
    [0.116, 0.209, 0.395, 0.064],
  ]) {
    vial.oval(x, y, z, r, r, r, light('#efadff'))
  }
  moth.oval(0, 0, 0, 0.066, 0.178, 0.065, indigo)
  for (const side of [-1, 1]) {
    moth.oval(
      side * 0.091,
      0.04,
      -0.018,
      0.128,
      0.237,
      0.046,
      light(mint),
      -side * 0.81,
    )
    moth.oval(side * 0.154, 0.094, 0.004, 0.049, 0.055, 0.032, cherry)
    moth.oval(side * 0.088, -0.047, 0, 0.106, 0.159, 0.044, brass, side * 0.99)
    moth.oval(
      side * 0.04,
      0.101,
      0.041,
      0.021,
      0.133,
      0.021,
      pearl,
      -side * 0.47,
    )
  }
  return (part, t, attention, approach) => {
    const phase = 0.57 * t + 0.61
    part.position.set(
      THREE.MathUtils.lerp(0.369 * Math.cos(phase), 0.225, approach),
      0.903 + 0.115 * Math.sin(t * 1.64) + 0.131 * attention,
      THREE.MathUtils.lerp(0.31 * Math.sin(phase), 0.185, approach),
    )
    part.rotation.set(
      0.18,
      0.26 * Math.sin(t * 0.68),
      -0.31 * Math.cos(phase) + 0.11 * Math.sin(t * 2.3),
    )
    part.scale.x = 0.67 + 0.33 * Math.sin(t * 10.5 + 0.47)
  }
}
