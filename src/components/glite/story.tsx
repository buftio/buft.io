'use client'

import type { StoryProps } from '../project-dialog'
import '@/app/glite-objects.css'
import '@/app/glite-order.css'
import '@/app/glite.css'

import { glitePaper } from '@/lib/site'
import Image from 'next/image'
import {
  useCallback,
  useEffect,
  useSyncExternalStore,
  useRef,
  useState,
} from 'react'
import Cafe, { clearCafe } from './cafe'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { Order, useVoice } from './order'
import { SceneBoundary } from '../scene-boundary'
import { Passage } from '../paths/passage'
import { remember, useAtMatch } from '../paths/memory'
import { Horizon } from './horizon'
import { Dictionary, type OpenDictionary } from './dictionary'
import { QuizPhone } from './exercises'

function followHash(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const invitation = () => {
  const hash = window.location.hash
  return hash === '#cafe' || hash.startsWith('#cafe/') ? hash : ''
}

export default function GliteStory({ reduced, onReady }: StoryProps) {
  const away = useAtMatch()
  const childrenLink = useRef<HTMLAnchorElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const invited = useSyncExternalStore(followHash, invitation, () => '')
  const [order, setOrder] = useState<boolean | null>(null)
  const corrected = order ?? Boolean(invited)
  const book = useRef<OpenDictionary>(null)
  const [evening, setEvening] = useState(true)
  const [stage, setStage] = useState<'loading' | 'print' | 'live'>('loading')
  useEffect(() => {
    if (stage !== 'loading') return
    const timer = window.setTimeout(
      () => setStage((current) => (current === 'loading' ? 'print' : current)),
      480,
    )
    return () => clearTimeout(timer)
  }, [stage])
  const reveal = useCallback(() => {
    setStage('live')
    onReady()
  }, [onReady])
  const { stop, pronounce } = useVoice()
  const current = corrected ? 'dessert' : 'desert'
  const swap = () => {
    if (!corrected) remember('dessert')
    setOrder(!corrected)
    stop()
  }
  const lookup = (value: string) => book.current?.(value)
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
            I built the Image Test to show what our AI tutor heard.{' '}
            <strong className="glite-prompt">
              {corrected ? 'Cake for two.' : 'Can you order cake?'}
            </strong>
          </p>
          <Order
            current={current}
            lookup={lookup}
            onOrder={swap}
            pronounce={pronounce}
          />
        </header>
        <figure
          className="glite-cafe"
          aria-label={
            corrected
              ? 'The sand disappears, the café returns, and the plate holds a strawberry cake. The tutor takes off its sun hat and sunglasses.'
              : 'The entire café is buried in desert dunes. Giant cacti surround the table, a tumbleweed rolls past, and even the sun wears sunglasses. The tutor has put on a safari hat. The lamp is half buried in sand.'
          }
        >
          <span className="glite-twilight" aria-hidden />
          <Horizon />
          <SceneBoundary
            compact
            still={corrected ? 'glite' : 'dunes'}
            onFailure={reveal}
            onRetry={clearCafe}
          >
            <Cafe
              childrenLink={childrenLink}
              carpet={invited.slice(6)}
              handle={handle}
              corrected={corrected}
              evening={evening}
              paused={reduced}
              onReady={reveal}
              onSwap={swap}
              onLamp={() => setEvening((value) => !value)}
            />
          </SceneBoundary>
          <Passage
            pin={childrenLink}
            to="sperasoft"
            className="cafe-kickabout"
            anchor="#pitch"
            label={
              away
                ? 'Join the children at the Sperasoft pitch'
                : "Follow the children's ball to the Sperasoft pitch"
            }
          />
          {stage === 'print' && (
            <span className="scene-still" aria-hidden>
              <Image
                fill
                unoptimized
                alt=""
                loading="eager"
                src={corrected ? '/stills/glite.webp' : '/stills/dunes.webp'}
              />
            </span>
          )}
        </figure>
        <div className="glite-scene-controls">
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
        <div className="glite-words">
          <div className="glite-prose">
            <p>
              In Glite you could save a word from a lesson. It would turn up in
              your practice feed, ready to try in your next conversation.
            </p>
          </div>
          <Dictionary
            key={current}
            ref={book}
            initialWord={current}
            reduced={reduced}
            pronounce={pronounce}
          />
        </div>

        <section className="glite-practice" aria-label="Idiom practice">
          <QuizPhone onLookup={lookup} />
          <div className="glite-prose practice-copy">
            <p className="glite-test-scale">
              <strong>Hundreds of thousands</strong>
              <span>of people took an English test with us each month</span>
            </p>
            <p>
              I scaled those tests and ran experiments in PostHog to see what
              brought people back for a first lesson.
            </p>
          </div>
        </section>

        <footer className="glite-outro">
          <p>
            I led three developers, ran the tutor’s voice pipeline and built
            pronunciation feedback. I also co-authored the{' '}
            <a href={glitePaper.url}>Glite ARF paper</a>. We used parallel
            coding agents to study which words learners find hard. Our system
            placed first in the closed track for Spanish, German and Mandarin at
            BEA 2026.
          </p>
          <a href="https://glite.ai" target="_blank" rel="noreferrer">
            Visit Glite <ArrowUpRight size={16} />
          </a>
        </footer>
      </div>
    </article>
  )
}
