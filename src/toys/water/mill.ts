import * as THREE from 'three'
import { clamp, pools } from './channels'
import { dice, halo, Sculpt, tau, type V } from '../sculpt'
import { petalCount, petalGeometry } from '../../three/props/lotus-geometry'

export function wheel(parent: THREE.Group, glow: THREE.Texture) {
  const x = -3.628,
    y = -0.755,
    z = pools[1].z
  const mill = new THREE.Group()
  parent.add(mill)
  mill.position.set(x, y, z)
  const beam = new Sculpt(),
    gear = new Sculpt(),
    current = new Sculpt()
  const wood = '#8f4524',
    end = '#e29b4c',
    iron = '#443446',
    gold = '#ffbe54'
  for (const d of [-1, 1]) {
    const u = d * 0.24
    beam.stick(wood, [0.26, -1.27, u], [0, 0, u], 0.084, 0.82)
    beam.stick(wood, [-0.34, -1.29, u], [0, 0, u], 0.084, 0.76)
    beam.stick(iron, [-0.26, -0.83, u], [0.226, -0.83, u], 0.057)
    gear.hoop(wood, [0, 0, d * 0.159], 0.498, 0.061, [0, 0, 0], 28)
    gear.hoop(end, [0, 0, d * 0.21], 0.51, 0.017, [0, 0, 0], 28)
    gear.hoop(iron, [0, 0, d * 0.163], 0.407, 0.018, [0, 0, 0], 28)
    for (let j = 0; j < 8; j++) {
      const a = (tau * j) / 8
      gear.stick(
        end,
        [0, 0, d * 0.136],
        [0.49 * Math.cos(a), 0.49 * Math.sin(a), d * 0.151],
        0.032,
        0.83,
        5,
      )
      gear.ball(
        gold,
        [0.49 * Math.cos(a), 0.49 * Math.sin(a), d * 0.221],
        [0.021, 0.021, 0.013],
        [0, 0, 0],
        6,
      )
    }
    beam.box(wood, [0.419, 0.51, d * 0.175], [0.747, 0.107, 0.061])
    beam.box(gold, [0.589, 0.542, d * 0.175], [0.052, 0.092, 0.081])
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    gear.box(
      wood,
      [0.524 * Math.cos(a), 0.524 * Math.sin(a), 0],
      [0.132, 0.047, 0.382],
      [0, 0, a],
    )
    gear.box(
      '#c87c3b',
      [0.591 * Math.cos(a), 0.591 * Math.sin(a), 0],
      [0.016, 0.05, 0.395],
      [0, 0, a],
    )
  }
  beam.stick(iron, [0, 0, -0.33], [0, 0, 0.337], 0.119, 1, 12)
  beam.stick(gold, [0, 0, 0.323], [0, 0, 0.379], 0.078, 1, 8)
  beam.mesh(mill)
  const rotor = gear.mesh(mill, 'metal')
  rotor.castShadow = false
  const lamp = halo(mill, glow, [0, 0, 0.398], '#ffac29', 1.51, 0.33)
  const rand = dice(116)
  const points: V[] = []
  for (let j = 0; j < 11; j++) {
    const start = rand()
    const p = (u: number): V => [
      0.674 - 1.37 * u,
      0.609 + 0.059 * u - 1.91 * u ** 5,
      (j - 5) * 0.023 + 0.02 * Math.sin(u * 5 + start * 5),
    ]
    for (let k = 0; k < 14; k++) {
      const a = p(k / 14),
        b = p((k + 1) / 14)
      current.stick(['#3daabd', '#6fd5d9', '#a4fcf4'][j % 3], a, b, 0.017, 1, 4)
    }
    for (let j = 0; j < 4; j++) points.push(p(rand()))
  }
  const stream = current.mesh(mill, 'light')
  const glints = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.018),
    new THREE.MeshBasicMaterial({ color: '#fffac6' }),
    points.length,
  )
  glints.frustumCulled = false
  mill.add(glints)
  const cursor = new THREE.Object3D()
  return (
    now: number,
    spill: number,
    dt: number,
    still: boolean,
    tap: number,
    split: number,
  ) => {
    const active = now >= spill
    stream.visible = glints.visible = active
    const live = still ? Number(active) : clamp((now - spill) * 3)
    if (active) {
      stream.scale.y = live
      stream.position.y = 0.6 * (1 - live)
    }
    lamp.material.opacity = 0.079 + 0.49 * live
    if (still) return
    if (active) {
      for (let i = 0; i < points.length; i++) {
        const u = ((0.674 - points[i][0]) / 1.37 + now * 1.206) % 1
        cursor.position.set(
          0.667 - 1.37 * u,
          0.64 + (0.063 * u - 1.91 * u ** 5) * live,
          points[i][2],
        )
        cursor.scale.set(0.66 + u, 1 + u * 2, 0.84)
        cursor.updateMatrix()
        glints.setMatrixAt(i, cursor.matrix)
      }
      glints.instanceMatrix.needsUpdate = true
    }
    rotor.rotation.z +=
      dt * (live * (2.76 - 0.43 * split) + Math.exp(-3 * (now - tap)) * 3)
  }
}

