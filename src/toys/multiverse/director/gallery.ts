import * as T from 'three'
import type { Model, XYZ } from '@/three/clay/shaded/model'
import { up, tau } from '../stage/craft'

export function gallery(m: Model) {
  const brass = '#f5ae55'
  const copper = '#d8753f'
  const dark = '#713c36'
  const sea = '#155663'
  const at = (a: number, y: number, r: number): XYZ => [
    r * Math.cos(a),
    y,
    r * Math.sin(a),
  ]
  for (const [r, y, w, c] of [
    [1.088, 3.964, 0.023, brass],
    [1.087, 3.865, 0.024, copper],
    [0.695, 3.694, 0.037, dark],
    [0.776, 3.748, 0.019, brass],
    [1.045, 4.251, 0.013, brass],
    [1.021, 4.119, 0.015, copper],
    [0.882, 4.661, 0.017, brass],
    [0.792, 4.752, 0.033, copper],
    [0.716, 4.809, 0.016, brass],
    [0.231, 5.184, 0.046, copper],
  ] as const) {
    m.put(new T.TorusGeometry(r, w, 8, 90), c, [0, y, 0], undefined, up, 0.411)
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10,
      step = tau / 10
    m.rod(brass, at(a, 4.011, 1.022), at(a, 4.272, 1.022), 0.022)
    m.drum(dark, at(a, 4.057, 1), 0.056, 0.116)
    m.drum(brass, at(a, 4.019, 1), 0.067, 0.037)
    m.rod(copper, at(a, 3.593, 0.614), at(a, 3.899, 1.035), 0.026)
    m.rod(copper, at(a, 4.675, 0.865), at(a, 5.159, 0.203), 0.018)
    m.rod(sea, at(a, 4.03, 0.628), at(a, 4.682, 0.628), 0.046)
    m.drum(brass, at(a, 4.607, 0.63), 0.068, 0.073)
    for (const d of [-1, 1]) {
      const joint = at(a + (d * step) / 2, 4.028, 1.003)
      m.rod(copper, at(a, 4.218, 1.012), joint, 0.012)
      m.rod(
        brass,
        at(a, 4.028, 0.989),
        at(a + (d * step) / 2, 4.216, 1.001),
        0.009,
      )
    }
    for (let j = 0; j < 4; j++) {
      const b = a + step * j * 0.25
      m.oval(j % 2 ? brass : copper, at(b, 3.916, 1.083), [0.022, 0.021, 0.022])
    }
  }
}
