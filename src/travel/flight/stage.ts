import { Mesh, OrthographicCamera, Scene, type WebGLRenderer } from 'three'
import { lighting } from '../../three/clay/shaded/light'
import { acquire, release, wasDropped, warmRenderer } from '../renderer-pool'
import { ease, mix, type Actor } from './actor'
import type { Flight, Prop } from './director'
import { lanternMoth, piglet } from './visitors'
import { telescope, loupe } from './optics'
import { delivery, fresnel } from './channel'
import { freight, spoolCart } from './rail'
import { kit, unravel } from './thread'
import { shortcake, produce } from './pastry'
import { dispatch } from './window'
import { flyingRug } from './rug'

const finish = lighting()
finish.morning.value = 0.78
const ready = new Map<Prop, Actor>()
const lens = new OrthographicCamera()
const backstage = new Scene()

// Every flight shares these programs. Keep them linked while the context
// lives so a second trip takes off without compiling.
function retire(event: Event) {
  if (wasDropped(event.target)) return
  finish.clay.dispose()
  finish.lights.dispose()
}
function adopt(gl: WebGLRenderer) {
  gl.domElement.addEventListener('webglcontextlost', retire)
}

function cast(prop: Prop): Actor {
  switch (prop) {
    case 'cake':
      return shortcake(finish)
    case 'fruit':
      return produce(finish)
    case 'bags':
      return kit(finish)
    case 'yarn':
      return unravel(finish)
    case 'boat':
      return delivery(finish)
    case 'beacon':
      return fresnel(finish)
    case 'train':
      return freight(finish)
    case 'rug':
      return flyingRug(finish)
    case 'cart':
      return spoolCart(finish)
    case 'moth':
      return lanternMoth(finish)
    case 'pig':
      return piglet(finish)
    case 'telescope':
      return telescope(finish)
    case 'lens':
      return loupe(finish)
    case 'cat':
    case 'mail':
      return dispatch(finish, prop === 'mail')
  }
}

// Prepare the shared renderer and each visible prop in separate idle
// callbacks. Never render a frame or keep a game running to do this.
export function prepare(root: HTMLElement) {
  const waiting = new Set<Element>()
  let timer = 0
  let idle = 0
  let primed = false
  let closed = false
  // A new context waits for the GPU, so stay out of the way of any trip.
  const busy = () =>
    document.hidden ||
    !root.dataset.scene ||
    'passage' in document.documentElement.dataset ||
    ['crossing', 'assembling', 'flight', 'launch', 'through'].some(
      (step) => step in root.dataset,
    )
  const schedule = () => {
    if (!closed && !timer && !idle && waiting.size)
      timer = window.setTimeout(warm, 110)
  }
  function warm() {
    timer = 0
    if (document.hidden || !waiting.size) return
    if (busy()) return schedule()
    if (typeof requestIdleCallback === 'function')
      idle = requestIdleCallback(build)
    else build()
  }
  function build() {
    idle = 0
    if (busy()) return schedule()
    const link = waiting.values().next().value
    if (!link) return
    if (!primed) {
      primed = true
      warmRenderer()
      return schedule()
    }
    observer.unobserve(link)
    waiting.delete(link)
    const prop = link.getAttribute('data-carry') as Prop | null
    if (prop && link.isConnected && !ready.has(prop)) {
      const actor = cast(prop)
      ready.set(prop, actor)
      const gl = warmRenderer()
      if (gl) {
        adopt(gl)
        actor.warm?.(gl)
        gl.compile(actor.body, lens, backstage)
      }
    }
    schedule()
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) waiting.add(entry.target)
      else waiting.delete(entry.target)
    }
    schedule()
  })
  document.addEventListener('visibilitychange', schedule)
  return {
    observer,
    stop() {
      closed = true
      document.removeEventListener('visibilitychange', schedule)
      observer.disconnect()
      clearTimeout(timer)
      if (idle) cancelIdleCallback(idle)
      for (const prop of ready.values()) prop.dispose?.()
      ready.clear()
    },
  }
}

export function start(
  screen: HTMLElement,
  prop: Prop,
  source: DOMRect,
): Flight | undefined {
  const gl = acquire()
  if (!gl) return
  adopt(gl)
  try {
    return mount(gl, screen, prop, source)
  } catch {
    release(gl)
  }
}

