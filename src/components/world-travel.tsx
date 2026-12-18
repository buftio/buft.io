'use client'

import { createContext, useContext, type RefObject } from 'react'
import { teamAtMatch } from './paths/memory'
import { frameShot } from './paths/framing'
import { arrivalShot } from './paths/journey'
import { projects } from '@/lib/projects'

type Place = number | null

const matchShots: Record<string, { target?: string; zoom: number }> = {
  yandex: { target: '.hiring-cat', zoom: 2.86 },
  akts: { target: '.rug-preview', zoom: 1.91 },
  sperasoft: { target: '.spera-planet', zoom: 2.51 },
  lumiprobe: { target: '.lumi-label.is-current', zoom: 2.85 },
  kontur: { zoom: 1.79 },
}

const crossings: Record<string, string> = {
  'glite/akts': 'thread',
  'glite/sperasoft': 'dawn',
  'akts/sperasoft': 'thread',
  'marketdata/kontur': 'town',
  'yandex/marketdata': 'sky',
  'quantori/lumiprobe': 'glass',
  'epam/lumiprobe': 'lens',
  'akts/epam': 'thread',
  'glite/quantori': 'light',
  'quantori/yandex': 'sky',
  'yandex/akts': 'paper',
  'akts/marketdata': 'thread',
  'marketdata/epam': 'lens',
  'epam/sperasoft': 'dawn',
  'sperasoft/kontur': 'town',
  'kontur/lumiprobe': 'glass',
}

// A single journey spans the lake and the project dialog. Only one game needs
// to be mounted at a time, including on devices with a limited WebGL budget.
export class WorldTravel {
  root: HTMLElement | null = null
  depth = 0
  focusAmount = 0
  pass?: { time: number; size: number }
  lotus = 0
  private frame = 0
  private dissolve?: ViewTransition
  private timer = 0
  private destination: Place = null
  private stage: 'leaving' | 'loading' | 'arriving' | null = null

