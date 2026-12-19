'use client'

import type { StoryProps } from '../../components/project-dialog'
import '@/worlds/marketdata/marketdata.css'

import Port from './port'
import { Building2, Package, RadioTower, RotateCcw } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { FullscreenButton, useFullscreen } from '../../components/fullscreen'
import { SceneBoundary } from '../../components/scene-boundary'
import { Passage } from '../../components/paths/passage'
import { remember, useOfficeCat } from '../../components/paths/memory'
import { launchBoat } from '../../components/three/skiff'

const steps = [
  [
    'Audit',
    'I audited the service sellers used to track their shops. The freighter is waiting for a signal.',
  ],
  [
    'Roadmap',
    'I helped the team decide what to fix first and how to roll out each change.',
  ],
  [
    'Monitoring',
    'I set up monitoring so the team could spot trouble, and shared logs so they could trace it.',
  ],
]
const icons = [Package, Building2, RadioTower]

export default function HarborStory({ reduced, onReady }: StoryProps) {
  const [{ step, visit }, setView] = useState({ step: 0, visit: 0 })
  const [turned, setTurned] = useState(false)
  const mail = useOfficeCat()
  const lab = useRef<HTMLAnchorElement>(null)
  const office = useRef<HTMLAnchorElement>(null)
  const select = useCallback((step: number) => {
    if (step !== 0) {
      remember('beacon')
      launchBoat()
    }
    setTurned(false)
    setView((prev) => ({ step, visit: prev.visit + 1 }))
  }, [])
  const [hover, point] = useState<number | null>(null)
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
              office={office}
              mail={mail}
              lab={!full && !turned && step === 0 ? lab : undefined}
              step={step}
              visit={visit}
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
        <Passage
          to="yandex"
          pin={office}
          className="port-office"
          carry={mail ? 'mail' : 'cat'}
          label={
            mail
              ? 'Take the paw-stamped letter to the Yandex hiring desk'
              : 'Follow the ginger cat to the Yandex dispatch desk'
          }
        />
        {!turned && !full && step === 0 && (
          <Passage
            pin={lab}
            to="quantori"
            className="port-dome"
            carry="telescope"
            label="Cross the bay to the Quantori observatory"
          />
        )}
        {!turned && !reset && !full && step === 0 && (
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