function mount(
  gl: WebGLRenderer,
  screen: HTMLElement,
  prop: Prop,
  source: DOMRect,
): Flight {
  const actor = ready.get(prop) ?? cast(prop)
  ready.delete(prop)
  const cat = prop === 'cat'
  const ascent = cat ? 372 : 260
  const descent = cat ? 465 : 372
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  const canvas = gl.domElement
  const sx = (source.left + source.width / 2) / innerWidth
  const sy = (source.top + source.height / 2) / innerHeight
  const [mx, my] = actor.apex ?? [0.5, 0.42]
  let ex = mx,
    ey = my,
    targetSize = 0
  let width = 0,
    height = 0,
    unit = 0
  scene.add(actor.body)
  gl.setClearColor(0, 0)
  const main = screen.closest('main')
  let landmark: Element | null = null
  function resize() {
    width = innerWidth
    height = innerHeight
    const ratio = Math.min(
      1.5,
      devicePixelRatio,
      Math.sqrt(1_340_000 / (width * height)),
    )
    gl.setSize(Math.round(width * ratio), Math.round(height * ratio), false)
    unit = Math.min(width / 3.95, height / 5.6, 208)
    camera.left = -(camera.right = width / unit / 2)
    camera.bottom = -(camera.top = height / unit / 2)
    camera.position.set(0, 10, 32)
    camera.updateProjectionMatrix()
  }
  resize()
  screen.append(canvas)
  window.addEventListener('resize', resize)
  const startSize =
    actor.start ?? Math.min(0.32, Math.max(0.08, source.width / (2.5 * unit)))
  const scale = actor.size ?? 1
  let t = 0,
    frame = 0,
    landing = 0
  const began = performance.now()

  function draw(now: number) {
    const time = Math.max(0, now - began)
    // Approach the top of the arc while the new room draws. A cold import
    // stretches the airborne pose, never the push-off or the landing.
    t = landing
      ? 0.5 + 0.5 * Math.min(1, Math.max(0, now - landing) / descent)
      : 0.5 * Math.min(1, time / ascent)
    if (t < 1) frame = requestAnimationFrame(draw)
    // Let the room finish the motion, including the last bounce on the desk.
    if (t >= 0.91) {
      if (!main?.hasAttribute('data-delivered')) {
        main?.setAttribute('data-delivered', '')
        canvas.style.opacity = '0'
      }
      return
    }
    // A pin or a microscope detail can still be moving during the reveal.
    if (landmark) {
      const rect = landmark.getBoundingClientRect()
      if (rect.width > 0 && rect.top < height && rect.bottom > 0) {
        ex = (rect.left + rect.width / 2) / width
        ey = (rect.top + rect.height / 2) / height
      }
    }
    const rise = ease(t, cat ? 0.073 : 0.027, 0.5)
    const fall = ease(t, 0.5, 0.903)
    const x = mix(mix(sx, mx, rise), ex, fall)
    const y = mix(mix(sy, my, rise), ey, fall)
    const z = mix(mix(startSize, scale, rise), actor.end ?? targetSize, fall)
    const body = actor.body
    body.position.set(
      ((x - 0.5) * width) / unit,
      10 + ((0.5 - y) * height) / unit,
      0,
    )
    body.scale.setScalar(z)
    actor.pose(t, time / 1000)
    const opacity =
      (cat ? ease(t, 0.08, 0.134) : ease(t, 0.01, 0.064)) -
      ease(t, 0.884, 0.946)
    canvas.style.opacity = String(opacity)
    if (opacity) gl.render(scene, camera)
  }
  frame = requestAnimationFrame(draw)
  return {
    prop,
    lead: cat ? 160 : 106,
    revealAt: began + ascent,
    descent,
    get progress() {
      return t
    },
    aim(x, y) {
      if (landing) {
        landmark = null
        ex = x / width
        ey = y / height
      }
    },
    land(box, target) {
      landmark = target
      landing = performance.now()
      ex = (box.left + box.width / 2) / width
      ey = (box.top + box.height / 2) / height
      targetSize = cat
        ? Math.min(0.6, Math.max(0.22, box.width / (unit * 1.67)))
        : box.width
          ? Math.min(0.32, Math.max(0.07, box.width / (unit * 2.7)))
          : 0.09
    },
    stop() {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      main?.removeAttribute('data-delivered')
      scene.traverse((child) => {
        if (child instanceof Mesh) child.geometry.dispose()
      })
      actor.dispose?.()
      gl.renderLists.dispose()
      canvas.style.removeProperty('opacity')
      release(gl)
    },
  }
}
