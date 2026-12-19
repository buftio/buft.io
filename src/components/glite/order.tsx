import { BookOpen, Check, ConciergeBell, Volume2 } from 'lucide-react'
import { useEffect, useRef } from 'react'

export const sounds = {
  desert: 'DEZ-ert',
  dessert: 'di-ZERT',
}

export type OrderWord = keyof typeof sounds

export function useVoice() {
  const player = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const silence = () => player.current?.pause()
    document.addEventListener('visibilitychange', silence)
    return () => {
      document.removeEventListener('visibilitychange', silence)
      silence()
    }
  }, [])
  function pronounce(word: OrderWord) {
    player.current?.pause()
    const audio = new Audio(`/words/${word}.mp3`)
    player.current = audio
    void audio.play().catch(() => {
      // A new order can interrupt the current word. Stress is also written.
    })
  }
  return { stop: () => player.current?.pause(), pronounce }
}

export function Order({
  current,
  onOrder,
  pronounce,
  lookup,
}: {
  current: OrderWord
  onOrder: () => void
  pronounce: (word: OrderWord) => void
  lookup: (word: OrderWord) => void
}) {
  return (
    <>
      <div className="glite-line">
        <div className="glite-dialogue" aria-live="polite" aria-atomic>
          “I’d like a <button onClick={() => lookup(current)}>{current}</button>
          , please.”
        </div>
        <button
          className="glite-listen"
          onClick={() => pronounce(current)}
          aria-label={`Hear ${current} pronounced`}
          title={`Hear “${current}”`}
        >
          <Volume2 size={19} aria-hidden />
        </button>
      </div>
      <fieldset className="glite-orders" aria-label="Change the order">
        {(['desert', 'dessert'] as const).map((word) => (
          <button
            key={word}
            className={current !== word ? 'glite-correction' : undefined}
            onClick={current === word ? undefined : onOrder}
            aria-pressed={current === word}
          >
            {current === word ? (
              <Check size={16} strokeWidth={2.6} aria-hidden />
            ) : (
              <ConciergeBell size={18} aria-hidden />
            )}
            <span>
              {word}
              <small>{sounds[word]}</small>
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
