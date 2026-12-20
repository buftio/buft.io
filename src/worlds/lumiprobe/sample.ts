import type { Molecule } from '../../lib/lab/molecule.ts'
import type { Fit, View } from './projection.ts'

// The same three carbons stay put when the red bead moves to another socket.
export function example(middle: boolean): Molecule {
  return {
    atoms: [
      { id: 0, element: 'C', x: -1.4, y: 0.55 },
      { id: 1, element: 'C', x: 0, y: 0.04 },
      { id: 2, element: 'C', x: 1.4, y: 0.55 },
      { id: 3, element: 'O', x: middle ? 0 : 2.3, y: middle ? -1.41 : -0.59 },
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [middle ? 1 : 2, 3],
    ],
  }
}
export function sampleFit(view: View): Fit {
  const { safeWidth, safeDepth, moleculeX, moleculeZ } = view.layout
  const scale = Math.min(1.38, safeWidth / 5.52, safeDepth / 3.7)
  return { scale, x: moleculeX - 0.55 * scale, z: moleculeZ + 0.49 * scale }
}
export function transfer(t: number): Molecule {
  if (t <= 0 || t >= 1) return example(t >= 1)
  const m = example(false)
  const red = m.atoms[3]
  red.x = 2.3 * (1 - t)
  red.y = -0.59 - 0.82 * t
  m.bonds.pop()
  return m
}
