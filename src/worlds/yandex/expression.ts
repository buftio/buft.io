import { InstancedMesh, Matrix4, Mesh, type Object3D } from 'three'
import { clay, geo } from '@/three/clay/primitives'

export function expression(head?: Object3D) {
  if (!head) return
  // Shopper batches the two eyes and both cheeks together, separate from hair.
  const face = head.children.find(
    (part): part is InstancedMesh =>
      part instanceof InstancedMesh && part.count === 4,
  )
  const mouth = head.children.find(
    (part) => part instanceof Mesh && part.geometry === geo.smile,
  )
  if (!face || !mouth) return
  for (const part of head.children) {
    if (part instanceof Mesh && part.geometry === geo.sphere)
      part.geometry = geo.smoothSphere
  }
  const eyes = [-1, 1].map((side) => {
    const light = new Mesh(geo.sphere, clay('#fff8db'))
    head.add(light)
    return { side, light }
  })
  const matrix = new Matrix4()
  return {
    look(down: number, turn: number, blink: number, smile: number) {
      eyes.forEach(({ side, light }, i) => {
        const x = side * 0.07 + turn * 0.012
        const y = 0.027 - down * 0.023
        const z = Math.sqrt(0.18 ** 2 - x * x - y * y)
        const open = 1 - 0.85 * blink
        matrix.makeScale(0.045, 0.05 * open, 0.04).setPosition(x, y, z)
        face.setMatrixAt(i, matrix)
        light.position.set(x - 0.005, y + 0.009 * open, z + 0.018)
        light.scale.setScalar(0.013 * open)
      })
      face.instanceMatrix.needsUpdate = true
      mouth.scale.set(0.11 + smile * 0.026, 0.065 + smile * 0.044, 0.1)
      mouth.position.set(0, -0.053, 0.166)
    },
    dispose() {
      for (const { light } of eyes) head.remove(light)
    },
  }
}
