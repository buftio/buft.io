'use client'

import {
  createContext,
  useContext,
  type ReactNode,
  type RefObject,
} from 'react'
import { coverMs, embark, openingMs, type Voyage } from './river/boarding'
import { follow, type Flight } from './flight/director'
import { teamAtMatch } from '../kit/memory'
import { crossings, frameShot, splitShot, type Pair } from './framing'
import { arrivalShot, landmark } from './journey'
import { launch, type Launch } from '../lake/lotus/launch'
import { projects, type ProjectId } from '@/lib/projects'
import { tuning } from './worlds'
import { TravelViewContext, type TravelView } from '../three/travel-view'

type Place = number | null

// A single journey spans the lake and the project dialog. Only one game needs
// to be mounted at a time, including on devices with a limited WebGL budget.
export class WorldTravel implements TravelView {
  root: HTMLElement | null = null
  depth = 0
  focusAmount = 0
  pass?: { time: number; size: number }
  lotus = 0
  private frame = 0
  private dissolve?: ViewTransition
  private voyage?: Voyage
  flight?: Flight
  private setting = 1
  private preview = false
  bloom?: Launch

  private timer = 0
  private destination: Place = null
  private stage: 'leaving' | 'loading' | 'arriving' | null = null

  private light: HTMLElement | null = null
  private wakeCamera?: () => void
  private lastLight = ''
  private fadeOnly = false
  private shortcut = false

  get arrival() {
    if (this.stage === 'leaving' || this.preview) return 1
    return this.voyage?.progress ?? this.setting
  }

  follow(invalidate: () => void) {
    this.wakeCamera = invalidate
    return () => {
      if (this.wakeCamera === invalidate) this.wakeCamera = undefined
    }
  }

  private x = 0.5
  private y = 0.5

  get matching() {
    return !!this.root?.dataset.match
  }

  get returning() {
    return this.stage === 'arriving' && this.destination === null
  }

  get skyline() {
    return this.root?.dataset.crossing === 'sky'
  }

  aim(x: number, y: number) {
    this.x = x
    this.y = y
  }

  private projectLight() {
    let { x, y } = this
    const center = Math.max(0, (this.focusAmount - 0.7) / 0.3)
    x += (0.5 - x) * center
    y += (0.5 - y) * center
    if (!this.light) return
    const dx = Math.round(innerWidth * (Math.max(0, Math.min(1, x)) - 0.5))
    const dy = Math.round(innerHeight * (Math.max(0, Math.min(1, y)) - 0.5))
    const position = `translate3d(${dx}px, ${dy}px, 0)`
    if (this.lastLight !== position) {
      this.light.style.transform = position
      this.lastLight = position
    }
  }

