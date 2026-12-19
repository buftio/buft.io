'use client'

import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Volume2, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { hasShortcutModifier } from '@/lib/keyboard'
import { sounds, type OrderWord } from './order'
import { binding } from './binding'
import { plates } from './plates'
import '@/worlds/glite/glite-book.css'

const entries = [
  {
    word: 'desert',
    art: plates.desert,
    kind: 'noun',
    meaning: 'A dry place with very little rain.',
    example: 'There is a cactus in the desert.',
  },
  {
    word: 'dessert',
    art: plates.dessert,
    kind: 'noun',
    meaning: 'Something sweet at the end of a meal.',
    example: 'I would like cake for dessert.',
  },
  {
    word: 'piece of cake',
    art: plates.slice,
    kind: 'idiom',
    meaning: 'Something that is easy to do.',
    example: 'After a little practice, this test was a piece of cake.',
  },
  {
    word: 'spill the beans',
    art: plates.beans,
    kind: 'idiom',
    meaning: 'To tell someone a secret.',
    example: 'Please do not spill the beans about the party.',
  },
  {
    word: 'under the weather',
    art: plates.rain,
    kind: 'idiom',
    meaning: 'Feeling a little ill.',
    example: 'I am staying home. I feel under the weather.',
  },
  {
    word: 'break the ice',
    art: plates.ice,
    kind: 'idiom',
    meaning: 'To help people feel comfortable together.',
    example: 'A quick game helped us break the ice.',
  },
]

const folio = (i: number) => String(i + 1).padStart(2, '0')

type Pronounce = (word: OrderWord) => void

function Definition({
  index,
  pronounce,
}: {
  index: number
  pronounce?: Pronounce
}) {
  const entry = entries[index]
  const clip =
    entry.word === 'desert' || entry.word === 'dessert' ? entry.word : null
  const Title = pronounce ? 'h2' : 'span'
  const accent = clip && (
    <>
      <Volume2 size={15} aria-hidden />
      {sounds[clip]}
    </>
  )
  return (
    <>
      <svg className="book-plate" aria-hidden="true" viewBox="0 0 200 124">
        {entry.art}
      </svg>
      <span className="word-kind">{entry.kind}</span>
      <Title className="word-title">{entry.word}</Title>
      {clip &&
        (pronounce ? (
          <button
            className="word-sound word-accent"
            onClick={() => pronounce(clip)}
            aria-label={`Hear ${clip} pronounced ${sounds[clip]}`}
          >
            {accent}
          </button>
        ) : (
          <span className="word-accent">{accent}</span>
        ))}
      <p>{entry.meaning}</p>
      <p className="word-example">{entry.example}</p>
    </>
  )
}

export type OpenDictionary = (word: string) => void

function indexOf(word: string) {
  return Math.max(
    0,
    entries.findIndex((item) => item.word === word),
  )
}

