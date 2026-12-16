'use client'

import type { StoryProps } from '../project-dialog'
import '@/app/glite-objects.css'
import '@/app/glite.css'

import { glitePaper } from '@/lib/site'
import { useRef, useState } from 'react'
import Cafe, { clearCafe } from './cafe'
import {
  ArrowUpRight,
  RotateCcw,
  ChevronDown,
  BookOpen,
  CakeSlice,
} from 'lucide-react'
import { SceneBoundary } from '../scene-boundary'
import { Horizon } from './horizon'
import { Dictionary, QuizPhone } from './exercises'

export default function GliteStory({ reduced, onReady }: StoryProps) {
  const handle = useRef<HTMLButtonElement>(null)
  const [corrected, setCorrected] = useState(false)
  const [word, setWord] = useState('desert')
  const [evening, setEvening] = useState(true)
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
      <section
        className="glite-conversation"
        aria-label="An illustrated language exercise"
      >
        <header className="glite-intro">
          <span className="world-role">Lead full-stack engineer</span>
          <h1 id="project-heading">Glite</h1>
          <p>
            I built speech evaluation and the Image Test for an English tutor
            that shows you what it heard.
          </p>
          <div className="glite-dialogue" aria-live="polite">
            {corrected ? (
              <>“Much better. I was getting sand in my circuits.”</>
            ) : (
              <>
                “I would like a{' '}
                <button onClick={() => lookup('desert')}>desert</button>.”
              </>
            )}
          </div>
          <button className="glite-correction" onClick={swap}>
            {corrected ? (
              <>
                Back to the desert <RotateCcw size={15} />
              </>
            ) : (
              <>
                <CakeSlice size={17} />
                <span>
                  I meant des<em>s</em>ert
                </span>
              </>
            )}
          </button>
        </header>
        <figure
          className="glite-cafe"
          aria-label={
            corrected
              ? 'The sand disappears, the café returns, and the plate holds a strawberry cake. The tutor takes off its sun hat and sunglasses.'
              : 'The entire café is buried in desert dunes. Giant cacti surround the table, a tumbleweed rolls past, and even the sun wears sunglasses. The tutor has put on a safari hat. The lamp is half buried in sand.'
          }
        >
          <Horizon />
          <SceneBoundary
            compact
            still={corrected ? 'glite' : 'dunes'}
            onFailure={onReady}
            onRetry={clearCafe}
          >
            <Cafe
              handle={handle}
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
            onClick={() => lookup(corrected ? 'dessert' : 'desert')}
            aria-label="Open dictionary"
          >
            <BookOpen size={17} />
            <span>{corrected ? 'dessert' : 'desert'}</span>
          </button>
          <button
            ref={handle}
            className="glite-pull"
            onPointerUp={(event) => {
              if (
                event.isPrimary &&
                event.button === 0 &&
                event.currentTarget.hasPointerCapture(event.pointerId)
              )
                setEvening((value) => !value)
            }}
            onClick={(event) => {
              if (event.detail === 0) setEvening((value) => !value)
            }}
            aria-label={evening ? 'Turn café lamp off' : 'Turn café lamp on'}
            aria-pressed={evening}
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </section>

      <div className="glite-notebook">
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
              I scaled the tests and ran PostHog experiments to see which
              changes helped learners go from taking a test to using the app.
            </p>
          </div>
        </section>

        <footer className="glite-outro">
          <p>
            I led three developers and ran the production voice pipeline for the
            AI tutor. I also co-authored our{' '}
            <a href={glitePaper.url}>Glite ARF paper</a> on running coding
            agents in parallel.
          </p>
          <a href="https://glite.ai" target="_blank" rel="noreferrer">
            Visit Glite <ArrowUpRight size={16} />
          </a>
        </footer>
      </div>
    </article>
  )
}