  private focus(index: Place, through?: HTMLAnchorElement) {
    const root = this.root
    if (!root) return
    const id = index === null ? 'lake' : projects[index].id
    const world = id === 'lake' ? undefined : tuning[id]
    const link = root.dataset.through
    const shot =
      root.dataset.match && !link && !this.shortcut
        ? world?.matchShot
        : undefined
    const selector = shot?.target ?? world?.sceneTarget?.(root.dataset.crossing)
    const marker =
      !link && selector ? root.querySelector<HTMLElement>(selector) : null
    if (shot?.target) this.bloom?.track(marker)
    if (
      root.toggleAttribute(
        'data-fade-only',
        this.fadeOnly && this.matching && !this.pass && !this.flight,
      )
    ) {
      this.light = null
      root.dataset.scene = id
      return
    }
    const { innerWidth: width, innerHeight: height } = window
    const mobile = width < 760 || height > width
    const object =
      through?.querySelector('.river-ferry:hover') ??
      through?.querySelector('.river-houses') ??
      through
    const target = link && !through ? landmark(root, world) : null
    const box = link
      ? (object?.getBoundingClientRect() ?? arrivalShot(world, root, target))
      : marker?.getBoundingClientRect()
    if (this.flight && !through && box) this.flight.land(box, target)
    const framed =
      box && (link || (box.width && box.top >= 0 && box.bottom <= height))
    if (framed) {
      this.aim(
        (box.left + box.width / 2) / width,
        (box.top +
          box.height / 2 -
          (!link && world?.aimLift ? box.width * world.aimLift : 0)) /
          height,
      )
    } else {
      const [x, y] =
        world?.aim?.(mobile) ?? (mobile ? [0.5, 0.38] : [0.64, 0.5])
      this.aim(x, y)
    }
    const article = root.querySelector('.project-dialog > article')
    if (article) {
      const bounds = article.getBoundingClientRect()
      const zoom = this.shortcut
        ? 1.07
        : link
          ? !through && !this.pass
            ? 1.24
            : !through && world?.passZoom
              ? world.passZoom
              : mobile
                ? 2.27
                : 2.56
          : shot && (framed || !shot.target)
            ? (mobile && shot.mobileZoom) || shot.zoom
            : 1.48
      const river = root
        .querySelector('.project-dialog > .river')
        ?.getBoundingClientRect()
      let framing = frameShot(
        width,
        height,
        this.x,
        this.y,
        zoom,
        through?.closest('.river') ? river : undefined,
      )
      if (through && root.hasAttribute('data-follow')) {
        const { first, rest } = splitShot(
          framing,
          (this.x - 0.5) * width,
          (this.y - 0.5) * height,
        )
        document.documentElement.style.setProperty(
          '--close-up',
          `translate3d(${rest.dx}px,${rest.dy}px,0) scale(${rest.scale})`,
        )
        framing = first
      }
      const { scale, dx, dy } = framing
      if (this.pass) this.pass.size = (Math.min(width, height) * 0.078) / scale
      root.style.setProperty('--travel-scale', String(scale))
      root.style.setProperty(
        '--pivot-shift',
        root.dataset.match || link ? `${dx}px ${dy}px` : '0 0',
      )
      root.style.setProperty(
        '--pivot',
        `${width * this.x}px ${height * this.y - bounds.top}px`,
      )
      if (river) {
        root.style.setProperty(
          '--river-pivot',
          `${width * this.x}px ${height * this.y - river.top}px`,
        )
      }
    }
    this.lastLight = ''
    this.light =
      this.flight || this.bloom
        ? null
        : root.querySelector(
            index === null
              ? ':scope > .crossing i'
              : '.project-dialog > .crossing i',
          )
    root.dataset.scene = id
  }

  private draw(depth: number) {
    if (this.root?.dataset.through || this.shortcut || this.preview) {
      // Pin and picture share one compositor transform. Do not pull a second
      // camera toward the old project's default landmark under the traveller.
      this.depth = this.focusAmount = 0
      if (depth) this.projectLight()
      return
    }
    this.focusAmount = depth
    const scene = this.root?.dataset.scene
    const portrait = innerWidth < innerHeight
    const limit = !this.matching
      ? 1
      : scene === 'lake'
        ? 0.635
        : (tuning[scene as ProjectId]?.bridgeLimit?.(portrait) ?? 1)
    this.depth = depth * limit
    if (depth) this.projectLight()
    this.wakeCamera?.()
  }

