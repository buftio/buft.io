import * as THREE from 'three'
import { cos, sin } from './pose'
import { type Motion, type Table } from './table'

// A second, tight view of the same mesh. The tools stay out of this pass
// and no canvas pixels have to travel back from the GPU on a touch move.
export function optic(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  camera: THREE.OrthographicCamera,
  table: Table,
) {
  const detail = camera.clone()
  detail.layers.set(1)
  const target = new THREE.WebGLRenderTarget(272, 272, { samples: 2 })
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(1, 64),
    new THREE.MeshBasicMaterial({
      map: target.texture,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    }),
  )
  lens.name = 'magnified-stone'
  lens.renderOrder = 100
  lens.frustumCulled = false
  lens.quaternion.copy(camera.quaternion)
  scene.add(lens)
  function update(frame: Motion) {
    const { pointer: p, lens: glass } = frame
    lens.visible = !!p && !!glass
    if (!glass || !p) return
    const { left, top, size, width } = glass
    const half = width / 2
    detail.left = p.x - half
    detail.right = p.x + half
    detail.top = -p.z * cos + half
    detail.bottom = -p.z * cos - half
    detail.updateProjectionMatrix()
    const y = (top + size / 2 - table.middle) / table.scale
    lens.position.set(
      (left + size / 2 - table.width / 2) / table.scale,
      -sin * y,
      cos * y,
    )
    lens.scale.setScalar(size / (2 * table.scale))
    renderer.setRenderTarget(target)
    renderer.render(scene, detail)
    renderer.setRenderTarget(null)
  }
  function prepare() {
    const previous = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(target)
      renderer.render(scene, detail)
    } finally {
      renderer.setRenderTarget(previous)
    }
  }
  return { update, prepare, dispose: () => target.dispose() }
}
