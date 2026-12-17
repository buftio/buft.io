import { hasShortcutModifier } from '@/lib/keyboard'
import { measurePage, track } from '../../../public/visit.js'
import {
  between,
  Channels,
  edge,
  mouth,
  pools,
  spring,
  type Point,
} from './channels'
import { shrineSound } from './voice'
import { storeCuts } from './save'

export type Frame = {
  now: number
  delta: number
  still: boolean
  pointer: Point | null
  carving: boolean
  start: Point | null
  taps: number[]
}
export type View = {
  resize: () => void
  pick: (x: number, y: number) => Point | null
  hit: (x: number, y: number) => number
  render: (frame: Frame) => void
  wave: (x: number, z: number, now: number) => void
  chips: (x: number, z: number, now: number, wet: boolean) => void
  dispose: () => void
}

export const invitation = 'Carve a stream to the birdbath'
export const initial = {
  undo: false,
  marked: false,
  filled: 0,
  hint: invitation,
  saved: false,
  ready: false,
  status: '',
}

type Report = typeof initial
const keyboardStep = 0.121

export function play(
  canvas: HTMLCanvasElement,
  net: Channels,
  view: View,
  report: (s: Report) => void,
) {
  const voice = shrineSound()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const frame: Frame = {
    now: 0,
    delta: 0,
    still: reduce.matches,
    pointer: null,
    carving: false,
    start: null,
    taps: [-100, -100, -100],
  }
  let last = performance.now(),
    now = 0,
    raf = 0,
    liveUntil = 0
  let current = 0,
    pressed: Point | null = null,
    pen: Point | null = null
  let traveling = false,
    started = false,
    storage = net.marked,
    keyboard = false
  let message = '',
    messageEnds = 0
  let startId: number | null = null
  let previous = ''
  const unmeasure = measurePage('carving')
  track('view', 'carving')
  const active = () =>
    net.fills.reduce((mask, t, i) => mask | (t <= now ? 1 << i : 0), 0)
  const dirty = () => net.canUndo || net.marked

  function display() {
    const mask = active()
    const hint = frame.start
      ? 'Tap where the water should go'
      : message && now < messageEnds
        ? message
        : keyboard
          ? 'Arrow keys to carve · Enter to lift'
          : mask === 7
            ? ''
            : mask === 0
              ? invitation
              : ''
    const key = [mask, hint, storage, net.version, net.canUndo].join()
    if (key === previous) return
    previous = key
    const filled = pools.filter((_, i) => mask & (1 << i))
    const status = filled.length
      ? 'Water reached the ' + filled.map((p) => p.name).join(', ') + '.'
      : ''
    report({
      marked: net.marked,
      undo: net.canUndo,
      ready: true,
      hint,
      saved: storage,
      filled: mask,
      status,
    })
  }

  function tick(stamp: number) {
    raf = 0
    if (document.hidden) return
    const delta = (stamp - last) * 0.001
    if (!frame.still && now > liveUntil && delta < 0.031) {
      raf = requestAnimationFrame(tick)
      return
    }
    last = stamp
    frame.delta = Math.min(0.069, Math.max(0, delta))
    now += frame.delta
    frame.now = now
    const mask = active()
    if (current !== mask) {
      for (let i = 0; i < 3; i++)
        if (mask & (1 << i) && !(current & (1 << i))) voice.bell(i)
      if (mask === 7 && current !== 7 && started) track('revealed', 'carving')
      current = mask
      previous = ''
    }
    view.render(frame)
    if (!previous || (message && now >= messageEnds)) {
      if (now >= messageEnds) message = ''
      display()
    }
    if (!frame.still || now < liveUntil) raf = requestAnimationFrame(tick)
  }

  function redraw(duration = 0.1) {
    liveUntil = Math.max(liveUntil, now + duration)
    if (!raf && !document.hidden) {
      last = performance.now() - 16
      raf = requestAnimationFrame(tick)
    }
  }

  function tell(text: string, duration = 2.7) {
    message = text
    messageEnds = now + duration
    display()
    redraw(frame.still ? duration : 0.18)
  }

  function finish() {
    if (net.finish()) storage = storeCuts(net) && net.marked
    startId = null
    pressed = null
    pen = null
    traveling = false
    frame.carving = false
    display()
    redraw(0.26)
  }

  function mark(a: Point, b: Point) {
    if (!net.cut(a, b, frame.still ? now - 1000 : now)) return false
    if (!started) track('start', 'carving')
    started = true
    const wet = net.wet(b, now)
    voice.scratch(wet)
    if (!frame.still) view.chips(b.x, b.z, now, wet)
    redraw(frame.still ? 0.05 : 1.86)
    return true
  }

  function connect(a: Point, b: Point) {
    frame.start = null
    net.begin()
    mark(a, b)
    finish()
  }

  function point(event: PointerEvent) {
    return view.pick(event.clientX, event.clientY)
  }

  function press(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || startId !== null) return
    const p = point(event)
    if (!p) return
    const target = view.hit(event.clientX, event.clientY)
    if (edge(p.x, p.z) < -0.28 && target === -1) {
      frame.start = null
      display()
      redraw()
      return
    }
    if (keyboard) finish()
    keyboard = false
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(event.pointerId)
    startId = event.pointerId
    frame.pointer = p
    pressed = p
    pen = target < 0 ? p : pools[target]
    frame.carving = true
    net.begin()
    redraw(0.45)
  }

  function move(event: PointerEvent) {
    if (!event.isPrimary || (startId !== null && event.pointerId !== startId))
      return
    const p = point(event)
    if (!p || keyboard) return
    frame.pointer = p
    if (pressed && pen && (traveling || between(pressed, p) > 0.052)) {
      frame.start = null
      message = ''
      traveling = true
      mark(pen, p)
      pen = p
    }
    redraw(0.16)
  }

  function up(event: PointerEvent) {
    if (event.pointerId !== startId || !pressed) return
    const p = point(event) ?? pressed
    if (!traveling && between(pressed, p) < 0.12) {
      const id = view.hit(event.clientX, event.clientY)
      const point = id < 0 ? p : pools[id]
      if (frame.start && between(frame.start, point) > 0.17) {
        const a = frame.start
        finish()
        connect(a, point)
        frame.pointer = null
        return
      }
      if (id >= 0) {
        if (id === 0) voice.chirp()
        else voice.bell(id)
        frame.taps[id] = now
        view.wave(point.x, point.z, now)
        redraw(frame.still ? 0.05 : 1.68)
      }
      if (net.wet(point, now) || between(p, spring) < 0.57) {
        frame.start = frame.start ? null : point
        view.wave(point.x, point.z, now)
      } else if (id < 0) mark(p, p)
    } else {
      move(event)
      const end = view.hit(event.clientX, event.clientY)
      if (end >= 0 && pen) mark(pen, pools[end])
      if (
        !frame.still &&
        active() === 0 &&
        !net.wet(pressed, now) &&
        net.fills.every((t) => !Number.isFinite(t))
      )
        tell('Join the groove to the spring')
    }
    if (event.pointerType !== 'mouse') frame.pointer = null
    finish()
  }
  function undo(clear = false) {
    finish()
    keyboard = false
    frame.start = null
    frame.pointer = null
    if (clear) net.reset()
    else net.undo()
    frame.taps.fill(-100)
    storage = storeCuts(net) && net.marked
    message = ''
    display()
    redraw()
  }

  function keys(event: KeyboardEvent) {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 'z' &&
      !event.shiftKey &&
      dirty()
    ) {
      event.preventDefault()
      undo()
      return
    }
    if (event.key === 'Escape') {
      frame.start = null
      keyboard = false
      frame.pointer = null
      finish()
      return
    }
    if (
      event.target !== canvas ||
      startId !== null ||
      hasShortcutModifier(event)
    )
      return
    const dx =
      Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')
    const dz =
      Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')
    if (!dx && !dz && !['Enter', ' '].includes(event.key)) return
    event.preventDefault()
    if (!keyboard) {
      frame.pointer = { ...mouth }
      keyboard = true
      frame.start = null
      frame.carving = true
      net.begin()
    }
    if (!dx && !dz) {
      if (event.repeat) return
      if (frame.carving) finish()
      else {
        net.begin()
        frame.carving = true
      }
      tell(
        frame.carving
          ? 'Carving · Arrow keys to move'
          : 'Chisel lifted · Enter to carve',
      )
      return
    }
    const a = frame.pointer ?? mouth
    const b = { x: a.x + dx * keyboardStep, z: a.z + dz * keyboardStep }
    if (edge(b.x, b.z) < 0.04) return
    if (frame.carving) mark(a, b)
    frame.pointer = b
    display()
    redraw(0.54)
  }

  function release() {
    keyboard = false
    frame.start = null
    frame.pointer = null
    finish()
  }
  function cancel(e: PointerEvent) {
    if (e.pointerId === startId) release()
  }
  function leave() {
    if (startId === null && !keyboard) {
      frame.pointer = null
      redraw()
    }
  }
  function resize() {
    view.resize()
    redraw()
  }
  function preference() {
    frame.still = reduce.matches
    redraw()
  }
  function visibility() {
    voice.visible(!document.hidden)
    if (document.hidden) {
      release()
      cancelAnimationFrame(raf)
      raf = 0
    } else redraw()
  }
  function water(i: number) {
    const pool = pools[i]
    if (!pool) return
    finish()
    const wet = [mouth, ...pools.filter((p) => net.wet(p, now))]
    const closest = wet.sort((a, b) => between(a, pool) - between(b, pool))[0]
    if (closest === pool) {
      frame.taps[i] = now
      redraw(1.7)
      return
    }
    connect(closest, pool)
  }

  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('lostpointercapture', cancel)
  canvas.addEventListener('pointercancel', cancel)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('blur', release)
  window.addEventListener('pagehide', release)
  window.addEventListener('keydown', keys)
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('resize', resize)
  reduce.addEventListener('change', preference)
  current = active()
  view.render(frame)
  display()
  redraw()
  return {
    undo,
    water,
    toggle: voice.toggle,
    close() {
      if (net.finish()) storeCuts(net)
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('lostpointercapture', cancel)
      canvas.removeEventListener('pointercancel', cancel)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('blur', release)
      window.removeEventListener('pagehide', release)
      window.removeEventListener('keydown', keys)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', resize)
      reduce.removeEventListener('change', preference)
      cancelAnimationFrame(raf)
      voice.close()
      unmeasure()
      view.dispose()
    },
  }
}
