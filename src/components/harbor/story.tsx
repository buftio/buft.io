'use client'

import type { StoryProps } from '../project-dialog'
import '@/app/harbor.css'

import Port from './port'
import { Building2, Package, RadioTower, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { FullscreenButton, useFullscreen } from '../fullscreen'
import { SceneBoundary } from '../scene-boundary'

const steps = [
  [
    'Audit',
    'I audited a marketplace analytics product to find where the engineering team needed to focus.',
  ],
  [
    'Roadmap',
    'I turned the audit into an engineering roadmap and introduced shared development workflows.',
  ],
  [
    'Monitoring',
    'I set up monitoring and logging so the team could see how the product was running.',
  ],
]
const icons = [Package, Building2, RadioTower]

export default function HarborStory({ reduced, onReady }: StoryProps) {
  const [step, select] = useState(0)
  const [hover, point] = useState<number | null>(null)
  const [turned, setTurned] = useState(false)
  const [reset, restart] = useState(0)
  const stage = useRef<HTMLElement>(null)
  const [full, toggle] = useFullscreen(stage)
  return (
    <article className="harbor">
      <section
        ref={stage}
        className="harbor-stage"
        aria-label="Interactive night harbor"
        data-full={full || undefined}
        data-aim={hover !== null || undefined}
      >
        <figure>
          <SceneBoundary compact still="marketdata" onFailure={onReady}>
            <Port
              step={step}
              onSelect={select}
              onHover={point}
              onTurn={setTurned}
              full={full}
              onReady={onReady}
              reset={reset}
              reduced={reduced}
            />
          </SceneBoundary>
        </figure>
        {!turned && !reset && !full && (
          <svg
            className="port-orbit"
            aria-hidden
            viewBox="0 0 112 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.6"
          >
            <path d="M6 5C20 21 92 21 106 5M7 13 6 5l8 1m84 0 8-1-1 8" />
          </svg>
        )}
        <div className="port-controls">
          <button
            aria-label="Reset scene view"
            hidden={!turned}
            onClick={(event) => {
              setTurned(false)
              restart(reset + 1)
              if (!event.detail)
                stage.current
                  ?.querySelector('canvas')
                  ?.focus({ preventScroll: true })
            }}
          >
            <RotateCcw size={16} />
          </button>
          <FullscreenButton full={full} onClick={toggle} />
        </div>
        <div className="harbor-notes">
          <header className={full ? 'sr-only' : undefined}>
            <span className="world-role">Technical lead &amp; consultant</span>
            <h1 id="project-heading">MarketData</h1>
          </header>
          <p aria-live="polite" className={full ? 'sr-only' : undefined}>
            {steps[step][1]}
          </p>
          <fieldset aria-label="Project stages">
            {steps.map(([label], i) => {
              const Icon = icons[i]
              return (
                <button
                  key={label}
                  aria-pressed={i === step}
                  data-hover={hover === i || undefined}
                  onClick={() => select(i)}
                >
                  <Icon size={16} aria-hidden />
                  {label}
                </button>
              )
            })}
          </fieldset>
        </div>
      </section>
    </article>
  )
}
