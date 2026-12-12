'use client'

import '@/app/harbor.css'

import dynamic from 'next/dynamic'
import { RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { FullscreenButton, PlayCover, useFullscreen } from '../fullscreen'
import { SceneBoundary } from '../scene-boundary'

const Port = dynamic(() => import('./port'), { ssr: false })
const steps = [
  [
    'Audit',
    'I audited the marketplace analytics product to find where the engineering team needed to focus.',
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
      <header>
        <span>Technical lead &amp; consultant</span>
        <h2 id="project-heading">Audit to roadmap</h2>
      </header>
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
              onReady={onReady}
              reset={reset}
              reduced={reduced}
            />
          </SceneBoundary>
        </figure>
        <div className="port-controls">
          <button
            aria-label="Reset scene view"
            onClick={() => restart(reset + 1)}
          >
            <RotateCcw size={16} />
          </button>
          <FullscreenButton full={full} onClick={toggle} />
        </div>
        <span className="port-drag">Drag to orbit</span>
        <PlayCover full={full} onClick={toggle} label="Explore the harbor" />
      </section>
      <div className="harbor-notes">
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
        <p aria-live="polite">{steps[step][1]}</p>
      </div>
    </article>
  )
}
