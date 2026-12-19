// Read the renderer's projected landmarks. All input still goes through
// Chrome, even when a camera move has put the landmark in a new place.
const { observeScenes } = require('./lib/browser.cjs')

module.exports = async (page) => {
  await observeScenes(page)
  await page.addInitScript(() => {
    const harbor = () =>
      window.scenes.findLast((scene) =>
        scene.__r3f?.root.getState().gl.domElement.closest('.harbor-stage'),
      )
    window.portObject = (name) => harbor().getObjectByName(name)
    window.portPoint = (name, local = [0, 0, 0]) => {
      const scene = harbor()
      const item = name ? scene.getObjectByName(name) : scene
      const { camera, size } = scene.__r3f.root.getState()
      const point = item.position.clone().set(...local)
      item.localToWorld(point).project(camera)
      return [
        ((point.x + 1) * size.width) / 2,
        ((1 - point.y) * size.height) / 2,
      ].map(Math.round)
    }
  })
}