export function flower(root: THREE.Group, glow: THREE.Texture) {
  const plant = new THREE.Group()
  const pond = pools[2]
  root.add(plant)
  plant.position.set(pond.x, -0.23, pond.z)
  const leaf = new Sculpt(),
    seed = new Sculpt()
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3 + 0.43
    const x = 0.251 * Math.cos(a),
      z = 0.251 * Math.sin(a)
    leaf.ball(
      i === 1 ? '#24584a' : '#517740',
      [x, -0.009, z],
      [0.286, 0.036, 0.238],
      [0.09, a, 0.087],
    )
    for (let k = -2; k <= 2; k++) {
      const t = k * 0.79 + a
      leaf.stick(
        '#9ea245',
        [x, 0.026, z],
        [x + 0.211 * Math.cos(t), 0.014, z + 0.19 * Math.sin(t)],
        0.007,
        0.26,
        4,
      )
    }
  }
  const pads = leaf.mesh(plant)
  pads.castShadow = false
  seed.ball('#ffca31', [0, 0.184, 0], [0.137, 0.106, 0.134])
  for (let i = 0; i < 15; i++)
    seed.ball(
      '#fff6b5',
      [
        0.154 * Math.cos(i * 2.4),
        0.21 + (i % 3) * 0.015,
        0.154 * Math.sin(i * 2.4),
      ],
      [0.014, 0.043, 0.014],
      [0, 0, 0],
      6,
    )
  const middle = seed.mesh(plant, 'light')
  const geo = petalGeometry(),
    colors = geo.getAttribute('color'),
    uv = geo.getAttribute('uv')
  const col = new THREE.Color(),
    ivory = new THREE.Color('#fff5d2')
  for (let i = 0; i < colors.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    col.set('#fa3555').lerp(ivory, 0.074 + 0.66 * v * v + 0.19 * u * u)
    colors.setXYZ(i, col.r, col.g, col.b)
  }
  const petals = new THREE.InstancedMesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.47,
      metalness: 0.09,
      side: THREE.DoubleSide,
      emissive: '#ff5a19',
      emissiveIntensity: 0.06,
    }),
    petalCount,
  )
  petals.frustumCulled = false
  plant.add(petals)
  const light = halo(plant, glow, [0, 0.352, 0.091], '#ff9226', 1.96, 0.22)
  const cursor = new THREE.Object3D()
  let opened = -1
  return (now: number, arrival: number, still: boolean, tap: number) => {
    const progress = still
      ? Number(arrival <= now)
      : clamp((now - arrival) / 1.54)
    const bloom = progress ** 2 * (3 - 2 * progress)
    const spring =
      still || now - tap > 2.9
        ? 0
        : Math.exp(-3 * (now - tap)) * Math.sin(12 * (now - tap))
    plant.position.y =
      -0.272 +
      0.083 * bloom +
      0.009 * (still ? 0 : Math.sin(now * 2.17)) * bloom
    plant.rotation.z = 0.056 + bloom * (-0.05 + spring * 0.34)
    plant.rotation.x = 0.081 * spring
    light.material.opacity =
      0.063 + bloom * (still ? 0.63 : 0.63 + 0.124 * Math.sin(now * 2.17))
    if (opened === bloom && !spring) return
    opened = spring ? -1 : bloom
    middle.visible = bloom > 0.11
    pads.scale.setScalar(0.74 + 0.26 * bloom)
    for (let i = 0; i < petalCount; i++) {
      const outer = i < 9
      const a = outer ? (i / 9) * tau : ((i - 9) / 7) * tau + 0.3
      const spread = outer ? 0.28 + bloom * 1.038 : 0.114 + bloom * 0.908
      cursor.rotation.set(
        spread + 0.083 * Math.sin(i * 1.7) + spring * 0.19,
        a,
        0,
        'YXZ',
      )
      cursor.scale.setScalar((outer ? 0.339 : 0.263) * (1 + 0.451 * bloom))
      cursor.updateMatrix()
      petals.setMatrixAt(i, cursor.matrix)
    }
    petals.instanceMatrix.needsUpdate = true
    petals.material.emissiveIntensity = 0.071 + 0.32 * bloom
    light.position.y = 0.38
  }
}