  private light: HTMLElement | null = null
  private wakeCamera?: () => void
  private lastLight = ''
  private fadeOnly = false
  private shortcut = false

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
    if (
      root.toggleAttribute(
        'data-fade-only',
        this.fadeOnly && this.matching && !this.pass,
      )
    ) {
      this.light = null
      root.dataset.scene = id
      return
    }
    const mobile = innerWidth < 760 || innerHeight > innerWidth
    const selectors: Record<string, string> = {
      yandex:
        root.dataset.crossing === 'paper'
          ? '.hiring-brief, .hiring-file'
          : '.hiring-office figure',
      akts: '.rug-preview',
      epam: '.e-scan',
    }
    const link = root.dataset.through
    const shot =
      root.dataset.match && !link && !this.shortcut ? matchShots[id] : undefined
    const selector = shot?.target ?? selectors[id]
    const object =
      through?.querySelector('.river-ferry:hover') ??
      through?.querySelector('.river-houses') ??
      through
    const box = link
      ? (object?.getBoundingClientRect() ?? arrivalShot(root, id))
      : selector && root.querySelector(selector)?.getBoundingClientRect()
    const framed =
      box && (link || (box.width && box.top >= 0 && box.bottom <= innerHeight))
    if (framed) {
      this.aim(
        (box.left + box.width / 2) / innerWidth,
        (box.top +
          box.height / 2 -
          (!link && id === 'lumiprobe' ? box.width * 0.27 : 0)) /
          innerHeight,
      )
    } else {
      const targets: Record<string, [number, number]> = {
        sperasoft: [0.55, mobile ? 0.7 : 0.62],
        kontur: mobile ? [0.5, 0.34] : [0.52, 0.57],
        lumiprobe: mobile ? [0.82, 0.13] : [0.77, 0.19],
        epam: [0.5, 0.5],
      }
      const [x, y] = targets[id] ?? (mobile ? [0.5, 0.38] : [0.64, 0.5])
      this.aim(x, y)
    }
    const article = root.querySelector('.project-dialog > article')
    if (article) {
      const bounds = article.getBoundingClientRect()
      const zoom = this.shortcut
        ? 1.07
        : link
          ? id === 'sperasoft' && !through
            ? 1.62
            : mobile
              ? 2.27
              : 2.56
          : shot && (framed || !shot.target)
            ? id === 'sperasoft' && mobile
              ? 2.98
              : shot.zoom
            : 1.48
      const river = root
        .querySelector('.project-dialog > .river')
        ?.getBoundingClientRect()
      const { scale, dx, dy } = frameShot(
        innerWidth,
        innerHeight,
        this.x,
        this.y,
        zoom,
        through?.closest('.river') ? river : undefined,
      )
      if (this.pass)
        this.pass.size = (Math.min(innerWidth, innerHeight) * 0.078) / scale
      root.style.setProperty('--travel-scale', String(scale))
      root.style.setProperty(
        '--pivot-shift',
        root.dataset.match || link ? `${dx}px ${dy}px` : '0 0',
      )
      root.style.setProperty(
        '--pivot',
        `${innerWidth * this.x}px ${innerHeight * this.y - bounds.top}px`,
      )
      if (river) {
        root.style.setProperty(
          '--river-pivot',
          `${innerWidth * this.x}px ${innerHeight * this.y - river.top}px`,
        )
      }
    }
    this.lastLight = ''
    this.light = root.querySelector(
      index === null ? ':scope > .crossing i' : '.project-dialog > .crossing i',
    )
    root.dataset.scene = id
  }

  private draw(depth: number) {
    if (this.root?.dataset.through || this.shortcut) {
      // Pin and picture share one compositor transform. Do not pull a second
      // camera toward the old project's default landmark under the traveller.
      this.depth = this.focusAmount = 0
      if (depth) this.projectLight()
      return
    }
    this.focusAmount = depth
    const bridge = this.matching
    const scene = this.root?.dataset.scene
    let limit = 1
    if (bridge) {
      if (scene === 'lake') limit = 0.635
      else if (scene === 'quantori') limit = 0.31
      else if (scene === 'marketdata') limit = 0.747
      else if (scene === 'glite')
        limit = innerWidth < innerHeight ? 0.831 : 0.605
    }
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
    const pair =
      from === null || to === null
        ? ''
        : projects[Math.min(from, to)].id +
          '/' +
          projects[Math.max(from, to)].id
    root.dataset.crossing = crossings[pair] ?? 'light'
    if (through && from !== null) root.dataset.through = projects[from].id
    if (through?.matches('.party-game') && !this.fadeOnly && !teamAtMatch()) {
      this.pass = { time: 0, size: 0 }
    }
    const match = typeof document.startViewTransition === 'function'
    this.shortcut = !!pair && !through
    if (this.shortcut) root.dataset.shortcut = ''
    if (match) root.dataset.match = projects[this.lotus].id
    const swap = () => {
      this.stage = 'loading'
      if (this.pass) this.pass.time = 0
      delete root.dataset.scene
      this.light = null
      this.aim(0.5, 0.5)
      // Asset failures must never trap visitors behind the transition.
      this.timer = window.setTimeout(() => this.ready(to), 760)
      commit()
    }
    const cross = () => {
      if (!match) return swap()
      // Keep the last painted frame on top while the destination renders.
      // Awaiting its first animation frame in the update callback stalls paint.
      const flight = document.startViewTransition(() => {
        if (this.dissolve !== flight) return
        document.documentElement.dataset.passage = 'holding'
        swap()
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
    this.focus(from, through)
    this.animate(
      this.pass ? 380 : this.shortcut ? 120 : from === null ? 310 : 240,
      true,
      cross,
    )
  }

  ready(at: Place) {
    if (this.stage !== 'loading' || this.destination !== at) return
    clearTimeout(this.timer)
    this.stage = 'arriving'
    this.focus(at)
    if (this.dissolve) {
      this.draw(1)
      document.documentElement.dataset.passage = 'revealing'
    }
    this.animate(
      this.pass ? 520 : this.shortcut ? 225 : at === null ? 360 : 315,
      false,
      () => this.cancel(),
    )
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
    this.shortcut = false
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

export const TravelContext = createContext<RefObject<WorldTravel> | null>(null)
export function useTravel() {
  const travel = useContext(TravelContext)
  if (!travel) throw new Error('Missing journey provider')
  return travel
}

export function Crossing() {
  return (
    <div aria-hidden="true" className="crossing">
      <i>
        <b />
      </i>
      <svg viewBox="0 0 1000 600" preserveAspectRatio="none" focusable="false">
        <g className="crossing-yarn">
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M-20 ${430 + 35 * i} C285 ${530 + 20 * i} 320 ${115 - 12 * i} 560 ${280 + 4 * i} S870 ${375 + 28 * i} 1020 ${110 + 37 * i}`}
              pathLength={1}
            />
          ))}
        </g>
        <g className="crossing-city">
          <path d="M0 385H88V285H151V355H178V246H226V405H286V313H349V403H384V361H462V452H552V339H626V375H680V255H703V226H740V255H763V333H815V251H855V357H884V328H974V405H1000V600H0Z" />
          <path
            d="M100 307h42m-42 22h42m46-61h29m-29 19h29m85 48h41m229 26h41m80-86h65m-65 21h65m-65 21h65m64-47h32m-32 18h32m47 64h70"
            fill="none"
            stroke="#ffde93"
            strokeWidth="6"
            strokeDasharray="5 6"
          />
        </g>
      </svg>
    </div>
  )
}
