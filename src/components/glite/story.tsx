'use client'

import '@/app/glite-objects.css'
import '@/app/glite.css'

import { glitePaper } from '@/lib/site'
import { useRef, useState } from 'react'
import Cafe, { clearCafe } from './cafe'
import { ArrowUpRight, RotateCcw, LampDesk } from 'lucide-react'
import { SceneBoundary } from '../scene-boundary'
import { Horizon } from './horizon'
import { Dictionary, QuizPhone } from './exercises'

export default function GliteStory({
  reduced,
  onReady,
}: {
  reduced: boolean
  onReady: () => void
}) {
  const [corrected, setCorrected] = useState(false)
  const [word, setWord] = useState('desert')
  const [evening, setEvening] = useState(true)
  const cafe = useRef<HTMLElement>(null)
  const swap = () => {
    setCorrected((value) => !value)
    setWord(corrected ? 'desert' : 'dessert')
  }
  const lookup = (value: string) => {
    setWord(value)
    const book = document.getElementById('glite-dictionary')
    book?.focus({ preventScroll: true })
    book?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'center',
    })
  }
  return (
    <article
      className={`glite-story${corrected ? '' : ' is-desert'}${evening ? ' is-lit' : ''}`}
    >
      <header className="glite-intro">
        <div>
          <h1 id="project-heading">Glite</h1>
          <span>Lead full-stack engineer</span>
        </div>
        <p>
          I built speech evaluation and the Image Test for Glite’s AI English
          tutor. Describe a picture and the tutor shows you what it heard.
        </p>
      </header>

      <section
        className="glite-conversation"
        aria-label="An illustrated language exercise"
      >
        <div className="glite-prose conversation-copy">
          <div className="glite-transcript">
            <p className="tutor-line">
              <span>Tutor</span>What would you like after dinner?
            </p>
            <p className="learner-line">
              <span>You</span>
              {corrected ? (
                <>
                  I would like a{' '}
                  <button onClick={() => lookup('dessert')}>dessert</button>.
                </>
              ) : (
                <>
                  I would like a{' '}
                  <button onClick={() => lookup('desert')}>desert</button>.
                </>
              )}
            </p>
            <p className="tutor-line tutor-reply" aria-live="polite">
              <span>Tutor</span>
              {corrected
                ? 'Much better. I was getting sand in my circuits.'
                : 'Good news, no rain. Bad news, no cake.'}
            </p>
          </div>
          <button
            className="glite-correction"
            onClick={() => {
              swap()
              if (matchMedia('(max-width: 700px), (max-height: 500px)').matches)
                cafe.current?.scrollIntoView({
                  behavior: reduced ? 'instant' : 'smooth',
                  block: 'nearest',
                })
            }}
          >
            {corrected ? (
              <>
                <RotateCcw size={15} /> Try the first sentence
              </>
            ) : (
              <>
                I meant dessert <ArrowUpRight size={16} />
              </>
            )}
          </button>
        </div>
        <figure
          ref={cafe}
          className="glite-cafe"
          aria-label={
            corrected
              ? 'The sand disappears, the café returns, and the plate holds a strawberry cake. The tutor takes off its sun hat and sunglasses.'
              : 'The entire café is buried in desert dunes. Giant cacti surround the table, a tumbleweed rolls past, and even the sun wears sunglasses. The tutor has put on a safari hat. The lamp is half buried in sand.'
          }
        >
          <Horizon />
          <SceneBoundary compact onFailure={onReady} onRetry={clearCafe}>
            <Cafe
              corrected={corrected}
              evening={evening}
              paused={reduced}
              onReady={onReady}
              onSwap={swap}
              onLamp={() => setEvening((value) => !value)}
            />
          </SceneBoundary>
        </figure>
        <div className="glite-scene-controls">
          <button
            onClick={() => setEvening((value) => !value)}
            aria-label={evening ? 'Turn café lamp off' : 'Turn café lamp on'}
            aria-pressed={evening}
          >
            <LampDesk size={17} />
          </button>
        </div>
      </section>

      <section className="glite-words" aria-label="Dictionary">
        <div className="glite-prose">
          <p>
            Learners could save a word, practice it in their feed, then use it
            in conversation.
          </p>
        </div>
        <Dictionary word={word} onWord={setWord} />
      </section>

      <section className="glite-practice" aria-label="Idiom practice">
        <QuizPhone onLookup={lookup} />
        <div className="glite-prose practice-copy">
          <p className="glite-test-scale">
            <strong>Hundreds of thousands</strong>
            <span>of people took our acquisition tests each month</span>
          </p>
          <p>
            I scaled the tests and ran PostHog experiments to see which changes
            helped learners go from taking a test to using the app.
          </p>
        </div>
      </section>

      <footer className="glite-outro">
        <p>
          I led three developers and ran the production voice pipeline for the
          AI tutor. I also co-authored our{' '}
          <a href={glitePaper.url}>Glite ARF paper</a> on running coding agents
          in parallel.
        </p>
        <a href="https://glite.ai" target="_blank" rel="noreferrer">
          Visit Glite <ArrowUpRight size={16} />
        </a>
      </footer>
    </article>
  )
}
