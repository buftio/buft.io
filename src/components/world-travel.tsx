'use client'

import { createContext, useContext, type RefObject } from 'react'
import { projects } from '@/lib/projects'

type Place = number | null

const crossings: Record<string, string> = {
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
  lotus = 0
  private frame = 0
  private timer = 0
  private destination: Place = null
  private stage: 'leaving' | 'loading' | 'arriving' | null = null

  private light: HTMLElement | null = null
  private wakeCamera?: () => void
  private lastLight = ''

  follow(invalidate: () => void) {
    this.wakeCamera = invalidate
    return () => {
      if (this.wakeCamera === invalidate) this.wakeCamera = undefined
    }
  }

  private x = 0.5
  private y = 0.5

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
    const center = Math.max(0, (this.depth - 0.55) / 0.45)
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

  private focus(index: Place) {
    const root = this.root
    if (!root) return
    const id = index === null ? 'lake' : projects[index].id
    const mobile = innerWidth < 760 || innerHeight > innerWidth
    const selectors: Record<string, string> = {
      yandex:
        root.dataset.crossing === 'paper'
          ? '.hiring-brief, .hiring-file'
          : '.hiring-office figure',
      akts: '.rug-preview',
      epam: '.e-scan',
    }
    const box =
      selectors[id] &&
      root.querySelector(selectors[id])?.getBoundingClientRect()
    if (box && box.width && box.top >= 0 && box.bottom <= innerHeight) {
      this.aim(
        (box.left + box.width / 2) / innerWidth,
        (box.top + box.height / 2) / innerHeight,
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
      const top = article.getBoundingClientRect().top
      root.style.setProperty(
        '--pivot',
        `${innerWidth * this.x}px ${innerHeight * this.y - top}px`,
      )
    }
    this.lastLight = ''
    this.light = root.querySelector(
      index === null ? ':scope > .crossing i' : '.project-dialog > .crossing i',
    )
    root.dataset.scene = id
  }

  private draw(depth: number) {
    this.depth = depth
    if (depth) this.projectLight()
    this.wakeCamera?.()
  }

  private animate(duration: number, leaving: boolean, done: () => void) {
    const root = this.root!
    root.style.setProperty('--flight', duration + 'ms')
    root.style.setProperty('--direction', leaving ? 'normal' : 'reverse')
    this.projectLight()
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const t = Math.min(1, (now - start) / duration)
      const eased = leaving ? t * t : (1 - t) ** 2
      if (
        !leaving &&
        eased < 0.2 &&
        this.root &&
        !this.root.hasAttribute('data-landed')
      )
        this.root.dataset.landed = ''
      this.draw(eased)
      if (t < 1) this.frame = requestAnimationFrame(tick)
      else done()
    }
    this.frame = requestAnimationFrame(tick)
  }

  go(from: Place, to: Place, reduced: boolean, commit: () => void) {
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
    this.focus(from)
    this.animate(from === null ? 580 : 400, true, () => {
      this.stage = 'loading'
      delete root.dataset.scene
      this.light = null
      this.aim(0.5, 0.5)
      commit()
      // Asset failures must never trap visitors behind the transition.
      this.timer = window.setTimeout(() => this.ready(to), 1400)
    })
  }

  ready(at: Place) {
    if (this.stage !== 'loading' || this.destination !== at) return
    clearTimeout(this.timer)
    this.stage = 'arriving'
    this.focus(at)
    this.animate(at === null ? 650 : 580, false, () => this.cancel())
  }

  cancel() {
    cancelAnimationFrame(this.frame)
    clearTimeout(this.timer)
    this.stage = null
    if (this.root) {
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
