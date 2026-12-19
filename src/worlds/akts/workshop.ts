'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { keepSwatch } from '../../components/paths/weave'
import {
  readWorkshop,
  combineWorkshops,
} from '../../components/marketdata/workshop-save'
import { loomSlot } from '../../components/marketdata/loom-motion'
import {
  workshopKey,
  type Carpet,
  type RugDesign,
} from '../../components/marketdata/design'
import {
  DURATION,
  deliveryStep,
  nextStop,
  ORDER_COOLDOWN_MS,
  moveRuns,
  nextDeparture,
  remainingCooldown,
  type Run,
  type WorkshopClock,
} from '../../components/marketdata/workshop-state'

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
  const persist = useCallback((flight?: string) => {
    if (!storageLoaded.current) return
    try {
      const current = readWorkshop(localStorage.getItem(workshopKey))
      const merged = combineWorkshops(
        current,
        { carpets: savedCarpets.current, queue: clock.current.runs },
        flight,
      )
      localStorage.setItem(
        workshopKey,
        JSON.stringify({ version: 2, ...merged }),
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
        const { carpets: completed, queue } = readWorkshop(
          localStorage.getItem(workshopKey),
        )
        if (completed.length || queue.length) {
          savedCarpets.current = completed
          clock.current.runs = queue
          clock.current.progress = queue[0]?.progress ?? 0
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
      const weaving = loomSlot(clock.current.runs).rug?.id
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
      if (
        now - announced > 180 ||
        weaving !== loomSlot(clock.current.runs).rug?.id
      ) {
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
    const saveOnLeave = () => persist()
    window.addEventListener('pagehide', saveOnLeave)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', saveOnHide)
      window.removeEventListener('pagehide', saveOnLeave)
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
    keepSwatch(rug)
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
    persist(id)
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
