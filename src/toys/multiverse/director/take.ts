import * as T from 'three'
import { Run } from '../run'
import { chapter } from '../story'
import type { Save } from '../story/types'
import {
  kickTime,
  pickup,
  rate,
  slate,
  squareStart,
  type Id,
  type Shot,
} from './edit'

export type V = [number, number, number]
export const mix = T.MathUtils.lerp
export const ease = T.MathUtils.smoothstep
export function ramp(t: number, a = 0, b = 1) {
  return T.MathUtils.clamp((t - a) / (b - a), 0, 1)
}
function drift(t: number) {
  return mix(t, ease(t, 0, 1), 0.35)
}
export function arc(a: V, b: V, t: number): V {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
}
export type Lens = {
  from: V
  to: V
  fov: number
  focus: number
  iris: number
  roll: number
}
export function see(
  from: V,
  to: V,
  fov = 32,
  iris = 13,
  focus = 0,
  roll = 0,
): Lens {
  return {
    from,
    to,
    fov,
    iris,
    focus: focus || Math.hypot(...from.map((v, i) => v - to[i])),
    roll,
  }
}
export function move(a: Lens, b: Lens, t: number, focus = t): Lens {
  return see(
    arc(a.from, b.from, t),
    arc(a.to, b.to, t),
    mix(a.fov, b.fov, t),
    mix(a.iris, b.iris, t),
    mix(a.focus, b.focus, focus),
    mix(a.roll, b.roll, t),
  )
}
export function orbit(
  to: V,
  r: number,
  angle: number,
  y: number,
  fov = 32,
  iris = 12,
  roll = 0,
) {
  return see(
    [to[0] + r * Math.sin(angle), y, to[2] + r * Math.cos(angle)],
    to,
    fov,
    iris,
    0,
    roll,
  )
}

type Stock = {
  exposure: number
  glow: number
  vignette: number
  shadow: number
  warmth: number
  sat: number
  gain: number
  flare: V
}
function film(): Stock {
  return {
    exposure: 1.18,
    glow: 0.8,
    vignette: 0.57,
    shadow: 1,
    warmth: 0,
    sat: 1,
    gain: 1,
    flare: [0.5, 0.5, 0],
  }
}

export type Setup = {
  save?: Partial<Save>
  view?: Partial<Omit<Run['view'], 'save'>>
  offset?: number
  speed?: number
  preRoll?: number
  time?: number
}
type Key = Lens & { frame: number }
export type Notes = {
  square?: boolean
  camera?: Lens
  keys?: Key[]
  state?: Setup
  dark?: boolean
  game?: boolean
  guest?: { at: V; facing?: number; size?: number; bow?: number }
  hero?: {
    at: V
    facing?: number
    size?: number
    stride?: number
    seated?: boolean
  }
}
function interpolate(keys: Key[], frame: number) {
  const next = keys.findIndex((k) => k.frame > frame)
  if (next < 0) return keys[keys.length - 1]
  if (next === 0) return keys[0]
  const a = keys[next - 1],
    b = keys[next]
  return move(a, b, drift(ramp(frame, a.frame, b.frame)))
}
export class Take {
  shot: Shot
  id: Id
  run = new Run()
  frame = 0
  s = 0
  p = 0
  dolly = 0
  screen = 0
  lens = see([0, 1.4, 6], [0, 1, 0])
  stock = film()
  dark = false
  capture = false
  preRoll = 0
  samples = 1
  notes: Notes
  constructor(id: Id, notes: Notes = {}) {
    this.notes = notes
    this.shot = slate(id, notes.square)
    this.id = id
    this.block({
      save: {
        chapter: this.shot.chapter,
        flame: true,
        flags: ['joined', 'wick', 'fire'],
        pack: [],
        doors: Array(Math.max(0, this.shot.chapter - 1)).fill(true),
      },
      view: { mode: 'play' },
    })
  }
  block(setup: Setup) {
    const r = this.run
    r.update({ ...setup.view, save: { ...r.view.save, ...setup.save } })
    r.area = chapter(r.view.save)
    r.hero.enter(r.area, r.view.save.position)
  }
  set(frame: number) {
    this.frame = frame
    const square = this.notes.square
    this.s = (frame - (square && this.id === 'tracks' ? pickup : 0)) / rate
    this.screen = (this.shot.start + frame + (square ? squareStart : 0)) / rate
    this.p = ramp(frame, 0, this.shot.frames - 1)
    this.dolly = drift(this.p)
    this.stock = film()
    const r = this.run,
      over = this.notes.state
    r.t = (over?.offset ?? 2) + this.s * (over?.speed ?? 1)
    r.since = this.s
    r.age = this.s
    r.beatTime =
      over?.time ??
      (this.id === 'kick' || this.id === 'bell'
        ? kickTime(this.id, this.s)
        : this.s)
    this.dark = !!this.notes.dark
  }
  grade(stock: Partial<Stock>) {
    Object.assign(this.stock, stock)
  }
  look(lens: Lens) {
    this.lens = this.notes.keys?.length
      ? interpolate(this.notes.keys, this.frame)
      : (this.notes.camera ?? lens)
  }
}
export type Cue = { take: Take }
