import { keepStone, forgetStone, resumeStone, restoreCuts } from './memory.js'
import { DONE_AT, carveStroke, createCarving, progress, settle, toolRadius } from './carve.js'
import { createChips } from './chips.js'
import { createStoneRenderer } from './stone.js'

const analytics = import('../../visit.js').catch(() => null)
analytics.then((client) => {
  client?.track('view', 'carving')
  client?.measurePage('carving')
})

const game = document.querySelector('.game')
const surface = document.querySelector('#surface')
const chisel = document.querySelector('#chisel')
const instructions = document.querySelector('#instructions')
const percentage = document.querySelector('#percentage')
const meter = document.querySelector('#progress')
const width = surface.width
const height = surface.height
const chips = createChips(document.querySelector('#chips'), width, height)
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const prompt = instructions.textContent

let seed = 0
let carving
let drawStone
let activePointer = null
let lastPoint = null
let pending = []
let frame = 0
let lastTime = null
let polishTime = null
let complete = false
let started = false
let dirty = false

function updateProgress(value) {
  const percent = complete ? 100 : Math.floor(value * 100)
  if (meter.value === percent) return
  game.style.setProperty('--shadow', String(0.68 - percent * 0.005))
  meter.value = percent
  percentage.textContent = `${percent}%`
}

function reset(saved = null) {
  if (activePointer !== null && surface.hasPointerCapture(activePointer)) {
    surface.releasePointerCapture(activePointer)
  }
  cancelAnimationFrame(frame)
  frame = 0
  lastTime = null
  activePointer = null
  lastPoint = null
  pending = []
  polishTime = null
  complete = false
  started = false
  dirty = false
  delete game.dataset.complete
  chisel.hidden = true
  chips.clear()
  seed = saved?.seed ?? seed + 1
  carving = createCarving(width, height, seed)
  restoreCuts(carving, saved)
  if (saved?.complete && progress(carving) >= DONE_AT) {
    complete = true
    game.dataset.complete = ''
  }
  drawStone = createStoneRenderer(surface, carving)
  drawStone(progress(carving))
  updateProgress(progress(carving))
  instructions.textContent = complete ? 'Shrine revealed.' : prompt
}

function requestFrame() {
  if (!frame) frame = requestAnimationFrame(tick)
}

function tick(time) {
  frame = 0
  const dt = lastTime === null ? 1 / 60 : Math.min(0.05, (time - lastTime) / 1000)
  let changed = false

  if (lastPoint && (activePointer !== null || pending.length) && polishTime === null && !complete) {
    const points = pending.length ? pending : [lastPoint]
    pending = []
    for (const point of points) {
      const hits = carveStroke(carving, lastPoint.x, lastPoint.y, point.x, point.y, dt / points.length)
      lastPoint = point
      if (!hits.length) continue
      if (!started) {
        started = true
        analytics.then((client) => client?.track('start', 'carving'))
      }
      dirty = true
      changed = true
      if (!reducedMotion.matches) {
        for (const hit of hits) chips.scatter(hit.x, hit.y, hit.removed)
      }
    }
    if (progress(carving) >= DONE_AT) {
      polishTime = 0
      lastPoint = null
      chisel.hidden = true
    }
  }

  if (polishTime !== null) {
    polishTime += dt
    complete = reducedMotion.matches || polishTime >= 0.75
    settle(carving, complete ? 1 : 1 - Math.exp(-5 * dt))
    changed = true
    if (complete) {
      polishTime = null
      game.dataset.complete = ''
      keepStone(carving, true)
      analytics.then((client) => client?.track('revealed', 'carving'))
      instructions.textContent = 'Shrine revealed.'
    }
  }

  if (changed) {
    const revealed = progress(carving)
    drawStone(revealed)
    updateProgress(revealed)
  }

  const falling = chips.draw(dt)
  if ((!complete && activePointer !== null) || polishTime !== null || falling) {
    lastTime = time
    requestFrame()
  } else {
    lastTime = null
  }
}

function getPoint(event) {
  const rect = surface.getBoundingClientRect()
  return {
    x: Math.max(0, Math.min(width, ((event.clientX - rect.left) / rect.width) * width)),
    y: Math.max(0, Math.min(height, ((event.clientY - rect.top) / rect.height) * height)),
  }
}

function showChisel(event, point) {
  chisel.hidden = event.pointerType !== 'mouse' || complete || polishTime !== null
  if (chisel.hidden) return
  const radius = toolRadius(carving)
  chisel.style.width = `${(radius * 200) / width}%`
  chisel.style.height = `${(radius * 200) / height}%`
  chisel.style.left = `${((point.x - radius) * 100) / width}%`
  chisel.style.top = `${((point.y - radius) * 100) / height}%`
}

surface.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || activePointer !== null || complete || polishTime !== null) return
  activePointer = event.pointerId
  surface.setPointerCapture(activePointer)
  lastPoint = getPoint(event)
  pending = [lastPoint]
  showChisel(event, lastPoint)
  requestFrame()
})

surface.addEventListener('pointermove', (event) => {
  if (activePointer !== null && event.pointerId !== activePointer) return
  const point = getPoint(event)
  showChisel(event, point)
  if (event.pointerId === activePointer && lastPoint) pending.push(point)
})

surface.addEventListener('pointerleave', () => {
  chisel.hidden = true
})

surface.addEventListener('pointerup', (event) => {
  if (event.pointerId !== activePointer) return
  if (lastPoint) {
    const point = getPoint(event)
    const previous = pending.at(-1) ?? lastPoint
    if (point.x !== previous.x || point.y !== previous.y) pending.push(point)
  }
  activePointer = null
})

function cancelStroke(event) {
  if (event.pointerId !== activePointer) return
  activePointer = null
  lastPoint = null
  pending = []
  chisel.hidden = true
}

surface.addEventListener('pointercancel', cancelStroke)
surface.addEventListener('lostpointercapture', cancelStroke)
function saveCuts() {
  if (!dirty || complete) return
  keepStone(carving, false)
  dirty = false
}
window.addEventListener('pagehide', saveCuts)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveCuts()
})
document.querySelector('#reset').addEventListener('click', () => {
  forgetStone()
  reset()
})
reset(resumeStone())
