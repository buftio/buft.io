'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { fans } from './fan-layout'
import { PASSER, type Point, type SceneState } from './types'
import {
  ballPosition,
  grabBall,
  moveBall,
  dropBall,
  FIRST_BALL_LENGTH,
  releaseBalls,
  rollBalls,
  type RollingBall,
  RADIUS,
} from './rolling'
import { BLUE, RED, BOOT, STEP } from './football'
import { createMatch } from './match'
import { createCourse, INITIAL_LIFT, startBall } from './course'

function initial(reduced: boolean): SceneState {
  return {
    jump: 'waiting',
    captain: 'striker',
    snow: false,
    lift: INITIAL_LIFT,
    missed: false,
    jumper: { ...startBall },
    impact: 0,
    bell: 0,
    balls: [],
    player: BLUE,
    keeper: RED,
    paused: false,
    fanPokes: fans.map(() => 0),
    football: null,
    trace: [],
    outcome: 'setup',
    score: [0, 0],
    reaction: 'neutral',
    clock: 0,
    goalAge: 0,
    goalAt: null,
    deliveryAt: null,
    arrivedAt: null,
    reduced,
    pitchBuilt: false,
    pitchLive: false,
  }
}

export function useGame(reduced: boolean) {
  const [scene, setScene] = useState(() => initial(reduced))
  const model = useRef(scene)
  const course = useRef<ReturnType<typeof createCourse> | null>(null)
  const rolling = useRef<RollingBall[]>([])
  const match = useRef<ReturnType<typeof createMatch> | null>(null)
  const wake = useRef(() => {})
  const settled = useRef(true)
  const [message, setMessage] = useState('')
  const arrived = scene.arrivedAt !== null
  const setPitchLive = useCallback((live: boolean) => {
    const s = model.current
    if (s.pitchLive === live) return
    // The flight past the planet can briefly move the stadium offscreen.
    // Pause the crowd without dismantling the stands on every crossing.
    if (live) s.pitchBuilt = true
    s.pitchLive = live
    setScene({ ...s })
    wake.current()
  }, [])
  const pauseMatch = useCallback(() => {
    match.current?.pause()
    if (model.current.paused) setScene({ ...model.current })
  }, [])
  function publish() {
    setScene({ ...model.current })
    wake.current()
  }
  function openGate() {
    model.current.deliveryAt = model.current.clock
    rolling.current = releaseBalls()
    settled.current = false
    setMessage('The match ball is on its way down.')
    updateBalls()
  }
  const stepBalls = () =>
    rollBalls(rolling.current, STEP, [
      { ...model.current.player, radius: BOOT },
      { ...model.current.keeper, radius: BOOT },
    ])
  function updateBalls() {
    const s = model.current
    if (
      s.arrivedAt === null &&
      rolling.current[0]?.travelled >= FIRST_BALL_LENGTH
    ) {
      s.arrivedAt = s.clock
      if (s.outcome === 'setup') {
        s.football = PASSER
        setMessage('Ball at your feet. Drag blue to kick off.')
      } else setMessage('The match ball is now gold.')
    }
    s.balls = rolling.current
      .filter((b) => b.id !== 0 || s.arrivedAt === null)
      .map((b) => ({
        ...ballPosition(b),
        id: b.id,
        spin: b.drop?.spin ?? -b.travelled / RADIUS,
        loose: !!b.drop,
        held: !!b.drop?.held,
      }))
    settled.current =
      s.arrivedAt !== null &&
      rolling.current
        .slice(1)
        .every(
          (b) =>
            b.drop && !b.drop.held && Math.hypot(b.drop.vx, b.drop.vy) < 1.5,
        )
  }
  useEffect(() => {
    const s = model.current
    match.current ??= createMatch(() => s)
    course.current ??= createCourse(() => s, openGate)
    s.reduced = reduced
    let raf = 0,
      last = 0,
      carry = 0,
      matchTime = 0
    const active = () =>
      s.pitchLive &&
      !s.paused &&
      (s.outcome === 'playing' ||
        s.outcome === 'goal' ||
        (s.goalAt && s.goalAge < 1.15))
    const moving = () =>
      s.jump === 'rolling' ||
      (!s.reduced && (!settled.current || s.bell > 0)) ||
      active()
    const request = () => {
      if (!raf && !document.hidden && moving())
        raf = requestAnimationFrame(tick)
    }
    const tick = (now: number) => {
      raf = 0
      const dt = last ? Math.min((now - last) / 1000, 0.08) : 0
      last = now
      if (reduced && s.jump === 'rolling') course.current!.advance(10)
      else if (!reduced) {
        s.clock += dt
        const testing = s.jump === 'rolling'
        course.current!.advance(dt)
        if (testing && s.missed)
          setMessage('Short of the chute. Raise the lip and try again.')
        if (!settled.current) {
          carry += dt
          while (carry >= STEP) {
            stepBalls()
            carry -= STEP
          }
          updateBalls()
        }
      }
      if (active()) {
        matchTime += dt * (reduced ? 0.65 : 1)
        while (matchTime >= STEP) {
          matchTime -= STEP
          match.current!.step()
        }
      }
      setScene({ ...s })
      request()
      if (!raf) last = 0
    }
    wake.current = request
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = last = 0
      } else request()
    }
    document.addEventListener('visibilitychange', visibility)
    setScene({ ...s })
    request()
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
      wake.current = () => {}
    }
  }, [reduced])

  return {
    scene,
    message,
    arrived,
    setPitchLive,
    changeSeason() {
      model.current.snow = !model.current.snow
      publish()
    },
    select(captain: SceneState['captain']) {
      model.current.captain = captain
      publish()
    },
    adjust(lift: number) {
      course.current?.adjust(lift)
      publish()
    },
    reset(lift: number) {
      course.current?.reset(lift)
      publish()
    },
    release(lift?: number) {
      course.current?.release(lift)
      if (model.current.missed)
        setMessage('Short of the chute. Raise the lip and try again.')
      else if (model.current.jump === 'rolling') setMessage('')
      publish()
    },
    advance() {
      if (!rolling.current.length) return
      const target = (Math.floor(rolling.current[0].travelled / 95) + 1) * 95
      for (let i = 0; i < 1800; i++) {
        stepBalls()
        if (
          rolling.current[0].travelled >= target &&
          target < FIRST_BALL_LENGTH
        )
          break
      }
      updateBalls()
      publish()
    },
    pokeFan(id: number) {
      if (id < 0 || id >= model.current.fanPokes.length) return
      model.current.fanPokes = model.current.fanPokes.map(
        (count, i) => count + (i === id ? 1 : 0),
      )
      publish()
    },
    grabBall(id: number) {
      const grabbed = grabBall(rolling.current, id)
      updateBalls()
      publish()
      return grabbed
    },
    moveBall(id: number, point: Point) {
      moveBall(rolling.current, id, point)
      updateBalls()
      publish()
    },
    dropBall(id: number, velocity: Point) {
      dropBall(rolling.current, id, velocity)
      if (reduced) for (let i = 0; i < 720; i++) stepBalls()
      updateBalls()
      publish()
    },
    toggleMatch() {
      match.current!.toggle()
      publish()
    },
    pauseMatch,
    move(point: Point) {
      match.current?.move(point)
    },
    steer(axis: Point) {
      match.current?.steer(axis)
    },
  }
}
