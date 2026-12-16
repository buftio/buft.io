'use client'

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  X,
  Columns2,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { LANDS } from './lands/registry'
import { LORE } from './lands/lore'

const first = [
  'old-town',
  'sky-serpent',
  'honeycomb-basin',
  'villagers',
  'red-aqueduct',
  'cloud-sea',
]
const villagers = {
  id: 'villagers',
  name: 'The Villagers',
  x: 24250,
  y: 21750,
  radius: 380,
}
export const places = [
  ...first.map((id) =>
    id === villagers.id ? villagers : LANDS.find((place) => place.id === id)!,
  ),
  ...LANDS.filter((place) => !first.includes(place.id)),
]

export function Atlas({
  index,
  visit,
  comparing,
  toggle,
}: {
  comparing: boolean
  toggle: () => void
  index: number | null
  visit: (index: number | null) => void
}) {
  const [reading, setReading] = useState(false)
  const story = useRef<HTMLDivElement>(null)
  const place = index === null ? null : places[index]
  const move = (step: number) => {
    if (index === null) return
    story.current?.scrollTo(0, 0)
    visit((index + step + places.length) % places.length)
  }
  return (
    <>
      <button
        className="e-atlas"
        aria-expanded={!!place}
        type="button"
        onClick={() => {
          setReading(false)
          visit(place ? null : 0)
        }}
      >
        {place ? <X size={17} /> : <Compass size={18} />}
        {place ? 'Back to game' : `Kingdom tour`}
      </button>
      {place && index !== null && (
        <section className="e-guide" aria-label="Kingdom atlas">
          <button
            type="button"
            className="e-compare"
            aria-pressed={comparing}
            onClick={toggle}
          >
            <Columns2 size={16} />
            {comparing ? 'Show kingdom' : 'Compare slide'}
          </button>
          {reading && (
            <div className="e-page" ref={story}>
              <p>{LORE[place.id].story}</p>
              <p>{LORE[place.id].bio}</p>
            </div>
          )}
          <div className="e-pages">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous place"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              className="e-place"
              aria-expanded={reading}
              onClick={() => setReading((v) => !v)}
            >
              <small>
                Game paused · {index + 1} / {places.length}
              </small>
              <strong aria-live="polite">{place.name}</strong>
              <span>
                <BookOpen size={14} />
                {reading ? 'Close story' : 'Read the story'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next place"
            >
              <ChevronRight />
            </button>
          </div>
        </section>
      )}
    </>
  )
}