  private animate(duration: number, leaving: boolean, done: () => void) {
    const root = this.root!
    root.style.setProperty('--flight', duration + 'ms')
    root.style.setProperty('--direction', leaving ? 'normal' : 'reverse')
    this.projectLight()
    let start: number | undefined
    let last: number | undefined
    let late = 0
    const tick = (now: number) => {
      if (last !== undefined && now - last > 26) late++
      last = now
      start ??= now
      const t = Math.min(1, (now - start) / duration)
      if (this.pass) {
        this.pass.time = t
        this.wakeCamera?.()
      }
      if (!leaving && this.setting < 1) this.setting = t
      if (!leaving && this.bloom) this.bloom.open = t
      const p = leaving ? t : 1 - t
      const eased = p * p * (root.dataset.match ? 2.45 - 1.45 * p : 1)
      if (
        !leaving &&
        eased < 0.2 &&
        this.root &&
        !this.root.hasAttribute('data-landed')
      )
        this.root.dataset.landed = ''
      this.draw(eased)
      if (t < 1) this.frame = requestAnimationFrame(tick)
      else {
        // Only adapt between moves. A slow scene mount or a single missed
        // frame shouldn't cancel the zoom, and a smooth move restores it.
        if (late >= 2) this.fadeOnly = true
        else if (late === 0) this.fadeOnly = false
        done()
      }
    }
    this.frame = requestAnimationFrame(tick)
  }

  go(
    from: Place,
    to: Place,
    reduced: boolean,
    commit: () => void,
    through?: HTMLAnchorElement,
  ) {
    if (from === to || this.stage === 'leaving' || this.stage === 'loading')
      return
    this.cancel()
    if (!this.root || reduced || document.hidden) {
      commit()
      return
    }
    this.lotus = to ?? from ?? 0
    this.destination = to
    this.stage = 'leaving'
    const root = this.root
    const pair: Pair | undefined =
      from === null || to === null
        ? undefined
        : `${projects[Math.min(from, to)].id}/${projects[Math.max(from, to)].id}`
    if (through?.matches('.party-game') && !teamAtMatch()) {
      this.pass = { time: 0, size: 0 }
    }
    const match = typeof document.startViewTransition === 'function'
    this.shortcut = !!pair && !through
    if (this.shortcut) root.dataset.shortcut = ''
    if (through && !this.pass) this.flight = follow(through)
    root.dataset.crossing = (pair && crossings[pair]) ?? 'light'
    if (through && from !== null) root.dataset.through = projects[from].id
    if (this.flight) root.dataset.flight = this.flight.prop
    if (from === null) this.bloom = launch(root)
    const assemble =
      to !== null &&
      !this.shortcut &&
      !this.pass &&
      (!this.fadeOnly || !!this.flight || !!this.bloom)
    const swap = () => {
      this.stage = 'loading'
      this.setting = assemble ? 0 : 1
      if (this.pass) this.pass.time = 0
      this.light = null
      this.aim(0.5, 0.5)
      // Asset failures must never trap visitors behind the transition.
      this.timer = window.setTimeout(() => this.ready(to), 760)
      // The commit scrolls the page. Let it reuse the last frame's layout.
      commit()
      delete root.dataset.scene
    }
    if (through && from !== null && to !== null) {
      this.voyage = embark(through, swap, () => this.cancel())
      if (this.voyage) {
        root.dataset.shore = ''
        root.dataset.scene = projects[from].id
        root.style.setProperty('--flight', coverMs + 'ms')
        root.style.setProperty('--direction', 'normal')
        return
      }
    }
    if (this.bloom) {
      root.dataset.match = projects[this.lotus].id
      root.dataset.scene = 'lake'
      this.animate(144, true, swap)
      return
    }
    if (match) root.dataset.match = projects[this.lotus].id
    const cross = () => {
      if (!match) return swap()
      // Keep the last painted frame on top while the destination renders.
      // Awaiting its first animation frame in the update callback stalls paint.
      const flight = document.startViewTransition(() => {
        if (this.dissolve !== flight) return
        // Give the traveller a frame of its own before mounting the next room.
        if (this.flight) this.frame = requestAnimationFrame(swap)
        else swap()
        document.documentElement.dataset.passage = 'holding'
      })
      this.dissolve = flight
      void flight.ready.catch(() => {
        if (this.dissolve === flight) delete root.dataset.match
      })
    }
    // In the index the outgoing snapshot can do the entire move. Start
    // building the next scene while the compositor carries the old one.
    if (this.shortcut && match && from !== null) {
      root.style.setProperty('--flight', '1s')
      root.style.setProperty('--direction', 'normal')
      root.dataset.scene = projects[from].id
      cross()
      return
    }
    if (
      through &&
      match &&
      !this.pass &&
      (!this.fadeOnly || this.flight) &&
      !through.closest('.river')
    ) {
      root.dataset.follow = ''
      this.focus(from, through)
      this.animate(this.flight?.lead ?? 80, true, cross)
      return
    }
    this.focus(from, through)
    this.animate(
      this.pass
        ? 380
        : this.shortcut
          ? 120
          : from === null
            ? 270
            : through && match
              ? 175
              : 240,
      true,
      cross,
    )
  }

