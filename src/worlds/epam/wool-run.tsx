import { memo, useId, useRef } from 'react'
import { Moth } from '../../components/lumiprobe/pendant'
import { useMemory } from '../../components/paths/memory'
import { Passage } from '../../components/paths/passage'
import { useVisibleMotion } from '../../components/use-visible-motion'
import { Mill } from './mill'
import { YarnCart } from './yarn-cart'

function Curl() {
  const id = useId()
  return (
    <svg
      className="e-curl"
      viewBox="-500 -500 1000 1000"
      fill="none"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <defs>
        <path
          id={id}
          className="e-curl-wide"
          d="M154 463 C189 454 178 522 221 534 C262 546 296 521 277 505 C255 486 232 521 265 528 C314 538 313 481 350 470"
        />
        <path
          id={id + '-low'}
          className="e-curl-low"
          d="M-347 343 C-327 362 -345 390 -368 385 C-389 380 -384 344 -359 350 C-325 359 -361 451 -286 478 C-194 512 -171 592 -101 589 C-48 587 -54 533 -89 545 C-128 558 -87 618 -27 616 Q10 616 50 600"
        />
        <path
          id={id + '-short'}
          className="e-curl-short"
          d="M-347 343 C-327 362 -345 390 -368 385 C-389 380 -384 344 -359 350 C-325 361 -350 412 -267 462 C-202 502 -124 519 -64 533 C-18 544 2 585 -29 589 C-52 594 -57 564 -37 563 C-9 563 -21 629 50 600"
        />
      </defs>
      {[id, id + '-low', id + '-short'].map((key) => (
        <g key={key}>
          <use
            href={'#' + key}
            stroke="#150b24"
            strokeOpacity=".55"
            strokeWidth="14"
            y="5"
          />
          <use href={'#' + key} stroke="#80104c" strokeWidth="10" />
          <use href={'#' + key} stroke="#ff349c" strokeWidth="7" />
          <use href={'#' + key} stroke="#ffb6cb" strokeWidth="2.2" y="-1.75" />
          <use
            href={'#' + key}
            className="e-fibres"
            stroke="#ffdfb8"
            strokeWidth="2.4"
            strokeDasharray="1 15"
            y="-1.5"
          />
        </g>
      ))}
    </svg>
  )
}

export const WoolRun = memo(function WoolRun({
  reduced,
}: {
  reduced: boolean
}) {
  const perch = useRef<HTMLDivElement>(null)
  const bottle = useMemory('bottle')
  useVisibleMotion(perch, !reduced)
  return (
    <div ref={perch} className="e-weavers" data-still={reduced || undefined}>
      {bottle && <Moth className="e-moth" />}
      <Curl />
      <Passage
        className="e-wool-run"
        carry="cart"
        to="akts"
        label="Follow the yarn cart to the AKTS carpet mill"
      >
        <svg
          viewBox="0 0 256 128"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <Mill />
          <YarnCart />
        </svg>
      </Passage>
    </div>
  )
})
