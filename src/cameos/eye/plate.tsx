import Image from 'next/image'
import type { RefObject } from 'react'
import { first, peek, drift, lid, eyeImage } from './lid'
import './plate.css'

export default function EyePlate({
  blade,
  stir = false,
}: {
  blade?: RefObject<SVGPathElement | null>
  stir?: boolean
}) {
  return (
    <div className="watcher-closeup">
      <Image
        unoptimized
        loading="eager"
        src={eyeImage}
        width="1440"
        height="810"
        fetchPriority="high"
        alt=""
      />
      <svg className="watcher-lid" viewBox="0 0 1600 900">
        <defs>
          <radialGradient id="mv-skin" cx=".48" cy=".88" r=".55">
            <stop stopColor="#492923" />
            <stop offset=".43" stopColor="#22171c" />
            <stop offset=".86" stopColor="#07060a" />
            <stop offset="1" stopColor="#020103" />
          </radialGradient>
          <linearGradient id="mv-kohl">
            <stop stopColor="#010104" />
            <stop offset=".38" stopColor="#ad6c36" />
            <stop offset=".67" stopColor="#805642" />
            <stop offset="1" stopColor="#010104" />
          </linearGradient>

          <path ref={blade} id="mv-brow" d={lid(first)}>
            {stir && (
              <animate
                attributeName="d"
                from={lid(first)}
                to={lid(peek)}
                dur={drift + 's'}
                fill="freeze"
              />
            )}
          </path>
        </defs>
        <use
          href="#mv-brow"
          fill="url(#mv-skin)"
          stroke="#0e0c0e"
          strokeWidth="13"
        />
        <use
          href="#mv-brow"
          y="-7"
          fill="none"
          stroke="url(#mv-kohl)"
          strokeWidth="5"
        />
        <use
          href="#mv-brow"
          y="-14"
          fill="none"
          stroke="#080607"
          strokeOpacity=".61"
          strokeWidth="22"
          strokeDasharray="1 8 2 3 1 5 2 1 1 8"
        />
        <use
          href="#mv-brow"
          y="-68"
          fill="none"
          stroke="#080607"
          strokeOpacity=".43"
          strokeWidth="5"
        />
      </svg>
    </div>
  )
}
