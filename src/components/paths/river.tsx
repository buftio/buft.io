'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { projects } from '@/lib/projects'
import { useMemory, useOfficeCat } from './memory'
import { Passage, type PlaceId } from './passage'
import { banks } from './banks'
import './river.css'

const places: Record<PlaceId, string> = {
  akts: 'the carpet mill at AKTS',
  glite: 'the Glite café',
  sperasoft: 'the football pitch at Sperasoft',
  kontur: 'the fruit market at Kontur',
  marketdata: 'the MarketData harbor',
  yandex: 'the Yandex hiring desk',
  quantori: 'the Quantori observatory',
  lumiprobe: 'the Lumiprobe chemistry bench',
  epam: 'the kingdom under the EPAM microscope',
}

function Neighbour({
  to,
  downstream = false,
}: {
  to: PlaceId
  downstream?: boolean
}) {
  return (
    <Passage
      to={to}
      anchor={
        to === 'glite' ? '#cafe' : to === 'sperasoft' ? '#pitch' : undefined
      }
      label={'Cross the water to ' + places[to]}
      glint={false}
      className={'river-bank ' + (downstream ? 'river-right' : 'river-left')}
    >
      <span aria-hidden="true" className="river-houses" />
      {downstream && <span aria-hidden="true" className="river-ferry" />}
    </Passage>
  )
}

export const River = memo(function River({
  index,
  reduced,
  prerendered,
}: {
  index: number
  reduced: boolean
  prerendered: boolean
}) {
  const water = useRef<HTMLElement>(null)
  const [poster, showPoster] = useState(
    prerendered || typeof IntersectionObserver === 'undefined',
  )
  const bank = banks.find(({ from }) => from === projects[index].id)!
  const { left, right, from } = bank
  const beacon = useMemory('beacon')
  const saved = useMemory('night-watch')
  const dawn = saved && from === 'quantori'
  const trading = useMemory('trading')
  const oranges = trading && [left, right, from].includes('kontur')
  const office = useOfficeCat()
  const atDesk = office && [left, right, from].includes('yandex')

  useEffect(() => {
    const node = water.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    // Native lazy loading reaches past the bottom of most project pages.
    // Keep the direct link usable without JS. When hopping between worlds,
    // wait for the reader to head down the page before fetching the picture.
    const dialog = node.closest('dialog')
    const preview = () => showPoster(true)
    dialog?.addEventListener('scroll', preview, { once: true })
    let closed = false
    let stop: (() => void) | undefined
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.015) return
        near.disconnect()
        preview()
        // A still from the same camera and the real links are available
        // immediately, even if this optional scene never loads.
        import('./wharf/live')
          .then(({ animate }) => {
            if (!closed)
              stop = animate(
                node,
                { ...bank, beacon, dawn, oranges, atDesk },
                reduced,
              )
          })
          .catch(() => {})
      },
      { root: dialog, threshold: 0.015 },
    )
    near.observe(node)
    return () => {
      closed = true
      dialog?.removeEventListener('scroll', preview)
      near.disconnect()
      stop?.()
    }
  }, [bank, reduced, beacon, dawn, oranges, atDesk])
  return (
    <nav
      className="river"
      ref={water}
      aria-label="Along the water"
      data-hour={from}
      data-dawn={dawn ? '' : undefined}
    >
      {poster && (
        <picture>
          <source
            media="(max-width: 610px)"
            srcSet={'/valley/' + from + '-phone.webp'}
          />
          <img
            src={'/valley/' + from + '.webp'}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            alt=""
            width={1380}
            height={360}
          />
        </picture>
      )}
      <div className="river-scene" aria-hidden="true" />
      <Neighbour to={left} />
      <Neighbour to={right} downstream />
    </nav>
  )
})
