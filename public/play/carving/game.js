import { watchStone } from './perch.js'
import { createGuide } from './guide.js'
import { keepStone, forgetStone, resumeStone, restoreCuts } from './memory.js'
import {
  DONE_AT,
  carveStroke,
  createCarving,
  progress,
  settle,
  toolRadius,
} from './carve.js'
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
const status = document.querySelector('#status')
const undo = document.querySelector('#undo')
const snapshots = []
const keys = new Set()
const cursor = { x: surface.width / 2, y: 310 }
const percentage = document.querySelector('#percentage')
const meter = document.querySelector('#progress')
const width = surface.width
const height = surface.height
const chips = createChips(document.querySelector('#chips'), width, height)
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const startle = watchStone(document.querySelector('#redstart'), reducedMotion)
let guide
let startAmount = 0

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

function remember() {
  if (snapshots.length === 6) snapshots.shift()
  snapshots.push({
    seed: carving.seed,
    cur: carving.cur.slice(),
    removed: carving.removed,
    complete,
  })
  undo.disabled = false
}

function reset(saved = null, prior = null) {
  guide?.clear()
  keys.clear()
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
  if (!prior) started = false
  dirty = false
  delete game.dataset.complete
  chisel.hidden = true
  chips.clear()
  seed = prior?.seed ?? saved?.seed ?? seed + 1
  if (!prior || carving.seed !== seed) {
    carving = createCarving(width, height, seed)
    guide = createGuide(surface, chisel, toolRadius(carving))
    drawStone = createStoneRenderer(surface, carving)
  }
  if (prior) {
    carving.cur.set(prior.cur)
    carving.removed = prior.removed
  } else restoreCuts(carving, saved)
  if ((saved?.complete || prior?.complete) && progress(carving) >= DONE_AT) {
    complete = true
    game.dataset.complete = ''
  }
  drawStone(progress(carving))
  updateProgress(progress(carving))
  status.textContent = complete ? 'Shrine revealed' : ''
  if (!carving.removed) guide.start()
  else if (!complete && progress(carving) >= 0.65) guide.hint(carving)
}

function requestFrame() {
  if (!frame) frame = requestAnimationFrame(tick)
}

function tick(time) {
  frame = 0
  const dt =
    lastTime === null ? 1 / 60 : Math.min(0.05, (time - lastTime) / 1000)
  let changed = false
  if (keys.size) steer(dt)

  if (
    lastPoint &&
    (activePointer !== null || keys.size || pending.length) &&
    polishTime === null &&
    !complete
  ) {
    const points = pending.length ? pending : [lastPoint]
    pending = []
    for (const point of points) {
      const hits = carveStroke(
        carving,
        lastPoint.x,
        lastPoint.y,
        point.x,
        point.y,
        dt / points.length,
      )
      lastPoint = point
      if (!hits.length) continue
      if (!started) {
        started = true
        analytics.then((client) => client?.track('start', 'carving'))
      }
      startle()
      dirty = true
      changed = true
      if (!reducedMotion.matches) {
        for (const hit of hits) chips.scatter(hit.x, hit.y, hit.removed)
      }
    }
    if (progress(carving) >= DONE_AT) {
      guide.clear()
      keys.clear()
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
      status.textContent = 'Shrine revealed'
    }
  }

  if (changed) {
    const revealed = progress(carving)
    drawStone(revealed)
    updateProgress(revealed)
  }

  const falling = chips.draw(dt)
  if (
    (!complete && (activePointer !== null || keys.size)) ||
    polishTime !== null ||
    falling
  ) {
    lastTime = time
    requestFrame()
  } else {
    lastTime = null
  }
}

function getPoint(event) {
  const rect = surface.getBoundingClientRect()
  return {
    x: Math.max(
      0,
      Math.min(width, ((event.clientX - rect.left) / rect.width) * width),
    ),
    y: Math.max(
      0,
      Math.min(height, ((event.clientY - rect.top) / rect.height) * height),
    ),
  }
}

function begin(point) {
  remember()
  guide.clear()
  startAmount = progress(carving)
  lastPoint = point
  pending = [point]
  requestFrame()
}

function finish() {
  if (complete || polishTime !== null) return
  if (progress(carving) >= 0.65 || progress(carving) - startAmount < 0.0001)
    guide.hint(carving)
}

function showChisel(event, point) {
  if (complete || polishTime !== null) return
  if (event.pointerType !== 'touch' || activePointer !== null) {
    guide.point(point, event.pointerType === 'touch')
  }
}

surface.addEventListener('pointerdown', (event) => {
  if (
    event.button !== 0 ||
    keys.size ||
    activePointer !== null ||
    complete ||
    polishTime !== null
  )
    return
  activePointer = event.pointerId
  surface.setPointerCapture(activePointer)
  begin(getPoint(event))
  showChisel(event, lastPoint)
})

surface.addEventListener('pointermove', (event) => {
  if (
    keys.size ||
    (activePointer !== null && event.pointerId !== activePointer)
  )
    return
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
  if (event.pointerType === 'touch') chisel.hidden = true
  finish()
})

function cancelStroke(event) {
  if (event.pointerId !== activePointer) return
  activePointer = null
  lastPoint = null
  pending = []
  chisel.hidden = true
  finish()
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
function undoCut() {
  if (!snapshots.length || activePointer !== null) return
  reset(null, snapshots.pop())
  undo.disabled = !snapshots.length
  if (carving.removed) keepStone(carving, complete)
  else forgetStone()
}
undo.addEventListener('click', undoCut)
window.addEventListener('keydown', (event) => {
  if (
    event.key.toLowerCase() === 'z' &&
    (event.ctrlKey || event.metaKey) &&
    !event.shiftKey
  ) {
    event.preventDefault()
    if (!event.repeat) undoCut()
  }
})

function steer(dt) {
  const dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
  const dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'))
  const step = (dt * 255) / (Math.hypot(dx, dy) || 1)
  const r = toolRadius(carving)
  cursor.x = Math.max(r, Math.min(width - r, cursor.x + dx * step))
  cursor.y = Math.max(r, Math.min(height - r, cursor.y + dy * step))
  guide.point(cursor, false)
  pending.push({ ...cursor })
}

surface.addEventListener('focus', () => {
  if (surface.matches(':focus-visible') && !complete) guide.point(cursor, false)
})
surface.addEventListener('keydown', (event) => {
  if (
    !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(
      event.key,
    ) ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return
  event.preventDefault()
  if (complete || polishTime !== null || activePointer !== null || event.repeat)
    return
  if (!keys.size) begin({ ...cursor })
  keys.add(event.key)
  steer(0.025)
})
surface.addEventListener('keyup', (event) => {
  if (keys.delete(event.key) && !keys.size) finish()
})
function releaseKeys() {
  if (keys.size) {
    keys.clear()
    finish()
  }
  chisel.hidden = true
}
surface.addEventListener('blur', releaseKeys)
window.addEventListener('blur', releaseKeys)
document.querySelector('#reset').addEventListener('click', () => {
  if (carving.removed) remember()
  forgetStone()
  reset()
})
reset(resumeStone())
