import { useRef, useEffect, useState } from 'react'
import { Check, ChevronRight, X, Volume2 } from 'lucide-react'
import { MillBook } from './mill'
import { Dawnhold } from './dawnhold'
import { Lens } from './lens'
import { Docking } from './docking'
import { Hiring } from './hiring'
import { Audit } from './audit'
import { Belts } from './belts'
import { Kick } from './kick'
import { chapters } from '../story'
import { foundPages, pages } from '../story/imprints'
import { number, panes } from '../story/types'
import { words } from '../story/cafe'
import type { Props } from '../game'

function ImageTest({ run }: Props) {
  const s = run.view.save
  const round = number(s, 'words')
  const pair = words[round]
  const [guess, setGuess] = useState('')
  const [tested, setTested] = useState('')
  const correct = tested === pair.word
  const audio = useRef<HTMLAudioElement | null>(null)
  useEffect(() => () => audio.current?.pause(), [])
  const say = (word: string) => {
    if (round !== 0 || !run.view.settings.volume) return
    audio.current?.pause()
    const el = (audio.current = new Audio('/words/' + word + '.mp3'))
    el.volume = run.view.settings.volume
    void el.play().catch(() => {})
  }
  const record = () => {
    const done = round === 2
    run.apply({
      work: { words: round + 1 },
      ...(done ? { take: 'Dictionary', use: 'Order slip', flag: 'word' } : {}),
    })
    run.music.bell(4 + round)
    if (done) {
      run.close()
      run.notice('“I heard: cake for two.”', 'Tutor')
    }
    setGuess('')
    setTested('')
  }
  const bad = !!tested && !correct
  const order = round === 1 ? [pair.word, pair.heard] : [pair.heard, pair.word]
  return (
    <>
      <div className="mv-label">Image Test · {round + 1} of 3</div>
      <h3>“{pair.request}”</h3>
      <p>What word will you say?</p>
      <div className="mv-picks">
        {order.map((value) => (
          <button
            key={value}
            type="button"
            disabled={correct}
            data-picked={guess === value}
            onClick={() => {
              setGuess(value)
              say(value)
            }}
          >
            {round === 0 && <Volume2 size={16} />}
            {value}
          </button>
        ))}
      </div>
      <div className="mv-drawing">
        {tested ? (
          <>
            <Sketch picture={tested} />
            <p aria-live="polite">{correct ? pair.right : pair.wrong}</p>
          </>
        ) : (
          <p>Test a word to see what the tutor heard.</p>
        )}
      </div>
      {correct ? (
        <button className="mv-ink" onClick={record}>
          <Check size={16} />
          {round === 2 ? 'Save “stay”' : 'Write it down'}
        </button>
      ) : (
        <button
          className="mv-ink"
          disabled={!guess || tested === guess}
          onClick={() => {
            setTested(guess)
            run.music.rustle(720, 0.3, 0.55)
            say(guess)
          }}
        >
          {bad ? 'Test correction' : 'Test the word'}
          <ChevronRight size={16} />
        </button>
      )}
    </>
  )
}
function Sketch({ picture }: { picture: string }) {
  return (
    <svg
      viewBox="0 0 160 90"
      width="160"
      height="90"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label={picture}
    >
      {picture === 'desert' ? (
        <>
          <circle cx="110" cy="23" r="14" fill="#df9a43" />
          <path d="M6 71Q36 39 82 59T154 58M55 78Q95 48 127 45T155 48M44 61V27Q50 14 55 27V43H65V30Q73 24 74 31V46Q73 52 55 51V62M43 40H34V28Q26 22 25 32V41Q24 48 43 48" />
        </>
      ) : picture === 'dessert' ? (
        <>
          <path d="M20 69Q79 94 142 69L133 66H26ZM39 67V32L91 17Q122 26 123 45V66ZM39 32L122 45M39 45L122 56M40 52L123 63" />
          <path d="M85 22C78 16 79 7 87 11Q105 5 97 24Z" fill="#b14e38" />
          <path d="M89 10l-6-6M92 9l6-5" />
        </>
      ) : picture === 'ghost' ? (
        <>
          <path d="M43 77Q48 64 48 39A31 30 0 0 1 110 39L117 78L100 69L87 79L74 69L60 77L54 70Z" />
          <ellipse cx="72" cy="37" rx="4" ry="8" fill="currentColor" />
          <ellipse cx="90" cy="37" rx="4" ry="8" fill="currentColor" />
        </>
      ) : picture === 'guest' ? (
        <>
          <path d="M43 75V46Q75 30 97 47V75M35 56H126M108 75V57M88 52V42H106V52ZM71 32Q77 38 82 32" />
          <circle cx="76" cy="24" r="17" />
          <path
            d="M57 22Q58 4 74 5Q102 4 96 31L78 17Q69 22 57 22Z"
            fill="#74462f"
          />
        </>
      ) : picture === 'stray' ? (
        <>
          <path d="M42 61Q13 72 27 29Q35 25 34 39Q27 53 43 49Q44 28 74 35L87 25L85 5L102 18L115 10L119 32L110 40L95 42L88 70H80L79 55L57 52L53 74H42Z" />
          <circle cx="107" cy="26" r="2" />
          <path d="M5 44h12m-6 8h10" />
        </>
      ) : (
        <>
          <path d="M34 49V25H59V49M44 78V49H112V78M29 56H62M102 47V24H129V49M97 56H134M52 40H106M77 39V29H86V39M47 60v17m70-17v17" />
          <path d="M79 23C60 14 73 3 79 10C85 3 98 14 79 23Z" fill="#bd5337" />
        </>
      )}
    </svg>
  )
}
const tests = [
  ImageTest,
  ImageTest,
  Kick,
  Belts,
  Audit,
  Hiring,
  Docking,
  Lens,
  Dawnhold,
  MillBook,
]
export function Notebook({ run }: Props) {
  const { panel, save } = run.view
  const writing = panel === 'book'
  const c = run.area
  const Test = tests[save.chapter]
  const letters = foundPages(save)
  return (
    <section className="mv-book">
      {writing && save.chapter === 9 ? (
        <div className="mv-leaf mv-left" aria-label="A blank page" />
      ) : (
        <div className="mv-leaf mv-left">
          <span className="mv-label">{c.place} · Field notes</span>
          <h2>{c.title}</h2>
          {c.wrong && (
            <>
              <p className="mv-mistake">
                <s>{c.wrong}</s>
              </p>
              <p>
                {save.flags.includes('other')
                  ? 'His book and mine. He wrote it first.'
                  : 'My hand. My ink. I don’t remember writing this.'}
              </p>
            </>
          )}
          <div className="mv-rule" />
          <h4 className="mv-label">The question</h4>
          <p>{c.task.goal}</p>
          {save.chapter === 1 && (
            <>
              <p>What the tutor wrote</p>
              <p className="mv-script">
                {words.map((w, i) => (
                  <span key={w.word}>
                    {i < number(save, 'words') ? (
                      <>
                        <s>{w.heard}</s> {w.word}
                      </>
                    ) : (
                      w.heard
                    )}{' '}
                  </span>
                ))}
              </p>
            </>
          )}
        </div>
      )}
      <div className="mv-leaf mv-right">
        <button
          className="mv-close"
          aria-label="Close notebook"
          onClick={() => run.close()}
        >
          <X size={19} />
        </button>
        {writing ? (
          <Test run={run} />
        ) : (
          <>
            <div className="mv-label">What holds</div>
            <h3>Findings</h3>
            {save.chapter === 0 && (
              <p>
                When a guess fails I strike it out. When a test holds I put it
                in the lantern.
              </p>
            )}
            {chapters
              .slice(0, save.chapter ? panes(save) + 1 : 0)
              .map((area, i) => {
                const entry = area(save)
                const door = save.doors[i - 1]
                return (
                  <p className="mv-entry" key={entry.site}>
                    <b>
                      {entry.place}
                      {door !== undefined && (door ? ' · open' : ' · shut')}
                    </b>{' '}
                    {entry.finding}
                  </p>
                )
              })}
            {letters.length > 0 && (
              <>
                <div className="mv-rule" />
                <div className="mv-label">Copied by moonlight</div>
                {letters.map((n) => (
                  <p className="mv-entry" key={n}>
                    <b>{pages[n]?.title}</b> “{pages[n]?.line}”
                  </p>
                ))}
              </>
            )}
            <button className="mv-ink" onClick={() => run.open('map')}>
              Follow a lead <ChevronRight size={15} />
            </button>
          </>
        )}
      </div>
    </section>
  )
}
