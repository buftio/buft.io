'use client'

import { memo, useRef } from 'react'
import { projects } from '@/lib/projects'
import { useVisibleMotion } from '../use-visible-motion'
import { useMemory, useOfficeCat } from './memory'
import { Passage, type PlaceId } from './passage'
import { Textile } from './textile'
import './river.css'

// The work index is chronological. The two riverbanks follow the things
// people make, in the same directions as the paths through the scenes.
const banks: PlaceId[] = [
  'akts',
  'glite',
  'sperasoft',
  'kontur',
  'marketdata',
  'yandex',
  'quantori',
  'lumiprobe',
  'epam',
]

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

function Dispatch() {
  return useOfficeCat() ? (
    <g>
      <rect x="-15" y="-12" width="30" height="22" rx="2" fill="#ffe1a3" />
      <path
        d="M-15 -11L0 -1L15 -11"
        fill="none"
        stroke="#b47054"
        strokeWidth="1.5"
      />
      <g fill="#bc3a35">
        <ellipse cy="1" rx="3.2" ry="2.2" />
        <circle cy="-3" r="1.4" />
        <circle cx="-3.7" cy="-1.9" r="1.3" />
        <circle cx="3.7" cy="-1.9" r="1.3" />
      </g>
    </g>
  ) : (
    <use href="/river.svg#cat" transform="translate(0 1) scale(.7)" />
  )
}

function Parcel({ from }: { from: PlaceId }) {
  switch (from) {
    case 'akts':
      return <Textile />
    case 'glite':
      return (
        <use href="/river.svg#ball" transform="translate(0 -1) scale(1.16)" />
      )
    case 'sperasoft':
      return (
        <>
          <use href="/river.svg#box" transform="translate(0 2) scale(.67)" />
          <use href="/river.svg#ball" y="-6" />
        </>
      )
    case 'kontur':
      return (
        <>
          <use href="/river.svg#tomato" x="-7" y="-1" />
          <use href="/river.svg#tomato" x="8" y="-5" />
          <use href="/river.svg#box" transform="translate(0 4) scale(.6)" />
        </>
      )
    case 'marketdata':
      return <Dispatch />
    case 'yandex':
      return (
        <use href="/river.svg#pig" transform="translate(0 -1) scale(.64)" />
      )
    case 'quantori':
      return (
        <>
          <use href="/river.svg#vial" transform="translate(0 -19) scale(.87)" />
          <use
            href="/river.svg#moth"
            className="ferry-moth"
            transform="translate(0 -24) scale(.52)"
          />
        </>
      )
    case 'lumiprobe':
      return (
        <use
          href="/river.svg#apprentice"
          transform="translate(0 0) scale(.65)"
        />
      )
    case 'epam':
      return (
        <use
          href="/river.svg#spool"
          transform="translate(0 -2) rotate(19) scale(1.26)"
        />
      )
  }
}

function Ferry({ from }: { from: PlaceId }) {
  return (
    <svg className="river-ferry" viewBox="0 0 118 82" aria-hidden="true">
      <g fill="none" strokeLinecap="round">
        <path
          d="M5 67H81m-34 5h51M64 77h21"
          stroke="#fbc187"
          strokeWidth="1.25"
          opacity=".6"
        />
        <path
          d="M2 62l37 2m-18-6 13-1m-18 14 14-1"
          stroke="#ffead5"
          strokeWidth="1.65"
        />
      </g>
      <g className="river-rocking">
        <path d="M29 46V21h34v26z" fill="#f3ad61" />
        <path d="M32 25h27v13H32z" fill="#fff9ba" />
        <path
          d="M47 24v16m-22-20h41m-28 0V8"
          fill="none"
          stroke="#292039"
          strokeWidth="5"
        />
        <path d="M34 8h8" stroke="#ef5e34" strokeWidth="5" />
        <path d="M71 47V14" stroke="#51283e" strokeWidth="3" />
        <path d="M71 13L53 9l4 5-8 4 22 4z" fill="#ea5447" />
        <use href="/river.svg#spark" x="53" y="31" />
        <g transform="translate(87 34)">
          <Parcel from={from} />
        </g>
        <path
          d="M13 43l69-1 29-6-6 15-11 12H28z"
          fill="#2d2139"
          stroke="#291936"
          strokeWidth="3"
        />
        <path d="M13 43l69-1 29-6-5 12-16 6-66 3z" fill="#d3443c" />
        <path
          d="M15 43l67-1 29-6"
          fill="none"
          stroke="#ffcd7a"
          strokeWidth="4"
        />
        <circle
          cx="37"
          cy="48"
          r="6"
          stroke="#eca174"
          fill="#3a203b"
          strokeWidth="3"
        />
        <circle
          cx="61"
          cy="48"
          r="6"
          stroke="#eca174"
          fill="#3a203b"
          strokeWidth="3"
        />
        <use href="/river.svg#spark" x="108" y="37" />
      </g>
    </svg>
  )
}

function Beam() {
  return <path className="river-ray" d="M0 -2L270 -62V11L0 2Z" fill="#fff6b5" />
}