  ready(at: Place, preview = false) {
    if (this.stage !== 'loading' || this.destination !== at) return
    clearTimeout(this.timer)
    const wait =
      (this.flight?.revealAt ?? this.bloom?.revealAt ?? 0) - performance.now()
    if (wait > 0) {
      this.timer = window.setTimeout(
        () => this.ready(at, preview),
        Math.ceil(wait),
      )
      return
    }
    // If a preview gets there first, draw the late 3D room in that same
    // pose. Starting a second camera move would jump back in time.
    this.preview = preview
    this.stage = 'arriving'
    const root = this.root
    if (this.voyage && at !== null && root) {
      this.voyage.ready(() => {
        root.style.setProperty('--direction', 'reverse')
        root.style.setProperty('--flight', openingMs + 'ms')
        root.dataset.scene = projects[at].id
        root.dataset.assembling = ''
      })
      return
    }
    this.bloom?.reveal()
    if (root && this.setting === 0) root.dataset.assembling = ''
    this.focus(at)
    if (this.bloom || this.dissolve) this.draw(1)
    if (this.dissolve) document.documentElement.dataset.passage = 'revealing'
    const duration =
      this.flight?.descent ??
      this.bloom?.descent ??
      (this.pass ? 520 : this.shortcut ? 190 : at === null ? 360 : 358)
    this.animate(duration, false, () => this.cancel())
  }

  cancelDeparture() {
    if (this.stage !== 'leaving' || this.root?.dataset.scene !== 'lake')
      return false
    this.cancel()
    return true
  }

  cancel() {
    cancelAnimationFrame(this.frame)
    clearTimeout(this.timer)
    this.stage = null
    this.setting = 1
    this.preview = false
    this.bloom?.stop()
    this.bloom = undefined
    this.shortcut = false
    this.flight?.stop()
    this.flight = undefined
    this.voyage?.stop()
    this.voyage = undefined
    if (this.pass) {
      this.pass = undefined
      this.wakeCamera?.()
    }
    if (this.dissolve) {
      this.dissolve.skipTransition()
      this.dissolve = undefined
      delete document.documentElement.dataset.passage
    }
    if (this.root) {
      if (this.root.hasAttribute('data-follow')) {
        delete this.root.dataset.follow
        document.documentElement.style.removeProperty('--close-up')
      }
      delete this.root.dataset.assembling
      delete this.root.dataset.shore
      delete this.root.dataset.flight
      delete this.root.dataset.shortcut
      delete this.root.dataset.through
      delete this.root.dataset.match
      delete this.root.dataset.fadeOnly
      delete this.root.dataset.crossing
      delete this.root.dataset.scene
      delete this.root.dataset.landed
    }
    this.light = null
    this.draw(0)
  }
}

const TravelContext = createContext<RefObject<WorldTravel> | null>(null)

export function TravelProvider({
  travel,
  children,
}: {
  travel: RefObject<WorldTravel>
  children: ReactNode
}) {
  return (
    <TravelContext.Provider value={travel}>
      <TravelViewContext.Provider value={travel}>
        {children}
      </TravelViewContext.Provider>
    </TravelContext.Provider>
  )
}

export function useTravel() {
  const travel = useContext(TravelContext)
  if (!travel) throw new Error('Missing journey provider')
  return travel
}
