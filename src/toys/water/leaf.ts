import * as THREE from 'three'
import { bed, Channels, clamp, spout, spring, between } from './channels'
import { Sculpt, type V } from '../sculpt'
import { waterLevel } from './shoreline'

function maple(parent: THREE.Group) {
  const leaf = new Sculpt()
  const tips = [
    [-0.09, 0.34],
    [-0.77, 0.57],
    [-0.63, 0.08],
    [-1.21, -0.24],
    [-0.48, -0.27],
    [-0.77, -0.82],
    [-0.24, -0.55],
    [0, -1.39],
    [0.24, -0.55],
    [0.77, -0.82],
    [0.48, -0.27],
    [1.21, -0.24],
    [0.63, 0.08],
    [0.77, 0.57],
    [0.09, 0.34],
  ]
  const center: V = [0, 0.07, 0.218]
  for (let i = 0; i < tips.length - 1; i++) {
    const [u, v] = tips[i],
      [w, z] = tips[i + 1]
    const a: V = [u, i % 2 ? 0.09 : 0.205, v],
      b: V = [w, i % 2 ? 0.205 : 0.09, z]
    leaf.face(center, b, a, i % 2 ? '#ff8023' : '#f7350b')
    if (i % 2) leaf.stick('#ffc24d', center, a, 0.043, 0.24, 4)
  }
  leaf.stick('#ffb531', center, [0, 0.174, 0.978], 0.061, 0.38)
  const mesh = leaf.mesh(parent, 'light')
  mesh.scale.setScalar(0.142)
  mesh.visible = false
  return mesh
}

export function traveller(
  root: THREE.Group,
  net: Channels,
  wave: (x: number, z: number, t: number) => void,
) {
  const leaf = maple(root)
  const path = new THREE.CatmullRomCurve3()
  let start = -10,
    duration = 0,
    stamp = -1
  let previous = false
  function launch(now: number) {
    const points = net.drift(spout, now)
    if (!points.length) return
    let distance = 0
    const route: THREE.Vector3[] = []
    for (let j = 0; j < points.length; j++) {
      const p = points[j]
      if (j > 0) distance += between(points[j - 1], p)
      if (j % 2 === 0 || j === points.length - 1) {
        const a = points[j - 1] ?? p,
          b = points[j + 1] ?? p
        route.push(
          new THREE.Vector3(
            (p.x * 2 + a.x + b.x) / 4,
            bed(p.z) + 0.014,
            (p.z * 2 + a.z + b.z) / 4,
          ),
        )
      }
    }
    path.points = route
    path.updateArcLengths()
    start = now + 0.41
    duration = Math.max(1.8, distance / 1.29)
    stamp = net.version
  }
  const place = new THREE.Vector3()
  function animate(
    now: number,
    still: boolean,
    carving: boolean,
    replay: boolean,
  ) {
    const ready = net.spill <= now
    if (!ready || still) {
      leaf.visible = false
      previous = ready
      stamp = -1
      return
    }
    if (
      !carving &&
      (!previous || replay || (stamp !== net.version && net.spill > 0))
    )
      launch(now)
    if (carving && net.version !== stamp) leaf.visible = false
    previous = ready
    if (stamp !== net.version) return
    const t = now - start
    const passage = t - 1.81
    const drop = passage - duration
    leaf.visible = t >= 0 && drop < 4.77
    if (!leaf.visible) return
    if (passage < 0) {
      const u = clamp(t / 1.81)
      place.set(
        spring.x + (1 - u) * 2.16 + 0.21 * Math.sin(u * 12) * (1 - u),
        bed(spring.z) + 0.015 + 1.8 * (1 - u),
        spring.z + (1 - u) * 0.59 + 0.17 * Math.sin(u * 6.283),
      )
    } else if (drop < 0) {
      path.getPointAt(clamp(passage / duration), place)
      if (passage < 0.036) wave(place.x, place.z, now)
    } else if (drop < 0.43) {
      const u = drop / 0.43
      place.set(
        spout.x - 1.29 * u,
        bed(spout.z) - 0.047 * u - 1.798 * u ** 5,
        spout.z + 0.013,
      )
    } else {
      const u = drop - 0.43
      place.set(
        -4.26 - 0.46 * u,
        waterLevel + 0.066 + 0.014 * Math.sin(t * 4),
        spout.z + 0.35 * u,
      )
    }
    leaf.position.copy(place)
    leaf.scale.setScalar(0.141 * (1 - clamp((drop - 3.8) / 0.95)))
    leaf.rotation.set(
      (passage < 0 ? 0.69 : 0.084) * Math.sin(t * 5),
      t * 2.34,
      0.067 * Math.cos(t * 6) + (drop > 0 && drop < 0.43 ? drop * 13 : 0),
    )
  }
  return animate
}