function Neighbour({ to, downstream }: { to: PlaceId; downstream?: PlaceId }) {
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
      <svg viewBox="0 0 240 170" aria-hidden="true" className="river-houses">
        <g className="river-image">
          <use href="/river.svg#woods" />
          <use href="/river.svg#bank" />
          <use
            href="/river.svg#bulbs"
            opacity=".45"
            transform="translate(-7 -40) scale(1.065 .98)"
          />
          <use href={'/river.svg#' + to} />
          {to === 'marketdata' && (
            <g transform="translate(120 36)">
              <Beam />
            </g>
          )}
          {to === 'sperasoft' && (
            <use
              href="/river.svg#ball"
              transform="translate(148 124) scale(.82)"
            />
          )}
          {to === 'akts' && (
            <g transform="translate(117 131) scale(1.43 .92)">
              <Textile />
            </g>
          )}
        </g>
        <g
          className="river-reflection"
          transform="translate(0 178) scale(1 -.22)"
        >
          <use href={'/river.svg#' + to} />
        </g>
      </svg>
      {downstream && <Ferry from={downstream} />}
    </Passage>
  )
}

export const River = memo(function River({
  index,
  reduced,
}: {
  index: number
  reduced: boolean
}) {
  const water = useRef<HTMLElement>(null)
  useVisibleMotion(water, !reduced)
  const beacon = useMemory('beacon')
  const saved = useMemory('night-watch')
  const i = banks.findIndex((id) => id === projects[index].id)
  const time = banks[i]
  return (
    <nav
      ref={water}
      className="river"
      aria-label="Along the water"
      data-hour={time}
      data-dawn={saved && time === 'quantori' ? '' : undefined}
    >
      <svg
        aria-hidden="true"
        className="river-hills"
        viewBox="0 0 800 136"
        preserveAspectRatio="none"
      >
        <path
          d="M0 17l73 12 42 21 49-36 53 39 25-9 36 15 22-8 43 18 40-25 89 42 50-71 39 35 17-11 22 16 36-29 38 19L800 0v136H0Z"
          fill="#754260"
          opacity=".58"
        />
        <path
          d="M0 50l47-8 71 31 91-8 42-16 56 35 29-3 55 30 98-50 80 13 51-25 40 12 81-34 59 13v100H0Z"
          fill="#462f50"
          opacity=".7"
        />
        <path
          d="M0 70l122 14 67-20 25 18 56 11 26-4 55 24 46-7 30 4 52-20 53 4 65-15 27 7 27-17 80 14 69-14v72H0Z"
          fill="#2e2645"
        />
        <path
          d="M0 85l150 16 138 4 50 12 43 5 92 1 54-10 59 1 84-22 63 2 67-9v52H0Z"
          fill="#211f3c"
        />
        <path
          d="M288 117h35m-29-4h15m11 8h17m12 3h24m65 2h19m15-5h43m10-5h14m9 7h13"
          stroke="#ffaf58"
          strokeWidth="3"
          strokeDasharray="2 3 4 4"
        />
      </svg>
      <div className="river-water" aria-hidden="true" />
      <svg className="river-port" aria-hidden="true" viewBox="0 0 176 60">
        <path
          d="M0 60v-6h11v-6h8v5h8v-6h7v-6h9v6h4v-5h10v4h5v-8h7v-5h2v-4h2v10h3v4h4v-6h8v13h5v-8h10v4h5v-6h5v-2h3v9h5v-5h4v8h7v3h6v-5h6v-5h5v4h9v4h6v-4h11v13Z"
          fill="#211f3c"
        />
        <path
          d="M13 54h51m-27-5h13m13-7h4m4 4h35m-6-4h4m-32 10h7m5 2h33m17-3h10m9 4h17"
          stroke="#ffc176"
          strokeWidth="1.6"
          strokeDasharray="1 2 1 3 2 4"
          opacity=".8"
        />
        {time !== 'kontur' && time !== 'yandex' && (
          <g transform="translate(13 17)">
            <path d="M0 42l5-5 4-1L11 9h5l2 27 3 2 5 4z" fill="#c58576" />
            <path d="M9 17l8 2m-9 8 10 2" stroke="#7f3345" strokeWidth="5" />
            <path
              d="M8 10l10 0m-8-1V5h7v5"
              stroke="#302343"
              strokeWidth="2"
              fill="#ffdd99"
            />
            <path d="M7 5l6-5 6 5Z" fill="#5a3545" />
            <g
              transform="translate(13 8) scale(.42)"
              opacity={beacon ? 1 : 0.55}
            >
              <Beam />
              <use href="/river.svg#spark" />
            </g>
          </g>
        )}
        {time !== 'lumiprobe' && time !== 'yandex' && (
          <g transform="translate(114 18)">
            <path d="M0 41v-18c0-25 39-25 39 0v18Z" fill="#273662" />
            <path
              d="M0 23c0-14 13-20 21-18Q6 10 7 23ZM20 5q17 1 19 16L28 22Q27 8 20 5Z"
              fill="#45708d"
            />
            <path d="M-1 23h41m-20-9L43 1" stroke="#18203e" strokeWidth="6" />
            <path d="M-1 24h41m0-26 5 8" stroke="#ffc880" strokeWidth="2" />
            <path
              d="M2 32h35"
              stroke="#ffd48c"
              strokeWidth="7"
              strokeDasharray="3 2"
            />
            <use
              href="/river.svg#spark"
              transform="translate(8 33) scale(.45)"
            />
          </g>
        )}
        <path d="M0 57l18-3 16 2 8-3 54 5 44-3 11 1 25-2v6H0Z" fill="#19182c" />
      </svg>
      <div className="river-quay">
        <Neighbour to={banks[(i + banks.length - 1) % banks.length]} />
        <Neighbour to={banks[(i + 1) % banks.length]} downstream={time} />
      </div>
    </nav>
  )
})
