import { bench, cos, sin, point, type Tip } from './pose'
import type { Tool } from './block'
import type { Contact } from './field'
import type { Fragment } from './fracture'
export { bench, cos, sin }
const span = 6.64
const stoneOffset = 3.08
const rackOffset = 3.94
export const rackY = bench + 0.31

export class Table {
  width = 1
  height = 1
  scale = 1
  middle = 0
  rack = 0
  rackWidth = 0
  birdX = 0
  birdZ = 0
  lampX = 0
  lampZ = 0
  lampSize = 1
  half = 0

  resize(canvas: HTMLCanvasElement) {
    const { width: w, height: h } = canvas.getBoundingClientRect()
    if (!w || !h) return
    this.width = w
    this.height = h
    const main = canvas.closest('main')!
    const header = main.querySelector('header')!.getBoundingClientRect().bottom
    const links = main.querySelector('footer')!
    const footer = links.getBoundingClientRect().top
    const short = h < 550 && w > h * 1.32
    const rackSpan = (s: number) => Math.min(Math.max(6.76 * s, 268), w * 0.96)
    const top = short ? 4 : header + 14
    let candidate = Math.max(1, (h - top - (short ? 38 : 68)) / 7.67)
    if (short) {
      const free =
        w / 2 - links.firstElementChild!.getBoundingClientRect().right
      if (free < rackSpan(candidate) / 2 + 8) {
        const halfRack = Math.max(26, 0.49 * candidate)
        const space = footer - top - halfRack - 6
        candidate = Math.max(1, space / (stoneOffset + rackOffset))
      }
    }
    const narrow = w < 9.98 * candidate
    const room = Math.max(8, footer - header - 24)
    const s = (this.scale = narrow
      ? Math.min((w * 0.93) / span, room / 9.1)
      : candidate)
    const surplus = narrow ? Math.max(0, room - 9.1 * s) : 0
    this.middle = narrow
      ? header + 12 + 4.45 * s + surplus * 0.43
      : top + stoneOffset * s
    this.rack =
      (rackOffset + rackY * sin + Math.min(0.78, (surplus / s) * 0.274)) / cos
    this.rackWidth = rackSpan(s) / s
    this.half = w / (2 * s)
    this.birdX = narrow ? 2.57 : 3.96
    this.birdZ = narrow
      ? -4.78
      : Math.max(-2.84, (header + 10 - this.middle) / s + 0.51)
    this.lampSize = narrow ? 0.69 : Math.min(1.17, (this.half - 3.64) * 0.53)
    this.lampX = narrow ? -2.59 : -Math.min(this.half - 0.78, 5.24)
    this.lampZ = narrow
      ? -4.81
      : Math.max(
          -2.07,
          ((header + 8 - this.middle) / s + 1.1 * this.lampSize) / cos,
        )
    const target = this.screen(
      this.lampX,
      this.lampZ,
      bench + this.lampSize * 0.79,
    )
    main.toggleAttribute('data-compact', short)
    const css = main.style
    css.setProperty('--rack-width', this.rackWidth * s + 'px')
    css.setProperty('--rack-y', this.screen(0, this.rack, rackY).y + 'px')
    css.setProperty('--pitch', s + 'px')
    css.setProperty('--stone-y', this.middle + 'px')
    css.setProperty('--wick-x', target.x + 'px')
    css.setProperty('--wick-y', target.y + 'px')
    css.setProperty('--lantern', Math.max(42, s * this.lampSize * 1.24) + 'px')
  }

  pick(x: number, y: number, pressure = 1) {
    return point(
      (x - this.width / 2) / this.scale,
      (y - this.middle) / (cos * this.scale),
      pressure,
    )
  }
  screen(x: number, z: number, y = 0) {
    return {
      x: this.width / 2 + x * this.scale,
      y: this.middle + (z * cos - y * sin) * this.scale,
    }
  }
  atBird(x: number, y: number) {
    const p = this.screen(this.birdX, this.birdZ, bench + 0.53)
    return Math.hypot(x - p.x, y - p.y) < Math.max(23, 0.55 * this.scale)
  }
}

export type Motion = {
  t: number
  dt: number
  still: boolean
  tool: Tool
  over: Tool | null
  selected: number
  pointer: Tip | null
  heading: number
  hit: number
  press: number
  down: boolean
  lowLight: boolean
  inspecting: boolean
  contact: Contact | null
  moving: boolean
  snap: number
  hop: number
  lens: { left: number; top: number; size: number; width: number } | null
}

export type StudioView = {
  resize: () => void
  render: (frame: Motion) => void
  chips: (where: Contact, volume: number, frame: Motion) => void
  drop?: (piece: Fragment) => void
  dispose: () => void
}
