import { CatmullRomCurve3, Group, Mesh, TubeGeometry, Vector3 } from 'three'
import { ball, winding } from '../wharf/cargo'
import {
  gold,
  ivory,
  mint,
  pine,
  red,
  type Finish,
  type XYZ,
} from '../../../three/clay/shaded/model'
import { ease, pulse, sculpt, type Actor } from './actor'

// The camera follows a ball of wool along a loop in its own thread.
export function unravel(finish: Finish): Actor {
  const body = new Group()
  const curve = new CatmullRomCurve3(
    [
      [-4, 0.173, 0.27],
      [-2, -0.227, 0.341],
      [-0.81, 0.134, 0.188],
      [0.357, 0.716, 0.284],
      [0.719, 0.284, 0.074],
      [0.36, -0.462, -0.256],
      [-0.387, -0.425, -0.255],
      [-0.714, 0.34, -0.205],
      [-0.402, 0.681, -0.067],
      [1, 0.065, 0.116],
      [2, -0.273, 0.139],
      [4, 0.316, 0.12],
    ].map(([x, y, z]) => new Vector3(x, y, z)),
  )
  const path = sculpt(
    finish,
    (m) => {
      m.put(new TubeGeometry(curve, 105, 0.054, 8, false), '#d31b75', [0, 0, 0])
      m.put(
        new TubeGeometry(curve, 105, 0.018, 6, false),
        '#ff96a8',
        [0, 0.017, 0.037],
      )
    },
    body,
  )
  const wire = path.children[0] as Mesh
  wire.material = [finish.clay]
  const fiber = wire.geometry
  const wool = sculpt(finish, (m) => winding(m, [0, 0, 0], 0.567, -0.288), body)
  const point = new Vector3()
  return {
    body,
    apex: [0.518, 0.422],
    size: 1.22,
    start: 0.292,
    end: 0.363,
    pose(t, time) {
      const travel = ease(t, 0.066, 0.849)
      const u = 0.31 + 0.385 * travel
      const stop = Math.floor(105 * u)
      const first = Math.floor(105 * 0.663 * ease(t, 0.47, 0.912))
      const count = Math.max(0, stop - first)
      const stride = 105 * 8 * 6
      fiber.clearGroups()
      fiber.addGroup(first * 8 * 6, count * 8 * 6, 0)
      fiber.addGroup(stride + first * 6 * 6, count * 6 * 6, 0)
      path.visible = count > 0 && t < 0.885
      curve.getPointAt(u, point)
      const loop = pulse(t, 0.007, 0.385, 0.91)
      body.position.x -= loop * point.x * 0.214
      body.position.y -= loop * point.y * 0.234
      wool.position.copy(point).multiplyScalar(loop)
      wool.position.z += 0.362
      wool.rotation.set(0.271 + 0.4 * Math.sin(t * 6), -0.5, -time * 7.5)
      wool.scale.setScalar(1 + 0.102 * Math.sin(Math.PI * 2 * t))
    },
  }
}

export function kit(finish: Finish): Actor {
  const body = new Group()
  const bags = [-1, 1].map((side) =>
    sculpt(
      finish,
      (m) => {
        const kit = side > 0 ? red : '#ffb52c'
        const trim = side > 0 ? '#842243' : pine
        m.box(kit, [0, 0, 0], [0.785, 0.863, 0.487], undefined, 0.084, 2)
        m.ring(trim, [0, 0.392, -0.014], 0.147, undefined, true)
        m.box(
          trim,
          [0, -0.136, 0.246],
          [0.679, 0.39, 0.254],
          undefined,
          0.23,
          2,
        )
        m.box(ivory, [0, -0.081, 0.379], [0.595, 0.037, 0.025])
        m.box(gold, [0.136 * side, -0.154, 0.396], [0.071, 0.139, 0.044])
        for (const j of [-1, 1])
          m.box(ivory, [0.185 * j, 0.211, 0.239], [0.064, 0.29, 0.032])
        const bottle: XYZ = [-side * 0.441, -0.126, -0.063]
        m.drum(mint, bottle, 0.121, 0.508)
        m.drum(ivory, [bottle[0], 0.155, bottle[2]], 0.094, 0.091)
        m.drum(kit, [bottle[0], 0.212, bottle[2]], 0.093, 0.056)
      },
      body,
    ),
  )
  const match = sculpt(finish, (m) => ball(m, [0, 0, 0], 0.453), body)
  return {
    body,
    apex: [0.483, 0.442],
    size: 1.12,
    end: 0.175,
    pose(t, time) {
      const open = ease(t, 0.305, 0.835)
      bags.forEach((bag, i) => {
        const s = i ? 1 : -1
        bag.position.set(
          s * (0.543 + open * 3.15),
          -0.21 + 0.381 * pulse(t, 0.09 + i * 0.08, 0.355, 0.753),
          0,
        )
        bag.rotation.set(0.131, 0.273 * s, -s * (0.247 + 0.92 * open))
        bag.scale.setScalar(1 - ease(t, 0.526, 0.838))
      })
      match.visible = t > 0.343
      match.rotation.set(time * 4.38, 2.3 * t, -time * 5.6)
      match.position.set(
        0,
        0.546 * pulse(t, 0.33, 0.616, 0.917),
        -0.74 + 1.09 * open,
      )
      match.scale.setScalar(
        ease(t, 0.325, 0.59) * (1 + 0.13 * Math.sin(11 * t)),
      )
    },
  }
}
