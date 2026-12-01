'use client'

import dynamic from 'next/dynamic'
import { useMemo, useRef, useState } from 'react'
import { ArrowDown, SkipForward } from 'lucide-react'
import { SceneBoundary } from '../scene-boundary'
import { Designer } from './designer'
import { initialDesign } from './design'
import { stops, stopAt, useWorkshop } from './workshop'
import { partyLayout } from './party-layout'
import Collection from './collection'

const WorkshopScene = dynamic(() => import('./scene'), { ssr: false })
const phone = '(max-width: 700px), (max-height: 500px)'

export default function CarpetFactoryStory({
  reduced,
  onReady,
}: {
  reduced: boolean
  onReady: () => void
}) {
  const [design, setDesign] = useState(initialDesign)
  const carpetPosition = useRef<HTMLSpanElement>(null)
  const route = useRef<HTMLDivElement>(null)
  const party = useRef<HTMLElement>(null)
  const controls = useRef(new Map<string, HTMLButtonElement>())
  const workshop = useWorkshop(reduced)
  const wide = useMemo(
    () => partyLayout(workshop.guests, false),
    [workshop.guests],
  )
  const narrow = useMemo(
    () => partyLayout(workshop.guests, true),
    [workshop.guests],
  )
  const stop = stops[stopAt(workshop.progress)] ?? stops[0]
  const shown = workshop.active?.design ?? design
  return (
    <article className="market-story">
      <header className="market-intro">
        <h2 id="project-heading">AKTS</h2>
        <p>
          Staff software engineer. I built the backend and frontend from scratch
          for AKTS, a carpet factory—shipping the first app in one month to
          automate manual invoice checks and replace Excel cost sheets.
        </p>
      </header>
      {workshop.active && (
        <div className="workshop-status">
          <div className="workshop-status-text" aria-live="polite">
            <i className="is-working" />
            <span>
              <strong>{workshop.active.name}</strong> · {stop.name}
            </span>
          </div>
          <div className="workshop-actions">
            <button
              onClick={() => {
                const marker = carpetPosition.current
                if (!marker) return
                if (!reduced && matchMedia(phone).matches) follow(marker)
                else
                  marker.scrollIntoView({
                    block: 'center',
                    behavior: reduced ? 'instant' : 'smooth',
                  })
              }}
              aria-label="Follow my carpet"
            >
              <ArrowDown size={16} />
              <span>Follow carpet</span>
            </button>
            {reduced && (
              <button onClick={workshop.advance}>
                <SkipForward size={16} /> Next stop
              </button>
            )}
          </div>
        </div>
      )}
      <div className="market-workshop">
        <div className="market-designer-position">
          <Designer
            design={design}
            onDesign={setDesign}
            onMake={(name) => workshop.make(design, name)}
            ready={workshop.ready && !workshop.coolingDown}
            reduced={reduced}
          />
        </div>
        <div className="market-environment">
          <figure
            className="market-canvas"
            aria-label="A clay carpet factory, delivery truck, warehouse, shop, and customers flying home to a carpet party"
          >
            <SceneBoundary compact onFailure={onReady}>
              <WorkshopScene
                design={shown}
                queue={workshop.queue}
                guests={workshop.guests}
                wide={wide}
                narrow={narrow}
                clock={workshop.clock}
                marker={carpetPosition}
                route={route}
                party={party}
                controls={controls}
                reduced={reduced}
                onFly={workshop.fly}
                onReady={onReady}
              />
            </SceneBoundary>
          </figure>
          <div className="market-journey" ref={route}>
            <span
              ref={carpetPosition}
              className="market-carpet-position"
              aria-hidden="true"
            />
            <div id="market-mill" className="market-stop market-stop-mill">
              <span>01</span> The mill
            </div>
            <div
              id="market-freight"
              className="market-stop market-stop-freight"
            >
              <span>02</span> On the road
            </div>
            <div className="market-copy market-copy-invoices">
              <p>
                Factory invoices used to be checked by hand. I automated those
                checks so each delivery no longer needed someone to go through
                the paperwork.
              </p>
            </div>
            <div
              id="market-storage"
              className="market-stop market-stop-storage"
            >
              <span>03</span> Into storage
            </div>
            <div id="market-flight" className="market-stop market-stop-flight">
              <span>04</span> A flying delivery
            </div>
            <div className="market-copy market-copy-costs">
              <p>
                Cost planning lived in Excel. I built tools that did the same
                calculations automatically, without the repeated copying,
                checking, and recalculating.
              </p>
            </div>
            <div id="market-shop" className="market-stop market-stop-shop">
              <span>05</span> In the shop
            </div>
            <div className="market-copy market-copy-owner">
              <p>
                I led backend development and launched the first application in
                one month, connecting the factory&apos;s daily operations from
                an invoice arriving to understanding what a carpet cost.
              </p>
            </div>
          </div>
          <section
            className="market-party"
            aria-label="Carpet party"
            ref={party}
          >
            <p className="sr-only" aria-live="polite">
              {workshop.lastFinished
                ? `${workshop.lastFinished} joined the party.`
                : ''}
            </p>
            {storageErrorMessage(workshop.storageError)}
            <Collection
              carpets={workshop.guests}
              pending={workshop.queue.map((run) => run.id)}
              wide={wide}
              narrow={narrow}
              controls={controls}
              onFly={workshop.fly}
            />
          </section>
        </div>
      </div>
    </article>
  )
}

function follow(marker: HTMLElement) {
  const dialog = marker.closest('dialog')
  if (!dialog) return
  const end = performance.now() + 2500
  let frame = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    dialog.removeEventListener('touchstart', stop)
    dialog.removeEventListener('wheel', stop)
  }
  const step = () => {
    const box = dialog.getBoundingClientRect()
    const gap =
      marker.getBoundingClientRect().top - (box.top + box.bottom) / 2 - 40
    dialog.scrollTop += gap * 0.15
    if (performance.now() < end) frame = requestAnimationFrame(step)
    else stop()
  }
  dialog.addEventListener('touchstart', stop, { passive: true })
  dialog.addEventListener('wheel', stop, { passive: true })
  step()
}

function storageErrorMessage(failed: boolean) {
  return failed ? (
    <output className="workshop-storage-note">
      Your last changes could not be saved.
    </output>
  ) : null
}
