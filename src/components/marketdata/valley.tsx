'use client'
import { useState } from 'react'

export function Valley({ arrival }: { arrival: string }) {
  const [wish, setWish] = useState(0)
  return (
    <>
      <div className="market-valley" aria-hidden />
      <button
        type="button"
        aria-label="Send up lanterns from the cottage"
        className="sky-lantern"
        onClick={() => setWish((n) => n + 1)}
      >
        <span />
        {(wish > 0 || arrival) && (
          <span
            className="lantern-parade"
            key={`${wish}-${arrival}`}
            aria-hidden
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} />
            ))}
          </span>
        )}
      </button>
    </>
  )
}
