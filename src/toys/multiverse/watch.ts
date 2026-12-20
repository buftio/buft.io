import { DURATION, LIVES } from '../../lib/ward/timeline.ts'

export const lanes = ['Left', 'Middle', 'Right']
export type Threat = {
  start: number
  lane: number
  time: number
  cleared: boolean
}
export const sunrise = DURATION
type Status = 'ready' | 'running' | 'paused' | 'lost' | 'safe'
export class Watch {
  time = 0
  lives = LIVES
  light = [0, 0, 0]
  hidden = 0
  rest = 0
  tired = 0
  hit = -1
  threats: Threat[]
  mode: Status = 'ready'
  private version = 0
  private subscribers = new Set<() => void>()
  constructor(doors: number) {
    const attacks = [
      [0.6, 1],
      [4.5, 0],
      [7.9, 2],
      [11.5, 1],
      [14.8, 0],
      [18.7, 2],
      [23.5, 1],
      [26.9, 2],
      [30.1, 0],
      [33.65, 1],
      [37.5, 2],
      [40, 0],
    ]
    const leaks = [
      [8.4, 1],
      [15.1, 2],
      [23.8, 0],
      [32, 2],
      [39.1, 1],
    ]
    this.threats = attacks
      .concat(leaks.slice(0, doors))
      .map(([start, lane]) => ({
        start,
        lane,
        time: 4.65 - start * 0.024,
        cleared: false,
      }))
  }
  subscribe = (f: () => void) => {
    this.subscribers.add(f)
    return () => {
      this.subscribers.delete(f)
    }
  }
  snapshot = () => this.version
  private emit() {
    this.version++
    this.subscribers.forEach((f) => f())
  }
  toggle() {
    if (this.mode === 'lost' || this.mode === 'safe') return
    this.mode = this.mode === 'running' ? 'paused' : 'running'
    this.emit()
  }
  get playable() {
    return this.mode === 'running' || this.mode === 'paused'
  }
  active() {
    return this.threats.filter((o) => !o.cleared && o.start <= this.time)
  }
  progress(o: Threat) {
    return (this.time - o.start) / o.time
  }
  lightLane(lane: number) {
    if (!this.playable || this.time < this.rest) return false
    this.light[lane] = this.time + 1.65
    this.rest = this.time + 1.32
    this.active().forEach((o) => {
      if (o.lane === lane) o.cleared = true
    })
    this.emit()
    return true
  }
  hide() {
    if (!this.playable || this.time < this.tired) return false
    this.hidden = this.time + 3.55
    this.tired = this.time + 8.4
    this.emit()
    return true
  }
  step(dt: number) {
    if (this.mode !== 'running') return
    const before = this.time
    this.time = Math.min(DURATION, before + dt)
    let event = false
    for (const o of this.active()) {
      if (o.start > before) event = true
      if (this.light[o.lane] > this.time) {
        o.cleared = true
        event = true
      } else if (this.progress(o) >= 1) {
        o.cleared = true
        event = true
        if (this.time > this.hidden) {
          this.hit = this.time
          this.lives--
          if (!this.lives) {
            this.mode = 'lost'
            break
          }
        }
      }
    }
    if (this.time >= DURATION && this.lives > 0) this.mode = 'safe'
    if (
      event ||
      Math.floor(before * 10) !== Math.floor(this.time * 10) ||
      this.mode !== 'running'
    )
      this.emit()
  }
}
