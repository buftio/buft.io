'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { isCarpet, workshopKey, type Carpet, type RugDesign } from './design'
import {
  DURATION,
  deliveryStep,
  nextStop,
  ARRIVAL_END,
  ORDER_COOLDOWN_MS,
  moveRuns,
  nextDeparture,
  remainingCooldown,
  spaceRuns,
  type Run,
  type WorkshopClock,
} from './workshop-state'

export function useWorkshop(reduced: boolean) {
  const [guests, setGuests] = useState<Carpet[]>([])
  const [queue, setQueue] = useState<Run[]>([])
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [coolingDown, setCoolingDown] = useState(false)
  const [lastFinished, setLastFinished] = useState('')
  const clock = useRef<WorkshopClock>({ progress: 0, time: 0, runs: [] })
  const shortcut = useRef<{ id: string; target: number } | null>(null)
  const savedCarpets = useRef<Carpet[]>([])
  const storageLoaded = useRef(false)
  const orderReadyAt = useRef(0)
  const persist = useCallback(() => {
    if (!storageLoaded.current) return
    try {
      localStorage.setItem(
        workshopKey,
        JSON.stringify({
          version: 2,
          carpets: savedCarpets.current,
          queue: clock.current.runs,
        }),
      )
    } catch {
      setStorageError(true)
    }
  }, [])
  const publish = useCallback(() => {
    setQueue(clock.current.runs)
    setCoolingDown(performance.now() < orderReadyAt.current)
  }, [])
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(workshopKey) ?? 'null')
        if (saved?.version === 2) {
          if (!Array.isArray(saved.carpets) || !Array.isArray(saved.queue))
            throw new Error('Invalid workshop')
          const completed = saved.carpets.filter(isCarpet) as Carpet[]
          const seen = new Set(completed.map((rug) => rug.id))
          savedCarpets.current = completed
          clock.current.runs = spaceRuns(
            saved.queue.filter((rug: Run) => {
              if (
                !isCarpet(rug) ||
                !Number.isFinite(rug.progress) ||
                rug.progress >= ARRIVAL_END ||
                seen.has(rug.id)
              )
                return false
              seen.add(rug.id)
              return true
            }),
          )
          clock.current.progress = clock.current.runs[0]?.progress ?? 0
          const lastOrderAt = [...completed, ...clock.current.runs].reduce(
            (latest, rug) => Math.max(latest, rug.createdAt),
            0,
          )
          orderReadyAt.current =
            performance.now() + remainingCooldown(lastOrderAt, Date.now())
          setGuests([...completed, ...clock.current.runs])
          publish()
        }
        storageLoaded.current = true
      } catch {
        setStorageError(true)
      }
      setReady(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [publish])
  const move = useCallback(
    (seconds: number) => {
      const state = clock.current
      state.time += seconds
      if (state.runs.length) {
        const { pending, finished } = moveRuns(state.runs, seconds)
        state.runs = pending
        state.progress = pending[0]?.progress ?? 0
        if (finished.length) {
          savedCarpets.current = [...savedCarpets.current, ...finished]
          setLastFinished(finished.map((rug) => rug.name).join(', '))
          publish()
          persist()
        }
      } else state.progress = 0
    },
    [persist, publish],
  )
  const running = coolingDown || (!reduced && queue.length > 0)
  useEffect(() => {
    if (!ready || !running) return
    let previous = performance.now()
    let announced = 0
    let savedAt = 0
    let frame: number
    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05)
      previous = now
      if (!reduced && !document.hidden) {
        const lead = clock.current.runs[0]
        if (
          shortcut.current &&
          lead &&
          lead.id === shortcut.current.id &&
          lead.progress < shortcut.current.target
        ) {
          move(
            deliveryStep(
              delta,
              (shortcut.current.target - lead.progress) * DURATION,
            ),
          )
        } else {
          shortcut.current = null
          move(delta)
        }
        if (clock.current.runs.length && now - savedAt > 1000) {
          persist()
          savedAt = now
        }
      }
      if (now - announced > 180) {
        publish()
        announced = now
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const saveOnHide = () => {
      if (document.hidden) persist()
    }
    document.addEventListener('visibilitychange', saveOnHide)
    window.addEventListener('pagehide', persist)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', saveOnHide)
      window.removeEventListener('pagehide', persist)
      persist()
    }
  }, [ready, running, reduced, persist, publish, move])
  const make = (design: RugDesign, name: string) => {
    const now = Date.now()
    const elapsed = performance.now()
    if (!ready || elapsed < orderReadyAt.current) return
    orderReadyAt.current = elapsed + ORDER_COOLDOWN_MS
    const total = savedCarpets.current.length + clock.current.runs.length
    const rug: Run = {
      id: crypto.randomUUID(),
      name: name || `Carpet No. ${total + 1}`,
      design: { ...design, pixels: [...design.pixels] },
      createdAt: now,
      progress: nextDeparture(clock.current.runs),
    }
    clock.current.runs = [...clock.current.runs, rug]
    setGuests((current) => [...current, rug])
    clock.current.progress = clock.current.runs[0].progress
    publish()
    persist()
  }
  const fly = (id: string) => {
    savedCarpets.current = savedCarpets.current.map((carpet, index) =>
      carpet.id === id
        ? { ...carpet, flying: !(carpet.flying ?? index % 3 === 2) }
        : carpet,
    )
    setGuests([...savedCarpets.current, ...clock.current.runs])
    persist()
  }
  const advance = () => {
    const active = clock.current.runs[0]
    if (!active) return
    const previous =
      shortcut.current?.id === active.id ? shortcut.current.target : 0
    const target = nextStop(Math.max(previous, active.progress), reduced)
    if (reduced) {
      shortcut.current = null
      move((target + 0.00001 - active.progress) * DURATION)
      publish()
      persist()
    } else shortcut.current = { id: active.id, target }
  }
  return {
    guests,
    queue,
    ready,
    coolingDown,
    storageError,
    clock,
    active: queue[0],
    make,
    fly,
    advance,
    lastFinished,
  }
}
