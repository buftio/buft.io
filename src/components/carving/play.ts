import { hasShortcutModifier } from '@/lib/keyboard'
import { measurePage, track } from '../../../public/visit.js'
import { type Block, type Tool } from './block'
import { type Pose, type Tip, point, sweep, cos } from './pose'
import { Table, type Motion, type StudioView } from './table'
import { remember } from './keepsake'
import { Score } from './score'
import { workshopSounds } from './sound'
import { loupe } from './loupe'

export const initial = {
  ready: false,
  marked: false,
  undo: false,
  redo: false,
  saved: false,
  error: false,
  status: '',
  tool: 'chisel' as Tool,
  lowLight: false,
  inspecting: false,
  lens: false,
}

export function work(
  canvas: HTMLCanvasElement,
  lens: HTMLCanvasElement,
  table: Table,
  stone: Block,
  pose: Pose,
  view: StudioView,
  report: (s: typeof initial) => void,
) {
  const sound = workshopSounds()
  const score = new Score()
  const guide = canvas.parentElement!.querySelector<HTMLElement>('.split-line')!
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const glass = loupe(canvas, lens, table)
  const flat = canvas.hasAttribute('data-flat')
  const frame: Motion = {
    t: 0,
    dt: 0,
    still: reduce.matches,
    lowLight: false,
    inspecting: false,
    moving: false,
    snap: 0,
    contact: null,
    pointer: null,
    tool: 'chisel',
    lens: null,
    down: false,
    selected: -20,
    hop: -20,
    press: -20,
    hit: -20,
    over: null,
    heading: -0.68,
  }
  let raf = 0,
    last = performance.now(),
    live = 0
  let started = false,
    keyboard = false,
    touching = false,
    zoom = false
  let id: number | null = null
  let grabX = 0,
    grabY = 0
  let moved = false
  let savedPose = pose.version
  let saved = true
  let refreshed = false
  const unmeasure = measurePage('carving')
  track('view', 'carving')

  function update(status = '') {
    report({
      ready: true,
      tool: frame.tool,
      lens: zoom,
      inspecting: frame.inspecting,
      lowLight: frame.lowLight,
      marked: stone.marked,
      undo: stone.undoable,
      redo: stone.redoable,
      error: !saved,
      saved: saved && stone.marked,
      status,
    })
  }
  function render(ms: number) {
    raf = 0
    if (document.hidden) return
    const gap = (ms - last) / 1000
    if (!frame.still && !flat) raf = requestAnimationFrame(render)
    if (!refreshed && frame.t >= live && gap < 1 / 22) return
    frame.dt = Math.max(0, Math.min(0.06, gap))
    frame.t += frame.dt
    last = ms
    refreshed = false
    frame.contact = frame.pointer ? pose.surface(stone, frame.pointer) : null
    const line =
      frame.down && frame.tool === 'chisel' ? score.plane(stone, pose) : null
    guide.hidden = !line
    if (line) {
      const p = table.screen(line.start.x, line.start.z)
      guide.style.width = table.scale * line.width + 'px'
      guide.style.transform =
        'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + line.theta + 'rad)'
      guide.toggleAttribute('data-ready', line.split)
    }
    const zoomed = zoom || (touching && frame.down)
    if (!flat) glass(frame, zoomed)
    view.render(frame)
    if (flat) glass(frame, zoomed)
  }
  function draw(time = 0) {
    refreshed = true
    live = Math.max(live, frame.t + time)
    if (!raf && !document.hidden) raf = requestAnimationFrame(render)
  }
  function finish() {
    if (id !== null && canvas.hasPointerCapture(id))
      canvas.releasePointerCapture(id)
    id = null
    if (frame.moving) canvas.style.cursor = 'grab'
    frame.moving = false
    frame.down = false
    if (touching) frame.pointer = null
    touching = false
    if (
      stone.finish(frame.still ? undefined : view.drop) ||
      (stone.marked && savedPose !== pose.version)
    )
      save()
    draw(0.36)
  }
  function save() {
    saved = remember(stone, pose)
    savedPose = pose.version
    update(saved ? 'Carving saved' : 'Could not save this carving')
  }
  function change(action: 'undo' | 'redo' | 'reset') {
    finish()
    if (action === 'reset' ? stone.reset() : stone.undo(action === 'redo')) {
      save()
      update(
        action === 'reset'
          ? 'Fresh stone. Undo restores the carving.'
          : action === 'redo'
            ? 'Cut restored'
            : 'Last cut undone',
      )
      draw()
    }
  }
  function inspect(enable = !frame.inspecting) {
    finish()
    frame.pointer = null
    frame.inspecting = enable
    canvas.style.cursor = enable ? 'grab' : 'auto'
    if (enable) {
      zoom = false
      canvas.focus({ preventScroll: true })
    }
    update(
      enable
        ? 'Drag to turn or tap a face to square it up. Escape to carve.'
        : 'Carving ready',
    )
    draw(0.55)
  }
  function turn(dx: number, dy: number) {
    pose.turn(dx, dy)
    draw(0.14)
  }
  function roll(dx: number, dy: number, fine = false) {
    if (id !== null) return
    frame.snap++
    const angle = Math.PI / (fine ? 18 : 2)
    turn(dx * angle, dy * angle)
    if (stone.marked) save()
    draw(0.32)
  }
  function choose(tool: Tool) {
    if (frame.inspecting) inspect(false)
    finish()
    frame.tool = tool
    frame.selected = frame.t
    update(
      tool === 'chisel'
        ? 'Lettering chisel for fine cuts'
        : 'Roundel for wider hollows',
    )
    sound.tap(tool, false)
    draw(0.5)
  }
  function hover(tool: Tool | null) {
    frame.over = tool
    draw(0.36)
  }
  function magnify() {
    if (frame.inspecting) inspect(false)
    zoom = !zoom
    update(zoom ? 'Magnifier on' : 'Magnifier off')
    draw()
  }
  function cut(p: Tip) {
    const from = frame.pointer ?? p
    const dx = p.x - from.x,
      dz = p.z - from.z
    const traveled = Math.hypot(dx, dz * cos)
    if (traveled > 0.004) {
      const twist = Math.atan2(-dz * cos, -dx) - frame.heading
      frame.heading +=
        Math.atan2(Math.sin(twist), Math.cos(twist)) *
        (1 - Math.exp(-traveled * 5))
    }
    const { hit, volume } = sweep(stone, pose, frame.tool, from, p)
    if (frame.tool === 'chisel') score.move(p, volume)
    if (hit && volume) {
      if (!started) {
        track('start', 'carving')
        started = true
      }
      if (frame.t - frame.hit > 0.117 || frame.hit < frame.press) {
        frame.hit = frame.t
        sound.tap(frame.tool)
      }
      if (!frame.still) view.chips(hit, volume, frame)
    }
    frame.pointer = p
    draw(0.83)
  }
  function begin(p: Tip) {
    frame.press = frame.t
    frame.pointer = p
    frame.down = true
    score.reset()
    stone.begin()
    cut(p)
  }
  function tip(e: PointerEvent) {
    const force =
      e.pointerType === 'pen' && e.pressure ? 0.34 + 0.99 * e.pressure : 1
    return table.pick(e.clientX, e.clientY, force)
  }
  function press(e: PointerEvent) {
    if (id !== null || !e.isPrimary || (e.button !== 0 && e.button !== 2))
      return
    finish()
    e.preventDefault()
    canvas.setAttribute('data-pointer', '')
    canvas.focus({ preventScroll: true })
    keyboard = false
    if (!flat && !frame.inspecting && table.atBird(e.clientX, e.clientY)) {
      frame.hop = frame.t
      draw(1.75)
      return
    }
    const p = tip(e)
    id = e.pointerId
    touching = e.pointerType === 'touch'
    canvas.setPointerCapture(id)
    if (frame.inspecting || e.button === 2 || !pose.within(p)) {
      grabX = e.clientX
      grabY = e.clientY
      moved = false
      frame.moving = true
      frame.pointer = null
      canvas.style.cursor = 'grabbing'
      draw()
    } else {
      canvas.style.cursor = 'none'
      begin(p)
    }
  }
  function rotate(e: PointerEvent) {
    const dx = e.clientX - grabX,
      dy = e.clientY - grabY
    if (!moved && Math.hypot(dx, dy) < (touching ? 6 : 3)) return
    moved = true
    turn((dx * 0.65) / table.scale, (dy * 0.65) / table.scale)
    grabX = e.clientX
    grabY = e.clientY
  }
  function move(e: PointerEvent) {
    if (e.pointerId === id) {
      if (frame.moving) return rotate(e)
      const samples = e.getCoalescedEvents?.()
      if (samples?.length) for (const sample of samples) cut(tip(sample))
      else cut(tip(e))
    } else if (
      id === null &&
      e.isPrimary &&
      e.pointerType !== 'touch' &&
      !frame.down
    ) {
      keyboard = false
      const p = tip(e)
      const inside = !frame.inspecting && pose.within(p)
      canvas.style.cursor = inside
        ? 'none'
        : !flat && !frame.inspecting && table.atBird(e.clientX, e.clientY)
          ? 'pointer'
          : 'grab'
      frame.pointer = inside ? p : null
      draw(0.21)
    }
  }
  function up(e: PointerEvent) {
    if (e.pointerId !== id) return
    const p = tip(e)
    if (frame.moving) {
      rotate(e)
      if (!moved && frame.inspecting) {
        const hit = pose.hit(stone, p)
        if (hit) pose.face(hit, stone)
        else pose.home()
        frame.snap++
      }
    } else {
      if (e.pointerType !== 'pen') cut(p)
      split()
    }
    finish()
  }
  function split() {
    if (frame.tool !== 'chisel') return
    const line = score.plane(stone, pose)
    if (!line?.split) return
    stone.cleave(line.axis, line.offset)
    sound.tap('roundel')
    draw(1)
  }
  function cancel(e: PointerEvent) {
    if (e.pointerId === id) leave()
  }
  function leave() {
    canvas.removeAttribute('data-pointer')
    finish()
    frame.pointer = null
    keyboard = false
    draw()
  }
  function out() {
    if (id === null && !keyboard) leave()
  }
  function keys(e: KeyboardEvent) {
    if (e.defaultPrevented || e.isComposing) return
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      change(e.shiftKey ? 'redo' : 'undo')
      return
    }
    if (hasShortcutModifier(e) || id !== null) return
    if (e.key === '1' || e.key === '2')
      return choose(e.key === '1' ? 'chisel' : 'roundel')
    if (e.key.toLowerCase() === 'm') return magnify()
    if (e.key.toLowerCase() === 'r' && !e.repeat) return inspect()
    if (frame.inspecting && e.key === 'Escape') return inspect(false)
    if (e.target !== canvas) return
    if (e.key === 'Escape') return leave()
    if (e.key === 'Home') {
      e.preventDefault()
      finish()
      pose.home()
      frame.snap++
      draw(0.32)
      if (stone.marked) save()
      draw()
      return
    }
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
    const dz = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
    if (!dx && !dz && e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    canvas.removeAttribute('data-pointer')
    keyboard = true
    if (frame.inspecting) {
      if (dx || dz) roll(dx, dz, e.shiftKey)
      else if (!e.repeat) inspect(false)
      return
    }
    const a = frame.pointer ?? point(0, 0)
    if (!dx && !dz) {
      if (e.repeat) return
      if (frame.down) {
        split()
        finish()
        update('Chisel lifted')
      } else {
        begin(a)
        update('Carving. Use the arrow keys to move.')
      }
    } else {
      const dist = e.shiftKey ? 0.015 : 0.075
      const b = point(a.x + dx * dist, a.z + (dz * dist) / cos)
      if (Math.max(Math.abs(b.x), Math.abs(b.z) * cos) > 3.1) return
      if (frame.down) cut(b)
      else frame.pointer = b
      draw(0.4)
    }
  }
  function preference() {
    frame.still = reduce.matches
    draw()
  }
  function visibility() {
    sound.visible(!document.hidden)
    if (document.hidden) {
      leave()
      cancelAnimationFrame(raf)
      raf = 0
    } else draw()
  }
  function resize() {
    leave()
    table.resize(canvas)
    view.resize()
    draw()
  }

  const events = new AbortController()
  const opts = { signal: events.signal }
  canvas.addEventListener('contextmenu', (e) => e.preventDefault(), opts)
  canvas.addEventListener('pointerdown', press, opts)
  canvas.addEventListener('pointermove', move, opts)
  canvas.addEventListener('pointerup', up, opts)
  canvas.addEventListener('lostpointercapture', cancel, opts)
  canvas.addEventListener('pointercancel', cancel, opts)
  canvas.addEventListener('pointerleave', out, opts)
  canvas.addEventListener('blur', leave, opts)
  window.addEventListener('blur', leave, opts)
  window.addEventListener('keydown', keys, opts)
  window.addEventListener('pagehide', leave, opts)
  window.addEventListener('resize', resize, opts)
  document.addEventListener('visibilitychange', visibility, opts)
  reduce.addEventListener('change', preference, opts)
  view.render(frame)
  update()
  draw()
  return {
    choose,
    lantern() {
      frame.lowLight = !frame.lowLight
      update(frame.lowLight ? 'Low side light' : 'Lantern lit')
      draw(0.61)
    },
    hover,
    magnify,
    inspect,
    roll,
    change,
    toggle: sound.toggle,
    close() {
      events.abort()
      cancelAnimationFrame(raf)
      if (stone.finish() || (stone.marked && savedPose !== pose.version))
        remember(stone, pose)
      sound.close()
      unmeasure()
      view.dispose()
    },
  }
}
