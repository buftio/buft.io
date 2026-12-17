import { BookOpen, ConciergeBell, Volume2 } from 'lucide-react'
import { useEffect, useRef } from 'react'

export const sounds = {
  desert: 'DEZ-ert',
  dessert: 'di-ZERT',
}

export type OrderWord = keyof typeof sounds

export function useVoice() {
  const player = useRef<HTMLAudioElement>(null)
  useEffect(
    () => () => {
      player.current?.pause()
    },
    [],
  )
  function pronounce(word: OrderWord) {
    const audio = (player.current ??= new Audio())
    audio.src = `/words/${word}.mp3`
    void audio.play().catch(() => {
      // A new order can interrupt the current word. Stress is also written.
    })
  }
  return { stop: () => player.current?.pause(), pronounce }
}

export function Order({
  current,
  onOrder,
  lookup,
}: {
  current: OrderWord
  onOrder: (word: OrderWord) => void
  lookup: (word: OrderWord) => void
}) {
  return (
    <>
      <div className="glite-dialogue" aria-live="polite" aria-atomic>
        “I’d like a <button onClick={() => lookup(current)}>{current}</button>,
        please.”
      </div>
      <fieldset className="glite-orders" aria-label="Hear and order">
        {(['desert', 'dessert'] as const).map((word) => (
          <button
            key={word}
            className={current !== word ? 'glite-correction' : undefined}
            onClick={() => onOrder(word)}
            aria-pressed={current === word}
          >
            {current === word ? (
              <Volume2 size={17} aria-hidden />
            ) : (
              <ConciergeBell size={18} aria-hidden />
            )}
            <span>
              {word}
              <small>{sounds[word]}</small>
              <span className="sr-only">
                {current === word
                  ? 'Hear this order again'
                  : 'Change the order and hear it'}
              </span>
            </span>
          </button>
        ))}
        <button
          className="glite-lookup"
          onClick={() => lookup(current)}
          aria-label="Open dictionary"
        >
          <BookOpen size={19} aria-hidden />
        </button>
      </fieldset>
    </>
  )
}
