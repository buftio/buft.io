const assert = require('node:assert/strict')

function trackDelivery() {
  const tracker = (window.__THREE_DEVTOOLS__ = new EventTarget())
  const scenes = []
  tracker.addEventListener('observe', ({ detail }) => {
    if (detail.isScene) scenes.push(detail)
  })
  const room = () => scenes.findLast((s) => s.getObjectByName('hip-contact'))
  window.drops = () =>
    scenes.reduce(
      (sum, s) => sum + s.getObjectsByProperty('name', 'serum-drop').length,
      0,
    )
  window.watchDelivery = () => {
    for (const scene of scenes)
      scene.traverseVisible((node) => {
        if (node.name === 'syringe')
          throw Error('Syringe visible before the fold')
      })
    window.delivery = []
    const sample = () => {
      const scene = room()
      const hip = scene?.getObjectByName('hip-contact')
      if (hip) {
        const tip = scene.getObjectByName('syringe-tip')
        const plunger = scene.getObjectByName('plunger')
        const world = (obj) => obj.getWorldPosition(obj.position.clone())
        if (tip && plunger)
          delivery.push({
            gap: world(tip).distanceTo(world(hip)),
            push: plunger.position.x,
            height: world(hip.parent).y,
            stretch: hip.parent.scale.y,
          })
      }
      if (!document.querySelector('.q-stage.is-ready'))
        requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }
}

function assertDelivery(motion) {
  const pressing = motion.filter(
    ({ push }, i) => push < 0.31 && push > (motion[i - 1]?.push ?? 0),
  )
  assert(pressing.length > 0, 'The plunger moves before the pig leaps')
  assert(
    pressing.every(({ gap }) => gap < 0.0001),
    'The tip stays on the same spot throughout compression',
  )
  const contact = motion.findIndex(
    ({ gap, push, stretch }) => gap < 0.005 && push > 0.05 && stretch < 0.96,
  )
  assert(contact >= 0, 'The tip meets the compressed hip as the plunger moves')
  assert(
    motion.slice(0, contact).every(({ height }) => height === 0),
    'Hooves stay on the ground until contact',
  )
  const hop = motion.findIndex(({ height, gap }) => height > 0.45 && gap > 0.15)
  assert(hop > contact, 'The syringe pulls away and the pig jumps')
  assert(
    motion
      .slice(hop)
      .some(({ height, stretch }) => height === 0 && stretch < 0.96),
    'The pig squashes as it lands',
  )
}

module.exports = { trackDelivery, assertDelivery }
