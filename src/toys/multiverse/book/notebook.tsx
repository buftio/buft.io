import { useRef, useEffect, useState } from 'react'
import { Check, ChevronRight, X, Volume2 } from 'lucide-react'
import { Picture } from './cafe/picture'
import './cafe/picture.css'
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
      <div className="mv-picks mv-words">
        {order.map((value) => (
          <button
            key={value}
            type="button"
            disabled={correct}
            data-picked={guess === value}
            data-misheard={bad && tested === value}
            onClick={() => {
              setGuess(value)
              if (round > 0) run.music.tone(370, 0.049, 0.185)
              say(value)
            }}
          >
            {round === 0 && <Volume2 size={16} />}
            {value}
          </button>
        ))}
      </div>
      <div className="mv-drawing" data-answer={tested ? correct : undefined}>
        <Picture word={tested} happy={correct} />
        <p aria-live="polite">
          {!tested
            ? 'Test a word to see what the tutor heard.'
            : correct
              ? pair.right
              : pair.wrong}
        </p>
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
            const match = guess === pair.word
            run.music.tone(match ? 523 : 330, 0.08, 0.31, 0.13)
            run.music.tone(match ? 784 : 247, 0.075, 0.54, 0.29)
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
