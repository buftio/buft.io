import { clamp, distance } from './game.ts'
import type { Orb, SceneState } from './types.ts'
import { MAIN_TRACK } from './types.ts'
import { BALL_RADIUS } from './football.ts'

export const LOW = 1
export const HIGH = 10.5
export const INITIAL_LIFT = 1.45
export const START = { x: 8, y: 30 }
export const LIP = 50
export const CUP = { x: 85, y: 48 }
export const RING_TIME = 1.12
const GRAVITY = 72
const MILL_SPEED = 27

export function rail(x: number, lift: number) {
  const rise = x < 36 ? 25 : lift
  const run = x < 36 ? 28 : 14
  return { x, y: 55 - rise * ((x - 36) / run) ** 2 }
}
export const startBall: Orb = { ...START, spin: 0, id: 0 }
export const nextSetting = (lift: number) => (lift > 8 ? LOW : lift + 2.5)
const speed = (y: number) =>
  Math.sqrt(MILL_SPEED ** 2 + (2 * GRAVITY * (y - START.y) * 5) / 7)

// The lip and the rolling track have the same tangent at their join.
export function jump(lift: number) {
  const exit = rail(LIP, lift)
  const slope = lift / 7
  const vx = speed(exit.y) / Math.hypot(1, slope)
  const vy = -vx * slope
  const flight = (t: number) => ({
    x: exit.x + vx * t,
    y: exit.y + vy * t + 0.5 * GRAVITY * t * t,
  })
  const downAt = (y: number) =>
    (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * (y - exit.y))) / GRAVITY
  const cross = downAt(CUP.y)
  const goal =
    Number.isFinite(cross) && Math.abs(flight(cross).x - CUP.x) <= 5.85
  const net = downAt(58.4)
  const rim = (76.6 - LIP) / vx
  const impact = goal ? cross : Math.min(net, rim)
  return { goal, flight, impact, vx, net }
}

function run(lift: number) {
  const { goal, flight, impact, vx, net } = jump(lift)
  const samples = [{ ...START, spin: 0, time: 0 }]
  for (let x = START.x + 0.5; x <= LIP; x += 0.5) {
    const prev = samples[samples.length - 1]
    const next = rail(x, lift)
    const ds = distance(prev, next)
    samples.push({
      ...next,
      spin: prev.spin - ds / BALL_RADIUS,
      time: prev.time + (2 * ds) / (speed(prev.y) + speed(next.y)),
    })
  }
  const end = samples[samples.length - 1]
  const land = flight(impact)
  const finish = goal ? impact + 0.34 : net + 1.5
  let index = 1

  function position(time: number): Orb {
    if (time <= end.time) {
      while (samples[index].time < time && index < samples.length - 1) index++
      const a = samples[index - 1]
      const b = samples[index]
      const f = (time - a.time) / (b.time - a.time)
      return {
        x: a.x + (b.x - a.x) * f,
        y: a.y + (b.y - a.y) * f,
        spin: a.spin + (b.spin - a.spin) * f,
        id: 0,
      }
    }
    const t = time - end.time
    const spin = end.spin - (t * speed(end.y)) / BALL_RADIUS
    if (t < impact) return { ...flight(t), spin, id: 0 }
    if (goal) {
      const f = clamp((t - impact) / 0.34, 0, 1)
      const entry = MAIN_TRACK[0]
      return {
        x: land.x + (entry.x - land.x) * f,
        y: land.y + (entry.y - land.y) * f,
        spin,
        id: 0,
      }
    }

    const xAt = (u: number) => land.x - (u - impact) * vx * 0.32
    if (t < net) return { x: xAt(t), y: flight(t).y, spin, id: 0 }
    const u = t - net
    const from = xAt(net)
    if (u < 0.21) return { x: from, y: 58.4 + (5.6 * u) / 0.21, spin, id: 0 }
    if (u < 1.01)
      return {
        x: from + (START.x - from) * smooth((u - 0.21) / 0.8),
        y: 64,
        spin: spin + u * 40,
        id: 0,
      }
    const f = smooth(clamp((u - 1.01) / 0.49, 0, 1))
    return {
      x: START.x,
      y: 64 + (START.y - 64) * f,
      spin: spin + 1.01 * 40,
      id: 0,
    }
  }
  return {
    goal,
    position,
    contact: end.time + (goal ? impact : net),
    end: end.time + finish,
  }
}
const smooth = (t: number) => t * t * (3 - 2 * t)

export function createCourse(get: () => SceneState, open: () => void) {
  let test: ReturnType<typeof run> | null = null
  let age = 0
  let from = 0
  let to = 0
  function advance(dt: number) {
    const s = get()
    if (!test) {
      if (s.bell > 0) s.bell = Math.max(0, s.bell - dt)
      return
    }
    age += dt
    s.lift = from + (to - from) * smooth(Math.min(1, age / 0.18))
    if (age < 0.18) return
    const t = age - 0.18
    s.jumper = test.position(t)
    const hit = t - test.contact
    if (test.goal && hit >= 0) s.bell = Math.max(0, RING_TIME - hit)
    s.impact =
      !test.goal && hit >= 0 && hit < 0.4 ? Math.sin((hit / 0.4) * Math.PI) : 0
    if (t < test.end) return
    const delivered = test.goal
    test = null
    s.impact = 0
    s.jump = delivered ? 'delivered' : 'waiting'
    s.jumper = delivered ? null : { ...startBall }
    s.missed = !delivered
    if (s.reduced) s.bell = 0
    if (delivered) open()
  }
  return {
    adjust(lift: number) {
      const s = get()
      if (test || s.jump === 'delivered') return
      s.lift = clamp(lift, LOW, HIGH)
      s.jump = 'adjusting'
    },
    reset(lift: number) {
      const s = get()
      if (s.jump !== 'adjusting') return
      s.lift = lift
      s.jump = 'waiting'
    },
    release(value?: number) {
      const s = get()
      if (test || s.jump === 'delivered') return
      age = 0
      from = s.lift
      to = clamp(value ?? from, LOW, HIGH)
      test = run(to)
      s.missed = false
      s.jump = 'rolling'
      if (s.reduced) advance(10)
    },
    advance,
  }
}
