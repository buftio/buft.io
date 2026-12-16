'use client'

import type { StoryProps } from '../project-dialog'
import '@/app/marketdata-designer.css'
import '@/app/marketdata-button.css'
import '@/app/marketdata.css'

import WorkshopScene from './scene'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Scan, Pause, SkipForward } from 'lucide-react'
import { SceneBoundary } from '../scene-boundary'
import { Embroidery } from './embroidery'
import { Designer } from './designer'
import { colorsFor, initialDesign } from './design'
import { stops, stopAt, useWorkshop } from './workshop'
import { partyLayout } from './party-layout'
import Collection from './collection'

export default function CarpetFactoryStory({
  reduced,
  onReady,
  onUnavailable,
}: StoryProps) {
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
    <article
      className="market-story"
      style={{ backgroundColor: colorsFor(design)[0] }}
    >
      <header className="market-intro">
        <div>
          <span className="world-role">Staff software engineer</span>
          <h1 id="project-heading">AKTS</h1>
        </div>
        <p>
          I built a carpet factory’s first app from scratch in a month. It
          checked delivery invoices and calculated the cost of each carpet.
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
            <FollowCarpet
              key={workshop.active.id}
              marker={carpetPosition}
              reduced={reduced}
            />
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
            <SceneBoundary compact onFailure={onUnavailable}>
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
            <Embroidery stop="mill" />
            <Embroidery stop="storage" />
            <Embroidery stop="shop" />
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
                Each truck brought a stack of invoices. I automated the checks
                people used to do by hand.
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
                I moved the factory’s cost calculations out of Excel so the team
                could price a carpet without copying figures between sheets.
              </p>
            </div>
            <div id="market-shop" className="market-stop market-stop-shop">
              <span>05</span> In the shop
            </div>
            <div className="market-copy market-copy-owner">
              <p>
                I led backend development and built the frontend that brought
                invoices and costs together.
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

function FollowCarpet({
  marker,
  reduced,
}: {
  marker: RefObject<HTMLSpanElement | null>
  reduced: boolean
}) {
  const [following, setFollowing] = useState(false)
  useEffect(() => {
    const carpet = marker.current
    const dialog = carpet?.closest('dialog')
    if (!following || !carpet || !dialog || reduced) return
    let frame = 0
    const stop = () => setFollowing(false)
    const interrupt = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('.workshop-actions')
      )
        return
      stop()
    }
    const step = () => {
      const box = dialog.getBoundingClientRect()
      const gap =
        carpet.getBoundingClientRect().top - (box.top + box.bottom) / 2 - 40
      if (Math.abs(gap) > 3) dialog.scrollTop += gap * 0.15
      frame = requestAnimationFrame(step)
    }
    dialog.addEventListener('pointerdown', interrupt)
    dialog.addEventListener('keydown', interrupt)
    dialog.addEventListener('wheel', stop, { passive: true })
    step()
    return () => {
      cancelAnimationFrame(frame)
      dialog.removeEventListener('pointerdown', interrupt)
      dialog.removeEventListener('keydown', interrupt)
      dialog.removeEventListener('wheel', stop)
    }
  }, [following, marker, reduced])
  return (
    <button
      aria-label="Follow my carpet"
      aria-pressed={reduced ? undefined : following}
      onClick={() => {
        if (reduced)
          marker.current?.scrollIntoView({
            block: 'center',
            behavior: 'instant',
          })
        else setFollowing(!following)
      }}
    >
      {following ? <Pause size={16} /> : <Scan size={17} />}
      <span>{following ? 'Following' : 'Follow carpet'}</span>
    </button>
  )
}

function storageErrorMessage(failed: boolean) {
  return failed ? (
    <output className="workshop-storage-note">
      Your last changes could not be saved.
    </output>
  ) : null
}