export function Dictionary({
  ref,
  initialWord,
  pronounce,
  reduced,
}: {
  ref: Ref<OpenDictionary>
  initialWord: OrderWord
  pronounce: Pronounce
  reduced: boolean
}) {
  const book = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(() => indexOf(initialWord))
  const [query, setQuery] = useState('')
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null)
  const focusWord = useRef(false)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  useImperativeHandle(
    ref,
    () => (word) => {
      focusWord.current = false
      setTurn(null)
      setIndex(indexOf(word))
      setQuery('')
      book.current?.focus({ preventScroll: true })
      book.current?.scrollIntoView({
        behavior: reduced ? 'instant' : 'smooth',
        block: 'center',
      })
    },
    [reduced],
  )
  const search = query.trim().toLowerCase()
  const matches = entries.filter((item) => item.word.includes(search))
  const turning = reduced ? null : turn
  if (turn && reduced) setTurn(null)
  const backwards = turning && turning.to < turning.from
  function show(i: number) {
    if (!entries[i] || index === i) return
    if (!reduced) setTurn({ from: index, to: i })
    setIndex(i)
  }
  function step(by: number, follow = false) {
    if (!entries[index + by]) return
    focusWord.current = follow
    setQuery('')
    show(index + by)
  }
  function contents(verso: boolean) {
    return (
      <div
        className={
          verso ? 'book-page book-index book-verso' : 'book-page book-index'
        }
      >
        <span className="book-heading">My dictionary</span>
        <div className="dictionary-search">
          <Search size={15} aria-hidden="true" />
          {verso ? (
            <span>{query || 'Find a word'}</span>
          ) : (
            <input
              type="search"
              enterKeyHint="search"
              aria-label="Look up a word"
              placeholder="Find a word"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && matches.length) {
                  event.preventDefault()
                  show(entries.indexOf(matches[0]))
                }
              }}
            />
          )}
        </div>
        <nav
          className={verso ? 'index-lines' : 'index-lines word-index'}
          aria-label="Dictionary words"
        >
          {matches.map((item) => {
            const i = entries.indexOf(item)
            const label = (
              <>
                {item.word}
                <span aria-hidden="true">{folio(i)}</span>
              </>
            )
            const className =
              index === i ? 'index-entry is-open' : 'index-entry'
            return verso ? (
              <span key={item.word} className={className}>
                {label}
              </span>
            ) : (
              <button
                key={item.word}
                className={className}
                ref={
                  index === i
                    ? (button) => {
                        if (button && focusWord.current) {
                          focusWord.current = false
                          button.focus({ preventScroll: true })
                        }
                      }
                    : undefined
                }
                aria-pressed={index === i}
                onClick={() => show(i)}
              >
                {label}
              </button>
            )
          })}
          {!matches.length && (
            <output className="dictionary-empty">
              No match. Try “cake” or “desert”.
            </output>
          )}
        </nav>
        <svg className="book-flourish" viewBox="0 0 96 16" aria-hidden="true">
          <path
            fill="none"
            stroke="currentColor"
            d="M1 9h40m14 0h40M25 9q16-1 13-6t-4 3q0 4 8 3m29 0Q55 8 58 3t4 3q0 4-8 3"
          />
          <path fill="currentColor" d="m48 1 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
        </svg>
      </div>
    )
  }
  return (
    <section
      aria-label="Dictionary"
      aria-keyshortcuts="ArrowLeft ArrowRight"
      className="glite-book"
      ref={book}
      id="glite-dictionary"
      tabIndex={-1}
      onKeyDownCapture={(event) => {
        if (
          event.target instanceof HTMLInputElement ||
          hasShortcutModifier(event)
        )
          return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        const follow =
          event.target instanceof HTMLElement &&
          event.target.matches('.index-entry, .word-sound')
        step(event.key === 'ArrowLeft' ? -1 : 1, follow)
      }}
    >
      {binding}
      {contents(false)}
      <div
        className="book-page book-definition"
        onTouchStart={({ touches }) => {
          const t = touches[0]
          swipe.current =
            touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchCancel={() => {
          swipe.current = null
        }}
        onTouchEnd={({ changedTouches }) => {
          const start = swipe.current
          swipe.current = null
          if (!start) return
          const t = changedTouches[0]
          const dx = t.clientX - start.x
          if (Math.abs(dx) > Math.max(34, Math.abs(t.clientY - start.y) * 1.6))
            step(dx < 0 ? 1 : -1)
        }}
      >
        <div className="book-entry" aria-live="polite" aria-atomic="true">
          <Definition index={index} pronounce={pronounce} />
        </div>
        {backwards && (
          <div className="book-entry book-previous" aria-hidden="true" inert>
            <Definition index={turning.from} />
          </div>
        )}
        <div className="book-folio">
          <button
            aria-label="Previous word"
            aria-disabled={index === 0}
            onClick={() => step(-1)}
          >
            <ChevronLeft size={15} aria-hidden />
          </button>
          <span>{folio(index)}</span>
          <button
            aria-label="Next word"
            aria-disabled={index === entries.length - 1}
            onClick={() => step(1)}
          >
            <ChevronRight size={15} aria-hidden />
          </button>
        </div>
      </div>
      {turning && (
        <div
          className={backwards ? 'book-turn is-back' : 'book-turn'}
          key={index}
          inert
          aria-hidden="true"
        >
          <div
            className="book-leaf"
            onAnimationEnd={(event) => {
              if (event.animationName === 'glite-turn') setTurn(null)
            }}
          >
            <div className="book-entry">
              <Definition index={Math.min(turning.from, turning.to)} />
            </div>
            <span className="book-folio">
              {folio(Math.min(turning.from, turning.to))}
            </span>
            {contents(true)}
          </div>
        </div>
      )}
      <span className="book-tab" aria-hidden="true" />
    </section>
  )
}
