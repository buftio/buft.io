'use client'

import type { StoryProps } from '../../components/project-dialog'
import '@/worlds/akts/akts-designer.css'
import '@/worlds/akts/akts-button.css'
import '@/worlds/akts/akts.css'
import '@/worlds/akts/loom.css'

import WorkshopScene from './scene'
import { useMemo, useRef, useState } from 'react'
import { useAtMatch } from '../../components/paths/memory'
import { Passage } from '../../components/paths/passage'
import { DeliveryStatus } from './delivery-status'
import { SceneBoundary } from '../../components/scene-boundary'
import { Valley } from './valley'
import { Embroidery } from './embroidery'
import { Designer } from './designer'
import { swatch } from '../../components/paths/weave'
import {
  colorsFor,
  initialDesign,
  type RugDesign,
} from '../../components/marketdata/design'
import { loomSlot } from '../../components/marketdata/loom-motion'
import { useWorkshop } from './workshop'
import { partyLayout } from './party-layout'
import Collection from './collection'

export default function CarpetFactoryStory({
  reduced,
  onReady,
  onUnavailable,
}: StoryProps) {
  const away = useAtMatch()
  const [draft, setDesign] = useState<RugDesign>()
  const carpetPosition = useRef<HTMLSpanElement>(null)
  const route = useRef<HTMLDivElement>(null)
  const yarn = useRef<HTMLAnchorElement>(null)
  const coffee = useRef<HTMLAnchorElement>(null)
  const kids = useRef<HTMLAnchorElement>(null)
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
  const [launched, setLaunched] = useState(false)
  const last = workshop.guests.at(-1)
  const invitation: `#${string}` =
    last && /^[a-z0-9-]+$/i.test(last.id) ? `#cafe/${last.id}` : '#cafe'
  const design =
    draft ??
    last?.design ??
    (workshop.storageError ? swatch() : null) ??
    initialDesign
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
          I built an app to check invoices and price rugs. We shipped the first
          version in a month.
        </p>
      </header>
      {workshop.active && (
        <DeliveryStatus
          active={workshop.active}
          marker={carpetPosition}
          party={party}
          reduced={reduced}
          advance={workshop.advance}
          launched={launched}
        />
      )}
      <div className="market-workshop">
        <div className="market-designer-position">
          <Designer
            design={design}
            onDesign={setDesign}
            onMake={(name) => {
              setLaunched(true)
              workshop.make(design, name)
            }}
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
                yarn={yarn}
                coffee={coffee}
                kids={kids}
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
          <Passage
            pin={yarn}
            to="epam"
            className="mill-yarn"
            carry="yarn"
            label="Visit the tiny weavers under the EPAM microscope"
          />
          <Passage
            pin={coffee}
            to="glite"
            anchor={invitation}
            className="rug-invitation"
            carry="cake"
            label="Follow the cake cart to the Glite café"
          />
          <Passage
            pin={kids}
            to="sperasoft"
            anchor="#pitch"
            className="party-game"
            carry={away ? 'bags' : undefined}
            label={
              away
                ? 'Join the children at the Sperasoft pitch'
                : 'Follow the children to play football at Sperasoft'
            }
          />
          <div className="market-journey" ref={route}>
            <Embroidery stop="mill" />
            <Embroidery stop="storage" />
            <Embroidery stop="shop" />
            <Valley arrival={workshop.lastFinished} />
            <span
              ref={carpetPosition}
              className="market-carpet-position"
              aria-hidden="true"
            />
            <div
              id="market-mill"
              className="market-stop market-stop-mill"
              data-weaving={loomSlot(workshop.queue).rug ? true : undefined}
            >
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
                Each delivery meant checking invoices by hand. I automated that
                step.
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
                The factory used Excel to price carpets. I moved the
                calculations into the app.
              </p>
            </div>
            <div id="market-shop" className="market-stop market-stop-shop">
              <span>05</span> In the shop
            </div>
            <div className="market-copy market-copy-owner">
              <p>
                I led backend development and built the factory team’s screens.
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

function storageErrorMessage(failed: boolean) {
  return failed ? (
    <output className="workshop-storage-note">
      Your last changes could not be saved.
    </output>
  ) : null
}
