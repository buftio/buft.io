'use client'

import '@/app/harbor.css'

import Port from './port'
import { RotateCcw } from 'lucide-react'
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

export default function HarborStory({
  reduced,
  onReady,
}: {
  reduced: boolean
  onReady: () => void
}) {
  const [step, select] = useState(0)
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
      >
        <figure>
          <SceneBoundary compact onFailure={onReady}>
            <Port
              step={step}
              full={full}
              onReady={onReady}
              reset={reset}
              reduced={reduced}
            />
          </SceneBoundary>
        </figure>
        <div className="port-controls">
          <span className="port-drag">Drag to orbit</span>
          <button
            aria-label="Reset scene view"
            onClick={() => restart(reset + 1)}
          >
            <RotateCcw size={16} />
          </button>
          <FullscreenButton full={full} onClick={toggle} />
        </div>
      </section>
      <div className="harbor-notes">
        <header>
          <span className="world-role">Technical lead &amp; consultant</span>
          <h1 id="project-heading">MarketData</h1>
        </header>
        <p aria-live="polite">{steps[step][1]}</p>
        <fieldset aria-label="Project stages">
          {steps.map(([label], i) => (
            <button
              key={label}
              aria-pressed={i === step}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </fieldset>
      </div>
    </article>
  )
}
