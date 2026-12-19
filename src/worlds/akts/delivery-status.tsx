'use client'

import { Scan, Pause, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  stops,
  stopAt,
  ARRIVAL_END,
  type Run,
} from '../../components/marketdata/workshop-state'
import { workshopCosts } from './estimate'

export function DeliveryStatus({
  active,
  marker,
  reduced,
  advance,
  launched,
  party,
}: {
  active: Run
  marker: RefObject<HTMLSpanElement | null>
  party: RefObject<HTMLElement | null>
  reduced: boolean
  advance: () => void
  launched: boolean
}) {
  const [following, setFollowing] = useState(launched && !reduced)
  const step = stopAt(active.progress)
  const stop = stops[step]
  const focusFrame = useRef(0)
  const focus = (atParty = false) => {
    cancelAnimationFrame(focusFrame.current)
    focusFrame.current = requestAnimationFrame(() => {
      focusFrame.current = requestAnimationFrame(() => {
        const target = atParty ? party.current : marker.current
        target?.scrollIntoView({ block: 'center', behavior: 'instant' })
      })
    })
  }
  useEffect(() => {
    const carpet = marker.current
    const dialog = carpet?.closest('dialog')
    if (!following || !carpet || !dialog || reduced) return
    let frame = 0
    let previous = performance.now()
    const stop = () => setFollowing(false)
    const interrupt = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('.workshop-actions')
      )
        return
      stop()
    }
    const step = (now: number) => {
      const elapsed = Math.min(48, now - previous)
      previous = now
      const box = dialog.getBoundingClientRect()
      const gap =
        carpet.getBoundingClientRect().top - (box.top + box.bottom) / 2 - 40
      if (carpet.style.transform && Math.abs(gap) > 2)
        dialog.scrollTop += gap * (1 - Math.exp(-elapsed / 98))
      frame = requestAnimationFrame(step)
    }
    dialog.addEventListener('pointerdown', interrupt)
    dialog.addEventListener('keydown', interrupt)
    dialog.addEventListener('wheel', stop, { passive: true })
    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      dialog.removeEventListener('pointerdown', interrupt)
      dialog.removeEventListener('keydown', interrupt)
      dialog.removeEventListener('wheel', stop)
    }
  }, [following, marker, reduced])
  return (
    <div className="workshop-status">
      <div className="workshop-status-text" aria-live="polite">
        <i className="is-working" />
        <span>
          <strong>{active.name}</strong> · {stop.name}
          {step === 2 &&
            ` · ${workshopCosts(active.design).total.toFixed(2)} credits`}
        </span>
      </div>
      <div className="workshop-actions">
        <button
          aria-label="Follow my carpet"
          aria-pressed={reduced ? undefined : following}
          title={following ? 'Stop following' : 'Follow my carpet'}
          onClick={() => (reduced ? focus() : setFollowing(!following))}
        >
          {following ? <Pause size={16} /> : <Scan size={17} />}
          <span>{following ? 'Following' : 'Follow carpet'}</span>
        </button>
        <button
          className="workshop-skip"
          aria-label="Next stop"
          onClick={() => {
            advance()
            if (reduced) {
              focus(step >= stops.length - 2)
            } else setFollowing(true)
          }}
        >
          <SkipForward size={16} /> <span>Next stop</span>
        </button>
      </div>
      <div className="workshop-thread" aria-hidden>
        <i
          style={{
            transform: `scaleX(${Math.max(0, active.progress) / ARRIVAL_END})`,
          }}
        />
        {stops.map(({ at }, i) => (
          <b
            key={at}
            data-visited={i <= step || undefined}
            style={{ left: (at / ARRIVAL_END) * 100 + '%' }}
          />
        ))}
      </div>
    </div>
  )
}
